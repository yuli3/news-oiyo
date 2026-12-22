---
id: trend-bc54bf72cfd14491
title: "tokio-rs/tokio"
titleKo: "tokio-rs/tokio: Rust용 신뢰할 수 있는 비동기 애플리케이션 런타임"
sourceUrl: https://github.com/tokio-rs/tokio
summary: "Tokio는 Rust로 신뢰할 수 있는 비동기 애플리케이션을 만드는 런타임이에요. 작업 훔치기 스케줄러, OS 이벤트 큐 기반 리액터, 비동기 TCP·UDP 소켓을 제공해요. 현재 MSRV는 Rust 1.85이고, 1.51.x와 1.53.x가 LTS 릴리스예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-22
---

GitHub의 tokio-rs/tokio 저장소 README(2026년 12월 확인)를 옮겼어요.

### Tokio 소개

Tokio는 Rust 프로그래밍 언어로 신뢰할 수 있고 비동기적이며 가벼운 애플리케이션을 작성하기 위한 런타임이에요. 빠른 성능, 신뢰성, 확장성을 강조해요. Tokio의 제로 코스트 추상화는 베어메탈 성능을 제공하고, Rust의 소유권, 타입 시스템, 동시성 모델을 활용해 버그를 줄이고 스레드 안전성을 보장해요. 또한 최소한의 풋프린트로 백프레셔와 취소를 자연스럽게 처리해요.

### 주요 구성 요소

Tokio는 Rust로 비동기 애플리케이션을 작성하기 위한 이벤트 기반 비블로킹 I/O 플랫폼이에요. 크게 몇 가지 주요 구성 요소를 제공해요.

- 멀티스레드 기반이며 작업 훔치기(work-stealing)를 사용하는 태스크 스케줄러
- 운영체제의 이벤트 큐(epoll, kqueue, IOCP 등)를 기반으로 하는 리액터
- 비동기 TCP 및 UDP 소켓

이러한 구성 요소는 비동기 애플리케이션을 구축하는 데 필요한 런타임 구성 요소를 제공해요.

### 예제

Tokio를 사용한 기본 TCP 에코 서버 예제가 있어요. Cargo.toml에서 tokio 크레이트의 full 기능을 켜야 해요. 버전 번호는 README에 적힌 최신 버전을 쓰세요.

```toml
[dependencies]
tokio = { version = "1", features = ["full"] }
```

그런 다음 main.rs에서 다음과 같은 코드를 사용할 수 있어요.

```rust
use tokio::net::TcpListener;
use tokio::io::{AsyncReadExt, AsyncWriteExt};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let listener = TcpListener::bind("127.0.0.1:8080").await?;

    loop {
        let (mut socket, _) = listener.accept().await?;

        tokio::spawn(async move {
            let mut buf = [0; 1024];

            // In a loop, read data from the socket and write the data back.
            loop {
                let n = match socket.read(&mut buf).await {
                    // socket closed
                    Ok(0) => return,
                    Ok(n) => n,
                    Err(e) => {
                        eprintln!("failed to read from socket; err = {:?}", e);
                        return;
                    }
                };

                // Write the data back
                if let Err(e) = socket.write_all(&buf[0..n]).await {
                    eprintln!("failed to write to socket; err = {:?}", e);
                    return;
                }
            }
        });
    }
}
```

더 많은 예제는 저장소의 examples에서 확인할 수 있고, 더 큰 실제 세계 예제는 mini-redis 저장소에서 볼 수 있어요. 활성화할 수 있는 기능 플래그 목록은 문서에서 확인해요.

### 도움 받기

먼저 질문의 답이 Guides나 API 문서에 있는지 확인해요. 거기에 없다면 Tokio Discord 서버에 활발한 커뮤니티가 있고, 질문에 답해 주길 기대해요. discussions 페이지에서도 질문할 수 있어요.

### 기여

프로젝트를 개선하는 데 도움을 주시면 고맙다고 해요. 참여 방법을 담은 기여 가이드가 있어요.

### 관련 프로젝트

이 저장소의 크레이트 외에도 Tokio 프로젝트는 여러 라이브러리를 유지해요.

- toasty: SQL과 NoSQL 데이터베이스를 모두 지원하는 Rust용 비동기 ORM
- axum: 인체공학성과 모듈성에 초점을 둔 웹 애플리케이션 프레임워크
- hyper: Rust용 빠르고 올바른 HTTP/1.1 및 HTTP/2 구현
- tonic: 고성능, 상호 운용성, 유연성에 초점을 둔 HTTP/2 위의 gRPC 구현
- warp: 빠른 속도를 위한 사용하기 쉽고 조합 가능한 웹 서버 프레임워크
- tower: 견고한 네트워킹 클라이언트와 서버를 구축하기 위한 모듈식이고 재사용 가능한 구성 요소 라이브러리
- tracing(이전 이름 tokio-trace): 애플리케이션 수준 추적과 비동기 인식 진단 프레임워크
- mio: Tokio를 구동하는 OS I/O API 위의 저수준 크로스 플랫폼 추상화
- bytes: 효율적인 바이트 버퍼를 포함한 바이트 작업 유틸리티
- loom: 동시성 Rust 코드 테스트 도구

