// 아침 브리핑·주간 정리 (2026-12-30 세운: "프로덕트 헌트의 데일리·위클리 뉴스레터 본받기.
// WSJ, TechCrunch, The Decoder, Fortune, NYT 등에서 1차 소스, 2차 소스 가져옴").
//
// 하루 한 호 = src/data/briefing/daily/<YYYY-MM-DD>.json, 한 주 한 호 = src/data/briefing/weekly/<일요일 날짜>.json.
// 페이지(src/pages/brief/)·초안 스크립트(scripts/briefing-draft.mjs)·테스트(tests/briefing.test.ts)가 이 파일 하나를 쓴다.
//
// 출처는 세 층으로 적는다. 화면이 층마다 다른 표시를 붙인다.
//   primary   원문 — 발표한 당사자(회사·기관·연구자 본인 글, 논문, 저장소, 보도자료)
//   secondary 보도 — 언론이 쓴 기사(WSJ·TechCrunch·The Decoder·Fortune·NYT·AI타임스…)
//   community 토론 — Hacker News·GeekNews 같은 커뮤니티 글타래
// 규칙: 주요 이야기와 주간 5대 소식은 원문이 반드시 하나 있다. 짧은 소식은 보도만 있어도 되고, 그때 화면에 "보도 기준"이 붙는다.

export const SITE = "https://news.oiyo.net";

export const TIERS = {
  primary: { label: "원문", note: "발표한 당사자의 글" },
  secondary: { label: "보도", note: "언론 기사" },
  community: { label: "토론", note: "커뮤니티 글타래" },
};

// 언론 매체 주소. 여기 있는 곳은 원문(primary)으로 적을 수 없다.
export const PRESS_HOSTS = [
  "wsj.com", "nytimes.com", "techcrunch.com", "the-decoder.com", "fortune.com", "theverge.com", "reuters.com",
  "bloomberg.com", "cnbc.com", "ft.com", "semafor.com", "axios.com", "theinformation.com", "wired.com",
  "arstechnica.com", "bbc.com", "bbc.co.uk", "cnn.com", "apnews.com", "businessinsider.com", "venturebeat.com",
  "engadget.com", "notebookcheck.net", "crypto.news", "coindesk.com", "vectorwire.ai", "zdnet.com",
  "aitimes.com", "zdnet.co.kr", "hankyung.com", "mk.co.kr", "chosun.com", "joongang.co.kr", "yna.co.kr",
  "etnews.com", "donga.com", "hani.co.kr", "nikkei.com",
];
// 커뮤니티 주소. 토론(community)으로만 적는다.
export const COMMUNITY_HOSTS = ["news.ycombinator.com", "news.hada.io", "lobste.rs", "reddit.com", "old.reddit.com"];
// 유료벽이 있는 매체. 화면에 "유료" 표시가 붙는다.
export const PAYWALL_HOSTS = ["wsj.com", "nytimes.com", "ft.com", "bloomberg.com", "theinformation.com", "fortune.com"];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const https = (u) => typeof u === "string" && /^https:\/\/[^\s]+$/.test(u);
const PLACEHOLDER = /TODO|TBD|채우기|여기에|\?\?\?|XXX/;

export function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
const onHost = (url, list) => {
  const h = host(url);
  return list.some((d) => h === d || h.endsWith(`.${d}`));
};
export const isPress = (url) => onHost(url, PRESS_HOSTS);
export const isCommunity = (url) => onHost(url, COMMUNITY_HOSTS);
export const isPaywalled = (url) => onHost(url, PAYWALL_HOSTS);

/** 주소만 보고 층을 짐작한다. 모르는 주소는 원문으로 짐작하되 guess:true 를 달아 사람이 확인하게 한다. */
export function guessTier(url) {
  if (isCommunity(url)) return { tier: "community" };
  if (isPress(url)) return { tier: "secondary" };
  return { tier: "primary", guess: true };
}

