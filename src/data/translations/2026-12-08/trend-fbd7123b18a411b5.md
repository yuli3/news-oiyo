---
id: trend-fbd7123b18a411b5
title: "If you use Tokio, you should override the default allocator"
titleKo: "Tokio를 쓴다면 기본 메모리 할당자를 바꿔야 하는 이유"
sourceUrl: https://dial9-rs.github.io/blog/allocator-contention-in-a-tokio-service
summary: "Tokio 기반 Rust 서비스의 직렬화가 운영 환경에서만 유독 느렸던 원인은 파서가 아니라 글로벌 할당자 경합이었어요. 전역 할당자를 jemalloc으로 바꾸는 두 줄 변경으로 serde 시간 중앙값이 절반 이하로 줄었어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-08
---

### 들어가며

Matthew Pope의 게스트 글이에요. 그의 팀은 Tokio 위에서 멀티스레드 Rust 서비스를 만들고 있었는데, 직렬화·역직렬화(serde)가 로컬 벤치마크보다 운영 환경에서 몇 배나 느렸어요. 가장 효과가 컸던 해결책은 `tikv-jemallocator`를 `#[global_allocator]`로 지정하는 두 줄 변경이었어요. 그 결과 serde 시간 중앙값은 절반 넘게, p99는 약 40% 줄었어요(그래프 기준 p50 약 20ms → 9ms, p90 약 30ms → 15ms, p99 약 49ms → 28ms).

### 문제 상황

- 서비스는 Amazon Ion 데이터를 ion-rs로 다루며, Tokio 워커가 요청을 역직렬화해 별도 워커 풀에 넘기고 응답을 직렬화해요.
- ion-rs 1.0.1은 단일 스레드에서 ion-java의 절반에 조금 못 미치는 처리량을 보였고, 초기 프로파일에서는 운영 CPU의 40% 이상이 serde에 쓰이는 것처럼 보였어요.
- 아무 일도 하지 않는 "항등 연산"으로 serde만 떼어 보니, 서버 측 p50이 교체 대상인 Java 시스템보다 9배 넘게 느렸어요. 파서가 약 2.3배 느린 것만으로는 설명이 안 됐어요.

### 작업량으로 정규화하기

요청 크기를 역직렬화 시간으로 나눈 처리량은 운영 항등 연산 12MB/s, 실제 트래픽 28MB/s, 단일 스레드 벤치마크 38MB/s였어요. 실제 비즈니스 로직이 돌 때 오히려 serde가 빨랐다는 점이 파서가 주범이 아니라는 신호였어요.

### dial9과 플레임 그래프가 보여 준 것

- dial9으로 Tokio 스케줄링 지연은 배제됐고, CPU 사용률도 코어 부족이라기엔 낮았어요.
- 플레임 그래프에서 샘플의 약 63%에 clone/drop, 약 60%에 malloc/free/realloc이 있었고 리더 자체는 약 22%뿐이었어요.
- 자기 프로파일에서 `^(malloc|free|realloc|calloc)$`의 포함 시간을 확인해 보라고 권해요. 단, 잠금 대기로 스케줄에서 빠진 스레드는 CPU 프로파일에 잡히지 않는다는 점도 짚어요.

### 다른 스레드에서 해제하면 왜 비싼가

할당자는 전역 잠금을 피하려고 스레드 로컬 캐시를 쓰는데, 다른 스레드에서 해제하면 원래 스레드의 캐시나 아레나로 메모리를 돌려보내야 해서 동기화가 필요해요. Tokio의 작업 훔치기 스케줄러 때문에 값이 할당된 스레드와 다른 스레드에서 drop되는 일이 흔해요.

### 가설 확인

한 스레드에서 할당하고 다른 스레드에서 해제하는 합성 벤치마크 결과(초당 요청 수)예요.

- 같은 스레드(16스레드): glibc 80, jemalloc 95, mimalloc 98
- 생산자 8·소비자 8: glibc 32, jemalloc 85, mimalloc 81
- 생산자 16·소비자 16: glibc 66, jemalloc 163, mimalloc 145

교차 스레드 해제에서 glibc가 약 2.5배 느렸어요. glibc의 tcache는 크기 등급마다 기본 7개라 금방 넘쳐 아레나 잠금 경합이 생기고, `malloc_consolidate`에 CPU의 약 8%를 썼어요. jemalloc과 mimalloc은 고정 크기 슬랩을 써서 합칠 필요가 없어요. jemalloc을 고른 건 임의 선택이었고, `GLIBC_TUNABLES`로 tcache를 키우는 방법은 시험하지 않았어요.

### 그 밖의 개선

중간 `ion_rs::Element` 제거, 요청 단위 아레나로 역직렬화, 일부 역직렬화를 워커 스레드로 옮기기, ion-rs 성능 기여 등이 있었어요. 글쓴이는 측정이 엄밀하기보다 방향성 확인 목적이었다고 각주에 밝혀요.
