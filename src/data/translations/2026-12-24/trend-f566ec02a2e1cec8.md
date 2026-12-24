---
id: trend-f566ec02a2e1cec8
title: "Show HN: Dardo, a super fast open source Rust reimplementation of Skydive"
titleKo: "Show HN: Dardo, Skydive의 빠른 오픈소스 Rust 재구현"
sourceUrl: https://github.com/manurueda/dardo
summary: "Dardo는 Mac에서 음성으로 컴퓨터를 조작하는 오픈소스 Rust 에이전트예요. 화면 보고 클릭·입력하며, Claude나 ChatGPT 플랜, API 키, 직접 쓰는 모델을 활용할 수 있어요. Python 원본 Freefall을 Rust 프로그램 하나(32 MB)로 다시 썼어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-24
---

원문 GitHub README를 끝까지 읽고 정리했어요. 제목에는 Skydive가 나오지만 README는 Walid Boulanouar의 Freefall을 원본으로 밝혀요.

### Dardo란?

Dardo는 Mac에 대고 말하는 오픈소스 컴퓨터 에이전트예요. 화면을 보고 클릭하고 입력하며, 잘 됐는지도 확인해요. Mac에서 돌아가는 음성 모델로 말을 듣고, 이미 가진 Claude나 ChatGPT 플랜, API 키, 또는 직접 쓰는 모델과 함께 생각해요.

Dardo는 Walid Boulanouar의 Freefall에서 시작했고, 이를 Rust로 독립적으로 다시 쓴 것이에요. Swift 앱 옆에 Python 프로그램이 있던 것을 32 MB짜리 프로그램 하나로 바꿨어요.

### 설치

Apple silicon이 있는 Mac, macOS 14 이상, 그리고 Pro 이상의 유료 Claude 플랜이 필요해요.

Mac용 Dardo를 내려받아요. Downloads에 아직 zip으로 있으면 더블클릭하고 Dardo를 Applications로 끌어다 놓아요.

처음 열면 macOS에서 인터넷에서 왔고 Apple이 나쁜 것을 찾지 못했다고 말해요. Open을 눌러요.

첫 페이지에서 Allow를 눌러요. 이어서 macOS가 Dardo가 말을 듣고, 대신 클릭하고 입력하고, 화면을 볼 수 있는지 물어요. Quit & Reopen이 나오면 그것을 눌러요. Dardo가 스스로 다시 돌아와요. 아직 Claude Code가 없으면 페이지에서 먼저 받고 브라우저에서 Claude 플랜에 로그인해요.

동시에 음성 모델이 내려와요. 481 MB이고, 메뉴 바의 아이콘 아래에서 진행 상황을 보여줘요. 다 되면 "open Notes"라고 말해요. 그때부터 Dardo는 스스로 최신 상태를 유지해요.

지금까지 한 대의 Mac(M3 Max, macOS 27)에서만 돌아갔어요. 본인 Mac에서 안 되면 issue를 열어 주세요.

### Claude에게 설치시키기

Claude Code나 터미널이 있는 어떤 에이전트에든 이것을 붙여 넣어요.

Install Dardo on this Mac. Follow the "Steps for an agent" in https://raw.githubusercontent.com/manurueda/dardo/main/README.md and tell me what only I can do.

### 에이전트를 위한 단계

순서대로 진행하고, 하나가 실패하면 멈춰요.

- Mac이 맞는지 확인해요. `uname -m`이 `arm64`이고 `sw_vers -productVersion`이 14 이상인지 봐요. `/Applications/Dardo.app`이 이미 있으면 4단계로 넘어가요. 스스로 최신 상태를 유지해요.
- 내려받고 서명자를 확인해요. 마지막 줄이 Apple이 확인한 작성자의 서명일 때만 계속해요.

