---
id: trend-02108c5efe7c7c5d
title: "rust-unofficial/awesome-rust"
titleKo: "awesome-rust: Rust 코드와 학습 자료를 모은 큐레이션 목록"
sourceUrl: https://github.com/rust-unofficial/awesome-rust
summary: "awesome-rust는 Rust로 만든 애플리케이션·개발 도구·라이브러리·레지스트리·학습 자료를 분야별로 정리한 커뮤니티 목록이에요. README에는 2000개가 넘는 항목이 100여 개 분류로 나뉘어 있고, 목록 자체는 CC0로 공개돼 있어요."
translationStatus: partial
translatedBy: "Claude"
translatedAt: 2026-12-20
---

저장소 README(약 48만 자)를 내려받아 목차·분류 구조와 앞부분 항목, 끝의 레지스트리·학습 자료·라이선스 절을 읽고 정리했어요. 중간의 개별 항목 수천 개를 하나하나 읽지는 않았어요. 항목 수는 README의 목록 줄을 직접 센 값이에요.

### 어떤 저장소인가

README 첫 줄은 "A curated list of Rust code and resources", 즉 Rust 코드와 자료를 골라 모은 목록이라고 소개해요. 기여하려면 CONTRIBUTING.md를 먼저 읽으라고 안내하고, 저장소에는 목록 형식을 검사하는 lint와 빌드 CI 배지가 붙어 있어요.

### 구성

목록은 크게 다섯 부분으로 나뉘어요. 괄호 안은 README에서 센 목록 항목 수예요.

- **Applications(835)**: 오디오·음악, 블록체인, 데이터베이스, 임베디드, 에뮬레이터, 게임, 그래픽, 운영체제, 보안 도구, 텍스트 에디터, 웹 서버, 워크플로 자동화 등 30여 개 분야로 나눈 Rust 애플리케이션이에요. 예를 들어 GPU 가속 터미널 에뮬레이터 alacritty, Wolfram 언어 인터프리터 Woxi, Tauri로 만든 SSH 클라이언트 Reach 같은 프로젝트가 앞부분에 있어요.
- **Development tools(292)**: 빌드 시스템, 디버깅, 배포, FFI, 포매터, IDE, 프로파일링, 정적 분석, 테스트, 트랜스파일링 등 개발 도구예요.
- **Libraries(912)**: 인공지능(유전 알고리즘, Google Gemini, 머신러닝, OpenAI, 도구), 비동기, 인증, 암호화, 데이터 처리, 데이터베이스, eBPF, 게임 개발, GUI, 네트워크 프로그래밍, 파싱, 웹 프로그래밍 등 60개 안팎의 분류로 나뉜 라이브러리예요.
- **Registries(6)**: 크레이트를 공개·비공개로 배포하는 레지스트리예요. 공식 레지스트리 crates.io, 조직용 사설 레지스트리 cratery·chartered, 여러 패키지 형식을 지원하는 nora, 유료 서비스 Cloudsmith·RepoFlow가 있어요.
- **Resources(61)**: 학습 자료와 참고 자료예요.

### 학습 자료 예시

Resources 절에는 Rust 입문자에게 쓸모 있는 자료가 모여 있어요.

- Google의 'Comprehensive Rust'(3일 기초 과정 + Android·베어메탈·동시성 1일 과정, 한국어판 있음)
- Rust by Example, Rust Cookbook, Rustlings, exercism.org, 100 Exercises To Learn Rust
- 연결 리스트 구현으로 메모리 규칙을 익히는 'Learning Rust With Entirely Too Many Linked Lists'
- 프랑스 사이버보안청(ANSSI)의 안전한 Rust 개발 권고, Rust Security Handbook, Rust Design Patterns
- Rust 커뮤니티 서브레딧, 팟캐스트 Rustacean Station, Jon Gjengset의 BitTorrent 구현 영상

유료 자료에는 `(paid)` 또는 달러 표시를 붙여 구분해요.

### 라이선스

목록은 CC0(퍼블릭 도메인 헌정)로 공개돼 있어요.
