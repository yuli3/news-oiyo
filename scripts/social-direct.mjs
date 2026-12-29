#!/usr/bin/env node
// 소셜 직접 배포 (2026-12-16, 세운 「유튜브·인스타 직접 올리고 로컬은 빨리 비우자」).
// Buffer(무료 채널당 예약 10개) 대신 영상을 각 플랫폼에 직접 넣는다. 영상은 GitHub raw 같은 공개 주소에만 있으면 되고
// 맥에는 파일을 남기지 않는다. 대기열: social/direct-queue.json, 기록: social-direct-log 브랜치 state.json(두 번 올리지 않음).
//
//   node scripts/social-direct.mjs youtube   --queue social/direct-queue.json --state state.json [--dry-run] [--max 3]
//     → 아직 안 올린 유튜브 항목을 내려받아 올리고 공개 시각(publishAt = 그날 19:00 KST)을 건다. 유튜브가 그 시각에 공개한다.
//       이미 지난 날짜면 바로 공개로 올린다. 업로드 1건 = 할당량 1,600(하루 10,000을 경제 속보·테크픽과 나눠 씀) → --max 기본 3.
//   node scripts/social-direct.mjs instagram --queue social/direct-queue.json --state state.json [--dry-run]
//     → 인스타 API에는 예약이 없다. 그날 게시 시각이 지난 항목을 계정마다 한 번에 하나씩 릴스로 게시한다.
//       19:00 KST에 맥 Hermes가 `gh workflow run social-direct.yml -f target=instagram`으로 부른다(Actions cron은 몇 시간 늦음).
// 비밀값(계정마다 접두어, 대기열 accounts 참고): <P>_REFRESH_TOKEN(유튜브, YT_CLIENT_ID·YT_CLIENT_SECRET 공용), <P>_TOKEN·<P>_ID(인스타).
// 비밀값이 없는 계정은 건너뛴다(조용히 실패하지 않고 로그에 남김).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";

const env = process.env;
const KST = "+09:00";

export function kstNow(d = new Date()) {
  const k = new Date(d.getTime() + 9 * 3600e3);
  return { date: k.toISOString().slice(0, 10), time: k.toISOString().slice(11, 16) };
}

export function withUtm(url, source, medium, campaign, content) {
  if (!url) return "";
  const u = new URL(url);
  u.searchParams.set("utm_source", source);
  u.searchParams.set("utm_medium", medium);
  u.searchParams.set("utm_campaign", campaign || "cal_2027_jan");
  u.searchParams.set("utm_content", content);
  return u.toString();
}

