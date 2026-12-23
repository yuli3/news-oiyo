import assert from "node:assert/strict";
import { test } from "node:test";
import { overduePicks, voiceGate } from "../scripts/tech-pick-voice-gate.mjs";

test("목소리가 없으면 어떤 실행도 올리지 않는다", () => {
  const voiced = { narration: { engine: "qwen3-tts-customvoice" } };
  assert.equal(voiceGate(voiced, "push"), "upload");
  assert.equal(voiceGate(voiced, "workflow_dispatch"), "upload");
  assert.equal(voiceGate({ narration: null }, "push"), "wait");
  assert.equal(voiceGate({ narration: null }, "workflow_dispatch"), "fail");
  assert.equal(voiceGate({ narration: null }, "workflow_dispatch", true), "wait");
});

test("오늘·어제(KST) 편이 안 올라갔을 때만 알린다", () => {
  const ids = ["2026-12-21-a", "2026-12-22-b", "2026-12-23-c", "2026-12-25-d"];
  const now = Date.parse("2026-12-23T20:40:00+09:00");
  assert.deepEqual(overduePicks(ids, () => false, now), ["2026-12-22-b", "2026-12-23-c"]);
  assert.deepEqual(overduePicks(ids, (id: string) => id !== "2026-12-23-c", now), ["2026-12-23-c"]);
  assert.deepEqual(overduePicks(ids, () => true, now), []);
});
