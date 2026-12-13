# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) は、ファンクション／ツール呼び出し（Function/Tool Calling）、マルチモーダル入力、ストリーミングレスポンスなどの拡張機能を備えた、会話型AIモデル向けの統一インターフェースを提供します。

Bedrock Converse API には、次のような主な機能があります。

- ツール／ファンクション呼び出し（Tool/Function Calling）: 会話中における関数定義とツール使用のサポート
- マルチモーダル入力: 会話内でテキストと画像の両方の入力を処理する機能
- ストリーミングサポート: モデルのレスポンスのリアルタイムストリーミング
- システムメッセージ: システムレベルの指示とコンテキスト設定のサポート

::: tip
Bedrock Converse API は、AWS固有の認証やインフラストラクチャに関する考慮事項を処理しながら、複数のモデルプロバイダーにわたる統一インターフェースを提供します。
現在、Converse API の[サポート対象モデル（Supported Models）](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)には以下が含まれます。
`Amazon Titan`、`Amazon Nova`、`AI21 Labs`、`Anthropic Claude`、`Cohere Command`、`Meta Llama`、`Mistral AI`。
:::

::: info
Bedrockの推奨事項に従い、Spring AI は Spring AI 内のすべてのチャット会話実装で Amazon Bedrock の Converse API を使用するように移行しています。
既存の [InvokeModel API](../bedrock-chat.md) でも会話アプリケーションをサポートしていますが、すべてのチャット会話モデルにおいて Converse API を採用することを強くお勧めします。

Converse API は埋め込み（Embedding）操作をサポートしていないため、これらは現在の API のまま残り、既存の `InvokeModel API` における埋め込みモデル機能が維持されます。
:::

## 前提条件 {#_prerequisites}

APIアクセスの設定については、[Amazon Bedrock の使用開始](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)を参照してください。

