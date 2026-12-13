# Tool Search Tool

AI 에이전트가 Slack, GitHub, Jira, MCP 서버 등 더 많은 서비스에 연결됨에 따라 도구 라이브러리도 빠르게 증가합니다. 일반적인 멀티 서버 환경에서는 대화가 시작되기도 전에 50개 이상의 도구가 집계되어 ***55,000개 이상의 토큰***을 쉽게 소비할 수 있습니다. 또한 모델이 유사한 이름을 가진 30개 이상의 도구를 마주하게 되면 도구 선택 정확도가 저하됩니다.

`ToolSearchToolCallingAdvisor`는 기본 `ToolCallingAdvisor`를 **점진적 도구 공개(progressive tool disclosure)** 패턴 구현체로 대체하여 이 문제를 해결합니다. 도구 정의를 모델에 한 번에 미리 전송하는 대신 필요에 따라 점진적으로 노출합니다. OpenAI, Anthropic, Gemini를 대상으로 한 벤치마크 결과, 대규모 도구 카탈로그에 대한 접근성을 유지하면서도 ***34~64%의 토큰 절감*** 효과를 보여주었습니다. 측정 결과 및 방법론에 대한 자세한 내용은 [Smart Tool Selection 블로그 포스트](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)를 참조하세요.

이 페이지는 해당 어드바이저, `ToolIndex` 전략, 설정 및 Spring Boot 자동 구성에 대한 레퍼런스입니다. 더 넓은 도구 호출 아키텍처에서 이 어드바이저가 갖는 개념적 위치는 [수백 개의 도구로 확장하기(Scaling to Hundreds of Tools)](./tools.md#scaling-to-hundreds-of-tools)를 참조하세요.

## 동작 원리 {#how-it-works}

![Tool Search Tool Calling Flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor`는 `ToolCallingAdvisor`를 상속하며 루프의 초기화 및 반복별 훅(hook)을 오버라이드합니다. 런타임 흐름은 다음과 같습니다.

1. ***인덱싱(Indexing)*** — 세션 시작 시 등록된 모든 도구가 구성된 `ToolIndex`에 인덱싱됩니다. ***이때 모델에는 어떤 도구 정의도 전송되지 않습니다.***
2. ***초기 요청(Initial request)*** — LLM에 대한 첫 번째 요청에는 내장된 `toolSearchTool` 정의만 포함됩니다.
3. ***탐색 호출(Discovery call)*** — 모델에 특정 기능이 필요할 때 자연어 쿼리로 `toolSearchTool`을 호출합니다.
4. ***검색 및 확장(Search &amp; expand)*** — `ToolIndex`가 일치하는 도구를 찾고, 해당 도구 정의가 다음 반복을 위해 대화에 추가됩니다.
5. ***도구 호출(Tool invocation)*** — 이제 관련 도구 정의를 갖추게 된 모델이 일반적인 도구 호출을 수행합니다.
6. ***도구 실행(Tool execution)*** — `ToolCallingManager`가 탐색된 도구를 실행하고 그 결과를 반환합니다.
7. ***응답(Response)*** — 모델이 도구 실행 결과를 사용하여 최종 답변을 생성합니다.

인덱싱된 도구 세트는 세션별로 격리되며(참조: [세션 스코핑](#session-scoping)), 동시 대화는 격리된 인덱스를 갖습니다.

## 사용 시기 {#when-to-use}

***적합한 경우:***

- `ChatClient`에 10개 이상의 도구가 등록되어 있는 경우.
- 도구 정의가 요청당 10K 이상의 토큰을 소비하는 경우.
- 집계된 도구 카탈로그가 방대한 멀티 서버 MCP 환경인 경우.
- 대규모 도구 세트로 인해 도구 선택 정확도 문제가 발생하는 경우.

***기본 `ToolCallingAdvisor`를 유지해야 하는 경우:***

- 도구 라이브러리가 작은 경우(10개 미만).
- 모든 세션에서 모든 도구가 빈번하게 사용되는 경우.
- 도구 정의가 매우 단순하여 검색을 위한 왕복 호출(round-trip) 비용이 절감되는 토큰 비용보다 큰 경우.

## 설치 {#installation}

가장 간단한 설정을 위해 Spring Boot 스타터를 사용하세요 (Lucene 및 자동 구성 포함):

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

또는 수동 구성을 위해 라이브러리를 직접 사용할 수도 있습니다:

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

## 빠른 시작 {#quick-start}

가장 빠른 방법은 자동 구성을 사용하는 것입니다. 아래의 [Spring Boot 자동 구성](#spring-boot-auto-configuration)을 참조하세요. 수동 구성을 위한 코드는 다음과 같습니다:

```java
// 1. ToolIndex 구성 (시맨틱, 키워드, 또는 정규식)
@Bean
ToolIndex toolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}

// 2. 어드바이저 빌드
var toolSearchAdvisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .maxResults(5)
    .build();

// 3. ChatClient에 등록 — 도구가 인덱싱되지만 LLM에 미리 전송되지는 않음
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(new MyTools())
    .defaultAdvisors(toolSearchAdvisor)
    .build();

// 4. 요청 수행 — 어드바이저 컨텍스트를 통해 세션 ID 제공
String answer = chatClient.prompt("Help me plan what to wear today in Amsterdam")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .call()
    .content();
```

## 세션 스코핑 {#session-scoping}

`ToolSearchToolCallingAdvisor`는 도구를 ***세션별로*** 인덱싱합니다. 세션 ID에 따라 요청이 참조하는 도구 인덱스가 결정되므로, 멀티 테넌트 및 멀티 대화 격리가 가능합니다.

호출자는 모든 요청마다 세션 ID를 제공해야 합니다. 기본적으로 어드바이저는 어드바이저 컨텍스트의 `MemoryAdvisor.CONVERSATION_ID` 키에서 세션 ID를 읽어옵니다:

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

애플리케이션에서 세션 식별자를 다른 키(예: `tenantId` 또는 `userId`)로 전달하는 경우, `sessionIdKeyName(…)`(또는 해당 프로퍼티)을 통해 조회 키를 변경할 수 있습니다:

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info
대화 ID가 포함된 메모리 어드바이저(`SessionAdvisors`를 사용한 표준 패턴 또는 deprecated된 `MessageChatMemoryAdvisor`)가 구성되어 있다면, 컨텍스트에 이미 동일한 키가 존재하므로 메모리 설정을 통해 세션 스코핑을 "무료로" 얻을 수 있습니다.
:::

## 검색 전략 {#search-strategies}

`ToolIndex` 인터페이스는 검색 구현을 추상화합니다. 기본적으로 네 가지 전략이 제공됩니다:

| 전략 | 구현체 | 적합한 사용처 |
| --- | --- | --- |
| ***시맨틱 (Semantic)*** | `VectorToolIndex` | 자연어 쿼리, 유사 매칭, 새로운 표현 등 — 호출자가 도구 이름을 직접 지정하기보다 필요한 작업을 설명하는 경우 |
| ***키워드 (Keyword)*** | `LuceneToolIndex` | 정확한 용어 매칭, 빠른 검색, 이미 알려진 어휘 사용 시 |
| ***정규식 (Regex)*** | `RegexToolIndex` | 도구 이름 패턴(예: `get_*_data`) 사용 시. 의존성이 없는 경량 기본값 |
| ***디시전 (Decision)*** | `DecisionToolIndex` | 자연어 요청에서 적합한 도구를 선택하고 일치하는 도구가 없을 때는 제외해야 하는 경우. `DecisionModel` 필요 |

### `VectorToolIndex` (시맨틱) {#vector-tool-index}

임베딩 기반 유사도 검색을 사용합니다. 호출자가 필요한 것을 자연어로 설명할 때 가장 적합합니다.

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

`VectorStore` 빈이 필요합니다(예: `spring-ai-starter-vector-store-pgvector` 사용). 인덱싱 시 도구 이름과 설명이 임베딩되며, `toolSearchTool`의 쿼리가 임베딩되어 상위 K개 일치 항목이 반환됩니다.

### `LuceneToolIndex` (키워드) {#lucene-tool-index}

키워드 기반 검색을 위해 Apache Lucene을 사용합니다. 빠르며 임베딩 모델이 필요하지 않습니다.

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // 기본 최소 점수 0.25
    // return new LuceneToolIndex(0.4f);   // 사용자 정의 최소 점수 임계값
}
```

최소 점수 임계값 미만의 결과는 자동으로 제외됩니다. 더 엄격하게 선별하려면 임계값을 높이고, 더 유연하게 매칭하려면 낮추세요.

### `RegexToolIndex` (패턴) {#regex-tool-index}

도구 이름을 대상으로 정규식 패턴 매칭을 사용합니다. 도구 이름이 엄격한 명명 규칙(예: `get_*`, `***database***`)을 따르는 경우에 유용합니다. 추가 의존성이 전혀 없습니다.

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

명시적인 `tool-index-type`이 구성되지 않았을 때의 기본 인덱스입니다.

### `DecisionToolIndex` (디시전) {#decision-tool-index}

키워드나 임베딩을 매칭하는 대신, [의사결정 모델(Decision Model)](../decision.md)을 사용하여 요청에 적합한 도구를 선택합니다.
요청과 도구 설명 사이에 공유되는 단어가 거의 없거나, 잘못된 도구를 반환하는 것보다 아무 도구도 반환하지 않는 것이 더 나은 경우에 가장 적합합니다.

키워드 및 벡터 인덱스는 요청을 처리할 수 있는 도구가 전혀 없더라도 항상 가장 가까운 일치 항목을 반환합니다.
반면 `DecisionToolIndex`는 아무것도 반환하지 않을 수 있습니다.
각 검색마다 단일 호출을 통해 모델에 다음 두 가지 질문을 던집니다:

- 요청에 가장 잘 맞는 도구는 무엇인가?
- 요청에 맞는 도구가 하나라도 존재하는가?

두 번째 질문에 대한 모델의 확신도(confidence)가 적용 임계값(applicability threshold)보다 낮으면 검색 결과로 아무런 도구도 반환하지 않습니다.

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // 모델이 특정 도구가 적합하다고 확신해야 하는 정도
            .minimumRelevance(0.0)         // 이보다 낮은 확률의 도구는 제외
            .build();
}
```

| 빌더 메서드 | 기본값 | 설명 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 적어도 하나의 도구가 적합하다고 모델이 확신해야 하는 정도. 이 값 미만이면 도구가 반환되지 않습니다. 잘못된 도구를 호출하는 것이 호출하지 않는 것보다 더 나쁜 경우 이 값을 높이세요. |
| `minimumRelevance(double)` | `0.0` | 도구가 반환되기 위해 필요한 최저 확률. 0이면 모델이 0 초과의 확률을 부여한 모든 도구가 반환됩니다. |
| `options(DecisionOptions)` | 모델의 기본값 | 모델 이름 등 모델에 대한 모든 호출과 함께 전송되는 옵션입니다. |

반환된 각 도구는 모델이 부여한 확률을 `relevanceScore()`로 갖습니다.
모델이 선택한 도구가 맨 앞에 오며, 확률이 `minimumRelevance` 미만이 아닌 한 반환됩니다.
다른 도구들은 확률 순으로 뒤따르며, 확률이 0을 초과하는 도구만 반환됩니다.
따라서 명확한 요청의 경우 기본값이 10인 `maxResults`보다 적은 수의 도구를 반환하는 경우가 많습니다.

예를 들어, "bill Acme Corp for last month"는 단어를 공유하지 않더라도 `createInvoice`를 찾아내며, "what is the capital of Peru"에는 어떤 도구도 반환하지 않습니다.

추가로 알아두어야 할 사항:

- 요청의 `categoryFilter`는 이름이나 설명에 해당 필터를 포함하는 도구로 검색을 제한하며, 일치하는 도구가 없으면 무시됩니다.
- 세션에 도구가 하나만 있는 경우, 모델에는 해당 도구가 적합한지만 질문하며 그 확률이 점수가 됩니다.
- 알 수 없거나 비어 있는 세션은 모델을 호출하지 않고 도구를 반환하지 않습니다.
- 모델이 답변을 거부하면 도구가 반환되지 않습니다.

검색할 때마다 세션의 모든 도구가 모델로 전송됩니다.
이는 수십 개의 도구에는 잘 작동하지만, 도구가 추가될 때마다 프롬프트 크기가 커집니다.
수백 개의 도구를 다룰 때는 `VectorToolIndex`와 같은 더 비용이 적게 드는 인덱스로 먼저 후보군을 좁힌 다음, `DecisionToolIndex`가 해당 후보군 중에서 선택하도록 하세요.

## 구성 {#configuration}

`ToolSearchToolCallingAdvisor.Builder`는 `ToolCallingAdvisor.Builder`를 상속하며 검색 관련 옵션을 추가로 제공합니다. 상속된 설정에 대해서는 [ToolCallingAdvisor 빌더 옵션](./tool-calling-advisor.md#builder-options)을 참조하세요.

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 사용할 검색 구현체입니다. | ***필수*** |
| `maxResults(Integer)` | `toolSearchTool` 호출당 반환되는 도구 레퍼런스의 최대 개수입니다. `null`인 경우 LLM이 결정합니다(기본 제공 도구 설명에는 5개로 힌트가 제공됨). | `null` |
| `systemMessageSuffix(String)` | 모델에게 `toolSearchTool` 사용 방법을 안내하기 위해 시스템 메시지 뒤에 추가되는 사용자 정의 프롬프트 접미사입니다. | 기본 제공 템플릿 (`DEFAULT_SYSTEM_PROMPT_SUFFIX.md` 참조) |
| `referenceToolNameAccumulation(boolean)` | `true`인 경우, 이전의 모든 `toolSearchTool` 호출에서 탐색된 도구 이름이 누적되어 주입됩니다. `false`인 경우 가장 최근 턴의 결과(해당 턴 내의 모든 병렬 `toolSearchTool` 호출 포함)만 사용됩니다. | `true` |
| `sessionIdKeyName(String)` | 대화/세션 ID를 조회하는 데 사용되는 어드바이저 컨텍스트 키입니다. | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | 세션 도구 인덱스를 메모리에서 해제할 시점을 결정합니다. [인덱스 제거](#index-eviction)를 참조하세요. | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex` 인터페이스 및 관련 타입들(`ToolSearchRequest`, `ToolSearchResponse`, `ToolReference`)은 `org.springframework.ai.tool.toolsearch` 패키지의 `spring-ai-tool-search-tool` 모듈에 위치합니다. 기본 제공 구현체들(`LuceneToolIndex`, `VectorToolIndex`, `RegexToolIndex`)도 이 모듈에 포함되어 있습니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-tool</artifactId>
</dependency>
```

```java
public interface ToolIndex {

