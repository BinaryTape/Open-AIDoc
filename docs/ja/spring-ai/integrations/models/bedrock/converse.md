# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) は、関数/ツール呼び出し（Function/Tool Calling）、マルチモーダル入力、ストリーミングレスポンスなどの強化された機能を備えた、会話型AIモデルのための統一インターフェースを提供します。

Bedrock Converse API には、主に以下のような機能があります。

- ツール/関数呼び出し（Tool/Function Calling）：会話中の関数定義およびツールの使用をサポート
- マルチモーダル入力（Multimodal Input）：会話内でのテキストと画像の両方の入力を処理可能
- ストリーミングサポート（Streaming Support）：モデルレスポンスのリアルタイムストリーミング
- システムメッセージ（System Messages）：システムレベルの指示およびコンテキスト設定のサポート

::: tip
Bedrock Converse API は、AWS固有の認証やインフラストラクチャに関する処理を行いながら、複数のモデルプロバイダーにわたる統一インターフェースを提供します。
現在、Converse API の[サポート対象モデル](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)には以下が含まれます。
`Amazon Titan`、`Amazon Nova`、`AI21 Labs`、`Anthropic Claude`、`Cohere Command`、`Meta Llama`、`Mistral AI`。
:::

::: info
Bedrockの推奨事項に従い、Spring AI ではすべてのチャット会話実装において Amazon Bedrock の Converse API への移行を進めています。
既存の [InvokeModel API](./index.md) でも会話アプリケーションをサポートしていますが、すべてのチャット会話モデルにおいて Converse API の採用を強く推奨します。

Converse API は埋め込み（Embedding）操作をサポートしていないため、これらは現行 API のままとなり、既存の `InvokeModel API` における埋め込みモデル機能が維持されます。
:::

## 前提条件 {#_prerequisites}

APIアクセスのセットアップについては、[Amazon Bedrock の開始方法](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)を参照してください。

