"""기운 1/20·1/21·1/23 목소리: Qwen3-TTS Sohee NEWS, 한 프로세스에서 한 줄씩(메모리 6GB 상한), atempo 1.1.
python3 make_voice.py <news-oiyo 경로> [이름...]  → 같은 폴더 out/<이름>.wav"""
import sys, wave
from pathlib import Path
import numpy as np
here = Path(__file__).resolve().parent
sys.path.insert(0, str(Path(sys.argv[1]) / "scripts/voice"))
from qwen_tts import Qwen, tempo
only = set(sys.argv[2:])
out = here / "out"; out.mkdir(exist_ok=True)
q = Qwen()
for line in (here / "lines.tsv").read_text(encoding="utf-8").splitlines():
    name, text = line.split("\t")
    if only and name not in only: continue
    w = tempo(q.say(text.replace("|", " ")), q.sample_rate, 1.1)
    w = (np.clip(w, -1, 1) * 32767).astype("<i2")
    with wave.open(str(out / f"{name}.wav"), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(q.sample_rate); f.writeframes(w.tobytes())
    print("ok", name, round(len(w) / q.sample_rate, 2), flush=True)
