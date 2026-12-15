#!/usr/bin/env python3
"""소문난썰방 사연 에피소드 낭독: 대본 md → 문장별 wav + segments.json + narration.wav.

  <qwen venv python> narrate.py episodes/ep001-passbook.md --out out/ep001 [--speed 1.0]

대본 규칙: front matter(--- ... ---) 다음, "# " 줄 = 장 제목(화면만), 빈 줄·<!-- --> 무시, 나머지 한 줄 = 한 문장 묶음.
2026-12-15: Supertonic 대신 Qwen3-TTS CustomVoice · Sohee(맥 전용, scripts/voice/qwen_tts.py).
맥이 미리 읽어 voice-relay 브랜치(story/<편>/<대본 해시>/)에 올리고, senior-story.yml 은 그걸 받아 쓴다.
"""
from __future__ import annotations

import argparse
import json
import os
import re
from pathlib import Path

import sys

import wave

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts/voice"))

GAP = 0.55  # 문장 사이 쉼(초). 어르신 청취 기준으로 넉넉히.
CHAPTER_GAP = 1.6  # 장이 바뀔 때 쉼.


def write_wav(path: str, w: np.ndarray, sr: int) -> None:
    """16비트 모노 wav (soundfile 없이, Qwen venv 에 추가 설치가 필요 없게)."""
    with wave.open(path, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes((np.clip(w, -1, 1) * 32767).astype("<i2").tobytes())


def parse(md: str) -> tuple[dict, list[dict]]:
    meta: dict = {}
    body = md
    m = re.match(r"^---\n(.*?)\n---\n", md, re.S)
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip().strip('"')
        body = md[m.end():]
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
    segs, chapter = [], ""
    for line in body.splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("# "):
            chapter = line[2:].strip()
            segs.append({"kind": "chapter", "chapter": chapter, "text": chapter})
            continue
        segs.append({"kind": "line", "chapter": chapter, "text": line})
    return meta, segs


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("script", type=Path)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--speed", type=float, default=1.0)
    args = ap.parse_args()

    from qwen_tts import STORY, Qwen, tempo

    meta, segs = parse(args.script.read_text(encoding="utf-8"))
    tts = Qwen(STORY)
    voice = tts.speaker
    sr = tts.sample_rate
    wd = args.out / "wav"
    wd.mkdir(parents=True, exist_ok=True)

    audio: list[np.ndarray] = []
    t = 0.0
    for i, s in enumerate(segs):
        if s["kind"] == "chapter":
            gap = CHAPTER_GAP if i else 0.8
            audio.append(np.zeros(int(sr * gap), dtype=np.float32))
            s.update(start=round(t, 3), dur=round(gap, 3))
            t += gap
            continue
        w = tempo(tts.say(s["text"]), tts.sample_rate, args.speed)
        if sr != tts.sample_rate:
            sr = tts.sample_rate
        p = wd / f"{i:03d}.wav"
        write_wav(str(p), w, sr)
        pad = np.zeros(int(sr * GAP), dtype=np.float32)
        audio += [w, pad]
        d = len(w) / sr + GAP
        s.update(start=round(t, 3), dur=round(d, 3), wav=p.name)
        t += d
        print(f"{i:03d} {d:5.1f}s {s['text'][:30]}", flush=True)
    audio.append(np.zeros(int(sr * 2.0), dtype=np.float32))
    t += 2.0
    write_wav(str(args.out / "narration.wav"), np.concatenate(audio), sr)
    (args.out / "segments.json").write_text(
        json.dumps({"meta": meta, "engine": "qwen3-tts-customvoice", "voice": voice, "speed": args.speed, "total_sec": round(t, 2), "segments": segs},
                   ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    print(json.dumps({"voice": voice, "total_sec": round(t, 1), "lines": sum(s["kind"] == "line" for s in segs)}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
