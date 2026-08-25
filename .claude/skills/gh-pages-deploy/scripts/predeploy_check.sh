#!/usr/bin/env bash
# GitHub Pages 로 올리기 전에 확인해야 하는 것들.
# 배포 후에 발견하면 다시 올려야 하므로 푸시 전에 돌린다.
#
# 사용법: predeploy_check.sh <site_dir>

set -uo pipefail
SITE="${1:?site 디렉토리를 지정하세요}"
FAIL=0
WARN=0

fail() { echo "  [막음] $*"; FAIL=$(( FAIL + 1 )); }
warn() { echo "  [주의] $*"; WARN=$(( WARN + 1 )); }
ok()   { echo "  [통과] $*"; }

[[ -d "$SITE" ]] || { echo "$SITE 디렉토리가 없습니다." >&2; exit 2; }

echo "=== 배포 전 점검: $SITE ==="

# 1. 필수 파일
[[ -f "$SITE/index.html" ]] && ok "index.html 존재" || fail "index.html 이 없습니다"
[[ -f "$SITE/.nojekyll" ]] && ok ".nojekyll 존재" \
  || fail ".nojekyll 이 없습니다 — Jekyll 처리로 일부 경로가 무시됩니다. touch $SITE/.nojekyll"

# 2. 절대 경로
ABS=$(grep -rEn '(src|href)="/[^/]' "$SITE" --include='*.html' 2>/dev/null | grep -v '/vendor/' || true)
ABS_CSS=$(grep -rEn 'url\(/[^/]' "$SITE" --include='*.css' 2>/dev/null | grep -v '/vendor/' || true)
if [[ -n "$ABS$ABS_CSS" ]]; then
  fail "절대 경로가 있습니다 — 프로젝트 페이지 주소에서 404 가 됩니다"
  printf '%s\n' "$ABS" "$ABS_CSS" | sed '/^$/d' | head -10 | sed 's/^/        /'
else
  ok "절대 경로 없음"
fi

# 3. 참조한 로컬 파일이 실제로 있는지
MISSING=0
while IFS= read -r ref; do
  [[ -z "$ref" ]] && continue
  case "$ref" in http*|//*|data:*|mailto:*|"#"*) continue ;; esac
  clean="${ref%%\#*}"; clean="${clean%%\?*}"
  [[ -z "$clean" ]] && continue
  if [[ ! -e "$SITE/$clean" ]]; then
    echo "        없음: $clean"
    MISSING=$(( MISSING + 1 ))
  fi
done < <(grep -ohE '(src|href)="[^"]+"' "$SITE/index.html" 2>/dev/null \
         | sed -E 's/^(src|href)="//; s/"$//; s|^\./||')
[[ $MISSING -eq 0 ]] && ok "참조 자산 모두 존재" || fail "참조했지만 없는 파일 ${MISSING}개"

# 4. 대소문자 충돌 (macOS 는 구분하지 않지만 Pages 서버는 구분한다)
DUP=$(find "$SITE" -type f | tr 'A-Z' 'a-z' | sort | uniq -d || true)
[[ -z "$DUP" ]] && ok "대소문자만 다른 파일 없음" \
  || { warn "대소문자만 다른 경로가 있습니다"; printf '%s\n' "$DUP" | head -5 | sed 's/^/        /'; }

# 5. 용량
BYTES=$(find "$SITE" -type f -exec ls -l {} + 2>/dev/null | awk '{s+=$5} END {print s+0}')
MB=$(( BYTES / 1024 / 1024 ))
if   [[ $MB -gt 1000 ]]; then fail "사이트 용량 ${MB}MB — Pages 한도(1GB)를 넘습니다"
elif [[ $MB -gt 200 ]];  then warn "사이트 용량 ${MB}MB — 이미지 최적화를 확인하세요"
else ok "사이트 용량 ${MB}MB"; fi

BIG=$(find "$SITE" -type f -size +5M 2>/dev/null || true)
[[ -n "$BIG" ]] && { warn "5MB 이상 파일이 있습니다"; printf '%s\n' "$BIG" | sed 's/^/        /'; }

# 6. 올리면 안 되는 파일
SECRET=$(find "$SITE" \( -name '.env*' -o -name '*.pem' -o -name 'id_rsa*' -o -name '*credentials*' \) 2>/dev/null || true)
[[ -z "$SECRET" ]] && ok "민감 파일 없음" \
  || { fail "올리면 안 되는 파일이 있습니다"; printf '%s\n' "$SECRET" | sed 's/^/        /'; }

# 7. JSON 형식
if [[ -d "$SITE/data" ]]; then
  BADJSON=0
  for f in "$SITE"/data/*.json; do
    [[ -e "$f" ]] || continue
    python3 -m json.tool "$f" >/dev/null 2>&1 || { echo "        형식 오류: $f"; BADJSON=$(( BADJSON + 1 )); }
  done
  [[ $BADJSON -eq 0 ]] && ok "data/*.json 형식 정상" || fail "JSON 형식 오류 ${BADJSON}건"
fi

echo
echo "막는 항목 ${FAIL}건 / 주의 ${WARN}건"
[[ $FAIL -eq 0 ]] || { echo "막는 항목을 해결한 뒤 배포하세요." >&2; exit 1; }
echo "배포해도 됩니다."
