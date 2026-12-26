#!/usr/bin/env node
// 「OIYO 테크픽」 기술 소개 세로 쇼츠(1080x1920, 58초 안) 렌더러 (2026-12-01).
// src/data/tech-picks/<id>.json 한 편을 글자 카드 장면으로 그린다: 훅 → 저장소 카드 → 단계 2~4 → 설치 → 솔직 한 줄 → 끝.
// 장면 HTML → Playwright 스크린샷 → ffmpeg. 배경음·나레이션은 경제 속보 쇼츠의 music.py·narrate.py 를 같이 쓴다.
//
//   node scripts/render-tech-pick-short.mjs [--id 2026-12-01-superpowers] [--out reports/tech-picks]
//   (Playwright 가 repo 에 없으면 NODE_PATH=$(npm root -g))
import { markVoice, prepareVoice } from "./lib/voice-relay.mjs";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMeta, CHANNEL, isCourse, isLaunch, isTalk, isTest, KINDS, narrationLines, starsLabel, timeline, validateEpisode } from "./lib/tech-picks.mjs";
import { speakKo } from "./lib/econ-shorts.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const W = 1080, H = 1920;
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function loadEpisode() {
  const dir = join(root, "src/data/tech-picks");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const want = arg("--id");
  const file = want ? `${want}.json` : files.at(-1);
  if (!files.includes(file)) throw new Error(`편 없음: ${file}`);
  const ep = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const errs = validateEpisode(ep, file);
  if (errs.length) throw new Error(errs.join("\n"));
  return ep;
}

const css = `*{margin:0;box-sizing:border-box;word-break:keep-all;overflow-wrap:anywhere}
body{width:${W}px;height:${H}px;overflow:hidden;color:#eef2f0;position:relative;
font-family:"Noto Sans CJK KR","Noto Sans KR","Apple SD Gothic Neo",sans-serif;
background:radial-gradient(circle at 15% 8%,color-mix(in srgb,var(--a) 30%,transparent),transparent 50%),radial-gradient(circle at 92% 92%,#1f6f5c55,transparent 52%),#0c1512}
.grid{position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:60px 60px}
.top{position:absolute;top:120px;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center;font-size:38px;font-weight:700}
.brand{color:var(--a)}.chip{background:#ffffff1a;border-radius:40px;padding:10px 28px}
.bar{position:absolute;top:196px;left:70px;right:70px;height:10px;border-radius:5px;background:#ffffff1a;overflow:hidden}
.bar i{display:block;height:100%;background:var(--a)}
.c{position:absolute;left:70px;right:70px;top:270px;bottom:330px;display:flex;flex-direction:column;justify-content:center;gap:40px}
.center{text-align:center;align-items:center}
.hook{font-size:118px;font-weight:900;line-height:1.18;text-shadow:0 6px 30px #000a}
.hook em{font-style:normal;color:var(--a)}
.pill{display:inline-flex;gap:18px;align-items:center;font-size:44px;font-weight:700;background:#ffffff14;border:2px solid #ffffff2a;border-radius:60px;padding:18px 40px;font-family:"DejaVu Sans Mono",monospace}
.card{background:#0f1a17;border:3px solid #ffffff26;border-radius:36px;padding:56px 52px;display:flex;flex-direction:column;gap:34px;box-shadow:0 30px 80px #0008}
.repo{font-family:"DejaVu Sans Mono",monospace;font-size:60px;font-weight:700;line-height:1.2}
.repo span{opacity:.6}
.desc{font-size:50px;line-height:1.45;font-weight:600}
.facts{display:flex;flex-wrap:wrap;gap:18px}.facts b{font-size:38px;font-weight:700;background:#ffffff12;border-radius:16px;padding:14px 26px}
.facts b.star{background:var(--a);color:#0c1512}
.asof{font-size:32px;opacity:.6}
.no{font-size:170px;font-weight:900;line-height:1;color:var(--a)}
h1{font-size:88px;font-weight:800;line-height:1.25}
.body{font-size:52px;line-height:1.5;opacity:.88}
.term{background:#050807;border:3px solid #ffffff30;border-radius:28px;overflow:hidden;box-shadow:0 30px 80px #000a}
.term .tb{display:flex;gap:16px;padding:22px 28px;background:#ffffff10}.term .tb i{width:26px;height:26px;border-radius:50%;background:#ff6058}.term .tb i+i{background:#ffbd2e}.term .tb i+i+i{background:#28ca42}
.term pre{font-family:"DejaVu Sans Mono",monospace;font-size:46px;line-height:1.5;padding:40px 36px;white-space:pre-wrap;word-break:keep-all;overflow-wrap:normal;color:#c9f7d8}
.term pre b{color:var(--a)}
.label{font-size:58px;font-weight:800}
.also{font-size:42px;opacity:.75}
.honest{font-size:64px;font-weight:900;color:#0c1512;background:#ffd36b;border-radius:20px;padding:16px 36px;align-self:flex-start}
.cav{font-size:66px;font-weight:700;line-height:1.42}
.bars{display:flex;flex-direction:column;gap:34px}
.bars p{display:flex;justify-content:space-between;align-items:baseline;font-size:50px;font-weight:800;margin-bottom:14px}
.bars p span{font-size:44px;font-weight:700;opacity:.85}
.bars div{height:44px;border-radius:12px;background:#ffffff1c;overflow:hidden}
.bars i{display:block;height:100%;background:var(--a)}
.foot{position:absolute;bottom:180px;left:70px;right:70px;font-size:34px;opacity:.7;display:flex;justify-content:space-between;gap:20px}
.big{font-size:104px;font-weight:900;line-height:1.2}
.sub{font-size:54px;font-weight:700;line-height:1.4;opacity:.9}
.note{font-size:34px;line-height:1.5;opacity:.7}`;

