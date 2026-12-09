#!/usr/bin/env node
// 「OIYO 테크픽」 렌더 직전에 저장소 사실(별 수·라이선스·언어)을 GitHub API 로 다시 읽어 편 JSON 에 넣는다 (2026-12-01).
// 편을 쓰는 세션은 클라우드에서 남의 저장소 API 를 못 부를 때가 있어서, 숫자의 최종 확인은 Actions 가 한다.
// 저장소가 없거나(404) 보관(archived)됐으면 실패해서 렌더를 멈춘다. 결과는 러너 안에서만 쓰고 커밋하지 않는다.
//
//   GH_TOKEN=… node scripts/refresh-tech-pick-facts.mjs [--id 2026-12-01-superpowers]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };

/** API 응답을 편의 repo 칸에 합친다(순수 함수, 테스트용). */
export function mergeFacts(repo, api, today) {
  if (api.archived) throw new Error(`${repo.fullName}: 보관된 저장소`);
  return { ...repo, fullName: api.full_name || repo.fullName, stars: api.stargazers_count, license: api.license?.spdx_id && api.license.spdx_id !== "NOASSERTION" ? api.license.spdx_id : "", language: api.language || "", checkedAt: today };
}

async function main() {
  const dir = join(root, "src/data/tech-picks");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const file = arg("--id") ? `${arg("--id")}.json` : files.at(-1);
  const path = join(dir, file);
  const ep = JSON.parse(readFileSync(path, "utf8"));
  if (!ep.repo) { console.log(`${ep.id}: 저장소 편이 아님(${ep.kind}), 사실 갱신 건너뜀`); return; }
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "oiyo-tech-picks" };
  if (process.env.GH_TOKEN) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${ep.repo.fullName}`, { headers });
  if (!res.ok) throw new Error(`${ep.repo.fullName}: GitHub API ${res.status}`);
  const before = ep.repo.stars;
  ep.repo = mergeFacts(ep.repo, await res.json(), new Date().toISOString().slice(0, 10));
  writeFileSync(path, JSON.stringify(ep, null, 2) + "\n");
  console.log(`${ep.repo.fullName}: 별 ${before} → ${ep.repo.stars} (${ep.repo.checkedAt})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
