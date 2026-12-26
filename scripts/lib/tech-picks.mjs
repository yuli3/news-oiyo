// 「OIYO 테크픽」 기술 소개 쇼츠 (2026-12-01). 한 편 = 깃허브 저장소·스킬·MCP 하나.
// 2026-12-09: kind "course" = 대학이 직접 공개한 강의(스탠퍼드 온라인 등) 소개 「명강의」 코너. repo 대신 course 칸을 쓴다.
// 2026-12-21: kind "talk" = 해외 대담·강연의 요점 + 「우리가 실제로 바꾼 것」 코너. repo 대신 talk·practice 칸을 쓴다.
//   번역·원본 화면을 다시 쓰지 않는다. 설명란 첫 링크는 원본 대담, 본문은 우리 실사례(세운 12-21 레퍼런스 흐름).
// 2026-12-23: kind "test" = 우리가 이미 구독 중인 도구로 직접 재 본 「직접 재 봤다」 코너. repo 대신 test·tip 칸을 쓴다.
//   잰 날짜·과제·한계와 측정 전문(기사) 링크가 필수. 비교 대상이 채점을 맡았으면 caveat 에 밝힌다.
// 2026-12-23: kind "launch" = 새 AI 모델 출시 당일 편 「새 모델 첫날」(세운 12-23 카드 「이벤트 방식으로 바꾸기」).
//   공식 발표 요점 + 우리가 직접 한 번 돌려본 결과 하나. 소문·유출 금지, 숫자는 우리가 잰 것만. 발표 뒤 2일 안에만.
//   감지는 company-brain projects/ai-workenv/runbooks/new-model-routine.md 의 새 모델 루틴이 한다.
// 한 편 = src/data/tech-picks/<YYYY-MM-DD>-<slug>.json. 렌더러(scripts/render-tech-pick-short.mjs)와 테스트가 이 파일 하나를 쓴다.
//
// 규칙(레퍼런스 채널 분석, company-brain projects/social/plans/tech-shorts-channel-2026-12-01.md):
//  - 한 편에 하나만. 첫 장면 훅은 "누가 무엇을 얻나"로 22자 안팎(화면에 두 줄).
//  - 별 수·라이선스·언어는 GitHub API 로 확인한 값과 확인 날짜(checkedAt)를 함께 둔다. 추측 숫자 금지.
//  - 「솔직 한 줄」(caveat)은 필수: 한계·비용·주의점 하나. 과장 문구(미친·충격·불법·끝났다)는 막는다.
//  - 남의 영상·이미지는 쓰지 않는다. 화면은 OIYO 글자 카드, 원문 링크는 설명란.

export const SITE = "https://news.oiyo.net";
export const CHANNEL = "OIYO 테크픽";
export const KINDS = {
  github: { label: "깃허브", color: "#9be38f" },
  skill: { label: "에이전트 스킬", color: "#f5c56b" },
  mcp: { label: "MCP", color: "#8ab4ff" },
  tool: { label: "AI 도구", color: "#f5a3c7" },
  course: { label: "명강의", color: "#ff8f86" },
  talk: { label: "대담 한 줄", color: "#b9a6ff" },
  test: { label: "직접 재 봤다", color: "#7fd8e6" },
  launch: { label: "새 모델 첫날", color: "#6be0d0" },
};
/** 강의 소개 편인가(repo 대신 course). */
export const isCourse = (ep) => ep?.kind === "course";
/** 대담 편인가(repo 대신 talk + practice). */
export const isTalk = (ep) => ep?.kind === "talk";
/** 직접 재 본 편인가(repo 대신 test + tip). */
export const isTest = (ep) => ep?.kind === "test";
/** 새 모델 출시 당일 편인가(repo 대신 model + test). */
export const isLaunch = (ep) => ep?.kind === "launch";
/** 출시 당일 편은 발표일 뒤 이 날수 안에만 낸다. */
export const LAUNCH_MAX_DAYS = 2;
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const WATCH = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;
const PLAYLIST = /^https:\/\/www\.youtube\.com\/playlist\?list=[\w-]+$/;
const HYPE = /미친|충격|불법|끝났다|ㄷㄷ|역대급|무조건|치트키|사기급/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const https = (u) => typeof u === "string" && /^https:\/\/[^\s]+$/.test(u);

