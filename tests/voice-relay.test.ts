import { test } from "node:test";
import assert from "node:assert/strict";
import { voiceKey } from "../scripts/lib/voice-relay.mjs";
import { econNow, storyKey } from "../scripts/voice/mac-relay.mjs";

const lines = [{ text: "경제 공식 발표 세 건입니다.", shown: "경제 공식 발표 3건입니다.", start: 0.35, max: 2.5 }];

test("voiceKey: 같은 문장·시각이면 같은 열쇠, 하나라도 다르면 다른 열쇠", () => {
  assert.equal(voiceKey(lines, 58), voiceKey(structuredClone(lines), 58));
  assert.match(voiceKey(lines, 58), /^[0-9a-f]{16}$/);
  assert.notEqual(voiceKey(lines, 58), voiceKey(lines, 57.5));
  assert.notEqual(voiceKey(lines, 58), voiceKey([{ ...lines[0], start: 0.4 }], 58));
  // 화면 글자(shown)는 소리와 무관하므로 열쇠에 넣지 않는다
  assert.equal(voiceKey(lines, 58), voiceKey([{ ...lines[0], shown: "다른 화면" }], 58));
});

test("storyKey: 대본이 바뀌면 다시 읽는다", () => {
  assert.notEqual(storyKey("# 1장\n안녕하세요"), storyKey("# 1장\n안녕하세요."));
});

test("econNow: 맥과 Actions 가 같은 기준 시각(07:50 KST)을 쓴다", () => {
  assert.equal(econNow("2026-12-16"), "2026-12-16T07:50:00+09:00");
});