### 변경 로그

Tokio 저장소에는 여러 크레이트가 있고, 각 크레이트에는 자체 변경 로그가 있어요.

- tokio 변경 로그 보기
- tokio-util 변경 로그 보기
- tokio-stream 변경 로그 보기
- tokio-macros 변경 로그 보기
- tokio-test 변경 로그 보기

### 지원 Rust 버전

Tokio는 최소 6개월의 롤링 MSRV(최소 지원 Rust 버전) 정책을 유지해요. MSRV를 높일 때는 새 Rust 버전이 최소 6개월 전에 출시되어야 해요. 현재 MSRV는 1.85예요.

MSRV는 자동으로 올라가지 않고 마이너 릴리스의 일부로만 올라가요. 과거 마이너 릴리스의 MSRV 내역은 아래와 같아요.

- 1.54부터 현재까지 - Rust 1.85
- 1.48부터 1.53까지 - Rust 1.71
- 1.39부터 1.47까지 - Rust 1.70
- 1.30부터 1.38까지 - Rust 1.63
- 1.27부터 1.29까지 - Rust 1.56
- 1.17부터 1.26까지 - Rust 1.49
- 1.15부터 1.16까지 - Rust 1.46
- 1.0부터 1.14까지 - Rust 1.45

Tokio는 의존성이 간접적으로 Tokio의 MSRV를 높이는 상황을 피하려고 하지만 그런 일이 발생하지 않는다고 보장하지는 않아요. 그래도 모든 마이너 릴리스에는 해당 마이너 릴리스의 MSRV와 작동하는 의존성 버전 집합이 있어요.

예외로 전체 기능에 포함되지 않는 선택적 parking_lot 기능이 있어요. parking_lot 기능을 활성화하려면 parking_lot 크레이트의 MSRV가 필요해요.

### 릴리스 일정

Tokio는 고정된 릴리스 일정을 따르지는 않지만 보통 매달 마이너 릴리스를 하나씩 만들어요. 버그 수정이 필요하면 패치 릴리스를 만들어요.

### 버그 수정 정책

버그 수정이 포함된 패치 릴리스를 만들기 위해 특정 마이너 릴리스를 LTS(장기 지원) 릴리스로 지정했어요. 버그를 수정하는 패치 릴리스가 필요하면 각 LTS 마이너 버전별로 백포트해 새 패치 릴리스로 출시해요. 현재 LTS 릴리스는 다음과 같아요.

- 1.51.x - 2027년 3월까지 LTS 릴리스(MSRV 1.71)
- 1.53.x - 2027년 9월까지 LTS 릴리스(MSRV 1.71)

각 LTS 릴리스는 최소 1년 동안 백포트된 수정 사항을 계속 받아요. 프로젝트에서 고정된 마이너 릴리스를 사용하고 싶다면 LTS 릴리스를 사용하는 것을 권장해요.

고정된 마이너 버전을 사용하려면 물결표로 버전을 지정할 수 있어요. 예를 들어 가장 새로운 1.51.x 패치 릴리스를 사용하려면 다음 의존성 지정을 사용할 수 있어요.

```toml
tokio = { version = "~1.51", features = [...] }
```

이전 LTS 릴리스는 다음과 같아요.

- 1.8.x - 2022년 2월까지 LTS 릴리스
- 1.14.x - 2022년 6월까지 LTS 릴리스
- 1.18.x - 2023년 6월까지 LTS 릴리스
- 1.20.x - 2023년 9월까지 LTS 릴리스
- 1.25.x - 2024년 3월까지 LTS 릴리스
- 1.32.x - 2024년 9월까지 LTS 릴리스
- 1.36.x - 2025년 3월까지 LTS 릴리스
- 1.38.x - 2025년 7월까지 LTS 릴리스
- 1.43.x - 2026년 3월까지 LTS 릴리스
- 1.47.x - 2026년 9월까지 LTS 릴리스

### 라이선스

이 프로젝트는 MIT 라이선스로 배포돼요.

### 기여 라이선스

별도로 명시하지 않는 한, Tokio에 포함되기를 의도적으로 제출한 기여는 추가 조건이나 조항 없이 MIT 라이선스로 라이선스돼요.
