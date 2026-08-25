#!/usr/bin/env python3
"""정적 사이트를 브라우저 없이 훑는 검사기.

브라우저로만 알 수 있는 것(콘솔 오류, 실제 애니메이션 동작, 레이아웃 넘침)은
여기서 확인할 수 없다. 그 항목은 not_checked 로 보고된다.

사용법:
    check_site.py <site_dir> [--facts <verified_facts.json>] [--json]
"""
import argparse
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

REF_ATTRS = {"src", "href", "data-chart", "data-fallback", "data-src", "poster"}
SKIP_SCHEME = re.compile(r"^(https?:|mailto:|tel:|data:|#|javascript:)", re.I)


class Collector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []          # (tag, attr, value, line)
        self.imgs = []          # (attrs dict, line)
        self.headings = []      # (level, text, line)
        self.canvases = []
        self._h = None
        self._buf = []
        self.has_lang = False
        self.has_viewport = False
        self.title = ""
        self._in_title = False
        self.importmap_line = None
        self.module_line = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        line = self.getpos()[0]
        if tag == "html" and a.get("lang"):
            self.has_lang = True
        if tag == "meta" and a.get("name", "").lower() == "viewport":
            self.has_viewport = True
        if tag == "title":
            self._in_title = True
        if tag == "script":
            if (a.get("type") or "").lower() == "importmap" and self.importmap_line is None:
                self.importmap_line = line
            if (a.get("type") or "").lower() == "module" and self.module_line is None:
                self.module_line = line
        if tag == "img":
            self.imgs.append((a, line))
        if tag == "canvas":
            self.canvases.append((a, line))
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
            self._h = (int(tag[1]), line)
            self._buf = []
        for k, v in a.items():
            if k in REF_ATTRS and v:
                self.refs.append((tag, k, v.strip(), line))

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6") and self._h:
            self.headings.append((self._h[0], "".join(self._buf).strip(), self._h[1]))
            self._h = None

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._h:
            self._buf.append(data)


