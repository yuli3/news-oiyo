---
id: trend-625ebe49a2db7d05
title: "Develop NVIDIA OptiX Applications Faster with MockOptix"
titleKo: "MockOptix로 NVIDIA OptiX 애플리케이션을 더 빠르게 개발하기"
sourceUrl: https://developer.nvidia.com/blog/develop-nvidia-optix-applications-faster-with-mockoptix
summary: "NVIDIA가 OptiX Toolkit의 MockOptix로 GPU 실행 없이 OptiX API 호출을 단위 테스트하는 법을 소개했어요. AI 코딩 에이전트의 리팩터링을 지키는 특성화 테스트, 엄격한 모의 객체 기반 TDD, 호출별 오류 주입, 읽기 쉬운 매처를 다뤄요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-14
---

NVIDIA Technical Blog의 원문(2026년 12월 10일, Richard Thomson) 전체를 읽고 정리했어요.

### 문제: 바뀐 API 호출이 GPU에서야 드러나요
AI 코딩 에이전트는 OptiX 애플리케이션을 빠르게 리팩터링하거나 기능을 붙일 수 있지만, API 호출이나 복잡한 구조체 내용이 바뀐 것은 GPU 작업이 시작될 때까지 숨어 있을 수 있어요. OptiX Toolkit의 MockOptix는 Google Mock 기반의 엄격한 테스트와 읽기 쉬운 매처로 애플리케이션과 OptiX API의 상호작용을 테스트 코드로 옮겨요. 원문은 단위 테스트가 GPU 통합 테스트를 대신하지는 않지만, 호스트 코드가 기대한 인자로 OptiX를 부르고 결과를 처리하는지 빠르게 확인해 단순한 실수를 통합 테스트 전에 잡아 준다고 설명해요.

### 동작 원리
OptiX API는 공유 라이브러리에서 함수 포인터 테이블로 동적으로 로드되고, `<optix_stubs.h>`의 인라인 전역 함수가 이 테이블로 위임해요. 이 간접 호출 덕분에 테스트 하네스가 호출을 가로챌 수 있어요. MockOptix를 인스턴스화하면 전역 테이블이 모의 메서드로 채워지고, 메서드 이름은 optix 접두사가 빠져요(`optixModuleCreate` → `MockOptix::moduleCreate`). 사용 순서는 객체 생성 → 기대치 설정 → 테스트 대상 실행 → 객체가 소멸할 때 자동 검증이에요. Google Mock은 기본적으로 기대치 없는 호출에 경고만 내므로, 이를 실패로 만들려면 `testing::StrictMock`으로 감싼 `StrictMockOptix`를 써요.

### 세 가지 워크플로
- **특성화 테스트**: 에이전트가 리팩터링하기 전에, 어떤 함수를 몇 번 어떤 인자로 부르는지, 출력 파라미터에 무엇을 쓰는지, 성공·실패를 어떻게 처리하는지 기록하게 해요. 이 테스트는 현재 동작을 기록할 뿐 옳다고 보증하지 않으므로, 기대치로 삼기 전에 사람이 검토해야 해요.
- **TDD**: Red에서 기능에 필요한 OptiX 상호작용을 엄격한 기대치로 쓰고 올바른 이유로 실패하는지 확인해요. Green에서 그 기대치를 만족하는 가장 작은 변경을 하고, Refactor에서 기대치가 지키는 동안 설계를 다듬어요.
- **오류 주입**: 실제 OptiX 실패는 일으키기 어렵고 성공 경로 테스트만 받은 에이전트는 실패 경로를 놓치기 쉬워요. MockOptix는 특정 호출이나 순서상 특정 회차만 오류를 돌려주게 할 수 있어요. 첫 호출을 실패시키고, 다음엔 그것을 성공시키고 두 번째를 실패시키는 식으로 하나씩 진행하며 오류 전파, 자원 정리, 복구, 실패한 작업에 의존하는 후속 호출이 없는지 확인해요.

`EXPECT_CALL( m_optix, programGroupGetStackSize( group, NotNull() ) );` 같은 기대치는 기본 호출 횟수 1회, 기본 반환값 0(`OPTIX_SUCCESS`)이에요.

### 이름 붙은 매처
`optixAccelBuild`처럼 입력이 복잡하고 장치 메모리 배열을 가리키는 포인터가 섞이면 `NotNull`은 포인터가 비어 있지 않은지만 확인해요. `ResultOf`로 람다를 넘길 수도 있지만, 함수는 기준을 테스트에서 멀어지게 하고 인라인 람다는 Google Mock 구현 세부를 드러낸다고 지적해요. 그래서 `<OptiXToolkit/Testing/Matchers.h>`는 `hasInstanceBuildInput`, `hasNumInstances`, `hasInstanceTransform` 같은 조합형 매처를 제공해요. 예제에서는 `immutable`(업데이트를 허용하지 않는 빌드), `isGAS`(첫 입력이 사용자 정의 primitive 1개), `isIAS`(인스턴스 1개, 지정한 ID와 변환 행렬) 같은 이름으로 약 30줄 테스트에 복잡한 요구를 담아요. `isIAS`는 CUDA로 장치 메모리의 인스턴스 데이터를 호스트로 복사해 검사하지만, 그 과정은 매처 안에 숨어요.

`hasAll`은 C++의 `&&`와 달리 첫 실패에서 멈추지 않고 실패한 조건을 모두 보고해, 테스트를 여러 번 돌리지 않아도 돼요. 기존 매처는 DemandPbrtScene 샘플에 필요한 것 위주라 빠진 구조체가 있으니, 그 정의를 예시로 에이전트에게 주고 매처를 늘리라고 권해요. `<OptiXToolkit/Testing/OptixCompare.h>`는 비교 연산자와 출력 함수를 제공해 실패 메시지가 바이트 배열 대신 필드 값을 보여 줘요.

### 시작하는 법
GitHub에서 OptiX Toolkit을 받아(BSD 3-clause 계열 허용 라이선스) OptiX에 의존하는 컴포넌트 하나부터 엄격한 특성화 테스트를 붙이고, 다음 기능은 Red/Green/Refactor에 강제 오류 결과를 하나 넣어 실패 경로까지 확인하라고 권해요. 에이전트가 고칠 때마다 모의 테스트를 다시 돌리면 GPU 통합 테스트 전에 호스트 쪽 OptiX 호출 변화를 잡을 수 있다고 정리해요.
