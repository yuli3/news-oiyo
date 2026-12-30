#!/usr/bin/env node
// 아침 브리핑·주간 정리 초안 (2026-12-30). news.json 에서 후보를 골라 출처를 원문·보도·토론으로 나눠 채운 뼈대를 만든다.
// 헤드라인·오늘 3줄·한 줄 설명은 "TODO"로 남긴다 — 사람이나 에이전트가 그날 확인한 사실로만 채워야 검사(validateDaily)를 통과한다.
// 짐작한 원문 층에는 guess:true 가 붙는다. 원문이 맞는지 열어 보고 지워야 통과한다.
//
//   npm run brief:draft -- --date 2026-12-30                 # 아침 브리핑 초안을 화면에
//   npm run brief:draft -- --date 2026-12-30 --write         # src/data/briefing/daily/<date>.json 에 (이미 있으면 거부)
//   npm run brief:draft -- --week-end 2026-12-27 [--write]   # 주간 정리 초안 (일요일 날짜)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { guessTier, host, isSunday, weekRange } from "./lib/briefing.mjs";
import { itemInScope } from "./lib/story-scope.mjs";

const argv = process.argv.slice(2);
const value = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const date = value("date");
const weekEnd = value("week-end");
const write = argv.includes("--write");
if (!date === !weekEnd) {
  console.error("--date YYYY-MM-DD 또는 --week-end YYYY-MM-DD(일요일) 중 하나를 주세요.");
  process.exit(2);
}
if (weekEnd && !isSunday(weekEnd)) {
  console.error(`--week-end 는 일요일이어야 해요: ${weekEnd}`);
  process.exit(2);
}

const registry = JSON.parse(readFileSync(resolve("scripts/lib/news-pipeline-sources.json"), "utf8")).sources;
const regById = new Map(registry.map((s) => [s.id, s]));
const news = JSON.parse(readFileSync(resolve("src/data/news.json"), "utf8"));

const NAMES = { "news.ycombinator.com": "Hacker News", "news.hada.io": "GeekNews", "lobste.rs": "Lobsters", "reddit.com": "Reddit" };
function sourceOf(url, src) {
  const reg = regById.get(src);
  const sameHost = reg && host(reg.homepage) && host(url).endsWith(host(reg.homepage).split(".").slice(-2).join("."));
  const tier = reg && sameHost ? { tier: reg.type === "primary" ? "primary" : guessTier(url).tier } : guessTier(url);
  return { ...tier, name: (sameHost && reg.name) || NAMES[host(url)] || host(url), url };
}
function sourcesOf(item) {
  const out = [sourceOf(item.url, item.sourceId || item.src)];
  if (item.discussionUrl) out.push({ tier: "community", name: NAMES[host(item.discussionUrl)] || host(item.discussionUrl), url: item.discussionUrl });
  for (const m of item.mentions || []) if (m.url) out.push(sourceOf(m.url, m.sourceId || m.src));
  const seen = new Set();
  return out.filter((s) => s.url.startsWith("https://") && !seen.has(s.url) && seen.add(s.url));
}
// 점수: 큐레이터 점수(로그) + 원문이 있으면 더함 + 한국어 상세 요약이 있으면 더함.
const rank = (item, sources) => Math.log10(1 + (Number(item.score) || 0)) + (sources.some((s) => s.tier === "primary") ? 1 : 0) + (item.detailSummary ? 0.5 : 0);

function candidates(from, to) {
  const out = [];
  for (const day of news.days || []) {
    if (day.date < from || day.date > to) continue;
    for (const item of day.items || []) {
      if (item.storyOf || !itemInScope(item)) continue;
      const sources = sourcesOf(item);
      out.push({ date: day.date, item, sources, rank: rank(item, sources) });
    }
  }
  return out.sort((a, b) => b.rank - a.rank);
}
const titleOf = (it) => it.titleKo || it.title;
const lineOf = (it) => `TODO ${String(it.detailSummary || it.summary || "").slice(0, 80)}`;
const repo = (c) => c.item.sourceId === "github" || c.item.src === "github";

let draft;
let target;
if (date) {
  const list = candidates(date, date);
  if (!list.length) { console.error(`${date} 뉴스가 없어요.`); process.exit(1); }
  const news1 = list.filter((c) => !repo(c));
  const lead = news1.find((c) => c.sources.some((s) => s.tier === "primary")) ?? news1[0];
  draft = {
    date,
    headline: "TODO 32자 안의 헤드라인",
    today: ["TODO 1", "TODO 2", "TODO 3"],
    lead: { title: titleOf(lead.item), body: [lineOf(lead.item)], why: "TODO 왜 중요해요", itemId: lead.item.id, sources: lead.sources },
    quick: news1.filter((c) => c !== lead).slice(0, 6).map((c) => ({ title: titleOf(c.item), line: lineOf(c.item), itemId: c.item.id, sources: c.sources })),
    launches: list.filter(repo).slice(0, 3).map((c) => ({ name: c.item.title.replace(/^.*\//, ""), line: lineOf(c.item), url: c.item.url, via: "GitHub Trending" })),
  };
  target = resolve(`src/data/briefing/daily/${date}.json`);
} else {
  const { from, to } = weekRange(weekEnd);
  const list = candidates(from, to).filter((c) => !repo(c) && c.sources.some((s) => s.tier === "primary"));
  draft = {
    end: weekEnd,
    published: new Date().toISOString().slice(0, 10),
    headline: "TODO 32자 안의 헤드라인",
    intro: "TODO 들어가는 말",
    top: list.slice(0, 5).map((c) => ({ date: c.date, title: titleOf(c.item), line: lineOf(c.item), why: "TODO 왜 중요해요", itemId: c.item.id, sources: c.sources })),
    candidates: list.slice(5, 15).map((c) => ({ date: c.date, title: titleOf(c.item), itemId: c.item.id })),
  };
  target = resolve(`src/data/briefing/weekly/${weekEnd}.json`);
}

const text = `${JSON.stringify(draft, null, 2)}\n`;
if (!write) {
  process.stdout.write(text);
  process.exit(0);
}
if (existsSync(target)) {
  console.error(`이미 있어요: ${target} — 덮어쓰지 않았어요.`);
  process.exit(1);
}
writeFileSync(target, text);
console.error(`초안을 썼어요: ${target}\nTODO·guess 를 모두 채우고 지운 뒤(주간은 candidates 도 지움) npm test 로 확인하세요.`);