const page = (accent, body) => `<!doctype html><meta charset=utf-8><style>${css}</style><body style="--a:${accent}"><div class=grid></div>${body}</body>`;

/** 훅 문장에서 마지막 어절을 강조색으로. */
const hookHtml = (s, em) => {
  if (em && s.includes(em)) { const i = s.indexOf(em); return `${esc(s.slice(0, i))}<em>${esc(em)}</em>${esc(s.slice(i + em.length))}`; }
  const i = s.lastIndexOf(" ");
  return i < 0 ? esc(s) : `${esc(s.slice(0, i))}<br><em>${esc(s.slice(i + 1))}</em>`;
};
/** 명령어는 @·공백·/ 뒤에서만 줄을 바꾼다. */
const cmdHtml = (s) => esc(s).replace(/(@|\s|\/)/g, "$1<wbr>");

/** 「명강의」 편: 훅 → 강의 카드 → 배울 점 2~4 → 보는 곳 → 솔직 한 줄 → 끝. 강의 영상·화면은 쓰지 않는다. */
function courseScenes(ep) {
  const k = KINDS.course;
  const c = ep.course;
  const n = ep.steps.length;
  const school = c.institution.split(" ")[0];
  const top = (right) => `<div class=top><span class=brand>${esc(CHANNEL)}</span><span class=chip>${esc(right)}</span></div>`;
  const out = [];
  out.push(page(k.color, `${top(k.label)}
<div class="c center"><div class=hook style="font-size:${[...ep.hook].length > 18 ? 104 : 118}px">${hookHtml(ep.hook, ep.hookEm)}</div>
<div class=pill>▶ 강의 ${c.lectures}편 · ${esc(school)} ${esc(c.code)}</div></div>
<div class=foot><span>링크는 설명란</span><span>60초</span></div>`));
  out.push(page(k.color, `${top("오늘의 강의")}
<div class=c><div class=card><div class=repo><span>${esc(school)} </span>${esc(c.code)}</div>
<div class=desc style="font-size:46px;opacity:.8">${esc(c.title)}</div>
<div class=desc>${esc(ep.oneLiner)}</div>
<div class=facts><b class=star>강의 ${c.lectures}편</b><b>${esc(c.term)}</b><b>무료</b></div>
${c.instructors?.length ? `<div class=asof style="opacity:.8">${esc(c.instructors.join(" · "))}</div>` : ""}
<div class=asof>${esc(c.checkedAt)} 유튜브 재생목록 기준</div></div></div>
<div class=foot><span>${esc(c.institution)} 공식 채널</span></div>`));
  ep.steps.forEach((s, i) => {
    out.push(page(k.color, `${top(`배울 점 ${i + 1} / ${n}`)}<div class=bar><i style="width:${((i + 1) / n) * 100}%"></i></div>
<div class=c><div class=no>${i + 1}</div><h1>${esc(s.title)}</h1><div class=body>${esc(s.body)}</div></div>
<div class=foot><span>${esc(c.code)}</span></div>`));
  });
  out.push(page(k.color, `${top("보는 곳")}
<div class=c><div class=label>${esc(ep.watch.label || "유튜브에서 무료로")}</div>
<div class=term><div class=tb><i></i><i></i><i></i></div><pre><b>▶</b> ${esc(ep.watch.where)}</pre></div>
${ep.watch.also ? `<div class=also>${esc(ep.watch.also)}</div>` : ""}</div>
<div class=foot><span>원본 링크는 설명란</span></div>`));
  out.push(page("#ffd36b", `${top("주의")}
<div class=c><div class=honest>솔직 한 줄</div><div class=cav>${esc(ep.caveat)}</div></div>
<div class=foot><span>${esc(c.code)}</span></div>`));
  out.push(page(k.color, `<div class="c center"><div class=sub>재생목록 링크는<br>설명란에</div>
<div class=big>대학 명강의,<br>60초 미리보기</div><div class=pill>${esc(CHANNEL)} · 명강의</div>
<div class=note>강의 영상은 쓰지 않았어요. 화면은 OIYO가 만든 글자 카드예요.<br>강의 수는 ${esc(c.checkedAt)} 기준이에요.</div></div>`));
  return out;
}

