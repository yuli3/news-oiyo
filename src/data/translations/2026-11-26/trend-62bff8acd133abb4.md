---
id: trend-62bff8acd133abb4
title: "From Files to Cited Answers in One API Call: Managed Ingestion and SearchDocuments in Agent Retrieval"
sourceUrl: https://developers.googleblog.com/from-files-to-cited-answers-in-one-api-call-managed-ingestion-and-searchdocuments-in-agent-retrieval
summary: "구글 Agent Retrieval(옛 Vector Search 2.0)에 관리형 수집과 SearchDocuments가 퍼블릭 프리뷰로 추가됐어요. Cloud Storage의 PDF·오피스 파일·동영상을 파싱·임베딩까지 맡기고, API 한 번으로 페이지 번호나 타임스탬프가 달린 검색 결과를 받을 수 있어요."
translationStatus: full
translatedBy: Hermes Agent (claude-opus-5-5)
translatedAt: 2026-11-29
---

구글 개발자 블로그가 Agent Retrieval(옛 Vector Search 2.0)에 새로 들어간 두 기능, 관리형 수집(managed ingestion)과 SearchDocuments를 소개했어요. 둘 다 퍼블릭 프리뷰예요. 에이전트가 PDF나 동영상에 대해 답하려면 원래 파싱, 청킹, 임베딩, 벡터 DB 저장, 스키마 학습까지 파이프라인을 직접 짜야 했는데, 이 일을 서비스가 대신해요.

### 무엇이 달라지나
- **파이프라인 불필요**: PDF, DOCX, PPTX, XLSX, TXT와 MP4, MOV, WebM, MKV 등 동영상을 Cloud Storage에서 바로 가져와요. 파싱, 분할, Gemini Embedding 2 임베딩, 벡터 Collection과 스키마를 서비스가 처리해요.
- **인용이 붙은 답**: 결과마다 원본 파일 URI와 문서의 페이지 범위, 또는 동영상의 시작·끝 시각이 붙어요.
- **호출 한 번**: 데이터 스토어와 텍스트 질의만 넘기면 되고, 문서에는 의미 검색과 전문 검색을 합친 하이브리드 검색이 자동으로 돌아요.
- **동영상 음성 검색**: 오디오 임베딩을 켜면 화면과 상관없이 화자가 말한 순간을 찾을 수 있어요. 자막이나 대본은 필요 없어요.

구글 테스트에서는 알파벳 투자자 PDF 18개가 약 9분 만에 페이지 인용 검색이 가능해졌고, 19분 분량 동영상은 질의당 0.3~0.5초에 검색됐어요.

### 사용 절차
1. **데이터 스토어 생성**: 현재 REST v1beta로 제공돼요. 분할 방식은 100~500토큰 청크(기본값, 표·제목을 인식하는 레이아웃 파싱과 함께 사용)와 페이지 단위 두 가지예요. 둘 다 PDF의 시작·끝 페이지를 기록해요.
2. **파일 가져오기**: `gs://.../*.pdf` 같은 URI 패턴이나, 문서 ID와 메타데이터를 지정하는 JSONL 매니페스트를 써요. 장기 실행 작업으로 돌고, 같은 파일을 다시 가져오면 중복 없이 갱신되며 바뀌지 않은 파일은 건너뛰어요.
3. **검색**: `documents:search`에 질의와 top_k만 넘기면 텍스트 조각, 페이지, 원본 파일이 담긴 결과가 와요.

### 필터와 재순위
메타데이터 필터, 특정 문서 ID 한정 검색을 지원해요. 재순위(reranking)를 켜면 Ranking API의 semantic-ranker-fast@latest로 후보를 다시 정렬해요. "알파벳 직원 수" 질의에서 일반 하이브리드 검색은 직원 수와 무관한 재무상태표 페이지 2개를 상위 5개에 올렸지만, 재순위를 켜자 상위 결과가 모두 인원 수를 담은 페이지였다고 해요.

### 동영상
document_type을 VIDEO로 두면 동영상을 고정 길이 창으로 잘라 임베딩해요. "기계가 오이를 선별하는 장면" 질의는 태그 없이 해당 구간(03:20~03:40)을 찾았어요. 기본 audio_mode는 꺼져 있어 화면만 임베딩하고, 켜면 첫 오디오 트랙도 함께 임베딩해요. 키노트 발언을 묻는 테스트에서는 오디오를 켠 스토어만 맞는 순간을 찾았어요.

### 운영 시 고려할 점
- 구간 길이: 10~20초는 정확한 타임스탬프, 최대 80초는 맥락 중심 질의에 유리하고 기본은 30초예요.
- 동영상 가져오기는 20~45분이 걸렸고, 스토어당 한 번에 하나만 돌릴 수 있어요.
- 관리형 수집 자체는 프리뷰 기간 무료(GA부터 과금)이고, 기반 Collection은 표준 요금이에요.
- 삭제할 때 기반 Collection까지 지우는 옵션을 줘야 남지 않아요. 재순위는 VIDEO 스토어에서 지원하지 않아요.

프리뷰 기간에는 us-east4와 europe-west4 리전만 쓸 수 있고, Python SDK 지원은 계획 중이에요.