const weekday = ["일", "월", "화", "수", "목", "금", "토"];
export function dateLabel(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${m}월 ${d}일 (${weekday[w]})`;
}
export function shiftDate(iso, days) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
export const isSunday = (iso) => DATE.test(iso) && new Date(`${iso}T00:00:00Z`).getUTCDay() === 0;
export function weekRange(end) {
  return { from: shiftDate(end, -6), to: end };
}
export function weekLabel(end) {
  const { from, to } = weekRange(end);
  const f = (s) => `${Number(s.slice(5, 7))}.${Number(s.slice(8, 10))}`;
  return `${f(from)}~${f(to)}`;
}

function checkSources(sources, w, { needPrimary }) {
  const list = Array.isArray(sources) ? sources : [];
  if (!list.length) w("출처(sources)가 없음");
  for (const s of list) {
    if (!TIERS[s?.tier]) w(`출처 층 미등록: ${s?.tier}`);
    if (!s?.name?.trim()) w("출처 이름(name) 없음");
    if (!https(s?.url)) w(`출처 주소는 https: ${s?.url}`);
    if (s?.guess) w(`출처 층을 확인하지 않음(guess): ${s?.url}`);
    if (s?.tier === "primary" && (isPress(s.url) || isCommunity(s.url))) w(`언론·커뮤니티 주소를 원문으로 적음: ${s.url}`);
    if (s?.tier === "community" && !isCommunity(s.url)) w(`토론은 커뮤니티 주소만: ${s.url}`);
    if (s?.tier === "secondary" && isCommunity(s.url)) w(`커뮤니티 글은 보도가 아니라 토론: ${s.url}`);
  }
  if (needPrimary && !list.some((s) => s?.tier === "primary")) w("원문(primary) 출처가 하나는 있어야 함");
}

function checkText(value, w, name, max, min = 1) {
  const t = typeof value === "string" ? value.trim() : "";
  if (t.length < min) w(`${name} 없음`);
  else if (t.length > max) w(`${name} ${t.length}자 (최대 ${max}자)`);
  if (PLACEHOLDER.test(t)) w(`${name}에 채우지 않은 자리`);
}

function checkLaunches(list, w) {
  if (list === undefined) return;
  if (!Array.isArray(list) || list.length > 3) w("새로 나온 것(launches)은 0~3개");
  (list || []).forEach((l, i) => {
    const lw = (m) => w(`새로 나온 것 #${i + 1}: ${m}`);
    checkText(l?.name, lw, "이름", 40);
    checkText(l?.line, lw, "한 줄", 110);
    if (!https(l?.url)) lw("주소는 https");
  });
}

function checkStory(st, w, { needPrimary, lineMax = 110 }) {
  checkText(st?.title, w, "제목", 60);
  checkText(st?.line, w, "한 줄", lineMax);
  if (st?.itemId !== undefined && !/^trend-[0-9a-f]{16}$/.test(st.itemId)) w(`itemId 형식: ${st.itemId}`);
  checkSources(st?.sources, w, { needPrimary });
}

