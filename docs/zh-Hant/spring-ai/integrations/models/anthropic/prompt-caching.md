# Anthropic Prompt Caching

Anthropic 的 [Prompt Caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) 透過在多次 API 呼叫之間快取重複的上下文，來降低成本與延遲。
Anthropic SDK 模組支援提示快取，並提供可設定的策略、TTL 以及個別訊息類型的設定。

## 快取策略 {#_caching_strategies}

透過 `AnthropicCacheStrategy` 提供五種快取策略：

| 策略 | 說明 |
| --- | --- |
| `NONE` | 不快取（預設）。不新增快取控制標頭。 |
| `SYSTEM_ONLY` | 快取系統訊息內容與引用文件。最多使用 2 個快取中斷點。 |
| `TOOLS_ONLY` | 僅快取工具定義。使用 1 個快取中斷點。 |
| `SYSTEM_AND_TOOLS` | 快取系統訊息、工具定義與引用文件。最多使用 3 個快取中斷點。 |
| `CONVERSATION_HISTORY` | 快取系統訊息、工具定義、引用文件與對話訊息。最多使用 4 個快取中斷點。 |

::: info
Anthropic 允許每個請求最多設置 4 個快取中斷點。
此實作會追蹤中斷點的使用情況，並在達到上限時停止新增快取控制。
:::

## 基本用法 {#_basic_usage}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(1024)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert assistant with deep domain knowledge..."),
        new UserMessage("What is the capital of France?")),
        options));
```

## 快取設定選項 {#_cache_configuration_options}

`AnthropicCacheOptions` 提供對快取行為的精細控制：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1 小時 TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 最小 100 字元
    .multiBlockSystemCaching(true)                                          // 個別區塊快取
    .build();
```

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| `strategy` | 要使用的快取策略。 | `NONE` |
| `messageTypeTtl` | 個別訊息類型的 TTL。可用值：`FIVE_MINUTES`、`ONE_HOUR`。 | 所有類型皆為 `FIVE_MINUTES` |
| `messageTypeMinContentLength` | 快取特定訊息類型所需的最小內容長度。 | `1` |
| `contentLengthFunction` | 用於計算內容長度的自訂函式（例如計算 token 數量）。 | `String::length` |
| `multiBlockSystemCaching` | 當為 `true` 時，每個系統訊息都會成為獨立的可快取區塊；快取控制會套用至倒數第二個區塊（靜態前綴模式）。當為 `false` 時，所有系統訊息會合併為一個區塊。 | `false` |
| `cacheToolResults` | 當為 `true` 時，會在請求的最後一個工具結果訊息上放置快取中斷點，以便跨工具呼叫回合快取工具輸出。在 `CONVERSATION_HISTORY` 策略下生效。 | `false` |

## 快取工具結果 {#_caching_tool_results}

當一個回合觸發工具呼叫時，每輪都會附加一個 assistant 的 `tool_use` 訊息與一個 user 的 `tool_result` 訊息，且不斷增長的歷程記錄會在每輪發送回 Anthropic。
預設情況下，`CONVERSATION_HISTORY` 的中斷點會落在最後一個 user 訊息上，因此附加在其後的工具結果會落在所有中斷點之外，並在每輪中計費為未快取的輸入。
當工具輸出較大時，這會造成資源浪費。

啟用 `cacheToolResults` 可在請求的最後一個工具結果區塊上放置中斷點。
在下一輪中，Anthropic 會從快取讀取上一輪的工具結果，而不是重新處理它們：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

中斷點會在每輪移動到最新的工具結果，因此在寫入最新結果的同時，上一輪的工具輸出會從快取中讀取。
這會額外消耗一個快取中斷點（Anthropic 每個請求最多允許四個），但仍有空間保留給 `CONVERSATION_HISTORY` 下的工具、系統與最後一個使用者中斷點。
如果同時存在引用文件，五個中斷點將競爭四個位置，此時工具定義的中斷點將被捨棄。
這不會影響快取，因為在請求中工具定義位於系統提示之前，已包含在系統中斷點的涵蓋範圍內。
TTL 與最小內容長度可透過 `messageTypeTtl(MessageType.TOOL, …)` 與 `messageTypeMinContentLength(MessageType.TOOL, …)` 進行設定。

## 多區塊系統快取 {#_multi_block_system_caching}

當你同時擁有靜態系統提示與動態指示時，可以使用多區塊系統快取來僅快取靜態部分：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert knowledge base assistant..."),  // 靜態（快取）
        new SystemMessage("Today's date is 2025-02-23. User timezone: PST"), // 動態
        new UserMessage("What are the latest updates?")),
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .cacheOptions(cacheOptions)
            .build()));
```

## Spring Boot 設定 {#_spring_boot_configuration}

透過 `application.properties` 或 `application.yml` 設定提示快取：

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

## 存取快取 Token 用量 {#_accessing_cache_token_usage}

快取 token 指標可透過原生 SDK 的 `Usage` 物件取得：

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

在第一次請求中，`cacheCreationInputTokens` 將不為零（寫入快取的 token）。
在帶有相同快取前綴的後續請求中，`cacheReadInputTokens` 將不為零（以較低成本從快取讀取的 token）。

## 對話歷程快取 {#_conversation_history_caching}

`CONVERSATION_HISTORY` 策略會快取整個對話上下文，包括系統訊息、工具定義與最後一個使用者訊息。
這對於多輪對話非常實用，否則不斷增長的上下文在每次請求中都必須重新處理：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .cacheOptions(cacheOptions)
    .build();

// 第一輪
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 第二輪 - 先前的上下文已快取
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```