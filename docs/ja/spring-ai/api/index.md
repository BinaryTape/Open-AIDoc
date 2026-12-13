# Spring AI API

## はじめに {#_introduction}

Spring AI API は広範な機能をカバーしています。
各主要機能は、それぞれ専用のセクションで詳しく説明されています。
概要として、以下のような主要機能が利用可能です。

### AI Model API {#_ai_model_api}

`Chat`、`Text to Image`、`Audio Transcription`、`Text to Speech`、`Embedding` モデルを対象とした、AI プロバイダー間で移植性の高い（ポータブルな）`Model API` です。
同期（`synchronous`）およびストリーミング（`stream`）の両方の API オプションがサポートされています。
下位レベルへ降りてモデル固有の機能にアクセスすることもサポートされています。

![Model hierarchy](/spring-ai/model-hierarchy.jpg)

OpenAI、Microsoft、Amazon、Google、Amazon Bedrock などの AI モデルをサポートしています。

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

### Vector Store API {#_vector_store_api}

複数のプロバイダーに対応したポータブルな `Vector Store API` です。これには、同様に移植性のある新しい `SQL-like metadata filter API` も含まれます。多数のベクトルデータベースへの対応が可能です。

### Tool Calling API {#_tool_calling_api}

Spring AI を使用すると、AI モデルから自身のサービスを `@Tool` アノテーション付きメソッドや POJO の `java.util.Function` オブジェクトとして簡単に呼び出せるようになります。

![The main sequence of actions for tool calling](/spring-ai/tools/tool-calling-01.jpg)

詳細は Spring AI の [Tool Calling](./tools.md) ドキュメントを参照してください。

### ChatClient API {#_chatclient_api}

[ChatClient API](./chatclient.md) は、AI モデルと通信するための流暢な（fluent）API を提供します。これは Spring 開発者にとって親しみやすく、`WebClient` や `RestClient` に類似した設計になっています。

### Advisors API {#_advisors_api}

[Advisors API](./advisors.md) は、生成 AI で繰り返し発生するパターンをカプセル化し、大規模言語モデル（LLM）との間で送受信されるデータを変換し、さまざまなモデルやユースケース（メモリ、ツール呼び出し、RAG など）間で移植性を提供します。

### MCP (Model Context Protocol) {#_mcp_model_context_protocol}

[MCP (Model Context Protocol)](./mcp/mcp-overview.md) - MCP サーバーを利用したり、Spring ベースのサービスを AI エコシステムに公開したりする AI アプリケーションを構築するためのシームレスな統合を提供します。

### Auto Configuration {#_auto_configuration}

AI モデルおよびベクトルストア向けの Spring Boot 自動構成（Auto Configuration）と Starter。

### ETL Data Engineering {#_etl_data_engineering}

データエンジニアリング向けの ETL フレームワーク。これにより、ベクトルデータベースへのデータロードの基盤が提供され、自身のデータを AI モデルに持ち込んでその応答に反映できるようにする検索拡張生成（Retrieval Augmented Generation: RAG）パターンの実装を支援します。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

## フィードバックと貢献 {#_feedback_and_contributions}

フィードバックを送信するには、プロジェクトの [GitHub discussions](https://github.com/spring-projects/spring-ai/discussions) が最適な場所です。