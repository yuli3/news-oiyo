// 「안써봄 IT」 연재 규칙 검사기 — 페이지(src/lib/ansseobom.ts)와 테스트(tests/ansseobom.test.ts)가 같이 쓴다.
// 2026-12-10 세운 규칙: 사람들의 관심사는 성능과 가격 → **모든 편에 가격 비교표 필수.**
// 형식 안내: docs/ansseobom-series.md

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const MIN_PRICE_ROWS = 3;
// 2026-12-10 세운: "안 써 보고 리뷰하지만 써 본 것처럼 해야죠" → 「써 봤다 치고」 상상 체험 장면(scenes)은 허용.
// 막는 것은 실제로 시험했다는 거짓 주장뿐이다(숫자는 출처, 장면은 상상이라고 표시).
export const BANNED_PHRASES = ["직접 테스트", "직접 돌려", "실제로 써 보", "실제로 써보", "실측", "테스트해 보니", "테스트해보니"];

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
  for (const sc of ep.scenes ?? []) if (!sc.title?.trim() || !sc.body?.trim()) errs.push(`${where}: 상상 장면에 제목·본문 필요`);
  if ((ep.scenes ?? []).length && !ep.scenesIntro?.trim()) errs.push(`${where}: 상상 장면이 있으면 scenesIntro(상상이라는 안내) 필요`);
  const text = [ep.title, ep.lede, ep.scenesIntro, ...(ep.findings ?? []).flatMap((f) => [f.title, f.body]), ...(ep.scenes ?? []).flatMap((sc) => [sc.title, sc.body])].join("\n");
  const hit = BANNED_PHRASES.find((w) => text.includes(w));
  if (hit) errs.push(`${where}: '${hit}' — 실제로 시험한 척하지 않는다(상상 장면은 OK)`);
  return errs;
}

export const usd = (n) => `$${n.toFixed(2)}`;
/** 1분 가격 → 8초 한 컷 환산(쇼츠 한 장면 길이). */
export const per8s = (perMin) => usd((perMin / 60) * 8);
