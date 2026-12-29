import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { aiWowScenes, cardHtml, captureFrames, PROFILES } from '../lib/social-render.mjs';
import { compareVideoExport } from './lib/social-video-comparison.mjs';
const { chromium: installedChromium } = createRequire(import.meta.url)('playwright');
const chromium = { launch: () => installedChromium.launch(process.env.SOCIAL_RENDER_CHROMIUM_PATH ? { executablePath: process.env.SOCIAL_RENDER_CHROMIUM_PATH } : {}) };
const fixture = (name) => readFileSync(new URL(`./fixtures/social-render/${name}`, import.meta.url), 'utf8');
const input = JSON.parse(fixture('input.json'));
const kept = process.env.SOCIAL_RENDER_EVIDENCE;

// 같은 실행의 기존 HTML과 새 HTML을 찍어 OS별 글꼴 차이로 기준을 느슨하게 만들지 않는다.
test('기존 그림·375/1280 미리보기·음성 유무별 영상의 모든 프레임이 같아요', { timeout: 240_000 }, async () => {
  const out = kept ? resolve(kept) : mkdtempSync(join(tmpdir(), 'social-frames-'));
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  try {
    const old = [fixture('card.html'), fixture('card-large.html'), ...[0, 1, 2].map((i) => fixture(`short-${i}.html`))];
    const fresh = [cardHtml(input.card, input.options), cardHtml({ ...input.card, dense: true }, { ...input.options, large: true, section: '꼭 챙기세요', brand: '꼭 챙기세요 · OIYO' }), ...aiWowScenes(input.src)];
    const names = ['card', 'card-large', 'short-cover', 'short-item', 'short-end'];
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    // 외부 글꼴 응답 상태가 비교 결과를 바꾸지 않게 두 쪽 모두 로컬 글꼴로 고정한다.
    await page.route('https://**/*', (route) => route.abort());
    for (let i = 0; i < old.length; i++) {
      const profile = i < 2 ? PROFILES.threads : PROFILES.aiWow;
      await page.setViewportSize({ width: profile.width, height: profile.height });
      for (const [label, html] of [['before', old[i]], ['after', fresh[i]]]) {
        await page.setContent(html);
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(out, `${names[i]}-${label}.png`) });
      }
      assert.deepEqual(readFileSync(join(out, `${names[i]}-after.png`)), readFileSync(join(out, `${names[i]}-before.png`)), names[i]);
    }
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const name of ['card', 'short-item', 'short-end']) {
        for (const label of ['before', 'after']) {
          const png = readFileSync(join(out, `${name}-${label}.png`)).toString('base64');
          await page.setContent(`<style>body{margin:0}img{display:block;width:min(100%,480px);height:auto}</style><img src="data:image/png;base64,${png}">`);
          await page.locator('img').evaluate((img) => img.decode());
          await page.screenshot({ path: join(out, `${name}-${width}-${label}.png`), fullPage: true });
        }
        assert.deepEqual(readFileSync(join(out, `${name}-${width}-before.png`)), readFileSync(join(out, `${name}-${width}-after.png`)));
      }
    }
    // 실제 공통 캡처 경로도 file://와 setContent 양쪽을 거친다.
    const offlineChromium = { launch: async () => {
      const b = await chromium.launch();
      const newPage = b.newPage.bind(b);
      b.newPage = async (opts) => { const p = await newPage(opts); await p.route('https://**/*', (r) => r.abort()); return p; };
      return b;
    } };
    await captureFrames([{ html: fresh[0], path: join(out, 'captured-card.png') }], { profile: PROFILES.threads, waitUntil: 'networkidle', chromium: offlineChromium });
    assert.deepEqual(readFileSync(join(out, 'captured-card.png')), readFileSync(join(out, 'card-before.png')));
    await captureFrames(fresh.slice(2).map((html, i) => ({ html, file: join(out, `s${i}.html`), path: join(out, `s${i}.png`) })), { profile: PROFILES.aiWow, chromium: offlineChromium });
    for (let i = 0; i < 3; i++) assert.deepEqual(readFileSync(join(out, `s${i}.png`)), readFileSync(join(out, `${names[i + 2]}-before.png`)));
    compareVideoExport(out);
    console.log(`비교 그림과 프레임: ${out}`);
  } finally {
    await browser.close();
    if (!kept) rmSync(out, { recursive: true, force: true });
  }
});
