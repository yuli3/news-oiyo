---
id: trend-ac00a1121d9d61d3
title: "darktable-org/darktable"
titleKo: "darktable: 오픈소스 사진 워크플로·RAW 현상 프로그램"
sourceUrl: https://github.com/darktable-org/darktable
summary: "darktable은 라이트테이블과 다크룸을 갖춘 오픈소스 사진 워크플로·비파괴 RAW 현상 프로그램이에요. 리눅스·BSD·윈도우·애플 실리콘 맥을 지원하고 최신 안정판은 5.6.2예요. 객체 마스크·노이즈 제거 같은 AI 기능은 선택 사항이며 라이선스는 GPL-3.0이에요."
translationStatus: full
translatedBy: "Claude"
translatedAt: 2026-12-23
---
GitHub 저장소 페이지와 README 전문을 읽고 정리했어요.

### darktable은 어떤 프로그램인가요
- 오픈소스 사진 워크플로 프로그램이자 비파괴 RAW 현상기예요.
- 확대·축소가 되는 라이브러리 화면인 라이트테이블과 편집 화면인 다크룸을 제공해요. RAW 파일을 데이터베이스로 관리하고 현상·보정한 뒤 로컬이나 원격 저장소로 내보내요.
- README는 Adobe Lightroom의 무료 대체품을 목표로 하지 않는다고 분명히 해요.

### 지원 환경과 사양
- 리눅스, FreeBSD, NetBSD, OpenBSD, 윈도우 10 이상, macOS 15 이상의 애플 실리콘 맥을 지원해요. 주 개발 플랫폼인 리눅스를 권장해요.
- 메모리는 최소 4GB, 권장 8GB예요. GPU는 선택이지만 강력히 권장하며, OpenCL 1.2를 지원하는 Nvidia 카드가 추천돼요.
- 라즈베리 파이에서도 돌아가지만 노이즈 제거나 리퀴파이 같은 무거운 모듈은 느려요.

### AI 기능(선택)
- 객체 마스크, 노이즈 제거, 업스케일이 있어요. 기본으로 꺼져 있고 환경설정에서 켜야 하며, 빌드할 때 AI 옵션을 켜야 해요.
- CPU 추론은 기본 포함이고, GPU 가속은 ONNX Runtime GPU 빌드를 따로 설치해야 해요. 실패하면 CPU로 돌아가요.

### 설치
- 최신 안정판은 5.6.2이며 윈도우, 애플 실리콘 macOS, 리눅스 AppImage, Flatpak, 배포판 패키지로 제공돼요.
- 업그레이드하면 데이터베이스 형식이 바뀔 수 있어 이전 버전과 호환되지 않을 수 있지만, darktable이 기존 데이터베이스를 자동으로 백업해요.
- Lua 스크립트로 HDR 병합, 파노라마, 포커스 스태킹 같은 기능을 더할 수 있어요.

### 빌드와 라이선스
- 리눅스·macOS에서는 `build.sh`로 쉽게 빌드할 수 있어요. master 브랜치는 불안정해 데이터베이스나 XMP 파일이 손상될 수 있으니 먼저 백업하라고 권해요.
- 라이선스는 GPL-3.0이고, 페이지 기준 스타 약 1.36만 개예요.
