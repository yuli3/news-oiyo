// 「안써봄 IT」 연재 규칙 검사기 — 페이지(src/lib/ansseobom.ts)와 테스트(tests/ansseobom.test.ts)가 같이 쓴다.
// 2026-12-10 세운 규칙: 사람들의 관심사는 성능과 가격 → **모든 편에 가격 비교표 필수.**
// 형식 안내: docs/ansseobom-series.md

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const MIN_PRICE_ROWS = 3;
// 써 본 척 금지: 체험을 뜻하는 표현.
export const BANNED_PHRASES = ["써 봤더니", "써봤더니", "써보니", "써 보니", "직접 테스트", "사용해 보니", "돌려 보니", "돌려보니"];

/** 규칙 위반 목록을 돌려준다(빈 배열이면 통과). */
export function validateEpisode(ep, where = `ansseobom/${ep?.slug}`) {
  const errs = [];
  if (!DATE.test(ep.publishedAt ?? "") || !DATE.test(ep.checkedAt ?? "")) errs.push(`${where}: publishedAt/checkedAt는 YYYY-MM-DD`);
  if (!ep.priceBasis?.trim()) errs.push(`${where}: 가격 기준(priceBasis) 설명이 없음`);
  const rows = Array.isArray(ep.priceTable) ? ep.priceTable : [];
  const priced = rows.filter((r) => typeof r.usdPerMin === "number" || typeof r.lmarena?.usdPerVideo === "number");
  if (priced.length < MIN_PRICE_ROWS) errs.push(`${where}: 가격 비교표에 가격 있는 행이 ${MIN_PRICE_ROWS}개 이상 필요(연재 규칙)`);
  for (const r of rows) if (r.usdPerMin == null && !r.priceText) errs.push(`${where}: ${r.model} 가격이 비면 priceText로 이유를 적기`);
  if (!ep.sources?.length) errs.push(`${where}: 출처가 없음`);
  for (const s of ep.sources ?? []) {
    if (!/^https:\/\//.test(s.url ?? "") || !DATE.test(s.checkedAt ?? "")) errs.push(`${where}: 출처 ${s.id}에 https URL·확인일 필요`);
  }
  const text = [ep.title, ep.lede, ...(ep.findings ?? []).flatMap((f) => [f.title, f.body])].join("\n");
  const hit = BANNED_PHRASES.find((w) => text.includes(w));
  if (hit) errs.push(`${where}: '${hit}' — 안써봄 연재는 체험한 척하지 않는다`);
  return errs;
}

export const usd = (n) => `$${n.toFixed(2)}`;
/** 1분 가격 → 8초 한 컷 환산(쇼츠 한 장면 길이). */
export const per8s = (perMin) => usd((perMin / 60) * 8);
