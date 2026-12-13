# Recall

컴팩션(compaction)은 활성 뷰(active view)에서 오래된 메시지를 제외하여 프롬프트의 크기를 작게 유지합니다.
제외된 메시지들은 로그에 그대로 남아 있습니다.
리콜(Recall)은 이 메시지들을 다시 찾아내는 방법입니다. 즉, 작성한 코드나 도구(tool)를 통해 모델이 세션의 메시지를 대상으로 수행하는 키워드 검색입니다.

## 세션 검색하기 {#_searching_a_session}

`SessionService.searchEvents(id, query)`는 `EventQuery`가 찾은 메시지 이벤트를 가장 오래된 순서대로 한 번에 한 페이지씩 반환합니다.

```java
// 대소문자를 구분하지 않고 "invoice"를 포함하는 메시지의 첫 번째 페이지
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 지난 1주일 동안 두 단어를 모두 포함하는 메시지 중 20개 단위의 두 번째 페이지
EventQuery query = EventQuery.builder()
    .keywords("invoice", "refund")
    .matchMode(EventQuery.MatchMode.ALL)
    .since(Instant.now().minus(7, ChronoUnit.DAYS))
    .page(1)
    .pageSize(20)
    .build();
```

| 옵션 | 설명 |
| --- | --- |
| `keywords` | 하나 이상의 키워드로, 최대 20개이며 각 키워드는 최대 200자입니다. 대소문자를 구분하지 않고 메시지 텍스트에 키워드가 포함되어 있으면 일치합니다. 리터럴 텍스트로 처리되므로 `%`, `_`, `[`는 와일드카드로 동작하지 않습니다. |
| `matchMode` | 기본값인 `ANY`는 키워드 중 하나라도 포함된 메시지와 일치하며, `ALL`은 모든 키워드가 포함된 메시지와 일치합니다. |
| `messageTypes` | 검색할 메시지 유형입니다. 기본적으로 모든 유형을 검색합니다. |
| `since` | 마이크로초 단위까지 지정하여 이 시점 이후의 이벤트만 검색합니다. |
| `page`, `pageSize` | 일치 항목의 0부터 시작하는 페이지 번호와 페이지 크기입니다. 기본값은 10이며 최대 100입니다. 검색은 처음 1,000개의 일치 항목 내에서 페이징되며, 이를 초과하는 페이지는 거부됩니다. |

이러한 제한을 통해 단일 검색의 비용을 한정된 범위 내로 유지합니다. 저장소는 첫 번째 일치 항목부터 요청된 페이지까지의 일치 항목을 읽습니다.

검색이 다루는 범위는 프롬프트에 제공되는 [`EventFilter`](./event-filter.md)의 읽기 범위와 다음과 같은 차이점이 있습니다.

- **전체 로그.**
  검색은 컴팩션이 적용된 이벤트도 찾아냅니다.
  활성 뷰만 확인하지 않습니다.
- **텍스트 기반의 메시지만 대상.**
  다른 유형의 이벤트는 검색되지 않습니다.
  도구 결과는 메시지 텍스트 외부에 데이터를 보관하므로 검색되지 않습니다.
- **합성 이벤트(synthetic events) 제외.**
  요약(summary)은 로그가 여전히 보관하고 있는 내용을 반복할 뿐입니다.