    void indexTool(String sessionId, ToolReference toolReference);

    /** 기본 구현은 indexTool을 반복 호출합니다. */
    void indexTools(String sessionId, List<ToolReference> toolReferences);

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

모든 작업은 `sessionId`를 기준으로 격리(scoped)됩니다. 역할 기반 필터링이 포함된 데이터베이스 기반 카탈로그나 캐시된 원격 도구 레지스트리와 같이 커스텀 검색 전략이 필요한 경우 `ToolIndex`를 직접 구현하세요.

## 인덱스 제거 {#index-eviction}

세션별 도구 인덱스는 메모리를 사용합니다. `ToolIndexEvictionStrategy`는 이를 언제 해제할지 결정합니다.

기본 전략(`LruEvictionStrategy(1000)`)은 최대 1,000개의 활성 세션을 유지하며, 한도를 초과하면 가장 오랫동안 사용되지 않은(least-recently-used) 세션을 제거합니다. 세션을 즉시 해제하려면(예: 로그아웃 시) `advisor.evictSession(sessionId)`을 호출하세요.

제거(Eviction) 작업은 백그라운드 스레드 없이 각 요청 시점에 지연 평가(lazily evaluated)됩니다.

다섯 가지 기본 제공 전략이 제공됩니다:

| 전략 | 동작 방식 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)` (***기본값***) | 활성 세션 수가 `maxSessions`를 초과하면 가장 오랫동안 사용되지 않은 세션을 제거합니다. |
| `NeverEvictStrategy.INSTANCE` | 자동으로 제거하지 않습니다. `evictSession()`이 명시적으로 호출될 때까지 인덱스가 유지됩니다. |
| `AlwaysEvictStrategy.INSTANCE` | 모든 요청 전에 세션 인덱스를 지워 매 턴마다 전체 재인덱싱을 강제합니다. 테스트 목적이거나 매 요청마다 도구 세트가 변경될 때 유용합니다. |
| `TtlEvictionStrategy(duration)` | 마지막 접근 시간이 지정된 TTL을 초과한 세션을 제거합니다. |
| `CompositeEvictionStrategy(strategies…)` | 여러 전략에 위임하며, 위임된 전략 중 ***어느 하나라도*** 요청하면 세션을 제거합니다. |

```java
// 기본값: LRU 한도 1000개 세션 — 별도 설정 불필요
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 절대 제거하지 않음 — 세션 수명주기를 직접 관리
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 항상 제거 — 요청마다 재인덱싱 (테스트에 유용)
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// 커스텀 한도를 가진 LRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 30분 이상 유휴 상태인 세션 제거
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new TtlEvictionStrategy(Duration.ofMinutes(30)))
    .build();