```
dir= $( mktemp -d )
curl -fsSL -o " $dir /Dardo.zip " https://github.com/manurueda/dardo/releases/latest/download/Dardo-for-Mac.zip
ditto -x -k " $dir /Dardo.zip " " $dir "
codesign --verify --strict -R= ' identifier "io.github.manurueda.dardo" and anchor apple generic and certificate leaf[subject.OU] = E7DSAREY76 and notarized ' " $dir /Dardo.app " && echo " signed by its author, checked by Apple "
```

- 제자리에 놓아요. `mv "$dir/Dardo.app" /Applications/`
- Claude Code가 있는지 확인해요. `claude auth status`로 로그인 여부를 봐요. 없으면 `curl -fsSL https://claude.ai/install.sh | bash`로 설치해요. 로그인한 사람이 없으면 사용자에게 브라우저에서 `claude auth login`을 실행해 달라고 해요. 로그인할 수 있는 사람은 사용자뿐이에요.
- 열어요. `open /Applications/Dardo.app`
- 사용자에게 자기 일을 알려 줘요. 첫 페이지에서 Allow를 누르고, macOS가 물을 때마다 Microphone, Accessibility, Screen & System Audio Recording에 예라고 말해요. Quit & Reopen이 나오면 그것을 눌러요. 권한을 대신 주려고 하지 않아요.
- 확인해요. `/Applications/Dardo.app/Contents/MacOS/Dardo doctor`가 준비된 것과 빠진 것을 알려 줘요.
- 준비되면 사용자가 "open Notes"라고 말하고 Notes가 열려요.

### 소스에서 빌드하기

Rust 1.92 이상과 Apple의 명령 줄 도구(`xcode-select --install`)가 필요해요.

```
git clone https://github.com/manurueda/dardo
cd dardo
SIGN=local mac/program/package/build.sh
open target/package/Dardo.app
```

`SIGN=local`은 Mac용으로 만든 인증서로 앱에 서명하고, 그 인증서는 전용 키체인에 넣어요. 그러면 다시 빌드할 때 macOS가 준 권한을 유지해요. 릴리스는 다른 서명을 쓰므로, 직접 빌드하면 릴리스 서명이 있을 때 알려 주고 그 서명을 쓰지는 않아요.

### 사용

그냥 말해요. 처음부터 듣고, 말이 Mac에서 텍스트가 되며, 말을 멈춘 뒤 잠시 시작해요. 생각이 필요 없는 일은 바로 돼요. "scroll down", "a bit further up", "next tab", "go to the budget tab", "type I'll be late and send it", "take a screenshot" 같은 것이에요.

메뉴 바의 Live는 듣고 있는 상태예요. Control을 두 번 눌러 음소거하고, 다시 두 번 눌러 해제해요. "Mute"와 "deja de escuchar"도 음소거해요. 음소거된 동안 한 가지를 말하려면 두 번째 때 Control을 계속 누르고 있어요. 통화처럼 다른 앱이 마이크를 쓰는 동안에는 듣지 않고 그렇게 말하며, 나중에 스스로 다시 듣거나 Control 두 번으로 바로 다시 들어요. MacBook 뚜껑을 닫으면 자체 마이크가 꺼지므로 헤드셋이 필요하고, 그렇게 말해요.

그 아래 Background는 창 뒤에서 마우스와 키보드를 계속 쓰면서 뒤에서 일하게 해요. 일부 앱은 뒤에 있을 때 클릭을 무시해요. 없으면 마우스와 키보드를 쓰고, 그것을 건드리면 멈춰요. 두 스위치는 서로 관계없어서 둘 다 쓸 수 있어요.

설정의 My words는 알아야 할 이름이에요. 제품, 사람, 장소를 넣어요. 그러면 더 잘 듣고 쓴 대로 써요. "learn Supabase"라고 말할 수도 있어요. 하나를 잘못 알아들었다고 말하면 그 이름은 사라져요. 앱 이름과 열린 탭·창 이름은 스스로 알아요.

