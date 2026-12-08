---
id: trend-61256cf3b4d06ed0
title: "첫 책을 만드는 데 사용한 기술 스택"
sourceUrl: https://refactoringenglish.com/blog/tech-stack-first-book
summary: "Michael Lynch가 첫 책 Refactoring English를 만들며 쓴 도구들을 정리했어요. Markdown을 AsciiDoc으로 바꾸는 자작 컴파일러와 Asciidoctor, Nix 빌드, 책 전체 시각 diff, Kickstarter·Stripe·Lulu 판매 흐름까지 장단점을 솔직히 적었어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-09
---

### 들어가며

Michael Lynch는 첫 책 *Refactoring English*를 쓰면서 일반 소프트웨어 도구가 책 쓰기에 잘 맞지 않는다는 데 가장 놀랐고, 결국 여러 도구를 직접 만들었다고 해요.

### 집필: Asciidoctor와 자작 컴파일러

- Asciidoctor는 하나의 소스로 PDF, EPUB, HTML을 모두 만들 수 있다는 점이 가장 큰 장점이에요.
- 단점은 AsciiDoc 문법이 외우기 어렵고(둥근 따옴표에 백틱이 필요한 식), 레이아웃 선택지가 좁다는 거예요.
- 그래서 Markdown으로 쓰면 AsciiDoc으로 옮겨 주는 컴파일러를 바이브코딩으로 만들었어요. Hugo식 shortcode로 예시 박스를 넣고, PDF에서 그 박스를 그리는 Asciidoctor 플러그인도 썼어요.
- 어색한 페이지 나눔을 손으로 고치는 게 번거로워, 나눔 금지 shortcode를 만들고 콜론으로 끝나는 문단은 자동으로 다음 내용과 붙도록 했어요.

### 빌드: Nix

- `nix build` 한 번으로 EPUB, HTML, PDF, 인쇄용 PDF가 나와요. 수정할 때마다 InDesign으로 다시 조판하지 않으려는 선택이에요.
- AI가 레이아웃 빈틈을 메우는 플러그인과 Asciidoctor 성능 버그 패치를 써 줬어요.
- 커닝 문제: Asciidoctor는 최대 10,920쌍만 담는 옛 kern 테이블만 읽는데, 쓰려는 폰트의 GPOS 테이블에는 17,555쌍이 있었어요. AI가 자주 쓰는 쌍만 남긴 서브셋 폰트를 만드는 Nix 단계를 한 시간 안에 짜 줬고, 혼자 했다면 며칠 걸렸을 거라고 해요.
- Bob Nystrom에게서 영감을 받아, 기준 버전과 로컬 버전을 PNG로 렌더링해 비교하는 책 전체 시각 diff도 만들었어요.

### 독자 피드백

- 챕터 업데이트 이메일로는 2년 동안 구체적인 답장이 세 통 정도뿐이었어요.
- Tally 설문은 1,644명 중 133명이 답해 훨씬 나았어요.
- 직접 만든 피드백 웹앱은 약 50시간을 들였지만 쓸 만한 통찰은 다섯 개 정도였어요. 돌아보면 유료 서비스 Help This Book이 나았다고 해요.

### 그림·도표·폰트·EPUB

- 삽화는 2018년부터 함께 일한 Piotr Letachowicz가 그렸어요.
- 도표는 앞부분은 Excalidraw로 손수, 뒷부분은 텍스트 설명으로 AI가 SVG를 만들게 했어요. IDE에서 고칠 수 있고 AI 이미지 같은 느낌이 없어서 좋았다고 해요.
- EPUBCheck 최신판은 EPUB 3.3만 검사해서 5.3.0과 4.2.6을 둘 다 돌려요.
- 무료 폰트는 아마추어 같아 보여 Matthew Butterick의 Concourse(제목)와 Heliotrope(본문)를 골랐어요.

### 웹사이트와 판매

- 사이트는 Hugo(핫 리로드 수백 ms, Jekyll은 3~5초)와 Surge로 옮겼어요. Netlify 가격 정책 변경 때문이에요.
- 전자책은 Bunny CDN에 두고, 다운로드 링크는 만료 없이 둬요. 링크가 공유될 수 있지만 어차피 해적판은 막기 어렵다고 봐요.
- 5천 달러 all-or-nothing Kickstarter 선판매는 실패할 뻔하다가 30일 중 5일을 남기고 Hacker News에 올라가 살아났어요. Kickstarter 수수료는 20%예요.
- Stripe는 안정적이지만 가격과 결제 링크를 수정할 수 없어 가격을 바꿀 때마다 새로 만들어야 해서 불편했대요.
- 인쇄본은 Lulu Direct 버튼을 써요. 권당 인쇄비 18.86달러, 49달러 판매 시 Lulu 몫 6.03달러, 자신의 몫 24.26달러라고 적었어요. API나 웹훅이 없는 게 단점이고, 비침을 막으려 80lb 종이(약 2달러 추가)로 올렸어요.

### 결론

가능한 한 단순한 도구를 쓰는 것과 도구 대신 글쓰기에 집중하게 해 주는 도구를 쓰는 것, 이 두 원칙이 자주 충돌한다고 정리해요. 그리고 도구를 만지지 않고 글만 쓰는 시간을 따로 떼어 두라고 권해요.