- AWS認証情報の取得: AWSアカウントと AWS CLI がまだ設定されていない場合は、こちらのビデオガイドが参考になります: [AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。アクセスキーとシークレットキーを取得できる必要があります。
- 使用するモデルの有効化: [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home) に移動し、左側の [Model access（モデルアクセス）](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) メニューから、使用するモデルへのアクセスを設定します。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに `spring-ai-starter-model-bedrock-converse` 依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-bedrock-converse</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock-converse'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

プレフィックス `spring.ai.bedrock.aws` は、AWS Bedrock への接続を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 使用するAWSリージョン | us-east-1 |
| spring.ai.bedrock.aws.timeout | API呼び出し全体のAWS最大所要時間 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 接続確立時の最大待機時間 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | プールからの新しい接続の取得を待機する最大時間 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 非同期レスポンスの読み取りに費やす最大時間 | 30s |
| spring.ai.bedrock.aws.access-key | AWSアクセスキー | - |
| spring.ai.bedrock.aws.secret-key | AWSシークレットキー | - |
| spring.ai.bedrock.aws.session-token | 一時的な認証情報用のAWSセッショントークン | - |
| spring.ai.bedrock.aws.profile.name | AWSプロファイル名。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS認証情報ファイルのパス。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS設定ファイルのパス。 | - |

::: info
チャット自動設定の有効化と無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して設定するようになりました。

有効化する場合: spring.ai.model.chat=bedrock-converse（デフォルトで有効）

無効化する場合: spring.ai.model.chat=none（または bedrock-converse に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.bedrock.converse.chat` は、Converse API 用のチャットモデル実装を設定するプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| spring.ai.bedrock.converse.chat.enabled（削除され、無効になりました） | Bedrock Converse チャットモデルを有効にする。 | true |
| spring.ai.model.chat | Bedrock Converse チャットモデルを有効にする。 | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 使用するモデルID。[サポートされているモデルとモデル機能](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) を使用できます。 | なし。AWS Bedrock コンソールから [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models) を選択します。 |
| spring.ai.bedrock.converse.chat.temperature | 出力のランダム性を制御します。値の範囲は [0.0, 1.0] です。 | 0.8 |
| spring.ai.bedrock.converse.chat.top-p | サンプリング時に考慮するトークンの最大累積確率。 | AWS Bedrock のデフォルト |
| spring.ai.bedrock.converse.chat.top-k | 次のトークンを生成するためのトークン選択肢の数。 | AWS Bedrock のデフォルト |
| spring.ai.bedrock.converse.chat.max-tokens | 生成されるレスポンス内のトークンの最大数。 | 500 |

## ランタイムオプション {#chat-options}

ポータブルな `ChatOptions` または `BedrockChatOptions` ビルダーを使用して、temperature、maxTokens、topP などのモデル構成を作成します。

起動時に、デフォルトのオプションは `BedrockConverseProxyChatModel(api, options)` コンストラクタまたは `spring.ai.bedrock.converse.chat.*` プロパティを使用して設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションをオーバーライドできます。

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()))
        .build();

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## プロンプトキャッシング {#_prompt_caching}

AWS Bedrock の[プロンプトキャッシング機能](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)を使用すると、頻繁に使用されるプロンプトをキャッシュして、繰り返しのやり取りにかかるコストを削減し、応答時間を向上させることができます。
プロンプトをキャッシュすると、以降の同一リクエストでキャッシュされたコンテンツを再利用できるため、処理される入力トークン数が大幅に削減されます。

::: info
**サポート対象モデル**

プロンプトキャッシングは、AWS Bedrock で利用可能な Claude 3.x、Claude 4.x、および Amazon Nova モデルでサポートされています。

**トークン要件**

キャッシュの有効性に関する最小トークンしきい値は、モデルによって異なります。
- Claude Sonnet 4 およびほとんどのモデル: 1024トークン以上
- モデル固有の要件は異なる場合があります。AWS Bedrock のドキュメントを参照してください。
:::

### キャッシュ戦略 {#_cache_strategies}

Spring AI は、`BedrockCacheStrategy` enum を介して戦略的なキャッシュ配置を提供します。

- `NONE`: プロンプトキャッシングを完全に無効化します（デフォルト）
- `SYSTEM_ONLY`: システムメッセージのコンテンツのみをキャッシュします
- `TOOLS_ONLY`: ツール定義のみをキャッシュします（Claude モデルのみ）
- `SYSTEM_AND_TOOLS`: システムメッセージとツール定義の両方をキャッシュします（Claude モデルのみ）
- `CONVERSATION_HISTORY`: チャットメモリのシナリオで会話履歴全体をキャッシュします

この戦略的アプローチにより、AWS Bedrock の 4 つのブレークポイント制限内に収めながら、最適なキャッシュブレークポイントの配置が保証されます。

::: info
**Amazon Nova の制限事項**

Amazon Nova モデル（Nova Micro、Lite、Pro、Premier）は、`system` および `messages` コンテンツのキャッシングのみをサポートしています。
`tools` のキャッシングは***サポートしていません***。

Nova モデルで `TOOLS_ONLY` または `SYSTEM_AND_TOOLS` 戦略を使用しようとすると、AWS は `ValidationException` を返します。
Amazon Nova モデルには `SYSTEM_ONLY` 戦略を使用してください。
:::

### プロンプトキャッシングの有効化 {#_enabling_prompt_caching}

`BedrockChatOptions` で `cacheOptions` を設定し、`strategy` を選択することでプロンプトキャッシングを有効にします。

#### システムのみのキャッシング {#_system_only_caching}

最も一般的なユースケースです。複数のリクエスト間でシステム指示をキャッシュします。

```java
// システムメッセージのコンテンツをキャッシュ
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a helpful AI assistant with extensive knowledge..."),
            new UserMessage("What is machine learning?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);
```

#### ツールのみのキャッシング {#_tools_only_caching}

システムプロンプトを動的に保ちながら、大きなツール定義をキャッシュします（Claude モデルのみ）。

```java
// ツール定義のみをキャッシュ
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco?",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                .build())
            .toolCallbacks(weatherToolCallbacks)  // 大きなツール定義
            .maxTokens(500)
            .build()
    )
);
```

::: info
この戦略は Claude モデルでのみサポートされています。
Amazon Nova モデルでは `ValidationException` が返されます。
:::

#### システムおよびツールのキャッシング {#_system_and_tools_caching}

最大限の再利用のために、システム指示とツール定義の両方をキャッシュします（Claude モデルのみ）。

```java
// システムメッセージとツール定義をキャッシュ
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a weather analysis assistant..."),
            new UserMessage("What's the weather like in Tokyo?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(weatherToolCallbacks)
            .maxTokens(500)
            .build()
    )
);
```

::: info
この戦略は 2 つのキャッシュブレークポイントを使用します（ツール用に 1 つ、システム用に 1 つ）。
Claude モデルでのみサポートされています。
:::

#### 会話履歴のキャッシング {#_conversation_history_caching}

マルチターンのチャットボットやアシスタント向けに、増大する会話履歴をキャッシュします。

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は、バージョン 2.1.0 以降非推奨となり、3.0.0 で削除される予定です。[セッションメモリ](../session.md)が推奨されます。[セッションメモリへの移行](../chat-memory.md#chat-memory-migration)を参照してください。
:::

```java
// ChatClient とメモリを使用して会話履歴をキャッシュ
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a personalized career counselor...")
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

String response = chatClient.prompt()
    .user("What career advice would you give me?")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
            .build())
        .maxTokens(500)
        .build())
    .call()
    .content();
```

#### ツール結果のキャッシング {#_tool_result_caching}

マルチラウンドのツール呼び出しでは、各ラウンドでアシスタントの `toolUse` メッセージとユーザーの `toolResult` メッセージが追加されます。
会話履歴のキャッシング単体では、これら追加されたツールの結果はユーザーメッセージのキャッシュポイントの後に残り、次のリクエストで再度処理されてしまいます。

リクエスト内の最後のツール結果メッセージの後に別のキャッシュポイントを追加するには、`cacheToolResults` を有効にします。

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

このオプションはデフォルトで `false` であり、`CONVERSATION_HISTORY` 戦略でのみ有効になります。
複数のツール呼び出しラウンドが存在する場合、最後のツール結果メッセージにのみ追加のキャッシュポイントが付与され、それ以前のすべてのツール出力はキャッシュされたプレフィックスの一部になります。
この追加ポイントは、AWS Bedrock のリクエストごとのキャッシュチェックポイント制限にカウントされます。

同じオプションは、Spring Boot プロパティ経由でも設定できます。

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          cache-options:
            strategy: CONVERSATION_HISTORY
            cache-tool-results: true
```