// 손으로 쓴 설명·캡션 속 우리 사이트(*.oiyo.net) 링크에도 UTM을 붙인다(2026-12-23 채널 점검: 74편 중 UTM 30편).
// 이미 utm_ 이 있는 링크, 메일 주소(@oiyo.net)는 건드리지 않는다. 주소 끝 마침표·괄호는 링크에서 뺀다.
export function utmLinks(text, source, medium, campaign, content) {
  if (!text) return text;
  return text.replace(/(?<![@\w.])((?:https?:\/\/)?(?:[a-z0-9-]+\.)*oiyo\.net(?:\/[^\s)\]]*)?)/gi, (m, url, off, all) => {
    const tail = (url.match(/[.,!?。]+$/) || [""])[0];
    const core = tail ? url.slice(0, -tail.length) : url;
    if (/utm_/.test(core)) return m;
    if (!/^https?:\/\//i.test(core) && !core.includes("/")) return m; // "oiyo.net" 글자만 있으면 그대로
    const scheme = /^https?:\/\//i.test(core);
    const full = withUtm(scheme ? core : `https://${core}`, source, medium, campaign, content);
    return (scheme ? full : full.replace(/^https:\/\//, "")) + tail;
  });
}

const linkOf = (item) => item.url || `https://oiyo.net/ko/${item.slug}/`;

export function youtubeMeta(item) {
  const link = withUtm(linkOf(item), "youtube", item.youtube?.longform ? "longform" : "shorts", item.utm_campaign, item.slug);
  const short = !item.youtube?.longform;
  const description = utmLinks(item.youtube?.description, "youtube", short ? "shorts" : "longform", item.utm_campaign, item.slug)
    || [item.text, link, `${item.tags || ""}${short ? " #shorts" : ""}`.trim()].filter(Boolean).join("\n\n");
  const title = item.youtube?.title || `${item.title}${short ? " #Shorts" : ""}`;
  return {
    youtube: {
      title, description, shorts: short, categoryId: item.youtube?.categoryId || "27",
      tags: (item.tags || "").split(/\s+/).filter(Boolean).map((t) => t.replace(/^#/, "")).slice(0, 12),
      containsSyntheticMedia: item.youtube?.containsSyntheticMedia === true,
    },
  };
}

export function instagramCaption(item) {
  const medium = item.images?.length ? "carousel" : "reels";
  if (item.instagram?.caption) return utmLinks(item.instagram.caption, "instagram", medium, item.utm_campaign, item.slug);
  const link = withUtm(linkOf(item), "instagram", medium, item.utm_campaign, item.slug).replace(/^https:\/\//, "");
  return [item.text, `👉 프로필 링크 → ${link}`, `${item.tags || ""} #OIYO`.trim()].join("\n\n").slice(0, 2200);
}

// 게시 시각: 플랫폼마다 다르면 times.youtube·times.instagram, 같으면 time, 없으면 19:00.
export const timeOf = (item, platform) => item.times?.[platform] || item.time || "19:00";

// 유튜브 resource. 미래 시각이면 private + publishAt(유튜브 규칙), 지났으면 바로 public.
export function youtubeResource(item, now = new Date()) {
  const m = youtubeMeta(item).youtube;
  const at = new Date(`${item.dates.youtube}T${timeOf(item, "youtube")}:00${KST}`);
  const future = at.getTime() > now.getTime() + 15 * 60e3;
  return {
    snippet: { title: m.title.slice(0, 100), description: m.description.slice(0, 4900), categoryId: m.categoryId, defaultLanguage: "ko",
      tags: [...m.tags, ...(m.shorts ? ["Shorts"] : [])].slice(0, 15) },
    status: { privacyStatus: future ? "private" : "public", ...(future ? { publishAt: at.toISOString() } : {}),
      selfDeclaredMadeForKids: false, containsSyntheticMedia: m.containsSyntheticMedia, embeddable: true },
  };
}

const key = (item, platform) => `${item.slug}@${item[platform === "youtube" ? "ytChannel" : "igAccount"] || "oiyo"}`;

// 품질 게이트 (세운 2026-12-24 「테스트를 통과한 작품만 내놓는다」). 게시일이 QUALITY_FROM 이후인 항목은
// quality.verdict === "pass" 이고 점수가 합격선 이상이어야 올린다. 채점: company-brain scripts/quality-gate.py,
// 기준표 projects/company-brain/quality-gate/rubrics.json. 이미 올린 항목(state 에 있음)은 건드리지 않는다.
export const QUALITY_FROM = "2027-01-01";
export const QUALITY_MIN = 85;
export function qualityBlocked(item, platform) {
  const d = item.dates?.[platform];
  if (!d || d < QUALITY_FROM) return false;
  const q = item.quality;
  // 세운 2026-12-25 「올릴 수 있는 건 다 올리고 만들면서 연습」: 채점 기록이 없는 옛 재고만 practice(승인 메시지 id)로 통과. 미달(fail)은 그대로 막는다.
  if (item.practice && !q) return false;
  return !(q && q.verdict === "pass" && Number(q.score) >= QUALITY_MIN);
}

const replacedKey = (item, old) => `${item.slug}#rev${old.rev || 1}@${item.ytChannel || "oiyo"}`;

// 새 판(rev): 예약까지 해 둔 영상을 새 파일로 바꿀 때 큐 항목에 rev 를 2, 3… 으로 올린다.
// 옛 영상이 아직 공개 전일 때만 새로 올린다(이미 공개된 편은 다시 올리지 않는다).
export function needsReupload(item, s, now = new Date()) {
  return (item.rev || 1) > (s?.rev || 1) && !!s?.publishAt && new Date(s.publishAt).getTime() > now.getTime() + 15 * 60e3;
}

// 올릴 차례인 유튜브 항목: 날짜순, 아직 state 에 없거나 새 판으로 바꿔야 함.
export function pendingYoutube(queue, state, now = new Date()) {
  return queue.items
    .filter((i) => {
      const s = state.youtube?.[key(i, "youtube")];
      return i.dates?.youtube && (!s || needsReupload(i, s, now));
    })
    .filter((i) => !qualityBlocked(i, "youtube"))
    .sort((a, b) => a.dates.youtube.localeCompare(b.dates.youtube));
}

// 이미 올렸는데 큐의 날짜가 바뀐 항목: 새 공개 시각이 아직 미래이고, 예전 예약도 아직 공개 전일 때만 옮긴다.
export function movedYoutube(queue, state, now = new Date()) {
  const soon = now.getTime() + 15 * 60e3;
  return queue.items.filter((i) => {
    const s = i.dates?.youtube && state.youtube?.[key(i, "youtube")];
    if (!s?.publishAt) return false;
    const want = youtubeResource(i, now).status.publishAt;
    return want && want !== s.publishAt && new Date(s.publishAt).getTime() > soon;
  });
}

// 올린 뒤 제목·설명·태그만 고치기: 큐 항목을 고치고 metaRev 를 2, 3… 으로 올린다. 영상·공개 시각은 그대로 둔다.
// 아직 안 올린 항목은 업로드 때 새 글로 올라가므로 여기 들어오지 않는다.
export function staleMetaYoutube(queue, state) {
  return queue.items.filter((i) => {
    const s = i.dates?.youtube && state.youtube?.[key(i, "youtube")];
    return s?.id && !s.withdrawnAt && (i.metaRev || 1) > (s.metaRev || 1);
  });
}

// 이미 예약했는데 큐에서 빠졌거나 다른 채널로 옮겨 간 항목: 아직 공개 전이면 비공개로 내린다(지우지 않음).
export function orphanedYoutube(queue, state, now = new Date()) {
  const keys = new Set(queue.items.filter((i) => i.dates?.youtube).map((i) => key(i, "youtube")));
  const soon = now.getTime() + 15 * 60e3;
  return Object.entries(state.youtube || {})
    .filter(([k, s]) => !keys.has(k) && s.publishAt && !s.withdrawnAt && new Date(s.publishAt).getTime() > soon)
    .map(([k, s]) => ({ key: k, channel: k.split("@")[1] || "oiyo", s }));
}

// 자동으로 못 내린 옛 예약과, 그 때문에 새 판을 못 올린 편. 워크플로가 이 목록으로 이슈를 연다(스튜디오에서 비공개로 바꿔야 함).
export function stuckYoutube(queue, state, now = new Date()) {
  const held = queue.items.filter((i) => i.dates?.youtube && !qualityBlocked(i, "youtube") && needsReupload(i, state.youtube?.[key(i, "youtube")], now))
    .map((i) => ({ key: key(i, "youtube"), channel: i.ytChannel || "oiyo", s: state.youtube[key(i, "youtube")] }));
  return [...orphanedYoutube(queue, state, now), ...held].sort((a, b) => a.s.publishAt.localeCompare(b.s.publishAt));
}

// 맞춤 섬네일(item.thumbnail)이 있는데 아직 안 넣은 업로드. 이미 올라간 영상에도 나중에 넣을 수 있다.
export function pendingThumbnails(queue, state) {
  return queue.items.filter((i) => {
    const s = i.thumbnail && state.youtube?.[key(i, "youtube")];
    return s?.id && !s.withdrawnAt && s.thumbnail !== i.thumbnail;
  });
}

// 채널마다 최근 24시간에 올린 개수. 유튜브 채널 하루 업로드 한도(12-21 실측: 미인증 OIYO가 24시간 10개째 다음에서 막힘)를 넘기지 않게 쓴다.
export const YT_DAILY_MAX = 8;
export function uploadsLast24h(state, channel, now = new Date()) {
  const since = now.getTime() - 24 * 3600e3;
  return Object.entries(state.youtube || {})
    .filter(([k, s]) => (k.split("@")[1] || "oiyo") === channel && s.uploadedAt && new Date(s.uploadedAt).getTime() > since).length;
}

// 게시 시각이 지난 인스타 항목: 계정마다 가장 오래된 것 하나만(밀려도 한꺼번에 쏟지 않는다).
export function dueInstagram(queue, state, now = new Date()) {
  const seen = new Set();
  return allDueInstagram(queue, state, now).filter((i) => { const a = i.igAccount || "oiyo"; if (seen.has(a)) return false; seen.add(a); return true; });
}

// 게시 시각이 지났는데 아직 안 올라간 항목 전부, 이른 것부터.
export function allDueInstagram(queue, state, now = new Date()) {
  const { date, time } = kstNow(now);
  return queue.items
    .filter((i) => i.dates?.instagram && !state.instagram?.[key(i, "instagram")])
    .filter((i) => !qualityBlocked(i, "instagram"))
    .filter((i) => i.dates.instagram < date || (i.dates.instagram === date && timeOf(i, "instagram") <= time))
    .sort((a, b) => `${a.dates.instagram} ${timeOf(a, "instagram")}`.localeCompare(`${b.dates.instagram} ${timeOf(b, "instagram")}`));
}

// 게시 시각에서 OVERDUE_HOURS 넘게 지났는데 안 올라간 항목. 워크플로가 이 목록으로 GitHub 이슈를 열고 닫는다.
export const OVERDUE_HOURS = 2;
export const overdueInstagram = (queue, state, now = new Date()) =>
  allDueInstagram(queue, state, new Date(now.getTime() - OVERDUE_HOURS * 3600e3));

// 인스타에 같은 글이 이미 있으면 그 게시물. 게시는 됐는데 기록(state)이 저장되지 못한 경우 두 번 올리지 않으려고 본다.
// 캡션에는 항목마다 다른 utm_content 가 들어 있어 전체를 비교하면 다른 편과 섞이지 않는다.
export function findPosted(caption, media) {
  const norm = (t) => (t || "").normalize("NFC").replace(/\s+/g, "");
  const want = norm(caption);
  return want ? media.find((m) => norm(m.caption ?? m.text) === want) : undefined;
}

async function ytToken(prefix) {
  const refresh = env[`${prefix}_REFRESH_TOKEN`];
  if (!refresh || !env.YT_CLIENT_ID || !env.YT_CLIENT_SECRET) return null;
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: refresh, grant_type: "refresh_token" }) });
  const j = await res.json();
  if (!res.ok || !j.access_token) throw new Error(`${prefix} 토큰 갱신 실패 ${res.status} ${j.error || ""}`);
  return j.access_token;
}

