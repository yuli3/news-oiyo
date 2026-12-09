---
id: trend-09e1a1bfe624fd50
title: "juanfont/headscale"
titleKo: "headscale: 직접 운영하는 오픈소스 Tailscale 컨트롤 서버 구현체"
sourceUrl: https://github.com/juanfont/headscale
summary: "headscale은 Tailscale의 컨트롤 서버를 오픈소스로 다시 구현한 셀프호스팅 프로젝트예요. 단일 테일넷만 다루는 좁은 범위로, 개인이나 작은 오픈소스 조직이 쓰기 좋게 설계됐어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-10
---
### headscale은 무엇인가요

headscale은 **Tailscale 컨트롤 서버**를 오픈소스로 구현해 직접 호스팅할 수 있게 한 프로젝트예요. BSD-3-Clause 라이선스로 공개돼 있어요.

### Tailscale과 컨트롤 서버

README는 먼저 Tailscale을 설명해요. Tailscale은 WireGuard 위에 만든 현대적인 VPN으로, NAT 통과 기술을 써서 여러 컴퓨터를 하나의 오버레이 네트워크로 묶어 줘요. Tailscale은 대부분 오픈소스지만, 윈도·macOS·iOS 같은 독점 OS용 GUI 클라이언트와 **컨트롤 서버**는 공개돼 있지 않아요.

컨트롤 서버가 하는 일은 이래요.

- 노드끼리 WireGuard 공개키를 교환해 줘요.
- 클라이언트에 IP 주소를 배정해요.
- 사용자들을 서로 분리하고, 사용자 간 기기 공유를 가능하게 해요.
- 노드가 알리는 라우트를 노출해요.

사용자나 조직에 배정되는 이 사설 네트워크를 "테일넷(tailnet)"이라고 불러요.

### 설계 목표와 범위

headscale의 목표는 프로젝트나 실험실(랩) 용도로 쓸 수 있는 오픈소스 서버를 제공하는 거예요. 범위는 일부러 좁게 잡았어요. **테일넷 하나**만 다루며, 개인 사용이나 작은 오픈소스 조직에 맞춰져 있어요. 지원 기능 목록과 클라이언트·OS 지원 현황은 README가 아니라 외부 문서에서 안내해요.

### 운영 시 유의점

- 프로젝트는 리버스 프록시 뒤나 컨테이너 안에서 headscale을 돌리는 방식을 지원하지도, 권장하지도 않는다고 밝혀요.
- 문서는 안정 버전과 개발 버전이 따로 있어요. `main` 브랜치에는 아직 출시되지 않은 변경이 있을 수 있으니, 자기 릴리스에 맞는 태그를 골라야 해요.
- `nix/` 디렉터리에 NixOS 모듈이 있고, `main` 기준 개발 빌드는 컨테이너 이미지와 바이너리로 제공돼요.

### 발표 자료

- FOSDEM 2026: 크리스토퍼 달비(Kristoffer Dalby)가 Tailscale을 보완하는 오픈소스 클론으로서의 headscale을 소개했어요.
- FOSDEM 2023: 후안 폰트 알론소(Juan Font Alonso)와 크리스토퍼 달비가 통합 테스트로 Tailscale을 재구현한 경험을 발표했어요.

### 면책 사항

headscale은 Tailscale Inc.와 관계가 없어요. 다만 활동 중인 메인테이너 한 명이 Tailscale에 고용돼 있고 업무 시간 일부를 이 프로젝트에 쓸 수 있으며, 그 사람의 기여는 다른 메인테이너들이 검토한다고 밝혀요.

### 기여 방법

CONTRIBUTING.md와 AI_POLICY.md를 먼저 읽어야 해요. 최신 Go와 Buf가 필요하고, 개발 환경으로는 Nix를 권장해요. `make generate`, `make test`, `make build` 등의 명령을 쓰며, `gen/` 변경은 별도 커밋으로 분리해 달라고 요청해요.