#### マルチブロックシステムメッセージのキャッシング {#_multi_block_system_message_caching}

アドバイザー（例: RAG コンテキスト注入）を使用する場合、システムプロンプトは複数の `SystemMessage` インスタンスで構成されることがあります。すなわち、静的プレフィックス（ベースとなる指示）と動的サフィックス（リクエストごとに変化するアドバイザーによって注入されたコンテキスト）です。

デフォルトでは、`SYSTEM_ONLY` または `SYSTEM_AND_TOOLS` キャッシングが有効になっている場合、各 `SystemMessage` は個別の `SystemContentBlock` として出力され、キャッシュポイントは**最後のブロックの後**に配置されます。
そのコンテンツのいずれかの部分がリクエスト間で変化すると、システムキャッシュ全体が無効化され、はるかに安価なキャッシュ読み取りではなく、リクエストごとに 1.25 倍のキャッシュ書き込みコストが発生します。

`multiBlockSystemCaching` オプションは、キャッシュポイントを**最後から 2 番目のシステムブロックの後**（すなわち、静的プレフィックスと動的サフィックスの境界）に配置することでこれを解決し、最後のブロックが自由に変更されても静的部分のキャッシュが維持されるようにします。

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .ttl(BedrockCacheTtl.ONE_HOUR)
    .build();

BedrockChatOptions chatOptions = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .cacheOptions(cacheOptions)
    .build();

// 静的システムプロンプト（キャッシュされる）
SystemMessage staticPrompt = new SystemMessage("You are an expert assistant...");
// 動的RAGコンテキスト（アドバイザーによって注入され、リクエストごとに変化する）
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

これにより、Bedrock の `system` 配列が `[text(static), cachePoint, text(dynamic)]` の形式で生成され、静的プレフィックスのみがキャッシュキーに含まれるようになります。

::: info
`SystemMessage` が 1 つしか存在しない場合、キャッシュポイントはその単一ブロックの後に配置されます（デフォルトの動作と同じ）。
`multiBlockSystemCaching` オプションは、システムメッセージが 2 つ以上ある場合にのみ配置を変更します。
:::

::: warning
メッセージの順序が重要です。キャッシュポイントは常に最後から 2 番目のシステムブロックの後に配置されるため、メッセージリスト内では動的コンテンツの前に静的コンテンツを配置する必要があります。ベースの指示を最初の `SystemMessage` として登録し、その後にアドバイザーが動的コンテキストを追加するようにすれば、この順序は自然に満たされます。
:::

#### ChatClient Fluent API の使用 {#_using_chatclient_fluent_api}

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .system("You are an expert document analyst...")
    .user("Analyze this large document: " + document)
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
            .build())
        .build())
    .call()
    .content();
```

### 使用例 {#_usage_example}

コスト追跡を含むプロンプトキャッシングの実演を示す完全な例を以下に示します。

```java
// 何度も再利用されるシステムコンテンツを作成
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// (キャッシュの効果を得るために、これが1024トークン以上であることを確認してください)

// 最初のリクエスト - キャッシュを作成
ChatResponse firstResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),
            new UserMessage("What is microservices architecture?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

// メタデータからキャッシュ関連のトークン使用量にアクセス
Integer cacheWrite1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite1);
System.out.println("Cache read tokens: " + cacheRead1);

// 同じシステムプロンプトを使用した2回目のリクエスト - キャッシュから読み取り
ChatResponse secondResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),  // 同じプロンプト - キャッシュヒット
            new UserMessage("What are the benefits of event sourcing?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

Integer cacheWrite2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite2); // 0 になるはずです
System.out.println("Cache read tokens: " + cacheRead2);      // > 0 になるはずです
```

### トークン使用量の追跡 {#_token_usage_tracking}

AWS Bedrock は、レスポンスを通じてキャッシュ固有のメトリクスを提供します。
キャッシュメトリクスには 2 つの方法でアクセスできます。

#### ネイティブ Usage オブジェクト（オブザーバビリティに推奨） {#_native_usage_object_recommended_for_observability}

オブザーバビリティハンドラーやメトリクス収集では、ネイティブの `TokenUsage` オブジェクトを介してキャッシュメトリクスにアクセスします。

```java
import software.amazon.awssdk.services.bedrockruntime.model.TokenUsage;

ChatResponse response = chatModel.call(/* ... */);

// ネイティブの TokenUsage オブジェクトからキャッシュメトリクスにアクセス
TokenUsage tokenUsage = (TokenUsage) response.getMetadata()
    .getUsage()
    .getNativeUsage();

if (tokenUsage != null) {
    Integer cacheWrite = tokenUsage.cacheWriteInputTokens();
    Integer cacheRead = tokenUsage.cacheReadInputTokens();
    System.out.println("Cache write: " + cacheWrite + ", Cache read: " + cacheRead);
}
```

#### メタデータ Map（下位互換性用） {#_metadata_map_backward_compatible}

下位互換性のため、メタデータ Map を介してもキャッシュメトリクスを利用できます。

```java
ChatResponse response = chatModel.call(/* ... */);

