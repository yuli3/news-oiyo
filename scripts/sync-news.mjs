#!/usr/bin/env node
// company-brain 트렌드 노트(trends/*.md) → src/data/news.json 동기화.
// 빌드는 이 JSON만 읽는다(레포 밖 파일을 빌드에서 읽지 않기 — Cloudflare 규칙).
// usage: node scripts/sync-news.mjs   (`npm run update`의 sync 단계 또는 직접 실행)
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { adaptTrendSignals } from "./lib/news-pipeline-adapter.mjs";
import { loadTranslations, applyTranslation } from "./lib/translations.mjs";
import { clusterSameStories } from "./lib/mentions.mjs";
import { carriedDays } from "./lib/news-preserve.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BRAIN = join(process.env.HOME, "coding", "company-brain");
const TRENDS = join(BRAIN, "AI-Sessions", "wiki", "sources", "trends");
const MARKET = join(BRAIN, "reports", "market-latest.json");
const OUT = join(__dirname, "..", "src", "data", "news.json");
const SOURCE_REGISTRY = JSON.parse(readFileSync(new URL("./lib/news-pipeline-sources.json", import.meta.url), "utf8"));

if (!existsSync(TRENDS)) {
  console.error("trends dir not found:", TRENDS);
  process.exit(1);
}

// Days are read newest-first, so the FIRST time we see a story we keep it (its most
// recent appearance) and drop the older repeats. oiyo.news-source v1 supplies
// canonicalUrl + contentHash, so URL mirrors and same-title mirrors share one rule.
const seenCanonicalUrls = new Set();
const seenContentHashes = new Set();
let dropped = 0;
let evergreenProposalCount = 0;
let storyGroups = 0;
let storyAbsorbed = 0;

const dateFiles = readdirSync(TRENDS).filter((x) => /^\d{4}-\d{2}-\d{2}\.md$/.test(x)).sort();

