---
id: trend-8fc0cffeb01d688c
title: "perspective-dev/perspective"
titleKo: "Perspective: 실시간 스트리밍 데이터용 그리드·피벗·차트 컴포넌트"
sourceUrl: https://github.com/perspective-dev/perspective
summary: "Perspective는 크고 실시간으로 바뀌는 스트리밍 데이터용 오픈소스 데이터 그리드·피벗 테이블·차트 컴포넌트예요. C++ 쿼리 엔진을 WebAssembly·Python·Rust로 빌드해 브라우저와 서버 어디서든 같은 API로 써요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-11-30
---

> GitHub 페이지에서 README의 소개와 기능 목록 부분만 읽을 수 있었어요. 설치 명령이나 코드 예제는 받아온 내용에 없어서 다루지 않았어요.

### Perspective란

README는 Perspective를 크고 실시간이며 스트리밍되는 데이터셋을 위한 오픈소스 데이터 그리드, 피벗 테이블, 차트 컴포넌트라고 소개해요. 라이선스는 Apache-2.0이에요.

### 프런트엔드

- 드래그 앤 드롭으로 설정하는 Custom Element
- 가상 스크롤을 쓰는 편집 가능한 그리드
- 15종 이상의 차트를 그리는 WebGL 차트 엔진
- 타일 기반 지도, 테마, React 바인딩

### 쿼리 엔진

- C++로 작성한 스트리밍 엔진을 WebAssembly, Python, Rust로 컴파일해요.
- 브라우저에서 4GB가 넘는 데이터셋을 위한 64비트 `memory64` 빌드가 있어요.
- 컬럼을 디스크로 페이징할 수 있고, 테이블을 증분 업데이트해요.
- 반응형 조인(reactive join)과 ExprTK 기반 표현식 언어를 지원해요.
- Apache Arrow, CSV, JSON을 읽고 써요.

### 클라이언트/서버 구조

같은 Client API를 프로세스 안, Web Worker, 또는 WebSocket 너머 원격 서버에서 똑같이 쓸 수 있어요. 서버 바인딩은 Python(aiohttp, Starlette, Tornado), Node.js, Rust를 지원해요.

### 가상 서버

Perspective UI를 DuckDB, ClickHouse, PostgreSQL, Polars 위에서 바로 돌릴 수 있어요. 화면의 뷰 설정을 각 엔진의 네이티브 쿼리로 바꿔 실행하는 방식이에요.

### Jupyter와 언어 바인딩

- Jupyter: anywidget 기반 위젯과 Python 클라이언트 라이브러리가 있어요.
- JavaScript: `@perspective-dev/react`, `@perspective-dev/viewer`, `@perspective-dev/client`(브라우저·Node.js), ClickHouse·DuckDB 가상 서버
- Python: `perspective`, `perspective.widget`, aiohttp·Starlette·Tornado 핸들러, ClickHouse·DuckDB·PostgreSQL 가상 서버
- Rust: `perspective` crate(docs.rs 문서)

배지에 보이는 패키지 이름은 npm의 `@perspective-dev/client`, PyPI의 `perspective-python`, crates.io의 `perspective`예요. 예제 갤러리에는 Superstore, Workspace, Webcam, Raycasting, Market, NYPD, Movies, Evictions, Fractal 같은 데모가 있어요.