- AWS認証情報の取得：AWSアカウントおよび AWS CLI がまだ設定されていない場合は、こちらのビデオガイドが参考になります：[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。
  アクセスキーとシークレットキーを取得できるはずです。
- 使用するモデルの有効化：[Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home) に移動し、左側の [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) メニューから、使用するモデルへのアクセスを設定します。

## 自動設定 {#_auto_configuration}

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
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

プレフィックス `spring.ai.bedrock.aws` は、AWS Bedrock への接続を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 使用する AWS リージョン | us-east-1 |
| spring.ai.bedrock.aws.timeout | API 呼び出し全体の AWS 最大所要時間 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 接続確立時の最大待機時間 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | プールからの新しい接続の取得を待機する最大時間 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 非同期レスポンスの読み取りに費やす最大時間 | 30s |
| spring.ai.bedrock.aws.socket-timeout | レスポンスデータの待機最大時間（同期呼び出し） | 90s |
| spring.ai.bedrock.aws.access-key | AWS アクセスキー | - |
| spring.ai.bedrock.aws.secret-key | AWS シークレットキー | - |
| spring.ai.bedrock.aws.session-token | 一時的な認証情報用の AWS セッショントークン | - |
| spring.ai.bedrock.aws.profile.name | AWS プロファイル名 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 認証情報ファイルのパス | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 設定ファイルのパス | - |

::: info
チャットの自動設定の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルのプロパティを介して設定されるようになりました。

有効にする場合：`spring.ai.model.chat=bedrock-converse`（デフォルトで有効）

無効にする場合：`spring.ai.model.chat=none`（または bedrock-converse に一致しない任意の値）

この変更は、複数モデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.bedrock.converse.chat` は、Converse API 用のチャットモデル実装を設定するプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.chat | Bedrock Converse チャットモデルを有効化します。 | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 使用するモデル ID。[サポートされているモデルと機能](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) を使用できます。 | なし。AWS Bedrock コンソールから [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models) を選択してください。 |
| spring.ai.bedrock.converse.chat.temperature | 出力のランダム性を制御します。値の範囲は [0.0, 1.0] です。 | - |
| spring.ai.bedrock.converse.chat.top-p | サンプリング時に考慮するトークンの最大累積確率。 | AWS Bedrock のデフォルト |
| spring.ai.bedrock.converse.chat.top-k | Converse API に該当フィールドがないため Bedrock には送信されません。受け入れるモデルの場合は `request-parameters` で設定してください。 | - |
| spring.ai.bedrock.converse.chat.max-tokens | 生成されるレスポンスの最大トークン数。 | - |
| spring.ai.bedrock.converse.chat.stop-sequences | 生成を停止するシーケンス。 | - |
| spring.ai.bedrock.converse.chat.frequency-penalty | Converse API に該当フィールドがないため、Bedrock には送信されません。 | - |
| spring.ai.bedrock.converse.chat.presence-penalty | Converse API に該当フィールドがないため、Bedrock には送信されません。 | - |
| spring.ai.bedrock.converse.chat.request-parameters.* | モデル固有のリクエストフィールドで、Converse の `additionalModelRequestFields` として送信されます。値はネスト可能です（例: `request-parameters.output_config.effort=low`）。 | - |
| spring.ai.bedrock.converse.chat.cache-options.strategy | プロンプトキャッシング戦略。`BedrockCacheStrategy` の値。[キャッシュ戦略](#_cache_strategies) を参照してください。 | NONE |
| spring.ai.bedrock.converse.chat.cache-options.ttl | キャッシュの有効期間（TTL）：`FIVE_MINUTES` または `ONE_HOUR`。 | - |
| spring.ai.bedrock.converse.chat.cache-options.cache-tool-results | `CONVERSATION_HISTORY` 戦略を使用している場合に、最後のツール結果メッセージの後にキャッシュポイントを追加します。 | false |
| spring.ai.bedrock.converse.chat.guardrail-id | 適用するガードレールの ID または ARN。[ガードレール](#guardrails) を参照してください。 | - |
| spring.ai.bedrock.converse.chat.guardrail-version | ガードレールのバージョン（`1` や `DRAFT` など）。 | - |
| spring.ai.bedrock.converse.chat.guardrail-trace | Bedrock がガードレールのトレースを返すかどうか：`enabled`、`enabled_full`、または `disabled`。 | disabled |
| spring.ai.bedrock.converse.chat.guardrail-stream-processing-mode | ガードレールがストリーミングレスポンスを同期（`sync`）または非同期（`async`）でチェックするかどうか。 | sync |

## ランタイムオプション {#chat-options}

ポータブルな `ChatOptions` または `BedrockChatOptions` ビルダーを使用して、temperature、maxToken、topP などのモデル構成を作成します。

起動時のデフォルトオプションは、`BedrockProxyChatModel.builder().options(…)` ビルダーメソッドまたは `spring.ai.bedrock.converse.chat.*` プロパティを使用して設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションを上書きできます。

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()));

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## プロンプトキャッシング {#_prompt_caching}

AWS Bedrock の[プロンプトキャッシング機能](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)を使用すると、頻繁に使用されるプロンプトをキャッシュして、繰り返しのやり取りにおけるコストを削減し、応答時間を向上させることができます。
プロンプトをキャッシュすると、後続の同一リクエストでキャッシュされたコンテンツを再利用できるため、処理される入力トークン数が大幅に削減されます。

::: info
**サポート対象モデル**

プロンプトキャッシングは、AWS Bedrock 経由で利用可能な Claude 3.x、Claude 4.x、および Amazon Nova モデルでサポートされています。

**トークン要件**

キャッシュを有効にするための最小トークンしきい値は、モデルによって異なります。
- Claude Sonnet 4 およびほとんどのモデル：1024 トークン以上
- モデル固有の要件は異なる場合があります。AWS Bedrock のドキュメントを参照してください。
:::

### キャッシュ戦略 {#_cache_strategies}

Spring AI は、`BedrockCacheStrategy` 列挙型を通じて戦略的なキャッシュ配置を提供します。

- `NONE`：プロンプトキャッシングを完全に無効化（デフォルト）
- `SYSTEM_ONLY`：システムメッセージの内容のみをキャッシュ
- `TOOLS_ONLY`：ツールの定義のみをキャッシュ（Claude モデルのみ）
- `SYSTEM_AND_TOOLS`：システムメッセージとツール定義の両方をキャッシュ（Claude モデルのみ）
- `CONVERSATION_HISTORY`：チャットメモリのシナリオで会話履歴全体をキャッシュ

この戦略的アプローチにより、AWS Bedrock の 4 つのブレークポイント制限内に収めながら、最適なキャッシュブレークポイントの配置が保証されます。

::: info
**Amazon Nova の制限事項**

Amazon Nova モデル（Nova Micro、Lite、Pro、Premier）は、`system` および `messages` コンテンツのキャッシュのみをサポートしています。
`tools` のキャッシュは***サポートしていません***。

Nova モデルで `TOOLS_ONLY` または `SYSTEM_AND_TOOLS` 戦略を使用しようとすると、AWS は `ValidationException` を返します。
Amazon Nova モデルには `SYSTEM_ONLY` 戦略を使用してください。
:::

### プロンプトキャッシングの有効化 {#_enabling_prompt_caching}

`BedrockChatOptions` で `cacheOptions` を設定し、`strategy` を選択することでプロンプトキャッシングを有効にします。

#### システムのみのキャッシング（System-Only Caching） {#_system_only_caching}

最も一般的なユースケース：複数のリクエストにわたってシステム指示をキャッシュします。

```java
// システムメッセージの内容をキャッシュ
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

#### ツールのみのキャッシング（Tools-Only Caching） {#_tools_only_caching}

システムプロンプトを動的に保ちながら、大きなツール定義をキャッシュします（Claude モデルのみ）：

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

#### システムとツールのキャッシング（System and Tools Caching） {#_system_and_tools_caching}

最大限の再利用のために、システム指示とツール定義の両方をキャッシュします（Claude モデルのみ）：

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
この戦略では、2 つのキャッシュブレークポイント（ツール用に 1 つ、システム用に 1 つ）を使用します。
Claude モデルでのみサポートされています。
:::

#### 会話履歴のキャッシング（Conversation History Caching） {#_conversation_history_caching}

マルチターンのチャットボットやアシスタント向けに、増大する会話履歴をキャッシュします。

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は、[セッションメモリ](../../../memory/session/index.md)を推奨するため 2.1.0 から非推奨となっており、3.0.0 で削除予定です。[セッションメモリへの移行](../../../upgrading/session-memory.md)を参照してください。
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
        .maxTokens(500))
    .call()
    .content();
