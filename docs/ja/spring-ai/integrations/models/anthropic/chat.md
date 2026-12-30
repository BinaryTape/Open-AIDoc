# Anthropic Chat

Spring AIは公式の [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java) を通じてAnthropicのClaudeモデルをサポートしており、AnthropicのAPI経由でClaudeへのアクセスを提供します。

## 前提条件 {#_prerequisites}

[Anthropic Console](https://console.anthropic.com/) でアカウントを作成し、[API Keysページ](https://console.anthropic.com/settings/keys) でAPIキーを生成します。

### リポジトリとBOMの追加 {#_add_repositories_and_bom}

Spring AIのアーティファクトはMaven CentralおよびSpringスナップショットリポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AIはプロジェクト全体で一貫したバージョンのSpring AIが使用されるようにBOM（部品表: bill of materials）を提供しています。
ビルドシステムにSpring AI BOMを追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring Bootの自動構成は `spring-ai-starter-model-anthropic` スターター経由で利用できます。

**Maven**

プロジェクトのMaven `pom.xml` ファイルに以下を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

またはGradleの `build.gradle` ビルドファイルに追加します:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 設定プロパティ {#_configuration_properties}

Anthropicへの接続およびチャットオプションを設定するには、`spring.ai.anthropic.*` プロパティを使用します:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic APIキー | - |
| `spring.ai.anthropic.base-url` | APIベースURL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 起動時に共有HTTPクライアントに組み込まれる構築時のデフォルトタイムアウト。`ChatClient` に設定された `AnthropicChatOptions.timeout()` またはリクエストごとのプロンプトオプション経由で呼び出しごとにオーバーライド可能。 | `60s` |
| `spring.ai.anthropic.max-retries` | 失敗したリクエストの最大リトライ回数 | `2` |
| `spring.ai.anthropic.custom-headers.*` | すべてのAnthropicクライアントリクエストに追加するカスタムHTTPヘッダー | - |
| `spring.ai.anthropic.chat.model` | モデル名 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 最大トークン数 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 非推奨であり、`WARN` ログととも無視されます。このプロパティを削除してください。 | - |
| `spring.ai.anthropic.chat.top-p` | 非推奨であり、`WARN` ログととも無視されます。このプロパティを削除してください。 | - |
| `spring.ai.anthropic.chat.top-k` | 非推奨であり、`WARN` ログととも無視されます。このプロパティを削除してください。 | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 使用するキャッシュ戦略 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 各システムメッセージに個別のブロックを使用するかどうか | `false` |
| `spring.ai.anthropic.chat.http-headers` | 個別のAPI呼び出しに渡すリクエストごとのHTTPヘッダー。 | - |
| `spring.ai.anthropic.chat.inference-geo` | リクエストが処理される地理的リージョン（`us` または `eu`） | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | リクエストあたりの最大ウェブ検索回数 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 検索結果を制限するドメインのカンマ区切りリスト | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 検索結果から除外するドメインのカンマ区切りリスト | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 検索結果をローカライズするための都市 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2国コード | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | リージョンまたは州 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANAタイムゾーン識別子 | - |
| `spring.ai.anthropic.chat.service-tier` | キャパシティルーティング: `auto`（利用可能な場合は優先キャパシティを使用）または `standard_only`（常に標準）。[Service Tiers](https://docs.claude.com/en/api/service-tiers) を参照。 | - |

## 手動構成 {#_manual_configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java) は `ChatModel` インターフェースを実装しており、公式のAnthropic Java SDKを使用してClaudeに接続します。

**Maven**

プロジェクトのMaven `pom.xml` ファイルに `spring-ai-anthropic` 依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-anthropic</artifactId>
</dependency>
```

**Gradle**

またはGradleの `build.gradle` ビルドファイルに追加します:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 認証 {#_authentication}

プログラムから、または環境変数を介してAPIキーを設定します:

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

または環境変数を設定し、SDKに自動検出させます:

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// APIキーはANTHROPIC_API_KEY環境変数から検出されます
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .maxTokens(1024)
        .build())
    .build();
```

### 基本的な使用法 {#_basic_usage}

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスを使用
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

## ランタイムオプション {#chat-options}

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) クラスは、使用するモデル、最大トークン数、停止シーケンスなどのモデル設定を提供します。

起動時に、`AnthropicChatModel.builder().options(options).build()` を使用してデフォルトオプションを設定します。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトのモデルと最大トークン数をオーバーライドする場合:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(2048)
        .build()
    ));
