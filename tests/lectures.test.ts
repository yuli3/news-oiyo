import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { displayTitle, lengthKo, mergePlaylist, newLectures, validateLectures, weekIndex, weeklyPick } from "../scripts/lib/lectures.mjs";

const data = JSON.parse(readFileSync(new URL("../src/data/lectures.json", import.meta.url), "utf8"));

test("강의 목록 자료가 검사를 통과한다", () => {
  assert.deepEqual(validateLectures(data), []);
});

test("길이·제목 표시", () => {
  assert.equal(lengthKo(2940), "49분");
  assert.equal(lengthKo(4362), "1시간 13분");
  assert.equal(lengthKo(3600), "1시간");
  assert.equal(displayTitle({ titleKo: "트랜스포머", title: "x" }), "트랜스포머");
  assert.equal(displayTitle({ titleKo: null, title: "Stanford CME295 Transformers & LLMs | Autumn 2026 | Lecture 9 - Trending Topics" }), "9강: Trending Topics");
  assert.equal(displayTitle({ titleKo: null, title: "Proactive AI Agents: When Should AI Act on Its Own? | Stanford CS329Z Lecture 16 with Diyi Yang" }), "Proactive AI Agents: When Should AI Act on Its Own?");
  assert.equal(displayTitle({ titleKo: null, title: "Stanford CS336 Language Modeling from Scratch | Spring 2026 | Guest Lecture: Dan Fu" }), "특강: Dan Fu");
});

test("같은 주에는 같은 명강의, 다음 주에는 다른 강의", () => {
  const old = { ...data, courses: data.courses.map((c: { lectures: unknown[] }) => ({ ...c, lectures: c.lectures.map((l) => ({ ...(l as object), publishedAt: "2020-01-01", addedAt: "2020-01-01" })) })) };
  assert.equal(weekIndex("2026-12-14"), weekIndex("2026-12-20"));
  assert.notEqual(weekIndex("2026-12-14"), weekIndex("2026-12-21"));
  const a = weeklyPick(old, "2026-12-14"), b = weeklyPick(old, "2026-12-20"), c = weeklyPick(old, "2026-12-21");
  assert.equal(a.lecture.id, b.lecture.id);
  assert.notEqual(a.lecture.id, c.lecture.id);
  assert.ok(a.line);
});

test("최근 7일 새 강의는 새것부터, 입문·중급 새 강의가 있으면 그 주 카드가 된다", () => {
  const fresh = newLectures(data, "2026-12-14", 7).map((x: { lecture: { id: string } }) => x.lecture.id);
  assert.ok(fresh.includes("QCv-HMzsJ9U"));
  assert.ok(!fresh.includes("I7zvCSGMkoc"));
  const pick = weeklyPick(data, "2026-12-14");
  assert.equal(pick.fresh, true);
  assert.equal(pick.lecture.id, "QCv-HMzsJ9U");
});

test("재생목록 합치기: 새 영상만 붙이고 기존 한국어 제목은 지킨다", () => {
  const course = { lectures: [{ id: "I7zvCSGMkoc", title: "a", titleKo: "가", sec: 10, addedAt: "2026-12-14" }] };
  const added = mergePlaylist(course, [
    { id: "I7zvCSGMkoc", title: "a2", sec: 10, publishedAt: "2026-11-09" },
    { id: "QCv-HMzsJ9U", title: "new one", sec: 100, publishedAt: "2026-12-10" },
    { id: "bad", title: "x", sec: 1 },
    { id: "RMt6D0oxBDg", title: "Private video", sec: 5 },
  ], "2026-12-21");
  assert.equal(added.length, 1);
  assert.equal(course.lectures[0].titleKo, "가");
  assert.equal((course.lectures[0] as { publishedAt?: string }).publishedAt, "2026-11-09");
  assert.equal(course.lectures[1].id, "QCv-HMzsJ9U");
  assert.equal(course.lectures[1].titleKo, null);
});
