import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";

const load = () => import("../scripts/social-direct.mjs");
const item = { slug: "x", title: "제목", text: "본문", tags: "#a #b", video: "https://e/v.mp4", dates: { youtube: "2027-01-05", instagram: "2027-01-05" }, quality: { verdict: "pass", score: 90 } };

test("유튜브: 미래 날짜는 private + 그날 19:00 KST publishAt, 지난 날짜는 바로 public", async () => {
  const { youtubeResource } = await load();
  const r = youtubeResource(item, new Date("2026-12-16T00:00:00Z"));
  assert.equal(r.status.privacyStatus, "private");
  assert.equal(r.status.publishAt, "2027-01-05T10:00:00.000Z");
  assert.ok(r.snippet.tags.includes("Shorts"));
  const late = youtubeResource(item, new Date("2027-01-06T00:00:00Z"));
  assert.equal(late.status.privacyStatus, "public");
  assert.equal(late.status.publishAt, undefined);
});

test("인스타: 게시 시각 전엔 안 올리고, 계정마다 하나씩, 이미 올린 건 건너뜀", async () => {
  const { dueInstagram } = await load();
  const q = { items: [item, { ...item, slug: "y", dates: { instagram: "2027-01-04" } }, { ...item, slug: "z", igAccount: "giun" }] };
  assert.deepEqual(dueInstagram(q, {}, new Date("2027-01-05T09:00:00Z")).map((i: any) => i.slug), ["y"]);
  assert.deepEqual(dueInstagram(q, {}, new Date("2027-01-05T10:01:00Z")).map((i: any) => i.slug), ["y", "z"]);
  assert.deepEqual(dueInstagram(q, { instagram: { "y@oiyo": { id: "1" } } }, new Date("2027-01-05T10:01:00Z")).map((i: any) => i.slug), ["x", "z"]);
});

test("품질 게이트: 2027-01-01부터 합격 기록(85점 이상 pass) 없는 항목은 올리지 않고 보류로 남김", async () => {
  const { pendingYoutube, dueInstagram, qualityBlocked, heldForQuality } = await load();
  const old = { ...item, slug: "old", dates: { youtube: "2026-12-30", instagram: "2026-12-30" } };
  const pass = { ...item, slug: "pass", quality: { verdict: "pass", score: 88 } };
  const low = { ...item, slug: "low", quality: { verdict: "pass", score: 80 } };
  const none = { ...item, slug: "none", quality: undefined };
  assert.equal(qualityBlocked(old, "youtube"), false);
  assert.equal(qualityBlocked(pass, "instagram"), false);
  assert.equal(qualityBlocked(low, "instagram"), true);
  assert.equal(qualityBlocked(none, "youtube"), true);
  const q = { items: [old, pass, low, none] };
  assert.deepEqual(pendingYoutube(q, {}).map((i: any) => i.slug), ["old", "pass"]);
  assert.deepEqual(dueInstagram({ items: [pass, none] }, {}, new Date("2027-01-05T10:01:00Z")).map((i: any) => i.slug), ["pass"]);
  assert.deepEqual(heldForQuality(q, {}, "youtube").map((i: any) => i.slug), ["low", "none"]);
  assert.deepEqual(heldForQuality(q, { youtube: { "none@oiyo": { id: "v" } } }, "youtube").map((i: any) => i.slug), ["low"]);
});

