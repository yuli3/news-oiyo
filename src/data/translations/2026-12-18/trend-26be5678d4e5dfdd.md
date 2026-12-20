---
id: trend-26be5678d4e5dfdd
title: "traefik/traefik"
titleKo: "Traefik: 마이크로서비스용 자동 설정 HTTP 리버스 프록시·로드밸런서"
sourceUrl: https://github.com/traefik/traefik
summary: "Traefik은 Docker·Kubernetes 같은 오케스트레이터 API를 지켜보다가 서비스 라우트를 자동으로 만들어 주는 HTTP 리버스 프록시이자 로드밸런서예요. Go로 만든 단일 바이너리이고 MIT 라이선스예요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-20
---

GitHub 저장소 README를 읽고 정리했어요.

Traefik('트래픽'으로 읽어요)은 마이크로서비스 배포를 쉽게 해 주는 최신 HTTP 리버스 프록시이자 로드밸런서예요. Docker, Swarm 모드, Kubernetes, Consul, Etcd, Rancher v2, Amazon ECS 같은 기존 인프라와 연동해 스스로 설정을 동적으로 바꿔요. README는 "오케스트레이터를 가리키게 하는 것이 유일하게 필요한 설정 단계여야 한다"고 말해요. 라이선스는 MIT예요.

### 왜 필요한가

Swarm이나 Kubernetes 같은 오케스트레이터, etcd·consul 같은 서비스 레지스트리로 마이크로서비스를 여럿 띄웠다고 해 볼게요. 사용자가 접근하려면 리버스 프록시가 필요해요. 기존 리버스 프록시는 경로·서브도메인을 각 서비스에 잇는 라우트를 하나하나 설정해야 하고, 서비스를 하루에도 여러 번 추가·삭제·업그레이드·확장하는 환경에서는 이걸 최신으로 유지하기가 번거로워요.

Traefik은 서비스 레지스트리·오케스트레이터 API를 듣고 있다가 라우트를 즉시 만들어 마이크로서비스를 바깥과 연결해요. 원하면 일부 라우트를 수동으로 설정할 수도 있어요.

### 주요 기능

- 재시작 없이 설정을 계속 갱신
- 여러 로드밸런싱 알고리즘 지원
- Let's Encrypt로 HTTPS 제공(와일드카드 인증서 포함)
- 서킷 브레이커, 재시도
- 깔끔한 웹 UI
- WebSocket, HTTP/2, gRPC 지원
- 지표 제공(REST, Prometheus, Datadog, Statsd, InfluxDB 2.X)
- 접근 로그(JSON, CLF)
- REST API 제공
- Go로 만든 단일 바이너리, 공식 Docker 이미지 제공

지원 백엔드는 Docker/Swarm 모드, Kubernetes, ECS, File이에요.

### 시작하기

문서의 '5분 빠른 시작'(Docker 필요)으로 써 볼 수 있어요. 릴리스 페이지에서 바이너리를 받아 예제 설정 파일로 `./traefik --configFile=traefik.toml`을 실행하거나, 공식 Docker 이미지를 쓰거나, 소스를 받아도 돼요. 메이저 버전을 올릴 때는 마이그레이션 가이드(v2→v3)를 먼저 보라고 안내해요. 전체 문서는 Traefik v3 기준이에요.

### 릴리스 주기와 커뮤니티

- 보통 1년에 새 버전을 3~4개 내고, 정식 전 릴리스 후보(rc)를 먼저 내요.
- 버그 수정 버전은 필요할 때 내며 새 기능은 넣지 않아요.
- 각 버전은 다음 버전이 나올 때까지 지원하고, 시맨틱 버저닝을 따라요.
- 커뮤니티 지원은 포럼에서, 상용 지원은 Traefik.io에 문의하면 돼요. 메인테이너 팀은 의욕만 있으면 누구에게나 열려 있다는 철학을 강조해요.