// 채널마다 한 번 토큰을 받고, 토큰이 기대한 채널인지 확인한다(다르면 멈춤).
async function channelToken(acct, tokens) {
  if (!(acct.prefix in tokens)) {
    tokens[acct.prefix] = await ytToken(acct.prefix);
    if (!tokens[acct.prefix]) console.log(`${acct.prefix}_REFRESH_TOKEN 이 없어 이 채널은 건너뜁니다.`);
    else {
      const ch = (await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { Authorization: `Bearer ${tokens[acct.prefix]}` } })).json()).items?.[0];
      const norm = (t) => String(t || "").replace(/\s+/g, "");
      const ok = ch && (acct.channelId ? ch.id === acct.channelId : acct.titles.split("|").map(norm).includes(norm(ch.snippet.title)));
      if (!ok) throw new Error(`${acct.prefix} 토큰 채널(${ch?.snippet?.title} ${ch?.id})이 기대(${acct.channelId || acct.titles})와 달라 멈춥니다.`);
      console.log(`채널 확인: ${ch.snippet.title} (${ch.id})`);
    }
  }
  return tokens[acct.prefix];
}

// 보류 항목은 조용히 빠지지 않게 로그에 남긴다(배포 담당이 아침에 본다).
export function heldForQuality(queue, state, platform) {
  return queue.items.filter((i) => i.dates?.[platform] && !state[platform]?.[key(i, platform)] && qualityBlocked(i, platform));
}
function logHeld(queue, state, platform) {
  const held = heldForQuality(queue, state, platform);
  if (held.length) console.log(`품질 게이트 보류 ${platform} ${held.length}건(합격 기록 quality 없음): ${held.map((i) => `${i.slug}(${i.dates[platform]})`).join(", ")}`);
}

