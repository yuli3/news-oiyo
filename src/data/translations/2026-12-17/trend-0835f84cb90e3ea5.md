---
id: trend-0835f84cb90e3ea5
title: "docker/compose"
titleKo: "Docker Compose: Docker로 멀티 컨테이너 애플리케이션 정의 및 실행"
sourceUrl: https://github.com/docker/compose
summary: "Docker Compose는 Compose 파일로 정의한 멀티 컨테이너 애플리케이션을 Docker에서 실행하는 도구예요. docker compose up 한 명령으로 앱을 만들고 시작해요. Windows·macOS는 Docker Desktop에 포함돼 있고, Linux는 릴리스 페이지에서 바이너리를 받아 설치해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-17
---

GitHub 저장소 docker/compose의 README 전문을 읽고 정리했어요.

### Docker Compose

Docker Compose는 Compose 파일 형식으로 정의된 멀티 컨테이너 애플리케이션을 Docker에서 실행하는 도구예요. Compose 파일은 애플리케이션을 구성하는 하나 이상의 컨테이너가 어떻게 설정되는지 정의하는 데 사용해요. Compose 파일이 있으면 docker compose up 한 명령으로 애플리케이션을 만들고 시작할 수 있어요.

### Docker Swarm 참고

Docker Swarm은 예전에는 레거시 Compose 파일 형식에 의존했지만 Compose 사양을 채택하지 않아서 Compose 문법의 최근 개선 사항 일부가 빠져 있어요. Mirantis의 인수 이후 Swarm은 Docker Inc에서 유지하지 않고 있어서, 일부 Docker Compose 기능은 Swarm 사용자가 사용할 수 없어요.

### Docker Compose 받기

#### Windows와 macOS

Docker Compose는 Windows와 macOS용 Docker Desktop에 포함되어 있어요.

#### Linux

Linux에서는 이 저장소의 릴리스 페이지에서 Docker Compose 바이너리를 내려받을 수 있어요. 운영체제에 맞는 관련 바이너리의 이름을 docker-compose로 바꾸고 $HOME/.docker/cli-plugins에 복사하면 돼요. 또는 다음 폴더 중 하나에 복사해 시스템 전체에 설치할 수 있어요: /usr/local/lib/docker/cli-plugins 또는 /usr/local/libexec/docker/cli-plugins, /usr/lib/docker/cli-plugins 또는 /usr/libexec/docker/cli-plugins. 내려받은 파일에 실행 권한이 필요하면 chmod +x로 실행 권한을 줘야 할 수 있어요.

### 빠른 시작

Docker Compose를 사용하는 과정은 세 단계예요.

- Dockerfile로 애플리케이션의 환경을 정의해 어디서든 재현할 수 있게 해요.
- compose.yaml에 애플리케이션을 구성하는 서비스를 정의해 격리된 환경에서 함께 실행할 수 있게 해요.
- 마지막으로 docker compose up을 실행하면 Compose가 애플리케이션 전체를 시작하고 실행해요.

Compose 파일은 다음과 같은 모습이에요.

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

### 기여하기

Docker Compose 개발에 돕고 싶다면 기여 문서(CONTRIBUTING.md)를 확인해 보세요. 문제를 발견하면 이슈 트래커에 보고해 주세요.

### 레거시

Compose의 원래 Python 버전은 v1 브랜치에서 볼 수 있어요.

### 라이선스

Apache-2.0 라이선스예요.
