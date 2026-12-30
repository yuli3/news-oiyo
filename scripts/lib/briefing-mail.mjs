// 주간 정리(src/data/briefing/weekly/<일요일>.json) → 주간 메일 검토 초안 (2026-12-30 세운 카드 「주간 정리를 주간 메일로」).
// 결과는 company-brain drafts/mailing/<id>.md 형식이다. review_status 는 needs-review 로 두므로
// 다른 눈이 검토해 checked-* 와 reviewer 를 채우기 전에는 render-mailing-digest.mjs 가 보내지 않는다.
import { SITE, shiftDate, validateWeekly, weekLabel, weekRange } from "./briefing.mjs";

/** 일요일 end 다음 월요일 = 발송일, 초안 id 는 mailing-<발송일>. */
export function mailIdFor(end) {
  const due = shiftDate(end, 1);
  return { id: `mailing-${due.replaceAll("-", "")}`, due };
}

const primaryOf = (sources) => (sources || []).find((s) => s.tier === "primary");

/**
 * @param {object} issue 주간 정리 한 호 (validateWeekly 통과해야 함)
 * @param {{ issueNo?: number|string, today?: string }} [opts]
 * @returns {string} 초안 markdown
 */
export function weeklyToMailDraft(issue, { issueNo = "", today = "" } = {}) {
  const errs = validateWeekly(issue);
  if (errs.length) throw new Error(`주간 정리가 검사를 통과하지 못했어요:\n${errs.join("\n")}`);
  const { id, due } = mailIdFor(issue.end);
  const { from, to } = weekRange(issue.end);
  const label = weekLabel(issue.end);
  const page = `${SITE}/brief/week/${issue.end}/`;
  const title = `(광고) OIYO 주간 정리 ${label} · ${issue.headline}`;
  const lines = [];
  lines.push(issue.intro, "");
  lines.push("이번 주 5대 소식", "");
  issue.top.forEach((t, i) => {
    const primary = primaryOf(t.sources);
    lines.push(`${i + 1}) ${t.title}`);
    lines.push(`   ${t.line}`);
    lines.push(`   왜 중요해요: ${t.why}`);
    lines.push(`   원문(${primary.name}): ${primary.url}`);
    lines.push("");
  });
  if (issue.number) {
    lines.push(`이번 주 숫자: ${issue.number.value}`);
    lines.push(`   ${issue.number.label}`);
    if (issue.number.source?.url) lines.push(`   출처(${issue.number.source.name}): ${issue.number.source.url}`);
    lines.push("");
  }
  if (issue.launches?.length) {
    lines.push("새로 나온 것", "");
    for (const l of issue.launches) lines.push(`- ${l.name}: ${l.line}`, `  ${l.url}`);
    lines.push("");
  }
  lines.push(`출처를 원문·보도·토론으로 나눠 본 전체 정리: ${page}`);
  lines.push(`매일 아침 브리핑: ${SITE}/brief/`);
  lines.push("", "이 메일은 일주일에 한 통입니다.");

  const front = [
    "---",
    `id: ${id}`,
    `title: "${title.replaceAll('"', "'")}"`,
    "target: mailing",
    "status: draft",
    "owner: claude",
    "reviewer:",
    "review_status: needs-review",
    `due: ${due}`,
    `deadline: ${due}`,
    `issue_no: ${issueNo}`,
    `window: ${from}~${to}`,
    "source_idea: idea-mailing-editorial",
    `topic: brief-week-${issue.end}`,
    "canonical_home: news",
    `utm: utm_source=newsletter&utm_medium=email&utm_campaign=${id}`,
    "sent_count:",
    `updated: ${today || issue.published}`,
    `source: news-oiyo src/data/briefing/weekly/${issue.end}.json (npm run brief:mail)`,
    "---",
  ];
  const note = [
    "<!--",
    `주간 정리 ${issue.end} 호를 그대로 옮긴 초안이에요. 사실은 주간 정리 검사(원문 필수)를 통과한 것만 있어요.`,
    "발송 전: 다른 눈이 링크·숫자를 다시 보고 reviewer 와 review_status: checked-<날짜> 를 채워야 해요.",
    "UTM·수신 거부 링크·바닥글은 발송기(digest.mjs)가 붙여요. 여기 쓰지 않아요.",
    "-->",
  ];
  return [...front, "", ...note, "", `# ${title}`, "", ...lines, "", "---", "", "## 검토 체크리스트", "",
    "- [ ] 링크가 모두 열리고 원문이 맞아요",
    "- [ ] 숫자·이름을 원문에서 다시 확인했어요",
    "- [ ] reviewer ≠ owner",
    "- [ ] 발송 시각이 야간이 아니에요", ""].join("\n");
}
