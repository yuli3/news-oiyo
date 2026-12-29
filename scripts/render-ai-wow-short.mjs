#!/usr/bin/env node
// 「이번 주 AI로 만든 놀라운 것 N선」 60초 세로 쇼츠(1080x1920) 렌더러 (2026-11-25).
// src/data/ai-wow/<week>.json 의 앞 7개 항목을 글자 카드로 그린다. 원작자의 영상·이미지는 쓰지 않는다(링크는 설명란).
// 장면 HTML → Playwright 스크린샷 → ffmpeg. 배경음·나레이션은 경제 속보 쇼츠의 music.py·narrate.py 를 같이 쓴다.
//
//   node scripts/render-ai-wow-short.mjs [--week 2026-W48] [--out reports/ai-wow-shorts]
//   node scripts/render-ai-wow-short.mjs --launch gpt-6-3-astra   (출시 특집, src/data/ai-launch/<slug>.json)
//   (Playwright 가 repo 에 없으면 NODE_PATH=$(npm root -g))
import { markVoice, prepareVoice } from "./lib/voice-relay.mjs";
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLaunchMeta, buildMeta, launchNarration, narrationLines, shortItems, timeline, validateIssue, validateLaunch, weekLabel } from "./lib/ai-wow.mjs";
import { aiWowScenes, captureFrames, PROFILES, renderShortVideo } from "./lib/social-render.mjs";
import { speakKo } from "./lib/econ-shorts.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function loadIssue() {
  const dir = join(root, "src/data/ai-wow");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const want = arg("--week");
  const file = want ? `${want}.json` : files.at(-1);
  if (!files.includes(file)) throw new Error(`호 없음: ${file}`);
  const issue = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const errs = validateIssue(issue, file);
  if (errs.length) throw new Error(errs.join("\n"));
  return issue;
}

/** 출시 특집 하나를 쇼츠 원본 모양으로 읽는다. */
function loadLaunch(slug) {
  const file = `${slug}.json`;
  const l = JSON.parse(readFileSync(join(root, "src/data/ai-launch", file), "utf8"));
  const errs = validateLaunch(l, file);
  if (errs.length) throw new Error(errs.join("\n"));
  return l;
}

/** 주간 호와 출시 특집의 다른 점(표지·끝 화면·문구)만 모은다. */
function loadSource() {
  const slug = arg("--launch");
  if (slug) {
    const l = loadLaunch(slug);
    return {
      key: l.slug, issue: l, meta: buildLaunchMeta(l), lines: launchNarration(l),
      kicker: "OIYO 테크픽 · 실사용 모음", badge: l.model.name, head: "실사용 모음",
      intro: `<div class=sub>${esc(l.model.maker)}</div><div class=big style="font-size:104px">${esc(l.model.name)}<br>실제로 해 본 것<br>${shortItems(l).length}가지</div>`,
      outroHead: `공식 발표·만든 사람·원문 링크<br>전체 ${l.items.length}가지는 여기에`, outroBig: "새 AI<br>실사용 모음", outroUrl: `news.oiyo.net/ai/launch/${l.slug}`,
    };
  }
  const issue = loadIssue();
  return {
    key: issue.week, issue, meta: buildMeta(issue), lines: narrationLines(issue),
    kicker: "OIYO · AI 위클리", badge: weekLabel(issue), head: "AI로 만든 놀라운 것",
    intro: `<div class=sub>이번 주</div><div class=big>AI로 만든<br>놀라운 것<br>${shortItems(issue).length}선</div>`,
    outroHead: `만든 사람과 원문 링크<br>전체 ${issue.items.length}선은 여기에`, outroBig: "매주 수요일<br>AI 위클리", outroUrl: "news.oiyo.net/ai/wow",
  };
}

export async function main() {
  const src = loadSource();
  const { issue, key, meta } = src;
  const outDir = resolve(arg("--out") || join(root, "reports/ai-wow-shorts"));
  const items = shortItems(issue);
  const tl = timeline(items.length);
  const tmp = join(root, ".tmp/ai-wow-shorts", key);
  mkdirSync(tmp, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  const setOut = (k, v) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);

  const lead = 0.35;
  const lines = src.lines.map((text, i) => ({
    text: speakKo(text), shown: text,
    start: Math.round((tl.starts[i] + lead) * 100) / 100,
    max: Math.round((tl.durs[i] - lead - tl.fade - 0.25) * 100) / 100,
  }));
  const voice = await prepareVoice({ kind: "ai-wow", id: key, lines, length: tl.length, tmp });
  markVoice(meta, voice);

  const frames = aiWowScenes(src).map((html, i) => ({
    html, file: join(tmp, `s${i}.html`), path: join(tmp, `s${i}.png`),
  }));
  const pngs = await captureFrames(frames, { profile: PROFILES.aiWow });
  const seed = Number(key.replace(/\D/g, "")) || key.length * 7919;
  const mp4 = join(outDir, `${key}.mp4`);
  renderShortVideo({ root, tmp, pngs, tl, voice, seed, mp4 });
  writeFileSync(join(outDir, `${key}.json`), JSON.stringify({ ...meta, length: tl.length, video: `${key}.mp4`, narration: voice ? { engine: voice.engine, voice: voice.voice, key: voice.key } : null }, null, 2) + "\n");
  console.log(mp4);
  setOut("week", key);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