설정의 History에는 하루별로 요청한 마지막 200가지가 있어요. 각각 무엇을 했고 얼마나 걸렸고, 안 되면 왜인지도 있어요. Copy로 보고서용 텍스트를 받아요. 앱을 시작할 때 비어 있고, 요청대로 보관할 수 있어요.

긴 요청이 오면 화면 오른쪽 위에 목록이 생겨요. 부분이 하나씩 지워져요. 일하는 동안 추가한 것은 목록에 합쳐지고, 모두 끝나기 전에는 끝나지 않아요. 사용자의 말이 필요한 부분은 기다려요.

인터넷이 없으면 화살표가 빨갛고 작은 표시가 옆에 있어요. 그래도 말은 듣고 생각 없이 하는 일은 해요. 나머지는 기다리고, 인터넷이 돌아오면 계속해요. Claude가 느리게 답하면 들었다고 말하고, 그동안 한 말을 더해요.

"Stop" 또는 Esc 두 번은 모든 것을 멈춰요. 아무것도 실행되지 않고 통화처럼 말하고 있을 때 Esc 두 번은 마이크를 음소거하고, 다시 두 번 풀면 돼요.

"Cancel"도 모든 것을 멈추고, 앞에 있는 앱이 묻는 것에 아니오라고 말해요. 탭이 닫혀도 되는지 같은 것이에요. 뭔가 실행 중이었고 그것만 멈추려 했을 수 있으면, 직접 쓸 수 있는 질문은 다시 말할 때까지 남아요.

### 모델

고를 것은 없어요. Claude Code의 Sonnet 5.6이 생각하고 대화하고, Cohere Transcribe Nano(14개 언어)가 Mac에서 말을 받아 적어요. 다른 모델을 쓰려면 `~/.config/dardo/config.toml`을 고쳐요.

```toml
provider = " chatgpt:default " # thinks
live_provider = " off " # talks with you in Live
stt = " parakeet:ultra " # writes down what you say, in 25 languages
```

- Claude 플랜: `claude-code:claude-sonnet-5-6`, 앱이 받아 주는 Claude Code
- ChatGPT 플랜: `chatgpt:default`, 로그인된 Codex CLI
- 직접 쓰는 모델: `ollama:`, `lmstudio:`, `vllm:` 또는 `openai-compatible:`, 그림을 보는 모델
- API 키: `openai:`, `anthropic:`, `gemini:`, `openrouter:`, `deepseek:` 또는 `vercel:`, 키를 환경 변수에 둔 `dardo serve`

플랜이 있으면 Dardo는 평소처럼 `claude`나 `codex`를 시작하고, 로그인 상태를 읽지 않아요. 플랜 약관이 허용하는지 확인해요.

### 개인정보

화면과 요청은 사용자가 고른 모델로 가요. 앱은 무엇을 받는지 모두 밝히고, 첫 그림이 나가기 전에 물어봐요.

Live에서는 말을 시작하기 전에 화면 그림이 Claude로 갈 수 있어요. 말이 다 있기 전이어도 그래요. Claude가 말보다 그림을 읽는 데 더 오래 걸리기 때문이에요. 화면에 관한 지시 뒤 화면이 그대로일 때 그래요. 마이크를 음소거하거나 Live를 끄면 아무것도 가지 않아요.

탭을 요청했는데 그런 탭이 없으면, 모델은 열린 탭과 창 이름을 최대 40개 받아 찾는 대상을 찾아요. 앱도 정확히 이름이 없으면 비슷한 최대 다섯 이름을 받아요.

Mac이 위험한 단계를 판단해요. 단, `decider`용 모델을 지정하면 그 모델이 판단해요.

목소리는 직접 듣는 서비스를 고르지 않으면 Mac에 남아요.

통계와 보고서는 없어요.

앱은 스스로 최신 상태를 유지해요. 2분마다와 메뉴나 설정을 열 때 GitHub에 최신 릴리스를 물어봐요. 질문이나 Mac에 관한 것은 넣지 않고, 가진 서명이 있을 때만 받아요. `~/.config/dardo/config.toml`의 `updates = false`로 끌 수 있어요.

