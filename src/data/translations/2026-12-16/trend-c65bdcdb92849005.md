---
id: trend-c65bdcdb92849005
title: "Show GN: QALT – 24GB 노트북 GPU 한 대로 223GB DeepSeek-V4.1-Flash-1214를 돌리는 로컬 CUDA/Rust 추론 엔진"
titleKo: "Show GN: QALT – 24GB 노트북 GPU 한 대로 223GB DeepSeek-V4.1-Flash-1214를 돌리는 로컬 CUDA/Rust 추론 엔진"
sourceUrl: https://github.com/kea9997/QALT
summary: "QALT는 24GB 노트북 GPU 한 대로 223GB MoE 모델을 돌리는 로컬 CUDA/Rust 추론 엔진이에요. 64GB RAM과 두 개의 NVMe를 쓰는 환경에서 DeepSeek-V4.1-Flash-1214가 수학 58.05 tok/s, 4K 프리필 682.5 tok/s를 기록했어요. 유휴 시간이 지나면 모델을 내려 VRAM을 0 MiB로 되돌리고 로컬 API는 계속 열어 둬요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-16
---

### QALT란?

QALT는 223GB MoE 모델을 24GB 노트북 GPU 한 대로 돌리는 로컬 CUDA/Rust 추론 엔진이에요. 64GB RAM과 두 개의 NVMe를 쓰는 환경에서 DeepSeek-V4.1-Flash-1214가 수학 58.05 tok/s, 4K 프리필 682.5 tok/s를 기록했어요. 유휴 타이머가 만료되면 모델을 내려 VRAM을 0 MiB로 되돌리고 로컬 API는 계속 열어 둬요.

### 왜 QALT인가

이 실행에서 DeepSeek의 전문가 중 44.5%만 VRAM과 pinned RAM에 들어갔어요. 한국어 작업에서는 전문가 요청의 97.4%가 VRAM에 닿았어요. 차이는 라우터가 어떤 전문가를 반복해서 쓰는지에서 나와요.

- 요청 → 듀얼 API/웹 UI → Rust/CUDA 엔진 순서로 처리해요.
- 엔진은 3-tap MTP와 프롬프트 룩업을 사용해요.
- 3계층 전문가 저장소는 핫 VRAM 캐시, pinned RAM, 병렬 NVMe로 구성돼요.

### 로딩

세 가지 메모리 계층을 쓰고, CUDA·C++17·Rust 코어가 줄무늬 NVMe 읽기와 실행을 겹치며 자주 쓰는 전문가를 VRAM으로 올려요. 서버와 트레이는 numpy, regex, jinja2를 쓰고, 추론에는 PyTorch가 필요 없어요.

- 추측 디코딩: 168.5MB 세 탭 드래프트 헤드(eagle_1214.bin)가 후보 토큰을 예측해요. 프롬프트 룩업은 입력에 이미 있는 연속 부분을 찾고, 타깃 모델이 둘 다 검증해요.
- 네이티브 저비트 커널: Q3_K Engram 디코더가 원본 샤드를 직접 읽어요. IQ2_XXS와 IQ3_XXS MoE 커널은 Q8_1과 __dp4a를 쓰고, Tensor Cores가 프리필을 가속해요. FP8, NVFP4, INT8 KV 형식은 아키텍처에 따라 64K 컨텍스트를 맞추는 데 도움을 줘요.
- 하나의 바이너리에 세 가지 아키텍처: deepseek41(DeepSeek-V4.1-Flash-1214 / 1017), qwen_moe(Qwen3.8-Flash-Next), generic_gguf(Llama, Qwen2, Qwen3, Qwen3.5 Hybrid, Qwen3-MoE, Qwen4-MoE)예요.
- 두 개의 네이티브 API: OpenAI /v1/chat/completions와 Anthropic /v1/messages가 스트리밍과 병렬 도구 호출을 지원하고, 도구 실행은 클라이언트가 해요.
- Windows 트레이와 EN/KO 대시보드: VRAM, RAM, NVMe 활동을 실시간으로 보고, 애니메이션 HUD가 마지막 완료 턴의 MTP 수용률과 전문가 적중률을 보여 줘요. 새 요청이 잠든 모델을 깨워요.

### 벤치마크

