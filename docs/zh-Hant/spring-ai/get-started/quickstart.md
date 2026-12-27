---
title: "快速入門"
---

# 快速入門 {#_title}

本指南將建立一個小型 Web 應用程式，它會將問題傳送給聊天模型並傳回答案。
本指南使用 OpenAI，並在最後展示如何對本機模型執行相同的程式碼。

## 產生專案 {#_generate_the_project}

前往 [start.spring.io](https://start.spring.io/) 並建立一個包含 **Spring Web** 和 **OpenAI** 相依性的專案。

若你是將 Spring AI 新增至現有專案，請按照[相依性管理](./project-setup.md#dependency-management)中所述匯入 Spring AI BOM，並新增 OpenAI starter：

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

## 新增你的 API 金鑰 {#_add_your_api_key}

在你的 OpenAI 帳戶中建立 API 金鑰，並將其設定為環境變數：

```shell
export OPENAI_API_KEY=<your key>
```

然後在 `src/main/resources/application.properties` 中引用它：

```properties
spring.ai.openai.api-key=${OPENAI_API_KEY}
```

## 撰寫 ChatClient 呼叫 {#_write_a_chatclient_call}

Starter 會自動設定一個可供你注入的 `ChatClient.Builder`。
新增一個建構 `ChatClient` 並使用它的控制器：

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

`user` 方法用於設定使用者訊息，`call` 會將請求傳送給模型，而 `content` 則以 `String` 形式傳回回應。

## 執行與測試 {#_run_and_test}

啟動應用程式：

```shell
./mvnw spring-boot:run
```

然後呼叫該端點：

```shell
curl 'http://localhost:8080/ai?message=Why+is+the+sky+blue'
```

## 對本機模型執行 {#_run_against_a_local_model}

該控制器並不依賴 OpenAI。
若要在你的電腦上使用由 [Ollama](https://ollama.com) 提供服務的模型，請將 starter 替換為 `spring-ai-starter-model-ollama`，並將 API 金鑰屬性替換為模型名稱：

```properties
spring.ai.ollama.chat.model=<a model you have pulled>
```

Java 程式碼保持不變。
詳細資訊請參閱 [Ollama Chat](../integrations/models/ollama/chat.md)。

## 後續步驟 {#_next_steps}

- [ChatClient](../chatclient/index.md) 涵蓋系統提示詞 (system prompt)、串流傳輸以及將回應對應至 Java 型別。
- [工具呼叫 (Tool Calling)](../tools/index.md) 讓模型能夠呼叫你的 Java 方法。
- [檢索增強生成 (Retrieval Augmented Generation)](../rag/index.md) 依據你自己的文件來回答問題。
- [記憶 (Memory)](../memory/index.md) 跨請求持續維護對話狀態。
- [選擇模型提供者 (Choosing a Model Provider)](./choose-provider.md) 列出了 OpenAI 以外的替代方案。