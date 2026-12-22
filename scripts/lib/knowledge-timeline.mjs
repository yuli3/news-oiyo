// 지식 시간선(Knowledge Timeline): 발견·발명·증명을 점으로, "이게 있어야 저게 된다"를 선으로 잇고
// 앞선 점이 모두 풀린 미해결 점을 "다음 칸"으로 계산한다. 자료는 src/data/knowledge-timeline/<id>.json,
// 매일 뉴스에서 새 점 후보를 모으는 곳은 src/data/knowledge-timeline/inbox.json (scripts/timeline-inbox.mjs).
// 화면(src/pages/ai/timeline.astro)·공개 JSON(/ai/timeline.json)·테스트가 이 파일 하나를 같이 쓴다.

/** @typedef {"solved"|"active"|"blocked"|"open"} EventStatus */

export const STATUS_LABEL = { solved: "해결됨", active: "진행 중", blocked: "막힘", open: "비어 있음" };
export const KIND_LABEL = { paper: "논문", system: "시스템", release: "공개", policy: "법·제도", award: "상", problem: "풀 문제" };

export function isPrimarySourceUrl(url) {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/** 자료 검사. 문제 목록(없으면 빈 배열). */
export function validate(timeline) {
  const problems = [];
  const ids = new Set();
  for (const event of timeline.events) {
    if (ids.has(event.id)) problems.push(`중복 id: ${event.id}`);
    ids.add(event.id);
    if (!isPrimarySourceUrl(event.source?.url ?? "")) problems.push(`원문 주소 없음: ${event.id}`);
    if (event.month !== undefined && (event.month < 1 || event.month > 12)) problems.push(`달 범위: ${event.id}`);
    if (!STATUS_LABEL[event.status]) problems.push(`상태 값: ${event.id}`);
    if (!KIND_LABEL[event.kind]) problems.push(`종류 값: ${event.id}`);
    if (event.status !== "solved" && !event.blocker) problems.push(`막힌 이유 없음: ${event.id}`);
    if (!timeline.eras.some((era) => event.year >= era.from && event.year <= era.to)) problems.push(`시대 밖: ${event.id}`);
  }
  const byId = new Map(timeline.events.map((event) => [event.id, event]));
  for (const link of timeline.links) {
    const from = byId.get(link.from);
    const to = byId.get(link.to);
    if (!from) problems.push(`없는 점에서 출발: ${link.from}`);
    if (!to) problems.push(`없는 점으로 도착: ${link.to}`);
    if (link.from === link.to) problems.push(`자기 자신을 가리킴: ${link.from}`);
    if (from && to && link.type === "requires" && from.year > to.year) problems.push(`선행이 더 늦음: ${link.from} → ${link.to}`);
  }
  return problems;
}

export function sortEvents(events) {
  return events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => a.event.year - b.event.year || (a.event.month ?? 0) - (b.event.month ?? 0) || a.index - b.index)
    .map(({ event }) => event);
}

export function prerequisites(timeline, id) {
  const byId = new Map(timeline.events.map((event) => [event.id, event]));
  return timeline.links.filter((l) => l.type === "requires" && l.to === id).map((l) => byId.get(l.from)).filter(Boolean);
}

export function successors(timeline, id) {
  const byId = new Map(timeline.events.map((event) => [event.id, event]));
  return timeline.links.filter((l) => l.type === "requires" && l.from === id).map((l) => byId.get(l.to)).filter(Boolean);
}

/** 다음 칸: 미해결이면서 선행 점이 모두 해결된 점. 비어 있음 → 막힘 → 진행 중 순. */
export function nextSteps(timeline) {
  const rank = { open: 0, blocked: 1, active: 2, solved: 3 };
  return sortEvents(timeline.events)
    .filter((event) => event.status !== "solved")
    .map((event) => ({ event, ready: prerequisites(timeline, event.id) }))
    .filter(({ ready }) => ready.every((p) => p.status === "solved"))
    .sort((a, b) => rank[a.event.status] - rank[b.event.status]);
}

export function formatDate(event) {
  return event.month ? `${event.year}년 ${event.month}월` : `${event.year}년`;
}

const ASCII = /^[\x20-\x7e]+$/;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** 영어 낱말은 단어 경계로, 한글은 그대로 찾는다 ("rag"가 "storage"에 걸리지 않게). */
export function termPattern(term) {
  const t = term.toLowerCase();
  return ASCII.test(t) ? new RegExp(`(^|[^a-z0-9])${escape(t)}($|[^a-z0-9])`) : new RegExp(escape(t));
}

function itemText(item) {
  return [item.title, item.titleKo, item.summary].filter(Boolean).join(" \n ").toLowerCase();
}

