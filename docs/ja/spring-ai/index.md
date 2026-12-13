---
title: "はじめに"
---

# はじめに {#_title}

![Integration Problem](/spring-ai/spring_ai_logo_with_text.svg)

`Spring AI` プロジェクトは、不要な複雑さを排除し、人工知能（AI）機能を組み込んだアプリケーションの開発を効率化することを目的としています。

このプロジェクトは、LangChain や LlamaIndex などの著名な Python プロジェクトから着想を得ていますが、Spring AI はそれらのプロジェクトを直接移植したものではありません。
生成 AI アプリケーションの次の波は Python 開発者だけのものではなく、多くのプログラミング言語に広く普及するという信念のもとに設立されました。

::: info
Spring AI は、AI 統合における根本的な課題である `企業データおよび API と AI モデルの接続` に取り組みます。
:::

![Interactive](/spring-ai/spring-ai-integration-diagram-3.svg)

Spring AI は、AI アプリケーション開発の基盤となる抽象化を提供します。
これらの抽象化には複数の実装が用意されており、最小限のコード変更でコンポーネントを簡単に切り替えることができます。

Spring AI は以下の機能を提供します。

- チャット、Text-to-Image（テキストから画像生成）、および Embedding（埋め込み）モデルに対応する、AI プロバイダー間でポータブルな API サポート。同期 API とストリーミング API の両方のオプションをサポートしています。モデル固有の機能へのアクセスも可能です。
- Anthropic、OpenAI、Microsoft、Amazon、Google、Ollama などの主要なすべての [AI モデルプロバイダー](./api/index.md) のサポート。サポートされているモデルタイプは以下のとおりです。

  - [Chat Completion（チャット補完）](./api/chatmodel.md)
  - [Embedding（埋め込み）](./api/embeddings.md)
  - [Text to Image（画像生成）](./api/imageclient.md)
  - [Audio Transcription（音声文字起こし）](./api/audio/transcriptions.md)
  - [Text to Speech（音声合成）](./api/audio/speech.md)
  - [Moderation（モデレーション）](./api/moderation.md)

- [Structured Outputs（構造化出力）](./api/structured-output.md) - AI モデルの出力を POJO にマッピング。
- Apache Cassandra、Azure Vector Search、Chroma、Elasticsearch、GemFire、MariaDB、Milvus、MongoDB Atlas、Neo4j、OpenSearch、Oracle、PostgreSQL/PGVector、Pinecone、Qdrant、Redis、Typesense、Weaviate などの主要なすべての [ベクターデータベースプロバイダー](./api/vectordbs.md) のサポート。
- 斬新な SQL ライクのメタデータフィルター API を含む、Vector Store プロバイダー間でポータブルな API。
- [Tools/Function Calling（ツール/関数呼び出し）](./api/tools.md) - モデルがクライアント側のツールや関数の実行をリクエストできるようにし、必要に応じてリアルタイム情報にアクセスしてアクションを実行可能にします。
- [Observability（可観測性）](./observability/index.md) - AI 関連のオペレーションに関するインサイトを提供。
- データエンジニアリング向けのドキュメント取り込み [ETL フレームワーク](./api/etl-pipeline.md)。
- [AI Model Evaluation（AI モデル評価）](./api/testing.md) - 生成されたコンテンツの評価とハルシネーション（幻覚）による応答の防止を支援するユーティリティ。
- [MCP (Model Context Protocol)](./api/mcp/mcp-overview.md) - MCP サーバーを利用する AI アプリケーションの構築や、Spring ベースのサービスを AI エコシステムに公開するためのシームレスな統合。
- AI モデルおよび Vector Store 向けの Spring Boot Auto Configuration（自動構成）と Starters。
- [ChatClient API](./api/chatclient.md) - AI チャットモデルと通信するための Fluent API（WebClient や RestClient API と慣用的に類似）。
- [Advisors API](./api/advisors.md) - 頻出する生成 AI パターンをカプセル化し、大規模言語モデル（LLM）との間で送受信されるデータを変換し、さまざまなモデルやユースケース間で移植性を提供。
- [Chat Conversation Memory（チャット会話メモリ）](./api/chatclient.md#_chat_memory) および [Retrieval Augmented Generation (RAG: 検索拡張生成)](./api/chatclient.md#_retrieval_augmented_generation) のサポート。

この機能セットにより、「ドキュメントに対する Q&amp;A」や「ドキュメントとのチャット」などの一般的なユースケースを実装できます。

[コンセプトセクション](./concepts.md) では、AI の概念と Spring AI におけるそれらの表現についての概要を説明しています。

[Getting Started](./getting-started.md) セクションでは、最初の AI アプリケーションを作成する方法を紹介します。
後続のセクションでは、コードを中心としたアプローチで各コンポーネントと一般的なユースケースについて詳しく掘り下げていきます。