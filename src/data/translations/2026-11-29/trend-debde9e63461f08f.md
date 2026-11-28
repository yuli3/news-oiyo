---
id: trend-debde9e63461f08f
title: "caddyserver/caddy"
sourceUrl: https://github.com/caddyserver/caddy
summary: "Caddy는 기본으로 TLS를 쓰는 Go 기반 확장형 서버 플랫폼이에요. Let's Encrypt·ZeroSSL 인증서를 자동 발급·관리하고 HTTP/1.1·2·3을 기본 지원하며, Caddyfile이나 JSON API로 설정해요. 외부 의존성 없이 어디서나 돌아가요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---
GitHub 저장소 caddyserver/caddy의 README를 정리했어요.

### 무엇인가

Caddy는 "모든 사이트를 HTTPS로"를 내건, 기본으로 TLS를 쓰는 확장형 서버 플랫폼이에요. 주로 HTTPS 서버로 쓰이지만 오래 실행되는 어떤 Go 프로그램에도 적합해요. Caddy의 '앱'은 Caddy 모듈로 구현된 Go 프로그램이고, tls와 http 두 앱이 기본으로 들어 있어요.

### 주요 특징

- Caddyfile로 쉽게, 네이티브 JSON 설정으로 강력하게, JSON API로 동적으로 설정할 수 있어요. JSON이 싫으면 설정 어댑터로 YAML, TOML, NGINX 설정 등을 변환해 써요.
- 자동 HTTPS가 기본이에요. 공개 도메인은 ZeroSSL과 Let's Encrypt, 내부 이름·IP는 완전 관리형 로컬 CA를 써요. 클러스터 조율, 다중 발급자 폴백, ECH(Encrypted ClientHello)도 지원해요.
- TLS·OCSP·인증서 문제로 다른 서버가 멈출 때도 계속 동작한다고 해요.
- 수조 건의 요청과 수백만 개 TLS 인증서를 처리한 실전 검증을 거쳤고, 수십만 개 사이트까지 확장된 사례가 있어요.
- HTTP/1.1, HTTP/2, HTTP/3을 기본 지원해요.
- 모듈형 구조라 군더더기 없이 확장되고, libc조차 필요 없는 무의존성 바이너리로 어디서나 돌아가요.
- 메모리 안전성이 더 높은 Go로 작성됐어요.

### 설치와 빌드

가장 간단한 방법은 GitHub Releases에서 실행 파일을 받아 PATH에 두는 거예요. 소스 빌드에는 Go 1.26.0 이상이 필요하고, `cmd/caddy`에서 `go build`로 만들어요. 낮은 포트를 쓰려면 Linux에서 `setcap`으로 권한을 줘야 해요. 버전 정보나 플러그인을 넣으려면 빌더 도구 `xcaddy build`를 쓰면 모듈 초기화·버전 고정·플러그인 import·컴파일을 자동으로 처리해요.

### 설정 철학

README는 Caddy가 HTTP 핸들러부터 TLS 핸드셰이크, 저장소까지 메모리 속 실제 값을 직접 설정하는 수준의 제어를 제공한다고 설명해요. 설정은 CLI 플래그·환경 변수·파일에 흩어지지 않고 거의 전부 하나의 설정 문서에 담겨 숨은 변수가 줄어들어요. 모든 사용자에게 공식 Getting Started 가이드를 먼저 권해요.

### 도움과 역사

기업 사용자는 Ardan Labs 지원 계약을 권하고, 개인은 caddy.community 포럼에서 도움을 주고받아요. 이슈 트래커는 버그와 기능 요청에만 써요. Caddy는 Matthew Holt가 2014년 브리검영대 재학 중 개발을 시작했고, HTTPS를 자동·기본으로 쓴 첫 웹 서버가 됐어요. 이름은 "Caddy"가 맞고 Stack Holdings GmbH의 등록상표이며, 현재 ZeroSSL(HID Global 계열)의 프로젝트예요. Apache-2.0 라이선스이고 별 79.7k개를 받았어요.
