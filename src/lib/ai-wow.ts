// 「이번 주 AI로 만든 놀라운 것 N선」 호 목록(빌드 때 읽음). 규칙·검사는 scripts/lib/ai-wow.mjs.
import { validateIssue, validateLaunch } from "../../scripts/lib/ai-wow.mjs";

export interface WowItem {
  id: string; title: string; url: string; via?: string; date: string; category: string; kr?: boolean;
  creator: { name: string; handle: string; platform: string; profile?: string };
  what: string; how: string; why: string; claim?: string;
}
export interface WowIssue { week: string; title: string; range: { from: string; to: string }; published: string; lede: string; items: WowItem[] }

const mods = import.meta.glob<{ default: WowIssue }>("../data/ai-wow/*.json", { eager: true });

export const wowIssues: WowIssue[] = Object.entries(mods)
  .map(([file, m]) => {
    const errs = validateIssue(m.default, file);
    if (errs.length) throw new Error(`ai-wow 데이터 오류\n${errs.join("\n")}`);
    return m.default;
  })
  .sort((a, b) => b.week.localeCompare(a.week));

// 출시 특집 「○○ 실사용 모음」 (2026-12-21). 데이터 src/data/ai-launch/<slug>.json, 검사 validateLaunch.

export interface LaunchSpecial {
  slug: string; title: string; short: string; published: string; lede: string;
  model: { name: string; maker: string; released: string; claims: string[]; official: { label: string; url: string }[] };
  sources?: { label: string; url: string }[];
  items: WowItem[];
  ours?: { task: string; tool: string; result: string; date: string; url?: string }[];
}

const launchMods = import.meta.glob<{ default: LaunchSpecial }>("../data/ai-launch/*.json", { eager: true });

export const launches: LaunchSpecial[] = Object.entries(launchMods)
  .map(([file, m]) => {
    const errs = validateLaunch(m.default, file);
    if (errs.length) throw new Error(`ai-launch 데이터 오류\n${errs.join("\n")}`);
    return m.default;
  })
  .sort((a, b) => b.published.localeCompare(a.published));
