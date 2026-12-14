---
id: trend-254bdbf49dc15667
title: "Show HN: OiaPeda, a tiny jukebox on your home WiFi"
titleKo: "Show HN: 집 와이파이에서 쓰는 작은 주크박스 OiaPeda"
sourceUrl: https://github.com/victorcarrico/oiapeda
summary: "OiaPeda는 스피커에 연결한 컴퓨터 한 대로 집 와이파이에서 돌리는 작은 주크박스예요. 손님은 휴대폰으로 YouTube 곡을 검색해 추가하고 투표해요. 로그인 없이 Python 파일 하나와 웹 페이지로 동작하고 Python 3.8 이상이 필요해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

### 소개
OiaPeda는 스피커에 연결한 컴퓨터 한 대가 음악을 틀고, 같은 집 와이파이에 있는 사람들이 휴대폰으로 곡을 고르는 작은 주크박스예요. 패키지 설치, 데이터베이스, API 키가 필요 없고 Python 파일 하나와 평범한 웹 페이지로 이뤄져요. 손님들은 스마트폰으로 QR 코드를 스캔해 웹 페이지에 접속하고, YouTube에서 곡을 검색·추가·투표할 수 있어요. 로그인 절차는 없으며, 호스트와 손님 모두 별도 계정 없이 이용할 수 있어요.

### 시작하기
1. 컴퓨터에서 `git clone https://github.com/victorcarrico/oiapeda.git` 명령을 실행해요.
2. `cd oiapeda` 디렉터리로 이동해요.
3. `python3 oiapeda.py` 명령을 실행해요.
4. 브라우저에서 `http://localhost:8080/player` 플레이어 페이지가 열리면 시작 버튼을 한 번 눌러요.
5. 화면에 표시된 QR 코드를 손님의 스마트폰으로 스캔하면 손님 페이지가 열려요.

### 동작 방식
- 곡을 추가하면 해당 곡에 대한 투표가 자동으로 들어가요.
- 이미 대기열에 있거나 재생 중인 곡을 추가하면 추가 투표가 반영돼요.
- 대기열은 투표 수 순서로, 같으면 먼저 올린 순서로 정렬돼요.
- 투표를 취소하면 해당 곡의 투표 수가 감소하고, 투표가 0이면 대기열에서 사라져요.
- 스킵 요청은 현재 곡의 투표 수보다 한 표 더 필요해요.
- 손님이 페이지를 열어 둔 상태와 종료 후 10분 동안은 "방에 있는 사람"으로 간주돼요.
- 대기열이 비면 Auto‑DJ가 작동해요. 재생 기록에서 무작위로 곡을 골라 재생하고, 모든 곡이 한 번씩 재생될 때까지 중복되지 않아요. Auto‑DJ 곡은 한 번의 스킵 요청으로 건너뛸 수 있어요.
- 닉네임은 선택 사항이며, 추가한 곡 옆에만 표시돼요.
- 호스트는 컴퓨터에서 재생·일시정지·스킵·"스킵하고 자동 재생 안 함"을 제어할 수 있어요. 서버는 호스트 컴퓨터에서 온 명령만 받아요.
- 손님은 브라우저에 저장된 무작위 ID로 구분돼요. 이는 보안 기능이 아니며, 같은 Wi‑Fi에 있는 사람이라면 누구나 곡을 추가할 수 있어요.

### 옵션
`python3 oiapeda.py [options]` 형태로 실행할 수 있어요.
- `--port 8080` : 청취 포트를 지정해요.
- `--max-minutes 10` : 가장 긴 곡 길이를 10분으로 제한해요. 0이면 제한 없어요.
- `--max-per-person 0` : 한 손님이 대기열에 보유할 수 있는 곡 수를 제한해요. 0이면 제한 없어요.
- `--no-auto-dj` : 대기열이 비면 무음 상태를 유지해요.
- `--no-browser` : 플레이어 페이지를 자동으로 열지 않아요.
- `--url <address>` : QR 코드에 표시할 주소를 직접 지정해요.
- `--bind 0.0.0.0` : 모든 인터페이스에서 수신하도록 설정해요.
- `--data data.json` : 대기열과 재생 기록을 저장할 파일을 지정해요.
- `--verbose` : 모든 요청을 로그에 기록해요.

### 검색
- 검색은 API 키 없이 YouTube에 직접 요청해요. 비공식 방식이라 언젠가 중단될 수 있어요.
- 검색창에 YouTube 링크를 붙여넣으면 해당 영상이 바로 선택돼요. 이는 YouTube 공식 oEmbed 서비스를 이용해요.
- `YOUTUBE_API_KEY=... python3 oiapeda.py` 형태로 API 키를 제공하면 공식 YouTube Data API를 사용할 수 있어요. 무료 할당량은 하루 약 100회 검색이에요. 이 경로는 실제 API로는 아직 시험하지 않았다고 해요.
- 소유자가 임베딩을 막은 영상은 추가할 때 거부돼요. 그래도 들어와서 플레이어에서 실패하면 건너뛰고, 다시 대기열에 오르지 않으며 Auto‑DJ에서도 빠져요.

### 문제 해결
- 손님 페이지가 열리지 않으면 같은 Wi‑Fi에 연결돼 있는지 확인하고, 방화벽이 켜져 있으면 `sudo ufw allow 8080/tcp` 명령으로 포트를 허용해요.
- QR 코드 주소가 잘못 표시되면 `--url http://<address>:8080` 옵션을 사용해요.
- "Start" 버튼을 눌러도 재생되지 않으면 영상에서 한 번 재생 버튼을 눌러요. Firefox에서는 localhost의 오디오·비디오 자동 재생을 허용해야 하고, 플레이어로는 Chrome이나 Chromium을 권해요.
- YouTube 광고가 표시될 수 있어요. YouTube Premium에 로그인했거나 브라우저가 광고를 막으면 나오지 않아요.
- 호스팅하는 동안 컴퓨터가 잠자기에 들어가지 않게 설정하고 플레이어 탭을 열어 둬요.
- Auto‑DJ에서 특정 곡이 반복될 경우 플레이어 페이지에서 "Skip and never auto-play" 버튼을 눌러요.

### 구성 파일
- `oiapeda.py` : 서버 로직과 대기열 규칙, YouTube 조회, HTTP 처리 등을 담당해요.
- `static/index.html` : 손님 페이지 파일이에요.
- `static/player.html` : 호스트 컴퓨터에만 제공되는 플레이어 페이지예요.
- `static/guest.js`, `static/player.js`, `static/common.js` : 각각 손님·플레이어·공통 스크립트를 포함해요.
- `static/strings.js` : 페이지에 표시되는 모든 문구를 정의해요. 이 파일을 번역하면 언어를 바꿀 수 있어요.
- `static/style.css` : 스타일 시트예요.
- `static/qrcode.js` : QR 코드 생성 라이브러리예요.
- `data.json` : 대기열과 재생 기록을 저장하는 JSON 파일이에요. 파일을 삭제하면 초기 상태로 돌아가요.

### 테스트
`python3 -m unittest` 명령으로 테스트를 실행할 수 있어요. 테스트는 대기열 규칙, YouTube 파싱, HTTP 레이어를 검증하고, YouTube 호출을 고정된 응답으로 대체해 오프라인에서도 동작해요.

### 크레딧 및 라이선스
- Vinta Software의 hub.rocks에서 영감을 받았어요. 사무실용으로 Django·Angular와 몇몇 호스팅 서비스를 쓰던 것을 거실용으로 처음부터 다시 만들었다고 해요.
- MIT 라이선스로 배포되고, `LICENSE` 파일을 참고해요.
