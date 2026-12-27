# 1.0以前のアップグレードノート

これらのノートは1.0.0より前のマイルストーンリリースを対象としており、参照目的でのみ保持されています。

## 1.0.0-M8へのアップグレード {#upgrading-to-1-0-0-m8}

OpenRewriteレシピを使用することで、1.0.0-M8へのアップグレードプロセスを自動化できます。
このレシピは、このバージョンに必要なコード変更の多くを適用するのに役立ちます。
レシピおよび使用方法については、[Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)を参照してください。

### 破壊的変更 {#_breaking_changes}

Spring AI 1.0 M7から1.0 M8にアップグレードする際、以前にツールコールバックを登録していたユーザーは、ツール呼び出し機能がサイレントに失敗するという破壊的変更に遭遇します。
これは特に、非推奨となった `tools()` メソッドを使用していたコードに影響を与えます。

#### 例 {#_example}

以下は、M7では動作していたものの、M8では期待通りに機能しなくなったコードの例です。

```java
// This worked in M7 but silently fails in M8
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // Weather retrieval logic
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 解決策 {#_solution}

解決策は、非推奨の `tools()` メソッドの代わりに `toolSpecifications()` メソッドを使用することです。

```java
// This works in M8
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // Weather retrieval logic
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 削除された実装およびAPI {#_removed_implementations_and_apis}

#### メモリ管理 {#_memory_management}

- CassandraChatMemory の実装を削除 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- チャットメモリアドバイザーの階層を簡素化し、非推奨のAPIを削除 ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- JdbcChatMemory の非推奨要素を削除 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 明確化のため、チャットメモリリポジトリのアーティファクトをリファクタリング ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 明確化のため、チャットメモリリポジトリの自動構成（autoconfigurations）およびSpring Bootスターターをリファクタリング ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### クライアントAPI {#_client_apis}

- ChatClient および Advisors の非推奨要素を削除 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- chatclient のツール呼び出しに関する破壊的変更 ([5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572))
- OllamaApi および AnthropicApi から非推奨要素を削除 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### メッセージおよびテンプレートAPI {#_message_and_template_apis}

- 非推奨の UserMessage コンストラクターを削除 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 非推奨の PromptTemplate コンストラクターを削除 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- Media から非推奨のメソッドを削除 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- StTemplateRenderer をリファクタリング: supportStFunctions を validateStFunctions に名称変更 ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 移動後に残っていた TemplateRender インターフェースを削除 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### モデル実装 {#_model_implementations}

- Watson テキスト生成モデルを削除 ([9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f))
- Qianfan のコードを削除 ([bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497))
- HanaDB ベクターストアの自動構成を削除 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))
- OpenAiApi から deepseek オプションを削除 ([59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba))

#### パッケージ構造の変更 {#_package_structure_changes}

