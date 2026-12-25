---
id: trend-fc83397d07ceaf77
title: "binwiederhier/ntfy"
titleKo: "binwiederhier/ntfy: PUT/POST로 휴대폰·데스크톱에 푸시 알림 보내기"
sourceUrl: https://github.com/binwiederhier/ntfy
summary: "ntfy는 HTTP 기반 pub-sub 알림 서비스로, 가입이나 비용 없이 스크립트로 휴대폰이나 데스크톱에 알림을 보낼 수 있어요. 오픈소스라 직접 운영할 수 있고, ntfy.sh 무료 버전과 Android·iOS 앱이 있어요. 유료 플랜은 월 5달러부터이고 후원도 받아요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-26
---

### ntfy란?

ntfy(발음은 「notify」)는 간단한 HTTP 기반 pub-sub 알림 서비스예요. 어떤 컴퓨터에서든 스크립트로 휴대폰이나 데스크톱에 알림을 보낼 수 있고, 가입하거나 요금을 낼 필요가 없어요. ntfy는 오픈소스라서 직접 인스턴스를 운영하고 싶다면 쉽게 할 수 있어요.

### 무료 버전과 앱

ntfy 무료 버전은 ntfy.sh에서 쓸 수 있어요. 오픈소스 Android 앱은 Google Play나 F-Droid에서, 오픈소스 iOS 앱은 App Store에서 받을 수 있어요.

### ntfy Pro와 후원

직접 호스팅하고 싶지 않거나 ntfy 개발을 지원하고 싶다면 ntfy.sh 유료 플랜을 쓸 수 있어요. 웹 앱에서 구매할 수 있고, 가장 싼 플랜은 월 5달러예요. GitHub Sponsors나 Liberapay로 후원할 수도 있어요. 후원금은 서버와 개발자 계정 비용을 감당하는 데 쓰이고, 작은 금액도 큰 도움이 된다고 해요. README에는 과거와 현재의 후원자 목록도 길게 실려 있어요.

### 문서와 소통

문서에서는 시작하기, Android/iOS, API, 설치·자체 호스팅, 빌드 방법을 볼 수 있어요. 커뮤니티와는 Discord 서버, Discord와 브리지된 Matrix room #ntfy(+ Matrix space), 질문·기능 요청·버그용 GitHub issues로 소통할 수 있어요.

새 릴리스와 최신 베타 소식은 ntfy.sh/announcements 토픽을 구독하면 받을 수 있어요. iOS 앱 테스트는 TestFlight로 참여하고, Android 베타는 Discord/Matrix에서 참여해요. 나중에 Google Play에 테스트 채널을 만들 계획이라고 해요.

### 기여와 행동 규범

기여는 언제든 환영하고, PR이나 이슈를 만들면 돼요. 큰 기능이나 아이디어는 받아들여질지 먼저 Discord/Matrix에서 확인하는 게 좋아요. 코드 기여는 서버와 Android 앱 빌드 안내를 참고하고, 독일어·영어·불가리아어 번역은 Hosted Weblate에서 바로 시작할 수 있어요.

커뮤니티는 나이, 체형, 눈에 보이거나 보이지 않는 장애, 민족, 성적 특징, 성 정체성과 표현, 경험 수준, 교육, 사회경제적 지위, 국적, 외모, 인종, 카스트, 피부색, 종교, 성적 정체성과 지향에 관계없이 모두가 괴롭힘 없이 참여할 수 있게 하겠다고 약속해요.

### 라이선스와 사용 기술

이 프로젝트는 Philipp C. Heckel이 만들었고, Apache License 2.0과 GPLv2 License의 듀얼 라이선스예요. CLI에는 urfave/cli, 웹 앱에는 React와 Material UI 컴포넌트(MUI 대시보드 템플릿 기반), IndexedDB 영속화에는 Dexie.js, 릴리스에는 GoReleaser, 이메일 수신에는 go-smtp, 테스트에는 stretchr/testify, 메시지 캐시에는 mattn/go-sqlite3, FCM 메시지에는 Firebase Admin SDK, 웹 푸시에는 webpush-go, 이모지에는 github/gemoji, 템플릿 함수에는 Sprig를 써요. 알림음은 Mixkit과 notificationsounds.com의 소리를, 글꼴은 Roboto를 써요.

### 저장소 정보

저장소 설명은 「PUT/POST로 휴대폰이나 데스크톱에 푸시 알림 보내기」예요. 주제 태그는 curl, notifications, ntfy, ntfysh, pubsub, push-notifications, rest-api이고, 라이선스는 Apache-2.0과 GPL-2.0이에요.
