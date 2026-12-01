// 사연먼저읽을게요 화면: segments.json → 문장마다 1920x1080 PNG + 썸네일 + ffmpeg concat 목록.
//   NODE_PATH=$(npm root -g) node frames.mjs <out/ep001>
// 어르신 기준: 자막 72px 굵은 고딕, 진한 갈색 on 한지색(대비 12:1 이상), 한 화면 한 문장.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright'); // ESM은 NODE_PATH를 안 봐서 require로

const dir = process.argv[2];
const data = JSON.parse(fs.readFileSync(path.join(dir, 'segments.json'), 'utf8'));
const fd = path.join(dir, 'frames');
fs.mkdirSync(fd, { recursive: true });
const title = data.meta.title || '';
const series = data.meta.series || '사연먼저읽을게요';


// 썸네일 오른쪽 소품 그림. 대본 앞머리 prop: 값으로 고른다 (없으면 그림 없음).
const S = (inner) => `<svg class="book" width="520" height="620" viewBox="0 0 520 620">${inner}</svg>`;
const SERIF = "font-family='Noto Serif KR' font-weight='900'";
const PROPS = {
  passbook: S(`<rect x="10" y="10" width="500" height="600" rx="28" fill="#2F5D50" stroke="#1E3D34" stroke-width="10"/><rect x="40" y="40" width="440" height="540" rx="18" fill="none" stroke="#C9B27A" stroke-width="4" stroke-dasharray="14 10"/><text x="260" y="200" text-anchor="middle" ${SERIF} font-size="84" fill="#E9D9A6">통 장</text><text x="260" y="300" text-anchor="middle" ${SERIF} font-size="40" fill="#C9B27A">우체국 예금</text><text x="260" y="470" text-anchor="middle" ${SERIF} font-size="44" fill="#E9D9A6">1985 · 정순</text>`),
  phone: S(`<rect x="110" y="20" width="300" height="580" rx="44" fill="#2B2B2E" stroke="#111" stroke-width="10"/><rect x="132" y="70" width="256" height="470" rx="14" fill="#DCE6EE"/><path d="M300 90 L250 210 L320 260 L240 420 M250 210 L170 250 M320 260 L380 330" stroke="#7A8794" stroke-width="5" fill="none"/><rect x="150" y="300" width="220" height="110" rx="20" fill="#FFF" stroke="#B23A2B" stroke-width="6"/><text x="260" y="372" text-anchor="middle" ${SERIF} font-size="50" fill="#B23A2B">급해요</text><circle cx="260" cy="570" r="12" fill="#555"/>`),
  letters: S(`<g transform="rotate(-8 260 310)"><rect x="40" y="150" width="440" height="290" rx="12" fill="#F7F1E3" stroke="#9C8A6A" stroke-width="5"/><path d="M40 150 h440" stroke="#B23A2B" stroke-width="16" stroke-dasharray="30 22"/><path d="M40 440 h440" stroke="#2F4E8A" stroke-width="16" stroke-dasharray="30 22"/></g><rect x="60" y="210" width="420" height="290" rx="12" fill="#FBF6EA" stroke="#9C8A6A" stroke-width="5"/><path d="M60 210 L270 380 L480 210" stroke="#9C8A6A" stroke-width="5" fill="none"/><path d="M60 214 h420" stroke="#B23A2B" stroke-width="14" stroke-dasharray="28 20"/><text x="270" y="470" text-anchor="middle" ${SERIF} font-size="44" fill="#2F4E8A">순애에게</text><rect x="390" y="240" width="62" height="74" fill="#E7C46A" stroke="#9C8A6A" stroke-width="3"/>`),
  door: S(`<rect x="90" y="10" width="340" height="600" rx="10" fill="#8A6E54" stroke="#5A4634" stroke-width="10"/><rect x="130" y="60" width="260" height="210" rx="6" fill="none" stroke="#5A4634" stroke-width="6"/><rect x="130" y="320" width="260" height="240" rx="6" fill="none" stroke="#5A4634" stroke-width="6"/><circle cx="260" cy="130" r="16" fill="#333" stroke="#C9B27A" stroke-width="5"/><rect x="360" y="290" width="40" height="70" rx="10" fill="#C9B27A"/><text x="260" y="230" text-anchor="middle" ${SERIF} font-size="56" fill="#F4E7D0">403</text><text x="40" y="120" ${SERIF} font-size="64" fill="#B23A2B" transform="rotate(-12 60 110)">쾅!</text><text x="400" y="480" ${SERIF} font-size="64" fill="#B23A2B" transform="rotate(10 430 470)">쾅!</text>`),
  ring: S(`<rect x="70" y="300" width="380" height="260" rx="24" fill="#7A2E22" stroke="#4E1B13" stroke-width="10"/><rect x="70" y="140" width="380" height="170" rx="24" fill="#93392A" stroke="#4E1B13" stroke-width="10" transform="rotate(-14 70 300)"/><ellipse cx="260" cy="400" rx="120" ry="70" fill="#5A1F16"/><ellipse cx="260" cy="380" rx="92" ry="88" fill="none" stroke="#E2B64A" stroke-width="28"/><ellipse cx="260" cy="380" rx="92" ry="88" fill="none" stroke="#F6DA86" stroke-width="8"/>`),
  drawing: S(`<rect x="30" y="60" width="460" height="500" rx="6" fill="#FFFDF6" stroke="#CFC4AE" stroke-width="5" transform="rotate(4 260 310)"/><path d="M90 200 q40 -40 80 0 q40 -40 80 0" stroke="#2F4E8A" stroke-width="8" fill="none"/><circle cx="170" cy="330" r="34" fill="none" stroke="#2B1D12" stroke-width="7"/><path d="M170 364 v90 M170 390 l-40 30 M170 390 l40 -40 M170 454 l-30 50 M170 454 l30 50" stroke="#2B1D12" stroke-width="7" fill="none"/><rect x="135" y="380" width="70" height="70" fill="#F2C230" opacity=".85"/><path d="M210 350 v-110 l70 25 l-70 25" stroke="#B23A2B" stroke-width="7" fill="#E05A44"/><circle cx="350" cy="380" r="24" fill="none" stroke="#2B1D12" stroke-width="7"/><path d="M350 404 v60 M350 420 l-30 20 M350 420 l30 20 M350 464 l-22 36 M350 464 l22 36" stroke="#2B1D12" stroke-width="7" fill="none"/><path d="M300 330 q50 -60 100 0 z" fill="#4A8BC9" stroke="#2F4E8A" stroke-width="5"/>`),
};
const PROP = PROPS[data.meta.prop] || '';

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;800&family=Noto+Serif+KR:wght@700;900&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1920px;height:1080px;overflow:hidden;font-family:'Noto Sans KR',sans-serif;color:#2B1D12;
 background:radial-gradient(ellipse at 50% 45%,#FBF4E6 0%,#F1E4CC 70%,#E6D3B1 100%)}
.awning{position:absolute;top:0;left:0;right:0;height:64px;
 background:repeating-linear-gradient(90deg,#B23A2B 0 96px,#F6EEDF 96px 192px);
 -webkit-mask:radial-gradient(48px 26px at 48px 64px,#0000 98%,#000) 0 0/96px 100%;}
.seal{position:absolute;top:104px;left:96px;width:132px;height:132px;border:6px solid #B23A2B;border-radius:22px;
 color:#B23A2B;font:900 40px/1.05 'Noto Serif KR',serif;display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-4deg)}
.chap{position:absolute;top:128px;left:262px;right:96px;font:700 46px/1.3 'Noto Serif KR',serif;color:#6B4A2F}
.line{position:absolute;left:150px;right:150px;top:300px;bottom:190px;display:flex;align-items:center;justify-content:center;
 text-align:center;font-weight:800;font-size:76px;line-height:1.45;word-break:keep-all;letter-spacing:-0.5px}
.line.big{font:900 110px/1.3 'Noto Serif KR',serif;color:#7A2E22}
.foot{position:absolute;left:96px;right:96px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-size:30px;color:#6B4A2F;font-weight:500}
.bar{position:absolute;left:0;bottom:0;height:14px;background:#B23A2B}
.thumb .line{display:block;text-align:left;left:110px;right:760px;top:300px;font-size:104px;line-height:1.3;color:#2B1D12}
.book{display:none}.thumb .book{display:block;position:absolute;right:150px;top:280px;transform:rotate(6deg)}
.thumb .line em{font-style:normal;color:#B23A2B}
</style></head><body>
<div class="awning"></div><div class="seal">사연<br>먼저</div>
<div class="chap" id="c"></div><div class="line" id="l"></div>
${PROP}<div class="foot"><span>${series} · 창작 이야기</span><span>목소리: AI 음성</span></div><div class="bar" id="b"></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const total = data.total_sec;
const list = [];
let n = 0;
for (const s of data.segments) {
  const big = s.kind === 'chapter';
  await page.evaluate(({ s, big, pct }) => {
    document.getElementById('c').textContent = big ? '' : s.chapter;
    const l = document.getElementById('l');
    l.className = big ? 'line big' : 'line';
    l.textContent = s.text;
    document.getElementById('b').style.width = pct + '%';
  }, { s, big, pct: (100 * (s.start + s.dur)) / total });
  const f = `f${String(n++).padStart(3, '0')}.png`;
  await page.screenshot({ path: path.join(fd, f) });
  list.push(`file 'frames/${f}'\nduration ${s.dur.toFixed(3)}`);
}
// 마지막 2초 여백 + concat 규칙상 마지막 파일 한 번 더
const last = `frames/f${String(n - 1).padStart(3, '0')}.png`;
list.push(`file '${last}'\nduration 2.000`, `file '${last}'`);
fs.writeFileSync(path.join(dir, 'frames.txt'), list.join('\n') + '\n');

// 썸네일 1280x720 (1920 화면을 0.667배)
const tp = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 / 3 });
await tp.setContent(html.replace('<body>', '<body class="thumb">'), { waitUntil: 'networkidle' });
await tp.evaluate(() => document.fonts.ready);
const hook = data.meta.thumb || '칠순 잔칫날<br>며느리가 내민<br><em>낡은 통장</em><br><em>한 권</em>';
await tp.evaluate((h) => { document.getElementById('l').innerHTML = h; document.getElementById('c').textContent = ''; }, hook);
await tp.screenshot({ path: path.join(dir, 'thumbnail.png') });
await browser.close();
console.log(JSON.stringify({ frames: n, total }));
