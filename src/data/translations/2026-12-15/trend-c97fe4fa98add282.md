---
id: trend-c97fe4fa98add282
title: "Recalculating How We Use WebAssembly"
titleKo: "WebAssembly, 다시 계산해 볼 때: AI·서버리스·샌드박스로 달라진 셈법"
sourceUrl: https://sarah.dev/blog/recalculating-how-we-use-webassembly
summary: "Sarah Drasner는 AI가 툴체인·바인딩 부담을 덜어 주고 빠른 샌드박스 수요가 커지면서 WebAssembly를 다시 볼 때라고 말해요. 이식성, 0.5ms 수준 콜드 스타트, Wasm 3.0·WASI 0.3, 권한 기반 격리와 그 한계를 짚어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-15
---

### 왜 다시 계산해야 하나요
Sarah Drasner가 2026년 12월 12일에 쓴 글이에요. AI가 툴체인과 FFI·바인딩 작업의 번거로움을 상당 부분 흡수하면서 WASM을 작성하는 비용이 낮아졌고, 동시에 빠르고 이식 가능한 샌드박스에 대한 수요가 크게 늘었다고 해요. 다만 실제 프로덕션에서는 여전히 디버깅과 관측(observability)이 중요하다고 덧붙여요.

### 이식성
- 저자는 Google에서 Chrome 팀과 별개로 WASM @ Google 팀을 만들어, 내부 기술 스택 곳곳에서 WASM이 돌아가도록 했어요.
- 예로 Google Sheets의 WasmGC 계산 엔진, 사내 멀티플랫폼 프레임워크를 들어요. 저사양 기기에서 템플릿 구체화(materialization) 시간을 크게 줄였다고 해요.
- 처음엔 큰 앱 팀들이 회의적이었지만 결과가 스스로 증명했다고 해요. Figma, Photoshop도 WASM 활용 사례로 언급돼요.
- Docker 공동 창업자 Solomon Hykes가 2019년에 "2008년에 WASM+WASI가 있었다면 Docker를 만들 필요가 없었을 것"이라고 한 말도 인용해요.

### 서버리스와 콜드 스타트
- WASM 모듈은 작고 1밀리초에 훨씬 못 미치는 시간에 인스턴스화돼요. 그래서 요청마다 새로 띄울 수 있고 컨테이너를 미리 데워 둘 필요가 줄어요.
- Fermyon(현재 Akamai 소속)은 Spin의 콜드 스타트가 약 0.5밀리초라고 밝혔어요. 컨테이너 기반 함수의 수백 밀리초와 대비돼요.
- 전체 OS가 필요하거나 레거시 POSIX 워크로드라면 여전히 컨테이너가 맞다고 해요.

### Wasm 3.0과 WASI 0.3
Wasm 3.0이 GC, 64비트 메모리, 예외 처리를 담아 나왔고, WASI 0.3은 컴포넌트 모델에 네이티브 비동기를 넣었어요. 생태계는 아직 따라잡는 중이지만 기반은 갖춰졌다고 봐요.

### 격리와 보안: "샌드박스"가 곧 "안전"은 아니에요
WASM은 기본적으로 권한 기반 격리를 제공해요. 호스트가 넘겨주지 않으면 파일 시스템, 네트워크, 자식 프로세스 생성 권한이 없어요. 하지만 두 가지를 조심하라고 해요.
- 선형 메모리는 마법이 아니에요. Lehmann, Kinder, Pradel의 USENIX 논문은 C/C++ 버퍼 오버플로가 선형 메모리 안에서 여전히 통한다는 걸 보였어요.
- 샌드박스는 런타임만큼만 강해요. Wasmtime의 Cranelift 코드 생성 버그(CVE-2023-26489, 이후 패치)가 예이고, 같은 프로세스를 공유하면 Spectre 사이드 채널도 여전히 문제예요.
- 그래서 OS나 마이크로VM 격리와 함께 쓰고, 런타임을 최신으로 패치하는 다층 방어를 권해요.
- 한편 스펙이 작고 명확한 덕에 UCSD의 WaVe 같은 연구 프로토타입이 WASI 호스트콜 경계에서 형식적 격리 증명을 보여 줬고, Wasmtime Cranelift 검증 작업도 진행 중이에요.

### 결론
이제는 Google 규모의 플랫폼 팀이 없어도 신경 쓸 만하다고 해요. 플러그인 시스템, 엣지 컴퓨팅, 여러 클라이언트가 공유하는 로직, 신뢰할 수 없거나 에이전트가 생성한 코드를 돌릴 샌드박스를 만든다면 셈법이 바뀌었으니, 몇 년 전에 WASM을 접었더라도 다시 검토해 볼 만하다는 결론이에요.
