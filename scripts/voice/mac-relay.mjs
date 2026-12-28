#!/usr/bin/env node
// 맥 목소리 중계 (2026-12-15). Qwen3-TTS(맥 전용)로 쇼츠·사연 나레이션을 미리 만들어 봇 전용 브랜치
// voice-relay 에 올린다. GitHub Actions 렌더(scripts/lib/voice-relay.mjs)가 같은 해시로 받아 쓴다.
// 맥 Hermes 가 매일 08:05 KST(경제 속보 렌더 08:30 전)와 낮 몇 번 부른다. 사람이 손대지 않는 브랜치다.
//
//   QWEN_PYTHON=~/coding/_data/social-voice/.venv-qwen/bin/python node scripts/voice/mac-relay.mjs [econ,ai-wow,tech-picks,story] [--dry]
//
// 이미 있는 해시는 건너뛴다. 새로 만든 AI 쇼츠·테크픽은 해당 워크플로를 다시 돌려(gh workflow run) 목소리를 붙인다.
// 사연(story)은 한 번에 한 편만 만든다(길어서). 경제 속보는 같은 기준 시각(--now 07:50 KST)으로 계획을 맞춘다.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const relay = join(root, ".tmp/voice-relay");
const work = join(root, ".tmp/voice-work");
const py = process.env.QWEN_PYTHON || join(process.env.HOME, "coding/_data/social-voice/.venv-qwen/bin/python");
const dry = process.argv.includes("--dry");
const kinds = (process.argv.slice(2).find((a) => !a.startsWith("--")) || "econ,ai-wow,tech-picks,story").split(",");
const KEEP = 20; // 종류마다 최근 20개만 둔다
const run = (cmd, args, opt = {}) => execFileSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], ...opt });
const sh = (cmd, args, opt) => run(cmd, args, opt).trim();
const kstDay = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
export const econNow = (day = kstDay()) => `${day}T07:50:00+09:00`;

const RENDER = {
  econ: { script: "scripts/render-econ-short.mjs", extra: () => ["--now", econNow()] },
  "ai-wow": { script: "scripts/render-ai-wow-short.mjs", extra: () => [], workflow: "ai-wow-shorts.yml", input: "week" },
  "tech-picks": { script: "scripts/render-tech-pick-short.mjs", extra: () => [], workflow: "tech-picks-shorts.yml", input: "id", refresh: refreshTechPick },
};

// 테크픽 Actions 는 렌더 전에 별·라이선스를 갱신한다(refresh-tech-pick-facts). 맥도 같은 사실로 계획해야 해시가 맞는다.
// 갱신한 데이터 파일은 계획만 뽑고 되돌린다(이 clone 은 매번 origin/main 으로 맞춘다).
function refreshTechPick(p, planOnce) {
  let token = process.env.GH_TOKEN || "";
  try { token ||= sh("gh", ["auth", "token"]); } catch { /* 토큰 없이도 공개 API 는 된다 */ }
  try {
    run("node", ["scripts/refresh-tech-pick-facts.mjs", "--id", p.id], { env: { ...process.env, GH_TOKEN: token } });
    return planOnce();
  } catch (e) { console.warn(`tech-picks: 사실 갱신 실패 ${e.message.split("\n")[0]}`); return null; }
  finally { try { run("git", ["checkout", "-q", "--", "src/data/tech-picks"]); } catch { /* 바뀐 게 없음 */ } }
}

function loadRelay() {
  rmSync(relay, { recursive: true, force: true });
  mkdirSync(relay, { recursive: true });
  try {
    run("git", ["fetch", "--depth=1", "origin", "voice-relay"]);
    run("git", ["--work-tree", relay, "checkout", "FETCH_HEAD", "--", "."]);
    run("git", ["reset", "-q"]); // 위 checkout 이 main 의 index 를 건드리지 않게
  } catch { console.log("voice-relay 브랜치가 아직 없어 새로 만듭니다."); }
}

