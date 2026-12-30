# 模組與 Starter

本頁列出了 Spring AI 發佈的模組，所有模組皆隸屬於 `org.springframework.ai` 群組。
如[相依性管理](../get-started/project-setup.md#dependency-management)中所述，匯入 `spring-ai-bom` 來管理它們的版本。

## 核心模組 {#_core_modules}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-bom` | 適用於 Spring AI 模組的物料清單 POM (BOM) |
| `spring-ai-client-chat` | Spring AI Chat Client AI 程式設計 |
| `spring-ai-commons` | Spring AI 各處使用的通用類別 |
| `spring-ai-model` | Spring AI 的核心模型介面與類別 |
| `spring-ai-rag` | Spring AI 的檢索增強生成 (RAG) 支援 |
| `spring-ai-retry` | 協助遠端呼叫重試的 Spring AI 工具專案 |
| `spring-ai-session` | Spring AI session 記憶體：具壓縮機制的僅附加 (append-only) 對話記錄 |
| `spring-ai-spring-boot-docker-compose` | Spring AI Docker Compose |
| `spring-ai-spring-boot-testcontainers` | Spring AI Testcontainers |
| `spring-ai-template-st` | 用於 Spring AI 範本處理的 StringTemplate 實作 |
| `spring-ai-test` | AI 程式設計的測試支援 |
| `spring-ai-tool-search-tool` | 工具搜尋工具的 API 型別：ToolIndex 介面及相關模型類別 |
| `spring-ai-vector-store` | Spring AI 通用向量存放庫功能 |

## 模型模組 {#_model_modules}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-anthropic` | Anthropic 模型支援 |
| `spring-ai-bedrock` | Amazon Bedrock 模型支援 |
| `spring-ai-bedrock-converse` | 使用 Converse API 的 Amazon Bedrock 模型支援 |
| `spring-ai-deepseek` | DeepSeek 支援 |
| `spring-ai-elevenlabs` | ElevenLabs 文字轉語音 (Text-to-Speech) 模型支援 |
| `spring-ai-google-genai` | Google GenAI Gemini 模型支援 |
| `spring-ai-google-genai-decision` | Google GenAI 決策模型支援 |
| `spring-ai-google-genai-embedding` | Google GenAI Gemini 嵌入模型支援 |
| `spring-ai-google-genai-image` | Google GenAI 圖片生成模型支援 |
| `spring-ai-google-genai-transcription` | Google GenAI 轉錄模型支援 |
| `spring-ai-google-genai-tts` | Google GenAI (Gemini-TTS) 文字轉語音模型支援 |
| `spring-ai-mistral-ai` | Mistral AI 模型支援 |
| `spring-ai-ollama` | Ollama 模型支援 |
| `spring-ai-openai` | OpenAI 模型支援 |
| `spring-ai-postgresml` | PostgresML 模型支援 |
| `spring-ai-stability-ai` | Stability AI 模型支援 |
| `spring-ai-systemone` | System One 決策模型支援以及 /v1/systemone 通訊協定的用戶端 |
| `spring-ai-transformers` | ONNX Transformers 模型支援 |
| `spring-ai-vertex-ai-embedding` | Vertex AI 嵌入模型支援 |

## 向量存放庫模組 {#_vector_store_modules}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-azure-store` | Spring AI 向量存放庫 - Azure AI Search |
| `spring-ai-bedrock-knowledgebase-store` | Spring AI Amazon Bedrock Knowledge Base 向量存放庫 |
| `spring-ai-cassandra-store` | 適用於 Apache Cassandra 的 Spring AI 向量存放庫 |
| `spring-ai-chroma-store` | Spring AI Chroma 向量存放庫 |
| `spring-ai-coherence-store` | 來自 Oracle Coherence 24.09+ 的 AI 向量搜尋，作為 Spring AI 向量存放庫 |
| `spring-ai-couchbase-store` | Spring AI Couchbase 向量存放庫 |
| `spring-ai-elasticsearch-store` | Spring AI Elasticsearch 向量存放庫 |
| `spring-ai-gemfire-store` | Spring AI GemFire 向量存放庫 |
| `spring-ai-mariadb-store` | Spring AI MariaDB 向量存放庫 |
| `spring-ai-milvus-store` | Spring AI 向量存放庫 - Milvus |
| `spring-ai-mongodb-atlas-store` | Spring AI 向量存放庫 - MongoDB Atlas |
| `spring-ai-neo4j-store` | Spring AI Neo4j 向量存放庫 |
| `spring-ai-opensearch-store` | Spring AI OpenSearch 向量存放庫 |
| `spring-ai-oracle-store` | 來自 Oracle Database 23ai+ 的 AI 向量搜尋，作為 Spring AI 向量存放庫 |
| `spring-ai-pgvector-store` | Spring AI PGVector 向量存放庫 |
| `spring-ai-pinecone-store` | Spring AI 向量存放庫 - Pinecone |
| `spring-ai-qdrant-store` | Spring AI 向量存放庫 - Qdrant |
| `spring-ai-redis-semantic-cache` | 基於 Redis 的語意快取，用於快取 Spring AI 對話回應 |
| `spring-ai-redis-store` | Spring AI 向量存放庫 - Redis |
| `spring-ai-s3-vector-store` | Spring AI 向量存放庫 - AWS S3 |
| `spring-ai-typesense-store` | Spring AI Typesense 向量存放庫 |
| `spring-ai-weaviate-store` | Spring AI 向量存放庫 - Weaviate |

## Advisor 模組 {#_advisor_modules}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-session-advisor` | 將對話保留在 Spring AI session 中的聊天用戶端 Advisor |
| `spring-ai-tool-search-advisor` | 適用於 Spring AI 的聊天用戶端工具搜尋 Advisor |
| `spring-ai-vector-store-advisor` | 適用於 Spring AI 的聊天用戶端 Advisor |

## Session 與對話記憶體存儲庫 {#_session_and_chat_memory_repositories}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-model-chat-memory-repository-cassandra` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI Apache Cassandra 對話記憶體存儲庫實作 |
| `spring-ai-model-chat-memory-repository-jdbc` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI JDBC 對話記憶體實作 |
| `spring-ai-model-chat-memory-repository-mongodb` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI MongoDB 對話記憶體實作 |
| `spring-ai-model-chat-memory-repository-neo4j` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI Neo4j 對話記憶體存儲庫實作 |
| `spring-ai-model-chat-memory-repository-redis` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI ChatMemoryRepository 介面基於 Redis 的持久化實作 |
| `spring-ai-session-jdbc` | Spring AI JDBC session 存儲庫 |

## 文件讀取器模組 {#_document_reader_modules}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-jsoup-document-reader` | Spring AI HTML 文件讀取器 |
| `spring-ai-markdown-document-reader` | Spring AI Markdown 文件讀取器 |
| `spring-ai-pdf-document-reader` | Spring AI PDF 文件讀取器 |
| `spring-ai-tika-document-reader` | Spring AI Tika 文件讀取器 |

## MCP 模組 {#_mcp_modules}

| Artifact | 說明 |
| --- | --- |
| `mcp-spring-webflux` | 適用於 SSE 與 Streamable HTTP 用戶端及伺服器傳輸的 WebFlux 實作 |
| `mcp-spring-webmvc` | 適用於 SSE 與 Streamable HTTP 伺服器傳輸的 Web MVC 實作 |
| `spring-ai-mcp` | Model Context Protocol (MCP) 的 Spring Framework 整合，為 MCP 用戶端與 MCP 伺服器提供 Spring AI 函式呼叫功能以及 Spring 友善的抽象概念 |
| `spring-ai-mcp-annotations` | 用於 MCP 伺服器與用戶端處理常式的註解（`@McpTool`、`@McpResource`、`@McpPrompt` 等） |

## Spring Boot Starter {#_spring_boot_starters}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-starter-mcp-client` | Spring AI MCP Client Spring Boot Starter |
| `spring-ai-starter-mcp-client-webflux` | Spring AI MCP Client WebFlux Spring Boot Starter |
| `spring-ai-starter-mcp-server` | Spring AI MCP Server Spring Boot Starter |
| `spring-ai-starter-mcp-server-webflux` | Spring AI MCP Server WebFlux Spring Boot Starter |
| `spring-ai-starter-mcp-server-webmvc` | Spring AI MCP Server WebMvc Spring Boot Starter |
| `spring-ai-starter-model-anthropic` | Spring AI Anthropic Spring Boot Starter |
| `spring-ai-starter-model-bedrock` | Spring AI Bedrock AI Spring Boot Starter |
| `spring-ai-starter-model-bedrock-converse` | Spring AI Bedrock Converse API Spring Boot Starter |
| `spring-ai-starter-model-chat-memory` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。包含記憶體內對話記憶體存儲庫的 Spring AI Chat Memory Starter |
| `spring-ai-starter-model-chat-memory-repository-cassandra` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI Cassandra 對話記憶體存儲庫 Starter |
| `spring-ai-starter-model-chat-memory-repository-jdbc` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI JDBC 對話記憶體存儲庫 Starter |
| `spring-ai-starter-model-chat-memory-repository-mongodb` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI MongoDB 對話記憶體 Starter |
| `spring-ai-starter-model-chat-memory-repository-neo4j` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI Neo4j 對話記憶體存儲庫 Starter |
| `spring-ai-starter-model-chat-memory-repository-redis` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI Redis 對話記憶體存儲庫 Starter |
| `spring-ai-starter-model-deepseek` | Spring AI DeepSeek Spring Boot Starter |
| `spring-ai-starter-model-elevenlabs` | Spring AI ElevenLabs 自動設定 |
| `spring-ai-starter-model-google-genai` | Spring AI Google Genai Spring Boot Starter |
| `spring-ai-starter-model-google-genai-decision` | Spring AI Google Genai Decision Spring Boot Starter |
| `spring-ai-starter-model-google-genai-embedding` | Spring AI Google Genai Embedding Spring Boot Starter |
| `spring-ai-starter-model-google-genai-image` | Spring AI Google Genai Image Spring Boot Starter |
| `spring-ai-starter-model-google-genai-transcription` | Spring AI Google Genai Transcription Spring Boot Starter |
| `spring-ai-starter-model-google-genai-tts` | Spring AI Google Genai Text-to-Speech Spring Boot Starter |
| `spring-ai-starter-model-mistral-ai` | Spring AI MistralAI Spring Boot Starter |
| `spring-ai-starter-model-ollama` | Spring AI Ollama Spring Boot Starter |
| `spring-ai-starter-model-openai` | Spring AI Open AI Spring Boot Starter |
| `spring-ai-starter-model-postgresml-embedding` | Spring PostgresML Embedding Spring Boot Starter |
| `spring-ai-starter-model-session-jdbc` | Spring AI JDBC Session Starter |
| `spring-ai-starter-model-stability-ai` | Spring AI Stability Spring Boot Starter |
| `spring-ai-starter-model-systemone` | Spring AI System One Spring Boot Starter |
| `spring-ai-starter-model-transformers` | Spring AI Transformers Embedding Spring Boot Starter |
| `spring-ai-starter-model-vertex-ai-embedding` | Spring AI Vertex Embedding AI Spring Boot Starter |
| `spring-ai-starter-tool-search-advisor` | 工具搜尋 Advisor 的 Spring AI Starter，可透過搜尋索引進行動態工具探索 |
| `spring-ai-starter-vector-store-aws-opensearch` | Spring AI AWS OpenSearch 向量存放庫 Starter |
| `spring-ai-starter-vector-store-azure` | Spring AI Azure 向量存放庫 Starter |
| `spring-ai-starter-vector-store-bedrock-knowledgebase` | Spring AI Amazon Bedrock Knowledge Base 向量存放庫 Starter |
| `spring-ai-starter-vector-store-cassandra` | Spring AI Apache Cassandra 向量存放庫 Starter |
| `spring-ai-starter-vector-store-chroma` | Spring AI Chroma 向量存放庫 Starter |
| `spring-ai-starter-vector-store-couchbase` | Spring AI Couchbase 存放庫自動設定 |
| `spring-ai-starter-vector-store-elasticsearch` | Spring AI Elasticsearch 存放庫 Starter |
| `spring-ai-starter-vector-store-gemfire` | Spring AI GemFire 向量存放庫 Starter |
| `spring-ai-starter-vector-store-mariadb` | Spring AI MariaDB 向量存放庫 Starter |
| `spring-ai-starter-vector-store-milvus` | Spring AI Milvus 向量存放庫自動設定 |
| `spring-ai-starter-vector-store-mongodb-atlas` | Spring AI MongoDB Atlas 存放庫 Starter |
| `spring-ai-starter-vector-store-neo4j` | Spring AI Neo4j 向量存放庫 Starter |
| `spring-ai-starter-vector-store-opensearch` | Spring AI OpenSearch 存放庫自動設定 |
| `spring-ai-starter-vector-store-oracle` | Spring AI Oracle 向量存放庫自動設定 |
| `spring-ai-starter-vector-store-pgvector` | Spring AI PGVector 向量存放庫 Starter |
| `spring-ai-starter-vector-store-pinecone` | Spring AI Pinecone 向量存放庫自動設定 |
| `spring-ai-starter-vector-store-qdrant` | Spring AI Qdrant 向量存放庫自動設定 |
| `spring-ai-starter-vector-store-redis` | Spring AI Redis 向量存放庫 Starter |
| `spring-ai-starter-vector-store-s3` | Spring AI S3 向量存放庫 Starter |
| `spring-ai-starter-vector-store-typesense` | Spring AI Typesense 自動設定 |
| `spring-ai-starter-vector-store-weaviate` | Spring AI Weaviate 向量存放庫自動設定 |

## Spring Boot 自動設定模組 {#_spring_boot_auto_configuration_modules}

| Artifact | 說明 |
| --- | --- |
| `spring-ai-autoconfigure-mcp-client-common` | Spring AI MCP 用戶端通用自動設定 |
| `spring-ai-autoconfigure-mcp-client-httpclient` | Spring AI MCP 用戶端 (HttpClient) 自動設定 |
| `spring-ai-autoconfigure-mcp-client-webflux` | Spring AI MCP WebFlux 用戶端自動設定 |
| `spring-ai-autoconfigure-mcp-server-common` | 適用於 STDIO、SSE 與 Streamable-HTTP 的 Spring AI MCP 伺服器通用自動設定 |
| `spring-ai-autoconfigure-mcp-server-webflux` | Spring AI MCP 伺服器 WebFlux 自動設定 |
| `spring-ai-autoconfigure-mcp-server-webmvc` | Spring AI MCP 伺服器 WebMVC 自動設定 |
| `spring-ai-autoconfigure-model-anthropic` | Spring AI Anthropic 自動設定 |
| `spring-ai-autoconfigure-model-audio-observation` | Spring AI 音訊觀察自動設定 |
| `spring-ai-autoconfigure-model-bedrock-ai` | Spring AI Bedrock 自動設定 |
| `spring-ai-autoconfigure-model-chat-client` | Spring AI 聊天用戶端自動設定 |
| `spring-ai-autoconfigure-model-chat-memory` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI 對話記憶體自動設定 |
| `spring-ai-autoconfigure-model-chat-memory-redis` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。此 artifactId 已棄用，並將在未來的版本中移除。請改用 spring-ai-autoconfigure-model-chat-memory-repository-redis。 |
| `spring-ai-autoconfigure-model-chat-memory-repository-cassandra` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI Apache Cassandra 對話記憶體存儲庫自動設定 |
| `spring-ai-autoconfigure-model-chat-memory-repository-jdbc` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring JDBC AI 對話記憶體存儲庫自動設定 |
| `spring-ai-autoconfigure-model-chat-memory-repository-mongodb` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI MongoDB 對話記憶體自動設定 |
| `spring-ai-autoconfigure-model-chat-memory-repository-neo4j` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring Neo4j AI 對話記憶體存儲庫自動設定 |
| `spring-ai-autoconfigure-model-chat-memory-repository-redis` | 舊版，自 2.1.0 起棄用：請使用 [Session Memory](../memory/session/index.md)。Spring AI Redis 對話記憶體存儲庫自動設定 |
| `spring-ai-autoconfigure-model-chat-observation` | Spring AI 對話觀察自動設定 |
| `spring-ai-autoconfigure-model-decision-observation` | Spring AI 決策觀察自動設定 |
| `spring-ai-autoconfigure-model-deepseek` | Spring AI DeepSeek 自動設定 |
| `spring-ai-autoconfigure-model-elevenlabs` | Spring AI ElevenLabs 自動設定 |
| `spring-ai-autoconfigure-model-embedding-observation` | Spring AI 嵌入觀察自動設定 |
| `spring-ai-autoconfigure-model-google-genai` | Spring AI Google GenAI 自動設定 |
| `spring-ai-autoconfigure-model-image-observation` | Spring AI 圖片觀察自動設定 |
| `spring-ai-autoconfigure-model-mistral-ai` | Spring AI Mistral 自動設定 |
| `spring-ai-autoconfigure-model-ollama` | Spring AI Ollama 自動設定 |
| `spring-ai-autoconfigure-model-openai` | Spring AI OpenAI 自動設定 |
| `spring-ai-autoconfigure-model-postgresml-embedding` | Spring AI PostgresML 自動設定 |
| `spring-ai-autoconfigure-model-session` | Session 服務的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-model-session-jdbc` | JDBC Session 存儲庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-model-stability-ai` | Spring AI Stability AI 自動設定 |
| `spring-ai-autoconfigure-model-systemone` | Spring AI System One 自動設定 |
| `spring-ai-autoconfigure-model-tool` | Spring AI 工具呼叫自動設定 |
| `spring-ai-autoconfigure-model-transformers` | Spring AI ONNX Transformers 自動設定 |
| `spring-ai-autoconfigure-model-vertex-ai` | Spring AI Vertex AI 自動設定 |
| `spring-ai-autoconfigure-retry` | Spring AI 重試自動設定 |
| `spring-ai-autoconfigure-tool-search-advisor` | Spring AI 工具搜尋 Advisor 自動設定 |
| `spring-ai-autoconfigure-vector-store-azure` | Azure 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-bedrock-knowledgebase` | Amazon Bedrock Knowledge Base 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-cassandra` | Apache Cassandra 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-chroma` | Chroma 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-couchbase` | Couchbase 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-elasticsearch` | Elasticsearch 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-gemfire` | Gemfire 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-mariadb` | MariaDB 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-milvus` | Milvus 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-mongodb-atlas` | MongoDB Atlas 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-neo4j` | Neo4j 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-observation` | 向量存放庫觀察的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-opensearch` | Opensearch 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-oracle` | Oracle 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-pgvector` | Postgres 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-pinecone` | Pinecone 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-qdrant` | Qdrant 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-redis` | Redis 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-redis-semantic-cache` | Spring AI Redis 語意快取自動設定 |
| `spring-ai-autoconfigure-vector-store-s3` | S3 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-typesense` | Typesense 向量存放庫的 Spring AI 自動設定 |
| `spring-ai-autoconfigure-vector-store-weaviate` | Weaviate 向量存放庫的 Spring AI 自動設定 |