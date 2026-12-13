# Spring AI API

## 簡介 {#_introduction}

Spring AI API 涵蓋廣泛的功能性。
每個主要功能都在其專屬章節中詳細說明。
為了提供概覽，以下是目前提供的核心功能：

### AI Model API {#_ai_model_api}

跨 AI 提供者的可移植 `Model API`，適用於 `Chat`、`Text to Image`、`Audio Transcription`、`Text to Speech` 以及 `Embedding` 模型。
同時支援 `synchronous` 與 `stream` API 選項。
亦支援向下存取模型專屬的功能。

![Model hierarchy](/spring-ai/model-hierarchy.jpg)

支援來自 OpenAI、Microsoft、Amazon、Google、Amazon Bedrock 等廠商的 AI 模型。

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

### Vector Store API {#_vector_store_api}

跨多個提供者的可移植 `Vector Store API`，包含同樣具備可移植性的全新 `類 SQL 元資料篩選器 API`。支援多種向量資料庫。

### Tool Calling API {#_tool_calling_api}

Spring AI 讓 AI 模型能輕鬆將你的服務作為帶有 `@Tool` 註解的方法或 POJO `java.util.Function` 物件進行呼叫。

![The main sequence of actions for tool calling](/spring-ai/tools/tool-calling-01.jpg)

請參閱 Spring AI [工具呼叫 (Tool Calling)](./tools.md) 文件。

### ChatClient API {#_chatclient_api}

[ChatClient API](./chatclient.md) 提供了一種流暢 API (fluent API) 用於與 AI 模型通訊，符合 Spring 開發人員的慣用習慣，類似於 `WebClient` 或 `RestClient`。

### Advisors API {#_advisors_api}

[Advisors API](./advisors.md) 封裝了常見的生成式 AI 模式、轉換傳送至大型語言模型 (LLM) 以及自其接收的資料，並在各種模型與使用案例（例如：記憶、工具呼叫、RAG）之間提供可移植性。

### MCP (Model Context Protocol) {#_mcp_model_context_protocol}

[MCP (Model Context Protocol)](./mcp/mcp-overview.md) - 無縫整合，用於建構取用 MCP 伺服器或將基於 Spring 的服務公開至 AI 生態系統的 AI 應用程式。

### Auto Configuration {#_auto_configuration}

適用於 AI 模型與向量存儲庫的 Spring Boot 自動配置與 Starters。

### ETL Data Engineering {#_etl_data_engineering}

用於資料工程的 ETL 架構。這提供了將資料載入向量資料庫的基礎，協助實作檢索增強生成 (Retrieval Augmented Generation) 模式，讓你能將自己的資料提供給 AI 模型以納入其回應中。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

## 回饋與貢獻 {#_feedback_and_contributions}

專案的 [GitHub 討論區 (GitHub discussions)](https://github.com/spring-projects/spring-ai/discussions) 是提供回饋的絕佳場所。