#!/usr/bin/env bash
# 원고 한 섹션의 문장 호흡을 Codex CLI 로 다듬는다. 사실은 그대로 둔다.
#
# 사용법:
#   polish_section.sh <원고.md> <출력.md> [문체참고.md]
#
# 문체참고를 주면 이미 다듬은 섹션을 예시로 넣어 문체를 맞춘다.
# 섹션을 따로 돌리면 문체가 갈리므로, 두 번째 섹션부터는 넣는 편이 좋다.
#
# 이 스크립트는 1~3분이 걸린다. 백그라운드로 띄우거나 타임아웃을 600000 으로 잡아라.

set -uo pipefail

SRC="${1:?원고 파일을 지정하세요}"
OUT="${2:?출력 파일을 지정하세요}"
STYLE="${3:-}"

[[ -f "$SRC" ]] || { echo "원고를 찾을 수 없습니다: $SRC" >&2; exit 1; }
command -v codex >/dev/null 2>&1 || { echo "codex CLI 가 없습니다." >&2; exit 1; }
codex login status 2>&1 | grep -qi "logged in" || {
  echo "codex 에 로그인되어 있지 않습니다. 'codex login' 을 먼저 실행하세요." >&2; exit 1; }

WORK="$(mktemp -d -t polish)"
trap 'rm -rf "$WORK"' EXIT
cp "$SRC" "$WORK/input.md"
[[ -n "$STYLE" && -f "$STYLE" ]] && cp "$STYLE" "$WORK/style_sample.md"

PROMPT=$(cat <<'PROMPT_END'
작업 폴더의 input.md 는 한국어 웹페이지 원고다. 사실이 빽빽해서 정확하지만 잘 안 읽힌다.
문장 호흡만 고쳐 읽히게 만들고, 결과를 output.md 로 저장하라.

## 고칠 것

1. 한 문장에 사실 하나. 수치 여러 개가 한 문장에 들어 있으면, 앞 문장이 무엇을 볼지 알려 주고
   뒤 문장이 값을 나열하도록 나눠라. 나열 자체는 지우지 마라.
2. 단서를 문장 끝에 쌓지 마라. "~라 나란히 놓을 수 없다" 같은 같은 꼴 부정형이 반복되면
   관공서 문서처럼 읽힌다. 단서를 앞으로 빼거나 형태를 바꿔라. 지우지는 마라.
3. 문장 길이를 섞어라. 비슷한 길이만 이어지면 리듬이 없다. 짧게 끊어 주면 긴 문장이 산다.
4. 문장 한복판의 괄호 출처는 문장 끝이나 다음 문장으로 옮겨라.
5. 감사 메모 어투를 설명 어투로 바꿔라. 팩트카드에서 옮겨 온 티가 나는 대목이 있다.

## 절대 바꾸지 말 것 — 하나라도 어기면 사실이 틀어진다

- 모든 수치, 날짜, 단위. 한 글자도 바꾸지 마라.
- 조건 문구: "자체 발표 기준", "2026-08-25 조회 기준", "어느 벤치마크인지 불명",
  "공개되지 않아", "확인하지 못했다" 등. 위치와 형태는 바꿔도 되지만 뜻은 그대로 남겨라.
- "~할 수 없다", "~하지 않았다" 같은 부정·한정의 방향. "없다"를 "적다"로 바꾸면 다른 주장이 된다.
- 개발사·모델 이름, 그리고 이름 뒤에 붙은 중문명 괄호. 붙어 있는 자리를 그대로 두어라.
- 큰따옴표 안의 문장. 원문 인용이다.
- 파일 맨 위 --- 로 감싼 YAML 머리말 전체. chars 값만 실제 글자 수로 갱신하라.
- 마크다운 구조: 소제목(##), 목록(-), 표(|). 개수와 순서를 그대로 두어라.

## 문체

- 평서체 "~다"로 끝낸다. 청유형이나 경어를 섞지 마라.
- 과장 형용사를 넣지 마라. 원문에 없는 평가를 더하지 마라.
- 분량은 원문의 ±15% 안에. 요약하지 말고 같은 내용을 다시 써라.

style_sample.md 파일이 있으면 그 문체에 맞춰라.

output.md 만 저장하고, 마지막에 "완료"라고만 한 줄 보고하라.
PROMPT_END
)

codex exec \
  --sandbox workspace-write \
  --skip-git-repo-check \
  --cd "$WORK" \
  -o "$WORK/log.md" \
  "$PROMPT" >"$WORK/stdout" 2>"$WORK/stderr"

if [[ -s "$WORK/output.md" ]]; then
  cp "$WORK/output.md" "$OUT"
  printf "  다듬기 완료  %s → %s  (%s자 → %s자)\n" \
    "$(basename "$SRC")" "$(basename "$OUT")" \
    "$(wc -m < "$SRC" | tr -d ' ')" "$(wc -m < "$OUT" | tr -d ' ')"
else
  echo "  실패: output.md 가 생성되지 않았습니다 — $(basename "$SRC")" >&2
  tail -5 "$WORK/stderr" >&2
  exit 1
fi
