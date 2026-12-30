// 브리핑 RSS: 아침 브리핑(오늘 3줄) + 주간 정리(들어가는 말). 원문 본문은 내보내지 않는다.
import type { APIRoute } from "astro";
import { dailyBriefs, weeklyBriefs } from "../../lib/briefing";
import { dateLabel, weekLabel, SITE } from "../../../scripts/lib/briefing.mjs";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = () => {
  const entries = [
    ...dailyBriefs.map((d) => ({ when: d.date, title: `${d.headline} (아침 브리핑 ${dateLabel(d.date)})`, link: `${SITE}/brief/${d.date}/`, desc: d.today.join(" ") })),
    ...weeklyBriefs.map((w) => ({ when: w.published, title: `${w.headline} (주간 정리 ${weekLabel(w.end)})`, link: `${SITE}/brief/week/${w.end}/`, desc: w.intro })),
  ].sort((a, b) => b.when.localeCompare(a.when)).slice(0, 40);
  const items = entries.map((e) => `<item><title>${esc(e.title)}</title><link>${e.link}</link><guid isPermaLink="true">${e.link}</guid><pubDate>${new Date(`${e.when}T07:00:00+09:00`).toUTCString()}</pubDate><description>${esc(e.desc)}</description></item>`).join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>OIYO News 아침 브리핑·주간 정리</title>
<link>${SITE}/brief/</link>
<atom:link href="${SITE}/brief/rss.xml" rel="self" type="application/rss+xml"/>
<description>AI·테크·돈 소식을 매일 3줄과 주요 이야기 하나로, 매주 5대 소식으로. 원문과 보도를 나눠 달아요.</description>
<language>ko</language>
${items}
</channel>
</rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
