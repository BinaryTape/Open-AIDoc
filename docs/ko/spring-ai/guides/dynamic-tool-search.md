# Tool Search Tool을 활용한 동적 도구 검색 (Dynamic Tool Discovery)

AI 에이전트가 Slack, GitHub, Jira, MCP 서버 등 더 많은 서비스와 연결됨에 따라 도구 라이브러리가 급격히 증가하고 있습니다. 일반적인 멀티 서버 환경에서는 대화가 시작되기도 전에 50개 이상의 도구가 상당한 양의 토큰을 쉽게 소모할 수 있습니다. 더욱이 모델이 30개 이상의 유사한 이름을 가진 도구를 마주하게 되면 도구 선택 정확도가 저하됩니다.

[Anthropic이 최초로 도입한](https://www.anthropic.com/engineering/advanced-tool-use) ***Tool Search Tool*** 패턴은 이 문제를 해결합니다. 모든 도구 정의를 사전에 로드하는 대신, 모델이 필요에 따라(on-demand) 도구를 동적으로 검색합니다. 처음에는 검색 도구만 전달받고, 기능이 필요할 때 쿼리를 수행하여 관련된 도구 정의만 컨텍스트로 확장합니다.

Spring AI의 구현체는 수백 개의 도구에 대한 접근성을 완벽히 유지하면서도 OpenAI, Anthropic, Gemini 모델 전반에 걸쳐 ***34~64%의 토큰 절감***을 달성합니다.

## 소개 {#_introduction}

Tool Search Tool은 Spring AI의 [Recursive Advisors](../api/advisors-recursive.md)를 확장하여, Spring AI가 지원하는 ***모든 LLM 제공자***에서 동작하는 동적 도구 검색을 구현합니다.

***주요 이점:***

- ***토큰 절약*** - 검색된 도구 정의만 LLM에 전달됩니다.
- ***정확도 향상*** - 모델이 더 작고 관련된 도구 세트에서 도구를 선택하므로 선택 안정성이 향상됩니다.
- ***확장성*** - 컨텍스트 팽창(context bloat) 없이 수백 개의 도구를 관리할 수 있습니다.
- ***이식성*** - OpenAI, Anthropic, Gemini, Ollama 등 다양한 모델과 연동됩니다.

## 블로그 게시글 {#_blog_post}

📖 ***전체 튜토리얼:*** [Smart Tool Selection: Achieving 34-64% Token Savings with Spring AI’s Dynamic Tool Discovery](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)

블로그 게시글에서는 전체 구현 상세 내용, 성능 벤치마크 및 고급 사용 사례를 다룹니다.

## 빠른 시작 {#_quick_start}

### 의존성 설정 {#_dependencies}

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

스타터를 사용하면 별도의 Java 설정 없이 `application.properties`에서 어드바이저(Advisor)를 활성화할 수 있습니다:

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

전체 구성 프로퍼티 목록과 ToolIndex 선택 옵션은 [Tool Search Tool 자동 구성](../api/tools.md#tool-search-tool)을 참조하세요.

또는 수동으로 `@Bean`을 구성하기 위해 라이브러리만 추가할 수도 있습니다:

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

### 기본 사용법 {#_basic_usage}

```java
@SpringBootApplication
public class Application {

    @Bean
    CommandLineRunner demo(ChatClient.Builder builder, ToolIndex toolIndex) {
        return args -> {
            var advisor = ToolSearchToolCallingAdvisor.builder()
                .toolIndex(toolIndex)
                .build();

            ChatClient chatClient = builder
                .defaultTools(new MyTools())  // 수백 개의 도구가 등록되지만 초기에는 LLM에 전송되지 않음
                .defaultAdvisors(advisor)     // Tool Search Tool 활성화
                .build();

            var answer = chatClient.prompt("""
                Help me plan what to wear today in Amsterdam.
                Please suggest clothing shops that are open right now.
                """).call().content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        @Tool(description = "Get the weather for a given location at a given time")
        public String weather(String location,
            @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
            // implementation
        }

        @Tool(description = "Get clothing shop names for a given location at a given time")
        public List<String> clothing(String location,
                @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAtTime) {
            // implementation
        }

        @Tool(description = "Current date and time for a given location")
        public String currentTime(String location) {
            // implementation
        }

        // ... 잠재적으로 수백 개의 도구가 추가될 수 있음
    }
}
```

## 동작 방식 {#_how_it_works}

`ToolSearchToolCallingAdvisor`는 Spring AI의 `ToolCallingAdvisor`를 확장하여 동적 도구 검색을 구현합니다:

![Tool Search Tool Flow](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251208/spring-ai-tool-search-tool-calling-flow.png)

1. ***인덱싱(Indexing)***: 대화 시작 시 등록된 모든 도구가 `ToolIndex`에 인덱싱됩니다 (LLM으로 전송되지는 않음).
2. ***초기 요청(Initial Request)***: 오직 ***Tool Search Tool*** 정의만 LLM에 전송됩니다.
3. ***검색 호출(Discovery Call)***: LLM에 특정 기능이 필요할 때 쿼리를 통해 검색 도구를 호출합니다.
4. ***검색 및 확장(Search &amp; Expand)***: `ToolIndex`가 일치하는 도구를 찾고, 해당 도구 정의가 다음 요청에 추가됩니다.
5. ***도구 호출 준비(Tool Invocation)***: 이제 LLM은 검색 도구와 함께 발견된 도구 정의를 모두 확인합니다.
6. ***도구 실행(Tool Execution)***: 검색된 도구가 실행되고 결과가 반환됩니다.
7. ***응답(Response)***: LLM이 최종 답변을 생성합니다.

## 검색 전략 {#_search_strategies}

`ToolIndex` 인터페이스는 여러 검색 구현 방식을 지원합니다:

| 전략 | 구현체 | 적합한 사용 환경 |
| --- | --- | --- |
| ***시맨틱 (Semantic)*** | `VectorToolIndex` | 자연어 쿼리, 퍼지 매칭(fuzzy matching) |
| ***키워드 (Keyword)*** | `LuceneToolIndex` | 정확한 용어 일치, 알려진 도구 이름 |
| ***정규식 (Regex)*** | `RegexToolIndex` | 도구 이름 패턴 (`get_*_data`) |

사용 가능한 모든 구현체와 설정 옵션은 [Tool Search Tool](../api/tools.md#tool-search-tool)을 참조하세요.

## 성능 {#_performance}

28개의 도구를 사용한 사전 벤치마크 결과 상당한 토큰 절감 효과가 확인되었습니다:

| 모델 | Tool Search 적용 | 미적용 | 절감율 |
| --- | --- | --- | --- |
| Gemini | 2,165 토큰 | 5,375 토큰 | ***60%*** |
| OpenAI | 4,706 토큰 | 7,175 토큰 | ***34%*** |
| Anthropic | 6,273 토큰 | 17,342 토큰 | ***64%*** |

## 사용 시기 {#_when_to_use}

| Tool Search Tool 방식 | 기존 방식 |
| --- | --- |
| 시스템 내 도구가 20개 이상인 경우 | 도구 라이브러리가 작은 경우 (20개 미만) |
| 도구 정의가 5,000 토큰 이상을 소모하는 경우 | 모든 세션에서 모든 도구가 빈번하게 사용되는 경우 |
| 여러 서버로 구성된 MCP 기반 시스템을 구축하는 경우 | 도구 정의가 매우 단순하고 컴팩트한 경우 |
| 도구 선택 정확도 문제를 겪고 있는 경우 |  |

## 관련 문서 {#_related_documentation}

- [도구 호출 (Tool Calling)](../api/tools.md)
- [Recursive Advisors](../api/advisors-recursive.md)
- [ChatClient](../api/chatclient.md)

## 참고 자료 {#_references}

- [Anthropic Advanced Tool Use](https://www.anthropic.com/engineering/advanced-tool-use) - 최초의 패턴 설명
- [Spring AI Recursive Advisors Blog](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors) - 도구 검색 구현의 기반 기술