// 아직 공개 전인 옛 영상의 예약을 풀어 비공개로 둔다. 스튜디오에서 이미 내렸거나 지웠으면 그대로 성공.
// 돌려주는 값: ok(이제 예약이 없음) 또는 why(못 내린 까닭). 못 내렸으면 기록은 그대로 두어 다음 실행이 다시 본다.
async function withdrawYoutube(id, access) {
  const H = { Authorization: `Bearer ${access}` };
  const cur = await getJson(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${id}`, H);
  if (cur.error || !Array.isArray(cur.items)) return { ok: false, why: `상태 확인 실패 ${cur.error || ""}`.trim() };
  const st = cur.items[0]?.status;
  if (!st) return { ok: true, how: "이미 지워짐" };
  if (st.privacyStatus !== "private") return { ok: false, why: `이미 ${st.privacyStatus} 상태`, live: true };
  if (!st.publishAt) return { ok: true, how: "이미 비공개" };
  const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=status", { method: "PUT",
    headers: { ...H, "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify({ id, status: { privacyStatus: "private", selfDeclaredMadeForKids: false } }) });
  if (!r.ok) return { ok: false, why: `${r.status} ${(await r.text()).replace(/\s+/g, " ").slice(0, 160)}` };
  return { ok: true, how: "예약 취소" };
}
const markWithdrawn = (s) => Object.assign(s, { withdrawnAt: new Date().toISOString(), publishAt: null, privacy: "private" });

export async function youtube(queue, state, { dry, max }) {
  state.youtube ||= {};
  logHeld(queue, state, "youtube");
  const tokens = {};
  let done = 0;
  for (const item of movedYoutube(queue, state)) {
    const acct = queue.accounts.youtube[item.ytChannel || "oiyo"];
    const s = state.youtube[key(item, "youtube")];
    const { status } = youtubeResource(item);
    if (dry) { console.log(`[dry] 날짜 옮김 ${key(item, "youtube")} ${s.publishAt} → ${status.publishAt}`); continue; }
    const access = acct && await channelToken(acct, tokens);
    if (!access) continue;
    // 토큰 권한이 없는 채널(jipsa·giun·tech)은 스튜디오에서 손으로 옮긴다. 이미 새 시각이면 기록만 맞춘다.
    const cur = (await getJson(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${s.id}`, { Authorization: `Bearer ${access}` })).items?.[0]?.status;
    if (cur?.publishAt && new Date(cur.publishAt).getTime() === new Date(status.publishAt).getTime()) {
      console.log(`이미 옮겨짐(기록만 맞춤) ${key(item, "youtube")} → ${status.publishAt}`);
      s.publishAt = status.publishAt;
      continue;
    }
    const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=status", { method: "PUT",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ id: s.id, status }) });
    // 옮기기가 막혀도(토큰 권한 등) 새 업로드는 계속한다. state 는 그대로라 다음 실행에서 다시 시도한다.
    if (!r.ok) { console.log(`날짜 옮기기 실패(건너뜀) ${item.slug} ${r.status} ${(await r.text()).replace(/\s+/g, " ").slice(0, 160)}`); continue; }
    console.log(`날짜 옮김 ${key(item, "youtube")} ${s.publishAt} → ${status.publishAt}`);
    s.publishAt = status.publishAt;
  }
  for (const item of staleMetaYoutube(queue, state)) {
    const acct = queue.accounts.youtube[item.ytChannel || "oiyo"];
    const s = state.youtube[key(item, "youtube")];
    const { snippet } = youtubeResource(item);
    if (dry) { console.log(`[dry] 설명 고침 ${key(item, "youtube")} ${snippet.title}`); continue; }
    const access = acct && await channelToken(acct, tokens);
    if (!access) continue;
    const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=snippet", { method: "PUT",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ id: s.id, snippet }) });
    if (!r.ok) { console.log(`설명 고치기 실패(건너뜀) ${key(item, "youtube")} ${r.status} ${(await r.text()).replace(/\s+/g, " ").slice(0, 160)}`); continue; }
    console.log(`설명 고침 ${key(item, "youtube")} https://youtu.be/${s.id}`);
    s.metaRev = item.metaRev;
  }
  for (const o of orphanedYoutube(queue, state)) {
    if (dry) { console.log(`[dry] 비공개로 내림 ${o.key} (${o.s.publishAt} 예약, 큐에 없음)`); continue; }
    const acct = queue.accounts.youtube[o.channel];
    const access = acct && await channelToken(acct, tokens);
    if (!access) continue;
    const w = await withdrawYoutube(o.s.id, access);
    if (!w.ok) { console.log(`비공개로 내리기 실패(건너뜀) ${o.key} ${w.why}`); continue; }
    console.log(`비공개로 내림(${w.how}) ${o.key} ${o.s.url} (큐에 없어 ${o.s.publishAt} 공개 취소)`);
    markWithdrawn(o.s);
  }
  const limited = new Set(); // 하루 업로드 한도에 걸린 채널: 이번 실행에서는 그 채널만 멈추고 다른 채널은 계속한다.
  for (const item of pendingYoutube(queue, state)) {
    if (done >= max) break;
    const acct = queue.accounts.youtube[item.ytChannel || "oiyo"];
    if (!acct) { console.log(`건너뜀 ${item.slug}: 모르는 유튜브 채널 ${item.ytChannel}`); continue; }
    if (limited.has(acct.prefix)) continue;
    const ch = item.ytChannel || "oiyo";
    const cap = acct.dailyMax || YT_DAILY_MAX;
    if (!dry && uploadsLast24h(state, ch) >= cap) {
      const hours = (new Date(`${item.dates.youtube}T${timeOf(item, "youtube")}:00${KST}`).getTime() - Date.now()) / 3600e3;
      console.log(`24시간 ${cap}개 채움: ${ch} 채널은 다음 실행에서 이어 올립니다 (${item.slug}부터${hours < 30 ? `, 공개까지 ${Math.max(0, Math.round(hours))}시간: 스튜디오 수작업 업로드 검토` : ""}).`);
      limited.add(acct.prefix);
      continue;
    }
    const res = youtubeResource(item);
    if (dry) { console.log(`[dry] ${key(item, "youtube")} ${res.status.privacyStatus} ${res.status.publishAt || "now"} ${res.snippet.title}`); done++; continue; }
    await channelToken(acct, tokens);
    const access = tokens[acct.prefix];
    if (!access) continue;
    const vid = await fetch(item.video);
    if (!vid.ok) { console.log(`건너뜀 ${item.slug}: 영상 주소 ${vid.status} (${item.video})`); continue; }
    const body = Buffer.from(await vid.arrayBuffer());
    // 새 판이면 옛 판의 예약부터 푼다. 못 풀면 새 판을 올리지 않는다(두 판이 함께 공개되는 것보다 옛 판 하나가 낫다).
    const old = state.youtube[key(item, "youtube")];
    if (old) {
      const w = await withdrawYoutube(old.id, access);
      if (!w.ok) {
        console.log(`새 판 보류 ${key(item, "youtube")}: 옛 판 ${old.url} 예약을 못 풀었음(${w.why}). ${w.live ? "이미 공개돼 바꾸지 않음" : "스튜디오에서 옛 판을 비공개로 바꾸면 다음 실행이 새 판을 올림"}`);
        continue;
      }
      state.youtube[replacedKey(item, old)] = markWithdrawn(old);
      delete state.youtube[key(item, "youtube")]; // 업로드가 실패해도 다음 실행이 새 판을 올린다
      console.log(`옛 판 내림(${w.how}) ${key(item, "youtube")} ${old.url}`);
    }
    const auth = { Authorization: `Bearer ${access}` };
    const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST",
      headers: { ...auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(body.length) },
      body: JSON.stringify(res) });
    const location = init.headers.get("location");
    if (!init.ok || !location) {
      const text = await init.text();
      if (/uploadLimitExceeded/.test(text)) {
        const hours = (new Date(`${item.dates.youtube}T${timeOf(item, "youtube")}:00${KST}`).getTime() - Date.now()) / 3600e3;
        console.log(`하루 업로드 한도: ${acct.prefix} 채널은 다음 실행에서 이어 올립니다 (${item.slug}부터${hours < 30 ? `, 공개까지 ${Math.max(0, Math.round(hours))}시간: 스튜디오 수작업 업로드 검토` : ""}).`);
        limited.add(acct.prefix);
        continue;
      }
      throw new Error(`업로드 시작 실패 ${init.status} ${text.slice(0, 300)}`);
    }
    const put = await fetch(location, { method: "PUT", headers: { ...auth, "Content-Type": "video/mp4", "Content-Length": String(body.length) }, body });
    const v = await put.json();
    if (!put.ok || !v.id) throw new Error(`업로드 실패 ${put.status} ${JSON.stringify(v).slice(0, 300)}`);
    state.youtube[key(item, "youtube")] = { id: v.id, url: `https://youtu.be/${v.id}`, privacy: v.status?.privacyStatus, publishAt: res.status.publishAt || null, uploadedAt: new Date().toISOString(),
      ...(item.rev ? { rev: item.rev } : {}), ...(item.metaRev ? { metaRev: item.metaRev } : {}) };
    console.log(`올림 ${key(item, "youtube")} → https://youtu.be/${v.id} (${res.status.publishAt ? `공개 예약 ${item.dates.youtube} ${timeOf(item, "youtube")} KST` : "바로 공개"})`);
    done++;
  }
  if (!done) console.log("유튜브: 올릴 항목 없음");
  // 섬네일이 막혀도(채널 인증 등) 업로드 결과는 남긴다. 다음 실행에서 다시 시도한다.
  for (const item of pendingThumbnails(queue, state)) {
    if (dry) { console.log(`[dry] 섬네일 ${key(item, "youtube")}`); continue; }
    const acct = queue.accounts.youtube[item.ytChannel || "oiyo"];
    const access = acct && await channelToken(acct, tokens);
    if (!access) continue;
    const s = state.youtube[key(item, "youtube")];
    const img = await fetch(item.thumbnail);
    if (!img.ok) { console.log(`섬네일 건너뜀 ${item.slug}: 주소 ${img.status}`); continue; }
    const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${s.id}`, { method: "POST",
      headers: { Authorization: `Bearer ${access}`, "Content-Type": item.thumbnail.endsWith(".png") ? "image/png" : "image/jpeg" },
      body: Buffer.from(await img.arrayBuffer()) });
    if (!r.ok) { console.log(`섬네일 실패(건너뜀) ${item.slug} ${r.status} ${(await r.text()).replace(/\s+/g, " ").slice(0, 160)}`); continue; }
    console.log(`섬네일 넣음 ${key(item, "youtube")} ${s.url}`);
    s.thumbnail = item.thumbnail;
  }
}

// 카드 뉴스: images(공개 JPEG 주소, 2~10장)면 캐러셀, 1장이면 사진 한 장. 인스타 API는 사진을 JPEG만 받는다.
export function checkImages(images) {
  if (!Array.isArray(images) || images.length < 1 || images.length > 10) throw new Error(`images는 1~10장 (${images?.length})`);
  for (const u of images) if (!/^https:\/\/.+\.jpe?g$/i.test(u)) throw new Error(`images는 https JPEG 주소만: ${u}`);
}

async function imageContainer(images, caption, { base, id, q }) {
  checkImages(images);
  for (const u of images) { const h = await fetch(u, { method: "HEAD" }); if (!h.ok) throw new Error(`사진 주소 ${h.status} ${u}`); }
  const post = async (o) => (await fetch(`${base}/${id}/media`, { method: "POST", body: q(o) })).json();
  if (images.length === 1) {
    const one = await post({ image_url: images[0], caption });
    if (!one.id) throw new Error(`사진 컨테이너 실패 ${JSON.stringify(one).slice(0, 300)}`);
    return one;
  }
  const children = [];
  for (const u of images) {
    const ch = await post({ image_url: u, is_carousel_item: "true" });
    if (!ch.id) throw new Error(`캐러셀 사진 실패 ${u} ${JSON.stringify(ch).slice(0, 300)}`);
    children.push(ch.id);
  }
  const c = await post({ media_type: "CAROUSEL", children: children.join(","), caption });
  if (!c.id) throw new Error(`캐러셀 컨테이너 실패 ${JSON.stringify(c).slice(0, 300)}`);
  return c;
}

async function reelContainer(video, caption, { base, id, q }) {
  const head = await fetch(video, { method: "HEAD" });
  if (!head.ok) throw new Error(`영상 주소 ${head.status}`);
  const c = await (await fetch(`${base}/${id}/media`, { method: "POST", body: q({ media_type: "REELS", video_url: video, caption, share_to_feed: "true" }) })).json();
  if (!c.id) throw new Error(`릴스 컨테이너 실패 ${JSON.stringify(c).slice(0, 300)}`);
  return c;
}

async function postReel(item, state, { base, id, tok }) {
  const k = key(item, "instagram"), video = item.reelVideo || item.video, caption = instagramCaption(item);
  const q = (o) => new URLSearchParams({ ...o, access_token: tok });
  const recent = await (await fetch(`${base}/${id}/media?${q({ fields: "id,caption,timestamp", limit: "30" })}`)).json();
  if (!Array.isArray(recent.data)) throw new Error(`최근 게시물 확인 실패(중복을 막으려고 올리지 않음) ${JSON.stringify(recent.error || recent).slice(0, 200)}`);
  const posted = findPosted(caption, recent.data);
  if (posted) {
    state.instagram[k] = { id: posted.id, at: new Date(posted.timestamp).toISOString() };
    console.log(`이미 게시됨 ${k} → media ${posted.id} (기록만 채움)`);
    return;
  }
  const c = item.images?.length ? await imageContainer(item.images, caption, { base, id, q }) : await reelContainer(video, caption, { base, id, q });
  let status = "";
  for (let n = 0; n < 41 && status !== "FINISHED"; n++) {
    if (n) await new Promise((r) => setTimeout(r, 15000));
    status = (await (await fetch(`${base}/${c.id}?${q({ fields: "status_code" })}`)).json()).status_code;
    if (status === "ERROR" || status === "EXPIRED") throw new Error(`게시물 처리 ${status}`);
  }
  if (status !== "FINISHED") throw new Error("게시물 처리 10분 초과");
  const p = await (await fetch(`${base}/${id}/media_publish`, { method: "POST", body: q({ creation_id: c.id }) })).json();
  if (!p.id) throw new Error(`릴스 게시 실패 ${JSON.stringify(p).slice(0, 300)}`);
  state.instagram[k] = { id: p.id, at: new Date().toISOString() };
  console.log(`게시 ${k} → media ${p.id}`);
}

// 인스타 로그인 토큰(IGAA…)은 graph.instagram.com, 연결 링크(통합 로그인)로 받은 비즈니스 시스템 사용자 토큰은 graph.facebook.com.
export const igBase = (tok) => env.IG_GRAPH_BASE || (String(tok).startsWith("IG") ? "https://graph.instagram.com/v23.0" : "https://graph.facebook.com/v23.0");

// 계정마다 한 편. 한 편이 실패하면 같은 계정의 다음 편으로 넘어가고(고장 난 편이 뒤를 막지 않게), 끝에 실행을 실패로 남긴다(다음 실행이 다시 시도).
export async function instagram(queue, state, { dry }) {
  state.instagram ||= {};
  logHeld(queue, state, "instagram");
  const failed = [], done = new Set();
  for (const item of allDueInstagram(queue, state)) {
    if (done.has(item.igAccount || "oiyo")) continue;
    const acct = queue.accounts.instagram[item.igAccount || "oiyo"];
    const tok = acct && env[`${acct.prefix}_TOKEN`], id = acct && env[`${acct.prefix}_ID`];
    if (dry) { console.log(`[dry] ${key(item, "instagram")} ${item.images ? `카드 ${item.images.length}장` : item.reelVideo || item.video}\n${instagramCaption(item)}`); done.add(item.igAccount || "oiyo"); continue; }
    if (!tok || !id) { console.log(`${acct?.prefix || item.igAccount} 인스타 비밀값이 없어 건너뜁니다.`); continue; }
    try { await postReel(item, state, { base: igBase(tok), id, tok }); done.add(item.igAccount || "oiyo"); }
    catch (e) { console.log(`인스타 실패 ${key(item, "instagram")}: ${e.message}`); failed.push(item.slug); }
  }
  if (failed.length) throw new Error(`인스타 ${failed.length}편 실패: ${failed.join(", ")}`);
}

// ── 스레드(Threads) 글 (2026-12-26, 기안서 ① 「돈·혜택 한 줄」) ──
// 대기열: social/threads-queue.json (영상 대기열과 따로). 글·그림 게시물이라 예약 API가 없다 → 게시 시각이 지난 항목을
// 계정마다 실행 한 번에 하나씩 올린다. 맥 Hermes가 08:10·12:40·20:10 KST에 `gh workflow run social-direct.yml -f target=threads`.
// 비밀값: <P>_TOKEN(장기 토큰 60일, scripts/threads-token-refresh.sh 로 갱신) · <P>_ID(스레드 사용자 ID). 공식 문서:
// https://developers.facebook.com/docs/threads/posts — 글 500자(이모지는 UTF-8 바이트로 셈), 서로 다른 링크 5개,
// 주제 태그 1개(1~50자, 마침표·& 금지), 프로필당 24시간 250개.
export const THREADS_MAX = 500;
export const THREADS_LINKS_MAX = 5;
export const THREADS_STALE_HOURS = 36; // 이만큼 늦으면 올리지 않는다("이번 주 마감" 같은 글이 늦게 나가지 않게). 날짜를 고쳐 다시 넣는다.

export function threadsLength(text = "") {
  let n = 0;
  for (const ch of text) n += /\p{Extended_Pictographic}|\u200d|\ufe0f/u.test(ch) ? Buffer.byteLength(ch) : 1;
  return n;
}

const urlsIn = (text = "") => (text.match(/https?:\/\/[^\s)\]]+/g) || []).map((u) => u.replace(/[.,!?。]+$/, ""));

export function threadsPost(item) {
  const camp = item.utm_campaign || "threads";
  const text = utmLinks(item.text, "threads", "social", camp, item.slug);
  const link = item.link && !item.image ? withUtm(item.link, "threads", "social", camp, item.slug) : "";
  const reply = item.reply ? utmLinks(item.reply, "threads", "social", camp, item.slug) : "";
  return { text, link, reply, image: item.image || "", alt: item.alt || "", topic: item.topic || "" };
}

// 올리기 전에 막을 것: 글자 수·링크 수·주제 태그·그림 대체 텍스트. 테스트가 대기열 전체에 돌린다.
export function threadsErrors(item) {
  const p = threadsPost(item), errs = [];
  if (!item.slug || !item.text) errs.push("slug·text 없음");
  if (!item.dates?.threads) errs.push("dates.threads 없음");
  if (threadsLength(p.text) > THREADS_MAX) errs.push(`본문 ${threadsLength(p.text)}자 > ${THREADS_MAX}`);
  if (p.reply && threadsLength(p.reply) > THREADS_MAX) errs.push(`댓글 ${threadsLength(p.reply)}자 > ${THREADS_MAX}`);
  const links = new Set([...urlsIn(p.text), ...(p.link ? [p.link] : [])]);
  if (links.size > THREADS_LINKS_MAX) errs.push(`링크 ${links.size}개 > ${THREADS_LINKS_MAX}`);
  if (p.topic && !/^[^.&]{1,50}$/.test(p.topic)) errs.push(`주제 태그 형식: ${p.topic}`);
  if (p.image && !/^https:\/\//.test(p.image)) errs.push("그림은 공개 https 주소");
  if (p.image && !p.alt) errs.push("그림 대체 텍스트(alt) 없음");
  if (item.link && item.image) errs.push("그림 글에는 link_attachment를 못 붙임: 링크는 본문이나 reply에");
  return errs;
}

const thKey = (item) => `${item.slug}@${item.thAccount || "oiyo"}`;

// 게시 시각이 지난 항목 중 계정마다 가장 오래된 하나. THREADS_STALE_HOURS 넘게 늦은 것은 stale 로 돌려준다(올리지 않음).
export function dueThreads(queue, state, now = new Date()) {
  const due = [], stale = [];
  for (const i of queue.items || []) {
    if (!i.dates?.threads || state.threads?.[thKey(i)] || qualityBlocked(i, "threads")) continue;
    const at = new Date(`${i.dates.threads}T${timeOf(i, "threads")}:00${KST}`).getTime();
    if (at > now.getTime()) continue;
    (now.getTime() - at > THREADS_STALE_HOURS * 3600e3 ? stale : due).push({ i, at });
  }
  due.sort((a, b) => a.at - b.at);
  const seen = new Set();
  return {
    due: due.map((d) => d.i).filter((i) => { const a = i.thAccount || "oiyo"; if (seen.has(a)) return false; seen.add(a); return true; }),
    stale: stale.map((d) => d.i),
  };
}

const thBase = () => env.TH_GRAPH_BASE || "https://graph.threads.net/v1.0";

async function thCreateAndPublish(id, tok, params) {
  const base = thBase(), q = (o) => new URLSearchParams({ ...o, access_token: tok });
  const c = await (await fetch(`${base}/${id}/threads`, { method: "POST", body: q(params) })).json();
  if (!c.id) throw new Error(`스레드 컨테이너 실패 ${JSON.stringify(c.error || c).slice(0, 300)}`);
  // 공식 문서: 컨테이너를 만든 뒤 평균 30초 기다렸다 게시. 상태가 FINISHED 가 될 때까지 최대 5분.
  let status = "";
  for (let n = 0; n < 20 && status !== "FINISHED"; n++) {
    await new Promise((r) => setTimeout(r, n === 0 ? Number(env.TH_FIRST_WAIT_MS || 30000) : 15000));
    const s = await (await fetch(`${base}/${c.id}?${q({ fields: "status,error_message" })}`)).json();
    status = s.status || "";
    if (status === "ERROR" || status === "EXPIRED") throw new Error(`스레드 처리 ${status} ${s.error_message || ""}`);
  }
  if (status !== "FINISHED") throw new Error("스레드 처리 5분 초과");
  const p = await (await fetch(`${base}/${id}/threads_publish`, { method: "POST", body: q({ creation_id: c.id }) })).json();
  if (!p.id) throw new Error(`스레드 게시 실패 ${JSON.stringify(p.error || p).slice(0, 300)}`);
  return p.id;
}

// 최근 글을 읽는다. 못 읽으면 멈춘다(중복을 막으려고 올리지 않음).
async function thRecent(id, tok) {
  const r = await getJson(`${thBase()}/${id}/threads?${new URLSearchParams({ fields: "id,text,permalink,timestamp", limit: "50", access_token: tok })}`);
  if (!Array.isArray(r.data)) throw new Error(`스레드 최근 글 확인 실패(중복을 막으려고 올리지 않음) ${JSON.stringify(r.error || r).slice(0, 200)}`);
  return r.data;
}

export async function threads(queue, state, { dry }) {
  state.threads ||= {};
  logHeld(queue, state, "threads");
  const { due, stale } = dueThreads(queue, state);
  if (stale.length) console.log(`스레드: ${THREADS_STALE_HOURS}시간 넘게 늦어 안 올림(날짜를 고쳐 다시 넣기) ${stale.map((i) => `${i.slug}(${i.dates.threads})`).join(", ")}`);
  if (!due.length) console.log("스레드: 올릴 항목 없음");
  for (const item of due) {
    const errs = threadsErrors(item);
    if (errs.length) { console.log(`건너뜀 ${item.slug}: ${errs.join("; ")}`); continue; }
    const acct = queue.accounts?.threads?.[item.thAccount || "oiyo"];
    const tok = acct && env[`${acct.prefix}_TOKEN`], id = acct && env[`${acct.prefix}_ID`];
    const p = threadsPost(item);
    if (dry) { console.log(`[dry] ${thKey(item)} ${p.image ? "IMAGE" : "TEXT"} ${threadsLength(p.text)}자${p.link ? ` 링크 ${p.link}` : ""}${p.reply ? " +댓글" : ""}\n${p.text}`); continue; }
    if (!tok || !id) { console.log(`${acct?.prefix || item.thAccount} 스레드 비밀값이 없어 건너뜁니다.`); continue; }
    const posted = findPosted(p.text, await thRecent(id, tok));
    if (posted) {
      state.threads[thKey(item)] = { id: posted.id, permalink: posted.permalink || null, at: new Date(posted.timestamp).toISOString() };
      console.log(`이미 게시됨 ${thKey(item)} → ${posted.permalink || posted.id} (기록만 채움${p.reply ? ", 댓글이 달렸는지는 직접 확인" : ""})`);
      continue;
    }
    if (p.image) { const h = await fetch(p.image, { method: "HEAD" }); if (!h.ok) { console.log(`건너뜀 ${item.slug}: 그림 주소 ${h.status}`); continue; } }
    const params = p.image ? { media_type: "IMAGE", image_url: p.image, alt_text: p.alt, text: p.text } : { media_type: "TEXT", text: p.text, ...(p.link ? { link_attachment: p.link } : {}) };
    if (p.topic) params.topic_tag = p.topic;
    const mediaId = await thCreateAndPublish(id, tok, params);
    const rec = { id: mediaId, permalink: null, at: new Date().toISOString() };
    state.threads[thKey(item)] = rec; // 게시되자마자 적는다: 주소 조회나 댓글이 실패해도 본글은 두 번 올리지 않는다
    try { rec.permalink = (await getJson(`${thBase()}/${mediaId}?${new URLSearchParams({ fields: "permalink", access_token: tok })}`)).permalink || null; }
    catch (e) { console.log(`  주소 조회 실패(글은 게시됨): ${e.message}`); }
    console.log(`게시 ${thKey(item)} → ${rec.permalink || mediaId}`);
    if (p.reply) {
      try { rec.replyId = await thCreateAndPublish(id, tok, { media_type: "TEXT", text: p.reply, reply_to_id: mediaId }); console.log(`  댓글 ${rec.replyId}`); }
      catch (e) { console.log(`  댓글 실패(본글은 게시됨): ${e.message}`); }
    }
  }
}

// 장기 토큰 갱신(60일 만료, 24시간 지난 토큰부터 갱신 가능). 맥에서만: 새 토큰을 --out 파일(600)에 쓰고 값은 찍지 않는다.
async function threadsRefresh(out) {
  const tok = env.TH_TOKEN;
  if (!tok || !out) throw new Error("TH_TOKEN 환경변수와 --out 파일 경로가 필요합니다.");
  const r = await (await fetch(`${thBase().replace(/\/v[\d.]+$/, "")}/refresh_access_token?${new URLSearchParams({ grant_type: "th_refresh_token", access_token: tok })}`)).json();
  if (!r.access_token) throw new Error(`갱신 실패 ${JSON.stringify(r.error || r).slice(0, 200)}`);
  writeFileSync(out, JSON.stringify({ access_token: r.access_token, expires_at: new Date(Date.now() + (r.expires_in || 0) * 1000).toISOString() }) + "\n", { mode: 0o600 });
  console.log(`갱신됨: 만료 ${Math.round((r.expires_in || 0) / 86400)}일 뒤`);
}

// 토큰마다 어느 채널인지 확인만 한다(아무것도 올리지 않음). 토큰 값은 찍지 않는다.
// 시험 릴스(trial_params)를 받아 주는 계정인지 컨테이너만 만들어 본다. 게시하지 않으므로 아무에게도 보이지 않고 24시간 뒤 사라진다.
async function checkTrial(name, { acct, base, id, tok, video }) {
  const q = (o) => new URLSearchParams({ ...o, access_token: tok });
  const j = async (path, o, init) => (await fetch(init ? `${base}/${path}` : `${base}/${path}?${q(o)}`, init)).json().catch(() => ({}));
  const err = (r) => `${r.error?.code ?? "?"}/${r.error?.error_subcode ?? "-"} ${r.error?.error_user_msg || r.error?.message || "응답 없음"}`.slice(0, 300);
  const me = await j(id, { fields: "followers_count" }), lim = await j(`${id}/content_publishing_limit`, { fields: "quota_usage,config" });
  console.log(`인스타 ${name}: 팔로워 ${me.followers_count ?? err(me)} · 24시간 게시 ${lim.data ? `${lim.data[0]?.quota_usage}/${lim.data[0]?.config?.quota_total}` : err(lim)}`);
  const last = (await j(`${id}/media`, { fields: "id", limit: "1" })).data?.[0];
  if (last) { const ins = await j(`${last.id}/insights`, { metric: "views,reach,ig_reels_avg_watch_time" }); console.log(`인스타 ${name} 조회·시청 시간: ${ins.data ? "읽힘" : `안 됨 (${err(ins)})`}`); }
  const disc = await j(id, { fields: `business_discovery.username(${acct.handle}){followers_count,media.limit(15){view_count,like_count,timestamp}}` }), seen = disc.business_discovery?.media?.data;
  console.log(`인스타 ${name} 공개 조회수(business_discovery): ${seen ? seen.map((m) => m.view_count ?? "-").join(" ") : `안 됨 (${err(disc)})`}`);
  if (!video) { console.log(`인스타 ${name} 시험 릴스: 확인용 영상이 없어 건너뜀`); return; }
  const c = await j(`${id}/media`, null, { method: "POST", body: q({ media_type: "REELS", video_url: video, caption: "check", trial_params: JSON.stringify({ graduation_strategy: "MANUAL" }) }) });
  if (!c.id) { console.log(`인스타 ${name} 시험 릴스: 안 됨 (${err(c)})`); return; }
  let st = {};
  for (let n = 0; n < 20 && !["FINISHED", "ERROR", "EXPIRED"].includes(st.status_code); n++) { await new Promise((r) => setTimeout(r, 6000)); st = await j(c.id, { fields: "status_code,status" }); }
  console.log(`인스타 ${name} 시험 릴스: 컨테이너 ${st.status_code} ${st.status || ""} (게시하지 않음)`);
}

async function check(queue, state) {
  for (const [name, acct] of Object.entries(queue.accounts.youtube || {})) {
    const access = await ytToken(acct.prefix).catch((e) => { console.log(`${name}: ${e.message}`); return null; });
    if (!access) { console.log(`${name}: ${acct.prefix}_REFRESH_TOKEN 없음 또는 실패`); continue; }
    const ch = (await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { Authorization: `Bearer ${access}` } })).json()).items?.[0];
    const want = acct.channelId || acct.titles;
    console.log(`${name}: ${ch?.snippet?.title} (${ch?.id}) 기대 ${want} → ${ch && (acct.channelId ? ch.id === acct.channelId : acct.titles.split("|").includes(ch.snippet.title)) ? "맞음" : "다름"}`);
    for (const o of stuckYoutube(queue, state).filter((x) => x.channel === name)) {
      const st = (await getJson(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${o.s.id}`, { Authorization: `Bearer ${access}` })).items?.[0]?.status;
      console.log(`  옛 예약 ${o.key} ${o.s.url}: ${st ? `${st.privacyStatus}${st.publishAt ? ` · ${st.publishAt} 공개 예약 남음` : " · 예약 없음"}` : "영상 없음 또는 못 읽음"}`);
    }
  }
  for (const [name, acct] of Object.entries(queue.accounts.threads || {})) {
    const tok = env[`${acct.prefix}_TOKEN`], id = env[`${acct.prefix}_ID`];
    if (!tok || !id) { console.log(`스레드 ${name}: ${acct.prefix}_TOKEN/ID 없음`); continue; }
    const me = await getJson(`${thBase()}/${id}?${new URLSearchParams({ fields: "username", access_token: tok })}`);
    const lim = await getJson(`${thBase()}/${id}/threads_publishing_limit?${new URLSearchParams({ fields: "quota_usage,config", access_token: tok })}`);
    console.log(`스레드 ${name}: ${me.username ? `@${me.username}${me.username === acct.handle ? " 맞음" : ` 기대 @${acct.handle}과 다름`}` : `안 됨 (${me.error})`} · 24시간 게시 ${lim.data?.[0]?.quota_usage ?? "?"}/${lim.data?.[0]?.config?.quota_total ?? 250}`);
    const recent = await thRecent(id, tok).catch((e) => ({ error: e.message }));
    const known = existsSync("social/threads-queue.json") ? JSON.parse(readFileSync("social/threads-queue.json", "utf8")).items.filter((i) => (i.thAccount || "oiyo") === name && state.threads?.[thKey(i)]) : [];
    console.log(`스레드 ${name} 최근 글: ${recent.error || `${recent.length}개 읽힘 · 올린 글 ${known.length}개 중 ${known.filter((i) => findPosted(threadsPost(i).text, recent)?.id === state.threads[thKey(i)].id).length}개를 같은 글로 알아봄`}`);
  }
  // 인스타: 토큰이 어느 그래프 주소에서 통하는지(인스타 로그인 토큰 / 비즈니스용 Facebook 로그인 토큰) 확인한다.
  const hosts = [env.IG_GRAPH_BASE, "https://graph.instagram.com/v23.0", "https://graph.facebook.com/v23.0"].filter(Boolean);
  for (const [name, acct] of Object.entries(queue.accounts.instagram || {})) {
    const tok = env[`${acct.prefix}_TOKEN`], id = env[`${acct.prefix}_ID`];
    if (!tok || !id) { console.log(`인스타 ${name}: ${acct.prefix}_TOKEN/ID 없음`); continue; }
    for (const h of [...new Set(hosts)]) {
      const r = await (await fetch(`${h}/${id}?${new URLSearchParams({ fields: "username", access_token: tok })}`)).json().catch(() => ({}));
      console.log(`인스타 ${name} @ ${h}: ${r.username ? `통함 (@${r.username})` : `안 됨 (${r.error?.message?.slice(0, 120) || "응답 없음"})`}`);
    }
    await checkTrial(name, { acct, base: hosts[0], id, tok, video: queue.items.find((i) => (i.igAccount || "oiyo") === name && state.instagram?.[key(i, "instagram")])?.video });
  }
}

