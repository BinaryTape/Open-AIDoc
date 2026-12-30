# ChatClient 中的 Advisor 與記憶

## Advisor {#_advisors}

每次 `ChatClient` 呼叫都由一條 Advisor 鏈執行。
[Advisor](../advisors/index.md) 說明了 Advisor 鏈、Advisor 的順序以及它們共享的上下文。
本頁面介紹如何在 `ChatClient` 上設定 Advisor。

使用使用者文字呼叫 AI 模型時，常見的模式是在提示詞中附加或擴充上下文資料。

此上下文資料可以有不同的型別。
常見型別包括：

- ***您的私有資料***：這是 AI 模型尚未接受過訓練的資料。
  即使模型看過類似的資料，附加的上下文資料在產生回應時仍具有優先權。
- ***對話歷程記錄***：聊天模型的 API 是無狀態的。
  如果您告訴 AI 模型您的名字，它在後續的互動中不會記住。
  每次請求都必須附帶對話歷程記錄，以確保在產生回應時考慮先前的互動。

### ChatClient 中的 Advisor 設定 {#_advisor_configuration_in_chatclient}

ChatClient fluent API 提供了 `AdvisorSpec` 介面以設定 Advisor。
此介面提供用於新增參數、一次設定多個參數，以及向鏈中新增一個或多個 Advisor 的方法。

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
鏈中執行 Advisor 的順序是依據其 `getOrder()` 值進行排序，而不是按照您註冊它們的順序。
請參閱 [順序](../advisors/index.md#_order) 以了解順序如何決定 Advisor 在何處執行，以及內建 Advisor 的預設順序。
:::

下列範例結合了[工作階段記憶](../memory/session/index.md)與檢索：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

String answer = chatClient.prompt()
    .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
    .advisors(SessionAdvisors.session(sessionId))
    .user(userText)
    .call()
    .content();
```

`SessionAdvisors` 會建置 `SessionTurnAdvisor`（順序為 `HIGHEST_PRECEDENCE + 200`）與 `SessionMemoryAdvisor`（順序為 `HIGHEST_PRECEDENCE + 1000`），而 `QuestionAnswerAdvisor` 的順序為 `0`。
`SessionTurnAdvisor` 會最先執行，並在工具呼叫迴圈之外記錄一次對話輪次。
接著 `SessionMemoryAdvisor` 將對話歷程記錄新增至提示詞中。
`QuestionAnswerAdvisor` 則在其後執行，在向量儲存庫中搜尋使用者的問題，並新增找到的文件。
即使以其他順序註冊 Advisor，也會產生相同的鏈。

::: info
每次呼叫都必須攜帶工作階段 ID，此處透過 `SessionAdvisors.session(sessionId)` 傳入。
沒有預設的工作階段。
:::

[了解 Question Answer Advisor](../rag/index.md#_questionansweradvisor)

### 檢索增強生成 {#_retrieval_augmented_generation}

請參閱[檢索增強生成 (Retrieval Augmented Generation)](../rag/index.md) 指南。

### 記錄 {#_logging}

`SimpleLoggerAdvisor` 是一個用於記錄 `ChatClient` 的 `request` 和 `response` 資料的 Advisor。
這在針對 AI 互動進行偵錯與監控時非常有用。

::: tip
Spring AI 支援 LLM 與向量儲存庫互動的可觀測性 (Observability)。
如需詳細資訊，請參閱[可觀測性](../observability/index.md)指南。
:::

若要啟用記錄功能，請在建立 ChatClient 時將 `SimpleLoggerAdvisor` 新增至 Advisor 鏈中。
它的預設順序為 `0`，這會將其置於工具呼叫迴圈內部，因此它會記錄每次向模型發送的請求以及每次的回應。
若要在鏈中的其他位置進行記錄，請傳入不同的順序：

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

若要查看記錄，請將 advisor 套件的記錄層級設定為 `DEBUG`：

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

將此內容新增至您的 `application.properties` 或 `application.yaml` 檔案中。

您可以使用下列建構函式來自訂要記錄來自 `ChatClientRequest` 與 `ChatResponse` 的哪些資料：

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

使用範例：

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

這可讓您根據特定需求自訂記錄的資訊。

::: tip
在正式環境中記錄敏感資訊時請保持謹慎。
:::

### 工具呼叫 {#_tool_calling}

除非明確停用自動註冊（見下文），否則 `ChatClient` 一律會在 Advisor 鏈中自動註冊 `ToolCallingAdvisor`。
這可確保由另一個 Advisor 在執行時期動態注入的工具能夠被正確處理，即使該次呼叫沒有設定任何靜態工具也是如此。

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor 會被自動註冊
    .call()
    .content();
```

`ToolCallingAdvisor` 預設註冊在 `Ordered.HIGHEST_PRECEDENCE + 300`。

#### 停用自動註冊 {#_disabling_auto_registration}

##### 全域（所有呼叫） {#_globally_all_calls}

設定 `spring.ai.chat.client.tool-calling.enabled=false` 可為自動設定的 `ChatClient` 所發出的每一次呼叫停用自動註冊：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

當設定此屬性時，工具仍會作為定義發送給 AI 模型，但回應中的工具呼叫不會自動執行。
請使用[使用者控制的工具執行](../tools/loop.md#user-controlled-tool-execution)自行驅動迴圈。

##### 單次呼叫 {#_per_call}

您可以使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 停用單次呼叫的自動註冊：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

或者您可以提供自己的 `ToolCallingAdvisor`（或任何其他實作 `ToolAdvisor` 的 Advisor）——在這種情況下，由於鏈中已包含 `ToolAdvisor`，自動註冊會被自動抑制。

您可以透過 `.advisors()` 傳入自訂 Advisor：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // 自動註冊被抑制
    .call()
    .content();
```

#### 自訂預設的 ToolCallingAdvisor {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` 屬性用於控制自動設定的 `ToolCallingAdvisor`：

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | 設定為 `false` 可停用所有呼叫的 `ToolCallingAdvisor` 自動註冊。工具仍會發送至模型，但工具呼叫不會自動執行。 |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | 自動註冊的 `ToolCallingAdvisor` 在 Advisor 鏈中的位置。 |

##### Spring Boot：Advisor 順序屬性 {#_spring_boot_advisor_order_property}

調校自動註冊 Advisor 最簡單的方法是透過 `spring.ai.chat.client.tool-calling.advisor-order` 屬性。
它控制了 `ToolCallingAdvisor` 插入到 Advisor 鏈中的位置：

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

該值必須低於任何應在工具呼叫迴圈*內部*執行的 Advisor 的順序（即每次反覆運算時重複執行），且高於任何應在其*外部*執行的 Advisor 的順序（即每次使用者請求僅執行一次）。
預設值為 `ToolCallingAdvisor.DEFAULT_ORDER`。

##### Spring Boot：使用者控制的工具執行 {#_spring_boot_user_controlled_tool_execution}

若要觀察工具呼叫迴圈的每次反覆運算——例如將中繼資料區塊 (intermediate chunks) 轉發至 UI——請在每次呼叫時停用自動註冊的 Advisor，並使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 自行驅動迴圈。
完整範例請參閱[使用者控制的工具執行 — 搭配 ChatClient](../tools/loop.md#user-controlled-tool-execution)。

##### Spring Boot：自訂 `ToolCallingAdvisor.Builder` bean {#_spring_boot_custom_toolcallingadvisor_builder_bean}

如需更深度的自訂——例如提供自訂的 `ToolCallingManager`——請宣告一個 `ToolCallingAdvisor.Builder<?>` bean。
Spring Boot 在自動設定的 bean 上標記了 `@ConditionalOnMissingBean`，這代表您的 bean 具有優先權：

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

接著 `ChatClient.Builder` bean 會自動裝配此自訂 builder。

##### 未使用 Spring Boot {#_without_spring_boot}

當未使用 Spring Boot 自動設定時，請直接將預先設定好的 `ToolCallingAdvisor.Builder` 傳遞給 `ChatClient.builder()`：

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // 自訂解析器、例外處理程序等
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// 每個註冊工具的 prompt 都會在自動註冊的 Advisor 中使用 customManager
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor 標記介面 {#_tooladvisor_marker_interface}

`ToolAdvisor` 是一個標記介面，向 `ChatClient` 表明 Advisor 鏈已處理工具執行。
在自訂 Advisor 上實作此介面可防止自動註冊第二個 `ToolCallingAdvisor`。

如需更多詳細資訊，請參閱[擴充迴圈：自訂 ToolAdvisor](../tools/loop.md#extending-the-loop)。

## 對話記憶 {#_chat_memory}

::: info
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已棄用，預計於 3.0.0 中移除，改由[工作階段記憶](../memory/session/index.md)取代；請參閱[遷移至工作階段記憶](../upgrading/session-memory.md)。
:::

`ChatMemory` 介面表示對話記憶的存儲。
它提供向對話新增訊息、從對話檢索訊息以及清除對話歷程記錄的方法。

目前有一種內建實作：`MessageWindowChatMemory`。

`MessageWindowChatMemory` 是一種對話記憶實作，可維持一個最多達到指定大小上限的訊息視窗（預設：20 條訊息）。
當訊息數量超過此限制時，較舊的訊息會被淘汰，但系統訊息會予以保留。
如果新增了新的系統訊息，則所有先前的系統訊息都會從記憶體中移除。
這確保了對話始終能獲得最新的上下文，同時將記憶體使用量限制在一定範圍內。

`MessageWindowChatMemory` 由 `ChatMemoryRepository` 抽象支援，後者為對話記憶提供了存儲實作。
目前有數種可用的實作，包括 `InMemoryChatMemoryRepository`、`JdbcChatMemoryRepository`、`CassandraChatMemoryRepository`、`Neo4jChatMemoryRepository`、`MongoChatMemoryRepository` 以及 `RedisChatMemoryRepository`。

::: warning
`MemoryAdvisor.CONVERSATION_ID` 參數對所有記憶 Advisor 都是**必要**的。
每次呼叫都必須透過 `.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))` 提供。
若省略此參數將會擲出 `IllegalArgumentException`。
沒有預設的對話 ID。
:::

如需更多詳細資訊與使用範例，請參閱[對話記憶 (Chat Memory)](../memory/chat-memory.md) 文件。

### MemoryAdvisor 標記介面 {#_memoryadvisor_marker_interface}

`MemoryAdvisor` 是一個由 `BaseChatMemoryAdvisor` 繼承的標記介面。
`DefaultChatClient` 使用此標記在自動註冊邏輯中偵測下游的記憶 Advisor。

未繼承 `BaseChatMemoryAdvisor` 但應參與此偵測機制的自訂記憶 Advisor 應實作 `MemoryAdvisor`。