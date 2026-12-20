---
id: trend-e1d53ca785444a9f
title: "Show GN: git-ai-lens - AI가 짠 코드, 2주 뒤에 몇 %나 살아남았을까?"
sourceUrl: https://github.com/Liuese0/git-ai-lens
summary: "git-ai-lens는 로컬 Git 기록만으로 AI 코딩 에이전트가 쓴 코드와 사람이 쓴 코드가 14일 뒤 얼마나 남았는지 비교하고, 에이전트별 기여와 AI가 되풀이해 고친 파일을 찾아 주는 의존성 없는 도구예요. 명시적 Git 표시가 있는 커밋만 AI 작성으로 세요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-21
---

GitHub 저장소 README를 읽고 정리했어요.

### 어떤 도구인가요
- 「AI 도움을 받은 저장소를 위한 의존성 없는 Git 포렌식」 도구예요. MIT 라이선스예요.
- 로컬 Git 기록을 분석해 저장소의 얼마만큼을 AI 코딩 에이전트가 썼는지, 그 코드가 14일 뒤 얼마나 살아남았는지 알려 줘요.
- AI는 몇 분 만에 많은 줄을 만들 수 있지만, 중요한 건 그 줄이 실제로 남느냐라는 문제의식에서 출발했어요.

### 주요 기능
- **에이전트별 기여 분석**: Git 메타데이터로 커밋과 줄 수를 에이전트별로 나눠요. Claude Code, Cursor, GitHub Copilot, OpenAI Codex, Gemini CLI, Aider, Devin, Windsurf를 지원해요.
- **14일 코드 생존율**: 정해진 기간 안에 다시 쓰이거나 지워지지 않은 줄의 비율을 AI와 사람으로 나눠 비교해요. 기간은 `--survival-days`로 바꿀 수 있어요.
- **재작업 핫스팟**: 48시간 안에 AI가 되풀이해 고친 파일을 짚어 줘요. 테스트나 명세, `AGENTS.md` 지침을 보강할 곳을 찾는 데 쓰라는 거예요.
- **출력 형식**: 터미널 출력, JSON(`--json`), README에 넣는 자동 갱신 SVG 카드(다크·라이트 테마), CDN 없이 혼자 동작하는 대화형 HTML 리포트를 지원해요.
- **에이전트 스킬**: Claude Code, Gemini CLI, Cursor, Codex, GitHub Copilot에서 쓸 수 있는 `SKILL.md`를 함께 제공해요.
- **GitHub Action 도우미**: `--init-action`을 실행하면 `main`에 푸시할 때마다 SVG 카드를 새로 만드는 워크플로를 생성해요.

### 어떻게 계산하나요
- AI 작성 여부는 `Co-Authored-By` 줄이나 에이전트 이메일 주소 같은 명시적 Git 트레일러·서명으로만 판단해요. 표시가 없는 커밋은 AI 작성으로 세지 않아요.
- 선택 옵션 `--include-heuristics`를 켜면 표시 없이 짧은 시간에 많은 줄이 들어온 커밋을 따로 보고하고, 이 옵션을 켰을 때만 합계에 넣어요.
- 생존율은 `git log --numstat`로 파일별 줄 묶음 장부를 시간순으로 만들고, 기간 안에 지워진 줄을 나중에 들어온 것부터(LIFO) 빼는 결정론적 방식이에요. 줄마다 `git blame`을 돌리지 않아 큰 저장소에서도 빨라요.
- 모든 계산은 로컬에서 하고 네트워크로 아무것도 보내지 않는다고 해요.

### 설치와 사용
- Python 3.9 이상과 Git만 있으면 돼요. pip 의존성, API 키, Docker가 필요 없어요.
- 설치: `pip install git+https://github.com/Liuese0/git-ai-lens.git`, 또는 내려받은 뒤 `pip install -e .` 하고 `git-ai-lens .`
- 데모: `python -m git_ai_lens --demo`
- 저장소 분석: `python -m git_ai_lens /path/to/repo`
- 리포트 내보내기: `--since "90 days ago" --svg assets/ai-lens-card.svg --html report.html`
- `--setup-attribution`은 Claude Code, VS Code Copilot, Cursor, Aider용 팀 표시 설정을 출력해요.

### 주요 옵션
- `--since DATE`: 지정 날짜 이후 커밋만 분석해요.
- `--max-commits N`: 머지가 아닌 커밋을 최대 N개까지만 봐요.
- `--survival-days N`: 생존 기간(기본 14일)을 정해요.
- `--theme dark|light`, `--no-color`, `--version` 등도 있어요.

### 한계로 밝힌 점
README의 「방법론과 솔직한 한계」 항목에서, 기본값으로는 명시적 표시가 있는 커밋만 AI 작성으로 세고 AI 비율을 추정해 내지 않는다고 밝혀요. 추정 감지는 선택 사항이며 따로 보고하고, 생존율은 줄 단위 blame이 아닌 묶음 모델이라고 해요.
