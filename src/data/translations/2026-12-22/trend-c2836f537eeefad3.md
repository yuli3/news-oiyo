---
id: trend-c2836f537eeefad3
title: "Using decision models with A2UI"
titleKo: "A2UI에서 결정 모델 쓰기: 화면 선택은 결정 모델에, 내용은 LLM에"
sourceUrl: https://developers.googleblog.com/using-decision-models-with-a2ui
summary: "구글이 PyPI에 공개한 a2ui-agent-experimental은 AI 에이전트가 화면을 그릴 때 어떤 템플릿·컴포넌트를 쓸지는 결정 모델이 고르고 LLM은 내용만 쓰게 해요. 16개 화면 시험에서 A2UI Express와 같은 93.8% 통과율에 입력 토큰은 12배 적었어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-22
---

구글 개발자 블로그 글(2026년 12월 21일, A2UI 소프트웨어 엔지니어 그렉 스펜서·PM 비샬 모트와니) 전문을 읽고 정리했어요.

### A2UI와 새 확장 패키지
- A2UI는 AI 에이전트가 텍스트만이 아니라 사용자 인터페이스를 보여줄 수 있게 하는 오픈 프로토콜이에요. 에이전트가 폼이나 카드 같은 화면을 묘사하면, 앱이 자기 네이티브 컴포넌트로 그려요. A2UI Agent SDK가 이 묘사를 돕고, LLM은 보통 A2UI Express라는 압축 형식으로 쓰고 SDK가 이를 A2UI 메시지로 바꿔요.
- 새로 PyPI에 올라온 a2ui-agent-experimental은 SDK를 확장해 화면 뒤의 선택은 결정 모델이 하고, LLM은 내용만 쓰게 해요. A2UI Labs 샘플 저장소의 Typeahead 예제에서는 요청을 입력하는 도중에 회의 카드가 만들어져요.

### LLM이 화면을 쓸 때의 한계
- LLM이 A2UI Express로 쓰면 SDK가 표현식이 완성될 때마다 갱신된 JSON을 스트리밍해서 화면이 점점 채워져요. 그래도 LLM의 토큰 생성 속도보다 빨라질 수는 없어요.
- 첫 토큰 전에 컴포넌트 카탈로그 전체를 읽어야 하는데, 폼·카탈로그·영수증·대시보드 등 16개 구조화 화면 시험에서 한 번 생성에 입력 토큰이 약 5,500개였어요.
- 화면 하나를 쓰면서 LLM은 다섯 가지 결정을 암묵적으로 해요. 화면이 필요한지, 어떤 컴포넌트를 쓸지, 어떻게 배치할지, 어떤 선택 컴포넌트를 넣을지, 각 슬롯에 어떤 값을 넣을지예요. 대부분 개발자가 이미 정의한 것 중에서 고르는 일인데도 한 토큰씩 다 써요.

### 결정 모델이 바꾸는 것
- 이 패키지는 LLM이 암묵적으로 하던 결정을 결정 모델이 명시적으로 하게 해서 화면을 더 빠르고 싸고 예측 가능하게 만들어요. 10월 글 'Fast, reliable A2UI with swappable inference formats'에서 예로 든 jev2ui의 아이디어를 SDK의 재사용 가능한 패턴으로 만든 거예요. 기존 에이전트는 카탈로그와 LLM을 그대로 두고, 필요하면 A2UI Express로 돌아갈 수 있어요.
- SDK는 결정 모델에 DecisionBatch라는 타입 있는 질문 묶음을 보내요. gate:needs_ui 같은 참/거짓, route:template 같은 선택, 점수 등이에요. 모델은 묶음 안 질문에 병렬로 답하고 답마다 확률을 붙여요. 질문에 나열된 선택지만 고를 수 있어서 카탈로그에 없는 컴포넌트는 만들 수 없어요.
- 묶음은 이어져요. route:template이 회의 템플릿을 고르면 작은 추출 모델이 요청에서 값을 뽑고, 다음 묶음이 각 값을 어느 슬롯에 넣을지 물어요.

