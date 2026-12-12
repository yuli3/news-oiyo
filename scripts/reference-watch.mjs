#!/usr/bin/env node
// 레퍼런스 채널 관찰 (2026-12-09). 우리 소셜 채널마다 참고하는 남의 유튜브 채널의
// 구독자·최근 영상 조회수를 매일 읽어, 조회수 추이·잘 된 영상(아웃라이어)·제목 낱말 흐름을 낸다.
// 목록: src/data/reference-channels.json (원장은 노션 「레퍼런스 채널」 표).
// 공식 YouTube Data API 만 쓰고(공개 통계 읽기만), 경제 속보 업로더의 갱신 토큰(youtube.readonly)을 같이 쓴다.
// 하루 쿼터: 채널마다 3단위 안팎(채널 1 + 업로드 목록 1 + 영상 1) → 31개 채널이면 100단위 안쪽(하루 한도 10,000).
//
//   node scripts/reference-watch.mjs --out out/reference-watch [--date 2026-12-09]
//   결과: snapshot.json · channels.csv(오늘 한 줄씩, 기록 브랜치에 쌓아 추이로 쓴다) · videos.csv · summary.md
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://www.googleapis.com/youtube/v3";
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };

/** ISO 8601 길이(PT1H2M3S) → 초. */
export function durationSec(iso = "") {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return 0;
  const [, d, h, mi, s] = m.map((x) => Number(x || 0));
  return d * 86400 + h * 3600 + mi * 60 + s;
}

export const median = (xs) => {
  const a = [...xs].sort((x, y) => x - y);
  if (!a.length) return 0;
  const k = Math.floor(a.length / 2);
  return a.length % 2 ? a[k] : Math.round((a[k - 1] + a[k]) / 2);
};

/**
 * 채널 하나의 최근 영상을 정리한다. 쇼츠(3분 이하)와 긴 영상은 조회수 규모가 달라 따로 중앙값을 잡고,
 * 같은 형식 중앙값의 3배 이상이면 「잘 된 영상」으로 표시한다. 하루 안 된 영상은 판단에서 뺀다.
 */
export function analyzeChannel(videos, now = Date.now()) {
  const rows = videos.map((v) => {
    const ageDays = Math.max((now - Date.parse(v.publishedAt)) / 86400e3, 0);
    const sec = durationSec(v.duration);
    return { ...v, sec, short: sec > 0 && sec <= 180, ageDays: Math.round(ageDays * 10) / 10, perDay: Math.round(v.views / Math.max(ageDays, 1)) };
  });
  const settled = rows.filter((r) => r.ageDays >= 1);
  const med = { short: median(settled.filter((r) => r.short).map((r) => r.views)), long: median(settled.filter((r) => !r.short).map((r) => r.views)) };
  for (const r of rows) {
    const base = r.short ? med.short : med.long;
    r.ratio = base ? Math.round((r.views / base) * 10) / 10 : null;
    r.outlier = r.ageDays >= 1 && base > 0 && r.views >= base * 3;
  }
  const last14 = rows.filter((r) => r.ageDays <= 14);
  return { videos: rows, medianShort: med.short, medianLong: med.long, uploads14d: last14.length, shorts14d: last14.filter((r) => r.short).length };
}

const STOP = new Set("그리고 이번 진짜 정말 완벽 정리 총정리 방법 이유 무료 추천 공개 직접 오늘 이제 아직도 하나 모든 가지 이런 것까지 the and for with".split(" "));
/** 잘 된 영상 제목에서 자주 나온 낱말(2글자 이상)을 센다. 조회 배수가 높을수록 무게를 더 준다. */
export function titleTrends(videos, top = 15) {
  const score = new Map();
  for (const v of videos) {
    const w = v.outlier ? 3 : v.ratio && v.ratio >= 1.5 ? 1 : 0;
    if (!w) continue;
    const words = new Set((v.title.match(/[A-Za-z][A-Za-z0-9.+-]{1,}|[가-힣]{2,}/g) || []).map((x) => x.replace(/(은|는|이|가|을|를|의|로|으로|에서|까지|도)$/, "")).filter((x) => x.length >= 2 && !STOP.has(x.toLowerCase())));
    for (const t of words) score.set(t, (score.get(t) || 0) + w);
  }
  return [...score].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, top).map(([word, n]) => ({ word, n }));
}