function toM4a(src, dst) {
  mkdirSync(dirname(dst), { recursive: true });
  // 맥 ffmpeg 9.1_1(12-26)의 내장 aac 인코더가 끝나지 않고 멈춘다 → 애플 인코더(aac_at)를 쓴다.
  // SIGTERM 도 듣지 않으므로 2분이 넘으면 SIGKILL 로 끊는다(12-27·12-29 경제 속보가 목소리 없이 나감).
  run("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", src, "-c:a", "aac_at", "-b:a", "96k", dst], { timeout: 120_000, killSignal: "SIGKILL" });
}

function made() { return { made: new Date().toISOString(), engine: "qwen3-tts-customvoice" }; }

function shortKind(kind) {
  const r = RENDER[kind];
  const plan = join(work, `${kind}.plan.json`);
  const planOnce = () => {
    rmSync(plan, { force: true });
    try { run("node", [r.script, "--plan-only", plan, ...r.extra()]); } catch (e) { console.warn(`${kind}: 계획 실패 ${e.message.split("\n")[0]}`); return null; }
    return existsSync(plan) ? JSON.parse(readFileSync(plan, "utf8")) : null;
  };
  if (kind === "econ" && existsSync(join(relay, "econ", `${kstDay()}.items.json`))) { console.log("econ: 오늘 목소리는 이미 만들었습니다."); return null; }
  let p = planOnce();
  // 테크픽은 오늘(KST) 날짜 편만. 지난 편은 별 수가 바뀌어 해시가 달라지므로, 막지 않으면 맥 clone 이
  // 오늘 머지 전 상태일 때마다 앞 편을 다시 읽히고 워크플로를 다시 돌린다(12-16·12-21에 본 일).
  if (p && kind === "tech-picks" && !String(p.id).startsWith(kstDay())) { console.log(`tech-picks: 최신 편 ${p.id} 이 오늘 편이 아니라 건너뜁니다.`); return null; }
  if (p && r.refresh) p = r.refresh(p, planOnce);
  if (!p) { console.log(`${kind}: 오늘은 만들 영상이 없습니다.`); return null; }
  const dst = join(relay, kind, `${p.key}.m4a`);
  if (existsSync(dst)) { console.log(`${kind}: ${p.id} 이미 있음 (${p.key})`); return null; }
  const seg = join(work, `${kind}.lines.json`);
  const wav = join(work, `${kind}.wav`);
  writeFileSync(seg, JSON.stringify(p.lines, null, 2));
  const rep = JSON.parse(sh(py, [join(root, "scripts/econ-shorts/narrate.py"), seg, wav, String(p.length)]).split("\n").pop());
  toM4a(wav, dst);
  writeFileSync(join(relay, kind, `${p.key}.json`), JSON.stringify({ ...made(), kind, id: p.id, key: p.key, voice: rep.voice, segments: rep.segments, lines: p.lines.map((l) => l.shown || l.text) }, null, 2) + "\n");
  if (kind === "econ" && p.items) writeFileSync(join(relay, "econ", `${p.id}.items.json`), JSON.stringify(p.items, null, 2) + "\n");
  console.log(`${kind}: ${p.id} 목소리 만듦 (${p.key})`);
  return p;
}

export function storyKey(md) { return createHash("sha256").update("qwen-sohee-1\n" + md).digest("hex").slice(0, 16); }

