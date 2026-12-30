#!/usr/bin/env node
// 주간 정리 → 주간 메일 검토 초안 (2026-12-30).
//   npm run brief:mail -- --week-end 2026-12-27                       # 화면에
//   npm run brief:mail -- --week-end 2026-12-27 --out <brain>/drafts/mailing/   # 파일로 (이미 있으면 거부)
// 발송은 그대로 render-mailing-digest.mjs --draft=... --confirm=... --send 이고, 검토(checked-*)가 끝난 초안만 나간다.
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { isSunday } from "./lib/briefing.mjs";
import { mailIdFor, weeklyToMailDraft } from "./lib/briefing-mail.mjs";

const argv = process.argv.slice(2);
const value = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const end = value("week-end");
if (!end || !isSunday(end)) {
  console.error("--week-end YYYY-MM-DD(일요일)을 주세요.");
  process.exit(2);
}
const file = resolve(`src/data/briefing/weekly/${end}.json`);
if (!existsSync(file)) {
  console.error(`주간 정리가 아직 없어요: ${file} (먼저 npm run brief:draft -- --week-end ${end})`);
  process.exit(2);
}
const md = weeklyToMailDraft(JSON.parse(readFileSync(file, "utf8")), {
  issueNo: value("issue-no") || "",
  today: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10),
});
let out = value("out");
if (!out) {
  process.stdout.write(md);
  process.exit(0);
}
if (existsSync(out) && statSync(out).isDirectory()) out = join(out, `${mailIdFor(end).id}.md`);
if (existsSync(out)) {
  console.error(`이미 있어요, 덮어쓰지 않았어요: ${out}`);
  process.exit(2);
}
writeFileSync(out, md);
console.error(`썼어요: ${out} (review_status: needs-review)`);