측정 환경은 ROG Zephyrus G16, RTX 5090 Laptop 24 GB(sm_120), Intel Core Ultra 9 285H, 64GB DDR5, 듀얼 NVMe, 64K 컨텍스트예요. 디코드는 첫 토큰을 제외하고, TTFT는 첫 토큰까지의 시간이에요. 각 행은 선택된 실행을 보여 주고, 프롬프트 내용, 라우팅 정책, 캐시 상태가 영향을 줘요.

DeepSeek-V4.1-Flash-1214는 IQ2_XXS-Engram-Q3_K, 222.88GB, fast, vram-only, 65,536 토큰, NVMe 61:39 조건이에요. 512토큰 생성에서 룩업만 쓸 때와 1214 EAGLE을 함께 쓸 때의 결과는 다음과 같아요.

- 수학: 28.80 tok/s → 58.05 tok/s
- 숫자: 24.11 tok/s → 30.86 tok/s
- 한국어: 30.79 tok/s → 30.09 tok/s
- 코드: 20.23 tok/s → 21.79 tok/s
- 전체 토큰/전체 디코드 시간: 25.30 tok/s → 31.07 tok/s

그 밖의 측정은 다음과 같아요.

- 4K/8K 프리필: 682.5/662.4 tok/s(추측 꺼짐), 600.2/579.8 tok/s(룩업 + 1214 EAGLE)
- 숫자: 48.48 tok/s(룩업만, 별도 캐시 구성)
- Anthropic 병렬 도구: 30.45 tok/s, 프리필 464.2 tok/s, TTFT 0.73s
- 전문가 상주: 44.5%((1,839 VRAM + 4,997 RAM) / 15,360)
- 홀드아웃 퍼플렉시티: 3.1491(정확)
- 그리디 패리티: PASS(정확)

네 번의 생성에 걸쳐 통합 처리량이 22.8% 늘었어요. 실행마다 사용 가능한 캐시가 달랐고, 가장 빠른 수학 실행에서는 룩업이 모든 제안을 제공했어요. 이 비교만으로는 EAGLE의 효과를 분리할 수 없어요. 하이브리드 숫자는 166개의 MTP 제안 중 165개를 받아들였어요.

같은 엔진으로 두 모델 계열도 측정했어요.

- Qwen3.8-Flash-Next: IQ3_XXS, 70.91GB
- Generic GGUF · DeepSeek-V4.1-Distill-Qwen-9B: Q4_K_M, 5.38GB

1K 프리필은 Generic GGUF에서 2,662.6 tok/s, 4K 프리필은 Qwen3.8-Flash-Next에서 1,943.3 tok/s, Generic GGUF에서 2,557.2 tok/s, 7.85K 프리필은 Qwen3.8-Flash-Next에서 1,904.0 tok/s예요. 숫자는 118.5–122.0 tok/s(Qwen3.8-Flash-Next), 수학은 101.4 tok/s(Qwen3.8-Flash-Next), 코드 디코드는 89.0 tok/s(Qwen3.8-Flash-Next)와 80.5–80.6 tok/s(Generic GGUF), 지속 2.5K는 82.4 tok/s(Qwen3.8-Flash-Next), 한국어는 65.8 tok/s(Qwen3.8-Flash-Next), 웜 PPL은 3.966–4.000(Qwen3.8-Flash-Next)이에요.

메모리는 Qwen3.8-Flash-Next가 전문가의 100%를 VRAM + RAM에 두고 SSD 전문가 읽기가 0 B이며, Generic GGUF는 7,210 MiB VRAM과 64K INT8 KV를 써요. 위 GB 표기는 모델 크기에 이진 단위(GiB)를 써요. Qwen은 fast, vram-only, 네이티브 MTP, 룩업으로 실행했고, 여기서 SSD 읽기는 추론 중 전문가 가져오기를 세어요. 이전 측정은 다른 구성을 다뤄요.

### 내 하드웨어에서 무엇이 돌아가나?

Windows x64 기준 크기 안내이고, 마지막 행만 벤치마크 노트북을 설명해요.

