#!/usr/bin/env node
// 트렌드 수집기 — company-brain/.../trends/<date>.{md,sources.json} 을 만든다.
//
// 파이프라인: collect-news.mjs -> trends/*.md -> sync-news.mjs -> src/data/news.json
//             -> daily-publish.sh -> Cloudflare Pages
//
// 왜 repo 안에 있나: 이 수집기의 앞 세대는 Hermes 스킬 `oiyo-news-feed` 였다.
// 2026-08-29 Hermes 가 퇴장하자 능력이 런타임과 함께 사라졌고, 피드는 그날부터
// 멈췄다. 능력을 런타임이 아니라 repo 가 소유해야 어느 런타임에서든 같은 결과가
// 나온다. 이 파일은 그 교훈의 구현이다. 폐기된 trend_scout 의 복원이 아니다 —
// 소스·재시도·실패 판정은 trend-scout-retired-2026-08-20 결정이 규정한 그대로다.
//
// usage:
//   node scripts/collect-news.mjs              # 오늘자, 이미 있으면 거절
//   node scripts/collect-news.mjs --date 2026-09-01
//   node scripts/collect-news.mjs --force      # 기존 날짜 덮어쓰기
//   node scripts/collect-news.mjs --dry-run    # 파일을 쓰지 않고 결과만 출력
//   node scripts/collect-news.mjs --raw-only --raw-dir /path/to/raw --source openai-news
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  cleanText,
  decodeEntities,
  fetchArticleExcerpt,
  fetchGithubReadme,
  firstExternalLink,
  githubRepoFromUrl,
  isCuratorUrl,
  isThinExcerpt,
  mapPool,
  shouldSkipArticle,
  UA as FETCH_UA,
} from "./lib/fetch-article.mjs";
import { politeGet, sleep } from "./lib/polite-fetch.mjs";
import { FINANCE_SCOPE, FINANCE_SOURCES, PRESS_SOURCES } from "./lib/story-scope.mjs";
import { createRawArchive } from "./lib/raw-news-archive.mjs";
import { addMentions, mentionOf } from "./lib/mentions.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const TRENDS = join(process.env.HOME, "coding", "company-brain", "AI-Sessions", "wiki", "sources", "trends");
const REGISTRY = JSON.parse(readFileSync(join(__dirname, "lib", "news-pipeline-sources.json"), "utf8"));
const REGISTERED = new Set(REGISTRY.sources.map((s) => s.id));

const UA = FETCH_UA;
// Reddit API 규칙: 일반 브라우저 UA 를 흉내 내지 말고 <platform>:<app id>:<version> (by /u/<user>)
// 형식의 고유·설명형 UA 를 쓴다. 공유된 브라우저 UA 는 가장 먼저 429 를 받는다.
const REDDIT_UA = process.env.REDDIT_USER_AGENT ?? "macos:oiyo-news-collector:v0.3 (by /u/oiyo_news; +https://news.oiyo.kr)";

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const value = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : null; };
const DATE = value("date") ?? new Date().toLocaleDateString("sv-SE"); // sv-SE = YYYY-MM-DD, 로컬 기준
const FORCE = flag("force");
const DRY = flag("dry-run");
const RAW_ONLY = flag("raw-only");
let rawArchive = null;

