---
id: trend-090bae5c28bd6fcc
title: "Show HN: Inferrax – Rust and Metal 4.1 LLM engine running 95B MoE in 23 GiB"
titleKo: "Show HN: Inferrax – Rust와 Metal 4.1 기반 LLM 엔진, 23 GiB에서 95B MoE 실행"
sourceUrl: https://github.com/erfanzar/inferrex
summary: "Inferrax는 Apple Silicon용 독립 Rust + Metal 4.1 LLM 추론·서빙 엔진이에요. MLX SafeTensors 체크포인트를 Python이나 MLX 런타임, llama.cpp 없이 직접 읽고, 95B-A7B MoE 모델을 약 23 GiB 통합 메모리에서 실행한다고 소개해요. M5 Max 환경에서 벤치마크와 사용법, 지원 아키텍처, 저장소 구조 등을 담고 있어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-24
---

원문 GitHub README를 끝까지 읽고 정리했어요. 저장소 이름은 inferrex지만 README와 실행 파일 이름은 Inferrax예요.

### Inferrax 소개

Inferrax는 Apple Silicon을 위한 독립 Rust + Metal 4.1 LLM 추론·서빙 엔진이에요. Rust와 Metal 4.1로 처음부터 만든 추론 전용 LLM 엔진이자 OpenAI/Anthropic 서버이고, Python이나 MLX 런타임, llama.cpp 없이 MLX SafeTensors 체크포인트를 읽기 전용 mmap으로 직접 읽어요. 95B-A7B MoE 모델을 약 23 GiB의 통합 메모리에서 호스팅해요.

테스트 환경은 Apple M5 Max(40-core GPU, 64 GiB, macOS 27.3, Metal 4.1)예요. 그리디 디코딩, 128개 출력 토큰, Mach phys_footprint 최고 메모리 기준으로 측정했고, 전체 방법론과 재현 스크립트는 BENCHMARKS.md에 있어요.

Apple Silicon macOS에서만 동작해요. Metal 4.1 NAX tensor_ops::matmul2d 커널은 M5에서 자동으로 활성화되고 Metal 3+에서는 깔끔하게 대체돼요. 추론 전용이며 텍스트만 실행하는 런타임이라, 멀티모달 첨부 파일은 결정적 자리표시자로 정규화돼 프리픽스 캐시가 유지돼요.

### 실행 예시

빌드는 `cargo build --release --locked`로 해요.

`--quant mxfp4 --expert-cache-mib 19456`을 사용하면 32–36 GiB M5 Pro에서 95B-A7B MoE(디스크에 46.55 GiB)를 약 23 GiB RAM에서 호스팅할 수 있어요.

```
./target/release/inferrax serve /path/to/Mistral-Large-5-95B-A7B \
 --quant mxfp4 --expert-cache-mib 19456 --max-model-len 131072 --cc 4 --port 8085
```

Qwen4-35B-A3B에는 MXFP4 DFlash2 추측 디코딩을 붙여 실행할 수 있어요. 예시에서는 275 tok/s와 정확한 그리디 패리티를 언급해요.

```
./target/release/inferrax serve /path/to/Qwen4-35B-A3B-MLX-4bit \
 --draft /path/to/Qwen4-35B-A3B-Dflash2 --draft-format mxfp4 --cc 4 --port 8080
```

OpenAI SDK나 Claude Code를 이 서버에 바로 연결할 수 있어요.

```
ANTHROPIC_BASE_URL=http://127.0.0.1:8085 ANTHROPIC_API_KEY=local claude
```

### 설계 방식

기존 로컬 런타임은 전체 모델을 통합 메모리에 로드하거나 mmap 폴트하는 방식이에요. 95B-A7B MoE 체크포인트는 디스크에 46.55 GiB이고 레이어당 512개의 라우팅 전문가가 있는데, 전체 모델 로드는 Apple MLX에서 42.6 GiB를 차지해 32–36 GiB Pro Mac을 넘치게 하고 64 GiB M5 Max에서도 macOS 스왑을 +5.2 GiB 추가해요.

