---
title: "工具引數增強"
---

# 工具引數增強 {#_title}

Spring AI 提供了一項公用程式，用於以額外引數動態增強工具輸入架構。
這讓您無需修改底層工具實作，即可從模型捕獲額外資訊——例如推理、信賴度或元資料。
模型會看到增強後的架構並填入額外欄位；您的程式碼透過 consumer 接收它們；原始工具則僅接收其預期的引數，保持不變。

常見使用案例：

- ***內部思維 / 推理 (Inner thinking / reasoning)*** — 在執行工具前捕獲模型的逐步推理。
- ***記憶增強 (Memory enhancement)*** — 擷取洞察以儲存於長期記憶中。
- ***分析與追蹤 (Analytics &amp; tracking)*** — 收集元資料、使用者意圖或使用模式。
- ***多 Agent 協調 (Multi-agent coordination)*** — 傳遞 Agent 識別碼或協調信號。

![Tool Argument Augmentation](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

## 快速入門 {#augmentation-quick-start}

將增強引數定義為 Java record：

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

使用 `AugmentedToolCallbackProvider` 包裝您的工具：

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // 包裝原始工具
    .argumentType(AgentThinking.class)  // 增強架構型別
    .argumentConsumer(event -> {        // 接收增強後的引數；必填
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM 會看到包含額外欄位的增強架構。
您的 consumer 會接收 `AgentThinking` record；原始工具則僅接收其預期的引數。

## 核心組建 {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — 包裝工具物件或提供者，使用指定的 record 型別增強所有工具。
- `AugmentedToolCallback<T>` — 包裝個別 `ToolCallback` 執行個體。
- `AugmentedArgumentEvent<T>` — 包含供 consumer 使用的 `toolDefinition()`、`rawInput()` 和 `arguments()`。
- `ToolInputSchemaAugmenter` — 用於架構操作的底層公用程式。

`AugmentedToolCallbackProvider` 的 `removeExtraArgumentsAfterProcessing` 選項（預設為 `true`）控制增強引數是否會傳遞給原始工具；`AugmentedToolCallback` 建構函式需要此參數。
若工具可以忽略額外欄位且您希望在輸入中保留它們，請將其設為 `false`。