# 가이드: 동적 도구 탐색 (Dynamic Tool Discovery)

에이전트가 Slack, GitHub, Jira 또는 여러 MCP 서버와 같은 더 많은 서비스에 연결될수록 도구 라이브러리가 커집니다.
모든 도구 정의가 매 요청마다 모델에 전송되면 토큰이 소모되고, 모델은 유사한 여러 도구 중에서 올바른 도구를 선택할 확률이 낮아집니다.

[Anthropic이 설명한](https://www.anthropic.com/engineering/advanced-tool-use) 도구 검색 패턴(Tool search pattern)은 이를 해결합니다. 모델은 처음에 검색 도구만 전달받고, 필요한 기능을 검색한 다음, 검색된 도구의 정의만 전달받습니다.
Spring AI는 도구 호출(Tool calling)을 지원하는 모든 챗 모델에서 동작하는 `ToolSearchToolCallingAdvisor`를 통해 이를 구현합니다.

이 가이드에서는 설정 과정을 단계별로 설명합니다.
모든 옵션에 대한 참조 정보는 [도구 검색 (Tool Search)](./tool-search.md)을 확인하세요.

## 작동 방식 {#_how_it_works}

`ToolSearchToolCallingAdvisor`는 [`ToolCallingAdvisor`](./tool-calling-advisor.md)를 확장하므로 도구 호출 루프도 함께 실행합니다.

![Tool search flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

1. **인덱싱(Indexing).** 요청의 도구들은 세션당 한 번 `ToolIndex`에 인덱싱됩니다.
   도구 세트가 변경될 때만 다시 인덱싱됩니다.
2. **첫 번째 요청(First request).** 모델은 검색 도구의 정의만 전달받습니다.
3. **검색(Search).** 모델에 특정 기능이 필요하면, 필요한 기능에 대한 설명과 함께 검색 도구를 호출합니다.
4. **확장(Expansion).** `ToolIndex`가 일치하는 도구를 반환하고, advisor는 다음 요청의 도구 목록에 해당 도구들의 정의를 추가합니다.
5. **도구 호출(Tool calls).** 모델은 찾은 도구들을 호출하며, 모델이 응답할 때까지 루프가 계속됩니다.

## Spring Boot 환경에서 설정 {#_setup_with_spring_boot}

starter 의존성을 추가합니다.

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

advisor를 활성화합니다.

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

그러면 자동 구성된 `ChatClient.Builder`가 기본 도구 호출 advisor 대신 기본적으로 정규식 인덱스를 사용하는 `ToolSearchToolCallingAdvisor`를 사용합니다.
도구는 평소와 같이 등록합니다.

```java
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
	return builder
		.defaultTools(new MyTools()) // 인덱싱되지만, 사전에 모델로 전송되지는 않음
		.build();
}
```

## Spring Boot 없는 환경에서 설정 {#_setup_without_spring_boot}

`spring-ai-tool-search-advisor`를 추가하고, `ToolIndex`를 선택한 후 advisor를 직접 등록합니다.

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
	.toolIndex(new LuceneToolIndex())
	.build();

ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultTools(new MyTools())
	.defaultAdvisors(advisor) // 기본 ToolCallingAdvisor를 대체함
	.build();
```

`LuceneToolIndex`는 클래스패스에 `lucene-core`가 필요하고, `VectorToolIndex`는 `spring-ai-vector-store`가 필요합니다. 해당 모듈은 이들을 선택적 의존성(optional dependency)으로 선언합니다.
`RegexToolIndex`는 추가 의존성이 필요하지 않습니다.

## 모델 호출하기 {#_calling_the_model}

advisor는 각 세션별로 인덱스를 유지하므로 모든 호출에는 세션 ID가 필요합니다.
메모리 advisor와 동일한 파라미터에서 세션 ID를 읽어옵니다.

```java
String answer = chatClient.prompt()
	.user("""
		Help me plan what to wear today in Amsterdam.
		Please suggest clothing shops that are open right now.
		""")
	.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "session-42"))
	.call()
	.content();
```

[세션 메모리](../memory/session/chat-client.md)를 사용할 때 `SessionAdvisors.session(sessionId)`가 동일한 파라미터를 설정합니다.
세션 ID가 없는 호출은 `IllegalArgumentException`을 발생시키며 실패합니다.

이 예제에서 사용된 도구는 다음과 같습니다.

```java
class MyTools {

	@Tool(description = "Get the weather for a given location at a given time")
	String weather(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
		return weatherService.forecast(location, atTime);
	}

	@Tool(description = "Get the names of clothing shops in a location that are open at a given time")
	List<String> clothingShops(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAt) {
		return shopDirectory.openShops(location, openAt);
	}

	@Tool(description = "Get the current date and time in a location")
	String currentTime(String location) {
		return clock.now(location);
	}
}
```

## 인덱스 선택 {#_choosing_an_index}

| 인덱스 | 구현체 | 도구 검색 방식 |
| --- | --- | --- |
| 정규 표현식 (starter의 기본값) | `RegexToolIndex` | 도구 이름 및 설명에서 검색 쿼리의 단어를 매칭합니다. 추가 의존성이 필요하지 않습니다. |
| 키워드 | `LuceneToolIndex` | 도구 이름 및 설명에 대한 전체 텍스트 검색(Full-text search)을 수행합니다. |
| 시맨틱 | `VectorToolIndex` | `VectorStore`를 사용하여 도구 설명과 쿼리 간의 유사도를 측정합니다. |
| 의사 결정 | `DecisionToolIndex` | 쿼리에 적용할 도구를 판단하는 [의사 결정 모델(decision model)](../models/decision.md)을 사용합니다. |

각 인덱스에 대한 자세한 내용은 [도구 검색 (Tool Search)](./tool-search.md)을 참조하세요.

## 도구 검색을 사용해야 하는 경우 {#_when_to_use_tool_search}

수십 개의 도구나 여러 MCP 서버가 있는 경우처럼 나머지 요청에 비해 도구 정의의 크기가 크거나, 모델이 유사한 여러 도구 중에서 잘못된 도구를 선택할 때 도구 검색이 유용합니다.
모든 세션에서 사용되는 소수의 간결한 도구만 있는 경우에는 추가적인 검색 라운드로 인해 절약되는 비용보다 더 많은 비용이 발생합니다.

[출시 발표 블로그 게시물](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)에 보고된 28개 도구를 사용한 벤치마크에 따르면, 도구 검색을 통해 요청당 토큰이 OpenAI에서 34%, Gemini에서 60%, Anthropic에서 64% 감소했습니다.
실제 결과는 사용하는 도구와 모델에 따라 달라질 수 있습니다.

## 관련 문서 {#_related_documentation}

- [도구 검색 (Tool Search)](./tool-search.md)
- [재귀적 Advisor (Recursive Advisors)](../advisors/recursive.md)
- [Spring AI Recursive Advisors](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors) (블로그 게시물)