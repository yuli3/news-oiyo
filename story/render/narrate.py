#!/usr/bin/env python3
"""사연먼저읽을게요 에피소드 낭독: 대본 md → 문장별 wav + segments.json + narration.wav.

  SUPERTONIC_CACHE_DIR=<supertonic-3 모델 폴더의 부모> \
  python3 narrate.py episodes/ep001-passbook.md --out out/ep001 [--voice F3] [--speed 0.92]

대본 규칙: front matter(--- ... ---) 다음, "# " 줄 = 장 제목(화면만), 빈 줄·<!-- --> 무시, 나머지 한 줄 = 한 문장 묶음.
모델은 기본으로 내려받지 않는다(SUPERTONIC_AUTO_DOWNLOAD=1 이면 내려받음). Mac: ~/coding/research/voice-lab-2026-11-24/models/supertonic.
"""
from __future__ import annotations

import argparse
import json
import os
import re
from pathlib import Path

import numpy as np
import soundfile as sf

GAP = 0.55  # 문장 사이 쉼(초). 어르신 청취 기준으로 넉넉히.
CHAPTER_GAP = 1.6  # 장이 바뀔 때 쉼.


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
    ap.add_argument("--voice", default="")
    ap.add_argument("--speed", type=float, default=0.92)
    ap.add_argument("--steps", type=int, default=8)
    args = ap.parse_args()

    from supertonic import TTS

    meta, segs = parse(args.script.read_text(encoding="utf-8"))
    voice = args.voice or (meta.get("voice", "F3").split()[1] if meta.get("voice", "").startswith("supertonic") else "F3")
    # GitHub Actions(news-oiyo senior-story.yml)는 SUPERTONIC_AUTO_DOWNLOAD=1 로 모델을 내려받아 캐시한다.
    tts = TTS(model="supertonic-3", auto_download=os.environ.get("SUPERTONIC_AUTO_DOWNLOAD") == "1")
    style = tts.get_voice_style(voice)
    sr = tts.sample_rate if hasattr(tts, "sample_rate") else 44100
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
        wav, _ = tts.synthesize(s["text"], voice_style=style, lang="ko", total_steps=args.steps, speed=args.speed)
        w = np.asarray(wav, dtype=np.float32).reshape(-1)
        p = wd / f"{i:03d}.wav"
        sf.write(str(p), w, sr)
        pad = np.zeros(int(sr * GAP), dtype=np.float32)
        audio += [w, pad]
        d = len(w) / sr + GAP
        s.update(start=round(t, 3), dur=round(d, 3), wav=p.name)
        t += d
        print(f"{i:03d} {d:5.1f}s {s['text'][:30]}", flush=True)
    audio.append(np.zeros(int(sr * 2.0), dtype=np.float32))
    t += 2.0
    sf.write(str(args.out / "narration.wav"), np.concatenate(audio), sr)
    (args.out / "segments.json").write_text(
        json.dumps({"meta": meta, "voice": voice, "speed": args.speed, "total_sec": round(t, 2), "segments": segs},
                   ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    print(json.dumps({"voice": voice, "total_sec": round(t, 1), "lines": sum(s["kind"] == "line" for s in segs)}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
