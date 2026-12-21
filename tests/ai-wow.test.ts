import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { buildLaunchMeta, buildMeta, launchNarration, xLength, narrationLines, shortItems, timeline, validateIssue, validateLaunch } from "../scripts/lib/ai-wow.mjs";

const dir = new URL("../src/data/ai-wow/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const issues = files.map((f) => ({ f, issue: JSON.parse(readFileSync(new URL(f, dir), "utf8")) }));

test("주간 호가 하나 이상 있고 모두 규칙을 지킨다(만든 사람·원문 https·media 금지)", () => {
  assert.ok(files.length >= 1);
  for (const { f, issue } of issues) assert.deepEqual(validateIssue(issue, f), []);
});

test("검사기는 원문 링크·만든 사람이 빠지거나 남의 미디어를 넣으면 막는다", () => {
  const { issue } = issues[0];
  const bad = structuredClone(issue);
  bad.items[0].url = "http://x.com/a";
  delete bad.items[1].creator.handle;
  bad.items[2].media = "https://x.com/video.mp4";
  bad.items[3].what = "조회수 30만을 찍었어요";
  const errs = validateIssue(bad).join("\n");
  assert.match(errs, /https 필수/);
  assert.match(errs, /만든 사람/);
  assert.match(errs, /media 금지/);
  assert.match(errs, /claim/);
});

test("쇼츠는 58초 안, 설명란에 쇼츠 항목의 원문 링크와 만든 사람이 전부 있다", () => {
  const { issue } = issues[0];
  const items = shortItems(issue);
  const tl = timeline(items.length);
  assert.ok(tl.length <= 58.01, String(tl.length));
  assert.equal(tl.durs.length, items.length + 2);
  const meta = buildMeta(issue);
  for (const it of items) {
    assert.ok(meta.youtube.description.includes(it.url), it.id);
    assert.ok(meta.youtube.description.includes(it.creator.handle.replace(/^@/, "")), it.id);
  }
  assert.ok(meta.youtube.title.length <= 100);
  // 유튜브·인스타 문구에는 다른 플랫폼 계정을 @로 쓰지 않는다(엉뚱한 계정 태그 방지)
  assert.doesNotMatch(meta.youtube.description, /@\w/);
  assert.doesNotMatch(meta.instagram.caption, /@\w/);
  assert.match(meta.x.text, /@Nyxera0x/);
  // X 는 한글을 2자로 센다: 280 넘으면 Buffer 가 거절한다(2026-11-29 첫 게시 때 실제로 거절됨)
  assert.ok(xLength(meta.x.text) <= 280, String(xLength(meta.x.text)));
  assert.equal(xLength("가a https://x.com/abc"), 4 + 23);
  assert.ok(meta.instagram.caption.includes(`news.oiyo.net/ai/wow/${issue.week}`));
  assert.ok(meta.x.text.includes(`https://news.oiyo.net/ai/wow/${issue.week}/`));
  assert.equal(narrationLines(issue).length, items.length + 2);
  assert.match(narrationLines(issue).at(-1)!, /AI 음성/);
});

const ldir = new URL("../src/data/ai-launch/", import.meta.url);
const lfiles = readdirSync(ldir).filter((f) => f.endsWith(".json"));
const launches = lfiles.map((f) => ({ f, l: JSON.parse(readFileSync(new URL(f, ldir), "utf8")) }));

test("출시 특집은 공식 창구·공식 발표 핵심·만든 사람·원문 https 를 모두 갖춘다", () => {
  assert.ok(lfiles.length >= 1);
  for (const { f, l } of launches) assert.deepEqual(validateLaunch(l, f), []);
});

test("출시 특집 검사기는 공식 창구 없음·출시 전 날짜·남의 미디어를 막는다", () => {
  const bad = structuredClone(launches[0].l);
  bad.model.official = [];
  bad.items[0].date = "2020-01-01";
  bad.items[1].media = "https://x.com/v.mp4";
  bad.ours = [{ task: "", tool: "ChatGPT", result: "x", date: "어제" }];
  const errs = validateLaunch(bad).join("\n");
  assert.match(errs, /공식 창구/);
  assert.match(errs, /출시 전 날짜/);
  assert.match(errs, /media 금지/);
  assert.match(errs, /ours #1: task/);
  assert.match(errs, /ours #1: date/);
});

test("출시 특집 쇼츠: 첫 링크는 공식 발표, 쇼츠 항목 원문·만든 사람이 설명란에 다 있고 @ 태그가 없다", () => {
  const { l } = launches[0];
  const meta = buildLaunchMeta(l);
  const d = meta.youtube.description;
  const firstUrl = d.match(/https:\/\/\S+/)![0];
  assert.equal(firstUrl, l.model.official[0].url);
  for (const it of shortItems(l)) {
    assert.ok(d.includes(it.url), it.id);
    assert.ok(d.includes(it.creator.handle.replace(/^@/, "")), it.id);
  }
  assert.doesNotMatch(d, /@\w/);
  assert.doesNotMatch(meta.instagram.caption, /@\w/);
  assert.ok(meta.youtube.title.length <= 100);
  assert.ok(meta.instagram.caption.includes(`news.oiyo.net/ai/launch/${l.slug}`));
  assert.equal(launchNarration(l).length, shortItems(l).length + 2);
});