- 16GB VRAM, 32GB RAM, 단일 NVMe: 작은 단일 파일 GGUF를 시도해요. KV 메모리가 빠듯하면 컨텍스트를 줄여요.
- 16GB VRAM, 64GB RAM, 듀얼 NVMe: 더 작은 GPU 캐시 한도로 MoE 오프로드를 시도해요. SSD 읽기를 예상해요.
- 24GB VRAM, 32GB RAM, 단일 NVMe: 9B GGUF로 시작해요. Qwen MoE를 시도하기 전에 ram_mib를 낮춰요.
- 24GB VRAM, 64GB RAM, 듀얼 NVMe: 줄무늬 전문가로 DeepSeek 1214를 쓰거나 상주 전문가로 Qwen3.8을 써요.

### 빠른 시작

1. 클론과 빌드

Visual Studio용 x64 Developer PowerShell에서 Git, MSVC C++17, cuBLAS가 포함된 CUDA 13(CUDA_PATH), Rust(rustc), Python 3.12를 열고 진행해요. Python 3.10이 런타임 최소 버전이고, 패킹과 드래프트 검증에는 3.11 이상을 써요. Windows 빌드는 가능하면 CMake와 Ninja를 쓰고, 아니면 컴파일러를 직접 호출해요.

- git clone https://github.com/kea9997/QALT.git
- cd QALT
- .\setup.ps1 -Build

설정은 .venv를 만들고 런타임 패키지 세 개를 설치하며, qalt.json이 없을 때만 예제를 복사하고 sm_86, sm_89, sm_120용으로 빌드해요. 기존 바이너리가 있으면 -Build를 빼요. 특정 인터프리터를 쓰려면 -Python을 쓰고, 그 인터프리터에 직접 설치하려면 -SkipVenv를 써요.

2. DeepSeek 1214 가속

새 Windows 설치에서는 위 빌드 명령 대신 .\setup.ps1 -Build -DeepSeek1214를 실행해요. 새 구성에서 1214를 선택하고 기존 qalt.json은 보존해요. GGUF는 B 단계에서 따로 받아요.

기존 체크아웃에서는 저장소 루트에서 Python 3.11 이상으로 다음 명령을 실행해 가속 패키지를 설치해요. 설치와 검증은 Linux에서도 되고, Linux 빌드는 현재 CUDA 프로브만 다뤄요.

- python src/install_1214.py
- python src/install_1214.py --verify

설치 프로그램은 140MB ZIP과 네 개 파일의 고정된 SHA256을 확인해요. 설치에는 320MB 여유를 두세요. 오프라인 설치에서는 첫 명령 뒤에 --archive <path-to-zip>를 붙여요. --verify는 다운로드 없이 로컬 파일을 확인해요. 충돌하는 파일이 있으면 설치가 멈추고, 사용자 지정 가중치를 유지하려면 별도 체크아웃을 써요.

3. 환경 확인과 모델 선택

- .\qalt.cmd doctor

doctor는 python src\doctor.py로 setup 전에도 실행돼요. 새 클론에서는 가중치 없음이 정상이에요. 아래 A 또는 B를 골라요. qalt.json 최상위에 models와 함께 default_model을 설정하고, 경로는 저장소 루트 기준으로 풀리며, 쓰지 않는 예제는 지울 수 있어요.

A. 이미 가진 파일로 60초 GGUF 확인

"default_model": "local-gguf"로 두고, models → local-gguf 아래에서 샤드를 ["models/my-model.gguf"] 같은 한 요소 목록이나 같은 목록의 절대 경로로 바꿔요. 퀀트는 파일과 맞추고, 예제는 Q4_K_M과 INT8 KV를 써요. 지원 레이아웃과 호환 토크나이저, 텐서 타입을 써야 하고, 다운로드와 로드 시간은 모델에 따라 달라요.

B. 듀얼 NVMe에서 DeepSeek-V4.1-Flash-1214 실행

AtomicChat에서 IQ2_XXS-Engram-Q3_K 샤드 일곱 개를 hf CLI나 수동으로 받아요. 다운로드와 패킹된 가중치 공간을 확보하고, 다른 NVMe의 새 디렉터리에 스트라이프 A를 두세요. 스트라이프 B와 코어는 models/ds1214 아래에 둬요.

- hf download AtomicChat/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF --include "IQ2_XXS-Engram-Q3_K/*.gguf" --local-dir downloads/ds1214
- $a = Read-Host "Stripe A folder on second NVMe"
- .\.venv\Scripts\python.exe src/qalt_pack.py pack-deepseek --shards downloads/ds1214/IQ2_XXS-Engram-Q3_K --out-a "$a" --out-b models/ds1214 --ratio 61:39

