---
id: trend-34e2b118c996ec3d
title: "Z4nzu/hackingtool"
titleKo: "hackingtool: 허가된 보안 테스트용 AI 안내 올인원 도구 모음"
sourceUrl: https://github.com/Z4nzu/hackingtool
summary: "hackingtool은 허가된 보안 테스트를 위한 올인원 도구 모음이에요. 21개 분류 219개 도구를 한 콘솔에서 찾아 설치·실행하고, 선택형 AI 계층이 평범한 영어 요청을 알맞은 도구와 명령으로 연결해요. 아무것도 자동 실행하지 않는다고 밝혀요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

### hackingtool은 무엇인가요
- 허가된 보안 테스트를 위한 AI 안내형 올인원 툴킷이에요. 정찰, OSINT, 웹, 무선, 피싱, 포렌식, 포스트 익스플로잇 등 21개 분류에 걸쳐 큐레이션한 도구 219개를 담았어요.
- AI 계층은 평범한 영어 문장을 알맞은 도구와 정확한 명령으로 바꿔 줘요.
- 대상은 침투 테스터, 레드팀, 블루팀/SOC·DFIR 분석가, OSINT 연구자, 버그바운티 헌터, CTF 참가자, 보안 연구자와 학생이에요. README는 모두 자신이 소유하거나 테스트 허가를 받은 시스템에서만 쓰는 것을 전제로 해요.

### 도구 구성
- 분류별 도구 수가 표로 나와 있어요. 예를 들어 정보 수집 26개, 웹 공격 23개, 무선 공격 17개, 포스트 익스플로잇 15개, 피싱 13개, 포렌식 12개, 액티브 디렉터리·리버스 엔지니어링·스테가노그래피 각 10개, 클라우드 보안 7개, 모바일 보안 6개 등이에요. 전체 목록과 링크·태그는 docs/TOOLS.md에 있어요.
- 유지보수가 끊긴 44개 항목은 보관 처리돼 `/config`에서 `show_archived true`를 켜기 전엔 숨겨져요. 앱 머리글에는 내장 업데이트/제거 메뉴까지 세어 22개 분류·219개 도구로 표시돼요.

### 요구 사항과 설치
- Python 3.10 이상, Linux 또는 macOS(Kali, Parrot, Debian/Ubuntu, Arch 등)가 필요해요. Windows는 지원하지 않고, 앱이 그 사실을 알린 뒤 종료해요.
- `curl | bash` 방식은 쓰지 않아요. 권장 방법은 저장소를 받은 뒤 `pipx install .`로 설치하고 `hackingtool`로 실행하는 거예요. `uv tool install .`, venv + `pip install .`, 개발용 `uv sync` 후 `uv run hackingtool`도 있어요. 기여자는 `make setup`과 `make check`(린트·테스트·카탈로그 검증)를 써요.
- Docker 이미지를 받아 `docker run -it --rm`으로 돌리거나 직접 빌드할 수도 있어요.
- 일부 도구만 추가 런타임이 필요해요. Go 1.21+(nuclei, ffuf, amass 등), Ruby(haiti, evil-winrm), tmux(백그라운드 창), Docker(Mythic, MobSF)예요.

### 콘솔 사용
- 실행하면 대화형 터미널 UI가 열려 분류를 둘러보고 모든 도구를 검색해 설치·실행할 수 있어요. `/`로 명령 팔레트(`/config`, `/update`, `/menu`, `/quit`)를 열어요.
- `hackingtool --classic`은 키보드 중심 REPL이에요. `/…`는 명령, `@…`는 도구·태그 지정, 그 밖의 입력은 하려는 일을 담은 영어 문장으로 받아요.
- 주요 명령은 `/run`, `/search`, `/tags`, `/ai`, `/goal`, `/find`, `/panes`, `/attach`, `/kill`, `/config`, `/skill`, `/update`, `/uninstall`, `/help`, `/quit` 등이에요. 비대화형 터미널에서는 번호 메뉴로 바뀌어요.
- 현재 `/find`, `/goal`, 영어 추천, 백그라운드 창 같은 기능은 `--classic` REPL에서 동작하고, 기본 TUI에 연결하는 일은 Phase 2라고 해요.

### 주요 기능
- **/find**: 필요한 도구를 내 카탈로그에서 먼저 찾고 그다음 GitHub 검색 API로 제안해요. 제안만 하고 복제·설치·실행은 하지 않으며 모델 호출도 하지 않아요. 저장한 발견 항목에는 설치·실행 명령이 들어가지 않아요. 재밍, DoS, 대량 대상 지정, 악성코드 같은 범위 밖 요청은 네트워크 호출 전에 거부해요.
- **/goal**: 목표를 단계별 계획으로 만들고, 먼저 대상 테스트 권한을 확인한 뒤 단계마다 실행·건너뛰기·편집·중단을 물어요. 단계는 셸 없이 목록 형태로 실행되고 기록은 `~/.hackingtool/goals/`에 남아요.
- **추천**: 모델은 고정된 태그 분류(사용 중 63개)에서만 답할 수 있어 도구를 지어내지 못하고, 모델이 없으면 키워드 매칭으로 답해요.
- **헤드리스 모드**: `--engagement`로 파이프라인을 돌려 결과를 기록하고, `--report`, `--ai-summary`, `--ai-report` 옵션을 써요.

### AI 설정과 안전장치
- AI는 선택이고 자기 키를 쓰는 방식이에요. `ai_base_url`과 키가 있으면 OpenAI 호환 엔드포인트, 없으면 로컬 Ollama, 둘 다 없으면 오프라인 결정론적 동작으로 돌아가요.
- API 키는 `~/.hackingtool/.env`(권한 600)에만 저장되고 설정 파일에 쓰이거나 화면에 다시 출력되지 않아요.
- 다운로드는 고정 버전에 SHA-256 검증을 하고, `sudo`를 강제하지 않으며, 릴리스는 서명과 SBOM을 함께 낸다고 해요.

### 저장소 정보
- 라이선스는 MIT예요.
