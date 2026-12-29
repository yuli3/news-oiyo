#!/usr/bin/env node
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function main(args = process.argv.slice(2)) {
  const [kind, ...options] = args;
  if (kind === '--help' || !kind) {
    console.log('npm run social:render -- <threads|ai-wow> [기존 명령의 옵션]\nthreads: 스레드 카드, ai-wow: AI 위클리·출시 특집 쇼츠');
    return;
  }
  const renderers = { threads: './threads-cards.mjs', 'ai-wow': './render-ai-wow-short.mjs' };
  if (!Object.hasOwn(renderers, kind)) throw new Error(`알 수 없는 종류예요: ${kind}`);
  // 기존 voice-relay도 process.argv에서 옵션을 읽으므로 같은 인자 목록을 넘긴다.
  const saved = process.argv;
  try {
    process.argv = [saved[0], saved[1], ...options];
    await (await import(renderers[kind])).main();
  } finally {
    process.argv = saved;
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message || e); process.exitCode = 1; });