// メタデータ Map からキャッシュメトリクスにアクセス
Integer cacheWrite = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");
```

キャッシュ固有のメトリクスには以下が含まれます。

- `cacheWriteInputTokens`: キャッシュエントリの作成時に使用されたトークン数を返します
- `cacheReadInputTokens`: 既存のキャッシュエントリから読み取られたトークン数を返します

キャッシュされたプロンプトを最初に送信したとき:
- `cacheWriteInputTokens` は 0 より大きくなります
- `cacheReadInputTokens` は 0 になります

同じキャッシュされたプロンプトを再度送信したとき（5 分の TTL 内）:
- `cacheWriteInputTokens` は 0 になります
- `cacheReadInputTokens` は 0 より大きくなります

### 実際のユースケース {#_real_world_use_cases}

#### 法的文書の分析 {#_legal_document_analysis}

複数の質問にわたってドキュメントのコンテンツをキャッシュすることで、大規模な法的一括契約やコンプライアンスドキュメントを効率的に分析します。

```java
// 法的契約書を読み込む（PDFまたはテキスト）
String legalContract = loadDocument("merger-agreement.pdf"); // 約3000トークン

// 法律の専門知識を持つシステムプロンプト
String legalSystemPrompt = "You are an expert legal analyst specializing in corporate law. " +
    "Analyze the following contract and provide precise answers about terms, obligations, and risks: " +
    legalContract;

// 初回分析 - キャッシュを作成
ChatResponse riskAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt),
            new UserMessage("What are the key termination clauses and associated penalties?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);

// 以降の質問ではキャッシュされたドキュメントを再利用 - 90%のコスト削減
ChatResponse obligationAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt), // 同じコンテンツ - キャッシュヒット
            new UserMessage("List all financial obligations and payment schedules.")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);
```

#### バッチコードレビュー {#_batch_code_review}

レビューガイドラインをキャッシュしながら、一貫したレビュー基準で複数のコードファイルを処理します。

```java
// 包括的なコードレビューガイドラインを定義
String reviewGuidelines = """
    You are a senior software engineer conducting code reviews. Apply these criteria:
    - Security vulnerabilities and best practices
    - Performance optimizations and memory usage
    - Code maintainability and readability
    - Testing coverage and edge cases
    - Design patterns and architecture compliance
    """;

List<String> codeFiles = Arrays.asList(
    "UserService.java", "PaymentController.java", "SecurityConfig.java"
);

List<String> reviews = new ArrayList<>();

for (String filename : codeFiles) {
    String sourceCode = loadSourceFile(filename);

    ChatResponse review = chatModel.call(
        new Prompt(
            List.of(
                new SystemMessage(reviewGuidelines), // すべてのレビューでキャッシュされる
                new UserMessage("Review this " + filename + " code:\n\n" + sourceCode)
            ),
            BedrockChatOptions.builder()
                .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                .cacheOptions(BedrockCacheOptions.builder()
                    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                    .build())
                .maxTokens(800)
                .build()
        )
    );

    reviews.add(review.getResult().getOutput().getText());
}

// 最初の要求後にガイドラインがキャッシュされ、以降のレビューはより高速かつ安価になります
```

#### ナレッジベースを使用したカスタマーサポート {#_customer_support_with_knowledge_base}

一貫した正確な回答を得るために、製品のナレッジベースをキャッシュするカスタマーサポートシステムを作成します。

```java
// 包括的な製品知識を読み込む
String knowledgeBase = """
    PRODUCT DOCUMENTATION:
    - API endpoints and authentication methods
    - Common troubleshooting procedures
    - Billing and subscription details
    - Integration guides and examples
    - Known issues and workarounds
    """ + loadProductDocs(); // 約2500トークン

@Service
public class CustomerSupportService {

