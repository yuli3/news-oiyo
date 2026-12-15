---
id: trend-253ef0e9eab3d009
title: "NVIDIA Nemotron 3.5 Decision Brings Fast, Accurate Decisions to AI Agents"
titleKo: "NVIDIA Nemotron 3.5 Decision, AI 에이전트에 빠르고 정확한 판단 제공"
sourceUrl: https://developer.nvidia.com/blog/nvidia-nemotron-3-5-decision-brings-fast-accurate-decisions-to-ai-agents
summary: "NVIDIA가 AI 에이전트의 짧은 선택지 판단을 맡는 오픈 8B 모델 Nemotron 3.5 Decision을 공개했어요. 글을 쓰지 않고 선택지마다 확률을 돌려주며, RTX PRO 6000에서 판단 1건에 중앙값 약 18ms가 걸려요. CrowdStrike·SAP 등이 보안·라우팅·분류에 시험했어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-16
---

NVIDIA Technical Blog 글 전문을 읽고 정리했어요.

AI 에이전트는 단계마다 작은 판단을 내려요. 어떤 도구를 쓸지, 이 동작을 실행해도 안전한지, 검색된 문단이 정말 관련 있는지, 더 큰 모델이나 사람에게 넘길지 같은 것들이에요. 대형 언어 모델이 이런 판단마다 추론하고 답을 글로 써야 하면 에이전트는 판단이 늘수록 느려지고 비싸져요. NVIDIA에 따르면 결정(decision) 모델은 2026년 9월 중순에 처음 등장한 범주인데, 9월 중순부터 10월 말까지 OpenRouter 전체 요청의 20% 넘게 차지했어요.

### Nemotron 3.5 Decision이란?

오늘 공개된 오픈·커스터마이즈 가능한 8B 모델이자 NVIDIA의 첫 결정 모델이에요. 일반 언어 모델은 글로 답하지만, 이 모델에는 세 가지를 줘요.

- **상태(state)**: 근거 자료. 지원 티켓, 문서, 에이전트가 하려는 동작, 추론 기록 일부 등이고 일반 텍스트나 JSON이면 돼요.
- **질문**: 무엇을 결정할지.
- **선택지**: 목록 중 하나, 예/아니오, 또는 순서 있는 루브릭 점수.

모델은 이를 한 번에 읽고 텍스트를 생성하지 않은 채 모든 선택지의 확률을 돌려줘요. 확률이 낮은 판단은 애플리케이션이 더 큰 모델이나 사람에게 넘길 수 있어요.

### 두 가지 모드

- **빠른 모드**: 상태를 한 번 읽고 그에 대한 여러 질문을 한 번에 답해요. 같은 입력에 질문이 많을 때 시간과 연산을 아껴요.
- **정확한 모드**: 질문마다 상태를 함께 읽어 질문에 맞게 근거를 해석해요. 같은 문단도 질문에 따라 의미가 달라지는 긴 입력에서 유리해요.

### 속도와 정확도

Hugging Face의 Decision Index에서 RTX PRO 6000 한 장 기준 판단 1건당 중앙값 지연이 약 18ms로, 5B~10B 파라미터 모델 중 가장 낮았어요. 같은 크기에서 점수가 더 높은 모델은 더 오래 걸리고, 더 빠른 모델은 훨씬 작고 점수도 크게 낮아요. EXO Labs의 독립 벤치마크 local.ai에서도 NVIDIA DGX Spark 기준 속도-정확도 프런티어에 올랐어요.

### 에이전트 안 쓰임새와 파트너 사례

CrowdStrike, Docusign, Factory, Harvey, Plurai, SAP, ServiceNow, Thoughtworks, WRITER가 이 모델을 다루고 있어요.

- **보안**: CrowdStrike는 보안 탐지 분류용으로 미세조정해 평가 데이터에서 정확도를 상대적으로 15% 높이면서 연산은 약 5분의 1만 썼어요. Harvey는 법률 안전 점검에서 비교 모델 중 오탐이 가장 적었다고 했어요. Thoughtworks의 은행 어시스턴트 벤치마크에서는 숨은 프롬프트 인젝션 66건 중 59건, 민감 정보 입력 72건 중 72건을 잡아 Nemotron 3.5 Lightning이 추론으로 같은 점검을 할 때보다 많이 잡았고, 메시지당 14.2초 걸리던 점검을 0.48초에 끝냈어요.
- **라우팅**: NVIDIA NeMo Switchyard와 함께 쓰면 작업마다 맞는 모델을 고르는 분류기가 돼요. Factory는 코딩 에이전트 Droid에서 도구·스킬 선택과 팀 채팅 분류에 시험했고, ServiceNow는 엔터프라이즈용 에이전트 Arc에 이 조합을 넣었어요.
- **분류(triage)**: SAP는 인보이스-지급 업무에서 비즈니스 규칙을 프롬프트에 넣고 시험해 보류 데이터 4,062건 중 98.7%를 맞혔고, 중복 인보이스는 거의 100% 잡았어요.

### 자체 데이터로 사후 학습

오픈 모델이라 NVIDIA NeMo AutoModel과 PyTorch의 공개 레시피로 직접 사후 학습할 수 있어요. Docusign은 짧은 LoRA로 문서 분류 F1을 약 66%에서 82%로 올렸고, 법률 벤치마크에서는 GPU 한 장으로 약 3시간 미세조정해 기준 판단과의 일치도를 약 93%에서 94%로 높였어요. Plurai는 자체 벤치마크 점수를 37.6%에서 52.3%로, WRITER는 이를 바탕으로 만든 Palmyra Signal로 리드 스코어링 정확도를 17포인트 높였어요.

### 시작하기

Hugging Face에서 NVFP4(권장) 또는 BF16 버전을 받을 수 있고, OpenRouter·BLACKBOX.AI, Amazon SageMaker JumpStart, Google Cloud, Microsoft Foundry, Baseten·DeepInfra·Lambda 같은 GPU 클라우드에서 쓸 수 있어요. NGC의 NVIDIA NIM으로 배포하거나 vLLM, SGLang, llama.cpp로 로컬에서 돌릴 수도 있어요.
