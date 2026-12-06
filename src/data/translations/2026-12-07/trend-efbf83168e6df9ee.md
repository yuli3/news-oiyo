---
id: trend-efbf83168e6df9ee
title: "Mid-conversation system instructions in the Gemini API"
titleKo: "Gemini API, 대화 중간에 시스템 지시·도구를 바꾸는 기능 공개"
sourceUrl: https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-mid-conversation-updates
summary: "구글이 Gemini API의 Interactions API에 대화 도중 시스템 지시와 도구를 바꿀 수 있는 system_input 단계를 프리뷰로 내놨어요. 이전 턴은 프롬프트 캐시에 그대로 남아 비용·지연 없이 규칙과 권한을 바꿀 수 있고, 별도 요금은 없어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-07
---

구글 블로그 원문(2026년 12월 3일, Gemini API·Google Cloud 프로덕트 매니저 작성)을 읽고 옮겼어요.

### 무엇이 바뀌었나

Gemini API의 Interactions API에서 대화 중간에 시스템 지시(system instruction)와 도구를 바꾸는 기능이 프리뷰로 나왔어요. 에이전트가 세션 도중 새 규칙과 도구에 적응하면서도 전체 대화를 다시 읽거나 비용을 늘리지 않게 하려는 거예요.

수십~수백 턴을 오가는 장기 에이전트는 중간에 규칙·권한·사용 가능한 도구가 바뀌어요. 지금까지는 시스템 지시나 도구를 바꾸면 캐시가 무효화됐어요. 그래서 개발자들은 두 가지 우회책을 썼어요.

- **사용자 메시지에 지시 넣기**: 캐시는 지키지만 최상위 시스템 지시만큼 무게가 실리지 않고, 사용자가 흉내 낼 여지도 생겨요.
- **시스템 지시·도구 다시 쓰기**: 캐시가 깨져 모델이 대화 전체를 다시 처리하고, 비용과 지연이 늘어요.

### 작동 방식

이제 어느 턴에서든 `system_input` 단계를 보낼 수 있어요. 최상위 시스템 지시와 같은 권한을 가지며 사용자 메시지보다 우선하고, 이전 턴은 캐시에 남아요.

- 이전 턴 ID를 `previous_interaction_id`로 넘기고, input 배열에서 `user_input` 바로 앞에 `system_input`을 둬요.
- 최상위 `system_instruction`은 턴마다 바꾸지 않아야 프롬프트 접두부가 캐시에서 유효해요.
- 각 `system_input`은 대화 기록에 별도 단계로 붙고 세션 끝까지 유효해요. 주제가 다른 규칙은 함께 적용되고, 충돌하면 가장 최근 지시를 따라요.
- `interactions.get`으로 조회하면 `system_input`이 `user_input`, `model_output`과 순서대로 보여 감사·디버깅이 쉬워요.

예시에서는 장애 대응 도우미에게 "배포 동결 중이니 읽기 전용 진단만 권하라"는 지시를 넣자, 사용자가 배포 명령을 요청해도 모델이 동결 사실을 들어 거절해요.

### 도구 갱신

도구 선언은 프롬프트 맨 앞에 있어서 최상위 tools 목록을 바꾸면 캐시가 깨져요. 그래서 tools 목록은 그대로 두고 `added_tools`와 `removed_tools`로 호출 가능한 함수를 바꾸라고 권해요. 지금은 함수 도구만 지원하고 MCP 서버 도구는 지원하지 않아요. 한 단계에 둘 다 있으면 `removed_tools`를 먼저 처리해 같은 이름의 정의를 교체할 수 있어요. 예시에서는 결제 검토 중인 계정에서 `issue_refund`를 빼고 `create_escalation_ticket`을 추가해요.

> 원문은 이 기능이 모델 행동을 이끄는 오케스트레이션 수단일 뿐이라며, 함수 호출은 백엔드에서 따로 인가하고 신뢰할 수 없는 외부·사용자 콘텐츠를 `system_input`에 넣지 말라고 당부해요.

### 쓰임새

- 대화 중 드러난 제약(워크스페이스 설정, 계정 권한, 지출 한도) 적용
- 긴 세션에서 형식·말투·정책 규칙 다시 강조
- 인증·계획 승인 뒤 쓰기 도구를 열고 검토 모드로 돌아가면 닫기
- 하위 서비스가 멈추면 도구를 끄고 복구되면 다시 켜기
- 도구를 처음부터 다 선언하지 않고 필요할 때 추가

### 가격과 지원 모델

별도 요금은 없어요. `system_input` 토큰은 호출한 모델의 일반 입력 토큰 요금으로 과금되고, 이전 턴은 캐시 요금을 계속 적용받을 수 있어요. Interactions API(v1beta)의 모든 Gemini 4 모델에서 공개 프리뷰로 쓸 수 있고, Gemini Enterprise Agent Platform 지원은 곧 나온다고 해요.
