// 아침 브리핑·주간 정리 호 목록(빌드 때 읽음). 규칙·검사는 scripts/lib/briefing.mjs.
import data from "../data/news.json";
import { validateDaily, validateWeekly, weekRange } from "../../scripts/lib/briefing.mjs";
import { flattenFeed, hasDetailPage, type Day } from "./feed";

export interface BriefSource { tier: "primary" | "secondary" | "community"; name: string; url: string; paywall?: boolean }
export interface BriefStory { title: string; line: string; itemId?: string; sources: BriefSource[] }
export interface BriefNumber { value: string; label: string; source: BriefSource }
export interface BriefLaunch { name: string; line: string; url: string; via?: string }
export interface DailyBrief {
  date: string; headline: string; today: string[];
  lead: { title: string; body: string[]; why: string; itemId?: string; sources: BriefSource[] };
  quick: BriefStory[]; number?: BriefNumber; launches?: BriefLaunch[];
}
export interface WeeklyStory extends BriefStory { why: string; date: string }
export interface WeeklyBrief {
  end: string; published: string; headline: string; intro: string;
  top: WeeklyStory[]; number?: BriefNumber; launches?: BriefLaunch[]; wowWeek?: string;
}

const dailyMods = import.meta.glob<{ default: DailyBrief }>("../data/briefing/daily/*.json", { eager: true });
const weeklyMods = import.meta.glob<{ default: WeeklyBrief }>("../data/briefing/weekly/*.json", { eager: true });

export const dailyBriefs: DailyBrief[] = Object.entries(dailyMods)
  .map(([file, m]) => {
    const errs = validateDaily(m.default, file);
    if (errs.length) throw new Error(`아침 브리핑 데이터 오류\n${errs.join("\n")}`);
    return m.default;
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export const weeklyBriefs: WeeklyBrief[] = Object.entries(weeklyMods)
  .map(([file, m]) => {
    const errs = validateWeekly(m.default, file);
    if (errs.length) throw new Error(`주간 정리 데이터 오류\n${errs.join("\n")}`);
    return m.default;
  })
  .sort((a, b) => b.end.localeCompare(a.end));

// 상세 읽기 페이지가 있는 뉴스 항목만 /item/<id>/ 로 잇는다. 없으면 원문으로.
const detailIds = new Set(flattenFeed(data.days as Day[], { includeRepos: true }).filter((it) => hasDetailPage(it)).map((it) => it.id));
export function storyHref(story: { itemId?: string; sources: BriefSource[] }): string {
  if (story.itemId && detailIds.has(story.itemId)) return `/item/${story.itemId}/`;
  return (story.sources.find((s) => s.tier === "primary") ?? story.sources[0]).url;
}
export const isInternal = (href: string) => href.startsWith("/");

export function dailiesInWeek(end: string): DailyBrief[] {
  const { from, to } = weekRange(end);
  return dailyBriefs.filter((d) => d.date >= from && d.date <= to);
}
