---
id: trend-58a4f6bc53b3a310
title: "slint-ui/slint"
titleKo: "slint-ui/slint: 모든 기기용 네이티브 UI를 만드는 오픈소스 선언형 GUI 툴킷"
sourceUrl: https://github.com/slint-ui/slint
summary: "Slint는 .slint 마크업으로 UI를 짜고 Rust·C++·JavaScript·Python 로직에 연결하는 오픈소스 선언형 GUI 툴킷이에요. 데스크톱과 모바일부터 임베디드 리눅스, STM32·ESP32·RP2040 같은 마이크로컨트롤러까지 지원해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-11
---

GitHub 저장소 slint-ui/slint의 README를 정리했어요.

### Slint가 뭔가요
- 어떤 기기에서든 네이티브 사용자 인터페이스를 만드는 오픈소스 선언형 GUI 툴킷이에요.
- UI는 간단한 마크업 언어인 `.slint`로 작성하고, Rust, C++, JavaScript, Python으로 쓴 비즈니스 로직에 연결해요.
- 데스크톱 앱, Android·iOS 모바일 앱, 임베디드 리눅스, STM32·ESP32·RP2040 같은 마이크로컨트롤러까지 지원해요.

### 이름에 담긴 설계 목표
- **Scalable(확장성)**: 반응형 UI, 여러 운영체제·프로세서 아키텍처, 여러 프로그래밍 언어를 지원해요.
- **Lightweight(경량)**: 메모리와 처리 능력을 적게 쓰면서도 스마트폰 같은 매끄러운 경험을 주려 해요.
- **Intuitive(직관성)**: 디자이너와 개발자 모두 생산적으로 일할 수 있게, 어떤 언어를 쓰든 API가 일관되고 쉬워야 해요.
- **Native(네이티브)**: UI 디자인을 기계어로 컴파일해 OS API 전체, 모든 CPU·GPU 코어, 주변기기에 접근할 수 있게 해요.

### 그 밖의 강점
- 선언형 언어로 UI를 비즈니스 로직과 분리해, 디자이너와 개발자가 병렬로 일할 수 있어요.
- 라이브 프리뷰, 에디터 연동, Figma to Slint 플러그인으로 빠르게 반복할 수 있어요.
- 안정적인 1.x API를 유지하며 코드를 깨지 않도록 신중하게 발전시킨대요.

### 예제
- Raspberry Pi, STM32, RP2040 임베디드 데모와 Windows·macOS·Linux 데스크톱 화면, WebAssembly로 돌아가는 프린터 데모, 슬라이드 퍼즐, 에너지 모니터, 위젯 갤러리, 날씨 데모가 있어요.

### 구조
- **컴파일러**: `.slint` 파일을 미리 컴파일해요. 렉싱·파싱·최적화를 거쳐 각 언어용 코드를 생성하고, 동적 언어용 인터프리터도 있어요.
- **런타임**: 선언된 프로퍼티를 관리하는 엔진이 있고, 렌더링 백엔드로 femtovg(OpenGL ES 2.0), Skia, 소프트웨어(CPU)를 제공해요.
- **도구**: 자동완성과 라이브 프리뷰를 주는 LSP 서버, VS Code 확장, slint-viewer, 온라인 편집기 SlintPad가 있어요.

### 라이선스
- 독점 데스크톱·모바일·웹 앱용 로열티 프리 라이선스, 오픈소스 앱용 GNU GPLv3, 독점 임베디드 등을 위한 상용 라이선스 중에서 고를 수 있어요.
- 독일·핀란드·미국에 있는 원격 팀 SixtyFPS GmbH가 만들어요.