    public String handleCustomerQuery(String customerQuery, String customerId) {
        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage("You are a helpful customer support agent. " +
                        "Use this knowledge base to provide accurate solutions: " + knowledgeBase),
                    new UserMessage("Customer " + customerId + " asks: " + customerQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                        .build())
                    .maxTokens(600)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// ナレッジベースはすべてのカスタマーからの問い合わせにわたってキャッシュされます
// 複数のサポート担当者が同じキャッシュコンテンツを活用できます
```

#### マルチテナントSaaSアプリケーション {#_multi_tenant_saas_application}

テナントごとにシステムプロンプトをカスタマイズしながら、異なるテナント間で共有ツール定義をキャッシュします。

```java
// 共有ツール定義（一度キャッシュされ、すべてのテナントで使用される）
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // 約2000トークン

// テナント固有の設定
@Service
public class MultiTenantAIService {

    public String processRequest(String tenantId, String userQuery) {
        // テナント固有のシステムプロンプトをロード（テナントごとに変更される）
        String tenantPrompt = loadTenantSystemPrompt(tenantId);

        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage(tenantPrompt), // テナント固有、キャッシュされない
                    new UserMessage(userQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                        .build())
                    .toolCallbacks(sharedTools) // 共有ツール - キャッシュされる
                    .maxTokens(500)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// ツールは一度キャッシュされ、各テナントはカスタマイズされたシステムプロンプトを受け取ります
```

### ベストプラクティス {#_best_practices}

1. ***適切な戦略の選択***:

   - 再利用可能なシステムプロンプトおよび指示には `SYSTEM_ONLY` を使用します（すべてのモデルで動作）
   - 大規模で不変なツールがあり、動的なシステムプロンプトがある場合は `TOOLS_ONLY` を使用します（Claude のみ）
   - システムとツールの両方が大規模で不変な場合は `SYSTEM_AND_TOOLS` を使用します（Claude のみ）
   - マルチターン会話で ChatClient メモリを使用する場合は `CONVERSATION_HISTORY` を使用します
   - 明示的にキャッシングを無効にするには `NONE` を使用します

2. ***トークン要件の充足***: 最小トークン要件を満たすコンテンツのキャッシングに集中してください（ほとんどのモデルで 1024 トークン以上）。
3. ***同一コンテンツの再利用***: キャッシングは、プロンプトコンテンツが完全に一致する場合に最も効果を発揮します。
   わずかな変更でも、新しいキャッシュエントリが必要になります。
4. ***トークン使用量の監視***: メタデータメトリクスを使用してキャッシュの有効性を追跡します。

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. ***戦略的なキャッシュ配置***: 実装により、選択した戦略に基づいて最適な場所にキャッシュブレークポイントが自動的に配置され、AWS Bedrock の 4 つのブレークポイント制限への準拠が保証されます。
6. ***キャッシュの有効期間***: AWS Bedrock のキャッシュのデフォルトの TTL（Time To Live）は 5 分ですが、1 時間の TTL 期間もサポートされています。
   キャッシュへのアクセスごとにタイマーがリセットされます。
   これは、`BedrockCacheOptions` の `BedrockCacheTtl` を使用するか、`spring.ai.bedrock.converse.chat.cache-options.ttl` プロパティを介して設定できます。
7. ***モデルの互換性***: モデル固有の制限に注意してください。

   - ***Claude モデル***: すべてのキャッシング戦略をサポート
   - ***Amazon Nova モデル***: `SYSTEM_ONLY` および `CONVERSATION_HISTORY` のみをサポート（ツールのキャッシングはサポートされていません）

8. ***ツールの安定性***: `TOOLS_ONLY`、`SYSTEM_AND_TOOLS`、または `CONVERSATION_HISTORY` 戦略を使用する場合、ツールが変更されないようにしてください。
   カスケード無効化のため、ツール定義を変更すると後続のすべてのキャッシュブレークポイントが無効になります。

### キャッシュの無効化とカスケード動作 {#_cache_invalidation_and_cascade_behavior}

AWS Bedrock は、カスケード無効化を伴う階層型キャッシュモデルに従います。

***キャッシュ階層***: `Tools → System → Messages`

各レベルの変更により、そのレベルおよび後続のすべてのレベルが無効になります。

| 変更内容 | Tools キャッシュ | System キャッシュ | Messages キャッシュ |
| --- | --- | --- | --- |
| Tools | ❌ 無効 | ❌ 無効 | ❌ 無効 |
| System | ✅ 有効 | ❌ 無効 | ❌ 無効 |
| Messages | ✅ 有効 | ✅ 有効 | ❌ 無効 |

***`SYSTEM_AND_TOOLS` 戦略の例***:

```java
// リクエスト 1: ツールとシステムの両方をキャッシュ
ChatResponse r1 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("System prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools)
            .build()
    )
);
// 結果: 両方のキャッシュが作成される

// リクエスト 2: システムプロンプトのみを変更（ツールは同じ）
ChatResponse r2 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools) // 同じツール
            .build()
    )
);
// 結果: ツールキャッシュは HIT（再利用）、システムキャッシュは MISS（再作成）

// リクエスト 3: ツールを変更（システムはリクエスト 2 と同じ）
ChatResponse r3 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(newTools) // 異なるツール
            .build()
    )
);
// 結果: 両方のキャッシュが MISS（ツールの変更により後続のすべてが無効化される）
```

### 実装の詳細 {#_implementation_details}

Spring AI におけるプロンプトキャッシングの実装は、次の主要な設計原則に従っています。

1. ***戦略的なキャッシュ配置***: 選択した戦略に基づいて最適な場所にキャッシュブレークポイントが自動的に配置され、AWS Bedrock の 4 つのブレークポイント制限への準拠が保証されます。
2. ***プロバイダーのポータビリティ***: キャッシュ設定は個々のメッセージではなく `BedrockChatOptions` を通じて行われるため、異なる AI プロバイダーを切り替える際の互換性が維持されます。
3. ***スレッドセーフ***: 同時リクエストを正しく処理するために、キャッシュブレークポイントの追跡はスレッドセーフなメカニズムで実装されています。
4. ***UNION 型パターン***: AWS SDK は UNION 型を使用しており、キャッシュポイントはプロパティではなく個別のブロックとして追加されます。
   これは直接の API アプローチとは異なりますが、型の安全性と API の準拠を保証します。
5. ***増分キャッシング***: `CONVERSATION_HISTORY` 戦略は最後のユーザーメッセージにキャッシュブレークポイントを配置し、各会話ターンが以前にキャッシュされたプレフィックスに基づいて構築される増分キャッシングを可能にします。

### コストに関する考慮事項 {#_cost_considerations}

プロンプトキャッシングに関する AWS Bedrock の価格設定（概算であり、モデルによって異なります）:

- ***キャッシュ書き込み***: 基本入力トークンより約 25% 高価
- ***キャッシュ読み取り***: 約 90% 安価（基本入力トークン価格のわずか 10%）
- ***損益分岐点***: わずか 1 回のキャッシュ読み取りでコストを節約できます

***コスト計算の例***:

```java
// システムプロンプト: 2000 トークン
// ユーザーの質問: 50 トークン

