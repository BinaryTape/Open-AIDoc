# 基于会话的对话应用

模型不会记住先前的请求。
本教程在[快速入门](../get-started/quickstart.md)应用程序的基础上添加[会话内存](../memory/session/index.md)，以便每个用户都能进行连续对话。

## 添加依赖项 {#_add_the_dependencies}

添加 session starter 和一个数据库。
本教程使用 H2 这一嵌入式数据库：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

在有可用的 `DataSource` 时，Spring Boot 会创建一个 `JdbcSessionRepository` 和一个 `SessionService` bean，并初始化嵌入式数据库的架构。

## 将会话装配到 ChatClient 中 {#_wire_sessions_into_chatclient}

将 session advisor 添加到 `ChatClient`：

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}
```

Advisor 会将对话中的每条消息存储在会话中，并在下一次请求时根据这些消息构建 prompt。
压缩设置可防止长对话超出模型的上下文窗口：当发送给模型的对话部分达到 20 轮时，它会被缩减为最近的 10 轮。
更早的消息仍会保留在已存储的会话中。

## 每次调用时传递会话 ID {#_pass_a_session_id_with_every_call}

会话 ID 用于标识单次对话。
从请求中获取该 ID 并传递给 Advisor：

```java
@RestController
class ConversationController {

    private final ChatClient chatClient;

    ConversationController(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    @GetMapping("/chat/{sessionId}")
    String chat(@PathVariable String sessionId, @RequestParam String message) {
        return this.chatClient.prompt()
            .user(message)
            .advisors(SessionAdvisors.session(sessionId))
            .call()
            .content();
    }
}
```

尚不存在的会话将在首次使用时创建。
每次调用都需要提供会话 ID。
这里没有默认会话，因为共享会话会合并不同用户的历史记录。

## 运行与测试 {#_run_and_test}

向模型提供一些信息，然后在具有相同会话 ID 的第二次请求中就该信息进行提问：

```shell
curl 'http://localhost:8080/chat/alice?message=My+name+is+Alice'
curl 'http://localhost:8080/chat/alice?message=What+is+my+name'
```

第二个回答将包含该名称。
使用不同会话 ID（例如 `/chat/bob`）的请求将开启一段独立的对话。

## 后续步骤 {#_next_steps}

- [会话概念](../memory/session/concepts.md)解释了会话、事件、轮次（turn）和视图。
- [压缩](../memory/session/compaction.md)介绍了针对长对话的触发器和策略。
- [JDBC 会话仓库](../integrations/stores/session-jdbc.md)列出了受支持的数据库以及架构选项。
- [ChatClient 集成](../memory/session/chat-client.md)详细介绍了 Advisor。