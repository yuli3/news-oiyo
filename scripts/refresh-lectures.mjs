#!/usr/bin/env node
// 대학 공개 강의 목록 갱신 (2026-12-14). src/data/lectures.json 의 과목마다 유튜브 재생목록을 다시 읽어
// 새로 올라온 강의만 끝에 붙인다(한국어 제목은 비워 두고, 화면은 원래 제목에서 강 번호·주제를 뽑아 보여 준다).
// 공식 YouTube Data API 로 공개 정보만 읽는다. 비밀값은 레퍼런스 채널 관찰과 같다(youtube.readonly).
//   node scripts/refresh-lectures.mjs [--date 2026-12-14] [--dry]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mergePlaylist, validateLectures } from "./lib/lectures.mjs";
import { durationSec } from "./reference-watch.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const file = resolve(root, "src/data/lectures.json");
const API = "https://www.googleapis.com/youtube/v3";
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const today = arg("--date") ?? new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

async function token(env) {
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) });
  const j = await res.json();
  if (!res.ok || !j.access_token) throw new Error(`토큰 갱신 실패 ${res.status} ${j.error || ""}`);
  return j.access_token;
}

async function main() {
  const env = process.env;
  if (!env.YT_CLIENT_ID || !env.YT_REFRESH_TOKEN) { console.log("비밀값 없음: 건너뜀"); return; }
  const auth = { Authorization: `Bearer ${await token(env)}` };
  const get = async (path) => { const r = await fetch(`${API}/${path}`, { headers: auth }); const j = await r.json(); if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status} ${j.error?.message ?? ""}`); return j; };
  const data = JSON.parse(readFileSync(file, "utf8"));
  let added = 0;
  for (const course of data.courses) {
    const ids = [];
    let page = "";
    do {
      const j = await get(`playlistItems?part=contentDetails&maxResults=50&playlistId=${course.playlist}${page ? `&pageToken=${page}` : ""}`);
      ids.push(...j.items.map((x) => x.contentDetails.videoId));
      page = j.nextPageToken ?? "";
    } while (page && ids.length < 200);
    const items = [];
    for (let i = 0; i < ids.length; i += 50) {
      const j = await get(`videos?part=snippet,contentDetails,status&id=${ids.slice(i, i + 50).join(",")}`);
      for (const v of j.items) {
        if (v.status?.privacyStatus !== "public") continue;
        items.push({ id: v.id, title: v.snippet.title, sec: durationSec(v.contentDetails.duration), publishedAt: v.snippet.publishedAt?.slice(0, 10) });
      }
    }
    const order = new Map(ids.map((id, i) => [id, i]));
    items.sort((a, b) => order.get(a.id) - order.get(b.id));
    const got = mergePlaylist(course, items, today);
    for (const l of got) console.log(`+ ${course.code} ${l.title}`);
    added += got.length;
  }
  data.checkedAt = today;
  const errors = validateLectures(data);
  if (errors.length) throw new Error(`검사 실패:\n${errors.join("\n")}`);
  if (process.argv.includes("--dry")) { console.log(`새 강의 ${added}편 (저장 안 함)`); return; }
  writeFileSync(file, JSON.stringify(data, null, 1) + "\n");
  console.log(`새 강의 ${added}편, 확인일 ${today}`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
