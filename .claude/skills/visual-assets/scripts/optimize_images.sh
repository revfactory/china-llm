#!/usr/bin/env bash
# 생성된 PNG 를 웹용으로 변환한다. 목표 비율로 잘라내기 + 긴 변 축소 + WebP 변환 + 히어로 LQIP.
#
# 사용법:
#   optimize_images.sh <raw_dir> <out_dir> [prompts.json]
#
# prompts.json 을 주면 슬롯별 aspect(16:9 / 4:3 / 21:9 등)로 가운데를 잘라낸다.
# 생성 모델은 임의 비율을 정확히 내주지 못하므로 이 단계에서 맞추는 것이 정상 경로다.
# 주지 않으면 원본 비율을 유지한다.
#
# 히어로 판별: 슬롯명에 'hero' 가 들어가면 히어로로 본다(img-hero-poster 처럼 접두가 아니어도 잡힌다).
# 도구 우선순위: cwebp+magick > magick > sips(JPEG 대체)

set -uo pipefail

RAW_DIR="${1:?raw_dir 를 지정하세요}"
OUT_DIR="${2:?out_dir 를 지정하세요}"
PROMPTS="${3:-}"
MAXDIM=1600
HERO_MAXDIM=2000
LQIP_W=24

mkdir -p "$OUT_DIR"
have() { command -v "$1" >/dev/null 2>&1; }

if have magick;  then IM=magick
elif have convert; then IM=convert
else IM=""; fi
have cwebp && WEBP=1 || WEBP=0

if [[ -z "$IM" && $WEBP -eq 0 ]] && ! have sips; then
  echo "이미지 변환 도구가 없습니다. ImageMagick, cwebp, sips 중 하나가 필요합니다." >&2
  exit 1
fi
[[ -z "$IM" ]] && echo "경고: ImageMagick 이 없어 비율 잘라내기를 건너뜁니다." >&2
[[ $WEBP -eq 0 ]] && echo "경고: cwebp 가 없어 JPEG 로 대체합니다." >&2

# 슬롯 -> aspect 표 (prompts.json 이 있을 때만)
ASPECT_TSV="$(mktemp -t aspects)"
if [[ -n "$PROMPTS" && -f "$PROMPTS" ]]; then
  python3 - "$PROMPTS" > "$ASPECT_TSV" <<'PYEOF'
import json, sys
for it in json.load(open(sys.argv[1], encoding="utf-8")):
    a = (it.get("aspect") or "").strip()
    if a: print(f"{it['slot'].strip()}\t{a}")
PYEOF
fi

aspect_of() {
  [[ -s "$ASPECT_TSV" ]] || return 1
  awk -F'\t' -v s="$1" '$1==s {print $2; found=1} END{exit !found}' "$ASPECT_TSV"
}

is_hero() { [[ "$1" == *hero* ]]; }   # 접두가 아니라 포함 여부로 판별한다

for src in "$RAW_DIR"/*.png "$RAW_DIR"/*.jpg "$RAW_DIR"/*.jpeg; do
  [[ -e "$src" ]] || continue
  base="$(basename "${src%.*}")"
  is_hero "$base" && dim=$HERO_MAXDIM || dim=$MAXDIM

  work="$(mktemp -t opt).png"
  cp "$src" "$work"

  # 1) 목표 비율로 가운데 잘라내기
  asp="$(aspect_of "$base" || true)"
  if [[ -n "$asp" && -n "$IM" ]]; then
    w="${asp%%:*}"; h="${asp##*:}"
    if [[ "$w" =~ ^[0-9]+$ && "$h" =~ ^[0-9]+$ ]]; then
      "$IM" "$work" -gravity center -crop "${w}:${h}" +repage "$work" 2>/dev/null \
        && echo "  crop  $base -> $asp"
    fi
  fi

  # 2) 긴 변 축소
  if [[ -n "$IM" ]]; then
    "$IM" "$work" -resize "${dim}x${dim}>" "$work" 2>/dev/null
  elif have sips; then
    sips -Z "$dim" "$work" >/dev/null 2>&1
  fi

  # 3) WebP 변환
  if [[ $WEBP -eq 1 ]]; then
    out="$OUT_DIR/${base}.webp"; cwebp -q 82 -quiet "$work" -o "$out"
  elif [[ -n "$IM" ]]; then
    out="$OUT_DIR/${base}.webp"; "$IM" "$work" -quality 82 "$out"
  else
    out="$OUT_DIR/${base}.jpg"; cp "$work" "$out"
    sips -s format jpeg -s formatOptions 82 "$out" >/dev/null 2>&1
  fi

  if [[ -s "${out:-}" ]]; then
    printf "  %-26s -> %-30s %s\n" "$(basename "$src")" "$(basename "$out")" "$(du -h "$out" | cut -f1)"
  else
    echo "  실패: $(basename "$src")" >&2
  fi

  # 4) 히어로 LQIP — 로딩 중 자리를 채우는 흐린 미리보기
  if is_hero "$base"; then
    ext="${out##*.}"; lqip="$OUT_DIR/${base}-lqip.${ext}"
    if [[ -n "$IM" ]]; then
      if [[ $WEBP -eq 1 ]]; then
        "$IM" "$work" -resize "${LQIP_W}x" -blur 0x1 png:- | cwebp -q 40 -quiet -o "$lqip" -- -
      else
        "$IM" "$work" -resize "${LQIP_W}x" -blur 0x1 -quality 40 "$lqip"
      fi
    elif have sips; then
      cp "$work" "$lqip"; sips -Z "$LQIP_W" -s format jpeg "$lqip" >/dev/null 2>&1
    fi
    [[ -s "$lqip" ]] && printf "  %-26s -> %-30s %s\n" "(LQIP)" "$(basename "$lqip")" "$(du -h "$lqip" | cut -f1)"
  fi

  rm -f "$work"
done
rm -f "$ASPECT_TSV"

echo
echo "=== 출력 목록 ==="
ls -la "$OUT_DIR"
