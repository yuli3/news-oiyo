---
id: trend-5b77a73a2fcf1b94
title: "The Anthropic and OpenAI SDKs blew up my Go binary size by 75 MB"
titleKo: "Anthropic과 OpenAI SDK 때문에 Go 바이너리가 75MB 커졌어요"
sourceUrl: https://jo3-l.dev/posts/chonky-sdk
summary: "작은 Go 프로젝트의 바이너리가 100MB를 넘었는데 그중 약 75MB가 Anthropic과 OpenAI SDK 때문이었어요. html/template의 리플렉션이 죽은 코드 제거를 막았고, 유니언 타입을 init에서 등록하는 SDK 설계도 원인이었어요. 저자는 SDK를 빼고 약 100줄의 직접 API 호출로 바꿔 바이너리를 4분의 1로 줄였어요."
translationStatus: full
translatedBy: "Hermes 초안 + Claude 검수"
translatedAt: 2026-12-16
---

### 배경
- 저자 Joseph Liu는 LLM API를 호출하는 작은 Go 프로젝트를 만들다가 컴파일된 바이너리가 100MB를 넘는 걸 발견했어요. 그중 약 75MB가 Anthropic과 OpenAI SDK에서 왔어요.
- 두 SDK를 모두 빼고 약 100줄짜리 직접 API 호출 코드로 바꾸자 빌드와 설치가 훨씬 빨라지고 바이너리는 4배 작아졌다고 해요.

### SDK 규모에 대한 불만
- Anthropic SDK는 빌드하는 데 2GB가 필요하다는 GitHub 이슈가 있고, 루트 디렉터리에 파일이 너무 많아 README까지 스크롤하는 데 한참 걸린다고 해요. OpenAI SDK도 비슷하다고 해요.

### 공정하게 말하자면
- 이 프로젝트는 스트리밍이나 베타 기능 없이 기본 호출만 썼어요. 기능을 많이 쓰는 사람에게는 SDK 크기가 정당화될 수 있고, 두 라이브러리 모두 API 명세에서 자동 생성한 코드가 많다는 점도 인정해요. AWS Go SDK도 크지만 기본 기능만 쓸 때는 훨씬 적게 끌어온다고 해요.

### 원인 1: 리플렉션과 죽은 코드 제거
- Go 링커는 프로젝트 어디에서든 `reflect.Value.MethodByName`처럼 이름이 정적으로 정해지지 않은 리플렉션을 쓰면, 보수적으로 내보낸(exported) 메서드를 모두 남겨요. 문서화된 알려진 한계예요.
- 프로젝트가 `reflect`를 직접 쓰지는 않았지만, 정적 사이트 부분에서 리플렉션에 기대는 표준 라이브러리 `html/template`을 썼어요. 그래서 `openai.Client`와 `anthropic.Client`의 서비스 메서드 약 500개가 하나만 필요한데도 전부 바이너리에 남았어요.
- `html/template`을 잠시 빼 보니 Anthropic SDK 몫은 25MB에서 8MB로, OpenAI SDK 몫은 51MB에서 25MB로 줄었어요. 그래도 남은 약 12MB와 29MB는 SDK 설계 탓이라고 봐요.

### 원인 2: 유니언 타입과 init 함수
- OpenAI SDK는 일부 요청 파라미터를 판별자 태그가 붙은 유니언 형태 구조체로 정의하고, 각 유니언의 변형을 패키지 로드 시 실행되는 `init` 함수에서 등록해요.
```go
func init() {
    apijson.RegisterUnion[AudioVoiceNewParams]("type",
        apijson.Discriminator[AudioVoiceNewParamsBodyAudioSample]("audio_sample"),
        apijson.Discriminator[AudioVoiceNewParamsBodyPrompt]("prompt"),
    )
}
```
- 이 때문에 프로그램이 실제로 쓰지 않는 유니언 타입도 런타임에 「사용됨」으로 처리돼 링커가 제거하지 못해요.

### 결론과 의견
- Go 링커와 SDK 코드 생성기에도 원인이 있지만, 이런 문제를 피해 가는 건 Anthropic과 OpenAI의 책임이라고 저자는 말해요. 기본 호출 하나 하려고 수십만 줄을 끌어와야 해서는 안 된다는 거예요.
- 저자는 최신 모델(Opus 5.5)이 두 번째 문제의 합리적인 해결책을 거의 바로 제안했다며, AI 도구가 더 좋은 코드보다 더 많은 코드를 쓰는 데 쓰이고 있다고 아쉬워해요.