/** 아침 브리핑 한 호를 검사해 문제 목록을 돌려준다(빈 배열이면 통과). */
export function validateDaily(issue, file = "") {
  const errs = [];
  const at = (m) => errs.push(`${file || issue?.date || "?"}: ${m}`);
  if (!issue || typeof issue !== "object") return [`${file}: JSON 객체가 아님`];
  if (!DATE.test(issue.date ?? "")) at(`date 형식 아님: ${issue.date}`);
  if (file && !file.endsWith(`${issue.date}.json`)) at("파일 이름과 date 불일치");
  checkText(issue.headline, at, "헤드라인", 32);
  if (!Array.isArray(issue.today) || issue.today.length !== 3) at("오늘 3줄(today)은 정확히 3줄");
  (issue.today || []).forEach((t, i) => checkText(t, at, `오늘 ${i + 1}번째 줄`, 80));
  const lead = issue.lead;
  if (!lead) at("주요 이야기(lead) 없음");
  else {
    const lw = (m) => at(`주요 이야기: ${m}`);
    checkText(lead.title, lw, "제목", 60);
    if (!Array.isArray(lead.body) || lead.body.length < 1 || lead.body.length > 3) lw("본문(body)은 1~3문단");
    (lead.body || []).forEach((p, i) => checkText(p, lw, `본문 ${i + 1}문단`, 320, 20));
    checkText(lead.why, lw, "왜 중요해요(why)", 140);
    if (lead.itemId !== undefined && !/^trend-[0-9a-f]{16}$/.test(lead.itemId)) lw(`itemId 형식: ${lead.itemId}`);
    checkSources(lead.sources, lw, { needPrimary: true });
  }
  const quick = Array.isArray(issue.quick) ? issue.quick : [];
  if (quick.length < 3 || quick.length > 7) at(`짧은 소식(quick) ${quick.length}개 (3~7개)`);
  quick.forEach((q, i) => checkStory(q, (m) => at(`짧은 소식 #${i + 1}: ${m}`), { needPrimary: false }));
  if (issue.number) {
    const nw = (m) => at(`숫자 하나: ${m}`);
    checkText(issue.number.value, nw, "값", 16);
    checkText(issue.number.label, nw, "설명", 90);
    checkSources([issue.number.source].filter(Boolean), nw, { needPrimary: false });
  }
  checkLaunches(issue.launches, at);
  return errs;
}

/** 주간 정리 한 호를 검사한다. 파일 이름 = 그 주 일요일 날짜. */
export function validateWeekly(issue, file = "") {
  const errs = [];
  const at = (m) => errs.push(`${file || issue?.end || "?"}: ${m}`);
  if (!issue || typeof issue !== "object") return [`${file}: JSON 객체가 아님`];
  if (!isSunday(issue.end ?? "")) at(`end 는 그 주 일요일 날짜: ${issue.end}`);
  if (file && !file.endsWith(`${issue.end}.json`)) at("파일 이름과 end 불일치");
  if (!DATE.test(issue.published ?? "") || (issue.end && issue.published < issue.end)) at("published 는 end 이후 날짜");
  checkText(issue.headline, at, "헤드라인", 32);
  checkText(issue.intro, at, "들어가는 말(intro)", 240);
  const top = Array.isArray(issue.top) ? issue.top : [];
  if (top.length !== 5) at(`이번 주 소식(top)은 정확히 5개 (${top.length})`);
  const { from, to } = DATE.test(issue.end ?? "") ? weekRange(issue.end) : { from: "", to: "" };
  top.forEach((t, i) => {
    const tw = (m) => at(`소식 #${i + 1}: ${m}`);
    checkStory(t, tw, { needPrimary: true, lineMax: 140 });
    checkText(t?.why, tw, "왜 중요해요(why)", 140);
    if (!DATE.test(t?.date ?? "") || t.date < from || t.date > to) tw(`date 가 그 주(${from}~${to}) 밖: ${t?.date}`);
  });
  if (issue.number) {
    const nw = (m) => at(`이번 주 숫자: ${m}`);
    checkText(issue.number.value, nw, "값", 16);
    checkText(issue.number.label, nw, "설명", 90);
    checkSources([issue.number.source].filter(Boolean), nw, { needPrimary: false });
  }
  checkLaunches(issue.launches, at);
  if (issue.wowWeek !== undefined && !/^\d{4}-W\d{2}$/.test(issue.wowWeek)) at(`wowWeek 형식: ${issue.wowWeek}`);
  return errs;
}

/** 출처 하나에 화면용 표시를 붙인다. */
export function sourceView(s) {
  return { ...s, label: TIERS[s.tier]?.label ?? s.tier, paywall: s.paywall ?? isPaywalled(s.url) };
}
/** 원문 없이 보도·토론만 있는 소식인가. */
export const pressOnly = (sources) => !(sources || []).some((s) => s.tier === "primary");
