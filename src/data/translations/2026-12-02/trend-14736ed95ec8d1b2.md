---
id: trend-14736ed95ec8d1b2
title: "NVIDIA Space Computing Platform Expands Computing in Orbit and Accelerates Geospatial Agents"
titleKo: "NVIDIA 우주 컴퓨팅 플랫폼, 궤도 위 컴퓨팅 확대하고 지리공간 에이전트 가속"
sourceUrl: https://developer.nvidia.com/blog/nvidia-space-computing-platform-expands-computing-in-orbit-and-accelerates-geospatial-agents
summary: "NVIDIA가 궤도 데이터센터용 Kyber Galaxy와 지리공간 AI 도구 모음 GeoNeMo로 이뤄진 NVIDIA Space Computing을 소개했어요. Vera Rubin NVL72를 지상 대비 3분의 1 질량·부피로 우주에 올리는 걸 목표로 해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-02
---

NVIDIA 기술 블로그에 2026년 12월 1일 올라온 글이에요. 글은 McKinsey를 인용해 우주 경제가 2035년 1.8조 달러에 이를 것으로 보고, 올해 토큰 소비가 35배 넘게 늘어 추론 용량이 더 필요하다고 말해요. 궤도 데이터센터가 지상의 전력·냉각 한계를 넘어 센서 데이터가 모이는 곳 가까이에서 계산할 수 있다는 거예요.

### Kyber Galaxy: 궤도 데이터센터 인프라

NVIDIA는 2018년부터 Jetson부터 Hopper GPU까지 궤도 AI 연산에 쓰여 왔다고 해요. Kyber Galaxy는 Vera Rubin NVL72와 NVL4의 성능을 우주 인증 설계로 궤도에 올려요. 위성 버스 통합은 우주선·발사 파트너가 맡아요.

- 위성 한 대당 NVFP4 추론 최대 3.6엑사플롭스, NVIDIA H100 GPU의 900배라고 해요
- Rubin GPU 72개, Vera CPU 36개를 케이블 없는 NVLink 미드플레인으로 연결해요
- 지상 Oberon 기반 Vera Rubin NVL72 대비 질량·부피 3분의 1이 목표예요

다섯 가지 기술 요소도 소개해요.

1. 우주 인증 설계: 방사선 내성 부품, 단일 사건 이상 후 복구하는 하드웨어 워치독 등
2. 케이블 없는 NVLink 미드플레인: 컴퓨트 블레이드 18개와 NVLink 스위치 블레이드 9개 연결
3. 하나의 CUDA 플랫폼: Jetson, DGX Spark 등과 같은 플랫폼에서 한 번 만들어 궤도와 지상에 배포
4. 완전 태양광 전력: 많은 고객이 거의 계속 햇빛을 받는 여명-황혼 태양동기궤도를 검토 중이에요
5. 복사 냉각: 액체 냉각 루프로 열을 라디에이터에 옮겨 적외선으로 방출해요

### GeoNeMo: 지리공간 AI 도구 모음

GeoNeMo는 AI 에이전트를 지리공간 전문가로 만드는 오픈 툴킷이에요.

- cuGeo: GPU에서 래스터 처리, 공간 SQL 벡터 분석, 좌표 투영
- cuRF: 레이더 신호 처리와 SAR 영상 생성, 물리 기반 레이더 시뮬레이터 포함
- cuVS로 이미지 임베딩 검색을 가속하고, 공유 지식 계층이 세션 간 기억을 유지해요
- 비전 트랜스포머용 PyTorch 툴킷 Little Engine 포함

초기 테스트에서 RTX PRO 6000 Blackwell Server Edition GPU 기준 cuGeo는 SpatialBench에서 x86 CPU보다 최대 17배, cuRF SAR 역투영은 최대 32배 빨랐다고 해요.

### Planet Labs 사례

Planet Labs는 GeoNeMo를 도입하고 있어요. Pelican 위성은 Jetson AGX Orin으로 산불 탐지 같은 온보드 처리를 하고, 차세대 Owl 위성은 Jetson Thor를 싣는다고 해요. 지상에서는 GeoNeMo 파이프라인으로 이미지 아카이브를 AI 검색 가능하게 만들어 Planet AI 앱을 지원해요.

### 시뮬레이션 세계로

위성 이미지와 고도 데이터로 Omniverse, Cosmos, Isaac Sim·Isaac Lab에서 로봇 시험용 3D 환경을 만들 수 있다고 해요. 다만 Cosmos로 만든 합성 영상의 기하 정확도는 따로 검증해야 한다고 글은 밝혀요.
