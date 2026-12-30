---
title: "協定"
---

# 協定 {#_title}

一個 Agent 很少單獨運作。
三種開放協定將其與系統的其餘部分連接起來：連接到其工具、其他 Agent，以及人員工作時使用的編輯器或命令列。

![Agent 用戶端透過 ACP 與多個 Agent 通訊；Agent 之間彼此透過 A2A 通訊，並透過 MCP 與其 MCP 伺服器通訊](/spring-ai/spring-ai-agentic-protocols.svg)

| 協定 | 連接對象 | 在 Spring AI 中 |
| --- | --- | --- |
| [Model Context Protocol (MCP)](../mcp/index.md) | Agent 及其工具、資源與提示詞。 | Spring AI 的一部分：支援該協定兩個世代的 MCP 用戶端與伺服器。 |
| [Agent2Agent (A2A)](https://a2a-protocol.org/) | Agent 與其他 Agent，無論它們是用何種架構或語言建置。 | 孵化中：[`Agent<I, O>`](./foundations.md) 能將遠端 A2A Agent 當作 Agent 呼叫，且任何 Agent（包含 `ChatClient`）都可以公開為 A2A Agent，請參閱 [A2A](#a2a)。 |
| [Agent Client Protocol (ACP)](https://agentclientprotocol.com) | 編輯器或命令列用戶端及其所驅動的 Agent。 | 社群專案：[ACP Spring Boot Autoconfiguration](../integrations/community/index.md#acp) 可將 Spring AI Agent 變為 ACP 伺服器，而 [Spring AI ACP Harness Client](../integrations/community/index.md#acp-harness-client) 則讓 Spring 應用程式能驅動支援 ACP 的編碼 Agent。 |

圖中的 Agent 可以是 Spring AI 應用程式，或是以其他技術堆疊建置的 Agent：正是這些協定讓它們能夠協同運作。

## A2A {#a2a}

::: warning 孵化中
`Agent<I, O>` 以及以其為基礎建置的 Agent 目前在 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 存儲庫中孵化，並計畫成為 Spring AI 3.0 的一部分。
在此之前，它們會依照自己的排程發佈，群組 ID 為 `org.springframework.experimental.ai`，請參閱[相依性](./foundations.md#dependencies)。
它們的 API 仍可能變更，歡迎透過 [issues](https://github.com/spring-projects-experimental/spring-ai-agent/issues) 提供針對其設計的回饋意見。
:::

Spring AI 在 A2A Java SDK 的基礎上，支援 [`Agent<I, O>`](./foundations.md) 與 A2A Agent 之間的雙向對應。

### 呼叫遠端 Agent {#a2a-client}

`spring-ai-agent-a2a-client` 模組中的 `A2ARemoteAgent` 會將 `AgentCard` 的遠端 Agent 公開為 `Agent<I, O>`，並依據其卡片進行命名與描述。
它可以與本機 Agent 一起作為[子 Agent](./subagents.md)、圖節點或工具執行：

```java
Agent<Trip, String> planner = A2ARemoteAgent.builder(agentCard)
    .inputType(Trip.class)       // 作為資料部分發送
    .outputType(String.class)    // 任務產物的文字
    .build();

Graph<Trip, String> graph = Graph.sequence(AgentNodes.subAgent("plan", planner))
    .then(AgentNodes.subAgent("review", reviewer))
    .build();
```

A2A 任務即為一次執行：要求輸入的任務會中斷該次執行，而恢復執行則會將答案傳送給同一個任務，這需要在頂層 Agent 上啟用 `CheckpointFeature`，請參閱[人在迴圈中](./foundations.md#human-in-the-loop)。

### 公開 Agent {#a2a-server}

`spring-ai-agent-a2a-server` 模組中的 `ConvertingAgent` 和 `AgentExecutorAdapter` 可將任何 Agent（包含包裝在 `ChatClientAgent` 中的 [`ChatClient`](./chat-client.md)）公開為 A2A Agent：

```java
Agent<List<Part<?>>, List<Artifact>> a2aTripPlanner = ConvertingAgent.builder(tripPlanner)  // 任何 Agent<I, O>
    .enable(new CheckpointFeature())                 // 要求輸入的任務會恢復執行
    .enable(new SessionFeature(sessionService))      // 對話按 A2A 上下文 ID 保留
    .build();

AgentExecutor executor = new AgentExecutorAdapter(a2aTripPlanner);  // 提供給 A2A SDK 請求處理常式
```