```

### チャットオプション {#_chat_options}

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| model | 使用するClaudeモデルの名前。モデルには `claude-opus-5-5`、`claude-sonnet-5-5`、`claude-haiku-5-5`、`claude-sonnet-4-6`、`claude-haiku-4-5` などがあります。[Claude Models](https://docs.anthropic.com/en/docs/about-claude/models) を参照してください。 | `claude-haiku-4-5` |
| maxTokens | レスポンスで生成する最大トークン数。 | 4096 |
| temperature | 非推奨であり、`WARN` ログとともに無視されます。このオプションを削除してください。 | - |
| topP | 非推奨であり、`WARN` ログとともに無視されます。このオプションを削除してください。 | - |
| topK | 非推奨であり、`WARN` ログとともに無視されます。このオプションを削除してください。 | - |
| stopSequences | モデルに生成を停止させるカスタムシーケンス。 | - |
| apiKey | 認証用のAPIキー。設定されていない場合は `ANTHROPIC_API_KEY` 環境変数から自動検出されます。 | - |
| baseUrl | Anthropic APIのベースURL。 | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 呼び出しごとのタイムアウトのオーバーライド。`ChatClient.Builder.defaultOptions()` またはリクエストごとの `ChatClient.prompt().options(…)` 経由で設定した場合、その呼び出しのみを制限し、`spring.ai.anthropic.timeout` の構築時デフォルト値をオーバーライドします。 | 60秒 |
| maxRetries | 失敗したリクエストの最大リトライ試行回数。 | 2 |
| proxy | HTTPクライアントのプロキシ設定。 | - |
| customHeaders | すべてのリクエストに含めるカスタムHTTPヘッダー（クライアントレベル）。 | - |
| httpHeaders | リクエストごとのHTTPヘッダー。これらは `MessageCreateParams.putAdditionalHeader()` 経由で個々のAPI呼び出しに追加されます。リクエストレベルの追跡、ベータAPIヘッダー、またはルーティングに役立ちます。 | - |
| cacheOptions | プロンプトキャッシュの動作を設定するオプション。キャッシュ戦略、マルチブロックキャッシュ、TTL、コンテンツ長の要件が含まれます。 | - |
| thinking | 思考（Thinking）の設定。便利なビルダーである `thinkingEnabled(budgetTokens)`、`thinkingEnabled(budgetTokens, display)`、`thinkingAdaptive()`、`thinkingAdaptive(display)`、または `thinkingDisabled()` を使用するか、未加工の `ThinkingConfigParam` を渡します。`display` パラメーターは、レスポンス内で思考コンテンツがどのように表示されるかを制御します: `SUMMARIZED`（要約されたサマリー）または `OMITTED`（編集されて削除され、署名のみ）。 | - |
| outputConfig | 構造化出力（JSONスキーマ）と労力制御（effort control）のための出力設定。完全な制御には `outputConfig(OutputConfig)` を使用するか、便利なメソッド `outputSchema(String)` および `effort(OutputConfig.Effort)` を使用します。`claude-sonnet-4-6` 以降が必要です。 | - |
| inferenceGeo | リクエストが処理される地理的リージョンを制御します。サポートされている値: `us`、`eu`。データレジデンシーのコンプライアンスに使用されます。`spring.ai.anthropic.chat.inference-geo` 経由で設定可能です。 | - |
| serviceTier | リクエストのキャパシティルーティングを制御します。優先キャパシティを適宜使用するには `AnthropicServiceTier.AUTO` を使用し、常に標準キャパシティを使用するには `STANDARD_ONLY` を使用します。[Service Tiers](https://docs.claude.com/en/api/service-tiers) を参照してください。 | - |

### ツール呼び出しオプション {#_tool_calling_options}

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| toolChoice | モデルによってどのツールが呼び出されるか（呼び出される場合）を制御します。`ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、または `ToolChoiceNone` を使用します。 | AUTO |
| toolCallbacks | モデルに登録するツールコールバックのリスト。 | - |
| disableParallelToolUse | trueの場合、モデルはレスポンスごとに最大1つのツールを使用します。 | false |

