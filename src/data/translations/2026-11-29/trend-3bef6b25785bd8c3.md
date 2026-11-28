---
id: trend-3bef6b25785bd8c3
title: "Why stop at Emacs? Native apps you or an AI reprogram in Clojure while they run"
sourceUrl: https://github.com/RiccardoSottini/AffrescoUI
summary: "AffrescoUI는 Clojure 방언인 샌드박스 Lisp로 앱을 정의하고 C++·OpenGL로 네이티브 렌더링하는 UI 엔진이에요. 사용자나 AI 에이전트가 실행 중인 앱을 말로 고치면 권한 규칙과 검토를 거쳐 재시작 없이 밀리초 단위로 반영돼요."
translationStatus: partial
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub 저장소 README를 읽고 정리했어요. README가 길어 앞부분(비전·예제 앱·동작 방식·빠른 시작·아키텍처 도입부)만 읽었고, 그 뒤 아키텍처 세부와 Lisp 설명 등은 옮기지 못했어요.

### 어떤 프로젝트인가

AffrescoUI는 "실행 중에도 계속 바뀌는 앱"을 위한 네이티브 UI 엔진이에요. 앱은 Clojure의 샌드박스 방언인 **AffrescoUI Lisp**로 쓰고, 창·뷰·상태·동작·명령·단축키·설정·텍스트를 이름 붙은 정의로 만들어요. 엔진은 이것을 하나의 문서로 묶어 브라우저 엔진이나 웹뷰 없이 **C++과 OpenGL**로 그려요. 문서를 JSON으로 직접 쓸 수도 있고, 예제 대부분은 두 형식을 함께 제공해요.

사람과 AI 에이전트가 실행 중인 앱을 바꿀 수 있어요. 변경은 앱 권한과 대조되고 승인이 필요하면 미리보기를 거친 뒤, 재빌드·재시작 없이 밀리초 안에 그 자리에서 반영되고 작업 위치도 유지돼요.

### 비전

대부분의 소프트웨어는 출시 때 고정되고 변경은 다음 릴리스를 기다려요. AffrescoUI 앱은 사용자가 계속 바꿔 나가는 것을 목표로 해요.

- 모든 앱이 한 형식·한 엔진이라 한 앱의 기능을 다른 앱으로 옮길 수 있어요.
- "Blocked 열 추가해 줘", "해 질 때 조명 어둡게" 처럼 말로 요청하거나 바꿀 부분을 가리키면 결과를 바로 보고 유지하거나 되돌릴 수 있어요.
- 검토된 변경 묶음은 **change set** 파일로 내보내 같은 앱을 쓰는 사람에게 플러그인처럼 줄 수 있어요.

### 예제 앱 13개

`examples/`에 있고 자체 네이티브 코드가 없어요. IDE(Forge), 이미지 편집기(Tempera), 프레젠테이션 편집기(Sinopia), 3D 모델러(Modello), 코드 편집기(Quaderno), 천체 투영관(Orrery) 같은 전문 도구와 스마트홈 대시보드(Haven), 음악 플레이어(Tempo), 습관 추적기(Streak), 게임 런처(Arcadia), 칸반(Flow), 로그인(Sign in) 같은 일상 앱이 있어요. Orrery는 Sinopia의 슬라이드 정렬기를 설치해 쓰고, Orrery와 Arcadia는 외부인이 공개 문서만 보고 만들었다고 해요. 모든 앱 오른쪽 아래에 AI 어시스턴트가 있어요.

### 동작 방식

1. **누구나 변경을 제안**: 앱 어시스턴트, MCP로 연결한 Claude Code 같은 에이전트, 소켓 클라이언트 스크립트가 revision을 보내요. 작성자는 연결 기준으로 정해지고 피어의 주장으로는 바꿀 수 없어요.
2. **권한 규칙이 결정**: deny는 거절, ask는 검토, allow는 적용이에요. 규칙은 코드 모양이 아니라 변경이 하는 일을 판단하고, 예산으로 변경량을 제한해요.
3. **사용자가 제안을 검토**: 제안은 PR 같은 브랜치라 실시간 미리보기와 diff를 보고 Accept·Always allow·Reject를 골라요. 에이전트는 자기 변경을 스스로 승인할 수 없어요.
4. **승인된 변경은 main에 커밋**: SHA-256 id, 작성자, 승인자가 남고, 어떤 커밋이든 이후 변경을 유지한 채 되돌릴 수 있어요.

에이전트는 앱의 명령을 도구로 써서 자기 이름으로 실행할 수도 있어요.

### 빠른 시작

CMake 3.25 이상과 C++23 컴파일러가 필요해요.

```
cmake -S . -B build && cmake --build build
./build/affrescoui_launcher
```

Launcher 설정에서 Claude Code·GitHub Copilot(본인 로그인)이나 Ollama·LM Studio·llama.cpp 로컬 모델을 고를 수 있어요. v2.0.0 배포본은 아직 코드 서명이 안 돼 macOS·Windows에서 경고가 뜬다고 해요. CI는 Linux·Windows에서 빌드·테스트하고 macOS에서 빌드하며, 렌더링 검사는 프레임을 골든 이미지와 픽셀 단위로 비교해요.

### 아키텍처 개요

앱은 화면 문서·데이터·에셋 폴더이고, 테마(`modules/themes`)가 컴포넌트 키트와 디자인 토큰을 JSON으로 담고, 나머지 엔진 모듈은 메커니즘만 가져요. 변경은 MCP 서버 → 채널 → 버전 관리 → 화면 형식 → 렌더러 순으로 지나가요.
