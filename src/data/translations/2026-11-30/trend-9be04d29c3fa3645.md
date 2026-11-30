---
id: trend-9be04d29c3fa3645
title: "pgvector/pgvector"
titleKo: "pgvector: Postgres에 벡터 검색을 더하는 오픈소스 확장"
sourceUrl: https://github.com/pgvector/pgvector
summary: "pgvector는 Postgres에 벡터 유사도 검색을 더하는 오픈소스 확장이에요. 벡터를 일반 데이터와 함께 저장하고 SQL로 정확·근사 최근접 검색을 하며, HNSW와 IVFFlat 인덱스를 지원해요."
translationStatus: partial
translatedBy: Claude
translatedAt: 2026-11-30
---

> README가 길어서 소개·설치·시작하기·저장·쿼리·인덱싱·다른 벡터 타입 부분까지 읽었어요. 그 뒤 섹션은 다루지 않았어요.

### pgvector란

pgvector는 Postgres용 오픈소스 벡터 유사도 검색 확장이에요. 벡터를 다른 데이터와 같은 테이블에 두고 SQL로 질의할 수 있어서, Postgres의 ACID 보장, 시점 복구(point-in-time recovery), JOIN 같은 기능을 그대로 누릴 수 있어요.

### 주요 기능

- 정확(exact) 최근접 검색과 근사(approximate) 최근접 검색
- 벡터 타입: `vector`(단정밀도), `halfvec`(반정밀도), `bit`(이진), `sparsevec`(희소)
- 거리 연산자: L2 `<->`, 음의 내적 `<#>`, 코사인 거리 `<=>`, L1 `<+>`, 해밍 `<~>`, 자카드 `<%>`(해밍·자카드는 이진 벡터용)
- 인덱스: HNSW, IVFFlat
- Linux/Mac 안내 기준 Postgres 13 이상 지원

### 설치

소스에서 빌드(Linux/Mac):

```
cd /tmp
git clone --branch v0.8.7 https://github.com/pgvector/pgvector.git
cd pgvector
make
make install # may need sudo
```

Windows는 관리자 권한의 x64 Native Tools Command Prompt에서 `nmake /F Makefile.win`으로 빌드해요. Docker 이미지(`pgvector/pgvector:pg18-trixie`)와 Homebrew, PGXN, APT, Yum/DNF, FreeBSD pkg, Alpine APK, conda-forge 패키지도 있어요. 설치 뒤에는 쓸 데이터베이스마다 확장을 켜야 하고, 업그레이드는 `ALTER EXTENSION vector UPDATE;`로 해요.

### 시작하기

```
CREATE EXTENSION vector;
CREATE TABLE items (id bigserial PRIMARY KEY, embedding vector(3));
INSERT INTO items (embedding) VALUES ('[1,2,3]'), ('[4,5,6]');
SELECT * FROM items ORDER BY embedding <-> '[3,1,2]' LIMIT 5;
```

대량 적재에는 `COPY ... WITH (FORMAT BINARY)`를 권해요. 특정 행과 가까운 이웃 찾기, 거리 이내 행 조회, 내적·코사인 유사도 계산, `AVG(embedding)` 같은 집계도 SQL로 할 수 있어요.

### 인덱싱

인덱스가 없으면 정확 검색을 하고, 근사 인덱스는 재현율(recall)을 조금 내주고 속도를 얻어요.

- HNSW: 다층 그래프 구조예요. IVFFlat보다 속도-재현율 균형이 좋지만 빌드가 느리고 메모리를 더 써요. 빈 테이블에도 만들 수 있어요. 옵션은 `m`(기본 16), `ef_construction`(기본 64), 쿼리 시 `hnsw.ef_search`(기본 40)예요.
- IVFFlat: 벡터를 여러 리스트로 나눠 쿼리와 가까운 리스트만 찾아요. 빌드가 빠르고 메모리를 덜 쓰지만 쿼리 성능은 낮아요. 데이터를 넣은 뒤 만들고, `lists`는 100만 행까지는 행 수/1000, 그 이상은 sqrt(행 수), probes는 sqrt(lists) 정도를 권해요.

```
CREATE INDEX ON items USING hnsw (embedding vector_l2_ops);
CREATE INDEX ON items USING ivfflat (embedding vector_l2_ops) WITH (lists = 100);
```

인덱스 가능한 차원은 `vector` 2,000, `halfvec` 4,000, `bit` 64,000, `sparsevec`는 0이 아닌 원소 1,000개까지예요(IVFFlat은 `sparsevec` 미지원). 필터가 있는 쿼리에는 반복 스캔(`hnsw.iterative_scan = strict_order` 또는 `relaxed_order`), 부분 인덱스, 파티셔닝을 쓸 수 있어요.

### 다른 타입

반정밀도 인덱스, 이진 벡터, 그리고 `binary_quantize`로 이진 양자화한 인덱스로 후보를 뽑은 뒤 원래 벡터로 다시 정렬(re-ranking)하는 방법도 소개해요. 희소 벡터는 `'{1:1,3:2,5:3}/5'` 같은 형식으로 넣어요.
