# 基于 Tool Search Tool 的动态工具发现

随着 AI Agent 连接到更多服务——Slack、GitHub、Jira、MCP 服务器——工具库迅速膨胀。典型的多服务器设置很容易包含 50 多个工具，在任何对话开始之前就会消耗大量 token。更糟糕的是，当模型面对 30 多个命名相似的工具时，工具选择的准确率会明显下降。

***Tool Search Tool***（工具搜索工具）模式[由 Anthropic 首创](https://www.anthropic.com/engineering/advanced-tool-use)，解决了这一问题：模型无需预先加载所有工具定义，而是按需发现工具。它最初仅接收一个搜索工具，在需要相关功能时进行查询，并将相关工具定义扩展到上下文中。

Spring AI 的实现可在 OpenAI、Anthropic 和 Gemini 模型中实现 ***34-64% 的 token 节省***，同时保持对数百个工具的完整访问能力。

## 简介 {#_introduction}

Tool Search Tool 扩展了 Spring AI 的 [Recursive Advisors](../api/advisors-recursive.md)，以实现适用于 Spring AI 支持的***任何 LLM 提供商***的动态工具发现。

***主要优势：***

- ***节省 token*** - 仅将发现的工具定义发送给 LLM
- ***提高准确率*** - 模型从更小、更相关的集合中选择工具更为可靠
- ***可扩展性*** - 管理数百个工具而不会导致上下文膨胀
- ***可移植性*** - 适用于 OpenAI、Anthropic、Gemini、Ollama 等

## 博客文章 {#_blog_post}

📖 ***完整教程：***[智能工具选择：利用 Spring AI 的动态工具发现实现 34-64% 的 Token 节省](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)

该博客文章涵盖了完整的实现细节、性能基准测试以及高级用例。

## 快速入门 {#_quick_start}

### 依赖项 {#_dependencies}

使用 Spring Boot starter 可以进行最简单的设置（包含 Lucene 和自动配置）：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-tool-search-advisor'
}
```

:::

使用该 starter 时，只需在 `application.properties` 中启用 advisor 即可——无需任何 Java 配置：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有关配置属性的完整列表和 ToolIndex 选择选项，请参阅 [Tool Search Tool 自动配置](../api/tools.md#tool-search-tool)。

或者，仅添加库以进行手动 `@Bean` 配置：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tool-search-advisor'
}
```

:::

### 基本用法 {#_basic_usage}

```java
@SpringBootApplication
public class Application {

    @Bean
    CommandLineRunner demo(ChatClient.Builder builder, ToolIndex toolIndex) {
        return args -> {
            var advisor = ToolSearchToolCallingAdvisor.builder()
                .toolIndex(toolIndex)
                .build();

            ChatClient chatClient = builder
                .defaultTools(new MyTools())  // 注册了上百个工具，但最初并不会发送给 LLM
                .defaultAdvisors(advisor)     // 激活 Tool Search Tool
                .build();

            var answer = chatClient.prompt("""
                Help me plan what to wear today in Amsterdam.
                Please suggest clothing shops that are open right now.
                """).call().content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        @Tool(description = "Get the weather for a given location at a given time")
        public String weather(String location,
            @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
            // 实现代码
        }

        @Tool(description = "Get clothing shop names for a given location at a given time")
        public List<String> clothing(String location,
                @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAtTime) {
            // 实现代码
        }

        @Tool(description = "Current date and time for a given location")
        public String currentTime(String location) {
            // 实现代码
        }

        // ... 可能还有数百个工具
    }
}
```

## 工作原理 {#_how_it_works}

`ToolSearchToolCallingAdvisor` 扩展了 Spring AI 的 `ToolCallingAdvisor`，以实现动态工具发现：

![Tool Search Tool Flow](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251208/spring-ai-tool-search-tool-calling-flow.png)

1. ***索引***：在对话开始时，所有已注册的工具都会在 `ToolIndex` 中建立索引（但**不会**发送给 LLM）
2. ***初始请求***：仅将 ***Tool Search Tool*** 的定义发送给 LLM
3. ***发现调用***：当 LLM 需要相应功能时，它会携带查询调用搜索工具
4. ***搜索与扩展***：`ToolIndex` 找到匹配的工具，并将其定义添加到下一个请求中
5. ***工具调用***：LLM 现在可以看到搜索工具以及已发现的工具定义
6. ***工具执行***：执行已发现的工具并返回结果
7. ***响应***：LLM 生成最终回答

## 搜索策略 {#_search_strategies}

`ToolIndex` 接口支持多种搜索实现：

| 策略 | 实现 | 最适用于 |
| --- | --- | --- |
| ***语义 (Semantic)*** | `VectorToolIndex` | 自然语言查询、模糊匹配 |
| ***关键字 (Keyword)*** | `LuceneToolIndex` | 精确词项匹配、已知工具名称 |
| ***正则表达式 (Regex)*** | `RegexToolIndex` | 工具名称模式 (`get_*_data`) |

有关所有可用实现和配置选项，请参阅 [Tool Search Tool](../api/tools.md#tool-search-tool)。

## 性能 {#_performance}

包含 28 个工具的初步基准测试显示了显著的 token 节省：

| 模型 | 启用 Tool Search | 未启用 | 节省比例 |
| --- | --- | --- | --- |
| Gemini | 2,165 tokens | 5,375 tokens | ***60%*** |
| OpenAI | 4,706 tokens | 7,175 tokens | ***34%*** |
| Anthropic | 6,273 tokens | 17,342 tokens | ***64%*** |

## 适用场景 {#_when_to_use}

| Tool Search Tool 方式 | 传统方式 |
| --- | --- |
| 系统中包含 20 个以上的工具 | 小型工具库（<20 个工具） |
| 工具定义消耗 >5K 个 token | 所有工具在每个会话中都被频繁使用 |
| 构建具有多个服务器的 MCP 支持系统 | 工具定义非常紧凑 |
| 遇到工具选择准确率问题 |  |

## 相关文档 {#_related_documentation}

- [Tool Calling](../api/tools.md)
- [Recursive Advisors](../api/advisors-recursive.md)
- [ChatClient](../api/chatclient.md)

## 参考资料 {#_references}

- [Anthropic Advanced Tool Use](https://www.anthropic.com/engineering/advanced-tool-use) - 原始模式描述
- [Spring AI Recursive Advisors Blog](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors) - 工具搜索实现的基础