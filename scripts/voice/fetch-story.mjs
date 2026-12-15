#!/usr/bin/env node
// 사연 낭독 받아 오기 (2026-12-15, senior-story.yml). 맥이 Qwen3-TTS 로 미리 읽어 voice-relay 브랜치
// story/<편>/<대본 해시>/ 에 올린 narration.m4a·segments.json 을 받는다. 없으면 skip=true 로 끝낸다
// (목소리 없는 사연은 올리지 않는다).
//   node scripts/voice/fetch-story.mjs <편 id> <대본.md> <출력 폴더>
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RELAY_RAW } from "../lib/voice-relay.mjs";
import { storyKey } from "./mac-relay.mjs";

const [id, script, out] = process.argv.slice(2);
const key = storyKey(readFileSync(script, "utf8"));
const base = `${RELAY_RAW}/story/${id}/${key}`;
const [a, s] = await Promise.all([fetch(`${base}/narration.m4a`), fetch(`${base}/segments.json`)]);
const setOut = (k, v) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);
if (!a.ok || !s.ok) {
  console.log(`맥이 만든 낭독이 아직 없습니다(story/${id}/${key}). 이번 회차는 건너뜁니다.`);
  setOut("skip", "true");
  process.exit(0);
}
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "narration.m4a"), Buffer.from(await a.arrayBuffer()));
writeFileSync(join(out, "segments.json"), Buffer.from(await s.arrayBuffer()));
console.log(`낭독 받음: story/${id}/${key}`);
setOut("skip", "false");
