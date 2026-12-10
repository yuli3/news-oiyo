---
id: trend-625ebe49a2db7d05
title: "Develop NVIDIA OptiX Applications Faster with MockOptix"
titleKo: "MockOptix로 엔비디아 OptiX 애플리케이션 더 빠르게 개발하기"
sourceUrl: https://developer.nvidia.com/blog/develop-nvidia-optix-applications-faster-with-mockoptix
summary: "엔비디아가 OptiX Toolkit의 MockOptix로 GPU 실행 없이 OptiX API 호출을 단위 테스트하는 법을 소개했어요. AI 코딩 에이전트의 리팩터링을 지키는 특성화 테스트, 엄격한 모의 객체 기반 TDD, 호출별 오류 주입, 읽기 쉬운 매처 활용법을 다뤄요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-11
---

엔비디아 기술 블로그 글(리처드 톰슨, OptiX 레이트레이싱 팀) 전체를 읽고 핵심을 옮겼어요. 코드 예시는 설명으로 대신했어요.

### 왜 필요한가요

AI 코딩 에이전트는 OptiX 애플리케이션을 빠르게 리팩터링하거나 기능을 붙일 수 있지만, API 호출이나 복잡한 구조체 내용이 바뀐 걸 GPU 작업이 시작될 때까지 모를 수 있어요. OptiX Toolkit의 MockOptix는 Google Mock 기반으로 OptiX API 호출을 가로채, GPU에서 실행하지 않고도 호스트 코드가 기대한 인자로 API를 부르고 결과를 제대로 처리하는지 확인하게 해 줘요. GPU 통합 테스트를 대체하진 않지만 단순 실수를 먼저 잡아 줘요.

### 동작 원리

OptiX API는 공유 라이브러리에서 함수 포인터 표로 불러와요. MockOptix 객체를 만들면 이 표가 모의 메서드로 채워지고, 운영 코드는 평소 API를 그대로 부르면서 테스트가 모든 호출을 관찰·제어해요. 절차는 ① 모의 객체 생성 ② 기대 호출 설정 ③ 대상 코드 실행 ④ 객체 소멸 시 자동 검증이에요. 기본 Google Mock은 기대하지 않은 호출에 경고만 내므로, 실패로 처리하려면 StrictMockOptix를 쓰라고 권해요.

### 세 가지 작업 방식

- **리팩터링 전 특성화 테스트**: 에이전트가 코드를 고치기 전에 어떤 함수를 몇 번, 어떤 인자로 부르는지, 출력 값과 성공·실패 처리를 테스트로 기록해요. 이것은 현재 동작을 기록할 뿐 옳다는 뜻은 아니니 먼저 검토하라고 했어요. 그 뒤 클래스 정리나 함수 추출을 맡기면 OptiX 상호작용이 바뀔 때 테스트가 알려 줘요.
- **테스트 주도 개발(TDD)**: 새 기능이 할 OptiX 호출을 엄격한 기대값으로 먼저 적어 실패를 확인하고(레드), 최소한의 구현으로 통과시킨 뒤(그린), 설계를 다듬어요(리팩터).
- **오류 주입**: 실제 OptiX 실패는 일으키기 어려워요. 모의 API로 각 호출을 하나씩 실패시켜 오류 전파, 자원 정리, 복구, 실패 후 의존 호출이 없는지 확인해요. 에이전트에게 실패 지점마다 테스트 하나씩 만들게 하라고 했어요.

### 읽기 쉬운 매처

optixAccelBuild처럼 입력이 복잡한 함수는 NotNull만으론 부족해요. `<OptiXToolkit/Testing/Matchers.h>`의 이름 붙은 매처를 조합하면 "업데이트를 허용하지 않는 빌드", "인스턴스 하나와 이 변환 행렬을 가진 IAS"처럼 OptiX 용어로 기대를 적을 수 있어요. 장치 메모리 데이터를 호스트로 한 번 복사한 뒤 조건을 검사하고, hasAll은 실패한 조건을 모두 보고해 테스트를 여러 번 돌릴 필요를 줄여요. `<OptiXToolkit/Testing/OptixCompare.h>`는 비교 연산자와 진단 출력 함수를 제공해 실패 메시지를 바이트 나열 대신 필드 값으로 보여 줘요.

### 시작하는 법

GitHub에서 OptiX Toolkit(BSD 3조항 계열 라이선스)을 받아 OptiX에 의존하는 구성요소 하나부터 엄격한 특성화 테스트를 붙이고, DemandPbrtScene 테스트 예시를 에이전트에게 주라고 권했어요. 에이전트가 고칠 때마다 모의 테스트를 다시 돌려 GPU 통합 테스트 전에 의도치 않은 변화를 잡으라는 거예요.
