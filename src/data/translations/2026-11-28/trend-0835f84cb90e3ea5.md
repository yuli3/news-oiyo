---
id: trend-0835f84cb90e3ea5
title: "docker/compose"
sourceUrl: https://github.com/docker/compose
summary: "Docker Compose는 Compose 파일로 정의한 다중 컨테이너 애플리케이션을 docker compose up 한 번으로 실행하는 도구예요. README는 설치 방법, 3단계 사용법, 예제 파일, Swarm 관련 주의를 담고 있어요."
translationStatus: full
sourceShort: true
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GitHub에서 주목받은 docker/compose 저장소의 README를 옮긴 거예요.

### Docker Compose란
Docker Compose는 Compose 파일 형식으로 정의한 다중 컨테이너 애플리케이션을 Docker에서 실행하는 도구예요. Compose 파일에는 앱을 이루는 하나 이상의 컨테이너를 어떻게 설정할지 적어요. 파일이 있으면 `docker compose up` 한 명령으로 앱을 만들고 시작할 수 있어요.

> Docker Swarm 참고: Swarm은 예전 compose 파일 형식에 기대었지만 Compose 명세를 채택하지 않아 최근 문법 개선 일부가 빠져 있어요. Mirantis에 인수된 뒤로 Swarm은 Docker Inc.가 관리하지 않아, 일부 Compose 기능은 Swarm 사용자가 쓸 수 없어요.

### 설치
- **Windows·macOS**: Docker Desktop에 포함돼 있어요.
- **Linux**: 저장소 릴리스 페이지에서 바이너리를 받아 OS에 맞는 파일 이름을 `docker-compose`로 바꾸고 `$HOME/.docker/cli-plugins`에 복사해요. 시스템 전체에 설치하려면 `/usr/local/lib/docker/cli-plugins`, `/usr/local/libexec/docker/cli-plugins`, `/usr/lib/docker/cli-plugins`, `/usr/libexec/docker/cli-plugins` 중 하나에 넣어요. 필요하면 `chmod +x`로 실행 권한을 줘요.

### 빠른 시작(3단계)
1. 어디서나 재현할 수 있도록 `Dockerfile`로 앱 환경을 정의해요.
2. 앱을 이루는 서비스를 `compose.yaml`에 정의해 격리된 환경에서 함께 돌릴 수 있게 해요.
3. `docker compose up`을 실행하면 Compose가 앱 전체를 시작해요.

예제 파일은 현재 디렉터리를 빌드해 5000번 포트를 열고 코드를 볼륨으로 마운트하는 `web` 서비스와, `redis` 이미지를 쓰는 `redis` 서비스로 이뤄져 있어요.

```yaml
services:
  web:
    build: .
    ports:
      - "5000:5000"
    volumes:
      - .:/code
  redis:
    image: redis
```

### 기타
기여 방법은 contributing 문서를, 문제 신고는 이슈 트래커를 이용하면 돼요. Python으로 된 예전 Compose는 v1 브랜치에 남아 있어요. 라이선스는 Apache-2.0이고, 읽은 시점 기준 별 3만9000개, 포크 6100개예요.
