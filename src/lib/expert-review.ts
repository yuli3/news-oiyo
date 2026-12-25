// 「전문가 리뷰」 연재 (news.oiyo.net/expert-review/) — 써 보지 않고 공개 순위표·공식 가격표만 읽고 쓰는 리뷰.
// 규칙 검사는 scripts/lib/expert-review.mjs. 위반하면 빌드가 실패한다(가격 비교표 필수 등).
import { validateEpisode } from "../../scripts/lib/expert-review.mjs";
export { usd, per8s, tokenCost } from "../../scripts/lib/expert-review.mjs";

export interface Source { id: string; name: string; url: string; checkedAt: string; note?: string }
export interface Score { elo: number; range: string }
export interface PriceRow {
  model: string;
  t2v?: Score | null;
  i2v?: Score | null;
  lmarena?: { score: number; usdPerVideo: number } | null;
  usdPerMin?: number | null;
  usdPerMonth?: number | null;
  /** 텍스트 AI(tableMode "tokens"): AA Intelligence Index, 입력·출력 100만 토큰 USD, AA 평가 과제 하나당 비용(Cost per Task) */
  aaIndex?: number | null;
  usdIn?: number | null;
  usdOut?: number | null;
  aaTaskCost?: number | null;
  freeTier?: string;
  budgetTier?: string;
  powerTier?: string;
  bestFor?: string;
  priceText?: string;
  released: string;
  inVideo?: boolean;
  note?: string;
}
export interface Episode {
  slug: string;
  category: string;
  categoryLabel: string;
  tableMode?: "video" | "subscription" | "tokens";
  tableCaption?: string;
  claimsHeading?: string;
  claimsColLabel?: string;
  title: string;
  description: string;
  publishedAt: string;
  checkedAt: string;
  lede: string;
  sources: Source[];
  priceBasis: string;
  priceTable: PriceRow[];
  findings: { title: string; body: string }[];
  claimChecks: { claim: string; verdict: string; note: string }[];
  scenesIntro?: string;
  scenes?: { title: string; body: string }[];
  modelReviews?: { model: string; verdict: string; good: string[]; bad: string[]; refs: string[] }[];
  limits: string[];
  next?: string;
}

const files = import.meta.glob<Episode>("../data/expert-review/*.json", { eager: true, import: "default" });
export const EPISODES: Episode[] = Object.values(files)
  .map((ep) => {
    const errs = validateEpisode(ep);
    if (errs.length) throw new Error(errs.join("\n"));
    return ep;
  })
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
