import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { validateEpisode, per8s } from "../scripts/lib/ansseobom.mjs";

const dir = new URL("../src/data/ansseobom/", import.meta.url);
const eps = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")));

test("안써봄 연재: 모든 편이 규칙을 지킨다(가격 비교표·출처·확인일·체험한 척 금지)", () => {
  assert.ok(eps.length >= 1);
  for (const ep of eps) assert.deepEqual(validateEpisode(ep), []);
});

test("검사기는 가격표가 없거나 써 본 척하면 막는다", () => {
  const bad = structuredClone(eps[0]);
  bad.priceTable = bad.priceTable.slice(0, 1);
  bad.lede = "직접 테스트해 보니 좋았어요";
  const errs = validateEpisode(bad).join("\n");
  assert.match(errs, /가격 비교표/);
  assert.match(errs, /시험한 척/);
});

test("써 봤다 치고 쓰는 상상 장면은 허용, 안내 문구는 필수", () => {
  const ok = structuredClone(eps[0]);
  ok.scenes = [{ title: "금요일 저녁", body: "써 봤다 치고 광고를 뽑아 보니 영수증이 길어요" }];
  ok.scenesIntro = "장면은 상상이에요";
  assert.deepEqual(validateEpisode(ok), []);
  delete ok.scenesIntro;
  assert.match(validateEpisode(ok).join("\n"), /scenesIntro/);
});

test("8초 한 컷 환산", () => {
  assert.equal(per8s(4.8), "$0.64");
  assert.equal(per8s(34.12), "$4.55");
});
