---
id: trend-c54e13e3bb71e210
title: "Unstructured-IO/unstructured"
titleKo: "Unstructured-IO/unstructured: 문서를 구조화된 데이터로 변환하는 오픈소스 ETL 도구"
sourceUrl: https://github.com/Unstructured-IO/unstructured
summary: "Unstructured는 PDF, HTML, Word 문서 등 복잡한 문서를 언어 모델에 쓸 수 있는 깨끗한 구조화 형식으로 바꾸는 오픈소스 ETL 솔루션이에요. 이미지와 텍스트 문서를 수집·전처리하는 오픈소스 컴포넌트를 제공하고, LLM을 위한 데이터 처리 흐름을 단순화하는 것을 목표로 해요. 컨테이너 실행과 PyPI 설치 등 여러 사용 방법을 안내해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-15
---

### 개요

Unstructured는 문서를 구조화된 데이터로 쉽게 변환하도록 돕는 오픈소스 ETL 솔루션이에요. 복잡한 문서를 언어 모델에 적합한 깨끗하고 구조화된 형식으로 바꾸는 것을 목표로 해요.

이 라이브러리는 이미지와 텍스트 문서를 수집하고 전처리하는 오픈소스 컴포넌트를 제공해요. PDF, HTML, Word 문서 등 여러 문서 유형을 다룰 수 있어요. 활용 사례는 LLM을 위한 데이터 처리 흐름을 단순화하고 최적화하는 데 있어요.

모듈형 함수와 커넥터가 하나의 체계를 이뤄 데이터 수집과 전처리를 단순화해요. 그래서 다양한 플랫폼에 적응하고, 비정형 데이터를 구조화된 출력으로 효율적으로 바꿀 수 있어요.

오픈소스 라이브러리는 완전히 무료이며 앞으로도 무료로 유지될 거예요. 더 높은 품질의 출력이 필요하면 최신 모델을 Transform v2 API에서 사용할 수 있어요. 이 라이브러리와 비교하면 Transform은 표 내용 정확도 2배, 생성된 내용 58% 감소, 텍스트 정확도 0.878(0.715 대비)을 보여요.

| 모델 | 표 셀 내용 | 표 셀 공간 | 조정된 CCT(텍스트 정확도) | 추가된 토큰(낮을수록 좋음) |
| --- | --- | --- | --- | --- |
| Transform(Best) | 0.866 | 0.853 | 0.878 | 0.050 |
| Unstructured OSS | 0.426 | 0.498 | 0.715 | 0.119 |

OSS는 unstructured.io/benchmarks(1,000+ pages) 기준이고, Transform Best는 SCOREBench 224 pages, Sept 2026 기준이에요.

### 빠른 시작

Unstructured 라이브러리를 사용하는 방법은 여러 가지예요. 컨테이너에서 라이브러리를 실행하거나 라이브러리를 설치할 수 있어요.

PyPI에서 설치하려면 `pip install "unstructured[all-docs]"`를 사용할 수 있어요. 추가 의존성이 필요 없는 일반 텍스트 파일, HTML, XML, JSON, 이메일은 `pip install unstructured`로 설치할 수 있어요. 다른 문서 유형을 처리하려면 `pip install "unstructured[docx,pptx]"`처럼 해당 문서에 필요한 extras를 설치할 수 있어요.

시스템에 이미 없다면 다음 시스템 의존성을 설치할 수 있어요. 파싱하는 문서 유형에 따라 모든 항목이 필요하지는 않을 수 있어요.

- `libmagic-dev`(파일 유형 감지)
- `poppler-utils`(이미지와 PDF)
- `tesseract-ocr`(이미지와 PDF, 추가 언어 지원은 `tesseract-lang` 설치)
- `libreoffice`(MS Office 문서)

pandoc은 `pypandoc-binary` Python 패키지를 통해 자동으로 포함되므로 시스템 설치가 필요 없어요. Windows 설치 방법과 다른 기능의 의존성 정보는 설치 문서에서 확인할 수 있어요.

