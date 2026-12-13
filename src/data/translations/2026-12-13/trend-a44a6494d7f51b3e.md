---
id: trend-a44a6494d7f51b3e
title: "hrydgard/ppsspp"
titleKo: "PPSSPP: 빠르고 이식성 좋은 PSP 에뮬레이터, 2.0 새 기능"
sourceUrl: https://github.com/hrydgard/ppsspp
summary: "PPSSPP는 Henrik Rydgård가 만든 오픈소스 PSP 에뮬레이터예요. README의 2.0 새 기능 목록은 PSP 펌웨어 설치·XMB 부팅, 영상·오디오 재구성, 애드혹 멀티플레이 개선, 모든 JIT의 IR 전환, iOS·Mac Metal 백엔드 등을 담고 있어요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-14
---

### PPSSPP는 무엇인가요
- 빠르고 이식성 좋은 PSP 에뮬레이터예요. Henrik Rydgård가 만들었고 많은 기여자가 코드를 보탰어요(Credits 화면 참고).
- 2012년 11월 GPL 2.0(이후 버전 포함)으로 처음 공개됐어요.
- BIOS 파일 없이 돌아가는 "HLE" 에뮬레이터이고, 기본 설정은 호환성과 속도의 균형을 맞춰요.
- 기여 안내(Introduction to development)에는 새 AI 정책도 들어 있어요. 빌드 방법은 위키, 문서는 공식 사이트, Android·Windows·Mac 개발 빌드는 /devbuilds 페이지, 게임 호환성은 커뮤니티 보고 페이지에서 볼 수 있어요.

### 2.0에서 새로 끝까지 할 수 있게 된 게임
- NFL Street 3, Go!Edit, God Eater 2(v1.4), TOEIC Test Portable, Resistance: Retribution, Race Driver 2006, Tales of the World: Radiant Mythology 2, Metal Gear Solid: Peace Walker, Spider-Man 3, NHL 07 등의 멈춤·충돌·검은 화면 문제가 고쳐졌어요.
- Killzone: Liberation의 Chapter 5 DLC가 공식 다운로드에서 바로 설치하면 작동하고, Utawarerumono와 Clannad의 중국어 팬 번역판도 실행돼요.

### PSP 펌웨어 지원
- 게임 디스크의 업데이트 파일이나 업데이터 EBOOT.PBP에서 PSP 펌웨어를 설치할 수 있어요. 설정을 켜면 게임 실행 때 자동으로 설치돼요.
- 펌웨어가 있으면 모든 펌웨어 버전에서 XMB(PSP 메인 메뉴)를 부팅할 수 있어요. 글꼴도 펌웨어에서 가져와 렌더링이 나아져요.
- PKG 형식 게임 업데이트를 그냥 열어서 설치할 수 있어 ISO를 패치할 필요가 없어요.
- PS1 게임을 펌웨어 자체의 PS1 에뮬레이터(POPS)로 돌릴 수 있어요. PSN EBOOT와 디스크 이미지(cue/bin, CHD 등) 모두 되고, PSP의 Media Engine을 새로 에뮬레이션해요.
- XMB에서 UMD Video·UMD-PG·UMD Music 재생, 세이브 데이터 유틸리티, 카메라 등이 작동해요. ARK-5 커스텀 펌웨어의 XMB 메뉴와 ISO 로더도 돌아가요. 펌웨어 설치도 훨씬 빨라졌어요.

### 영상·오디오
- 영상 재생을 새로 만들었어요. sceMpeg와 sceMp4가 새 sceVideocodec 구현 위에서 게임·펌웨어 자체 코드를 돌려 Silent Hill Origins, Mega Man Powered Up 등 여러 게임의 영상 문제가 풀렸어요.
- sceAudio가 실제 하드웨어 버퍼링을 모델링해 Dirt 2와 F1 2009의 FMV 지직거림이 사라졌어요. MP3 스트리밍도 다시 만들었어요.
- "Force real clock sync"는 "Low-latency CPU timing"으로 바뀌어, CPU 코어를 계속 돌리지 않으면서 오디오·네트워크 지연을 낮춰요.

### 멀티플레이
- 애드혹 에뮬레이션을 실제 PSP 두 대로 한 새 테스트에 맞춰 다시 만들어 NBA 2K13, Lumines 등이 해결됐어요.
- TCP 연결에 문제가 있는 사용자를 위한 UDP(ENet) 릴레이 모드가 생겼고, 내장 애드혹 서버에 릴레이 서버가 들어갔어요.
- 인프라 네트워킹(소켓, DNS, 액세스 포인트)이 PSP 네트워크 스택처럼 동작해요.

### CPU·그래픽
- VFPU 내적과 특수 함수(sin, cos, exp 등)가 모든 CPU 백엔드에서 PSP와 비트 단위로 같아졌어요.
- 모든 JIT가 IR 기반이 됐어요. 기존 x86-64·ARM64·ARM32 JIT는 제거됐고, 컴파일이 빨라져 느린 기기의 끊김이 줄었어요. 새 퍼저가 백엔드 간 차이를 찾아 많은 버그를 고쳤어요.
- 정점 변환·뷰포트·컬링 파이프라인을 PSP처럼 다시 만들어 Crisis Core, Final Fantasy Type-0 등 여러 게임의 그래픽 문제가 풀렸어요.
- 소프트웨어 렌더러는 PSP GPU와 거의 비트 단위로 같아졌고, ARM의 무거운 게임에서 거의 두 배 빨라졌어요. 하드웨어 테셀레이션·하드웨어 스키닝은 제거됐어요.

### 화면과 플랫폼
- 모서리를 둥글린 새 디자인, 하위 페이지로 나눈 설정과 개선된 검색, XMB 스타일 목록 보기(기본값)가 들어갔어요. 세이브 스테이트는 백그라운드 스레드에서 저장·불러오기 돼요.
- 새 언어로 크메르어와 노르웨이어(뉘노르스크)가 추가됐어요.
- Windows는 Vulkan 기본값이 테두리 없는 전체 화면이 돼 Auto HDR이 작동해요. Android는 오디오에 Oboe(AAudio)를 쓰고 Android 17을 지원해요. Linux는 SDL3로 옮겼고 Qt 프런트엔드는 제거됐어요.
- iOS·Mac에는 새 네이티브 Metal 백엔드가 생겼고, iOS에서는 OpenGL과 MoltenVK가 빠졌어요. 최소 버전은 iOS 15, macOS 12예요.
- Quest VR은 Vulkan으로 돌아가요. 독립 실행형 Nintendo Switch 빌드도 돌아왔어요.

### 기타
- 코드 리뷰와 퍼징으로 찾은 보안·안정성 수정이 많이 들어갔어요. 충돌 화면에서 리포트 서버로 충돌을 보고할 수 있어요.
- FFmpeg를 소스에서 함께 빌드해 실행 파일이 약 2MB 작아졌어요.
