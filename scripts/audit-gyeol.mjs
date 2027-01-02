#!/usr/bin/env node
// 최소 글자 크기 기계 검사. 색·글꼴 규칙은 scripts/audit-brand-theme.mjs (company-brain design/apple-design-system.md).
// 세운 2026-12-21 "뉴스에도 전면 적용". 규칙 문장보다 검사로 막는다 (company-brain AGENTS.md 2절).
// 글자 최소 13px: src 의 font-size 선언이 13px(0.8125rem) 미만이면 실패.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src");
const EXT = new Set([".astro", ".css", ".ts", ".tsx", ".mjs", ".js"]);
const SKIP = [/^src\/data\//];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (EXT.has(extname(p))) yield p;
  }
}

const SMALL = /font-size:\s*(\d*\.?\d+)(px|rem)\b|fontSize:\s*['"](\d*\.?\d+)(px|rem)['"]/g;
const problems = [];
for (const file of walk(SRC)) {
  const rel = relative(ROOT, file);
  if (SKIP.some((re) => re.test(rel))) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const m of line.matchAll(SMALL)) {
      const n = parseFloat(m[1] ?? m[3]);
      const unit = m[2] ?? m[4];
      const px = unit === "rem" ? n * 16 : n;
      if (px < 13) problems.push(`${rel}:${i + 1}  ${m[0]}`);
    }
  });
}

if (problems.length) {
  console.error(`FAIL 최소 글자 크기: 13px 미만 글씨 ${problems.length}곳 ("글자 최소 13px")`);
  for (const p of problems.slice(0, 40)) console.error("  " + p);
  process.exit(1);
}
console.log("PASS 최소 글자 크기: 13px 미만 font-size 선언 0곳");
