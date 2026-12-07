---
id: trend-69f1c3c63bbd20e2
title: "Bringing Google Antigravity to Your Eclipse IDE!"
titleKo: "Google Antigravity, Eclipse IDE 확장 출시"
sourceUrl: https://developers.googleblog.com/bringing-google-antigravity-to-your-eclipse-ide
summary: "Google Antigravity가 Eclipse Marketplace 확장으로 나와, Gemini 기반 자율 AI 에이전트를 Eclipse 작업 공간에서 쓸 수 있어요. Compare 편집기로 제안을 검토하고, @terminal로 빌드 오류를 끌어와 고칠 수 있어요."
translationStatus: full
sourceShort: true
translatedBy: Claude
translatedAt: 2026-12-08
---

Google Developers Blog 글(2026년 12월 3일, 제품 매니저 Blanca Delgado)이에요. 원문은 짧은 출시 공지예요.

### 들어가며

Google Antigravity를 이제 Eclipse Marketplace 확장으로 Eclipse에서 쓸 수 있어요. Gemini 기반 자율 AI 에이전트를 개발자의 평소 작업 공간으로 가져와요.

### 여러 IDE로 확장

Google은 8월에 Visual Studio Code, JetBrains IDE(IntelliJ IDEA, PyCharm, WebStorm), Visual Studio, Xcode, Zed용 Antigravity IDE 확장을 내놨고, 이번에 Eclipse가 추가됐어요.

### 왜 Eclipse인가

Eclipse는 대규모 Java 코드베이스, OSGi 플러그인, C/C++ 시스템, 클라우드 백엔드에 쓰이는 오래된 엔터프라이즈 개발 도구예요. 글은 AI를 쓰려고 맞춤 레이아웃, 빌드 경로, 단축키를 포기할 필요가 없어야 한다고 말해요. 자율 에이전트 오케스트레이션, 대화형 구현 계획, 백그라운드 하위 에이전트 샌드박스가 Eclipse 안에서 돌아가요.

### 주요 기능

- Antigravity 패널이 편집기 옆에 붙고, IDE 테마와 작업 공간·폴더 신뢰 설정을 따라요.
- 에이전트 제안을 Eclipse Compare 편집기에서 검토하고, 한 번에 되돌리거나 줄 단위로 수락·거절할 수 있어요.
- 저장하지 않은 버퍼와 동시 편집을 보호하고, 대기 중인 검토는 재시작 후에도 남아요.
- 채팅에 @terminal을 입력하면 최근 명령 버퍼, 종료 코드, 빌드 실패를 가져와 수정에 써요.
- 생성된 결과물을 전용 탭에서 미리 볼 수 있어요.
- 확장 화면에서 한 번 클릭으로 피드백과 충돌 보고를 보낼 수 있어요.

### 설치 방법

1. Help > Eclipse Marketplace에서 "Google Antigravity"를 검색해 설치하고 Eclipse를 재시작해요.
2. 오른쪽에 Antigravity 패널이 열려요. Antigravity > Toggle Chat 메뉴나 Cmd+Option+E(macOS), Ctrl+Alt+K(Windows·Linux)로 켜고 끌 수 있어요.
3. 개인 Google 계정이나 회사 Google Cloud 프로젝트와 연결되는 비즈니스 계정으로 로그인해요.

Google은 피드백이 앞으로의 업데이트에 반영된다고 밝혔어요. 원문에는 시스템 요구 사항이나 버전, 성능 수치는 나와 있지 않아요.
