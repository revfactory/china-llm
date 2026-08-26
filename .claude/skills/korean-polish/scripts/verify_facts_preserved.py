#!/usr/bin/env python3
"""문장을 다듬은 뒤 사실이 그대로인지 대조한다.

모델은 문장을 고치다가 조건 하나를 조용히 떨어뜨린다. "자체 발표 기준"이 빠지면
같은 문장이 과장이 되고, 부정 표현이 하나 줄면 주장이 세진다. 이 스크립트는
그런 변화를 기계적으로 잡는다.

사용법:
    verify_facts_preserved.py <원본.md> <수정본.md> [--json]

종료 코드: 0 통과 / 1 반려
"""
import argparse
import json
import re
import sys
from pathlib import Path

# 조건을 나타내는 개념. 어미가 바뀌어도 뜻이 남아 있으면 통과다.
# "보도 기준" 이 "보도를 기준으로 삼았다" 가 되는 것은 정상적인 다듬기이고,
# 아예 사라지는 것만 문제다. 그래서 정확 일치가 아니라 개념별 정규식으로 센다.
HEDGE_CONCEPTS = {
    "출처 표시": r"자체\s*발표|개발사\s*발표|기업\s*발표|발표\s*기준|발표를?\s*기준|보도\s*기준|보도를?\s*기준|자기\s*진술",
    "조회 시점": r"조회\s*기준|조회한|조회\s*시점|기준일|시점\s*기준|갱신판|갱신\s*기준",
    "미확인": r"불명|미확인|확인하지\s*못|확인되지\s*않|확인할\s*수\s*없|밝히지\s*않|공개하지\s*않|공개되지\s*않|명시(하지|되지)\s*않|특정(하지|되지)\s*않",
    "추정": r"추정|것으로\s*보이|로\s*보인다|가능성|일\s*수\s*있",
    "진행 상태": r"진행\s*중|추진\s*중|예정|아직",
    "비교 불가": r"나란히\s*놓을\s*수\s*없|견줄\s*수\s*없|비교할\s*수\s*없|같은\s*자로|같은\s*표에\s*올릴\s*수\s*없",
    "인용 귀속": r"라고\s*적었다|라고\s*밝혔|고\s*봤다|라고\s*발표|라고\s*보고",
}
# 역접 접속 부사는 사실이 아니라 문체다. 빠져도 정보가 남으므로 참고로만 센다.
STYLE_ONLY = {"역접 연결": r"다만|단,|그러나|하지만|반면|한편"}
# 부정·한정 표현. 개수가 줄면 주장이 세진 것이다.
NEGATIONS = ["없다", "않다", "않았", "아니다", "아니라", "못한", "못했", "못 ", "불가"]

NUM = re.compile(
    r"(?<![\d.,])\d{1,3}(?:,\d{3})*(?:\.\d+)?"
    r"(?:\s*(?:%|배|만|억|조|천|개|가지|곳|장|건|명|점|위|행|년|월|일|시간|달러|위안|원|GB|TB|px|[BTKMbtkm]\b))?"
)
# 날짜는 표기가 여러 가지다(2025년 12월 31일 / 2025-12-31 / 2025년 12월).
# 뒤 공백을 삼키지 않게 하고, 비교할 때는 (연,월,일) 튜플로 정규화한다.
DATE = re.compile(r"(\d{4})[-년]\s*(\d{1,2})?[-월]?\s*(\d{1,2})?일?")
# 뒤따르는 숫자를 삼키지 않는다 — 조사가 붙어 떨어지면 손실로 오판한다.
# 두 번째 낱말 이후는 대문자로 시작하는 것만 이어 붙인다(예: Artificial Analysis).
# 마침표로 끝나지 않게 한다 — 문장 끝 마침표를 이름의 일부로 보면 손실로 오판한다.
# 낱개 토큰으로만 센다. 인접한 두 이름("Qwen-Image Apache")을 한 덩어리로 보면
# 다듬기로 사이가 벌어졌을 때 손실로 오판한다.
PROPER = re.compile(r"[A-Z][A-Za-z][A-Za-z0-9\-]*[A-Za-z0-9]")
CJK = re.compile(r"[一-鿿]+")


