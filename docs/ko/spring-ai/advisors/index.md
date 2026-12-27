# 어드바이저 (Advisors)

모든 `ChatClient` 호출은 일련의 어드바이저 체인(advisor chain)을 통해 실행됩니다.
어드바이저는 모델 호출 전후를 감싸며 실행되는 컴포넌트입니다. 모델이 요청을 확인하기 전에 요청을 변경하거나, 작성한 코드가 응답을 확인하기 전에 응답을 변경할 수 있으며, 모델을 두 번 이상 호출하거나 모델을 전혀 호출하지 않고 직접 응답할 수도 있습니다.
서블릿 컨테이너의 필터와 같은 역할을 `ChatClient`에서는 어드바이저가 수행합니다.

`ChatClient`의 대부분의 기능은 어드바이저로 구현되어 있습니다.
[세션 메모리](../memory/session/chat-client.md), [검색 증강 생성(RAG)](../rag/index.md), [도구 호출 루프](../tools/loop.md), [스키마 검증](../structured-output/validation.md), [가드레일](../resilience/guardrails.md) 및 로깅 등이 이에 해당합니다.
심지어 모델에 대한 호출 자체도 체인의 마지막 어드바이저에 의해 이루어집니다.
`ChatClient` 호출이 어떤 작업을 수행하는지 이해하려면 어드바이저 체인을 살펴보면 됩니다.
`ChatClient`를 기반으로 구축된 에이전트의 경우, 이 체인은 모델 이외의 에이전트 영역인 [하네스(harness)](../agents/index.md#agent-harness)의 중추 역할을 합니다.

## 4가지 규칙으로 보는 모델 {#advisor-model}

1. **호출은 정렬된 스택을 한 번 순회하는 과정입니다.**
   `ChatClient`는 호출에 포함된 어드바이저들을 지정된 순서(order)에 따라 정렬하고, 첫 번째 어드바이저부터 모델을 호출하는 마지막 어드바이저까지 차례대로 실행합니다.
   요청은 `ChatClientRequest`의 형태로 체인을 따라 내려가고, 응답은 `ChatClientResponse`의 형태로 다시 거슬러 올라옵니다.
2. **모든 어드바이저는 체인의 나머지 부분을 감싸며 실행됩니다.**
   각 어드바이저에는 다음 어드바이저를 호출하기 전에 실행되는 코드와, 다음 어드바이저가 반환된 후에 실행되는 코드가 있습니다.
   두 코드 모두 [세션](../memory/session/index.md)과 같이 개별 호출보다 오래 유지되는 상태를 읽고 쓸 수 있습니다.
3. **어드바이저는 체인의 나머지 부분에 발생할 작업을 결정합니다.**
   요청을 그대로 전달하거나, 체인의 나머지 부분을 두 번 이상 실행할 수도 있고, 체인을 전혀 실행하지 않고 직접 응답할 수도 있습니다.
4. **재귀 어드바이저는 그 뒤에 오는 어드바이저들을 여러 번 실행시킵니다.**
   재귀 어드바이저 앞에 위치한 어드바이저는 호출당 한 번 실행됩니다.
   재귀 어드바이저 뒤에 위치한 어드바이저는 해당 재귀 어드바이저의 라운드(round)마다 한 번씩 실행됩니다.

아래 섹션에서 각 규칙에 대해 자세히 설명합니다.

## 어드바이저 체인 {#_the_advisor_chain}

각 호출마다 `ChatClient`는 체인을 빌드합니다:

1. 빌더에 `defaultAdvisors(…)`로 등록된 어드바이저와 호출 시점에 `advisors(…)`로 추가된 어드바이저들을 가져옵니다.
2. 체인에 이미 `ToolCallingAdvisor`가 있거나 자동 등록이 비활성화되어 있지 않은 한, `ToolCallingAdvisor`를 추가합니다.
   호출 실행 중에 다른 어드바이저가 도구를 추가할 수 있으므로, 해당 호출에 도구가 지정되어 있지 않더라도 이 작업이 수행됩니다.
3. 체인의 끝에 `ChatModelCallAdvisor`와 `ChatModelStreamAdvisor`를 추가합니다.
   이 어드바이저들은 `.entity(…)`의 형식 지침이나 [네이티브 구조화된 출력](../structured-output/native.md)을 위한 스키마를 프롬프트에 추가하고, 채팅 모델을 호출합니다.
4. 어드바이저들을 순서(order)에 따라 정렬합니다.

다음 체인은 세션 메모리, 검색, 스키마 검증을 사용합니다:

![ChatClient 호출의 어드바이저 체인](/spring-ai/spring-ai-advisor-chain.svg)

체인은 실행되면서 소모됩니다. 각 어드바이저가 체인에서 다음 어드바이저를 꺼내오기 때문입니다.
따라서 `ChatClient`는 매 호출마다 새로운 체인을 빌드합니다.

각 어드바이저는 수행할 동작을 스스로 결정합니다:

- **요청을 전달하고, 요청이나 응답을 변경합니다.** `QuestionAnswerAdvisor`는 프롬프트에 문서를 추가하고, `SessionMemoryAdvisor`는 모델 호출 전의 마지막 요청 메시지와 호출 후의 응답을 저장합니다.
- **체인의 나머지 부분을 두 번 이상 실행합니다.** `ToolCallingAdvisor`는 각 도구 라운드마다 그 뒤에 있는 모든 항목을 다시 실행하며, `StructuredOutputValidationAdvisor`는 응답이 스키마와 일치하지 않을 때 동일하게 동작합니다.
  자세한 내용은 [재귀 어드바이저](./recursive.md)를 참조하세요.
- **체인의 나머지 부분을 호출하지 않고 직접 응답합니다.** `SafeGuardAdvisor`는 입력에 차단 단어가 포함된 경우 거절 응답을 반환하고, `SemanticCacheAdvisor`는 캐시된 응답을 반환합니다.

## 순서 (Order) {#_order}

`getOrder()`를 통해 반환되는 어드바이저의 순서는 체인 내에서의 위치를 결정합니다:

- 순서 값이 가장 낮은 어드바이저가 모델로 내려갈 때 가장 먼저 실행되고, 돌아오는 길에는 가장 마지막에 실행됩니다.
  체인은 스택과 유사하게 동작합니다.
- `Ordered.HIGHEST_PRECEDENCE`가 가장 낮은 값(가장 높은 우선순위)이고, `Ordered.LOWEST_PRECEDENCE`가 가장 높은 값(가장 낮은 우선순위)입니다.
- 순서가 동일한 어드바이저들의 실행 순서는 정의되어 있지 않습니다.

재귀 어드바이저와의 상대적 위치가 가장 중요하며, 도구 루프는 모든 체인이 기본적으로 포함하는 재귀 어드바이저입니다.
`ToolCallingAdvisor` 앞에 위치한 어드바이저는 호출당 한 번 실행됩니다.
그 뒤에 위치한 어드바이저는 도구 라운드마다 다시 실행되며, 각 중간 요청과 응답을 확인하게 됩니다.
예를 들어, `SessionTurnAdvisor`는 각 턴을 한 번만 기록하도록 루프 앞에 배치되고, `SessionMemoryAdvisor`는 이전 라운드의 도구 호출을 포함한 전체 대화 내용을 매 라운드에서 확인할 수 있도록 루프 뒤에 배치됩니다.

다른 모든 재귀 어드바이저에도 동일한 규칙이 적용되며, 라운드는 곱해집니다. 즉, 두 개의 재귀 어드바이저 뒤에 위치한 어드바이저는 두 어드바이저의 모든 라운드를 곱한 횟수만큼 실행됩니다.

| 어드바이저 | 기본 순서 | 위치 |
| --- | --- | --- |
| `SessionTurnAdvisor`, `MessageChatMemoryAdvisor`, `VectorStoreChatMemoryAdvisor`, `SemanticCacheAdvisor` | `HIGHEST_PRECEDENCE + 200` | 도구 루프 전 |
| `ToolCallingAdvisor`, `ToolSearchToolCallingAdvisor` | `HIGHEST_PRECEDENCE + 300` | 도구 루프 |
| `SessionMemoryAdvisor` | `HIGHEST_PRECEDENCE + 1000` | 도구 루프 내부 |
| `QuestionAnswerAdvisor`, `RetrievalAugmentationAdvisor`, `SafeGuardAdvisor`, `SimpleLoggerAdvisor` | `0` | 도구 루프 내부 |
| `StructuredOutputValidationAdvisor` | `LOWEST_PRECEDENCE - 2000` | 모델 호출만 반복될 수 있도록 모델과 가까운 위치 |
| `ChatModelCallAdvisor`, `ChatModelStreamAdvisor` | `LOWEST_PRECEDENCE` | 마지막: 모델 호출 |

내장된 어드바이저들은 빌더를 통해 순서를 변경할 수 있습니다.
`ChatClient`가 `ToolCallingAdvisor`를 자동으로 등록할 때 체인 내 그 뒤에서 `SessionMemoryAdvisor`와 같은 `MemoryAdvisor`를 발견하면, 해당 어드바이저의 자체 대화 히스토리 기능을 끄고 도구 라운드의 히스토리 관리를 그 메모리 어드바이저에 위임합니다.
`ToolCallingAdvisor`를 직접 등록하는 경우, 빌더에서 `disableInternalConversationHistory()`를 호출하여 동일한 동작을 구성할 수 있습니다.

## 어드바이저의 다중 실행 {#advisors-repeatable}

동일한 사용자 요청에 대해 어드바이저가 두 번 이상 실행될 수 있습니다:

- **자신보다 앞선 재귀 어드바이저의 매 라운드마다 한 번씩 실행됩니다.**
  기본 체인에서는 `ToolCallingAdvisor` 뒤에 위치한 모든 어드바이저가 도구 라운드마다 다시 실행됩니다.
- **애플리케이션이 요청을 다시 보낼 때 다시 실행됩니다.**
  실패 후의 재시도는 첫 번째 어드바이저부터 전체 체인을 다시 실행합니다.
  도구 호출이 확인을 기다린 후 [대화를 재개하는](../tools/confirmation.md#resuming) 호출도 마찬가지입니다.

따라서 어드바이저는 반복 실행 가능(repeatable)해야 합니다. 즉, 다시 실행되더라도 한 번만 실행된 것과 동일한 결과를 내야 합니다.

- **요청이나 응답만 변경하는 어드바이저는, 전달받은 요청으로부터 변경 사항을 계산하는 방식으로 작성하면 반복 실행이 가능합니다.**
  재귀 어드바이저는 매 라운드의 요청을 직접 생성합니다.
  어드바이저가 한 라운드에서 적용한 변경 사항은 다음 라운드의 요청에 포함되지 않으므로, 어드바이저가 이를 다시 적용하게 됩니다.
- **호출당 한 번만 수행되어야 하는 작업은 재귀 어드바이저 앞에 두어야 합니다.**
  `SessionTurnAdvisor`가 도구 루프 앞에 배치되는 이유가 바로 이것입니다.
- **두 번 이상 발생해서는 안 되는 작업은 기록이 필요합니다.**
  알림을 보내거나 계정에 요금을 청구하는 어드바이저는 호출 수명보다 오래 지속되는 저장소에서 해당 작업을 이미 수행했는지 먼저 확인해야 합니다.
  애플리케이션이 요청을 다시 보낼 때 어드바이저가 메모리에 유지하던 데이터는 남아있지 않습니다.

자신만의 어드바이저에서 이 규칙을 따르는 방법은 [어드바이저 작성하기](./custom.md#repeatable-advisors)를 참조하세요.

## 어드바이저 등록 {#_registering_advisors}

모든 호출에 필요한 어드바이저는 빌더에서 한 번만 등록하세요.
단일 호출에만 필요한 어드바이저는 해당 호출에 추가합니다:

```java
ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // 세션 메모리 어드바이저
	.defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // 검색(RAG)
	.build();

String answer = chatClient.prompt()
	.user(userText)
	.advisors(SessionAdvisors.session(sessionId)) // 세션 어드바이저를 위한 파라미터
	.advisors(new SimpleLoggerAdvisor()) // 이번 호출에만 적용되는 어드바이저
	.call()
	.content();
```

`advisors(…)`는 체인의 어드바이저에 파라미터를 전달하는 용도로도 사용됩니다.
`SessionAdvisors.session(sessionId)`는 `advisors(a -> a.param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId))`의 축약형이며, 이 키는 `MemoryAdvisor.CONVERSATION_ID`와 동일합니다.
각 어드바이저는 자신이 참조하는 파라미터에 대한 문서를 제공합니다.

로깅이나 도구 호출 어드바이저의 옵션과 같은 추가 구성은 [ChatClient의 어드바이저와 메모리](../chatclient/advisors.md)를 참조하세요.

## 요청, 응답 그리고 컨텍스트 {#_the_request_the_response_and_the_context}

`ChatClientRequest`는 `Prompt`와 컨텍스트 맵을 보유하고, `ChatClientResponse`는 `ChatResponse`와 동일한 컨텍스트를 보유합니다.
`ChatClient`는 `advisors(…)`로 전달된 파라미터로부터 각 호출의 컨텍스트를 생성하며, `.entity(…)`의 출력 형식과 같은 자체 항목도 추가합니다.

어드바이저는 컨텍스트를 사용하여 서로 정보를 주고받거나, 어드바이저 자신에게 정보를 전달합니다. 어드바이저는 호출이 내려가는 과정에서 컨텍스트에 항목을 넣고, 응답이 올라오는 과정에서 이를 읽을 수 있습니다.
요청과 응답의 `mutate()` 메서드는 변경된 복사본을 생성하며, 예를 들어 증강된 프롬프트를 포함하는 복사본을 만들 때 사용됩니다.

## 도구 호출 어드바이저 {#_the_tool_calling_advisor}

`ToolCallingAdvisor`는 모델을 호출하는 어드바이저를 제외하고 `ChatClient`가 자체적으로 추가하는 유일한 어드바이저입니다.
체인은 `ToolAdvisor`를 구현하는 어드바이저를 최대 하나만 가질 수 있으므로, 사용자가 직접 `ToolCallingAdvisor`나 `ToolSearchToolCallingAdvisor` 같은 서브클래스를 추가하면 기본 어드바이저가 대체됩니다.

도구 루프를 직접 실행하는 등의 목적으로 자동 등록을 비활성화하려면 다음과 같이 설정합니다:

- 자동 구성된 `ChatClient`의 모든 호출에 대해 비활성화하려면 `spring.ai.chat.client.tool-calling.enabled=false`로 설정합니다.
- 단일 호출에 대해 비활성화하려면 `.advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))`를 추가합니다.

자세한 내용은 [ToolCallingAdvisor](../tools/tool-calling-advisor.md) 및 [도구 호출 루프](../tools/loop.md)를 참조하세요.

## 관측 가능성 (Observability) {#_observability}

체인의 각 어드바이저는 관측 가능성을 지원합니다. `spring.ai.advisor` 관측 항목은 해당 어드바이저(이후에 실행되는 어드바이저 포함)에서 소요된 시간을 측정하며, 어드바이저의 이름과 순서를 포함합니다.
트레이스(trace)에서 호출의 어드바이저 체인은 중첩된 스팬(nested spans)으로 표시됩니다.
자세한 내용은 [관측 가능성](../observability/index.md#_chat_client_advisors)을 참조하세요.

## 어드바이저 API {#_the_advisor_api}

어드바이저 인터페이스는 `org.springframework.ai.chat.client.advisor.api` 패키지에 있습니다:

![Advisor API](/spring-ai/spring-ai-advisor-api.svg)

- `CallAdvisor`는 `call()`을 가로채고(advise), `StreamAdvisor`는 `stream()`을 가로챕니다.
  두 방식 모두에서 동작해야 하는 어드바이저는 두 인터페이스를 모두 구현합니다.
- `BaseAdvisor`는 요청과 응답을 변경하되 체인의 나머지 부분에 대한 호출 흐름을 제어할 필요가 없는 어드바이저를 위해, `before(…)`와 `after(…)` 두 메서드를 바탕으로 두 인터페이스를 모두 구현한 추상 클래스입니다.
- `CallAdvisorChain`과 `StreamAdvisorChain`은 다음 어드바이저를 호출합니다.
  이들의 `copy(after)` 메서드는 지정된 어드바이저 뒤에 오는 어드바이저들의 체인을 복사본으로 생성하며, 재귀 어드바이저가 이를 두 번 이상 호출할 때 사용합니다.
- `ToolAdvisor`와 `MemoryAdvisor`는 마커 인터페이스(marker interface)입니다.
  `ChatClient`는 체인에서 도구 호출 어드바이저와 메모리 어드바이저를 찾을 때 이 인터페이스들을 사용합니다.

구현 방법은 [어드바이저 작성하기](./custom.md)를 참조하세요.

## 이 섹션의 내용 {#_in_this_section}

- [기본 제공 어드바이저](./built-in.md)
- [어드바이저 작성하기](./custom.md)
- [재귀 어드바이저](./recursive.md)