```

#### ツール結果のキャッシング（Tool Result Caching） {#_tool_result_caching}

複数ラウンドのツール呼び出しでは、ラウンドごとにアシスタントの `toolUse` メッセージとユーザーの `toolResult` メッセージが追加されます。
会話履歴のキャッシング単体では、これら追加されたツール結果はユーザーメッセージのキャッシュポイントより後に残り、次のリクエストで再度処理されてしまいます。

`cacheToolResults` を有効にすると、リクエスト内の最後のツール結果メッセージの後にもう 1 つキャッシュポイントが追加されます。

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

このオプションのデフォルトは `false` であり、`CONVERSATION_HISTORY` 戦略でのみ有効になります。
複数のツール呼び出しラウンドが存在する場合、最後のツール結果メッセージのみに追加のキャッシュポイントが設定され、それ以前のすべてのツール出力がキャッシュされたプレフィックスの一部になります。
この追加ポイントは、AWS Bedrock のリクエストごとのキャッシュチェックポイント制限にカウントされます。

同じオプションは Spring Boot プロパティ経由でも設定できます。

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

#### マルチブロックシステムメッセージのキャッシング（Multi-Block System Message Caching） {#_multi_block_system_message_caching}

アドバイザー（例：RAG コンテキスト注入）を使用している場合、システムプロンプトは静的なプレフィックス（基本指示）と動的なサフィックス（リクエストごとに変わるアドバイザーが注入したコンテキスト）など、複数の `SystemMessage` インスタンスで構成されることがあります。

デフォルトでは、`SYSTEM_ONLY` または `SYSTEM_AND_TOOLS` キャッシュが有効な場合、各 `SystemMessage` は別々の `SystemContentBlock` として出力され、キャッシュポイントは**最後のブロックの後**に配置されます。
そのコンテンツの一部でもリクエスト間で変更されると、システムキャッシュ全体が無効になり、大幅に安価なキャッシュ読み取りではなく、リクエストごとに 1.25 倍のキャッシュ書き込みコストが発生します。

`multiBlockSystemCaching` オプションは、キャッシュポイントを**最後から 2 番目の**システムブロックの後（つまり、静的プレフィックスと動的サフィックスの境界）に配置することでこれを解決し、最後のブロックが自由に変更されても静的部分がキャッシュされたままになります。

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
// 動的 RAG コンテキスト（アドバイザーによって注入され、リクエストごとに変わる）
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

これにより、`[text(static), cachePoint, text(dynamic)]` の形式の Bedrock `system` 配列が生成されるため、静的プレフィックスのみがキャッシュキーに含まれます。

::: info
`SystemMessage` が 1 つしか存在しない場合、キャッシュポイントはその単一ブロックの後に配置されます（デフォルトの動作と同じ）。
`multiBlockSystemCaching` オプションは、2 つ以上のシステムメッセージが存在する場合にのみ配置を変更します。
:::

::: warning
メッセージの順序が重要です。
キャッシュポイントは常に最後から 2 番目のシステムブロックの後に配置されるため、メッセージリスト内では動的コンテンツの前に静的コンテンツを配置する必要があります。
基本指示を最初の `SystemMessage` として登録し、アドバイザーが動的コンテキストを後に追加できるようにすれば、この順序は自然に満たされます。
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
            .build()))
    .call()
    .content();
```

### 使用例 {#_usage_example}

コスト追跡を伴うプロンプトキャッシングの実演を示す完全な例を以下に示します。

```java
// 何度も再利用されるシステムコンテンツを作成
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// （キャッシュを有効にするため、これが 1024 トークン以上であることを確認してください）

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

// 同じシステムプロンプトを使用した 2 回目のリクエスト - キャッシュから読み取り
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

System.out.println("Cache creation tokens: " + cacheWrite2); // 0 になるはず
System.out.println("Cache read tokens: " + cacheRead2);      // > 0 になるはず
```

