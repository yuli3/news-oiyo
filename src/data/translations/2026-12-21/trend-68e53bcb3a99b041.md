---
id: trend-68e53bcb3a99b041
title: "NixOS/nixpkgs"
titleKo: "NixOS/nixpkgs: Nix 패키지 컬렉션과 NixOS"
sourceUrl: https://github.com/NixOS/nixpkgs
summary: "Nixpkgs는 Nix 패키지 관리자로 설치할 수 있는 14만 개 이상의 소프트웨어 패키지 모음이자, 순수 함수형 리눅스 배포판 NixOS를 구현하는 저장소예요. Hydra로 빌드·테스트한 결과물은 cache.nixos.org에 올라가고 기준을 통과하면 Nix 채널로 배포돼요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-21
---

### Nixpkgs 소개

Nixpkgs는 Nix 패키지 관리자로 설치할 수 있는 140,000개 이상의 소프트웨어 패키지 모음이에요. Nixpkgs는 또한 순수 함수형 리눅스 배포판인 NixOS를 구현해요.

### 매뉴얼

- NixOS 매뉴얼은 순수 함수형 리눅스 배포판을 설치하고 구성하고 유지하는 방법을 알려줘요.
- Nixpkgs 매뉴얼은 Nixpkgs에 기여하는 방법과 프로그래밍 언어별 Nix 표현식을 사용하는 방법을 다뤄요.
- Nix 패키지 관리자 매뉴얼은 Nix 표현식(프로그램)을 작성하는 방법과 Nix 명령줄 도구를 사용하는 방법을 알려줘요.

### 커뮤니티

- Discourse 포럼
- Matrix 채팅
- 공식 위키
- Discord, Telegram, IRC 등 연락 방법을 담은 커뮤니티 유지 목록

### 다른 프로젝트 저장소

Nix 관련 프로젝트의 소스는 GitHub의 NixOS 조직에 있어요. 주요 저장소는 다음과 같아요.

- Nix: 순수 함수형 패키지 관리자
- NixOps: NixOS 머신을 원격으로 배포하는 도구
- nixos-hardware: 다양한 하드웨어에 맞춰 설정을 최적화하는 NixOS 프로필
- Nix RFCs: 커뮤니티에 큰 변경을 만드는 공식 절차
- NixOS homepage: NixOS.org 웹사이트
- hydra: 지속적 통합 시스템
- NixOS Branding: NixOS 브랜딩

### 지속적 통합과 배포

Nixpkgs와 NixOS는 지속적 통합 시스템인 Hydra로 빌드되고 테스트돼요. unstable/master용 지속적 패키지 빌드와 NixOS 26.05 릴리스용 지속적 패키지 빌드가 있어요. unstable/master와 NixOS 26.05 릴리스에 대한 테스트도 있어요. Hydra로 성공적으로 빌드된 산출물은 https://cache.nixos.org/ 캐시에 게시돼요. 성공적인 빌드와 테스트 기준을 충족하면 Nixpkgs 표현식은 Nix 채널을 통해 배포돼요.

### 기여

Nixpkgs는 GitHub에서 가장 활발한 프로젝트 중 하나예요. 수천 개의 열린 이슈와 풀 리퀘스트가 많아 보일 수 있지만, 프로젝트 규모를 생각하면 이해할 만하다고 설명해요. Nixpkgs는 수만 개의 소프트웨어 빌드 방법을 설명하고 리눅스 배포판을 구현해요. 프로젝트 활동 정도는 GitHub Insights 페이지에서 확인할 수 있어요. 커뮤니티 기여는 GitHub 이슈와 풀 리퀘스트를 통해 항상 환영해요. 프로젝트에 기여하는 더 자세한 정보는 기여 페이지에서 확인할 수 있어요.

### 기부

NixOS와 관련 프로젝트의 인프라는 비영리 단체인 NixOS Foundation이 유지해요. NixOS 인프라의 지속성과 확장을 위해 이 단체에 기부를 받고 있어요. SEPA 은행 송금 또는 Open Collective를 통해 NixOS Foundation에 기부할 수 있어요.

### 라이선스

Nixpkgs는 MIT 라이선스로 배포돼요. 다만 MIT 라이선스는 Nixpkgs가 빌드한 패키지가 아니라 이 저장소의 파일(Nix 표현식, 빌드 스크립트, NixOS 모듈 등)에 적용돼요. Nixpkgs에 포함된 패치에도 적용되지 않을 수 있으며, 해당 패치가 적용되는 패키지의 파생 저작물일 수 있어요. 앞서 언급한 산출물은 모두 해당 패키지의 라이선스를 따라요.

### 저장소 정보

이 저장소의 설명은 Nix 패키지 컬렉션과 NixOS예요. 주제는 hacktoberfest, linux, nix, nixos, nixpkgs예요. 리소스는 README와 MIT 라이선스, 행동 강령, 기여, 보안 정책이에요. 