test("대기열: 항목마다 slug·영상·날짜, 계정은 accounts 에 있음, 같은 채널 같은 날 같은 시각 둘 없음", async () => {
  const { checkImages } = await load();
  const q = JSON.parse(readFileSync(new URL("../social/direct-queue.json", import.meta.url), "utf8"));
  const seen = new Set();
  for (const i of q.items) {
    assert.ok(i.slug && i.dates && (i.video || i.reelVideo || i.images?.[0])?.startsWith("https://"), i.slug);
    if (i.images) { checkImages(i.images); assert.ok(!i.dates.youtube, `카드 뉴스는 인스타만 ${i.slug}`); }
    if (i.dates.youtube) assert.ok(i.video?.startsWith("https://"), `유튜브는 video 필요 ${i.slug}`);
    if (i.dates.youtube) assert.ok(q.accounts.youtube[i.ytChannel || "oiyo"], i.slug);
    if (i.dates.instagram) assert.ok(q.accounts.instagram[i.igAccount || "oiyo"], i.slug);
    for (const [p, d] of Object.entries(i.dates)) {
      const k = `${p}:${p === "youtube" ? i.ytChannel || "oiyo" : i.igAccount || "oiyo"}:${d}:${i.times?.[p] || i.time || "19:00"}`;
      assert.ok(!seen.has(k), `겹침 ${k}`);
      seen.add(k);
    }
  }
});

test("movedYoutube: 날짜가 바뀐 미래 예약만 옮긴다", async () => {
  const { movedYoutube } = await import("../scripts/social-direct.mjs");
  const now = new Date("2026-12-21T05:00:00Z");
  const queue = { items: [
    { slug: "a", dates: { youtube: "2027-01-10" } },
    { slug: "b", dates: { youtube: "2026-12-30" } },
    { slug: "c", dates: { youtube: "2027-01-11" } },
  ] };
  const state = { youtube: {
    "a@oiyo": { id: "A", publishAt: "2026-12-29T10:00:00.000Z" },
    "b@oiyo": { id: "B", publishAt: "2026-12-30T10:00:00.000Z" },
    "c@oiyo": { id: "C", publishAt: "2026-12-21T05:05:00.000Z" },
  } };
  assert.deepEqual(movedYoutube(queue, state, now).map((i: { slug: string }) => i.slug), ["a"]);
});

test("유튜브: metaRev 를 올린, 이미 올라간 영상만 설명을 고친다", async () => {
  const { staleMetaYoutube } = await load();
  const dates = { youtube: "2027-01-10" };
  const queue = { items: [
    { slug: "fix", dates, metaRev: 2 }, { slug: "done", dates, metaRev: 2 }, { slug: "same", dates },
    { slug: "new", dates, metaRev: 2 }, { slug: "down", dates, metaRev: 2 },
  ] };
  const state = { youtube: {
    "fix@oiyo": { id: "A" }, "done@oiyo": { id: "B", metaRev: 2 }, "same@oiyo": { id: "C" },
    "down@oiyo": { id: "D", withdrawnAt: "2026-12-21T00:00:00Z" },
  } };
  assert.deepEqual(staleMetaYoutube(queue, state).map((i: { slug: string }) => i.slug), ["fix"]);
});

test("유튜브: 큐에서 빠지거나 채널을 옮긴 예약은 비공개로 내릴 대상, 지난 것·이미 내린 것은 제외", async () => {
  const { orphanedYoutube } = await load();
  const queue = { items: [{ ...item, slug: "t", ytChannel: "giun" }, item] };
  const state = { youtube: {
    "t@oiyo": { id: "A", publishAt: "2027-01-01T10:00:00.000Z" },
    "x@oiyo": { id: "B", publishAt: "2027-01-05T10:00:00.000Z" },
    "old@oiyo": { id: "C", publishAt: "2026-12-01T10:00:00.000Z" },
    "gone@oiyo": { id: "D", publishAt: "2027-01-02T10:00:00.000Z", withdrawnAt: "2026-12-21T00:00:00Z" },
  } };
  const out = orphanedYoutube(queue, state, new Date("2026-12-21T00:00:00Z"));
  assert.deepEqual(out.map((o: { key: string; channel: string }) => [o.key, o.channel]), [["t@oiyo", "oiyo"]]);
});

test("유튜브: 채널별 최근 24시간 업로드 수", async () => {
  const { uploadsLast24h } = await load();
  const state = { youtube: {
    "a@oiyo": { uploadedAt: "2026-12-21T06:00:00Z" },
    "b@oiyo": { uploadedAt: "2026-12-20T05:00:00Z" },
    "c@giun": { uploadedAt: "2026-12-21T06:00:00Z" },
  } };
  assert.equal(uploadsLast24h(state, "oiyo", new Date("2026-12-21T10:00:00Z")), 1);
  assert.equal(uploadsLast24h(state, "giun", new Date("2026-12-21T10:00:00Z")), 1);
});

