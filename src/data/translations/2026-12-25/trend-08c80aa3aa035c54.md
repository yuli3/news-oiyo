---
id: trend-08c80aa3aa035c54
title: "Show GN: unity-rt - AI가 백그라운드에서 Unity 게임을 병렬로 디버깅하는 플러그인"
titleKo: "AI가 백그라운드에서 Unity 게임을 병렬 디버깅하는 플러그인 unity-rt"
sourceUrl: https://github.com/FuJiGraphics/n-unity-rt
summary: "unity-rt는 작업 중인 Unity 에디터와 별개로 프로젝트 포크를 headless Unity 인스턴스 여러 개로 실행해, AI가 백그라운드에서 게임을 병렬 디버깅하게 해 주는 Claude Code·Codex 플러그인이에요. macOS를 지원하고 Windows는 베타예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-25
---

### 소개
unity-rt는 현재 열려 있는 Unity 에디터를 방해하지 않으면서 AI가 백그라운드에서 게임을 병렬로 디버깅하도록 설계된 플러그인이에요. 프로젝트를 로컬 복제본으로 만들어 headless Unity 인스턴스를 실행하고, AI가 버그 재현·코드 수정·재테스트를 수행하는 동안 사용자는 기존 에디터 작업을 계속할 수 있어요.

### 설치
가장 간단한 방법은 AI에게 저장소를 읽고 설치해 달라고 맡기는 거예요. 직접 설치하려면 Claude Code 또는 Codex 플러그인 마켓플레이스에 추가한 뒤 설치하면 돼요.
```
# Claude Code
claude plugin marketplace add FuJiGraphics/n-unity-rt
claude plugin install unity-rt@unity-rt

# Codex
codex plugin marketplace add FuJiGraphics/n-unity-rt
codex plugin add unity-rt@unity-rt
```

### 요구 사항
- macOS (Apple Silicon 테스트) 또는 Windows 10·11 64비트 (베타)
- Unity 6 이상 (6000.3·6000.4·6000.6 테스트)
- Node.js 22.18 이상
- (선택) Unity CLI: `unity-rt unity` 명령 사용 시 필요해요.

### 사용법
Unity 프로젝트 폴더에서 새 세션을 열고 자연어 요청만 하면 돼요. 예를 들어 "골드가 부족해도 구매되는 버그 재현하고 수정해 줘" 혹은 "난이도 3개 병렬로 돌려서 에러 나는 곳 찾아 줘" 같은 명령을 입력하면 AI가 해당 작업을 수행해요. Claude 데스크톱 앱에서는 게임 화면이 대화창 옆에 열리고, 터미널에서는 기본 브라우저에 화면이 표시돼요.

#### 슬래시 커맨드
- `/unity-rt:play [테스트 내용]` – 게임을 실행하고 테스트해요.
- `/unity-rt:close` – 실행 중인 인스턴스를 종료해요.
- `/unity-rt:clean` – 사용하지 않는 프로젝트 포크를 삭제해요.

### 주요 기능
- **런타임 값 조회·수정**: 실행 중인 게임에서 C# 코드를 실행하고 콘솔 로그와 에러를 확인할 수 있어요.
- **조건부 일시정지**: C# 조건식이 true가 되는 프레임에서 멈추고 프레임 단위로 진행해요.
- **배속 실행**: deltaTime을 유지하면서 프레임을 더 자주 실행해 물리와 판정이 1배속과 동일하게 동작해요.
- **입력 시뮬레이션**: 텍스트·오브젝트 이름으로 버튼을 찾아 클릭하고, 드래그·스크롤·키보드·마우스 이동도 지원해요.
- **실시간 뷰어**: 브라우저에서 게임 화면을 실시간으로 보면서 일시정지·프레임 이동이 가능해요.

입력은 UGUI, UI Toolkit, Input System, 기존 Input Manager를 모두 지원해요.

### 동작 방식
원본 프로젝트를 포크하고, 각 포크를 전용 홈 디렉터리에서 batchmode Unity 인스턴스로 실행해요. macOS에서는 APFS clone을 사용해 변경된 데이터만 차지하고 샌드박스로 원본 프로젝트 쓰기를 막아요. Windows에서는 파일을 실제 복사해 포크마다 전체 용량을 사용해요. AI는 인스턴스에 입력을 보내고 런타임 값·로그를 확인하며, 코드 수정 시 변경된 파일만 동기화하고 재컴파일해요. 20분 이상 사용하지 않은 인스턴스는 자동 종료되고 오래된 포크는 삭제돼요.

### 다른 방법과 비교
| 방법 | 에디터 간섭 | 병렬 실행 | 적합 작업 |
|---|---|---|---|
| unity-rt | 계속 사용 가능 | 가능 | 런타임 버그 재현·원인 분석·수정 후 검증 |
| Unity MCP | AI가 점유 | 에디터당 1개 | 씬·프리팹·에셋 편집 |
| 직접 Play | 내가 테스트 | 1개 | 조작감·연출 확인 |
씬·프리팹 편집이 필요하면 Unity 공식 플러그인과 함께 사용하면 돼요.

