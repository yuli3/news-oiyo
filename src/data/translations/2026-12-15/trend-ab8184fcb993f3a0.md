---
id: trend-ab8184fcb993f3a0
title: "DeepSeek-v4.1-Flash-1214"
titleKo: "DeepSeek V4.1 Flash 1214 업데이트: 성능·작업 시간 개선과 컴퓨터 사용(CUA) 강화"
sourceUrl: https://api-docs.deepseek.com/zh-cn/updates
summary: "DeepSeek 업데이트 로그에 따르면 V4.1 Flash가 1214 버전으로 바뀌었어요. NVIDIA와 Ascend 950DT로 함께 학습했고, 호출 방법·가격은 그대로예요. 병렬 도구 호출로 작업 시간을 줄이고 컴퓨터 사용(CUA)과 프로젝트 구축 능력을 강화했다고 해요."
translationStatus: partial
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-15
---

업데이트 로그 중 최신 3개 항목(2026-12-14, 2026-11-13, 2026-10-17)까지 읽고 옮겼어요. 그보다 오래된 항목은 다루지 않았어요.

### 2026-12-14: DeepSeek-V4.1-Flash-1214
- DeepSeek V4.1 Flash가 NVIDIA GPU와 Ascend 950DT로 함께 학습한 최신 버전 DeepSeek-V4.1-Flash-1214로 업데이트됐어요.
- 공식 웹·앱·API 모델이 모두 새 모델로 바뀌었고, 호출 방법과 가격은 그대로예요. `deepseek-flash`로 계속 쓸 수 있어요.

### 성능과 작업 시간
이전 버전 V4.1-Flash-1017보다 나아졌다며 새 점수를 이렇게 적었어요(이전 점수는 따로 적혀 있지 않아요).
- Terminal Bench 4.1: 61.1
- Terminal Bench Science 0.1: 46.5
- SWE-sweep: 13.1
- OSWorld V2.1: 83.3
- THU-ResearchMath: 65.7

각주에 따르면 코딩 에이전트 점수는 Claude Code 프레임워크로 측정했고, THU-ResearchMath는 칭화대가 만든 연구 수준 수학 문제 65개짜리 비공개 세트예요. 출력 길이는 비슷하게 유지하면서 병렬 도구 호출로 도구 응답을 기다리는 횟수와 시간을 줄여 전체 작업 시간을 단축했다고 해요.

### 자동 컴퓨터 사용(Computer Use)
- 장시간 작업에서 컴퓨터 사용(CUA) 능력을 강화했어요. 에이전트 프레임워크 안에서 권한과 지시를 주면 화면을 읽고 백그라운드에서 컴퓨터를 조작해요.
- 쓸 수 있는 프레임워크로 DeepSeek Harness, Codex, Claude Code, OpenCode를, 백엔드로 DSH CUA, Trycua, Codex CUA를 들었어요.

### 프로젝트 구축과 자체 개선 능력
- 적은 프롬프트와 참고 자료만으로 3D 모델링, 영상 장면 재구성 같은 프로젝트를 처음부터 만드는 능력이 좋아졌다고 해요.
- 연산자(算子) 작성, 인프라·프레임워크 설계처럼 모델 자체 학습에 필요한 능력도 강화했다고 해요.

### 2026-11-13: 앱 기능 전체를 API로 공개
DeepSeek 앱(웹 포함)의 기능을 개발자도 API 파라미터로 쓸 수 있게 했어요.
- **웹 검색**: `deepseek_web_search` 도구를 켜면 웹·이미지를 검색하고 출처를 달아 답해요. 사고 모드에서도 같은 도구로 여러 단계 추론 중에 검색하고 링크를 읽어요.
- **파일 입력**: PDF, Office, 이미지 파일에서 글을 뽑거나 글·이미지를 함께 분석해요.
- **링크 읽기**: `deepseek_read_url` 도구가 메시지 속 링크를 찾아 페이지를 가져와 답에 써요.
- **음성**: 음성 대화를 지원하고, ASR·TTS는 따로 부를 수 있어요.
- **안전**: 안전 파라미터를 켜면 입력·출력을 검사하는 기본 위험 관리가 적용되고, 위험하면 거절 표시를 돌려줘요. 일반 대중에게 서비스하는 사업자는 이를 켜고 콘텐츠 심사, 모델 등록, AI 표시 의무를 져야 한다고 적었어요.
- Search, Fetch, OCR, ASR, TTS는 단독 API로도 제공돼요.

### 2026-10-17: 자체 검색 API 공개
- 웹·API의 검색 기능은 DeepSeek 자체 검색 엔진으로 돌아가고, 전 세계에서 하루 수억 건의 요청을 처리한다고 해요.
- 천억 건 규모의 웹 페이지를 색인하고 다국어 검색을 지원해요.
- 엄격한 식별 장치로 SEO·GEO 조작과 저품질 AI 생성 콘텐츠를 걸러낸다고 해요.
