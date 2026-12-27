---
title: "快速入门"
---

# 快速入门 {#_title}

本指南将构建一个小型 Web 应用程序，该程序向聊天模型发送问题并返回答案。
它使用 OpenAI，并在最后演示如何针对本地模型运行相同的代码。

## 生成项目 {#_generate_the_project}

访问 [start.spring.io](https://start.spring.io/) 并创建一个包含 **Spring Web** 和 **OpenAI** 依赖项的项目。

如果您改为将 Spring AI 添加到现有项目中，请按照[依赖项管理](./project-setup.md#dependency-management)中所述导入 Spring AI BOM，并添加 OpenAI starter：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

## 添加您的 API 密钥 {#_add_your_api_key}

在您的 OpenAI 帐户中创建 API 密钥，并将其设置为环境变量：

```shell
export OPENAI_API_KEY=<your key>
```

然后在 `src/main/resources/application.properties` 中引用它：

```properties
spring.ai.openai.api-key=${OPENAI_API_KEY}
```

## 编写 ChatClient 调用 {#_write_a_chatclient_call}

该 starter 会自动配置一个可供注入的 `ChatClient.Builder`。
添加一个构建并使用 `ChatClient` 的控制器：

```java
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String ask(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt()
            .user(message)
            .call()
            .content();
    }
}
```

`user` 方法用于设置用户消息，`call` 将请求发送给模型，而 `content` 则以 `String` 形式返回响应。

## 运行与测试 {#_run_and_test}

启动应用程序：

```shell
./mvnw spring-boot:run
```

然后调用该端点：

```shell
curl 'http://localhost:8080/ai?message=Why+is+the+sky+blue'
```

## 针对本地模型运行 {#_run_against_a_local_model}

该控制器并不依赖于 OpenAI。
若要使用通过 [Ollama](https://ollama.com) 在本地机器上运行的模型，请将 starter 替换为 `spring-ai-starter-model-ollama`，并将 API 密钥属性替换为模型名称：

```properties
spring.ai.ollama.chat.model=<a model you have pulled>
```

Java 代码保持不变。
有关详细信息，请参阅 [Ollama 聊天](../integrations/models/ollama/chat.md)。

## 后续步骤 {#_next_steps}

- [ChatClient](../chatclient/index.md) 涵盖系统提示词、流式传输以及将响应映射为 Java 类型。
- [工具调用 (Tool Calling)](../tools/index.md) 允许模型调用您的 Java 方法。
- [检索增强生成 (Retrieval Augmented Generation)](../rag/index.md) 基于您自己的文档回答问题。
- [记忆 (Memory)](../memory/index.md) 跨请求保持对话上下文。
- [选择模型提供商 (Choosing a Model Provider)](./choose-provider.md) 列出了 OpenAI 的替代方案。