# 搭配 ChatClient 的 Agent

[`ChatClient`](../chatclient/index.md) 是 Spring AI 穩定的流暢 API（Fluent API），本身也是一個 Agent：其[工具呼叫迴圈](../tools/loop.md)可讓模型持續呼叫工具直到任務完成，而其 advisor 則構成了 Agent 的 [harness](./index.md#agent-harness)。

對於基於 `ChatClient` 建置的 Agent 而言，harness 的核心骨幹就是該 client 的 [advisor 鏈](../advisors/index.md)。
每一次呼叫都會穿過此鏈，且只有最後一個 advisor 會呼叫模型：其餘所有 advisor 都是 harness 的一部分。
該鏈同時也將 harness 與其外部連結起來，例如工具、MCP 伺服器、工作階段存放區（session store）以及向量存放區。

![Agent = Model + Harness：ChatClient 的 advisor 鏈及其呼叫的內容構成了 harness，而聊天模型則位於其外部](/spring-ai/spring-ai-agent-harness.svg)

因此，基於 `ChatClient` 建置 Agent 即意味著選擇其 advisor 與工具。
下表對應了 harness 在 Spring AI 中的各項職責：

| Harness 職責 | 在 Spring AI 中 |
| --- | --- |
| 迴圈 (The loop) | 由 `ToolCallingAdvisor` 執行的[工具呼叫迴圈](../tools/loop.md)會執行模型所請求的工具並傳回結果，直到模型在不請求工具的情況下做出回覆。 |
| 工具 (Tools) | 定義為 Java 方法的[工具](../tools/defining.md)，以及由 MCP 伺服器提供的 [MCP 工具](../tools/mcp.md)。當 Agent 擁有大量工具時，[工具搜尋](../tools/tool-search.md)可維持較小的提示詞體積。 |
| 上下文與記憶體 (Context and memory) | [工作階段記憶體](../memory/session/index.md)可在跨請求間保留對話（包含工具呼叫），並在對話增長時進行[壓縮](../memory/session/compaction.md)，同時允許模型對其進行[搜尋](../memory/session/recall.md)。 |
| 掛鉤 (Hooks) | [自訂 advisor](../advisors/custom.md)，依其順序在每次呼叫的前後執行，或在迴圈的每一輪前後執行。 |
| 權限 (Permissions) | [工具呼叫確認](../tools/confirmation.md)會暫停迴圈，以便人員核准工具呼叫。配合社群 [Session Extensions](../integrations/community/index.md#session-extensions) 的輪次 advisor（turn advisor），此暫停狀態會保留在工作階段中，並可在任何執行個體上恢復，即使在使用持久化工作階段存儲庫重啟後亦能恢復。 |
| 護欄與驗證 (Guardrails and verification) | [護欄](../resilience/guardrails.md)透過 `SafeGuardAdvisor` 檢查輸入，或使用決策或審核模型檢查輸入與回答。[架構驗證](../structured-output/validation.md)在回答不符合其架構（schema）時會再次呼叫模型。[遞迴 advisor](../advisors/recursive.md) 作為架構驗證背後的機制，亦可用於您自訂的自我修正迴圈。 |
| 步驟間交接 (Hand-off between steps) | [結構化輸出](../structured-output/index.md)讓一個步驟能將具型別的資料傳遞給下一個步驟。 |
| 記錄 (Recording) | [可觀測性](../observability/index.md)：每個 advisor 與每次工具呼叫都是呼叫追蹤中的一個 span。 |
| Agent 技能、檔案系統、Shell、沙盒、向使用者提問、長期記憶體 | **社群：** [Spring AI Agent Utils](./agent-utils.md)。 |

`ChatClient` 也能與其他 Agent 組合搭配：

- 它可以將任何 `Agent<I, O>` 作為工具呼叫，請參閱[將 Agent 作為工具](./subagents.md#subagents-as-tools)。
- `ChatClientAgent` 將其公開為 `Agent<String, O>`，使其能作為圖（graph）的一個步驟執行，請參閱 [GraphAgent](./subagents.md#graph-agent)，或作為 A2A Agent 執行，請參閱 [A2A](./protocols.md#a2a)。