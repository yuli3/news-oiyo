#!/usr/bin/env node
// 테크픽은 목소리(맥 Qwen3-TTS)가 붙은 영상만 올린다 (2026-12-23).
// 유튜브는 같은 편을 다시 올리지 않으므로, 배경음만 있는 영상이 먼저 올라가면 목소리판은 영영 못 나간다(12-21 bun 편).
//
//   node scripts/tech-pick-voice-gate.mjs --json out/<id>.json --event push|workflow_dispatch [--dry]
//     목소리 있음 → voice=true, push 인데 없음 → voice=false(맥이 곧 다시 돌린다), 그 밖에 없음 → 실패
//   node scripts/tech-pick-voice-gate.mjs --overdue <tech-picks-shorts 의 JSON 폴더>
//     오늘·어제(KST) 편이 아직 안 올라갔으면 실패(맥 목소리 작업이 안 돈 경우를 알린다)
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** 렌더 결과를 올릴지: "upload" | "wait" | "fail" */
export function voiceGate(meta, event, dry = false) {
  if (meta.narration) return "upload";
  return event === "push" || dry ? "wait" : "fail";
}

const kstDay = (ms) => new Date(ms + 9 * 3600_000).toISOString().slice(0, 10);

/** 오늘·어제(KST) 날짜 편 가운데 유튜브에 아직 없는 편 */
export function overduePicks(ids, isUploaded, now = Date.now()) {
  const days = [kstDay(now), kstDay(now - 86400_000)];
  return ids.filter((id) => days.includes(id.slice(0, 10)) && !isUploaded(id));
}

function main() {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const published = arg("--overdue");
  if (published) {
    const ids = readdirSync("src/data/tech-picks").filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
    const late = overduePicks(ids, (id) => {
      const p = join(published, `${id}.json`);
      return existsSync(p) && Boolean(JSON.parse(readFileSync(p, "utf8")).youtubeUpload?.id);
    });
    if (!late.length) return console.log("안 올라간 테크픽이 없습니다.");
    console.log(`::error::테크픽이 아직 안 올라갔습니다: ${late.join(", ")}. 맥 목소리 작업(scripts/voice/mac-relay.mjs)과 최근 tech-picks-shorts 실행을 확인하세요.`);
    process.exit(1);
  }
  const verdict = voiceGate(JSON.parse(readFileSync(arg("--json"), "utf8")), arg("--event"), process.argv.includes("--dry"));
  if (verdict === "fail") {
    console.log("::error::목소리가 없어 올리지 않았습니다. 맥 목소리 작업(scripts/voice/mac-relay.mjs)을 확인하세요.");
    process.exit(1);
  }
  if (verdict === "wait") console.log("::notice::목소리가 아직 없어 올리지 않습니다. 맥이 목소리를 만들면 이 워크플로를 다시 돌립니다.");
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `voice=${verdict === "upload"}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
