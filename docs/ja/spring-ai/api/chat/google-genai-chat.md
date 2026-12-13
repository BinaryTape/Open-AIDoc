# Google GenAI Chat

[Google GenAI API](https://ai.google.dev/gemini-api/docs) を使用すると、開発者は Gemini Developer API または Vertex AI を介して Google の Gemini モデルを利用し、生成 AI アプリケーションを構築できます。
Google GenAI API は入力としてマルチモーダルプロンプトをサポートし、テキストまたはコードを出力します。
マルチモーダルモデルは、画像、動画、テキストを含む複数のモダリティからの情報を処理できます。例えば、クッキーが盛られた皿の写真をモデルに送信し、そのクッキーのレシピを尋ねることができます。

Gemini は Google DeepMind によって開発された生成 AI モデルファミリーであり、マルチモーダルなユースケース向けに設計されています。Gemini API を使用すると、Gemini Flash-Lite、Gemini Flash、Gemini Pro などの[さまざまなモデル](https://ai.google.dev/gemini-api/docs/models)にアクセスできます。

本実装では、2 つの認証モードが提供されています。

- ***Gemini Developer API***: 迅速なプロトタイピングおよび開発向けに API キーを使用
- ***Vertex AI***: エンタープライズ機能を備えた本番デプロイ向けに Google Cloud 認証情報を使用

[Gemini API リファレンス](https://ai.google.dev/api)

## 前提条件 {#_prerequisites}

以下のいずれかの認証方法を選択してください。

### オプション 1: Gemini Developer API (API キー) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey) から API キーを取得します。
- API キーを環境変数またはアプリケーションプロパティに設定します。

### オプション 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- ご利用の OS に適した [gcloud](https://cloud.google.com/sdk/docs/install) CLI をインストールします。
- 以下のコマンドを実行して認証します。
  `PROJECT_ID` を Google Cloud のプロジェクト ID に、`ACCOUNT` を Google Cloud のユーザー名に置き換えてください。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Google GenAI Chat Client 向けの Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに以下の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

::: info
チャット自動設定の有効化と無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して設定するようになりました。

有効化する場合: `spring.ai.model.chat=google-genai`（デフォルトで有効）

無効化する場合: `spring.ai.model.chat=none`（または `google-genai` に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.google.genai` は、Google GenAI への接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.chat | Chat Model クライアントを有効にする | google-genai |
| spring.ai.google.genai.api-key | Gemini Developer API の API キー。指定された場合、クライアントは Vertex AI ではなく Gemini Developer API を使用します。 | - |
| spring.ai.google.genai.project-id | Google Cloud Platform のプロジェクト ID（Vertex AI モードで必須） | - |
| spring.ai.google.genai.location | Google Cloud のリージョン（Vertex AI モードで必須） | - |
| spring.ai.google.genai.credentials-uri | Google Cloud 認証情報への URI。指定された場合、認証用の `GoogleCredentials` インスタンスを作成するために使用されます。 | - |

#### チャットモデルプロパティ {#_chat_model_properties}

プレフィックス `spring.ai.google.genai.chat` は、Google GenAI Chat のチャットモデル実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.chat.model | 使用するサポート対象の [Google GenAI Chat モデル](https://ai.google.dev/gemini-api/docs/models)。`gemini-2.5-flash`、`gemini-2.5-flash-lite`、`gemini-2.5-pro`、`gemini-3.1-pro-preview`、`gemini-3.1-flash-lite`、`gemini-3.5-flash` などが含まれます。 | gemini-2.5-flash |
| spring.ai.google.genai.chat.response-mime-type | 生成された候補テキストの出力レスポンス MIME タイプ。 | `text/plain`: (デフォルト) テキスト出力、または `application/json`: JSON レスポンス。 |
| spring.ai.google.genai.chat.google-search-retrieval | Google 検索のグラウンディング (Grounding) 機能を使用するかどうか。 | `true` または `false`、デフォルトは `false`。 |
| spring.ai.google.genai.chat.include-server-side-tool-invocations | true の場合、API レスポンスのメタデータにサーバー側のツール呼び出しとレスポンス（例: Google 検索の呼び出し）が含まれ、サーバーのツール使用状況を観察できるようになります。Vertex AI ではなく、Gemini Developer API (MLDev) でのみサポートされます。[サーバー側ツール呼び出し](#server-side-tool-invocations)を参照してください。 | `false` |
| spring.ai.google.genai.chat.temperature | 出力のランダム性を制御します。値の範囲は [0.0, 1.0]（両端を含む）です。1.0 に近い値はより多様なレスポンスを生成し、0.0 に近い値は通常、より予測しやすいレスポンスを生成します。 | - |
| spring.ai.google.genai.chat.top-k | サンプリング時に考慮するトークンの最大数。生成モデルは Top-k とニュークリアスサンプリングを組み合わせて使用します。Top-k サンプリングでは、最も確率の高い topK 個のトークンのセットが考慮されます。 | - |
| spring.ai.google.genai.chat.top-p | サンプリング時に考慮するトークンの最大累積確率。生成モデルは Top-k とニュークリアスサンプリングを組み合わせて使用します。ニュークリアスサンプリングでは、確率の合計が少なくとも topP になる最小のトークンセットが考慮されます。 | - |
| spring.ai.google.genai.chat.candidate-count | 返される生成レスポンスメッセージの数。この値は [1, 8] の範囲内でなければなりません。デフォルトは 1 です。 | 1 |
| spring.ai.google.genai.chat.max-output-tokens | 生成するトークンの最大数。 | - |
| spring.ai.google.genai.chat.frequency-penalty | 繰り返しを減らすための頻度ペナルティ (Frequency penalty)。 | - |
| spring.ai.google.genai.chat.presence-penalty | 繰り返しを減らすための存在ペナルティ (Presence penalty)。 | - |
| spring.ai.google.genai.chat.thinking-budget | 思考プロセスの思考バジェット (Thinking budget)。[思考設定](#thinking-config)を参照してください。 | - |
| spring.ai.google.genai.chat.thinking-level | モデルが生成すべき思考トークンのレベル。有効な値: `LOW`、`HIGH`、`THINKING_LEVEL_UNSPECIFIED`。[思考設定](#thinking-config)を参照してください。 | - |
| spring.ai.google.genai.chat.include-thoughts | 関数呼び出し (Function calling) 用の思考シグネチャ (Thought signatures) を有効にします。Gemini 3 Pro では、ツール呼び出しループ中の検証エラーを防ぐために***必須***です。[思考シグネチャ](#thought-signatures)を参照してください。 | false |
| spring.ai.google.genai.chat.tool-callbacks | ChatModel に登録する Tool Callback。 | - |
| spring.ai.google.genai.chat.safety-settings | [Google GenAI セーフティ設定](https://ai.google.dev/gemini-api/docs/safety-settings)で定義されている、セーフティフィルターを制御するためのセーフティ設定のリスト。各セーフティ設定には、メソッド、しきい値、およびカテゴリを含めることができます。 | - |
| spring.ai.google.genai.chat.cached-content-name | このリクエストに使用するキャッシュ済みコンテンツの名前。`use-cached-content=true` と共に設定すると、キャッシュされたコンテンツがコンテキストとして使用されます。[キャッシュ済みコンテンツ](#cached-content)を参照してください。 | - |
| spring.ai.google.genai.chat.use-cached-content | 利用可能な場合にキャッシュ済みコンテンツを使用するかどうか。true かつ `cached-content-name` が設定されている場合、システムはキャッシュされたコンテンツを使用します。 | false |
| spring.ai.google.genai.chat.auto-cache-threshold | このトークンしきい値を超えるプロンプトを自動的にキャッシュします。設定すると、この値より大きいプロンプトは再利用のために自動的にキャッシュされます。自動キャッシュを無効にするには null に設定します。 | - |
| spring.ai.google.genai.chat.auto-cache-ttl | ISO-8601 形式での自動キャッシュコンテンツの有効期間 (Duration/TTL)（例: 1 時間の場合は `PT1H`）。自動キャッシュが有効な場合に使用されます。 | PT1H |
| spring.ai.google.genai.chat.enable-cached-content | キャッシュ済みコンテンツを管理するための `GoogleGenAiCachedContentService` Bean を有効にします。 | true |
| spring.ai.google.genai.chat.service-tier | リクエストに使用するサービス層。有効な値: `STANDARD`、`PRIORITY`、`FLEX`。 | - |
| spring.ai.google.genai.chat.tool-choice.mode | ツールが提供されたときにモデルが関数を選択する方法を制御します。有効な値: `AUTO`（モデルが判断）、`ANY`（常に関数を呼び出す）、`VALIDATED`（関数呼び出しまたは自然言語）、`NONE`（関数を呼び出さない）。[ツール選択](#tool-choice)を参照してください。 | - |
| spring.ai.google.genai.chat.tool-choice.allowed-function-names | モデルが呼び出すことができる関数名のカンマ区切りリスト。`tool-choice.mode` が `ANY` または `VALIDATED` の場合にのみ適用され、その他のモードでは無視されます。 | - |

::: tip
`spring.ai.google.genai.chat` のプレフィックスが付いたすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[GoogleGenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatOptions.java) は、temperature、topK などのモデル設定を提供します。

起動時におけるデフォルトオプションは、`GoogleGenAiChatModel(client, options)` コンストラクタまたは `spring.ai.google.genai.chat.*` プロパティを使用して設定できます。

実行時には、`Prompt` 呼び出しに新しいリクエスト固有のオプションを追加することで、デフォルトオプションをオーバーライドできます。
例えば、特定の特定リクエストに対してデフォルトの temperature をオーバーライドするには以下のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        GoogleGenAiChatOptions.builder()
            .temperature(0.4)
        .build()
    ));
```

::: tip
モデル固有の `GoogleGenAiChatOptions` に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## ツール呼び出し (Tool Calling) {#_tool_calling}

`GoogleGenAiChatModel` はツール呼び出しをサポートしています。モデルはツールの実行を要求できますが、モデル自体がツールを実行することはありません。ツールの実行は Spring AI が処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` と共に `ChatClient` を使用します。詳細については[ツール呼び出し](../tools.md)を参照してください。独自にループを駆動する低レベルの制御が必要な場合は、[ChatModel ツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

Google の組み込みツール（Search、Maps、URL Context）およびそれらをクライアント側の関数呼び出しと組み合わせる方法については、後述の[サーバー側ツール呼び出し](#server-side-tool-invocations)を参照してください。

### ツール選択 (Tool Choice) {#tool-choice}

`GoogleGenAiChatOptions.ToolChoice` は、ツールが提供されたときにモデルが関数を選択する方法を設定します。
これは Google GenAI の [FunctionCallingConfig](https://ai.google.dev/api/generate-content#v1beta.FunctionCallingConfig) にマッピングされます。

| モード | 動作 |
| --- | --- |
| `AUTO` | モデルは関数を呼び出すか、自然言語レスポンスを返すかを判断します（デフォルトの動作）。 |
| `ANY` | モデルは常に関数呼び出しを予測します。`allowedFunctionNames` が設定されている場合、呼び出しはそれらの関数に限定されます。 |
| `VALIDATED` | モデルは関数を呼び出すか、自然言語レスポンスを返すことができます。`allowedFunctionNames` が設定されている場合、呼び出しはそれらの関数に限定されます。 |
| `NONE` | モデルはいかなる関数も呼び出さず、自然言語レスポンスを返します。 |

::: info
`allowedFunctionNames` はモードが `ANY` または `VALIDATED` の場合にのみ適用され、`AUTO` および `NONE` では暗黙的に無視されます。
:::

#### プログラムによる設定 {#_programmatic_configuration}

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is the weather in Paris?",
        GoogleGenAiChatOptions.builder()
            .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
                GoogleGenAiChatOptions.ToolChoice.Mode.ANY,
                List.of("get_weather")))
            .build()
    ));
```

特定の関数に制限せずにモードを適用する場合:

```java
GoogleGenAiChatOptions.builder()
    .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
        GoogleGenAiChatOptions.ToolChoice.Mode.NONE, null))
    .build();
```

#### プロパティベースの設定 {#_property_based_configuration}

```application.properties
# モデルに常に関数呼び出しを行わせる
spring.ai.google.genai.chat.tool-choice.mode=ANY

# 必要に応じて特定の関数に制限する (モードが ANY または VALIDATED の場合にのみ適用)
spring.ai.google.genai.chat.tool-choice.allowed-function-names=get_weather,get_forecast
```

または YAML の場合:

```yaml
spring:
  ai:
    google:
      genai:
        chat:
          tool-choice:
            mode: ANY
            allowed-function-names:
              - get_weather
              - get_forecast
```

## サーバー側ツール呼び出し {#server-side-tool-invocations}

`googleSearchRetrieval(true)` などを介して Google 検索やその他のサーバー側ツールが有効になっている場合、モデルはこれらのツールをサーバー上で実行します。デフォルトでは、これらの呼び出しはクライアントからは見えず、最終的なテキストレスポンスのみが表示されます。`includeServerSideToolInvocations(true)` を設定すると、API レスポンスコンテンツにサーバーのツール呼び出しとレスポンスが含まれるようになり、モデルが何を検索し、どのような結果を受け取ったかを観察できるようになります。

::: warning
この機能は ***Gemini Developer API***（MLDev / API キー認証）でのみサポートされています。Vertex AI では***サポートされていません***。
:::

### 設定 {#_configuration}

アプリケーションプロパティを介して有効にする場合:

```application.properties
spring.ai.google.genai.chat.google-search-retrieval=true
spring.ai.google.genai.chat.include-server-side-tool-invocations=true
```

または実行時にプログラムで設定する場合:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What are the latest developments in quantum computing?",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .build()
    ));
```

### サーバー側ツール呼び出しメタデータへのアクセス {#_accessing_server_side_tool_invocation_metadata}

有効にすると、サーバー側のツール呼び出しはレスポンスメッセージのメタデータ内の `serverSideToolInvocations` キーの下で利用可能になります。

```java
ChatResponse response = chatModel.call(prompt);

Map<String, Object> metadata = response.getResult().getOutput().getMetadata();

@SuppressWarnings("unchecked")
List<Map<String, Object>> invocations =
    (List<Map<String, Object>>) metadata.get("serverSideToolInvocations");

if (invocations != null) {
    for (Map<String, Object> invocation : invocations) {
        String type = (String) invocation.get("type");       // "toolCall" または "toolResponse"
        String id = (String) invocation.get("id");            // 一意の呼び出し ID
        String toolType = (String) invocation.get("toolType"); // 例: "GOOGLE_SEARCH_WEB"

        if ("toolCall".equals(type)) {
            Map<String, Object> args = (Map<String, Object>) invocation.get("args");
            // モデルが何を検索したかを検査
        } else if ("toolResponse".equals(type)) {
            Map<String, Object> responseData = (Map<String, Object>) invocation.get("response");
            // モデルがどのような検索結果を受け取ったかを検査
        }
    }
}
```

リストの各エントリには以下が含まれます。

| フィールド | 説明 |
| --- | --- |
| `type` | `"toolCall"`（モデルの呼び出しリクエスト）または `"toolResponse"`（サーバーの結果）のいずれか |
| `id` | `toolCall` とそれに対応する `toolResponse` を紐付ける一意の識別子 |
| `toolType` | サーバー側ツールのタイプ（例: `GOOGLE_SEARCH_WEB`、`GOOGLE_SEARCH_IMAGE`、`URL_CONTEXT`、`GOOGLE_MAPS`） |
| `args` | （toolCall のみ）ツールに渡された引数 |
| `response` | （toolResponse のみ）ツールから返された結果 |

### クライアント側ツール呼び出しとの組み合わせ {#_combined_with_client_side_tool_calling}

サーバー側のツール呼び出しは、クライアント側のツール呼び出しと併用できます。同じリクエストで Google 検索（サーバー側）とカスタムツール（クライアント側）の両方を有効にすることが可能です。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco? Also search for the latest news about the city.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .toolCallbacks(List.of(
                FunctionToolCallback.builder("get_current_weather", new WeatherService())
                    .description("Get the current weather in a given location")
                    .inputType(WeatherRequest.class)
                    .build()))
            .build()
    ));

// レスポンスには以下が含まれます:
// - クライアント側の関数呼び出しによる天気データ (ローカルで実行)
// - メタデータで確認できる Google 検索の呼び出し (サーバー側で実行)
```

::: info
サーバー側のツール呼び出しは観察専用であり、クライアントはそれらを実行しません。ツール実行ループへの干渉を防ぐため、クライアント側の関数呼び出しとは別にメタデータ内に提示されます。
:::

サーバー側のツール呼び出しおよびレスポンスパートは、Gemini パートを生の JSON として保持するプロバイダー `google` かつ種別 `toolCall` または `toolResponse` の `UnknownPart` として、順序通りにメッセージパート内にも保持されます。
これらは決してツール呼び出しではないため、`ToolCallingAdvisor` が実行を試みることはありません。
アシスタントメッセージがツール呼び出しループの次のラウンドなどで Gemini に送り返される際、これらは思考シグネチャと一緒にそのまま再現（リプレイ）されます。

## 思考設定 (Thinking Configuration) {#thinking-config}

Gemini モデルは、レスポンスを生成する前により深い推論を行うことができる「思考（Thinking）」機能をサポートしています。これは、`thinkingBudget`、`thinkingLevel`、`includeThoughts` の 3 つの関連オプションを含む `ThinkingConfig` を介して制御されます。

### 思考レベル (Thinking Level) {#_thinking_level}

`thinkingLevel` オプションは、モデルが生成する推論トークンの深さを制御します。これは思考をサポートするモデル（例: Gemini 3 Pro Preview）で利用できます。

| 値 | 説明 |
| --- | --- |
| `THINKING_LEVEL_UNSPECIFIED` | モデルはデフォルトの動作を使用します。 |
| `MINIMAL` | ほとんどのクエリにおける「思考なし」の設定に一致します。レイテンシを最小限に抑えます。 |
| `LOW` | 低レベルの思考。最小限の推論トークン。 |
| `MEDIUM` | ほとんどのタスク向けのバランスの取れた思考。 |
| `HIGH` | 広範な思考。詳細な分析と段階的な推論を必要とする複雑な問題に使用します。 |

#### プロパティによる設定 {#_configuration_via_properties}

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.thinking-level=HIGH
```

#### プログラムによる設定 {#_programmatic_configuration_2}

```java
import org.springframework.ai.google.genai.common.GoogleGenAiThinkingLevel;

ChatResponse response = chatModel.call(
    new Prompt(
        "Explain the theory of relativity in simple terms.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .build()
    ));
```

### 思考バジェット (Thinking Budget) {#_thinking_budget}

`thinkingBudget` オプションは、思考プロセスのトークンバジェットを設定します。

- ***正の値***: 思考に使用するトークンの最大数（例: `8192`）
- ***ゼロ (`0`)***: 思考を完全に無効化
- ***未設定***: クエリの複雑さに基づいてモデルが自動的に判断

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .build()
    ));
```

### オプションの互換性 {#_option_compatibility}

::: warning
***`thinkingLevel` と `thinkingBudget` は相互排他的です。*** 同じリクエストで両方を使用することはできません。両方を指定すると API エラーが発生します。

- ***Gemini 3.x*** モデルには `thinkingLevel` を使用してください。Gemini 3 Pro は `LOW` と `HIGH` のみをサポートしています。Gemini 3 Flash モデルはすべてのレベル（`MINIMAL`、`LOW`、`MEDIUM`、`HIGH`）をサポートしています。
- ***Gemini 2.5*** シリーズモデルには `thinkingBudget`（トークン数）を使用してください。
:::

`includeThoughts` は、`thinkingLevel` または `thinkingBudget` のいずれか一方と組み合わせることができます（両方とは組み合わせられません）。

```java
// Gemini 3.x (例: Pro) の場合: thinkingLevel + includeThoughts を使用
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .includeThoughts(true)
            .build()
    ));

// Gemini 2.5 の場合: thinkingBudget + includeThoughts を使用
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .includeThoughts(true)
            .build()
    ));
```

### モデルのサポート状況 {#_model_support}

思考設定のオプションはモデル固有です。

| モデル | モデル ID | thinkingLevel | thinkingBudget | 備考 |
| --- | --- | --- | --- | --- |
| Gemini 3 Pro Preview | `gemini-3.1-pro-preview` | ✅ `LOW` および `HIGH` のみ | ⚠️ 下位互換性のみ | `thinkingLevel` を使用。思考を無効にすることはできません。***global*** エンドポイントが必要です。 |
| Gemini 3.5 Flash | `gemini-3.5-flash` | ✅ すべてのレベル | ❌ 非サポート | `MINIMAL` および `MEDIUM` を含む任意のレベルで `thinkingLevel` を使用。 |
| Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | ✅ すべてのレベル | ❌ 非サポート | `MINIMAL` および `MEDIUM` を含む任意のレベルで `thinkingLevel` を使用。 |
| Gemini 2.5 Pro | `gemini-2.5-pro` | ❌ 非サポート | ✅ サポート | `thinkingBudget` を使用。無効にするには 0、動的にするには -1 を設定。 |
| Gemini 2.5 Flash | `gemini-2.5-flash` | ❌ 非サポート | ✅ サポート | `thinkingBudget` を使用。無効にするには 0、動的にするには -1 を設定。 |
| Gemini 2.5 Flash-Lite | `gemini-2.5-flash-lite` | ❌ 非サポート | ✅ サポート | デフォルトで思考は無効。有効にするには `thinkingBudget` を設定。 |
| Gemini 2.0 Flash | `gemini-2.0-flash-001` | ❌ 非サポート | ❌ 非サポート | 思考機能は利用不可。 |

::: warning
- サポートされていないモデル（例: Gemini 2.5 以前）で `thinkingLevel` を使用すると、API エラーが発生します。
- Gemini 3 Pro モデルで `MINIMAL` または `MEDIUM` を使用すると、`IllegalArgumentException` が発生します。
- Gemini 3 Pro Preview は ***global*** エンドポイントでのみ利用可能です。`spring.ai.google.genai.location=global` または `GOOGLE_CLOUD_LOCATION=global` を設定してください。
- 最新のモデル機能については、[Google GenAI 思考機能のドキュメント](https://ai.google.dev/gemini-api/docs/thinking)を確認してください。
:::

::: info
思考機能を有効にすると、トークン使用量と API コストが増加します。クエリの複雑さに応じて適切に使用してください。
:::

## 思考シグネチャ (Thought Signatures) {#thought-signatures}

Gemini 3 Pro では思考シグネチャが導入されています。これは、関数呼び出し中にモデルの推論コンテキストを保持する不透明なバイト配列（opaque byte arrays）です。`includeThoughts` が有効な場合、モデルは思考シグネチャを返します。このシグネチャは、ツール呼び出しループ中の***同一ターン内***で送り返す必要があります。

### 思考シグネチャが重要なケース {#_when_thought_signatures_matter}

***重要***: 思考シグネチャの検証は***現在のターン***にのみ適用されます。具体的には、モデルが関数呼び出し（並列および順次の両方）を行うツール呼び出しループ中に適用されます。API は、会話履歴内の過去のターンに対する思考シグネチャを検証***しません***。

[Google のドキュメント](https://ai.google.dev/gemini-api/docs/thought-signatures)によると以下の通りです。

- 検証は現在のターン内の関数呼び出しに対してのみ適用されます
- 過去のターンのシグネチャを保持する必要はありません
- Gemini 3 Pro では、現在のターンの関数呼び出しでシグネチャが欠落していると HTTP 400 エラーが発生します
- 並列関数呼び出しの場合、最初の `functionCall` パートのみがシグネチャを保持します

Gemini 2.5 Pro およびそれ以前のモデルでは、思考シグネチャはオプションであり、API の動作は寛容です。

### 設定 {#_configuration_2}

設定プロパティを使用して思考シグネチャを有効にします。

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.include-thoughts=true
```

または実行時にプログラムで設定します。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Your question here",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .toolCallbacks(callbacks)
            .build()
    ));
```

### ChatClient による自動処理 (推奨) {#_automatic_handling_via_chatclient_recommended}

`ChatClient` を `ToolCallingAdvisor` と共に使用する場合（推奨アプローチ）、Spring AI は自動的に思考シグネチャを処理します。

1. モデルのレスポンスから思考シグネチャを***抽出***します
2. 関数レスポンスを送り返す際に、正しい `functionCall` パートにそれらを***添付***します
3. 単一ターン内の関数呼び出し（並列および順次の両方）中に、それらを正しく***伝播***します

```java
@Bean
ToolCallback weatherFunction() {
    return FunctionToolCallback.builder("weatherFunction", new WeatherService())
        .description("Get the weather in a location")
        .inputType(WeatherRequest.class)
        .build();
}

// 関数呼び出しを伴う Gemini 3 Pro 向けに includeThoughts を有効化
String response = ChatClient.create(this.chatModel)
        .prompt("What's the weather like in Boston?")
        .options(GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .build())
        .tools(weatherFunction)
        .call()
        .content();
```

### 思考シグネチャを使用したユーザー制御のツール実行 {#_user_controlled_tool_execution_with_thought_signatures}

手動のツール実行ループを使用する場合、元の `AssistantMessage` を会話履歴に保持することで思考シグネチャを維持する必要があります。
各思考シグネチャは、それを保持していたメッセージパートの `OpaquePayload` として伝達され（[メッセージパート](#message-parts)を参照）、Spring AI はメッセージ変換時にまさにその Gemini パート上でシグネチャを復元します。

***思考シグネチャを使用した手動ツール実行の要件:***

1. シグネチャを検査する必要がある場合は、パートからそれらを読み取ります。

   ```java
   AssistantMessage assistantMessage = response.getResult().getOutput();
   for (MessagePart part : assistantMessage.getParts()) {
       OpaquePayload payload = part.payload();
       if (payload != null && GoogleGenAiChatModel.GOOGLE_PROVIDER.equals(payload.provider())) {
           // kind は GoogleGenAiChatModel.PAYLOAD_THOUGHT_SIGNATURE、
           // data は Base64 エンコードされたシグネチャ
       }
   }
   ```

2. 関数のレスポンスを送り返す際は、パートがそのまま残っている元の `AssistantMessage` をメッセージ履歴に含めます。
   Spring AI は自動的に思考シグネチャを正しいパートに添付します。
3. Gemini 3 Pro では、現在のターン中に思考シグネチャを維持しないと、API から HTTP 400 エラーが返されます。

::: info
メッセージパートを保持せずメッセージメタデータのみを保持するチャットメモリ向けに、メッセージメタデータには依然としてレスポンスのすべてのシグネチャがバイト配列の `thoughtSignatures` リストとして保持されます。
アシスタントメッセージのどのパートも Google ペイロードを保持していない場合、そのリストのシグネチャがその関数呼び出しに順番に添付されます。これにより、以前のバージョンによって書き込まれたメッセージが引き続き再現されます。
:::

::: warning
思考シグネチャが必要なのは、現在のターンの関数呼び出しのみです。新しい会話ターンを開始する場合（関数呼び出しのラウンドが完了した後）、前のターンのシグネチャを保持する必要はありません。
:::

::: info
`includeThoughts` を有効にすると、思考プロセスがレスポンスに含まれるためトークン使用量が増加します。これは API コストに影響しますが、推論の透明性が向上します。
:::

## メッセージパート {#message-parts}

レスポンス候補は単一の `Generation` であり、その `AssistantMessage` は Gemini パートをその順序通りに[メッセージパート](../chatmodel.md#message-parts)として保持します。

| Gemini パート | メッセージパート |
| --- | --- |
| 思考テキスト (`thought: true`) | `ReasoningPart` |
| テキスト | `TextPart` |
| `functionCall` | `ToolCallPart`（関数呼び出し ID を `ToolCall` ID として使用） |
| `inlineData` | `MediaPart` |
| その他すべて: サーバー側の `toolCall` および `toolResponse`、`executableCode`、`codeExecutionResult`、`fileData` | Gemini パートを生の JSON として保持する、プロバイダー `google` の `UnknownPart` |

思考シグネチャは、それを保持していたパートの `OpaquePayload` です。
`getText()` は回答テキストのみを返し、思考の要約は `getReasoning()` を介して利用できます。

```java
AssistantMessage message = chatModel.call(prompt).getResult().getOutput();

String answer = message.getText();
List<String> thoughts = message.getReasoning().stream().map(ReasoningPart::text).toList();
```

メッセージが Gemini に送り返される際、すべてのパートは受信時と同様に再現されます（思考は思考パートとして、各シグネチャは自身のパート上に、未知のパートはそのまま再現）。
別のプロバイダーによって生成された推論パートおよび未知のパートはスキップされます。

ストリーミング時、すべてのチャンクはレスポンス ID を保持し、そのパートには合成されたコンテンツブロックインデックスがスタンプされるため、`MessageAggregator` は連続するテキストまたは思考の差分を連結し、Gemini がパートの最後の差分で送信するシグネチャを保持します。

## マルチモーダル {#_multimodal}

マルチモーダルとは、`text`、`pdf`、`images`、`audio`、その他のデータ形式を含む、さまざまな（入力）ソースからの情報を同時に理解および処理するモデルの能力を指します。

### 画像、音声、動画 {#_image_audio_video}

Google の Gemini AI モデルは、テキスト、コード、音声、画像、動画を理解して統合することにより、この機能をサポートしています。
詳細については、ブログ投稿「[Introducing Gemini](https://blog.google/technology/ai/google-gemini-ai/#introducing-gemini)」を参照してください。

Spring AI の `Message` インターフェースは、Media タイプを導入することでマルチモーダル AI モデルをサポートします。
このタイプには、メッセージ内のメディア添付ファイルに関するデータと情報が含まれており、Spring の `org.springframework.util.MimeType` と生のメディアデータ用の `java.lang.Object` を使用します。

以下は、[GoogleGenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/test/java/org/springframework/ai/google/genai/GoogleGenAiChatModelIT.java) から抽出された、ユーザーテキストと画像の組み合わせを示すシンプルなコード例です。

```java
byte[] data = new ClassPathResource("/vertex-test.png").getContentAsByteArray();

var userMessage = UserMessage.builder()
			.text("Explain what do you see o this picture?")
			.media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, data)))
			.build();

ChatResponse response = chatModel.call(new Prompt(List.of(this.userMessage)));
```

`UserMessage` の各パートはその順序通りに Gemini に送信されるため、例えば `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this.")).build()` のようにパートからメッセージが構築されている場合、テキストとメディアを交互に配置できます。
`text(…)` と `media(…)` で構築されたメッセージは、テキスト、メディアの順序を保持します。

### PDF {#_pdf}

Google GenAI は PDF 入力タイプをサポートしています。
メッセージに PDF ファイルを添付するには、`application/pdf` メディアタイプを使用します。

```java
var pdfData = new ClassPathResource("/spring-ai-reference-overview.pdf");

var userMessage = UserMessage.builder()
			.text("You are a very professional document summarization specialist. Please summarize the given document.")
			.media(List.of(new Media(new MimeType("application", "pdf"), pdfData)))
			.build();

var response = this.chatModel.call(new Prompt(List.of(userMessage)));
```

## キャッシュ済みコンテンツ (Cached Content) {#cached-content}

Google GenAI の [コンテキストキャッシュ (Context Caching)](https://ai.google.dev/gemini-api/docs/caching) を使用すると、大量のコンテンツ（長いドキュメント、コードリポジトリ、メディアなど）をキャッシュし、複数のリクエスト間で再利用できます。これにより、同じコンテンツに対する繰り返しのクエリにおいて、API コストを大幅に削減し、レスポンスのレイテンシを改善できます。

### メリット {#_benefits}

- ***コスト削減***: キャッシュされたトークンは、通常の入力トークンよりもはるかに低いレートで請求されます（通常 75〜90% 安価）
- ***パフォーマンスの向上***: キャッシュされたコンテンツを再利用することで、大規模なコンテキストの処理時間が短縮されます
- ***一貫性***: 同じキャッシュコンテキストにより、複数のリクエストにわたって一貫したレスポンスが保証されます

### キャッシュの要件 {#_cache_requirements}

- 最小キャッシュサイズ: 32,768 トークン（約 25,000 語）
- 最大キャッシュ期間: デフォルトで 1 時間（TTL を介して設定可能）
- キャッシュ済みコンテンツには、システム指示または会話履歴のいずれかが含まれている必要があります

### キャッシュコンテンツサービスの使用 {#_using_cached_content_service}

Spring AI は、プログラムによるキャッシュ管理のために `GoogleGenAiCachedContentService` を提供します。このサービスは、Spring Boot 自動設定を使用する場合に自動的に構成されます。

#### キャッシュコンテンツの作成 {#_creating_cached_content}

```java
@Autowired
private GoogleGenAiCachedContentService cachedContentService;

// 大規模なドキュメントでキャッシュ済みコンテンツを作成
String largeDocument = "... your large context here (>32k tokens) ...";

CachedContentRequest request = CachedContentRequest.builder()
    .model("gemini-2.5-flash")
    .contents(List.of(
        Content.builder()
            .role("user")
            .parts(List.of(Part.fromText(largeDocument)))
            .build()
    ))
    .displayName("My Large Document Cache")
    .ttl(Duration.ofHours(1))
    .build();

GoogleGenAiCachedContent cachedContent = cachedContentService.create(request);
String cacheName = cachedContent.getName(); // 再利用のためにこれを保存
```

#### チャットリクエストでのキャッシュコンテンツの使用 {#_using_cached_content_in_chat_requests}

キャッシュコンテンツを作成したら、チャットリクエストでそれを参照します。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Summarize the key points from the document",
        GoogleGenAiChatOptions.builder()
            .useCachedContent(true)
            .cachedContentName(cacheName) // キャッシュコンテンツ名を使用
            .build()
    ));
```

または設定プロパティを使用する場合:

```application.properties
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/your-cache-name
```

#### キャッシュコンテンツの管理 {#_managing_cached_content}

`GoogleGenAiCachedContentService` は包括的なキャッシュ管理機能を提供します。

```java
// キャッシュコンテンツを取得
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// キャッシュの TTL を更新
CachedContentUpdateRequest updateRequest = CachedContentUpdateRequest.builder()
    .ttl(Duration.ofHours(2))
    .build();
GoogleGenAiCachedContent updated = cachedContentService.update(cacheName, updateRequest);

// すべてのキャッシュコンテンツを一覧表示
List<GoogleGenAiCachedContent> allCaches = cachedContentService.listAll();

// キャッシュコンテンツを削除
boolean deleted = cachedContentService.delete(cacheName);

// キャッシュの TTL を延長
GoogleGenAiCachedContent extended = cachedContentService.extendTtl(cacheName, Duration.ofMinutes(30));

// 期限切れのキャッシュをクリーンアップ
int removedCount = cachedContentService.cleanupExpired();
```

#### 非同期操作 {#_asynchronous_operations}

すべての操作には非同期のバリアントがあります。

```java
CompletableFuture<GoogleGenAiCachedContent> futureCache =
    cachedContentService.createAsync(request);

CompletableFuture<GoogleGenAiCachedContent> futureGet =
    cachedContentService.getAsync(cacheName);

CompletableFuture<Boolean> futureDelete =
    cachedContentService.deleteAsync(cacheName);
```

### 自動キャッシュ (Auto-Caching) {#_auto_caching}

Spring AI は、大規模なプロンプトが指定されたトークンしきい値を超えた場合に、自動的にキャッシュできます。

```application.properties
# 100,000 トークンを超えるプロンプトを自動的にキャッシュ
spring.ai.google.genai.chat.auto-cache-threshold=100000
# 自動キャッシュの TTL を 1 時間に設定
spring.ai.google.genai.chat.auto-cache-ttl=PT1H
```

またはプログラムで行う場合:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        largePrompt,
        GoogleGenAiChatOptions.builder()
            .autoCacheThreshold(100000)
            .autoCacheTtl(Duration.ofHours(1))
            .build()
    ));
```

::: info
自動キャッシュは、1 回限りの大規模なコンテキストに役立ちます。同じコンテキストを繰り返し使用する場合は、キャッシュコンテンツを手動で作成して参照する方が効率的です。
:::

### キャッシュ使用状況のモニタリング {#_monitoring_cache_usage}

キャッシュコンテンツには、サービス経由でアクセス可能な使用状況メタデータが含まれています。

```java
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// キャッシュが期限切れかどうかを確認
boolean expired = content.isExpired();

// 残りの TTL を取得
Duration remaining = content.getRemainingTtl();

// 使用状況メタデータを取得
CachedContentUsageMetadata metadata = content.getUsageMetadata();
if (metadata != null) {
    System.out.println("Total tokens: " + metadata.totalTokenCount().orElse(0));
}
```

### ベストプラクティス {#_best_practices}

1. ***キャッシュの有効期間***: ユースケースに基づいて適切な TTL を設定します。頻繁に変更されるコンテンツには短い TTL を、静的なコンテンツには長い TTL を設定します。
2. ***キャッシュの名前付け***: キャッシュコンテンツを簡単に識別できるように、わかりやすい表示名を使用します。
3. ***クリーンアップ***: 整理された状態を維持するために、期限切れのキャッシュを定期的にクリーンアップします。
4. ***トークンしきい値***: 最小しきい値（32,768 トークン）を超えるコンテンツのみをキャッシュします。
5. ***コストの最適化***: コスト削減を最大化するために、複数のリクエストでキャッシュコンテンツを再利用します。

### 設定例 {#_configuration_example}

完全な設定例:

```application.properties
# キャッシュコンテンツサービスを有効化 (デフォルトで有効)
spring.ai.google.genai.chat.enable-cached-content=true

# 特定のキャッシュコンテンツを使用
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/my-cache-123

# 自動キャッシュの設定
spring.ai.google.genai.chat.auto-cache-threshold=50000
spring.ai.google.genai.chat.auto-cache-ttl=PT30M
```

## コントローラーのサンプル {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-google-genai` を追加します。

Google GenAI チャットモデルを有効化および設定するには、`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加します。

### Gemini Developer API (API キー) を使用する場合 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

### Vertex AI を使用する場合 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=PROJECT_ID
spring.ai.google.genai.location=LOCATION
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

::: tip
`project-id` を Google Cloud のプロジェクト ID に置き換えてください。`location` は `us-central1`、`europe-west1` などの Google Cloud リージョンです。
:::

::: info
各モデルには独自のサポート対象リージョンセットがあります。サポート対象リージョンのリストは、モデルのページで確認できます。
:::

これにより、クラスにインジェクション可能な `GoogleGenAiChatModel` 実装が作成されます。
以下は、テキスト生成にチャットモデルを使用するシンプルな `@Controller` クラスの例です。

```java
@RestController
public class ChatController {

    private final GoogleGenAiChatModel chatModel;

    @Autowired
    public ChatController(GoogleGenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手動設定 {#_manual_configuration}

[GoogleGenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatModel.java) は `ChatModel` を実装し、`com.google.genai.Client` を使用して Google GenAI サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-google-genai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai</artifactId>
</dependency>
```

または Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`GoogleGenAiChatModel` を作成し、テキスト生成に使用します。

### API キーを使用する場合 {#_using_api_key}

```java
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

### Vertex AI を使用する場合 {#_using_vertex_ai_2}

```java
Client genAiClient = Client.builder()
    .project(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .vertexAI(true)
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

`GoogleGenAiChatOptions` は、チャットリクエストの設定情報を提供します。
`GoogleGenAiChatOptions.Builder` は流暢な (fluent) オプションビルダーです。

## Vertex AI Gemini からの移行 {#_migration_from_vertex_ai_gemini}

以前に Vertex AI Gemini 実装（`spring-ai-vertex-ai-gemini`、現在は削除済み）を使用していた場合は、Google GenAI に移行してください。

主な違い:

1. ***SDK***: Google GenAI は、`com.google.cloud.vertexai.VertexAI` の代わりに新しい `com.google.genai.Client` を使用します
2. ***認証***: API キーと Google Cloud 認証情報（Vertex AI モード）の両方をサポートします
3. ***パッケージ名***: クラスは `org.springframework.ai.vertexai.gemini` ではなく `org.springframework.ai.google.genai` に配置されています
4. ***プロパティプレフィックス***: `spring.ai.vertex.ai.gemini` ではなく `spring.ai.google.genai` を使用します

Google GenAI は、API キーを使用した迅速なプロトタイピングと、Google Cloud 認証情報を介した Vertex AI を使用した本番デプロイの両方をサポートしています。

## 低レベル Java クライアント {#low-level-api}

Google GenAI 実装は、新しい Google GenAI Java SDK 上に構築されており、Gemini モデルにアクセスするためのモダンで合理化された API を提供します。