// 재시도는 60s·120s 가 아니라 짧게 둔다. 크론이 아니라 사람/에이전트가 부르는
// 명령이므로, 죽은 소스 하나 때문에 3분을 기다리게 하면 아무도 안 쓴다.
async function get(url, { retries = 2, headers = { "User-Agent": UA } } = {}) {
  if (rawArchive) {
    const result = await politeGet(url, { headers, retries, timeoutMs: 25_000, maxWaitMs: 10_000 });
    rawArchive.record(url, result);
    return result.text;
  }
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(25_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (error) {
      if (i >= retries) { console.error(`  실패 ${url} — ${error.message}`); return ""; }
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
}

// 제목 아래 한 줄 설명. 소스가 준 텍스트를 clean() 하고, 상세용 원문 excerpt 는
// scripts/lib/fetch-article.mjs 로 채운다. GeekNews Atom 등. 정책 전문은 AGENTS.md.
const clean = (s) => cleanText(s, 240);

const entries = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g"))].map((m) => m[1]);
const pick = (block, re) => (block.match(re) || [])[1]?.trim() ?? "";
const unwrap = (s) => s.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();

// Detail seeds (2026-10-07: primary-source first).
// Curators (HN·GeekNews·Lobsters·Reddit) only tell us where a story is being
// discussed; the detail excerpt comes from the linked 1st-party page. Curator
// text (GeekNews feed bullets, HN story_text) is a fallback, marked
// detailOrigin="curator". GitHub repos get their README (detailOrigin="readme").
// Soft-fail — never abort collect for one URL. YouTube/X skipped; SSRF blocked in lib.
const DETAIL_SEED_SOURCES = new Set([
  "hacker-news",
  "lobsters",
  "reddit",
  "openai-news",
  "deepmind-blog",
  "karpathy-blog",
  "google-developers",
  "nvidia-developer",
  "aitimes",
  "zdnet-kr",
  "techcrunch",
  ...PRESS_SOURCES,
  ...FINANCE_SOURCES,
  "geeknews",
  "github",
]);
const CURATOR_SOURCES = new Set(["hacker-news", "geeknews", "lobsters", "reddit"]);

/** Curator-side text kept as fallback only. Never preferred over the original. */
function curatorText(item) {
  return cleanText(item.curatorExcerpt ?? item.summary ?? "", 4_000);
}

function markThin(item, text, reason) {
  item.detailExcerpt = text;
  item.excerptSource = item.excerptSource ?? "feed";
  item.detailStatus = "thin";
  item.detailError = reason ? `thin_excerpt:${reason}` : "thin_excerpt";
}

function applyCuratorFallback(item, reason) {
  const text = curatorText(item);
  item.detailFetchedAt = new Date().toISOString();
  if (!text) {
    item.detailStatus = "failed";
    item.detailError = reason;
    return false;
  }
  // "submitted by /u/x" · 사이트 슬로건만 있으면 요약 근거가 아니다 — thin 으로 표시하고 요약 대기열에서 뺀다.
  if (isThinExcerpt(text, { title: item.title })) {
    item.detailOrigin = "curator";
    markThin(item, text, reason);
    return true;
  }
  item.detailExcerpt = text;
  item.excerptSource = "feed";
  item.detailOrigin = "curator";
  item.detailStatus = "pending_summary";
  item.detailError = reason;
  return true;
}

/**
 * 1st-party feed text (예: OpenAI News RSS <description>). 발행처가 직접 낸 요약이므로
 * 원문 페이지를 못 읽을 때(Cloudflare challenge 403) detailOrigin=primary, excerptSource=feed 로 쓴다.
 * challenge 를 우회하지 않는다 — 발행처가 공개한 피드만 쓴다.
 */
const FIRST_PARTY_FEEDS = new Set(["openai-news", "deepmind-blog", "karpathy-blog", "google-developers", "nvidia-developer", "aitimes", "zdnet-kr", "techcrunch", ...PRESS_SOURCES, ...FINANCE_SOURCES]);

function applyFeedFallback(item, reason) {
  const text = cleanText(item.feedExcerpt ?? (FIRST_PARTY_FEEDS.has(item.src) ? item.summary : "") ?? "", 4_000);
  if (!text || isThinExcerpt(text, { title: item.title, minChars: 40 })) return false;
  item.detailFetchedAt = new Date().toISOString();
  item.detailExcerpt = text;
  item.excerptSource = "feed";
  item.detailOrigin = "primary";
  item.detailStatus = "pending_summary";
  if (reason) item.detailError = `page_${reason.replace(/\s+/g, "_")}:feed_used`;
  else delete item.detailError;
  return true;
}

function applyFetchResult(item, result, origin = "primary") {
  item.detailFetchedAt = result.fetchedAt;
  const thinPage = result.status === "ok" && result.thin;
  if (thinPage) {
    // 페이지가 슬로건/짧은 문구만 줬다 — 피드나 큐레이터 텍스트가 더 낫다면 그쪽을 쓴다.
    if (applyFeedFallback(item, "thin")) return;
    if (CURATOR_SOURCES.has(item.src) && !isThinExcerpt(curatorText(item), { title: item.title }) && applyCuratorFallback(item, "primary_thin")) return;
    item.detailOrigin = origin;
    item.excerptSource = result.excerptSource;
    markThin(item, result.excerptText, "primary");
    return;
  }
  if (result.status !== "ok" || !result.excerptText) {
    if (applyFeedFallback(item, result.error || "primary_unavailable")) return;
    // Original unreachable: curators fall back to their own text (marked), others fail/skip.
    if (CURATOR_SOURCES.has(item.src) && applyCuratorFallback(item, result.error || "primary_unavailable")) return;
    item.detailStatus = result.status === "skipped" ? "skipped" : "failed";
    if (result.error) item.detailError = result.error;
    return;
  }
  item.detailExcerpt = result.excerptText;
  item.excerptSource = result.excerptSource;
  item.detailOrigin = origin;
  item.detailStatus = "pending_summary";
  delete item.detailError;
  // List one-liner: reuse excerpt when summary is still empty (HN story_text gap).
  if (!String(item.summary ?? "").trim()) {
    const one = cleanText(result.excerptText, 240);
    if (one) item.summary = one;
  }
}

async function seedOne(item) {
  // GitHub repo links (Trending or an HN/GeekNews post pointing at a repo) → README.
  const repo = githubRepoFromUrl(item.url, { rootOnly: true });
  if (repo) return applyFetchResult(item, await fetchGithubReadme(repo), "readme");
  // Self posts (Ask HN, Show GN, Reddit text) have no original beyond the curator page.
  if (isCuratorUrl(item.url)) {
    if (!applyCuratorFallback(item, "no_primary_link")) item.detailStatus = "skipped";
    return;
  }
  if (shouldSkipArticle(item.url)) {
    if (CURATOR_SOURCES.has(item.src) && applyCuratorFallback(item, "skipped_host")) return;
    item.detailStatus = "skipped";
    item.detailFetchedAt = new Date().toISOString();
    item.detailError = "skipped_host";
    return;
  }
  // openai.com 기사 페이지는 Cloudflare bot challenge(403)를 준다(10-08·10-09 4/4 실패).
  // 우회하지 않고 공개 RSS description 을 바로 쓴다 — 매번 403 을 받으며 두드리지 않는다.
  if (FEED_ONLY_HOSTS.test(hostOf(item.url)) && applyFeedFallback(item, "")) return;
  return applyFetchResult(item, await fetchArticleExcerpt(item.url), "primary");
}

const FEED_ONLY_HOSTS = /^(?:www\.)?openai\.com$/i;
function hostOf(url) {
  try { return new URL(url).hostname; } catch { return ""; }
}

async function seedDetailExcerpts(items) {
  const targets = items.filter((item) => DETAIL_SEED_SOURCES.has(item.src));
  const needFetch = targets.filter((item) => {
    if (String(item.detailSummary ?? "").trim()) return false; // already written
    // Primary/readme excerpt already in hand — keep. Curator fallback is retried.
    if (item.detailExcerpt && item.detailOrigin && item.detailOrigin !== "curator") return false;
    if (item.detailStatus === "skipped" && item.detailError === "skipped_host" && !githubRepoFromUrl(item.url, { rootOnly: true })) return false;
    return true;
  });
  if (!needFetch.length) return { seeded: targets.length, fetched: 0 };
  await mapPool(needFetch, 4, async (item) => {
    try {
      await seedOne(item);
    } catch (error) {
      item.detailStatus = "failed";
      item.detailFetchedAt = new Date().toISOString();
      item.detailError = error instanceof Error ? error.message : String(error);
      console.error(`  detail 실패 ${item.url} — ${item.detailError}`);
    }
  });
  return { seeded: targets.length, fetched: needFetch.length };
}

// HN: empty story_text → fetch once for detail excerpt + list summary (shared module).
async function fillHackerNewsSummaries(items) {
  const pending = items.filter(
    (item) =>
      item.src === "hacker-news" &&
      !String(item.summary ?? "").trim() &&
      !item.detailExcerpt &&
      !shouldSkipArticle(item.url),
  );
  await mapPool(pending, 4, async (item) => {
    try {
      const result = await fetchArticleExcerpt(item.url);
      applyFetchResult(item, result);
    } catch (error) {
      item.detailStatus = "failed";
      item.detailFetchedAt = new Date().toISOString();
      item.detailError = error instanceof Error ? error.message : String(error);
      console.error(`  HN 요약 실패 ${item.url} — ${item.detailError}`);
    }
  });
  // Skip hosts still get a status so enrich does not retry forever.
  for (const item of items) {
    if (item.src !== "hacker-news" || item.detailStatus || item.detailExcerpt) continue;
    if (shouldSkipArticle(item.url)) {
      item.detailStatus = "skipped";
      item.detailFetchedAt = new Date().toISOString();
      item.detailError = "skipped_host";
    }
  }
}

async function hackerNews() {
  const raw = await get("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=60");
  if (!raw) return [];
  return (JSON.parse(raw).hits ?? []).map((h) => ({
    src: "hacker-news",
    title: h.title ?? "",
    url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    score: h.points ?? null,
    comments: Number.isFinite(h.num_comments) ? h.num_comments : null,
    publishedAt: typeof h.created_at === "string" ? h.created_at : null,
    discussionUrl: h.objectID ? `https://news.ycombinator.com/item?id=${h.objectID}` : null,
    summary: clean(h.story_text ?? h._highlightResult?.story_text?.value ?? ""),
    curatorExcerpt: cleanText(h.story_text ?? "", 4_000) || undefined,
  }));
}

async function lobsters() {
  const raw = await get("https://lobste.rs/hottest.json");
  if (!raw) return [];
  return JSON.parse(raw).map((h) => ({
    src: "lobsters",
    title: h.title ?? "",
    url: h.url || h.comments_url || "",
    score: h.score ?? null,
    comments: Number.isFinite(h.comment_count) ? h.comment_count : null,
    publishedAt: typeof h.created_at === "string" ? h.created_at : null,
    discussionUrl: typeof h.comments_url === "string" && h.comments_url.startsWith("https://") ? h.comments_url : null,
  }));
}

// GeekNews 는 "원본 URL만" 이 규약이다(trend-scout-retired-2026-08-20). 피드의
// link 는 news.hada.io 토픽이라 그대로 쓰면 안 되고, 토픽 페이지에서 원본을
// 해석한다. 선별된 항목에만 요청하므로 50번이 아니라 몇 번이면 된다.
const HADA_NOISE = /hada\.io|googleapis|gstatic|googletagmanager|schema\.org|w3\.org|facebook\.com|x\.com|twitter/;
// GeekNews 가 HN 스레드를 원본으로 걸면(큐레이터 → 큐레이터) HN 이 가리키는 원문까지 한 번 더 따라간다.
async function followHackerNews(url) {
  const id = (url.match(/^https:\/\/news\.ycombinator\.com\/item\?id=(\d+)$/) || [])[1];
  if (!id) return url;
  const raw = await get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { retries: 1 });
  try {
    const next = raw ? JSON.parse(raw)?.url : null;
    return typeof next === "string" && next.startsWith("https://") ? next : url;
  } catch {
    return url;
  }
}

async function resolveGeekNews(topicUrl) {
  return followHackerNews(await resolveGeekNewsTopic(topicUrl));
}

async function resolveGeekNewsTopic(topicUrl) {
  const html = await get(topicUrl, { retries: 1 });
  if (!html) return topicUrl;
  // 토픽 제목 링크(class=topic-title-link)가 원본이다. 자기 글(Show GN 등)은 토픽 자신을 가리킨다.
  const titleLink = decodeEntities(
    (html.match(/<a\b[^>]*href=['"]([^'"]+)['"][^>]*class=['"][^'"]*topic-title-link/i) ||
      html.match(/<a\b[^>]*class=['"][^'"]*topic-title-link[^'"]*['"][^>]*href=['"]([^'"]+)['"]/i) || [])[1] ?? "",
  );
  if (titleLink) {
    try {
      const abs = new URL(titleLink, topicUrl).href;
      return abs.startsWith("https://") ? abs : topicUrl;
    } catch { /* fall through */ }
  }
  const links = [...html.matchAll(/https?:\/\/[a-zA-Z0-9./?=_&%~+-]+/g)].map((m) => m[0]).filter((u) => !HADA_NOISE.test(u));
  const external = links.filter((u) => !u.includes("news.ycombinator.com"));
  return (external[0] ?? links[0] ?? topicUrl);
}

async function geekNews() {
  const xml = await get("https://news.hada.io/rss/news");
  if (!xml) return [];
  return entries(xml, "entry").map((e) => {
    // Atom <content type="html"> already carries a Korean bullet summary from the feed.
    // Prefer that over leaving summary empty; still resolve news.hada.io topic → original URL.
    // Keep a longer feed excerpt for agent-batch detail (list summary stays ≤240).
    const contentHtml = unwrap(pick(e, /<content\b[^>]*>([\s\S]*?)<\/content>/));
    const listSummary = clean(contentHtml);
    const feedExcerpt = cleanText(contentHtml, 4_000);
    // 피드의 href 는 &amp; 가 그대로 들어 있다 — 풀지 않으면 토론 링크가 topic?amp%3B… 로 깨진다.
    const topicUrl = decodeEntities(pick(e, /<link[^>]*href=['"]([^'"]+)['"]/));
    const item = {
      src: "geeknews",
      title: unwrap(pick(e, /<title>([\s\S]*?)<\/title>/)),
      url: topicUrl,
      score: null,
      needsResolve: true,
      summary: listSummary,
      // GeekNews 토픽은 출처 표기("GeekNews에서 화제")로만 남긴다.
      discussionUrl: topicUrl.startsWith("https://") ? topicUrl : undefined,
      // 피드 요약은 원문을 못 읽었을 때만 쓰는 폴백이다(detailOrigin=curator).
      curatorExcerpt: feedExcerpt || undefined,
    };
    return item;
  }).filter((x) => x.title && x.url);
}

// Reddit: 비로그인 .rss 는 IP·UA 당 레이트리밋이 빡빡하다(10-08·10-09 r/MachineLearning 429).
// 설명형 UA + Retry-After 존중 백오프 + 30분 캐시(+429 때 최대 3일 지난 캐시) + 서브 사이 간격.
const REDDIT_SUBS = ["LocalLLaMA", "MachineLearning"];
const REDDIT_GAP_MS = Number(process.env.REDDIT_GAP_MS ?? 6_000);
// 비로그인 Reddit 은 실측 IP 당 분당 1회(remaining 0 · reset ~60s). 응답 헤더가 말하는 만큼 쉰다.
let redditNextAt = 0;

async function redditFeed(sub) {
  if (rawArchive) return get(`https://www.reddit.com/r/${sub}/hot/.rss?limit=25`, { headers: { "User-Agent": REDDIT_UA }, retries: 1 });
  const res = await politeGet(`https://www.reddit.com/r/${sub}/hot/.rss?limit=25`, {
    headers: { "User-Agent": REDDIT_UA, Accept: "application/atom+xml,application/xml;q=0.9,*/*;q=0.1" },
    retries: 2,
    baseMs: 10_000,
    maxWaitMs: 75_000,
    cacheKey: `reddit-${sub}-hot`,
    ttlMs: 30 * 60_000,
  });
  const rl = res.rateLimit;
  if (rl && rl.remaining != null && rl.remaining < 1 && rl.resetMs != null) redditNextAt = Date.now() + rl.resetMs + 1_000;
  if (res.stale) console.error(`  reddit r/${sub}: ${res.error} → 캐시 사용`);
  else if (!res.text) console.error(`  실패 reddit r/${sub} — ${res.error}`);
  return res.text;
}

async function reddit() {
  const out = [];
  for (const [i, sub] of REDDIT_SUBS.entries()) {
    if (i > 0) await sleep(Math.max(REDDIT_GAP_MS, redditNextAt - Date.now())); // 요청을 몰아 보내지 않는다
    const xml = await redditFeed(sub);
    for (const e of entries(xml, "entry")) {
      const title = unwrap(pick(e, /<title>([\s\S]*?)<\/title>/));
      const url = pick(e, /<link[^>]*href=['"]([^'"]+)['"]/);
      const updated = unwrap(pick(e, /<updated>([\s\S]*?)<\/updated>/));
      const publishedAt = updated && !Number.isNaN(Date.parse(updated)) ? new Date(updated).toISOString() : null;
      if (!title || !url) continue;
      // 링크 글이면 [link] 가 가리키는 원본을 url 로, reddit 스레드는 토론 링크로만 둔다.
      const content = decodeEntities(unwrap(pick(e, /<content\b[^>]*>([\s\S]*?)<\/content>/)));
      const linkHref = (content.match(/<a\b[^>]*href="([^"]+)"[^>]*>\s*\[link\]/i) || [])[1];
      const external = linkHref ? firstExternalLink(`<a href="${linkHref}">`) : null;
      out.push({
        src: "reddit",
        title,
        url: external ?? url,
        score: null,
        comments: null,
        publishedAt,
        discussionUrl: url.startsWith("https://") ? url : undefined,
        curatorExcerpt: cleanText(content.replace(/<a\b[^>]*>\s*\[(?:link|comments)\]\s*<\/a>/gi, " "), 4_000) || undefined,
      });
    }
  }
  return out;
}

// 피드 pubDate 는 RFC 822 가 보통이지만 재정경제부는 "2026-10-15 17:14:57.0"(KST, 시간대 없음)을 준다.
function feedDate(raw) {
  const pub = unwrap(raw ?? "");
  if (!pub) return null;
  const local = pub.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/);
  const parsed = local && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(pub) ? Date.parse(`${local[1]}T${local[2]}+09:00`) : Date.parse(pub);
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
}

/**
 * RSS 2.0 피드. limit = 최신 몇 건, maxAgeHours 가 있으면 그보다 오래된 항목은 뺀다
 * (공공기관 게시판은 며칠에 한 건이라 첫 실행에 몇 주 전 글이 올라오지 않게).
 * http 링크는 https 로 올린다 — 어댑터가 https 만 받는다. 페이월·캡차는 우회하지 않는다.
 */
async function rssFeed(src, url, { limit = 8, maxAgeHours = null } = {}) {
  const xml = await get(url, { retries: 1 });
  if (!xml) return [];
  const now = Date.now();
  return entries(xml, "item").map((e) => {
    const publishedAt = feedDate(pick(e, /<pubDate>([\s\S]*?)<\/pubDate>/));
    const link = decodeEntities(unwrap(pick(e, /<link>([\s\S]*?)<\/link>/))).replace(/^http:\/\//, "https://");
    return {
      src,
      title: cleanText(decodeEntities(unwrap(pick(e, /<title>([\s\S]*?)<\/title>/))), 300),
      url: link,
      score: null,
      comments: null,
      publishedAt,
      summary: clean(unwrap(pick(e, /<description>([\s\S]*?)<\/description>/))),
      // 발행처 피드 원문(content:encoded 가 있으면 그것, 없으면 description). 페이지를 못 읽을 때의 1차 근거.
      feedExcerpt: cleanText(unwrap(pick(e, /<content:encoded>([\s\S]*?)<\/content:encoded>/)) || unwrap(pick(e, /<description>([\s\S]*?)<\/description>/)), 4_000) || undefined,
    };
  })
    .filter((x) => x.title && x.url)
    .filter((x) => !maxAgeHours || !x.publishedAt || now - Date.parse(x.publishedAt) <= maxAgeHours * 3_600_000)
    .slice(0, limit);
}

// Atom 피드(<entry>) 판. NVIDIA Technical Blog 처럼 RSS 가 아닌 1차 발행처용(2026-11-24).
async function atomFeed(src, url, { limit = 8, maxAgeHours = null } = {}) {
  const xml = await get(url, { retries: 1 });
  if (!xml) return [];
  const now = Date.now();
  return entries(xml, "entry").map((e) => {
    const publishedAt = feedDate(pick(e, /<published>([\s\S]*?)<\/published>/) || pick(e, /<updated>([\s\S]*?)<\/updated>/));
    const link = decodeEntities(pick(e, /<link[^>]*rel=['"]alternate['"][^>]*href=['"]([^'"]+)['"]/) || pick(e, /<link[^>]*href=['"]([^'"]+)['"]/)).replace(/^http:\/\//, "https://");
    const summary = unwrap(pick(e, /<summary[^>]*>([\s\S]*?)<\/summary>/));
    const content = unwrap(pick(e, /<content[^>]*>([\s\S]*?)<\/content>/));
    return {
      src,
      title: cleanText(decodeEntities(unwrap(pick(e, /<title[^>]*>([\s\S]*?)<\/title>/))), 300),
      url: link,
      score: null,
      comments: null,
      publishedAt,
      summary: clean(summary),
      feedExcerpt: cleanText(content || summary, 4_000) || undefined,
    };
  })
    .filter((x) => x.title && x.url)
    .filter((x) => !maxAgeHours || !x.publishedAt || now - Date.parse(x.publishedAt) <= maxAgeHours * 3_600_000)
    .slice(0, limit);
}

// 금융 데스크 피드(2026-10-16). 부동산·금·금융·투자·정책·주식·ETF·배당·크립토를 사람 손 없이 모은다.
// 전부 발행처가 공개한 RSS 이고 Mac mini 에서 직접 받아지는 것만 둔다(검증 결과는 docs/finance-desk.md).
// 이 소스의 항목은 FINANCE_SOURCES 라서 키워드가 없어도 금융 데스크에 실린다.
const FINANCE_FEEDS = [
  ["hankyung-finance", "https://www.hankyung.com/feed/finance", { limit: 6, maxAgeHours: 36 }],
  ["hankyung-realestate", "https://www.hankyung.com/feed/realestate", { limit: 4, maxAgeHours: 36 }],
  ["mk-economy", "https://www.mk.co.kr/rss/30100041/", { limit: 5, maxAgeHours: 36 }],
  ["bok", "https://www.bok.or.kr/portal/bbs/P0000559/news.rss?menuNo=200690", { limit: 3, maxAgeHours: 72 }],
  ["moef", "https://mofe.go.kr/com/detailRssTagService.do?bbsId=MOSFBBS_000000000028", { limit: 3, maxAgeHours: 48 }],
  ["federal-reserve", "https://www.federalreserve.gov/feeds/press_all.xml", { limit: 3, maxAgeHours: 72 }],
  ["sec", "https://www.sec.gov/news/pressreleases.rss", { limit: 3, maxAgeHours: 48 }],
  ["coindesk", "https://www.coindesk.com/arc/outboundfeeds/rss/", { limit: 4, maxAgeHours: 36 }],
  ["cnbc-finance", "https://www.cnbc.com/id/10000664/device/rss/rss.html", { limit: 4, maxAgeHours: 36 }],
];

// WHY 2026-12-30 세운: 프로덕트 헌트 데일리·위클리처럼 브리핑을 만들려면 1차 원문(회사·기관 발표) 옆에
// 2차 보도(WSJ·TechCrunch·The Decoder·Fortune·NYT)가 같이 있어야 한다. 네 매체의 공식 RSS를 받는다.
// 일반 기사가 많아 AI·금융 키워드 필터를 그대로 거치고(The Decoder 는 AI 전문지라 AI_SOURCES), 매체당 몇 건만 받는다.
// WSJ·NYT·Fortune 은 유료벽이 있어 레지스트리 paywall:true — 본문 번역 없이 피드 설명으로 짧은 요약만 쓴다(docs/briefing.md).
const PRESS_FEEDS = [
  ["the-decoder", "https://the-decoder.com/feed/", { limit: 5, maxAgeHours: 36 }],
  ["fortune", "https://fortune.com/feed/", { limit: 4, maxAgeHours: 36 }],
  ["nyt-tech", "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml", { limit: 4, maxAgeHours: 36 }],
  ["wsj-tech", "https://feeds.a.dj.com/rss/RSSWSJD.xml", { limit: 4, maxAgeHours: 36 }],
];

// GitHub Trending — 공개 페이지를 읽는다. API 가 없는 목록이고, 레지스트리에
// 이미 `github` 소스가 있는데도 실제 수집기가 없어 한 건도 들어오지 않았다
// (2026-09-19 D 감사). 저장소 설명이 곧 "제목 아래 한 줄"이 된다.
async function githubTrending() {
  const out = [];
  for (const span of ["daily", "weekly"]) {
    const html = await get(`https://github.com/trending?since=${span}&spoken_language_code=en`, { retries: 1 });
    if (!html) continue;
    const articles = html.split("<article").slice(1);
    for (const block of articles.slice(0, 25)) {
      const repo = pick(block, /<h2[^>]*>[\s\S]*?href="\/([^"]+)"/);
      if (!repo || repo.split("/").length !== 2) continue;
      const desc = clean(pick(block, /<p[^>]*class="col-9[^"]*"[^>]*>([\s\S]*?)<\/p>/));
      // "402 stars today" 가 그날의 신호다. 총 스타 수는 누적이라 정렬에 쓰면
      // 오래된 대형 저장소가 항상 위에 온다.
      // weekly 목록은 "stars this week" 로 적힌다.
      const stars = (block.match(/([\d,]+)\s+stars (?:today|this week)/) || [])[1]?.replace(/,/g, "") ?? "";
      out.push({
        src: "github",
        title: `${repo.replace(/\s+/g, "")}${desc ? "" : " (GitHub Trending)"}`,
        url: `https://github.com/${repo.replace(/\s+/g, "")}`,
        score: stars ? Number(stars) : null,
        comments: null,
        publishedAt: null,
        summary: desc,
        span,
      });
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  return out;
}

// AI 중심 선별. 이 목록이 "무엇이 신호인가" 의 정본이다 — 런타임마다 다르게
// 판단하면 같은 날 같은 소스에서 다른 노트가 나온다.
const AI_TERMS = /\b(ai|llm|gpt|claude|gemini|anthropic|openai|deepmind|mistral|qwen|llama|deepseek|glm|agent|agentic|transformer|embedding|rag|inference|prompt|model|neural|hugging\s?face|copilot|cursor|codex)\b|에이전트|인공지능|생성형|모델|추론|프롬프트|독파모|과기정통|오픈AI|오픈에이아이|앤트로픽|엔비디아|클로드/i;
// 추측·YMYL 은 규약상 제외한다. 루머는 확인되지 않은 주장이고, YMYL 은 이
// 파이프라인이 검증할 수 없는 영역이다.
const EXCLUDE = /\b(rumou?r|price fixing|allegedly|leak(ed)?s?\b|봇물|의혹|추측|카더라)\b|\b(cancer|suicide|overdose|poison|mercury|adhd|diagnos)/i;

function select(items) {
  // 제목이 같은 두 번째 등장은 버리지 않고 첫 항목의 mentions(언급 출처 배지)로 옮긴다(2026-11-17).
  const seen = new Map();
  return items.filter((x) => {
    if (x.src === "github") return false;                 // 저장소는 pickRepos() 가 따로 고른다
    if (!x.url.startsWith("https://")) return false;      // 어댑터가 https 만 받는다
    if (!REGISTERED.has(x.src)) return false;             // 미등록 소스는 sync 가 버린다
    if (EXCLUDE.test(x.title)) return false;
    // 저장소 이름만으로는 무엇인지 알 수 없다(github.com/foo/bar). 설명까지 보고
    // 판정한다. 다른 소스도 설명이 있으면 같은 이득을 본다.
    const haystack = `${x.title} ${x.summary ?? ""}`;
    // AI 신호 또는 금융 신호(2026-10-16). 금융 전용 피드는 피드 자체가 범위다.
    if (!AI_TERMS.test(haystack) && !FINANCE_SCOPE.test(haystack) && !FINANCE_SOURCES.has(x.src)) return false;
    const key = x.title.trim().toLowerCase();
    if (seen.has(key)) {
      addMentions(seen.get(key), [mentionOf(x)]);
      return false;
    }
    seen.set(key, x);
    return true;
  });
}

const SRC_TAG = { "hacker-news": "HN", lobsters: "lobsters", geeknews: "GeekNews", reddit: "Reddit",
  "openai-news": "OpenAI", "deepmind-blog": "DeepMind", "karpathy-blog": "Karpathy", "google-developers": "GoogleDev", "nvidia-developer": "NVIDIADev", github: "GitHub",
  aitimes: "AI타임스", "zdnet-kr": "ZDNet", techcrunch: "TechCrunch",
  "the-decoder": "TheDecoder", fortune: "Fortune", "nyt-tech": "NYT", "wsj-tech": "WSJ", "hankyung-finance": "Hankyung", "hankyung-realestate": "HankyungRE",
  "mk-economy": "MK", bok: "BOK", moef: "MOEF", "federal-reserve": "Fed", sec: "SEC", coindesk: "CoinDesk",
  "cnbc-finance": "CNBC" };
// 대괄호로 시작하는 제목([Megathread] 등)이 마크다운 링크를 깨뜨린다.
const mdSafe = (s) => s.replace(/([[\]])/g, "\\$1");


// 공개 Summary: 그날 한글 제목·요약이 있는 항목에서만 사건 문장(최대 3).
// 지어내지 않는다. 건수 로그는 ## 수집 기록으로 내린다(2026-09-30 PRD).
const HAS_HANGUL = /[가-힣]/
const PUBLIC_SUMMARY_FALLBACK = "오늘은 한국어로 옮길 공식 발표가 충분하지 않았다.";

function hasKoreanText(item) {
  return HAS_HANGUL.test(item.title ?? "") || HAS_HANGUL.test(item.summary ?? "");
}

function leadSentence(text) {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!s) return "";
  if (/[.。!?？]$/.test(s)) return s;
  return `${s}.`;
}

function leadFromItem(item) {
  const title = String(item.title ?? "").trim();
  const summary = String(item.summary ?? "").trim();
  if (HAS_HANGUL.test(title)) return leadSentence(title);
  if (HAS_HANGUL.test(summary)) {
    const first = (summary.split(/(?<=[.。!?？])\s+/)[0] ?? summary).slice(0, 120).trim();
    return leadSentence(first);
  }
  return "";
}

function buildPublicSummary(items) {
  const ordered = [
    ...items.filter((x) => x.src === "aitimes" && hasKoreanText(x)),
    ...items.filter((x) => x.src === "zdnet-kr" && hasKoreanText(x)),
    ...items.filter((x) => x.src !== "aitimes" && x.src !== "zdnet-kr" && hasKoreanText(x)),
  ];
  const seen = new Set();
  const sentences = [];
  for (const item of ordered) {
    const key = String(item.title ?? "").trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    const sentence = leadFromItem(item);
    if (!sentence) continue;
    seen.add(key);
    sentences.push(sentence);
    if (sentences.length >= 3) break;
  }
  return sentences.length ? sentences.join(" ") : PUBLIC_SUMMARY_FALLBACK;
}

async function main() {
  const jobs = [
    // WHY 2026-11-21: Reddit 비로그인 .rss 가 11-18부터 모든 경로에서 404(rss.reddit.com "Not Found")라 뺐다.
    // 로그인 API 는 토큰 발급(결재)이 필요하다. reddit() 은 피드가 돌아오면 다시 넣을 수 있게 남겨 둔다.
    ["hacker-news", hackerNews], ["lobsters", lobsters], ["geeknews", geekNews], ["github", githubTrending],
    ["openai-news", () => rssFeed("openai-news", "https://openai.com/news/rss.xml")],
    ["deepmind-blog", () => rssFeed("deepmind-blog", "https://deepmind.google/blog/rss.xml")],
    ["karpathy-blog", () => rssFeed("karpathy-blog", "https://karpathy.bearblog.dev/feed/?type=rss")],
    // WHY 2026-11-24: 구글 A2UI 1.0(11-11)·엔비디아 Auto Ontology 같은 개발자 플랫폼 발표가 큐레이터(GeekNews)를
    // 거쳐야만 들어오거나 아예 빠졌다. 두 회사의 공식 개발자 블로그를 직접 받는다. 일반 글이 많아 AI_SOURCES 에는
    // 넣지 않고 제목·설명 AI 키워드 필터(story-scope)를 그대로 거친다.
    ["google-developers", () => rssFeed("google-developers", "https://developers.googleblog.com/rss/", { limit: 6 })],
    ["nvidia-developer", () => atomFeed("nvidia-developer", "https://developer.nvidia.com/blog/feed/", { limit: 6, maxAgeHours: 72 })],
    ["aitimes", () => rssFeed("aitimes", "https://cdn.aitimes.com/rss/gn_rss_allArticle.xml")],
    ["zdnet-kr", () => rssFeed("zdnet-kr", "https://feeds.feedburner.com/zdkorea")],
    // WHY 2026-11-21: 레지스트리에만 있고 수집기가 없어 08-29 뒤로 비었다. AI 분류 공식 RSS 로 다시 받는다.
    ["techcrunch", () => rssFeed("techcrunch", "https://techcrunch.com/category/artificial-intelligence/feed/", { limit: 6, maxAgeHours: 48 })],
    ...PRESS_FEEDS.map(([src, url, opts]) => [src, () => rssFeed(src, url, opts)]),
    ...FINANCE_FEEDS.map(([src, url, opts]) => [src, () => rssFeed(src, url, opts)]),
  ];
  if (RAW_ONLY) {
    const allowed = new Set(["--raw-only", "--raw-dir", "--source", "--date", "--dry-run", "--help"]);
    for (let i = 0; i < argv.length; i++) {
      if (!allowed.has(argv[i])) throw new Error(`Unknown raw option: ${argv[i]}`);
      if (["--raw-dir", "--source", "--date"].includes(argv[i])) {
        if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Error(`Missing value: ${argv[i]}`);
        i++;
      }
    }
    if (flag("help")) { console.log("--raw-only --raw-dir PATH [--source ID[,ID]] [--date YYYY-MM-DD] [--dry-run]"); return; }
    const selected = value("source")?.split(",") ?? jobs.map(([id]) => id);
    if (selected.some((id) => !jobs.some(([known]) => known === id))) throw new Error("Unknown raw source");
    rawArchive = createRawArchive({ directory: value("raw-dir"), date: DATE, dryRun: DRY });
    await Promise.all(jobs.filter(([id]) => selected.includes(id)).map(([id, load]) => rawArchive.runSource(id, load)));
    const manifest = rawArchive.finish();
    console.log(JSON.stringify(manifest));
    process.exitCode = ["ok", "empty"].includes(manifest.state) ? 0 : 1;
    return; // Never enrich notes, summarize, sync news.json or publish from this mode.
  }
  const notePath = join(TRENDS, `${DATE}.md`);
  const sourcePath = join(TRENDS, `${DATE}.sources.json`);
  if (existsSync(notePath) && !FORCE && !DRY) {
    console.error(`이미 있다: ${notePath} — 노트는 유지, 점수·댓글·빈 HN 요약·detail excerpt만 보강`);
    await enrichExisting(sourcePath);
    process.exit(0);
  }

  console.error("수집 중…");
  const collected = (await Promise.all(jobs.map(([, load]) => load()))).flat();

  // List HN summaries for selection haystack (title+summary AI filter). Detail seed runs after URL resolve.
  await fillHackerNewsSummaries(collected);

  // 파이프라인 규약: 전 소스 실패(raw==0)만 실패다. 조용한 날은 실패가 아니다.
  if (collected.length === 0) {
    console.error("FAIL 모든 소스가 0건이다 — 네트워크 또는 전 소스 장애");
    process.exit(1);
  }

  const picked = select(collected);
  for (const item of picked) {
    if (item.needsResolve) { item.url = await resolveGeekNews(item.url); delete item.needsResolve; }
  }
  // 이전 날짜에 이미 실린 항목은 다시 뽑지 않는다. sync 는 최신 등장만 남기므로
  // 다시 뽑으면 그 항목이 어제 페이지에서 사라지고 오늘로 옮겨 온다(10-06 → 10-07 23건).
  const prior = priorPublishedKeys(DATE);
  const selected = [
    ...picked.filter((item) => !isPriorPublished(item, prior)),
    ...pickRepos(collected, prior),
  ];
  const repeated = picked.length - selected.length;
  if (repeated) console.error(`  이전 날짜에 실린 ${repeated}건 제외`);
  // After GeekNews URL resolve: seed detail excerpts (feed preferred for GeekNews). Soft-fail.
  await seedDetailExcerpts(selected);
  const items = selected
    .filter((x) => x.url.startsWith("https://"))
    .map((x) => {
      const { needsResolve, feedExcerpt, ...rest } = x;
      if (!rest.summary) delete rest.summary;
      return rest;
    });

  const bySource = items.reduce((acc, x) => ({ ...acc, [x.src]: (acc[x.src] ?? 0) + 1 }), {});
  console.error(`raw ${collected.length} → 선별 ${items.length}`, bySource);

  const top = items.slice().sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 10)
    .map((x) => `- [${SRC_TAG[x.src] ?? x.src}${x.score ? ` ▲${x.score}` : ""}] [${mdSafe(x.title)}](${x.url})`);

  // ## Summary 는 사이트가 리드 문단·메타로 읽는 공개 절이다(sync-news.mjs).
  // 사건 문장만 두고, 건수 로그는 ## 수집 기록으로 내린다. 과거 노트는 소급하지 않는다.
  const publicSummary = buildPublicSummary(items);
  const collectLog = `라이브 소스 raw ${collected.length}건 중 AI·금융 신호 ${items.length}건을 선별했다. 추측성 항목과 YMYL 은 규약대로 제외했다. 소스별 ${Object.entries(bySource).map(([k, v]) => `${k} ${v}`).join(" · ")}.`;
  const note = `---
type: source
project: news
layer: product
date: ${DATE}
status: archived
confidence: medium
---

# ${DATE} 트렌드 수집

## Summary

${publicSummary}

## 수집 기록

${collectLog}

## Top signals

${top.join("\n")}
`;

  const envelope = { schema: "oiyo.trend-signals.raw", schemaVersion: 1,
    fetchedAt: new Date().toISOString().replace(/\.\d{3}Z$/, "+00:00"), items };

  if (DRY) {
    console.log(note);
    // --dry-run 은 파일을 쓰지 않는다. 상세 근거 분포만 보여 준다.
    const origins = items.reduce((acc, x) => {
      const k = `${x.src}:${x.detailOrigin ?? x.detailStatus ?? "none"}`;
      return { ...acc, [k]: (acc[k] ?? 0) + 1 };
    }, {});
    console.error("detail 근거", origins);
    if (process.env.COLLECT_DRY_JSON) writeFileSync(process.env.COLLECT_DRY_JSON, `${JSON.stringify(items, null, 1)}\n`);
    return;
  }
  writeFileSync(notePath, note);
  writeFileSync(join(TRENDS, `${DATE}.sources.json`), `${JSON.stringify(envelope, null, 1)}\n`);
  console.error(`작성: ${DATE}.md · ${DATE}.sources.json`);
  console.error("다음: npm run sync — 공개 Summary는 사건 문장, 건수는 ## 수집 기록");
}

// "오늘의 저장소"(2026-10-07): 뉴스용 AI 필터를 쓰지 않는다. GitHub Trending 에서
// 별(오늘 → 이번 주 순)이 많은 저장소를 REPO_REPEAT_DAYS 안에 이미 소개한 것만 빼고
// 위에서부터 REPO_MAX 개 고른다. 최소 REPO_MIN 개가 안 되면 반복 창 안의 저장소 중
// 가장 오래전에 실린 것부터 채운다. 추측·YMYL 제외(EXCLUDE)는 그대로 적용한다.
const REPO_MIN = 3;
const REPO_MAX = 6;

function pickRepos(items, prior) {
  const seen = new Set();
  const repos = items
    .filter((x) => x.src === "github" && x.url.startsWith("https://") && !EXCLUDE.test(`${x.title} ${x.summary ?? ""}`))
    .map((x, order) => ({ x, order }))
    .filter(({ x }) => {
      const key = urlKey(x.url);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    // githubTrending() 은 daily 를 weekly 보다 먼저 넣는다 — 같은 순서를 유지하고 그 안에서 별 순.
    .sort((a, b) => (a.x.span === b.x.span ? (b.x.score ?? 0) - (a.x.score ?? 0) : a.order - b.order))
    .map(({ x }) => x);
  const fresh = repos.filter((x) => !isPriorPublished(x, prior));
  const out = fresh.slice(0, REPO_MAX);
  if (out.length < REPO_MIN) {
    const repeats = repos
      .filter((x) => !out.includes(x))
      .sort((a, b) => (prior.urls.get(urlKey(a.url)) ?? "").localeCompare(prior.urls.get(urlKey(b.url)) ?? ""));
    out.push(...repeats.slice(0, REPO_MIN - out.length));
  }
  return out.map(({ span, ...rest }) => rest);
}

function urlKey(raw) {
  try {
    const u = new URL(raw);
    u.hash = "";
    u.hostname = u.hostname.toLowerCase().replace(/^www\./, "");
    return u.href.replace(/\/+$/, "");
  } catch {
    return String(raw ?? "");
  }
}

// GitHub Trending 은 같은 저장소가 몇 주씩 오른다(supabase/supabase 는 09-20~10-07 사이 10번).
// 이미 소개한 저장소는 이 기간 동안 다시 싣지 않고, 지나면 다시 "오늘의 저장소"에 올 수 있다.
const REPO_REPEAT_DAYS = 14;

/** URL → 가장 최근 게재일, 제목 of items in trend sources dated strictly before `date`. */
function priorPublishedKeys(date) {
  const urls = new Map();
  const titles = new Set();
  if (!existsSync(TRENDS)) return { urls, titles, date };
  for (const file of readdirSync(TRENDS)) {
    const m = file.match(/^(\d{4}-\d{2}-\d{2})\.sources\.json$/);
    if (!m || m[1] >= date) continue;
    let envelope;
    try { envelope = JSON.parse(readFileSync(join(TRENDS, file), "utf8")); } catch { continue; }
    for (const item of envelope.items ?? []) {
      for (const raw of [item?.url, item?.discussionUrl]) {
        if (!raw) continue;
        const key = urlKey(raw);
        if (!urls.has(key) || urls.get(key) < m[1]) urls.set(key, m[1]);
      }
      const t = String(item?.title ?? "").trim().toLowerCase();
      if (t) titles.add(t);
    }
  }
  return { urls, titles, date };
}

function daysBetween(a, b) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

function isPriorPublished(item, prior) {
  const last = prior.urls.get(urlKey(item.url));
  if (last) return item.src !== "github" || daysBetween(last, prior.date) < REPO_REPEAT_DAYS;
  // 토론 URL 은 원문이 같은 HN 스레드일 때만 의미가 있다(Reddit/GeekNews 스레드 포함).
  if (item.discussionUrl && prior.urls.has(urlKey(item.discussionUrl))) return true;
  // GitHub Trending 은 매일 같은 저장소가 오를 수 있다 — 이미 소개한 저장소는 다시 싣지 않는다(URL 기준).
  return item.src !== "github" && prior.titles.has(String(item.title ?? "").trim().toLowerCase());
}

function liveKey(item) {
  try { return new URL(item.url).href.replace(/\/+$/, ""); } catch { return item.url; }
}

async function enrichExisting(sourcePath) {
  if (!existsSync(sourcePath)) return;
  const envelope = JSON.parse(readFileSync(sourcePath, "utf8"));
  if (!Array.isArray(envelope.items) || envelope.items.length === 0) return;
  const live = (await Promise.all([hackerNews(), lobsters()])).flat();
  // 출처까지 같아야 같은 글이다. URL만 보면 같은 원문을 가리키는 GeekNews·HN 항목에
  // Lobsters 스레드·점수가 덮어써졌다(2026-11-17 발견).
  const byUrl = new Map(live.filter((x) => x.url).map((x) => [`${x.src}|${liveKey(x)}`, x]));
  let patched = 0;
  for (const item of envelope.items) {
    const hit = byUrl.get(`${item.src}|${liveKey(item)}`);
    if (!hit) continue;
    if (Number.isFinite(hit.score)) item.score = hit.score;
    if (Number.isFinite(hit.comments)) item.comments = hit.comments;
    if (hit.publishedAt) item.publishedAt = hit.publishedAt;
    if (hit.discussionUrl) item.discussionUrl = hit.discussionUrl;
    if (!String(item.summary ?? "").trim() && hit.summary) item.summary = hit.summary;
    patched++;
  }
  // 같은 날 재실행은 노트를 덮어쓰지 않는다. 빈 HN summary + 미시드 detail 만 보강.
  const hnBare = envelope.items.filter((item) => item.src === "hacker-news" && !String(item.summary ?? "").trim());
  await fillHackerNewsSummaries(hnBare);
  const summarized = hnBare.filter((item) => item.summary).length;
  await seedDetailExcerpts(envelope.items);
  const detailed = envelope.items.filter((item) => item.detailExcerpt).length;
  if (!patched && !summarized && !detailed) {
    console.error("보강 0건 — 라이브 소스와 URL이 겹치지 않음");
    return;
  }
  writeFileSync(sourcePath, `${JSON.stringify(envelope, null, 1)}\n`);
  console.error(`보강: ${sourcePath} · 점수 ${patched}건 · HN 요약 ${summarized}건 · detail excerpt 보유 ${detailed}건`);
}

await main();
