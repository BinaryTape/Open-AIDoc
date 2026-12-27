# Spring AI とは

Spring AI は、Spring を使用して AI 駆動型アプリケーションを構築するためのアプリケーションフレームワークです。
AI モデル、ベクターストア、ツールに対するポータブルな抽象化を提供するため、記述したコードが特定のプロバイダーに依存することはありません。

::: info
Spring AI は、AI 統合における根本的な課題、すなわちエンタープライズデータや API と AI モデルの接続に対処します。
:::

![Spring AI connects your application to AI models](/spring-ai/spring-ai-overview.svg)

Spring AI は、アプリケーションとモデルの間に位置します。
一方向では、プロンプト、ドキュメント、会話のメモリといった、モデルが必要とするコンテキストを提供します。
もう一方向では、Java 型としての回答や、独自のメソッドおよびサービスへの呼び出しなど、モデルの処理結果をアプリケーションに取り込みます。

## 構築できるもの {#_what_you_can_build}

- [ChatClient](./chatclient/index.md) と [セッションメモリ](./memory/session/index.md) を使用して会話を維持する**アシスタントおよびチャットアプリケーション**。
- [検索拡張生成（RAG）](./rag/index.md) と [ベクターストア](./integrations/vector-stores/index.md) を使用した、**独自のドキュメントに対する質問応答**。
- モデルが Java メソッドを [ツール](./tools/index.md) として呼び出したり、[Model Context Protocol](./mcp/index.md) を介して外部システムにアクセスしたりできるようにすることでアクションを実行する **[エージェント](./agents/index.md)**（重要な処理では [人間の承認](./tools/confirmation.md) を伴うことも可能）。
- [構造化出力](./structured-output/index.md) を使用してモデルの出力を Java 型にマッピングすることで、**散文ではなくデータを返すアプリケーション**。
- [マルチモーダル入力](./multimodality.md) および [画像・音声モデル API](./models/index.md) を使用した、**見て、聞いて、話すアプリケーション**。

## 構成要素 {#_building_blocks}

以下のマップは、Spring AI の各パートを示しています。
緑色の部分は Spring AI に属し、紫色の部分は [spring-projects-experimental](https://github.com/spring-projects-experimental) でインキュベートされた後に Spring AI の一部となり、青色の部分は [Spring AI Community](https://github.com/spring-ai-community) のプロジェクトです。
水色のモデルプロバイダーは、プロバイダー自身が独自のリポジトリで保守している [コミュニティ保守の統合](./integrations/community/index.md) です。
各パートを選択すると、そのドキュメントに移動します。

![The building blocks of Spring AI](/spring-ai/spring-ai-project-map.svg)

以下の表は、主要な構成要素について説明しています。

| 構成要素 | 機能 |
| --- | --- |
| [ChatClient](./chatclient/index.md) | `WebClient` や `RestClient` と同様のスタイルでチャットモデルと対話するための流暢な API。 |
| [Model APIs](./models/index.md) | チャット、エンベディング、画像、音声、モデレーション、意思決定モデル向けのポータブルなインターフェース。チャット、テキスト読み上げ、文字起こしモデルは、出力のストリーミングも可能です。 |
| [Prompts](./prompts/index.md) | モデルに送信されるテキストのメッセージとテンプレート。 |
| [Advisors](./advisors/index.md) | モデル呼び出しの前後に配置され、メモリ、検索、ツール呼び出し、ロギング、その他の反復的なパターンを追加するインターセプター。 |
| [Tool calling](./tools/index.md) | 情報を取得したりアクションを実行したりするために、モデルから `@Tool` メソッドの実行を要求できるようにします。実行前に人間が [ツールの呼び出しを承認](./tools/confirmation.md) することや、ツールが多数ある場合にプロンプトサイズを小さく保つ [ツール検索](./tools/tool-search.md) が可能です。 |
| [Model Context Protocol](./mcp/index.md) | 2026-07-28 改訂を含む両世代のプロトコルに対応し、MCP サーバーの利用や Spring サービスを AI エコシステムに公開するためのクライアントおよびサーバーのサポート。 |
| [Memory](./memory/index.md) | リクエストをまたいで会話を保持します。[セッションメモリ](./memory/session/index.md) は会話をイベントのログとして保存し、サイズが大きくなると圧縮し、モデルによる検索を可能にします。 |
| [Retrieval augmented generation](./rag/index.md) | 取り込み用の [ETL パイプライン](./rag/etl/index.md) とメタデータフィルターを備えたポータブルな [ベクターストア API](./rag/vector-store/index.md) により、データをモデルに提供します。 |
| [Structured output](./structured-output/index.md) | モデルの出力を Java 型にマッピングします。 |
| [Agents](./agents/index.md) | これらのブロックを組み合わせて、[`ChatClient`](./agents/chat-client.md) またはインキュベーション中の [`Agent<I, O>`](./agents/foundations.md) API を使用してモデルが次に行うべきアクションを決定するアプリケーションや、複数のモデル呼び出しによる [ワークフロー](./agents/patterns.md) を構築します。 |
| [Evaluation and testing](./evaluation/index.md) | 生成されたコンテンツを評価し、テストでモデルやストアをローカルに実行するためのユーティリティ。 |
| [Observability](./observability/index.md) | AI 操作のためのメトリクスとトレース。 |
| [Resilience and safety](./resilience/index.md) | 失敗したモデル呼び出しを再試行し、ガードレールやモデレーションモデルを使用して望ましくない入力をブロックします。 |

モデルプロバイダー、ベクターストア、MCP クライアントおよびサーバー、セッションストレージ向けの Spring Boot 自動構成（Auto-configuration）とスターターが用意されています。
詳細については、[モジュールとスターター](./reference/modules.md) を参照してください。

## 要件 {#_requirements}

Spring AI には Java 17 以降および Spring Boot 4 が必要です。
サポートされている Spring Boot のバージョンと依存関係管理については、[プロジェクトのセットアップ](./get-started/project-setup.md) に記載されています。

## サポートされているプロバイダー {#_supported_providers}

Spring AI は、Anthropic、OpenAI、Google、Amazon Bedrock、Mistral AI、Ollama などの主要な [モデルプロバイダー](./integrations/models/index.md) や、幅広い [ベクターストア](./integrations/vector-stores/index.md) と統合されています。
それぞれの統合は共通のポータブル API に従っており、必要に応じてプロバイダー固有のオプションも利用できます。

コミュニティによって保守されているプロジェクトによって、既成のエージェントツールや MCP 向けセキュリティなど、Spring AI が拡張されています。
これらは本ドキュメント内で「(Community)」と表記されており、[コミュニティ保守の統合](./integrations/community/index.md) に一覧表示されています。

## 次のステップ {#_where_to_go_next}

- [クイックスタート](./get-started/quickstart.md) では、数分で最初のアプリケーションを構築できます。
- クイックスタートをベースにしたチュートリアル：[ドキュメントとのチャット](./tutorials/rag.md)、[モデルへのツールの提供](./tutorials/tools.md)、[セッションを使用した対話型アプリ](./tutorials/sessions.md)、[MCP サーバーの構築と利用](./tutorials/mcp.md)。
- [AI の概念](./concepts.md) では、API の背後にある思想を解説しています。
- [モデルプロバイダーの選択](./get-started/choose-provider.md) は、最初に使用するモデルを選択するのに役立ちます。
- [2.1 へのアップグレード](./upgrading/spring-ai-2-1.md) では 2.0 からの変更点を説明しており、[アップグレードノート](./upgrading/index.md) ではそれ以前のリリースをカバーしています。