# 什麼是 Spring AI

Spring AI 是一個用於搭配 Spring 建構 AI 驅動應用程式的應用程式架構。
它為 AI 模型、向量儲存庫與工具提供了具可移植性的抽象層，因此你所撰寫的程式碼不會綁定於單一提供者。

::: info
Spring AI 解決了 AI 整合的核心挑戰：將你的企業資料與 API 與 AI 模型連接。
:::

![Spring AI 將你的應用程式連接至 AI 模型](/spring-ai/spring-ai-overview.svg)

Spring AI 位於你的應用程式與模型之間。
在一個方向上，它為模型提供所需的上下文：你的提示詞、你的文件以及對話的記憶。
在另一個方向上，它將模型的工作成果帶入你的應用程式中：以 Java 型別呈現的回覆，以及對你自有方法和服務的呼叫。

## 你能建構的內容 {#_what_you_can_build}

- **助理與聊天應用程式**：使用 [ChatClient](./chatclient/index.md) 與[工作階段記憶](./memory/session/index.md)進行對話。
- **針對私有文件的問答**：使用[檢索增強生成 (RAG)](./rag/index.md) 與[向量儲存庫](./integrations/vector-stores/index.md)。
- **採取行動的 [Agent](./agents/index.md)**：讓模型呼叫你的 Java 方法作為[工具](./tools/index.md)，或透過 [Model Context Protocol](./mcp/index.md) 存取外部系統，並在關鍵操作時由[人工核准](./tools/confirmation.md)。
- **回傳資料而非冗長文本的應用程式**：透過[結構化輸出](./structured-output/index.md)將模型輸出對應至 Java 型別。
- **具備視覺、聽覺與說話能力的應用程式**：使用[多模態輸入](./multimodality.md)以及[影像與音訊模型 API](./models/index.md)。

## 基本組件 {#_building_blocks}

下圖展示了 Spring AI 的組成部分。
綠色部分屬於 Spring AI，紫色部分在正式納入 Spring AI 之前先於 [spring-projects-experimental](https://github.com/spring-projects-experimental) 中孵化，而藍色部分則是 [Spring AI 社群](https://github.com/spring-ai-community)的專案。
淺藍色的模型提供者是[社群維護的整合](./integrations/community/index.md)，由其提供者在各自的存儲庫中維護。
選取任一部件即可跳轉到其說明文件。

![Spring AI 的基本組件](/spring-ai/spring-ai-project-map.svg)

下表說明了主要的基本組件：

| 基本組件 | 功能說明 |
| --- | --- |
| [ChatClient](./chatclient/index.md) | 與聊天模型通訊的流暢 API，風格類似於 `WebClient` 和 `RestClient`。 |
| [Model APIs](./models/index.md) | 適用於聊天、嵌入 (embedding)、影像、音訊、審查 (moderation) 及決策模型的具可移植性介面。聊天、文字轉語音及語音轉錄模型亦支援串流輸出。 |
| [Prompts](./prompts/index.md) | 發送給模型的文字訊息與範本。 |
| [Advisors](./advisors/index.md) | 圍繞模型呼叫的攔截器，可加入記憶、檢索、工具呼叫、記錄及其他常見模式。 |
| [Tool calling](./tools/index.md) | 允許模型請求執行你的 `@Tool` 方法以擷取資訊或採取行動。在執行前可由人工[核准工具呼叫](./tools/confirmation.md)，且當工具數量眾多時，[工具搜尋](./tools/tool-search.md)能保持提示詞精簡。 |
| [Model Context Protocol](./mcp/index.md) | 提供用戶端與伺服器支援，用於取用 MCP 伺服器並向 AI 生態系統公開 Spring 服務，支援該協定的兩個世代版本（包括 2026-07-28 修訂版）。 |
| [Memory](./memory/index.md) | 跨請求保留對話歷程。[工作階段記憶](./memory/session/index.md) 將其儲存為事件記錄，在容量增長時進行壓縮，並允許模型對其進行搜尋。 |
| [Retrieval augmented generation](./rag/index.md) | 將你的資料帶給模型，包含用於資料內嵌的 [ETL 管線](./rag/etl/index.md)，以及具備元資料篩選功能的具可移植性[向量儲存庫 API](./rag/vector-store/index.md)。 |
| [Structured output](./structured-output/index.md) | 將模型輸出對應至 Java 型別。 |
| [Agents](./agents/index.md) | 將這些組件組合成由模型決定下一步行動的應用程式，可使用 [`ChatClient`](./agents/chat-client.md) 或孵化中的 [`Agent<I, O>`](./agents/foundations.md) API，並能組合成包含多次模型呼叫的[工作流程](./agents/patterns.md)。 |
| [Evaluation and testing](./evaluation/index.md) | 用於評估生成內容以及在測試中於本機執行模型與儲存庫的公用工具。 |
| [Observability](./observability/index.md) | AI 操作的指標與追蹤。 |
| [Resilience and safety](./resilience/index.md) | 重試失敗的模型呼叫，並透過防護欄 (guardrails) 與審查模型阻擋不當輸入。 |

Spring Boot 自動設定與 starters 適用於各大模型提供者、向量儲存庫、MCP 用戶端與伺服器，以及工作階段儲存。
請參閱[模組與 Starters](./reference/modules.md)。

## 系統需求 {#_requirements}

Spring AI 需要 Java 17 或更高版本，以及 Spring Boot 4。
[專案設定](./get-started/project-setup.md) 列出了支援的 Spring Boot 版本與相依性管理資訊。

## 支援的提供者 {#_supported_providers}

Spring AI 整合了主要的[模型提供者](./integrations/models/index.md)（包括 Anthropic、OpenAI、Google、Amazon Bedrock、Mistral AI 和 Ollama），以及多種[向量儲存庫](./integrations/vector-stores/index.md)。
每個整合皆遵循相同的具可移植性 API，同時也依需求公開特定提供者的專屬選項。

由社群維護的專案進一步擴充了 Spring AI，例如提供現成的代理工具以及針對 MCP 的安全性功能。
這些專案在文件中標註為「(Community)」，並列於[社群維護的整合](./integrations/community/index.md)下方。

## 後續步驟 {#_where_to_go_next}

- [快速入門](./get-started/quickstart.md)：在幾分鐘內建構你的第一個應用程式。
- 後續教學建立在此基礎之上：[與你的文件對話](./tutorials/rag.md)、[為模型提供工具](./tutorials/tools.md)、[具備工作階段的對話應用程式](./tutorials/sessions.md)以及[建構與使用 MCP 伺服器](./tutorials/mcp.md)。
- [AI 概念](./concepts.md)：說明 API 背後的核心理念。
- [選擇模型提供者](./get-started/choose-provider.md)：協助你挑選適合入門的模型。
- [升級至 2.1](./upgrading/spring-ai-2-1.md)：說明自 2.0 以來的變更，而[升級說明](./upgrading/index.md)則涵蓋更早的版本。