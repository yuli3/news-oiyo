---
id: trend-85a0ae3f308bd04f
title: "dortania/OpenCore-Legacy-Patcher"
titleKo: "OpenCore Legacy Patcher: 애플 지원이 끝난 옛 맥에 최신 macOS를 올려 주는 도구"
sourceUrl: https://github.com/dortania/OpenCore-Legacy-Patcher
summary: "Dortania의 OpenCore Legacy Patcher는 OpenCorePkg와 Lilu를 바탕으로, 애플이 지원을 끊은 2007년식 맥에도 Big Sur 이후 macOS를 설치·사용하게 해 주는 파이썬 프로젝트예요. OTA 업데이트, 구형 Wi-Fi·GPU 가속 등을 살려 줘요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-27
---
### 어떤 프로젝트인가요

OpenCore Legacy Patcher는 Acidanthera가 만든 부트로더 OpenCorePkg와 커널 확장 Lilu를 중심으로 돌아가는 파이썬 프로젝트예요. 공식 지원 맥이든 아니든 macOS를 실행하고 숨은 기능을 풀어 주는 게 목적이에요. 가장 큰 목표는 애플이 더는 지원하지 않는 맥에 새 숨을 불어넣는 것으로, 2007년에 나온 오래된 기기에서도 macOS Big Sur 이후 버전을 설치해 쓸 수 있게 해 줘요.

### 눈에 띄는 기능

- macOS Big Sur, Monterey, Ventura, Sonoma, Sequoia 지원
- 애플 방식 그대로의 무선(OTA) 시스템 업데이트
- 펜린(Penryn) 이후 맥 지원
- BCM943224 이후 무선 칩셋에서 WPA Wi-Fi와 개인용 핫스팟 완전 지원
- 시스템 무결성 보호(SIP), FileVault 2, .im4m 보안 부팅과 볼팅
- 원래 지원하지 않는 OS에서도 복구 모드, 안전 모드, 단일 사용자 모드 부팅
- 공식 지원 맥에서도 Sidecar, AirPlay to Mac 같은 기능 활성화
- 애플 제품이 아닌 SATA·NVMe 저장장치의 전원 관리 개선
- APFS ROM 패치 같은 펌웨어 수정이 전혀 필요 없음
- Metal을 지원하는 GPU와 지원하지 않는 GPU 모두 그래픽 가속

### 주의할 점

- 새로 설치하거나 업그레이드하는 경우만 지원해요. Patched Sur나 bigmac 같은 다른 패처로 이미 패치한 Big Sur는 APFS 스냅숏과 SIP 때문에 파일 무결성이 깨져 쓸 수 없어요. 대신 이 패처로 macOS를 다시 설치하면 기존 데이터는 유지할 수 있어요.
- 현재 공식 지원 범위는 macOS Big Sur부터 Tahoe 설치까지예요. 그보다 오래된 OS에서도 OpenCore가 동작할 수는 있지만 Dortania가 지원하지는 않아요. Mojave와 Catalina에는 dosdude1의 패처를 추천해요.

### 시작하기와 지원

사용법은 프로젝트의 상세 가이드에 정리돼 있어요. 프로젝트는 있는 그대로 제공되며 문제 해결을 보장하지 않아요. 대신 사용자와 개발자가 모인 커뮤니티 디스코드 서버(OpenCore Patcher Paradise)에서 도움을 받을 수 있어요. 커뮤니티가 운영하는 곳이니 서로 존중해 달라고 당부하고, 다른 사람이 문제를 함께 봐 줄 수 있도록 OpenCore 디버깅 문서를 보고 필요한 정보를 모아 오라고 안내해요. 소스에서 직접 빌드해 실행하는 방법도 별도 문서로 있어요.

### 만든 사람들

OpenCorePkg와 핵심 확장·도구를 만든 Acidanthera, 주 공동 저자 DhinakG와 Khronokernel, iMac Metal GPU 업그레이드 패치를 만든 Ausdauersportler, 문제 해결과 패치 작성을 끝없이 도운 vit9696이 먼저 언급돼요. EduCovas는 macOS Tahoe 패치와 오래된 엔비디아·AMD·인텔 GPU용 Metal·비Metal 패치, 2007~2017년 모델의 구형 Wi-Fi 복구, 2016~2017년 모델의 T1 칩(Touch ID·Apple Pay) 복구 패치 등을 맡았어요. 그 밖에 ASentientHedgehog, ASentientBot, Mac Pro 패치의 cdf, 원래 GUI를 만든 dosdude1 등 많은 기여자가 이름을 올렸어요.
