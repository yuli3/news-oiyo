#!/usr/bin/env bash
# social-direct-log 브랜치의 게시 기록을 $1 에 푼다. 못 읽으면 실패로 끝낸다(빈 기록으로 이어 가지 않는다).
# 브랜치가 없는 것도 실패다: 기록은 이미 쌓여 있으므로 없어졌다면 사고이고, 그대로 올리면 전부 다시 게시된다.
set -euo pipefail
OUT="$1"
mkdir -p "$OUT"
for n in 1 2 3 4; do
  git fetch --depth=1 origin social-direct-log && break
  [ "$n" -lt 4 ] || { echo "::error::게시 기록 브랜치(social-direct-log)를 내려받지 못해 멈춥니다. 아무것도 올리지 않았습니다."; exit 1; }
  sleep "$((n * ${RETRY_SECONDS:-5}))"
done
git archive FETCH_HEAD | tar -x -C "$OUT"
node -e '
  const s = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
  const n = (k) => Object.keys(s?.[k] || {}).length;
  if (!n("youtube") || !n("instagram")) throw new Error("게시 기록이 비어 있음");
  console.log(`게시 기록: 유튜브 ${n("youtube")} · 인스타 ${n("instagram")} · 스레드 ${n("threads")}`);
' "$OUT/state.json" || { echo "::error::게시 기록(state.json)이 없거나 깨져 멈춥니다. 아무것도 올리지 않았습니다."; exit 1; }