// 통계(가져오기 쉬운 것부터): 유튜브 구독자·조회·최근 영상 반응·댓글·시청 시간, 인스타 팔로워·최근 릴스 반응·인사이트·댓글.
// 쓰기는 하지 않는다. 결과는 --stats-dir 에 YYYY-MM-DD.json 과 latest.json 으로 남긴다. 토큰 값은 찍지 않는다.
const getJson = async (url, headers) => { const r = await fetch(url, { headers }); const j = await r.json().catch(() => ({})); return r.ok ? j : { error: j.error?.message || `HTTP ${r.status}` }; };
const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

async function ytStats(acct, tokens) {
  const access = await channelToken(acct, tokens);
  if (!access) return { error: "토큰 없음" };
  const H = { Authorization: `Bearer ${access}` }, API = "https://www.googleapis.com/youtube/v3";
  const ch = (await getJson(`${API}/channels?part=snippet,statistics,contentDetails&mine=true`, H)).items?.[0];
  if (!ch) return { error: "채널 못 찾음" };
  const st = ch.statistics;
  const ids = ((await getJson(`${API}/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`, H)).items || []).map((i) => i.contentDetails.videoId);
  const vids = ids.length ? ((await getJson(`${API}/videos?part=snippet,statistics,status&id=${ids.join(",")}`, H)).items || []) : [];
  // 댓글: 댓글 있는 최근 영상 5편까지, 영상마다 최근 5개.
  const comments = [];
  for (const v of vids.filter((x) => Number(x.statistics.commentCount) > 0).slice(0, 5)) {
    const r = await getJson(`${API}/commentThreads?part=snippet&maxResults=5&order=time&videoId=${v.id}`, H);
    if (r.error) { comments.push({ video: v.id, error: r.error }); continue; }
    for (const c of r.items || []) { const t = c.snippet.topLevelComment.snippet; comments.push({ video: v.id, author: t.authorDisplayName, text: t.textOriginal.slice(0, 200), at: t.publishedAt, replies: c.snippet.totalReplyCount }); }
  }
  const a = await getJson(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${daysAgo(28)}&endDate=${daysAgo(1)}&metrics=views,estimatedMinutesWatched,averageViewDuration,subscribersGained,subscribersLost,likes,dislikes,shares,comments`, H);
  const last28 = a.rows?.[0] ? Object.fromEntries(a.columnHeaders.map((h, i) => [h.name, a.rows[0][i]])) : { error: a.error || "행 없음" };
  // 영상별 누적 분석(2026-12-23 세운: 조회·좋아요·싫어요·댓글 등 모든 정보를 애널리틱스에서). 노출수·클릭률은 Analytics API 에 없음(Studio 전용).
  const per = {};
  if (ids.length) {
    const pv = await getJson(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=2020-01-01&endDate=${daysAgo(0)}&dimensions=video&filters=video==${ids.join(",")}&metrics=views,likes,dislikes,shares,comments,estimatedMinutesWatched,averageViewDuration,averageViewPercentage&maxResults=50`, H);
    for (const row of pv.rows || []) per[row[0]] = Object.fromEntries(pv.columnHeaders.slice(1).map((h, i) => [h.name, row[i + 1]]));
    if (pv.error) per._error = pv.error;
  }
  return {
    channel: { id: ch.id, title: ch.snippet.title, subscribers: Number(st.subscriberCount), views: Number(st.viewCount), videos: Number(st.videoCount) },
    last28,
    recent: vids.map((v) => ({ id: v.id, title: v.snippet.title, publishedAt: v.status.publishAt || v.snippet.publishedAt, privacy: v.status.privacyStatus,
      views: Number(v.statistics.viewCount || 0), likes: Number(v.statistics.likeCount || 0), comments: Number(v.statistics.commentCount || 0),
      analytics: per[v.id] || null })),
    analyticsError: per._error || null,
    comments,
  };
}

