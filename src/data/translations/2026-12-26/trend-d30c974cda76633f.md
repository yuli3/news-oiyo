---
id: trend-d30c974cda76633f
title: "floating-ui/floating-ui"
titleKo: "floating-ui/floating-ui: 플로팅 요소 위치 지정과 상호작용을 위한 JavaScript 라이브러리"
sourceUrl: https://github.com/floating-ui/floating-ui
summary: "Floating UI는 툴팁, 팝오버, 드롭다운 같은 플로팅 요소를 만들도록 돕는 작은 라이브러리예요. 충돌을 피하는 앵커 포지셔닝과 React용 접근성 상호작용 훅을 제공하고, Vanilla·React·React Native·Vue·Canvas 등 플랫폼별 패키지를 안내해요. Popper의 후속 프로젝트이고 MIT 라이선스예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-26
---

### floating-ui/floating-ui

Floating UI는 툴팁, 팝오버, 드롭다운 같은 「플로팅」 요소를 만들도록 도와주는 작은 라이브러리예요. 참고로 Popper가 이제 Floating UI가 됐어요. Popper v2는 별도 브랜치와 문서에서 계속 볼 수 있고, 옮겨 오는 방법은 마이그레이션 가이드에 정리돼 있어요.

### 주요 기능

- 앵커 포지셔닝: 툴팁 같은 플로팅 요소를 버튼 같은 다른 요소에 고정하면서, 충돌을 피해 최대한 화면 안에 보이도록 유지해요. 이 기능은 모든 플랫폼에서 쓸 수 있어요.
- React용 사용자 상호작용: 상호작용을 조합해 접근성을 갖춘 플로팅 UI 컴포넌트를 만들 수 있는 훅과 컴포넌트를 제공해요.

프로젝트는 Open Collective를 통해 여러 방식으로 후원할 수 있어요.

### 왜 필요한가요

플로팅 요소는 절대 위치로 배치되고 보통 다른 UI 요소에 고정돼요. 스크롤 컨테이너처럼 특수한 레이아웃에서는 플로팅 요소를 다른 요소 옆에 계속 붙여 두기가 어려울 수 있어요.

절대 위치는 플로팅 요소가 뷰포트 가장자리에 너무 가까워 가려지는 문제도 일으킬 수 있는데, 이를 충돌이라고 해요. 충돌이 생기면 요소가 계속 보이도록 위치를 조정해야 해요.

또 플로팅 요소는 상호작용하는 경우가 많아서, 사용자 상호작용을 설계할 때 복잡한 접근성 문제가 생길 수 있어요. Floating UI는 이런 문제를 다루고 접근 가능한 플로팅 UI 컴포넌트를 만들 수 있도록 저수준 기능들을 제공해요.

### 설치

npm 같은 패키지 관리자나 CDN으로 설치할 수 있고, 플랫폼별로 다른 패키지가 있어요.

- Vanilla: 웹에서 바닐라 JavaScript로 써요. `npm install @floating-ui/dom`. 기본 툴팁을 만들며 사용법을 익히는 튜토리얼부터 읽거나 API 문서로 바로 넘어갈 수 있어요.
- React DOM: 위치 지정과 상호작용을 함께 쓰려면 `npm install @floating-ui/react`, 위치 지정만(더 작은 크기) 필요하면 `npm install @floating-ui/react-dom`을 써요.
- React Native: `npm install @floating-ui/react-native`
- Vue: `npm install @floating-ui/vue`
- Canvas 또는 기타 플랫폼: 바닐라 DOM(웹), React, React Native가 아닌 플랫폼이라면 직접 Platform을 만들 수 있어요. 이렇게 하면 Canvas/WebGL처럼 JavaScript가 돌아가는 다른 플랫폼도 지원할 수 있어요. `npm install @floating-ui/core`

### 기여

이 프로젝트는 pnpm workspaces를 쓰는 TypeScript 모노레포예요. 웹사이트는 Next.js SSG와 Tailwind CSS로 만들어졌어요.

- 저장소를 포크하고 클론해요.
- 루트 디렉터리에서 `pnpm install`로 의존성을 설치해요.
- `pnpm run build`로 패키지의 초기 dist 파일을 빌드해요.

### 테스트 환경

- DOM: 루트에서 `pnpm run --filter @floating-ui/dom dev`를 실행하면 `http://localhost:1234`에서 `@floating-ui/dom` 개발용 시각 테스트가 열려요. 플레이그라운드는 각 테스트 경로를 React로 작성하고 Vite로 번들해요. 각 경로는 Playwright가 페이지 스크린샷을 찍어 모든 기능이 예상대로 동작하는지 확인하는데, 위치 지정 로직을 테스트하는 쉽고 믿을 만한 고수준 방법이에요. 메인 컨테이너 아래에는 특정 상태와 옵션을 켜는 UI 컨트롤이 있고, 모든 상태 조합을 스냅샷으로 시각 테스트해 최대한 넓게 확인해요.
- React: 루트에서 `pnpm run --filter @floating-ui/react dev`를 실행하면 `http://localhost:1234`에서 `@floating-ui/react` 개발 테스트가 열려요.

### 크레딧과 라이선스

배너 이미지의 떠다니는 도형은 Figma 아티스트 @artstar3d, @killnicole, @liiiiiiii의 작품이에요. 라이선스는 MIT예요. 공식 웹사이트는 floating-ui.com이에요.
