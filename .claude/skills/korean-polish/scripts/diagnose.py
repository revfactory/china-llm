#!/usr/bin/env python3
"""한국어 원고가 왜 어색한지 원인을 가른다.

"어색하다"는 원인이 여러 가지다. 번역투인지, 용어가 갈리는지, 밀도가 높은지에 따라
처방이 다르다. 원인을 모르고 고치면 엉뚱한 것을 바꾼다.

사용법: diagnose.py <원고디렉토리|파일>
"""
import re
import sys
from collections import Counter
from pathlib import Path

TRANS = [
    (r"에 대한\s|에 대해\s", "~에 대한/대해"),
    (r"[을를]\s*통해", "~을 통해"),
    (r"되어[지진]", "~되어지다"),
    (r"[으]?로서의\s", "~로서의"),
    (r"에 있어서?\s", "~에 있어"),
    (r"가장 중요한.{0,6}중 하나", "가장 ~중 하나"),
    (r"핵심 축|공통 기반|중심에 두|관통하|내재화|정렬하|유기적", "상투 비유"),
    (r"프레임워크|패러다임|생태계|레이어|여정", "추상 개념어"),
]


def main():
    target = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    files = sorted(target.glob("[a-z]*.md")) if target.is_dir() else [target]
    if not files:
        print(f"원고를 찾을 수 없습니다: {target}", file=sys.stderr)
        return 2

    lens, tails, trans, total_chars = [], Counter(), Counter(), 0
    for f in files:
        body = f.read_text(encoding="utf-8").split("\n---\n", 1)[-1]
        body = re.sub(r"^[-|#>].*$", "", body, flags=re.M)
        total_chars += len(body)
        for pat, name in TRANS:
            n = len(re.findall(pat, body))
            if n:
                trans[name] += n
        for s in re.split(r"(?<=다[.])\s+", body):
            s = re.sub(r"\s+", " ", s).strip()
            if len(s) < 12:
                continue
            lens.append(len(s))
            m = re.search(r"([가-힣]{2,12}\s*(?:수 없다|봐야 한다|뿐이다|아니다|않는다))[.]$", s)
            if m:
                tails[m.group(1)] += 1

    if not lens:
        print("문장을 찾을 수 없습니다.")
        return 1

    lens.sort()
    n = len(lens)
    long_ratio = sum(1 for x in lens if x > 80) / n
    spread = (lens[int(n * 0.9)] - lens[int(n * 0.1)]) / lens[n // 2]
    rep = sum(v for v in tails.values() if v >= 2)

    print(f"=== 원고 {len(files)}개 · {total_chars:,}자 · 문장 {n}개 ===")
    print(f"  중앙값 {lens[n//2]}자 / 상위10% {lens[int(n*0.9)]}자 / 최장 {lens[-1]}자")
    print(f"  80자 초과 {long_ratio*100:.0f}%  ·  길이 편차 {spread:.2f}  ·  반복 꼬리 {rep}건")

    print("\n=== 진단 ===")
    verdicts = []
    if sum(trans.values()) > n * 0.05:
        verdicts.append(("번역투", f"{sum(trans.values())}건 — " +
                         ", ".join(f"{k} {v}" for k, v in trans.most_common(3)), "korean 스킬"))
    if long_ratio > 0.15:
        verdicts.append(("사실 밀도 과다", f"80자 초과 문장이 {long_ratio*100:.0f}%", "korean-polish 스킬"))
    if rep >= 4:
        verdicts.append(("단서 문구 패턴화", f"같은 꼴 문장 끝 {rep}건 — " +
                         ", ".join(f"'{k}' {v}회" for k, v in tails.most_common(3)), "korean-polish 스킬"))
    if spread < 1.2:
        verdicts.append(("리듬 없음", f"문장 길이 편차 {spread:.2f} (1.2 미만)", "korean-polish 스킬"))

    if not verdicts:
        print("  뚜렷한 문제가 잡히지 않았다. 사람이 읽고 판단하라.")
    for name, detail, fix in verdicts:
        print(f"  · {name}: {detail}")
        print(f"      → {fix}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
