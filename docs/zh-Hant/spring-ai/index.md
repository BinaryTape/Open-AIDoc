---
title: "簡介"
---

# 簡介 {#_title}

![Integration Problem](/spring-ai/spring_ai_logo_with_text.svg)

`Spring AI` 專案旨在簡化結合人工智慧功能之應用程式的開發，避免不必要的複雜性。

該專案從知名的 Python 專案（如 LangChain 和 LlamaIndex）中汲取靈感，但 Spring AI 並非這些專案的直接移植。
本專案建立於一個信念：下一波生成式 AI 應用程式將不再僅限於 Python 開發人員，而是會廣泛普及於多種程式設計語言中。

::: info
Spring AI 解決了 AI 整合的核心挑戰：`將企業的資料和 API 與 AI 模型連結`。
:::

![Interactive](/spring-ai/spring-ai-integration-diagram-3.svg)

Spring AI 提供抽象層作為開發 AI 應用程式的基礎。
這些抽象層具備多種實作，只需最少的程式碼變更即可輕鬆替換組建。

Spring AI 提供以下功能：

- 跨 AI 提供商的可攜式 API 支援，涵蓋聊天（Chat）、文字轉圖片（text-to-image）以及嵌入（Embedding）模型。同時支援同步與串流 API 選項，亦可存取特定模型的專屬功能。
- 支援所有主流的 [AI 模型提供商](./api/index.md)，例如 Anthropic、OpenAI、Microsoft、Amazon、Google 和 Ollama。支援的模型類型包括：

  - [聊天補全 (Chat Completion)](./api/chatmodel.md)
  - [嵌入 (Embedding)](./api/embeddings.md)
  - [文字轉圖片 (Text to Image)](./api/imageclient.md)
  - [語音轉錄 (Audio Transcription)](./api/audio/transcriptions.md)
  - [文字轉語音 (Text to Speech)](./api/audio/speech.md)
  - [內容審核 (Moderation)](./api/moderation.md)

- [結構化輸出 (Structured Outputs)](./api/structured-output.md) - 將 AI 模型輸出對應至 POJO。
- 支援所有主流的[向量資料庫提供商](./api/vectordbs.md)，例如 Apache Cassandra、Azure Vector Search、Chroma、Elasticsearch、GemFire、MariaDB、Milvus、MongoDB Atlas、Neo4j、OpenSearch、Oracle、PostgreSQL/PGVector、Pinecone、Qdrant、Redis、Typesense 以及 Weaviate。
- 跨向量存放區提供商的可攜式 API，包含新型態的類 SQL 元資料篩選器 API。
- [工具／函式呼叫 (Tools/Function Calling)](./api/tools.md) - 允許模型請求執行用戶端工具與函式，從而依需求存取必要的即時資訊並採取行動。
- [可觀測性 (Observability)](./observability/index.md) - 提供對 AI 相關操作的深入洞察。
- 用於資料工程的文件攝取 [ETL 架構](./api/etl-pipeline.md)。
- [AI 模型評估 (AI Model Evaluation)](./api/testing.md) - 協助評估生成內容並防範幻覺回應的公用程式。
- [MCP (Model Context Protocol)](./api/mcp/mcp-overview.md) - 無縫整合，用於建構取用 MCP 伺服器或將基於 Spring 的服務公開至 AI 生態系統的 AI 應用程式。
- 適用於 AI 模型與向量存放區的 Spring Boot 自動配置與 Starter。
- [ChatClient API](./api/chatclient.md) - 與 AI 聊天模型通訊的流暢 API（Fluent API），在慣用風格上類似於 WebClient 與 RestClient API。
- [Advisors API](./api/advisors.md) - 封裝常見的生成式 AI 模式、轉換傳送至大型語言模型（LLM）及從其接收的資料，並在各種模型與使用案例間提供可移植性。
- 支援[對話記憶 (Chat Conversation Memory)](./api/chatclient.md#_chat_memory) 與[檢索增強生成 (RAG)](./api/chatclient.md#_retrieval_augmented_generation)。

這組功能集可讓你實作常見的使用案例，例如「針對文件進行問答」或「與文件對話」。

[概念章節](./concepts.md) 提供 AI 概念的高階概觀，以及這些概念在 Spring AI 中的呈現方式。

[快速入門](./getting-started.md) 章節展示如何建立你的第一個 AI 應用程式。
後續章節將以程式碼為核心，深入探討每個組建與常見的使用案例。