- **단일 세션.**
  검색은 다른 세션을 읽지 않습니다.
  한 사용자의 세션들을 검색하려면 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)`으로 세션 목록을 조회한 후 각각 검색해야 합니다.
- **ASCII 이외의 문자는 저장소 설정을 따름.**
  ASCII 텍스트는 어디서나 동일한 방식으로 일치 여부를 판별합니다.
  그 외의 텍스트는 데이터베이스의 콜레이션(collation)에 따라 결정됩니다. 예를 들어 MySQL과 MariaDB는 기본적으로 악센트를 무시하므로 PostgreSQL과 달리 `cafe`로 `café`를 찾을 수 있습니다.
  데이터베이스는 키워드와 텍스트의 대소문자를 모두 일치시키므로(fold), 메시지는 항상 자신의 단어와 일치합니다.

`JdbcSessionRepository`는 SQL을 통해 검색을 실행합니다.
이를 구현하지 않은 리포지토리는 세션 로그를 읽고 메모리에서 일치 여부를 판별하는데, 이는 `EventQuery.apply(events)`가 수행하는 작업입니다.

## `conversation_search` 도구 {#session-recall-tool}

`SessionRecallTools`는 모델에 동일한 검색 기능을 도구 형태로 제공합니다.
모델은 컨텍스트에 더 이상 존재하지 않는 정보가 필요할 때 이 도구를 호출합니다.

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId)) // (1)
    .call()
    .content();
```