/** 한 편을 검사해 문제 목록을 돌려준다(빈 배열이면 통과). */
export function validateEpisode(ep, file = "") {
  const errs = [];
  const at = (m) => errs.push(`${file || ep?.id || "?"}: ${m}`);
  if (!ep || typeof ep !== "object") return [`${file}: JSON 객체가 아님`];
  if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(ep.id ?? "")) at(`id 형식(YYYY-MM-DD-slug) 아님: ${ep.id}`);
  if (file && !file.endsWith(`${ep.id}.json`)) at("파일 이름과 id 불일치");
  if (!DATE.test(ep.date ?? "") || !String(ep.id).startsWith(ep.date)) at("date 형식 또는 id 날짜 불일치");
  if (!KINDS[ep.kind]) at(`kind 미등록: ${ep.kind}`);
  if (isTest(ep)) {
    const t = ep.test || {};
    if (ep.repo) at("직접 재 본 편에는 repo 를 두지 않는다");
    if (!t.task?.trim() || !t.subjects?.trim()) at("test.task·subjects 필수");
    if (!DATE.test(t.date ?? "")) at("test.date(잰 날짜) 필수");
    if (!String(t.url ?? "").startsWith(`${SITE}/`)) at("test.url 은 측정 전문을 실은 news.oiyo.net 기사 필수");
    if (!ep.tip?.text?.trim()) at("tip.text(따라 할 한 줄) 필수");
    if (ep.sources?.[0] !== t.url) at("sources 첫 줄은 test.url");
    for (const s of ep.steps || []) for (const b of s.bars || []) {
      if (!b.name?.trim() || !Number.isInteger(b.ok) || !Number.isInteger(b.of) || b.of < 1 || b.ok < 0 || b.ok > b.of) at(`bars 는 name·ok·of(0≤ok≤of): ${JSON.stringify(b)}`);
    }
  } else if (isLaunch(ep)) {
    const m = ep.model || {};
    if (ep.repo) at("새 모델 편에는 repo 를 두지 않는다");
    if (!m.name?.trim() || !m.company?.trim()) at("model.name·company 필수");
    if (!m.nameKo?.trim()) at("model.nameKo(이름 읽는 법, 나레이션용) 필수");
    if (!https(m.announcement)) at("model.announcement(공식 발표 https) 필수");
    if (!DATE.test(m.released ?? "")) at("model.released(공식 발표 날짜) 필수");
    else if (DATE.test(ep.date ?? "")) {
      const d = daysBetween(m.released, ep.date);
      if (d < 0 || d > LAUNCH_MAX_DAYS) at(`출시 당일 편은 발표 뒤 ${LAUNCH_MAX_DAYS}일 안에만: ${d}일`);
    }
    const t = ep.test || {};
    if (!t.where?.trim()) at("test.where(우리가 직접 돌려본 것과 결과) 필수");
    if (!DATE.test(t.ranAt ?? "")) at("test.ranAt(직접 돌려본 날짜) 필수");
    if (!(ep.steps || []).some((x) => x?.tag === "직접 해 봄")) at("steps 에 tag 「직접 해 봄」 하나 이상 필수");
    if (ep.sources?.[0] !== m.announcement) at("sources 첫 줄은 공식 발표 model.announcement");
    if (/유출|루머|소문|카더라/.test(JSON.stringify(ep))) at("소문·유출 정보 금지: 공식 발표만");
  } else if (isTalk(ep)) {
    const t = ep.talk || {};
    if (ep.repo) at("대담 편에는 repo 를 두지 않는다");
    if (!t.title?.trim() || !t.speaker?.trim() || !t.host?.trim()) at("talk.title·speaker·host 필수");
    if (!WATCH.test(t.url ?? "")) at("talk.url 은 원본 대담 https://www.youtube.com/watch?v=… 필수");
    if (!DATE.test(t.date ?? "")) at("talk.date(대담 날짜) 필수");
    if (!t.speakerKo?.trim()) at("talk.speakerKo(이름 읽는 법, 나레이션용) 필수");
    if (!ep.practice?.where?.trim()) at("practice.where(우리가 실제로 바꾼 것) 필수");
    if (ep.sources?.[0] !== t.url) at("sources 첫 줄은 원본 대담 talk.url");
  } else if (isCourse(ep)) {
    const c = ep.course || {};
    if (ep.repo) at("강의 편에는 repo 를 두지 않는다");
    if (!/^[A-Z]{2,5}\s?\d{2,4}[A-Z]?$/.test(c.code ?? "")) at("course.code(예: CS336) 필수");
    if (!c.title?.trim() || !c.institution?.trim() || !c.term?.trim()) at("course.title·institution·term 필수");
    if (!PLAYLIST.test(c.url ?? "")) at("course.url 은 원작자 채널의 https://www.youtube.com/playlist?list=… 필수");
    if (c.site && !https(c.site)) at("course.site 는 https");
    if (!Number.isInteger(c.lectures) || c.lectures < 1) at("course.lectures 는 재생목록에서 센 정수");
    if (!DATE.test(c.checkedAt ?? "")) at("course.checkedAt(강의 수 확인 날짜) 필수");
    if (!c.nameKo?.trim()) at("course.nameKo(이름 읽는 법, 나레이션용) 필수");
    if (!ep.watch?.where?.trim()) at("watch.where(보는 곳) 필수");
  } else {
    const r = ep.repo || {};
    if (!/^[\w.-]+\/[\w.-]+$/.test(r.fullName ?? "")) at("repo.fullName(owner/name) 필수");
    if (!https(r.url) || !r.url.startsWith("https://github.com/")) at("repo.url 은 https://github.com/… 필수");
    if (!Number.isInteger(r.stars) || r.stars < 0) at("repo.stars 는 GitHub API 로 확인한 정수");
    if (!DATE.test(r.checkedAt ?? "")) at("repo.checkedAt(별 수 확인 날짜) 필수");
    if (!r.nameKo?.trim()) at("repo.nameKo(이름 읽는 법, 나레이션용) 필수");
    if (!ep.install?.cmd?.trim()) at("install.cmd 없음");
  }
  if (!ep.hook?.trim() || [...ep.hook].length > 30) at(`hook 은 1~30자: ${[...(ep.hook || "")].length}자`);
  if (ep.hookEm && !ep.hook?.includes(ep.hookEm)) at("hookEm 은 hook 안의 글자여야 함");
  if (!ep.oneLiner?.trim()) at("oneLiner 없음");
  const steps = Array.isArray(ep.steps) ? ep.steps : [];
  if (steps.length < 2 || steps.length > 4) at(`steps 2~4개: ${steps.length}`);
  steps.forEach((s, i) => { if (!s?.title?.trim() || !s?.body?.trim()) at(`steps #${i + 1} title·body 필수`); });
  if (!ep.caveat?.trim()) at("caveat(솔직 한 줄) 필수");
  if (!Array.isArray(ep.sources) || !ep.sources.length || !ep.sources.every(https)) at("sources 는 https 하나 이상");
  if (ep.media) at("media 금지: 남의 영상·이미지를 다시 올리지 않는다");
  const text = [ep.hook, ep.oneLiner, ep.caveat, ...steps.flatMap((s) => [s.title, s.body])].join(" ");
  if (HYPE.test(text)) at(`과장 문구 금지: ${text.match(HYPE)[0]}`);
  return errs;
}