### トークン使用量の追跡 {#_token_usage_tracking}

AWS Bedrock は、レスポンスを通じてキャッシュ固有のメトリクスを提供します。
キャッシュメトリクスには、次の 2 つの方法でアクセスできます。

#### ネイティブ Usage オブジェクト（オブザーバビリティに推奨） {#_native_usage_object_recommended_for_observability}

オブザーバビリティハンドラーおよびメトリクス収集の場合は、ネイティブの `TokenUsage` オブジェクトを介してキャッシュメトリクスにアクセスします。

```java
import software.amazon.awssdk.services.bedrockruntime.model.TokenUsage;

ChatResponse response = chatModel.call(/* ... */);

// ネイティブ TokenUsage オブジェクトからキャッシュメトリクスにアクセス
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

下位互換性のため、メタデータ Map 経由でもキャッシュメトリクスを利用できます。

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

- `cacheWriteInputTokens`：キャッシュエントリの作成時に使用されたトークン数を返します
- `cacheReadInputTokens`：既存のキャッシュエントリから読み取られたトークン数を返します

キャッシュされたプロンプトを最初に送信した場合：
- `cacheWriteInputTokens` は 0 より大きくなります
- `cacheReadInputTokens` は 0 になります

同じキャッシュされたプロンプトを再度送信した場合（5 分の TTL 内）：
- `cacheWriteInputTokens` は 0 になります
- `cacheReadInputTokens` は 0 より大きくなります

### 実際のユースケース {#_real_world_use_cases}

#### 法律文書の分析 {#_legal_document_analysis}

複数の質問にわたって文書の内容をキャッシュすることにより、大規模な法的契約書やコンプライアンス文書を効率的に分析します。

```java
// 法的契約書をロード（PDF またはテキスト）
String legalContract = loadDocument("merger-agreement.pdf"); // 約 3000 トークン

// 法律の専門知識を含むシステムプロンプト
String legalSystemPrompt = "You are an expert legal analyst specializing in corporate law. " +
    "Analyze the following contract and provide precise answers about terms, obligations, and risks: " +
    legalContract;

// 最初の分析 - キャッシュを作成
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

// 後続の質問はキャッシュされたドキュメントを再利用 - 90% のコスト削減
ChatResponse obligationAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt), // 同じ内容 - キャッシュヒット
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

#### ナレッジベースを活用したカスタマーサポート {#_customer_support_with_knowledge_base}

一貫性のある正確な応答を提供するために、製品ナレッジベースをキャッシュするカスタマーサポートシステムを作成します。

```java
// 包括的な製品ナレッジをロード
String knowledgeBase = """
    PRODUCT DOCUMENTATION:
    - API endpoints and authentication methods
    - Common troubleshooting procedures
    - Billing and subscription details
    - Integration guides and examples
    - Known issues and workarounds
    """ + loadProductDocs(); // 約 2500 トークン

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
// 複数のサポート担当者が同じキャッシュされたコンテンツの恩恵を受けることができます
```

#### マルチテナント SaaS アプリケーション {#_multi_tenant_saas_application}

テナントごとにシステムプロンプトをカスタマイズしながら、異なるテナント間で共有ツール定義をキャッシュします。

```java
// 共有ツール定義（一度キャッシュされ、すべてのテナントで使用される）
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // 約 2000 トークン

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

// ツールは一度キャッシュされ、各テナントはカスタマイズされたシステムプロンプトを取得します
```

### ベストプラクティス {#_best_practices}

1. ***適切な戦略の選択***:

   - 再利用可能なシステムプロンプトおよび指示には `SYSTEM_ONLY` を使用（すべてのモデルで機能）
   - 大規模で安定したツールがあり、システムプロンプトが動的である場合は `TOOLS_ONLY` を使用（Claude のみ）
   - システムとツールの両方が大規模で安定している場合は `SYSTEM_AND_TOOLS` を使用（Claude のみ）
   - マルチターンの会話で ChatClient メモリを使用する場合は `CONVERSATION_HISTORY` を使用
   - キャッシュを明示的に無効にするには `NONE` を使用

2. ***トークン要件の充足***: 最小トークン要件（ほとんどのモデルで 1024 トークン以上）を満たすコンテンツのキャッシングに集中してください。
3. ***同一コンテンツの再利用***: キャッシュは、プロンプトの内容が完全に一致する場合に最適に機能します。
   わずかな変更であっても、新しいキャッシュエントリが必要になります。