test("유튜브: 맞춤 섬네일은 올라간 영상에 한 번만 넣는다", async () => {
  const { pendingThumbnails } = await load();
  const t = "https://example.com/a.jpg";
  const queue = { items: [...["new", "done", "waiting", "gone"].map((slug) => ({ ...item, slug, thumbnail: t })), { ...item, slug: "none" }] };
  const state = { youtube: {
    "new@oiyo": { id: "A" },
    "done@oiyo": { id: "B", thumbnail: t },
    "gone@oiyo": { id: "C", withdrawnAt: "2026-12-21T00:00:00Z" },
    "none@oiyo": { id: "D" },
  } };
  assert.deepEqual(pendingThumbnails(queue, state).map((i: { slug: string }) => i.slug), ["new"]);
});

test("손으로 쓴 설명·캡션 속 oiyo.net 링크에 UTM, 메일·이미 붙은 링크는 그대로", async () => {
  const { utmLinks } = await import("../scripts/social-direct.mjs");
  const out = utmLinks("https://news.oiyo.net/ai/wow/2026-W52/. 문의 support@oiyo.net · tools.oiyo.net/ko/x/ · https://oiyo.net/?utm_source=a", "youtube", "shorts", "c", "s");
  assert.ok(out.includes("https://news.oiyo.net/ai/wow/2026-W52/?utm_source=youtube&utm_medium=shorts&utm_campaign=c&utm_content=s."));
  assert.ok(out.includes("support@oiyo.net "));
  assert.ok(out.includes("tools.oiyo.net/ko/x/?utm_source=youtube"));
  assert.ok(out.includes("https://oiyo.net/?utm_source=a"));
});

test("유튜브: rev 를 올리면 공개 전 예약만 새 판으로 다시 올리고, 옛 판은 비공개로 내릴 목록에 남는다", async () => {
  const { pendingYoutube, orphanedYoutube } = await load();
  const now = new Date("2026-12-25T00:00:00Z");
  const it = (slug: string, rev?: number) => ({ ...item, slug, dates: { youtube: "2027-01-04" }, quality: { verdict: "pass", score: 90 }, ...(rev ? { rev } : {}) });
  const queue = { items: [it("swap", 2), it("same"), it("done", 2), it("live", 2)] };
  const future = "2027-01-04T10:00:00Z";
  const state = { youtube: {
    "swap@oiyo": { id: "A", publishAt: future },
    "same@oiyo": { id: "B", publishAt: future },
    "done@oiyo": { id: "C", publishAt: future, rev: 2 },
    "done#rev1@oiyo": { id: "C0", publishAt: future },
    "live@oiyo": { id: "D", publishAt: "2026-12-20T10:00:00Z" },
  } };
  assert.deepEqual(pendingYoutube(queue, state, now).map((i: { slug: string }) => i.slug), ["swap"]);
  assert.deepEqual(orphanedYoutube(queue, state, now).map((o: { key: string; channel: string }) => [o.key, o.channel]), [["done#rev1@oiyo", "oiyo"]]);
});

test("times: 플랫폼마다 다른 시각, 같은 날 두 편은 이른 것부터 하나씩", async () => {
  const { youtubeResource, dueInstagram } = await load();
  const a = { ...item, slug: "a", times: { youtube: "21:00", instagram: "12:00" } };
  assert.equal(youtubeResource(a, new Date("2026-12-16T00:00:00Z")).status.publishAt, "2027-01-05T12:00:00.000Z");
  const q = { items: [item, a] };
  const at = new Date("2027-01-05T10:01:00Z");
  assert.deepEqual(dueInstagram(q, {}, at).map((i: any) => i.slug), ["a"]);
  assert.deepEqual(dueInstagram(q, { instagram: { "a@oiyo": { id: "1" } } }, at).map((i: any) => i.slug), ["x"]);
  assert.deepEqual(dueInstagram(q, {}, new Date("2027-01-05T02:59:00Z")), []);
});