- spring-ai-model におけるパッケージ間の循環依存を削除 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- MessageAggregator を spring-ai-model モジュールに移動 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 依存関係 {#_dependencies}

- spring-ai-openai 内の未使用の json-path 依存関係を削除 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 動作の変更 {#_behavior_changes}

#### 可観測性 (Observability) {#_observability}

- トレースの代わりにロギングを使用するようにコンテンツのオブザベーションをリファクタリング ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - コンテンツオブザベーションフィルターをロギングハンドラーに置き換え
  - 目的をより適切に反映するように設定プロパティ名を変更:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - トレース対応のロギング用に `TracingAwareLoggingObservationHandler` を追加
  - `micrometer-tracing-bridge-otel` を `micrometer-tracing` に置き換え
  - 直接的なロギングを優先し、イベントベースのトレースを削除
  - OTel SDK への直接的な依存関係を削除
  - オブザベーションプロパティ（`ChatClientBuilderProperties`、`ChatObservationProperties`、および `ImageObservationProperties` 内）で `includePrompt` を `logPrompt` に名称変更

#### Azure OpenAI {#_azure_openai}

- クリーンな自動構成を備えた Azure OpenAI 向けの Entra ID ID管理を追加 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 一般的なクリーンアップ {#_general_cleanup}

- 1.0.0-M8 からすべての非推奨要素を削除 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355))
- 全般的な非推奨要素のクリーンアップ ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 1.0.0-M7へのアップグレード {#upgrading-to-1-0-0-m7}

### 変更の概要 {#_overview_of_changes}

Spring AI 1.0.0-M7 は、RC1 および GA リリース前の最後のマイルストーンリリースです。
このバージョンでは、最終リリースでも維持されるアーティファクトID、パッケージ名、モジュール構造に関するいくつかの重要な変更が導入されています。

### アーティファクトID、パッケージ、およびモジュールの変更 {#_artifact_id_package_and_module_changes}

1.0.0-M7 には、1.0.0-SNAPSHOT と同じ構造の変更が含まれています。

詳細については、以下を参照してください。
- [一般的なアーティファクトIDの変更](./archive.md#common-artifact-id-changes)
- [一般的なパッケージの変更](./archive.md#common-package-changes)
- [一般的なモジュール構造](./archive.md#common-module-structure)

### MCP Java SDK の 0.9.0 へのアップグレード {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7 は MCP Java SDK バージョン 0.9.0 を使用するようになり、以前のバージョンから大幅な変更が含まれています。
アプリケーションで MCP を使用している場合は、これらの変更に対応するためにコードを更新する必要があります。

主な変更点は以下のとおりです。

#### インターフェースの名称変更 {#_interface_renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` または `McpServerSession`
- すべての `*Registration` クラス → `*Specification` クラス

#### サーバー作成の変更 {#_server_creation_changes}

- `ServerMcpTransport` の代わりに `McpServerTransportProvider` を使用

```java
// Before
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// After
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### ハンドラーのシグネチャの変更 {#_handler_signature_changes}

すべてのハンドラーは、最初の引数として `exchange` パラメーターを受け取るようになりました。

```java
// Before
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// After
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### Exchange経由のクライアントインタラクション {#_client_interaction_via_exchange}

以前はサーバー上で直接利用可能だったメソッドは、exchange オブジェクトを介してアクセスするようになりました。

```java
// Before
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// After
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### Roots変更ハンドラー {#_roots_change_handlers}

```java
// Before
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// After
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

### モデル自動構成の有効化/無効化 {#_enablingdisabling_model_auto_configuration}

モデルの自動構成を有効化/無効化するための以前の設定プロパティは削除されました。

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

デフォルトでは、クラスパス上にモデルプロバイダー（例: OpenAI、Ollama）が見つかると、関連するモデルタイプ（chat、embedding など）に対応する自動構成が有効になります。
同じモデルタイプに対して複数のプロバイダーが存在する場合（例: `spring-ai-openai-spring-boot-starter` と `spring-ai-ollama-spring-boot-starter` の両方が存在する場合）、以下のプロパティを使用して**どの**プロバイダーの自動構成をアクティブにするかを選択し、その特定のモデルタイプに対して他方を事実上無効にすることができます。

プロバイダーが1つしか存在しない場合でも、特定のモデルタイプの自動構成を完全に無効にするには、対応するプロパティの値をクラスパス上のどのプロバイダーにも一致しない値（例: `none` または `disabled`）に設定します。

既知のプロバイダー値のリストについては、[`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 列挙型を参照できます。

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### AIを使用したアップグレードの自動化 {#_automating_upgrading_using_ai}

提供されているプロンプトとともに Claude Code CLI ツールを使用することで、1.0.0-M7 へのアップグレードプロセスを自動化できます。

1. [Claude Code CLI ツール](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview)をダウンロードします
2. [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) ファイルからプロンプトをコピーします
3. プロンプトを Claude Code CLI に貼り付けます
4. AIがプロジェクトを分析し、必要な変更を行います

::: info
自動アップグレードプロンプトは現在、アーティファクトIDの変更、パッケージの再配置、およびモジュール構造の変更に対応していますが、MCP 0.9.0 へのアップグレードのための自動変更はまだ含まれていません。
MCP を使用している場合は、[MCP Java SDK のアップグレード](./archive.md#_mcp_java_sdk_upgrade_to_0_9_0)セクションの案内に従って、コードを手動で更新する必要があります。
:::

## バージョン共通の変更点 {#common-sections}

### アーティファクトIDの変更 {#common-artifact-id-changes}

Spring AI スターターアーティファクトの名前のパターンが変更されました。
以下のパターンに従って依存関係を更新する必要があります。

- モデルスターター: `spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- ベクターストアスターター: `spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCPスターター: `spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 例 {#_examples}

::: code-group

```xml [Maven]
<!-- BEFORE -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- AFTER -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// BEFORE
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// AFTER
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```

:::

#### Spring AI 自動構成アーティファクトの変更 {#_changes_to_spring_ai_autoconfiguration_artifacts}

Spring AI の自動構成は、単一のモノリシックなアーティファクトから、モデル、ベクターストア、その他のコンポーネントごとの個別の自動構成アーティファクトに変更されました。
この変更は、Google Protocol Buffers や Google RPC などの依存ライブラリの異なるバージョンによる競合の影響を最小限に抑えるために行われました。
自動構成をコンポーネント固有のアーティファクトに分割することで、不要な依存関係の取り込みを防ぎ、アプリケーションでのバージョン競合のリスクを低減できます。

従来のモノリシックなアーティファクトは利用できなくなりました。

```xml
<!-- NO LONGER AVAILABLE -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

代わりに、各コンポーネントは以下のパターンに従う独自の自動構成アーティファクトを持つようになりました。

- モデル自動構成: `spring-ai-autoconfigure-model-{model}`
- ベクターストア自動構成: `spring-ai-autoconfigure-vector-store-{store}`
- MCP自動構成: `spring-ai-autoconfigure-mcp-{type}`

#### 新しい自動構成アーティファクトの例 {#_examples_of_new_autoconfiguration_artifacts}

::: code-group

```xml [Models]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-openai</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-anthropic</artifactId>
</dependency>
```

```xml [Vector Stores]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-pgvector</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-chroma</artifactId>
</dependency>
```

```xml [MCP]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-client</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-server</artifactId>
</dependency>
```

:::

::: info
ほとんどの場合、これらの自動構成の依存関係を明示的に追加する必要はありません。
対応するスターター依存関係を使用する際に推移的に含まれます。
:::

### パッケージ名の変更 {#common-package-changes}

IDE を使用することで、新しいパッケージの場所へのリファクタリングが容易に行えます。

- `KeywordMetadataEnricher` および `SummaryMetadataEnricher` は、`org.springframework.ai.transformer` から `org.springframework.ai.chat.transformer` に移動しました。
- `Content`、`MediaContent`、および `Media` は、`org.springframework.ai.model` から `org.springframework.ai.content` に移動しました。

### モジュール構造 {#common-module-structure}

プロジェクトのモジュールおよびアーティファクト構造に大幅な変更が加えられました。
以前は `spring-ai-core` にすべての中心的なインターフェースが含まれていましたが、アプリケーション内の不要な依存関係を減らすために、特化したドメインモジュールに分割されました。

![Spring AI Dependencies](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

他の Spring AI モジュールへの依存関係を持たないベースモジュールです。
以下が含まれます。
- コアドメインモデル (`Document`、`TextSplitter`)
- JSONユーティリティおよびリソース処理
- 構造化ロギングおよび可観測性サポート

#### spring-ai-model {#_spring_ai_model}

AI機能の抽象化を提供します。
- `ChatModel`、`EmbeddingModel`、`ImageModel` などのインターフェース
- メッセージタイプおよびプロンプトテンプレート
- ファンクション呼び出しフレームワーク (`ToolDefinition`、`ToolCallback`)
- コンテンツフィルタリングおよびオブザベーションサポート

#### spring-ai-vector-store {#_spring_ai_vector_store}

統合されたベクターデータベースの抽象化:
- 類似性検索用の `VectorStore` インターフェース
- SQLライクな式による高度なフィルタリング
- インメモリ用の `SimpleVectorStore`
- エンベディングのバッチ処理サポート

#### spring-ai-client-chat {#_spring_ai_client_chat}

高レベルの会話型AI API:
- `ChatClient` インターフェース
- `ChatMemory` による会話の永続化
- `OutputConverter` によるレスポンス変換
- アドバイザーベースのインターセプション
- 同期およびリアクティブストリーミングのサポート

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

RAGのためにチャットとベクターストアを橋渡しします:
- `QuestionAnswerAdvisor`: コンテキストをプロンプトに注入
- `VectorStoreChatMemoryAdvisor`: 会話履歴を保存/取得

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

`ChatMemory` の Apache Cassandra による永続化:
- `CassandraChatMemory` 実装
- Cassandra の QueryBuilder を使用した型安全なCQL
==== spring-ai-model-chat-memory-neo4j

チャット会話用の Neo4j グラフデータベース永続化。

#### spring-ai-rag {#_spring_ai_rag}

検索拡張生成 (Retrieval Augmented Generation: RAG) のための包括的なフレームワーク:
- RAG パイプラインのためのモジュール式アーキテクチャ
- メインのエントリポイントとしての `RetrievalAugmentationAdvisor`
- 構成可能なコンポーネントを備えた関数型プログラミング原則

### 依存関係の構造 {#_dependency_structure}

依存関係の階層構造は次のように要約できます。

- `spring-ai-commons` (基盤)
- `spring-ai-model` (commons に依存)
- `spring-ai-vector-store` および `spring-ai-client-chat` (両方とも model に依存)
- `spring-ai-vector-store-advisor` および `spring-ai-rag` (client-chat と vector-store の両方に依存)
- `spring-ai-model-chat-memory-*` モジュール (client-chat に依存)

### ToolContext の変更点 {#common-toolcontext-changes}

`ToolContext` クラスが強化され、明示的および暗黙的なツールの両方の解決がサポートされるようになりました。
ツールは以下のようになります。

1. ***明示的に含まれる (Explicitly Included)***: プロンプト内で明示的に要求され、モデルへの呼び出しに含まれるツール。
2. ***暗黙的に利用可能 (Implicitly Available)***: 実行時の動的解決のために利用可能にされているが、明示的に要求されない限りモデルへの呼び出しには一切含まれないツール。

1.0.0-M7 以降、ツールはプロンプトで明示的に要求されるか、呼び出しに明示的に含まれている場合にのみ、モデルへの呼び出しに含まれます。

さらに、`ToolContext` クラスは `final` としてマークされ、継承できなくなりました。
もともとサブクラス化されることを想定していませんでした。
`ToolContext` をインスタンス化する際に、`Map<String, Object>` の形式で必要なすべてのコンテキストデータを追加できます。
詳細については、[ドキュメント](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context)を確認してください。

## 1.0.0-M6へのアップグレード {#upgrading-to-1-0-0-m6}

### Usage インターフェースおよび DefaultUsage 実装の変更 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` インターフェースおよびそのデフォルト実装である `DefaultUsage` に以下の変更が加えられました。

1. メソッドの名称変更:

   - `getGenerationTokens()` は `getCompletionTokens()` に変更されました

2. 型の変更:

   - `DefaultUsage` 内のすべてのトークン数フィールドが `Long` から `Integer` に変更されました:

     - `promptTokens`
     - `completionTokens` (旧 `generationTokens`)
     - `totalTokens`

#### 必要な対応 {#_required_actions}

- `getGenerationTokens()` へのすべての呼び出しを `getCompletionTokens()` に置き換えます
- `DefaultUsage` コンストラクター呼び出しを更新します:

```text
// Old (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// New (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
Usage の処理に関する詳細については、[こちら](../chatclient/response-metadata.md)を参照してください。
:::

#### JSON シリアライズ/デシリアライズの変更 {#_json_serdeser_changes}

M6 では `generationTokens` フィールドの JSON デシリアライズに対する後方互換性が維持されていますが、このフィールドは M7 で削除されます。
古いフィールド名を使用している永続化された JSON ドキュメントは、`completionTokens` を使用するように更新する必要があります。

新しい JSON 形式の例:

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### ツール呼び出しにおける FunctionCallingOptions 使用方法の変更 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

各 `ChatModel` インスタンスは、構築時にモデルの呼び出しに使用されるデフォルトのツールを設定するために使用できる、オプションの `ChatOptions` または `FunctionCallingOptions` インスタンスを受け取ります。

1.0.0-M6 より前:

- デフォルトの `FunctionCallingOptions` インスタンスの `functions()` メソッドを介して渡されたツールは、その `ChatModel` インスタンスからのモデルへの各呼び出しに含まれていました（ランタイムオプションによって上書きされる可能性あり）。
- デフォルトの `FunctionCallingOptions` インスタンスの `functionCallbacks()` メソッドを介して渡されたツールは、実行時の動的解決（[ツールの解決](../tools/reference.md#tool-resolution)を参照）のためにのみ利用可能となり、明示的に要求されない限りモデルへの呼び出しには一切含まれませんでした。

1.0.0-M6 以降:

- デフォルトの `FunctionCallingOptions` インスタンスの `functions()` メソッドまたは `functionCallbacks()` を介して渡されたツールは、同様に処理されるようになりました。つまり、その `ChatModel` インスタンスからのモデルへの各呼び出しに含まれます（ランタイムオプションによって上書きされる可能性あり）。
  これにより、モデルへの呼び出しにツールが含まれる方法の一貫性が保たれ、`functionCallbacks()` と他のすべてのオプションとの間の動作の違いによる混乱を防ぎます。

実行時の動的解決のためにツールを利用可能にし、明示的に要求された場合にのみモデルへのチャットリクエストにツールを含めたい場合は、[ツールの解決](../tools/reference.md#tool-resolution)で説明されている戦略のいずれかを使用できます。

::: info
1.0.0-M6 では、ツール呼び出しを処理するための新しい API が導入されました。
上記で説明したシナリオを除き、すべてのシナリオで古い API に対する後方互換性が維持されています。
古い API も引き続き利用可能ですが、非推奨となっており、1.0.0-M7 で削除されます。
:::

### 非推奨となった Amazon Bedrock チャットモデルの削除 {#_removal_of_deprecated_amazon_bedrock_chat_models}

1.0.0-M6 以降、Spring AI は Spring AI におけるすべてのチャット会話実装に対して Amazon Bedrock の Converse API を使用するように移行しました。
Cohere および Titan の Embedding モデルを除き、すべての Amazon Bedrock チャットモデルが削除されました。

::: info
チャットモデルの使用については、[Bedrock Converse](../integrations/models/bedrock/converse.md) のドキュメントを参照してください。
:::

### 依存関係管理における Spring Boot 3.4.2 の使用への変更 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI は、依存関係管理に Spring Boot 3.4.2 を使用するように更新されました。
Spring Boot 3.4.2 で管理されている依存関係については、[こちら](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)を参照してください。

#### 必要な対応 {#_required_actions_2}

- Spring Boot 3.4.2 にアップグレードする場合は、REST クライアントの設定に必要な変更について、必ず[この](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)ドキュメントを参照してください。
  特に、クラスパス上に HTTP クライアントライブラリがない場合、以前は `SimpleClientHttpRequestFactory` が使用されていた箇所で `JdkClientHttpRequestFactory` が使用される可能性が高くなります。
  `SimpleClientHttpRequestFactory` の使用に切り替えるには、`spring.http.client.factory=simple` を設定する必要があります。
- 異なるバージョンの Spring Boot（例: Spring Boot 3.3.x）を使用していて特定のバージョンの依存関係が必要な場合は、ビルド設定でオーバーライドできます。

### ベクターストアAPIの変更 {#_vector_store_api_changes}

バージョン 1.0.0-M6 では、`VectorStore` インターフェースの `delete` メソッドが、`Optional<Boolean>` を返す代わりに `void` 操作に変更されました。
以前にコードで削除操作の戻り値をチェックしていた場合は、このチェックを削除する必要があります。
削除に失敗した場合、操作は例外をスローするようになり、より直接的なエラーハンドリングが提供されます。

#### 1.0.0-M6より前: {#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // handle successful deletion
}
```

#### 1.0.0-M6以降: {#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// deletion successful if no exception is thrown
```

## 1.0.0.M5へのアップグレード {#_upgrading_to_1_0_0_m5}

- 一貫性の向上のため、Vector Builder がリファクタリングされました。
- 現在の VectorStore 実装のコンストラクターは非推奨になりました。ビルダーパターンを使用してください。
- アーティファクト間での競合を避けるため、VectorStore 実装パッケージが一意のパッケージ名に移動されました。
  例えば、`org.springframework.ai.vectorstore` から `org.springframework.ai.pgvector.vectorstore` へ変更されました。

## 1.0.0.RC3へのアップグレード {#_upgrading_to_1_0_0_rc3}

- ポータブルチャットオプション（`frequencyPenalty`、`presencePenalty`、`temperature`、`topP`）の型が `Float` から `Double` に変更されました。

## 1.0.0.M2へのアップグレード {#_upgrading_to_1_0_0_m2}

- 他のベクターストアの命名規則に合わせるため、Chroma ベクターストアの設定プレフィックスが `spring.ai.vectorstore.chroma.store` から `spring.ai.vectorstore.chroma` に変更されました。
- スキーマを初期化可能なベクターストアにおける `initialize-schema` プロパティのデフォルト値が `false` に設定されるようになりました。
  これは、アプリケーション起動時にスキーマが作成されることを期待する場合、サポートされているベクターストアでスキーマ初期化を明示的にオプトインする必要があることを意味します。
  すべてのベクターストアがこのプロパティをサポートしているわけではありません。
  詳細については、対応するベクターストアのドキュメントを参照してください。
  現在 `initialize-schema` プロパティをサポートしていないベクターストアは以下のとおりです。

  1. Pinecone
  2. Weaviate

- Bedrock Jurassic 2 において、チャットオプション `countPenalty`、`frequencyPenalty`、`presencePenalty` の名称が、それぞれ `countPenaltyOptions`、`frequencyPenaltyOptions`、`presencePenaltyOptions` に変更されました。
  さらに、チャットオプション `stopSequences` の型が `String[]` から `List<String>` に変更されました。
- Azure OpenAI において、他のすべての実装との一貫性を保つため、チャットオプション `frequencyPenalty` および `presencePenalty` の型が `Double` から `Float` に変更されました。

## 1.0.0.M1へのアップグレード {#_upgrading_to_1_0_0_m1}

1.0.0 M1 のリリースに向けて、いくつかの破壊的変更を行いました。
ご不便をおかけしますが、より良い設計のための変更です！

### ChatClient の変更点 {#_chatclient_changes}

従来の「古い」`ChatClient` を取り除き、その機能を `ChatModel` に移行するという大きな変更が行われました。
「新しい」`ChatClient` は、`ChatModel` のインスタンスを受け取るようになりました。
これは、Spring エコシステム内の他のクライアントクラス（`RestClient`、`WebClient`、`JdbcClient` など）と同様のスタイルで、プロンプトの作成と実行を行う流暢なAPI（Fluent API）をサポートするために行われました。
Fluent API の詳細については [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/) を参照してください。適切なリファレンスドキュメントも間もなく公開されます。

「古い」`ModelClient` を `Model` に名称変更し、実装クラスも名前を変更しました（例: `ImageClient` は `ImageModel` に変更）。
`Model` 実装は、Spring AI API と基盤となる AI モデル API の間を変換するポータビリティレイヤーを表します。

あらゆる入力/出力データ型の組み合わせに対する AI モデルクライアントの作成をサポートするインターフェースと基底クラスを含む、新しいパッケージ `model` が追加されました。
現時点では、chat および image モデルパッケージがこれを実装しています。
embedding パッケージも近いうちにこの新しいモデルにアップデートされる予定です。

新しい「ポータブルオプション」設計パターン。
異なるチャットベースの AI モデル間で、`ModelCall` における最大限の移植性を提供したいと考えました。
一般的な生成オプションのセットと、モデルプロバイダー固有のオプションが存在します。
ここでは一種の「ダックタイピング」アプローチが使用されています。
model パッケージ内の `ModelOptions` は、このクラスの実装がモデル用のオプションを提供することを示すマーカーインターフェースです。
すべての text→image `ImageModel` 実装間で共通のポータブルオプションを定義するサブインターフェースである `ImageOptions` を参照してください。
そして、`StabilityAiImageOptions` と `OpenAiImageOptions` が各モデルプロバイダーに固有のオプションを提供します。
すべてのオプションクラスは流暢なAPIビルダー経由で作成され、すべてポータブルな `ImageModel` API に渡すことができます。
これらのオプションデータ型は、`ImageModel` 実装用の自動構成/構成プロパティで使用されます。

### アーティファクト名の変更 {#_artifact_name_changes}

POM アーティファクト名が変更されました:
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 0.8.1へのアップグレード {#_upgrading_to_0_8_1}

以前の `spring-ai-vertex-ai` は `spring-ai-vertex-ai-palm2` に、`spring-ai-vertex-ai-spring-boot-starter` は `spring-ai-vertex-ai-palm2-spring-boot-starter` に名称変更されました。

そのため、依存関係を以下から変更する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

変更後:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

また、Palm2 モデルに関連する Boot スターターも以下から変更されました。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

変更後:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- クラス名の変更 (2024年3月1日)

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 0.8.0へのアップグレード {#_upgrading_to_0_8_0}

### 2024年1月24日アップデート {#_january_24_2024_update}

- `prompt`、`messages`、および `metadata` パッケージを `org.springframework.ai.chat` のサブパッケージに移動
- 新機能として **テキストから画像生成 (text to image)** クライアントを追加。
  クラスは `OpenAiImageModel` および `StabilityAiImageModel` です。
  使用法については統合テストを参照してください。ドキュメントは間もなく公開されます。
- あらゆる入力/出力データ型の組み合わせに対する AI モデルクライアントの作成をサポートするインターフェースと基底クラスを含む、新しいパッケージ `model`。
  現時点では、chat および image モデルパッケージがこれを実装しています。
  embedding パッケージも近いうちにこの新しいモデルにアップデートされる予定です。
- 新しい「ポータブルオプション」設計パターン。
  異なるチャットベースの AI モデル間で、`ModelCall` における最大限の移植性を提供したいと考えました。
  一般的な生成オプションのセットと、モデルプロバイダー固有のオプションが存在します。
  ここでは一種の「ダックタイピング」アプローチが使用されています。
  model パッケージ内の `ModelOptions` は、このクラスの実装がモデル用のオプションを提供することを示すマーカーインターフェースです。
  すべての text→image `ImageModel` 実装間で共通のポータブルオプションを定義するサブインターフェースである `ImageOptions` を参照してください。
  そして、`StabilityAiImageOptions` と `OpenAiImageOptions` が各モデルプロバイダーに固有のオプションを提供します。
  すべてのオプションクラスは流暢なAPIビルダー経由で作成され、すべてポータブルな `ImageModel` API に渡すことができます。
  これらのオプションデータ型は、`ImageModel` 実装用の自動構成/構成プロパティで使用されます。

### 2024年1月13日アップデート {#_january_13_2024_update}

以下の OpenAI 自動構成チャットプロパティが変更されました。

- `spring.ai.openai.model` から `spring.ai.openai.chat.model` へ
- `spring.ai.openai.temperature` から `spring.ai.openai.chat.temperature` へ

OpenAI プロパティに関する更新されたドキュメントは以下を参照してください: [docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)

### 2023年12月27日アップデート {#_december_27_2023_update}

SimplePersistentVectorStore と InMemoryVectorStore を SimpleVectorStore に統合
* InMemoryVectorStore を SimpleVectorStore に置き換え

### 2023年12月20日アップデート {#_december_20_2023_update}

Ollama クライアントおよび関連クラスとパッケージ名のリファクタリング

- org.springframework.ai.ollama.client.OllamaClient を org.springframework.ai.ollama.OllamaModelCall に置き換え。
- OllamaChatClient のメソッドシグネチャを変更。
- org.springframework.ai.autoconfigure.ollama.OllamaProperties を org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties に名称変更し、サフィックスを `spring.ai.ollama.chat` に変更。
  一部のプロパティも変更されました。

### 2023年12月19日アップデート {#_december_19_2023_update}

AiClient および関連クラスとパッケージ名の名称変更

- AiClient を ChatClient に変更
- AiResponse を ChatResponse に変更
- AiStreamClient を StreamingChatClient に変更
- パッケージ org.sf.ai.client を org.sf.ai.chat に変更

アーティファクトIDの変更:

- `transformers-embedding` から `spring-ai-transformers` へ

Maven モジュールをトップレベルディレクトリおよび `embedding-clients` サブディレクトリから、すべて単一の `models` ディレクトリ配下に移動。

### 2023年12月1日 {#_december_1_2023}

プロジェクトの Group ID を移行しています:

- **変更前**: `org.springframework.experimental.ai`
- **変更後**: `org.springframework.ai`

アーティファクトは、以下に示すように引き続きスナップショットリポジトリでホストされます。

メインブランチはバージョン `0.8.0-SNAPSHOT` に移行します。
1〜2週間ほど不安定になる可能性があります。
最新の不安定版を避けたい場合は、0.7.1-SNAPSHOT を使用してください。

以前と同様に `0.7.1-SNAPSHOT` アーティファクトにアクセスでき、[0.7.1-SNAPSHOT ドキュメント](https://markpollack.github.io/spring-ai-0.7.1/)にも引き続きアクセスできます。

### 0.7.1-SNAPSHOT 依存関係 {#_0_7_1_snapshot_dependencies}

- Azure OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-azure-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

- OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

## 破壊的API変更 {#_breaking_api_changes}

### アドバイザーインターフェース {#_advisor_interfaces}

- 1.0 M2 では、`RequestAdvisor` と `ResponseAdvisor` という個別のインターフェースが存在していました。

  - `RequestAdvisor` は、`ChatModel.call` および `ChatModel.stream` メソッドの前に呼び出されていました。
  - `ResponseAdvisor` は、これらのメソッドの後に呼び出されていました。

- 1.0 M3 では、これらのインターフェースは以下に置き換えられました:

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 以前 `ResponseAdvisor` の一部であった `StreamResponseMode` は削除されました。
- 1.0.0 では、これらのインターフェースは以下のように置き換えられました:

  - `CallAroundAdvisor` → `CallAdvisor`、`StreamAroundAdvisor` → `StreamAdvisor`、`CallAroundAdvisorChain` → `CallAdvisorChain`、`StreamAroundAdvisorChain` → `StreamAdvisorChain`。
  - `AdvisedRequest` → `ChatClientRequest` および `AdivsedResponse` → `ChatClientResponse`。

### コンテキストマップの処理 {#_context_map_handling}

- 1.0 M2 において:

  - コンテキストマップは独立したメソッド引数でした。
  - マップは可変（mutable）であり、チェーンに沿って渡されていました。

- 1.0 M3 において:

  - コンテキストマップは `AdvisedRequest` および `AdvisedResponse` レコードの一部になりました。
  - マップは不変（immutable）です。
  - コンテキストを更新するには、更新された内容を含む新しい変更不能なマップを作成する `updateContext` メソッドを使用します。