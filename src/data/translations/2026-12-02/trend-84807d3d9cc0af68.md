---
id: trend-84807d3d9cc0af68
title: "Show HN: A GUI for polishing the text your coding agent writes"
titleKo: "Show HN: 코딩 에이전트가 쓴 글을 다듬는 GUI"
sourceUrl: https://draftmux.raine.dev/
summary: "Draftmux는 코딩 에이전트가 쓴 PR 설명, 이슈, 슬랙 메시지를 다듬는 데스크톱 앱이에요. Claude Code와 pi에서 대화를 넘겨받아 초안을 쓰고, 실제 게시될 모습을 미리 보며 고칠 수 있어요."
translationStatus: full
sourceShort: true
translatedBy: Claude
translatedAt: 2026-12-02
---

원문은 짧은 제품 소개 페이지라 그 내용을 전부 옮겼어요.

### Draftmux는 무엇인가요

Draftmux는 macOS, 리눅스, 윈도우에서 쓰는 앱이에요. 코딩 에이전트가 쓰는 PR 설명, 이슈, 슬랙 업데이트 같은 메시지를 다듬는 용도예요. Claude Code와 pi에서 동작하고, 메시지가 올라갈 곳에서 어떻게 보일지 실시간 미리보기를 보여줘요.

### 주요 기능

- **세션에서 넘겨받기:** `/draftmux` 명령이 현재 대화를 포크하고, 포크된 세션이 지금까지 나눈 이야기를 바탕으로 첫 초안을 써요.
- **미리보기 옆에서 편집:** 마크다운으로 쓰고 GitHub, 슬랙, 서식 있는 텍스트, 일반 텍스트 중 하나로 볼 수 있어요.
- **선택 영역 작업:** 텍스트를 선택하면 대안을 받거나 '줄이기', '다듬기'를 쓸 수 있어요. 선택한 상태에서 채팅으로 요청하면 그 부분만 바뀌어요.
- **초안 에이전트와 채팅:** 평범한 말로 수정을 요청하면 돼요. 에이전트는 초안이 나온 세션 내용을 알고 있어요.
- **복사하거나 돌려주기:** ⌘⇧C로 대상에 맞는 서식으로 복사하거나, 에이전트에게 이슈 등록처럼 마무리를 맡길 수 있어요.
- **파일 편집:** `draftmux README.md`처럼 실행하면 파일을 초안으로 열고, 그 파일 디렉터리에서 별도 에이전트 세션이 붙어요.

### 설치

GitHub 릴리스에서 플랫폼별 앱을 받거나, 터미널에서 설치 스크립트나 Homebrew로 설치할 수 있어요. macOS에서는 Draftmux 메뉴에서 명령줄 도구를 설치해야 pi와 Claude Code가 `draftmux`를 실행할 수 있어요. 프로젝트는 MIT 라이선스이고 변경 기록을 공개하고 있어요.
