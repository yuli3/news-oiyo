// 「전문가 리뷰」 연재 규칙 검사기 — 페이지(src/lib/expert-review.ts)와 테스트(tests/expert-review.test.ts)가 같이 쓴다.
// 2026-12-10 세운 규칙: 사람들의 관심사는 성능과 가격 → **모든 편에 가격 비교표 필수.**
// 형식 안내: docs/expert-review-series.md

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const MIN_PRICE_ROWS = 3;
// 2026-12-10 세운: "써본 것처럼 하세요, 다른 레퍼런스 참조" → 리뷰어 문체로 단정적으로 쓰고, 쓰는 맛은
// 먼저 써 본 리뷰어 기록(modelReviews.refs)에서 가져온다. 막는 것은 우리가 직접 시험했다는 거짓 1인칭 주장뿐.
export const BANNED_PHRASES = ["직접 테스트", "직접 돌려", "제가 돌려", "저희가 돌려", "제가 써 보", "저희가 써 보", "실제로 써 보", "실측", "테스트해 보니", "테스트해보니"];

/** 규칙 위반 목록을 돌려준다(빈 배열이면 통과). */
export function validateEpisode(ep, where = `expert-review/${ep?.slug}`) {
  const errs = [];
  if (!DATE.test(ep.publishedAt ?? "") || !DATE.test(ep.checkedAt ?? "")) errs.push(`${where}: publishedAt/checkedAt는 YYYY-MM-DD`);
  if (!ep.priceBasis?.trim()) errs.push(`${where}: 가격 기준(priceBasis) 설명이 없음`);
  const rows = Array.isArray(ep.priceTable) ? ep.priceTable : [];
  const hasPrice = (r) =>
    typeof r.usdPerMin === "number" ||
    typeof r.usdPerMonth === "number" ||
    typeof r.usdOut === "number" ||
    typeof r.lmarena?.usdPerVideo === "number";
  const priced = rows.filter(hasPrice);
  if (priced.length < MIN_PRICE_ROWS) errs.push(`${where}: 가격 비교표에 가격 있는 행이 ${MIN_PRICE_ROWS}개 이상 필요(연재 규칙)`);
  for (const r of rows) if (!hasPrice(r) && !r.priceText) errs.push(`${where}: ${r.model} 가격이 비면 priceText로 이유를 적기`);
  if (!ep.sources?.length) errs.push(`${where}: 출처가 없음`);
  for (const s of ep.sources ?? []) {
    if (!/^https:\/\//.test(s.url ?? "") || !DATE.test(s.checkedAt ?? "")) errs.push(`${where}: 출처 ${s.id}에 https URL·확인일 필요`);
  }
  for (const sc of ep.scenes ?? []) if (!sc.title?.trim() || !sc.body?.trim()) errs.push(`${where}: 상황별 견적에 제목·본문 필요`);
  const ids = new Set((ep.sources ?? []).map((s) => s.id));
  for (const mr of ep.modelReviews ?? []) {
    if (!mr.refs?.length || mr.refs.some((r) => !ids.has(r))) errs.push(`${where}: ${mr.model} 리뷰는 sources에 있는 참고 출처(refs)가 필요`);
  }
  const text = [ep.title, ep.lede, ep.scenesIntro, ...(ep.findings ?? []).flatMap((f) => [f.title, f.body]), ...(ep.scenes ?? []).flatMap((sc) => [sc.title, sc.body]),
    ...(ep.modelReviews ?? []).flatMap((m) => [m.verdict, ...m.good, ...m.bad])].join("\n");
  const hit = BANNED_PHRASES.find((w) => text.includes(w));
  if (hit) errs.push(`${where}: '${hit}' — 우리가 직접 시험했다고 쓰지 않는다(리뷰어 기록은 refs로)`);
  return errs;
}

export const usd = (n) => `$${n.toFixed(2)}`;
/** 1분 가격 → 8초 한 컷 환산(쇼츠 한 장면 길이). */
export const per8s = (perMin) => usd((perMin / 60) * 8);

/** 토큰 단가(100만 개당 USD)로 한 작업 비용. inM·outM은 100만 토큰 단위. */
export const tokenCost = (usdIn, usdOut, inM, outM) => usdIn * inM + usdOut * outM;