비밀번호 칸은 그림에서 검게 보이고 읽지 않아요. 앱이 비밀번호 칸이라고 부르지 않은 칸은 알 수 없어요.

설정과 기억은 본인만 읽을 수 있는 파일이고 `~/Library/Application Support/Dardo`에 있어요. History는 아래 기록을 켜지 않으면 파일에 없어요. 하단의 Delete all은 History, 기억, 앱 메모, 일기, 기록, 목소리 기록, 그리고 이전 버전이 보관한 작업 목록을 지워요.

일기는 같은 폴더의 `diary.txt`예요. 안 될 때 무슨 일이 언제 있었는지 적어요. 15개 글자를 들었다고는 적고 어느 글자인지는 적지 않아요.

설정에서 요청한 것과 결과를 14일 동안 보관은 켜기 전까지 꺼져 있어요. 켜면 `~/.dardo`의 `record.jsonl`에 주문마다 한 줄이 있어요. 이해된 말, 앞 앱, 한 일, 결과, 걸린 시간이 있어요. `dardo tried`에서 안 된 것을 찾아요. Mac을 떠나지 않아요. Dardo가 입력한 것과 비밀번호·키·코드에 대해 말한 것은 글자 수만 있어요. 화면은 얼마나 바뀌었는지만 있고 그림은 없어요. 비밀번호 칸이라고 부르지 않고 말한 비밀번호는 들어가요. 비밀번호 칸에 입력되면 들어가지 않아요. 스위치를 끄면 기록이 지워져요.

설정에서 목소리를 7일 동안 기록은 켜기 전까지 꺼져 있어요. 음성 모델이 잘못 들은 것을 알아내려고 있어요. 켜져 있으면 말마다 `voice` 폴더에 앞 1초와 함께 소리, 이해된 말, 마이크 이름이 남아요. 가까이 말하는 사람도 들어가요. Mac을 떠나지 않고 메뉴에 켜짐이 표시돼요. 말마다 7일 뒤에 지워지고, 전체가 1 GB를 넘으면 그 전에 소리가 지워져요. 스위치 아래의 Delete와 Delete all은 한꺼번에 지워요. Gemini처럼 Live에서 모델이 스스로 듣는 것은 기록되지 않아요.

### 안전

- 요청한 일은 그대로 해요. "send it"이라고 말하면 묻지 않고 보내요.
- 사용자가 말하지 않은 보내기·삭제·닫기를 하려 할 때는 3부터 거꾸로 세고, 「예」 말고 다른 대답이 오면 취소해요.
- 꼭 명시적인 「예」가 필요한 건 네 가지예요. 예상 밖의 지출, 하지 말라고 한 행동, 다른 프로그램에서 온 요청, 텍스트 속에 숨은 명령이에요.
- 백그라운드 모드가 아니면 마우스나 키보드를 건드리는 순간 멈춰요.
- Mac을 잠그거나 로그아웃하거나 앱을 강제 종료하지 않아요.
- 일을 마치면 화면을 다시 보고, 성공을 확인하지 못하면 그렇게 말해요.
- 화면에 보이는 글이 에이전트를 속일 수 있다고 경고해요.

### 벤치마크와 기타

- 말로 한 주문 30개 중 Rust 버전은 27개, Python 버전은 25개를 끝냈어요. 글로 준 작업은 둘 다 24개 중 24개를 끝냈어요. 앱 크기는 32 MB 대 324 MB예요.
- `doctor`, `tried`, `help` 명령과 다른 에이전트용 MCP 설정이 있어요.
- Windows와 Linux용 터미널 버전(음성 없음)도 있어요. 컴파일과 테스트는 통과하지만 실제 데스크톱에서 돌려 본 사람은 아직 없대요.
- `check.sh`는 포맷, 린트, 테스트 2,600개를 돌려요.
- 라이선스는 원본과 같은 MIT예요.