// 조합: TTL + LRU 한도
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new CompositeEvictionStrategy(
        new TtlEvictionStrategy(Duration.ofMinutes(30)),
        new LruEvictionStrategy(200)))
    .build();
```

## Spring Boot 자동 구성 {#spring-boot-auto-configuration}

`spring-ai-starter-tool-search-advisor` 스타터는 보일러플레이트 없는 설정을 제공합니다. 단 하나의 프로퍼티로 활성화할 수 있습니다:

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

활성화되면 자동 구성은 다음을 수행합니다:

- `ToolCallingAdvisor.Builder<?>` 타입의 `ToolSearchToolCallingAdvisor.Builder` 빈을 등록합니다. 기본 빌더에 선언된 `@ConditionalOnMissingBean` 조건 덕분에 기본 `ToolCallingAdvisor`를 투명하게 대체하므로, `ChatClient` 코드를 변경할 필요가 없습니다. 기본 메커니즘에 대한 자세한 내용은 [커스텀 ToolAdvisor: 자동 구성 연동](./tools.md#custom-tool-advisor-autoconfig)을 참조하세요.
- 애플리케이션에서 명시적으로 선언하지 않는 한 `ToolIndex` 빈을 자동으로 등록합니다.

### `ToolIndex` 자동 선택 {#tool-index-auto-selection}

`spring.ai.chat.client.tool-search-advisor.tool-index-type`을 설정하여 구현체를 선택합니다:

| 값 | 구현체 | 요구사항 |
| --- | --- | --- |
| `regex` (***기본값***) | `RegexToolIndex` | 추가 의존성 없음 |
| `lucene` | `LuceneToolIndex` | 클래스패스에 `org.apache.lucene:lucene-core` 필요 (스타터에 번들로 포함됨) |
| `vector` | `VectorToolIndex` | 애플리케이션 컨텍스트에 `VectorStore` 빈 필요 |
| `decision` | `DecisionToolIndex` | 애플리케이션 컨텍스트에 `DecisionModel` 빈 필요 |

애플리케이션에서 직접 선언한 커스텀 `ToolIndex` 빈이 항상 우선 적용됩니다. `@ConditionalOnMissingBean`에 의해 자동 구성된 빈은 건너뜁니다.

### 구성 프로퍼티 레퍼런스 {#properties-reference}

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | 어드바이저 활성화 여부. `true`인 경우 기본 `ToolCallingAdvisor`를 대체합니다. | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex` 구현체: `regex`, `lucene`, `vector`, `decision`. | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 검색 호출당 반환되는 도구 레퍼런스의 최대 개수입니다. `null`인 경우 기본 제공 기본값을 사용합니다. | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | 시스템 메시지에 추가되는 커스텀 프롬프트 접미사입니다. `null`인 경우 기본 제공 템플릿을 사용합니다. | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | `true`인 경우 모든 검색 턴에 걸쳐 도구 이름을 누적하고, `false`인 경우 가장 최근 턴(해당 턴의 모든 병렬 호출 포함)만 유지합니다. | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 대화/세션 ID를 전달하는 어드바이저 컨텍스트 키입니다. | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | 어드바이저 체인 내에서 이 어드바이저의 위치입니다. | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRU 제거 전략에서 유지할 최대 활성 세션 수입니다. | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | 유휴 세션의 TTL입니다. 설정 시 복합 LRU+TTL 전략이 사용됩니다. `java.time.Duration` 형식의 문자열(예: `30m`, `1h`)을 지원합니다. | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | 검색 결과에 포함될 최소 Lucene 점수입니다. `tool-index-type=lucene`일 때 적용됩니다. | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | 도구가 반환되기 전 적어도 하나의 도구가 적합하다고 결정 모델이 확신해야 하는 정도입니다. `tool-index-type=decision`일 때 적용됩니다. | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | 도구가 반환되기 위해 필요한 최저 확률입니다. `tool-index-type=decision`일 때 적용됩니다. | `0.0` |