// gap 감지 전용(로그만 남긴다, 파일은 안 만든다) — trend_scout.py가 며칠 못 돌면
// (맥 오프라인 등) 조용히 파일이 비고, sync는 있는 파일만 처리하느라 이걸 못 알아챈다.
// 여기서 콘솔에 명시적으로 남기면 수동 실행이나 CI 로그에서 공백을 바로 확인할 수 있다.
if (dateFiles.length) {
  const missing = [];
  // UTC로 파싱+포맷 양쪽을 고정해야 로컬 타임존(Asia/Seoul 등)에서 날짜가
  // 하루씩 밀리는 off-by-one을 피할 수 있다.
  let d = new Date(dateFiles[0].replace(".md", "") + "T00:00:00Z");
  const last = new Date(dateFiles[dateFiles.length - 1].replace(".md", "") + "T00:00:00Z");
  const have = new Set(dateFiles.map((f) => f.replace(".md", "")));
  while (d < last) {
    const iso = d.toISOString().slice(0, 10);
    if (!have.has(iso)) missing.push(iso);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  if (missing.length) {
    console.warn(`gap detected in trends dir: ${missing.length} day(s) missing (${missing[0]}..${missing[missing.length - 1]}) — not backfilled, see news/AGENTS.md — 수집은 news/scripts/collect-news.mjs`);
  }
}

// 2026-10-13: agent-authored summary + 본문 번역 (src/data/translations/<date>/<id>.md)
const translations = loadTranslations();
let translated = 0;

// 2026-12-20: 노트가 이 맥에 없는 날짜(2026-11-15..12-12 등)는 이미 발행된 news.json
// 값을 그대로 이어 간다. 없으면 전체 sync 한 번에 발행된 26일치가 조용히 사라졌다.
// 근거: scripts/lib/news-preserve.mjs 머리말.
let prevPayload = null;
if (existsSync(OUT)) {
  try { prevPayload = JSON.parse(readFileSync(OUT, "utf8")); } catch { /* rebuilt below */ }
}
const noteDates = new Set(dateFiles.map((f) => f.replace(".md", "")));
const carried = new Map(carriedDays(prevPayload?.days, noteDates).map((d) => [d.date, d]));
const allDates = [...new Set([...noteDates, ...carried.keys()])].sort().reverse();
let carriedItems = 0;

const days = [];
for (const date of allDates) {
  if (carried.has(date)) {
    const prev = carried.get(date);
    const items = [];
    for (const item of prev.items ?? []) {
      // 같은 소식은 가장 최근 날짜에만 남긴다는 규칙을 이어 간 날에도 똑같이 적용한다.
      if (seenCanonicalUrls.has(item.canonicalUrl) || seenContentHashes.has(item.contentHash)) {
        dropped++;
        continue;
      }
      if (item.canonicalUrl) seenCanonicalUrls.add(item.canonicalUrl);
      if (item.contentHash) seenContentHashes.add(item.contentHash);
      const out = { ...item };
      if (translations.has(out.id)) { applyTranslation(out, translations.get(out.id)); translated++; }
      items.push(out);
    }
    carriedItems += items.length;
    if (items.length || prev.summary) days.push({ ...prev, items });
    continue;
  }
  const f = `${date}.md`;
  const md = readFileSync(join(TRENDS, f), "utf8");

  const summary = (md.match(/## Summary\s+([\s\S]*?)(\n## |$)/) || [])[1]?.trim() ?? "";

  const parsedItems = [];
  const signals = (md.match(/## Top signals\s+([\s\S]*?)(\n## |$)/) || [])[1] ?? "";
  // 형식: - [HN ▲1392] [title](url)
  const re = /^- \[(\w+)[^\d\]]*(\d+)?\] \[([^\]]+)\]\(([^)]+)\)/gm;
  let m;
  while ((m = re.exec(signals))) {
    parsedItems.push({ src: m[1], score: m[2] ? Number(m[2]) : null, title: m[3], url: m[4] });
  }

  const sourcePath = join(TRENDS, `${date}.sources.json`);
  let rawItems = parsedItems;
  let fetchedAt = `${date}T00:00:00.000Z`;
  let corrections = [];
  if (existsSync(sourcePath)) {
    const envelope = JSON.parse(readFileSync(sourcePath, "utf8"));
    if (envelope.schema !== "oiyo.trend-signals.raw" || envelope.schemaVersion !== 1) {
      throw new TypeError(`raw source schema/version mismatch: ${sourcePath}`);
    }
    rawItems = envelope.items;
    fetchedAt = envelope.fetchedAt;
    corrections = envelope.corrections ?? [];
  }
  // Fail closed per item: malformed/unregistered/non-HTTPS signals are omitted
  // and counted, while one legacy record cannot prevent all valid news syncing.
  const batch = adaptTrendSignals(rawItems, SOURCE_REGISTRY, { fetchedAt, corrections, strict: false });
  for (const rejected of batch.dropped.filter(({ index }) => index !== undefined)) {
    console.warn(`${date}: dropped source item ${rejected.index}: ${rejected.reason}`);
  }
  dropped += batch.dropped.length;
  evergreenProposalCount += batch.evergreenProposals.length;
  const items = [];
  for (const item of batch.items) {
    if (seenCanonicalUrls.has(item.canonicalUrl) || seenContentHashes.has(item.contentHash)) {
      dropped++;
      continue;
    }
    seenCanonicalUrls.add(item.canonicalUrl);
    seenContentHashes.add(item.contentHash);
    let domain = "";
    try { domain = new URL(item.canonicalUrl).hostname.replace(/^www\./, ""); } catch { /* already validated */ }
    const out = { ...item, domain };
    if (translations.has(out.id)) { applyTranslation(out, translations.get(out.id)); translated++; }
    items.push(out);
  }

  // 같은 날 같은 소식은 대표 기사 하나로 묶고 나머지는 출처 배지로 남긴다(2026-11-24).
  const clustered = clusterSameStories(items);
  storyGroups += clustered.grouped;
  storyAbsorbed += clustered.absorbed;

  const ideas = [];
  const ideaBlock = (md.match(/## 도출된 아이디어[^\n]*\s+([\s\S]*?)$/) || [])[1] ?? "";
  const ir = /^- \*\*([^*]+)\*\* — (.+)$/gm;
  let im;
  while ((im = ir.exec(ideaBlock))) ideas.push({ title: im[1].trim(), hypothesis: im[2].trim() });

  if (items.length || summary) days.push({ date, summary, items, ideas });
}

// 증시(미국·한국) — collect-market.mjs 가 쓰는 market-latest.json을 그대로 동봉
let market = null;
if (existsSync(MARKET)) {
  try { market = JSON.parse(readFileSync(MARKET, "utf8")); } catch { /* skip broken file */ }
}
// 시세 파일이 없거나 깨졌으면 발행된 시세를 지우지 않고 그대로 둔다(2026-12-20).
if (!market && prevPayload?.market) market = prevPayload.market;

const sourceContract = {
  schema: "oiyo.news-source",
  schemaVersion: 1,
  corrections: "append-only",
  evergreenMode: "propose-only",
};
const payload = { generatedAt: new Date().toISOString(), sourceContract, days, market };
const dryRun = process.env.NEWS_SYNC_DRY_RUN === "1";
if (!dryRun) writeFileSync(OUT, JSON.stringify(payload, null, 1), "utf8");
console.log(`${dryRun ? "validated" : "synced"} ${days.length} day(s), ${days.reduce((s, d) => s + d.items.length, 0)} items (deduped/dropped ${dropped}), evergreen proposals=${evergreenProposalCount} (not published), market=${market ? "ok" : "none"}, translations=${translated}, same-story groups=${storyGroups} (absorbed ${storyAbsorbed}), carried from published news.json=${carried.size} day(s)/${carriedItems} items${dryRun ? "" : " → src/data/news.json"}`);
