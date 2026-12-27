# メッセージメタデータ

ChatClient は、ユーザーメッセージとシステムメッセージの両方にメタデータを追加することをサポートしています。
メタデータは、AI モデルや下流の処理で使用できる、メッセージに関する追加のコンテキストや情報を提供します。

## ユーザーメッセージへのメタデータの追加 {#_adding_metadata_to_user_messages}

`metadata()` メソッドを使用して、ユーザーメッセージにメタデータを追加できます。

```java
// 個別のメタデータのキーと値のペアを追加
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// 一度に複数のメタデータエントリを追加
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

## システムメッセージへのメタデータの追加 {#_adding_metadata_to_system_messages}

同様に、システムメッセージにもメタデータを追加できます。

```java
// システムメッセージへのメタデータの追加
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-5.4-mini"))
    .user("Tell me a joke")
    .call()
    .content();
```

## デフォルトメタデータのサポート {#_default_metadata_support}

ChatClient のビルダーレベルでデフォルトのメタデータを設定することもできます。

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

## メタデータのバリデーション {#_metadata_validation}

ChatClient は、データの整合性を確保するためにメタデータを検証します。

- メタデータのキーを null または空にすることはできません
- メタデータの値を null にすることはできません
- Map を渡す場合、キーにも値にも null 要素を含めることはできません

```java
// これは IllegalArgumentException をスローします
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // 無効: キーが null
    .call()
    .content();

// これも IllegalArgumentException をスローします
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // 無効: 値が null
    .call()
    .content();
```

## メタデータへのアクセス {#_accessing_metadata}

メタデータは生成された UserMessage および SystemMessage オブジェクトに含まれており、メッセージの `getMetadata()` メソッドを介してアクセスできます。
これは、Advisor でメッセージを処理する場合や、会話履歴を調査する際に特に便利です。