4. ***トークン使用量の監視***: メタデータメトリクスを使用してキャッシュの有効性を追跡します。

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. ***戦略的なキャッシュ配置***: 実装では、選択した戦略に基づいて最適な場所にキャッシュブレークポイントが自動的に配置され、AWS Bedrock の 4 ブレークポイント制限への準拠が保証されます。
6. ***キャッシュの有効期間***: AWS Bedrock のキャッシュにはデフォルトで 5 分の TTL（有効期間）がありますが、1 時間の TTL 期間もサポートされています。
   キャッシュにアクセスするたびにタイマーがリセットされます。
   これは `BedrockCacheOptions` の `BedrockCacheTtl` を使用するか、`spring.ai.bedrock.converse.chat.cache-options.ttl` プロパティ経由で設定できます。
7. ***モデルの互換性***: モデル固有の制限に注意してください。

   - ***Claude モデル***: すべてのキャッシング戦略をサポート
   - ***Amazon Nova モデル***: `SYSTEM_ONLY` および `CONVERSATION_HISTORY` のみをサポート（ツールのキャッシングは非サポート）

8. ***ツールの安定性***: `TOOLS_ONLY`、`SYSTEM_AND_TOOLS`、または `CONVERSATION_HISTORY` 戦略を使用する場合は、ツールが安定していることを確認してください。
   ツール定義を変更すると、連鎖的な無効化により、後続のすべてのキャッシュブレークポイントが無効になります。

### キャッシュの無効化とカスケード動作 {#_cache_invalidation_and_cascade_behavior}

AWS Bedrock は、カスケード（連鎖）無効化を伴う階層型キャッシュモデルに従います。

***キャッシュの階層***: `Tools → System → Messages`

各レベルの変更は、そのレベルおよび後続のすべてのレベルを無効化します。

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

// リクエスト 2: システムプロンプトのみを変更（ツールは同一）
ChatResponse r2 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools) // 同一のツール
            .build()
    )
);
// 結果: Tools キャッシュは HIT（再利用）、System キャッシュは MISS（再作成）

// リクエスト 3: ツールを変更（システムはリクエスト 2 と同一）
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
// 結果: 両方のキャッシュが MISS（ツールの変更により以降のすべてが無効化される）
```

### 実装の詳細 {#_implementation_details}

Spring AI におけるプロンプトキャッシングの実装は、以下の主要な設計原則に従っています。

1. ***戦略的なキャッシュ配置***: 選択した戦略に基づいて最適な位置にキャッシュブレークポイントが自動配置され、AWS Bedrock の 4 ブレークポイント制限への準拠が保証されます。
2. ***プロバイダーのポータビリティ***: キャッシュ設定は個々のメッセージではなく `BedrockChatOptions` を介して行われるため、異なる AI プロバイダーを切り替える際の互換性が維持されます。
3. ***スレッドセーフ***: キャッシュブレークポイントの追跡はスレッドセーフなメカニズムで実装されており、同時リクエストを正しく処理します。
4. ***UNION 型パターン***: AWS SDK は、キャッシュポイントがプロパティとしてではなく個別のブロックとして追加される UNION 型を使用します。
   これは直接的な API アプローチとは異なりますが、タイプセーフティと API への準拠を保証します。
5. ***増分キャッシング***: `CONVERSATION_HISTORY` 戦略は最後のユーザーメッセージにキャッシュブレークポイントを配置し、各会話ターンが以前にキャッシュされたプレフィックスに基づいて構築される増分キャッシングを可能にします。

### コストに関する考慮事項 {#_cost_considerations}

プロンプトキャッシングに関する AWS Bedrock の価格設定（概算、モデルによって異なります）：

- ***キャッシュの書き込み***: 基本入力トークンより約 25% 高価
- ***キャッシュの読み取り***: 約 90% 安価（基本入力トークン価格のわずか 10%）
- ***損益分岐点***: わずか 1 回のキャッシュ読み取りでコストを節約可能

***コスト計算の例***:

```java
// システムプロンプト: 2000 トークン
// ユーザーの質問: 50 トークン

// キャッシュなし（5 リクエスト）:
// コスト: 5 × (2000 + 50) = 10,250 トークン（基本レート）

// キャッシュあり（5 リクエスト）:
// リクエスト 1: 2000 トークン × 1.25（キャッシュ書き込み） + 50 = 2,550 トークン
// リクエスト 2〜5: 4 × (2000 × 0.10（キャッシュ読み取り） + 50) = 4 × 250 = 1,000 トークン
// 合計: 2,550 + 1,000 = 3,550 トークン相当

// 節約額: (10,250 - 3,550) / 10,250 = 65% のコスト削減
```

## ガードレール {#guardrails}

[Amazon Bedrock Guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html) は、拒否されたトピック、コンテンツフィルター、機密情報フィルターなどのガードレールのポリシーに照らして、モデルの入力と出力をチェックします。
ガードレールを適用するには、`spring.ai.bedrock.converse.chat.guardrail-*` プロパティまたは `BedrockChatOptions` を使用して、ID（または ARN）とバージョンの両方を設定します。

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .guardrailId("gr-abc123")
        .guardrailVersion("1")
        .guardrailTrace(GuardrailTrace.ENABLED)
        .build();

ChatResponse response = chatModel.call(new Prompt("Which stocks should I buy?", options));
```