/** 「대담 한 줄」 편: 훅 → 대담 카드 → 요점·우리 사례 2~4 → 우리 검사 → 솔직 한 줄 → 끝. 대담 영상·번역은 쓰지 않는다. */
function talkScenes(ep) {
  const k = KINDS.talk;
  const t = ep.talk;
  const n = ep.steps.length;
  const top = (right) => `<div class=top><span class=brand>${esc(CHANNEL)}</span><span class=chip>${esc(right)}</span></div>`;
  const out = [];
  out.push(page(k.color, `${top(k.label)}
<div class="c center"><div class=hook style="font-size:${[...ep.hook].length > 18 ? 104 : 118}px">${hookHtml(ep.hook, ep.hookEm)}</div>
<div class=pill>🎙 ${esc(t.speaker)} × ${esc(t.host)}</div></div>
<div class=foot><span>원본 대담은 설명란</span><span>60초</span></div>`));
  out.push(page(k.color, `${top("오늘의 대담")}
<div class=c><div class=card><div class=repo style="font-family:inherit">${esc(t.speaker)}</div>
<div class=desc style="font-size:40px;opacity:.75">${esc(t.title)}</div>
<div class=desc>${esc(ep.oneLiner)}</div>
<div class=facts><b class=star>${esc(t.date)}</b><b>진행 ${esc(t.host)}</b>${t.lang ? `<b>${esc(t.lang)}</b>` : ""}</div></div></div>
<div class=foot><span>요점은 우리 말로 다시 썼어요</span></div>`));
  ep.steps.forEach((s, i) => {
    out.push(page(k.color, `${top(`${s.tag || "요점"} ${i + 1} / ${n}`)}<div class=bar><i style="width:${((i + 1) / n) * 100}%"></i></div>
<div class=c><div class=no>${i + 1}</div><h1>${esc(s.title)}</h1><div class=body>${esc(s.body)}</div></div>
<div class=foot><span>${s.tag === "우리 사례" ? "OIYO 실제 작업 기록" : esc(t.speaker)}</span></div>`));
  });
  out.push(page(k.color, `${top("우리가 바꾼 것")}
<div class=c><div class=label>${esc(ep.practice.label || "우리 저장소에서 도는 검사")}</div>
<div class=term><div class=tb><i></i><i></i><i></i></div><pre>${cmdHtml(ep.practice.where).replace(/^/, "<b>&gt;</b> ")}</pre></div>
${ep.practice.also ? `<div class=also>${esc(ep.practice.also)}</div>` : ""}</div>
<div class=foot><span>OIYO 실제 작업 기록</span></div>`));
  out.push(page("#ffd36b", `${top("주의")}
<div class=c><div class=honest>솔직 한 줄</div><div class=cav>${esc(ep.caveat)}</div></div>
<div class=foot><span>${esc(t.speaker)}</span></div>`));
  out.push(page(k.color, `<div class="c center"><div class=sub>원본 대담 링크는<br>설명란 첫 줄에</div>
<div class=big>대담 한 줄,<br>우리가 해 본 것</div><div class=pill>${esc(CHANNEL)} · 대담 한 줄</div>
<div class=note>대담 영상·번역은 쓰지 않았어요. 화면은 OIYO가 만든 글자 카드예요.<br>AI 음성으로 읽었어요.</div></div>`));
  return out;
}

