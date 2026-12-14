---
id: trend-aa9ca534edeedd51
title: "espressif/esp-drone"
titleKo: "ESP-Drone: ESP32·ESP32-S 시리즈 SoC용 미니 드론·쿼드콥터 펌웨어"
sourceUrl: https://github.com/espressif/esp-drone
summary: "ESP-Drone은 Espressif SoC용 오픈소스 드론 솔루션으로, Wi-Fi를 통해 모바일 앱이나 게임패드로 조종해요. 단순한 하드웨어와 확장 가능한 구조로 STEAM 교육과 프로토타이핑에 맞고, 비행 제어 코어는 Crazyflie에서 가져와 GPL-3.0으로 배포해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

### 소개
ESP-Drone은 Espressif SoC용 오픈소스 드론 솔루션이에요. 비행 하드웨어는 Wi-Fi를 통해 모바일 앱이나 게임패드로 조종할 수 있어요. 하드웨어가 단순하고 구조가 확장 가능해 STEAM 교육과 프로토타이핑에 알맞아요. 비행 제어 코어는 오픈소스 프로젝트 Crazyflie에서 파생됐고 GPL-3.0 라이선스예요.

### 지원 ESP-IDF 브랜치
- release/v5.5와 release/v6.1만 지원해요.
- ESP32-S31은 6.1 프리뷰 타깃이 필요해요.
- ESP32-P4는 현재 무선 없는 진단 프로파일을 쓰고, P4/S31 비행 하드웨어는 보드별 핀 맵과 검증이 아직 필요해요.

시작 가이드, 하드웨어 회로도, iOS 앱(ESP-Drone-iOS)과 Android 앱(ESP-Drone-Android) 소스 코드 링크가 있어요.

### 기능
- Stabilize 모드
- Height-hold(고도 유지) 모드
- Position-hold(위치 유지) 모드
- 앱 조종
- cfclient 지원
- ESP-NOW를 통한 ESP-BOX-3 조이스틱 조종

고도 유지·위치 유지 모드를 쓰려면 확장 보드가 필요해요. 자세한 내용은 Hardware Reference에 있어요.

### 서드파티 저작권 코드
- core/crazyflie: GPL3.0, 출처 Crazyflie, 커밋 tag_2021_01 b448553
- lib/dsp_lib: 출처 esp32-lin, 커밋 6fa39f4c

### 지원 정책
2022년 12월부터 이 프로젝트에는 제한적으로만 지원하지만, Pull Request는 계속 환영한다고 해요.

### 감사
Crazyflie 프로젝트의 Bitcraze, ESP-IDF 프레임워크의 Espressif, ESP-DSP 라이브러리의 WhyEngineer에게 감사를 전해요. 저장소는 스타 2.5k, 포크 576개예요.
