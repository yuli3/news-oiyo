#!/usr/bin/env node
// 경제 속보 쇼츠를 유튜브 「OIYO 경제 속보」 채널에 직접 올린다 (2026-11-23, YouTube Data API v3).
// Buffer 무료 3채널을 비우지 않으려고 관리 도구 없이 올린다. 인증은 OAuth 갱신 토큰 하나:
//   YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (GitHub Actions 비밀값). 없으면 아무것도 안 하고 끝난다.
//   YT_PRIVACY: public(기본, 세운 12-09 "유튜브는 전체 공개") | unlisted | private. 구글 API 심사 전에는 무엇을 넣어도 유튜브가 비공개로 잠근다.
//   YT_CHANNEL_ID: 넣어 두면 토큰의 채널이 다를 때 올리지 않는다(다른 채널에 잘못 올라가는 것 방지).
// 같은 날 두 번 올리지 않는다: --prev 의 JSON(econ-shorts 브랜치의 그날 파일)에 youtube.id 가 있으면 건너뛴다.
//
//   node scripts/upload-econ-short.mjs --json out/2026-11-23.json --video out/2026-11-23.mp4 [--prev keep/2026-11-23.json]
// 2026-12-01: 「OIYO 테크픽」 채널도 이 스크립트로 올린다(tech-picks-shorts.yml). 태그는 meta.youtube.tags 가 있으면 그것을 쓴다.
//   --require-channel 을 주면 YT_CHANNEL_ID 가 비어 있을 때 올리지 않는다(경제 속보 채널에 잘못 올라가는 것 방지).
// 2026-12-01: 사연 낭독 긴 영상(「소문난썰방」)도 이 스크립트로 올린다(senior-story.yml). meta.youtube.shorts === false 면 "Shorts" 태그를 붙이지 않고,
//   YT_CHANNEL_TITLE(| 로 여러 개)을 주면 토큰 채널 이름(공백 무시)이 모두와 다를 때 올리지 않는다(채널 ID 를 아직 모를 때의 안전장치).
//   --thumb <png> 를 주면 올린 뒤 썸네일을 바꾼다(채널 전화번호 인증 전이면 실패하지만 업로드는 그대로 둔다).
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const env = process.env;

export function videoResource(meta, privacy = "private") {
  return {
    snippet: {
      title: meta.youtube.title.slice(0, 100),
      description: meta.youtube.description.slice(0, 4900),
      categoryId: meta.youtube.categoryId || "25",
      defaultLanguage: "ko",
      tags: meta.youtube.tags?.length
        ? [...meta.youtube.tags, ...(meta.youtube.shorts === false ? [] : ["Shorts"])].slice(0, 15)
        : ["경제뉴스", "경제속보", "공식발표", "금리", "환율", "Shorts"],
    },
    status: {
      privacyStatus: ["private", "unlisted", "public"].includes(privacy) ? privacy : "private",
      selfDeclaredMadeForKids: false,
      containsSyntheticMedia: meta.youtube.containsSyntheticMedia === true,
      embeddable: true,
    },
  };
}

async function token() {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.YT_CLIENT_ID, client_secret: env.YT_CLIENT_SECRET, refresh_token: env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }),
  });
  const j = await res.json();
  if (!res.ok || !j.access_token) throw new Error(`토큰 갱신 실패 ${res.status} ${j.error || ""} ${j.error_description || ""}`);
  return j.access_token;
}

async function main() {
  const jsonPath = arg("--json"), videoPath = arg("--video"), prevPath = arg("--prev");
  if (!env.YT_CLIENT_ID || !env.YT_CLIENT_SECRET || !env.YT_REFRESH_TOKEN) {
    console.log("유튜브 비밀값(YT_CLIENT_ID·YT_CLIENT_SECRET·YT_REFRESH_TOKEN)이 없어 업로드를 건너뜁니다.");
    return;
  }
  if (prevPath && existsSync(prevPath)) {
    const prev = JSON.parse(readFileSync(prevPath, "utf8"));
    if (prev.youtubeUpload?.id) {
      console.log(`오늘 영상은 이미 올렸습니다: https://youtu.be/${prev.youtubeUpload.id}`);
      const meta = JSON.parse(readFileSync(jsonPath, "utf8"));
      writeFileSync(jsonPath, JSON.stringify({ ...meta, youtubeUpload: prev.youtubeUpload }, null, 2) + "\n");
      return;
    }
  }
  if (process.argv.includes("--require-channel") && !env.YT_CHANNEL_ID && !env.YT_CHANNEL_TITLE) {
    console.log("YT_CHANNEL_ID·YT_CHANNEL_TITLE 이 없어 업로드를 건너뜁니다(--require-channel).");
    return;
  }
  const meta = JSON.parse(readFileSync(jsonPath, "utf8"));
  const access = await token();
  const auth = { Authorization: `Bearer ${access}` };

  const ch = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: auth })).json();
  const channel = ch.items?.[0];
  if (!channel) throw new Error(`채널을 찾지 못했습니다: ${JSON.stringify(ch.error || ch).slice(0, 300)}`);
  console.log(`채널: ${channel.snippet.title} (${channel.id})`);
  const norm = (t) => String(t || "").replace(/\s+/g, "");
  // 여러 이름을 | 로 나눠 허용한다(채널 이름을 바꿔도 멈추지 않게).
  if (env.YT_CHANNEL_TITLE && !env.YT_CHANNEL_TITLE.split("|").map(norm).includes(norm(channel.snippet.title))) {
    throw new Error(`토큰 채널 이름(${channel.snippet.title})이 YT_CHANNEL_TITLE(${env.YT_CHANNEL_TITLE})과 다릅니다. 올리지 않습니다.`);
  }
  if (env.YT_CHANNEL_ID && env.YT_CHANNEL_ID !== channel.id) throw new Error(`토큰 채널(${channel.id})이 YT_CHANNEL_ID(${env.YT_CHANNEL_ID})와 다릅니다. 올리지 않습니다.`);

  const size = statSync(videoPath).size;
  const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(size) },
    body: JSON.stringify(videoResource(meta, env.YT_PRIVACY || "public")),
  });
  const location = init.headers.get("location");
  if (!init.ok || !location) throw new Error(`업로드 시작 실패 ${init.status} ${(await init.text()).slice(0, 400)}`);
  const put = await fetch(location, { method: "PUT", headers: { ...auth, "Content-Type": "video/mp4", "Content-Length": String(size) }, body: readFileSync(videoPath) });
  const video = await put.json();
  if (!put.ok || !video.id) throw new Error(`업로드 실패 ${put.status} ${JSON.stringify(video).slice(0, 400)}`);
  const thumbPath = arg("--thumb");
  if (thumbPath && existsSync(thumbPath)) {
    const t = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${video.id}&uploadType=media`, {
      method: "POST", headers: { ...auth, "Content-Type": "image/png" }, body: readFileSync(thumbPath),
    });
    console.log(t.ok ? "썸네일 설정 완료" : `썸네일 설정 실패(업로드는 유지) ${t.status} ${(await t.text()).slice(0, 200)}`);
  }
  const result = { id: video.id, url: `https://youtu.be/${video.id}`, channelId: channel.id, privacy: video.status?.privacyStatus, uploadedAt: new Date().toISOString() };
  writeFileSync(jsonPath, JSON.stringify({ ...meta, youtubeUpload: result }, null, 2) + "\n");
  console.log(`업로드 완료: ${result.url} (${result.privacy})`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message || e); process.exit(1); });
