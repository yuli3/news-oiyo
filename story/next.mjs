#!/usr/bin/env node
// 「소문난썰방」(처음 이름 사연먼저읽을게요) 다음에 올릴 편 고르기 (2026-12-01, senior-story.yml).
//   node story/next.mjs --log <uploaded.json> --out <meta.json> [--episode ep003]
// story/uploads.json 순서대로, log 에 youtube id 가 없는 첫 편을 고른다. 고른 편의 대본 경로와
// upload-econ-short.mjs 가 읽는 모양({ youtube: {...} })의 meta JSON 을 만들고, GITHUB_OUTPUT 에 id·script 를 쓴다.
import { appendFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };

export const TAGS = ["사연", "사연낭독", "오디오북", "인생이야기", "감동사연", "소문난썰방", "썰방", "창작사연", "라디오사연"];

export function pickNext(uploads, log, wanted) {
  if (wanted) return uploads.find((u) => u.id === wanted) || null;
  const done = new Set(Object.entries(log).filter(([, v]) => v?.id).map(([k]) => k));
  return uploads.find((u) => !done.has(u.id)) || null;
}

// 하루 한 편: Hermes 가 정시에 workflow_dispatch 로 걸고 GitHub cron 이 몇 시간 늦게 예비로 또 돈다(2026-12-21).
// 늦은 예비 실행이 다음 편까지 올리지 않도록, 오늘(KST) 이미 올린 편이 있으면 건너뛴다. --episode 로 고르면 예외.
const kstDay = (d) => new Date(new Date(d).getTime() + 9 * 3600e3).toISOString().slice(0, 10);
export function uploadedToday(log, now = new Date()) {
  const today = kstDay(now);
  return Object.entries(log).find(([, v]) => v?.id && v.uploadedAt && kstDay(v.uploadedAt) === today)?.[0] || null;
}

export function toMeta(u) {
  return {
    id: u.id,
    youtube: {
      title: u.title,
      description: u.description,
      categoryId: "22", // 사람 및 블로그
      tags: TAGS,
      shorts: false,
      containsSyntheticMedia: u.alteredOrSynthetic !== false,
    },
  };
}

function main() {
  const uploads = JSON.parse(readFileSync(join(here, "uploads.json"), "utf8"));
  const logPath = arg("--log");
  const log = logPath && existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : {};
  const wanted = arg("--episode") || "";
  const out = process.env.GITHUB_OUTPUT;
  const done = wanted ? null : uploadedToday(log);
  if (done) {
    console.log(`오늘은 이미 ${done} 을 올렸습니다. 하루 한 편이라 건너뜁니다(특정 편은 episode 입력으로).`);
    if (out) appendFileSync(out, "skip=true\n");
    return;
  }
  const u = pickNext(uploads, log, wanted);
  if (!u) {
    console.log("올릴 편이 남지 않았습니다.");
    if (out) appendFileSync(out, "skip=true\n");
    return;
  }
  const script = readdirSync(join(here, "episodes")).find((f) => f.startsWith(`${u.id}-`) && f.endsWith(".md"));
  if (!script) throw new Error(`${u.id} 대본이 story/episodes 에 없습니다.`);
  writeFileSync(arg("--out"), JSON.stringify(toMeta(u), null, 2) + "\n");
  console.log(`다음 편: ${u.id} ${u.title}`);
  if (out) appendFileSync(out, `skip=false\nid=${u.id}\nscript=story/episodes/${script}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
