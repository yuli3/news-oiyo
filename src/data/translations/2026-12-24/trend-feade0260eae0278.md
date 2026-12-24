---
id: trend-feade0260eae0278
title: "Moonshot Kimi 3.2 Flash"
titleKo: "Moonshot, 1M 토큰 컨텍스트의 Kimi K3.2 Flash 공개"
sourceUrl: https://platform.kimi.ai/docs/guide/kimi-k3-2-flash-quickstart
summary: "Kimi K3.2 Flash는 Kimi의 첫 Flash 모델로, 1M 토큰 컨텍스트와 이미지·영상 입력을 지원해요. 입력 100만 토큰당 0.30달러, 출력 1.20달러로 컨텍스트 길이와 상관없이 같은 가격이고, 아직 API 플랫폼에서는 영업팀 문의를 거쳐야 쓸 수 있어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-24
---

원문 퀵스타트 문서를 끝까지 읽고 정리했어요.

### 어떤 모델인가요
- Kimi K3.2 Flash(`kimi-k3.2-flash`)는 Kimi의 첫 Flash 모델로, 일상적이고 자주 반복되며 지연에 민감한 작업을 빠르고 싸게 처리하도록 만들었어요.
- 1M 토큰 컨텍스트 창과 이미지·영상 네이티브 입력을 지원하고, 코딩·추론·에이전트 작업을 겨냥해요.
- 복잡한 계획이나 코드 리뷰에는 K3.1 Pro가 더 강하고, K3.1 Pro를 오케스트레이터로, K3.2 Flash를 병렬 서브에이전트로 함께 쓰는 구성을 제안해요.
- 예시로 72개 장면의 Blender 재구성 작업에서 K3.1 Pro가 Flash 서브에이전트 10개를 조율하자 실행 시간이 3.5시간에서 1.8시간으로 줄고, K3.1 Pro만 쓸 때보다 토큰을 약 65% 덜 썼다고 해요.

### 이용 조건과 가격
- 아직 Kimi API 플랫폼에서 바로 쓸 수는 없고 영업팀에 문의해야 해요. 열리면 최소 1달러 충전 후 쓸 수 있고, 누적 충전액에 따라 동시성·RPM·TPM·TPD 한도가 정해져요.
- 가격은 100만 토큰당 입력 0.30달러, 출력 1.20달러, 캐시된 입력 0.006달러(비캐시 입력보다 98% 저렴)예요. 1M 전체 구간에서 같은 가격이고 컨텍스트 길이별 차등이 없어요.

### 벤치마크(문서 표기)
- APEX-Agents 76.2, AutomationBench-AA 76.0, GDP.pdf v1.1-AA 49.0, Kimi Coding Bench 74.0 등을 앞선 항목으로 들었어요.
- GPQA-Diamond 93.2, MMMU-Pro 83.9, OSWorld v2.1 82.1도 소개했어요.

### 파라미터와 주의점
- 사고(thinking) 모드는 항상 켜져 있고 끌 수 없어요. `reasoning_effort`는 low부터 max까지 다섯 단계이고 기본값은 max예요.
- `max_completion_tokens` 기본값은 131,072, 최대는 1,048,576이에요. temperature·top_p 등은 고정값이라 요청에서 빼야 해요.
- 알려진 한계로 설명이 길어지는 경향, max 단계에서의 과도한 사고, 에이전트 환경에서 작업 범위를 넘는 행동을 꼽았어요. 일상 작업엔 low~high를 쓰고, 작업 공간 경계와 샌드박스를 두라고 권해요.

### 기능
- OpenAI SDK 호환 방식(`https://api.moonshot.ai/v1`)으로 호출하고, 스트리밍에서는 `reasoning_content`와 `content`가 따로 와요.
- 이미지는 base64나 `ms://` 파일 ID로만 넣을 수 있고 공개 URL은 안 돼요. 영상은 업로드 후 참조해요.
- 구조화 출력(json_schema strict), partial 모드, 도구 호출, 동적 도구 로딩, 자동 컨텍스트 캐싱(TTL 5분 기본 또는 1시간)을 지원해요.
- 웹 검색 기능은 업데이트 중이라 당분간 프로덕션 사용은 권하지 않는다고 해요.
