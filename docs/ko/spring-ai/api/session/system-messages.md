# 시스템 메시지

시스템 메시지는 모델의 페르소나, 규칙, 출력 형식 등 모델이 어떻게 행동해야 하는지 알려줍니다.
세션은 이를 대화의 일부가 아닌 **설정(configuration)**으로 취급하며, 이 문서에서는 어떤 작업이 누구의 역할인지 설명합니다.

요약하자면 다음과 같습니다:

- **시스템 메시지를 세션 외부에 두세요.**
  코드에서 매 요청마다 시스템 프롬프트를 제공하고, 세션별 설정은 `Session.metadata`에 보관하세요.
  그러면 세션에는 대화 내용만 유지됩니다.
- **라이브러리는 기본적으로 이를 강제합니다.**
  `DefaultSessionService`는 `allowSystemMessages`가 활성화되어 있지 않으면 저장된 `SystemMessage`를 거부합니다.
  활성화된 경우 **가장 최근에 저장된 시스템 메시지가 우선 적용됩니다(wins)**. 즉, 이것이 세션의 시스템 프롬프트가 되며, 이전 메시지들은 대체되어 추후 컴팩션(compaction)이 발생할 때 뷰(view)에서 제외됩니다.
- **통합(Integration)**은 가장 최근에 저장된 시스템 메시지만 사용하고, 시스템 메시지를 맨 앞에 배치하며, 완전히 일치하는 중복을 제거하고, 도구 루프(tool loop) 내에서 기록을 다시 전송하지 않습니다.
  `SessionMemoryAdvisor`가 `ChatClient`를 위해 이 작업을 수행하며, 다른 통합 구현체는 이를 직접 처리해야 합니다.

## 대화인가, 설정인가? {#_conversation_or_configuration}

대화는 참여자(사용자, 어시스턴트, 어시스턴트가 호출하는 도구) 간에 주고받은 교환의 기록입니다.
각 항목은 특정 시점에 참여자가 말하거나 행동한 내용이며, 그 순서(위치)가 중요합니다.
세션이 저장하고, 필터링하며, 컴팩션하는 대상이 바로 이 기록입니다.

시스템 메시지는 대개 다른 사람, 즉 에이전트를 배포하는 개발자가 작성합니다.
다음과 같은 몇 가지 특성으로 인해 시스템 메시지는 설정으로 구분됩니다:

- **작성자가 다름:** 어떤 참여자도 이를 말하지 않으며, 코드나 템플릿에서 생성됩니다.
- **생명주기가 다름:** 애플리케이션과 함께 버전 관리되고 배포되며 모든 세션에 일괄 적용됩니다. 반면 대화 항목은 단일 세션에 속하며 변경되지 않습니다.
- **위치에 의미가 없음:** "항상 프랑스어로 답변하세요"라는 지침은 1번째 턴이나 50번째 턴이나 의미가 동일합니다.
- **모델 API에서 별도의 입력으로 취급함:** Anthropic의 `system` 파라미터, Gemini의 `system_instruction`, OpenAI의 `instructions` 등은 메시지 목록 외부에 위치합니다.

설정을 대화로 저장하면 메모리 프레임워크에서 잘 알려진 문제가 발생합니다. 애플리케이션이 프롬프트를 변경한 후에도 예전 프롬프트가 그대로 남아있거나, 요청마다 전송될 때 중복되고, 잘려 나가거나 요약되어 사라지며, 기록 내부에서 프롬프트를 다시 쓰면 프롬프트 캐싱(prompt caching)이 깨집니다.
따라서 대부분의 대화 메모리 프레임워크는 각 요청마다 시스템 프롬프트를 다시 전송하고 저장된 기록에서 제외하며, 세션 또한 동일한 접근 방식으로 설계되었습니다.

