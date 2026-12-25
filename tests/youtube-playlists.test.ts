import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const load = () => import("../scripts/youtube-playlists.mjs");
const cfg = JSON.parse(readFileSync(new URL("../social/playlists.json", import.meta.url), "utf8"));
const queue = JSON.parse(readFileSync(new URL("../social/direct-queue.json", import.meta.url), "utf8"));
const v = (id: string, title: string, over = {}) => ({ id, title, privacy: "public", publishAt: null, at: "2026-12-20T00:00:00Z", ...over });
const names = async (ch: string, title: string, slug = "") => (await load()).playlistsFor(v("a", title), slug, cfg.channels[ch].playlists).map((r: any) => r.title);

test("재생목록 규칙: 정규식이 맞고 채널 안에서 제목이 겹치지 않으며, 대기열 채널이 모두 있다", () => {
  for (const c of Object.values<any>(cfg.channels)) {
    assert.equal(new Set(c.playlists.map((p: any) => p.title)).size, c.playlists.length);
    for (const p of c.playlists) { assert.ok(p.slug || p.match, p.title); new RegExp(p.slug || ""); new RegExp(p.match || ""); assert.ok(p.title.length <= 150); }
  }
  for (const [name, a] of Object.entries<any>(queue.accounts.youtube)) assert.equal(cfg.channels[name]?.prefix, a.prefix);
});

test("시리즈 나누기: slug 와 제목 둘 다로 찾는다", async () => {
  assert.deepEqual(await names("giun", "아무 제목", "gi-cheobang-03"), ["기운 처방"]);
  assert.deepEqual(await names("giun", "쇠(金) 기운 없는 사람 특징 #shorts", "gi-ohaeng-metal"), ["○ 기운 없는 사람 특징 (오행)"]);
  assert.deepEqual(await names("tech", "실행 파일 하나로 끝내는 JS 도구 | bun #shorts"), ["오늘의 저장소·도구"]);
  assert.deepEqual(await names("tech", "AI 규칙, 글로 쓰지 말고 검사로 | Lauren Tan #shorts"), ["AI 강의·대담 한 줄"]);
  assert.deepEqual(await names("oiyo", "세무사무소 AI 스킬", "one-minute-tool-21"), ["직군별 AI 필수템"]);
  assert.deepEqual(await names("econ", "금리 | 12월 17일 경제 발표 3건 #Shorts"), ["매일 경제 공식 발표"]);
});

test("공개·공개 예약만 넣고, 비공개로 내린 것·일부 공개·옛 판은 뺀다. 오래된 것부터", async () => {
  const { plan, slugById } = await load();
  const rules = [{ title: "T", slug: "^x-" }];
  const state = { youtube: { "x-1@oiyo": { id: "new" }, "x-1#rev1@oiyo": { id: "old" }, "x-2@oiyo": { id: "down" }, "x-3@oiyo": { id: "first" }, "x-4@oiyo": { id: "unl" } } };
  const future = { privacy: "private", publishAt: "2027-01-05T00:00:00Z", at: "2027-01-05T00:00:00Z" };
  const videos = [v("new", "n", future), v("old", "o", future), v("down", "d", { privacy: "private" }), v("first", "f"), v("unl", "u", { privacy: "unlisted" }), v("z", "모르는 편")];
  const p = plan(videos, slugById(state), rules, new Set(["old"]));
  assert.deepEqual(p.lists[0].videos.map((x: any) => x.id), ["first", "new"]);
  assert.deepEqual(p.none.map((x: any) => x.id), ["z"]);
});

test("막 만든 재생목록의 409 는 쉬었다 다시, 권한 오류는 바로 멈춘다", async () => {
  const { retry } = await load();
  let n = 0;
  const waited: number[] = [];
  const sleep = async (ms: number) => { waited.push(ms); };
  assert.equal(await retry(async () => { if (++n < 3) throw new Error("playlistItems 409 alreadyExists"); return "ok"; }, [1, 2, 3], sleep), "ok");
  assert.deepEqual(waited, [1, 2]);
  n = 0;
  await assert.rejects(retry(async () => { n++; throw new Error("playlistItems 403 insufficientPermissions"); }, [1, 2], sleep));
  assert.equal(n, 1);
});
