#!/usr/bin/env node
// 매일 뉴스(src/data/news.json)에서 지식 시간선의 새 점 후보를 골라 src/data/knowledge-timeline/inbox.json 에 덧붙인다.
// `npm run update` 마지막 단계. 후보는 검토 전(pending)이라 시간선 정본에는 오르지 않는다.
// 검토: 원문을 읽고 점으로 올릴 것은 <id>.json events에 넣고 후보 status를 "added"(+eventId)로, 아니면 "rejected".
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { updateInbox } from "./lib/knowledge-timeline.mjs";

const dir = new URL("../src/data/knowledge-timeline/", import.meta.url);
const news = JSON.parse(readFileSync(new URL("../src/data/news.json", import.meta.url), "utf8"));
const timelines = readdirSync(dir)
  .filter((f) => f.endsWith(".json") && f !== "inbox.json")
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")));
const inboxUrl = new URL("inbox.json", dir);
const inbox = JSON.parse(readFileSync(inboxUrl, "utf8"));
// 처음(scannedThrough 없음)에는 최근 14일만 본다. 그 뒤로는 지난번 본 날부터.
const sorted = news.days.map((d) => d.date).sort();
const from = inbox.scannedThrough ?? sorted.at(-14) ?? "0000";
const days = news.days.filter((d) => d.date >= from);
const { inbox: next, added } = updateInbox(timelines, days, inbox);
next.scannedThrough = news.days.map((d) => d.date).sort().at(-1) ?? inbox.scannedThrough;
writeFileSync(inboxUrl, JSON.stringify(next, null, 1) + "\n");
console.log(`timeline inbox: +${added.length} 후보, 검토 대기 ${next.candidates.filter((c) => c.status === "pending").length}건 (scannedThrough ${next.scannedThrough})`);
