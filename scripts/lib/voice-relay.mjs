// 쇼츠 나레이션 받아 오기 (2026-12-15). 세운 님 결정: Supertonic 을 쓰지 않고 Qwen3-TTS CustomVoice 를 쓴다.
// Qwen 은 맥(MLX)에서만 돌아서, 맥이 문장 목록으로 목소리를 먼저 만들어 봇 전용 브랜치 voice-relay 에 올린다
// (scripts/voice/mac-relay.mjs, 맥 Hermes 예약). GitHub Actions 렌더는 같은 문장 목록의 해시로 그 wav 를 받아 쓴다.
// 문장·시각이 하나라도 다르면 해시가 달라 받지 않는다(어긋난 목소리를 붙이지 않음). 없으면 배경음만으로 만든다.
//
//   NARRATION=off          나레이션 끄기
//   NARRATION_ENGINE=local 맥에서 직접 만들기(QWEN_PYTHON = social-voice venv python)
//   --plan-only <파일>     렌더하지 않고 문장 계획만 파일에 쓰고 끝낸다(맥 relay 가 쓴다)
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const RELAY_RAW = "https://raw.githubusercontent.com/yuli3/news-oiyo/voice-relay";
export const ENGINE = "qwen3-tts-customvoice";

/** 문장 목록과 영상 길이로 정한 열쇠. 엔진·화자를 바꾸면 v 를 올린다. */
export function voiceKey(lines, length) {
  const body = JSON.stringify({ v: "qwen-sohee-1", length, lines: lines.map(({ text, start, max }) => ({ text, start, max })) });
  return createHash("sha256").update(body).digest("hex").slice(0, 16);
}

const argv = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };

/**
 * 나레이션 wav 를 준비한다. 돌려주는 값: { wav, engine, voice, segments } 또는 null.
 * --plan-only 가 있으면 계획만 쓰고 프로세스를 끝낸다(렌더 전에 부를 것).
 */
export async function prepareVoice({ kind, id, lines, length, tmp, extra = {} }) {
  const key = voiceKey(lines, length);
  const plan = argv("--plan-only");
  if (plan) {
    writeFileSync(plan, JSON.stringify({ kind, id, key, length, lines, ...extra }, null, 2) + "\n");
    console.log(`계획: ${kind}/${key} (${lines.length}줄)`);
    process.exit(0);
  }
  if ((process.env.NARRATION || "") === "off") return null;
  const wav = join(tmp, process.env.NARRATION_ENGINE === "local" ? "voice.wav" : "voice.m4a");
  if (process.env.NARRATION_ENGINE === "local") {
    const seg = join(tmp, "narration.json");
    writeFileSync(seg, JSON.stringify(lines, null, 2));
    const py = process.env.QWEN_PYTHON || "python3";
    const rep = execFileSync(py, [join(root, "scripts/econ-shorts/narrate.py"), seg, wav, String(length)], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
    return { wav, key, ...JSON.parse(rep.trim().split("\n").pop()) };
  }
  try {
    const [a, j] = await Promise.all([fetch(`${RELAY_RAW}/${kind}/${key}.m4a`), fetch(`${RELAY_RAW}/${kind}/${key}.json`)]);
    if (!a.ok) throw new Error(`voice-relay/${kind}/${key}.m4a ${a.status}`);
    writeFileSync(wav, Buffer.from(await a.arrayBuffer()));
    const rep = j.ok ? await j.json() : {};
    console.log(`나레이션 받음: ${kind}/${key} (${rep.engine || ENGINE}, ${rep.voice || "Sohee"})`);
    return { wav, key, engine: rep.engine || ENGINE, voice: rep.voice || "Sohee", segments: rep.segments || [] };
  } catch (e) {
    console.warn(`맥이 만든 목소리가 아직 없어 배경음만 씁니다: ${e.message}`);
    return null;
  }
}

export const kstDate = (d) => new Date(d.getTime() + 9 * 3600_000).toISOString().slice(0, 10);

/** 경제 속보: 맥이 그날 목소리를 만들 때 고른 발표 목록(voice-relay/econ/<날짜>.items.json). 없으면 null. */
export async function relayEconItems(now) {
  if ((process.env.NARRATION || "") === "off") return null;
  try {
    const r = await fetch(`${RELAY_RAW}/econ/${kstDate(now)}.items.json`);
    if (!r.ok) return null;
    const items = await r.json();
    if (!Array.isArray(items) || !items.length) return null;
    console.log(`맥이 고른 발표 ${items.length}건을 씁니다.`);
    return items;
  } catch { return null; }
}

/** 설명란 한 줄과 메타 표시. */
export function markVoice(meta, voice) {
  if (!voice) return;
  meta.youtube.containsSyntheticMedia = true;
  meta.youtube.description = meta.youtube.description.replace("\n\n#", "\n\nAI 낭독: Qwen3-TTS(합성 음성)\n\n#");
}