/** 별 수를 화면용으로: 330728 → "33만", 15400 → "1.5만", 980 → "980". */
export function starsLabel(n) {
  if (n >= 10000) {
    const man = n / 10000;
    return `${man >= 10 ? Math.floor(man) : Math.floor(man * 10) / 10}만`;
  }
  return n.toLocaleString("ko-KR");
}

export const episodeUrl = (ep) => (isTest(ep) ? ep.test.url : isLaunch(ep) ? ep.model.announcement : isTalk(ep) ? ep.talk.url : isCourse(ep) ? ep.course.url : ep.repo.url);

/** 장면 길이: 훅 4 · 저장소 7 · 단계마다 7.5 · 설치 7 · 솔직 6.5 · 끝 4.5. 단계 4개여도 58초 안(나레이션이 1.1배 안팎으로 들어가는 길이). */
export function timeline(steps, { fade = 0.5 } = {}) {
  const durs = [4, 7, ...Array(steps).fill(7.5), 7, 6.5, 4.5];
  const starts = [];
  let t = 0;
  for (const d of durs) { starts.push(Math.round(t * 100) / 100); t += d - fade; }
  return { durs, starts, length: Math.round((t + fade) * 100) / 100, fade };
}

/** 장면별 나레이션(읽기 변환 전). 이름은 nameKo 로 읽는다. */
export function narrationLines(ep) {
  if (isTest(ep)) {
    return [
      `${ep.hook}.`,
      ep.oneLinerSay || ep.oneLiner,
      ...ep.steps.map((s, i) => `${i + 1}. ${s.say || `${s.title}. ${s.body}`}`),
      ep.tip.say || ep.tip.text,
      `솔직히 말하면, ${ep.caveatSay || ep.caveat.split(/(?<=[.!?])\s/)[0]}`,
      "과제와 정답은 설명란 링크에. AI 음성입니다.",
    ];
  }
  if (isLaunch(ep)) {
    const m = ep.model;
    return [
      `${ep.hook}.`,
      `${m.company}, ${m.nameKo} 공개. ${ep.oneLinerSay || ""}`.trim(),
      ...ep.steps.map((s, i) => `${i + 1}. ${s.say || `${s.title}. ${s.body}`}`),
      ep.test.say || "저희가 직접 한 번 돌려본 결과입니다.",
      `솔직히 말하면, ${ep.caveatSay || ep.caveat.split(/(?<=[.!?])\s/)[0]}`,
      "공식 발표 링크는 설명란. AI 음성입니다.",
    ];
  }
  if (isTalk(ep)) {
    const t = ep.talk;
    return [
      `${ep.hook}.`,
      `${t.speakerKo}, ${t.hostKo || t.host}와의 대담에서. ${ep.oneLinerSay || ""}`.trim(),
      ...ep.steps.map((s, i) => `${i + 1}. ${s.say || `${s.title}. ${s.body}`}`),
      ep.practice.say || "우리 저장소에서 실제로 도는 검사입니다.",
      `솔직히 말하면, ${ep.caveatSay || ep.caveat.split(/(?<=[.!?])\s/)[0]}`,
      "원본 대담 링크는 설명란. AI 음성입니다.",
    ];
  }
  if (isCourse(ep)) {
    const c = ep.course;
    return [
      `${ep.hook}.`,
      `${c.nameKo}, ${c.institution} 공개 강의 ${c.lectures}편. ${ep.oneLinerSay || ""}`.trim(),
      ...ep.steps.map((s, i) => `${i + 1}. ${s.say || `${s.title}. ${s.body}`}`),
      ep.watch.say || "강의는 유튜브 재생목록에서 무료로 볼 수 있습니다.",
      `솔직히 말하면, ${ep.caveatSay || ep.caveat.split(/(?<=[.!?])\s/)[0]}`,
      "링크는 설명란. AI 음성입니다.",
    ];
  }
  const name = ep.repo.nameKo;
  return [
    `${ep.hook}.`,
    `${name}, 깃허브 별 ${starsLabel(ep.repo.stars)} 개. ${ep.oneLinerSay || ""}`.trim(),
    ...ep.steps.map((s, i) => `${i + 1}. ${s.say || `${s.title}. ${s.body}`}`),
    ep.install.say || "설치는 명령어 한 줄입니다.",
    `솔직히 말하면, ${ep.caveatSay || ep.caveat.split(/(?<=[.!?])\s/)[0]}`,
    "링크는 설명란. AI 음성입니다.",
  ];
}