async function igStats(acct) {
  const tok = env[`${acct.prefix}_TOKEN`], id = env[`${acct.prefix}_ID`];
  if (!tok || !id) return { error: "토큰 없음" };
  const base = env.IG_GRAPH_BASE || "https://graph.facebook.com/v23.0", q = (o) => new URLSearchParams({ ...o, access_token: tok });
  const me = await getJson(`${base}/${id}?${q({ fields: "username,followers_count,follows_count,media_count" })}`);
  const media = (await getJson(`${base}/${id}/media?${q({ fields: "id,caption,media_product_type,timestamp,like_count,comments_count,permalink", limit: "15" })}`)).data || [];
  const recent = [];
  for (const m of media) {
    const ins = await getJson(`${base}/${m.id}/insights?${q({ metric: m.media_product_type === "REELS" ? "views,reach,saved,shares,ig_reels_avg_watch_time,ig_reels_video_view_total_time" : "views,reach,saved,shares" })}`);
    const insights = ins.data ? Object.fromEntries(ins.data.map((d) => [d.name, d.values?.[0]?.value ?? d.total_value?.value])) : { error: ins.error };
    const cm = m.comments_count ? ((await getJson(`${base}/${m.id}/comments?${q({ fields: "text,username,timestamp", limit: "5" })}`)).data || []) : [];
    recent.push({ id: m.id, type: m.media_product_type, at: m.timestamp, caption: (m.caption || "").split("\n")[0].slice(0, 80), permalink: m.permalink,
      likes: m.like_count, comments: m.comments_count, insights, commentTexts: cm.map((c) => ({ user: c.username, text: c.text.slice(0, 200), at: c.timestamp })) });
  }
  return { account: me.error ? { error: me.error } : { username: me.username, followers: me.followers_count, follows: me.follows_count, media: me.media_count }, recent };
}

