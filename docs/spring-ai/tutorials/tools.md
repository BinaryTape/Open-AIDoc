# 为模型提供工具

模型只能基于其训练数据和提示进行回答。
工具让它可以完成更多事情：模型请求你的应用程序运行一个 Java 方法，并使用其结果继续执行。
本教程将在[快速入门指南](../get-started/quickstart.md)中的应用程序基础上添加两个工具。

## 定义工具 {#_define_the_tools}

工具是使用 `@Tool` 注解的方法。
其描述向模型说明该工具的用途，因此请认真编写：

```java
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.context.i18n.LocaleContextHolder;

class DateTimeTools {

    @Tool(description = "Get the current date and time in the user's timezone")
    String getCurrentDateTime() {
        return LocalDateTime.now().atZone(LocaleContextHolder.getTimeZone().toZoneId()).toString();
    }

    @Tool(description = "Set a user alarm for the given time, provided in ISO-8601 format")
    void setAlarm(String time) {
        LocalDateTime alarmTime = LocalDateTime.parse(time, DateTimeFormatter.ISO_DATE_TIME);
        System.out.println("Alarm set for " + alarmTime);
    }
}
```

第一个工具为模型提供了它不具备的信息。
第二个工具则执行了一项操作。

## 将工具传递给 ChatClient {#_pass_the_tools_to_chatclient}

将该类的一个实例传递给请求的 `tools` 方法：

```java
@RestController
class AssistantController {

    private final ChatClient chatClient;

    AssistantController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/assistant")
    String assistant(@RequestParam String message) {
        return this.chatClient.prompt()
            .user(message)
            .tools(new DateTimeTools())
            .call()
            .content();
    }
}
```

如果想让这些工具在每个请求中都可用，可以在 `ChatClient.Builder` 上使用 `defaultTools` 进行一次性注册。

## 运行与测试 {#_run_and_test}

提出一个需要同时使用这两个工具的问题：

```shell
curl 'http://localhost:8080/assistant?message=Can+you+set+an+alarm+10+minutes+from+now'
```

模型决定调用 `getCurrentDateTime()`，然后使用其计算出的时间调用 `setAlarm(…)`。
你会在应用程序日志中看到 `Alarm set for …`，并且响应中会确认已设置闹钟。

## 发生了什么 {#_what_happened}

`ChatClient` 将工具定义与你的消息一同发送给模型。
模型返回一个调用工具的请求。
Spring AI 运行该方法，将结果返回给模型，并重复此过程，直到模型生成最终回答。
这个往返过程就是[工具调用循环](../tools/loop.md)，Spring AI 会自动为你运行它。

## 后续步骤 {#_next_steps}

- [定义工具](../tools/defining.md)涵盖了形参、描述以及以编程方式定义工具的方法。
- [工具调用确认](../tools/confirmation.md)在工具调用运行前请求人工批准。
- [使用 MCP 工具](../tools/mcp.md)使来自 MCP 服务器的工具可供模型使用。
- [工具搜索](../tools/tool-search.md)在应用程序拥有大量工具时提供帮助。