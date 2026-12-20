import assert from "node:assert/strict";
import { test } from "node:test";
import { carriedDays, mergeMarketGroups } from "../scripts/lib/news-preserve.mjs";

test("carriedDays: 노트가 없는 발행 날짜만 이어 간다", () => {
  const prev = [{ date: "2026-12-11", items: [] }, { date: "2026-12-13", items: [] }, { date: "2026-11-14", items: [] }];
  const notes = new Set(["2026-12-13", "2026-11-14"]);
  assert.deepEqual(carriedDays(prev, notes).map((d) => d.date), ["2026-12-11"]);
  assert.deepEqual(carriedDays(undefined, notes), []);
});

test("mergeMarketGroups: 못 받은 종목만 직전 값으로 채우고 새 값이 이긴다", () => {
  const prev = {
    indices: [{ name: "S&P 500", date: "2026-12-16", last: 1 }, { name: "KOSPI", date: "2026-12-16", last: 2 }],
    ai_etf: [{ name: "BOTZ", date: "2026-12-16", last: 3 }],
  };
  const next = { indices: [{ name: "KOSPI", date: "2026-12-19", last: 20 }], ai_etf: [] };
  const { groups, carried } = mergeMarketGroups(next, prev);
  assert.equal(carried, 2);
  assert.deepEqual(groups.indices.map((r) => [r.name, r.date]), [["S&P 500", "2026-12-16"], ["KOSPI", "2026-12-19"]]);
  assert.deepEqual(groups.ai_etf.map((r) => r.name), ["BOTZ"]);
});

test("mergeMarketGroups: 직전 값이 없으면 새 값 그대로", () => {
  const { groups, carried } = mergeMarketGroups({ indices: [{ name: "A" }] }, {});
  assert.equal(carried, 0);
  assert.deepEqual(groups, { indices: [{ name: "A" }] });
});
