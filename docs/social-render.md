# 카드와 쇼츠 렌더

첫 이관은 스레드 카드 1종과 AI 위클리 쇼츠 1종이다. 기존 입력·파일 이름·낭독 계획·게시용 JSON은 유지한다. 출시 특집은 같은 AI 위클리 명령의 `--launch` 경로를 계속 쓴다.

```bash
npm run social:render -- threads --queue <입력.json> --out <출력폴더> --asof 2026.12.29
npm run social:render -- ai-wow --week 2026-W52 --out <출력폴더>
npm run social:render -- ai-wow --launch gpt-6-3-astra --plan-only <계획.json>
```

`node scripts/threads-cards.mjs`, `node scripts/render-ai-wow-short.mjs`도 같은 옵션으로 계속 동작한다. 기존 `cardHtml` import도 유지하므로 `kkok-cards.mjs`의 큰 카드 모양도 공통 모듈을 거친다. 예약·대기열·게시 명령을 바꿀 필요가 없다.

## 조사한 곳과 이관 범위

| 기존 파일 | 조사 결과 | 이번 변경 |
| --- | --- | --- |
| `threads-cards.mjs` | 1080×1350 PNG, Pretendard·Gowun Batang, 초록 바탕·띠, 표·큰 숫자 | HTML·글꼴·색·여백·캡처를 공통 모듈로 옮김 |
| `kkok-cards.mjs` | 스레드의 `cardHtml` 큰 글씨 모드, JPEG 92 | 공개 import 유지, JPEG 내보내기는 그대로 |
| `render-ai-wow-short.mjs` | 1080×1920, Noto 계열, 보라 바탕, 확대·fade, 30fps, CRF 27 | 장면 모양·캡처·소리 생성 호출·믹싱·MP4 내보내기를 공통 모듈로 옮김 |
| `render-econ-short.mjs`, `lib/econ-shorts.mjs`, `econ-shorts/` | AI 위클리와 같은 확대·fade·소리 믹싱. 기관 선별·시간표·낭독 규칙은 별도 | 다음 이관 후보, 이번에는 수정 안 함 |
| `render-tech-pick-short.mjs` | 같은 크기·글꼴·캡처. slideleft, CRF 26, 배경음 0.28로 다름 | 다음 이관 때 별도 프로필 필요, 이번에는 수정 안 함 |
| `render-cardnews.mjs` | 브라우저 없이 SVG·HTML·manifest, 새 폴더에만 저장 | 이번에는 수정 안 함 |
| `render-mailing-digest.mjs` | 영상·카드가 아닌 메일 미리보기·발송 | 이번 범위 밖 |

`lib/social-render.mjs`에 모양과 `PROFILES`, `captureFrames`, `shortVideoArgs`, `renderShortVideo`를 모았다. 카드와 쇼츠의 서로 다른 모양은 한 모듈 안에서 그대로 보존한다. 장면 문구가 자막 역할을 하며 별도 자막 트랙은 새로 넣지 않는다. `ai-wow.mjs`의 편집 시간표와 `voice-relay.mjs`의 낭독 준비·공개 메타 규칙은 그대로 가져다 쓴다. 새 AI 창작 표시는 영상에 넣지 않는다.

공통 캡처는 카드의 `setContent`·networkidle과 쇼츠의 file:// 읽기를 유지한다. 둘 다 글꼴 준비 뒤 PNG를 찍고, 실패하면 브라우저를 닫는다. 잘못된 장면 수·시간표는 소리 생성 전에 막는다.

## 비교 시험

```bash
npm run test:social-render
npm run test:social-video
npm run test:social-frames
```

- `test:social-render`: 옛 카드 HTML·큰 글씨 카드·쇼츠 표지/본문/끝 화면, ffmpeg 인자, 브라우저 정리, 기존 명령과 새 명령의 주간/출시 낭독 계획을 검사한다.
- `test:social-video`: 1080×1920 색 화면 3장으로 기존·새 ffmpeg 경로를 실제 실행한다. 배경음 입력만 있는 경우와 낭독 입력을 섞는 경우 모두 영상과 소리의 **모든 디코딩 프레임 해시가 정확히 같아야** 한다. 소리 입력은 무음·단일 신호이며 음악 모델을 새로 돌리지 않는다.
- `test:social-frames`: Playwright Chromium으로 기준 HTML과 새 HTML을 같은 실행에서 찍는다. 원본 크기와 375/1280px 미리보기 PNG가 바이트 단위로 같아야 한다. 실제 공통 캡처 경로와 장면 이미지로 만든 영상 프레임도 비교한다. 외부 글꼴 다운로드는 양쪽 모두 막아 로컬 글꼴로 비교한다.

Playwright는 기존 쇼츠와 같이 `NODE_PATH` 경로에서도 찾는다. 맥에서는 모든 브라우저·영상·lint 검사를 `coding/_codex-queue/heavy-slot.sh`로 감싼다. 실제 Google Chrome 앱을 쓰지 않는다. 그림은 `SOCIAL_RENDER_EVIDENCE=<폴더>`를 주면 남긴다. CI는 비교 그림·영상을 `social-render-evidence` 아티팩트로 보관한다.

미리 정한 목표 3장은 기존 스레드 카드(`card`), 쇼츠 본문(`short-item`), 쇼츠 끝 화면(`short-end`)이다. 쇼츠 표지와 큰 글씨 카드도 추가로 비교한다. 각 목표의 전후 파일 이름은 `<이름>-375-before.png`, `<이름>-375-after.png`, `<이름>-1280-before.png`, `<이름>-1280-after.png`다.

비교 기준은 `scripts/test/fixtures/social-render/`에 있다. 현재 구현으로 기준을 다시 만들어 통과시키면 안 된다. 원본 글꼴 파일이 주어진 실제 게시물, 원격 글꼴 로딩, 전체 58초 영상·실제 낭독은 별도 제작 검수 대상이다. 기존 한국어 문구를 그대로 옮긴 작업이며 6개 언어 번역 기능을 추가하지 않았다.