설치 후에는 다음 코드를 실행할 수 있어요.

```python
from unstructured.partition.auto import partition

elements = partition(filename="example-docs/eml/fake-email.eml")
print("\n\n".join([str(el) for el in elements]))
```

### 컨테이너로 실행하기

Docker를 사용해 Unstructured를 실행하는 방법은 다음과 같아요. Docker가 이미 설치되어 있지 않다면 관련 안내를 먼저 확인하세요.

이 이미지는 x86_64와 Apple silicon 하드웨어를 모두 지원하도록 다중 플랫폼 이미지로 만들어져요. `docker pull`은 아키텍처에 맞는 이미지를 내려받아야 하지만, 필요하면 `--platform`(예: `--platform linux/amd64`)로 지정할 수 있어요.

main에 대한 모든 푸시마다 Docker 이미지를 만들고, 각 이미지에 해당 짧은 커밋 해시(예: `fbc7a69`)와 애플리케이션 버전(예: `0.5.5-dev1`)을 태그해요. 가장 최근 이미지에는 `latest`도 태그해요. 이를 활용하려면 이미지 저장소에서 `docker pull`을 실행하면 돼요.

```bash
docker pull downloads.unstructured.io/unstructured-io/unstructured:latest
```

이미지를 내려받은 뒤 이 이미지로 컨테이너를 만들고 셸에 들어갈 수 있어요.

```bash
# create the container
docker run -dt --name unstructured downloads.unstructured.io/unstructured-io/unstructured:latest

# this will drop you into a bash shell where the Docker image is running
docker exec -it unstructured bash
```

직접 Docker 이미지를 만들 수도 있어요. Dockerfile은 고정된 시스템 의존성 이미지(Wolfi에 Tesseract, Poppler, LibreOffice, libmagic 포함)에서 빌드되므로 로컬 빌드도 CI와 공개된 이미지와 같은 시스템 패키지를 받아요. 이 패키지를 바꾸려면 `docker/system-deps.Dockerfile`을 수정하고 `docker/README-system-deps.md`를 따르면 돼요.

```bash
make docker-build

# this will drop you into a bash shell where the Docker image is running
make docker-start-bash
```

실행 중인 컨테이너에 들어가면 Python 인터프리터 대화형 모드에서 바로 시험해 볼 수 있어요.

```bash
python3

>>> from unstructured.partition.pdf import partition_pdf
>>> elements = partition_pdf(filename="example-docs/layout-parser-paper-fast.pdf")

>>> from unstructured.partition.text import partition_text
>>> elements = partition_text(filename="example-docs/fake-text.txt")
```

### 로컬 개발 설치

프로젝트에 기여할 계획이라면 로컬에서 Unstructured를 실행하는 다음 안내를 참고하세요. 이 프로젝트는 의존성 관리에 uv를 사용하므로 먼저 설치해요.

```bash
# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```

그다음 모든 의존성(base, extras, dev, test, lint 그룹)을 설치해요.

```bash
make install
```

이 명령은 `uv sync --locked --all-extras --all-groups`를 실행해 가상환경을 만들고 모든 것을 한 번에 설치해요. 가상환경을 수동으로 만들거나 활성화할 필요가 없어요.

특정 문서 유형 extras만 설치하려면 다음처럼 실행할 수 있어요.

```bash
uv sync --extra pdf
uv sync --extra csv --extra docx
```

`pyproject.toml`에서 의존성을 바꾼 뒤 잠금 파일을 갱신하려면 `make lock`을 실행해요.

선택 사항으로 이미지와 PDF를 로컬에서 처리하려면 `uv sync --extra pdf --extra image`를 실행해요. 이미지 파일 처리에는 tesseract가 필요하고, 설치 안내는 관련 문서를 확인하세요. PDF 처리에는 tesseract와 poppler가 필요하며, `pdf2image` 문서에 여러 플랫폼에서 poppler를 설치하는 방법이 있어요.

