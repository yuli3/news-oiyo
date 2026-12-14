---
id: trend-fe11f74bb26a1ee0
title: "오픈 웨이트 모델을 위한 결정론적 BitTorrent 인포해시"
titleKo: "오픈 웨이트 모델을 위한 결정론적 BitTorrent 인포해시"
sourceUrl: https://github.com/pirateface/pirateface_cli/blob/main/docs/PACKING_SPEC.md
summary: "이 표준은 같은 모델 폴더에서 독립적인 도구들이 동일한 토렌트를 만들도록 인포해시를 결정론적으로 고정해요. 파일 순서, 조각 크기, 패딩, v2 머클 루트, info 사전의 여섯 키와 해시 방식을 규정해요. 참조 하이브리드 빌더와 바이트 단위로 같은 info 사전을 만드는 것이 목표예요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-14
---

문서 첫머리는 `uv tool install pirateface`로 설치하고 `pirateface seed --budget 10GiB`로 시딩해 오픈 웨이트 모델을 무료로 유지하는 데 도와 달라고 권해요.

### 개요
이 표준은 같은 모델 폴더에서 독립적인 도구들이 같은 토렌트를 만들도록 해요. 토렌트는 info 사전의 해시인 인포해시로 식별돼요. BEP 47(패딩 파일)과 BEP 52(BitTorrent v2)는 info 안의 선택 여지를 남기고, 도구마다 조각 크기, 파일 순서, 패드 파일 이름, 배치가 달라질 수 있어요. 그래서 규정을 지키는 두 도구도 같은 폴더를 다른 인포해시로 묶을 수 있어요. 한 인포해시의 피어들은 다른 인포해시의 피어들을 찾지 못해서 스웜이 나뉘고 각 절반에는 시더가 더 적어요.

이 표준은 그런 선택을 고정해요.
- 레이아웃: 파일 하나여도 항상 다중 파일 하이브리드 토렌트(v1 + v2)를 써요.
- 파일 순서: 경로는 원시 UTF-8 바이트 기준으로 구성 요소 하나씩 정렬해요.
- 조각 크기: 전체 크기만으로 계산하며 256 KiB에서 256 MiB까지예요.
- 패딩: 파일이 둘 이상이면 BEP 47 제로 패딩으로 모든 파일이 조각 경계에서 끝나게 해요.
- v2 해시: 비어 있지 않은 각 파일에 16 KiB 블록으로 만든 BEP 52 머클 루트를 붙여요.
- info 사전: 정확히 여섯 키를 가지며 SHA-1(v1, btih)과 SHA-256(v2, btmh)로 각각 한 번 해시해요.

적합성 목표는 info 사전이 참조 하이브리드 빌더(seed/hybrid.py @ e1c7dcc)의 출력과 바이트 단위로 같아야 하는 거예요.

### 1. Bencoding, info 키, 인포해시
이 절은 info를 바이트로 바꾸고 해시하는 방법을 고정해요. 두 인포해시 모두 그 정확한 바이트를 대상으로 하므로 어떤 변경도 다른 토렌트를 만들어요.

정규 bencoding은 다음과 같아요.
- 정수: i<decimal>e이며 앞자리 0을 쓰지 않아요(예: i2e).
- 바이트 문자열: <length>:<bytes>이고 텍스트는 UTF-8로 인코딩해요.
- 리스트: l<item>...e.
- 사전: d<key><value>...e이며 키는 원시 UTF-8 바이트 기준 사전순으로 정렬해요.

info에는 항상 정렬된 순서로 정확히 여섯 키가 있어요.
- file tree: v2 파일 목록과 머클 루트를 담아요(5절).
- files: 패드 파일을 포함한 v1 파일 목록을 담아요(5절).
- meta version: 2(1절).
- name: 루트 폴더 이름(2절).
- piece length: 바이트 단위 조각 크기(4절).
- pieces: v1 SHA-1 조각 다이제스트(5절).

인포해시는 bencode(info)만으로 계산해요.
- v1(btih): SHA-1(bencode(info))이며 40자리 소문자 16진수예요.
- v2(btmh): SHA-256(bencode(info))이며 64자리 소문자 16진수이고, magnet URI는 urn:btmh:1220<v2>를 써요.

info 밖의 필드(announce, announce-list, piece layers, url-list)는 두 인포해시에 영향을 주지 않아요.

### 2. 루트 이름과 다중 파일 레이아웃
이 절은 루트 이름과 토렌트 형태를 고정해요. 둘 다 info 안에 있으므로 어느 쪽을 바꿔도 두 인포해시가 모두 바뀌어요.

info.name은 폴더나 저장소의 베이스 이름이에요. author/model이면 model을 쓰고 author--model은 쓰지 않아요.

하이브리드 토렌트(meta version: 2)는 파일이 하나여도 항상 다중 파일 레이아웃(files + file tree)을 쓰고 루트 길이는 쓰지 않아요.