### 구성 예시 {#example-configurations}

***커스텀 임계값 및 TTL 제거가 적용된 Lucene:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=lucene
spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold=0.4
spring.ai.chat.client.tool-search-advisor.eviction.ttl=30m
```

***벡터 검색 (`VectorStore` 빈 필요):***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
```

***모델이 적합하다고 확신할 때만 도구를 반환하는 디시전 인덱스 (`DecisionModel` 빈 필요):***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=decision
spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold=0.7
```

***멀티 테넌트 배포를 위한 커스텀 세션 ID 키:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
spring.ai.chat.client.tool-search-advisor.session-id-key-name=tenantId
```

## 함께 보기 {#see-also}

- [도구 호출: 수백 개의 도구로 확장하기(Tool Calling: Scaling to Hundreds of Tools)](./tools.md#scaling-to-hundreds-of-tools) — 개념적 개요
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 기본 클래스 및 상속된 빌더 옵션
- [도구 호출 확인: Tool Search Tool(Tool Call Confirmation: Tool Search Tool)](./tool-call-confirmation.md#tool-search) — 사람의 확인이 필요한 공개된 도구의 일시 중지
- [스마트 도구 선택: 34–64% 토큰 절감(Smart Tool Selection: 34–64% Token Savings)](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov) (2025년 12월) — 벤치마크 및 방법론
- [동적 도구 탐색 가이드(Dynamic Tool Discovery guide)](../../guides/dynamic-tool-search.md) — 실습 예제