::: tip
モデル固有の [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## レート制限メタデータ {#_rate_limit_metadata}

Anthropic APIは、現在のリクエストおよびトークンのバジェットと各ウィンドウがリセットされるタイミングを報告する[レート制限ヘッダー](https://docs.anthropic.com/en/api/rate-limits#response-headers)をすべてのレスポンスに含めています。
Spring AIは、標準の `ChatResponseMetadata#getRateLimit()` アクセサーを介してこのデータを公開し、レスポンスヘッダーから値が設定された `AnthropicRateLimit` を返します。

ポータブルな `RateLimit` インターフェースは、リクエストとトークンのファミリを公開します:

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 全体的なリクエスト上限
rateLimit.getRequestsRemaining();  // 現在のウィンドウで残っているリクエスト数
rateLimit.getRequestsReset();      // リクエストウィンドウがリセットされるまでの時間

rateLimit.getTokensLimit();        // 全体的なトークン上限
rateLimit.getTokensRemaining();    // 現在のウィンドウで残っているトークン数
rateLimit.getTokensReset();        // トークンウィンドウがリセットされるまでの時間
```

Anthropicはまた、入力トークンと出力トークンの個別のバケットを報告します。
これらは具象型 `AnthropicRateLimit` によって公開されます:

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

特定のレスポンスでAnthropicがレート制限ヘッダーを返さない場合、`getRateLimit()` は他のSpring AIプロバイダーで使用されている規則に合わせて、代わりに `EmptyRateLimit` インスタンスを返します。

レート制限メタデータは、同期パスである `call(Prompt)` とストリーミングパスである `stream(Prompt)` の両方で設定されます。
ストリーミングレスポンスの場合、ヘッダーはストリーム開始時に一度読み取られ、最終的な使用量を保持するレスポンスチャンクにアタッチされるため、そこでの `getRateLimit()` は値が設定された `AnthropicRateLimit` に解決されます。

::: info
レスポンスヘッダーを読み取るため、ストリーミングパスは `Schedulers.boundedElastic()` ワーカー上でAnthropic SDKのブロッキングストリームを消費します。そのため、ストリーミング呼び出しはストリームの存続期間中ワーカースレッドを保持します。
:::

## ツール呼び出し {#_tool_calling}

`AnthropicChatModel` はツール呼び出しをサポートしています。
Claudeはツールの実行をリクエストできますが、ツール自体を実行することはありません — 実行はSpring AIが処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します — [ツール呼び出し](../../../tools/index.md)を参照してください。
ループをご自身で駆動する低レベルの制御（例えば、ツール呼び出しを[プロンプトキャッシュ](./prompt-caching.md)と組み合わせる場合など）については、[ChatModelのツール呼び出し](../../../tools/chatmodel.md)を参照してください。

### ツール選択オプション {#_tool_choice_options}

`toolChoice` オプションを使用して、Claudeがどのツールを選択するかを制御します:

```java
import com.anthropic.models.messages.ToolChoiceAny;
import com.anthropic.models.messages.ToolChoiceTool;
import com.anthropic.models.messages.ToolChoiceNone;

// Claudeに利用可能な任意のツールを強制的に使用させる
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceAny.builder().build())
    .toolCallbacks(...)
    .build();

// Claudeに特定のツールを強制的に使用させる
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceTool.builder().name("getCurrentWeather").build())
    .toolCallbacks(...)
    .build();

// ツールの使用を完全に防ぐ
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDKは一般的なツール選択のための便利な静的ファクトリメソッドを提供しており、コードをより簡潔に記述できます:

- `ToolChoice.ofAuto(…)` の代わりに `ToolChoice.auto()` を使用できます。
- `ToolChoice.ofAny(…)` の代わりに `ToolChoice.any()` を使用できます。
- `ToolChoice.ofNone(…)` の代わりに `ToolChoice.none()` を使用できます。
:::

## ストリーミング {#_streaming}

