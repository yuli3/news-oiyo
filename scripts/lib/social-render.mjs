// 기존 카드·쇼츠의 모양과 내보내기 설정을 함께 관리한다. 예약된 출력과 같아야 하므로 프로필별 값을 보존한다.
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { CATEGORIES, credit, host, shortItems } from "./ai-wow.mjs";

export const PROFILES = Object.freeze({
  threads: Object.freeze({ width: 1080, height: 1350, deviceScaleFactor: 1 }),
  aiWow: Object.freeze({ width: 1080, height: 1920, deviceScaleFactor: 1, fps: 30, crf: 27, musicVolume: 0.32 }),
});
const { width: W, height: H } = PROFILES.aiWow;
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const cardEsc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// 항목 card.section 이 있으면 머리줄 이름을 바꾼다(기본 「돈·혜택 한 줄」).
// large: 인스타 캐러셀용(폰에서 읽히게 표 글씨 40px 이상, 작은 글씨 30px 이상). section·brand: 머리줄·꼬리 이름.
export function cardHtml(card, { asof, fonts, large = false, section = "돈·혜택 한 줄", brand = "OIYO" } = {}) {
  // setContent 페이지는 file:// 글꼴을 못 읽어 data: 주소로 넣는다.
  const face = (w, f) => fonts && existsSync(`${fonts}/${f}`) ? `@font-face{font-family:Pretendard;font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(`${fonts}/${f}`).toString("base64")}) format("woff2")}` : "";
  const rows = card.rows.map(([a, b, c]) => `<tr><td class="a">${cardEsc(a)}</td><td class="b">${cardEsc(b)}</td><td class="c${(String(c).match(/[가-힣]/g) || []).length >= 4 ? " long" : ""}">${cardEsc(c)}</td></tr>`).join("");
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@700&display=swap" rel="stylesheet">
<style>${face(400, "Pretendard-Regular.woff2")}${face(600, "Pretendard-SemiBold.woff2")}${face(700, "Pretendard-Bold.woff2")}
*{margin:0;box-sizing:border-box}
html,body{width:1080px;height:1350px}
body{background:#e9ecea;font-family:Pretendard,"Apple SD Gothic Neo",sans-serif;color:#1d2321}
.page{position:absolute;left:62px;top:0;width:956px;height:1350px;background:#edf6f3;padding:84px 74px 150px 106px;display:flex;flex-direction:column}
.page:before{content:"";position:absolute;left:0;top:0;bottom:0;width:28px;background:#11695c}
.k{font-size:24px;font-weight:700;color:#d9452b;letter-spacing:.02em}
h1{font-family:"Gowun Batang",serif;font-weight:700;font-size:64px;line-height:1.2;margin-top:22px;word-break:keep-all}
.meta{display:flex;justify-content:space-between;align-items:baseline;margin-top:58px;padding-bottom:20px;border-bottom:4px solid #1d2321}
.meta b{font-size:30px}.meta span{font-size:24px;color:#6b7570}
table{width:100%;border-collapse:collapse}
td{padding:44px 0;border-bottom:1px solid #cfdcd7;vertical-align:baseline}
table.dense td{padding:16px 0}
table.dense td.b{font-size:28px}
table.dense td.c{font-size:28px}
table.dense td.c.long{font-size:24px}
td.a{font-size:24px;color:#6b7570;width:150px;white-space:nowrap}
td.b{font-size:32px;font-weight:600;word-break:keep-all;padding-right:16px}
td.c{font-size:34px;font-weight:700;text-align:right;white-space:nowrap}
td.c.long{font-size:26px;font-weight:600;color:#38423e}
.big{display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto}
.big span{font-size:24px;color:#4f5a55;max-width:340px;word-break:keep-all;padding-bottom:18px}
.big b{font-family:"Gowun Batang",serif;font-size:120px;line-height:1;color:#11695c;white-space:nowrap}
.big b.s{font-size:92px}
.big span{flex:1;margin-right:24px}
.foot{position:absolute;left:106px;right:74px;bottom:44px;border-top:1px solid #cfdcd7;padding-top:22px;display:flex;justify-content:space-between;font-size:22px;color:#6b7570}
${large ? `.k{font-size:34px}h1{font-size:68px}.meta{margin-top:40px}.meta b{font-size:36px}.meta span{font-size:30px}
td{padding:46px 0}td.a{font-size:34px;width:170px}td.b{font-size:42px}td.c{font-size:44px}td.c.long{font-size:40px}
table.dense td{padding:32px 0}table.dense td.a{font-size:34px;width:96px}table.dense td.b{font-size:42px}table.dense td.c{font-size:42px}table.dense td.c.long{font-size:40px}
.big span{font-size:32px;max-width:420px}.big b{font-size:116px}.big b.s{font-size:88px}.foot{font-size:30px;bottom:40px}` : ""}
</style></head><body><div class="page">
<div class="k">${cardEsc(card.kicker)}</div><h1>${cardEsc(card.title)}</h1>
<div class="meta"><b>${cardEsc(section)}</b><span>기준일 ${cardEsc(asof)}</span></div>
<table class="${card.dense ? "dense" : ""}">${rows}</table>
<div class="big"><span>${cardEsc(card.bigLabel || "")}</span><b class="${String(card.big).length > 6 ? "s" : ""}">${cardEsc(card.big)}</b></div>
<div class="foot"><span>출처 ${cardEsc(card.src)}</span><span>${cardEsc(brand)}</span></div>
</div></body></html>`;
}


const css = `*{margin:0;box-sizing:border-box;word-break:keep-all;overflow-wrap:anywhere}
body{width:${W}px;height:${H}px;overflow:hidden;color:#f6f4fb;position:relative;
font-family:"Noto Sans CJK KR","Noto Sans KR","Apple SD Gothic Neo",sans-serif;
background:radial-gradient(circle at 18% 10%,color-mix(in srgb,var(--a) 35%,transparent),transparent 52%),radial-gradient(circle at 90% 88%,#5b3fa055,transparent 50%),#120f1f}
.top{position:absolute;top:120px;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center;font-size:38px;font-weight:700}
.brand{color:var(--a)}.count{background:#ffffff1a;border-radius:40px;padding:10px 28px}
.bar{position:absolute;top:196px;left:70px;right:70px;height:10px;border-radius:5px;background:#ffffff1a;overflow:hidden}
.bar i{display:block;height:100%;background:var(--a)}
.c{position:absolute;left:70px;right:70px;top:280px;bottom:320px;display:flex;flex-direction:column;justify-content:center;gap:36px}
.row{display:flex;align-items:center;gap:22px}
.no{font-size:150px;font-weight:900;line-height:1;color:var(--a)}
.cat{font-size:40px;font-weight:700;padding:14px 30px;border-radius:16px;background:var(--a);color:#120f1f}
.kr{font-size:36px;font-weight:700;border:3px solid #fff8;border-radius:40px;padding:8px 24px}
h1{font-weight:800;line-height:1.3;text-shadow:0 4px 24px #0009}
.by{font-size:46px;font-weight:700;color:var(--a)}
.how{font-size:40px;line-height:1.5;opacity:.85}
.foot{position:absolute;bottom:170px;left:70px;right:70px;font-size:34px;opacity:.72;display:flex;justify-content:space-between;gap:20px}
.center{text-align:center;align-items:center}
.big{font-size:124px;font-weight:900;line-height:1.15}
.sub{font-size:56px;font-weight:700;line-height:1.35}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:18px}.chips b{font-size:36px;font-weight:600;background:#ffffff1a;border-radius:40px;padding:12px 28px}
.url{font-size:50px;font-weight:800;background:var(--a);color:#120f1f;border-radius:22px;padding:26px 40px}
.note{font-size:34px;line-height:1.5;opacity:.75;text-align:center}`;

const hsize = (s) => (s.length <= 24 ? 88 : s.length <= 36 ? 76 : s.length <= 50 ? 66 : 58);
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).replace(/[\s,.]+$/, "")}…` : s);
const page = (accent, body) => `<!doctype html><meta charset=utf-8><style>${css}</style><body style="--a:${accent}">${body}</body>`;
const BRAND = "#f5a3c7";

export function aiWowScenes(src) {
  const { issue } = src;
  const items = shortItems(issue);
  const cats = [...new Set(items.map((it) => CATEGORIES[it.category].label))];
  const out = [page(BRAND, `<div class=top><span class=brand>${esc(src.kicker)}</span><span class=count>${esc(src.badge)}</span></div>
<div class="c center">${src.intro}
<div class=chips>${cats.map((c) => `<b>${esc(c)}</b>`).join("")}</div></div>
<div class=foot><span>만든 사람·원문 링크는 설명란</span><span>60초</span></div>`)];
  items.forEach((it, i) => {
    const c = CATEGORIES[it.category];
    out.push(page(c.color, `<div class=top><span class=brand>${esc(src.head)}</span><span class=count>${i + 1} / ${items.length}</span></div>
<div class=bar><i style="width:${((i + 1) / items.length) * 100}%"></i></div>
<div class=c><div class=row><span class=no>${i + 1}</span><span class=cat>${esc(c.label)}</span>${it.kr ? "<span class=kr>한국</span>" : ""}</div>
<h1 style="font-size:${hsize(it.title)}px">${esc(it.title)}</h1>
<div class=by>${esc(credit(it))}</div>
<div class=how>${esc(clip(it.how, 90))}</div></div>
<div class=foot><span>원문 · ${esc(it.via ? it.via : host(it.url))}</span><span>${esc(it.date.slice(5).replace("-", "."))}</span></div>`));
  });
  out.push(page(BRAND, `<div class="c center"><div class=sub>${src.outroHead}</div>
<div class=big style="font-size:100px">${src.outroBig}</div><div class=url>${esc(src.outroUrl)}</div>
<div class=note>영상 속 화면은 OIYO가 만든 글자 카드예요.<br>원작 영상·이미지는 쓰지 않았어요.<br>숫자는 게시자 주장이에요.</div></div>`));
  return out;
}


/** 파일 장면은 기존 file:// 경로를, 카드는 기존 setContent 경로를 유지해 글꼴 해석이 바뀌지 않게 한다. */
export async function captureFrames(frames, { profile, waitUntil = 'load', chromium = createRequire(import.meta.url)('playwright').chromium } = {}) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: profile.width, height: profile.height }, deviceScaleFactor: profile.deviceScaleFactor });
    for (const frame of frames) {
      if (frame.file) {
        writeFileSync(frame.file, frame.html);
        await page.goto('file://' + frame.file);
      } else {
        await page.setContent(frame.html, { waitUntil });
      }
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: frame.path });
    }
    return frames.map((frame) => frame.path);
  } finally {
    // 글꼴·스크린샷 실패 뒤에도 브라우저가 남아 다음 예약 작업의 메모리를 차지하지 않게 한다.
    await browser.close();
  }
}

export function shortVideoArgs({ pngs, tl, voice, wav, mp4, profile = PROFILES.aiWow }) {
  if (pngs.length < 2 || pngs.length !== tl.durs.length || pngs.length !== tl.starts.length) throw new Error('장면 수와 시간표가 맞아야 해요.');
  if (![tl.length, tl.fade, ...tl.durs].every((n) => Number.isFinite(n) && n > 0) || !tl.starts.every((n) => Number.isFinite(n) && n >= 0)) throw new Error('장면 길이와 시작 시간을 확인해 주세요.');
  const { width: W, height: H, fps } = profile;
  const zoom = (i, d) => `[${i}:v]scale=${Math.round(W * 1.5)}:${Math.round(H * 1.5)},zoompan=z='min(zoom+0.0004,1.04)':d=${Math.round(d * fps)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${fps},setsar=1,format=yuv420p[v${i}]`;
  const parts = tl.durs.map((d, i) => zoom(i, d));
  let last = 'v0';
  for (let i = 1; i < tl.durs.length; i++) {
    const label = i === tl.durs.length - 1 ? 'v' : `x${i}`;
    parts.push(`[${last}][v${i}]xfade=transition=fade:duration=${tl.fade}:offset=${tl.starts[i]}[${label}]`);
    last = label;
  }
  return ['-v', 'error', '-y',
    ...pngs.flatMap((p, i) => ['-loop', '1', '-t', String(tl.durs[i]), '-i', p]),
    '-i', wav, ...(voice ? ['-i', voice.wav] : []),
    '-filter_complex', [...parts, voice
      ? `[${pngs.length}:a]volume=${profile.musicVolume}[m];[${pngs.length + 1}:a]aresample=44100,volume=1.0[n];[m][n]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]`
      : `[${pngs.length}:a]anull[a]`].join(';'),
    '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(profile.crf), '-r', String(fps), '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '96k', '-t', String(tl.length), '-movflags', '+faststart', mp4];
}

export function renderShortVideo({ root, tmp, pngs, tl, voice, seed, mp4 }) {
  const wav = join(tmp, 'music.wav');
  const args = shortVideoArgs({ pngs, tl, voice, wav, mp4 });
  // 화면 이관과 소리 변경이 섞이지 않도록 기존 합성곡을 그대로 쓴다.
  execFileSync('python3', [join(root, 'scripts/econ-shorts/music.py'), wav, String(tl.length), tl.starts.slice(1).map(String).join(','), String(seed)]);
  execFileSync('ffmpeg', args);
}
