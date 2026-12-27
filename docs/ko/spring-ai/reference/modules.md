# 모듈 및 스타터

이 페이지에는 Spring AI에서 제공하는 모듈이 정리되어 있으며, 모든 모듈은 `org.springframework.ai` 그룹에 속합니다.
버전을 관리하려면 [의존성 관리](../get-started/project-setup.md#dependency-management)에 설명된 대로 `spring-ai-bom`을 가져오세요(import).

## 코어 모듈 {#_core_modules}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-bom` | Spring AI 모듈용 BOM(Bill of Materials) POM |
| `spring-ai-client-chat` | Spring AI Chat Client AI 프로그래밍 |
| `spring-ai-commons` | Spring AI 전반에서 사용되는 공통 클래스 |
| `spring-ai-model` | Spring AI의 핵심 모델 인터페이스 및 클래스 |
| `spring-ai-rag` | Spring AI의 RAG(검색 증강 생성, Retrieval Augmented Generation) 지원 |
| `spring-ai-retry` | 원격 호출 재시도를 돕는 Spring AI 유틸리티 프로젝트 |
| `spring-ai-session` | Spring AI 세션 메모리: 압축(compaction) 기능이 포함된 추가 전용(append-only) 대화 로그 |
| `spring-ai-spring-boot-docker-compose` | Spring AI Docker Compose |
| `spring-ai-spring-boot-testcontainers` | Spring AI Testcontainers |
| `spring-ai-template-st` | Spring AI 템플릿 처리를 위한 StringTemplate 구현체 |
| `spring-ai-test` | AI 프로그래밍을 위한 테스트 지원 |
| `spring-ai-tool-search-tool` | Tool Search Tool용 API 타입: ToolIndex 인터페이스 및 관련 모델 클래스 |
| `spring-ai-vector-store` | Spring AI 공통 벡터 저장소(vector store) 기능 |

## 모델 모듈 {#_model_modules}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-anthropic` | Anthropic 모델 지원 |
| `spring-ai-bedrock` | Amazon Bedrock 모델 지원 |
| `spring-ai-bedrock-converse` | Converse API를 사용하는 Amazon Bedrock 모델 지원 |
| `spring-ai-deepseek` | DeepSeek 지원 |
| `spring-ai-elevenlabs` | ElevenLabs 텍스트 음성 변환(TTS) 모델 지원 |
| `spring-ai-google-genai` | Google GenAI Gemini 모델 지원 |
| `spring-ai-google-genai-decision` | Google GenAI 의사결정 모델 지원 |
| `spring-ai-google-genai-embedding` | Google GenAI Gemini 임베딩 모델 지원 |
| `spring-ai-google-genai-image` | Google GenAI 이미지 생성 모델 지원 |
| `spring-ai-google-genai-transcription` | Google GenAI 전사(transcription) 모델 지원 |
| `spring-ai-google-genai-tts` | Google GenAI(Gemini-TTS) 텍스트 음성 변환 모델 지원 |
| `spring-ai-mistral-ai` | Mistral AI 모델 지원 |
| `spring-ai-ollama` | Ollama 모델 지원 |
| `spring-ai-openai` | OpenAI 모델 지원 |
| `spring-ai-postgresml` | PostgresML 모델 지원 |
| `spring-ai-stability-ai` | Stability AI 모델 지원 |
| `spring-ai-systemone` | System One 의사결정 모델 지원 및 /v1/systemone 프로토콜 클라이언트 |
| `spring-ai-transformers` | ONNX Transformers 모델 지원 |
| `spring-ai-vertex-ai-embedding` | Vertex AI 임베딩 모델 지원 |

## 벡터 저장소 모듈 {#_vector_store_modules}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-azure-store` | Spring AI 벡터 저장소 - Azure AI Search |
| `spring-ai-bedrock-knowledgebase-store` | Spring AI Amazon Bedrock Knowledge Base 벡터 저장소 |
| `spring-ai-cassandra-store` | Apache Cassandra용 Spring AI 벡터 저장소 |
| `spring-ai-chroma-store` | Spring AI Chroma 벡터 저장소 |
| `spring-ai-coherence-store` | Spring AI 벡터 저장소로 지원되는 Oracle Coherence 24.09+의 AI Vector Search |
| `spring-ai-couchbase-store` | Spring AI Couchbase 벡터 저장소 |
| `spring-ai-elasticsearch-store` | Spring AI Elasticsearch 벡터 저장소 |
| `spring-ai-gemfire-store` | Spring AI GemFire 벡터 저장소 |
| `spring-ai-mariadb-store` | Spring AI MariaDB 벡터 저장소 |
| `spring-ai-milvus-store` | Spring AI 벡터 저장소 - Milvus |
| `spring-ai-mongodb-atlas-store` | Spring AI 벡터 저장소 - MongoDB Atlas |
| `spring-ai-neo4j-store` | Spring AI Neo4j 벡터 저장소 |
| `spring-ai-opensearch-store` | Spring AI OpenSearch 벡터 저장소 |
| `spring-ai-oracle-store` | Spring AI 벡터 저장소로 지원되는 Oracle Database 23ai+의 AI Vector Search |
| `spring-ai-pgvector-store` | Spring AI PGVector 벡터 저장소 |
| `spring-ai-pinecone-store` | Spring AI 벡터 저장소 - Pinecone |
| `spring-ai-qdrant-store` | Spring AI 벡터 저장소 - Qdrant |
| `spring-ai-redis-semantic-cache` | Spring AI 채팅 응답을 위한 Redis 기반 시맨틱 캐싱 |
| `spring-ai-redis-store` | Spring AI 벡터 저장소 - Redis |
| `spring-ai-s3-vector-store` | Spring AI 벡터 저장소 - AWS S3 |
| `spring-ai-typesense-store` | Spring AI Typesense 벡터 저장소 |
| `spring-ai-weaviate-store` | Spring AI 벡터 저장소 - Weaviate |

## 어드바이저 모듈 {#_advisor_modules}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-session-advisor` | 대화를 Spring AI 세션에 유지하는 채팅 클라이언트 어드바이저 |
| `spring-ai-tool-search-advisor` | Spring AI용 채팅 클라이언트 Tool Search 어드바이저 |
| `spring-ai-vector-store-advisor` | Spring AI용 채팅 클라이언트 어드바이저 |

## 세션 및 채팅 메모리 리포지토리 {#_session_and_chat_memory_repositories}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-model-chat-memory-repository-cassandra` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Apache Cassandra Chat Memory Repository 구현체 |
| `spring-ai-model-chat-memory-repository-jdbc` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI JDBC Chat Memory 구현체 |
| `spring-ai-model-chat-memory-repository-mongodb` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI MongoDB Chat Memory 구현체 |
| `spring-ai-model-chat-memory-repository-neo4j` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Neo4j Chat Memory Repository 구현체 |
| `spring-ai-model-chat-memory-repository-redis` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI ChatMemoryRepository 인터페이스의 Redis 기반 영속성 구현체 |
| `spring-ai-session-jdbc` | Spring AI JDBC 세션 리포지토리 |

## 문서 리더 모듈 {#_document_reader_modules}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-jsoup-document-reader` | Spring AI HTML 문서 리더 |
| `spring-ai-markdown-document-reader` | Spring AI Markdown 문서 리더 |
| `spring-ai-pdf-document-reader` | Spring AI PDF 문서 리더 |
| `spring-ai-tika-document-reader` | Spring AI Tika 문서 리더 |

## MCP 모듈 {#_mcp_modules}

| Artifact | 설명 |
| --- | --- |
| `mcp-spring-webflux` | SSE 및 스트리밍 가능(Streamable) HTTP 클라이언트/서버 전송을 위한 WebFlux 구현체 |
| `mcp-spring-webmvc` | SSE 및 스트리밍 가능(Streamable) HTTP 서버 전송을 위한 Web MVC 구현체 |
| `spring-ai-mcp` | MCP(Model Context Protocol)를 위한 Spring Framework 통합으로, Spring AI 함수 호출 기능과 MCP 클라이언트 및 서버를 위한 Spring 친화적 추상화를 제공 |
| `spring-ai-mcp-annotations` | MCP 서버 및 클라이언트 핸들러를 위한 어노테이션(`@McpTool`, `@McpResource`, `@McpPrompt` 등) |

## Spring Boot 스타터 {#_spring_boot_starters}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-starter-mcp-client` | Spring AI MCP Client Spring Boot Starter |
| `spring-ai-starter-mcp-client-webflux` | Spring AI MCP Client WebFlux Spring Boot Starter |
| `spring-ai-starter-mcp-server` | Spring AI MCP Server Spring Boot Starter |
| `spring-ai-starter-mcp-server-webflux` | Spring AI MCP Server WebFlux Spring Boot Starter |
| `spring-ai-starter-mcp-server-webmvc` | Spring AI MCP Server WebMvc Spring Boot Starter |
| `spring-ai-starter-model-anthropic` | Spring AI Anthropic Spring Boot Starter |
| `spring-ai-starter-model-bedrock` | Spring AI Bedrock AI Spring Boot Starter |
| `spring-ai-starter-model-bedrock-converse` | Spring AI Bedrock Converse API Spring Boot Starter |
| `spring-ai-starter-model-chat-memory` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. 인메모리 채팅 메모리 리포지토리가 포함된 Spring AI Chat Memory Starter |
| `spring-ai-starter-model-chat-memory-repository-cassandra` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Cassandra Chat Memory Repository Starter |
| `spring-ai-starter-model-chat-memory-repository-jdbc` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI JDBC Chat Memory Repository Starter |
| `spring-ai-starter-model-chat-memory-repository-mongodb` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI MongoDB Chat Memory Starter |
| `spring-ai-starter-model-chat-memory-repository-neo4j` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Neo4j Chat Memory Repository Starter |
| `spring-ai-starter-model-chat-memory-repository-redis` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Redis Chat Memory Repository Starter |
| `spring-ai-starter-model-deepseek` | Spring AI DeepSeek Spring Boot Starter |
| `spring-ai-starter-model-elevenlabs` | Spring AI ElevenLabs 자동 구성(Auto Configuration) |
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
| `spring-ai-starter-tool-search-advisor` | 검색 인덱스를 통한 동적 도구 탐색을 지원하는 Tool Search Advisor용 Spring AI Starter |
| `spring-ai-starter-vector-store-aws-opensearch` | Spring AI AWS OpenSearch Vector Store Starter |
| `spring-ai-starter-vector-store-azure` | Spring AI Azure Vector Store Starter |
| `spring-ai-starter-vector-store-bedrock-knowledgebase` | Spring AI Amazon Bedrock Knowledge Base Vector Store Starter |
| `spring-ai-starter-vector-store-cassandra` | Spring AI Apache Cassandra Vector Store Starter |
| `spring-ai-starter-vector-store-chroma` | Spring AI Chroma Vector Store Starter |
| `spring-ai-starter-vector-store-couchbase` | Spring AI Couchbase Store 자동 구성(Auto Configuration) |
| `spring-ai-starter-vector-store-elasticsearch` | Spring AI Elasticsearch Store Starter |
| `spring-ai-starter-vector-store-gemfire` | Spring AI GemFire Vector Store Starter |
| `spring-ai-starter-vector-store-mariadb` | Spring AI MariaDB Vector Store Starter |
| `spring-ai-starter-vector-store-milvus` | Spring AI Milvus Vector Store 자동 구성(Auto Configuration) |
| `spring-ai-starter-vector-store-mongodb-atlas` | Spring AI MongoDB Atlas Store Starter |
| `spring-ai-starter-vector-store-neo4j` | Spring AI Neo4j Vector Store Starter |
| `spring-ai-starter-vector-store-opensearch` | Spring AI OpenSearch Store 자동 구성(Auto Configuration) |
| `spring-ai-starter-vector-store-oracle` | Spring AI Oracle Vector Store 자동 구성(Auto Configuration) |
| `spring-ai-starter-vector-store-pgvector` | Spring AI PGVector Vector Store Starter |
| `spring-ai-starter-vector-store-pinecone` | Spring AI Pinecone Vector Store 자동 구성(Auto Configuration) |
| `spring-ai-starter-vector-store-qdrant` | Spring AI Qdrant Vector Store 자동 구성(Auto Configuration) |
| `spring-ai-starter-vector-store-redis` | Spring AI Redis Vector Store Starter |
| `spring-ai-starter-vector-store-s3` | Spring AI S3 Vector Store Starter |
| `spring-ai-starter-vector-store-typesense` | Spring AI Typesense 자동 구성(Auto Configuration) |
| `spring-ai-starter-vector-store-weaviate` | Spring AI Weaviate Vector Store 자동 구성(Auto Configuration) |

## Spring Boot 자동 구성 모듈 {#_spring_boot_auto_configuration_modules}

| Artifact | 설명 |
| --- | --- |
| `spring-ai-autoconfigure-mcp-client-common` | Spring AI MCP Client 공통 자동 구성 |
| `spring-ai-autoconfigure-mcp-client-httpclient` | Spring AI MCP Client (HttpClient) 자동 구성 |
| `spring-ai-autoconfigure-mcp-client-webflux` | Spring AI MCP WebFlux Client 자동 구성 |
| `spring-ai-autoconfigure-mcp-server-common` | STDIO, SSE 및 Streamable-HTTP용 Spring AI MCP Server 공통 자동 구성 |
| `spring-ai-autoconfigure-mcp-server-webflux` | Spring AI MCP Server WebFlux 자동 구성 |
| `spring-ai-autoconfigure-mcp-server-webmvc` | Spring AI MCP Server WebMVC 자동 구성 |
| `spring-ai-autoconfigure-model-anthropic` | Spring AI Anthropic 자동 구성 |
| `spring-ai-autoconfigure-model-audio-observation` | Spring AI 오디오 관측(Audio Observation) 자동 구성 |
| `spring-ai-autoconfigure-model-bedrock-ai` | Spring AI Bedrock 자동 구성 |
| `spring-ai-autoconfigure-model-chat-client` | Spring AI Chat Client 자동 구성 |
| `spring-ai-autoconfigure-model-chat-memory` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Chat Memory 자동 구성 |
| `spring-ai-autoconfigure-model-chat-memory-redis` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. 이 artifactId는 지원이 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 spring-ai-autoconfigure-model-chat-memory-repository-redis를 사용하세요. |
| `spring-ai-autoconfigure-model-chat-memory-repository-cassandra` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Apache Cassandra Chat Memory Repository 자동 구성 |
| `spring-ai-autoconfigure-model-chat-memory-repository-jdbc` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring JDBC AI Chat Memory Repository 자동 구성 |
| `spring-ai-autoconfigure-model-chat-memory-repository-mongodb` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI MongoDB Chat Memory 자동 구성 |
| `spring-ai-autoconfigure-model-chat-memory-repository-neo4j` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring Neo4j AI Chat Memory Repository 자동 구성 |
| `spring-ai-autoconfigure-model-chat-memory-repository-redis` | 레거시, 2.1.0부터 지원 중단(deprecated): [Session Memory](../memory/session/index.md)를 사용하세요. Spring AI Redis Chat Memory Repository 자동 구성 |
| `spring-ai-autoconfigure-model-chat-observation` | Spring AI 채팅 관측(Chat Observation) 자동 구성 |
| `spring-ai-autoconfigure-model-decision-observation` | Spring AI 의사결정 관측(Decision Observation) 자동 구성 |
| `spring-ai-autoconfigure-model-deepseek` | Spring AI DeepSeek 자동 구성 |
| `spring-ai-autoconfigure-model-elevenlabs` | Spring AI ElevenLabs 자동 구성 |
| `spring-ai-autoconfigure-model-embedding-observation` | Spring AI 임베딩 관측(Embedding Observation) 자동 구성 |
| `spring-ai-autoconfigure-model-google-genai` | Spring AI Google GenAI 자동 구성 |
| `spring-ai-autoconfigure-model-image-observation` | Spring AI 이미지 관측(Image Observation) 자동 구성 |
| `spring-ai-autoconfigure-model-mistral-ai` | Spring AI Mistral 자동 구성 |
| `spring-ai-autoconfigure-model-ollama` | Spring AI Ollama 자동 구성 |
| `spring-ai-autoconfigure-model-openai` | Spring AI OpenAI 자동 구성 |
| `spring-ai-autoconfigure-model-postgresml-embedding` | Spring AI PostgresML 자동 구성 |
| `spring-ai-autoconfigure-model-session` | Session 서비스를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-model-session-jdbc` | JDBC Session 리포지토리를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-model-stability-ai` | Spring AI Stability AI 자동 구성 |
| `spring-ai-autoconfigure-model-systemone` | Spring AI System One 자동 구성 |
| `spring-ai-autoconfigure-model-tool` | Spring AI Tool Calling 자동 구성 |
| `spring-ai-autoconfigure-model-transformers` | Spring AI ONNX Transformers 자동 구성 |
| `spring-ai-autoconfigure-model-vertex-ai` | Spring AI Vertex AI 자동 구성 |
| `spring-ai-autoconfigure-retry` | Spring AI Retry 자동 구성 |
| `spring-ai-autoconfigure-tool-search-advisor` | Spring AI Tool Search Advisor 자동 구성 |
| `spring-ai-autoconfigure-vector-store-azure` | Azure 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-bedrock-knowledgebase` | Amazon Bedrock Knowledge Base 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-cassandra` | Apache Cassandra 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-chroma` | Chroma 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-couchbase` | Couchbase 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-elasticsearch` | Elasticsearch 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-gemfire` | Gemfire 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-mariadb` | MariaDB 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-milvus` | Milvus 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-mongodb-atlas` | MongoDB Atlas 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-neo4j` | Neo4j 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-observation` | 벡터 저장소 관측(observation)을 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-opensearch` | Opensearch 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-oracle` | Oracle 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-pgvector` | Postgres 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-pinecone` | Pinecone 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-qdrant` | Qdrant 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-redis` | Redis 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-redis-semantic-cache` | Spring AI Redis 시맨틱 캐시 자동 구성 |
| `spring-ai-autoconfigure-vector-store-s3` | S3 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-typesense` | Typesense 벡터 저장소를 위한 Spring AI 자동 구성 |
| `spring-ai-autoconfigure-vector-store-weaviate` | Weaviate 벡터 저장소를 위한 Spring AI 자동 구성 |