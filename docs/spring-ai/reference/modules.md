# 模块与 Starter

本页面列出了 Spring AI 发布的模块，所有模块均位于 `org.springframework.ai` 分组下。
如[依赖管理](../get-started/project-setup.md#dependency-management)中所述，导入 `spring-ai-bom` 即可统一管理这些模块的版本。

## 核心模块 {#_core_modules}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-bom` | Spring AI 模块的物料清单 POM (BOM) |
| `spring-ai-client-chat` | Spring AI Chat Client AI 编程支持 |
| `spring-ai-commons` | 贯穿 Spring AI 使用的通用类 |
| `spring-ai-model` | Spring AI 的核心模型接口和类 |
| `spring-ai-rag` | Spring AI 的检索增强生成 (RAG) 支持 |
| `spring-ai-retry` | 协助远程调用重试的 Spring AI 工具项目 |
| `spring-ai-session` | Spring AI 会话记忆：带有压缩机制的仅追加对话日志 |
| `spring-ai-spring-boot-docker-compose` | Spring AI Docker Compose 支持 |
| `spring-ai-spring-boot-testcontainers` | Spring AI Testcontainers 支持 |
| `spring-ai-template-st` | 适用于 Spring AI 模板机制的 StringTemplate 实现 |
| `spring-ai-test` | AI 编程的测试支持 |
| `spring-ai-tool-search-tool` | 工具搜索工具 (Tool Search Tool) 的 API 类型：`ToolIndex` 接口及相关模型类 |
| `spring-ai-vector-store` | Spring AI 通用向量存储功能 |

## 模型模块 {#_model_modules}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-anthropic` | Anthropic 模型支持 |
| `spring-ai-bedrock` | Amazon Bedrock 模型支持 |
| `spring-ai-bedrock-converse` | 使用 Converse API 的 Amazon Bedrock 模型支持 |
| `spring-ai-deepseek` | DeepSeek 模型支持 |
| `spring-ai-elevenlabs` | ElevenLabs 文本转语音 (Text-to-Speech) 模型支持 |
| `spring-ai-google-genai` | Google GenAI Gemini 模型支持 |
| `spring-ai-google-genai-decision` | Google GenAI 决策模型支持 |
| `spring-ai-google-genai-embedding` | Google GenAI Gemini 嵌入模型支持 |
| `spring-ai-google-genai-image` | Google GenAI 图像生成模型支持 |
| `spring-ai-google-genai-transcription` | Google GenAI 语音转录模型支持 |
| `spring-ai-google-genai-tts` | Google GenAI (Gemini-TTS) 文本转语音模型支持 |
| `spring-ai-mistral-ai` | Mistral AI 模型支持 |
| `spring-ai-ollama` | Ollama 模型支持 |
| `spring-ai-openai` | OpenAI 模型支持 |
| `spring-ai-postgresml` | PostgresML 模型支持 |
| `spring-ai-stability-ai` | Stability AI 模型支持 |
| `spring-ai-systemone` | System One 决策模型支持以及 /v1/systemone 协议客户端 |
| `spring-ai-transformers` | ONNX Transformers 模型支持 |
| `spring-ai-vertex-ai-embedding` | Vertex AI 嵌入模型支持 |

## 向量存储模块 {#_vector_store_modules}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-azure-store` | Spring AI 向量存储 - Azure AI Search |
| `spring-ai-bedrock-knowledgebase-store` | Spring AI Amazon Bedrock 知识库向量存储 |
| `spring-ai-cassandra-store` | 适用于 Apache Cassandra 的 Spring AI 向量存储 |
| `spring-ai-chroma-store` | Spring AI Chroma 向量存储 |
| `spring-ai-coherence-store` | 基于 Oracle Coherence 24.09+ 的 AI 向量搜索，用作 Spring AI 向量存储 |
| `spring-ai-couchbase-store` | Spring AI Couchbase 向量存储 |
| `spring-ai-elasticsearch-store` | Spring AI Elasticsearch 向量存储 |
| `spring-ai-gemfire-store` | Spring AI GemFire 向量存储 |
| `spring-ai-mariadb-store` | Spring AI MariaDB 向量存储 |
| `spring-ai-milvus-store` | Spring AI 向量存储 - Milvus |
| `spring-ai-mongodb-atlas-store` | Spring AI 向量存储 - MongoDB Atlas |
| `spring-ai-neo4j-store` | Spring AI Neo4j 向量存储 |
| `spring-ai-opensearch-store` | Spring AI OpenSearch 向量存储 |
| `spring-ai-oracle-store` | 基于 Oracle Database 23ai+ 的 AI 向量搜索，用作 Spring AI 向量存储 |
| `spring-ai-pgvector-store` | Spring AI PGVector 向量存储 |
| `spring-ai-pinecone-store` | Spring AI 向量存储 - Pinecone |
| `spring-ai-qdrant-store` | Spring AI 向量存储 - Qdrant |
| `spring-ai-redis-semantic-cache` | 用于 Spring AI 聊天响应的基于 Redis 的语义缓存 |
| `spring-ai-redis-store` | Spring AI 向量存储 - Redis |
| `spring-ai-s3-vector-store` | Spring AI 向量存储 - AWS S3 |
| `spring-ai-typesense-store` | Spring AI Typesense 向量存储 |
| `spring-ai-weaviate-store` | Spring AI 向量存储 - Weaviate |

## Advisor 模块 {#_advisor_modules}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-session-advisor` | 用于在 Spring AI 会话中维持对话的聊天客户端 Advisor |
| `spring-ai-tool-search-advisor` | 适用于 Spring AI 的聊天客户端工具搜索 Advisor |
| `spring-ai-vector-store-advisor` | 适用于 Spring AI 的聊天客户端 Advisor |

## 会话与聊天记忆仓库 {#_session_and_chat_memory_repositories}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-model-chat-memory-repository-cassandra` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI Apache Cassandra 聊天记忆仓库实现 |
| `spring-ai-model-chat-memory-repository-jdbc` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI JDBC 聊天记忆实现 |
| `spring-ai-model-chat-memory-repository-mongodb` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI MongoDB 聊天记忆实现 |
| `spring-ai-model-chat-memory-repository-neo4j` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI Neo4j 聊天记忆仓库实现 |
| `spring-ai-model-chat-memory-repository-redis` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI `ChatMemoryRepository` 接口的基于 Redis 的持久化实现 |
| `spring-ai-session-jdbc` | Spring AI JDBC 会话仓库 |

## 文档读取器模块 {#_document_reader_modules}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-jsoup-document-reader` | Spring AI HTML 文档读取器 |
| `spring-ai-markdown-document-reader` | Spring AI Markdown 文档读取器 |
| `spring-ai-pdf-document-reader` | Spring AI PDF 文档读取器 |
| `spring-ai-tika-document-reader` | Spring AI Tika 文档读取器 |

## MCP 模块 {#_mcp_modules}

| 构件 | 描述 |
| --- | --- |
| `mcp-spring-webflux` | 适用于 SSE 和可流式传输 HTTP 客户端与服务器传输协议的 WebFlux 实现 |
| `mcp-spring-webmvc` | 适用于 SSE 和可流式传输 HTTP 服务器传输协议的 Web MVC 实现 |
| `spring-ai-mcp` | 针对模型上下文协议 (Model Context Protocol, MCP) 的 Spring Framework 集成，提供 Spring AI 函数调用功能以及面向 MCP 客户端与 MCP 服务器且贴合 Spring 习惯的抽象 |
| `spring-ai-mcp-annotations` | 适用于 MCP 服务器与客户端处理程序的注解（`@McpTool`、`@McpResource`、`@McpPrompt` 等） |

## Spring Boot Starter {#_spring_boot_starters}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-starter-mcp-client` | Spring AI MCP 客户端 Spring Boot Starter |
| `spring-ai-starter-mcp-client-webflux` | Spring AI MCP 客户端 WebFlux Spring Boot Starter |
| `spring-ai-starter-mcp-server` | Spring AI MCP 服务器 Spring Boot Starter |
| `spring-ai-starter-mcp-server-webflux` | Spring AI MCP 服务器 WebFlux Spring Boot Starter |
| `spring-ai-starter-mcp-server-webmvc` | Spring AI MCP 服务器 WebMvc Spring Boot Starter |
| `spring-ai-starter-model-anthropic` | Spring AI Anthropic Spring Boot Starter |
| `spring-ai-starter-model-bedrock` | Spring AI Bedrock AI Spring Boot Starter |
| `spring-ai-starter-model-bedrock-converse` | Spring AI Bedrock Converse API Spring Boot Starter |
| `spring-ai-starter-model-chat-memory` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。包含内存型聊天记忆仓库的 Spring AI 聊天记忆 Starter |
| `spring-ai-starter-model-chat-memory-repository-cassandra` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI Cassandra 聊天记忆仓库 Starter |
| `spring-ai-starter-model-chat-memory-repository-jdbc` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI JDBC 聊天记忆仓库 Starter |
| `spring-ai-starter-model-chat-memory-repository-mongodb` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI MongoDB 聊天记忆 Starter |
| `spring-ai-starter-model-chat-memory-repository-neo4j` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI Neo4j 聊天记忆仓库 Starter |
| `spring-ai-starter-model-chat-memory-repository-redis` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI Redis 聊天记忆仓库 Starter |
| `spring-ai-starter-model-deepseek` | Spring AI DeepSeek Spring Boot Starter |
| `spring-ai-starter-model-elevenlabs` | Spring AI ElevenLabs 自动配置 |
| `spring-ai-starter-model-google-genai` | Spring AI Google GenAI Spring Boot Starter |
| `spring-ai-starter-model-google-genai-decision` | Spring AI Google GenAI 决策模型 Spring Boot Starter |
| `spring-ai-starter-model-google-genai-embedding` | Spring AI Google GenAI 嵌入模型 Spring Boot Starter |
| `spring-ai-starter-model-google-genai-image` | Spring AI Google GenAI 图像生成 Spring Boot Starter |
| `spring-ai-starter-model-google-genai-transcription` | Spring AI Google GenAI 语音转录 Spring Boot Starter |
| `spring-ai-starter-model-google-genai-tts` | Spring AI Google GenAI 文本转语音 Spring Boot Starter |
| `spring-ai-starter-model-mistral-ai` | Spring AI MistralAI Spring Boot Starter |
| `spring-ai-starter-model-ollama` | Spring AI Ollama Spring Boot Starter |
| `spring-ai-starter-model-openai` | Spring AI OpenAI Spring Boot Starter |
| `spring-ai-starter-model-postgresml-embedding` | Spring PostgresML 嵌入模型 Spring Boot Starter |
| `spring-ai-starter-model-session-jdbc` | Spring AI JDBC 会话 Starter |
| `spring-ai-starter-model-stability-ai` | Spring AI Stability Spring Boot Starter |
| `spring-ai-starter-model-systemone` | Spring AI System One Spring Boot Starter |
| `spring-ai-starter-model-transformers` | Spring AI Transformers 嵌入模型 Spring Boot Starter |
| `spring-ai-starter-model-vertex-ai-embedding` | Spring AI Vertex 嵌入 AI Spring Boot Starter |
| `spring-ai-starter-tool-search-advisor` | 适用于工具搜索 Advisor 的 Spring AI Starter，支持通过搜索索引进行动态工具发现 |
| `spring-ai-starter-vector-store-aws-opensearch` | Spring AI AWS OpenSearch 向量存储 Starter |
| `spring-ai-starter-vector-store-azure` | Spring AI Azure 向量存储 Starter |
| `spring-ai-starter-vector-store-bedrock-knowledgebase` | Spring AI Amazon Bedrock 知识库向量存储 Starter |
| `spring-ai-starter-vector-store-cassandra` | Spring AI Apache Cassandra 向量存储 Starter |
| `spring-ai-starter-vector-store-chroma` | Spring AI Chroma 向量存储 Starter |
| `spring-ai-starter-vector-store-couchbase` | Spring AI Couchbase 存储自动配置 |
| `spring-ai-starter-vector-store-elasticsearch` | Spring AI Elasticsearch 存储 Starter |
| `spring-ai-starter-vector-store-gemfire` | Spring AI GemFire 向量存储 Starter |
| `spring-ai-starter-vector-store-mariadb` | Spring AI MariaDB 向量存储 Starter |
| `spring-ai-starter-vector-store-milvus` | Spring AI Milvus 向量存储自动配置 |
| `spring-ai-starter-vector-store-mongodb-atlas` | Spring AI MongoDB Atlas 存储 Starter |
| `spring-ai-starter-vector-store-neo4j` | Spring AI Neo4j 向量存储 Starter |
| `spring-ai-starter-vector-store-opensearch` | Spring AI OpenSearch 存储自动配置 |
| `spring-ai-starter-vector-store-oracle` | Spring AI Oracle 向量存储自动配置 |
| `spring-ai-starter-vector-store-pgvector` | Spring AI PGVector 向量存储 Starter |
| `spring-ai-starter-vector-store-pinecone` | Spring AI Pinecone 向量存储自动配置 |
| `spring-ai-starter-vector-store-qdrant` | Spring AI Qdrant 向量存储自动配置 |
| `spring-ai-starter-vector-store-redis` | Spring AI Redis 向量存储 Starter |
| `spring-ai-starter-vector-store-s3` | Spring AI S3 向量存储 Starter |
| `spring-ai-starter-vector-store-typesense` | Spring AI Typesense 自动配置 |
| `spring-ai-starter-vector-store-weaviate` | Spring AI Weaviate 向量存储自动配置 |

## Spring Boot 自动配置模块 {#_spring_boot_auto_configuration_modules}

| 构件 | 描述 |
| --- | --- |
| `spring-ai-autoconfigure-mcp-client-common` | Spring AI MCP 客户端通用自动配置 |
| `spring-ai-autoconfigure-mcp-client-httpclient` | Spring AI MCP 客户端 (HttpClient) 自动配置 |
| `spring-ai-autoconfigure-mcp-client-webflux` | Spring AI MCP WebFlux 客户端自动配置 |
| `spring-ai-autoconfigure-mcp-server-common` | 适用于 STDIO、SSE 和可流式传输 HTTP 的 Spring AI MCP 服务器通用自动配置 |
| `spring-ai-autoconfigure-mcp-server-webflux` | Spring AI MCP 服务器 WebFlux 自动配置 |
| `spring-ai-autoconfigure-mcp-server-webmvc` | Spring AI MCP 服务器 WebMVC 自动配置 |
| `spring-ai-autoconfigure-model-anthropic` | Spring AI Anthropic 自动配置 |
| `spring-ai-autoconfigure-model-audio-observation` | Spring AI 音频可观测性 (Observation) 自动配置 |
| `spring-ai-autoconfigure-model-bedrock-ai` | Spring AI Bedrock 自动配置 |
| `spring-ai-autoconfigure-model-chat-client` | Spring AI 聊天客户端自动配置 |
| `spring-ai-autoconfigure-model-chat-memory` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI 聊天记忆自动配置 |
| `spring-ai-autoconfigure-model-chat-memory-redis` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。该 artifactId 已弃用，未来版本中将被移除。请改用 spring-ai-autoconfigure-model-chat-memory-repository-redis。 |
| `spring-ai-autoconfigure-model-chat-memory-repository-cassandra` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI Apache Cassandra 聊天记忆仓库自动配置 |
| `spring-ai-autoconfigure-model-chat-memory-repository-jdbc` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring JDBC AI 聊天记忆仓库自动配置 |
| `spring-ai-autoconfigure-model-chat-memory-repository-mongodb` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI MongoDB 聊天记忆自动配置 |
| `spring-ai-autoconfigure-model-chat-memory-repository-neo4j` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring Neo4j AI 聊天记忆仓库自动配置 |
| `spring-ai-autoconfigure-model-chat-memory-repository-redis` | 旧版，自 2.1.0 起弃用：请改用[会话记忆](../memory/session/index.md)。Spring AI Redis 聊天记忆仓库自动配置 |
| `spring-ai-autoconfigure-model-chat-observation` | Spring AI 聊天可观测性自动配置 |
| `spring-ai-autoconfigure-model-decision-observation` | Spring AI 决策可观测性自动配置 |
| `spring-ai-autoconfigure-model-deepseek` | Spring AI DeepSeek 自动配置 |
| `spring-ai-autoconfigure-model-elevenlabs` | Spring AI ElevenLabs 自动配置 |
| `spring-ai-autoconfigure-model-embedding-observation` | Spring AI 嵌入模型可观测性自动配置 |
| `spring-ai-autoconfigure-model-google-genai` | Spring AI Google GenAI 自动配置 |
| `spring-ai-autoconfigure-model-image-observation` | Spring AI 图像可观测性自动配置 |
| `spring-ai-autoconfigure-model-mistral-ai` | Spring AI Mistral 自动配置 |
| `spring-ai-autoconfigure-model-ollama` | Spring AI Ollama 自动配置 |
| `spring-ai-autoconfigure-model-openai` | Spring AI OpenAI 自动配置 |
| `spring-ai-autoconfigure-model-postgresml-embedding` | Spring AI PostgresML 自动配置 |
| `spring-ai-autoconfigure-model-session` | 会话服务的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-model-session-jdbc` | JDBC 会话仓库的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-model-stability-ai` | Spring AI Stability AI 自动配置 |
| `spring-ai-autoconfigure-model-systemone` | Spring AI System One 自动配置 |
| `spring-ai-autoconfigure-model-tool` | Spring AI 工具调用自动配置 |
| `spring-ai-autoconfigure-model-transformers` | Spring AI ONNX Transformers 自动配置 |
| `spring-ai-autoconfigure-model-vertex-ai` | Spring AI Vertex AI 自动配置 |
| `spring-ai-autoconfigure-retry` | Spring AI 重试机制自动配置 |
| `spring-ai-autoconfigure-tool-search-advisor` | Spring AI 工具搜索 Advisor 自动配置 |
| `spring-ai-autoconfigure-vector-store-azure` | Azure 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-bedrock-knowledgebase` | Amazon Bedrock 知识库向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-cassandra` | Apache Cassandra 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-chroma` | Chroma 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-couchbase` | Couchbase 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-elasticsearch` | Elasticsearch 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-gemfire` | GemFire 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-mariadb` | MariaDB 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-milvus` | Milvus 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-mongodb-atlas` | MongoDB Atlas 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-neo4j` | Neo4j 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-observation` | 向量存储可观测性的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-opensearch` | OpenSearch 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-oracle` | Oracle 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-pgvector` | Postgres 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-pinecone` | Pinecone 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-qdrant` | Qdrant 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-redis` | Redis 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-redis-semantic-cache` | Spring AI Redis 语义缓存自动配置 |
| `spring-ai-autoconfigure-vector-store-s3` | S3 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-typesense` | Typesense 向量存储的 Spring AI 自动配置 |
| `spring-ai-autoconfigure-vector-store-weaviate` | Weaviate 向量存储的 Spring AI 自动配置 |