/** 「직접 재 봤다」 편: 훅 → 과제 카드 → 결과 막대 2~4 → 따라 할 한 줄 → 솔직 한 줄 → 끝. */
function testScenes(ep) {
  const k = KINDS.test;
  const t = ep.test;
  const n = ep.steps.length;
  const top = (right) => `<div class=top><span class=brand>${esc(CHANNEL)}</span><span class=chip>${esc(right)}</span></div>`;
  const out = [];
  out.push(page(k.color, `${top(k.label)}
<div class="c center"><div class=hook style="font-size:${[...ep.hook].length > 18 ? 104 : 118}px">${hookHtml(ep.hook, ep.hookEm)}</div>
<div class=pill style="font-family:inherit">${esc(t.subjects)}</div></div>
<div class=foot><span>과제·정답은 설명란</span><span>60초</span></div>`));
  out.push(page(k.color, `${top("시킨 일")}
<div class=c><div class=label>${esc(t.task)}</div>
<div class=desc>${esc(ep.oneLiner)}</div>
${t.answer ? `<div class=label style="opacity:.8">정답</div><div class=big style="color:var(--a);margin-top:-24px">${esc(t.answer)}</div>` : ""}</div>
<div class=foot><span>${esc(t.date)} 측정</span></div>`));
  ep.steps.forEach((s, i) => {
    const bars = (s.bars || []).map((b) => `<section><p>${esc(b.name)}<span>${b.of}번 중 ${b.ok}번</span></p><div><i style="width:${(b.ok / b.of) * 100}%"></i></div></section>`).join("");
    out.push(page(k.color, `${top(`결과 ${i + 1} / ${n}`)}<div class=bar><i style="width:${((i + 1) / n) * 100}%"></i></div>
<div class=c><h1>${i + 1}. ${esc(s.title)}</h1>${bars ? `<div class=bars>${bars}</div>` : ""}<div class=body>${esc(s.body)}</div></div>
<div class=foot><span>${esc(t.date)} 측정</span></div>`));
  });
  out.push(page(k.color, `${top("따라 할 한 줄")}
<div class=c><div class=label>${esc(ep.tip.label || "이 문장을 붙이세요")}</div>
<div class=card><div class=cav>${esc(ep.tip.text)}</div></div>
${ep.tip.also ? `<div class=also>${esc(ep.tip.also)}</div>` : ""}</div>`));
  out.push(page("#ffd36b", `${top("주의")}
<div class=c><div class=honest>솔직 한 줄</div><div class=cav>${esc(ep.caveat)}</div></div>`));
  out.push(page(k.color, `<div class="c center"><div class=sub>오늘의 요약</div>
<div class=big>${(ep.summary || ["직접 재고,", "그대로 적어요"]).map(esc).join("<br>")}</div><div class=pill style="font-family:inherit">${esc(CHANNEL)}</div>
<div class=note>과제·정답·회차별 결과는 설명란 링크에 있어요.<br>AI 음성으로 읽었어요.</div></div>`));
  return out;
}

