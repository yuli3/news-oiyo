#!/usr/bin/env node
// 「꼭 챙기세요」 주간 카드 뉴스(인스타 캐러셀) 그림 (2026-12-28).
// social/kkok/<주>.json의 cards를 순서대로 1080×1350 JPEG(인스타 API는 사진을 JPEG만 받음)로 그린다.
// { card } = 새 카드, { from: "<threads-queue slug>", set: {...} } = 스레드 카드를 가져와 칸만 바꿈. 글씨는 large(폰에서 읽히는 크기).
//
//   node scripts/kkok-cards.mjs social/kkok/w01.json [--out social/media/kkok] [--fonts <Pretendard woff2 폴더>]
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { cardHtml } from "./threads-cards.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };

export function kkokCards(spec, threads) {
  return spec.cards.map((c, n) => {
    if (c.card) return c.card;
    const src = threads.items.find((i) => i.slug === c.from)?.card;
    if (!src) throw new Error(`${n}번 카드: 스레드 대기열에 ${c.from} 카드가 없음`);
    return { ...src, ...(c.set || {}) };
  });
}

async function main() {
  const spec = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const threads = JSON.parse(readFileSync(arg("--threads", "social/threads-queue.json"), "utf8"));
  const out = arg("--out", "social/media/kkok"), fonts = arg("--fonts", "");
  const { chromium } = createRequire(import.meta.url)("playwright");
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const cards = kkokCards(spec, threads);
  for (const [n, card] of cards.entries()) {
    await page.setContent(cardHtml(card, { asof: spec.asof, fonts, large: true, section: "꼭 챙기세요", brand: "꼭 챙기세요 · OIYO" }), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const path = `${out}/${spec.week}-${String(n).padStart(2, "0")}.jpg`;
    await page.screenshot({ path, type: "jpeg", quality: 92 });
    console.log(path);
  }
  await browser.close();
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message || e); process.exit(1); });
