import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { mergeFacts } from "../scripts/refresh-tech-pick-facts.mjs";
import { buildMeta, episodeUrl, isCourse, isLaunch, isTalk, isTest, narrationLines, starsLabel, timeline, validateEpisode } from "../scripts/lib/tech-picks.mjs";

const dir = new URL("../src/data/tech-picks/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const eps = files.sort().map((f) => ({ f, ep: JSON.parse(readFileSync(new URL(f, dir), "utf8")) }));

test("테크픽 편이 하나 이상 있고 모두 규칙을 지킨다", () => {
  assert.ok(files.length >= 1);
  for (const { f, ep } of eps) assert.deepEqual(validateEpisode(ep, f), []);
});

test("검사기는 확인 안 한 별 수·솔직 한 줄 누락·과장 문구·남의 미디어를 막는다", () => {
  const bad = structuredClone(eps[0].ep);
  bad.repo.stars = "33만";
  delete bad.repo.checkedAt;
  bad.caveat = "";
  bad.hook = "미친 오픈소스 등장";
  bad.media = "https://x.com/v.mp4";
  const errs = validateEpisode(bad).join("\n");
  assert.match(errs, /stars/);
  assert.match(errs, /checkedAt/);
  assert.match(errs, /caveat/);
  assert.match(errs, /과장 문구/);
  assert.match(errs, /media 금지/);
});

test("별 수 표기와 길이: 단계 4개여도 58초 안, 장면 수와 나레이션 수가 같다", () => {
  assert.equal(starsLabel(330728), "33만");
  assert.equal(starsLabel(15400), "1.5만");
  assert.equal(starsLabel(980), "980");
  assert.ok(timeline(4).length <= 58, String(timeline(4).length));
  for (const { ep } of eps) assert.equal(narrationLines(ep).length, timeline(ep.steps.length).durs.length);
});

test("설명란에 저장소 링크·확인 날짜·솔직 한 줄·참고 링크가 모두 있다", () => {
  for (const { ep } of eps) {
    const m = buildMeta(ep);
    assert.ok(m.youtube.title.length <= 100);
    const facts = isTest(ep) ? [ep.test.url, ep.test.date, ep.tip.text] : isTalk(ep) ? [ep.talk.url, ep.talk.date] : isCourse(ep) ? [ep.course.url, ep.course.checkedAt, String(ep.course.lectures)] : [ep.repo.url, ep.repo.checkedAt];
    for (const s of [...facts, ep.caveat, ...ep.sources]) assert.ok(m.youtube.description.includes(s), s);
    assert.ok(m.instagram.caption.length <= 2200);
  }
});

test("Actions 사실 갱신: API 값으로 별·라이선스·확인 날짜를 바꾸고 보관 저장소는 막는다", () => {
  const repo = eps[0].ep.repo;
  const m = mergeFacts(repo, { full_name: repo.fullName, stargazers_count: 12, license: { spdx_id: "NOASSERTION" }, language: null }, "2026-12-02");
  assert.equal(m.stars, 12);
  assert.equal(m.license, "");
  assert.equal(m.checkedAt, "2026-12-02");
  assert.equal(m.nameKo, repo.nameKo);
  assert.throws(() => mergeFacts(repo, { archived: true }, "2026-12-02"), /보관/);
});

test("「명강의」 편: 원작자 재생목록 링크·센 강의 수·보는 곳이 있어야 하고, 저장소 편 규칙(별·설치)은 묻지 않는다", () => {
  const courses = eps.filter(({ ep }) => isCourse(ep));
  assert.ok(courses.length >= 1);
  for (const { ep } of courses) {
    assert.equal(episodeUrl(ep), ep.course.url);
    assert.equal(buildMeta(ep).youtube.categoryId, "27");
    assert.match(narrationLines(ep)[1], /공개 강의 \d+편/);
  }
  const bad = structuredClone(courses[0].ep);
  bad.course.url = "https://www.youtube.com/watch?v=abc";
  bad.course.lectures = "18편";
  delete bad.watch;
  bad.repo = { fullName: "a/b" };
  const errs = validateEpisode(bad).join("\n");
  assert.match(errs, /playlist/);
  assert.match(errs, /lectures/);
  assert.match(errs, /watch/);
  assert.match(errs, /repo 를 두지/);
  assert.doesNotMatch(errs, /stars|install/);
});

test("「대담 한 줄」 편: 설명란 첫 줄이 원본 대담이고, 우리 사례가 있어야 하며, 저장소 규칙은 묻지 않는다", () => {
  const talks = eps.filter(({ ep }) => isTalk(ep));
  assert.ok(talks.length >= 1);
  for (const { ep } of talks) {
    assert.equal(episodeUrl(ep), ep.talk.url);
    assert.equal(buildMeta(ep).youtube.description.split("\n")[0], `원본 대담: ${ep.talk.url}`);
    assert.match(narrationLines(ep).at(-1), /AI 음성/);
  }
  const bad = structuredClone(talks[0].ep);
  bad.talk.url = "https://youtu.be/abc";
  delete bad.practice;
  bad.sources = ["https://example.com"];
  bad.repo = { fullName: "a/b" };
  const errs = validateEpisode(bad).join("\n");
  assert.match(errs, /talk\.url/);
  assert.match(errs, /practice/);
  assert.match(errs, /sources 첫 줄/);
  assert.match(errs, /repo 를 두지/);
  assert.doesNotMatch(errs, /stars|install/);
});

test("「직접 재 봤다」 편: 우리 기사 링크·잰 날짜·따라 할 한 줄이 있어야 하고, 막대 숫자는 시도 횟수를 넘지 못한다", () => {
  const { ep } = eps.find(({ ep }) => isTest(ep))!;
  assert.equal(episodeUrl(ep), ep.test.url);
  const bad = structuredClone(ep);
  bad.test.url = "https://example.com/";
  delete bad.test.date;
  bad.tip.text = "";
  bad.steps[0].bars = [{ name: "가", ok: 4, of: 3 }];
  const errs = validateEpisode(bad).join("\n");
  for (const re of [/test\.url/, /test\.date/, /tip\.text/, /bars/]) assert.match(errs, re);
});

const launchFixture = (): any => ({
  id: "2027-01-05-example-model",
  date: "2027-01-05",
  kind: "launch",
  model: { name: "Example Model 2", nameKo: "예시 모델 2", company: "Example Lab", released: "2027-01-04", announcement: "https://example.com/news/example-model-2" },
  hook: "새 모델, 표 계산 직접 해 봤어요",
  hookEm: "직접",
  oneLiner: "공식 발표 요점과 저희가 한 번 돌려본 결과예요.",
  steps: [
    { tag: "공식 발표", title: "긴 문서를 한 번에", body: "공식 발표에 적힌 입력 길이예요." },
    { tag: "직접 해 봄", title: "20줄 표 계산", body: "같은 문제를 3번 냈고 3번 모두 맞혔어요." },
  ],
  test: { ranAt: "2027-01-05", where: "20줄 매출표 합계 → 3/3 정답", say: "세 번 모두 맞혔습니다." },
  caveat: "문제 하나로 본 결과라 일반화하긴 어려워요.",
  sources: ["https://example.com/news/example-model-2"],
});

test("「새 모델 첫날」 편: 공식 발표가 첫 링크, 직접 해 본 결과 필수, 발표 뒤 2일 안, 소문 금지", () => {
  const ep = launchFixture();
  assert.ok(isLaunch(ep));
  assert.deepEqual(validateEpisode(ep), []);
  assert.equal(episodeUrl(ep), ep.model.announcement);
  const m = buildMeta(ep);
  assert.equal(m.youtube.description.split("\n")[0], `공식 발표: ${ep.model.announcement}`);
  assert.ok(m.youtube.description.includes(ep.test.ranAt));
  assert.equal(narrationLines(ep).length, timeline(ep.steps.length).durs.length);
  assert.match(narrationLines(ep).at(-1), /AI 음성/);

  const bad = launchFixture();
  bad.date = "2027-01-09"; bad.id = "2027-01-09-example-model";
  bad.steps[1].tag = "공식 발표";
  delete bad.test;
  bad.sources = ["https://example.com/other"];
  bad.oneLiner = "유출된 벤치마크에 따르면";
  bad.repo = { fullName: "a/b" };
  const errs = validateEpisode(bad).join("\n");
  assert.match(errs, /2일 안/);
  assert.match(errs, /직접 해 봄/);
  assert.match(errs, /test\.where/);
  assert.match(errs, /sources 첫 줄/);
  assert.match(errs, /소문·유출/);
  assert.match(errs, /repo 를 두지/);
  assert.doesNotMatch(errs, /stars|install/);
});
