# Docker Model Runner 聊天

[Docker Model Runner](https://docs.docker.com/ai/model-runner/) 可在您自己的電腦上執行來自 [Docker Hub](https://hub.docker.com/u/ai) 的模型，並透過相容 OpenAI 的 API 來提供這些模型。
Spring AI 透過 [OpenAI 聊天模型](../openai/chat.md) 來使用它：您只需將 OpenAI 模組指向 Model Runner 並選擇模型即可。

## 配置 {#_configuration}

在 Docker Desktop 中啟用 Model Runner 並開啟連接埠 12434 上的 TCP 存取：

```shell
docker desktop enable model-runner --tcp 12434
```

新增 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

然後設定 base URL 與模型。
Model Runner 不會檢查 API 金鑰，但 OpenAI 模組需要一個金鑰，因此可以設定為任意值：

```properties
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.api-key=unused
spring.ai.openai.chat.model=ai/gemma3
```

OpenAI 模組會原樣將 base URL 傳遞給 OpenAI SDK，因此該 URL 必須包含 `/v1` 路徑。

所有其他屬性與選項均與 OpenAI 聊天模型相同，請參閱 [OpenAI 聊天](../openai/chat.md)。

## 使用 Testcontainers {#_using_testcontainers}

在測試中，Testcontainers 的 `DockerModelRunnerContainer` 提供對 Docker 主機上 Model Runner 的存取。
其 `getOpenAIEndpoint()` 會傳回直到 `/engines` 的 URL，因此請加上 `/v1`：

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

## 與 OpenAI 的差異 {#_differences_from_openai}

當所選的模型支援時，工具呼叫 (Tool calling) 即可正常運作。
其他 OpenAI 功能是否可用則取決於模型本身。

## 範例 {#_example}

[DockerModelRunnerWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) 測試示範了搭配 Docker Model Runner 進行聊天、串流 (streaming) 與工具呼叫。