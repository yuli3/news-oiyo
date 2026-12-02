---
id: trend-d3a7fef0f0dc9bdb
title: "Run Low-Latency Quantum Workloads on NVIDIA Groq 3 LPX"
titleKo: "NVIDIA Groq 3 LPX에서 저지연 양자 워크로드 실행하기"
sourceUrl: https://developer.nvidia.com/blog/run-low-latency-quantum-workloads-on-nvidia-groq-3-lpx
summary: "NVIDIA가 LPU 256개를 담은 랙 시스템 Groq 3 LPX를 양자 오류 정정(QEC) 실시간 디코딩에 적용한 결과를 공개했어요. 표면 코드에서는 CPU PyMatching보다 10배 이상 빠르고, gross 코드에서는 GPU Relay-BP보다 오류율은 절반 수준, 지연은 100배 넘게 낮았다고 해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-03
---

NVIDIA Technical Blog 글 전문을 읽고 옮겼어요.

### 왜 양자 오류 정정에 LPU인가

결함 허용 양자컴퓨터는 양자 오류 정정(QEC)과 QPU 보정으로 오류를 관리해요. QEC의 핵심은 실시간 디코딩인데, 처리량이 높으면서 응답 시간이 약 10마이크로초 수준이어야 하는 추론 작업이에요. 지금까지 실시간 디코딩 시연은 FPGA, CPU, GPU에서 이뤄졌어요. 이 글은 원래 저지연 AI 추론용으로 만든 LPU(language processing unit)를 이 문제에 적용해요.

### Groq 3 LPX 구성

- 기본 단위는 2U 컴퓨트 트레이예요. 트레이마다 Groq 3 LPU 16개, 호스트 CPU, BlueField-4 DPU, 400Gb/s 이더넷 2개가 들어가요. 트레이 안 LPU 16개는 서로 칩 간(C2C) 링크로 모두 직접 연결돼요.
- 수냉식 랙 하나에 트레이 16개, 즉 LPU 256개가 구리 백플레인으로 묶여요.
- LPU 하나는 1.5GHz로 동작하고 500MB(480MiB) SRAM을 갖고 있어, 트레이 전체로는 온칩 SRAM 8GB예요.

이 메모리면 칩 하나에 여러 디코딩 윈도를 올려 둘 수 있어요. 예를 들어 데이터 큐비트 144개짜리 gross 코드 블록에서 36라운드 동안 블록 내 수술(intra-block surgery)을 하려면 윈도 프로그램 6개가 필요한데, 이를 한 칩에 함께 올려 실행 중 거의 즉시 전환할 수 있어요. 이때 어떤 윈도든 최악의 온칩 지연은 5.81마이크로초였어요(SI1000 노이즈, p = 0.1%).

### 결정론적 실행 모델

LPU는 메모리 계층이 평평하고, 비순차 실행·스레드 스케줄러·기능 유닛 간 인터록이 없어요. 컴파일러가 모든 명령을 특정 클록 사이클에 미리 배치하고, 메모리는 전부 DRAM이 아닌 온칩 SRAM이라 접근 지연이 고정돼요. 그래서 실행 시간이 컴파일 때 정해지고 같은 입력이면 늘 같아요.

그래서 고정된 연산 그래프에 값만 바꿔 넣는 작업이 잘 맞아요. 신뢰 전파(BP)와 그 변형(min-sum, Relay-BP, memory BP), union-find, CNN·작은 MLP 같은 AI 사전 디코더가 그렇고, 디코딩 그래프는 첫 측정 전에 정해지므로 칩에 한 번 배치하고 신드롬을 흘려보내면 돼요. 반대로 최소 가중 완전 매칭의 blossom 알고리즘, 가우스 소거를 쓰는 OSD, 트리 탐색처럼 분기가 많은 알고리즘은 잘 맞지 않아요.

### 실험과 결과

표면 코드와 bivariate-bicycle(BB) 코드의 메모리 실험 데이터를 초전도 큐비트를 모사한 SI1000 노이즈 모델로 디코딩했어요. 지연은 LPX 하드웨어의 성능 카운터로 잰 온칩 디코딩 시간이에요.

- **TCBP+UF(표면 코드)**: min-sum BP 10회 반복과 작은 MLP로 그래프 가중치를 다시 매긴 뒤 union-find로 디코딩해요. 상관 PyMatching(x86 코어 1개)과 비슷한 논리 오류율을 내면서 10배 이상 빨랐어요.
- **Correlated X+Z Relay-BP(BB 코드)**: X·Z 영역에서 Relay-BP를 동시에 돌리며 몇 번마다 신뢰값을 교환해 Y 오류를 더 잘 잡아요. gross 코드에서 GPU 기반 Relay-BP보다 논리 오류율은 약 절반, 지연은 100배 넘게 낮았어요.
- GARI XYZ 그래프를 LPU에 구현했을 때는 FPGA 구현보다 반복당 14배 빨랐어요.

NVIDIA는 첫 실험으로 LPU가 저지연 QEC 디코딩을 해낼 수 있음을 보였고, 결정론적 구조가 결함 허용 양자컴퓨팅의 고전 연산 과제에 유망한 접근이라고 정리해요.
