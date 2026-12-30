# Chat Client API

`ChatClient`는 AI 모델과의 통신을 위한 플루언트(fluent) API를 제공합니다.
동기 및 스트리밍 프로그래밍 모델을 모두 지원합니다.

::: info
`ChatClient`에서 명령형 및 리액티브(reactive) 프로그래밍 모델을 함께 사용하는 것과 관련된 내용은 이 문서 하단의 [구현 노트](./index.md#_implementation_notes)를 참조하세요.
:::

플루언트 API에는 AI 모델에 입력으로 전달되는 [프롬프트(Prompt)](../prompts/index.md#_prompt)의 구성 요소를 빌드하는 메서드가 포함되어 있습니다.
`Prompt`는 AI 모델의 출력과 동작을 안내하는 지침 텍스트를 포함합니다.
API 관점에서 프롬프트는 메시지 컬렉션으로 구성됩니다.

AI 모델은 두 가지 주요 메시지 유형을 처리합니다. 사용자가 직접 입력하는 사용자 메시지(user message)와 대화를 유도하기 위해 시스템에서 생성하는 시스템 메시지(system message)입니다.

이러한 메시지에는 종종 플레이스홀더(placeholder)가 포함되며, 런타임에 사용자 입력을 기반으로 치환되어 사용자 입력에 맞게 AI 모델의 응답을 맞춤화합니다.

사용할 AI 모델의 이름이나 생성된 출력의 무작위성 또는 창의성을 제어하는 temperature 설정과 같이 지정할 수 있는 프롬프트 옵션도 있습니다.

## Implementation Notes {#_implementation_notes}

`ChatClient`에서 명령형과 리액티브 프로그래밍 모델을 함께 사용하는 것은 이 API의 고유한 특징입니다.
일반적으로 애플리케이션은 리액티브이거나 명령형 중 하나만을 사용하며, 둘 다 사용하는 경우는 흔치 않습니다.

- Ollama 및 Mistral AI와 같이 Spring의 `RestClient` 및 `WebClient`를 기반으로 구축된 공급자(Provider)는 일반 호출에는 `RestClient`를 사용하고 스트리밍에는 `WebClient`를 사용합니다.
  HTTP 클라이언트를 커스터마이징할 때는 두 가지를 모두 구성해야 합니다.
  이러한 공급자를 통해 스트리밍을 수행하는 명령형 애플리케이션에는 리액티브 스택(예: `spring-boot-starter-webflux`)이 필요합니다.
  스트리밍이 아닌 일반 호출은 리액티브 애플리케이션에서도 블로킹(blocking) 방식으로 동작합니다.
- OpenAI, Anthropic, Google GenAI와 같이 벤더 SDK를 기반으로 구축된 공급자는 호출과 스트리밍 모두에 SDK 자체의 HTTP 클라이언트를 사용하므로, `RestClient`나 `WebClient`가 필요하지 않습니다.
- 도구 호출(Tool calling)은 명령형으로 동작합니다. 도구는 블로킹 방식으로 실행되며, 스트리밍 호출 시에는 Reactor의 bounded elastic 스케줄러에서 실행됩니다.
- 내장 어드바이저(built-in advisor)는 표준 호출의 경우 블로킹 작업을 수행하고, 스트리밍 호출의 경우 비블로킹 작업을 수행합니다.
  어드바이저 스트리밍 호출에 사용되는 Reactor 스케줄러는 각 Advisor 클래스의 Builder를 통해 구성할 수 있습니다.

## In This Section {#_in_this_section}

- [Creating and Calling a Client](./basics.md)
- [Responses and Streaming](./responses.md)
- [Defaults and Mutation](./defaults.md)
- [Working with Multiple Chat Models](./multiple-models.md)
- [Message Metadata](./metadata.md)
- [Advisors and Memory](./advisors.md)
- [Response Metadata and Token Usage](./response-metadata.md)

`ChatClient`를 기반으로 에이전트를 빌드하려면 [에이전트(Agents)](../agents/index.md) 섹션의 [ChatClient를 활용한 에이전트](../agents/chat-client.md)를 참조하세요.