def add(findings, axis, severity, where, expected, actual, repro=""):
    findings.append({
        "id": f"qa-{len(findings)+1:03d}",
        "axis": axis, "severity": severity, "where": where,
        "expected": expected, "actual": actual, "repro": repro,
    })


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("site_dir")
    ap.add_argument("--facts", default=None)
    ap.add_argument("--salvaged", default=None,
                    help="기각됐으나 정정값을 확보한 카드 목록(salvageable.json). "
                         "본문이 corrected_value 만 쓴다면 이 id 도 유효한 근거다.")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    site = Path(args.site_dir).resolve()
    findings, checked = [], []
    not_checked = [
        "브라우저 콘솔 오류",
        "3D·스크롤·슬라이드의 실제 동작",
        "폭별 레이아웃 넘침·겹침",
        "실제 렌더링 후의 색 대비",
    ]

    if not site.is_dir():
        print(f"디렉토리를 찾을 수 없습니다: {site}", file=sys.stderr)
        return 2

    # 1) .nojekyll
    checked.append(".nojekyll 존재")
    if not (site / ".nojekyll").exists():
        add(findings, "배포", "blocker", str(site / ".nojekyll"),
            "파일이 존재해야 한다",
            "없음",
            "GitHub Pages 가 Jekyll 로 처리하면서 일부 경로를 무시한다")

    index = site / "index.html"
    if not index.exists():
        add(findings, "구조", "blocker", str(index), "index.html 이 있어야 한다", "없음")
        return report(findings, checked, not_checked, args.json)

    html = index.read_text(encoding="utf-8", errors="replace")
    c = Collector()
    c.feed(html)

    # 2) 문서 기본
    checked.append("lang·viewport·title")
    if not c.has_lang:
        add(findings, "접근성", "major", "index.html <html>", 'lang="ko" 지정', "lang 속성 없음")
    if not c.has_viewport:
        add(findings, "반응형", "blocker", "index.html <head>", "viewport 메타 태그", "없음")
    if not c.title.strip():
        add(findings, "구조", "major", "index.html <title>", "제목 지정", "비어 있음")

    # 3) 참조 경로
    checked.append("자산 참조 경로와 파일 존재")
    for tag, attr, val, line in c.refs:
        if SKIP_SCHEME.match(val):
            continue
        if val.startswith("/"):
            add(findings, "배포", "blocker", f"index.html:{line} <{tag} {attr}>",
                "상대 경로", f"절대 경로 {val}",
                "GitHub Pages 프로젝트 주소는 하위 경로가 붙어 절대 경로가 404 가 된다")
            continue
        target = (site / val.split("?")[0].split("#")[0]).resolve()
        if not target.exists():
            add(findings, "자산", "blocker", f"index.html:{line} <{tag} {attr}>",
                f"{val} 파일 존재", "파일 없음")

    # 4) 이미지 alt
    checked.append("img alt 속성")
    for a, line in c.imgs:
        if "alt" not in a:
            add(findings, "접근성", "major", f"index.html:{line} <img>",
                "alt 속성", f"없음 (src={a.get('src','?')})",
                "장식용이면 alt=\"\" 를 명시한다")

    # 5) 차트 canvas 접근성
    checked.append("canvas 대체 설명")
    for a, line in c.canvases:
        if not (a.get("aria-label") or a.get("aria-labelledby")):
            add(findings, "접근성", "minor", f"index.html:{line} <canvas>",
                "aria-label 로 그래프 내용 설명", "없음")

    # 6) 제목 단계
    checked.append("제목 단계 순서")
    h1s = [h for h in c.headings if h[0] == 1]
    if len(h1s) != 1:
        add(findings, "접근성", "major", "index.html", "h1 은 하나", f"{len(h1s)}개")
    prev = 0
    for lvl, text, line in c.headings:
        if prev and lvl > prev + 1:
            add(findings, "접근성", "minor", f"index.html:{line} <h{lvl}>",
                f"h{prev+1} 이하", f"h{prev} 다음에 h{lvl} — 단계를 건너뜀")
        prev = lvl

    # 7) importmap 순서
    checked.append("import map 위치")
    if c.importmap_line and c.module_line and c.importmap_line > c.module_line:
        add(findings, "동작", "blocker", f"index.html:{c.importmap_line}",
            "import map 이 모듈 스크립트보다 먼저", "뒤에 있음",
            "브라우저가 import map 을 무시해 three.js 로딩이 실패한다")

    # 8) CSS·JS 안의 절대 경로
    checked.append("CSS·JS 내 절대 경로")
    for f in list(site.rglob("*.css")) + list(site.rglob("*.js")):
        if "vendor" in f.parts:
            continue
        text = f.read_text(encoding="utf-8", errors="replace")
        for m in re.finditer(r"""(?:url\(|fetch\(|['"])(/(?!/)[\w./-]+)""", text):
            add(findings, "배포", "major", f"{f.relative_to(site)}",
                "상대 경로", f"절대 경로 {m.group(1)}")

    # 9) 데이터 JSON
    checked.append("data/*.json 형식과 출처 표기")
    fact_ids, salvaged_ids = set(), set()
    if args.facts and Path(args.facts).exists():
        try:
            raw = json.loads(Path(args.facts).read_text(encoding="utf-8"))
            items = raw if isinstance(raw, list) else raw.get("cards", [])
            fact_ids = {i.get("id") for i in items if isinstance(i, dict)}
        except Exception as e:
            not_checked.append(f"팩트 대조 (검증 파일 파싱 실패: {e})")
    # 기각됐지만 검증자가 올바른 값을 찾아 준 카드는 corrected_value 에 한해 근거로 쓸 수 있다.
    # 이걸 모르면 정상 사용을 blocker 로 잘못 잡는다.
    if args.salvaged and Path(args.salvaged).exists():
        try:
            raw = json.loads(Path(args.salvaged).read_text(encoding="utf-8"))
            items = raw if isinstance(raw, list) else raw.get("cards", [])
            salvaged_ids = {i.get("id") for i in items if isinstance(i, dict)}
        except Exception as e:
            not_checked.append(f"정정값 대조 (파일 파싱 실패: {e})")
    for jf in (site / "data").glob("*.json") if (site / "data").is_dir() else []:
        try:
            spec = json.loads(jf.read_text(encoding="utf-8"))
        except Exception as e:
            add(findings, "자산", "blocker", str(jf.relative_to(site)), "올바른 JSON", f"파싱 실패: {e}")
            continue
        if not spec.get("source"):
            add(findings, "사실", "major", str(jf.relative_to(site)),
                "source 필드로 출처·조회 시점 명시", "없음")
        # 키가 아예 없는 것과, 명시적으로 빈 배열인 것은 다르다.
        # 조사 산출물 집계처럼 개별 팩트카드 근거가 없는 게 맞는 데이터도 있다.
        # 그 경우 [] 로 명시하고 source 에 무엇을 센 값인지 적으면 통과다.
        ids = spec.get("fact_ids") or []
        if "fact_ids" not in spec:
            add(findings, "사실", "major", str(jf.relative_to(site)),
                "fact_ids 로 근거 추적 가능 (근거가 없는 데이터면 [] 로 명시)", "키가 없음")
        elif not ids and not (spec.get("source") or "").strip():
            add(findings, "사실", "major", str(jf.relative_to(site)),
                "fact_ids 가 비었다면 source 에 무엇을 센 값인지 적어야 한다", "둘 다 없음")
        elif ids and fact_ids:
            missing = [i for i in ids if i not in fact_ids and i not in salvaged_ids]
            used_salvaged = [i for i in ids if i in salvaged_ids]
            if missing:
                add(findings, "사실", "blocker", str(jf.relative_to(site)),
                    "모든 fact_id 가 검증 목록에 있어야 한다",
                    f"검증 목록에 없는 ID: {', '.join(missing)}",
                    "검증을 우회한 수치일 수 있다")
            if used_salvaged:
                add(findings, "사실", "minor", str(jf.relative_to(site)),
                    "정정값(corrected_value)을 쓴 것이 맞는지 확인",
                    f"기각 후 정정된 카드 사용: {', '.join(used_salvaged)}",
                    "원래 claim 의 값을 그대로 쓰면 틀린다. 정정값인지 대조할 것")
    if not fact_ids:
        not_checked.append("본문 수치와 검증 팩트카드 대조 (--facts 미지정)")
    if fact_ids and not salvaged_ids:
        not_checked.append("정정값 카드 대조 (--salvaged 미지정 — 정상 사용이 blocker 로 잡힐 수 있다)")

    # 10) vendor
    checked.append("vendor 버전 기록")
    if (site / "vendor").is_dir() and not (site / "vendor" / "versions.json").exists():
        add(findings, "구조", "minor", "vendor/versions.json",
            "고정한 라이브러리 버전 기록", "없음")

    return report(findings, checked, not_checked, args.json)


def report(findings, checked, not_checked, as_json):
    order = {"blocker": 0, "major": 1, "minor": 2}
    findings.sort(key=lambda f: order.get(f["severity"], 9))
    blockers = sum(1 for f in findings if f["severity"] == "blocker")
    result = {
        "passed": blockers == 0,
        "findings": findings,
        "checked": checked,
        "not_checked": not_checked,
    }
    if as_json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"=== 정적 검사 결과: 발견 {len(findings)}건 (blocker {blockers}건) ===")
        for f in findings:
            print(f"  [{f['severity']:<7}] {f['axis']:<6} {f['where']}")
            print(f"            기대: {f['expected']}")
            print(f"            실제: {f['actual']}")
            if f["repro"]:
                print(f"            비고: {f['repro']}")
        print(f"\n확인한 항목 {len(checked)}가지 / 확인하지 못한 항목 {len(not_checked)}가지")
        for n in not_checked:
            print(f"  - 미확인: {n}")
    return 1 if blockers else 0


if __name__ == "__main__":
    sys.exit(main())