test("practice: 채점 기록이 없는 항목만 통과, 미달은 계속 막음", async () => {
  const { qualityBlocked } = await load();
  assert.equal(qualityBlocked({ ...item, quality: undefined, practice: "cmsg_x" }, "instagram"), false);
  assert.equal(qualityBlocked({ ...item, quality: { verdict: "fail", score: 76 }, practice: "cmsg_x" }, "instagram"), true);
});

test("스레드: 글자 수는 이모지를 UTF-8 바이트로 세고, 링크 5개·그림 대체 텍스트를 막음", async () => {
  const { threadsLength, threadsErrors } = await load();
  assert.equal(threadsLength("가나다"), 3);
  assert.equal(threadsLength("👉"), 4);
  const base = { slug: "t", text: "본문", dates: { threads: "2027-01-05" } };
  assert.deepEqual(threadsErrors(base), []);
  assert.ok(threadsErrors({ ...base, text: "가".repeat(501) }).some((e: string) => e.includes("501")));
  const six = Array.from({ length: 6 }, (_, i) => `https://e${i}.kr/`).join(" ");
  assert.ok(threadsErrors({ ...base, text: six }).some((e: string) => e.startsWith("링크")));
  assert.ok(threadsErrors({ ...base, image: "https://e/a.png" }).some((e: string) => e.includes("alt")));
  assert.ok(threadsErrors({ ...base, topic: "a.b" }).length);
});

test("스레드: 시각 지난 것만, 계정마다 하나, 36시간 넘게 늦으면 stale", async () => {
  const { dueThreads } = await load();
  const it = (slug: string, d: string, t: string) => ({ slug, text: "x", dates: { threads: d }, times: { threads: t }, quality: { verdict: "pass", score: 90 } });
  const q = { items: [it("a", "2027-01-05", "08:10"), it("b", "2027-01-05", "20:10"), it("old", "2027-01-03", "08:10")] };
  const r = dueThreads(q, {}, new Date("2027-01-05T00:00:00Z")); // 09:00 KST
  assert.deepEqual(r.due.map((i: any) => i.slug), ["a"]);
  assert.deepEqual(r.stale.map((i: any) => i.slug), ["old"]);
  assert.deepEqual(dueThreads(q, { threads: { "a@oiyo": { id: "1" } } }, new Date("2027-01-05T12:00:00Z")).due.map((i: any) => i.slug), ["b"]);
  const noQ = { items: [{ ...it("n", "2027-01-05", "08:10"), quality: undefined }] };
  assert.equal(dueThreads(noQ, {}, new Date("2027-01-05T12:00:00Z")).due.length, 0); // 1월 1일부터 품질 게이트
});

test("스레드 대기열: 모든 항목이 규격 안이고 slug가 겹치지 않으며 카드 그림이 있음", async () => {
  const { threadsErrors, threadsPost } = await load();
  const q = JSON.parse(readFileSync("social/threads-queue.json", "utf8"));
  const slugs = new Set();
  for (const i of q.items) {
    assert.deepEqual(threadsErrors(i), [], i.slug);
    assert.ok(!slugs.has(i.slug), `겹침 ${i.slug}`); slugs.add(i.slug);
    if (i.image?.includes("/social/media/threads/")) assert.ok(existsSync(`social/media/threads/${i.image.split("/").pop()}`), i.slug);
    assert.ok(/utm_source=threads/.test(threadsPost(i).reply || threadsPost(i).text) || !/oiyo\.net/.test(i.reply + i.text), `UTM ${i.slug}`);
  }
});

