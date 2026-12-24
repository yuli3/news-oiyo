---
id: trend-d5b0a25dd612d836
title: "apache/kafka"
titleKo: "Apache Kafka 저장소: 분산 이벤트 스트리밍 플랫폼 빌드·테스트 가이드"
sourceUrl: https://github.com/apache/kafka
summary: "Apache Kafka는 수천 개 기업이 데이터 파이프라인, 스트리밍 분석, 데이터 통합에 쓰는 오픈소스 분산 이벤트 스트리밍 플랫폼이에요. README는 Java 17·25와 Scala 2.13 기준의 빌드, 브로커 실행, 테스트, 코드 품질 검사, 배포 방법을 안내해요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-24
---

원문 GitHub 저장소 README를 끝까지 읽고 정리했어요.

### 소개
- Apache Kafka는 수천 개 기업이 고성능 데이터 파이프라인, 스트리밍 분석, 데이터 통합, 핵심 업무 애플리케이션에 쓰는 오픈소스 분산 이벤트 스트리밍 플랫폼이에요.
- 빌드하려면 Java가 필요해요. Java 17과 25로 빌드·테스트하고, clients와 streams 모듈은 javac `release`를 11로, 나머지는 17로 맞춰요.
- Scala는 2.13만 지원해요. 라이선스는 Apache-2.0이에요.

### 빌드와 실행
- `./gradlew jar`로 JAR를 만들고 kafka.apache.org의 퀵스타트를 따라 실행해요. 소스 JAR는 `srcJar`, 문서는 `javadoc`, `scaladoc`, `docsJar` 등으로 만들어요.
- 배포용 tarball은 `./gradlew clean releaseTarGz`로 만들고, 결과는 `core/build/distributions/`에 생겨요.
- 브랜치를 바꿀 때는 `processMessages processTestMessages`로 자동 생성 메시지 코드를 다시 만들어요.
- 브로커는 `kafka-storage.sh random-uuid`로 클러스터 ID를 만든 뒤 스토리지를 포맷하고 서버를 시작하거나, `apache/kafka:latest` Docker 이미지를 9092 포트로 띄워 실행해요.

### 테스트
- `./gradlew test`는 단위·통합 테스트를 모두 돌리고, `unitTest`, `integrationTest`로 나눠 돌릴 수 있어요. 불안정(flaky) 테스트만 돌릴 때는 `-Pkafka.test.run.flaky=true`를 붙여요.
- 코드 변경 없이 다시 돌리려면 `--rerun-tasks`, 특정 테스트를 반복하려면 셸 루프를 써요. 로그 레벨은 각 모듈의 `log4j2.yaml`에서 바꿔요.
- 테스트 재시도는 기본으로 꺼져 있고 `maxTestRetries`, `maxTestRetryFailures`로 켤 수 있어요.
- 커버리지는 `-PenableTestCoverage=true`와 `reportCoverage`로 봐요. core는 scoverage, 나머지는 JaCoCo를 쓰고, 빌드가 15~20% 정도 느려진다고 해요.

### 코드 품질과 의존성
- Checkstyle(`checkstyleMain checkstyleTest spotlessCheck`)으로 스타일을, Spotless로 import 순서를 검사해요. PR 전에는 `spotlessApply`를 돌리라고 해요.
- SpotBugs(`spotbugsMain spotbugsTest -x test`)로 정적 버그 분석을 해요.
- JMH 마이크로벤치마크 안내는 `jmh-benchmarks/README.md`에 있어요.
- `allDeps`, `allDepInsight`로 의존성을 보고, `dependencyUpdates`로 업데이트할 의존성을 찾아요.

### 기타 옵션과 IDE
- `-P` 옵션으로 `maxParallelForks`, `maxScalacThreads`(1~16), `skipSigning`, `ignoreFailures`, `scalaOptimizerMode`(기본 `inline-kafka`) 등을 조절해요.
- IntelliJ는 Gradle을 그대로 쓰고, Eclipse는 `./gradlew eclipse`로 프로젝트를 만들어요. 개발에는 JDK 17을 권해요.
- 로컬 Maven 저장소 배포는 `./gradlew -PskipSigning=true publishToMavenLocal`이고, Streams 퀵스타트 아키타입은 Gradle이 아니라 `mvn deploy`로 올려요.
- 시스템 테스트, 벤치마크용 테스트 프레임워크 Trogdor, Vagrant, 클라이언트 예제는 각 디렉터리의 README를 보라고 해요.

### 기여
- 기여는 Jira로 추적하는 패치 형태로 받고, 논의는 Apache 메일링 리스트에서 해요. 자세한 내용은 kafka.apache.org의 기여 가이드에 있어요.
