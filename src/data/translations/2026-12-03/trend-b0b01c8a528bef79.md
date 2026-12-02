---
id: trend-b0b01c8a528bef79
title: "Show HN: Warpspec – TLA+ model checking on a GPU, 4,600× faster than TLC"
titleKo: "Show HN: Warpspec – GPU에서 돌리는 TLA+ 모델 체킹, TLC보다 4,600배 빨라"
sourceUrl: https://praveenperera.com/blog/tla-model-checking-4600x-faster-on-a-gpu
summary: "warpspec은 TLA+ 명세를 고정 크기·비트 패킹 Rust 상태 기계로 컴파일해 GPU에서 검사해요. PaxosCommit 검사가 TLC로 4시간 40분 걸리던 것을 RTX 5090에서 3.65초에 끝냈고, 상태 수는 TLC와 정확히 일치했다고 해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-03
---

Praveen Perera의 블로그 글을 읽고 정리했어요.

### warpspec이 하는 일

warpspec은 TLA+ 명세와 TLC 설정을 받아 고정 크기, 비트 패킹된 `no_std` Rust 상태 기계로 컴파일해요. 같은 생성 코드가 NVIDIA GPU에서도, 여러 CPU 코어에서도 돌아가요. 작성자는 둘 다 끝까지 돈 모든 모델에서 상태 수가 TLC와 정확히 같았다고 밝혀요.

### 핵심 아이디어

TLC 같은 동적 검사기는 대부분의 시간을 TLA+ 값을 해석하는 데 써요. 상태 하나를 64비트 워드 몇 개에 담으면 해싱, 집합 포함 검사, 복사가 비트 연산 몇 번으로 줄어요. PaxosCommit(RM=2) 단일 스레드 프로파일에서 다음 상태 하나를 만드는 데 tla-mc는 약 27,800개 명령어, 생성 코드는 284개였어요.

### 결과 (탐색 시간)

| 모델 | 고유 상태 수 | TLC(24 워커) | 생성 CPU 코드(24 스레드) | RTX 5090 |
|---|---|---|---|---|
| EWD998, N=4 | 248,006,200 | 401.5초 | 5.93초 | 0.121초 |
| LamportMutex, N=4, maxClock=5 | 561,679,480 | 1,824초 | 16.55초 | 0.473초 |
| PaxosCommit, RM=3 | 1,357,590,081 | 4시간 40분 | 74.9초 | 3.65초 |

- PaxosCommit RM=3에서 TLC 대비 약 4,600배예요.
- 더 큰 설정 두 개는 GPU에서만 돌렸어요. KeyValueStore `MCKVSSafetyLarge`(594,616,815 상태, 3.93초), EWD998 pending ≤ 5(2,127,805,446 상태, 3.91초)예요.
- 패킹만으로도 같은 24코어에서 tla-mc 컴파일 검사기보다 13~73배 빨랐어요.

### GPU 커널 설계

처음엔 28개 액션 분기마다 삽입 로직을 인라인했는데, LamportMutex에서 CPU보다 3.8배 빠른 데 그쳤어요. 프로파일해 보니 명령어 캐시 지연이 원인이었어요. 활성 액션을 비트마스크로 먼저 계산하고 모든 후속 상태를 하나의 공유 해시·저장 경로로 보내도록 바꾸자 약 26.9배가 됐어요.

### 지원 범위와 도구

- `tlaplus/Examples`의 전수 탐색 설정 191개 중 152개를 컴파일하고, TLC v1.8.0과 비교해 틀린 상태 수나 판정이 없었어요. 나머지 39개는 추측하지 않고 컴파일 단계에서 거부해요.
- 파서는 tla-mc 것을 재사용하고, NVIDIA cuda-oxide로 Rust 코드를 GPU PTX로 컴파일해요. 반례 추적은 실패가 났을 때만 CPU에서 재생해 GPU 핫패스는 그대로예요.

### 한계와 다음 단계

GPU는 안전성(safety)만 검사하고 활성(liveness) 검사는 CPU에서만 해요. 방문 상태 표와 프런티어가 VRAM(RTX 5090은 32GB)에 들어가야 하고 디스크나 호스트 메모리로 넘기지 못해요. 명세는 `TypeOK`나 `Init`에서 고정된 타입 형태를 얻을 수 있어야 해요. 작성자는 전체 언어와 `VIEW`, 디스크 스필을 지원하는 TLC를 기준 구현으로 둬요. 다음으로는 파서 교체, 타입 자동 추론, 스필 계층, liveness의 GPU 이전, 원격 GPU 백엔드, FuzzTLA 통합을 계획해요.