그런데 토큰마다 512개 전문가 중 10개만 활성화돼요(1.95%). 실제 세션은 작업 집합이 크게 치우쳐 있어 체크포인트의 50% 이상이 SSD에 남을 필요가 없어요.

- 제로 이지어 전문가 로드: SafeTensors 샤드는 읽기 전용으로 메모리 매핑되고, 라우팅되지 않은 공유 가중치는 로드 시 MXFP4/NVFP4로 재양자화돼요(4.31 GiB → 2.27 GiB).
- 라우팅 전용 프리필과 겹친 I/O: 약 0.8 ms Metal 라우터 디스패치가 정확한 top_k 전문가 ID를 선택하고, 없는 전문가만 멀티스레드 스토리지 읽기를 시작하는 동안 GPU 어텐션과 공유 FFN이 병렬로 실행돼요.
- 하드 상한 SLRU GPU 슬랩 풀: 뜨거운 라우팅 전문가는 고정 크기 Metal 슬랩에 고정되고, 일회성 프리필 스캔은 macOS 스왑을 건드리지 않고 깔끔하게 교체돼요(모든 실행에서 스왑 0 B).
- 융합된 Metal 4.1 NAX와 검증된 추측: `quant_nax_hyb_128x64` 프리필, 4행 SIMD `quant_simt_q512` 디코드, 대상 검증 DFlash2 또는 네이티브 MTP 추측과 대기 없는 지연 상태 롤백을 사용해요.

### M5 Pro에서 95B-A7B 호스팅

`--quant mxfp4 --expert-cache-mib 19456`을 쓰면 전체 Mach 최고 물리 메모리는 23.19 GiB로 유지돼요. 공유 2.27 GiB, SLRU 슬랩 풀 19.00 GiB, FP16 KV/GDP/아레나 1.92 GiB의 합이에요. 36 GiB M5 Pro의 기본 GPU 유선 상한 약 27 GiB보다 충분히 낮으면서 전체 RAM Apple MLX보다 1.55× 빠르게 실행돼요.

더 낮은 상한에서는 OOM이나 시스템 스왑 스래싱 없이 부드럽게 성능이 떨어져요. `--expert-cache-mib 16384`는 20.3 GiB에서 52.8 tok/s, `--expert-cache-mib 12288`은 16.1 GiB에서 25.5 tok/s예요.

### 라이브 터미널 텔레메트리

`inferrax serve`에는 의존성이 없는 OpenAI + Anthropic HTTP/SSE 서버가 포함돼요. `/v1/chat/completions`, `/v1/completions`, `/v1/messages`, `/v1/messages/count_tokens`, `/v1/models`, `/health`를 지원해요. 스트리밍 추론 및 도구 호출 파서, 다중 체크포인트 롤링 프리픽스 캐시가 있어 편집된 메시지, 서식이 바뀐 도구 JSON, 정지 시퀀스 중단에도 살아남아요. 라이브 24비트 트루컬러 브라유 텔레메트리 HUD도 있고, `--plain`으로 스크롤 로그를 볼 수 있어요.

다른 CLI 명령은 다음과 같아요.

```
./target/release/inferrax chat /path/to/model --thinking high
./target/release/inferrax inspect /path/to/model
./target/release/inferrax generate /path/to/model " Hello " 32
./target/release/inferrax bench
```

`chat`은 대화형 채팅과 `/stats` 브라유 HUD를 제공하고, `inspect`는 체크포인트 스캐너와 dtype 풋프린트 차트를 제공해요. `generate`는 직접 그리디 텍스트 생성을 하고, `bench`는 검증된 상주 Metal MoE 마이크로벤치마크를 실행해요.

### 벤치마크