"default_model": "deepseek-v4.1-flash-1214-iq2-xxs"로 두고 원래 Engram 샤드는 그대로 둬요. 패킹 매니페스트가 그 경로와 두 스트라이프를 기록해요. 프롬프트 룩업만 쓰려면 "eagle_path": null로 두고, 기존 구성에서는 예제의 1214 항목과 비교해요. eagle_path=eagle/eagle_1214.bin, expert_rank=models/hot_experts_general.bin, prompt_lookup=true, spec_max=7, mtp_max=1, spec_min_p=0.85예요.

4. 실행과 대시보드 열기

- .\qalt.cmd doctor --strict
- .\qalt-tray.cmd
- Start-Process http://127.0.0.1:8089/

B에서 models/hot_experts_general.bin이 없으면 트레이 명령을 .\qalt-server.cmd --no-prewarm-ram으로 바꾸고 브라우저에서 대시보드를 열어요. 기본 설정의 포그라운드 서버는 .\qalt-server.cmd로 실행하고, 런처는 한 번에 하나만 실행해요.

트레이는 대기 상태로 시작해요. 분홍색 Q를 클릭하고 메시지를 보내면 첫 요청은 모델 로드를 기다려요. 유휴 언로드는 기본 20분이에요. 인증 없는 API는 루프백에 두고, cache/kv_snapshots/의 자동 KV 스냅샷에는 복구 가능한 프롬프트 텍스트가 들어갈 수 있어요. 자동 저장을 끄려면 .\qalt-server.cmd --no-auto-snapshot을 써요.

### 에이전트와 도구 연결

GET /v1/models에서 활성 ID를 쓰고, 예제는 local-gguf를 써요. Cline, Cursor, Open WebUI에서는 OpenAI 호환 제공자를 고르고, 클라이언트가 호스트 루프백에 접근할 수 있으면 http://127.0.0.1:8089/v1을 입력해요. 아래 키는 자리표시자예요.

- curl, OpenAI/Anthropic(Bash): http://127.0.0.1:8089/v1/chat/completions와 http://127.0.0.1:8089/v1/messages에 local-gguf, max_tokens 128, KV 캐싱 설명 메시지를 보내요.
- Claude Code, PowerShell: ANTHROPIC_BASE_URL은 http://127.0.0.1:8089, ANTHROPIC_API_KEY는 local, ANTHROPIC_MODEL은 local-gguf, CLAUDE_CODE_MAX_CONTEXT_TOKENS는 65536으로 두고 claude를 실행해요.
- Python, OpenAI SDK(python -m pip install openai): OpenAI 클라이언트의 base_url을 http://127.0.0.1:8089/v1, api_key를 local로 두고 chat.completions.create에서 model local-gguf, max_tokens 128, KV 캐싱 설명 메시지를 보낸 뒤 reply.choices[0].message.content를 출력해요.
- Hermes Agent: config.yaml에 이 제공자를 합치고 custom:local-qalt를 선택해요. base_url은 http://127.0.0.1:8089/v1, api_mode는 chat_completions, api_key는 local-only, default_model은 local-gguf, context_length는 65536이에요.

### 고급 설정과 로드맵

- 저장소 성능은 `.\qalt.cmd probe --drives X:,Y:`로 드라이브 읽기 속도를 재서 맞춰요. 패킹은 `--ratio`에 합이 100인 두 비율을 받고, 중단되면 같은 인자로 이어서 할 수 있어요.
- 라우팅 프리셋은 세 가지예요. exact는 선택된 경로를 모두 유지해 동일성 검사에 쓰고, balanced는 전송량을 줄이려고 보수적으로 가지치기하며, fast는 캐시된 전문가를 우선해요. fast로 바꾸기 전에 자기 프롬프트로 품질을 확인하라고 권해요.
- Linux는 현재 CUDA 프로브 빌드만 되고, 추론은 Windows GPU 한 대에서만 돌아가요. 저장소·워커 계층을 Linux로 옮기고 다중 GPU 전송을 측정하는 것이 로드맵이에요.
- 라이선스는 MIT이고, 모델과 토크나이저 라이선스는 따로 적용돼요.

