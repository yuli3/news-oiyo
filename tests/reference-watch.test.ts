import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { analyzeChannel, durationSec, median, renderSummary, titleTrends, toCsv } from "../scripts/reference-watch.mjs";

const NOW = Date.parse("2026-12-09T00:00:00Z");
const day = (n: number) => new Date(NOW - n * 86400e3).toISOString();
const v = (id: string, views: number, ago: number, duration = "PT8M", title = id) => ({ id, title, views, publishedAt: day(ago), duration, likes: 0, comments: 0 });

test("관찰 목록: 유튜브 채널 ID 형식, 겹침 없음", () => {
  const { channels } = JSON.parse(readFileSync(new URL("../src/data/reference-channels.json", import.meta.url), "utf8"));
  assert.ok(channels.length >= 2);
  for (const c of channels as { id: string; name: string }[]) assert.match(c.id, /^UC[\w-]{22}$/, c.name);
  assert.equal(new Set(channels.map((c: { id: string }) => c.id)).size, channels.length);
});

test("길이·중앙값", () => {
  assert.equal(durationSec("PT1H2M3S"), 3723);
  assert.equal(durationSec("PT45S"), 45);
  assert.equal(median([5, 1, 3]), 3);
  assert.equal(median([1, 2, 3, 4]), 3);
});

test("잘 된 영상은 같은 형식(쇼츠/긴 영상) 중앙값의 3배 이상, 하루 안 된 영상은 판단하지 않는다", () => {
  const a = analyzeChannel([v("a", 1000, 3), v("b", 1200, 5), v("c", 900, 7), v("d", 5000, 9), v("s1", 50000, 2, "PT40S"), v("s2", 40000, 4, "PT50S"), v("new", 90000, 0.2)], NOW);
  const by = Object.fromEntries(a.videos.map((x: { id: string }) => [x.id, x]));
  assert.equal(a.medianLong, 1100);
  assert.equal(by.d.outlier, true);
  assert.equal(by.a.outlier, false);
  assert.equal(by.s1.short, true);
  assert.equal(by.s1.outlier, false); // 쇼츠끼리 비교
  assert.equal(by.new.outlier, false);
  assert.equal(a.uploads14d, 7);
  assert.equal(a.shorts14d, 2);
});

test("제목 낱말 흐름은 잘 된 영상 제목에서 센다", () => {
  const t = titleTrends([
    { title: "깃허브 트렌딩 TOP12 클로드", outlier: true, ratio: 4 },
    { title: "클로드 코드 사용법", outlier: true, ratio: 3.2 },
    { title: "평범한 영상 클로드", outlier: false, ratio: 0.8 },
  ]);
  assert.equal(t[0].word, "클로드");
  assert.equal(t[0].n, 6);
});

test("CSV 는 쉼표·따옴표를 감싸고, 요약에 잘 된 영상 링크가 있다", () => {
  assert.equal(toCsv(["a", "b"], [{ a: 'x,"y"', b: 1 }]), 'a,b\n"x,""y""",1\n');
  const md = renderSummary({ date: "2026-12-09", trends: [{ word: "클로드", n: 3 }], channels: [{ name: "A", subscribers: 10, uploads14d: 1, shorts14d: 0, videos: [{ id: "abc", title: "T", views: 9, ageDays: 2, ratio: 4, outlier: true }] }, { name: "B", error: "403" }] });
  assert.match(md, /youtu\.be\/abc/);
  assert.match(md, /B: 읽기 실패/);
});
