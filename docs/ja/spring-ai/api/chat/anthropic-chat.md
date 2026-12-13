# Anthropic Chat

Spring AI は、公式の [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java) を介して Anthropic の Claude モデルをサポートしており、Anthropic の API を通じた Claude へのアクセスを提供します。

## 前提条件 {#_prerequisites}

[Anthropic Console](https://console.anthropic.com/) でアカウントを作成し、[API Keys ページ](https://console.anthropic.com/settings/keys) で API キーを生成します。

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM (bill of materials) を提供しています。ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。

## 自動設定 {#_auto_configuration}

Spring Boot の自動設定は、`spring-ai-starter-model-anthropic` スターターを通じて利用可能です。

**Maven**

プロジェクトの Maven `pom.xml` ファイルに追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### 設定プロパティ {#_configuration_properties}

Anthropic の接続およびチャットオプションを設定するには、`spring.ai.anthropic.*` プロパティを使用します。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API キー | - |
| `spring.ai.anthropic.base-url` | API のベース URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 起動時に共有 HTTP クライアントに組み込まれる構築時のデフォルトタイムアウト。`ChatClient` に設定された `AnthropicChatOptions.timeout()` またはリクエストごとのプロンプトオプションを介して呼び出しごとにオーバーライド可能。 | `60s` |
| `spring.ai.anthropic.max-retries` | 失敗したリクエストの最大リトライ回数 | `2` |
| `spring.ai.anthropic.custom-headers.*` | すべての Anthropic クライアントリクエストに追加するカスタム HTTP ヘッダー | - |
| `spring.ai.anthropic.chat.model` | モデル名 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 最大トークン数 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 非推奨であり、`WARN` ログが出力されて無視されます。このプロパティは削除してください。 | - |
| `spring.ai.anthropic.chat.top-p` | 非推奨であり、`WARN` ログが出力されて無視されます。このプロパティは削除してください。 | - |
| `spring.ai.anthropic.chat.top-k` | 非推奨であり、`WARN` ログが出力されて無視されます。このプロパティは削除してください。 | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 使用するキャッシング戦略 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | システムメッセージごとに個別のブロックを使用するかどうか | `false` |
| `spring.ai.anthropic.chat.http-headers` | 個別の API 呼び出しに渡すリクエストごとの HTTP ヘッダー。 | - |
| `spring.ai.anthropic.chat.inference-geo` | リクエストが処理される地理的リージョン（`us` または `eu`） | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | リクエストごとの Web 検索の最大回数 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 検索結果を制限するドメインのカンマ区切りリスト | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 検索結果から除外するドメインのカンマ区切りリスト | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 検索結果をローカライズするための都市 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 国コード | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 地域または州 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA タイムゾーン識別子 | - |
| `spring.ai.anthropic.chat.service-tier` | キャパシティルーティング: `auto`（利用可能な場合は優先を使用）または `standard_only`（常に標準）。[Service Tiers](https://docs.claude.com/en/api/service-tiers) を参照。 | - |

## 手動設定 {#_manual_configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java) は `ChatModel` インターフェースを実装しており、公式の Anthropic Java SDK を使用して Claude に接続します。

**Maven**

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-anthropic` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-anthropic</artifactId>
</dependency>
```

**Gradle**

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### 認証 {#_authentication}

プログラムから、または環境変数を介して API キーを設定します。

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

または環境変数を設定し、SDK に自動検出させます。

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// API キーは ANTHROPIC_API_KEY 環境変数から検出されます
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-20250514")
        .maxTokens(1024)
        .build())
    .build();
```

### 基本的な使用方法 {#_basic_usage}

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスを使用
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

## ランタイムオプション {#chat-options}

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) クラスは、使用するモデル、最大トークン数、停止シーケンスなどのモデル設定を提供します。

起動時に、`AnthropicChatModel.builder().defaultOptions(options).build()` コンストラクタを使用してデフォルトオプションを設定します。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトのモデルと最大トークン数をオーバーライドするには、次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(2048)
        .build()
    ));
```

### チャットオプション {#_chat_options}

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| model | 使用する Claude モデルの名前。利用可能なモデル: `claude-sonnet-4-20250514`、`claude-opus-4-20250514`、`claude-3-5-sonnet-20241022`、`claude-3-5-haiku-20241022` など。[Claude Models](https://docs.anthropic.com/en/docs/about-claude/models) を参照。 | `claude-sonnet-4-20250514` |
| maxTokens | レスポンスで生成する最大トークン数。 | 4096 |
| temperature | 非推奨であり、`WARN` ログが出力されて無視されます。このオプションは削除してください。 | - |
| topP | 非推奨であり、`WARN` ログが出力されて無視されます。このオプションは削除してください。 | - |
| topK | 非推奨であり、`WARN` ログが出力されて無視されます。このオプションは削除してください。 | - |
| stopSequences | モデルの生成を停止させるカスタムシーケンス。 | - |
| apiKey | 認証用の API キー。設定されていない場合は `ANTHROPIC_API_KEY` 環境変数から自動検出されます。 | - |
| baseUrl | Anthropic API のベース URL。 | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 呼び出しごとのタイムアウトのオーバーライド。`ChatClient.Builder.defaultOptions()` またはリクエストごとの `ChatClient.prompt().options(…)` 経由で設定した場合、その呼び出しのみを制限し、`spring.ai.anthropic.timeout` の構築時のデフォルトをオーバーライドします。 | 60 秒 |
| maxRetries | 失敗したリクエストの最大リトライ試行回数。 | 2 |
| proxy | HTTP クライアントのプロキシ設定。 | - |
| customHeaders | すべてのリクエストに含めるカスタム HTTP ヘッダー（クライアントレベル）。 | - |
| httpHeaders | リクエストごとの HTTP ヘッダー。これらは `MessageCreateParams.putAdditionalHeader()` を介して個別の API 呼び出しに追加されます。リクエストレベルの追跡、ベータ API ヘッダー、またはルーティングに役立ちます。 | - |
| cacheOptions | プロンプトキャッシング動作を設定するためのオプション。キャッシング戦略、マルチブロックキャッシング、TTL、コンテンツ長の要件が含まれます。 | - |
| thinking | 思考（Thinking）設定。便利なビルダーである `thinkingEnabled(budgetTokens)`、`thinkingEnabled(budgetTokens, display)`、`thinkingAdaptive()`、`thinkingAdaptive(display)`、`thinkingDisabled()` を使用するか、未加工の `ThinkingConfigParam` を渡します。`display` パラメータはレスポンス内での思考コンテンツの表示方法を制御します: `SUMMARIZED`（要約表示）または `OMITTED`（編集済み、署名のみ）。 | - |
| outputConfig | 構造化出力（JSON スキーマ）および Effort（労力）制御のための出力設定。完全な制御には `outputConfig(OutputConfig)` を使用し、便利なメソッドとして `outputSchema(String)` および `effort(OutputConfig.Effort)` を使用します。`claude-sonnet-4-6` 以降が必要です。 | - |
| inferenceGeo | リクエストが処理される地理的リージョンを制御します。サポートされている値: `us`、`eu`。データレジデンシーのコンプライアンスに使用されます。`spring.ai.anthropic.chat.inference-geo` 経由で設定可能です。 | - |
| serviceTier | リクエストのキャパシティルーティングを制御します。優先キャパシティを日和見的に利用するには `MessageCreateParams.ServiceTier.AUTO` を使用し、常に標準キャパシティを利用するには `STANDARD_ONLY` を使用します。[Service Tiers](https://docs.claude.com/en/api/service-tiers) を参照。 | - |

### ツール呼び出しオプション {#_tool_calling_options}

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| toolChoice | モデルによってどのツールが呼び出されるか（あるいは呼び出されないか）を制御します。`ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、または `ToolChoiceNone` を使用します。 | AUTO |
| toolCallbacks | モデルに登録するツールコールバックのリスト。 | - |
| disableParallelToolUse | true の場合、モデルはレスポンスごとに最大 1 つのツールしか使用しません。 | false |

::: tip
モデル固有の [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## レート制限メタデータ {#_rate_limit_metadata}

Anthropic API の各レスポンスには、現在のリクエストとトークンのバジェット、および各ウィンドウがリセットされるタイミングを報告する [レート制限ヘッダー](https://docs.anthropic.com/en/api/rate-limits#response-headers) が含まれています。
Spring AI は、標準の `ChatResponseMetadata#getRateLimit()` アクセサを通じてこのデータを公開します。これはレスポンスヘッダーから生成された `AnthropicRateLimit` を返します。

ポータブルな `RateLimit` インターフェースは、リクエストとトークンの情報を公開します。

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // リクエスト全体の上限
rateLimit.getRequestsRemaining();  // 現在のウィンドウで残っているリクエスト数
rateLimit.getRequestsReset();      // リクエストウィンドウがリセットされるまでの時間

rateLimit.getTokensLimit();        // トークン全体の上限
rateLimit.getTokensRemaining();    // 現在のウィンドウで残っているトークン数
rateLimit.getTokensReset();        // トークンウィンドウがリセットされるまでの時間
```

Anthropic は入力トークンと出力トークンを別々のバケットとしても報告します。
これらは `AnthropicRateLimit` 具体型によって公開されます。

```java
if (response.getMetadata().getRateLimit() instanceof AnthropicRateLimit anthropic) {
    anthropic.getInputTokensLimit();
    anthropic.getInputTokensRemaining();
    anthropic.getInputTokensReset();

    anthropic.getOutputTokensLimit();
    anthropic.getOutputTokensRemaining();
    anthropic.getOutputTokensReset();
}
```

特定のレスポンスで Anthropic がレート制限ヘッダーを返さない場合、他の Spring AI プロバイダーが採用している規約に従い、`getRateLimit()` は代わりに `EmptyRateLimit` インスタンスを返します。

レート制限メタデータは、同期の `call(Prompt)` パスとストリーミングの `stream(Prompt)` パスの両方で設定されます。
ストリーミングレスポンスの場合、ヘッダーはストリーム開始時に一度読み取られ、最終的な使用量（usage）を含むレスポンスチャンクに添付されるため、そこでも `getRateLimit()` は値が設定された `AnthropicRateLimit` に解決されます。

::: info
レスポンスヘッダーを読み取るため、ストリーミングパスは `Schedulers.boundedElastic()` ワーカー上で Anthropic SDK のブロッキングストリームを消費します。そのため、ストリーミング呼び出しはストリームの継続時間中ワーカースレッドを保持します。
:::

## ツール呼び出し {#_tool_calling}

`AnthropicChatModel` はツール呼び出しをサポートしています。Claude はツールの実行をリクエストできますが、ツール自体を実行することはありません。実行は Spring AI が処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します。[ツール呼び出し](../tools.md) を参照してください。自身でループを制御する低レベルな制御（例えば、ツール呼び出しと [プロンプトキャッシング](#_prompt_caching) を組み合わせる場合など）については、[ChatModel ツール呼び出し](../tools/chatmodel-tool-calling.md) を参照してください。

### ツール選択オプション {#_tool_choice_options}

Claude がどのツールを選択するかを `toolChoice` オプションで制御します。

```java
import com.anthropic.models.messages.ToolChoiceAny;
import com.anthropic.models.messages.ToolChoiceTool;
import com.anthropic.models.messages.ToolChoiceNone;

// 利用可能なツールのいずれかを Claude に強制的に使用させる
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceAny.builder().build())
    .toolCallbacks(...)
    .build();

// 特定のツールを Claude に強制的に使用させる
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceTool.builder().name("getCurrentWeather").build())
    .toolCallbacks(...)
    .build();

// ツールの使用を完全に禁止する
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDK は、一般的なツール選択のための便利な static ファクトリメソッドを提供しており、コードをより簡潔に記述できます。

- `ToolChoice.ofAuto(…)` の代わりに `ToolChoice.auto()` を使用できます。
- `ToolChoice.ofAny(…)` の代わりに `ToolChoice.any()` を使用できます。
- `ToolChoice.ofNone(…)` の代わりに `ToolChoice.none()` を使用できます。
:::

## ストリーミング {#_streaming}

Anthropic SDK モジュールは、同期レスポンスとストリーミングレスポンスの両方をサポートしています。ストリーミングを使用すると、Claude がレスポンスを生成するにつれて増分で返すことができます。

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getContent();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 拡張思考 (Extended Thinking) {#_extended_thinking}

Anthropic Claude モデルは、最終的な回答を提供する前に推論プロセスを表示できる「思考（thinking）」機能をサポートしています。これは、数学、論理、分析タスクなど、段階的な推論を必要とする複雑な質問に特に役立ちます。

::: info
**サポートされているモデル**

思考機能は、以下の Claude モデルでサポートされています。

- Claude 4 モデル（`claude-opus-4-20250514`、`claude-sonnet-4-20250514`）
- Claude 3.7 Sonnet（`claude-3-7-sonnet-20250219`）

**モデルの機能:**

- **Claude 3.7 Sonnet**: 完全な思考出力を返します。
- **Claude 4 モデル**: 要約された思考と強化されたツール統合をサポートします。

API リクエスト構造はサポートされているすべてのモデルで同一ですが、出力の動作は異なります。
:::

### 思考の設定 {#_thinking_configuration}

思考を有効にするには、思考バジェットを設定します。
`budgetTokens` は 1024 以上かつ `maxTokens` 未満である必要があります。

### 便利なビルダーメソッド {#_convenience_builder_methods}

`AnthropicChatOptions.Builder` は思考設定のための便利なメソッドを提供します。

```java
// 特定のトークンバジェットで思考を有効にする
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // バジェットは >= 1024 かつ < maxTokens である必要があります
    .build();

// 思考するかどうかを Claude に適応的に決定させる
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingAdaptive()
    .build();

// 思考を明示的に無効にする
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingDisabled()
    .build();
```

未加工の SDK `ThinkingConfigParam` を直接使用することもできます。

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 思考の表示設定 {#_thinking_display_setting}

デフォルトでは、完全な思考出力がレスポンスで返されます。トークンコストを削減するために、`display` パラメータでこれを制御できます。

- ***`SUMMARIZED`*** — Claude は完全な思考を行いますが、未加工の思考の連鎖（chain-of-thought）の代わりに凝縮された要約を返します。推論への洞察を提供しつつ、出力トークンを削減します。
- ***`OMITTED`*** — 思考は実行されますが、レスポンスからは完全に除外（redact）されます。暗号署名のみが返されます（マルチターンの継続性に必要）。出力トークンコストが最も低くなります。

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 要約表示で思考を有効化
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 省略表示で思考を有効化
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 要約表示で適応的思考を有効化
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
表示設定は最終的な回答の品質には影響しません。Claude は設定に関係なく同じ量の思考を実行します。レスポンスとして返される思考コンテンツの内容のみを制御します。
:::

### 非ストリーミングの例 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// レスポンスは単一のジェネレーションであり、そのメッセージにはコンテンツブロックが
// 順序通りに格納されています: ReasoningPart (思考または除外された思考), TextPart, ToolCallPart, ...
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 安全性のために除外された推論: テキストはなく、リプレイ用の不透明なペイロードのみ
            System.out.println("Redacted thinking");
        }
        else {
            // Claude の推論。署名は reasoning.payload().data() にあります
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 便利なビュー
System.out.println(message.getReasoning());  // ReasoningParts
System.out.println(message.getText());       // 結合された TextParts
```

### ストリーミングの例 {#_streaming_example}

ストリーミングモードでも思考は完全にサポートされています。
ストリーミングされた各チャンクには、それが属するコンテンツブロックのインデックスが付与された 1 つのパートが含まれます（`StreamingParts` を参照）。思考の差分（delta）は部分的な `ReasoningPart` として届き、署名はペイロードのみを含む部分的な `ReasoningPart` として届き、テキストの差分は部分的な `TextPart` として届きます。
除外された思考ブロックや、Spring AI がまだモデル化していないブロック（サーバーツールの使用やその結果など）は、ブロックが完了した時点で 1 つの完全なパートとして届きます。
ツールの使用は、そのブロックが開始されたときに通知され、各入力の差分がそれに続きます。これらはツール呼び出しではない部分的な `ToolCallPart` として扱われます（[ストリーミングツール呼び出し引数](../tools.md#streaming-tool-call-arguments) を参照）。
完全なツール呼び出しは、従来とまったく同様にレスポンスの最後のチャンクで届きます。
`MessageAggregator`（`ChatClient` およびアドバイザーによって使用される）は、これらのチャンクから順序付けられたパートを再構築します。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 思考の差分。これらのチャンクでは getText() は空です
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 回答の差分
            System.out.print(text.text());
        }
    }
});
```

ストリームの最後にある集約されたメッセージは、上記の非ストリーミングレスポンスと同じ構造になります。`getParts()` には、完全な `ReasoningPart`（テキストと署名）、`TextPart`、および任意の `ToolCallPart` がブロック順に格納されます。

::: info
1 つのリリース期間中、ストリーミングされたチャンクには旧バージョンのメタデータキーである `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`、思考の差分で `true`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`、思考の差分）、`signature`、`data` も含まれます。
これらは非推奨です。代わりにパートを読み取ってください。
:::

### レスポンス構造 {#_response_structure}

思考が有効な場合、レスポンスメッセージには以下のパートが含まれます。

| パート | ペイロード | 説明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()` に含まれる Claude の推論。ペイロードは変更せずにリプレイする必要がある暗号署名です。 |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | 安全性のために除外（redact）された推論。`AnthropicChatModel.PAYLOAD_REDACTED_THINKING` ペイロード種別によって識別されます。`text()` は `null` です。 |
| ***`TextPart`*** | *(なし)* | 回答テキスト。`getText()` 経由で結合して取得することも可能です。 |
| ***`ToolCallPart`*** | *(なし)* | ツール呼び出し。`getToolCalls()` 経由でも利用可能です。 |
| ***`UnknownPart`*** | *(なし)* | Spring AI がまだモデル化していないブロック（サーバーツールの使用、Web 検索やコード実行の結果、コンテナのアップロードなど）。生の JSON として保持されます。`pause_turn` で一時停止されたターンを続行したり、Web 検索結果の引用を維持したりするために、Anthropic にそのままリプレイされます。他のプロバイダーのパートはリプレイされません。 |

### ツール呼び出しを伴う思考 {#_thinking_with_tool_calls}

思考が有効で Claude がツールの呼び出しを決定した場合、そのレスポンスからの思考ブロックは自動的に保持され、ツール結果とともに後続のリクエストでリプレイされます。
リプレイから思考ブロックを省略してもリクエストは失敗しませんが、Anthropic は拡張思考を行わずに暗黙的に回答します。この場合、Spring AI は警告ログを出力します。

特別な設定は不要です。
自動管理ツールループ（`ToolCallingAdvisor` を伴う `ChatClient`）を使用している場合でも、`ToolCallingManager` を介して手動でループを制御している場合でも、Spring AI はリプレイを透過的に処理します。

## マルチモーダルサポート {#_multi_modal_support}

Anthropic SDK モジュールはマルチモーダル入力をサポートしており、プロンプト内でテキストと一緒に画像や PDF ドキュメントを送信できます。

### 画像入力 {#_image_input}

分析のために `Media` クラスを使用して画像を Claude に送信します。

```java
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

サポートされている画像フォーマット: PNG、JPEG、GIF、WebP。画像は以下のように提供できます。

- バイト配列（自動的に Base64 エンコードされます）
- HTTPS URL（API に直接渡されます）

### PDF ドキュメント入力 {#_pdf_document_input}

Claude が分析できるように PDF ドキュメントを送信します。

```java
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

### 複数のメディアアイテム {#_multiple_media_items}

1 つのメッセージに複数の画像やドキュメントを含めることができます。

```java
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

テキストが最初に送信され、その後にメディアがそれぞれ 1 つのコンテンツブロックとして送信されます。

### テキストとメディアのインターリーブ {#_interleaving_text_and_media}

テキストに対する各画像の位置を制御するには、パートからメッセージを構築します。
各 `MessagePart` は、パートが追加された順序で 1 つのコンテンツブロックになります。

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

ユーザーメッセージにプロンプトキャッシングが適用される場合、キャッシュブレークポイントは最後のテキストブロックに配置されます。

## 引用 (Citations) {#_citations}

Anthropic の [Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations) を使用すると、レスポンスを生成する際に提供されたドキュメントの特定の部分を Claude に参照させることができます。
プロンプトに引用ドキュメントが含まれている場合、Claude はソース資料を引用でき、引用メタデータ（文字範囲、ページ番号、またはコンテンツブロック）がレスポンスメタデータとして返されます。

引用は以下の向上に役立ちます。

- ***精度の検証***: ユーザーは Claude のレスポンスをソース資料と照らし合わせて検証できます
- ***透明性***: ドキュメントのどの部分がレスポンスに影響を与えたかを正確に確認できます
- ***コンプライアンス***: 規制対象の業界における情報源の帰属に関する要件を満たします
- ***信頼性***: 情報の出所を示すことで信頼を高めます

::: info
**サポートされているモデル**

引用は、Claude 3.7 Sonnet および Claude 4 モデル（Opus および Sonnet）でサポートされています。

**ドキュメントタイプ**

3 種類の引用ドキュメントがサポートされています。

- ***プレーンテキスト***: 文字レベルの引用を含むテキストコンテンツ
- ***PDF***: ページレベルの引用を含む PDF ドキュメント
- ***カスタムコンテンツ***: ブロックレベルの引用を含むユーザー定義のコンテンツブロック
:::

### 引用ドキュメントの作成 {#_creating_citation_documents}

引用可能なドキュメントを作成するには、`AnthropicCitationDocument` ビルダーを使用します。

#### プレーンテキストドキュメント {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

#### PDF ドキュメント {#_pdf_documents}

```java
// ファイルパスから作成
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// バイト配列から作成
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

#### カスタムコンテンツブロック {#_custom_content_blocks}

きめ細かい引用制御を行うには、カスタムコンテンツブロックを使用します。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

### リクエストでの引用の使用 {#_using_citations_in_requests}

チャットオプションに引用ドキュメントを含めます。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

#### 複数のドキュメント {#_multiple_documents}

Claude が参照できるように複数のドキュメントを提供できます。

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

### 引用ドキュメントのキャッシング {#_caching_citation_documents}

引用ドキュメントは最初のユーザーメッセージの一部として送信され、通常はサイズが大きくリクエスト間で同一であるため、[プロンプトキャッシング](#_prompt_caching) に最適です。
`NONE` または `TOOLS_ONLY` 以外のキャッシュ戦略がアクティブな場合、最後の引用ドキュメントブロックにキャッシュブレークポイントが配置されます。
このブレークポイントはリクエスト内のすべてのドキュメントを対象とし、後続のリクエストで同じドキュメントが送信された場合、Anthropic はそれらをキャッシュから読み取ります。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

ドキュメントのブレークポイントは `MessageType.SYSTEM` の TTL を使用し、リクエストごとに許可されている 4 つのキャッシュブレークポイントのうち 1 つを消費します。
`TOOLS_ONLY` ではドキュメントはキャッシュされません。ドキュメントブロックにブレークポイントを配置すると、それに先行するシステムプロンプトもキャッシュされてしまうためです。

マルチターンの会話では、ドキュメントは最初のユーザーメッセージにのみ添付されるため、会話が進んでもキャッシュされたプレフィックスは安定したままになります。

### 引用へのアクセス {#_accessing_citations}

引用はレスポンスメタデータとして返されます。

```java
ChatResponse response = chatModel.call(prompt);

// メタデータから引用を取得
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 任意: メタデータから引用数を直接取得
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 各引用を処理
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

### 引用の種類 {#_citation_types}

引用には、ドキュメントタイプに応じて異なる位置情報が含まれます。

#### 文字位置 (プレーンテキスト) {#_character_location_plain_text}

プレーンテキストドキュメントの場合、引用には文字インデックスが含まれます。

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

#### ページ位置 (PDF) {#_page_location_pdf}

PDF ドキュメントの場合、引用にはページ番号が含まれます。

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

#### コンテンツブロック位置 (カスタムコンテンツ) {#_content_block_location_custom_content}

カスタムコンテンツの場合、引用は特定のコンテンツブロックを参照します。

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

### 完全な例 {#_complete_example}

以下は、引用の使用方法を示す完全な例です。

```java
// 引用ドキュメントを作成
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// ドキュメントを指定してモデルを呼び出す
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// レスポンスを表示
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 引用を処理
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

### ベストプラクティス {#_best_practices}

1. ***わかりやすいタイトルを使用する***: ユーザーが引用内のソースを識別しやすいように、引用ドキュメントには意味のあるタイトルを付けてください。
2. ***null の引用をチェックする***: すべてのレスポンスに引用が含まれるとは限らないため、アクセスする前に必ず引用メタデータが存在することを確認してください。
3. ***ドキュメントのサイズを考慮する***: ドキュメントが大きいほどコンテキストは豊富になりますが、より多くの入力トークンを消費し、応答時間に影響を与える可能性があります。
4. ***複数のドキュメントを活用する***: 複数のソースにまたがる質問に回答する場合は、複数回呼び出すのではなく、1 回のリクエストですべての関連ドキュメントを提供してください。
5. ***適切なドキュメントタイプを使用する***: 単純なコンテンツにはプレーンテキスト、既存のドキュメントには PDF、引用の粒度をきめ細かく制御したい場合はカスタムコンテンツブロックを選択してください。

### 引用ドキュメントのオプション {#_citation_document_options}

#### Context フィールド {#_context_field}

引用はされないものの、Claude の理解をガイドするドキュメントに関するコンテキストをオプションで提供できます。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

#### 引用の制御 {#_controlling_citations}

デフォルトでは、すべてのドキュメントで引用が無効になっています（オプトイン動作）。
引用を有効にするには、明示的に `citationsEnabled(true)` を設定します。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // このドキュメントの引用を明示的に有効化
    .build();
```

背景となるコンテキストとして、引用なしのドキュメントを提供することもできます。

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled のデフォルトは false - Claude はこれを利用しますが引用はしません
    .build();
```

::: info
Anthropic では、リクエスト内のすべてのドキュメントで一貫した引用設定が必要です。
同じリクエスト内で、引用が有効なドキュメントと無効なドキュメントを混在させることはできません。
:::

## プロンプトキャッシング {#_prompt_caching}

Anthropic の [Prompt Caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) は、API 呼び出し間で繰り返されるコンテキストをキャッシュすることで、コストとレイテンシを削減します。Anthropic SDK モジュールは、設定可能な戦略、TTL、メッセージタイプごとの設定によるプロンプトキャッシングをサポートしています。

### キャッシング戦略 {#_caching_strategies}

`AnthropicCacheStrategy` を介して 5 つのキャッシング戦略を利用できます。

| 戦略 | 説明 |
| --- | --- |
| `NONE` | キャッシュなし（デフォルト）。キャッシュ制御ヘッダーは追加されません。 |
| `SYSTEM_ONLY` | システムメッセージの内容と引用ドキュメントをキャッシュします。最大 2 つのキャッシュブレークポイントを使用します。 |
| `TOOLS_ONLY` | ツール定義のみをキャッシュします。1 つのキャッシュブレークポイントを使用します。 |
| `SYSTEM_AND_TOOLS` | システムメッセージ、ツール定義、引用ドキュメントをキャッシュします。最大 3 つのキャッシュブレークポイントを使用します。 |
| `CONVERSATION_HISTORY` | システムメッセージ、ツール定義、引用ドキュメント、および会話メッセージをキャッシュします。最大 4 つのキャッシュブレークポイントを使用します。 |

::: info
Anthropic では、リクエストあたり最大 4 つのキャッシュブレークポイントが許可されています。この実装はブレークポイントの使用状況を追跡し、上限に達するとキャッシュ制御の追加を停止します。
:::

### 基本的な使用方法 {#_basic_usage_2}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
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

### キャッシュ設定オプション {#_cache_configuration_options}

`AnthropicCacheOptions` は、キャッシング動作のきめ細かい制御を提供します。

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1 時間の TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 最小 100 文字
    .multiBlockSystemCaching(true)                                          // ブロックごとのキャッシング
    .build();
```

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| `strategy` | 使用するキャッシング戦略。 | `NONE` |
| `messageTypeTtl` | メッセージタイプごとの TTL。利用可能な値: `FIVE_MINUTES`, `ONE_HOUR`。 | すべてのタイプで `FIVE_MINUTES` |
| `messageTypeMinContentLength` | メッセージタイプをキャッシュする前に必要な最小コンテンツ長。 | `1` |
| `contentLengthFunction` | コンテンツ長を計算するカスタム関数（例: トークンカウント）。 | `String::length` |
| `multiBlockSystemCaching` | `true` の場合、各システムメッセージは個別のキャッシュ可能なブロックになります。キャッシュ制御は最後から 2 番目のブロックに適用されます（静的プレフィックスパターン）。`false` の場合、すべてのシステムメッセージは 1 つのブロックに結合されます。 | `false` |
| `cacheToolResults` | `true` の場合、リクエストの最後のツール結果メッセージにキャッシュブレークポイントが配置され、ツール呼び出しラウンド間でツールの出力がキャッシュされます。`CONVERSATION_HISTORY` で有効になります。 | `false` |

### ツール結果のキャッシング {#_caching_tool_results}

ターンによってツール呼び出しがトリガーされると、ラウンドごとにアシスタントの `tool_use` メッセージとユーザーの `tool_result` メッセージが追加され、増加する履歴がラウンドごとに Anthropic に送り返されます。デフォルトでは `CONVERSATION_HISTORY` のブレークポイントは最後のユーザーメッセージに配置されるため、その後に追加されるツール結果はすべてのブレークポイントから外れ、各ラウンドでキャッシュされていない入力として課金されます。これは、ツールの出力が大きい場合に無駄になります。

`cacheToolResults` を有効にすると、リクエストの最後のツール結果ブロックにブレークポイントが配置されます。次のラウンドでは、Anthropic は前回のラウンドのツール結果を再処理する代わりにキャッシュから読み取ります。

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

ブレークポイントはラウンドごとに最新のツール結果に移動するため、前回のラウンドのツール出力はキャッシュから読み取られ、最新のものはキャッシュに書き込まれます。これにより追加で 1 つのキャッシュブレークポイントが消費されますが（Anthropic ではリクエストあたり最大 4 つまで許可）、`CONVERSATION_HISTORY` の下でツール、システム、および最後のユーザー用のブレークポイントの余地が残ります。
引用ドキュメントも存在する場合、5 つのブレークポイントが 4 つのスロットを競合することになり、ツール定義のブレークポイントが削除されます。
ツール定義はリクエスト内でシステムプロンプトの前に配置され、システムのブレークポイントによってカバーされるため、これはキャッシングに影響しません。TTL と最小コンテンツ長は、`messageTypeTtl(MessageType.TOOL, …)` および `messageTypeMinContentLength(MessageType.TOOL, …)` を介して設定可能です。

### マルチブロックシステムキャッシング {#_multi_block_system_caching}

静的なシステムプロンプトと動的な指示の両方がある場合は、マルチブロックシステムキャッシングを使用して静的な部分のみをキャッシュします。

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
            .model("claude-sonnet-4-20250514")
            .cacheOptions(cacheOptions)
            .build()));
```

### Spring Boot 設定 {#_spring_boot_configuration}

`application.properties` または `application.yml` を介してプロンプトキャッシングを設定します。

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

### キャッシュトークン使用量へのアクセス {#_accessing_cache_token_usage}

ネイティブ SDK の `Usage` オブジェクトを通じてキャッシュトークンのメトリクスを利用できます。

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

最初のリクエストでは、`cacheCreationInputTokens` がゼロ以外の値になります（キャッシュに書き込まれたトークン）。同じキャッシュされたプレフィックスを持つ後続のリクエストでは、`cacheReadInputTokens` がゼロ以外の値になります（削減されたコストでキャッシュから読み取られたトークン）。

### 会話履歴のキャッシング {#_conversation_history_caching}

`CONVERSATION_HISTORY` 戦略は、システムメッセージ、ツール定義、最後のユーザーメッセージを含む会話コンテキスト全体をキャッシュします。これは、増え続けるコンテキストがリクエストごとに再処理されてしまうようなマルチターンの会話で役立ちます。

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .cacheOptions(cacheOptions)
    .build();

// 1 ターン目
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 2 ターン目 - 前回のコンテキストがキャッシュされている
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```

## 構造化出力 {#_structured_output}

構造化出力は、JSON スキーマに準拠したレスポンスを生成するよう Claude を制約します。Anthropic SDK モジュールは、レスポンスの品質と速度を調整するための Anthropic の Effort（労力）制御もサポートしています。

::: info
**モデル要件**

構造化出力と Effort 制御には `claude-sonnet-4-6` 以降が必要です。`claude-sonnet-4-20250514` などの古いモデルはこれらの機能をサポートしていません。

**スキーマ要件**

JSON スキーマ出力を使用する場合、Anthropic はスキーマ内のすべてのオブジェクトタイプに対して `"additionalProperties": false` を要求します。
:::

### JSON スキーマ出力 {#_json_schema_output}

`outputSchema` の便利なメソッドを使用して、特定の JSON スキーマに Claude のレスポンスを制約します。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "capital": {"type": "string"},
                "population": {"type": "integer"}
            },
            "required": ["name", "capital"],
            "additionalProperties": false
        }
        """)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
// レスポンステキストはスキーマに準拠した有効な JSON になります
```

### Effort（労力）制御 {#_effort_control}

Claude がレスポンスに費やす計算量を制御します。Effort が低いほど高速で安価なレスポンスになり、Effort が高いほど徹底した推論が行われます。

| Effort レベル | 説明 |
| --- | --- |
| `LOW` | 最小限の推論による、高速かつ簡潔なレスポンス |
| `MEDIUM` | 速度と徹底性のバランスの取れたトレードオフ |
| `HIGH` | より徹底した推論と詳細なレスポンス |
| `MAX` | 可能な限り最も徹底したレスポンスのための最大計算量 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### スキーマと Effort の組み合わせ {#_combined_schema_and_effort}

JSON スキーマ出力と Effort 制御を組み合わせることができます。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "answer": {"type": "integer"},
                "explanation": {"type": "string"}
            },
            "required": ["answer", "explanation"],
            "additionalProperties": false
        }
        """)
    .effort(OutputConfig.Effort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("What is 15 * 23? Show your reasoning.", options));
```

### OutputConfig の直接使用 {#_direct_outputconfig}

完全な制御を行うには、SDK の `OutputConfig` を直接使用します。

```java
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.JsonOutputFormat;
import com.anthropic.core.JsonValue;

var outputConfig = OutputConfig.builder()
    .effort(OutputConfig.Effort.HIGH)
    .format(JsonOutputFormat.builder()
        .schema(JsonOutputFormat.Schema.builder()
            .putAdditionalProperty("type", JsonValue.from("object"))
            .putAdditionalProperty("properties", JsonValue.from(Map.of(
                "name", Map.of("type", "string"))))
            .putAdditionalProperty("additionalProperties", JsonValue.from(false))
            .build())
        .build())
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputConfig(outputConfig)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
```

### StructuredOutputChatOptions インターフェース {#_structuredoutputchatoptions_interface}

`AnthropicChatOptions` は `StructuredOutputChatOptions` インターフェースを実装しており、ポータブルな `getOutputSchema()` メソッドを提供します。これにより、構造化出力を Spring AI の汎用的な構造化出力インフラストラクチャと連携させることができます。

## サービスティア (Service Tier) {#_service_tier}

Anthropic は、API リクエストのキャパシティルーティングを制御するさまざまな [サービスティア](https://docs.claude.com/en/api/service-tiers) を提供しています。利用可能な場合は優先キャパシティ（低レイテンシ）を日和見的に利用するために `AnthropicServiceTier.AUTO` を使用し、常に標準キャパシティを利用するために `STANDARD_ONLY` を使用できます。

Spring Boot プロパティ経由の場合:

```properties
spring.ai.anthropic.chat.service-tier=auto
```

またはリクエストごとにプログラムで設定する場合:

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## リクエストごとの HTTP ヘッダー {#_per_request_http_headers}

Anthropic SDK モジュールは、個々の API 呼び出しに挿入されるリクエストごとの HTTP ヘッダーをサポートしています。これは `customHeaders`（すべてのリクエストに対してクライアントレベルで設定される）とは異なります。

リクエストごとのヘッダーは、以下の場合に役立ちます。

- ***リクエストの追跡***: リクエストごとに相関 ID やトレースヘッダーを追加する
- ***ベータ API へのアクセス***: 特定のリクエストにベータ機能ヘッダーを含める
- ***ルーティング***: ロードバランシング用のルーティングヘッダーや優先度ヘッダーを追加する

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info
`httpHeaders` はリクエストごとであり、`MessageCreateParams.putAdditionalHeader()` を介して設定されます。他のリクエストには影響しません。すべてのリクエストに適用する必要があるヘッダーには、代わりに `customHeaders` を使用してください。
:::

## サンプルコントローラー {#_sample_controller}

テキスト生成にチャットモデルを使用するシンプルな `@RestController` クラスの例を以下に示します。

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .apiKey(System.getenv("ANTHROPIC_API_KEY"))
            .build();
        this.chatModel = AnthropicChatModel.builder()
            .options(options)
            .build();
    }

    @GetMapping("/ai/generate")
    public Map<String, String> generate(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
    public Flux<ChatResponse> generateStream(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 生のレスポンスへのアクセス {#_accessing_the_raw_response}

完全な Anthropic SDK の `Message` オブジェクトは、レスポンスメタデータの `"anthropic-response"` キーの下で利用可能です。これにより、Spring AI の抽象化によって明示的にマップされていないフィールドへのアクセスが可能になります。

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// ネイティブ SDK フィールドへのアクセス
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // キャッシュトークンの詳細を含む Usage
```

::: info
生のレスポンスは同期呼び出しでのみ利用可能です。ストリーミングレスポンスには含まれません。
:::

## Skills {#_skills}

Anthropic の [Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) は、ドキュメント生成のための特化した事前パッケージ化された機能によって Claude の機能を拡張します。
Skills を使用することで、Claude はこれらのドキュメントに何が含まれるかを単に説明するだけでなく、ダウンロード可能な実際のファイル（Excel スプレッドシート、PowerPoint プレゼンテーション、Word ドキュメント、PDF）を作成できるようになります。

::: info
**サポートされているモデル**

Skills は、Claude Sonnet 4、Claude Sonnet 4.5、Claude Opus 4、およびそれ以降のモデルでサポートされています。

**要件**

- Skills にはコード実行機能が必要です（Skills が設定されている場合、Spring AI によって自動的に有効化されます）
- 1 リクエストあたり最大 8 つのスキル
- 生成されたファイルは、Files API を介して 24 時間ダウンロード可能です
:::

### 組み込みの Anthropic Skills {#_pre_built_anthropic_skills}

Spring AI は、`AnthropicSkill` 列挙型を介して Anthropic の組み込みスキルへの型安全なアクセスを提供します。

| スキル | 説明 | 生成されるファイルタイプ |
| --- | --- | --- |
| `XLSX` | Excel スプレッドシートの生成および操作 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPoint プレゼンテーションの作成 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Word ドキュメントの生成 | `.docx` (Microsoft Word) |
| `PDF` | PDF ドキュメントの作成 | `.pdf` (Portable Document Format) |

### 基本的な使用方法 {#_basic_usage_3}

`AnthropicChatOptions` にスキルを追加することで有効化します。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create an Excel spreadsheet with Q1 2025 sales data. " +
        "Include columns for Month, Revenue, and Expenses with 3 rows of sample data.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skill(AnthropicSkill.XLSX)
            .build()
    )
);

// Claude は実際の Excel ファイルを生成します
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 出力: "I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 複数のスキル {#_multiple_skills}

1 つのリクエストで複数のスキル（最大 8 つ）を有効にできます。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create a sales report with both an Excel file containing the raw data " +
        "and a PowerPoint presentation summarizing the key findings.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(8192)
            .skill(AnthropicSkill.XLSX)
            .skill(AnthropicSkill.PPTX)
            .build()
    )
);
```

### 高度な設定のための AnthropicSkillContainer の使用 {#_using_anthropicskillcontainer_for_advanced_configuration}

スキルのタイプとバージョンをより詳細に制御するには、`AnthropicSkillContainer` を直接使用します。

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 特定のバージョン
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the quarterly report",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skillContainer(container)
            .build()
    )
);
```

### 生成されたファイルのダウンロード {#_downloading_generated_files}

Claude が Skills を使用してファイルを生成すると、レスポンスには Files API を介して実際のファイルをダウンロードするために使用できるファイル ID が含まれます。
Spring AI は、ファイル ID の抽出とファイルのダウンロードを行うための `AnthropicSkillsResponseHelper` ユーティリティクラスを提供しています。

#### ファイル ID の抽出 {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// レスポンスからすべてのファイル ID を抽出
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### すべてのファイルのダウンロード {#_downloading_all_files}

`AnthropicSkillsResponseHelper` は、生成されたすべてのファイルを一度にダウンロードするための便利なメソッドを提供します。
これには `AnthropicClient` インスタンス（チャットモデルの作成に使用されたものと同じもの）が必要です。

```java
import com.anthropic.client.AnthropicClient;

@Autowired
private AnthropicClient anthropicClient;

// すべてのファイルをターゲットディレクトリにダウンロード
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### コンテナ ID の抽出 {#_extracting_container_id}

Skills を使用したマルチターン会話の場合、再利用のためにコンテナ ID を抽出できます。

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 完全な例 {#_complete_example_2}

以下は、ファイルのダウンロードを伴う Skills の使用方法を示す完全な例です。

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;
    private final AnthropicClient anthropicClient;

    public DocumentGenerationService(AnthropicChatModel chatModel,
                                     AnthropicClient anthropicClient) {
        this.chatModel = chatModel;
        this.anthropicClient = anthropicClient;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // Skills を使用して Excel レポートを生成
        ChatResponse response = chatModel.call(
            new Prompt(
                "Create an Excel spreadsheet with " + quarter + " sales data. " +
                "Include Month, Revenue, Expenses, and Profit columns.",
                AnthropicChatOptions.builder()
                    .model(Model.CLAUDE_SONNET_4_5)
                    .maxTokens(4096)
                    .skill(AnthropicSkill.XLSX)
                    .build()
            )
        );

        // レスポンスからファイル ID を抽出
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 生成されたすべてのファイルをダウンロード
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, anthropicClient, outputDir);

        return savedFiles.get(0);
    }
}
```

### ベストプラクティス {#_best_practices_2}

1. ***適切なモデルを使用する***: Skills は Claude Sonnet 4 以降のモデルで最適に動作します。サポートされているモデルを使用していることを確認してください。
2. ***十分な max tokens を設定する***: ドキュメント生成には大量のトークンが必要になる場合があります。複雑なドキュメントの場合は、`maxTokens(4096)` 以上を使用してください。
3. ***プロンプトで具体的に指定する***: ドキュメントの構造、内容、フォーマットについて、明確で詳細な指示を提供してください。
4. ***ファイルのダウンロードを速やかに処理する***: 生成されたファイルの有効期限は 24 時間です。生成後は速やかにファイルをダウンロードしてください。
5. ***ファイル ID を確認する***: ダウンロードを試みる前に、ファイル ID が返されていることを必ず確認してください。プロンプトによっては、ファイルが生成されずにテキストレスポンスになる場合があります。
6. ***防御的なエラー処理を行う***: ネットワークの問題や期限切れのファイルに適切に対処できるよう、ファイル操作を try-catch ブロックで囲んでください。

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude はファイルを生成する代わりにテキストで応答した可能性があります
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, anthropicClient, targetDir);
    // ファイルを処理...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

## Web 検索 {#_web_search}

Anthropic の [Web 検索](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search) ツールを使用すると、Claude は会話中に Web を検索し、その結果を使用して引用付きのレスポンスを生成できます。

::: info
- Web 検索は組み込みのサーバーサイドツールであり、外部のツールコールバックは必要ありません
- Web 検索の結果には、URL を含む引用が自動的に含まれます
- 同じリクエスト内で、Web 検索を他のツール（関数呼び出し、コード実行、スキル）と組み合わせることができます
:::

### 基本的な使用方法 {#_basic_usage_4}

チャットオプションに `AnthropicWebSearchTool` を追加して Web 検索を有効にします。

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 設定オプション {#_configuration_options}

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| maxUses | リクエストごとに Claude が実行できる Web 検索の最大回数 | - |
| allowedDomains | 検索結果をこれらのドメインのみに制限 | - |
| blockedDomains | 検索結果からこれらのドメインを除外 | - |
| userLocation | 結果をローカライズするためのおおよそのユーザー位置情報（都市、国、地域、タイムゾーン） | - |

### ドメインフィルタリング {#_domain_filtering}

検索結果から特定のドメインを制限または除外します。

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### ユーザー位置情報 {#_user_location}

検索結果をローカライズするためにおおよその位置情報を提供します。

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### Web 検索結果へのアクセス {#_accessing_web_search_results}

Web 検索結果と引用は、レスポンスメタデータから利用できます。

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// Web 検索結果を取得
@SuppressWarnings("unchecked")
List<AnthropicWebSearchResult> results =
    (List<AnthropicWebSearchResult>) response.getMetadata().get("web-search-results");

if (results != null) {
    for (AnthropicWebSearchResult result : results) {
        System.out.println("Title: " + result.title());
        System.out.println("URL: " + result.url());
        System.out.println("Page age: " + result.pageAge());
    }
}

// Web 検索の引用を取得
@SuppressWarnings("unchecked")
List<Citation> citations =
    (List<Citation>) response.getMetadata().get("citations");

if (citations != null) {
    for (Citation citation : citations) {
        if (citation.getType() == Citation.LocationType.WEB_SEARCH_RESULT_LOCATION) {
            System.out.println("Source: " + citation.getUrl());
            System.out.println("Title: " + citation.getDocumentTitle());
            System.out.println("Cited text: " + citation.getCitedText());
        }
    }
}
```

### Spring Boot 設定 {#_spring_boot_configuration_2}

`application.properties` または `application.yml` を介して Web 検索を設定します。

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```

## オブザーバビリティ {#_observability}

Spring AI は、Anthropic の呼び出しごとに 2 つのレイヤーで Micrometer の Observation を発行します。

- ***チャットモデルレイヤー:*** `gen_ai.client.operation` Observation は、`AnthropicChatModel.call(…)` または `.stream(…)` へのすべての呼び出しをラップし、リクエストパラメータ、レスポンスメタデータ、トークン使用量を伝達します。タグとメトリクスの完全なセットについては、[オブザーバビリティリファレンス](../../observability/index.md) を参照してください。
- ***HTTP レイヤー:*** `okhttp.requests` Observation は、Anthropic API へのすべての HTTP 試行をラップし、HTTP メソッド、URI、ステータスコード、例外タグを伝達します。また、各リクエストはワイヤ上で下流のサービス（AI ゲートウェイ、OpenAI 互換の推論サーバー、プロキシ）に `traceparent` を伝播します。

`call(…)` と `stream(…)` の両方において、`okhttp.requests` Observation は `gen_ai.client.operation` Observation の下にネストされるため、Anthropic に送信される `traceparent` は呼び出し元のトレースを保持します。
唯一の例外は、`AnthropicChatModel.builder().anthropicClientAsync(…)` で設定された独自の非同期クライアントを使用したストリーミングです。Spring AI はそのクライアントを引き続き使用しますが、その HTTP Observation はチャットモデルの Observation の下にネストされません。

Anthropic Java SDK も独自の OpenTelemetry スパンを発行できます。
上記の Observation がすでにすべてのリクエストをカバーしているため、Spring AI は自身が構築するクライアントではそれらを無効にします。
自身で構築して `AnthropicChatModel.builder()` に渡したクライアントは、設定した SDK トレース設定をそのまま維持します。

`spring-boot-starter-actuator` とトレースブリッジ（`micrometer-tracing-bridge-otel` または `micrometer-tracing-bridge-brave`）を備えた Spring Boot アプリケーションでは、両方のレイヤーが自動的にワイヤリングされるため、オプトインは不要です。
非 Boot アプリケーションの場合は、`ObservationRegistry` を `AnthropicChatModel.builder()` に渡します。

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic サーバーサイドスパン {#_anthropic_server_side_spans}

Claude API は、リクエストごとに `anthropic.messages.create` などの独自のスパンをオブザーバビリティプラットフォームにエクスポートすることもできます。
Spring AI はすべてのリクエストで `traceparent` ヘッダーを送信するため、これらのスパンはそのリクエストの `okhttp.requests` スパンの下で、アプリケーションのトレースに結合されます。
これにはコードや Spring AI の設定は必要なく、Anthropic 側で設定します。

1. Claude Console で、組織の管理者がテレメトリ送信先（オブザーバビリティプラットフォームの OTLP/HTTP エンドポイントとその認証情報）を追加します。
   この送信先は、アプリケーションが使用する API キーのワークスペースをカバーしている必要があります。
   手順については、[Use OpenTelemetry with the Claude API](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api) を参照してください。
2. アプリケーションのトレースを同じオブザーバビリティプラットフォームにエクスポートして、双方が 1 つのトレースとして表示できるようにします。
3. Anthropic のスパンを検索するには、`service.name` = `claude-platform` でフィルタリングします。

注意点:

- Claude API は `traceparent` のサンプリングフラグに従います。アプリケーションがリクエストをサンプリングしない場合、API もそのリクエストのスパンを発行しません。
  Spring Boot はデフォルトでリクエストの 10% をサンプリングしますが、これは `management.tracing.sampling.probability` で変更できます。
- Claude API は W3C `traceparent` ヘッダーのみを読み取ります。これは Spring Boot のデフォルトです。
  B3 伝播を使用している場合は、`management.tracing.propagation.type=w3c,b3` などのように W3C も追加してください。
- AWS 上の Claude Platform はまだ `traceparent` を読み取らないため、送信されたリクエストのスパンは常に独自のトレースを開始します。

### コネクションプールメトリクス (オプトイン) {#_connection_pool_metrics_opt_in}

Spring AI は、OkHttp コネクションプールのゲージ（`state=active|idle` および `client.kind=sync|async` を持つ `okhttp.pool.connection.count`）を追加でアプリケーションの `MeterRegistry` にバインドできます。
これらは二次的なテレメトリであり、キャパシティチューニングには役立ちますが、トレースやリクエストごとのレイテンシには不要であるため、デフォルトでは無効になっています。

Spring Boot アプリケーションでこれらを有効にするには:

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

非 Boot アプリケーションの場合は、ビルダーに直接 `MeterRegistry` を渡します。レジストリが提供されると常にゲージがバインドされます。

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP ディスパッチャー Executor (高度) {#_http_dispatcher_executor_advanced}

デフォルトでは、Spring AI は OkHttp ディスパッチャーの Executor（SDK の標準動作を再現する、プラットフォームスレッドの無制限プール）を管理します。
HTTP の同時実行性が高いワークロードの場合や、Java 21+ の仮想スレッド（Virtual Threads）を活用したい場合は、独自の `ExecutorService` を指定できます。

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同じ Executor が同期クライアントと非同期クライアントの両方をバックアップします。
独自の Executor を提供する場合、そのライフサイクルはユーザー自身が管理します（Spring AI がその Executor に対して `shutdown()` を呼び出すことはありません）。
省略した場合、内部 Executor が自動的に作成され、クリーンアップされます。

## ロギング {#_logging}

環境変数を設定して SDK のロギングを有効にします。

```bash
export ANTHROPIC_LOG=debug
```

## 制限事項 {#_limitations}

以下の機能はまだサポートされていません。

- Amazon Bedrock バックエンド
- Google Vertex AI バックエンド

これらの機能は将来のリリースで予定されています。

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `anthropic-java` SDK を使用しており、その HTTP トランスポートを `SpringAiAnthropicHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
基盤となる `OkHttpClient` が作成される前に、1 つ以上の `AnthropicHttpClientBuilderCustomizer` Bean を公開することで、そのビルダーをインターセプトできます。

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

典型的なユースケースには以下が含まれます。

- OkHttp の `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギング）
- ディスパッチャー `ExecutorService` の交換（例: 仮想スレッドを介して非同期 I/O をルーティングするため）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、またはコネクションプールサイズの構成

アプリケーションコンテキストに複数のカスタマイザー Bean が存在する場合、それらは Spring AI 自身のデフォルトの後に `@Order` / `@Priority` の順序で適用されるため、ユーザーコードの設定が優先されます。

::: info
各カスタマイザーは、`AnthropicChatModel` ごとに **2 回** 呼び出されます。モデルをバックアップする同期クライアント用と非同期クライアント用にそれぞれ 1 回ずつです。
実装はべき等（すなわち、複数回呼び出しても安全）である必要があります。
:::

`AnthropicChatModel.Builder` を介して手動でモデルをワイヤリングする場合にも、同じフックが利用可能です。
その場合、カスタマイザーは登録順に適用されます。Spring の Bean コンテナの外部では `@Order` アノテーションは効果がありません。

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## その他のリソース {#_additional_resources}

- [公式 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API ドキュメント](https://docs.anthropic.com/)
- [Claude モデル一覧](https://docs.anthropic.com/en/docs/about-claude/models)