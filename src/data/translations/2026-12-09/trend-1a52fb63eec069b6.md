---
id: trend-1a52fb63eec069b6
title: "neovim/neovim"
titleKo: "Neovim: 확장성과 사용성에 집중한 Vim 포크"
sourceUrl: https://github.com/neovim/neovim
summary: "Neovim은 Vim을 과감하게 리팩터링해 유지보수를 쉽게 하고 확장성을 높이려는 프로젝트예요. 여러 언어로 API를 쓸 수 있고, 내장 터미널·비동기 작업을 지원하며 대부분의 Vim 플러그인과 호환돼요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-12-09
---
GitHub 저장소 README 전체를 읽고 정리했어요.

### 목표

Neovim은 "Vim을 공격적으로 리팩터링"하는 프로젝트예요. README가 밝힌 목표는 네 가지예요.

- 유지보수를 단순하게 하고 기여를 장려해요.
- 작업을 여러 개발자에게 나눠요.
- 코어를 고치지 않고도 고급 UI를 만들 수 있게 해요.
- 확장성을 최대로 높여요.

### 주요 기능

- 현대적인 GUI 지원
- C/C++, C#, Clojure, D, Elixir, Go, Haskell, Java/Kotlin, JavaScript/Node.js, Julia, Lisp, Lua, Perl, Python, Racket, Ruby, Rust 등 여러 언어에서 쓰는 API
- 내장된, 스크립트로 다룰 수 있는 터미널 에뮬레이터
- 비동기 작업 제어
- 여러 편집기 인스턴스 사이의 데이터 공유(shada)
- XDG 기본 디렉터리 지원
- Ruby·Python 플러그인을 포함한 대부분의 Vim 플러그인과 호환

전체 목록은 `:help nvim-features`, 최신 버전 변경 사항은 `:help news`에서 볼 수 있어요.

### 설치

Windows, macOS, Linux용 빌드는 Releases 페이지에 있고, Homebrew, Debian, Ubuntu, Fedora, Arch Linux, Void Linux, Gentoo 등 패키지 관리자로도 설치할 수 있어요.

소스에서 빌드할 때는 CMake 기반이지만 편의용 Makefile이 있어요. 의존성을 설치한 뒤 `make CMAKE_BUILD_TYPE=RelWithDebInfo`와 `sudo make install`을 실행하면 돼요. 설치 위치를 바꾸려면 `CMAKE_INSTALL_PREFIX`를 지정해요. 빌드를 살펴볼 때는 `cmake --build build --target help`, `build/CMakeCache.txt`, `build/compile_commands.json`이 도움이 된다고 해요.

Vim에서 옮겨 오는 방법은 `:help nvim-from-vim`에 있어요.

### 프로젝트 구조

`src/nvim/` 아래에 API, Vimscript, 이벤트 루프, Lua, msgpack RPC, 저수준 플랫폼 코드, 내장 TUI 등 하위 시스템이 나뉘어 있고, `runtime/`에는 플러그인과 문서, `test/`에는 테스트가 있어요.

### 라이선스와 규모

특정 커밋(b17d96) 이후 기여분은 Apache 2.0 라이선스이고, Vim에서 가져온 코드(vim-patch 표시)는 예외예요. 읽은 시점 기준 별 10.4만 개, 포크 7.4천 개, 커밋 38,973개예요.
