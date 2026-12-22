import type { APIRoute } from "astro";
import timeline from "../../data/knowledge-timeline/ai.json";
import inbox from "../../data/knowledge-timeline/inbox.json";
import news from "../../data/news.json";
import { nextSteps, relatedNews, sortEvents, updateInbox } from "../../../scripts/lib/knowledge-timeline.mjs";

/** 기계가 읽는 AI 지식 시간선: 점(1차 원문 포함)·선·다음 칸·점별 관련 뉴스 수·검토 전 후보. CC BY 4.0. */
export const GET: APIRoute = () => {
  const related = relatedNews(timeline, news.days, { limit: 3 });
  const latest = news.days.map((d) => d.date).sort().at(-1) ?? "";
  const d30 = new Date(`${latest}T00:00:00Z`);
  d30.setUTCDate(d30.getUTCDate() - 30);
  const since30 = d30.toISOString().slice(0, 10);
  const body = {
    id: timeline.id,
    title: timeline.title,
    checked: timeline.checked,
    newsThrough: news.days.map((d) => d.date).sort().at(-1),
    url: "https://news.oiyo.net/ai/timeline.json",
    page: "https://news.oiyo.net/ai/timeline/",
    license: "CC BY 4.0 (요약·관계·판정). 원문의 권리는 각 원문에 있습니다.",
    eras: timeline.eras,
    events: sortEvents(timeline.events).map((e) => ({ ...e, relatedNews: related.get(e.id) ?? { count: 0, items: [] } })),
    links: timeline.links,
    nextSteps: nextSteps(timeline).map(({ event, ready }) => ({ id: event.id, status: event.status, blocker: event.blocker, ready: ready.map((p) => p.id) })),
    candidates: updateInbox([timeline], news.days.filter((d) => d.date >= since30), inbox).inbox.candidates.filter((c) => c.status === "pending"),
  };
  return new Response(JSON.stringify(body, null, 1), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
