# Docker Model Runner Chat

[Docker Model Runner](https://docs.docker.com/ai/model-runner/)는 [Docker Hub](https://hub.docker.com/u/ai)의 모델을 로컬 머신에서 실행하고, OpenAI 호환 API를 통해 제공합니다.
Spring AI는 [OpenAI 채팅 모델](../openai/chat.md)을 통해 이를 사용합니다. OpenAI 모듈이 Model Runner를 가리키도록 설정하고 모델을 선택하기만 하면 됩니다.

## 설정 {#_configuration}

Docker Desktop에서 포트 12434에 대한 TCP 액세스로 Model Runner를 활성화합니다:

```shell
docker desktop enable model-runner --tcp 12434
```

OpenAI 스타터를 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

그런 다음 기본 URL(base URL)과 모델을 설정합니다.
Model Runner는 API 키를 확인하지 않지만, OpenAI 모듈에는 API 키가 필요하므로 아무 값이나 설정합니다:

```properties
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.api-key=unused
spring.ai.openai.chat.model=ai/gemma3
```

OpenAI 모듈은 기본 URL을 OpenAI SDK에 그대로 전달하므로 `/v1` 경로가 반드시 포함되어야 합니다.

다른 모든 속성 및 옵션은 OpenAI 채팅 모델의 속성 및 옵션과 동일합니다. 자세한 내용은 [OpenAI Chat](../openai/chat.md)을 참고하세요.

## Testcontainers 사용하기 {#_using_testcontainers}

테스트에서는 Testcontainers의 `DockerModelRunnerContainer`를 통해 Docker 호스트의 Model Runner에 액세스할 수 있습니다.
해당 컨테이너의 `getOpenAIEndpoint()`는 `/engines`까지의 URL을 반환하므로 뒤에 `/v1`을 추가해야 합니다:

```java
@Container
static DockerModelRunnerContainer dmr = new DockerModelRunnerContainer("alpine/socat:1.7.4.3-r0");

@Bean
OpenAiChatModel chatModel() {
	return OpenAiChatModel.builder()
		.options(OpenAiChatOptions.builder()
			.baseUrl(dmr.getOpenAIEndpoint() + "/v1")
			.apiKey("unused")
			.model("ai/gemma3")
			.build())
		.build();
}
```

## OpenAI와의 차이점 {#_differences_from_openai}

선택한 모델이 지원하는 경우 도구 호출(Tool calling)이 작동합니다.
그 외 어떤 OpenAI 기능을 지원하는지는 모델에 따라 다릅니다.

## 예제 {#_example}

[DockerModelRunnerWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) 테스트는 Docker Model Runner를 사용한 채팅, 스트리밍 및 도구 호출을 보여줍니다.