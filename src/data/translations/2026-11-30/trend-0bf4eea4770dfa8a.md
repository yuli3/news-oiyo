---
id: trend-0bf4eea4770dfa8a
title: "Show GN: Lancet – 인덱스 없인 rg 속도, 있으면 항상 최신으로 9~10배 빠른 코드·문서 통합 Rust CLI"
sourceUrl: https://cree1116.github.io/lancet
summary: "lancet은 AI 코딩 에이전트를 위해 rg·fd·ast-grep·cat·sed를 하나로 합친 Rust 단일 바이너리예요. 트라이그램 인덱스로 검색을 빠르게 하고, 리비전 기반 CAS 편집으로 여러 에이전트의 동시 수정 충돌을 막아요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-11-30
---

### 어떤 도구인가요

lancet은 AI 코딩 에이전트용 Rust 단일 바이너리예요. 코드를 검색·읽기·편집할 때 `rg`, `fd`, `ast-grep`, `cat`, `sed`를 이어 붙이던 과정을 하나로 합쳤어요. 모든 단계가 같은 인덱스와 같은 줄 번호 체계를 공유하고, 여러 에이전트가 동시에 편집해도 서로의 변경을 조용히 덮어쓰지 않도록 설계됐어요.

### 주요 기능

- 인덱스 기반 검색: 트라이그램 인덱스로 후보 파일을 고르고, 전체 스캔과 같은 평가기로 확인해요. 인덱싱 후 바뀐 파일은 실시간으로 스캔하고, 데몬은 필요 없어요.
- ripgrep 호환: `lancet rg`는 ripgrep 플래그를 받고 `.gitignore`, `.rgignore`, glob, `--type`을 똑같이 해석해요. `lancet fd`도 있어요.
- 구조 검색·치환: `lancet ast`는 Tree-sitter 27개 언어를 지원하고 `$$$ARGS`, 문장 메타변수를 쓸 수 있어요. `--apply` 전까지는 dry-run diff만 보여줘요.
- 정확한 읽기: 심볼, 줄 범위, PDF 페이지, 스프레드시트 셀 단위로 토큰 예산 안에서 읽어요.
- 보호된 편집: `edit`, `write`, `patch`, AST 치환은 `--rev`에 묶인 잠금 compare-and-swap을 써요. rev가 오래됐으면 `conflict`를 돌려주고 아무것도 쓰지 않아요. 심볼릭 링크, 하드 링크, 파일 모드를 보존하고, 문법 오류를 만드는 편집은 거부해요.
- 문서 지원: PDF, DOCX, PPTX, XLSX, HWP, EPUB, ZIP, TAR를 프로세스 안에서 추출하고, 압축 폭탄 방지 상한이 있어요. 검색과 읽기가 같은 추출 결과를 써서 줄 번호가 맞아요.

### 벤치마크 (프로젝트 자체 측정)

- 업데이트 유실: 에이전트 4개가 같은 파일을 읽고-고치고-쓰기를 할 때 일반 쓰기는 800건 중 600건을 잃었고, `edit --rev`는 0건이었어요.
- 호환성: ripgrep·fd 출력과 300건 중 300건 일치(167 + 133, CI에서 실행)
- 속도: 기본 auto 모드에서 Linux·LLVM 기준 ripgrep보다 약 9~10배, `--trust-index`에서는 123~335배 빨라요.
- 문서 읽기: 40건 중 40건이 검색 결과 줄에 정확히 맞았고, `rga` + `pandoc` 조합은 0건이었어요.
- 컨텍스트: 같은 조회에서 파일 전체를 읽을 때보다 5~30배 적게 써요.
- Linux v6.12 트리(파일 86,218개)에서 열어서 검증한 비율은 9.1%였어요.
- 페이지는 `sed -i`, `perl -pi`가 하드 링크·심볼릭 링크를 깨고 `0640` 모드를 잃었으며, zoekt는 편집 후 오래된 결과를 돌려줬다고 적고 있어요.

### 설치

```
curl -fsSL https://raw.githubusercontent.com/CREE1116/lancet/main/install.sh | sh
```

Homebrew(macOS/Linux), Windows, `cargo`로도 설치할 수 있어요.

### 사용 예

```
lancet index .                              # 선택: 1회 인덱싱
lancet fd --tree --dirs --max-depth 2 .
lancet refs --rank '*Service' --kind class src
lancet rg -w spin_lock src
lancet read src/scope.rs --symbol plan
lancet ast '$X.unwrap()' src --lang rs --rewrite '$X?'
lancet edit src/net.rs --old-string 'retries = 3' \
  --new-string 'retries = 5' --apply
lancet rename src/net.rs:12 old_var new_var --rev <REV> --apply
git diff | lancet patch --apply
```

Claude Code에는 `claude mcp add --transport stdio lancet -- lancet mcp --root .`로 붙일 수 있고, Cursor·Codex·Antigravity 설정은 문서에 있어요. 에이전트 스킬 디렉터리에 복사해 쓰는 공식 스킬(`skills/lancet/`)도 제공해요.

### 참고할 점

인덱스는 후보를 좁히는 역할만 해서, 정규식 검색은 ripgrep 속도, 리터럴이 없는 AST 패턴은 ast-grep 수준 속도로 돌아요. `--trust-index`는 인덱스만으로 답하므로 최근 변경을 놓칠 수 있고, 기본 auto 모드는 질의마다 최신성을 확인해요. 라이선스는 MIT OR Apache-2.0이에요.