async function stats(queue, dir) {
  const tokens = {}, out = { at: new Date().toISOString(), youtube: {}, instagram: {} };
  for (const [name, acct] of Object.entries(queue.accounts.youtube)) out.youtube[name] = await ytStats(acct, tokens).catch((e) => ({ error: e.message }));
  for (const [name, acct] of Object.entries(queue.accounts.instagram)) out.instagram[name] = await igStats(acct).catch((e) => ({ error: e.message }));
  for (const [n, y] of Object.entries(out.youtube)) console.log(y.error ? `yt ${n}: ${y.error}` :
    `yt ${n}: 구독자 ${y.channel.subscribers} · 28일 조회 ${y.last28.views ?? "-"} · 시청 ${y.last28.estimatedMinutesWatched ?? "-"}분${y.last28.error ? ` (분석: ${y.last28.error})` : ""} · 댓글 ${y.comments.filter((c) => !c.error).length}${y.comments.find((c) => c.error) ? ` (댓글 오류: ${y.comments.find((c) => c.error).error})` : ""}`);
  for (const [n, g] of Object.entries(out.instagram)) console.log(g.error ? `ig ${n}: ${g.error}` :
    `ig ${n}: 팔로워 ${g.account.followers ?? g.account.error} · 최근 ${g.recent.length}개 · 좋아요 ${g.recent.reduce((a, m) => a + (m.likes || 0), 0)} · 댓글 ${g.recent.reduce((a, m) => a + (m.comments || 0), 0)}${g.recent.find((m) => m.insights.error) ? ` (인사이트: ${g.recent.find((m) => m.insights.error).insights.error})` : ""}`);
  if (dir) {
    mkdirSync(dir, { recursive: true });
    const json = JSON.stringify(out, null, 1) + "\n";
    writeFileSync(`${dir}/${kstNow().date}.json`, json);
    writeFileSync(`${dir}/latest.json`, json);
  }
}

