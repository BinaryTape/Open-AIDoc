# 세션을 활용한 대화형 앱

모델은 이전 요청을 기억하지 못합니다.
이 튜토리얼에서는 각 사용자가 대화를 이어갈 수 있도록 [빠른 시작](../get-started/quickstart.md)의 애플리케이션에 [세션 메모리](../memory/session/index.md)를 추가합니다.

## 의존성 추가하기 {#_add_the_dependencies}

세션 스타터와 데이터베이스를 추가합니다.
이 튜토리얼에서는 임베디드 데이터베이스인 H2를 사용합니다:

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

`DataSource`를 사용할 수 있게 되면, Spring Boot는 `JdbcSessionRepository`와 `SessionService` 빈을 생성하고 임베디드 데이터베이스의 스키마를 초기화합니다.

## ChatClient에 세션 연결하기 {#_wire_sessions_into_chatclient}

`ChatClient`에 세션 어드바이저(advisors)를 추가합니다:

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

어드바이저는 대화의 모든 메시지를 세션에 저장하고, 다음 요청 시 이를 기반으로 프롬프트를 구성합니다.
압축(compaction) 설정은 긴 대화가 모델의 컨텍스트 윈도우(context window)를 초과하지 않도록 방지합니다. 모델로 전송되는 대화 부분이 20턴에 도달하면 마지막 10개 턴으로 줄어듭니다.
이전 메시지들은 저장된 세션에 그대로 유지됩니다.

## 매 호출마다 세션 ID 전달하기 {#_pass_a_session_id_with_every_call}

세션 ID는 하나의 대화를 식별합니다.
요청에서 세션 ID를 받아 어드바이저에 전달합니다:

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

아직 존재하지 않는 세션은 처음 사용할 때 생성됩니다.
세션 ID는 매 호출마다 필요합니다.
세션을 공유하면 서로 다른 사용자의 기록이 합쳐지므로 기본 세션은 제공되지 않습니다.

## 실행 및 테스트 {#_run_and_test}

모델에 정보를 전달한 후, 동일한 세션 ID를 사용하여 두 번째 요청에서 해당 내용에 대해 질문해 보세요:

```shell
curl 'http://localhost:8080/chat/alice?message=My+name+is+Alice'
curl 'http://localhost:8080/chat/alice?message=What+is+my+name'
```

두 번째 응답에 이름이 포함되어 반환됩니다.
`/chat/bob`과 같이 다른 세션 ID를 사용하는 요청은 별도의 대화를 시작합니다.

## 다음 단계 {#_next_steps}

- [세션 개념](../memory/session/concepts.md): 세션, 이벤트, 턴(turn) 및 뷰에 대해 설명합니다.
- [압축(Compaction)](../memory/session/compaction.md): 긴 대화를 다루기 위한 트리거와 전략을 설명합니다.
- [JDBC 세션 리포지토리](../integrations/stores/session-jdbc.md): 지원되는 데이터베이스 및 스키마 옵션 목록을 제공합니다.
- [ChatClient 연동](../memory/session/chat-client.md): 어드바이저에 대해 자세히 다룹니다.