test("인스타: 2시간 넘게 밀린 편만 알리고, 같은 글이 이미 있으면 찾아낸다", async () => {
  const { overdueInstagram, findPosted, instagramCaption } = await load();
  const noon = { ...item, times: { instagram: "12:00" } };
  const slugs = (at: string, st = {}) => overdueInstagram({ items: [noon] }, st, new Date(at)).map((i: any) => i.slug);
  assert.deepEqual(slugs("2027-01-05T04:59:00Z"), []);
  assert.deepEqual(slugs("2027-01-05T05:00:00Z"), ["x"]);
  assert.deepEqual(slugs("2027-01-05T05:00:00Z", { instagram: { "x@oiyo": { id: "1" } } }), []);
  const cap = instagramCaption(item);
  const media = [{ id: "9", caption: instagramCaption({ ...item, slug: "other" }) }, { id: "7", caption: `${cap.replace(/\n\n/g, "\n")} ` }];
  assert.equal(findPosted(cap, media)?.id, "7");
  assert.equal(findPosted(cap, [media[0]]), undefined);
  assert.equal(findPosted(cap, [{ id: "3" }]), undefined);
});

test("인스타: 고장 난 편은 넘어가고, 이미 게시된 편은 다시 올리지 않고 기록만 채운다", async (t) => {
  const { instagram, instagramCaption } = await load();
  const at = { instagram: "2026-12-01" };
  const bad = { ...item, slug: "bad", video: "https://e/bad.mp4", dates: at }, good = { ...item, slug: "good", dates: { instagram: "2026-12-02" } }, next = { ...item, slug: "next", dates: { instagram: "2026-12-03" } };
  process.env.T_TOKEN = "t"; process.env.T_ID = "1";
  const posts: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init?: any) => {
    if (init?.method === "POST") posts.push(url);
    if (init?.method === "HEAD") return { ok: false, status: 404 };
    return { json: async () => ({ data: [{ id: "55", caption: instagramCaption(good), timestamp: "2026-12-02T10:00:00+0000" }] }) };
  });
  const state: any = {};
  await assert.rejects(instagram({ accounts: { instagram: { oiyo: { prefix: "T" } } }, items: [bad, good, next] }, state, { dry: false }), /bad/);
  assert.equal(state.instagram["good@oiyo"].id, "55");
  assert.deepEqual(Object.keys(state.instagram), ["good@oiyo"]);
  assert.deepEqual(posts, []);
});

test("인스타 카드 뉴스: images면 사진마다 캐러셀 칸을 만들고 CAROUSEL로 묶어 게시한다", async (t) => {
  const { instagram, checkImages, instagramCaption } = await load();
  assert.throws(() => checkImages(["https://e/a.png"]), /JPEG/);
  assert.throws(() => checkImages(Array(11).fill("https://e/a.jpg")), /1~10/);
  const card = { ...item, slug: "card", video: undefined, images: ["https://e/1.jpg", "https://e/2.jpg"], igAccount: "cf", dates: { instagram: "2026-12-01" } };
  assert.match(instagramCaption(card), /utm_medium=carousel/);
  process.env.C_TOKEN = "t"; process.env.C_ID = "1";
  const bodies: string[] = [];
  let n = 0;
  t.mock.method(globalThis, "fetch", async (url: string, init?: any) => {
    if (init?.method === "HEAD") return { ok: true, status: 200 };
    if (init?.method === "POST") { bodies.push(`${url} ${init.body}`); n++; return { json: async () => ({ id: `c${n}` }) }; }
    if (String(url).includes("status_code")) return { json: async () => ({ status_code: "FINISHED" }) };
    return { json: async () => ({ data: [] }) };
  });
  const state: any = {};
  await instagram({ accounts: { instagram: { cf: { prefix: "C" } } }, items: [card] }, state, { dry: false });
  assert.equal(bodies.length, 4);
  assert.match(bodies[0], /image_url=https%3A%2F%2Fe%2F1\.jpg&is_carousel_item=true/);
  assert.match(bodies[2], /media_type=CAROUSEL&children=c1%2Cc2&caption=/);
  assert.match(bodies[3], /media_publish creation_id=c3/);
  assert.equal(state.instagram["card@cf"].id, "c4");
});

