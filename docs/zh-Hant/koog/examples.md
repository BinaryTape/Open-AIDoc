# 範例

Koog 架構提供了許多範例，協助您了解如何針對不同的使用案例實作 AI Agent。
範例均提供 **Kotlin** 與 **Java** 兩種版本。
這些範例展示了重要功能與模式，方便您套用至自己的應用程式中。

瀏覽以下範例，並點擊連結以前往 GitHub 查看原始碼。

=== "Kotlin"

    | 範例 | 說明 |
    |-------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
    | [Attachments](examples/Attachments.md)                                                                                              | 了解如何在 prompt 中使用結構化 Markdown 和附件。建置包含圖片的 prompt，並使用 OpenAI 模型為 Instagram 貼文產生創意內容。 |
    | [Banking](examples/Banking.md)                                                                                                      | 建置具備路由功能的完整 AI 銀行助理，能透過精密的圖形策略處理轉帳和交易分析。包含領域模型建立、工具建立以及 Agent 組合模式。 |
    | [BedrockAgent](examples/BedrockAgent.md)                                                                                            | 使用整合了 AWS Bedrock 的 Koog 架構建立智慧 AI Agent。了解如何定義自訂工具、設定 AWS Bedrock，以及建置能理解自然語言指令以控制裝置的互動式 Agent。 |
    | [Calculator](examples/Calculator.md)                                                                                                | 建置一個使用加、減、乘、除工具來執行算術運算的計算機 Agent。展示平行工具呼叫、事件記錄，以及對多種執行器（OpenAI 與 Ollama）的支援。 |
    | [Chess](examples/Chess.md)                                                                                                          | 建置具備複雜領域建模、自訂工具、記憶體最佳化技術和互動式選項選擇的智慧西洋棋 Agent。展示進階 Agent 策略、遊戲狀態管理以及人類與 AI 協作模式。 |
    | [GoogleMapsMcp](examples/GoogleMapsMcp.md)                                                                                          | 透過 Docker 將 Koog 連線至 Google Maps MCP 伺服器。在 Kotlin Notebook 環境中，使用具備真實地理 API 的 AI Agent 來探索工具、進行地址地理編碼並擷取高度資料。 |
    | [Guesser](examples/Guesser.md)                                                                                                      | 建置一個猜數字 Agent，其透過工具實作二元搜尋策略以提出具針對性的問題。該 Agent 透過策略性提問有效縮小使用者的數字範圍，並展示基於工具的互動模式。 |
    | [Langfuse](examples/Langfuse.md)                                                                                                    | 了解如何使用 OpenTelemetry 將 Koog Agent 追蹤匯出至 Langfuse。設定環境變數、執行 Agent，並在 Langfuse 執行個體中檢查 Span 和追蹤，以獲得全方位的可觀察性。 |
    | [MCP](https://github.com/JetBrains/koog/tree/develop/examples/src/main/kotlin/ai/koog/agents/example/mcp)                           | Model Context Protocol 的整合範例，包含用於地理資料的 GoogleMapsMcpClient 以及用於瀏覽器自動化的 PlaywrightMcpClient。 |
    | [Memory](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/memory)                     | 展示記憶體系統用法的客戶支援 Agent。該 Agent 使用加密的本機儲存，並結合主題（subject）與作用域（scope）的妥善記憶體組織，來追蹤使用者對話偏好、裝置診斷及組織專屬資訊。 |
    | [OpenTelemetry](examples/OpenTelemetry.md)                                                                                          | 為 Koog AI Agent 加入基於 OpenTelemetry 的追蹤。學習將 Span 發布至主控台以進行偵錯，並將追蹤匯出至 OpenTelemetry Collector 以在 Jaeger 中檢視。包含 Docker 設定和疑難排解指南。 |
    | [Planner](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/planner)                   | 一個任務規劃系統，透過建立包含平行與循序執行節點的執行樹，動態建構複雜工作流程的執行計畫。 |
    | [PlaywrightMcp](examples/PlaywrightMcp.md)                                                                                          | 使用 Playwright MCP 和 Koog 操作瀏覽器。啟動 Playwright MCP 伺服器，透過 SSE 連線，讓 AI Agent 透過自然語言指令自動執行導覽、接受 Cookie 和 UI 互動等 Web 任務。 |
    | [SimpleAPI](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/simpleapi)               | 展示聊天 Agent 與基本 Agent 的範例，具有簡單的 API 模式，適合入門 Koog。 |
    | [StructuredData](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/structuredoutput)     | 展示基於 JSON 的結構化資料輸出，包含複雜巢狀類別、多型以及天氣預報範例，說明如何在 Agent 回應中處理型別化資料。 |
    | [SubgraphWithTask](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/subgraphwithtask) | 專案產生工具，展示使用子圖策略進行檔案和目錄操作，包括建立、刪除與指令執行。 |
    | [Tone](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/tone)                         | 一個文字語氣分析 Agent，使用專用工具辨識輸入文字中的正向、負向或中性語氣，展示情感分析功能。 |
    | [UnityMcp](examples/UnityMcp.md)                                                                                                    | 透過 Unity MCP 伺服器整合，使用 AI Agent 推動 Unity 遊戲開發。透過 stdio 連線至 Unity、探索可用工具，並讓 Agent 透過自然語言指令修改場景、放置物件以及執行遊戲開發任務。 |
    | [VaccumAgent](examples/VaccumAgent.md)                                                                                              | 使用 Koog 架構實作的基本反射 Agent。涵蓋在簡單的雙格世界中執行自動清理任務的環境建模、工具建立與 Agent 行為。 |
    | [Weave](examples/Weave.md)                                                                                                          | 了解如何使用 OpenTelemetry (OTLP) 將 Koog Agent 追蹤記錄至 W&B Weave。設定環境變數、執行 Agent，並在 Weave UI 中檢視豐富的追蹤資訊，以實現全面的監控與偵錯。 |
    | [A2A](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)                                                                                                            | 展示使用 Koog 架構進行 Agent 間（A2A）通訊。說明如何設定 AI Agent 之間的雙向通訊、實現協同問題解決，以及透過適當的訊息路由與協調來管理多 Agent 工作流程。已棄用的 A2A 0.3 SDK 範例位於 `v0_3` 子目錄中。 |

=== "Java"

    | 範例 | 說明 |
    |------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
    | [Calculator](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/calculator/Calculator.java)                                     | 建置以圖形為基礎的計算機 Agent。展示使用 `ToolSet` 定義的工具、具有型別化邊的多節點圖形策略、條件式路由、自動歷程記錄壓縮、事件處理，以及對多種執行器（OpenAI 和 Ollama）的支援。 |
    | [FunctionalAgentChat](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/chat/FunctionalAgentChat.java)                         | 使用[函式型策略](agents/functional-agents.md)建置互動式聊天 Agent。由 Llama 3.2 模型驅動持續對話迴圈，接受使用者輸入直到輸入 `/bye` 為止。 |
    | [ChatMemoryJdbc](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/chatmemory/ChatMemoryJdbcExample.java)                      | 使用由 JDBC PostgreSQL 提供程式支援的 [`ChatMemory`](features/chat-memory/index.md) 功能跨工作階段保留對話歷程記錄。展示建立具備 24 小時 TTL 的 JDBC 聊天歷程記錄提供程式、架構遷移，以及建置具備聊天記憶體的 Agent。需要於本機執行或透過 Docker 執行的 PostgreSQL。 |
    | [FunctionalStrategy](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/strategies/functional/FunctionalStrategyExample.java)   | 實作包含型別化子任務、逐步驟工具作用域設定，以及反覆驗證與修正迴圈的多步驟函式型策略，以產生經過驗證的解決方案。 |
    | [GoapStrategy](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/strategies/GoapStrategyExample.java)                          | 使用 GOAP（目標導向動作規劃）建置基於規劃器的 Agent。定義型別化信念狀態、動作前提條件以及目標條件，以引導反覆問題解決與自我修正。 |
    | [GraphStrategy](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/strategies/GraphStrategyExample.java)                        | 建置以圖形為基礎的問題解決 Agent，其包含由條件邊連接的型別化子圖。使用 LLM-as-a-judge 實作問題解決管線以驗證解決方案。 |
    | [CustomSubgraph](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/subgraphs/CustomSubgraphExample.java)                       | 建置多子圖 Agent 策略。實作 3 個循序連接的子圖，分別使用 Web 搜尋工具處理研究、大綱規劃，並撰寫最終文章摘要。 |
    | [OpenTelemetry](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/features/opentelemetry/OpenTelemetryExample.java)            | 為 Koog AI Agent 加入基於 OpenTelemetry 的追蹤。設定用於本機偵錯的主控台記錄匯出工具，以及用於在 Jaeger 中檢視 Span 的 OTLP/gRPC 匯出工具。包含 Docker 設定。 |
    | [Langfuse](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/features/opentelemetry/langfuse/LangfuseExample.java)             | 透過 OpenTelemetry 將 Koog Agent 追蹤匯出至 Langfuse。示範設定工作階段 ID 和追蹤標籤等自訂屬性，以提供更豐富的可觀察性。 |
    | [Weave](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/features/opentelemetry/weave/WeaveExample.java)                      | 使用 OpenTelemetry (OTLP) 將 Koog Agent 追蹤記錄至 W&B Weave。設定環境變數、執行 Agent，並在 Weave UI 中檢視豐富的追蹤資訊。 |
    | [PersistenceJdbc](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples-java/src/main/java/ai/koog/agents/example/snapshot/PersistenceJdbcExample.java)                      | 建置具備由 JDBC PostgreSQL 提供程式支援之 `Persistence` 功能的 Agent。Persistence 功能會在每個節點執行後自動建立檢查點，讓 Agent 在重啟後能夠從中斷處繼續執行。需要於本機執行或透過 Docker 執行的 PostgreSQL。 |