def split_front(text):
    m = re.match(r"(---\n.*?\n---\n)(.*)", text, re.S)
    return (m.group(1), m.group(2)) if m else ("", text)


def structure(body):
    return {
        "headings": re.findall(r"^#{1,6}\s*(.+)$", body, re.M),
        "bullets": len(re.findall(r"^\s*[-*]\s+", body, re.M)),
        "table_rows": len(re.findall(r"^\s*\|", body, re.M)),
        "quotes": re.findall(r"[\"“]([^\"”]{10,})[\"”]", body),
    }


def concept_counts(body):
    return {name: len(re.findall(pat, body)) for name, pat in HEDGE_CONCEPTS.items()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("original")
    ap.add_argument("revised")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--len-tolerance", type=float, default=0.25)
    args = ap.parse_args()

    o_raw = Path(args.original).read_text(encoding="utf-8")
    r_raw = Path(args.revised).read_text(encoding="utf-8")
    o_front, o = split_front(o_raw)
    r_front, r = split_front(r_raw)

    issues = []

    def bad(sev, kind, detail):
        issues.append({"severity": sev, "kind": kind, "detail": detail})

    # 1) 머리말 — fact_ids 가 근거 추적의 뼈대다
    if o_front and o_front.strip() != r_front.strip():
        o_ids = set(re.findall(r"f-[A-Za-z0-9-]+", o_front))
        r_ids = set(re.findall(r"f-[A-Za-z0-9-]+", r_front))
        if o_ids - r_ids:
            bad("blocker", "머리말 fact_ids 손실", f"빠짐: {sorted(o_ids - r_ids)}")
        elif o_front.strip() != r_front.strip():
            bad("minor", "머리말 변경", "chars 갱신이면 정상, 그 외면 확인")

    # 2) 수치 — 하나라도 사라지면 사실이 바뀐다
    o_nums = sorted(x.strip() for x in NUM.findall(o) or [])
    o_nums = sorted(m.group().strip() for m in NUM.finditer(o))
    r_nums = sorted(m.group().strip() for m in NUM.finditer(r))
    from collections import Counter
    lost = Counter(o_nums) - Counter(r_nums)
    added = Counter(r_nums) - Counter(o_nums)

    # 단위 표기가 흔들리는 것과 값이 사라지는 것은 다르다.
    # "7B" 가 "7"이 된 것은 표기 문제이고, "337"이 없어진 것은 사실 문제다.
    def bare(x):
        return re.sub(r"[^\d.]", "", x)
    o_bare, r_bare = Counter(bare(x) for x in o_nums), Counter(bare(x) for x in r_nums)
    real_lost = Counter({k: v for k, v in (o_bare - r_bare).items() if k})

    if real_lost:
        bad("blocker", "수치 손실", ", ".join(f"{k}×{v}" for k, v in list(real_lost.items())[:12]))
    elif lost or added:
        bad("minor", "수치 표기 변화",
            f"값은 유지, 단위·문장부호 표기만 바뀜 ({len(lost)}건)")
    if (r_bare - o_bare):
        bad("major", "수치 추가",
            ", ".join(f"{k}" for k in list((r_bare - o_bare))[:12]))

    # 3) 날짜
    def dates(x):
        # 표기 흔들림을 없애고 (연,월,일) 로 비교한다
        return Counter((y, m or "", d or "") for y, m, d in DATE.findall(x))
    o_d, r_d = dates(o), dates(r)
    lost_d = o_d - r_d
    if lost_d:
        bad("blocker", "날짜 손실",
            ", ".join("-".join(p for p in k if p) for k in list(lost_d)[:8]))

    # 4) 조건 문구 — 빠지면 문장이 과장된다
    oh, rh = concept_counts(o), concept_counts(r)
    for name in HEDGE_CONCEPTS:
        before, after = oh.get(name, 0), rh.get(name, 0)
        if before and after == 0:
            bad("blocker", "조건 소실", f"{name}: {before} → 0 (뜻이 통째로 빠졌다)")
        elif before and after < before * 0.6:
            bad("major", "조건 감소", f"{name}: {before} → {after}")
    for name, pat in STYLE_ONLY.items():
        b, a = len(re.findall(pat, o)), len(re.findall(pat, r))
        if b and a < b * 0.5:
            bad("minor", "연결어 감소", f"{name}: {b} → {a} (문체 변화이며 사실 손실은 아니다)")

    # 5) 부정 표현 — 줄면 주장이 세진 것이다
    o_neg = sum(o.count(t) for t in NEGATIONS)
    r_neg = sum(r.count(t) for t in NEGATIONS)
    if r_neg < o_neg * 0.9:
        bad("major", "부정 표현 감소", f"{o_neg} → {r_neg} (주장이 세졌을 수 있다)")

    # "~할 수 없다" 는 불가능을 말하는 강한 한정이다. 하나라도 사라지면 주장이 바뀐다.
    CANNOT = re.compile(r"[가-힣]{1,6}\s*수 없")
    o_cn, r_cn = len(CANNOT.findall(o)), len(CANNOT.findall(r))
    if r_cn < o_cn:
        bad("blocker", "불가능 한정 손실", f"'~수 없다' {o_cn} → {r_cn}건")

    # 6) 고유명사 — 개발사·모델명
    o_p, r_p = Counter(PROPER.findall(o)), Counter(PROPER.findall(r))
    plost = {k: v for k, v in (o_p - r_p).items() if len(k) > 3}
    if plost:
        bad("major", "고유명사 손실", ", ".join(list(plost)[:10]))

    # 7) 중문명 병기 — 첫 등장 한 곳에만 붙이도록 정리해 뒀다
    o_c, r_c = Counter(CJK.findall(o)), Counter(CJK.findall(r))
    if o_c - r_c:
        bad("major", "중문 표기 손실", ", ".join(list((o_c - r_c))[:10]))
    if r_c - o_c:
        bad("minor", "중문 표기 추가", ", ".join(list((r_c - o_c))[:10]))

    # 8) 구조 — 구현물 HTML 과 짝이 맞아야 한다
    os_, rs_ = structure(o), structure(r)
    if os_["headings"] != rs_["headings"]:
        bad("blocker", "소제목 변경", f"{os_['headings']} → {rs_['headings']}")
    for key, label in (("bullets", "목록 항목"), ("table_rows", "표 행")):
        if os_[key] != rs_[key]:
            bad("major", f"{label} 수 변경", f"{os_[key]} → {rs_[key]}")
    qlost = set(os_["quotes"]) - set(rs_["quotes"])
    if qlost:
        bad("blocker", "인용문 변경", ", ".join(list(qlost)[:3]))

    # 9) 분량 — 요약해 버리는 실패가 잦다
    ratio = len(r) / len(o) if o else 1
    if abs(ratio - 1) > args.len_tolerance:
        bad("major" if ratio < 1 else "minor", "분량 변동",
            f"{len(o)} → {len(r)}자 ({(ratio-1)*100:+.0f}%)")

    blockers = [i for i in issues if i["severity"] == "blocker"]
    majors = [i for i in issues if i["severity"] == "major"]
    passed = not blockers and not majors

    result = {"passed": passed, "original": args.original, "revised": args.revised,
              "chars": {"before": len(o), "after": len(r)}, "issues": issues}

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=1))
    else:
        name = Path(args.original).stem
        print(f"=== {name}: {'통과' if passed else '반려'} "
              f"({len(o)}자 → {len(r)}자, {(ratio-1)*100:+.0f}%) ===")
        for i in issues:
            print(f"  [{i['severity']:<7}] {i['kind']}: {i['detail'][:160]}")
        if passed and not issues:
            print("  사실·구조 변화 없음")
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
