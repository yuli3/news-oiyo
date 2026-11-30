---
id: trend-fecc98aa76d9be6e
title: "pola-rs/polars"
titleKo: "Polars: Rust로 만든 빠른 DataFrame 분석 엔진"
sourceUrl: https://github.com/pola-rs/polars
summary: "Polars는 Rust로 만든 분석용 쿼리 엔진이에요. DataFrame API와 SQL을 섞어 쓸 수 있고, 멀티스레드·SIMD 실행, 디스크 스필, 선택적 NVIDIA GPU 가속, Apache Arrow 기반 상호운용을 지원해요."
translationStatus: full
translatedBy: Claude
translatedAt: 2026-11-30
---

### Polars란

Polars는 Rust로 작성한 분석용 쿼리 엔진이에요. 쿼리를 DataFrame API로 쓰든, SQL로 쓰든, 둘을 섞든 같은 옵티마이저와 엔진을 거쳐 실행돼요. 라이선스는 MIT예요.

### 주요 특징

- 속도: Rust 기반에 멀티스레드, 벡터화(SIMD) 실행을 해요.
- 디스크 스필: RAM보다 큰 연산은 디스크로 넘겨 처리할 수 있어요.
- 표현력 있는 API: 복잡한 쿼리를 표현식(expression)을 조합해 만들어요.
- 확장성: I/O 플러그인과 Expression 플러그인으로 직접 코드를 붙일 수 있어요.
- GPU 지원: 선택적으로 NVIDIA GPU에서 쿼리를 가속할 수 있어요.
- 상호운용: Apache Arrow 컬럼 포맷을 써서 복사 없이(zero-copy) 데이터를 주고받아요.

README는 Polars가 DataFrame과 SQL 작업 모두에서 가장 성능 좋은 쿼리 엔진 중 하나라고 하며, 결과는 pola.rs의 PDS-H 벤치마크로 안내해요. README 자체에는 구체적인 수치가 없어요.

### 예제: Lazy DataFrame API

```python
import polars as pl

df = (
    pl.scan_parquet("orders.parquet")
    .filter(pl.col("status") == "shipped")
    .group_by("customer_id")
    .agg(
        pl.col("amount").sum().alias("total"),
        pl.len().alias("n_orders"),
    )
    .sort("total", descending=True)
    .collect()
)
```

`scan_parquet`로 지연(lazy) 쿼리를 만들고 마지막 `collect()`에서 실행해요.

### 예제: SQL과 혼합

`pl.sql()`로 CTE, 윈도 함수(`RANK() OVER`), `read_parquet` 조인 같은 SQL을 그대로 쓸 수 있어요. SQL 결과에 표현식을 이어 붙이는 것도 돼요.

```python
orders = pl.scan_parquet("orders.parquet")

df = (
    pl.sql("SELECT customer_id, SUM(amount) AS total FROM orders GROUP BY customer_id")
    .filter(pl.col("total") > 1_000)
    .collect()
)
```

### 설치

Python 최신 릴리스는 이렇게 설치해요.

```
pip install polars
```

선택 의존성은 User Guide의 설치 섹션에 정리돼 있어요.

### 소스에서 Python 바인딩 빌드

1. 최신 Rust 컴파일러를 설치해요.
2. `pip install maturin`
3. `cd py-polars` 후 목적에 맞는 타깃을 골라요.
   - `make build`: 디버그 assertion 포함, 빠른 컴파일
   - `make build-debug`: 모든 심볼 포함, 큰 바이너리
   - `make build-release`: 디버그 assertion 없음, 긴 컴파일
   - `make build-nodebug-release`, `make build-debug-release`: 디버그 심볼 유무 조절
   - `make build-dist-release`: 가장 빠른 바이너리, 매우 긴 컴파일

AVX2가 없는 오래된 CPU라면 `LTS_CPU=1`을 설정해요. 2^32행이 넘는 데이터, 2011년 이전 CPU, Apple Silicon의 Rosetta에서 x86-64 Python을 쓰는 경우는 설치 가이드를 참고하라고 해요.

### 다른 언어와 확장

Python 외에 Rust(`polars` crate, docs.rs), Node.js(nodejs-polars), R(r-polars)에서도 쓸 수 있어요. 하드웨어 한계에 닿으면 클러스터로 쿼리를 확장하는 가이드도 README에서 안내해요.