모든 타이밍은 Apple M5 Max(40-core GPU, 18-core CPU, 64 GiB 통합 메모리, macOS 27.3, Metal 4.1)에서 릴리스 빌드, 그리디 디코딩, 128개 생성 토큰, 따뜻한 가중치와 새 KV/순환 상태 기준으로 측정했어요. 재현에는 BENCHMARKS.md와 benchmarks/compare.py를 사용해요.

#### 모델 1 — Qwen4-35B-A3B

4-bit MoE로 총 35B, 활성 3B예요.

- Apple MLX(`mlx 0.32.5`, 전체 로드): 코딩 디코드 81.5 tok/s, 코딩 TTFT 55.4 ms, 채팅 디코드 84.9 tok/s, 채팅 TTFT 65.4 ms, 최고 물리 풋프린트 19.72 GiB예요.
- inferrax(일반 그리디): 코딩 디코드 182.8 tok/s(2.2×), 코딩 TTFT 71.0 ms, 채팅 디코드 181.1 tok/s(2.1×), 채팅 TTFT 88.2 ms, 최고 물리 풋프린트 11.0–12.5 GiB예요.
- inferrax + DFlash2(`mxfp4`, 정확한 패리티): 코딩 디코드 274.9 tok/s(3.37×), 코딩 TTFT 74.3 ms, 채팅 디코드 227.5 tok/s(2.68×), 채팅 TTFT 92.7 ms, 최고 물리 풋프린트 12.51 GiB예요.

#### 모델 2 — Mistral 5 95B-A7B

MoE + MTP이고 디스크에 46.55 GiB예요.

- Apple MLX(`mlx 0.32.5 + omlx 0.8.8`, 전체 로드): 워름 디코드 58.8 tok/s, 워름 TTFT 72–82 ms, MTP Acc —, 최고 물리 풋프린트 42.62 GiB, 추가 스왑 +5.20 GiB예요.
- inferrax `mxfp4` + MTP(12 GiB 상한): 워름 디코드 25.5 tok/s, 워름 TTFT 572 ms, MTP Acc 61.4%, 최고 물리 풋프린트 16.08 GiB, 추가 스왑 0.00 GiB예요.
- inferrax `mxfp4` + MTP(16 GiB 상한): 워름 디코드 52.8 tok/s, 워름 TTFT 253 ms, MTP Acc 61.2%, 최고 물리 풋프린트 20.32 GiB, 추가 스왑 0.00 GiB예요.
- inferrax `mxfp4` + MTP(19 GiB 상한 — M5 Pro): 워름 디코드 91.1 tok/s(1.55×), 워름 TTFT 166 ms, MTP Acc 66.4%, 최고 물리 풋프린트 23.19 GiB, 추가 스왑 0.00 GiB예요.
- inferrax `mxfp4` + MTP(28 GiB 상한 — 전체 워름): 워름 디코드 160.1 tok/s(2.72×), 워름 TTFT 105 ms, MTP Acc 61.3%, 최고 물리 풋프린트 24.95 GiB, 추가 스왑 0.00 GiB예요.

### 로드 시 공유 가중치 양자화

기본적으로 작은 라우터/게이트, 넓은 잔차 `mix_weight`, `.mtp` 레이어, 라우팅 전문가, `lm_head`(4비트 형식 미만)는 네이티브 정밀도로 남아요. `examples/quant_kld.rs`로 245스텝 동안 수정하지 않은 네이티브 기준 전체 어휘 KLD를 측정했어요.

- native(기본): 공유 RAM 4.31 GiB, 평균 KLD 0.00000, Top-1/Top-5 100.0%/100.0%, 일반(lookahead=0) 72.6 tok/s, 내장 MTP(lookahead=3) 140.8 tok/s예요.
- bf16: 7.92 GiB, 0.00170, 98.4%/100.0%, 42.7 tok/s, 103.7 tok/s예요.
- int8-row: 4.08 GiB, 0.00259, 98.0%/100.0%, —, —예요.
- mxfp8: 4.19 GiB, 0.00718, 95.5%/100.0%, —, —예요.
- nvfp4: 2.76 GiB, 0.07640, 83.3%/99.2%, 106.4 tok/s, 171.1 tok/s예요.
- mxfp4: 2.67 GiB, 0.07791, 86.5%/100.0%, 111.3 tok/s, 160.1 tok/s예요.
- int4-row: 2.57 GiB, 0.21265, 76.7%/97.1%, 117.5 tok/s, 175.0 tok/s예요.

