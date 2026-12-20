---
id: trend-09e1a1bfe624fd50
title: "juanfont/headscale"
titleKo: "headscale: 직접 운영하는 오픈소스 Tailscale 제어 서버"
sourceUrl: https://github.com/juanfont/headscale
summary: "headscale은 Tailscale 제어 서버를 오픈소스로 다시 구현해 직접 호스팅할 수 있게 한 프로젝트예요. 개인이나 작은 오픈소스 조직에 맞게 Tailscale 네트워크(tailnet) 하나만 다루도록 범위를 좁혔어요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

GitHub 저장소 README를 읽고 정리했어요.

### headscale은 무엇인가요

Tailscale 제어 서버를 오픈소스로, 직접 호스팅할 수 있게 구현한 프로젝트예요. 설치한 버전의 예시 설정은 `headscale generate config`로 출력할 수 있고, 문서는 안정 버전과 개발 버전(main 브랜치 기준, 미출시 변경 포함)으로 나뉘어 있어요.

### Tailscale과 제어 서버

- Tailscale은 WireGuard 위에 만든 현대적인 VPN이에요. NAT 통과 기술로 내 네트워크의 컴퓨터들 사이에 오버레이 네트워크처럼 동작해요.
- Tailscale은 대부분 오픈소스지만, 독점 OS(윈도우, macOS/iOS)용 GUI 클라이언트와 제어 서버는 아니에요.
- 제어 서버는 Tailscale 네트워크 안 노드들의 WireGuard 공개 키를 주고받는 교환소예요. 클라이언트에 IP 주소를 배정하고, 사용자 사이의 경계를 만들고, 사용자끼리 기기를 공유하게 하고, 노드가 알린 경로를 공개해요.
- Tailscale 네트워크(tailnet)는 Tailscale이 개인 사용자나 조직에 배정하는 사설 네트워크예요.

### 설계 목표

headscale은 Tailscale 제어 서버의 오픈소스 대안을 직접 호스팅할 수 있게 하는 게 목표예요. 셀프 호스팅 사용자와 취미 개발자가 자기 프로젝트와 실험실에서 쓸 수 있는 서버를 주려는 거예요. 범위는 일부러 좁게, tailnet *하나*만 다뤄서 개인용이나 작은 오픈소스 조직에 맞췄어요.

### 운영 시 주의

- 기능 목록과 지원 클라이언트·운영체제는 문서에 정리돼 있어요.
- 리버스 프록시나 컨테이너로 headscale을 돌리는 건 지원하지도, 권장하지도 않는다고 분명히 적혀 있어요.
- NixOS 사용자용 모듈이 있고, main 브랜치 개발 빌드는 컨테이너 이미지와 바이너리로 받을 수 있어요.

### 발표

- FOSDEM 2026: "Headscale & Tailscale: The complementary open source clone"(Kristoffer Dalby)
- FOSDEM 2023: 통합 테스트로 Tailscale을 다시 구현하는 방법(Juan Font Alonso, Kristoffer Dalby)

### Tailscale과의 관계

이 프로젝트는 Tailscale Inc.와 관련이 없어요. 다만 활발한 메인테이너 한 명이 Tailscale에 고용돼 있고 근무 시간에 기여해도 되며, 그의 기여는 다른 메인테이너가 검토해요. 메인테이너들은 셀프 호스팅 사용자·애호가·취미 개발자 커뮤니티를 위하면서도 지속 가능한 프로젝트를 만드는 것을 원칙으로 삼아요.

### 기여하려면

- CONTRIBUTING.md와 AI_POLICY.md를 읽어야 해요.
- 최신 Go와 Buf(Protobuf 생성기)가 필요하고, 메인테이너와 같은 개발 환경을 위해 `nix develop`을 권장해요.
- Go 코드는 golangci-lint로 검사하고 gofumpt·gci·goimports·golines(폭 90)로 정리해요. Proto는 buf와 clang-format, 문서는 mdformat, 나머지는 prettier를 써요. 커밋 전 `make lint`, `make fmt`를 돌려야 해요.
- `proto/`를 바꿨다면 `make generate`로 코드를 다시 만들고, `gen/` 변경은 따로 커밋해 달라고 해요. 테스트는 `make test`, 빌드는 `make build`예요.