### 3. 파일 선택과 정렬 순서
파일 선택은 흐름에 따라 달라요.
- 스테이징(package.stage: pf submit, unlisted pf seed)은 정규식 (^|/)(\.|__pycache__/|id_rsa)|\.(pem|key|incomplete|lock|part)$와 일치하는 POSIX 상대 경로를 제외해요. 그래서 점 파일과 .gitattributes, .git/, .pad/ 같은 점 디렉터리가 빠져요.
- 비스테이징(hybrid.files_under)은 점 파일을 포함한 모든 파일을 포함하고 최상위 .pad 디렉터리만 제외해요.
- 작업 임대(pf work)는 사이트 임대의 정확한 파일 목록을 묶어요. 목록에 .gitattributes 같은 점 파일이 있으면 포함해요.

경로 규칙은 다음과 같아요.
- 경로는 UTF-8 구성 요소 목록으로 나눈 상대 POSIX 경로예요(예: ["subdir", "file.gguf"]).
- 빈 디렉터리는 생략해요.
- 심볼릭 링크는 일반 파일로 따라가며 "attr": "l"은 쓰지 않아요.
- 파일이 없는 폴더는 유효하지 않아요.

정렬 키는 구성 요소별 바이트 단위 UTF-8([s.encode() for s in parts])이고, 합친 문자열 순서가 아니에요. 예를 들어 a/b([b"a", b"b"])는 a.txt([b"a.txt"])보다 앞서요. 전체 문자열 정렬에서는 .(0x2E)가 /(0x2F)보다 작아서 순서가 뒤집혀요.

### 4. 조각 길이
이 절은 전체 크기만으로 조각 크기를 정해요. 조각 크기는 모든 v1 조각의 시작 위치와 각 파일이 받는 패딩 양을 정하므로, 다른 크기를 고르는 두 도구는 인포해시를 공유하지 못해요.

total_size는 실제(패딩 전) 파일 크기의 합이며 src/pirateface/seed/hybrid.py 기준이에요. BLOCK은 16384이고, MIN_EXP, MAX_EXP, TARGET_PIECES, MAX_PIECES는 각각 18, 26, 2000, 57_000이에요. 조각 길이는 다음 규칙으로 계산해요.

- exp를 MIN_EXP로 두고, exp가 MAX_EXP보다 작고 total_size / (1 << exp)가 TARGET_PIECES보다 크면 exp를 1 늘려요.
- 그다음 total_size / (1 << exp)가 MAX_PIECES보다 크고 exp가 MAX_EXP + 2보다 작으면 exp를 1 늘려요.
- 마지막으로 1 << exp를 돌려줘요.

조각 길이와 전체 바이트 범위, 이진 최대값은 다음과 같아요.
- 256 KiB(2^18): 0 .. 524,288,000, 이진 최대 500 MiB
- 512 KiB(2^19): 524,288,001 .. 1,048,576,000, 이진 최대 1,000 MiB
- 1 MiB(2^20): 1,048,576,001 .. 2,097,152,000, 이진 최대 2,000 MiB
- 2 MiB(2^21): 2,097,152,001 .. 4,194,304,000, 이진 최대 4,000 MiB
- 4 MiB(2^22): 4,194,304,001 .. 8,388,608,000, 이진 최대 8,000 MiB
- 8 MiB(2^23): 8,388,608,001 .. 16,777,216,000, 이진 최대 16,000 MiB
- 16 MiB(2^24): 16,777,216,001 .. 33,554,432,000, 이진 최대 32,000 MiB
- 32 MiB(2^25): 33,554,432,001 .. 67,108,864,000, 이진 최대 62.5 GiB
- 64 MiB(2^26): 67,108,864,001 .. 3,825,205,248,000, 이진 최대 3,562.5 GiB
- 128 MiB(2^27): 3,825,205,248,001 .. 7,650,410,496,000, 이진 최대 7,125 GiB
- 256 MiB(2^28): 7,650,410,496,001 .. 상한 없음

### 5. BEP 47 패딩과 BEP 52 머클 트리
이 절은 파일 내용이 해시가 되는 방식을 고정해요. v1은 모든 파일을 패딩한 하나의 스트림을 해시하고, v2는 각 파일을 따로 해시해요. 이 값들은 info 안에 있으므로 의견이 다르면 두 인포해시가 모두 바뀌어요.

여기서 plen은 4절의 조각 길이이고 size는 실제 파일 크기(바이트)예요.

files와 file tree는 다음과 같아요.
- files의 실제 파일은 {"length": size, "path": parts}이고 pieces 루트는 갖지 않아요.
- file tree의 실제 파일은 parts를 따라 중첩된 사전으로 만들고 마지막에 키가 ""인 잎을 두어요. size > 0이면 {"length": size, "pieces root": <32바이트 원시 SHA-256>}이고, size == 0이면 {"length": 0}이며 pieces root는 없어요.
- 패드 파일은 files에만 {"attr": "p", "length": pad, "path": ...}로 있고 file tree에는 절대 없어요.