/** 「새 모델 첫날」 편: 훅 → 모델 카드 → 공식 요점·직접 해 봄 2~4 → 우리가 돌려본 것 → 솔직 한 줄 → 끝. */
function launchScenes(ep) {
  const k = KINDS.launch;
  const m = ep.model;
  const n = ep.steps.length;
  const top = (right) => `<div class=top><span class=brand>${esc(CHANNEL)}</span><span class=chip>${esc(right)}</span></div>`;
  const out = [];
  out.push(page(k.color, `${top(k.label)}
<div class="c center"><div class=hook style="font-size:${[...ep.hook].length > 18 ? 104 : 118}px">${hookHtml(ep.hook, ep.hookEm)}</div>
<div class=pill>🆕 ${esc(m.company)} · ${esc(m.name)}</div></div>
<div class=foot><span>공식 발표는 설명란</span><span>60초</span></div>`));
  out.push(page(k.color, `${top("오늘 나온 모델")}
<div class=c><div class=card><div class=repo style="font-family:inherit">${esc(m.name)}</div>
<div class=desc>${esc(ep.oneLiner)}</div>
<div class=facts><b class=star>${esc(m.released)} 발표</b><b>${esc(m.company)}</b></div>
<div class=asof>공식 발표 기준 · 소문·유출은 다루지 않아요</div></div></div>
<div class=foot><span>요점은 우리 말로 다시 썼어요</span></div>`));
  ep.steps.forEach((s, i) => {
    out.push(page(k.color, `${top(`${s.tag || "공식 발표"} ${i + 1} / ${n}`)}<div class=bar><i style="width:${((i + 1) / n) * 100}%"></i></div>
<div class=c><div class=no>${i + 1}</div><h1>${esc(s.title)}</h1><div class=body>${esc(s.body)}</div></div>
<div class=foot><span>${s.tag === "직접 해 봄" ? `OIYO 직접 실행 · ${esc(ep.test.ranAt)}` : `${esc(m.company)} 공식 발표`}</span></div>`));
  });
  out.push(page(k.color, `${top("직접 돌려봤어요")}
<div class=c><div class=label>${esc(ep.test.label || "우리가 해 본 것")}</div>
<div class=term><div class=tb><i></i><i></i><i></i></div><pre>${cmdHtml(ep.test.where).replace(/^/, "<b>&gt;</b> ")}</pre></div>
${ep.test.also ? `<div class=also>${esc(ep.test.also)}</div>` : ""}</div>
<div class=foot><span>OIYO 직접 실행 · ${esc(ep.test.ranAt)}</span></div>`));
  out.push(page("#ffd36b", `${top("주의")}
<div class=c><div class=honest>솔직 한 줄</div><div class=cav>${esc(ep.caveat)}</div></div>
<div class=foot><span>${esc(m.name)}</span></div>`));
  out.push(page(k.color, `<div class="c center"><div class=sub>공식 발표 링크는<br>설명란 첫 줄에</div>
<div class=big>새 모델 첫날,<br>직접 돌려본 것</div><div class=pill>${esc(CHANNEL)} · 새 모델 첫날</div>
<div class=note>발표 화면·영상은 쓰지 않았어요. 화면은 OIYO가 만든 글자 카드예요.<br>AI 음성으로 읽었어요.</div></div>`));
  return out;
}

function scenes(ep) {
  if (isTest(ep)) return testScenes(ep);
  if (isLaunch(ep)) return launchScenes(ep);
  if (isTalk(ep)) return talkScenes(ep);
  if (isCourse(ep)) return courseScenes(ep);
  const k = KINDS[ep.kind];
  const r = ep.repo;
  const [owner, name] = r.fullName.split("/");
  const n = ep.steps.length;
  const top = (right) => `<div class=top><span class=brand>${esc(CHANNEL)}</span><span class=chip>${esc(right)}</span></div>`;
  const out = [];
  out.push(page(k.color, `${top(k.label)}
<div class="c center"><div class=hook style="font-size:${[...ep.hook].length > 18 ? 104 : 118}px">${hookHtml(ep.hook, ep.hookEm)}</div>
<div class=pill>★ ${esc(starsLabel(r.stars))} · ${esc(r.fullName)}</div></div>
<div class=foot><span>링크는 설명란</span><span>60초</span></div>`));
  out.push(page(k.color, `${top("오늘의 저장소")}
<div class=c><div class=card><div class=repo><span>${esc(owner)}/</span>${esc(name)}</div>
<div class=desc>${esc(ep.oneLiner)}</div>
<div class=facts><b class=star>★ ${esc(starsLabel(r.stars))}</b>${r.license ? `<b>${esc(r.license)}</b>` : ""}${r.language ? `<b>${esc(r.language)}</b>` : ""}</div>
<div class=asof>${esc(r.checkedAt)} GitHub 기준</div></div></div>
<div class=foot><span>github.com/${esc(r.fullName)}</span></div>`));
  ep.steps.forEach((s, i) => {
    out.push(page(k.color, `${top(`${i + 1} / ${n}`)}<div class=bar><i style="width:${((i + 1) / n) * 100}%"></i></div>
<div class=c><div class=no>${i + 1}</div><h1>${esc(s.title)}</h1><div class=body>${esc(s.body)}</div></div>
<div class=foot><span>${esc(name)}</span></div>`));
  });
  out.push(page(k.color, `${top("설치")}
<div class=c><div class=label>${esc(ep.install.label || "설치")}</div>
<div class=term><div class=tb><i></i><i></i><i></i></div><pre><b>&gt;</b> ${cmdHtml(ep.install.cmd)}</pre></div>
${ep.install.also ? `<div class=also>${esc(ep.install.also)}</div>` : ""}</div>
<div class=foot><span>README 설치 안내 기준</span></div>`));
  out.push(page("#ffd36b", `${top("주의")}
<div class=c><div class=honest>솔직 한 줄</div><div class=cav>${esc(ep.caveat)}</div></div>
<div class=foot><span>${esc(name)}</span></div>`));
  out.push(page(k.color, `<div class="c center"><div class=sub>저장소 링크·설치 방법은<br>설명란에</div>
<div class=big>매일 하나,<br>60초 깃허브</div><div class=pill>${esc(CHANNEL)}</div>
<div class=note>화면은 OIYO가 만든 글자 카드예요.<br>별 수는 ${esc(r.checkedAt)} 기준이에요.</div></div>`));
  return out;
}