ガードレールは、ID とバージョンの両方が設定されている場合にのみ、通常の呼び出しおよびストリーミングレスポンスに適用されます。
`guardrailStreamProcessingMode` はストリーミングレスポンスにのみ適用されます。
`Prompt` で渡されたオプションはモデルのデフォルトオプションを置き換えるため、プロパティで設定されたガードレールは、プロンプトオプションでも設定されていない限り、そのような呼び出しには適用されません。

ガードレールが介入した場合、生成の終了理由（finish reason）は `FILTERED` 終了理由カテゴリの `guardrail_intervened` になり、テキストはガードレールで設定されたブロックメッセージになります。
その際、`ChatClient.entity(…)` はブロックされたメッセージの変換に失敗するのではなく、`ContentFilteredException` をスローします。

トレースが有効になっている場合、レスポンスのメタデータには、`bedrock.guardrailTrace` キー（`ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY`）の下にガードレールのトレースである `GuardrailTraceAssessment` が保持されます。
ストリーミングレスポンスの場合、トレースは最後のレスポンスのメタデータに含まれます。

```java
GuardrailTraceAssessment trace = response.getMetadata().get(ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY);
```

## 推論（Reasoning） {#_reasoning}

拡張思考（Extended Thinking）が有効になっている場合、レスポンスは単一の `Generation` となり、そのメッセージは Bedrock が返した順序で Converse コンテンツブロックごとに 1 つの `MessagePart` を保持します（通常は `ReasoningPart`、次に `TextPart`、そして任意の `ToolCallPart`）。
したがって、`getResult()` は推論、テキスト、ツール呼び出しをまとめて返します。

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
        // 秘匿化（Redact）された推論にはテキストがなく、再生するための不透明なペイロードのみが含まれます
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| パート | ペイロード | 説明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("bedrock", "signature", …)` | `text()` 内の署名済み推論。ペイロードは署名であり、変更せずにリプレイ（再送信）する必要があります。 |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("bedrock", "redacted_content", …)` | Bedrock が保留した推論。`ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` ペイロード種別で識別されます。`text()` は `null` であり、ペイロードデータは Base64 エンコードされた秘匿コンテンツです。 |
| ***`ReasoningPart` (unsigned)*** | *(なし)* | OpenAI gpt-oss モデルなどによって署名なしで返された推論。署名なしで Bedrock にリプレイされます。 |
| ***`TextPart`*** | *(なし)* | 回答テキスト。`getText()` を介して連結された形でも利用可能です。 |
| ***`ToolCallPart`*** | *(なし)* | ツール呼び出し。`getToolCalls()` を介しても利用可能です。 |

