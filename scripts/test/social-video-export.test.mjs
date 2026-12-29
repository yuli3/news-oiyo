import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { compareVideoExport } from './lib/social-video-comparison.mjs';

test('기존 전환·줌·소리 설정으로 내보낸 모든 영상/소리 프레임이 같아요', { timeout: 240_000 }, () => {
  const out = mkdtempSync(join(tmpdir(), 'social-video-'));
  try {
    for (const [i, color] of ['red', 'green', 'blue'].entries()) execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=${color}:s=1080x1920`, '-frames:v', '1', join(out, `s${i}.png`)]);
    compareVideoExport(out);
  } finally { rmSync(out, { recursive: true, force: true }); }
});