llama.cpp에 대해서는, llama.cpp 2.89.0은 GGUF를 요구하고 MLX SafeTensors는 지원하지 않으며 아직 `mistral_large5`를 포함하지 않아요. benchmarks/compare.py의 llama 항목에는 GGUF 사용자를 위한 드롭인 OpenAI SSE 러너가 있고, 자세한 내용은 BENCHMARKS.md에 있어요.

### 지원 아키텍처

- Mistral Large 5(`mistral_large5`): Metal 4.1 NAX 프리필 및 디코드, 3스트림 넓은 잔차, 다단계 GDP, 희소 인덱서 MQA, 클램프된 제곱-ReLU 지름길 MoE를 사용해요. 최대 131,072 토큰(DSA 희소 인덱서)이고 네이티브 MTP를 지원해요.
- Qwen4 MoE(`qwen4_moe_text`): 4스트림 하이퍼커넥션, 샤딩된 n-gram PLE, 하이브리드 GatedDeltaNet + GQA, 라우팅/공유 MoE를 사용해요. 최대 65,536+ 토큰이고 DFlash2(`mxfp4`/int4/int8/bf16)를 지원해요.
- Qwen3.5 / Qwen3-Next(`qwen3_5*`, `qwen3_next`): Metal 4.1 단일-CB 실행과 Walsh-Hadamard 2-bit NAX 프리필(Prism Bonsai 27B)을 사용해요. 64층 밀집 2비트 및 하이브리드 MoE 픽스처를 다뤄요.

### 저장소 구조

- `src/quant.rs`, `native/quant.{metal,inc}`: 12개 형식 가중치 양자화, 동적 활성화 양자화, Metal 4.1 NAX 및 4행 SIMD 커널을 담고 있으며 모든 모델에서 공유해요.
- `src/experts.rs`, `src/checkpoint.rs`: 제로 카피 mmap SafeTensors 로더, 로드 시 재양자화, 상한 SLRU GPU 전문가 슬랩 풀을 담당해요.
- `src/scheduler.rs`, `vendor/surgecore/`: eSurge 연속 배칭, 롤링 프리픽스 캐시와 롤백, 추측 검증을 제공해요.
- `src/dflash2.rs`, `native/dflash2.{metal,inc}`: 적응형 Dinkelbach 깊이 크기를 쓰는 독립 Rust/Metal DFlash2 드래프트 모델 런타임이에요.
- `src/server.rs`, `src/ui.rs`: 의존성 없는 OpenAI/Anthropic HTTP/SSE 서버, 도구/사고 파서, 라이브 터미널 텔레메트리 덱을 담당해요.
- `src/mistral5.rs`, `src/qwen4.rs`, `src/qwen35.rs`, `src/decoder.rs`: 모델별 실행 그래프를 담고 있어요.

### 빌드와 테스트

`cargo test --release --locked -p surgecore`는 52개 스케줄러 코어 테스트를 실행해요. `cargo test --release --locked --lib --tests`는 213개 Rust + Metal GPU 테스트를 실행해요.

Inferrax는 MIT License로 라이선스돼요. 벤더된 스케줄러 크레이트의 라이선스는 `vendor/surgecore`를 보면 돼요.

이 저장소는 Apple Silicon용 독립 Rust + Metal 4.1 LLM 추론·서빙 엔진으로, 95B MoE 모델을 약 23 GiB RAM에서 실행한다고 소개해요.