Anthropic SDKモジュールは同期レスポンスとストリーミングレスポンスの両方をサポートしています。
ストリーミングを使用すると、Claudeがレスポンスの生成に合わせて段階的に結果を返すことができます。

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getText();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 拡張思考（Extended Thinking） {#_extended_thinking}

Anthropic Claudeモデルは、最終的な回答を提供する前に推論プロセスを表示できる「思考（thinking）」機能をサポートしています。
これは、数学、論理、分析タスクなど、段階的な推論を必要とする複雑な質問に特に役立ちます。

::: info
**サポートされているモデル**

現在のすべてのClaudeモデルが思考をサポートしていますが、モデルが受け入れる設定はモデルによって異なります:

- **Claude Sonnet 4.6 および Claude Opus 4.6**: アダプティブ思考（`thinkingAdaptive()`）。
  思考バジェット（`thinkingEnabled(budget)`）も引き続き機能しますが、非推奨です。
- **Claude Opus 4.7 以降、および Claude 5 モデル**: アダプティブ思考のみ。
  思考バジェットは400エラーで拒否されます。
- **Claude Haiku 4.5**（デフォルトモデル）: 思考バジェットのみ。
  アダプティブ思考は400エラーで拒否されます。

Claude 5モデルでは思考はデフォルトで有効になっており、一部のモデルでは `thinkingDisabled()` を拒否します。
各モデルの設定については、Anthropicドキュメントの [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking) を参照してください。
:::

### 思考の設定 {#_thinking_configuration}

思考を有効にするには、モデルに応じてアダプティブ思考を使用するか、思考バジェットを設定します。
思考バジェットの `budgetTokens` は 1024 以上かつ `maxTokens` 未満である必要があります。

### 便利なビルダーメソッド {#_convenience_builder_methods}

`AnthropicChatOptions.Builder` は思考設定のための便利なメソッドを提供します:

```java
// 特定のトークンバジェットで思考を有効にする
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // バジェットは >= 1024 かつ < maxTokens である必要があります
    .build();

// Claudeに適応的（アダプティブ）に思考するかどうかを判断させる
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingAdaptive()
    .build();

// 思考を明示的に無効にする
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingDisabled()
    .build();
```

生のSDK `ThinkingConfigParam` を直接使用することもできます:

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 思考の表示設定 {#_thinking_display_setting}

デフォルトはモデルによって異なります: Claude Sonnet 4.6、Claude Opus 4.6およびそれ以前のモデルは要約された思考を返し、それ以降のモデルは思考を省略します。
トークンコストを削減するために、`display` パラメーターを使用してこれを制御できます:

- ***`SUMMARIZED`*** — Claudeは完全に思考を行いますが、生の思考プロセス（chain-of-thought）の代わりに要約されたサマリーを返します。
  推論への洞察を提供しつつ、出力トークンを削減します。
- ***`OMITTED`*** — 思考は実行されますが、レスポンスから完全に削除（編集）されます。
  暗号署名のみが返されます（マルチターンの継続性に必要）。
  出力トークンコストが最も低くなります。

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 要約表示で思考を有効にする
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 省略表示で思考を有効にする
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 要約表示でアダプティブ思考を有効にする
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
表示設定は最終的な回答の品質には影響しません — Claudeは設定にかかわらず同じ量の思考を実行します。
レスポンスで返される思考コンテンツの内容のみを制御します。
:::

### 非ストリーミングの例 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// レスポンスは単一のジェネレーションであり、そのメッセージはコンテンツブロックを
// 順序どおりに保持します: ReasoningPart (思考または編集された思考)、TextPart、ToolCallPart、...
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 安全性の観点から編集された推論: テキストはなく、リプレイ用の不透明なペイロードのみ
            System.out.println("Redacted thinking");
        }
        else {
            // Claudeの推論。署名は reasoning.payload().data() に格納されます
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 便利なビュー
System.out.println(message.getReasoning());  // ReasoningPartのリスト
System.out.println(message.getText());       // 結合されたTextPart
```

### ストリーミングの例 {#_streaming_example}

ストリーミングモードでも思考は完全にサポートされています。
ストリーミングされる各チャンクには、属するコンテンツブロックのインデックスが刻印された1つのパートが含まれます（`StreamingParts` を参照）。思考デルタは部分的な `ReasoningPart` として到着し、署名はペイロードのみを運ぶ部分的な `ReasoningPart` として到着し、テキストデルタは部分的な `TextPart` として到着します。
編集された思考ブロック、およびSpring AIがまだモデル化していないブロック（サーバーツールの使用やその結果など）は、ブロックが完了した時点で1つの完全なパートとして到着します。
ツールの使用はそのブロックが開始されたときに通知され、その後に入力デルタがツール呼び出しではない部分的な `ToolCallPart` として続きます（[ストリーミングツール呼び出し引数](../../../tools/loop.md#streaming-tool-call-arguments)を参照）。
完全なツール呼び出しは、以前とまったく同様に、レスポンスの最後のチャンクで到着します。
`MessageAggregator`（`ChatClient` およびアドバイザーによって使用される）は、これらのチャンクから順序付けられたパートを再構築します。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 思考デルタ。これらのチャンクでは getText() は空です
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 回答デルタ
            System.out.print(text.text());
        }
    }
});
```

ストリームの最後で集約されたメッセージは、上記の非ストリーミングレスポンスと同じ構造になります: `getParts()` は、完全な `ReasoningPart`（テキストと署名）、`TextPart`、および任意の `ToolCallPart` をブロック順に保持します。

::: info
1つのリリース期間の間、ストリーミングチャンクには旧バージョンのメタデータキーである `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`、思考デルタで `true`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`、思考デルタ）、`signature`、および `data` も含まれます。
これらは非推奨です。代わりにパートを読み取ってください。
:::

### レスポンス構造 {#_response_structure}

思考が有効な場合、レスポンスメッセージは以下のパートを保持します:

| パート | ペイロード | 説明 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()` 内のClaudeの推論。ペイロードは変更せずにリプレイする必要がある暗号署名です。 |
| ***`ReasoningPart` (編集済み)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` ペイロード種別で識別される、安全性の観点から編集された推論。`text()` は `null` です。 |
| ***`TextPart`*** | *(なし)* | 回答テキスト。`getText()` 経由で結合された状態でも利用可能です。 |
| ***`ToolCallPart`*** | *(なし)* | ツール呼び出し。`getToolCalls()` 経由でも利用可能です。 |
| ***`UnknownPart`*** | *(なし)* | Spring AIがまだモデル化していないブロック（サーバーツールの使用、ウェブ検索およびコード実行の結果、コンテナのアップロードなど）であり、生JSONとして保持されます。例えば `pause_turn` で一時停止されたターンを続行したり、ウェブ検索結果の引用を維持したりするために、そのままAnthropicにリプレイされます。他のプロバイダーからのパートはリプレイされません。 |

### ツール呼び出しを伴う思考 {#_thinking_with_tool_calls}

思考が有効になっており、Claudeがツールの呼び出しを決定した場合、そのレスポンスからの思考ブロックは自動的に保持され、ツールの結果とともに後続のリクエストでリプレイされます。
リプレイから思考ブロックを省略してもリクエストは失敗しませんが、Anthropicは拡張思考なしで暗黙的に回答します。これが発生した場合、Spring AIは警告ログを出力します。

特別な設定は必要ありません。
自動管理されるツールループ（`ToolCallingAdvisor` を使用した `ChatClient`）を使用している場合でも、`ToolCallingManager` を介して手動でループを駆動している場合でも、Spring AIはリプレイを透過的に処理します。

## マルチモーダルサポート {#_multi_modal_support}

Anthropic SDKモジュールはマルチモーダル入力をサポートしており、プロンプト内でテキストと一緒に画像やPDFドキュメントを送信できます。

### 画像入力 {#_image_input}

`Media` クラスを使用して、分析用の画像をClaudeに送信します:

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What do you see in this image?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

サポートされている画像形式: PNG、JPEG、GIF、WebP。
画像は以下として提供できます:

- バイト配列（自動的にBase64エンコードされます）
- HTTPS URL（APIに直接渡されます）

### PDFドキュメント入力 {#_pdf_document_input}

Claudeが分析できるようにPDFドキュメントを送信します:

::: code-group

```java [MediaPart]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Please summarize this document."))
    .part(MediaPart.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

### 複数のメディアアイテム {#_multiple_media_items}

1つのメッセージに複数の画像やドキュメントを含めることができます:

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Compare these two images."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

:::

テキストが最初に送信され、その後にメディアがそれぞれ1つのコンテンツブロックとして送信されます。

### テキストとメディアのインターリーブ {#_interleaving_text_and_media}

テキストに対する各画像の位置関係を制御するには、パートからメッセージを構築します。
各 `MessagePart` は、パートが追加された順序で1つのコンテンツブロックになります:

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

プロンプトキャッシュがユーザーメッセージに適用される場合、キャッシュのブレークポイントは最後のテキストブロックに配置されます。

## 構造化出力 {#_structured_output}

構造化出力は、ClaudeがJSONスキーマに準拠したレスポンスを生成するように制限します。
Anthropic SDKモジュールは、レスポンスの品質と速度を調整するためのAnthropicの労力制御（effort control）もサポートしています。

::: info
**モデルの要件**

構造化出力は、すべてのClaudeモデルで利用できます。
労力制御には `claude-sonnet-4-6` などのサポートしているモデルが必要であり、デフォルトモデルである `claude-haiku-4-5` はサポートしていません。
サポートされているモデルについては、Anthropicドキュメントの [Effort](https://platform.claude.com/docs/en/build-with-claude/effort) を参照してください。

**スキーマの要件**

JSONスキーマ出力を使用する場合、Anthropicはスキーマ内のすべてのオブジェクト型に対して `"additionalProperties": false` を要求します。
:::

### JSONスキーマ出力 {#_json_schema_output}

便利なメソッド `outputSchema` を使用して、Claudeのレスポンスを特定のJSONスキーマに制限します:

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
// レスポンステキストはスキーマに準拠した有効なJSONになります
```

### 労力制御（Effort Control） {#_effort_control}

Claudeがレスポンスに費やす計算リソース量を制御します。
労力を低く設定するとより高速で低コストなレスポンスになり、高く設定するとより徹底した推論が行われます。

| 労力レベル | 説明 |
| --- | --- |
| `LOW` | 最小限の推論による、高速かつ簡潔なレスポンス |
| `MEDIUM` | 速度と徹底性のバランスの取れたトレードオフ |
| `HIGH` | より徹底した推論と詳細なレスポンス |
| `MAX` | 可能な限り徹底的なレスポンスのための最大計算量 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### スキーマと労力制御の組み合わせ {#_combined_schema_and_effort}

JSONスキーマ出力と労力制御を組み合わせることができます:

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

### OutputConfigの直接利用 {#_direct_outputconfig}

完全に制御するには、SDKの `OutputConfig` を直接使用します:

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

### StructuredOutputChatOptionsインターフェース {#_structuredoutputchatoptions_interface}

`AnthropicChatOptions` は `StructuredOutputChatOptions` インターフェースを実装しており、ポータブルな `getOutputSchema()` メソッドを提供します。
これにより、構造化出力をSpring AIの汎用的な構造化出力インフラストラクチャと連携して動作させることができます。

## サービスティア {#_service_tier}

Anthropicは、APIリクエストのキャパシティルーティングを制御するさまざまな[サービスティア（service tiers）](https://docs.claude.com/en/api/service-tiers)を提供しています。
利用可能な場合に優先キャパシティ（低レイテンシー）を適宜利用するには `AnthropicServiceTier.AUTO` を使用し、常に標準キャパシティを使用するには `STANDARD_ONLY` を使用できます。

Spring Bootプロパティ経由:

```properties
spring.ai.anthropic.chat.service-tier=auto
```

またはリクエストごとにプログラムで設定:

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## リクエスト単位のHTTPヘッダー {#_per_request_http_headers}

Anthropic SDKモジュールはリクエストごとのHTTPヘッダーをサポートしており、個々のAPI呼び出しに挿入されます。
これは、クライアントレベルですべてのリクエストに対して設定される `customHeaders` とは異なります。

リクエストごとのヘッダーは以下の場合に役立ちます:

- ***リクエスト追跡***: リクエストごとに相関ID（correlation ID）やトレースヘッダーを追加する
- ***ベータAPIへのアクセス***: 特定のリクエストにベータ機能ヘッダーを含める
- ***ルーティング***: 負荷分散のためのルーティングヘッダーや優先度ヘッダーを追加する

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info
`httpHeaders` はリクエスト単位であり、`MessageCreateParams.putAdditionalHeader()` 経由で設定されます。
これらは他のリクエストには影響しません。
すべてのリクエストに適用する必要があるヘッダーには、代わりに `customHeaders` を使用してください。
:::

## サンプルコントローラー {#_sample_controller}

以下は、テキスト生成のためにチャットモデルを使用するシンプルな `@RestController` クラスの例です:

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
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

## 生レスポンスへのアクセス {#_accessing_the_raw_response}

完全なAnthropic SDKの `Message` オブジェクトは、レスポンスメタデータの `"anthropic-response"` キーの下で利用できます。
これにより、Spring AIの抽象化によって明示的にマップされていない任意のフィールドにアクセスできます:

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// ネイティブSDKフィールドへのアクセス
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // キャッシュトークンの詳細を含むUsage
```

::: info
生のレスポンスは同期呼び出しでのみ利用可能です。
ストリーミングレスポンスには含まれません。
:::

## オブザーバビリティ {#_observability}

Spring AIは、Anthropicの呼び出しごとに2つのレイヤーでMicrometer Observationを発行します:

- ***チャットモデルレイヤー。*** `gen_ai.client.operation` observationは、`AnthropicChatModel.call(…)` または `.stream(…)` への各呼び出しをラップし、リクエストパラメーター、レスポンスメタデータ、トークン使用量を保持します。
  タグとメトリクスの全セットについては、[オブザーバビリティリファレンス](../../../observability/index.md)を参照してください。
- ***HTTPレイヤー。*** `okhttp.requests` observationは、Anthropic APIへの各HTTP試行をラップし、HTTPメソッド、URI、ステータスコード、例外タグを保持します。
  各リクエストはまた、ダウンストリームサービス（AIゲートウェイ、OpenAI互換の推論サーバー、プロキシ）に対してネットワーク上で `traceparent` を伝播します。

`call(…)` と `stream(…)` の両方で、`okhttp.requests` observationは `gen_ai.client.operation` observationの下にネストされるため、Anthropicに送信される `traceparent` は呼び出し元のトレースを保持します。
唯一の例外は、`AnthropicChatModel.builder().anthropicClientAsync(…)` で設定された独自の非同期クライアントを使用したストリーミングです。Spring AIはそのクライアントを引き続き使用しますが、そのHTTP observationはチャットモデルobservationの下にはネストされません。

Anthropic Java SDKは独自のOpenTelemetryスパンを発行することもできます。
上記のobservationがすでにすべてのリクエストをカバーしているため、Spring AI自身が構築するクライアントではそれらを無効にします。
ご自身で構築して `AnthropicChatModel.builder()` に渡すクライアントは、設定されたSDKトレーシング設定をそのまま維持します。

`spring-boot-starter-actuator` とトレーシングブリッジ（`micrometer-tracing-bridge-otel` または `micrometer-tracing-bridge-brave`）を備えたSpring Bootアプリケーションでは、両方のレイヤーが自動的に接続されるため、追加のオプトインは不要です。
非Bootアプリケーションの場合は、`ObservationRegistry` を `AnthropicChatModel.builder()` に渡します:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropicサーバーサイドスパン {#_anthropic_server_side_spans}

Claude APIは、各リクエストに対して `anthropic.messages.create` などの独自のスパンをオブザーバビリティプラットフォームにエクスポートすることもできます。
Spring AIはすべてのリクエストで `traceparent` ヘッダーを送信するため、これらのスパンはそのリクエストの `okhttp.requests` スパンの下で、アプリケーションのトレースに参加します。
これにはコードやSpring AIの設定は不要であり、Anthropic側でセットアップを行います。

1. Claude Consoleで、組織の管理者がテレメトリ送信先（オブザーバビリティプラットフォームのOTLP/HTTPエンドポイントとその認証情報）を追加します。
   送信先は、アプリケーションが使用するAPIキーのワークスペースをカバーしている必要があります。
   手順については、[Use OpenTelemetry with the Claude API](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api) を参照してください。
2. アプリケーションのトレースを同じオブザーバビリティプラットフォームにエクスポートして、両側を1つのトレースとして表示できるようにします。
3. Anthropicスパンを検索するには、`service.name` = `claude-platform` でフィルタリングします。

注意点:

- Claude APIは `traceparent` のサンプリングフラグに従います。アプリケーションがリクエストをサンプリングしない場合、APIもそのリクエストのスパンを発行しません。
  Spring Bootはデフォルトでリクエストの10%をサンプリングします。これは `management.tracing.sampling.probability` で変更できます。
- Claude APIはW3Cの `traceparent` ヘッダーのみを読み取ります。これはSpring Bootのデフォルトです。
  B3伝播を使用している場合は、例えば `management.tracing.propagation.type=w3c,b3` のようにW3Cも追加してください。
- AWS上のClaude Platformはまだ `traceparent` を読み取らないため、そこに送信されたリクエストのスパンは常に独自のトレースを開始します。

### コネクションプールメトリクス（オプトイン） {#_connection_pool_metrics_opt_in}

Spring AIはさらに、OkHttp接続プールのゲージ（`state=active|idle` および `client.kind=sync|async` を持つ `okhttp.pool.connection.count`）をアプリケーションの `MeterRegistry` にバインドできます。
これらは二次的なテレメトリであり、キャパシティの調整には役立ちますが、トレーシングやリクエストごとのレイテンシー測定には必須ではないため、デフォルトでは無効になっています。

Spring Bootアプリケーションで有効にするには:

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

非Bootアプリケーションの場合は、ビルダーに `MeterRegistry` を直接渡します。レジストリが提供されると常にゲージがバインドされます:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTPディスパッチャーエグゼキューター（上級者向け） {#_http_dispatcher_executor_advanced}

デフォルトでは、Spring AIはOkHttpディスパッチャーのエグゼキューターを管理します — これはSDKの標準の動作を再現した、プラットフォームスレッドの無制限プールです。
HTTPの同時実行性が高いワークロードや、Java 21以降の仮想スレッド（virtual threads）を活用したい場合は、独自の `ExecutorService` を指定できます:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同期クライアントと非同期クライアントの両方が同じエグゼキューターを使用します。
独自のエグゼキューターを提供する場合、そのライフサイクルはご自身で管理することになります — Spring AIがそのエグゼキューターに対して `shutdown()` を呼び出すことはありません。
省略された場合、内部エグゼキューターは自動的に作成され、クリーンアップされます。

## ロギング {#_logging}

環境変数を設定してSDKロギングを有効にします:

```bash
export ANTHROPIC_LOG=debug
```

## 制限事項 {#_limitations}

以下の機能は現時点ではまだサポートされていません:

- Amazon Bedrockバックエンド
- Google Vertex AIバックエンド

これらの機能は将来のリリースで予定されています。

## HTTPクライアントのカスタマイズ {#_customizing_the_http_client}

Spring AIは内部で公式の `anthropic-java` SDKを使用し、`SpringAiAnthropicHttpClient.Builder` によって構築されたカスタムOkHttpクライアントでそのHTTPトランスポートを構成します。
基盤となる `OkHttpClient` が作成される前に、1つ以上の `AnthropicHttpClientBuilderCustomizer` Beanを公開することで、そのビルダーをインターセプトできます。

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

一般的なユースケースは以下のとおりです:

- OkHttpの `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の入れ替え（例: 仮想スレッド経由で非同期I/Oをルーティングするため）
- プロキシ、SSL、ホスト名検証、またはビルダーによって公開されているコネクションプールのサイジングの設定

アプリケーションコンテキストに複数のカスタマイザーBeanが存在する場合、それらはSpring AI独自のデフォルト設定の後に、`@Order` / `@Priority` の順序で適用されるため、ユーザーのコードが優先されます。

::: info
各カスタマイザーは、`AnthropicChatModel` ごとに **2回** 呼び出されます — モデルを支える同期クライアント用に1回、非同期クライアント用に1回です。
実装はべき等（すなわち、複数回安全に呼び出せる）である必要があります。
:::

`AnthropicChatModel.Builder` を介してモデルを手動で配線する場合も、同じフックが利用可能です。
その場合、カスタマイザーは登録順に適用されます。`@Order` アノテーションはSpringのBeanコンテナの外部では効果がありません:

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 追加リソース {#_additional_resources}

- [公式Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic APIドキュメント](https://docs.anthropic.com/)
- [Claudeモデル](https://docs.anthropic.com/en/docs/about-claude/models)