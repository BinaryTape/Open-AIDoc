---
title: "에이전트"
---

# 에이전트 {#_title}

<style>@media (max-width: 640px) { .doc .imageblock.agent-loop { float: none; } }</style>

<a id="agentic-loop"></a>

![에이전틱 루프: LLM이 추론하고 계획하며, 도구가 환경에 작용하고, 메모리가 컨텍스트를 유지하며, 목표가 달성되면 루프가 종료됩니다](/spring-ai/agent-loop.svg)

에이전트는 모델이 다음에 수행할 작업을 스스로 결정하는 애플리케이션입니다. 도구를 호출하고, 결과를 읽으며, 작업이 완료될 때까지 이를 반복합니다.
[Simon Willison의 정의](https://simonwillison.net/2025/Sep/18/agents/)에 따르면, LLM 에이전트는 목표를 달성하기 위해 루프 내에서 도구를 실행합니다.

루프의 각 단계는 컨텍스트를 구성하고, 모델이 액션을 선택하도록 하며, 결과를 관찰한 다음, 다음 단계를 위한 컨텍스트를 구성합니다.
Spring AI에서는 [챗 모델](../models/chat.md)이 두뇌 역할을 하고, [도구(tools)](../tools/index.md) 및 [MCP 도구](../tools/mcp.md)가 신체 역할을 하며, [세션 메모리](../memory/session/index.md)가 여러 요청에 걸쳐 컨텍스트를 유지합니다.

<div style="clear: both"></div>

Spring AI는 에이전트를 구축하는 두 가지 방법을 제공합니다. 두 방식은 동일한 모델, 도구, MCP 클라이언트 및 세션 메모리를 공유하며 함께 동작할 수 있습니다:

- Spring AI의 안정적인 플루언트(fluent) API인 [`ChatClient`](../chatclient/index.md): 도구 호출 루프와 어드바이저(advisors)가 에이전트를 구성합니다. 자세한 내용은 [ChatClient를 활용한 에이전트](./chat-client.md)를 참고하세요.
- 모든 종류의 에이전트를 위한 타입 안전한(type-safe) 추상화인 `Agent<I, O>`(현재 인큐베이팅 중이며 Spring AI 3.0에 포함될 예정): `ModelGraphAgent`는 에이전트를 그래프로 구축하고, `GraphAgent`는 에이전트들을 합성(compose)합니다. 자세한 내용은 [`Agent<I, O>`](./foundations.md)를 참고하세요.

## 에이전트 하네스(The Agent Harness) {#agent-harness}

모델 자체는 텍스트를 예측할 뿐입니다.
모델을 에이전트로 탈바꿈시키는 것은 모델을 둘러싼 *하네스(harness)*입니다. LangChain의 [The Anatomy of an Agent Harness](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness)의 표현을 빌리자면, 모델 자체를 제외한 모든 코드, 설정 및 실행 로직을 의미합니다.
간단히 말해, **에이전트 = 모델 + 하네스**입니다.
하네스는 루프를 실행하고, 모델에 도구를 제공하며, 컨텍스트와 메모리를 관리하고, 입출력을 검증하며, 발생한 상황을 기록합니다.

Spring AI에서는 `ChatClient` 또는 `ModelGraphAgent`를 사용하여 에이전트의 하네스를 구축할 수 있습니다:

|  | `ChatClient` | `ModelGraphAgent` |
| --- | --- | --- |
| 상태 | 안정(Stable). | 인큐베이팅(Incubating) 중, Spring AI 3.0에 포함 예정. |
| 하네스 | 모델에 의해 구동되는 [도구 호출 루프](../tools/loop.md)를 감싸는 클라이언트의 [어드바이저 체인](../advisors/index.md). | 각 모델 호출과 도구 실행이 하나의 단계가 되며, 결정론적(deterministic) 단계 및 사람의 승인을 위한 일시 정지 단계가 함께 포함된 그래프. |
| 입력과 출력 | 프롬프트를 입력으로 받고, 텍스트 또는 타입이 지정된 [구조화된 출력](../structured-output/index.md)을 제공. | Java 레코드 또는 Kotlin 데이터 클래스와 같이 타입이 지정된 입력과 출력(그래프의 단계 간에도 동일 적용). |
| 확장 방식 | 어드바이저(Advisors). | 그래프의 노드 및 [기능(features)](./foundations.md#features). |
| 내구성(Durability) | [세션 메모리](../memory/session/index.md)가 도구 호출을 포함한 대화를 유지합니다. 커뮤니티의 [Session Extensions](../integrations/community/index.md#session-extensions) 턴 어드바이저를 사용하면 [도구 호출 확인](../tools/confirmation.md)을 위한 일시 정지가 세션에 보관되며 영속 세션 저장소를 통해 재시작 후에도 모든 인스턴스에서 재개됩니다. 충돌(crash)이 발생한 호출은 재개되지 않습니다. | [`CheckpointFeature`](./foundations.md#built-in-features)를 사용하면 사람의 입력을 위해 일시 정지되었거나 충돌이 발생한 실행이라도 동일한 run id로 다시 실행할 때(영속 체크포인트 저장소를 사용한 재시작 후 포함) 마지막으로 완료된 단계 이후부터 재개됩니다. |
| 선택 기준 | 어시스턴트부터 코딩 에이전트까지 모델에 의해 루프가 구동되고, [가드레일](../resilience/guardrails.md)과 같은 어드바이저 및 [도구 호출 확인](../tools/confirmation.md)으로 확장되는 에이전트. | 필수 첫 단계, 최종 답변 검증, 사람의 액션 승인, 각 단계별 서로 다른 프롬프트 적용 등 개발자가 직접 단계를 제어해야 하는 에이전트. |
| 자세히 알아보기 | [ChatClient를 활용한 에이전트](./chat-client.md) | [그래프로 구축하는 에이전트](./graph.md) |

`ChatClient`가 `Agent<I, O>`로 대체되는 것은 아닙니다. `ChatClient`는 여전히 에이전트를 구축하는 안정적인 방식이며, `ChatClientAgent`를 통해 `Agent<I, O>`로 노출되어 다른 에이전트들과 결합될 수 있습니다.
커뮤니티의 [Spring AI Agent Utils](./agent-utils.md) 라이브러리는 파일, 쉘, Agent Skills 도구와 같은 사전 제작된 도구 및 `ChatClient`용 어드바이저를 추가로 제공합니다.

## 에이전트 결합하기(Composing Agents) {#composing-agents}

에이전트는 작업의 일부를 서브에이전트(subagent)에 위임할 수 있습니다. 서브에이전트는 자체 모델, 도구 및 명령어를 바탕으로 작업을 수행하고 그 결과를 반환합니다:

- `GraphAgent`는 `ChatClientAgent`로 감싼 `ChatClient` 다음에 `ModelGraphAgent`가 오는 것처럼, 서브에이전트들을 그래프의 단계로 실행합니다.
  단계의 순서가 결정론적이고 각 단계가 타입으로 안전하게 지정되므로, 수행할 단계를 사전에 미리 알고 있는 경우에 적합합니다. 자세한 내용은 [GraphAgent](./subagents.md#graph-agent)를 참고하세요.
- 모든 `Agent<I, O>`는 모델이 위임 시점을 결정할 때 `ChatClient`뿐만 아니라 `ModelGraphAgent`에서도 도구로 호출될 수 있습니다. 자세한 내용은 [도구로서의 에이전트](./subagents.md#subagents-as-tools)를 참고하세요.

또한 에이전트는 개방형 프로토콜을 통해 다른 프레임워크나 언어로 구축된 에이전트와도 함께 동작할 수 있습니다. 도구 연동에는 MCP, 타 에이전트 연동에는 A2A, 이를 구동하는 에디터 및 CLI 클라이언트 연동에는 ACP를 사용합니다. 자세한 내용은 [프로토콜](./protocols.md)을 참고하세요.

## 워크플로 패턴 예제 {#workflow-pattern-examples}

Anthropic의 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)에서는 체인(chain), 라우팅(routing), 병렬화(parallelization), 오케스트레이터-워커(orchestrator-workers), 평가자-최적화자(evaluator-optimizer)의 5가지 워크플로 패턴을 설명합니다.
[워크플로 패턴 예제](./patterns.md)에서는 `ChatClient`를 사용하여 이들 각각을 구현하는 방법을 보여줍니다.
이 예제들은 패턴을 학습하기 위한 출발점 역할을 하며 코드는 [spring-ai-examples](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 저장소에 공개되어 있습니다. 애플리케이션에 직접 추가하는 라이브러리 형태는 아닙니다.

## 이 섹션의 내용 {#in-this-section}

- [ChatClient를 활용한 에이전트](./chat-client.md)
- [Agent&lt;I, O&gt; (Incubating)](./foundations.md)
- [그래프로 구축하는 에이전트](./graph.md)
- [서브에이전트](./subagents.md)
- [프로토콜](./protocols.md)
- [Agent Utils (커뮤니티)](./agent-utils.md)
- [워크플로 패턴 예제](./patterns.md)

## 워크숍 {#_workshops}

AWS는 Spring AI를 사용하여 단계별로 에이전트를 구축하는 두 가지 워크숍을 운영하고 있으며, 그중 하나는 Amazon Bedrock AgentCore를 사용합니다.
이 워크숍들은 다른 워크숍들과 함께 [샘플 및 워크숍](../resources/samples.md#_workshops)에 정리되어 있습니다.