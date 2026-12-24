import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { validateEpisode, per8s, tokenCost } from "../scripts/lib/expert-review.mjs";

const dir = new URL("../src/data/expert-review/", import.meta.url);
const eps = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")));

test("전문가 리뷰 연재: 모든 편이 규칙을 지킨다(가격 비교표·출처·확인일·직접 시험 주장 금지)", () => {
  assert.ok(eps.length >= 1);
  for (const ep of eps) assert.deepEqual(validateEpisode(ep), []);
});

test("검사기는 가격표가 없거나 써 본 척하면 막는다", () => {
  const bad = structuredClone(eps[0]);
  bad.priceTable = bad.priceTable.slice(0, 1);
  bad.lede = "직접 테스트해 보니 좋았어요";
  const errs = validateEpisode(bad).join("\n");
  assert.match(errs, /가격 비교표/);
  assert.match(errs, /직접 시험/);
});

test("모델 리뷰는 참고 출처가 있어야 한다", () => {
  const bad = structuredClone(eps[0]);
  bad.modelReviews = [{ model: "X", verdict: "좋아요", good: ["빠름"], bad: ["비쌈"], refs: ["없는-출처"] }];
  assert.match(validateEpisode(bad).join("\n"), /참고 출처/);
});

test("8초 한 컷 환산", () => {
  assert.equal(per8s(4.8), "$0.64");
  assert.equal(per8s(34.12), "$4.55");
});

test("토큰 단가 → 작업 비용", () => {
  // 입력 6천만·출력 1,500만 토큰, $4/$20 → $540
  assert.equal(tokenCost(4, 20, 60, 15), 540);
  assert.equal(tokenCost(0.1, 0.5, 60, 15), 13.5);
});
