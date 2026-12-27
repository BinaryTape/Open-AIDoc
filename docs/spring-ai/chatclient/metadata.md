# 消息元数据

ChatClient 支持向用户消息和系统消息添加元数据。
元数据提供了有关消息的额外上下文和信息，可供 AI 模型或下游处理使用。

## 向用户消息添加元数据 {#_adding_metadata_to_user_messages}

你可以使用 `metadata()` 方法向用户消息添加元数据：

```java
// 添加单个元数据键值对
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// 一次性添加多个元数据条目
Map<String, Object> userMetadata = Map.of(
    "messageId", "msg-123",
    "userId", "user-456",
    "timestamp", System.currentTimeMillis()
);

String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata(userMetadata))
    .call()
    .content();
```

## 向系统消息添加元数据 {#_adding_metadata_to_system_messages}

同样，你也可以向系统消息添加元数据：

```java
// 向系统消息添加元数据
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-5.4-mini"))
    .user("Tell me a joke")
    .call()
    .content();
```

## 默认元数据支持 {#_default_metadata_support}

你还可以在 ChatClient 的 Builder 级别配置默认元数据：

```java
@Configuration
class Config {
    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder
            .defaultSystem(s -> s.text("You are a helpful assistant")
                .metadata("assistantType", "general")
                .metadata("version", "1.0"))
            .defaultUser(u -> u.text("Default user context")
                .metadata("sessionId", "default-session"))
            .build();
    }
}
```

## 元数据验证 {#_metadata_validation}

ChatClient 会验证元数据以确保数据完整性：

- 元数据键（key）不能为 null 或为空
- 元数据值（value）不能为 null
- 传递 Map 时，键和值都不能包含 null 元素

```java
// 这将抛出 IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // 无效：null 键
    .call()
    .content();

// 这也将抛出 IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // 无效：null 值
    .call()
    .content();
```

## 访问元数据 {#_accessing_metadata}

元数据包含在生成的 UserMessage 和 SystemMessage 对象中，可以通过消息的 `getMetadata()` 方法进行访问。
这在 Advisor 中处理消息或检查对话历史记录时特别有用。