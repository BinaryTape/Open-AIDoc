# Docker Model Runner 聊天

[Docker Model Runner](https://docs.docker.com/ai/model-runner/) 可以在本地计算机上运行来自 [Docker Hub](https://hub.docker.com/u/ai) 的模型，并通过兼容 OpenAI 的 API 提供这些模型。
Spring AI 通过 [OpenAI 聊天模型](../openai/chat.md) 使用它：你只需将 OpenAI 模块指向 Model Runner 并选择一个模型即可。

## 配置 {#_configuration}

在 Docker Desktop 中启用 Model Runner，并通过端口 12434 开启 TCP 访问：

```shell
docker desktop enable model-runner --tcp 12434
```

添加 OpenAI starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

然后设置基础 URL（base URL）和一个模型。
Model Runner 不会验证 API 密钥，但 OpenAI 模块必须配置该项，因此可以设置为任意值：

```properties
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.api-key=unused
spring.ai.openai.chat.model=ai/gemma3
```

OpenAI 模块会原样将基础 URL 传递给 OpenAI SDK，因此该 URL 必须包含 `/v1` 路径。

所有其他属性和选项与 OpenAI 聊天模型一致，请参阅 [OpenAI 聊天](../openai/chat.md)。

## 使用 Testcontainers {#_using_testcontainers}

在测试中，Testcontainers 的 `DockerModelRunnerContainer` 提供了对 Docker 主机上 Model Runner 的访问途径。
其 `getOpenAIEndpoint()` 返回的 URL 截止到 `/engines`，因此需要追加 `/v1`：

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

## 与 OpenAI 的差异 {#_differences_from_openai}

当所选模型支持时，工具调用即可正常工作。
其他 OpenAI 功能是否可用取决于具体模型。

## 示例 {#_example}

[DockerModelRunnerWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) 测试演示了通过 Docker Model Runner 进行聊天、流式传输以及工具调用。