### 속도와 비용
- Typeahead 벤치마크 30개 묶음에서 질문 5개 정도인 묶음 하나의 중앙값은 TypeSafe의 결정 모델 Jev에서 113ms, 구글이 12월 15일 내놓은 Gemini Decision 2(gemini-decision-2)에서 317ms였어요.
- 단순 작업에서는 Jev가 빨라요. 큰 카탈로그나 미디어가 들어간 요청에는 요청당 최대 26만 2천 토큰(Jev는 6만 4천)을 받고 이미지·오디오·비디오·PDF를 지원하는 gemini-decision-2가 낫다고 해요.
- 16개 구조화 화면 시험에서 DecisionFormat은 A2UI Express와 같은 93.8%의 통과율을 보였고 입력 토큰은 12배 적었어요. 결정 모델은 개발자가 등록한 템플릿이나 매크로(서버에 정의한 복합 컴포넌트) 중에서만 고르기 때문에, 같은 종류 요청에는 늘 같은 배치가 나와요.

### 확신이 없을 때와 네 가지 전략
- 결정 모델의 답에는 늘 확률이 붙고, SDK는 확률이 기준값을 넘을 때만 그 답을 써요. 넘지 못하면 원래 경로대로 LLM이 A2UI Express로 화면을 쓰거나 텍스트로 답해요. 아래 전략은 따로도, 함께도 쓸 수 있어요.
- **DecisionCascadeRouter**: LLM 호출 전에 화면 필요 여부와 맞는 템플릿을 정해요. 템플릿 일치 기본 기준값은 0.7이에요. 날짜 선택기와 배송 주소가 필요한 새 폼처럼 기존 템플릿이 없는 요청은 필요한 컴포넌트만 담아 A2UI Express로 넘겨요.
- **DecisionFormat**: 등록된 템플릿에 필요한 선택 컴포넌트를 채우고 LLM이 쓴 내용으로 데이터를 연결해요. 확신이 없으면 LLM이 A2UI Express로 배치와 데이터 연결을 맡아요.
- **ProseSurfaceUpgrader**: 일반 텍스트 답변 옆에 카드를 붙여요. 기록이 없거나 필드가 빠졌거나 맞는 카드가 없으면 텍스트로 남겨요.
- **결정 조건(predicate)**: 서버에서 폼 필드를 검사해요. 확률이 0.5 이상이면 통과하고, 이 결과로 컴포넌트 갱신 메시지를 보내요.
- 정리하면, 미리 묘사할 수 있는 화면은 결정 모델이, 나머지는 LLM이 맡아요. 결정마다 확률이 있는 별도 질문이라 따로 기록·시험·조정할 수 있고, A2UI Express로 돌아간 경우는 다음에 템플릿이나 매크로로 만들 화면을 알려줘요.

### 활용 예
- **입력 속도를 따라가는 화면**: 묶음 하나가 타이핑이 멈출 때마다 돌 만큼 빨라요. "schedule a meeting"을 치면 문장이 끝나기 전에 회의 카드가 뜨고, "with Priya", "Tuesday at 3", "on video"가 입력되는 대로 슬롯이 채워져요. 템플릿이 맞는 동안엔 LLM이 돌지 않아요. 음성 부분 전사에도 똑같이 동작해요.
- **애매한 규칙의 폼 검증**: 정규식은 날짜가 맞는지는 보지만 안건이 출시에 관한 것인지는 못 봐요. 출시 리뷰 회의의 안건 필드에서 "Q3 budget review"는 필드가 빨개지고 버튼이 꺼지지만, "Launch review: timeline, owners, go or no-go"는 통과해요. 클라이언트는 텍스트만 보내서 규칙이 브라우저에 노출되지 않고, 세션당 호출 수는 속도 제한기가 막아요.
- **텍스트만 답하는 에이전트에 카드 추가**: 이미 프롬프트가 다듬어진 운영 중인 에이전트도 프롬프트를 바꾸지 않고, 답변 뒤에 ProseSurfaceUpgrader가 카드를 붙일 수 있어요.

### 써 보는 방법
- Decision Models Quickstart는 Card Dealer 예제로 시작해 Typeahead로 이어져요. 'How to use decision models with A2UI' 문서는 기존 에이전트에 전략별로 붙이는 법을 설명해요.
- 사용 사례와 여전히 A2UI Express로 돌아가는 화면은 GitHub Discussions에서 공유해 달라고 했어요. 업종별 템플릿·매크로·검사를 묶은 패키지는 'How to Extend the A2UI Agent SDK'를 따라 만들어 Agent SDK Extensions에 올릴 수 있어요.
