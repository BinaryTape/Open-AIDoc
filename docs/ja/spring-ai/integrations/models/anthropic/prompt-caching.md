# Anthropic Prompt Caching

Anthropicの[Prompt Caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)は、API呼び出し間で繰り返されるコンテキストをキャッシュすることで、コストとレイテンシを削減します。
Anthropic SDKモジュールは、設定可能な戦略、TTL、メッセージタイプごとの設定によるプロンプトキャッシングをサポートしています。

## キャッシング戦略 {#_caching_strategies}

`AnthropicCacheStrategy`を介して5つのキャッシング戦略を利用できます：

| 戦略 | 説明 |
| --- | --- |
| `NONE` | キャッシュなし（デフォルト）。cache controlヘッダーは追加されません。 |
| `SYSTEM_ONLY` | システムメッセージの内容と引用ドキュメントをキャッシュします。最大2つのキャッシュブレークポイントを使用します。 |
| `TOOLS_ONLY` | ツール定義のみをキャッシュします。1つのキャッシュブレークポイントを使用します。 |
| `SYSTEM_AND_TOOLS` | システムメッセージ、ツール定義、引用ドキュメントをキャッシュします。最大3つのキャッシュブレークポイントを使用します。 |
| `CONVERSATION_HISTORY` | システムメッセージ、ツール定義、引用ドキュメント、および会話メッセージをキャッシュします。最大4つのキャッシュブレークポイントを使用します。 |

::: info
Anthropicでは、1リクエストあたり最大4つのキャッシュブレークポイントが許可されています。
この実装ではブレークポイントの使用状況を追跡し、上限に達するとcache controlの追加を停止します。
:::

## 基本的な使用方法 {#_basic_usage}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(1024)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert assistant with deep domain knowledge..."),
        new UserMessage("What is the capital of France?")),
        options));
```

## キャッシュ設定オプション {#_cache_configuration_options}

`AnthropicCacheOptions`を使用すると、キャッシング動作をきめ細かく制御できます：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // TTL 1時間
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 最小100文字
    .multiBlockSystemCaching(true)                                          // ブロック単位のキャッシング
    .build();
```

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| `strategy` | 使用するキャッシング戦略。 | `NONE` |
| `messageTypeTtl` | メッセージタイプごとのTTL。利用可能な値：`FIVE_MINUTES`、`ONE_HOUR`。 | すべてのタイプで`FIVE_MINUTES` |
| `messageTypeMinContentLength` | メッセージタイプをキャッシュする前に必要な最小コンテンツ長。 | `1` |
| `contentLengthFunction` | コンテンツ長を計算するためのカスタム関数（例：トークンカウント）。 | `String::length` |
| `multiBlockSystemCaching` | `true`の場合、各システムメッセージが独立したキャッシュ可能なブロックとなり、最後から2番目のブロックにcache controlが適用されます（静的プレフィックスパターン）。`false`の場合、すべてのシステムメッセージが1つのブロックに結合されます。 | `false` |
| `cacheToolResults` | `true`の場合、リクエストの最後のツール結果メッセージにキャッシュブレークポイントが配置され、ツール呼び出しのラウンド間でツール出力がキャッシュされます。`CONVERSATION_HISTORY`で有効になります。 | `false` |

## ツール結果のキャッシング {#_caching_tool_results}

あるターンでツール呼び出しがトリガーされると、ラウンドごとにアシスタントの`tool_use`メッセージとユーザーの`tool_result`メッセージが追加され、増加していく履歴がラウンドごとにAnthropicへ送り返されます。
デフォルトでは、`CONVERSATION_HISTORY`のブレークポイントは最後のユーザーメッセージに設定されるため、その後に追加されるツール結果はすべてのブレークポイントから外れ、ラウンドごとにキャッシュされない入力として課金されます。
これはツールの出力が大きい場合に無駄が生じます。

`cacheToolResults`を有効にすると、リクエストの最後のツール結果ブロックにブレークポイントが配置されます。
次のラウンドでは、Anthropicは前回のラウンドのツール結果を再処理する代わりにキャッシュから読み取ります：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

ブレークポイントはラウンドごとに最新のツール結果に移動するため、前回のラウンドのツール出力はキャッシュから読み取られ、最新のツール出力が書き込まれます。
これによってキャッシュブレークポイントが1つ追加で消費されますが（Anthropicでは1リクエストあたり最大4つまで許可）、`CONVERSATION_HISTORY`の下ではツール、システム、最後のユーザー用のブレークポイントを配置する余地が残されています。
引用ドキュメントも存在する場合、5つのブレークポイントが4つのスロットを競合することになり、ツール定義のブレークポイントが除外されます。
ツール定義はリクエスト内でシステムプロンプトの前に配置され、システムブレークポイントによってカバーされるため、これによるキャッシングへの影響はありません。
TTLおよび最小コンテンツ長は、`messageTypeTtl(MessageType.TOOL, …)`および`messageTypeMinContentLength(MessageType.TOOL, …)`によって設定できます。

## マルチブロックシステムキャッシング {#_multi_block_system_caching}

静的なシステムプロンプトと動的な指示の両方がある場合は、マルチブロックシステムキャッシングを使用して静的な部分のみをキャッシュします：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert knowledge base assistant..."),  // 静的（キャッシュ対象）
        new SystemMessage("Today's date is 2025-02-23. User timezone: PST"), // 動的
        new UserMessage("What are the latest updates?")),
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .cacheOptions(cacheOptions)
            .build()));
```

## Spring Boot設定 {#_spring_boot_configuration}

`application.properties`または`application.yml`を使用してプロンプトキャッシングを設定します：

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

## キャッシュトークン使用量へのアクセス {#_accessing_cache_token_usage}

ネイティブSDKの`Usage`オブジェクトを介してキャッシュトークンのメトリクスにアクセスできます：

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

初回リクエストでは、`cacheCreationInputTokens`が0以外の値になります（キャッシュに書き込まれたトークン）。
同じキャッシュプレフィックスを持つ後続のリクエストでは、`cacheReadInputTokens`が0以外の値になります（削減されたコストでキャッシュから読み取られたトークン）。

## 会話履歴のキャッシング {#_conversation_history_caching}

`CONVERSATION_HISTORY`戦略は、システムメッセージ、ツール定義、最後のユーザーメッセージを含む会話コンテキスト全体をキャッシュします。
これは、増え続けるコンテキストがリクエストごとに再処理されてしまうようなマルチターン会話で役立ちます：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .cacheOptions(cacheOptions)
    .build();

// 1回目のターン
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 2回目のターン - 前回のコンテキストがキャッシュされる
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```