/** 유튜브·인스타 게시 문구. */
export function buildMeta(ep) {
  if (isTest(ep)) return buildTestMeta(ep);
  if (isLaunch(ep)) return buildLaunchMeta(ep);
  if (isTalk(ep)) return buildTalkMeta(ep);
  if (isCourse(ep)) return buildCourseMeta(ep);
  const r = ep.repo;
  const title = `${ep.hook} | ${r.fullName.split("/")[1]} #shorts`;
  const description = [
    `${ep.oneLiner}`,
    "",
    `저장소: ${r.url}`,
    `별 ${r.stars.toLocaleString("ko-KR")}개 · ${r.license || "라이선스 표기 없음"} · ${r.language || ""} (${r.checkedAt} GitHub 기준)`,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title} — ${s.body}`),
    "",
    `설치: ${ep.install.cmd}`,
    `솔직 한 줄: ${ep.caveat}`,
    "",
    "참고:",
    ...ep.sources.map((u) => `- ${u}`),
    "",
    `${CHANNEL} · 매일 깃허브·스킬 하나를 60초로. 화면은 OIYO가 만든 글자 카드예요.`,
    "",
    "#깃허브 #클로드코드 #AI에이전트 #오픈소스 #개발자",
  ].join("\n");
  const caption = [
    ep.hook,
    "",
    `${r.fullName} · 별 ${starsLabel(r.stars)}`,
    ep.oneLiner,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title}`),
    "",
    `솔직 한 줄: ${ep.caveat}`,
    `저장소: github.com/${r.fullName}`,
    "#깃허브 #클로드코드 #AI에이전트 #오픈소스 #개발자 #바이브코딩",
  ].join("\n");
  return {
    id: ep.id,
    url: r.url,
    youtube: { title: title.slice(0, 100), description: description.slice(0, 4900), tags: ["깃허브", "GitHub", "클로드코드", "Claude Code", "AI에이전트", "오픈소스"], categoryId: "28" },
    instagram: { caption: caption.slice(0, 2200) },
  };
}