プロバイダーおよびペイロード種別は、`ConverseApiUtils` の定数 `BEDROCK_PROVIDER`、`PAYLOAD_SIGNATURE`、`PAYLOAD_REDACTED_CONTENT` として利用できます。
Bedrock が返したすべての推論パートには、`bedrock` に設定された `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）も付与されており、これによりペイロードを持たない署名なしの推論も Bedrock 自身のものであると認識されます。
引用などの他のコンテンツブロックタイプは、まだパートにマッピングされていません。

ストリーミングモードでも推論は完全にサポートされています。
すべての差分チャンクには、それが属するコンテンツブロックインデックスでマークされた 1 つのパートが含まれます（`StreamingParts` を参照）。推論の差分は部分的な `ReasoningPart` として届き、テキストの差分は部分的な `TextPart` として届きます。
ブロックが完了すると、署名は空のテキストとペイロードを持つ部分的な `ReasoningPart` として届き、秘匿化された推論は 1 つの完全な `ReasoningPart` として届きます。
ツールの使用はそのブロックが開始されたときに通知され、入力差分のそれぞれがツール呼び出しではない部分的な `ToolCallPart` として続きます（[ストリーミングツール呼び出し引数](../../../tools/loop.md#streaming-tool-call-arguments)を参照）。
レスポンスの最後のチャンクには、完全なツール呼び出しと、ブロックが完了しなかった推論が含まれます。
`MessageAggregator`（`ChatClient` およびアドバイザーによって使用される）は、これらのチャンクから順序付けられたパートを再構築するため、集約されたメッセージは非ストリーミングレスポンスと同じ構造になります。

## ツール呼び出し（Tool Calling） {#_tool_calling}

`BedrockProxyChatModel` はツール呼び出しをサポートしています。
モデルはツールの実行を要求できますが、モデル自身がツールを実行するわけではありません（実行は Spring AI が処理します）。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します（[ツール呼び出し](../../../tools/index.md)を参照）。
ループを自分で制御する低レベルの制御（ツール呼び出しとプロンプトキャッシングを組み合わせる場合など）については、[ChatModel ツール呼び出し](../../../tools/chatmodel.md)を参照してください。

### ツール呼び出しを伴う推論 {#_reasoning_with_tool_calls}

拡張思考が有効になっており、モデルがツールの呼び出しを決定した場合、そのレスポンスからの署名付き推論パートは自動的に保持され、ツール結果とともに後続のリクエストでリプレイされます。
Amazon Bedrock では、これらの推論ブロックがリプレイに含まれている必要があります（省略すると API エラーが発生します）。
アシスタントメッセージはパート順にリプレイされるため、署名付き推論はそれによって導かれたツール呼び出しの前に維持されます。

特別な設定は必要ありません。
自動管理ツールループ（`ToolCallingAdvisor` を伴う `ChatClient`）を使用しているか、`ToolCallingManager` 経由でループを手動制御しているかに関係なく、同期モードとストリーミングモードの両方で Spring AI がリプレイを透過的に処理します。
Bedrock の推論パートを保持するすべての `AssistantMessage` は、メッセージパートを保持するチャットメモリから復元されたものも含め、正しくリプレイされます。
Bedrock は検証できない推論を拒否するため、別のプロバイダーによって生成された推論はリプレイされません。
署名なし推論は、その `provider` 属性によって Bedrock が生成したことが示されている場合にのみリプレイされるため、パート属性なしで会話履歴が保存または再構築された場合は失われます。

## 構造化出力 {#structured-output}

AWS Bedrock は JSON Schema によるネイティブの構造化出力をサポートしており、指定した構造に厳密に準拠したレスポンスをモデルに生成させることができます。
この機能は、Anthropic Claude や Amazon Nova などの[サポート対象モデル](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)で利用可能です。

### ネイティブ構造化出力での ChatClient の使用 {#_using_chatclient_with_native_structured_output}

構造化出力を使用する最も簡単な方法は、`ChatClient` 高レベル API と `ENABLE_NATIVE_STRUCTURED_OUTPUT` アドバイザーを使用することです。

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0"))
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

このアプローチにより、自動的に以下が行われます。

- Java クラスからの JSON スキーマの生成
- AWS Bedrock の `OutputConfig` API を介した `BedrockChatOptions` の `outputSchema` の設定
- 指定された型への JSON レスポンスのパース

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
AWS Bedrock 構造化出力は、`OutputConfig` を構築する際に内部で固定のスキーマ名 `response_schema` を使用します。
スキーマ JSON は AWS SDK の `JsonSchemaDefinition` に直接渡されます。
:::

詳細については、[構造化出力](../../../structured-output/index.md)のドキュメントを参照してください。

## マルチモーダル {#_multimodal}

マルチモーダルとは、テキスト、画像、動画、PDF、DOC、HTML、MD など、さまざまなソースからの情報を同時に理解し処理するモデルの能力を指します。

Bedrock Converse API は、テキストや画像入力を含むマルチモーダル入力をサポートしており、結合された入力に基づいてテキストレスポンスを生成できます。

Anthropic Claude や Amazon Nova モデルなど、マルチモーダル入力をサポートするモデルが必要です。

### 画像 {#_images}

Amazon Nova、Anthropic Claude、Llama 3.2 など、視覚マルチモーダルをサポートする[モデル](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)の場合、Bedrock Converse API ではペイロードに複数の画像を含めることができます。
これらのモデルは、渡された画像を分析して質問に答えたり、画像を分類したり、提供された指示に基づいて画像を要約したりできます。

現在、Bedrock Converse は `image/jpeg`、`image/png`、`image/gif`、`image/webp` の MIME タイプの `base64` エンコードされた画像をサポートしています。

Spring AI の `Message` インターフェースは、`Media` 型を導入することでマルチモーダル AI モデルをサポートします。
これには、Spring の `org.springframework.util.MimeType` と生メディアデータ用の `java.lang.Object` を使用した、メッセージ内のメディア添付ファイルに関するデータと情報が含まれます。

`UserMessage` の各パートはコンテンツブロックごとに順番に送信されます。
`text(…)` と `media(…)` を使用して構築されたメッセージは、メディアの前にテキストを送信します。
メディアをテキストの前またはテキストの間に配置するには（Amazon Nova では指示の前にメディアを配置することを推奨しています）、パートからメッセージを構築します。

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

Converse API は空のテキストブロックを拒否するため、空白のテキストパートは送信されません。

以下は、ユーザーのテキストと画像を組み合わせる簡単なコード例です。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

:::

これは、入力として `test.png` 画像を受け取ります。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

テキストメッセージ "Explain what do you see on this picture?" とともに渡され、以下のようなレスポンスを生成します。

```text
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 動画 {#_video}

[Amazon Nova モデル](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html)では、ペイロードに単一の動画を含めることができます。これは Base64 形式または Amazon S3 URI を介して提供できます。

現在、Bedrock Nova は `video/x-matroska`、`video/quicktime`、`video/mp4`、`video/webm`、`video/x-flv`、`video/mpeg`、`video/x-ms-wmv`、`video/3gpp` の MIME タイプの動画をサポートしています。

Spring AI の `Message` インターフェースは、`Media` 型を導入することでマルチモーダル AI モデルをサポートします。
これには、Spring の `org.springframework.util.MimeType` と生メディアデータ用の `java.lang.Object` を使用した、メッセージ内のメディア添付ファイルに関するデータと情報が含まれます。

以下は、ユーザーのテキストと動画を組み合わせる簡単なコード例です。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see in this video?"))
    .part(MediaPart.of(new Media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

:::

これは、入力として `test.video.mp4` を受け取ります。

![Multimodal Test Video](/spring-ai/test.video.jpeg)

テキストメッセージ "Explain what do you see in this video?" とともに渡され、以下のようなレスポンスを生成します。

```text
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### ドキュメント {#_documents}

一部のモデルでは、Bedrock は Converse API のドキュメントサポートを通じてペイロードにドキュメントを含めることができ、バイト単位で提供できます。
ドキュメントのサポートには、以下で説明するように 2 つの異なるバリエーションがあります。

- ***テキストドキュメントタイプ***（txt、csv、html、md など）：テキスト理解に重点が置かれます。
  このユースケースには、ドキュメントのテキスト要素に基づいた回答が含まれます。
- ***メディアドキュメントタイプ***（pdf、docx、xlsx）：質問に答えるための視覚ベースの理解に重点が置かれます。
  このユースケースには、グラフや図などに基づいた質問への回答が含まれます。

現在、Anthropic の [PDF サポート (ベータ版)](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support) および Amazon Bedrock Nova モデルがドキュメントマルチモーダルをサポートしています。

以下は、ユーザーのテキストとメディアドキュメントを組み合わせる簡単なコード例です。

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("You are a very professional document summarization specialist. Please summarize the given document."))
    .part(MediaPart.of(new Media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

:::

これは、入力として `spring-ai-reference-overview.pdf` ドキュメントを受け取ります。

![Multimodal Test PNG](/spring-ai/test.pdf.png)

テキストメッセージ "You are a very professional document summarization specialist. Please summarize the given document." とともに渡され、以下のようなレスポンスを生成します。

```text
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### セキュリティに関する考慮事項 {#_security_considerations}

`http`/`https` リソースを指す `String` または `java.net.URL` として `Media` コンテンツが提供された場合、`BedrockProxyChatModel` は Amazon Bedrock に転送する前にサーバー側でバイトを取得します。
信頼できない呼び出し元から提供された URL（例えば、チャットユーザーによって貼り付けられた URL）の取得は、典型的な SSRF（Server-Side Request Forgery：サーバー側リクエストフォージェリ）リスクとなります。保護がない場合、アプリケーションサーバーが本来公開されるべきではない内部サービスにアクセスさせられる可能性があります。

デフォルトでは、`BedrockProxyChatModel` は、ループバック、リンクローカル、プライベート使用範囲、さらには IPv6 ユニークローカルアドレスや IPv4 キャリアグレード NAT 空間などのあまり一般的でないアドレスを含む、グローバルに到達可能でないアドレスへのリクエストをブロックする `MediaFetcher` を介して取得を行います。

::: warning
このブロックリストは多層防御（Defense-in-depth）であり、既知の安全なホストへの取得制限の代わりになるものではありません。
ブロックリストはすでに把握しているアドレス範囲のみを拒否できるため、現在または将来のすべての非公開アドレス範囲がカバーされていることを保証することはできません。
アプリケーションが信頼できないユーザーからのメディア URL を受け入れる場合は、ブロックリストだけに依存せず、明示的なホストの許可リスト（Allowlist）を使用して `MediaFetcher` を構成してください。
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

許可リストに含まれるホスト（完全一致または `*.suffix` ワイルドカード）のみが取得されます。ブロックリストが本来許可するはずのアドレスであっても、他のすべてのホストはネットワークリクエストが行われる前に拒否されます。

## コントローラーのサンプル実装 {#_sample_controller}

新しい Spring Boot プロジェクトを作成し、依存関係に `spring-ai-starter-model-bedrock-converse` を追加します。

`src/main/resources` の下に `application.properties` ファイルを追加します。

```properties
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.timeout=10m
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}
# session token is only required for temporary credentials
spring.ai.bedrock.aws.session-token=${AWS_SESSION_TOKEN}

spring.ai.bedrock.converse.chat.temperature=0.8
spring.ai.bedrock.converse.chat.top-k=15
```

チャットモデルを使用したコントローラーの例を以下に示します。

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
    public Flux<String> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```