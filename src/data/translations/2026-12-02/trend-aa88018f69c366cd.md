---
id: trend-aa88018f69c366cd
title: "Scaling Data Processing for Agentic Workloads with NVIDIA Reference Architecture"
titleKo: "NVIDIA 레퍼런스 아키텍처로 에이전트 워크로드용 데이터 처리 확장하기"
sourceUrl: https://developer.nvidia.com/blog/scaling-data-processing-for-agentic-workloads-with-nvidia-reference-architecture
summary: "NVIDIA가 에이전트 시대의 데이터 처리용 레퍼런스 아키텍처를 공개했어요. BlueField-4 경유 스토리지 대역폭(GPU당 12.5GB/s)이 병목이라 보고, 스토리지·연산 트래픽을 모두 Spectrum-X 스케일아웃 망(GPU당 최대 50GB/s)에 올렸어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-02
---

NVIDIA 기술 블로그 글(Hiral Jasani, Nick Becker, Jason Hardy, Todd Mostak, 2026년 12월 1일)을 읽고 옮겼어요. 페이지 맨 위의 AI 생성 요약이 아니라 본문을 기준으로 정리했어요.

### 왜 데이터 처리에 레퍼런스 아키텍처가 필요한가

AI 에이전트가 쓸모 있는 일을 하려면 회사 지식과 그것을 다룰 도구가 필요하고, 그 바탕은 애플리케이션·데이터베이스·데이터 레이크하우스에 흩어진 사내 데이터예요. 에이전트 워크로드는 더 큰 데이터량, 더 높은 동시성, 늘어나는 비용과 성능 요구를 몰고 와 기존 데이터 아키텍처를 압박한다고 글은 말해요.

기존 시스템은 소수의 서버에 CPU·메모리·스토리지를 최대한 붙이는 단일형 플랫폼이었어요. 범용 x86 CPU는 에이전트형 데이터 처리에 필요한 메모리 대역폭과 에너지 효율이 부족하고, 트랜잭션용 Fibre Channel 스토리지는 대규모 처리에 필요한 대역폭을 내지 못한다는 진단이에요.

### 기존 배치의 병목

흔한 구성에서는 연산 노드끼리는 빠른 스케일아웃(east-west) 망으로, 스토리지와는 BlueField-4 DPU를 거친 스케일인(north-south) 망으로 연결돼요. 학습·추론처럼 스토리지를 가끔 읽는 작업에서는 문제가 없었지만, 데이터 처리는 스토리지에서 대량으로 읽기와 노드 간 중간 결과 셔플이 주를 이뤄요.

- Vera RTX PRO Server는 BlueField-4 하나와 RTX PRO 6000 Blackwell Server Edition GPU 8개를 담아요. BlueField-4는 최대 800Gb/s라 GPU당 100Gb/s(12.5GB/s)예요.
- NVIDIA 벤치마크와 모델링에 따르면 Parquet 같은 압축 포맷의 스캔 집약 작업은 GPU당 최소 35GB/s가 필요해요.
- 그래서 레퍼런스 아키텍처(RA)는 스토리지와 연산 트래픽을 모두 스케일아웃 망에 올리고, ConnectX SuperNIC 여러 장으로 GPU당 최대 400Gb/s(50GB/s)를 줘요.

### 설계의 핵심

- **망**: Spectrum-X Ethernet 한 망에 연산·스토리지 트래픽을 함께 실어요. 대규모 클러스터에서 네트워크 처리량이 최대 40% 높다고 해요.
- **스토리지**: 파트너와 공동 설계한 파일 스토리지가 RDMA와 GPUDirect Storage로 원격 스토리지와 GPU 메모리 사이를 직접 옮겨 CPU 부담을 줄여요. cuFile, cuObject 라이브러리도 언급돼요.
- **Vera RTX PRO RA**: MGX 기반으로 Vera CPU 2개와 RTX PRO 6000 GPU 최대 8개. cuDF가 Spark, Ray, Polars, Presto, DuckDB, Starburst, pandas를, cuVS가 OpenSearch, Elasticsearch, Milvus, Faiss를 가속해요.
- **Vera CPU RA**: 분석 작업용이에요. Olympus 코어와 LPDDR5X로 코어당 최대 14GB/s 메모리 대역폭을 내고, 단일 다이와 2세대 Scalable Coherency Fabric으로 코어 간 지연 편차를 줄인다고 해요.

### 생태계

- ISV: Cloudera, Elastic, Exasol, IBM, KX, NRI, PhoenixAI, Polars, Redpanda, SAP, Starburst
- 서버: Cisco, Dell Technologies, HPE, Lenovo
- 스토리지: DDN, Dell, Everpure, Hitachi Vantara, HPE, IBM, NetApp, VAST Data, WEKA

글은 기업이 연산·네트워크·스토리지를 직접 조합하고 튜닝하는 대신 검증된 RA에서 출발해 기존 인프라를 바꾸지 않고 더 빨리 배포할 수 있다고 정리해요.