Unstructured에 기여할 계획이라면 코드가 포맷팅과 린팅 기준을 지키도록 돕는 선택적 pre-commit 설정 파일도 제공돼요. 모든 커밋 전에 코드 변경을 자동 정리하지 않으려면 `make check`로 린팅이나 포맷팅 변경이 필요한지 확인하고 `make tidy`로 적용할 수 있어요.

선택적 pre-commit을 사용하려면 `make install`에 포함된 pre-commit 패키지로 훅을 `pre-commit install`로 설치하면 돼요. pre-commit을 사용하기로 했다면 훅은 `pre-commit uninstall`로 제거할 수도 있어요.

로컬 OS에서 개발하는 것 외에도 Docker로 개발 환경을 쓰는 헬퍼를 제공해요.

```bash
make docker-start-dev
```

이 명령은 로컬 저장소를 `/mnt/local_unstructured`에 마운트한 Docker 컨테이너를 시작해요. 이 Docker 이미지 덕분에 저장소와 의존성의 OS 호환성을 걱정하지 않고 개발할 수 있어요.

### 빠른 둘러보기

더 자세한 문서는 https://docs.unstructured.io 에서 확인할 수 있어요. 다른 제품에 대한 정보는 문서 페이지에서 볼 수 있고, SaaS API도 포함돼요.

새 사용자가 검토하면 도움이 되는 오픈소스 문서 페이지로는 Quick Start, Using the unstructured open source package, Connectors, Concepts, Integrations가 있어요.

### PDF 문서 파싱 예시

다음 예시는 Unstructured 라이브러리를 시작하는 방법을 보여줘요. 문서에서 가장 쉬운 방법은 `partition` 함수를 사용하는 거예요. `partition` 함수를 쓰면 Unstructured가 파일 유형을 감지해 해당 파일 전용 파티션 함수로 보내요. `partition` 함수를 사용할 때는 문서 유형별로 추가 의존성을 설치해야 할 수 있어요. 예를 들어 docx 의존성을 설치하려면 `pip install "unstructured[docx]"`를 실행해야 해요. 자세한 내용은 설치 가이드를 확인하세요.

```python
from unstructured.partition.auto import partition

elements = partition("example-docs/layout-parser-paper.pdf")
```

출력의 문자열 표현은 `print("\n\n".join([str(el) for el in elements]))`로 볼 수 있어요. README에는 LayoutParser 논문의 제목, 저자, 초록, 키워드가 요소 단위로 뽑혀 나온 예시 출력이 실려 있어요.

### 보안 정책과 버그 신고

보안 취약점은 저장소의 보안 정책에 따라 신고하라고 안내해요. 버그는 GitHub 이슈의 버그 리포트 템플릿으로 제보하고, `python scripts/collect_env.py`로 모은 시스템 환경 정보를 함께 붙여 달라고 해요. 회사 웹사이트, 전체 API 문서, 문서 묶음 처리용 unstructured-ingest 저장소도 더 알아볼 곳으로 소개해요.

### 분석 데이터(텔레메트리)

- Unstructured는 기본적으로 가벼운 분석 데이터를 `packages.unstructured.io/python-telemetry`로 보내요. 라이브러리를 불러올 때 한 번, 최상위 공개 partition 호출마다 한 번씩 시도해요.
- 보내는 값은 패키지 버전, 플랫폼·Python·아키텍처, 정해진 범주의 파티션 특성, 최종 요소 개수 합계 같은 것이고, 문서 내용·파일 이름·경로·자격 증명·사용자나 기기 식별자는 절대 담지 않는다고 해요.
- 끄려면 import나 partition 전에 `DO_NOT_TRACK` 또는 `SCARF_NO_ANALYTICS` 환경 변수를 비어 있지 않은 아무 값으로 설정하면 돼요. 두 변수 중 하나만 있어도 로드·실행 시 텔레메트리가 모두 꺼져요.
