---
id: trend-62b8c8ff29d2bdd4
title: "Show GN: 순수 Swift HTML5·Readability 패키지 OozooHTML과 웹 리더에서 분리한 Swift 패키지 3종"
sourceUrl: https://github.com/oozoofrog/OozooHTML
summary: "OozooHTML은 WebKit·libxml2·자바스크립트 런타임 없이 Foundation만으로 HTML5 파싱, CSS 셀렉터 조회, 본문 추출, 마크다운 변환을 하는 순수 Swift 라이브러리예요. MIT 라이선스로 공개됐어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-02
---

이 글은 GitHub 저장소의 README를 기준으로 정리했어요.

### OozooHTML은 무엇인가요

README는 OozooHTML을 "순수 Swift HTML5 파서, CSS 셀렉터 엔진, Readability 본문 추출기, HTML-마크다운 변환기"라고 소개해요. Foundation 위에서 동작하고, WebKit이나 libxml2, 자바스크립트 런타임을 쓰지 않는 것이 특징이에요.

### 구성 요소

- `HTMLParser`: WHATWG 표준에 따른 토큰화와 트리 구성
- `querySelector` / `querySelectorAll`: CSS 셀렉터로 노드 조회
- `Readability`: Mozilla Readability 0.6.0을 Swift로 옮긴 본문 추출기
- `HTMLMarkdownConverter`: Turndown 7.2.5를 옮긴 마크다운 변환기로, GFM도 지원해요

### 요구 사항과 설치

- iOS 16 이상, macOS 13 이상, Swift 6.2
- Swift Package Manager로 `oozoofrog/OozooHTML` 저장소를 0.1.0 이상 버전으로 추가하면 돼요.

빠른 시작 예제는 문서를 파싱하고, `article` 노드를 골라 마크다운으로 바꾸고, Readability로 본문을 추출하는 흐름을 보여줘요.

### 알아둘 점

수식이나 각주를 미리 가공한 HTML은 정규화할 때와 변환할 때 같은 `notationAttribute`를 넘겨야 해요. 기본값은 `data-oozoo-math-notation`이에요.

### 테스트

`swift test`를 실행하면 40개 테스트가 돌아가요. 128페이지 분량의 Readability 코퍼스, html5lib 토크나이저 픽스처, WPT 트리 구성 픽스처를 사용해요.

### 관련 프로젝트와 라이선스

README는 함께 공개한 OozooMarkdown, OozooReader와 개발 일지 글을 관련 프로젝트로 소개해요. 라이선스는 MIT이고, Readability·Turndown과 GFM 플러그인·WHATWG 문자 참조 등 옮겨온 구성 요소는 각자의 고지를 THIRD_PARTY.md와 THIRD_PARTY_LICENSES/에 따로 담았어요.
