---
id: trend-0fe0bf9b0646b714
title: "logseq/logseq"
titleKo: "Logseq: 개인정보 우선 오픈소스 지식 관리·협업 플랫폼"
sourceUrl: https://github.com/logseq/logseq
summary: "Logseq는 개인정보 보호, 지속성, 사용자 통제를 중심으로 한 오픈소스 지식 관리·협업 플랫폼이에요. Markdown과 Org-mode를 지원하고 PDF 주석, 작업 관리, 플러그인 생태계를 갖췄어요. DB 버전은 베타, 새 모바일 앱과 RTC는 알파라 백업을 권장해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

GitHub 저장소 logseq/logseq의 README 전문을 읽고 정리했어요.

### Logseq 소개

Logseq는 개인정보 보호를 우선하는 오픈소스 지식 관리 및 협업 플랫폼이에요. 홈 페이지, 블로그, 문서, 로드맵 링크를 제공하고 내려받기는 GitHub 릴리스 페이지에서 할 수 있어요.

### DB 버전

Logseq의 DB 버전은 DB 그래프를 도입해요. 기존 사용자는 DB 버전 변경 내용을 확인할 수 있고, DB 버전에는 별도의 새 모바일 앱이 있어요. 이 모바일 앱은 iOS에서 제공되며 Android는 곧 제공될 예정이에요. 모바일 앱 알파에 참여하려면 간단한 양식을 작성해야 해요.

DB 버전은 새로운 동기화 방식인 RTC(Real Time Collaboration)도 제공해요. RTC로 여러 기기 사이의 그래프를 동기화하거나 다른 사람과 협업할 수 있고, RTC 알파 참여에도 양식 작성이 필요해요.

DB 버전은 베타 상태이고 새 모바일 앱과 RTC는 알파 단계예요. 그래서 데이터 손실이 가능할 수 있으며 자동화된 백업이나 정기적인 SQLite DB 백업을 권장해요. 중요한 프로젝트가 아닌 전용 테스트 그래프를 하나 만드는 것도 권장해요.

최신 웹 버전은 https://app.logseq.com/ 에서 시도할 수 있어요. 최신 데스크톱 버전은 GitHub의 nightly 태그에서 운영체제에 맞는 파일을 내려받아 사용할 수 있어요. 소스에서 직접 빌드하려면 안정적인 릴리스에는 test/db를, 최신 업데이트에는 master를 사용할 수 있어요. test/db는 버그가 더 적고 업데이트가 느린 편이며 며칠 또는 주 단위로 갱신되고, master는 더 많은 버그와 빠른 변경을 예상하며 몇 시간 또는 며칠 단위로 갱신돼요.

버그 신고는 https://github.com/logseq/db-test/issues 에 남겨요. 기능이나 개선 요청은 Discord의 #db-feedback 채널에 올려요. 일반 논의는 #db-chat, 동기화와 RTC는 #sync-test, 모바일은 #mobile-test 채널에서 할 수 있어요.

### Logseq를 쓰는 이유

Logseq는 지식 관리와 협업을 위한 플랫폼이며 개인정보 보호, 지속성, 사용자 통제에 초점을 둬요. 지식 관리, 협업, PDF 주석, 작업 관리를 위한 도구를 제공하고 Markdown과 Org-mode를 포함한 여러 파일 형식을 지원해요. 노트를 정리하고 구조화하는 다양한 기능도 있어요.

플러그인과 테마 생태계가 커지면서 다양한 워크플로와 맞춤 설정을 할 수 있어요. 모바일 앱도 제공되어 데스크톱 앱의 대부분 기능에 접근할 수 있어요. 학생, 전문가, 아이디어와 노트를 명확하고 체계적으로 관리하려는 사람 모두에게 생산성과 워크플로 개선을 원하는 경우 선택지가 될 수 있어요.

### 사용 방법

Logseq를 시작하려면 최신 버전을 내려받고, 기기에 설치해 앱을 실행한 뒤 글을 쓰면 돼요. Linux 사용자는 자동 설치 스크립트를 사용할 수 있어요. 설치 명령을 내려받아 실행하는 방식과 특정 버전을 설치하는 방식, 사용자별 설치(root 권한 불필요), 최신 nightly 버전 설치 방식이 안내되어 있어요.


### 더 알아보기

웹사이트는 logseq.com, 문서는 docs.logseq.com, 자주 묻는 질문은 Logseq Docs의 FAQ 페이지에서 확인할 수 있어요. 블로그는 blog.logseq.com이고 최신 업데이트는 About 페이지에서 볼 수 있어요. 포럼은 discuss.logseq.com으로 질문에 답하고 워크플로를 논의하며 팁을 공유하는 곳이에요. FAQ 포럼 섹션과 커뮤니티가 만든 확장 및 자료 모음인 Awesome Logseq도 안내되어 있어요. Twitter는 @Logseq이고 Discord 초대 링크와 중국어 Discord도 있어요.

### 프로젝트 지원과 참여

Logseq가 유용하고 프로젝트 성장에 도움을 주고 싶다면 Open Collective에서 기여자를 지원할 수 있어요. 작은 기여도 Logseq 개선에 도움이 돼요. 기능 개선 아이디어는 Logseq Forum의 Feature Requests 섹션에 공유하면 되고, 피드백은 사용자 요구를 이해하고 중요한 기능을 우선하는 데 도움이 돼요.

Logseq는 개발자가 커스텀 플러그인을 만들고 기능을 확장할 수 있는 플러그인 API를 제공해요. 플러그인 API 문서는 plugins-doc.logseq.com에서 확인할 수 있고 플러그인 개발을 시작하는 데 필요한 정보를 찾을 수 있어요. 문서 개선에 대한 피드백과 제안도 환영해요.

기여하려면 CONTRIBUTING.md를 읽어야 해요. 코드와 코드 없이 기여하는 방법이 있으며 크고 작은 모든 기여를 환영해요. 개발 환경을 만들려면 macOS/Linux 사용자와 Windows 사용자를 위한 Develop Logseq 안내를 참고하고, docs/ 폴더에서 번역 기여 가이드, Docker 웹 앱 가이드, 모바일 개발 가이드 같은 자료도 찾을 수 있어요. Logseq CLI 문서는 docs/cli/logseq-cli.md에 있어요.

### 영감과 후원

Logseq는 Roam Research, Org Mode, TiddlyWiki, Workflowy, Cuekeeper 같은 도구와 프로젝트에서 영감을 받았어요. 이 프로젝트 개발자와 제작자에게 감사를 표하며, Logseq가 그들의 혁신적인 아이디어를 바탕으로 더 많은 사람이 접근할 수 있도록 계속 발전하기를 바라요. Logseq는 Clojure와 ClojureScript, DataScript, OCaml과 Angstrom(문서 파서 mldoc용), isomorphic-git, SCI(작은 Clojure 인터프리터) 같은 프로젝트의 도움으로 만들어졌어요.

Open Collective 후원자, 백커, 기여자에게 감사를 전하며, 지원과 기여가 Logseq 개발과 개선을 이어가게 해요. 후원자가 되거나 스폰서로 참여할 수 있고 기여자 목록도 확인할 수 있어요.

### 저장소 정보

이 저장소는 Clojure, Git, 그래프, 지식 베이스, 지식 그래프, 로컬 우선, Markdown, 메모 작성, OCaml, Org-mode, PKM 주제를 표시해요. 라이선스는 AGPL-3.0이고 행동 강령, 기여, 접근성 안내도 있어요.
