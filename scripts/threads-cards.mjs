#!/usr/bin/env node
// 스레드 글 카드 그림 (2026-12-26). social/threads-queue.json 항목의 card 칸을 1080×1350 PNG로 그린다.
// 모양은 「꼭 챙기세요」 인스타 카드와 같은 OIYO 통장 결(company-brain projects/oiyo-ecosystem/design/oiyo-tongjang-style-2026-12-25.md):
// 왼쪽 초록 띠, 빨간 머리말, 바탕체 제목, 줄 긋기 표, 큰 숫자 하나. 글씨 크기는 넷(64·34·30·24) + 큰 숫자.
//
//   node scripts/threads-cards.mjs [--queue social/threads-queue.json] [--out social/media/threads] [--only <slug>] [--fonts <Pretendard woff2 폴더>]
//
// Playwright(크로미움)가 있어야 한다. 본문 글꼴 Pretendard는 --fonts 폴더(npm pretendard dist/web/static/woff2)에서,
// 제목 Gowun Batang은 Google Fonts에서 읽는다. 둘 다 없으면 시스템 글꼴로 그려지니 결과를 꼭 눈으로 본다.
import { readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cardHtml, captureFrames, PROFILES } from "./lib/social-render.mjs";
export { cardHtml } from "./lib/social-render.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };

export async function main() {
  const queue = JSON.parse(readFileSync(arg("--queue", "social/threads-queue.json"), "utf8"));
  const out = arg("--out", "social/media/threads"), only = arg("--only", ""), fonts = arg("--fonts", "");
  const asof = arg("--asof", queue.asof || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "."));
  mkdirSync(out, { recursive: true });
  const frames = queue.items.filter((item) => item.card && (!only || item.slug === only)).map((item) => ({
    html: cardHtml(item.card, { asof, fonts, ...(item.card.section ? { section: item.card.section } : {}) }),
    path: `${out}/${item.slug}.png`,
  }));
  await captureFrames(frames, { profile: PROFILES.threads, waitUntil: "networkidle" });
  for (const frame of frames) console.log(frame.path);
  const n = frames.length;
  console.log(`카드 ${n}장`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message || e); process.exit(1); });