1. 도구는 도구 컨텍스트(tool context)에서 검색할 세션을 읽어옵니다.
   `String`이 아닌 값(예: `UUID`)은 텍스트로 처리됩니다.
   어드바이저(Advisor) 파라미터는 도구에 전달되지 않으므로 세션 ID를 어드바이저와 도구 컨텍스트 양쪽에 전달해야 합니다.
   두 곳 모두 동일한 키를 사용합니다.
   [도구에 세션 ID 전달하기](#session-recall-session-id)에서 이를 한 번만 전달하는 방법을 확인할 수 있습니다.

도구는 모델로부터 다음 인자를 받습니다.

| 인자 | 설명 |
| --- | --- |
| `query` | 쉼표로 구분된 하나 이상의 키워드입니다. 키워드는 리터럴 텍스트입니다. 예를 들어 `invoice, refund`는 두 단어를 찾고, `invoice refund`는 해당 정확한 구문을 찾습니다. |
| `match` | 기본값인 `any` 또는 `all`입니다. 다른 값이 들어오면 에러 텍스트를 반환합니다. |
| `page` | 0부터 시작하는 일치 항목의 페이지 번호입니다. |

결과는 가장 오래된 항목부터 한 페이지 분량의 JSON으로 반환됩니다.

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

페이지가 가득 차서 추가 일치 항목이 더 있을 수 있고 검색을 통해 해당 페이지를 계속 읽을 수 있는 경우에만 `nextPage`가 포함됩니다.
일치하는 항목이 없으면 도구는 "No results found."라고 응답하며, 이후 페이지에서는 "No more results."라고 응답합니다.
위의 제한 범위를 벗어난 쿼리에는 모델이 조치할 수 있는 에러 텍스트가 반환됩니다.

두 가지 빌더 옵션을 통해 한 번의 호출이 프롬프트에 추가하는 내용을 제한할 수 있습니다.

- `pageSize(n)`: 한 페이지당 일치 항목 수이며 기본값은 10입니다.
- `maxTextLength(n)`: 결과 텍스트의 최대 길이이며 기본값은 1000자입니다.
  더 긴 메시지는 포함된 첫 번째 키워드를 중심으로 발췌되며, 생략된 부분은 `…`로 표시됩니다.
  이 제한이 없으면 컴팩션으로 제거했던 내용을 검색을 통해 다시 프롬프트에 추가하게 될 수 있습니다.

검색은 현재 턴(turn)을 포함하여 전체 로그를 대상으로 하므로, 질문을 던진 메시지 자체가 검색 결과에 포함될 수도 있습니다.

모델은 세션 이름을 직접 지정하지 않습니다.
도구는 도구 컨텍스트의 세션만 검색하며 그 외의 것은 검색하지 않고, 오직 읽기 작업만 수행합니다.

## 도구에 세션 ID 전달하기 {#session-recall-session-id}

도구가 작동하려면 호출 시 도구 컨텍스트에 세션 ID가 포함되어 있어야 합니다.
이를 전달하는 데에는 두 가지 방법이 있습니다.

### 매 호출마다 전달하기 {#_pass_it_on_every_call}

위에서 살펴본 기본 방식입니다. `advisors(SessionAdvisors.session(sessionId))` 옆에 `toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))`를 함께 지정합니다.
작성한 코드에서 명시적으로 추가하지 않은 항목은 도구 컨텍스트에 전달되지 않습니다.

세션 ID를 누락한 호출은 모델이 검색을 시도할 때만 다음 두 가지 중 한 가지 방식으로 실패합니다.

- 도구 컨텍스트에 세션 ID가 없는 경우: 도구는 아무것도 검색하지 않고 모델에 검색을 사용할 수 없다고 알립니다.
- 도구 컨텍스트 자체가 전혀 없는 경우: `IllegalArgumentException`과 함께 호출이 실패합니다. Spring AI는 이 경우 `ToolContext`를 인자로 받는 도구를 호출하지 않습니다.

### 턴 어드바이저가 추가하도록 설정하기 {#_let_the_turn_advisor_add_it}

`sessionIdInToolContext(true)`를 설정하면 `SessionTurnAdvisor`가 자신이 어드바이스하는 모든 호출의 도구 컨텍스트에 세션 ID를 자동으로 추가합니다.
이렇게 하면 세션 ID를 한 번만 전달하면 됩니다.

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .sessionIdInToolContext(true)
        .build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

코드에서 도구 컨텍스트에 직접 설정한 세션 ID가 유지되며, 도구 컨텍스트의 다른 엔트리들도 그대로 보존됩니다.
이 옵션은 턴 어드바이저에 적용되므로 `SessionAdvisors` 또는 직접 작성한 `SessionTurnAdvisor`가 필요합니다. 메모리 어드바이저 단독으로는 ID를 추가하지 않습니다.

도구 컨텍스트는 세션 도구 전용이 아니기 때문에 이 옵션은 기본적으로 꺼져(off) 있습니다.
도구 컨텍스트는 해당 호출의 모든 도구에 전달됩니다.
이 옵션을 켜면 다음과 같은 영향이 발생합니다.

- `conversation_search`뿐만 아니라 **`ToolContext`를 인자로 받는 모든 도구가 세션 ID를 볼 수 있게 됩니다**.
- **MCP 서버가 세션 ID를 수신합니다.**
  Spring AI는 도구 컨텍스트의 엔트리들을 도구 호출의 메타데이터로서 MCP 서버에 전달합니다.
  이 옵션이 켜져 있으면 모델이 호출하는 모든 MCP 도구가 세션 ID를 해당 서버로 전달하게 됩니다.
  이를 방지하려면 해당 키를 제외하는 `ToolContextToMcpMetaConverter` 빈을 선언하십시오.

  ```java
  @Bean
  ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
      ToolContextToMcpMetaConverter defaults = ToolContextToMcpMetaConverter.defaultConverter();
      return toolContext -> {
          Map<String, Object> meta = new HashMap<>(defaults.convert(toolContext));
          meta.remove(SessionRecallTools.SESSION_ID_CONTEXT_KEY);
          return meta;
      };
  }
  ```

- **누락된 도구 컨텍스트로 인해 `ToolContext`를 받는 도구의 실행이 거부되지 않습니다.**
  이 옵션이 없으면 도구 컨텍스트가 없는 상태에서 해당 도구에 도달할 때 Spring AI가 호출을 실패 처리합니다.
  이 옵션을 사용하면 도구 컨텍스트가 비어 있지 않으므로 도구가 실행되지만, 해당 컨텍스트에는 세션 ID만 존재하고 도구가 예상하는 다른 엔트리는 없을 수 있습니다.

처음 두 가지 영향은 첫 번째 방식을 사용할 때도 코드에서 도구 컨텍스트에 세션 ID를 넣는 순간 동일하게 적용됩니다.
차이점은 첫 번째 방식의 경우 호출 단위로 코드를 통해 제어할 수 있다는 점입니다.