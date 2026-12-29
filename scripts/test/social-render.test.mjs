import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { aiWowScenes, cardHtml, captureFrames, PROFILES, shortVideoArgs } from '../lib/social-render.mjs';
import { cardHtml as oldCardHtml } from '../threads-cards.mjs';
const fixture = (name) => readFileSync(new URL(`./fixtures/social-render/${name}`, import.meta.url), 'utf8');
const { card, options, src } = JSON.parse(fixture('input.json'));
const tl = { durs: [1, 1, 1], starts: [0, 0.8, 1.6], fade: 0.2, length: 2.6 };

test('기존 카드 HTML과 공개 import가 그대로예요', () => {
  assert.equal(oldCardHtml, cardHtml);
  assert.equal(cardHtml(card, options), fixture('card.html'));
  assert.equal(cardHtml({ ...card, dense: true }, { ...options, large: true, section: '꼭 챙기세요', brand: '꼭 챙기세요 · OIYO' }), fixture('card-large.html'));
  assert.ok(cardHtml({ ...card, title: '<새 & 제목>' }, options).includes('&lt;새 &amp; 제목&gt;'));
});
test('기존 쇼츠 표지·본문·끝 화면이 그대로예요', () => {
  const pages = aiWowScenes(src);
  assert.equal(pages.length, 3);
  pages.forEach((html, i) => assert.equal(html, fixture(`short-${i}.html`)));
  assert.ok(pages.every((html) => !html.includes('AI 창작')));
});
test('기존 소리·전환·길이·인코딩 인자가 그대로예요', () => {
  for (const voiced of [false, true]) {
    const args = shortVideoArgs({ pngs: ['s0.png', 's1.png', 's2.png'], tl, voice: voiced ? { wav: 'voice.wav' } : null, wav: 'music.wav', mp4: 'out.mp4' });
    assert.deepEqual(args, JSON.parse(fixture(`args-${voiced ? 'voice' : 'music'}.json`)));
  }
  assert.throws(() => shortVideoArgs({ pngs: [], tl }), /장면 수/);
  assert.throws(() => shortVideoArgs({ pngs: ['a', 'b', 'c'], tl: { ...tl, length: NaN } }), /장면 길이/);
});
test('파일 장면과 카드 모두 글꼴 뒤에 찍고 실패해도 브라우저를 닫아요', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'social-lifecycle-'));
  try {
    for (const fail of ['newPage', 'setContent', 'goto', 'evaluate', 'screenshot', null]) {
      const calls = [];
      const page = Object.fromEntries(['setContent', 'goto', 'evaluate', 'screenshot'].map((method) => [method, async () => { calls.push(method); if (fail === method) throw Error(method); }]));
      const chromium = { launch: async () => ({
        newPage: async (opts) => { assert.equal(opts.deviceScaleFactor, 1); if (fail === 'newPage') throw Error(fail); return page; },
        close: async () => calls.push('close'),
      }) };
      const frames = [{ html: '<b>카드</b>', path: join(dir, 'card.png') }, { html: '<b>쇼츠</b>', file: join(dir, 'short.html'), path: join(dir, 'short.png') }];
      const run = captureFrames(frames, { profile: PROFILES.threads, chromium });
      if (fail) await assert.rejects(run, new RegExp(fail));
      else { assert.deepEqual(await run, frames.map((f) => f.path)); assert.deepEqual(calls, ['setContent', 'evaluate', 'screenshot', 'goto', 'evaluate', 'screenshot', 'close']); }
      assert.equal(calls.at(-1), 'close');
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('한 명령의 도움말과 잘못된 종류는 렌더 전에 처리해요', () => {
  assert.match(execFileSync(process.execPath, ['scripts/render-social.mjs', '--help'], { encoding: 'utf8' }), /threads\|ai-wow/);
  assert.throws(() => execFileSync(process.execPath, ['scripts/render-social.mjs', 'other'], { stdio: 'pipe' }), /Command failed/);
});

test('옛 쇼츠 명령과 한 명령에서 주간 호·출시 특집의 낭독 계획이 같아요', () => {
  const dir = mkdtempSync(join(tmpdir(), 'social-cli-'));
  try {
    for (const source of [['--week', '2026-W52'], ['--launch', 'gpt-6-3-astra']]) {
      const plans = [];
      for (const [i, command] of [['scripts/render-ai-wow-short.mjs'], ['scripts/render-social.mjs', 'ai-wow']].entries()) {
        const plan = join(dir, `plan-${i}.json`);
        execFileSync(process.execPath, [...command, ...source, '--out', dir, '--plan-only', plan], { stdio: 'pipe' });
        plans.push(JSON.parse(readFileSync(plan, 'utf8')));
      }
      assert.deepEqual(plans[0], plans[1]);
      assert.equal(plans[0].kind, 'ai-wow');
      // 기존 시간표는 항목 길이를 0.1초로 반올림해 7개일 때 57.7초가 된다.
      assert.equal(plans[0].length, 57.7);
      assert.equal(plans[0].lines.length, 9);
      assert.ok(plans[0].lines.every((line) => line.text && line.shown && line.max > 0));
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
