---
title: "프로토콜"
---

# 프로토콜 {#_title}

에이전트가 단독으로 작동하는 경우는 드뭅니다.
세 가지 오픈 프로토콜이 에이전트를 시스템의 나머지 부분, 즉 도구, 다른 에이전트, 그리고 사용자가 작업하는 에디터나 명령줄(command line)에 연결합니다.

![An agent client talks ACP to several agents; the agents talk A2A to each other and MCP to their MCP servers](/spring-ai/spring-ai-agentic-protocols.svg)

| 프로토콜 | 연결 대상 | Spring AI에서 |
| --- | --- | --- |
| [Model Context Protocol (MCP)](../mcp/index.md) | 에이전트와 해당 에이전트의 도구, 리소스 및 프롬프트. | Spring AI의 일부: 두 세대의 프로토콜을 모두 지원하는 MCP 클라이언트 및 서버. |
| [Agent2Agent (A2A)](https://a2a-protocol.org/) | 프레임워크나 언어에 관계없이 에이전트와 다른 에이전트. | 인큐베이팅 중: [`Agent<I, O>`](./foundations.md)는 원격 A2A 에이전트를 에이전트로서 호출하며, `ChatClient`를 포함한 모든 에이전트가 A2A 에이전트로 노출됩니다. [A2A](#a2a)를 참조하세요. |
| [Agent Client Protocol (ACP)](https://agentclientprotocol.com) | 에디터 또는 명령줄 클라이언트와 이를 통해 구동되는 에이전트. | 커뮤니티 프로젝트: [ACP Spring Boot Autoconfiguration](../integrations/community/index.md#acp)은 Spring AI 에이전트를 ACP 서버로 만들어 주며, [Spring AI ACP Harness Client](../integrations/community/index.md#acp-harness-client)는 Spring 애플리케이션이 ACP를 지원하는 코딩 에이전트를 제어할 수 있도록 합니다. |

다이어그램의 에이전트는 Spring AI 애플리케이션이거나 다른 기술 스택으로 구축된 에이전트일 수 있습니다. 프로토콜 덕분에 이들이 함께 작동할 수 있습니다.

## A2A {#a2a}

::: warning Incubating
`Agent<I, O>` 및 이를 기반으로 구축된 에이전트는 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 리포지토리에서 인큐베이팅 중이며, Spring AI 3.0의 일부가 될 예정입니다.
그전까지는 `org.springframework.experimental.ai` 그룹 ID로 자체 일정에 따라 릴리스됩니다. [의존성(Dependencies)](./foundations.md#dependencies)을 참조하세요.
이들의 API는 여전히 변경될 수 있으며, 설계에 대한 피드백은 [이슈(issues)](https://github.com/spring-projects-experimental/spring-ai-agent/issues)를 통해 언제든 환영합니다.
:::

Spring AI는 A2A Java SDK를 기반으로 [`Agent<I, O>`](./foundations.md)를 A2A 에이전트와 양방향으로 매핑합니다.

### 원격 에이전트 호출 {#a2a-client}

`spring-ai-agent-a2a-client` 모듈의 `A2ARemoteAgent`는 `AgentCard`의 원격 에이전트를 카드의 이름과 설명이 지정된 `Agent<I, O>`로 노출합니다.
로컬 에이전트와 함께 [서브에이전트(subagent)](./subagents.md), 그래프 노드 또는 도구로 실행됩니다:

```java
Agent<Trip, String> planner = A2ARemoteAgent.builder(agentCard)
    .inputType(Trip.class)       // 데이터 파트로 전송됨
    .outputType(String.class)    // 태스크의 아티팩트 텍스트
    .build();

Graph<Trip, String> graph = Graph.sequence(AgentNodes.subAgent("plan", planner))
    .then(AgentNodes.subAgent("review", reviewer))
    .build();
```

A2A 태스크는 하나의 실행(run)입니다. 입력을 요청하는 태스크는 실행을 중단(interrupt)하며, 실행을 재개하면 동일한 태스크로 응답을 전송합니다. 이를 위해서는 최상위 에이전트에 `CheckpointFeature`가 필요합니다. 자세한 내용은 [Human in the Loop](./foundations.md#human-in-the-loop)를 참조하세요.

### 에이전트 노출 {#a2a-server}

`spring-ai-agent-a2a-server` 모듈의 `ConvertingAgent` 및 `AgentExecutorAdapter`는 `ChatClientAgent`로 래핑된 [`ChatClient`](./chat-client.md)를 포함하여 모든 에이전트를 A2A 에이전트로 노출합니다:

```java
Agent<List<Part<?>>, List<Artifact>> a2aTripPlanner = ConvertingAgent.builder(tripPlanner)  // 모든 Agent<I, O>
    .enable(new CheckpointFeature())                 // 입력을 요청하는 태스크가 재개됨
    .enable(new SessionFeature(sessionService))      // 대화가 A2A 컨텍스트 ID별로 유지됨
    .build();

AgentExecutor executor = new AgentExecutorAdapter(a2aTripPlanner);  // A2A SDK 요청 핸들러에 전달됨
```