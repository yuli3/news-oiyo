"""Qwen3-TTS CustomVoice(맥 MLX) 한 줄 합성 도우미 (2026-12-15, Supertonic 대체).

세운 님 결정(2026-12-12·12-15): 음성은 Qwen3-TTS 1.7B CustomVoice 8bit · Sohee 를 기본으로 쓴다.
Supertonic 은 쓰지 않는다. 시스템 기본 음성(Yuna 등)으로 대신하지 않는다.
모델은 맥에만 있다(~/coding/_data/social-voice). GitHub Actions 는 이 파일을 부르지 않고,
맥이 만들어 voice-relay 브랜치에 올린 wav 를 받아 쓴다(scripts/lib/voice-relay.mjs).

환경 변수
  QWEN_MODEL_DIR  CustomVoice snapshot 폴더(model.safetensors 가 든 곳). 비우면 social-voice 아래에서 찾는다.
  QWEN_SPEAKER    기본 Sohee
"""
from __future__ import annotations

import glob
import os
import subprocess
from pathlib import Path

import numpy as np

HUB = Path.home() / "coding/_data/social-voice/models/hf/hub"
NEWS = "Speak Korean clearly and calmly like a friendly news anchor. Keep the words unchanged."
STORY = "Read Korean slowly and warmly, like telling a heartfelt story to an older listener. Keep the words unchanged."


def model_dir() -> Path:
    env = os.environ.get("QWEN_MODEL_DIR")
    if env:
        return Path(env)
    hits = sorted(glob.glob(str(HUB / "models--*CustomVoice*" / "snapshots" / "*" / "model.safetensors")))
    if not hits:
        raise RuntimeError(f"Qwen CustomVoice 모델이 없습니다({HUB}). 시스템 음성으로 대신하지 않습니다.")
    return Path(hits[-1]).parent


class Qwen:
    def __init__(self, instruct: str = NEWS):
        os.environ.setdefault("HF_HUB_OFFLINE", "1")
        os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
        import mlx.core as mx
        from mlx_audio.tts.utils import load_model

        mx.set_memory_limit(6 * 1024**3)
        mx.set_cache_limit(512 * 1024**2)
        self.mx = mx
        self.dir = model_dir()
        if not (self.dir / "model.safetensors").is_file():
            raise RuntimeError(f"모델 파일이 없습니다: {self.dir}")
        self.tts = load_model(str(self.dir))
        self.speaker = os.environ.get("QWEN_SPEAKER", "Sohee")
        self.instruct = instruct
        self.sample_rate = 24000

    def say(self, text: str, instruct: str | None = None) -> np.ndarray:
        self.mx.random.seed(42)
        chunks = []
        for r in self.tts.generate_custom_voice(text=text, language="Korean", speaker=self.speaker,
                                                instruct=instruct or self.instruct, temperature=0.7,
                                                top_p=0.9, max_tokens=768, verbose=False):
            chunks.append(np.asarray(r.audio, dtype=np.float32).reshape(-1))
            self.sample_rate = r.sample_rate
        if not chunks:
            raise RuntimeError("Qwen 이 소리를 만들지 못했습니다")
        w = np.concatenate(chunks)
        if not np.isfinite(w).all() or float(np.sqrt(np.mean(w**2))) < 1e-4:
            raise RuntimeError("소리가 비었거나 깨졌습니다")
        return w


def tempo(w: np.ndarray, sr: int, factor: float) -> np.ndarray:
    """말 빠르기만 바꾼다(음높이 유지, ffmpeg atempo). factor 1.2 = 20% 빠르게."""
    if abs(factor - 1) < 0.01:
        return w
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
         "-filter:a", f"atempo={factor:.3f}", "-f", "f32le", "-"],
        input=w.astype("<f4").tobytes(), capture_output=True, check=True)
    return np.frombuffer(out.stdout, dtype="<f4").copy()
