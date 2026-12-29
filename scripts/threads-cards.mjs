#!/usr/bin/env node
// 스레드 글 카드 그림 (2026-12-26). social/threads-queue.json 항목의 card 칸을 1080×1350 PNG로 그린다.
// 모양은 「꼭 챙기세요」 인스타 카드와 같은 OIYO 통장 결(company-brain projects/oiyo-ecosystem/design/oiyo-tongjang-style-2026-12-25.md):
// 왼쪽 초록 띠, 빨간 머리말, 바탕체 제목, 줄 긋기 표, 큰 숫자 하나. 글씨 크기는 넷(64·34·30·24) + 큰 숫자.
//
//   node scripts/threads-cards.mjs [--queue social/threads-queue.json] [--out social/media/threads] [--only <slug>] [--fonts <Pretendard woff2 폴더>]
//
// Playwright(크로미움)가 있어야 한다. 본문 글꼴 Pretendard는 --fonts 폴더(npm pretendard dist/web/static/woff2)에서,
// 제목 Gowun Batang은 Google Fonts에서 읽는다. 둘 다 없으면 시스템 글꼴로 그려지니 결과를 꼭 눈으로 본다.
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { createRequire } from "node:module";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// 항목 card.section 이 있으면 머리줄 이름을 바꾼다(기본 「돈·혜택 한 줄」).
// large: 인스타 캐러셀용(폰에서 읽히게 표 글씨 40px 이상, 작은 글씨 30px 이상). section·brand: 머리줄·꼬리 이름.
export function cardHtml(card, { asof, fonts, large = false, section = "돈·혜택 한 줄", brand = "OIYO" } = {}) {
  // setContent 페이지는 file:// 글꼴을 못 읽어 data: 주소로 넣는다.
  const face = (w, f) => fonts && existsSync(`${fonts}/${f}`) ? `@font-face{font-family:Pretendard;font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(`${fonts}/${f}`).toString("base64")}) format("woff2")}` : "";
  const rows = card.rows.map(([a, b, c]) => `<tr><td class="a">${esc(a)}</td><td class="b">${esc(b)}</td><td class="c${(String(c).match(/[가-힣]/g) || []).length >= 4 ? " long" : ""}">${esc(c)}</td></tr>`).join("");
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&display=swap" rel="stylesheet">
<style>${face(400, "Pretendard-Regular.woff2")}${face(600, "Pretendard-SemiBold.woff2")}${face(700, "Pretendard-Bold.woff2")}
*{margin:0;box-sizing:border-box}
html,body{width:1080px;height:1350px}
body{background:#e9ecea;font-family:Pretendard,"Apple SD Gothic Neo",sans-serif;color:#1d2321}
.page{position:absolute;left:62px;top:0;width:956px;height:1350px;background:#edf6f3;padding:84px 74px 150px 106px;display:flex;flex-direction:column}
.page:before{content:"";position:absolute;left:0;top:0;bottom:0;width:28px;background:#11695c}
.k{font-size:24px;font-weight:700;color:#d9452b;letter-spacing:.02em}
h1{font-family:"Gowun Batang",serif;font-weight:700;font-size:64px;line-height:1.2;margin-top:22px;word-break:keep-all}
.meta{display:flex;justify-content:space-between;align-items:baseline;margin-top:58px;padding-bottom:20px;border-bottom:4px solid #1d2321}
.meta b{font-size:30px}.meta span{font-size:24px;color:#6b7570}
table{width:100%;border-collapse:collapse}
td{padding:44px 0;border-bottom:1px solid #cfdcd7;vertical-align:baseline}
table.dense td{padding:16px 0}
table.dense td.b{font-size:28px}
table.dense td.c{font-size:28px}
table.dense td.c.long{font-size:24px}
td.a{font-size:24px;color:#6b7570;width:150px;white-space:nowrap}
td.b{font-size:32px;font-weight:600;word-break:keep-all;padding-right:16px}
td.c{font-size:34px;font-weight:700;text-align:right;white-space:nowrap}
td.c.long{font-size:26px;font-weight:600;color:#38423e}
.big{display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto}
.big span{font-size:24px;color:#4f5a55;max-width:340px;word-break:keep-all;padding-bottom:18px}
.big b{font-family:"Gowun Batang",serif;font-size:120px;line-height:1;color:#11695c;white-space:nowrap}
.big b.s{font-size:92px}
.big span{flex:1;margin-right:24px}
.foot{position:absolute;left:106px;right:74px;bottom:44px;border-top:1px solid #cfdcd7;padding-top:22px;display:flex;justify-content:space-between;font-size:22px;color:#6b7570}
${large ? `.k{font-size:34px}h1{font-size:68px}.meta{margin-top:40px}.meta b{font-size:36px}.meta span{font-size:30px}
td{padding:46px 0}td.a{font-size:34px;width:170px}td.b{font-size:42px}td.c{font-size:44px}td.c.long{font-size:40px}
table.dense td{padding:32px 0}table.dense td.a{font-size:34px;width:96px}table.dense td.b{font-size:42px}table.dense td.c{font-size:42px}table.dense td.c.long{font-size:40px}
.big span{font-size:32px;max-width:420px}.big b{font-size:116px}.big b.s{font-size:88px}.foot{font-size:30px;bottom:40px}` : ""}
</style></head><body><div class="page">
<div class="k">${esc(card.kicker)}</div><h1>${esc(card.title)}</h1>
<div class="meta"><b>${esc(section)}</b><span>기준일 ${esc(asof)}</span></div>
<table class="${card.dense ? "dense" : ""}">${rows}</table>
<div class="big"><span>${esc(card.bigLabel || "")}</span><b class="${String(card.big).length > 6 ? "s" : ""}">${esc(card.big)}</b></div>
<div class="foot"><span>출처 ${esc(card.src)}</span><span>${esc(brand)}</span></div>
</div></body></html>`;
}

async function main() {
  const queue = JSON.parse(readFileSync(arg("--queue", "social/threads-queue.json"), "utf8"));
  const out = arg("--out", "social/media/threads"), only = arg("--only", ""), fonts = arg("--fonts", "");
  const asof = arg("--asof", queue.asof || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "."));
  const { chromium } = createRequire(import.meta.url)("playwright");
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  let n = 0;
  for (const item of queue.items) {
    if (!item.card || (only && item.slug !== only)) continue;
    await page.setContent(cardHtml(item.card, { asof, fonts, ...(item.card.section ? { section: item.card.section } : {}) }), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${out}/${item.slug}.png` });
    console.log(`${out}/${item.slug}.png`);
    n++;
  }
  await browser.close();
  console.log(`카드 ${n}장`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message || e); process.exit(1); });
