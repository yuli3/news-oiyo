import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("사연 다음 편: 올린 편은 건너뛰고 순서대로", async () => {
  const { pickNext } = await import("../story/next.mjs");
  const ups = [{ id: "ep001" }, { id: "ep002" }, { id: "ep003" }];
  assert.equal(pickNext(ups, {}).id, "ep001");
  assert.equal(pickNext(ups, { ep001: { id: "abc" } }).id, "ep002");
  assert.equal(pickNext(ups, { ep001: { id: "a" }, ep002: { id: "b" }, ep003: { id: "c" } }), null);
  assert.equal(pickNext(ups, { ep001: { id: "a" } }, "ep001").id, "ep001");
});

test("사연 meta: 쇼츠 태그 없음, 합성 표시, 아동용 아님", async () => {
  const { toMeta } = await import("../story/next.mjs");
  const { videoResource } = await import("../scripts/upload-econ-short.mjs");
  const r = videoResource(toMeta({ id: "ep001", title: "제목", description: "설명", alteredOrSynthetic: true }));
  assert.ok(!r.snippet.tags.includes("Shorts"));
  assert.equal(r.snippet.categoryId, "22");
  assert.equal(r.status.containsSyntheticMedia, true);
  assert.equal(r.status.selfDeclaredMadeForKids, false);
  assert.equal(r.status.privacyStatus, "private");
});

test("사연 대본: 편마다 창작 안내·AI 음성 안내·올릴 설명이 있다", () => {
  const ups = JSON.parse(readFileSync("story/uploads.json", "utf8"));
  const files = readdirSync("story/episodes");
  for (const u of ups) {
    const f = files.find((x) => x.startsWith(`${u.id}-`));
    assert.ok(f, `${u.id} 대본 없음`);
    const md = readFileSync(`story/episodes/${f}`, "utf8");
    assert.match(md, /지어낸 이야기/, `${u.id} 창작 안내`);
    assert.match(md, /인공지능 음성/, `${u.id} AI 음성 안내`);
    assert.match(u.description, /창작/);
    assert.match(u.description, /AI 음성/);
    assert.equal(u.madeForKids, false);
  }
});