const thQueue = { accounts: { threads: { oiyo: { prefix: "TT" } } }, items: [] as any[] };
const thItem = (o = {}) => ({ slug: "th-x", text: "본문 한 줄", dates: { threads: kst(-1).date }, times: { threads: kst(-1).time }, quality: { verdict: "pass", score: 90 }, ...o });
function kst(hours: number) {
  const d = new Date(Date.now() + hours * 3600e3 + 9 * 3600e3).toISOString();
  return { date: d.slice(0, 10), time: d.slice(11, 16) };
}
const res = (body: any, status = 200) => ({ ok: status < 400, status, headers: { get: () => "https://upload" }, json: async () => body, text: async () => JSON.stringify(body), arrayBuffer: async () => new ArrayBuffer(4) });

test("스레드: 주소 조회가 끊겨도 게시 기록이 남아 다음 실행이 같은 글을 다시 올리지 않는다", async (t) => {
  t.mock.method(console, "log", () => {}); // 한글 로그가 섞이면 node 시험 실행기가 결과를 못 읽을 때가 있다
  const { threads } = await load();
  Object.assign(process.env, { TT_TOKEN: "t", TT_ID: "1", TH_FIRST_WAIT_MS: "0" });
  let published = 0;
  t.mock.method(globalThis, "fetch", async (url: string, init?: any) => {
    if (String(url).endsWith("/threads_publish")) { published++; return res({ id: "900" }); }
    if (init?.method === "POST") return res({ id: "c1" });
    if (String(url).includes("status")) return res({ status: "FINISHED" });
    if (String(url).includes("/1/threads?")) return res({ data: [] });
    throw new Error("socket hang up");
  });
  const state: any = {}, queue = { ...thQueue, items: [thItem()] };
  await threads(queue, state, { dry: false });
  assert.equal(state.threads["th-x@oiyo"].id, "900");
  await threads(queue, state, { dry: false });
  assert.equal(published, 1);
});

test("스레드: 기록이 없어도 같은 글이 이미 있으면 올리지 않고, 최근 글을 못 읽으면 멈춘다", async (t) => {
  t.mock.method(console, "log", () => {});
  const { threads } = await load();
  Object.assign(process.env, { TT_TOKEN: "t", TT_ID: "1", TH_FIRST_WAIT_MS: "0" });
  const posts: string[] = [];
  let recent: any = { data: [{ id: "77", text: "본문  한 줄\n", permalink: "https://th/77", timestamp: "2026-12-29T11:10:00+0000" }] };
  t.mock.method(globalThis, "fetch", async (url: string, init?: any) => { if (init?.method === "POST") posts.push(url); return res(recent, recent.error ? 500 : 200); });
  const state: any = {}, queue = { ...thQueue, items: [thItem()] };
  await threads(queue, state, { dry: false });
  assert.equal(state.threads["th-x@oiyo"].id, "77");
  recent = { error: { message: "down" } };
  await assert.rejects(threads(queue, {}, { dry: false }), /올리지 않음/);
  assert.deepEqual(posts, []);
});