/**
 * 점마다 관련 뉴스: event.match 낱말이 제목·요약에 들어간 뉴스. 최근 것부터.
 * 뉴스가 매일 쌓이면 이 목록과 개수가 저절로 바뀐다(다음 칸의 "붐빔" 지표).
 */
export function relatedNews(timeline, days, { limit = 5, sinceDate } = {}) {
  const patterns = new Map(timeline.events.filter((e) => e.match?.length).map((e) => [e.id, e.match.map(termPattern)]));
  const out = new Map([...patterns.keys()].map((id) => [id, { count: 0, items: [] }]));
  const sorted = [...days].sort((a, b) => (a.date < b.date ? 1 : -1));
  for (const day of sorted) {
    if (sinceDate && day.date < sinceDate) continue;
    for (const item of day.items ?? []) {
      const text = itemText(item);
      for (const [id, pats] of patterns) {
        if (pats.some((p) => p.test(text))) {
          const entry = out.get(id);
          entry.count += 1;
          if (entry.items.length < limit) entry.items.push({ id: item.id, date: day.date, title: item.titleKo || item.title, url: item.url, hasPage: Boolean(item.detailSummary) });
        }
      }
    }
  }
  return out;
}

/** 새 점 후보로 볼 뉴스. 논문·연구소 쪽 원문은 그대로, 모델 회사 발표는 공개·연구 소식만(고객 사례·활용법 제외). */
export const RESEARCH_HOSTS = ["arxiv.org", "doi.org", "nature.com", "science.org", "research.google", "deepmind.google", "transformer-circuits.pub"];
export const LAB_HOSTS = ["openai.com", "anthropic.com", "ai.meta.com", "dev.meta.ai", "api-docs.deepseek.com", "blog.google", "huggingface.co", "mistral.ai", "x.ai", "qwenlm.github.io"];
const LAB_SIGNAL = /(공개|출시|발표|선보|논문|연구|introduc|launch|releas|announc|research|paper)/i;
const LAB_NOISE = /(방법|사례|고객|이렇게|활용|파트너|협업|도입|how .* uses?|customer|partner|case study|webinar|hiring|채용)/i;
const RESEARCH_TITLE = /(논문|연구진|연구팀|arxiv|paper|nature지|science지|breakthrough|난제)/i;
const AI_TITLE = /(ai|인공지능|llm|gpt|claude|gemini|에이전트|agent|neural|신경망|딥러닝|machine learning)/i;

const onHost = (host, list) => list.some((h) => host === h || host.endsWith(`.${h}`));

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function candidateReason(item) {
  const host = hostOf(item.url ?? "");
  const title = `${item.title ?? ""} ${item.titleKo ?? ""}`;
  if (onHost(host, RESEARCH_HOSTS)) return `연구 원문 (${host})`;
  if (onHost(host, LAB_HOSTS) && LAB_SIGNAL.test(title) && !LAB_NOISE.test(title)) return `연구소·회사 발표 (${host})`;
  if (RESEARCH_TITLE.test(title) && AI_TITLE.test(title) && !LAB_NOISE.test(title)) return "연구 결과 보도";
  return null;
}

/**
 * 받은편지함 갱신: 새 후보만 pending으로 덧붙인다. 이미 시간선의 원문이거나, 이미 받은편지함에 있는(어떤 상태든)
 * 주소는 건너뛴다. 검토(added/rejected)는 사람이 아니라 매일 뉴스 업데이트를 하는 Claude가 원문을 읽고 한다.
 */
export function updateInbox(timelines, days, inbox, { maxPending = 300 } = {}) {
  const known = new Set();
  for (const t of timelines) for (const e of t.events) known.add(normalizeUrl(e.source.url));
  for (const c of inbox.candidates) known.add(normalizeUrl(c.url));
  const added = [];
  const sorted = [...days].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const day of sorted) {
    for (const item of day.items ?? []) {
      if (!item.url) continue;
      const key = normalizeUrl(item.url);
      if (known.has(key)) continue;
      const reason = candidateReason(item);
      if (!reason) continue;
      known.add(key);
      added.push({ newsId: item.id, date: day.date, title: item.titleKo || item.title, url: item.url, reason, status: "pending" });
    }
  }
  let candidates = [...inbox.candidates, ...added];
  const pending = candidates.filter((c) => c.status === "pending");
  if (pending.length > maxPending) {
    const drop = new Set(pending.slice(0, pending.length - maxPending));
    candidates = candidates.filter((c) => !drop.has(c));
  }
  return { inbox: { ...inbox, candidates }, added };
}

export function normalizeUrl(url) {
  try {
    const u = new URL(url);
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (k.startsWith("utm_")) u.searchParams.delete(k);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}${u.search}`.replace(/arxiv\.org\/pdf\/([^/]+?)(v\d+)?(\.pdf)?$/, "arxiv.org/abs/$1");
  } catch {
    return url;
  }
}