### 성능
데모 게임을 Apple M5 Pro(24 GB) 환경에서 측정했어요. 인스턴스 시작을 제외한 항목은 3개 인스턴스 실행 상태에서 측정했어요.
- 런타임 값 조회·스크린샷: 0.3초
- 버튼 클릭: 0.5초
- 코드 수정 후 재실행: 5.4초
- 첫 인스턴스 시작: 33~52초
- 추가 인스턴스 시작: 27~28초
인스턴스당 메모리는 1.1~1.3 GB를 써요. 프로젝트가 크면 메모리를 더 쓰고, 첫 실행은 몇 분 걸릴 수 있어요.

### 주의 사항
- 게임은 실제 서버에 접속하고 인스턴스마다 device ID가 달라서 게스트 로그인 시 새 계정이 생성될 수 있어요. 결제 등 실제 서비스에 영향을 주는 작업은 AI가 임의로 실행하지 않도록 지침에 명시돼요.
- 멀티터치·게임패드 입력은 지원되지 않아요.
- 에디터에서 실행하므로 프레임 타임이 실제 빌드와 다르고, 성능 측정용으로는 적합하지 않아요.
- 서버 응답처럼 실제 시간에 의존하는 로직에는 배속이 적용되지 않아요.
- macOS에서 프로젝트가 홈 디렉터리와 다른 볼륨에 있으면 `UNITY_RT_HOME` 환경 변수에 같은 볼륨 경로를 지정해야 해요.

### Windows에서 다른 점
- 지원은 베타이며, 프로젝트 복제·동기화·프로세스 처리는 GitHub Actions의 Windows에서 자동 테스트돼요.
- 실제 PC에서는 기여자가 Windows 11·Unity 6000.3 환경에서 인스턴스 실행·Play·버튼 클릭·조건 대기·런타임 값 조회·로그·스크린샷을 확인했어요. 키보드 입력, 마우스 이동, 드래그, 스크롤, 다른 Unity 버전은 아직 확인하지 않았어요.
- 파일 복사 방식 때문에 디스크 용량이 포크당 프로젝트 크기만큼 필요해요. Windows 11 24H2 이상에서 프로젝트와 `UNITY_RT_HOME`을 같은 Dev Drive에 두면 macOS처럼 용량을 아낄 수 있어요.
- 포크가 원본 프로젝트나 다른 폴더에 쓰는 것을 막지 않고, 클립보드와 앱 실행도 막지 않아요.
- PlayerPrefs·세이브·device ID는 분리되지만 Windows 자격 증명 관리자는 공유돼요. 그래서 Firebase Auth 같은 SDK는 포크에서 로그아웃하면 에디터도 로그아웃될 수 있어요.
- 경로 길이가 260자를 넘으면 Unity가 파일을 읽지 못할 수 있어요. `UNITY_RT_HOME`을 짧은 경로(C:\rt 등)로 지정하면 해결돼요.
- ARM64 에디터에서는 device ID를 분리하지 못하니 x64 에디터를 사용해야 해요.

### 저장 위치·네트워크
- 포크, 세이브 데이터, 수정 파일 백업은 `~/.unity-rt`에 저장돼요.
- 플러그인 자체는 외부로 데이터를 보내지 않고, 뷰어와 CLI는 `127.0.0.1`로만 통신해요. 다만 Unity 패키지 다운로드, 라이선스 확인, 게임 자체의 서버 통신은 일어나고, AI가 읽는 로그와 스크린샷은 사용 중인 AI 서비스로 전송돼요.

### AI 없이 CLI 사용
샘플 프로젝트(Unity 6000.3.15f1 필요) 실행 예시예요.
```
git clone https://github.com/FuJiGraphics/n-unity-rt
cd n-unity-rt
bin/unity-rt open samples/Spinner
bin/unity-rt play Spinner --until 'Time.time > 5' --speed 4 --pause
bin/unity-rt eval Spinner 'return Time.frameCount;'
bin/unity-rt screenshot Spinner spinner.png
bin/unity-rt close Spinner
```
전체 명령어는 `bin/unity-rt help`로 확인할 수 있어요.

### 업데이트·삭제
- **Claude Code**: `claude plugin marketplace update unity-rt`, `claude plugin update unity-rt@unity-rt`
- **Codex**: `codex plugin marketplace upgrade unity-rt`
- 삭제: Claude Code는 `claude plugin uninstall unity-rt@unity-rt`, Codex는 `codex plugin remove unity-rt@unity-rt`예요.
- 삭제 전 `/unity-rt:clean`을 실행하면 남은 포크도 정리돼요.

### 기여·라이선스
버그 제보는 Issues에 Unity 버전과 출력 메시지를 함께 남겨 주세요. PR을 올리기 전에 `npm test`를 실행하고, 별도 npm 패키지는 필요 없어요. 이 프로젝트는 MIT 라이선스로 배포되는 개인 프로젝트이며 Unity Technologies와는 무관해요.
