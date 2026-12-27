# モジュールとスターター

このページでは、すべて `org.springframework.ai` グループ配下で公開されている Spring AI のモジュールを一覧で示します。
これらのバージョンを管理するには、[依存関係の管理](../get-started/project-setup.md#dependency-management)で説明されているとおり、`spring-ai-bom` をインポートしてください。

## コアモジュール {#_core_modules}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-bom` | Spring AI モジュール向けの Bill of Materials POM (BOM) |
| `spring-ai-client-chat` | Spring AI チャットクライアント AI プログラミング |
| `spring-ai-commons` | Spring AI 全体で使用される共通クラス |
| `spring-ai-model` | Spring AI 向けのコアモデルインターフェースおよびクラス |
| `spring-ai-rag` | Spring AI 向けの検索拡張生成 (RAG) サポート |
| `spring-ai-retry` | リモート呼び出しのリトライを支援する Spring AI ユーティリティプロジェクト |
| `spring-ai-session` | Spring AI セッションメモリ: コンパクション（圧縮）機能を備えた追記専用の会話ログ |
| `spring-ai-spring-boot-docker-compose` | Spring AI Docker Compose |
| `spring-ai-spring-boot-testcontainers` | Spring AI Testcontainers |
| `spring-ai-template-st` | Spring AI テンプレート用の StringTemplate 実装 |
| `spring-ai-test` | AI プログラミング向けのテストサポート |
| `spring-ai-tool-search-tool` | Tool Search Tool 向けの API 型: ToolIndex インターフェースおよび関連モデルクラス |
| `spring-ai-vector-store` | Spring AI 向けの共通ベクトルストア機能 |

## モデルモジュール {#_model_modules}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-anthropic` | Anthropic モデルのサポート |
| `spring-ai-bedrock` | Amazon Bedrock モデルのサポート |
| `spring-ai-bedrock-converse` | Converse API を使用した Amazon Bedrock モデルのサポート |
| `spring-ai-deepseek` | DeepSeek のサポート |
| `spring-ai-elevenlabs` | ElevenLabs 音声合成 (Text-to-Speech) モデルのサポート |
| `spring-ai-google-genai` | Google GenAI Gemini モデルのサポート |
| `spring-ai-google-genai-decision` | Google GenAI 意思決定モデルのサポート |
| `spring-ai-google-genai-embedding` | Google GenAI Gemini 埋め込みモデルのサポート |
| `spring-ai-google-genai-image` | Google GenAI 画像生成モデルのサポート |
| `spring-ai-google-genai-transcription` | Google GenAI 文字起こしモデルのサポート |
| `spring-ai-google-genai-tts` | Google GenAI (Gemini-TTS) 音声合成モデルのサポート |
| `spring-ai-mistral-ai` | Mistral AI モデルのサポート |
| `spring-ai-ollama` | Ollama モデルのサポート |
| `spring-ai-openai` | OpenAI モデルのサポート |
| `spring-ai-postgresml` | PostgresML モデルのサポート |
| `spring-ai-stability-ai` | Stability AI モデルのサポート |
| `spring-ai-systemone` | System One 意思決定モデルのサポートおよび /v1/systemone プロトコルのクライアント |
| `spring-ai-transformers` | ONNX Transformers モデルのサポート |
| `spring-ai-vertex-ai-embedding` | Vertex AI 埋め込みモデルのサポート |

## ベクトルストアモジュール {#_vector_store_modules}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-azure-store` | Spring AI ベクトルストア - Azure AI Search |
| `spring-ai-bedrock-knowledgebase-store` | Spring AI Amazon Bedrock ナレッジベースベクトルストア |
| `spring-ai-cassandra-store` | Apache Cassandra 向け Spring AI ベクトルストア |
| `spring-ai-chroma-store` | Spring AI Chroma ベクトルストア |
| `spring-ai-coherence-store` | Spring AI ベクトルストアとしての Oracle Coherence 24.09+ の AI Vector Search |
| `spring-ai-couchbase-store` | Spring AI Couchbase ベクトルストア |
| `spring-ai-elasticsearch-store` | Spring AI Elasticsearch ベクトルストア |
| `spring-ai-gemfire-store` | Spring AI GemFire ベクトルストア |
| `spring-ai-mariadb-store` | Spring AI MariaDB ベクトルストア |
| `spring-ai-milvus-store` | Spring AI ベクトルストア - Milvus |
| `spring-ai-mongodb-atlas-store` | Spring AI ベクトルストア - MongoDB Atlas |
| `spring-ai-neo4j-store` | Spring AI Neo4j ベクトルストア |
| `spring-ai-opensearch-store` | Spring AI OpenSearch ベクトルストア |
| `spring-ai-oracle-store` | Spring AI ベクトルストアとしての Oracle Database 23ai+ の AI Vector Search |
| `spring-ai-pgvector-store` | Spring AI PGVector ベクトルストア |
| `spring-ai-pinecone-store` | Spring AI ベクトルストア - Pinecone |
| `spring-ai-qdrant-store` | Spring AI ベクトルストア - Qdrant |
| `spring-ai-redis-semantic-cache` | Spring AI チャットレスポンス向けの Redis ベースのセマンティックキャッシング |
| `spring-ai-redis-store` | Spring AI ベクトルストア - Redis |
| `spring-ai-s3-vector-store` | Spring AI ベクトルストア - AWS S3 |
| `spring-ai-typesense-store` | Spring AI Typesense ベクトルストア |
| `spring-ai-weaviate-store` | Spring AI ベクトルストア - Weaviate |

## アドバイザーモジュール {#_advisor_modules}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-session-advisor` | 会話を Spring AI セッション内に保持するチャットクライアントアドバイザー |
| `spring-ai-tool-search-advisor` | Spring AI 向けのチャットクライアント Tool Search アドバイザー |
| `spring-ai-vector-store-advisor` | Spring AI 向けのチャットクライアントアドバイザー |

## セッションおよびチャットメモリリポジトリ {#_session_and_chat_memory_repositories}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-model-chat-memory-repository-cassandra` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI Apache Cassandra チャットメモリリポジトリ実装 |
| `spring-ai-model-chat-memory-repository-jdbc` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI JDBC チャットメモリ実装 |
| `spring-ai-model-chat-memory-repository-mongodb` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI MongoDB チャットメモリ実装 |
| `spring-ai-model-chat-memory-repository-neo4j` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI Neo4j チャットメモリリポジトリ実装 |
| `spring-ai-model-chat-memory-repository-redis` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI ChatMemoryRepository インターフェースの Redis ベースの永続化実装 |
| `spring-ai-session-jdbc` | Spring AI JDBC セッションリポジトリ |

## ドキュメントリーダーモジュール {#_document_reader_modules}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-jsoup-document-reader` | Spring AI HTML ドキュメントリーダー |
| `spring-ai-markdown-document-reader` | Spring AI Markdown ドキュメントリーダー |
| `spring-ai-pdf-document-reader` | Spring AI PDF ドキュメントリーダー |
| `spring-ai-tika-document-reader` | Spring AI Tika ドキュメントリーダー |

## MCP モジュール {#_mcp_modules}

| アーティファクト | 説明 |
| --- | --- |
| `mcp-spring-webflux` | SSE および Streamable HTTP クライアント/サーバートランスポート向けの WebFlux 実装 |
| `mcp-spring-webmvc` | SSE および Streamable HTTP サーバートランスポート向けの Web MVC 実装 |
| `spring-ai-mcp` | Model Context Protocol (MCP) の Spring Framework 統合。Spring AI ファンクション呼び出し機能、および MCP クライアント/MCP サーバー向けの Spring フレンドリーな抽象化を提供 |
| `spring-ai-mcp-annotations` | MCP サーバーおよびクライアントハンドラー向けのアノテーション（`@McpTool`、`@McpResource`、`@McpPrompt` など） |

## Spring Boot スターター {#_spring_boot_starters}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-starter-mcp-client` | Spring AI MCP クライアント Spring Boot スターター |
| `spring-ai-starter-mcp-client-webflux` | Spring AI MCP クライアント WebFlux Spring Boot スターター |
| `spring-ai-starter-mcp-server` | Spring AI MCP サーバー Spring Boot スターター |
| `spring-ai-starter-mcp-server-webflux` | Spring AI MCP サーバー WebFlux Spring Boot スターター |
| `spring-ai-starter-mcp-server-webmvc` | Spring AI MCP サーバー WebMvc Spring Boot スターター |
| `spring-ai-starter-model-anthropic` | Spring AI Anthropic Spring Boot スターター |
| `spring-ai-starter-model-bedrock` | Spring AI Bedrock AI Spring Boot スターター |
| `spring-ai-starter-model-bedrock-converse` | Spring AI Bedrock Converse API Spring Boot スターター |
| `spring-ai-starter-model-chat-memory` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。インメモリチャットメモリリポジトリを備えた Spring AI チャットメモマスターター |
| `spring-ai-starter-model-chat-memory-repository-cassandra` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI Cassandra チャットメモリリポジトリスターター |
| `spring-ai-starter-model-chat-memory-repository-jdbc` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI JDBC チャットメモリリポジトリスターター |
| `spring-ai-starter-model-chat-memory-repository-mongodb` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI MongoDB チャットメモマスターター |
| `spring-ai-starter-model-chat-memory-repository-neo4j` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI Neo4j チャットメモリリポジトリスターター |
| `spring-ai-starter-model-chat-memory-repository-redis` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI Redis チャットメモリリポジトリスターター |
| `spring-ai-starter-model-deepseek` | Spring AI DeepSeek Spring Boot スターター |
| `spring-ai-starter-model-elevenlabs` | Spring AI ElevenLabs 自動構成 |
| `spring-ai-starter-model-google-genai` | Spring AI Google Genai Spring Boot スターター |
| `spring-ai-starter-model-google-genai-decision` | Spring AI Google Genai Decision Spring Boot スターター |
| `spring-ai-starter-model-google-genai-embedding` | Spring AI Google Genai Embedding Spring Boot スターター |
| `spring-ai-starter-model-google-genai-image` | Spring AI Google Genai Image Spring Boot スターター |
| `spring-ai-starter-model-google-genai-transcription` | Spring AI Google Genai Transcription Spring Boot スターター |
| `spring-ai-starter-model-google-genai-tts` | Spring AI Google Genai Text-to-Speech Spring Boot スターター |
| `spring-ai-starter-model-mistral-ai` | Spring AI MistralAI Spring Boot スターター |
| `spring-ai-starter-model-ollama` | Spring AI Ollama Spring Boot スターター |
| `spring-ai-starter-model-openai` | Spring AI Open AI Spring Boot スターター |
| `spring-ai-starter-model-postgresml-embedding` | Spring PostgresML Embedding Spring Boot スターター |
| `spring-ai-starter-model-session-jdbc` | Spring AI JDBC セッションスターター |
| `spring-ai-starter-model-stability-ai` | Spring AI Stability Spring Boot スターター |
| `spring-ai-starter-model-systemone` | Spring AI System One Spring Boot スターター |
| `spring-ai-starter-model-transformers` | Spring AI Transformers Embedding Spring Boot スターター |
| `spring-ai-starter-model-vertex-ai-embedding` | Spring AI Vertex Embedding AI Spring Boot スターター |
| `spring-ai-starter-tool-search-advisor` | 検索インデックスによる動的なツール検出を可能にする、Tool Search Advisor 向け Spring AI スターター |
| `spring-ai-starter-vector-store-aws-opensearch` | Spring AI AWS OpenSearch ベクトルストアスターター |
| `spring-ai-starter-vector-store-azure` | Spring AI Azure ベクトルストアスターター |
| `spring-ai-starter-vector-store-bedrock-knowledgebase` | Spring AI Amazon Bedrock ナレッジベースベクトルストアスターター |
| `spring-ai-starter-vector-store-cassandra` | Spring AI Apache Cassandra ベクトルストアスターター |
| `spring-ai-starter-vector-store-chroma` | Spring AI Chroma ベクトルストアスターター |
| `spring-ai-starter-vector-store-couchbase` | Spring AI Couchbase ストア自動構成 |
| `spring-ai-starter-vector-store-elasticsearch` | Spring AI Elasticsearch ストアスターター |
| `spring-ai-starter-vector-store-gemfire` | Spring AI GemFire ベクトルストアスターター |
| `spring-ai-starter-vector-store-mariadb` | Spring AI MariaDB ベクトルストアスターター |
| `spring-ai-starter-vector-store-milvus` | Spring AI Milvus ベクトルストア自動構成 |
| `spring-ai-starter-vector-store-mongodb-atlas` | Spring AI MongoDB Atlas ストアスターター |
| `spring-ai-starter-vector-store-neo4j` | Spring AI Neo4j ベクトルストアスターター |
| `spring-ai-starter-vector-store-opensearch` | Spring AI OpenSearch ストア自動構成 |
| `spring-ai-starter-vector-store-oracle` | Spring AI Oracle ベクトルストア自動構成 |
| `spring-ai-starter-vector-store-pgvector` | Spring AI PGVector ベクトルストアスターター |
| `spring-ai-starter-vector-store-pinecone` | Spring AI Pinecone ベクトルストア自動構成 |
| `spring-ai-starter-vector-store-qdrant` | Spring AI Qdrant ベクトルストア自動構成 |
| `spring-ai-starter-vector-store-redis` | Spring AI Redis ベクトルストアスターター |
| `spring-ai-starter-vector-store-s3` | Spring AI S3 ベクトルストアスターター |
| `spring-ai-starter-vector-store-typesense` | Spring AI Typesense 自動構成 |
| `spring-ai-starter-vector-store-weaviate` | Spring AI Weaviate ベクトルストア自動構成 |

## Spring Boot 自動構成モジュール {#_spring_boot_auto_configuration_modules}

| アーティファクト | 説明 |
| --- | --- |
| `spring-ai-autoconfigure-mcp-client-common` | Spring AI MCP クライアント共通自動構成 |
| `spring-ai-autoconfigure-mcp-client-httpclient` | Spring AI MCP クライアント (HttpClient) 自動構成 |
| `spring-ai-autoconfigure-mcp-client-webflux` | Spring AI MCP WebFlux クライアント自動構成 |
| `spring-ai-autoconfigure-mcp-server-common` | STDIO、SSE、および Streamable-HTTP 向け Spring AI MCP サーバー共通自動構成 |
| `spring-ai-autoconfigure-mcp-server-webflux` | Spring AI MCP サーバー WebFlux 自動構成 |
| `spring-ai-autoconfigure-mcp-server-webmvc` | Spring AI MCP サーバー WebMVC 自動構成 |
| `spring-ai-autoconfigure-model-anthropic` | Spring AI Anthropic 自動構成 |
| `spring-ai-autoconfigure-model-audio-observation` | Spring AI 音声オブザベーション自動構成 |
| `spring-ai-autoconfigure-model-bedrock-ai` | Spring AI Bedrock 自動構成 |
| `spring-ai-autoconfigure-model-chat-client` | Spring AI チャットクライアント自動構成 |
| `spring-ai-autoconfigure-model-chat-memory` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI チャットメモリ自動構成 |
| `spring-ai-autoconfigure-model-chat-memory-redis` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。この artifactId は非推奨であり、将来のリリースで削除される予定です。代わりに spring-ai-autoconfigure-model-chat-memory-repository-redis を使用してください。 |
| `spring-ai-autoconfigure-model-chat-memory-repository-cassandra` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI Apache Cassandra チャットメモリリポジトリ自動構成 |
| `spring-ai-autoconfigure-model-chat-memory-repository-jdbc` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring JDBC AI チャットメモリリポジトリ自動構成 |
| `spring-ai-autoconfigure-model-chat-memory-repository-mongodb` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI MongoDB チャットメモリ自動構成 |
| `spring-ai-autoconfigure-model-chat-memory-repository-neo4j` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring Neo4j AI チャットメモリリポジトリ自動構成 |
| `spring-ai-autoconfigure-model-chat-memory-repository-redis` | レガシー、2.1.0 以降非推奨: [Session Memory](../memory/session/index.md) を使用してください。Spring AI Redis チャットメモリリポジトリ自動構成 |
| `spring-ai-autoconfigure-model-chat-observation` | Spring AI チャットオブザベーション自動構成 |
| `spring-ai-autoconfigure-model-decision-observation` | Spring AI 意思決定オブザベーション自動構成 |
| `spring-ai-autoconfigure-model-deepseek` | Spring AI DeepSeek 自動構成 |
| `spring-ai-autoconfigure-model-elevenlabs` | Spring AI ElevenLabs 自動構成 |
| `spring-ai-autoconfigure-model-embedding-observation` | Spring AI 埋め込みオブザベーション自動構成 |
| `spring-ai-autoconfigure-model-google-genai` | Spring AI Google GenAI 自動構成 |
| `spring-ai-autoconfigure-model-image-observation` | Spring AI 画像オブザベーション自動構成 |
| `spring-ai-autoconfigure-model-mistral-ai` | Spring AI Mistral 自動構成 |
| `spring-ai-autoconfigure-model-ollama` | Spring AI Ollama 自動構成 |
| `spring-ai-autoconfigure-model-openai` | Spring AI OpenAI 自動構成 |
| `spring-ai-autoconfigure-model-postgresml-embedding` | Spring AI PostgresML 自動構成 |
| `spring-ai-autoconfigure-model-session` | Session サービス向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-model-session-jdbc` | JDBC セッションリポジトリ向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-model-stability-ai` | Spring AI Stability AI 自動構成 |
| `spring-ai-autoconfigure-model-systemone` | Spring AI System One 自動構成 |
| `spring-ai-autoconfigure-model-tool` | Spring AI ツール呼び出し自動構成 |
| `spring-ai-autoconfigure-model-transformers` | Spring AI ONNX Transformers 自動構成 |
| `spring-ai-autoconfigure-model-vertex-ai` | Spring AI Vertex AI 自動構成 |
| `spring-ai-autoconfigure-retry` | Spring AI リトライ自動構成 |
| `spring-ai-autoconfigure-tool-search-advisor` | Spring AI Tool Search Advisor 自動構成 |
| `spring-ai-autoconfigure-vector-store-azure` | Azure ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-bedrock-knowledgebase` | Amazon Bedrock ナレッジベースベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-cassandra` | Apache Cassandra ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-chroma` | Chroma ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-couchbase` | Couchbase ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-elasticsearch` | Elasticsearch ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-gemfire` | GemFire ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-mariadb` | MariaDB ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-milvus` | Milvus ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-mongodb-atlas` | MongoDB Atlas ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-neo4j` | Neo4j ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-observation` | ベクトルストアオブザベーション向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-opensearch` | OpenSearch ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-oracle` | Oracle ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-pgvector` | Postgres ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-pinecone` | Pinecone ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-qdrant` | Qdrant ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-redis` | Redis ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-redis-semantic-cache` | Spring AI Redis セマンティックキャッシュ自動構成 |
| `spring-ai-autoconfigure-vector-store-s3` | S3 ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-typesense` | Typesense ベクトルストア向け Spring AI 自動構成 |
| `spring-ai-autoconfigure-vector-store-weaviate` | Weaviate ベクトルストア向け Spring AI 自動構成 |