하지만 모든 지침(instruction)이 설정인 것은 아닙니다.
어떤 지침은 특정 시점에 발생하며 위치가 중요합니다. 예를 들어 "사용자가 방금 프리미엄으로 업그레이드했습니다", "이제 결제 담당 에이전트에게 인계됩니다"와 같은 경우입니다.
이러한 지침은 대화에 해당합니다. 사용자 메시지나 애플리케이션 자체의 이벤트로 전송하여 해당 턴과 함께 컴팩션되도록 하세요.

## 라이브러리가 수행하는 작업 {#_what_the_library_does}

`SessionService`, 저장소(repository) 및 컴팩션 전략(compaction strategies)이 이를 구현하고 있으므로, 이러한 규칙은 모든 통합에 적용됩니다.

**기본적으로 추가(append)한 내용만 저장하며 시스템 메시지는 저장하지 않습니다.**
라이브러리는 시스템 메시지를 직접 생성하거나 주입하지 않습니다. 로그에는 통합 구현체가 `appendEvent` 또는 `appendMessage`로 전달한 메시지만 정확히 보관됩니다.
`DefaultSessionService`는 `SystemMessage`를 감싸는 이벤트를 대안을 설명하는 `IllegalArgumentException`과 함께 거부합니다.
이를 통해 매 턴마다 시스템 프롬프트를 포함한 전체 프롬프트를 추가하는 커스텀 통합의 흔한 실수를 방지할 수 있습니다.
오직 `DefaultSessionService`만 이 규칙을 강제하며, 커스텀 `SessionService`나 `SessionRepository`에 직접 접근하는 경우에는 검사되지 않습니다.

**로그가 아닌 뷰(view)를 반환합니다.**
`getActiveMessages(id)` 및 `getEvents(id, EventFilter.active())`는 첫 번째 컴팩션 전까지는 로그 순서대로 뷰를 반환합니다. 컴팩션이 수행된 이후에는 고정(pin)된 최신 시스템 메시지로 뷰가 시작되고, 그 뒤로 요약(summary), 그리고 보존된 이벤트 및 이후 이벤트 순으로 이어집니다.
조회(read) 시에는 시스템 메시지의 중복이 제거되지 않으며, 이는 통합 구현체의 몫으로 남겨집니다.

**컴팩션: 가장 최근에 저장된 시스템 메시지가 우선 적용됩니다.**
시스템 메시지가 저장되어 있다면 가장 최신 메시지가 세션의 시스템 프롬프트가 됩니다. 새로운 시스템 메시지를 저장하면 이전 메시지를 대체하므로, 의도한 전체 내용을 담고 있어야 합니다.
컴팩션은 이 메시지를 뷰의 맨 처음에 고정하고 가리거나 요약하지 않으며, 이벤트나 턴 윈도우(turn window) 슬롯을 할당하지 않습니다. 단, 대화와 함께 전송되므로 토큰 예산(token budget)에서는 해당 토큰만큼 차감됩니다.
이전 메시지들은 대체됩니다. 다음 컴팩션 시 위치와 관계없이(유지되는 윈도우 내부에 있더라도) 이전 메시지들을 제외(cover)하며 결코 요약하지 않습니다.
저장된 시스템 메시지는 언제나 최대 하나만 활성 상태로 유지되므로, 매 턴마다 시스템 메시지를 저장하는 통합이더라도 뷰가 무한히 늘어나지는 않습니다.

## 통합(Integration)이 수행하는 작업 {#_what_the_integration_does}

모델로 전송되는 프롬프트를 구성하는 주체가 다음 단계를 담당합니다:

1. **매 요청마다 시스템 프롬프트를 제공합니다.** 코드에서 직접 전달하거나 `Session.metadata`로부터 렌더링하며, 세션에 추가하지 마세요.
2. **활성 뷰(active view)만 로드합니다**: `getActiveMessages(id)` 또는 `getEvents(id, EventFilter.active())`.
3. 로드된 기록에서 **가장 최근에 저장된 시스템 메시지만 사용**하고 시스템 메시지를 맨 앞에 둡니다. 많은 모델이 시작 위치에 있지 않은 시스템 메시지를 거부하거나 무시합니다.
4. 요청과 함께 제공된 시스템 메시지와 저장된 시스템 메시지가 동일한 경우처럼 **완전히 일치하는 중복은 제거합니다.** 프롬프트 캐싱을 위해 프롬프트가 바이트 단위로 안정적(byte-stable)으로 유지되도록 텍스트를 병합하거나 다시 작성하지 마세요.
5. **대화 내용만 영속화(persist)합니다**: 사용자 메시지, 모델의 응답, 도구 호출 및 결과.
6. **도구 호출 루프(tool-calling loop)에서는** 이미 기록을 포함하고 있는 프롬프트에 저장된 기록을 중복으로 추가하지 마세요.
7. 트리거가 발생하면 턴이 끝난 후 **컴팩션(Compact)**을 실행합니다.

`SessionMemoryAdvisor`는 `ChatClient`를 위해 이 모든 과정을 구현하고 있습니다.

![메모리 어드바이저가 프롬프트를 빌드하는 방법](/spring-ai/session/session-prompt-assembly-activity.svg)

시스템 프롬프트는 `defaultSystem` 또는 `.system(…)`에서 제공되며 영속화되지 않습니다. 어드바이저는 저장된 시스템 메시지 중 가장 최신의 메시지만 전송하고, 모든 `SystemMessage`를 맨 앞에 배치하며, 완전히 일치하는 중복은 한 번만 전송하고, 도구 루프 내에서는 해당 라운드의 프롬프트에 아직 포함되지 않은 기록만 앞에 추가합니다.

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a helpful travel assistant. Answer concisely in {language}.")
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

// 매 요청마다 Session.metadata에서 세션 설정을 렌더링합니다. 요청별
// .system(s -> s.text(...))는 기본 시스템 텍스트를 대체하므로 파라미터만 전달합니다.
String answer = chatClient.prompt()
    .system(s -> s.param("language", session.metadata().get("language")))
    .user(question)
    .advisors(SessionAdvisors.session(session.id()))
    .call()
    .content();
```

세션 서비스를 기반으로 자체 루프나 다른 프레임워크를 사용하여 직접 구축한 에이전트는 이 단계를 직접 구현해야 합니다: `getEvents(id, EventFilter.active())`를 읽고, 합성(synthetic)되지 않은 최신 `SYSTEM` 이벤트가 있다면 이를 저장된 프롬프트로 가져오며, 시스템 메시지를 맨 앞에 두고 텍스트 기준으로 중복을 제거한 뒤, 대화 메시지를 추가하고, 모델을 호출하며, 사용자 메시지와 응답만 영속화합니다.

## 시스템 메시지 저장이 허용되는 경우 {#_when_storing_a_system_message_is_acceptable}

매 요청마다 코드에서 지침을 제공할 수 없는 경우(예: 한 서비스에서 세션을 생성하고 해당 설정을 알지 못하는 다른 서비스에서 세션을 이어가는 경우) 시스템 메시지 저장이 지원됩니다.
기본적으로 비활성화되어 있으므로 먼저 활성화해야 합니다:

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(sessionRepository)
    .allowSystemMessages(true)
    .build();
```

또는 자동 구성을 사용하는 경우 `spring.ai.session.allow-system-messages=true`로 설정합니다.
그런 다음 세션의 시스템 프롬프트를 저장합니다. 새 시스템 프롬프트가 저장될 때까지 활성 상태로 유지되며 컴팩션으로부터 보호됩니다:

```java
sessionService.appendMessage(session.id(), new SystemMessage("Answer in French."));
// 이후: 최신 메시지가 우선 적용되며, 이전 메시지는 대체됩니다.
sessionService.appendMessage(session.id(), new SystemMessage("Answer in German."));
```

트레이드오프를 염두에 두어야 합니다. 코드가 변경되어도 저장된 메시지는 변경되지 않으며, 해당 토큰은 매 요청마다 전송되어 토큰 예산에 포함되고, 커스텀 루프에서는 여전히 최신 메시지를 선택하여 맨 앞에 배치하고 중복을 제거해야 합니다.