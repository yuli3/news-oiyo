# 이관 전 비교 기준

기준 커밋: `0f5d5dd4ec399235a4e15a68ac945718edd029d8`.

- `input.json`: 공개 대기열과 무관한 시험용 카드·장면 문구.
- `card.html`, `card-large.html`: 이관 전 `scripts/threads-cards.mjs`의 `cardHtml` 출력.
- `short-0.html`~`short-2.html`: 이관 전 `scripts/render-ai-wow-short.mjs`의 `scenes` 출력. 표지·본문·끝 화면.
- `args-music.json`, `args-voice.json`: 같은 쇼츠 원본에서 ffmpeg 호출 인자를 꺼낸 값. 경로만 `s0.png`~`s2.png`, `music.wav`, `voice.wav`, `out.mp4`로 두었다. 시간표는 `durs=[1,1,1]`, `starts=[0,0.8,1.6]`, `fade=0.2`, `length=2.6`이다.

기준은 공통 모듈을 만들기 전에 원본 함수로 생성했다. 현재 구현을 실행해 기준을 덮어쓰는 갱신 명령은 제공하지 않는다. PNG는 OS별 글꼴 차이가 있으므로 같은 Chromium에서 이 HTML과 새 HTML을 함께 렌더해 정확히 비교한다.
