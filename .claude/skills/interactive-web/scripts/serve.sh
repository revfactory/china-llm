#!/usr/bin/env bash
# 로컬에서 사이트를 확인하기 위한 정적 서버.
# file:// 로 열면 ES 모듈과 fetch 가 CORS 로 막히므로 반드시 서버로 확인한다.
#
# 사용법: serve.sh [site_dir] [port]

set -euo pipefail
DIR="${1:-site}"
PORT="${2:-8000}"

[[ -d "$DIR" ]] || { echo "$DIR 디렉토리가 없습니다." >&2; exit 1; }

echo "http://localhost:${PORT}/ 에서 확인하세요. 종료는 Ctrl+C."
cd "$DIR"
exec python3 -m http.server "$PORT" --bind 127.0.0.1
