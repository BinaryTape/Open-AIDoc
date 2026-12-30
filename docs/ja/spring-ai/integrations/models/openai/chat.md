# OpenAI Chat

Spring AI は、業界をリードするテキスト生成モデルや埋め込み（embeddings）の開発により、AI を活用したテキスト生成への関心を呼び起こす契機となった ChatGPT の開発元である OpenAI の多様な AI 言語モデルをサポートしています。

::: info
Spring AI は、すべての OpenAI モデルに対して公式の `openai-java` SDK を使用しています。
Spring AI 独自の OpenAI クライアントを使用していたバージョンからアップグレードする場合は、[OpenAI Java SDK への移行](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) を参照してください。
問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) で報告してください。
:::

## 前提条件 {#_prerequisites}

ChatGPT モデルにアクセスするには、OpenAI で API アカウントを作成する必要があります。

[OpenAI のサインアップページ](https://platform.openai.com/signup) でアカウントを作成し、[API Keys ページ](https://platform.openai.com/account/api-keys) でトークンを生成します。

Spring AI プロジェクトには `spring.ai.openai.api-key` という名前の構成プロパティが定義されており、openai.com から取得した `API Key` の値を設定する必要があります。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API キーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language（SpEL）を使用してカスタム環境変数を参照することができます。

```yaml
# application.yml 内
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 環境内または .env ファイル内
export OPENAI_API_KEY=<your-openai-api-key>
```

また、アプリケーションコード内でプログラムによってこの構成を設定することもできます。

```java
// セキュアなソースまたは環境変数から API キーを取得
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 接続の詳細 {#_connection_details}

ベース URL と API キーは、`OpenAiConnectionDetails` 型の Spring Boot `ConnectionDetails` Bean を介して解決されます。
デフォルトでは、この Bean は `spring.ai.openai.base-url` および `spring.ai.openai.api-key` プロパティによって補完されます。
コンテナ内で実行されている OpenAI 互換のモデルサーバー（例: Testcontainers や Docker Compose 経由）に対して開発やテストを行うには、そのコンテナを指す独自の `OpenAiConnectionDetails` Bean を宣言します。
これにより、これら 2 つのプロパティは上書きされますが、`spring.ai.openai.chat.base-url` や `spring.ai.openai.chat.api-key` などのモデルレベルのオーバーライドは引き続き優先されます。

```java
@TestConfiguration(proxyBeanMethods = false)
class OpenAiContainerConfiguration {

    @Bean
    OpenAiConnectionDetails openAiConnectionDetails(GenericContainer<?> modelServer) {
        return new OpenAiConnectionDetails() {

            @Override
            public String getBaseUrl() {
                return "http://" + modelServer.getHost() + ":" + modelServer.getFirstMappedPort() + "/v1";
            }

            @Override
            public String getApiKey() {
                return "";
            }

        };
    }

}
```

空の API キーを設定すると認証が無効化されます。これは、ほとんどのローカル OpenAI 互換サーバーが想定している動作です。

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM（bill of materials）を提供しています。
ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AI は、OpenAI Chat Client 用の Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

OpenAI モジュールは `spring.ai.retry` プロパティを使用しません。
OpenAI Java SDK は失敗したリクエストを自身でリトライします。すべての OpenAI モデルに対しては `spring.ai.openai.max-retries`（デフォルト `3`）を、このモデルのみに対しては `spring.ai.openai.chat.max-retries` を設定してください。
Spring AI のリトライを使用するプロバイダーについては、[Retry](../../../resilience/retry.md) を参照してください。

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAI への接続を可能にするプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先の URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | API キー | - |
| spring.ai.openai.organization-id | 必要に応じて、API リクエストに使用する組織を指定できます。 | - |
| spring.ai.openai.timeout | OpenAI クライアントのリクエストタイムアウト。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAI クライアントの最大リトライ回数。 | 3 |
| spring.ai.openai.proxy | OpenAI クライアントのプロキシ設定。 | - |
| spring.ai.openai.custom-headers | OpenAI クライアントのリクエストに追加するカスタム HTTP ヘッダー。 | empty |
| spring.ai.openai.connection-pool-metrics-enabled | 基盤となる OkHttp クライアントの接続プールメトリクスを有効にするかどうか。 | false |

::: tip
複数の組織に所属しているユーザー（またはレガシーなユーザー API キーを使用してプロジェクトにアクセスしているユーザー）の場合、API リクエストに使用する組織とプロジェクトを任意で指定できます。
これらの API リクエストによる使用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

#### User-Agent ヘッダー {#_user_agent_header}

Spring AI は、OpenAI へのすべてのリクエストに `User-Agent: spring-ai` ヘッダーを自動的に送信します。
これにより、OpenAI は分析やサポートの目的で、リクエストが Spring AI から発信されたものであるかを識別できます。
このヘッダーは自動的に送信されるため、Spring AI ユーザーによる設定は不要です。

OpenAI 互換サービスを構築している API プロバイダーの場合、サーバーで受信したリクエストから `User-Agent` HTTP ヘッダーを読み取ることで、Spring AI の利用状況を追跡できます。

#### 構成プロパティ {#_configuration_properties}

::: info
チャット自動構成の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルのプロパティを介して構成されるようになりました。

有効化する場合: spring.ai.model.chat=openai（デフォルトで有効）

無効化する場合: spring.ai.model.chat=none（または openai に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.chat` は、OpenAI のチャットモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| spring.ai.model.chat | OpenAI チャットモデルを有効にします。 | openai |
| spring.ai.openai.chat.api | `ChatModel` Bean が使用する OpenAI エンドポイント。`chat-completions` は `OpenAiChatModel` を作成し、`responses` は `OpenAiResponsesChatModel` を作成します（[Responses API](./responses.md) を参照）。 | `chat-completions` |
| spring.ai.openai.chat.base-url | チャット固有の URL を指定するための、`spring.ai.openai.base-url` プロパティの任意のオーバーライド。 | - |
| spring.ai.openai.chat.api-key | チャット固有の API キーを指定するための、`spring.ai.openai.api-key` の任意のオーバーライド。 | - |
| spring.ai.openai.chat.organization-id | 必要に応じて、API リクエストに使用する組織を指定できます。 | - |
| spring.ai.openai.chat.model | 使用する OpenAI チャットモデルの名前。`gpt-5.4-mini`、`gpt-5.4`、`gpt-6-luna` などのモデルから選択できます。詳細については [models](https://platform.openai.com/docs/models) ページを参照してください。 | `gpt-5.4-mini` |
| spring.ai.openai.chat.temperature | 生成される補完の見かけ上の創造性を制御するために使用するサンプリング温度。高い値を指定すると出力がよりランダムになり、低い値を指定すると結果がより焦点を絞った決定論的なものになります。これら 2 つの設定の相互作用を予測するのは困難であるため、同じ補完リクエストで `temperature` と `top_p` の両方を変更することは推奨されません。 | - |
| spring.ai.openai.chat.frequency-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでにテキスト内に存在する頻度に基づいて新しいトークンにペナルティが課され、モデルが同じ行を逐語的に繰り返す可能性が低下します。 | - |
| spring.ai.openai.chat.logit-bias | 補完に特定のトークンが表示される可能性を変更します。 | - |
| spring.ai.openai.chat.logprobs | 出力トークンの対数確率（log probabilities）を返すかどうか。 | - |
| spring.ai.openai.chat.top-logprobs | 各トークン位置で返す、最も可能性の高いトークンの数（0 から 20 の間）。それぞれに対数確率が付きます。`logprobs=true` が必要です。 | - |
| spring.ai.openai.chat.max-tokens | チャット補完で生成するトークンの最大数。入力トークンと生成トークンの合計長は、モデルのコンテキスト長によって制限されます。OpenAI は `max-completion-tokens` の使用を推奨し、これを非推奨としました。**推論モデル（reasoning models）には使用できません**。**maxCompletionTokens とは相互排他的です**。両方を設定すると API エラーになります。 | - |
| spring.ai.openai.chat.max-completion-tokens | 表示される出力トークンと推論トークンを含む、補完のために生成できるトークン数の上限。現在の GPT-5 および GPT-6 モデルを含む**推論モデルには必須**です。**maxTokens とは相互排他的です**。両方を設定すると API エラーになります。 | - |
| spring.ai.openai.chat.n | 入力メッセージごとに生成するチャット補完の選択肢の数。すべての選択肢で生成されたトークンの数に基づいて課金されることに注意してください。コストを最小限に抑えるには `n` を 1 のままにしてください。 | - |
| spring.ai.openai.chat.store | モデルで使用するために、このチャット補完リクエストの出力を保存するかどうか。 | - |
| spring.ai.openai.chat.metadata | チャット補完ダッシュボードで補完をフィルタリングするために使用される、開発者定義のタグと値。 | empty map |
| spring.ai.openai.chat.output-modalities | このリクエストでモデルに生成させたい出力タイプ。ほとんどのモデルはデフォルトであるテキストを生成できます。`gpt-audio-1.5` モデルは音声の生成にも使用できます。このモデルにテキストと音声の両方の応答を生成させるには、`text`、`audio` を使用できます。ストリーミングではサポートされていません。 | - |
| spring.ai.openai.chat.output-audio | 音声生成のための音声パラメータ。`output-modalities` に `audio` を指定して音声出力を要求する場合に必須です。`gpt-audio-1.5` モデルが必要であり、ストリーミング補完ではサポートされていません。 | - |
| spring.ai.openai.chat.presence-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでにテキスト内に出現したかどうかに基づいて新しいトークンにペナルティが課され、モデルが新しいトピックについて話す可能性が高まります。 | - |
| spring.ai.openai.chat.response-format.type | `JSON_OBJECT` タイプは JSON モードを有効にし、モデルが生成するメッセージが有効な JSON であることを保証します。`JSON_SCHEMA` タイプは [Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs) を有効にし、モデルが指定された JSON スキーマと一致することを保証します。`JSON_SCHEMA` タイプを使用する場合は、`response-format.json-schema` プロパティも設定する必要があります。 | - |
| spring.ai.openai.chat.response-format.json-schema | 応答形式の JSON スキーマ。`response-format.type=JSON_SCHEMA` の場合のみ適用されます。 | - |
| spring.ai.openai.chat.response-format.strict | 応答形式の JSON スキーマ準拠の厳密性。`response-format.type=JSON_SCHEMA` の場合のみ適用されます。 | `true` |
| spring.ai.openai.chat.seed | この機能はベータ版です。指定された場合、システムは決定論的にサンプリングするよう最大限の努力を払い、同じシードとパラメータによる繰り返しのリクエストが同じ結果を返すようにします。 | - |
| spring.ai.openai.chat.stop | API がそれ以降のトークンの生成を停止する、最大 4 つのシーケンス。 | - |
| spring.ai.openai.chat.stream-options.include-usage | ストリーミング応答がトークン使用量を報告するかどうか。`stream-options` プロパティが設定されていない場合、ストリーミングリクエストには使用量が含まれます。いずれかが設定されると、未設定のフラグは `false` として扱われます。 | - |
| spring.ai.openai.chat.stream-options.include-obfuscation | ストリーミング応答に、OpenAI がペイロードサイズを正規化するために追加する難読化フィールドを含めるかどうか。 | - |
| spring.ai.openai.chat.top-p | 温度（temperature）によるサンプリングの代替手段（核サンプリング: nucleus sampling と呼ばれます）。モデルは `top_p` の確率質量を持つトークンの結果を考慮します。つまり、0.1 は上位 10% の確率質量を構成するトークンのみが考慮されることを意味します。一般的には、これまたは `temperature` のいずれかを変更し、両方を変更しないことをお勧めします。 | - |
| spring.ai.openai.chat.tool-choice | モデルによって呼び出される関数を制御します（呼び出される場合）。`none` は、モデルが関数を呼び出さず、代わりにメッセージを生成することを意味します。`auto` は、モデルがメッセージの生成と関数の呼び出しのどちらかを選択できることを意味します。`{"type: "function", "function": {"name": "my_function"}}` を使用して特定の関数を指定すると、モデルはその関数を強制的に呼び出します。関数が存在しない場合のデフォルトは `none` です。関数が存在する場合のデフォルトは `auto` です。 | - |
| spring.ai.openai.chat.user | エンドユーザーを表す一意の識別子。OpenAI が不正利用を監視および検出するのに役立ちます。 | - |
| spring.ai.openai.chat.parallel-tool-calls | ツール使用時に [並列関数呼び出し（parallel function calling）](https://developers.openai.com/api/docs/guides/function-calling#parallel-function-calling) を有効にするかどうか。 | - |
| spring.ai.openai.chat.reasoning-effort | それをサポートするモデルの推論の取り組み度合い（reasoning effort）を制御します。値は OpenAI Chat Completions API に転送されます。選択したモデルでサポートされている値のみを使用してください。推論が有効な際に関数ツールをサポートしないモデルの場合は、これを `none` に設定するか、互換性のある API/モデルの組み合わせを使用してください。 | - |
| spring.ai.openai.chat.verbosity | GPT-5 など、サポートしているモデルにおいて応答の冗長性を制限します: `low`、`medium`、`high`。 | - |
| spring.ai.openai.chat.prompt-cache-key | 類似リクエストのキャッシュヒット率を最適化するために OpenAI が使用するキャッシュキー。レイテンシを改善し、コストを削減します。キャッシュ目的で使用されていた非推奨の `user` フィールドを置き換えます。[詳細はこちら](https://platform.openai.com/docs/guides/prompt-caching)。 | - |
| spring.ai.openai.chat.custom-headers | チャット補完リクエストに追加する任意の HTTP ヘッダー。`api-key` をオーバーライドするには `Authorization` ヘッダーキーを使用する必要があり、キー値の先頭に `Bearer` プレフィックスを付ける必要があります。 | - |
| spring.ai.openai.chat.service-tier | リクエストの処理に使用される [処理タイプ（processing type）](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier) を指定します。 | - |
| spring.ai.openai.chat.extra-body | リクエストに含める追加パラメータ。JSON リクエストのトップレベルにフラット化される任意のキーと値のペアを受け入れます。標準の OpenAI API を超えるパラメータをサポートする OpenAI 互換サーバー（vLLM、Ollama など）で使用することを目的としています。公式の OpenAI API は不明なパラメータを 400 エラーで拒絶します。詳細については、[Using Extra Parameters with OpenAI-Compatible Servers](../openai-compatible/index.md) を参照してください。 | - |
| spring.ai.openai.chat.replay-reasoning-content | 前のアシスタントメッセージの推論コンテンツを、次のリクエストの `reasoning_content` プロパティとして送り返すかどうか。DeepSeek の thinking モードなどの OpenAI 互換推論エンドポイントではこのプロパティが必須であり、これがないリクエストは拒絶されますが、Groq などの他のプロバイダーはこのプロパティ自体を拒絶します。後者の場合は `false` に設定してください。デフォルトでは、存在する場合は常にリプレイします。 | - |

::: info
OpenAI 互換 API を公開しているローカルの Docker Model Runner を使用する場合、サーバーが要求しているならばベース URL の末尾に `/v1` を追加する必要がある場合があります。
例: `http://localhost:12434/engines` ではなく `spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1`。
:::

::: info
GPT-5.2 および GPT-5.4 モデル（デフォルトの `gpt-5.4-mini` を含む）は、デフォルトである推論の取り組み度合い（reasoning effort）が `none` の場合にのみ `temperature`、`top-p`、および `logprobs` を受け入れます。
他の推論の取り組み度合いが設定されている場合、これらを指定したリクエストは失敗します。
GPT-6.2 モデルはこれらをサポートしておらず、`gpt-5`、`gpt-5-mini`、`gpt-5-nano` も同様です。
その他のモデルについては、[OpenAI models](https://developers.openai.com/api/docs/models) リスト内の各モデルのページを参照してください。
:::

::: info
`ChatModel` および `EmbeddingModel` 実装に対して、共通の `spring.ai.openai.base-url` および `spring.ai.openai.api-key` をオーバーライドできます。
`spring.ai.openai.chat.base-url` および `spring.ai.openai.chat.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、異なるモデルや異なるモデルエンドポイントに対して異なる OpenAI アカウントを使用したい場合に役立ちます。
:::

::: tip
`spring.ai.openai.chat` で始まるすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の [ランタイムオプション](#chat-options) を追加することで、実行時にオーバーライドできます。
:::

### トークン制限パラメータ: モデル固有の使用法 {#_token_limit_parameters_model_specific_usage}

OpenAI は、トークン生成制限を制御するために相互排他的な 2 つのパラメータを提供しています。

| パラメータ | ユースケース | 互換性のあるモデル |
| --- | --- | --- |
| `maxTokens` | OpenAI により非推奨。推論モデルには非対応 | 古いモデル、および `max_completion_tokens` を受け入れない OpenAI 互換サーバー |
| `maxCompletionTokens` | 推論モデル | gpt-5.4-mini、gpt-5.4、gpt-6-luna などの現行モデル |

::: warning
これらのパラメータは***相互排他的***です。
両方を設定すると、OpenAI から API エラーが返されます。
:::

#### 使用例 {#_usage_examples}

***推論モデルである現行モデルの場合:***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .maxCompletionTokens(1000)  // 推論モデルには maxCompletionTokens を使用
        .build()
    ));
```

`maxTokens` は、`max_completion_tokens` を受け入れないモデルまたは OpenAI 互換サーバーでのみ使用してください。

***Builder パターンの検証:***
`OpenAiChatOptions` ビルダーは両方を保持することはありません。どちらが先に設定されたかに関係なく、`maxCompletionTokens` が優先されます。

```java
// maxCompletionTokens は maxTokens をクリアし、警告をログに出力します
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)
    .maxCompletionTokens(200)
    .build();

// maxCompletionTokens が設定されると、警告とともに対象の maxTokens は無視されます
OpenAiChatOptions sameOptions = OpenAiChatOptions.builder()
    .maxCompletionTokens(200)
    .maxTokens(100)
    .build();

// いずれも: maxTokens = null, maxCompletionTokens = 200
```

## ランタイムオプション {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) クラスは、使用するモデル、temperature、frequency penalty などのモデル構成を提供します。

起動時に、デフォルトのオプションは `OpenAiChatModel.builder().options(…)` または `spring.ai.openai.chat.*` プロパティを使用して設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトのモデルと temperature をオーバーライドするには、次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
        .build()
    ));
```

::: tip
モデル固有の [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成された移植性のある [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## レート制限メタデータ {#_rate_limit_metadata}

OpenAI は、[レート制限応答ヘッダー](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers) で現在のリクエストおよびトークンの割り当て量を報告します。
Spring AI は、標準の `ChatResponseMetadata#getRateLimit()` アクセサを通じてこれらを公開し、それらのヘッダーから値が設定された `OpenAiRateLimit` を返します。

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

応答にレート制限ヘッダーが含まれていない場合、`getRateLimit()` は代わりに `EmptyRateLimit` インスタンスを返します。

::: info
レート制限メタデータは `call(Prompt)` でのみ設定されます。
`stream(Prompt)` でこれを読み取るには SDK のブロッキングストリーミング応答が必要となり、ストリーム全体にわたってワーカースレッドが拘束されてしまうため、`stream(Prompt)` は `EmptyRateLimit` を報告します。
:::

## ツール呼び出し（Tool Calling） {#_tool_calling}

`OpenAiChatModel` はツール呼び出しをサポートしています。
モデルはツールの実行を要求できますが、モデル自身がツールを実行するわけではありません。ツールの実行は Spring AI が処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します。詳細は [Tool Calling](../../../tools/index.md) を参照してください。
ループ処理を自身で制御する低レベルな制御を行いたい場合は、[ChatModel Tool Calling](../../../tools/chatmodel.md) を参照してください。

## マルチモーダル {#_multimodal}

マルチモダリティとは、テキスト、画像、音声、その他のデータ形式を含む多様なソースからの情報をモデルが同時に理解し、処理する能力を指します。
OpenAI は、テキスト、ビジョン、音声の入力モダリティをサポートしています。

### ビジョン {#_vision}

`gpt-5.4-mini` などの現行の OpenAI チャットモデルは、画像の入力を受け付けます。
詳細については、[Vision](https://platform.openai.com/docs/guides/vision) ガイドを参照してください。

OpenAI の [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) は、Base64 でエンコードされた画像または画像の URL のリストをメッセージに組み込むことができます。
Spring AI の [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型を導入することで、マルチモーダル AI モデルを扱いやすくしています。
この型はメッセージ内のメディア添付ファイルに関するデータと詳細を含み、生メディアデータには Spring の `org.springframework.util.MimeType` と `org.springframework.core.io.Resource` を使用します。

以下は、[OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293) から抜粋したコード例であり、`gpt-4o` モデルを使用してユーザーテキストと画像を融合する方法を示しています。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

ユーザーメッセージのコンテンツパートは、その [メッセージパート](../../../models/chat.md#message-parts) の順序で送信されるため、テキストと画像を交互に配置することができます。
`UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))` で構築されたメッセージは、テキスト、画像、テキストの順序でモデルに到達します。
コンストラクタまたは `text(…)` および `media(…)` セッターを使用して構築されたメッセージは、テキストの後にメディアという順序を維持します。

画像 URL を使用した同等の例:

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

::: tip
複数の画像を渡すことも可能です。
:::

この例では、入力として `multimodal.test.png` 画像を受け取るモデルを示しています。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?" というテキストメッセージとともに送信されると、次のような応答が生成されます。

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 音声 {#_audio}

入力音声のマルチモーダルサポートを提供する OpenAI モデルには、`gpt-audio-1.5` があります。
詳細については、[Audio](https://platform.openai.com/docs/guides/audio) ガイドを参照してください。

OpenAI の [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) は、Base64 でエンコードされた音声ファイルのリストをメッセージに含めることができます。
Spring AI の [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型を導入することでマルチモーダル AI モデルを扱いやすくしています。
この型はメッセージ内のメディア添付ファイルに関するデータと詳細を含み、生メディアデータには Spring の `org.springframework.util.MimeType` と `org.springframework.core.io.Resource` を使用します。
現在、OpenAI は `audio/mp3` と `audio/wav` のメディアタイプのみをサポートしています。

以下は、[OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442) から抜粋したコード例であり、`gpt-audio-1.5` モデルを使用してユーザーテキストと音声ファイルを融合する方法を示しています。

::: code-group

```java [MediaPart]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What is this recording about?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

```java [media(…)]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .text("What is this recording about?")
    .media(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

:::

::: tip
複数の音声ファイルを渡すことも可能です。
:::

### 出力音声 {#_output_audio}

出力音声のマルチモーダルサポートを提供する OpenAI モデルには、`gpt-audio-1.5` があります。
詳細については、[Audio](https://platform.openai.com/docs/guides/audio) ガイドを参照してください。

OpenAI の [Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) は、Base64 でエンコードされた音声ファイルのリストをメッセージに含めることができます。
Spring AI の [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 型を導入することでマルチモーダル AI モデルを扱いやすくしています。
この型はメッセージ内のメディア添付ファイルに関するデータと詳細を含み、生メディアデータには Spring の `org.springframework.util.MimeType` と `org.springframework.core.io.Resource` を使用します。
現在、OpenAI は `audio/mp3` と `audio/wav` のオーディオタイプのみをサポートしています。

以下は、`gpt-audio-1.5` モデルを使用して、ユーザーテキストへの応答とともに音声バイト配列を取得する方法を示すコード例です。

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio-1.5")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 音声の文字起こし

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 音声データ
```

音声出力を生成するには、`OpenAiChatOptions` で `audio` モダリティを指定する必要があります。
`AudioParameters` クラスは、音声出力の音声（voice）および音声フォーマットを提供します。

## メッセージパート（Message Parts） {#message-parts}

応答の各選択肢（choice）は `Generation` であり、その `AssistantMessage` は順序付けられた [メッセージパート](../../../models/chat.md#message-parts) として選択肢を保持します。

| Chat Completions フィールド | メッセージパート |
| --- | --- |
| `reasoning_content` または `reasoning`（OpenAI 互換サーバーのみ） | 推論テキストを持ち、ペイロードを持たない `ReasoningPart` |
| `content` | `TextPart` |
| `function` ツール呼び出し | `ToolCallPart`。ツール呼び出しの追加フィールドがある場合は、それがその `OpaquePayload` になります（[OpenAI 互換プロバイダーのツール呼び出し追加プロパティ](../openai-compatible/index.md#tool-call-additional-properties) を参照） |
| `audio` | `MediaPart` |

パートは、推論（reasoning）、テキスト、ツール呼び出し、音声の順序に従います。
コンテンツのない選択肢には `TextPart` は含まれませんが、従来どおり `getText()` は空文字列を返します。

アシスタントメッセージが送り返される際、API にはそれらを交互に配置する手段がないため、そのパートは単一の Chat Completions メッセージに折りたたまれます。

- テキストパートは結合されて `content` になります。
- 推論パートは結合されて `reasoning_content` になります。ただし、別のプロバイダーがそれらの一部に署名している場合（例: Anthropic の thinking）は推論は送信されず、リプレイが無効になっている場合も送信されません（[マルチターン会話における推論コンテンツのリプレイ](../openai-compatible/index.md#replay-reasoning-content) を参照）。
- `ToolCallPart` は `tool_calls` に変換され、追加フィールドが復元されます。
- メディアおよびその他のパートは送信されません。

::: info
ペイロードのない推論パートは任意のプロバイダーに対してリプレイ可能です。したがって、別のチャットモデルが署名なしで生成した推論は、履歴が `OpenAiChatModel` にリプレイされる際に `reasoning_content` として送信されます。
一例として、Responses 互換サーバーの背後にある `gpt-oss` のようなオープンウェイトモデルが返すような、推論アイテムに暗号化されたコンテンツが含まれていない `OpenAiResponsesChatModel` ターンの推論テキストが挙げられます。
対象のサーバーがそのフィールドを拒絶する場合は、`replayReasoningContent` を `false` に設定してください（[マルチターン会話における推論コンテンツのリプレイ](../openai-compatible/index.md#replay-reasoning-content) を参照）。
:::

ストリーミング時、各チャンクの推論およびテキストのデルタ（差分）は、合成されたインデックスが付与された部分的なパートとなるため、`MessageAggregator` が 1 つの `ReasoningPart` と 1 つの `TextPart` を再構築します。
ツール呼び出しのストリーミング中、各引数のデルタは部分的な `ToolCallPart` としてすぐに到着しますが、これは表示専用でありツール呼び出しそのものではありません（[Streaming Tool Call Arguments](../../../tools/loop.md#streaming-tool-call-arguments) を参照）。
モデルがツール呼び出しを完了すると、さらに 1 つのチャンクがデルタと同じインデックスで完全な `ToolCallPart` としてそれらを伝送し、`getToolCalls()` によって返されるのはこれらのみとなります。

## 構造化出力（Structured Outputs） {#_structured_outputs}

OpenAI は、提供された `JSON Schema` に厳密に準拠した応答をモデルが生成することを保証するカスタム [Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs) API を提供しています。
既存の Spring AI のモデル非依存の [Structured Output](../../../structured-output/index.md) に加え、これらの API は高度な制御と精度を提供します。

::: info
現在、OpenAI は [JSON Schema 言語のサブセット](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas) フォーマットをサポートしています。
:::

### 構成 {#_configuration}

Spring AI では、`OpenAiChatOptions` ビルダーを使用してプログラムによって、またはアプリケーションプロパティを通じて応答形式を構成できます。

#### Chat Options ビルダーの使用 {#_using_the_chat_options_builder}

以下に示すように、`OpenAiChatOptions` ビルダーを使用してプログラムから応答形式を設定できます。

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
```

::: info
OpenAI の [JSON Schema 言語のサブセット](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas) フォーマットに準拠してください。
:::

#### BeanOutputConverter ユーティリティとの統合 {#_integrating_with_beanoutputconverter_utilities}

既存の [BeanOutputConverter](../../../structured-output/converters.md#_bean_output_converter) ユーティリティを活用して、ドメインオブジェクトから JSON スキーマを自動生成し、構造化された応答を後からドメイン固有のインスタンスに変換することができます。

::: code-group

```java [Java]
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

var jsonSchema = outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
String content = response.getResult().getOutput().getText();

MathReasoning mathReasoning = outputConverter.convert(content);
```

```kotlin [Kotlin]
data class MathReasoning(
	val steps: Steps,
	@get:JsonProperty(value = "final_answer") val finalAnswer: String) {

	data class Steps(val items: Array<Items>) {

		data class Items(
			val explanation: String,
			val output: String)
	}
}

val outputConverter = BeanOutputConverter(MathReasoning::class.java)

val jsonSchema = outputConverter.jsonSchema;

val prompt = Prompt("how can I solve 8x + 7 = -23",
	OpenAiChatOptions.builder()
		.model("gpt-5.4-mini")
		.responseFormat(ResponseFormat.builder()
			.type(ResponseFormat.Type.JSON_SCHEMA)
			.jsonSchema(jsonSchema)
			.build())
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
JSON Schema では任意ですが、OpenAI は構造化応答が正しく機能するために必須フィールドを[義務付けています](https://developers.openai.com/api/docs/guides/structured-outputs#all-fields-must-be-required)。
Kotlin のリフレクションは型の null 許容性（nullability）やパラメータのデフォルト値に基づいてどのプロパティが必須であるかを推論するため、ほとんどのユースケースで `@get:JsonProperty(required = true)` は不要です。
プロパティ名をカスタマイズするには `@get:JsonProperty(value = "custom_name")` が役立ちます。
この `@get:` 構文を使用して関連するゲッターにアノテーションを生成するようにしてください。詳細は [関連ドキュメント](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets) を参照してください。
:::

#### アプリケーションプロパティによる構成 {#_configuring_via_application_properties}

あるいは、OpenAI の自動構成を使用する場合、以下のアプリケーションプロパティを通じて目的の応答形式を構成できます。

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.json-schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを [作成](https://start.spring.io/) し、pom（または gradle）の依存関係に `spring-ai-starter-model-openai` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、OpenAI チャットモデルを有効化および構成します。

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini
```

::: tip
`api-key` をご自身の OpenAI 認証情報に置き換えてください。
:::

これにより、クラスにインジェクトできる `OpenAiChatModel` 実装が作成されます。
以下は、テキスト生成にチャットモデルを使用するシンプルな `@RestController` クラスの例です。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手動構成 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) は `ChatModel` および `StreamingChatModel` を実装し、公式の OpenAI Java SDK を使用して OpenAI サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

または Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

次に、`OpenAiChatModel` を作成し、テキスト生成に使用します。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-5.4-mini")
        .maxCompletionTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミング応答の場合
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` はチャットリクエストの構成情報を提供します。
`OpenAiChatOptions.Builder` は、チャット構成用の fluent なオプションビルダーです。

## API キーの管理 {#_api_key_management}

Spring AI は、`ApiKey` インターフェースとその実装を通じて柔軟な API キー管理を提供します。
デフォルトの実装である `SimpleApiKey` はほとんどのユースケースに適していますが、より複雑なシナリオ向けにカスタム実装を作成することもできます。

### デフォルト構成 {#_default_configuration}

デフォルトでは、Spring Boot の自動構成は `spring.ai.openai.api-key` プロパティを使用して API キー Bean を作成します。

```properties
spring.ai.openai.api-key=your-api-key-here
```

### カスタム API キーの構成 {#_custom_api_key_configuration}

ビルダーパターンを使用して、独自の `ApiKey` 実装を持つ `OpenAiChatModel` のカスタムインスタンスを作成できます。

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // API キーを取得するカスタムロジック
        return "your-api-key-here";
    }
};

// カスタム API キーを使用してチャットモデルを作成
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// カスタムチャットモデルを使用して ChatClient を構築
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

これは以下のような場合に役立ちます。

- セキュアなキーストアから API キーを取得する
- API キーを動的にローテーションする
- カスタムの API キー選択ロジックを実装する

## 可観測性（Observability） {#_observability}

Spring AI は、OpenAI 呼び出しごとに 2 つのレイヤーで Micrometer の観測（observations）を発行します。

- ***チャットモデルレイヤー:*** `gen_ai.client.operation` 観測が `OpenAiChatModel.call(…)` または `.stream(…)` への各呼び出しをラップし、リクエストパラメータ、応答メタデータ、およびトークン使用量を保持します。
  タグとメトリクスの完全なセットについては、[可観測性のリファレンス](../../../observability/index.md) を参照してください。
- ***HTTP レイヤー:*** `okhttp.requests` 観測が OpenAI API への各 HTTP 試行をラップし、HTTP メソッド、URI、ステータスコード、および例外のタグを保持します。
  各リクエストは、ダウンストリームサービス（AI ゲートウェイ、OpenAI 互換推論サーバー、プロキシ）に対してネットワーク上で `traceparent` も伝播します。

`spring-boot-starter-actuator` とトレーシングブリッジ（`micrometer-tracing-bridge-otel` または `micrometer-tracing-bridge-brave`）を備えた Spring Boot アプリケーションでは、両方のレイヤーが自動的にワイヤリングされるため、明示的なオプトインは不要です。
非 Boot アプリケーションの場合は、`OpenAiChatModel.builder()` に `ObservationRegistry` を渡します。

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 接続プールメトリクス（オプトイン） {#_connection_pool_metrics_opt_in}

Spring AI はさらに、OkHttp 接続プールのゲージ（`state=active|idle` および `client.kind=sync|async` を持つ `okhttp.pool.connection.count`）をアプリケーションの `MeterRegistry` にバインドできます。
これらは副次的なテレメトリであり、キャパシティチューニングには役立ちますが、トレーシングやリクエストごとのレイテンシには必須ではないため、デフォルトでは無効になっています。

Spring Boot アプリケーションでこれらを有効にするには:

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

非 Boot アプリケーションの場合は、ビルダーに `MeterRegistry` を直接渡します。レジストリが指定されるとゲージがバインドされます。

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP ディスパッチャーエグゼキューター（高度） {#_http_dispatcher_executor_advanced}

デフォルトでは、Spring AI は OkHttp ディスパッチャーのエグゼキューターを管理します。これは無制限のプラットフォームスレッドプールであり、SDK の標準の動作を再現しています。
高い HTTP 並行性を持つワークロードや、Java 21 以降の仮想スレッド（virtual threads）を活用したい場合は、独自の `ExecutorService` を指定できます。

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .httpClientBuilderCustomizer(httpClient -> httpClient
        .dispatcherExecutorService(Executors.newVirtualThreadPerTaskExecutor()))
    .build();
```

同じエグゼキューターが同期クライアントと非同期（ストリーミング）クライアントの両方を支えます。
独自のエグゼキューターを指定した場合、そのライフサイクルは開発者が管理することになります（Spring AI がそのエグゼキューターに対して `shutdown()` を呼び出すことはありません）。
省略された場合は、内部のエグゼキューターが自動的に作成およびクリーンアップされます。

::: warning
***ストリーミング HTTP 観測はチャットモデル観測の配下に親付けされません***

同期呼び出しの場合、`okhttp.requests` スパンは `gen_ai.client.operation` スパンの下に正しくネストされ、完全なトレースツリーが想定どおりに形成されます。

ストリーミング呼び出しの場合、`okhttp.requests` スパンはトリガーされてレジストリに記録され、タイマーは `MeterRegistry` に記録され、アウトバウンドリクエストでは `traceparent` が引き続き伝播されますが、スパンはチャットモデルスパンの下に***ネストされません***。
これは、OpenAI SDK の非同期ストリーミング実装が Spring AI の HTTP クライアントを呼び出す前に `ForkJoinPool.commonPool()` に遷移し、その境界で呼び出し元スレッドの観測コンテキストを失うためです。
Spring AI は HTTP クライアントラッパー内からそのコンテキストを復元できません。

トレーシング UI でストリーミング HTTP スパンと親チャットモデルスパンを関連付ける必要がある場合は、ホスト `api.openai.com` を持つスパン名 `okhttp.requests` でフィルタリングし、トレース ID またはタイムスタンプの範囲によって対応する `gen_ai.client.operation` スパンに結合してください。
ストリーミング向けの組み込みの親リンク機能は、アップストリームの OpenAI Java SDK で対応が進められています。
:::

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用し、`SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで HTTP トランスポートを構成します。
1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、基盤となる `OkHttpClient` が作成される前にそのビルダーをインターセプトできます。
各カスタマイザは、すべての OpenAI モデル（chat、embedding、image、audio、moderation）で使用されるものと同じビルダーを受け取るため、カスタマイズが一様に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型的なユースケースには以下が含まれます。

- OkHttp の `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 非同期 I/O を仮想スレッドにルーティングする）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、または接続プールサイズの設定

複数のカスタマイザが存在する場合、それらは Spring AI 自身のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーのコードが優先されます。

同様のフックは、`OpenAi*Model.Builder` を介してモデルを手動で構成する場合にも利用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```