/** 강의 편 게시 문구. 강의 영상은 쓰지 않고 원본 재생목록 링크만 건다. */
function buildCourseMeta(ep) {
  const c = ep.course;
  const title = `${ep.hook} | ${c.institution.split(" ")[0]} ${c.code} #shorts`;
  const description = [
    ep.oneLiner,
    "",
    `강의 재생목록(원본): ${c.url}`,
    `${c.institution} · ${c.code} ${c.title} · ${c.term} · 강의 ${c.lectures}편 (${c.checkedAt} 기준)`,
    ...(c.instructors?.length ? [`강의: ${c.instructors.join(", ")}`] : []),
    ...(c.site ? [`수업 사이트: ${c.site}`] : []),
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title} — ${s.body}`),
    "",
    `보는 곳: ${ep.watch.where}`,
    `솔직 한 줄: ${ep.caveat}`,
    "",
    "참고:",
    ...ep.sources.map((u) => `- ${u}`),
    "",
    `${CHANNEL} 「명강의」 · 대학이 직접 공개한 강의를 60초로 소개해요. 강의 영상은 쓰지 않고, 화면은 OIYO가 만든 글자 카드예요.`,
    "",
    "#스탠퍼드 #무료강의 #AI공부 #명강의 #머신러닝",
  ].join("\n");
  const caption = [
    ep.hook,
    "",
    `${c.institution} ${c.code} · 강의 ${c.lectures}편 · 무료`,
    ep.oneLiner,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title}`),
    "",
    `솔직 한 줄: ${ep.caveat}`,
    `보는 곳: ${ep.watch.where}`,
    "#스탠퍼드 #무료강의 #AI공부 #명강의 #머신러닝 #대학강의",
  ].join("\n");
  return {
    id: ep.id,
    url: c.url,
    youtube: { title: title.slice(0, 100), description: description.slice(0, 4900), tags: ["스탠퍼드", "Stanford", "무료강의", c.code, "AI공부", "명강의"], categoryId: "27" },
    instagram: { caption: caption.slice(0, 2200) },
  };
}

/** 대담 편 게시 문구. 첫 링크는 원본 대담, 본문은 요점 + 우리 실사례. 대담 영상·번역은 쓰지 않는다. */
function buildTalkMeta(ep) {
  const t = ep.talk;
  const title = `${ep.hook} | ${t.speaker} #shorts`;
  const description = [
    `원본 대담: ${t.url}`,
    `${t.title} (${t.date}, ${t.host})`,
    "",
    ep.oneLiner,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title} — ${s.body}`),
    "",
    `우리가 실제로 바꾼 것: ${ep.practice.where.replace(/\n/g, " ")}`,
    ...(ep.practice.also ? [ep.practice.also] : []),
    `솔직 한 줄: ${ep.caveat}`,
    "",
    "참고:",
    ...ep.sources.map((u) => `- ${u}`),
    "",
    `${CHANNEL} 「대담 한 줄」 · 해외 대담의 요점과 우리가 실제로 해 본 것을 60초로. 대담 영상·번역은 쓰지 않고, 화면은 OIYO가 만든 글자 카드예요.`,
    "",
    "#AI에이전트 #클로드코드 #개발자 #코드리뷰 #자동화",
  ].join("\n");
  const caption = [
    ep.hook,
    "",
    `${t.speaker} × ${t.host} 대담 (${t.date})`,
    ep.oneLiner,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title}`),
    "",
    `솔직 한 줄: ${ep.caveat}`,
    `원본 대담: ${t.url}`,
    "#AI에이전트 #클로드코드 #개발자 #코드리뷰 #자동화 #바이브코딩",
  ].join("\n");
  return {
    id: ep.id,
    url: t.url,
    youtube: { title: title.slice(0, 100), description: description.slice(0, 4900), tags: ["AI에이전트", "Claude Code", "클로드코드", t.speaker, "코드리뷰", "자동화"], categoryId: "28" },
    instagram: { caption: caption.slice(0, 2200) },
  };
}

