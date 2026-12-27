# MCP Tool 回调

MCP 客户端会将每个已连接服务器的工具转换为 Spring AI 的 `ToolCallback` 实例。
本页面介绍了如何选择公开哪些工具、它们如何命名，以及服务器在每次调用时会接收到什么内容。
要将这些工具传递给 `ChatClient`，请参阅[使用 MCP 工具](../../tools/mcp.md)。

## 工具筛选 {#_tool_filtering}

MCP Client Boot Starter 支持通过 `McpToolFilter` 接口对发现的工具进行筛选。
这允许您根据自定义条件（例如 MCP 连接信息或工具属性）选择性地包含或排除工具。

要实现工具筛选，请创建一个实现 `McpToolFilter` 接口的 bean：

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 基于连接信息和工具属性的筛选逻辑
        // 返回 true 表示包含该工具，返回 false 表示排除该工具

        // 示例：排除来自特定客户端的工具
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 示例：仅包含具有特定名称的工具
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 示例：基于工具描述或其他属性进行筛选
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // 默认包含所有其他工具
    }
}
```

`McpConnectionInfo` record 提供了对以下内容的访问：

- `clientCapabilities` - MCP 客户端的功能
- `clientInfo` - 有关 MCP 客户端的信息（名称和版本）
- `initializeResult` - 来自 MCP 服务器的初始化结果

该筛选器会被自动检测并应用于同步和异步 MCP 工具回调提供程序。
如果未提供自定义筛选器，默认会包含所有发现的工具。

注意：在应用上下文中只应定义一个 `McpToolFilter` bean。
如果需要多个筛选器，请将它们组合成一个复合筛选器实现。

## 工具名称前缀生成 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter 支持通过 `McpToolNamePrefixGenerator` 接口自定义工具名称前缀生成。
通过向工具名称添加唯一前缀，此功能有助于在集成来自多个 MCP 服务器的工具时避免命名冲突。

默认情况下，如果未提供自定义 `McpToolNamePrefixGenerator` bean，starter 将使用 `DefaultMcpToolNamePrefixGenerator`，它可确保所有 MCP 客户端连接中的工具名称唯一。
默认生成器：

- 跟踪所有现有连接和工具名称以确保唯一性
- 对工具名称进行格式设置：将连字符替换为下划线，并移除除 ASCII 字母、数字、下划线或 CJK 字符之外的所有其他字符（例如，`my-tool` 变为 `my_tool`）
- 当在不同连接之间检测到重复的工具名称时，添加计数器前缀（例如，`alt_1_toolName`、`alt_2_toolName`）
- 线程安全并保持幂等性——相同的（client, server, tool）组合始终获得相同的唯一名称

例如：
* 首次出现的工具 `search` → `search`
* 来自不同连接的第二次出现的工具 `search` → `alt_1_search`
* 包含特殊字符的工具 `my-special-tool` → `my_special_tool`

您可以通过提供自己的实现来自定义此行为：

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // 生成带前缀工具名称的自定义逻辑

        // 示例：使用服务器名称和版本作为前缀
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` record 提供了有关 MCP 连接的完整信息：

- `clientCapabilities` - MCP 客户端的功能
- `clientInfo` - 有关 MCP 客户端的信息（名称、标题和版本）
- `initializeResult` - 来自 MCP 服务器的初始化结果，包括服务器信息

### 内置前缀生成器 {#_built_in_prefix_generators}

该框架提供了多个内置前缀生成器：

- `DefaultMcpToolNamePrefixGenerator` - 通过跟踪重复项并在需要时添加计数器前缀来确保唯一的工具名称（如果未提供自定义 bean，则默认使用）
- `McpToolNamePrefixGenerator.noPrefix()` - 返回不带任何前缀的工具名称（如果多个服务器提供同名工具，可能会导致冲突）

要完全禁用前缀并使用原始工具名称（如果使用多个 MCP 服务器，则不推荐），请将 no-prefix 生成器注册为 bean：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

通过 Spring 的 `ObjectProvider` 机制，前缀生成器会被自动检测并应用于同步和异步 MCP 工具回调提供程序。
如果未提供自定义生成器 bean，则会自动使用 `DefaultMcpToolNamePrefixGenerator`。

::: warning
当在多个 MCP 服务器上使用 `McpToolNamePrefixGenerator.noPrefix()` 时，重复的工具名称将导致 `IllegalStateException`。
默认的 `DefaultMcpToolNamePrefixGenerator` 通过自动为重复的工具名称添加唯一前缀来防止这种情况。
:::

::: info
该生成器仅在 MCP 连接之间对名称进行去重；它对本地 `@Tool` 方法不可见。
有关本地/远程冲突情况以及哪些调用路径实际对此进行防护，请参阅[组合本地与 MCP 工具](../../tools/mcp.md#combining-local-and-mcp-tools)。
:::

## 工具上下文到 MCP 元数据转换器 {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter 支持通过 `ToolContextToMcpMetaConverter` 接口自定义将 Spring AI 的 [ToolContext](../../tools/reference.md#tool-context) 转换为 MCP 工具调用元数据。
此功能允许您将额外的上下文信息（例如用户 ID、密钥令牌）作为元数据与 LLM 生成的调用实参一起传递。

例如，您可以在工具上下文中将 MCP `progressToken` 传递给您的 [MCP 进度流 (MCP Progress Flow)](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow)，以跟踪长时间运行操作的进度：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

默认情况下，如果未提供自定义转换器 bean，starter 将使用 `ToolContextToMcpMetaConverter.defaultConverter()`，它会：

- 过滤掉 MCP 交换键（`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`）
- 过滤掉值为 null 的条目
- 将所有其他上下文条目作为元数据透传

您可以通过提供自己的实现来自定义此行为：

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // 将工具上下文转换为 MCP 元数据的自定义逻辑
        Map<String, Object> metadata = new HashMap<>();

        // 示例：为所有键添加自定义前缀
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 示例：添加额外的元数据
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

### 内置转换器 {#_built_in_converters}

框架提供了内置转换器：

- `ToolContextToMcpMetaConverter.defaultConverter()` - 过滤掉 MCP 交换键和 null 值（如果未提供自定义 bean，则默认使用）
- `ToolContextToMcpMetaConverter.noOp()` - 返回空 Map，从而有效地禁用上下文到元数据的转换

要完全禁用上下文到元数据的转换：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

通过 Spring 的 `ObjectProvider` 机制，转换器会被自动检测并应用于同步和异步 MCP 工具回调。
如果未提供自定义转换器 bean，则会自动使用默认转换器。

## 禁用 MCP ToolCallback 自动配置 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback 自动配置默认处于启用状态，但可以通过 `spring.ai.mcp.client.toolcallback.enabled=false` 属性进行禁用。

禁用后，将不会从可用的 MCP 工具创建 `ToolCallbackProvider` bean。