async function main() {
  const ep = loadEpisode();
  const outDir = resolve(arg("--out") || join(root, "reports/tech-picks"));
  const meta = buildMeta(ep);
  const tl = timeline(ep.steps.length);
  const tmp = join(root, ".tmp/tech-picks", ep.id);
  mkdirSync(tmp, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  const setOut = (k, v) => process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);

  const lead = 0.3;
  const lines = narrationLines(ep).map((text, i) => ({
    text: speakKo(text), shown: text,
    start: Math.round((tl.starts[i] + lead) * 100) / 100,
    max: Math.round((tl.durs[i] - lead - tl.fade - 0.2) * 100) / 100,
  }));
  const voice = await prepareVoice({ kind: "tech-picks", id: ep.id, lines, length: tl.length, tmp });
  markVoice(meta, voice);

  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch();
  const pngs = [];
  try {
    const p = await browser.newPage({ viewport: { width: W, height: H } });
    for (const [i, html] of scenes(ep).entries()) {
      const f = join(tmp, `s${i}.html`);
      writeFileSync(f, html);
      await p.goto("file://" + f);
      await p.evaluate(() => document.fonts.ready);
      const png = join(tmp, `s${i}.png`);
      await p.screenshot({ path: png });
      pngs.push(png);
    }
  } finally { await browser.close(); }

  const wav = join(tmp, "music.wav");
  const seed = [...ep.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100000, 7);
  execFileSync("python3", [join(root, "scripts/econ-shorts/music.py"), wav, String(tl.length), tl.starts.slice(1).map(String).join(","), String(seed)]);

  const fps = 30;
  const zoom = (i, d) => `[${i}:v]scale=${Math.round(W * 1.5)}:${Math.round(H * 1.5)},zoompan=z='min(zoom+0.0005,1.05)':d=${Math.round(d * fps)}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${fps},setsar=1,format=yuv420p[v${i}]`;
  const parts = tl.durs.map((d, i) => zoom(i, d));
  let last = "v0";
  for (let i = 1; i < tl.durs.length; i++) {
    const label = i === tl.durs.length - 1 ? "v" : `x${i}`;
    parts.push(`[${last}][v${i}]xfade=transition=slideleft:duration=${tl.fade}:offset=${tl.starts[i]}[${label}]`);
    last = label;
  }
  const mp4 = join(outDir, `${ep.id}.mp4`);
  execFileSync("ffmpeg", ["-v", "error", "-y",
    ...pngs.flatMap((p, i) => ["-loop", "1", "-t", String(tl.durs[i]), "-i", p]),
    "-i", wav, ...(voice ? ["-i", voice.wav] : []),
    "-filter_complex", [...parts, voice
      ? `[${pngs.length}:a]volume=0.28[m];[${pngs.length + 1}:a]aresample=44100,volume=1.0[n];[m][n]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]`
      : `[${pngs.length}:a]anull[a]`].join(";"),
    "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-r", String(fps), "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "96k", "-t", String(tl.length), "-movflags", "+faststart", mp4]);
  writeFileSync(join(outDir, `${ep.id}.json`), JSON.stringify({ ...meta, length: tl.length, video: `${ep.id}.mp4`, narration: voice ? { engine: voice.engine, voice: voice.voice, key: voice.key } : null, lines: lines.map((l) => l.shown) }, null, 2) + "\n");
  console.log(mp4);
  setOut("id", ep.id);
}

main().catch((e) => { console.error(e); process.exit(1); });