BEP 47 패딩(v1 조각)은 len(real_files) > 1일 때만 적용해요. 단일 파일 토렌트는 패드 항목을 내지 않고 마지막 v1 청크를 실제 길이로 해시해요.

적용할 때는 모든 실제 파일(마지막 포함)에 대해 pad = (-size) % plen을 계산해요. pad > 0이면 v1 스트림 끝에 pad개의 0 바이트를 붙이고, files에서 그 파일 바로 뒤에 패드 항목을 붙여요.

pieces는 정렬 순서의 (파일 + 패드) 스트림에서 각 plen 바이트 청크의 20바이트 SHA-1 다이제스트를 이어 붙인 것이에요.

패드 경로 관례는 files가 info 안에 있으므로 pieces와 file tree가 같아도 두 인포해시를 바꿔요. 실제 토렌트에는 두 관례가 있어요.
- 인덱싱(hybrid.py): [".pad", f"{n}-{pad}"]이고 n은 1에서 시작해요.
- 베어(BEP 47 / libtorrent create_torrent): [".pad", f"{pad}"]예요.

기존 인포해시를 재현하려면 원래 관례를 맞춰야 해요.

BEP 52 v2 머클 트리의 구성 요소는 다음과 같아요.
- 잎: 파일의 각 16 KiB(BLOCK = 16384) 블록을 SHA-256(block)으로 해시해요. 마지막 블록은 더 짧을 수 있어요.
- merkle(nodes, pad): 노드를 pad로 다음 2의 거듭제곱까지 채운 뒤 인접한 쌍을 SHA-256(left || right)로 해시해 32바이트 루트까지 가요.
- 상수: per_piece = plen // 16384, ZERO = bytes(32)(32개의 0 바이트), piece_pad = merkle([ZERO] * per_piece, ZERO)예요.

파일 크기에 따라 저장하는 값은 다음과 같아요.
- size == 0: pieces root는 생략하고 바깥 piece layers[pieces_root]도 생략해요.
- 0 < size <= plen: merkle(leaves, ZERO)를 쓰고 바깥 piece layers는 생략해요.
- size > plen: merkle(piece_roots, piece_pad)를 쓰고 바깥 piece layers에는 b"".join(piece_roots)를 넣어요.

size > plen일 때 piece_roots는 조각마다 루트 하나를 가져요. 완전한 조각은 merkle(piece_leaves, ZERO)이고, 마지막 부분 조각은 잎을 ZERO로 per_piece까지 채운 뒤 해시해요.

piece layers는 info 밖에 있고 값은 패딩하지 않으며 원시 32바이트 루트를 키로 써요.

### 6. 실제 테스트 벡터
https://api.pirateface.co/api/torrents/<v1>.torrent에서 .torrent를 받아 확인할 수 있어요. 이때 User-Agent는 pirateface/0.2.50이에요.

- 저장소 DeepNarra/Paham @ 3e22aa0741b856d64e3276538d9822e8550a5c16, 이름 Paham, 파일/패드 9 / 9개의 베어 .pad/<len>, total_size 21,118,717, 조각 길이 262,144(256 KiB, 88 pcs), v1(btih)/v2(btmh)는 c7675652631519ca0ef73ae9b76d459ef8edc9a9 / b6f5d19e7cc1838941b37126347519651e062cc0e8cfa065bd1e6f4b82be6caf예요.
- 저장소 unsloth/Qwen4-35B-A3B-GGUF @ 3ef64303abd0e81681d257437fc35d1ab0d49519, 이름 Qwen4-35B-A3B-GGUF, 파일/패드 61 / 61개의 인덱싱된 .pad/<n>-<len>, total_size 992,164,357,110, 조각 길이 67,108,864(64 MiB, 14,811 pcs), v1(btih)/v2(btmh)는 235f158a6f230d3447e7b7563e952997c712fccb / 9c770b7552f2467ec226a9ed9322bb1ef2cd80ca50268a5377634e11ef8bd4b9예요.

오프라인 검증에서는 루트 이름 golden 아래 a/b = b"x" * 16385와 a.txt = b"hello"를 묶으면 442바이트의 정규 info가 만들어지고, 아래 btih와 btmh가 확인돼요.

- btih는 d43217e5af66216a8e48ce8c10d05fd9d2aa1909예요.
- btmh는 d32a8c1e6387e894af6f1edea849b007500cd690e549a847f52abc1355b2df98이에요.

pirateface.co에서 모델을 둘러보거나, pirateface seed --budget 10GiB로 오픈 웨이트 모델을 무료로 유지하는 데 도움을 줄 수 있어요.
