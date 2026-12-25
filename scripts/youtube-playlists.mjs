#!/usr/bin/env node
// 유튜브 재생목록 (2026-12-25, 세운 「시리즈물은 시리즈물끼리 묶고 … 모든 채널을 재생목록 별로 관리」).
// 쇼츠도 재생목록에 들어간다(support.google.com/youtube/answer/57792). 규칙: social/playlists.json.
//
//   node scripts/youtube-playlists.mjs --state state.json [--dry-run] [--channel oiyo] [--max 60]
//     → 채널마다 올린 영상을 모두 읽어, 규칙에 맞는 재생목록이 없으면 만들고 빠진 영상을 넣는다. 여러 번 돌려도 같은 영상을 두 번 넣지 않는다.
//       공개됐거나 공개 예약된 영상만 넣는다(비공개로 내린 옛 판은 뺀다). 재생목록·영상을 지우지는 않는다.
// 권한: 넣기에는 youtube 또는 youtube.force-ssl 범위가 필요하다. 없는 채널은 무엇을 넣어야 하는지만 로그에 남기고 지나간다.
// 할당량: 만들기·넣기 1건 = 50(하루 10,000), 읽기 1 → --max 로 한 번에 넣는 수를 막는다.
import { readFileSync, existsSync } from "node:fs";

const env = process.env;
const API = "https://www.googleapis.com/youtube/v3";
const WRITE_SCOPES = ["https://www.googleapis.com/auth/youtube", "https://www.googleapis.com/auth/youtube.force-ssl"];

// 공개됐거나 공개 예약된 영상만(일부 공개는 공모전 등 따로 쓰는 영상이라 넣지 않는다).
export const listable = (v) => v.privacy === "public" || (v.privacy === "private" && !!v.publishAt);

export function playlistsFor(video, slug, rules) {
  return rules.filter((r) => (slug && r.slug && new RegExp(r.slug).test(slug)) || (r.match && new RegExp(r.match).test(video.title)));
}

// state.json 의 유튜브 기록 → 영상 id: slug. 옛 판(#rev)은 뺀다.
export function slugById(state) {
  return Object.fromEntries(Object.entries(state.youtube || {}).filter(([k]) => !k.includes("#rev")).map(([k, s]) => [s.id, k.split("@")[0]]));
}

// 규칙마다 넣을 영상(공개 시각 오래된 것부터)과, 어느 규칙에도 안 맞는 영상.
export function plan(videos, slugs, rules, replaced = new Set()) {
  const ok = videos.filter((v) => listable(v) && !replaced.has(v.id)).sort((a, b) => a.at.localeCompare(b.at));
  const lists = rules.map((rule) => ({ rule, videos: ok.filter((v) => playlistsFor(v, slugs[v.id], [rule]).length) }));
  return { lists, none: ok.filter((v) => !playlistsFor(v, slugs[v.id], rules).length) };
}