async function main() {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
  const target = process.argv[2];
  if (target === "threads-refresh") return await threadsRefresh(arg("--out", "")); // 대기열·상태 파일을 건드리지 않는다
  const queuePath = arg("--queue", target === "threads" ? "social/threads-queue.json" : "social/direct-queue.json"), statePath = arg("--state", "state.json");
  const queue = JSON.parse(readFileSync(queuePath, "utf8"));
  // 기록이 없는데 올리면 이미 나간 글이 모두 다시 나간다. 미리보기만 빈 기록을 허용한다.
  if (!existsSync(statePath) && !process.argv.includes("--dry-run") && ["youtube", "instagram", "threads", "all"].includes(target)) throw new Error(`게시 기록이 없어 올리지 않습니다: ${statePath}`);
  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {};
  const opts = { dry: process.argv.includes("--dry-run"), max: Number(arg("--max", "3")) };
  try {
    if (target === "check") {
      if (!queue.accounts.threads && existsSync("social/threads-queue.json")) queue.accounts.threads = JSON.parse(readFileSync("social/threads-queue.json", "utf8")).accounts?.threads;
      return await check(queue, state);
    }
    if (target === "threads") return await threads(queue, state, opts);
    if (target === "overdue") return overdueInstagram(queue, state).forEach((i) => console.log(`- ${key(i, "instagram")} · 예정 ${i.dates.instagram} ${timeOf(i, "instagram")} KST`));
    if (target === "stuck") return stuckYoutube(queue, state).forEach((o) => console.log(`- ${o.key} · ${o.s.url} · ${kstNow(new Date(o.s.publishAt)).date} ${kstNow(new Date(o.s.publishAt)).time} KST 공개 예약`));
    if (target === "stats") return await stats(queue, arg("--stats-dir", ""));
    if (target === "youtube" || target === "all") await youtube(queue, state, opts);
    if (target === "instagram" || target === "all") await instagram(queue, state, opts);
  } finally {
    if (!opts.dry && !["overdue", "stuck"].includes(target)) writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n"); // 중간에 실패해도 올린 것까지는 남긴다
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message || e); process.exit(1); });
