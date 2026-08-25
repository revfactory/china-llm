#!/usr/bin/env bash
# 사이트가 쓰는 프론트엔드 라이브러리를 버전 고정으로 내려받아 저장소에 넣는다.
# CDN 만 참조하면 네트워크가 막힌 환경에서 페이지가 백지가 되므로 사본을 함께 올린다.
#
# 사용법:
#   vendor_libs.sh <vendor_dir>            # 기본 버전으로 내려받기
#   vendor_libs.sh <vendor_dir> --check    # 각 패키지의 현재 최신 버전만 조회
#
# 버전 덮어쓰기:
#   THREE_V=0.170.0 GSAP_V=3.13.0 vendor_libs.sh site/vendor

set -uo pipefail

VENDOR_DIR="${1:?vendor 디렉토리를 지정하세요 (예: site/vendor)}"
MODE="${2:-download}"

# 동작이 확인된 기본 버전. 최신을 쓰려면 --check 로 확인 후 환경 변수로 넘긴다.
THREE_V="${THREE_V:-0.169.0}"
GSAP_V="${GSAP_V:-3.12.5}"
SWIPER_V="${SWIPER_V:-11.1.14}"
CHARTJS_V="${CHARTJS_V:-4.4.4}"
LENIS_V="${LENIS_V:-1.1.13}"

CDN="https://cdn.jsdelivr.net/npm"

if [[ "$MODE" == "--check" ]]; then
  for pkg in three gsap swiper chart.js lenis; do
    latest="$(curl -fsSL "https://registry.npmjs.org/$pkg/latest" | python3 -c 'import json,sys; print(json.load(sys.stdin)["version"])' 2>/dev/null || echo "조회 실패")"
    printf "  %-10s 최신 %s\n" "$pkg" "$latest"
  done
  echo
  echo "현재 기본값: three=$THREE_V gsap=$GSAP_V swiper=$SWIPER_V chart.js=$CHARTJS_V lenis=$LENIS_V"
  exit 0
fi

mkdir -p "$VENDOR_DIR"/{three,gsap,swiper,chartjs,lenis}

fetch() {  # fetch <url> <dest>
  local url="$1" dest="$2"
  if curl -fsSL --retry 2 "$url" -o "$dest"; then
    printf "  OK    %-46s %s\n" "$(basename "$dest")" "$(du -h "$dest" | cut -f1)"
  else
    printf "  실패  %-46s <- %s\n" "$(basename "$dest")" "$url" >&2
    FAILED=$(( FAILED + 1 ))
  fi
}

FAILED=0

echo "three.js $THREE_V"
fetch "$CDN/three@$THREE_V/build/three.module.js"          "$VENDOR_DIR/three/three.module.js"

echo "GSAP $GSAP_V"
fetch "$CDN/gsap@$GSAP_V/dist/gsap.min.js"                 "$VENDOR_DIR/gsap/gsap.min.js"
fetch "$CDN/gsap@$GSAP_V/dist/ScrollTrigger.min.js"        "$VENDOR_DIR/gsap/ScrollTrigger.min.js"

echo "Swiper $SWIPER_V"
fetch "$CDN/swiper@$SWIPER_V/swiper-bundle.min.js"         "$VENDOR_DIR/swiper/swiper-bundle.min.js"
fetch "$CDN/swiper@$SWIPER_V/swiper-bundle.min.css"        "$VENDOR_DIR/swiper/swiper-bundle.min.css"

echo "Chart.js $CHARTJS_V"
fetch "$CDN/chart.js@$CHARTJS_V/dist/chart.umd.js"         "$VENDOR_DIR/chartjs/chart.umd.js"

echo "Lenis $LENIS_V"
fetch "$CDN/lenis@$LENIS_V/dist/lenis.min.js"              "$VENDOR_DIR/lenis/lenis.min.js"
fetch "$CDN/lenis@$LENIS_V/dist/lenis.css"                 "$VENDOR_DIR/lenis/lenis.css"

cat > "$VENDOR_DIR/versions.json" <<JSON
{
  "three": "$THREE_V",
  "gsap": "$GSAP_V",
  "swiper": "$SWIPER_V",
  "chart.js": "$CHARTJS_V",
  "lenis": "$LENIS_V",
  "source": "jsDelivr npm"
}
JSON

echo
if [[ $FAILED -gt 0 ]]; then
  echo "${FAILED}개 파일을 받지 못했습니다. 버전 번호나 네트워크를 확인하세요." >&2
  exit 1
fi
echo "완료. $VENDOR_DIR/versions.json 에 버전을 기록했습니다."