async function call(access, path, body) {
  const r = await fetch(`${API}/${path}`, { method: body ? "POST" : "GET", headers: { Authorization: `Bearer ${access}`, ...(body ? { "Content-Type": "application/json; charset=UTF-8" } : {}) }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status} ${j.error?.errors?.[0]?.reason || j.error?.message || ""}`);
  return j;
}
// 막 만든 재생목록에 바로 넣으면 유튜브가 409 를 준다(2026-12-25 실측). 잠깐 쉬고 다시 넣는다.
export async function retry(fn, waits = [3000, 6000, 12000], sleep = (ms) => new Promise((r) => setTimeout(r, ms))) {
  for (let n = 0; ; n++) {
    try { return await fn(); } catch (e) {
      if (n >= waits.length || !/ (409|500|503) /.test(e.message)) throw e;
      await sleep(waits[n]);
    }
  }
}
async function all(access, path) {
  const out = [];
  let page = "";
  do {
    const j = await call(access, `${path}&maxResults=50${page && `&pageToken=${page}`}`);
    out.push(...(j.items || []));
    page = j.nextPageToken || "";
  } while (page);
  return out;
}

async function token(prefix) {
  const refresh = env[`${prefix}_REFRESH_TOKEN`];
  if (!refresh || !env.YT_CLIENT_ID || !env.YT_CLIENT_SECRET) return null;
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: refresh, grant_type: "refresh_token" }) });
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new Error(`토큰 갱신 실패 ${r.status} ${j.error || ""}`);
  return { access: j.access_token, canWrite: (j.scope || "").split(" ").some((s) => WRITE_SCOPES.includes(s)) };
}

async function channel(name, acct, state, budget, dry) {
  const t = await token(acct.prefix);
  if (!t) return console.log(`${name}: ${acct.prefix}_REFRESH_TOKEN 이 없어 건너뜁니다.`);
  const ch = (await call(t.access, "channels?part=snippet,contentDetails&mine=true")).items?.[0];
  if (!ch) return console.log(`${name}: 채널을 못 찾음`);
  if (acct.channelId && acct.channelId !== ch.id) throw new Error(`토큰 채널(${ch.snippet.title} ${ch.id})이 기대(${acct.channelId})와 다릅니다.`);
  console.log(`\n## ${name}: ${ch.snippet.title} (${ch.id}) ${t.canWrite ? "" : "— 재생목록 쓰기 권한 없는 토큰, 계획만 적음"}`);
  const ids = (await all(t.access, `playlistItems?part=contentDetails&playlistId=${ch.contentDetails.relatedPlaylists.uploads}`)).map((i) => i.contentDetails.videoId);
  const videos = [];
  for (let n = 0; n < ids.length; n += 50) {
    for (const v of (await call(t.access, `videos?part=snippet,status&id=${ids.slice(n, n + 50).join(",")}`)).items || [])
      videos.push({ id: v.id, title: v.snippet.title, privacy: v.status.privacyStatus, publishAt: v.status.publishAt || null, at: v.status.publishAt || v.snippet.publishedAt });
  }
  const replaced = new Set(Object.entries(state.youtube || {}).filter(([k]) => k.includes("#rev")).map(([, s]) => s.id));
  const { lists, none } = plan(videos, slugById(state), acct.playlists, replaced);
  const have = new Map((await all(t.access, "playlists?part=snippet&mine=true")).map((p) => [p.snippet.title, p.id]));
  const write = t.canWrite && !dry;
  for (const { rule, videos: want } of lists) {
    if (!want.length) { console.log(`· ${rule.title}: 아직 영상 없음`); continue; }
    let id = have.get(rule.title);
    const inside = new Set(id ? (await all(t.access, `playlistItems?part=contentDetails&playlistId=${id}`)).map((i) => i.contentDetails.videoId) : []);
    const missing = want.filter((v) => !inside.has(v.id));
    console.log(`· ${rule.title}: ${want.length}편 중 ${missing.length}편 넣을 차례${id ? ` https://www.youtube.com/playlist?list=${id}` : " (새 재생목록)"}`);
    if (!write) { for (const v of missing) console.log(`    ${v.id} ${v.at.slice(0, 10)} ${v.title}`); continue; }
    if (missing.length && !id && budget.left > 1) {
      id = (await call(t.access, "playlists?part=snippet,status", { snippet: { title: rule.title, description: rule.description || "", defaultLanguage: "ko" }, status: { privacyStatus: "public" } })).id;
      budget.left--;
      console.log(`    재생목록 만듦 https://www.youtube.com/playlist?list=${id}`);
    }
    for (const v of missing) {
      if (!id || budget.left <= 0) { console.log("    이번 실행 한도까지 넣음. 나머지는 다음 실행에서."); break; }
      await retry(() => call(t.access, "playlistItems?part=snippet", { snippet: { playlistId: id, resourceId: { kind: "youtube#video", videoId: v.id } } }));
      budget.left--;
      console.log(`    넣음 ${v.id} ${v.title}`);
    }
  }
  if (none.length) console.log(`시리즈 없음 ${none.length}편:\n${none.map((v) => `    ${v.id} ${v.at.slice(0, 10)} ${v.title}`).join("\n")}`);
}

async function main() {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
  const cfg = JSON.parse(readFileSync(arg("--config", "social/playlists.json"), "utf8"));
  const statePath = arg("--state", "");
  const state = statePath && existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {};
  const budget = { left: Number(arg("--max", "60")) };
  let failed = 0;
  for (const [name, acct] of Object.entries(cfg.channels)) {
    if (arg("--channel", name) !== name) continue;
    try { await channel(name, acct, state, budget, process.argv.includes("--dry-run")); } // 한 채널이 막혀도 나머지는 계속한다.
    catch (e) { failed++; console.log(`${name}: 실패 ${e.message}`); }
  }
  if (failed) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message || e); process.exit(1); });
