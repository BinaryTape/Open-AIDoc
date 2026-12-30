# 메시지 메타데이터

`ChatClient`는 사용자(user) 메시지와 시스템(system) 메시지 모두에 메타데이터를 추가하는 기능을 지원합니다.
메타데이터는 AI 모델이나 다운스트림 프로세싱에서 활용할 수 있도록 메시지에 대한 추가적인 컨텍스트와 정보를 제공합니다.

## 사용자 메시지에 메타데이터 추가하기 {#_adding_metadata_to_user_messages}

`metadata()` 메서드를 사용하여 사용자 메시지에 메타데이터를 추가할 수 있습니다.

```java
// 개별 메타데이터 키-값 쌍 추가
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// 한 번에 여러 메타데이터 항목 추가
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

## 시스템 메시지에 메타데이터 추가하기 {#_adding_metadata_to_system_messages}

마찬가지로 시스템 메시지에도 메타데이터를 추가할 수 있습니다.

```java
// 시스템 메시지에 메타데이터 추가
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-5.4-mini"))
    .user("Tell me a joke")
    .call()
    .content();
```

## 기본 메타데이터 지원 {#_default_metadata_support}

`ChatClient` 빌더 레벨에서 기본 메타데이터를 설정할 수도 있습니다.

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

## 메타데이터 유효성 검사 {#_metadata_validation}

`ChatClient`는 데이터 무결성을 보장하기 위해 메타데이터의 유효성을 검사합니다.

- 메타데이터 키는 null이거나 비어 있을 수 없습니다.
- 메타데이터 값은 null일 수 없습니다.
- `Map`을 전달할 때 키와 값 모두 null 요소를 포함할 수 없습니다.

```java
// IllegalArgumentException이 발생합니다.
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // 유효하지 않음: null 키
    .call()
    .content();

// 이 코드 역시 IllegalArgumentException이 발생합니다.
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // 유효하지 않음: null 값
    .call()
    .content();
```

## 메타데이터 접근하기 {#_accessing_metadata}

메타데이터는 생성된 `UserMessage` 및 `SystemMessage` 객체에 포함되며, 메시지의 `getMetadata()` 메서드를 통해 접근할 수 있습니다.
이는 어드바이저(advisor)에서 메시지를 처리하거나 대화 기록을 확인할 때 특히 유용합니다.