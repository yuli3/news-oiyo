---
id: trend-d809e8c4cd82a9fe
title: "openai/openai-cookbook"
titleKo: "OpenAI 쿡북: OpenAI API 활용 예제와 가이드 모음"
sourceUrl: https://github.com/openai/openai-cookbook
summary: "openai/openai-cookbook은 OpenAI API로 흔한 작업을 하는 예제 코드와 가이드를 모은 저장소예요. 예제를 돌리려면 OpenAI 계정과 API 키가 필요하고, 대부분 Python으로 쓰였지만 개념은 다른 언어에도 쓸 수 있어요. MIT 라이선스이며 cookbook.openai.com에서 둘러볼 수 있어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-15
---

### 어떤 저장소인가요
- OpenAI가 운영하는 저장소로, OpenAI API로 흔히 하는 작업을 보여 주는 예제 코드와 가이드를 모아 두었어요. 저장소 소개 문구는 "Examples and guides for using the OpenAI API"예요.
- 예제와 가이드는 웹사이트 cookbook.openai.com에서 더 편하게 둘러볼 수 있어요.
- 다른 유용한 도구, 가이드, 강좌는 README에 링크된 관련 자료 페이지에서 찾을 수 있어요.

### 예제를 실행하려면
- OpenAI 계정과 그 계정에 연결된 API 키가 필요해요. 계정은 README의 링크에서 무료로 만들 수 있어요.
- API 키를 담은 `OPENAI_API_KEY` 환경 변수를 설정하면 돼요.
- Visual Studio Code 같은 대부분의 IDE에서는 저장소 루트에 `OPENAI_API_KEY=<API 키>`를 적은 `.env` 파일을 만들어도 돼요. 노트북이 이 값을 자동으로 읽어요.
- 대부분의 예제는 Python으로 쓰였지만, 담긴 개념은 어떤 언어에도 적용할 수 있어요.

### 저장소 구성
- 최상위 폴더로 `articles`, `examples`, `images`, `.github`, 그리고 문서 편집용 에이전트 스킬이 든 `.codex/skills/docs-editor`가 있어요.
- 최상위 파일로 `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `LICENSE`, `authors.yaml`, `registry.yaml` 등이 있어요.
- 라이선스는 MIT예요.

### 저장소 정보
- 주제 태그는 `chatgpt`, `gpt-4`, `openai`, `openai-api`예요.
- 스타 7만7천 개 이상, 포크 1만3천 개 이상, 워처 약 1천 명이고 커밋은 1,490개를 넘어요. 숫자는 확인 시점에 따라 조금씩 달라요.
