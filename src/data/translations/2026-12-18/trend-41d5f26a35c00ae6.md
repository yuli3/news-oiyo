---
id: trend-41d5f26a35c00ae6
title: "Show HN: We built an ML engineer agent that topped OpenAI's MLE-bench"
titleKo: "Show HN: OpenAI MLE-bench 1위에 오른 ML 엔지니어 에이전트를 만들었어요"
sourceUrl: https://www.impulselabs.ai/
summary: "Impulse AI는 데이터를 넣으면 정리·학습·배포까지 해 주는 ML 엔지니어 에이전트예요. Claude Code·Codex 같은 MCP 에이전트에 연결해 쓰고, OpenAI MLE-bench Lite(86.36%)와 High(66.67%) 메달 비율에서 1위라고 밝혀요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

Impulse AI 공식 홈페이지(Show HN 링크 대상) 전체를 읽고 정리했어요. 회사가 직접 쓴 소개 페이지라 성능 수치는 회사 주장이에요.

### 어떤 도구인가요

Impulse는 "머신러닝 엔지니어 에이전트"를 표방해요. 머신러닝 경험이 없어도 내 데이터를 특화된 AI 모델로 바꿔 준다는 게 핵심이에요. 홈페이지에 있는 프롬프트를 복사해 Claude Code, Codex 등 MCP를 지원하는 에이전트에 붙여 넣으면, 원격 MCP 서버(`api.impulselabs.ai`)에 연결되고 작업용 스킬·명령이 설치돼요. 설치 프롬프트에는 OAuth로 로그인하고, 파일마다 SHA-256 해시를 검증하고, 다른 플러그인이나 연결을 건드리지 말라는 조건이 자세히 적혀 있어요. Claude Code에서는 `/impulse:analyze`, `/impulse:model`, `/impulse:deploy` 같은 명령이 생겨요.

### 작동 방식 3단계

1. **데이터 준비**: 결측값을 채우고 형식을 통일하고 중복을 지우며, 정답이 새어 들어가는(leaky) 열을 빼서 학습 파이프라인을 만들어요.
2. **학습과 평가**: 여러 모델을 동시에 돌리고, 학습에 쓰지 않은 데이터로 점수를 매겨 가장 좋은 것을 남겨요. 예시로 상위 3개 모델 조합(0.93), 그래디언트 부스팅(0.91), 랜덤 포레스트(0.88) 등이 나와요.
3. **원클릭 배포**: 가장 좋은 모델을 회사 인프라에 올려 `POST /predict` 형태의 API로 바로 쓸 수 있어요.

### MLE-bench 성적

회사는 OpenAI MLE-bench 메인 리더보드(2026년 4월 24일에 신규 접수 종료)를 근거로 들어요.

- **MLE-bench High** 메달 비율: Impulse AI 66.67%, 2위 AIBuildAI 46.67%, 3위 CAIR MARS+ 44.44%
- **MLE-bench Lite** 메달 비율: Impulse AI 86.36%, 2위 공동 Famou-Agent 2.0·MLEvolve·PiEvolve 80.30%

블로그 글에 따르면 Lite 22개 대회 중 19개, 가장 어려운 15개 대회 중 10개에서 메달을 땄고, 제출물은 모두 GitHub에 공개했다고 해요.

### 고객 사례와 요금

Thar Energy는 열교환기 설계를 Ansys 같은 시뮬레이션으로 검증하느라 설계 하나에 며칠씩 걸렸는데, Impulse가 과거 결과로 대리(surrogate) 모델을 만들어 "며칠에서 몇 분으로" 줄었다고 소개해요.

요금은 무료(월 100회 API 호출), Pro(월 20달러, 연간 결제 시 16달러), Team(좌석당 월 30달러, 최소 2좌석), Enterprise(맞춤형)로 나뉘어요. 모델을 만들고 테스트하는 건 모든 요금제에서 무료라고 해요.

### 자주 묻는 질문에서

- 이탈 예측, 리드 점수, 수요 예측, 사기 탐지, 예지 정비 등 예측 모델을 표 데이터·이미지·3D·텍스트·오디오로 만들 수 있고, LLM 미세조정은 나중에 지원한다고 해요.
- 데이터와 모델의 소유권은 사용자에게 있고, 계정을 지우면 90일 안에 삭제한다고 밝혀요.
