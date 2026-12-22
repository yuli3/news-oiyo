import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { candidateReason, nextSteps, normalizeUrl, relatedNews, termPattern, updateInbox, validate } from "../scripts/lib/knowledge-timeline.mjs";

const ai = JSON.parse(readFileSync(new URL("../src/data/knowledge-timeline/ai.json", import.meta.url), "utf8"));
const inbox = JSON.parse(readFileSync(new URL("../src/data/knowledge-timeline/inbox.json", import.meta.url), "utf8"));

test("AI 시간선 자료가 규칙을 지킨다 (원문·선행 순서·막힌 이유)", () => {
  assert.deepEqual(validate(ai), []);
  assert.ok(nextSteps(ai).length > 0);
  for (const e of ai.events) assert.ok(e.summary.length > 10 && e.who && e.where, e.id);
});

test("받은편지함 후보는 모두 검토 상태와 주소를 가진다", () => {
  for (const c of inbox.candidates) {
    assert.ok(["pending", "added", "rejected"].includes(c.status), c.url);
    if (c.status === "added") assert.ok(ai.events.some((e: { id: string }) => e.id === c.eventId), `added인데 점이 없음: ${c.url}`);
    assert.match(c.url, /^https?:\/\//);
  }
});

test("영어 낱말은 단어 경계로 찾는다", () => {
  assert.ok(termPattern("rag").test("a rag pipeline"));
  assert.ok(!termPattern("rag").test("cloud storage"));
  assert.ok(termPattern("환각").test("ai 환각 줄이기"));
});

const tiny = {
  id: "t", title: "t", checked: "2026-12-22", eras: [{ id: "a", title: "a", from: 1900, to: 2100 }],
  events: [
    { id: "x", year: 2000, title: "X", kind: "paper", status: "solved", who: "w", where: "w", summary: "s", source: { title: "x", url: "https://arxiv.org/abs/1" }, match: ["hallucination"] },
    { id: "gap", year: 2001, title: "G", kind: "problem", status: "open", who: "w", where: "w", summary: "s", blocker: "b", source: { title: "g", url: "https://example.org/g" } },
  ],
  links: [{ from: "x", to: "gap", type: "requires" }],
};
const days = [
  { date: "2026-12-21", items: [{ id: "n1", title: "New method cuts hallucination", url: "https://arxiv.org/abs/2612.00001" }, { id: "n2", title: "주가 마감", url: "https://hankyung.com/a" }] },
  { date: "2026-12-22", items: [{ id: "n3", title: "Old paper", url: "https://arxiv.org/pdf/1v2.pdf" }, { id: "n4", title: "OpenAI, 새 모델 공개", url: "https://openai.com/index/new" }, { id: "n5", title: "How Acme uses ChatGPT — customer story", url: "https://openai.com/index/acme" }] },
];

test("관련 뉴스와 다음 칸이 뉴스로 갱신된다", () => {
  const rel = relatedNews(tiny, days);
  assert.equal(rel.get("x")?.count, 1);
  assert.equal(rel.get("x")?.items[0].id, "n1");
  assert.deepEqual(nextSteps(tiny).map((s) => s.event.id), ["gap"]);
});

test("받은편지함은 새 원문만, 한 번씩, 고객 사례는 빼고 받는다", () => {
  assert.equal(candidateReason(days[1].items[2]), null);
  assert.equal(normalizeUrl("https://arxiv.org/pdf/1v2.pdf"), "arxiv.org/abs/1");
  const first = updateInbox([tiny], days, { candidates: [] });
  assert.deepEqual(first.added.map((c) => c.newsId), ["n1", "n4"]);
  const again = updateInbox([tiny], days, first.inbox);
  assert.equal(again.added.length, 0);
});