const csvCell = (x) => { const s = String(x ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (header, rows) => [header.join(","), ...rows.map((r) => header.map((h) => csvCell(r[h])).join(","))].join("\n") + "\n";

export function renderSummary(snap) {
  const L = [`# 레퍼런스 채널 관찰 (${snap.date})`, ""];
  for (const c of snap.channels) {
    if (c.error) { L.push(`- ${c.name}: 읽기 실패 (${c.error})`); continue; }
    L.push(`## ${c.name} · 구독 ${c.subscribers ?? "비공개"} · 최근 14일 ${c.uploads14d}편(쇼츠 ${c.shorts14d})`);
    for (const v of c.videos.filter((x) => x.outlier).slice(0, 3)) L.push(`- 잘 된 영상 ×${v.ratio}: ${v.title} (조회 ${v.views}, ${v.ageDays}일) https://youtu.be/${v.id}`);
    L.push("");
  }
  if (snap.trends.length) L.push("## 잘 된 제목 낱말", snap.trends.map((t) => `${t.word}(${t.n})`).join(" · "), "");
  return L.join("\n");
}

async function token(env) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }),
  });
  const j = await res.json();
  if (!res.ok || !j.access_token) throw new Error(`토큰 갱신 실패 ${res.status} ${j.error || ""}`);
  return j.access_token;
}

async function main() {
  const env = process.env;
  if (!env.YT_CLIENT_ID || !env.YT_CLIENT_SECRET || !env.YT_REFRESH_TOKEN) { console.log("유튜브 비밀값이 없어 건너뜁니다."); return; }
  const out = resolve(arg("--out") || "out/reference-watch");
  const date = arg("--date") || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const list = JSON.parse(readFileSync(join(root, "src/data/reference-channels.json"), "utf8")).channels;
  const auth = { Authorization: `Bearer ${await token(env)}` };
  const get = async (path) => {
    const res = await fetch(`${API}/${path}`, { headers: auth });
    const j = await res.json();
    if (!res.ok) throw new Error(`${res.status} ${j.error?.errors?.[0]?.reason || j.error?.message || ""}`.trim());
    return j;
  };
  const channels = [];
  for (const ref of list) {
    const c = { ...ref, videos: [] };
    try {
      const info = (await get(`channels?part=snippet,statistics,contentDetails&id=${ref.id}`)).items?.[0];
      if (!info) throw new Error("채널 없음");
      c.title = info.snippet.title;
      c.subscribers = info.statistics.hiddenSubscriberCount ? null : Number(info.statistics.subscriberCount);
      c.totalViews = Number(info.statistics.viewCount);
      c.videoCount = Number(info.statistics.videoCount);
      const uploads = info.contentDetails?.relatedPlaylists?.uploads;
      const ids = uploads ? ((await get(`playlistItems?part=contentDetails&playlistId=${uploads}&maxResults=20`)).items || []).map((i) => i.contentDetails.videoId) : [];
      const vs = ids.length ? (await get(`videos?part=snippet,statistics,contentDetails&id=${ids.join(",")}`)).items || [] : [];
      Object.assign(c, analyzeChannel(vs.map((v) => ({ id: v.id, title: v.snippet.title, publishedAt: v.snippet.publishedAt, duration: v.contentDetails.duration, views: Number(v.statistics.viewCount || 0), likes: Number(v.statistics.likeCount || 0), comments: Number(v.statistics.commentCount || 0) }))));
    } catch (e) { c.error = e.message; }
    channels.push(c);
  }
  const trends = titleTrends(channels.flatMap((c) => c.videos));
  const snap = { date, generatedAt: new Date().toISOString(), channels, trends };
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "snapshot.json"), JSON.stringify(snap, null, 1) + "\n");
  writeFileSync(join(out, "channels.csv"), toCsv(["date", "id", "name", "ours", "subscribers", "totalViews", "videoCount", "uploads14d", "shorts14d", "medianShort", "medianLong", "error"],
    channels.map((c) => ({ ...c, date, ours: (c.ours || []).join(" / ") }))));
  writeFileSync(join(out, "videos.csv"), toCsv(["date", "channel", "id", "title", "publishedAt", "sec", "short", "views", "perDay", "ratio", "outlier", "likes", "comments"],
    channels.flatMap((c) => c.videos.map((v) => ({ ...v, date, channel: c.name })))));
  const md = renderSummary(snap);
  writeFileSync(join(out, "summary.md"), md);
  console.log(md);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, md);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
