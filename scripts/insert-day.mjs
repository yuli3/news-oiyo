#!/usr/bin/env node
// Hermes 무인 발행용: 새로 sync 한 news.json 에서 하루치만 꺼내, 이미 발행된 news.json 에 끼운다.
// 확인된 글(src/data/translations/<date>/<id>.md)이 없는 항목은 싣지 않는다. 다른 날짜는 한 글자도 바꾸지 않는다.
// usage: node scripts/insert-day.mjs --date YYYY-MM-DD --base published.json --out src/data/news.json [--min 15]
//        (--out 파일은 실행 전에 `npm run sync` 결과여야 한다)
// exit 0 = 끼움, 3 = 실을 항목이 너무 적음, 4 = 그 날짜가 이미 발행됨
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { loadTranslations } from "./lib/translations.mjs";

/** 첫 문장만. 소수점에서 끊지 않는다. */
export const firstSentence = (s) => String(s ?? "").match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0].trim() ?? String(s ?? "").trim();

/**
 * @param {{days: any[], market?: any}} published
 * @param {{days: any[], market?: any, generatedAt?: string}} synced
 * @param {string} date
 * @param {Set<string>} verified 확인된 글이 있는 항목 id
 */
export function insertDay(published, synced, date, verified) {
  const day = synced.days.find((d) => d.date === date);
  if (!day) throw new Error(`no day ${date} in synced news.json`);
  const items = day.items.filter((it) => verified.has(it.id));
  // 수집기 요약은 보류된 기사를 말할 수 있어, 실제로 싣는 기사의 확인된 요약으로 다시 만든다.
  const summary = items.slice(0, 3).map((it) => firstSentence(it.summary)).join(" ");
  const rest = published.days.filter((d) => d.date !== date);
  const days = [...rest, { ...day, summary, items }].sort((a, b) => (a.date < b.date ? 1 : -1));
  return { payload: { ...published, generatedAt: synced.generatedAt, days, market: synced.market ?? published.market }, kept: items.length, held: day.items.length - items.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k, d = null) => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1] : d; };
  const date = arg("date"), out = arg("out", "src/data/news.json"), min = Number(arg("min", "15"));
  const published = JSON.parse(readFileSync(arg("base"), "utf8"));
  if (published.days.some((d) => d.date === date)) { console.error(`${date} already published`); process.exit(4); }
  const { payload, kept, held } = insertDay(published, JSON.parse(readFileSync(out, "utf8")), date, new Set(loadTranslations({ date }).keys()));
  if (kept < min) { console.error(`${date}: only ${kept} verified items (< ${min})`); process.exit(3); }
  writeFileSync(out, JSON.stringify(payload, null, 1), "utf8");
  console.log(`${date}: inserted ${kept} items, held ${held}`);
}
