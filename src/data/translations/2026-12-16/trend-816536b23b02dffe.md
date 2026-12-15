---
id: trend-816536b23b02dffe
title: "Google AI Studio: Publish more, see your data, track usage"
titleKo: "Google AI Studio: 앱 더 많이 게시하고, 데이터 보고, 사용량 추적하기"
sourceUrl: https://developers.googleblog.com/publish-more-apps-google-ai-studio
summary: "Google AI Studio에 세 가지 업데이트가 나왔어요. 자격을 갖춘 Google Cloud Starter Tier 계정은 앱을 Cloud Run에 무료로 최대 10개까지 게시할 수 있고, Firestore 데이터베이스 뷰어로 앱 데이터를 보고 고치며, 게시한 앱의 사용량을 분석 탭에서 확인할 수 있어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-16
---

Google AI Studio 제품 매니저 Mike Taylor-Cai가 2026년 12월 15일, 프롬프트에서 실제 서비스까지 가는 과정을 돕는 세 가지 업데이트를 발표했어요.

### 앱을 최대 10개까지 무료 게시
- 자격을 갖춘 Google Cloud Starter Tier 계정은 Google AI Studio에서 결제 계정 없이 최대 10개의 라이브 앱을 Cloud Run에 게시할 수 있어요. 기존 2개에서 10개로 늘었어요.
- 새 아이디어를 실험하면서 여러 도구, 데모, 프로덕션 실험을 동시에 온라인에 올려 둘 수 있어요.
- 앱을 공유할 준비가 되면 AI Studio에서 Publish 버튼을 눌러 Cloud Run에 배포하고 바로 쓸 수 있는 링크를 받아요.

### Firestore 데이터베이스 뷰어로 데이터 확인·수정
- Cloud Firestore를 쓰는 앱은 Build 작업 공간 안에 Database 보기가 생겨요.
- 실제 레코드를 확인하고, 폼 제출이 제대로 들어왔는지 검증하고, 코드 옆에서 바로 앱 데이터를 고칠 수 있어요.
- **탐색**: 컬렉션을 둘러보고 하위 컬렉션으로 쉽게 들어갈 수 있어요.
- **안전한 편집**: 실수로 라이브 데이터를 바꾸지 않도록 문서는 기본적으로 보기 전용으로 열려요. 필드를 누르면 타임스탬프, 지오포인트, 불리언, 맵, 배열 등 타입에 맞는 입력 컨트롤로 바로 고칠 수 있어요.

### 게시한 앱의 사용량 분석
- AI Studio에서 공유하거나 게시한 모든 앱에 새 Analytics 탭이 생기고 실시간 사용량 지표를 보여 줘요.
- 앱이 라이브가 되면 추적이 자동으로 시작되고, 24시간·7일·14일·30일 단위 대시보드를 볼 수 있어요.
- **방문 수와 가장 붐빈 시간대**: 총 방문 수와 이전 기간 대비 추세, 트래픽이 가장 많았던 시점을 보여 줘요.
- **오류율**: 앱 상태와 오류 타임라인으로 망가진 기능이나 회귀를 빨리 찾을 수 있어요.
- **상위 유입 경로**: 방문자가 어디서 앱을 찾아 들어왔는지 보여 줘요.
- **기기 분포**: 데스크톱, 모바일, 태블릿 비율을 보여 줘요.
- **위치 정보**: 국가별 분포로 사용자가 어디서 접속하는지 확인할 수 있어요.

### 시작하기
- 세 가지 업데이트는 오늘부터 순차 적용돼요.
- 기존 프로젝트를 열거나 새로 빌드를 시작해 앱을 무료로 최대 10개 게시하고, Build 작업 공간에서 Firestore 컬렉션을 직접 고치고, Analytics 탭에서 실시간 트래픽을 확인해 보라고 권해요.
- 자세한 내용은 Google AI Studio 문서에서 볼 수 있고, 만든 것은 X에서 @GoogleAIStudio와 @GoogleDevs를 태그해 공유해 달라고 해요.
