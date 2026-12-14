---
id: trend-e4e1b189c0d25af7
title: "터미널용 코딩 에이전트 Crush 1.0 출시"
sourceUrl: https://github.com/charmbracelet/crush/releases/tag/v1.0.0
summary: "Charm이 터미널용 코딩 에이전트 Crush v1.0.0을 냈어요. 사용자와 에이전트가 함께 쓰는 실제 터미널, 최근 대화를 그대로 두는 세션 압축, 모드 선택 메뉴, 모든 플랫폼 기본 Turtle coreutils, 계획 저장 기능이 들어갔어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

### It’s v1 time

Charm 공식 GitHub 릴리스 노트를 읽고 옮겼어요.

Crush가 이제 v1.0.0이에요. 이번 릴리스는 상징적인 성격이 있지만, 이를 위해 많은 작업을 했어요.

이 버전은 Crush뿐 아니라 Crush가 기반인 Charm 생태계 전체에 대한 사랑, 지원, 날카로운 비판, 기여를 해 준 사용자들이 만든 거예요. 고마워요.

### Actual docs

이제 Crush에 자체 문서 웹사이트가 생겼어요. 문서는 모두 이 저장소에 있어서 오타를 고치거나 전반적으로 개선하는 PR을 보낼 수 있어요. crush.charm.land에서 확인할 수 있어요.

### Real terminals

Crush가 이제 대화형 터미널에서 실행될 수 있어요. 이 터미널을 Crush가 쓸 수도 있고, 사용자가 쓸 수도 있고, 둘 다 함께 쓸 수도 있으며 Crush가 모든 출력을 온전히 볼 수 있어요.

즉, 이제 편집기 바로 위에 붙은 실제 터미널에서 대화형 프로그램을 실행할 수 있어요. 자신의 편집기로 하는 git commit, Python REPL, gh auth login, 또는 전체 화면 TUI 같은 것이에요. 이전에는 키보드가 필요한 것은 그냥 멈췄어요.

Crush가 사용자가 보는 동안 터미널 자체를 조작할 수 있어요. 이 패널은 사용자에게 읽기 전용이라 서로 부딪히지 않아요. 또는 커밋 메시지 작성, 비밀번호 입력, 2FA 프롬프트 응답처럼 사용자만 해야 하는 부분에는 키보드를 사용자에게 넘길 수 있어요. 끝나면 에이전트가 하던 일을 이어서 해요. 언제든 ctrl+t를 눌러 키보드를 에이전트에 돌려주거나 직접 가져갈 수 있어요.

### State of the art compaction

@gurnben이 이 기능을 깊게 파고들어 구현했어요.

긴 세션이 무엇을 잊는지에 대해 훨씬 더 똑똑해졌어요. Crush가 세션을 압축할 때 이제 대화의 최근 부분은 단어 그대로 유지하고 그 이전 것만 요약해요. 컨텍스트가 채워지면 오래된 도구 출력을 줄여서 큰 결과가 작업을 밀어내지 않게 해요.

채팅에서는 압축이 몇 개의 메시지를 대체했는지 알려 주는 요약 카드로 나타나고, 전체 대화 기록은 그 옆에 있는 파일에 저장돼요.

crushrc에서 조정할 수 있어요.

- 컨텍스트의 90%가 사용되면 자동으로 요약해요: option auto-summarize-threshold 90
- 최근 대화의 이 많은 토큰 수를 단어 그대로 유지해요(기본값: 컨텍스트 창의 15%): option compaction tail-tokens 40000
- 압축 전반에 걸쳐 결정과 제약을 기억해요. 턴마다 작은 모델 호출 1회가 들어요: option compaction observe-memory true
- 오래된 도구 출력을 줄이지 않고 전체로 유지해요: option compaction prune-tool-results false

### A hot new mode picker

편집기 아래의 모드 배지가 이제 메뉴예요. 클릭하거나 alt+m을 눌러 모든 모드와 각 모드가 하는 일을 보고, 하나를 클릭하거나 그 번호를 눌러 전환할 수 있어요.

설정에서 대신 설정하려면 option default-mode yolo를 사용해요.

### Turtle coreutils by default on all platforms 🐢

2주 전에 Crush에 내장된 Go coreutils 구현인 Turtle을 발표했어요. 당시 Windows에서만 기본으로 활성화했어요. 몇 가지 더 버그 수정을 거쳐 이제 모든 플랫폼에서 기본으로 활성화할 준비가 됐어요.

이는 cp, mv, rm, mkdir, grep, sed 등 많은 명령이 모든 플랫폼에서 동일하게 제공되고 동작한다는 뜻이에요. 에이전트의 셸 명령, ! 명령, 훅에 적용돼요.

끄거나 Windows에서만 계속 활성화하려면 coreutils 설정으로 할 수 있어요.

### Plans now save

Crush가 Plan 모드에서 계획을 마치면 이제 프로젝트의 .crush/plans/에 계획 제목을 이름으로 한 Markdown으로 조용히 저장해요. 저장하지 않으려면 option save-plans false를 사용해요.

### Lotsa mini changes too

cmd, shift, ctrl 없이도 링크를 클릭할 수 있어요. 답장, 내 메시지, 도구 출력 또는 ! 출력에서 URL을 클릭해 브라우저에서 열 수 있어요.

모든 답장에 완료 시점이 표시돼요. 예를 들어 12s • 14:05처럼요. option ui timestamps 12h, 24h 또는 off를 선택할 수 있어요.

option ui key-glyphs true를 사용하면 키 힌트에 ctrl, alt, shift 대신 ⌃ ⌥ ⇧를 표시할 수 있어요. 기본은 꺼짐이에요.

LiteLLM 같은 게이트웨이 뒤의 제공자는 --session-affinity-header로 고정 라우팅용 추가 세션 헤더를 이름 붙일 수 있어요.

거부, 취소, 중단된 도구 호출은 오류 대신 차분한 경고로 표시돼요.

하나의 매우 큰 도구 결과가 더 이상 컨텍스트를 가득 채우지 않아요. 256 KiB를 넘는 것은 잘리고 전체 출력은 에이전트가 읽을 수 있는 파일에 저장돼요.

alt+enter는 shift+enter가 작동하지 않는 터미널에서 새 줄을 추가해요.

추론 모델과의 다중 턴 대화가 더 이상 재생 시 실패하지 않아요.

질문 대화상자의 입력 답변이 더 입력하기 쉬워졌고, 탭을 전환해도 메모가 유지돼요.

Assisted-by 트레일러는 실제로 사용 중인 모델을 이름 붙여요.

삭제된 메시지는 삭제된 상태로 남고, 저장 중 스트리밍된 텍스트가 더 이상 사라지지 않아요.

클릭, 붙여넣기, 스크롤이 보고 있는 대화상자로 가고, 더블 클릭은 한 번만 작동하며, Windows식 붙여넣기가 더 이상 줄 바꿈을 두 번 넣지 않아요.

모델 대화상자는 큰 모델과 작은 모델 사이를 전환할 때 검색을 유지하고, 새로 고쳐진 카탈로그를 반영하며, 최근 모델은 그대로 둬요.

Hyper가 제공자 목록에 두 번 나타나지 않고, 만료된 Hyper 로그인이 스스로 갱신돼요.

### Special thanks

Crush v1.0.0은 모든 도움 없이는 불가능했어요. 특히 스타 기여자 @taigrr, @joestump, @taoeffect, @vadiminshakov, @BrunoKrugel, @gurnben에게 감사하고 싶어요.

이것을 가능하게 한 사랑, 지원, 관대한 기여에 다시 한 번 감사해요.

Charm
