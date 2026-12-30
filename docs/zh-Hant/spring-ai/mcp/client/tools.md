# MCP Tool Callback

MCP 用戶端會將每個已連線伺服器的工具轉換為 Spring AI 的 `ToolCallback` 執行個體。
本頁說明如何選擇要公開哪些工具、如何命名它們，以及伺服器在每次呼叫時會接收到什麼內容。
若要將工具傳遞給 `ChatClient`，請參閱[使用 MCP 工具](../../tools/mcp.md)。

## 工具篩選 {#_tool_filtering}

MCP Client Boot Starter 支援透過 `McpToolFilter` 介面篩選探索到的工具。
這可讓您根據自訂準則（例如 MCP 連線資訊或工具屬性）選擇性地包含或排除工具。

若要實作工具篩選，請建立一個實作 `McpToolFilter` 介面的 bean：

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 根據連線資訊與工具屬性的篩選邏輯
        // 傳回 true 以包含該工具，傳回 false 則排除

        // 範例：排除來自特定用戶端的工具
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 範例：僅包含具有特定名稱的工具
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 範例：根據工具說明或其他屬性進行篩選
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // 預設包含所有其他工具
    }
}
```

`McpConnectionInfo` record 提供對以下項目的存取：

- `clientCapabilities` - MCP 用戶端的功能 (capabilities)
- `clientInfo` - MCP 用戶端的相關資訊（名稱與版本）
- `initializeResult` - 來自 MCP 伺服器的初始化結果

此篩選器會自動被偵測並套用至同步與非同步的 MCP tool callback provider。
如果未提供自訂篩選器，預設會包含所有探索到的工具。

注意：在應用程式上下文中應僅定義一個 `McpToolFilter` bean。
如果需要多個篩選器，請將它們合併為單一複合篩選器實作。

## 工具名稱前綴產生 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter 支援透過 `McpToolNamePrefixGenerator` 介面進行可自訂的工具名稱前綴產生。
此功能透過在工具名稱加上唯一的前綴，有助於在整合來自多個 MCP 伺服器的工具時避免命名衝突。

預設情況下，如果未提供自訂的 `McpToolNamePrefixGenerator` bean，starter 會使用 `DefaultMcpToolNamePrefixGenerator`，以確保所有 MCP 用戶端連線中的工具名稱皆具唯一性。
預設產生器：

- 追蹤所有現有的連線與工具名稱以確保唯一性
- 格式化工具名稱：將連字號替換為底線，並移除所有既非 ASCII 字母、數字、底線，亦非 CJK 字元的其他字元（例如 `my-tool` 會變成 `my_tool`）
- 當跨不同連線偵測到重複的工具名稱時，加上計數器前綴（例如 `alt_1_toolName`、`alt_2_toolName`）
- 具備執行緒安全性並維持冪等性 (idempotency) — 相同的 (client, server, tool) 組合一律會獲得相同的唯一名稱

例如：
* 工具 `search` 的首次出現 → `search`
* 來自不同連線的工具 `search` 第二次出現 → `alt_1_search`
* 包含特殊字元的工具 `my-special-tool` → `my_special_tool`

您可以透過提供自己的實作來自訂此行為：

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // 產生具有前綴之工具名稱的自訂邏輯

        // 範例：使用伺服器名稱與版本作為前綴
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` record 提供有關 MCP 連線的完整資訊：

- `clientCapabilities` - MCP 用戶端的功能
- `clientInfo` - MCP 用戶端的相關資訊（名稱、標題與版本）
- `initializeResult` - 來自 MCP 伺服器的初始化結果，包含伺服器資訊

### 內建前綴產生器 {#_built_in_prefix_generators}

此架構提供了數個內建前綴產生器：

- `DefaultMcpToolNamePrefixGenerator` - 透過追蹤重複項目並在需要時新增計數器前綴來確保工具名稱唯一（如果未提供自訂 bean，預設會使用此項）
- `McpToolNamePrefixGenerator.noPrefix()` - 傳回沒有任何前綴的工具名稱（如果多個伺服器提供相同名稱的工具，可能會導致衝突）

若要完全停用前綴並使用原始工具名稱（如果使用多個 MCP 伺服器，不建議這樣做），請將 no-prefix 產生器註冊為 bean：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

前綴產生器會透過 Spring 的 `ObjectProvider` 機制自動被偵測並套用至同步與非同步的 MCP tool callback provider。
如果未提供自訂產生器 bean，將自動使用 `DefaultMcpToolNamePrefixGenerator`。

::: warning
在多個 MCP 伺服器中使用 `McpToolNamePrefixGenerator.noPrefix()` 時，重複的工具名稱將會導致 `IllegalStateException`。
預設的 `DefaultMcpToolNamePrefixGenerator` 透過自動為重複的工具名稱新增唯一前綴來防止此情況。
:::

::: info
此產生器僅能跨 MCP 連線對名稱進行去重 (de-duplicate)；它無法感知本機的 `@Tool` 方法。
關於本機/遠端衝突情況以及實際防範該情況的呼叫路徑，請參閱[結合本機與 MCP 工具](../../tools/mcp.md#combining-local-and-mcp-tools)。
:::

## Tool Context 至 MCP Meta 轉換器 {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter 支援透過 `ToolContextToMcpMetaConverter` 介面，將 Spring AI 的 [ToolContext](../../tools/reference.md#tool-context) 可自訂地轉換為 MCP 工具呼叫元資料。
此功能可讓您將額外的上下文資訊（例如使用者 ID、密碼權杖）作為元資料，連同 LLM 產生的呼叫引數一起傳遞。

例如，您可以在工具上下文中將 MCP `progressToken` 傳遞給您的 [MCP 進度流程 (Progress Flow)](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow)，以追蹤長時間執行之操作的進度：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

預設情況下，如果未提供自訂轉換器 bean，starter 會使用 `ToolContextToMcpMetaConverter.defaultConverter()`，它會：

- 篩選掉 MCP 交換鍵 (`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`)
- 篩選掉值為 null 的項目
- 將所有其他上下文項目直接作為元資料透傳

您可以透過提供自己的實作來自訂此行為：

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // 將工具上下文轉換為 MCP 元資料的自訂邏輯
        Map<String, Object> metadata = new HashMap<>();

        // 範例：為所有鍵新增自訂前綴
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 範例：新增額外的元資料
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

### 內建轉換器 {#_built_in_converters}

此架構提供了內建轉換器：

- `ToolContextToMcpMetaConverter.defaultConverter()` - 篩選掉 MCP 交換鍵與 null 值（如果未提供自訂 bean，預設會使用此項）
- `ToolContextToMcpMetaConverter.noOp()` - 傳回空 Map，實質上停用上下文至元資料的轉換

若要完全停用上下文至元資料的轉換：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

此轉換器會透過 Spring 的 `ObjectProvider` 機制自動被偵測並套用至同步與非同步的 MCP tool callback。
如果未提供自訂轉換器 bean，將自動使用預設轉換器。

## 停用 MCP ToolCallback 自動配置 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback 自動配置預設為啟用，但可透過 `spring.ai.mcp.client.toolcallback.enabled=false` 屬性加以停用。

停用時，將不會從可用的 MCP 工具建立任何 `ToolCallbackProvider` bean。