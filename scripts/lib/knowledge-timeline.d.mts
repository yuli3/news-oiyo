// 타입 선언: scripts/lib/knowledge-timeline.mjs (화면·JSON이 TypeScript에서 쓴다)
export type EventStatus = "solved" | "active" | "blocked" | "open";
export type EventKind = "paper" | "system" | "release" | "policy" | "award" | "problem";
export type LinkType = "requires" | "generalizes" | "supersedes" | "refutes" | "parallel";
export interface Source { title: string; url: string; venue?: string }
export interface TimelineEvent {
  id: string; year: number; month?: number; title: string; kind: EventKind | string; status: EventStatus | string;
  who: string; where: string; summary: string; source: Source; blocker?: string; match?: string[];
}
export interface TimelineLink { from: string; to: string; type: LinkType | string }
export interface Era { id: string; title: string; from: number; to: number }
export interface KnowledgeTimeline { id: string; title: string; checked: string; eras: Era[]; events: TimelineEvent[]; links: TimelineLink[] }
export interface NewsDay { date: string; items?: Array<{ id: string; title: string; titleKo?: string; summary?: string; url?: string; detailSummary?: string }> }
export interface RelatedNewsItem { id: string; date: string; title: string; url: string; hasPage: boolean }
export interface InboxCandidate { newsId: string; date: string; title: string; url: string; reason: string; status: "pending" | "added" | "rejected" | string; eventId?: string }
export interface Inbox { candidates: InboxCandidate[]; scannedThrough?: string | null; [key: string]: unknown }

export const STATUS_LABEL: Record<EventStatus, string>;
export const KIND_LABEL: Record<EventKind, string>;
export const RESEARCH_HOSTS: string[];
export const LAB_HOSTS: string[];
export function isPrimarySourceUrl(url: string): boolean;
export function validate(timeline: KnowledgeTimeline): string[];
export function sortEvents(events: TimelineEvent[]): TimelineEvent[];
export function prerequisites(timeline: KnowledgeTimeline, id: string): TimelineEvent[];
export function successors(timeline: KnowledgeTimeline, id: string): TimelineEvent[];
export function nextSteps(timeline: KnowledgeTimeline): Array<{ event: TimelineEvent; ready: TimelineEvent[] }>;
export function formatDate(event: { year: number; month?: number }): string;
export function termPattern(term: string): RegExp;
export function relatedNews(timeline: KnowledgeTimeline, days: NewsDay[], options?: { limit?: number; sinceDate?: string }): Map<string, { count: number; items: RelatedNewsItem[] }>;
export function hostOf(url: string): string;
export function candidateReason(item: { url?: string; title?: string; titleKo?: string }): string | null;
export function updateInbox(timelines: KnowledgeTimeline[], days: NewsDay[], inbox: Inbox, options?: { maxPending?: number }): { inbox: Inbox; added: InboxCandidate[] };
export function normalizeUrl(url: string): string;