// キャッシュなしの場合 (5 リクエスト):
// コスト: 5 × (2000 + 50) = 基本レートで 10,250 トークン

// キャッシュありの場合 (5 リクエスト):
// リクエスト 1: 2000 トークン × 1.25 (キャッシュ書き込み) + 50 = 2,550 トークン
// リクエスト 2〜5: 4 × (2000 × 0.10 (キャッシュ読み取り) + 50) = 4 × 250 = 1,000 トークン
// 合計: 2,550 + 1,000 = 3,550 トークン相当

// 節約: (10,250 - 3,550) / 10,250 = 65% のコスト削減
```

## 推論（Reasoning） {#_reasoning}

拡張思考（Extended Thinking）が有効になっている場合、レスポンスは Bedrock が返した順序で、Converse コンテンツブロックごとに 1 つの `MessagePart` を保持する単一の `Generation` になります。通常、`ReasoningPart`、続いて `TextPart`、そして任意の `ToolCallPart` になります。
したがって、`getResult()` は推論、テキスト、およびツール呼び出しを一緒に返します。

```java
var options = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .maxTokens(4096)
    .requestParameters(Map.of("thinking", Map.of("type", "enabled", "budget_tokens", 1024)))
    .build();

ChatResponse response = chatModel.call(new Prompt("Which number is larger: 9.11 or 9.8?", options));
AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    if (reasoning.text() != null) {
        // 編集された（redacted）推論にはテキストがなく、再生するための不透明なペイロードのみが含まれます
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| パート | ペイロード | 説明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("bedrock", "signature", …)` | `text()` 内の署名済み推論。ペイロードは署名であり、変更せずに再生する必要があります。 |
| ***`ReasoningPart` (編集済み/redacted)*** | `OpaquePayload("bedrock", "redacted_content", …)` | Bedrock が非公開にした推論。`ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` ペイロード種別で識別されます。`text()` は `null` であり、ペイロードデータは Base64 エンコードされた編集済みコンテンツです。 |
| ***`ReasoningPart` (未署名)*** | *(なし)* | OpenAI gpt-oss モデルなどによって署名なしで返された推論。署名なしで Bedrock に再生されます。 |
| ***`TextPart`*** | *(なし)* | 回答テキスト。`getText()` を介して連結された形式でも利用できます。 |
| ***`ToolCallPart`*** | *(なし)* | ツール呼び出し。`getToolCalls()` を介しても利用できます。 |

プロバイダーおよびペイロードの種別は、`ConverseApiUtils` の `BEDROCK_PROVIDER`、`PAYLOAD_SIGNATURE`、および `PAYLOAD_REDACTED_CONTENT` 定数として利用できます。
Bedrock が返したすべての推論パートには、`bedrock` に設定された `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）も付与されており、これによりペイロードを持たない未署名の推論が Bedrock 独自のものであると認識されます。
引用などの他のコンテンツブロックタイプは、まだパートにマッピングされていません。

推論はストリーミングモードでも完全にサポートされています。
すべてのデルタチャンクには、それが属するコンテンツブロックインデックスでマークされたパートが 1 つ保持されます（`StreamingParts` を参照）。推論のデルタは部分的な `ReasoningPart` として到着し、テキストのデルタは部分的な `TextPart` として到着します。
署名は、そのブロックが完了すると空のテキストとペイロードを持つ部分的な `ReasoningPart` として到着し、編集された推論は 1 つの完全な `ReasoningPart` として到着します。
ツール使用は、そのブロックの開始時にアナウンスされ、入力デルタがそれに続きます。これらはツール呼び出しではない部分的な `ToolCallPart` として扱われます（[Streaming Tool Call Arguments](../tools.md#streaming-tool-call-arguments) を参照）。
レスポンスの最後のチャンクには、完了したツール呼び出しと、ブロックが完了しなかった推論が含まれます。
`MessageAggregator`（`ChatClient` およびアドバイザーによって使用される）は、これらのチャンクから順序付けられたパートを再構築するため、集約されたメッセージは非ストリーミングレスポンスと同じ構造を持ちます。

## ツール呼び出し（Tool Calling） {#_tool_calling}

`BedrockProxyChatModel` はツール呼び出しをサポートしています。モデルはツールの実行をリクエストできますが、自身でツールを実行することはありません — Spring AI が実行を処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します — [ツール呼び出し（Tool Calling）](../tools.md) を参照してください。ループを自身で制御する低レベルの制御（例えば、ツール呼び出しとプロンプトキャッシングを組み合わせる場合など）については、[ChatModel ツール呼び出し](../tools/chatmodel-tool-calling.md) を参照してください。

### ツール呼び出しによる推論 {#_reasoning_with_tool_calls}

拡張思考が有効になっており、モデルがツールの呼び出しを決定した場合、そのレスポンスからの署名済み推論パートは自動的に保持され、ツール結果とともに後続のリクエストで再生されます。
Amazon Bedrock では、これらの推論ブロックが再生に含まれている必要があります — それらを省略すると API エラーが発生します。
アシスタントメッセージはパートの順序通りに再生されるため、署名済み推論はそれが導いたツール呼び出しの前に留まります。

特別な設定は不要です。
自動管理されたツールループ（`ToolCallingAdvisor` を伴う `ChatClient`）を使用する場合でも、`ToolCallingManager` を介して手動でループを制御する場合でも、同期モードとストリーミングモードの両方で Spring AI が透過的に再生を処理します。
Bedrock 推論パートを保持する `AssistantMessage` は、メッセージパートを保持するチャットメモリから復元されたものを含め、正しく再生されます。
Bedrock は検証できない推論を拒否するため、他のプロバイダーによって生成された推論は再生されません。
未署名の推論は、その `provider` 属性が Bedrock による生成を示している場合にのみ再生されるため、パートの属性なしで会話履歴が保存または再構築されると失われます。

## 構造化出力（Structured Output） {#structured-output}

AWS Bedrock は JSON Schema によるネイティブな構造化出力をサポートしており、モデルが指定した構造に厳密に準拠したレスポンスを生成することを保証します。
この機能は、Anthropic Claude や Amazon Nova を含む[サポート対象モデル](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)で利用できます。

### ネイティブ構造化出力での ChatClient の使用 {#_using_chatclient_with_native_structured_output}

構造化出力を使用する最も簡単な方法は、`ChatClient` 高レベル API と `ENABLE_NATIVE_STRUCTURED_OUTPUT` アドバイザーを使用することです。

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .build())
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

このアプローチにより、以下の処理が自動的に行われます。

- Java クラスから JSON スキーマを生成
- AWS Bedrock の `OutputConfig` API を介して `BedrockChatOptions` に `outputSchema` を設定
- JSON レスポンスを指定した型にパース

### outputSchema の直接使用 {#_using_outputschema_directly}

より詳細に制御するには、`BedrockChatOptions` に直接 JSON スキーマを設定できます。

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "actor": { "type": "string" },
                "movies": {
                    "type": "array",
                    "items": { "type": "string" }
                }
            },
            "required": ["actor", "movies"],
            "additionalProperties": false
        }
        """;

ChatResponse response = chatModel.call(
    new Prompt("Generate the filmography for a random actor.",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .outputSchema(jsonSchema)
            .build()));

String content = response.getResult().getOutput().getText();
```

::: info
AWS Bedrock の構造化出力は、`OutputConfig` の構築時に内部で固定のスキーマ名 `response_schema` を使用します。
スキーマ JSON は AWS SDK の `JsonSchemaDefinition` に直接渡されます。
:::

詳細については、[構造化出力（Structured Output）](../structured-output.md) のドキュメントを参照してください。

## マルチモーダル（Multimodal） {#_multimodal}

マルチモダリティとは、テキスト、画像、動画、PDF、doc、HTML、md などのさまざまなデータ形式を含む複数のソースからの情報を、モデルが同時に理解して処理できる能力を指します。

Bedrock Converse API は、テキストや画像の入力を含むマルチモーダル入力をサポートし、結合された入力に基づいてテキストレスポンスを生成できます。

Anthropic Claude や Amazon Nova モデルなど、マルチモーダル入力をサポートするモデルが必要です。

### 画像 {#_images}

Amazon Nova、Anthropic Claude、Llama 3.2 など、視覚マルチモダリティをサポートする[モデル](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)の場合、Bedrock Converse API ではペイロードに複数の画像を含めることができます。これらのモデルは、渡された画像を分析して質問に答えたり、画像を分類したり、提供された指示に基づいて画像を要約したりできます。

現在、Bedrock Converse は `image/jpeg`、`image/png`、`image/gif`、`image/webp` の MIME タイプの `base64` エンコードされた画像をサポートしています。

Spring AI の `Message` インターフェースは、`Media` タイプを導入することでマルチモーダル AI モデルをサポートします。
これには、Spring の `org.springframework.util.MimeType` と生のメディアデータ用の `java.lang.Object` を使用した、メッセージ内のメディア添付ファイルに関するデータと情報が含まれます。

`UserMessage` の各パートは、その順序で 1 つのコンテンツブロックずつ送信されます。
`text(…)` と `media(…)` で構築されたメッセージは、メディアの前にテキストを送信します。
メディアをテキストの前または間に配置するには（Amazon Nova では指示の前にメディアを配置することを推奨しています）、パートからメッセージを構築します。

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

Converse API は空のテキストブロックを拒否するため、空白のテキストパートは送信されません。

以下は、ユーザーテキストと画像を組み合わせる簡単なコード例です。

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

これは入力として `test.png` 画像を受け取ります。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

テキストメッセージ "Explain what do you see on this picture?" とともに渡され、次のようなレスポンスを生成します。

```text
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 動画 {#_video}

[Amazon Nova モデル](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html)では、ペイロードに単一の動画を含めることができます。これは Base64 形式または Amazon S3 URI を通じて提供できます。

現在、Bedrock Nova は `video/x-matroska`、`video/quicktime`、`video/mp4`、`video/webm`、`video/x-flv`、`video/mpeg`、`video/x-ms-wmv`、`video/3gpp` の MIME タイプの動画をサポートしています。

Spring AI の `Message` インターフェースは、`Media` タイプを導入することでマルチモーダル AI モデルをサポートします。
これには、Spring の `org.springframework.util.MimeType` と生のメディアデータ用の `java.lang.Object` を使用した、メッセージ内のメディア添付ファイルに関するデータと情報が含まれます。

以下は、ユーザーテキストと動画を組み合わせる簡単なコード例です。

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

これは入力として `test.video.mp4` 画像（動画ファイル）を受け取ります。

![Multimodal Test Video](/spring-ai/test.video.jpeg)

テキストメッセージ "Explain what do you see in this video?" とともに渡され、次のようなレスポンスを生成します。

```text
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### ドキュメント {#_documents}

一部のモデルでは、Bedrock は Converse API のドキュメントサポートを通じてペイロードにドキュメントを含めることを許可しており、バイト配列で提供できます。
ドキュメントサポートには、以下に説明するように 2 つの異なるバリアントがあります。

- ***テキストドキュメントタイプ***（txt、csv、html、md など）: テキストの理解に重点が置かれます。これらのユースケースには、ドキュメントのテキスト要素に基づいた回答が含まれます。
- ***メディアドキュメントタイプ***（pdf、docx、xlsx）: 質問に答えるための視覚ベースの理解に重点が置かれます。これらのユースケースには、チャートやグラフなどに基づいた質問への回答が含まれます。

現在、Anthropic の [PDF サポート (ベータ)](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support) および Amazon Bedrock Nova モデルがドキュメントのマルチモダリティをサポートしています。

以下は、ユーザーテキストとメディアドキュメントを組み合わせる簡単なコード例です。

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

これは入力として `spring-ai-reference-overview.pdf` ドキュメントを受け取ります。

![Multimodal Test PNG](/spring-ai/test.pdf.png)

テキストメッセージ "You are a very professional document summarization specialist. Please summarize the given document." とともに渡され、次のようなレスポンスを生成します。

```text
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### セキュリティに関する考慮事項 {#_security_considerations}

`Media` コンテンツが `http`/`https` リソースを指す `String` または `java.net.URL` として提供される場合、`BedrockProxyChatModel` は Amazon Bedrock に転送する前にサーバー側でバイトデータを取得します。
信頼できない呼び出し元から提供された URL（例えば、チャットユーザーによって貼り付けられた URL）を取得することは、典型的なサーバーサイドリクエストフォージェリ（SSRF: Server-Side Request Forgery）のリスクを伴います。適切な保護がなければ、公開されることを意図していなかった内部サービスへのアクセスがアプリケーションサーバーを通じて行われてしまう可能性があります。

デフォルトでは、`BedrockProxyChatModel` は `MediaFetcher` を介してデータを取得します。これは、ループバック、リンクローカル、プライベート使用範囲、ならびに IPv6 Unique Local Address や IPv4 キャリアグレード NAT 空間などの一般的でない範囲を含む、グローバルに到達可能でないアドレスへのリクエストをブロックします。

::: warning
このブロックリストは多層防御（Defense-in-Depth）であり、安全と判明している既知のホストのみにフェッチを制限することの代替手段ではありません。
ブロックリストはすでに把握しているアドレス範囲のみを拒否できるため、現在または将来のすべての非パブリックアドレス範囲がカバーされることを保証するものではありません。
アプリケーションが信頼できないユーザーからのメディア URL を受け入れる場合は、ブロックリストだけに依存するのではなく、明示的なホスト許可リスト（Allowlist）を使用して `MediaFetcher` を設定してください。
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

許可リストにあるホスト（完全一致または `*.suffix` ワイルドカード）のみがフェッチされます。それ以外のすべてのホストは、ブロックリストで許可されるかどうかにかかわらず、ネットワークリクエストが行われる前に拒否されます。

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを作成し、依存関係に `spring-ai-starter-model-bedrock-converse` を追加します。

`src/main/resources` の下に `application.properties` ファイルを追加します。

```properties
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.timeout=10m
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}
# session token は一時的な認証情報の場合にのみ必要です
spring.ai.bedrock.aws.session-token=${AWS_SESSION_TOKEN}

spring.ai.bedrock.converse.chat.temperature=0.8
spring.ai.bedrock.converse.chat.top-k=15
```

以下はチャットモデルを使用したコントローラーの例です。

```java
@RestController
public class ChatController {

    private final ChatClient chatClient;

    @Autowired
    public ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatClient.prompt(message).call().content());
    }

    @GetMapping("/ai/generateStream")
    public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```