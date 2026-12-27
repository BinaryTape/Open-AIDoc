# 社群維護的整合

本頁面上的整合是在 Spring AI 存儲庫之外進行維護的。
其專屬文件是安裝與配置的權威資訊來源（Source of Truth）。

| 整合 | 提供內容 | 文件 |
| --- | --- | --- |
| Quixotic AI Jinfer | 在 JVM 內部執行的對話、嵌入 (embedding)、文字轉語音、轉錄與決策模型 | [Quixotic AI Jinfer](../models/jinfer/index.md) |
| jitLLM | 透過 TornadoVM 在 JVM 內部、CPU 或 GPU（CUDA、OpenCL、Metal）上執行 GGUF 模型的對話模型 | [jitLLM](../models/jitllm/index.md) |
| Oracle Cloud Infrastructure Generative AI | 對話與嵌入模型 | [Spring Cloud Oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) |
| Azure Cosmos DB | 向量存儲庫 | [Azure Cosmos DB for Spring AI](https://azurecosmosdb.github.io/spring-ai/docs/index.html) |
| Spring AI Agent Utils | Agent 工具、Agent 技能 (Skills)、長期記憶體、子 Agent 與沙盒執行 | [Spring AI Agent Utils](../../agents/agent-utils.md) |
| MCP Security | 適用於 MCP 伺服器與用戶端的 OAuth 2.0 及 API 金鑰安全性 | [MCP Security](../../mcp/security.md) |
| <a id="a2a"></a>Spring AI A2A | 將基於 `ChatClient` 構建的 Spring AI agent 公開為 [Agent2Agent (A2A) 協定](https://a2a-protocol.org/) 的伺服器 | [spring-ai-a2a](https://github.com/spring-ai-community/spring-ai-a2a) |
| <a id="acp"></a>ACP Spring Boot Autoconfiguration | 適用於 [Agent Client Protocol (ACP)](https://agentclientprotocol.com) Java SDK 的自動配置用戶端、agent 與傳輸層 | [acp-autoconfig](https://github.com/spring-ai-community/acp-autoconfig) |
| <a id="acp-harness-client"></a>Spring AI ACP Harness Client | 為支援 ACP 的程式碼編寫 agent（例如 Goose、Codex 與 OpenCode）提供單一程式設計模型與配置 | [spring-ai-acp-harness-client](https://spring-ai-community.github.io/spring-ai-acp-harness-client/) |
| <a id="decision-extensions"></a>Spring AI Decision Extensions | 基於 [`DecisionModel`](../../models/decision.md) API 構建的模型裁判 (Model-as-a-judge)、自我改進 (self-refine) 與護欄 (guardrail) advisor，以及相關模式 | [Building on Decision Models](../../models/decision.md#decision-extensions) |
| <a id="session-extensions"></a>Spring AI Session Extensions | [工作階段記憶體](../../memory/session/index.md)附加元件：每個工作階段的對話輪次狀態 (turn status)，以及保存在工作階段記錄中並可在任何執行個體上繼續進行的工具呼叫確認 | [spring-ai-session-extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) |
| <a id="agentcore"></a>Spring AI AgentCore | 適用於 Spring AI 的 Amazon Bedrock AgentCore：執行階段端點、身分識別、記憶體、瀏覽器、程式碼直譯器等 | [spring-ai-agentcore](https://github.com/spring-ai-community/spring-ai-agentcore) |

本節之外關於社群維護專案的頁面，在導覽中會標示為「(Community)」。
每個專案的主頁面開頭均包含一則「社群維護」(Community-maintained) 附註，並提供連往該專案自身文件與問題追蹤器的連結。

## 支援與安全性 {#community-support}

社群專案為 Spring AI 擴充了核心專案以外的整合與功能，其中許多專案都非常值得使用。
它們由各自的作者維護，而非由 Spring AI 團隊維護，並適用不同的條款：

- **支援。** 它們不屬於 Spring AI [支援政策](https://spring.io/support-policy) 或商業支援的涵蓋範圍，且 Spring AI BOM 亦不管理其版本。
- **安全性。** 它們不在 [Spring 安全性政策](https://spring.io/security-policy) 範圍內：每個專案依其自身的排程獨立處理弱點報告、修復與揭露。
- **版本。** 每個專案遵循其自身的發佈時程與版本管理；0.x 版本在不同版本發佈之間可能會變更其 API。
- **相容性。** 每個發佈版本皆針對特定的 Spring AI 版本：在升級任一者之前，請先查閱該專案的文件。

在實際環境中使用社群專案前，請如同對待其他任何第三方相依性一樣進行評估：其發佈歷程、問題追蹤器的活躍程度，以及其處理安全報告的方式。