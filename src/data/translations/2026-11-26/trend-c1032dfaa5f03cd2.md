---
id: trend-c1032dfaa5f03cd2
title: "Show GN: gpgpru - 고2가 만들어본 gpgpu crate"
sourceUrl: https://github.com/don-gik/gpgpru
summary: "GeekNews 제목에 따르면 고등학교 2학년이 만든 Rust GPGPU crate예요. Vulkan 1.3+와 Slang 셰이더 위에서 #[kernel] 매크로로 바인딩과 파이프라인 배리어를 자동 처리하는 게 목표이고, 라이선스는 AGPL-3.0이에요."
translationStatus: full
sourceShort: true
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

GeekNews에 'Show GN'으로 올라온 프로젝트로, 제목에 따르면 고등학교 2학년 학생이 만든 crate예요. 아래는 GitHub README를 옮긴 거예요.

gpgpru는 Vulkan 1.3+와 셰이더 언어 Slang을 기반으로 한 가볍고 보일러플레이트 없는 Rust GPGPU 연산 crate예요. Slang으로 셰이더를 쓰고 Rust 함수 시그니처에 `#[kernel]`을 붙이면, 컴파일 타임 리플렉션이 push descriptor, push constant, 레이아웃 검증, 파이프라인 배리어 위험을 알아서 처리한다는 게 핵심이에요.

### 기능
- **컴파일 타임 셰이더 리플렉션(`#[kernel]`)**: `.slang` 셰이더를 SPIR-V로 컴파일하고, `GpuSlice` 인자(VK_KHR_push_descriptor)와 스칼라 push constant를 타입·오프셋 검사와 함께 바인딩해요.
- **자동 위험 추적**: 여러 컴퓨트 커널과 DMA 전송을 큐에 넣으면 페이지 단위로 버퍼 접근을 추적해 필요한 RAW/WAR/WAW 파이프라인 배리어를 넣어요.
- **안전한 비동기 메모리 관리**: `GpuBuffer`를 drop하면 내부의 타임라인 인지형 가비지 컬렉터가 GPU가 관련 배치를 다 끝낼 때까지 VRAM 해제를 미뤄요.
- **실리콘 위 프로파일링**: 하드웨어 쿼리 풀(`gpgpru::utils::GpuTimer`)로 실제 GPU 커널 실행 시간을 재요.

### 빠른 시작
README 예제는 `shaders/add.slang`의 `add` 커널을 `#[kernel]`로 선언하고, `Device::new()`로 장치를 만든 뒤 1024개짜리 f32 버퍼 세 개를 만들어 GPU에서 더하고, `wait_timeline`으로 끝나기를 기다린 다음 `read_buffer`로 결과를 CPU에 읽어 오는 흐름이에요. 워크그룹은 1D·2D·3D를 지원해요.

### 벤치마크와 요구 사항
- GEMM 예제는 `cargo run --example gemm -p gpgpru --release`로 돌려요. 현재 성능은 CPU 디스패치 오버헤드가 아니라 단순한 참조 커널 수준을 반영한다고 적혀 있어요.
- Vulkan 1.3과 VK_KHR_push_descriptor를 지원하는 GPU·드라이버가 필요해요.
- 전역에 `slangc`가 없으면 빌드 스크립트가 Slang 컴파일러 라이브러리를 받아 와서 첫 빌드가 오래 걸릴 수 있어요.
- CMake가 Vulkan SDK(높은 최적화 때의 spirv-opt 포함)나 Slang을 못 찾으면 그 루트 경로를 `CMAKE_PREFIX_PATH`에 추가하면 돼요.

라이선스는 AGPL-3.0이고, 읽은 시점 기준 GitHub 별은 0개였어요.