test("유튜브: 새 판은 옛 예약을 푼 다음에만 올리고, 못 풀면 올리지 않고 알림 목록에 남긴다", async (t) => {
  t.mock.method(console, "log", () => {});
  const { youtube, stuckYoutube } = await load();
  Object.assign(process.env, { YT_CLIENT_ID: "a", YT_CLIENT_SECRET: "b", TY_REFRESH_TOKEN: "c" });
  const day = kst(72).date, publishAt = new Date(`${day}T20:00:00+09:00`).toISOString();
  const queue = { accounts: { youtube: { oiyo: { prefix: "TY", channelId: "UC" } } }, items: [{ ...item, slug: "swap", rev: 2, dates: { youtube: day }, times: { youtube: "20:00" }, quality: { verdict: "pass", score: 90 } }] };
  const run = async (putStatus: number, cur: any) => {
    const calls: string[] = [], state: any = { youtube: { "swap@oiyo": { id: "OLD", url: "https://youtu.be/OLD", publishAt } } };
    const m = t.mock.method(globalThis, "fetch", async (url: string, init?: any) => {
      const u = String(url);
      if (u.includes("oauth2")) return res({ access_token: "x" });
      if (u.includes("/channels?")) return res({ items: [{ id: "UC", snippet: { title: "OIYO" } }] });
      if (u.includes("/videos?part=status&id=OLD")) return res({ items: cur ? [{ status: cur }] : [] });
      if (u.includes("/videos?part=status")) { calls.push("withdraw"); return res({}, putStatus); }
      if (u === "https://upload") { calls.push("upload"); return res({ id: "NEW", status: { privacyStatus: "private" } }); }
      return res({});
    });
    await youtube(queue, state, { dry: false, max: 3 });
    m.mock.restore();
    return { calls, state, stuck: stuckYoutube(queue, state).map((o: any) => o.key) };
  };
  const booked = { privacyStatus: "private", publishAt };
  const ok = await run(200, booked);
  assert.deepEqual(ok.calls, ["withdraw", "upload"]);
  assert.equal(ok.state.youtube["swap@oiyo"].id, "NEW");
  assert.ok(ok.state.youtube["swap#rev1@oiyo"].withdrawnAt);
  assert.deepEqual(ok.stuck, []);
  const denied = await run(403, booked);
  assert.deepEqual(denied.calls, ["withdraw"]);
  assert.equal(denied.state.youtube["swap@oiyo"].id, "OLD");
  assert.deepEqual(denied.stuck, ["swap@oiyo"]);
  // 스튜디오에서 손으로 내린 뒤: 권한이 없어도 새 판을 올린다
  assert.deepEqual((await run(403, { privacyStatus: "private" })).calls, ["upload"]);
  // 이미 공개된 편은 바꾸지 않는다
  assert.deepEqual((await run(200, { privacyStatus: "public" })).calls, []);
});

test("게시 기록: 못 받거나 깨졌거나 비어 있으면 실패로 멈추고, 있으면 그대로 푼다", () => {
  const dir = mkdtempSync(join(tmpdir(), "state-")), script = join(process.cwd(), "scripts/load-social-state.sh");
  const git = (cwd: string, ...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd, stdio: "pipe" });
  const origin = join(dir, "origin"), work = join(dir, "work"), out = join(dir, "out");
  execFileSync("git", ["init", "-q", "-b", "social-direct-log", origin]);
  execFileSync("git", ["init", "-q", work]);
  git(work, "remote", "add", "origin", origin);
  const run = () => spawnSync("bash", [script, out], { cwd: work, encoding: "utf8", env: { ...process.env, RETRY_SECONDS: "0" } });
  const save = (text: string) => { writeFileSync(join(origin, "state.json"), text); git(origin, "add", "-A"); git(origin, "commit", "-qm", "s"); };
  assert.notEqual(run().status, 0); // 브랜치 없음
  for (const bad of ["{", "{}"]) { save(bad); assert.notEqual(run().status, 0, bad); }
  const good = '{"youtube":{"a@oiyo":{"id":"1"}},"instagram":{"b@oiyo":{"id":"2"}}}';
  save(good);
  assert.equal(run().status, 0);
  assert.equal(readFileSync(join(out, "state.json"), "utf8"), good);
  // 기록 파일 없이 스크립트를 바로 불러도 올리지 않는다
  const r = spawnSync("node", ["scripts/social-direct.mjs", "threads", "--state", join(dir, "none.json")], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /게시 기록이 없어/);
  // 워크플로: 기록을 읽은 실행만 올리고 저장한다
  const yml = readFileSync(".github/workflows/social-direct.yml", "utf8");
  for (const m of yml.matchAll(/^ {8}if: (.*(?:always|cancelled)\(\).*)$/gm)) assert.match(m[1], /steps\.load\.outcome == 'success'/);
});
