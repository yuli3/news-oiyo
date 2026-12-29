import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { shortVideoArgs } from '../../lib/social-render.mjs';
const fixture = (name) => readFileSync(new URL(`../fixtures/social-render/${name}`, import.meta.url), 'utf8');
export function compareVideoExport(out) {
    // 비교용 소리는 무음과 단일 신호다. 새 음악·음성 모델 없이 믹싱/인코딩 경로를 확인한다.
    for (const [file, source] of [['music.wav', 'anullsrc=r=44100:cl=mono'], ['voice.wav', 'sine=frequency=440:sample_rate=44100']]) execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', source, '-t', '2.6', file], { cwd: out });
    const tl = { durs: [1, 1, 1], starts: [0, 0.8, 1.6], fade: 0.2, length: 2.6 };
    for (const voiced of [false, true]) {
      const suffix = voiced ? 'voice' : 'music';
      const reference = JSON.parse(fixture(`args-${suffix}.json`));
      const current = shortVideoArgs({ pngs: ['s0.png', 's1.png', 's2.png'], tl, voice: voiced ? { wav: 'voice.wav' } : null, wav: 'music.wav', mp4: 'out.mp4' });
      for (const [label, args] of [['before', reference], ['after', current]]) {
        const video = `${suffix}-${label}.mp4`;
        execFileSync('ffmpeg', [...args.slice(0, -1), video], { cwd: out, timeout: 90_000 });
        const md5 = execFileSync('ffmpeg', ['-v', 'error', '-i', video, '-map', '0:v', '-map', '0:a', '-f', 'framemd5', '-'], { cwd: out, encoding: 'utf8' });
        writeFileSync(join(out, `${suffix}-${label}.framemd5`), md5);
      }
      assert.equal(readFileSync(join(out, `${suffix}-after.framemd5`), 'utf8'), readFileSync(join(out, `${suffix}-before.framemd5`), 'utf8'));
    }
}
