# 訊息元資料

ChatClient 支援向使用者訊息和系統訊息新增元資料。
元資料提供有關訊息的額外上下文和資訊，可供 AI 模型或下游處理使用。

## 向使用者訊息新增元資料 {#_adding_metadata_to_user_messages}

你可以使用 `metadata()` 方法向使用者訊息新增元資料：

```java
// 新增個別的元資料鍵值組
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// 一次新增多個元資料項目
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

## 向系統訊息新增元資料 {#_adding_metadata_to_system_messages}

同樣地，你也可以向系統訊息新增元資料：

```java
// 向系統訊息新增元資料
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-5.4-mini"))
    .user("Tell me a joke")
    .call()
    .content();
```

## 預設元資料支援 {#_default_metadata_support}

你也可以在 ChatClient builder 層級設定預設元資料：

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

## 元資料驗證 {#_metadata_validation}

ChatClient 會驗證元資料以確保資料完整性：

- 元資料鍵（key）不能為 null 或為空
- 元資料值（value）不能為 null
- 傳入 Map 時，鍵和值都不能包含 null 元素

```java
// 這會拋出 IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // 無效：null 鍵
    .call()
    .content();

// 這也會拋出 IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // 無效：null 值
    .call()
    .content();
```

## 存取元資料 {#_accessing_metadata}

元資料會包含在產生的 UserMessage 和 SystemMessage 物件中，並可透過訊息的 `getMetadata()` 方法進行存取。
這在 advisor 中處理訊息或檢視對話歷程記錄時特別有用。