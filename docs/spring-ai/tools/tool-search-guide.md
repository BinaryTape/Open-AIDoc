# 指南：动态工具发现

随着 Agent 连接到更多服务（例如 Slack、GitHub、Jira 或多个 MCP 服务器），其工具库会不断膨胀。
每个请求都会将所有工具定义发送给模型，这会消耗 Token，并且当存在许多相似工具时，模型选择的可靠性也会降低。

[Anthropic 所描述](https://www.anthropic.com/engineering/advanced-tool-use)的工具搜索模式解决了这一问题：模型最初仅接收一个搜索工具，搜索其所需的能力，随后仅接收其所找到工具的定义。
Spring AI 通过 `ToolSearchToolCallingAdvisor` 实现了这一功能，它适用于所有支持工具调用的聊天模型。

本指南将逐步介绍具体配置。
关于所有选项的参考信息，请参阅[工具搜索](./tool-search.md)。

## 工作原理 {#_how_it_works}

`ToolSearchToolCallingAdvisor` 继承自 [`ToolCallingAdvisor`](./tool-calling-advisor.md)，因此它也会运行工具调用循环：

![Tool search flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

1. **索引。** 请求中的工具会被建立索引至 `ToolIndex` 中，每个会话执行一次。
   仅当工具集发生变化时，才会重新建立索引。
2. **首次请求。** 模型仅接收搜索工具的定义。
3. **搜索。** 当模型需要某种能力时，它会调用搜索工具并附带对其所需内容的描述。
4. **扩展。** `ToolIndex` 返回匹配的工具，Advisor 会将这些工具的定义添加到下一次请求的工具中。
5. **工具调用。** 模型调用其找到的工具，该循环持续进行，直到模型返回回答。

## 在 Spring Boot 中配置 {#_setup_with_spring_boot}

添加 Starter 依赖：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

启用 Advisor：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

随后，自动配置的 `ChatClient.Builder` 会使用 `ToolSearchToolCallingAdvisor` 替代默认的工具调用 Advisor，且默认使用正则表达式索引。
像往常一样注册你的工具即可：

```java
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
	return builder
		.defaultTools(new MyTools()) // 已建立索引，但不会预先发送给模型
		.build();
}
```

## 在非 Spring Boot 环境中配置 {#_setup_without_spring_boot}

添加 `spring-ai-tool-search-advisor`，选择一个 `ToolIndex`，并自行注册 Advisor：

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
	.toolIndex(new LuceneToolIndex())
	.build();

ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultTools(new MyTools())
	.defaultAdvisors(advisor) // 替换默认的 ToolCallingAdvisor
	.build();
```

`LuceneToolIndex` 需要类路径中存在 `lucene-core`，而 `VectorToolIndex` 需要 `spring-ai-vector-store`：该模块已将它们声明为可选依赖项。
`RegexToolIndex` 不需要任何额外依赖。

## 调用模型 {#_calling_the_model}

Advisor 会为每个会话维护一个索引，因此每次调用都需要会话 ID。
它从与 Memory Advisor 相同的形参中读取该 ID：

```java
String answer = chatClient.prompt()
	.user("""
		Help me plan what to wear today in Amsterdam.
		Please suggest clothing shops that are open right now.
		""")
	.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "session-42"))
	.call()
	.content();
```

当使用[会话内存](../memory/session/chat-client.md)时，`SessionAdvisors.session(sessionId)` 会设置相同的形参。
缺少会话 ID 的调用将因抛出 `IllegalArgumentException` 而失败。

本示例中使用的工具：

```java
class MyTools {

	@Tool(description = "Get the weather for a given location at a given time")
	String weather(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
		return weatherService.forecast(location, atTime);
	}

	@Tool(description = "Get the names of clothing shops in a location that are open at a given time")
	List<String> clothingShops(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAt) {
		return shopDirectory.openShops(location, openAt);
	}

	@Tool(description = "Get the current date and time in a location")
	String currentTime(String location) {
		return clock.now(location);
	}
}
```

## 选择索引 {#_choosing_an_index}

| 索引 | 实现 | 工具查找方式 |
| --- | --- | --- |
| 正则表达式（Starter 默认） | `RegexToolIndex` | 搜索查询中的单词，在工具名称和描述中进行匹配。无需额外依赖项。 |
| 关键字 | `LuceneToolIndex` | 对工具名称和描述进行全文搜索。 |
| 语义 | `VectorToolIndex` | 使用 `VectorStore` 计算查询与工具描述之间的相似度。 |
| 决策 | `DecisionToolIndex` | 通过[决策模型](../models/decision.md)判断哪些工具适用于该查询。 |

有关每个索引的详细信息，请参阅[工具搜索](./tool-search.md)。

## 何时使用工具搜索 {#_when_to_use_tool_search}

当工具定义与请求的其余部分相比体积较大时（例如拥有数十个工具或连接了多个 MCP 服务器），或者当模型在众多相似工具中频繁选错时，工具搜索会带来显著收益。
如果只有少数紧凑的工具且在每个会话中都会被用到，那么额外的一轮搜索所带来的开销将超过其节省的成本。

[发布博客](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)汇报了针对 28 个工具的基准测试结果：工具搜索使 OpenAI 每次请求消耗的 Token 减少了 34%，Gemini 减少了 60%，Anthropic 减少了 64%。
你的实际效果将取决于具体的工具与模型。

## 相关文档 {#_related_documentation}

- [工具搜索](./tool-search.md)
- [递归 Advisor](../advisors/recursive.md)
- [Spring AI 递归 Advisor](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)（博客）