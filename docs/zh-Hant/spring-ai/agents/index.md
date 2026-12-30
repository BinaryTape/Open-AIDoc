---
title: "Agent"
---

# Agent {#_title}

<style>@media (max-width: 640px) { .doc .imageblock.agent-loop { float: none; } }</style>

<a id="agentic-loop"></a>

![Agent 循環：LLM 進行推理與規劃，工具對環境執行操作，記憶保留上下文，當達成目標時循環結束](/spring-ai/agent-loop.svg)

Agent 是一種由模型決定下一步行動的應用程式：它呼叫工具、讀取結果，並持續進行直到任務完成。
根據 [Simon Willison 的定義](https://simonwillison.net/2025/Sep/18/agents/)，LLM Agent 透過循環執行工具來達成目標。

循環中的每個步驟都會組合上下文、讓模型選擇操作、觀察結果，並為下一步組合上下文。
在 Spring AI 中，大腦是[聊天模型](../models/chat.md)，身體是其[工具](../tools/index.md)與 [MCP 工具](../tools/mcp.md)，而[工作階段記憶](../memory/session/index.md)則在跨請求之間保留上下文。

<div style="clear: both"></div>

Spring AI 提供了兩種建構 Agent 的方式，它們共用相同的模型、工具、MCP 用戶端以及工作階段記憶，並且可以協同運作：

- [`ChatClient`](../chatclient/index.md)，Spring AI 的穩定 Fluent API：其工具呼叫循環和 Advisors 組成了 Agent，請參閱[搭配 ChatClient 的 Agent](./chat-client.md)。
- `Agent<I, O>`，適用於任何類型 Agent 的型別安全抽象，目前處於孵化階段並計畫於 Spring AI 3.0 推出：`ModelGraphAgent` 將 Agent 建構為圖形，而 `GraphAgent` 則用於組合多個 Agent，請參閱 [`Agent<I, O>`](./foundations.md)。

## Agent Harness {#agent-harness}

模型本身只會預測文字。
將其轉變為 Agent 的關鍵在於圍繞著它的 *harness*：引用 LangChain 的文章 [The Anatomy of an Agent Harness](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness)，它包含了模型本身以外的所有程式碼、配置以及執行邏輯。
簡而言之，Agent = 模型 + Harness。
Harness 負責執行循環、為模型提供工具、管理其上下文與記憶、檢查輸入與輸出，並記錄發生過的事情。

Spring AI 讓你能夠使用 `ChatClient` 或 `ModelGraphAgent` 來建構 Agent 的 Harness：

|  | `ChatClient` | `ModelGraphAgent` |
| --- | --- | --- |
| 狀態 | 穩定。 | 孵化中，計畫於 Spring AI 3.0 推出。 |
| Harness | 用戶端的 [Advisor 鏈](../advisors/index.md)，圍繞著由模型驅動的[工具呼叫循環](../tools/loop.md)。 | 一個圖形，其中每次模型呼叫與每次工具執行都是一個步驟，並伴隨確定性步驟與人員暫停等待。 |
| 輸入與輸出 | 以提示詞作為輸入，輸出為文字或具型別的[結構化輸出](../structured-output/index.md)。 | 具型別的輸入與輸出，例如 Java record 或 Kotlin data class，圖形的各步驟之間亦然。 |
| 擴充方式 | Advisors。 | 圖形的節點與[特性 (features)](./foundations.md#features)。 |
| 耐久性 | [工作階段記憶](../memory/session/index.md)會保留對話內容，包括工具呼叫。透過社群 [Session Extensions](../integrations/community/index.md#session-extensions) 的輪次 Advisor，等待[工具呼叫確認](../tools/confirmation.md)的暫停狀態會保存在工作階段中，並可在任何執行個體上恢復，即使在具有持久化工作階段存儲庫的重啟後亦可恢復。崩潰的呼叫則不會恢復。 | 透過 [`CheckpointFeature`](./foundations.md#built-in-features)，因等待人員或崩潰而暫停的執行，在以相同的執行 ID 再次執行時，會從其最後完成的步驟之後恢復，即使在具有持久化檢查點存放區的重啟後亦可恢復。 |
| 適用場景 | 適用於循環由模型驅動的 Agent，從助理到程式設計 Agent，可透過像[護欄](../resilience/guardrails.md)這樣的 Advisor 以及[工具呼叫確認](../tools/confirmation.md)進行擴充。 | 適用於由你控制步驟的 Agent：例如必要的首個步驟、最終回答的檢查、人工核准操作，或每個階段使用不同的提示詞。 |
| 了解更多 | [搭配 ChatClient 的 Agent](./chat-client.md) | [圖形化 Agent](./graph.md) |

`ChatClient` 並未被 `Agent<I, O>` 取代：它依然是建構 Agent 的穩定方式，且 `ChatClientAgent` 將其公開為 `Agent<I, O>`，使其能與其他 Agent 進行組合。
社群的 [Spring AI Agent Utils](./agent-utils.md) 程式庫為 `ChatClient` 提供了現成的工具（如檔案、Shell 和 Agent Skills 工具）以及 Advisors。

## 組合 Agent {#composing-agents}

Agent 可以將其部分任務移交給 Subagent，Subagent 擁有自己的模型、工具與指示，並傳回其輸出：

- `GraphAgent` 將 Subagent 作為圖形的步驟執行，例如先執行包裝在 `ChatClientAgent` 中的 `ChatClient`，接著執行 `ModelGraphAgent`。
  當步驟事先已知時，這種方式非常合適，因為步驟的順序是確定性的，且每個步驟都是具型別的，請參閱 [GraphAgent](./subagents.md#graph-agent)。
- 任何 `Agent<I, O>` 也可以作為工具被呼叫（無論是由 `ChatClient` 還是 `ModelGraphAgent` 呼叫），適用於由模型自行決定何時委派任務的場景，請參閱 [Agent 作為工具](./subagents.md#subagents-as-tools)。

Agent 還能透過開放協定與使用其他架構或語言建構的 Agent 協同運作：工具採用 MCP、其他 Agent 採用 A2A，而驅動它們的編輯器與命令列用戶端則採用 ACP，請參閱[協定](./protocols.md)。

## 工作流程模式範例 {#workflow-pattern-examples}

Anthropic 的 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) 描述了五種工作流程模式：鏈狀 (chain)、路由 (routing)、平行化 (parallelization)、協調者-工作者 (orchestrator-workers) 以及評估者-最佳化者 (evaluator-optimizer)。
[工作流程模式範例](./patterns.md)示範了如何搭配 `ChatClient` 來應用上述每種模式。
這些範例是學習這些模式的起點，其程式碼存放於 [spring-ai-examples](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 存儲庫中，而非要新增至應用程式中的程式庫。

## 本節內容 {#in-this-section}

- [搭配 ChatClient 的 Agent](./chat-client.md)
- [Agent&lt;I, O&gt; (孵化中)](./foundations.md)
- [圖形化 Agent](./graph.md)
- [Subagent](./subagents.md)
- [協定](./protocols.md)
- [Agent Utils (社群)](./agent-utils.md)
- [工作流程模式範例](./patterns.md)

## 工作坊 {#_workshops}

AWS 維護了兩個逐步使用 Spring AI 建構 Agent 的工作坊，其中一個使用了 Amazon Bedrock AgentCore。
這些工作坊與其他工作坊一同列於[範例與工作坊](../resources/samples.md#_workshops)中。