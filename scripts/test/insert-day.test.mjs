import { test } from "node:test";
import assert from "node:assert/strict";
import { insertDay, firstSentence } from "../insert-day.mjs";

const pub = { generatedAt: "a", market: { m: 1 }, days: [{ date: "2026-12-24", summary: "s", items: [{ id: "old" }] }] };
const synced = {
  generatedAt: "b", market: null,
  days: [{ date: "2026-12-25", summary: "held story", ideas: [], items: [{ id: "x", summary: "3.5배 늘었어요. 둘째." }, { id: "y", summary: "보류" }] }],
};

test("only verified items go in and other days stay as published", () => {
  const { payload, kept, held } = insertDay(pub, synced, "2026-12-25", new Set(["x"]));
  assert.deepEqual([kept, held], [1, 1]);
  assert.deepEqual(payload.days.map((d) => d.date), ["2026-12-25", "2026-12-24"]);
  assert.equal(payload.days[1], pub.days[0]);
  assert.equal(payload.days[0].summary, "3.5배 늘었어요.");
  assert.deepEqual(payload.market, { m: 1 });
});

test("missing day throws", () => assert.throws(() => insertDay(pub, synced, "2026-12-26", new Set())));
test("firstSentence keeps decimals", () => assert.equal(firstSentence("1.5% 올랐어요. 다음"), "1.5% 올랐어요."));