/** 직접 재 본 편 게시 문구. 첫 링크는 과제·정답·회차별 결과를 실은 우리 기사. */
function buildTestMeta(ep) {
  const t = ep.test;
  const tags = (ep.tags || ["AI비교", "AI활용", "직접해봤다"]);
  const bars = (s) => (s.bars || []).map((b) => `${b.name} ${b.of}번 중 ${b.ok}번`).join(" · ");
  const description = [
    `과제·정답·회차별 결과: ${t.url}`,
    `${t.subjects} (${t.date} 측정)`,
    "",
    ep.oneLiner,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title} — ${[bars(s), s.body].filter(Boolean).join(". ")}`),
    "",
    `따라 할 한 줄: ${ep.tip.text}`,
    `솔직 한 줄: ${ep.caveat}`,
    "",
    "참고:",
    ...ep.sources.map((u) => `- ${u}`),
    "",
    `${CHANNEL} 「직접 재 봤다」 · 이미 쓰는 도구로 직접 재 본 결과만 60초로. 화면은 OIYO가 만든 글자 카드예요.`,
    "",
    tags.map((x) => `#${x.replace(/\s/g, "")}`).join(" "),
  ].join("\n");
  const caption = [ep.hook, "", ep.oneLiner, "", ...ep.steps.map((s, i) => `${i + 1}. ${s.title}`), "", `따라 할 한 줄: ${ep.tip.text}`, `솔직 한 줄: ${ep.caveat}`, tags.map((x) => `#${x.replace(/\s/g, "")}`).join(" ")].join("\n");
  return {
    id: ep.id,
    url: t.url,
    youtube: { title: `${ep.hook} | 직접 재 봤다 #shorts`.slice(0, 100), description: description.slice(0, 4900), tags, categoryId: "28" },
    instagram: { caption: caption.slice(0, 2200) },
  };
}

/** 새 모델 첫날 편 게시 문구. 첫 링크는 공식 발표, 본문은 공식 요점 + 우리가 직접 돌려본 결과. */
function buildLaunchMeta(ep) {
  const m = ep.model;
  const title = `${ep.hook} | ${m.name} #shorts`;
  const description = [
    `공식 발표: ${m.announcement}`,
    `${m.company} · ${m.name} (${m.released} 발표)`,
    ...(m.docs ? [`공식 문서: ${m.docs}`] : []),
    "",
    ep.oneLiner,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. [${s.tag || "공식 발표"}] ${s.title} — ${s.body}`),
    "",
    `우리가 직접 돌려본 것(${ep.test.ranAt}): ${ep.test.where.replace(/\n/g, " ")}`,
    ...(ep.test.also ? [ep.test.also] : []),
    `솔직 한 줄: ${ep.caveat}`,
    "",
    "참고:",
    ...ep.sources.map((u) => `- ${u}`),
    "",
    `${CHANNEL} 「새 모델 첫날」 · 새 AI 모델이 나온 날, 공식 발표 요점과 우리가 직접 한 번 돌려본 결과를 60초로. 소문·유출은 다루지 않아요. 화면은 OIYO가 만든 글자 카드예요.`,
    "",
    "#AI신모델 #인공지능 #AI뉴스 #클로드코드 #생성형AI",
  ].join("\n");
  const caption = [
    ep.hook,
    "",
    `${m.company} ${m.name} · ${m.released} 발표`,
    ep.oneLiner,
    "",
    ...ep.steps.map((s, i) => `${i + 1}. ${s.title}`),
    "",
    `솔직 한 줄: ${ep.caveat}`,
    `공식 발표: ${m.announcement}`,
    "#AI신모델 #인공지능 #AI뉴스 #클로드코드 #생성형AI #AI도구",
  ].join("\n");
  return {
    id: ep.id,
    url: m.announcement,
    youtube: { title: title.slice(0, 100), description: description.slice(0, 4900), tags: ["AI 신모델", m.name, m.company, "인공지능", "AI뉴스", "생성형AI"], categoryId: "28" },
    instagram: { caption: caption.slice(0, 2200) },
  };
}
