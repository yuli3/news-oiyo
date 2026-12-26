#!/usr/bin/env bash
# 스레드 장기 토큰 갱신 (맥 Hermes 월 1회, 2026-12-26). 토큰은 60일 만료, 24시간 지난 토큰부터 갱신된다.
# ~/.config/oiyo/threads-oiyo.json {"access_token": "...", "user_id": "..."} 을 읽어 새 토큰으로 바꾸고
# GitHub Actions 비밀값 TH_OIYO_TOKEN 도 같이 바꾼다. 토큰 값은 화면·로그에 찍지 않는다.
set -euo pipefail
CFG="${THREADS_TOKEN_FILE:-$HOME/.config/oiyo/threads-oiyo.json}"
REPO="${THREADS_REPO:-yuli3/news-oiyo}"
cd "$(dirname "$0")/.."
[ -f "$CFG" ] || { echo "토큰 파일 없음: $CFG" >&2; exit 1; }
TMP="$(mktemp)"; trap 'rm -f "$TMP"' EXIT
TH_TOKEN="$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["access_token"])' "$CFG")" \
  node scripts/social-direct.mjs threads-refresh --out "$TMP"
python3 - "$CFG" "$TMP" <<'PY'
import json, os, sys
cfg, new = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
cfg.update(access_token=new["access_token"], expires_at=new["expires_at"])
fd = os.open(sys.argv[1], os.O_WRONLY | os.O_TRUNC | os.O_CREAT, 0o600)
os.write(fd, (json.dumps(cfg) + "\n").encode()); os.close(fd)
PY
python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["access_token"],end="")' "$CFG" | gh secret set TH_OIYO_TOKEN -R "$REPO"
echo "TH_OIYO_TOKEN 갱신·저장 완료"
