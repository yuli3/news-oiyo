import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { guessTier, validateDaily, validateWeekly, weekLabel } from "../scripts/lib/briefing.mjs";

const load = (sub: string) => {
  const dir = new URL(`../src/data/briefing/${sub}/`, import.meta.url);
  return readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => ({ f, issue: JSON.parse(readFileSync(new URL(f, dir), "utf8")) }));
};
const dailies = load("daily");
const weeklies = load("weekly");
const news = JSON.parse(readFileSync(new URL("../src/data/news.json", import.meta.url), "utf8"));
const newsIds = new Set(news.days.flatMap((d: { items: { id: string }[] }) => d.items.map((it) => it.id)));

test("모든 아침 브리핑·주간 정리가 규칙을 지킨다", () => {
  assert.ok(dailies.length >= 1 && weeklies.length >= 1);
  for (const { f, issue } of dailies) assert.deepEqual(validateDaily(issue, f), []);
  for (const { f, issue } of weeklies) assert.deepEqual(validateWeekly(issue, f), []);
});

test("itemId 는 news.json 에 있는 항목이다", () => {
  const ids = [
    ...dailies.flatMap(({ issue }) => [issue.lead.itemId, ...issue.quick.map((q: { itemId?: string }) => q.itemId)]),
    ...weeklies.flatMap(({ issue }) => issue.top.map((t: { itemId?: string }) => t.itemId)),
  ].filter(Boolean);
  for (const id of ids) assert.ok(newsIds.has(id), `없는 itemId ${id}`);
});

test("주요 이야기에 원문이 없거나, 언론 주소를 원문으로 적으면 막는다", () => {
  const bad = structuredClone(dailies[0].issue);
  bad.lead.sources = bad.lead.sources.filter((s: { tier: string }) => s.tier !== "primary");
  assert.ok(validateDaily(bad).some((e) => e.includes("원문(primary)")));
  const bad2 = structuredClone(dailies[0].issue);
  bad2.lead.sources.push({ tier: "primary", name: "TechCrunch", url: "https://techcrunch.com/x" });
  assert.ok(validateDaily(bad2).some((e) => e.includes("언론·커뮤니티 주소를 원문")));
  const bad3 = structuredClone(dailies[0].issue);
  bad3.today = bad3.today.slice(0, 2);
  bad3.headline = "TODO";
  const errs = validateDaily(bad3);
  assert.ok(errs.some((e) => e.includes("3줄")) && errs.some((e) => e.includes("채우지 않은")));
});

test("주간 정리는 일요일 끝·5개·그 주 날짜·모두 원문", () => {
  const bad = structuredClone(weeklies[0].issue);
  bad.end = "2026-12-26";
  bad.top[0].date = "2026-12-01";
  bad.top[1].sources = [{ tier: "community", name: "HN", url: "https://news.ycombinator.com/item?id=1" }];
  const errs = validateWeekly(bad);
  assert.ok(errs.some((e) => e.includes("일요일")));
  assert.ok(errs.some((e) => e.includes("그 주")));
  assert.ok(errs.some((e) => e.includes("원문(primary)")));
});

test("주소로 층을 짐작하고, 모르는 주소는 확인 표시(guess)를 단다", () => {
  assert.deepEqual(guessTier("https://www.wsj.com/tech/ai/x"), { tier: "secondary" });
  assert.deepEqual(guessTier("https://news.ycombinator.com/item?id=1"), { tier: "community" });
  assert.deepEqual(guessTier("https://openai.com/index/x"), { tier: "primary", guess: true });
  assert.ok(validateDaily({ ...dailies[0].issue, quick: [{ title: "a", line: "b", sources: [{ tier: "primary", name: "x", url: "https://openai.com/x", guess: true }] }] }).some((e) => e.includes("guess")));
  assert.equal(weekLabel("2026-12-27"), "12.21~12.27");
});

test("주간 정리는 주간 메일 검토 초안이 되고, 검토 전에는 발송 조건을 못 채운다", async () => {
  const { weeklyToMailDraft, mailIdFor } = await import("../scripts/lib/briefing-mail.mjs");
  const { readReviewedDraft } = await import("../scripts/lib/mailing-draft.mjs");
  const { buildReviewedDraftMail } = await import("../functions/lib/digest.mjs");
  const issue = weeklies[0].issue;
  const md = weeklyToMailDraft(issue, { today: "2026-12-30" });
  const { id } = mailIdFor(issue.end);
  assert.match(md, new RegExp(`^---\\nid: ${id}\\n`));
  // 검토 전: 보내지 못한다.
  const unchecked = readReviewedDraft(md);
  assert.ok(unchecked.problems.some((p: string) => p.includes("review_status")));
  assert.ok(unchecked.problems.some((p: string) => p.includes("reviewer")));
  // 검토를 채우면 발송 메일이 된다: 5대 소식의 원문 링크가 모두 들어가고 UTM 이 붙는다.
  const reviewed = md.replace("reviewer:\n", "reviewer: codex\n").replace("review_status: needs-review", "review_status: checked-2026-12-30");
  const parsed = readReviewedDraft(reviewed);
  assert.deepEqual(parsed.problems, []);
  assert.ok(!parsed.draft.body.includes("검토 체크리스트"));
  const mail = buildReviewedDraftMail(parsed.draft);
  assert.ok(mail.subject.startsWith("(광고) OIYO 주간 정리"));
  for (const t of issue.top) {
    const primary = t.sources.find((s: { tier: string }) => s.tier === "primary");
    assert.ok(mail.text.includes(new URL(primary.url).host), `원문 빠짐 ${primary.url}`);
  }
  assert.match(mail.text, new RegExp(`brief/week/${issue.end}/\\?utm_source=newsletter&utm_medium=email&utm_campaign=${id}`));
  // 검사를 통과하지 못한 호는 초안으로 만들지 않는다.
  const bad = structuredClone(issue);
  bad.top = bad.top.slice(0, 4);
  assert.throws(() => weeklyToMailDraft(bad));
});
