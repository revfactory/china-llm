#!/usr/bin/env bash
# prompts.json 을 읽어 codex-image 로 5장씩 병렬 생성한다.
#
# 사용법:
#   gen_images.sh <work_dir> <prompts.json>
#
# prompts.json 형식:
#   [{ "slot": "hero", "prompt": "...", "aspect": "16:9" }, ...]
#
# 결과: <work_dir>/raw/<slot>.png
# 로그: <work_dir>/raw/.logs/<slot>.md

set -uo pipefail

WORK_DIR="${1:?work_dir 를 지정하세요}"
PROMPTS="${2:?prompts.json 경로를 지정하세요}"
BATCH_SIZE=5

RAW_DIR="$WORK_DIR/raw"
LOG_DIR="$RAW_DIR/.logs"
mkdir -p "$RAW_DIR" "$LOG_DIR"

command -v codex >/dev/null 2>&1 || { echo "codex CLI 가 없습니다. 설치 후 다시 실행하세요." >&2; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "python3 가 필요합니다." >&2; exit 1; }

if ! codex login status 2>&1 | grep -qi "logged in"; then
  echo "codex 에 로그인되어 있지 않습니다. 'codex login' 을 먼저 실행하세요." >&2
  exit 1
fi

# prompts.json -> "slot\tprompt" 줄 단위로 평탄화
# (macOS 기본 bash 3.2 에는 mapfile 이 없으므로 while read 로 채운다)
TSV="$(mktemp -t genimg)"
python3 - "$PROMPTS" > "$TSV" <<'PYEOF'
import json, sys
with open(sys.argv[1], encoding="utf-8") as f:
    items = json.load(f)
for it in items:
    slot = it["slot"].strip()
    prompt = " ".join(it["prompt"].split())
    aspect = it.get("aspect", "")
    if aspect:
        prompt = f"{prompt} 가로세로 비율 {aspect}."
    print(f"{slot}\t{prompt}")
PYEOF

ENTRIES=()
while IFS= read -r line; do
  [ -n "$line" ] && ENTRIES+=("$line")
done < "$TSV"
rm -f "$TSV"

TOTAL=${#ENTRIES[@]}
echo "생성 대상 ${TOTAL}장, 배치 크기 ${BATCH_SIZE}"

idx=0
batch_no=0
while (( idx < TOTAL )); do
  batch_no=$(( batch_no + 1 ))
  pids=()
  slots=()
  for (( i=0; i<BATCH_SIZE && idx<TOTAL; i++, idx++ )); do
    IFS=$'\t' read -r slot prompt <<< "${ENTRIES[$idx]}"
    out="$RAW_DIR/${slot}.png"
    if [[ -s "$out" ]]; then
      echo "  [건너뜀] ${slot} — 이미 존재"
      continue
    fi
    echo "  [배치 ${batch_no}] ${slot} 시작"
    codex exec \
      --sandbox workspace-write \
      --skip-git-repo-check \
      --cd "$RAW_DIR" \
      -o "$LOG_DIR/${slot}.md" \
      "이미지 생성 도구로 다음 이미지를 생성하고 ./${slot}.png 로 저장하라. 저장한 파일 경로만 한 줄로 보고하라. 프롬프트: ${prompt}" \
      >"$LOG_DIR/${slot}.stdout" 2>"$LOG_DIR/${slot}.stderr" &
    pids+=($!)
    slots+=("$slot")
  done

  for j in "${!pids[@]}"; do
    if wait "${pids[$j]}"; then
      echo "  [배치 ${batch_no}] ${slots[$j]} 종료"
    else
      echo "  [배치 ${batch_no}] ${slots[$j]} 실패 — $LOG_DIR/${slots[$j]}.stderr 확인" >&2
    fi
  done
done

echo
echo "=== 결과 확인 ==="
ok=0; bad=0
for e in "${ENTRIES[@]}"; do
  IFS=$'\t' read -r slot _ <<< "$e"
  f="$RAW_DIR/${slot}.png"
  if [[ -s "$f" ]] && file "$f" | grep -qi "PNG image"; then
    printf "  OK    %-24s %s\n" "$slot" "$(du -h "$f" | cut -f1)"
    ok=$(( ok + 1 ))
  else
    printf "  실패  %-24s\n" "$slot"
    bad=$(( bad + 1 ))
  fi
done
echo "성공 ${ok}장 / 실패 ${bad}장"
[[ $bad -eq 0 ]]
