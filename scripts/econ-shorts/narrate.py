#!/usr/bin/env python3
"""쇼츠 나레이션 (2026-11-24, 2026-12-15 Qwen3-TTS 로 바꿈). 맥에서만 돈다.

입력 JSON 은 렌더 스크립트가 만든 장면별 문장 목록이다:
  [{"text": "읽을 문장", "start": 0.35, "max": 2.6}, ...]
문장마다 지정한 시작 시각에 놓고, 장면보다 길면 말 속도를 올려(최대 1.45배) 장면 안에 맞춘다.
그래도 넘치면 장면 끝에서 짧게 줄여 끊는다. 결과는 영상 길이와 같은 모노 wav.

  <qwen venv python> narrate.py <문장.json> <출력.wav> <길이초>

음성: Qwen3-TTS 1.7B CustomVoice · Sohee (scripts/voice/qwen_tts.py). Supertonic 은 쓰지 않는다(세운 님 12-15).
영상 설명과 끝 장면 음성에 "AI 음성"임을 밝힌다.
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "voice"))
from qwen_tts import NEWS, Qwen, tempo  # noqa: E402

MAX_SPEED = 1.45


def main():
    src, out, length = sys.argv[1], sys.argv[2], float(sys.argv[3])
    segs = json.load(open(src, encoding="utf-8"))

    tts = Qwen(NEWS)
    track = None
    report = []

    for seg in segs:
        text, start, room = seg["text"], float(seg["start"]), float(seg["max"])
        w = tts.say(text)
        sr = tts.sample_rate
        if track is None:
            track = np.zeros(int(sr * length) + sr, dtype=np.float32)
        dur = len(w) / sr
        speed = 1.0
        if dur > room:
            speed = min(MAX_SPEED, dur / room * 1.02)
            w = tempo(w, sr, speed)
        keep = min(len(w), int(room * sr))
        cut = keep < len(w)
        if cut:  # 그래도 넘치면 0.12초 페이드아웃으로 끊는다
            fade = min(keep, int(0.12 * sr))
            w = w[:keep].copy()
            w[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        a = int(start * sr)
        b = min(len(track), a + len(w))
        track[a:b] += w[: b - a]
        report.append({"start": start, "room": room, "spoken": round(len(w) / sr, 2), "speed": round(speed, 2), "cut": cut})

    sr = tts.sample_rate
    track = track[: int(sr * length)]
    peak = float(np.max(np.abs(track))) or 1.0
    track = track / peak * 0.89  # -1 dBFS
    pcm = (np.clip(track, -1, 1) * 32767).astype("<i2")
    with wave.open(out, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes(pcm.tobytes())
    print(json.dumps({"engine": "qwen3-tts-customvoice", "voice": tts.speaker, "sampleRate": sr, "segments": report}, ensure_ascii=False))


if __name__ == "__main__":
    main()