function storyOne() {
  const uploads = JSON.parse(readFileSync(join(root, "story/uploads.json"), "utf8"));
  let done = {};
  try { run("git", ["fetch", "--depth=1", "origin", "senior-story-log"]); done = JSON.parse(sh("git", ["show", "FETCH_HEAD:uploaded.json"])); } catch { /* 아직 올린 편 없음 */ }
  const eps = readdirSync(join(root, "story/episodes"));
  for (const u of uploads) {
    if (done[u.id]?.id) continue; // 이미 유튜브에 올린 편
    const f = eps.find((x) => x.startsWith(`${u.id}-`) && x.endsWith(".md"));
    if (!f) continue;
    const script = join(root, "story/episodes", f);
    const key = storyKey(readFileSync(script, "utf8"));
    const dir = join(relay, "story", u.id, key);
    if (existsSync(join(dir, "narration.m4a"))) continue;
    const out = join(work, "story", u.id);
    rmSync(out, { recursive: true, force: true });
    run(py, [join(root, "story/render/narrate.py"), script, "--out", out], { stdio: ["ignore", "inherit", "inherit"] });
    mkdirSync(dir, { recursive: true });
    toM4a(join(out, "narration.wav"), join(dir, "narration.m4a"));
    writeFileSync(join(dir, "segments.json"), readFileSync(join(out, "segments.json")));
    console.log(`story: ${u.id} 목소리 만듦 (${key})`);
    return u.id;
  }
  console.log("story: 모든 편 목소리가 있습니다.");
  return null;
}

function prune(kind) {
  const d = join(relay, kind);
  if (!existsSync(d)) return;
  const files = readdirSync(d).filter((f) => f.endsWith(".m4a")).map((f) => { let t = 0; try { t = Date.parse(JSON.parse(readFileSync(join(d, f.replace(/\.m4a$/, ".json")), "utf8")).made) || 0; } catch { t = statSync(join(d, f)).mtimeMs; } return { f, t }; }).sort((a, b) => b.t - a.t);
  for (const { f } of files.slice(KEEP)) { rmSync(join(d, f)); rmSync(join(d, f.replace(/\.m4a$/, ".json")), { force: true }); }
  const items = readdirSync(d).filter((f) => f.endsWith(".items.json")).sort().reverse();
  for (const f of items.slice(KEEP)) rmSync(join(d, f));
}

function publish(note) {
  const g = (args) => run("git", args, { cwd: relay });
  writeFileSync(join(relay, "README.md"), "# voice-relay\n\n맥이 Qwen3-TTS 로 만든 쇼츠·사연 나레이션(봇 전용, 사람이 작업하지 않음).\n만드는 곳: scripts/voice/mac-relay.mjs, 쓰는 곳: scripts/lib/voice-relay.mjs.\n");
  rmSync(join(relay, ".git"), { recursive: true, force: true });
  g(["init", "-q", "-b", "voice-relay"]);
  g(["add", "-A"]);
  g(["-c", "user.name=oiyo-voice-relay", "-c", "user.email=voice-relay@users.noreply.github.com", "commit", "-qm", `voice relay: ${note}`]);
  const url = sh("git", ["remote", "get-url", "origin"]);
  g(["push", "-f", url, "voice-relay"]);
}

function main() {
  mkdirSync(work, { recursive: true });
  loadRelay();
  const fresh = [];
  for (const k of kinds) {
    if (k === "story") { const id = storyOne(); if (id) fresh.push({ kind: k, id }); continue; }
    if (!RENDER[k]) { console.warn(`모르는 종류: ${k}`); continue; }
    const p = shortKind(k);
    if (p) fresh.push(p);
    prune(k);
  }
  if (!fresh.length) { console.log("새로 만든 목소리가 없습니다."); return; }
  if (dry) { console.log("--dry: 올리지 않음", fresh.map((f) => `${f.kind}/${f.id}`)); return; }
  publish(fresh.map((f) => `${f.kind}/${f.id}`).join(", "));
  for (const f of fresh) {
    const r = RENDER[f.kind];
    if (!r?.workflow) continue;
    try { run("gh", ["workflow", "run", r.workflow, "-R", "yuli3/news-oiyo", "-f", `${r.input}=${f.id}`]); console.log(`다시 렌더: ${r.workflow} ${f.id}`); }
    catch (e) { console.warn(`워크플로 실행 실패(${r.workflow}): ${e.message.split("\n")[0]}`); }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
