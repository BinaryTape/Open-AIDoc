# OpenAI Chat

Spring AIは、ChatGPTの開発元であるOpenAIが提供するさまざまなAI言語モデルをサポートしています。OpenAIは、業界をリードするテキスト生成モデルや埋め込み（embeddings）の開発により、AI主導のテキスト生成への関心を呼び起こす重要な役割を果たしてきました。

::: info
バージョン `2.0.0-M5` 以降、Spring AIはすべてのOpenAIモデルの内部処理において公式の `openai-java` SDKを使用しています。この移行はシームレスに行われる見込みであり、OpenAI APIのプロパティやビルダーの既存ユーザーにとって破壊的変更はありません。問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) までご報告ください。
:::

## 前提条件 {#_prerequisites}

ChatGPTモデルにアクセスするには、OpenAIでAPIを作成する必要があります。

[OpenAIサインアップページ](https://platform.openai.com/signup)でアカウントを作成し、[APIキーページ](https://platform.openai.com/account/api-keys)でトークンを生成してください。

Spring AIプロジェクトでは `spring.ai.openai.api-key` という構成プロパティが定義されており、openai.comから取得した `API Key` の値を設定する必要があります。

この構成プロパティは `application.properties` ファイルで設定できます:

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

APIキーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照できます:

```yaml
# application.yml の場合
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 環境または .env ファイルの場合
export OPENAI_API_KEY=<your-openai-api-key>
```

アプリケーションコード内でプログラムによってこの構成を設定することも可能です:

```java
// 安全なソースまたは環境変数からAPIキーを取得
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 接続の詳細（Connection Details） {#_connection_details}

ベースURLとAPIキーは、`OpenAiConnectionDetails` 型のSpring Boot `ConnectionDetails` Beanを通じて解決されます。
デフォルトでは、このBeanは `spring.ai.openai.base-url` および `spring.ai.openai.api-key` プロパティによってサポートされます。
コンテナ内で実行されているOpenAI互換モデルサーバー（例えばTestcontainersやDocker Compose経由）に対して開発またはテストを行うには、そのコンテナを指す独自の `OpenAiConnectionDetails` Beanを宣言します。これは前述の2つのプロパティを上書きしますが、`spring.ai.openai.chat.base-url` や `spring.ai.openai.chat.api-key` などのモデルレベルのオーバーライドは引き続き優先されます。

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

空のAPIキーを設定すると認証が無効になります。これは、ローカルのOpenAI互換サーバーの多くが想定している動作です。

### リポジトリとBOMの追加 {#_add_repositories_and_bom}

Spring AIのアーティファクトは、Maven CentralおよびSpring Snapshotリポジトリで公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AIはプロジェクト全体で一貫したバージョンのSpring AIが使用されるようにするBOM（部品表: Bill of Materials）を提供しています。ビルドシステムにSpring AI BOMを追加するには、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

::: info
Spring AIの自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AIは、OpenAI Chat Client用のSpring Boot自動構成を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` またはGradle `build.gradle` ビルドファイルに以下の依存関係を追加します:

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
ビルドファイルにSpring AI BOMを追加するには、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、OpenAIチャットモデルのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | リトライ試行の最大回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ時間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではないHTTPステータスコードのリスト（例: NonTransientAiException をスローする）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべきHTTPステータスコードのリスト（例: TransientAiException をスローする）。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAIへの接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | APIキー | - |
| spring.ai.openai.organization-id | 任意で、APIリクエストに使用する組織（organization）を指定できます。 | - |
| spring.ai.openai.project-id | 任意で、APIリクエストに使用するプロジェクトを指定できます。 | - |
| spring.ai.openai.timeout | OpenAIクライアントのリクエストタイムアウト。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAIクライアントの最大リトライ回数。 | 3 |
| spring.ai.openai.proxy | OpenAIクライアントのプロキシ設定。 | - |
| spring.ai.openai.custom-headers | OpenAIクライアントのリクエストに追加するカスタムHTTPヘッダー。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 基礎となるOkHttpクライアントのコネクションプールメトリクスを有効にするかどうか。 | false |

::: tip
複数の組織に所属しているユーザー（またはレガシーユーザーAPIキーを介してプロジェクトにアクセスしているユーザー）は、任意でAPIリクエストに使用する組織とプロジェクトを指定できます。
これらのAPIリクエストによる使用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

#### User-Agentヘッダー {#_user_agent_header}

Spring AIは、OpenAIへのすべてのリクエストに `User-Agent: spring-ai` ヘッダーを自動的に送信します。
これにより、OpenAIは分析やサポートの目的でSpring AIから発信されたリクエストを識別できるようになります。
このヘッダーは自動的に送信されるため、Spring AIユーザーによる設定は不要です。

OpenAI互換サービスを構築しているAPIプロバイダーの場合は、サーバーへの受信リクエストから `User-Agent` HTTPヘッダーを読み取ることでSpring AIの使用状況を追跡できます。

#### 構成プロパティ {#_configuration_properties}

::: info
チャット自動構成の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つ最上位プロパティによって構成されるようになりました。

有効にする場合: `spring.ai.model.chat=openai`（デフォルトで有効）

無効にする場合: `spring.ai.model.chat=none`（または openai に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.chat` は、OpenAIのチャットモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（削除され無効化） | OpenAIチャットモデルを有効化する。 | true |
| spring.ai.model.chat | OpenAIチャットモデルを有効化する。 | openai |
| spring.ai.openai.chat.base-url | `spring.ai.openai.base-url` プロパティを上書きしてチャット固有のURLを指定する任意のオーバーライド。 | - |
| spring.ai.openai.chat.api-key | `spring.ai.openai.api-key` を上書きしてチャット固有のAPIキーを指定する任意のオーバーライド。 | - |
| spring.ai.openai.chat.organization-id | 任意で、APIリクエストに使用する組織を指定できます。 | - |
| spring.ai.openai.chat.project-id | 任意で、APIリクエストに使用するプロジェクトを指定できます。 | - |
| spring.ai.openai.chat.model | 使用するOpenAIチャットモデルの名前。`gpt-5-mini`、`gpt-4o`、`gpt-4o-mini`、`gpt-4-turbo` などのモデルから選択できます。詳細については[モデル](https://platform.openai.com/docs/models)ページを参照してください。 | `gpt-5-mini` |
| spring.ai.openai.chat.temperature | 生成される補完の見かけ上の創造性を制御するサンプリング温度。値が高いほど出力がランダムになり、低いほど結果がより集中的かつ決定的になります。これら2つの設定の相互作用は予測が難しいため、同じ補完リクエストで `temperature` と `top_p` の両方を変更することは推奨されません。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0から2.0までの数値。正の値を指定すると、これまでのテキスト内での既存の出現頻度に基づいて新しいトークンにペナルティが課され、モデルが同じ行を逐語的に繰り返す可能性が低くなります。 | 0.0f |
| spring.ai.openai.chat.logit-bias | 補完に特定のトークンが表示される確率を変更します。 | - |
| spring.ai.openai.chat.max-tokens | チャット補完で生成するトークンの最大数。入力トークンと生成トークンの合計長は、モデルのコンテキスト長によって制限されます。**非推論モデル用**（例: gpt-4o, gpt-3.5-turbo）。**推論モデルには使用できません**（例: o1, o3, o4-miniシリーズ）。**maxCompletionTokensとは排他的**であり、両方を設定するとAPIエラーになります。 | - |
| spring.ai.openai.chat.max-completion-tokens | 可視の出力トークンと推論トークンを含む、補完のために生成可能なトークン数の上限。**推論モデルでは必須**（例: o1, o3, o4-miniシリーズ）。**非推論モデルには使用できません**（例: gpt-4o, gpt-3.5-turbo）。**maxTokensとは排他的**であり、両方を設定するとAPIエラーになります。 | - |
| spring.ai.openai.chat.n | 入力メッセージごとに生成するチャット補完の選択肢の数。すべての選択肢にわたって生成されたトークンの数に基づいて課金されることに注意してください。コストを最小限に抑えるには、`n` を1のままにしておきます。 | 1 |
| spring.ai.openai.chat.store | モデルでの使用のためにこのチャット補完リクエストの出力を保存するかどうか。 | false |
| spring.ai.openai.chat.metadata | チャット補完ダッシュボードで補完をフィルタリングするために使用される、開発者が定義したタグと値。 | 空のマップ |
| spring.ai.openai.chat.output-modalities | このリクエストでモデルに生成させたい出力タイプ。ほとんどのモデルはデフォルトであるテキストの生成に対応しています。`gpt-audio` モデルは音声の生成にも使用できます。このモデルにテキストと音声の両方の応答を生成させるようリクエストするには、`text`, `audio` を使用できます。ストリーミングではサポートされていません。 | - |
| spring.ai.openai.chat.output-audio | 音声生成用の音声パラメータ。`output-modalities` に `audio` を指定して音声出力をリクエストする場合に必須です。`gpt-audio` モデルが必要であり、ストリーミング補完ではサポートされていません。 | - |
| spring.ai.openai.chat.presence-penalty | -2.0から2.0までの数値。正の値を指定すると、これまでのテキストに現れているかどうかに基づいて新しいトークンにペナルティが課され、モデルが新しいトピックについて話す可能性が高くなります。 | - |
| spring.ai.openai.chat.response-format.type | `GPT-4o`、`GPT-4o mini`、`GPT-4 Turbo`、および `gpt-3.5-turbo-1106` より新しいすべての `GPT-3.5 Turbo` モデルと互換性があります。`JSON_OBJECT` タイプはJSONモードを有効にし、モデルが生成するメッセージが有効なJSONであることを保証します。`JSON_SCHEMA` タイプは[構造化出力（Structured Outputs）](https://platform.openai.com/docs/guides/structured-outputs)を有効にし、モデルが提供されたJSONスキーマに一致することを保証します。JSON_SCHEMA タイプでは、`responseFormat.schema` プロパティの設定も必要です。 | - |
| spring.ai.openai.chat.response-format.name | レスポンス形式のスキーマ名。`responseFormat.type=JSON_SCHEMA` の場合のみ適用可能。 | custom_schema |
| spring.ai.openai.chat.response-format.schema | レスポンス形式のJSONスキーマ。`responseFormat.type=JSON_SCHEMA` の場合のみ適用可能。 | - |
| spring.ai.openai.chat.response-format.strict | レスポンス形式のJSONスキーマ遵守の厳格度。`responseFormat.type=JSON_SCHEMA` の場合のみ適用可能。 | - |
| spring.ai.openai.chat.seed | この機能はベータ版です。指定された場合、システムは決定論的にサンプリングするよう最善を尽くし、同じシードとパラメータによる繰り返しのリクエストが同じ結果を返すようにします。 | - |
| spring.ai.openai.chat.stop | APIがそれ以降のトークン生成を停止する、最大4つのシーケンス。 | - |
| spring.ai.openai.chat.top-p | 温度（temperature）によるサンプリングの代替手段（核サンプリング: nucleus sampling と呼ばれる）。モデルは `top_p` の確率質量を持つトークンの結果を考慮します。つまり、0.1は上位10%の確率質量を構成するトークンのみが考慮されることを意味します。一般的には、これか `temperature` のどちらか一方のみを変更することを推奨します。 | - |
| spring.ai.openai.chat.tools | モデルが呼び出す可能性のあるツールのリスト。現在、ツールとしては関数（function）のみがサポートされています。これを使用して、モデルがJSON入力を生成可能な関数のリストを提供します。 | - |
| spring.ai.openai.chat.tool-choice | モデルによってどの関数が呼び出されるか（呼び出されないか）を制御します。`none` はモデルが関数を呼び出さず、代わりにメッセージを生成することを意味します。`auto` はモデルがメッセージの生成か関数の呼び出しのいずれかを選択できることを意味します。`{"type": "function", "function": {"name": "my_function"}}` のように特定の関数を指定すると、モデルはその関数を強制的に呼び出します。関数が存在しない場合のデフォルトは `none` です。関数が存在する場合のデフォルトは `auto` です。 | - |
| spring.ai.openai.chat.user | エンドユーザーを表す一意の識別子。OpenAIが悪用を監視および検出するのに役立ちます。 | - |
| spring.ai.openai.chat.stream-usage | （ストリーミングのみ）リクエスト全体に関するトークン使用状況の統計を含む追加のチャンクを追加するように設定します。このチャンクの `choices` フィールドは空の配列となり、他のすべてのチャンクにも usage フィールドが含まれますが、その値は null になります。 | false |
| spring.ai.openai.chat.parallel-tool-calls | ツール使用時に[並列関数呼び出し（parallel function calling）](https://platform.openai.com/docs/guides/function-calling/parallel-function-calling)を有効にするかどうか。 | true |
| spring.ai.openai.chat.reasoning-effort | これをサポートするモデルの推論エフォート（reasoning effort）を制御します。値はOpenAI Chat Completions APIにそのまま転送されます。選択したモデルでサポートされている値のみを使用してください。推論が有効な際に関数ツールをサポートしないモデルの場合は、これを `none` に設定するか、互換性のあるAPI/モデルの組み合わせを使用してください。 | - |
| spring.ai.openai.chat.prompt-cache-key | 類似リクエストのキャッシュヒット率を最適化するためにOpenAIによって使用されるキャッシュキー。レイテンシを改善し、コストを削減します。キャッシュの目的で非推奨となった `user` フィールドを置き換えます。[詳細はこちら](https://platform.openai.com/docs/guides/prompt-caching)。 | - |
| spring.ai.openai.chat.safety-identifier | 利用規約に違反しているユーザーをOpenAIが検出するのに役立つ安定した識別子。ハッシュ化された値（ハッシュ化されたユーザー名やメールアドレスなど）にする必要があります。安全性追跡の目的で非推奨となった `user` フィールドを置き換えます。[詳細はこちら](https://platform.openai.com/docs/guides/safety-best-practices#safety-identifiers)。 | - |
| spring.ai.openai.chat.http-headers | チャット補完リクエストに追加する任意のHTTPヘッダー。`api-key` を上書きするには `Authorization` ヘッダーキーを使用し、キー値にはプレフィックスとして `Bearer ` を付与する必要があります。 | - |
| spring.ai.openai.chat.tool-callbacks | ChatModelに登録するツールコールバック（Tool Callback）。 | - |
| spring.ai.openai.chat.service-tier | リクエストの処理に使用される[処理タイプ](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)を指定します。 | - |
| spring.ai.openai.chat.extra-body | リクエストに含める追加パラメータ。JSONリクエストの最上位にフラット化される任意のキーと値のペアを受け入れます。標準のOpenAI APIを超えるパラメータをサポートするOpenAI互換サーバー（vLLM、Ollamaなど）での使用を目的としています。公式のOpenAI APIは未知のパラメータを400エラーで拒否します。詳細は[OpenAI互換サーバーでの追加パラメータの使用](#openai-compatible-servers)を参照してください。 | - |
| spring.ai.openai.chat.replay-reasoning-content | 前のアシスタントメッセージの推論コンテンツを、次のリクエストの `reasoning_content` プロパティとして送り返すかどうか。DeepSeekの思考モードなどのOpenAI互換の推論エンドポイントではこのプロパティが必須であり、これがないリクエストは拒否されますが、Groqなどの他のエンドポイントではこのプロパティ自体が拒否されます。後者の場合は `false` に設定してください。デフォルトでは、存在する場合は常に再送（リプレイ）されます。 | - |

::: info
OpenAI互換APIを公開しているローカルのDocker Model Runnerを使用する場合、サーバーが要求していればベースURLに `/v1` を追加する必要がある場合があります。
例えば、`http://localhost:12434/engines` ではなく `spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1` とします。
:::

::: info
`gpt-5`、`gpt-5-mini`、`gpt-5-nano` などのGPT-5モデルを使用する場合、`temperature` パラメータはサポートされません。
これらのモデルは推論用に最適化されており、temperatureを使用しません。
temperatureの値を指定するとエラーになります。
対照的に、`gpt-5-chat` のような対話型モデルは `temperature` パラメータをサポートしています。
:::

::: info
`ChatModel` および `EmbeddingModel` 実装に対して、共通の `spring.ai.openai.base-url` と `spring.ai.openai.api-key` をオーバーライドできます。
`spring.ai.openai.chat.base-url` および `spring.ai.openai.chat.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルやモデルエンドポイントごとに異なるOpenAIアカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.openai.chat` で始まるすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時にオーバーライドできます。
:::

### トークン制限パラメータ: モデル固有の使用方法 {#_token_limit_parameters_model_specific_usage}

OpenAIは、トークン生成制限を制御するために相互排他的な2つのパラメータを提供しています:

| パラメータ | ユースケース | 互換性のあるモデル |
| --- | --- | --- |
| `maxTokens` | 非推論モデル | gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo |
| `maxCompletionTokens` | 推論モデル | o1, o1-mini, o1-preview, o3, o4-mini シリーズ |

::: warning
これらのパラメータは***相互排他的***です。両方を設定すると、OpenAIからAPIエラーが返されます。
:::

#### 使用例 {#_usage_examples}

***非推論モデルの場合 (gpt-4o, gpt-3.5-turbo):***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Explain quantum computing in simple terms.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .maxTokens(150)  // 非推論モデルには maxTokens を使用
        .build()
    ));
```

***推論モデルの場合 (o1, o3 シリーズ):***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("o1-preview")
            .maxCompletionTokens(1000)  // 推論モデルには maxCompletionTokens を使用
        .build()
    ));
```

***Builder パターンの検証:***
OpenAIのChatOptionsビルダーは、「後勝ち（最後に設定されたものが優先）」のアプローチによって相互排他性を自動的に適用します:

```java
// これにより maxTokens が自動的にクリアされ、maxCompletionTokens が使用されます
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)           // 最初に設定
    .maxCompletionTokens(200) // これにより maxTokens がクリアされ、警告がログ出力されます
    .build();

// 結果: maxTokens = null, maxCompletionTokens = 200
```

## ランタイムオプション {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) クラスは、使用するモデル、temperature、frequency penaltyなどのモデル構成を提供します。

起動時には、デフォルトのオプションを `OpenAiChatModel(api, options)` コンストラクタまたは `spring.ai.openai.chat.*` プロパティで構成できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトのモデルとtemperatureをオーバーライドするには、以下のようにします:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .temperature(0.4)
        .build()
    ));
```

::: tip
モデル固有の [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## レート制限メタデータ {#_rate_limit_metadata}

OpenAIは、現在のリクエストおよびトークンのバジェットを[レート制限レスポンスヘッダー](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)で報告します。
Spring AIは、標準の `ChatResponseMetadata#getRateLimit()` アクセサを通じてこれらを公開しており、これらのヘッダーから設定された `OpenAiRateLimit` を返します。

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

レスポンスにレート制限ヘッダーが含まれていない場合、`getRateLimit()` は代わりに `EmptyRateLimit` インスタンスを返します。

::: info
レート制限メタデータは `call(Prompt)` でのみ設定されます。
`stream(Prompt)` でこれを読み取るにはSDKのブロッキングストリーミングレスポンスが必要となり、ストリーム全体の間ワーカースレッドが占有されてしまうため、`stream(Prompt)` は `EmptyRateLimit` を報告します。
:::

## ツール呼び出し（Tool Calling） {#_tool_calling}

`OpenAiChatModel` はツール呼び出しをサポートしています。モデルはツールの実行をリクエストできますが、自身でツールを実行することはありません。実行はSpring AIが処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します（詳細は[ツール呼び出し](../tools.md)を参照）。ループを自分で制御する低レベルの制御については、[ChatModelのツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

## マルチモーダル {#_multimodal}

マルチモーダルとは、テキスト、画像、音声、その他のデータ形式を含む多様なソースからの情報を同時に理解および処理するモデルの能力を指します。
OpenAIは、テキスト、ビジョン（画像）、および音声の入力モダリティをサポートしています。

### ビジョン（Vision） {#_vision}

ビジョンのマルチモーダルサポートを提供するOpenAIモデルには、`gpt-4`、`gpt-4o`、`gpt-4o-mini` などがあります。
詳細については[Vision](https://platform.openai.com/docs/guides/vision)ガイドを参照してください。

OpenAIの[User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)では、Base64エンコードされた画像または画像URLのリストをメッセージに含めることができます。
Spring AIの [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) タイプを導入することでマルチモーダルAIモデルを容易に扱えるようにしています。
このタイプは、生のメディアデータ用のSpringの `org.springframework.util.MimeType` および `org.springframework.core.io.Resource` を利用して、メッセージ内のメディア添付ファイルに関するデータと詳細をカプセル化します。

以下は、[OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293) から抜粋したコード例であり、`gpt-4o` モデルを使用してユーザーテキストと画像を組み合わせる方法を示しています。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

ユーザーメッセージのコンテンツパートは、その[メッセージパート](../chatmodel.md#message-parts)の順序で送信されるため、テキストと画像を交互に配置できます。
`UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))` で構築されたメッセージは、テキスト、画像、テキストの順でモデルに届きます。
コンストラクタまたは `text(…)` および `media(…)` セッターで構築されたメッセージは、テキストの後にメディアという順序を維持します。

::: tip
GPT_4_VISION_PREVIEWは、2024年6月17日以降、このモデルの既存ユーザーのみが引き続き利用できます。既存ユーザーでない場合は、GPT_4_OまたはGPT_4_TURBOモデルを使用してください。詳細については[こちら](https://platform.openai.com/docs/deprecations/2024-06-06-gpt-4-32k-and-vision-preview-models)を参照してください。
:::

あるいは、`gpt-4o` モデルを使用して画像URLを使用する場合の同等のコードです:

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

::: tip
複数の画像を渡すことも可能です。
:::

この例では、モデルが入力として `multimodal.test.png` 画像を受け取ります:

![Multimodal Test Image](/spring-ai/multimodal.test.png)

テキストメッセージ「Explain what do you see on this picture?」とともに渡されると、以下のようなレスポンスが生成されます:

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 音声（Audio） {#_audio}

入力音声のマルチモーダルサポートを提供するOpenAIモデルには、`gpt-audio` が含まれます。
詳細については[Audio](https://platform.openai.com/docs/guides/audio)ガイドを参照してください。

OpenAIの[User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)では、Base64エンコードされた音声ファイルのリストをメッセージに含めることができます。
Spring AIの [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) タイプを導入することでマルチモーダルAIモデルを容易に扱えるようにしています。
このタイプは、生のメディアデータ用のSpringの `org.springframework.util.MimeType` および `org.springframework.core.io.Resource` を利用して、メッセージ内のメディア添付ファイルに関するデータと詳細をカプセル化します。
現在、OpenAIは `audio/mp3` および `audio/wav` のメディアタイプのみをサポートしています。

以下は、[OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442) から抜粋したコード例であり、`gpt-audio` モデルを使用してユーザーテキストと音声ファイルを組み合わせる方法を示しています。

```java
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = new UserMessage("What is this recording about?",
        List.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)));

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio").build()));
```

::: tip
複数の音声ファイルを渡すことも可能です。
:::

### 出力音声（Output Audio） {#_output_audio}

入力音声のマルチモーダルサポートを提供するOpenAIモデルには、`gpt-audio` が含まれます。
詳細については[Audio](https://platform.openai.com/docs/guides/audio)ガイドを参照してください。

OpenAIの[Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)には、Base64エンコードされた音声ファイルのリストをメッセージに含めることができます。
Spring AIの [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) タイプを導入することでマルチモーダルAIモデルを容易に扱えるようにしています。
このタイプは、生のメディアデータ用のSpringの `org.springframework.util.MimeType` および `org.springframework.core.io.Resource` を利用して、メッセージ内のメディア添付ファイルに関するデータと詳細をカプセル化します。
現在、OpenAIは `audio/mp3` および `audio/wav` の音声タイプのみをサポートしています。

以下は、`gpt-audio` モデルを使用して、ユーザーテキストに対して音声のバイト配列とともに応答を得るコード例です:

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 音声の書き起こし（トランスクリプト）

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 音声データ
```

音声出力を生成するには、`OpenAiChatOptions` で `audio` モダリティを指定する必要があります。
`AudioParameters` クラスは、音声出力用の音声（voice）および音声フォーマットを提供します。

## メッセージパート（Message Parts） {#message-parts}

レスポンスの各選択肢（choice）は `Generation` であり、その `AssistantMessage` は選択肢を順序付けられた[メッセージパート](../chatmodel.md#message-parts)として保持します:

| Chat Completionsフィールド | メッセージパート |
| --- | --- |
| `reasoning_content` または `reasoning`（OpenAI互換サーバーのみ） | 推論テキストを含みペイロードを持たない `ReasoningPart` |
| `content` | `TextPart` |
| `function` ツール呼び出し | `ToolCallPart`。ツール呼び出しの追加フィールドが存在する場合、それらは `OpaquePayload` となります（[OpenAI互換プロバイダー向けのツール呼び出し追加プロパティ](#tool-call-additional-properties)を参照） |
| `audio` | `MediaPart` |

各パートは、推論、テキスト、ツール呼び出し、音声の順序に従います。
コンテンツのない選択肢には `TextPart` がありませんが、従来と同様に `getText()` は空文字列を返します。

アシスタントメッセージが送り返される際、APIにはそれらをインターリーブする（交互に挟む）手段がないため、各パートは単一のChat Completionsメッセージにまとめられます:

- テキストパートは結合されて `content` になります。
- 推論パートは結合されて `reasoning_content` になります。ただし、別のプロバイダーがその一部に署名している場合（例: Anthropicの思考など。この場合は推論は送信されません）、またはリプレイがオフになっている場合を除きます（[マルチターンの会話における推論コンテンツの再送](#replay-reasoning-content)を参照）。
- `ToolCallPart` は `tool_calls` になり、追加フィールドが復元されます。
- メディアおよびその他のパートは送信されません。

::: info
ペイロードのない推論パートは任意のプロバイダーに再送可能です。そのため、別のチャットモデルが署名なしで生成した推論は、履歴が `OpenAiChatModel` にリプレイされる際に `reasoning_content` として送信されます。
一例として、Responses互換サーバーの背後にある `gpt-oss` のようなオープンウェイトモデルが返すような、推論項目に暗号化コンテンツが含まれていない `OpenAiResponsesChatModel` ターンの推論テキストがあります。
ターゲットとしているサーバーがそのフィールドを拒否する場合は、`replayReasoningContent` を `false` に設定してください（[マルチターンの会話における推論コンテンツの再送](#replay-reasoning-content)を参照）。
:::

ストリーミング時、各チャンクの推論およびテキストの差分（delta）は、合成インデックスが付与された部分的なパートとなるため、`MessageAggregator` が1つの `ReasoningPart` と1つの `TextPart` を再構築します。
ツール呼び出しのストリーミング中、引数の各差分は部分的な `ToolCallPart` として即座に到着しますが、これは表示専用でありツール呼び出しそのものではありません（[ストリーミングツール呼び出し引数](../tools.md#streaming-tool-call-arguments)を参照）。
モデルがツール呼び出しを終了すると、差分と同じインデックスの完全な `ToolCallPart` を含むもう1つのチャンクが届き、`getToolCalls()` によって返されるのはこれらのみとなります。

## 構造化出力（Structured Outputs） {#_structured_outputs}

OpenAIは、モデルが提供された `JSON Schema` に厳密に準拠したレスポンスを生成することを保証するカスタム[構造化出力（Structured Outputs）](https://platform.openai.com/docs/guides/structured-outputs) APIを提供しています。
既存のSpring AIのモデルに依存しない[構造化出力](../structured-output.md)に加えて、これらのAPIは強化された制御と精度を提供します。

::: info
現在、OpenAIは[JSON Schema言語のサブセット](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)形式をサポートしています。
:::

### 構成 {#_configuration}

Spring AIでは、`OpenAiChatOptions` ビルダーを使用してプログラムでレスポンス形式を構成するか、アプリケーションプロパティを通じて構成することができます。

#### Chat Optionsビルダーの使用 {#_using_the_chat_options_builder}

以下に示すように、`OpenAiChatOptions` ビルダーを使用してプログラムでレスポンス形式を設定できます:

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
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
```

::: info
OpenAIの[JSON Schema言語のサブセット](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)形式に準拠してください。
:::

#### BeanOutputConverterユーティリティとの統合 {#_integrating_with_beanoutputconverter_utilities}

既存の [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) ユーティリティを利用して、ドメインオブジェクトからJSONスキーマを自動的に生成し、後で構造化されたレスポンスをドメイン固有のインスタンスに変換することができます:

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

var jsonSchema = this.outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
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
		.model(ChatModel.GPT_4_O_MINI)
		.responseFormat(ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, jsonSchema))
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
JSON Schemaでは任意ですが、OpenAIは構造化レスポンスが正しく機能するために必須フィールド（required fields）を[義務付けています](https://platform.openai.com/docs/guides/structured-outputs/all-fields-must-be-required#all-fields-must-be-required)。Kotlinのリフレクションは、型のnull許容性やパラメータのデフォルト値に基づいてプロパティが必須かどうかを推論するため、ほとんどのユースケースでは `@get:JsonProperty(required = true)` は必要ありません。`@get:JsonProperty(value = "custom_name")` はプロパティ名をカスタマイズするのに便利です。この `@get:` 構文を使用して関連するゲッターにアノテーションを生成するようにしてください。詳細は[関連ドキュメント](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)を参照してください。
:::

#### アプリケーションプロパティ経由での構成 {#_configuring_via_application_properties}

あるいは、OpenAIの自動構成を使用する場合、以下のアプリケーションプロパティを通じて目的のレスポンス形式を構成できます:

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.name=MySchemaName
spring.ai.openai.chat.response-format.schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## サンプルコントローラー {#_sample_controller}

新しいSpring Bootプロジェクトを[作成](https://start.spring.io/)し、pom（またはgradle）の依存関係に `spring-ai-starter-model-openai` を追加します。

OpenAIチャットモデルを有効化および構成するために、`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加します:

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o
spring.ai.openai.chat.temperature=0.7
```

::: tip
`api-key` はご自身のOpenAI認証情報に置き換えてください。
:::

これにより、クラスにインジェクト可能な `OpenAiChatModel` 実装が作成されます。
以下は、テキスト生成のためにチャットモデルを使用するシンプルな `@RestController` クラスの例です。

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

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) は `ChatModel` および `StreamingChatModel` を実装しており、OpenAIサービスへの接続に[低レベルAPI](#low-level-api)を使用します。

プロジェクトのMaven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

またはGradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`OpenAiChatModel` を作成し、テキスト生成に使用します:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-4o-mini")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスを使用する場合
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` はチャットリクエストの構成情報を提供します。
`OpenAiChatOptions.Builder` は、チャット設定用の流れるような（fluent）オプションビルダーです。

## APIキーの管理 {#_api_key_management}

Spring AIは、`ApiKey` インターフェースとその実装を通じて柔軟なAPIキー管理を提供します。デフォルトの実装である `SimpleApiKey` はほとんどのユースケースに適していますが、より複雑なシナリオ向けにカスタム実装を作成することもできます。

### デフォルト構成 {#_default_configuration}

デフォルトでは、Spring Bootの自動構成は `spring.ai.openai.api-key` プロパティを使用してAPIキーBeanを作成します:

```properties
spring.ai.openai.api-key=your-api-key-here
```

### カスタムAPIキー構成 {#_custom_api_key_configuration}

ビルダーパターンを使用することで、独自の `ApiKey` 実装を持つ `OpenAiChatModel` のカスタムインスタンスを作成できます:

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // APIキーを取得するカスタムロジック
        return "your-api-key-here";
    }
};

// カスタムAPIキーを使用してチャットモデルを作成
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// カスタムチャットモデルを使用してChatClientをビルド
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

これは以下のような場合に役立ちます:

- 安全なキーストアからAPIキーを取得する
- APIキーを動的にローテーションする
- カスタムのAPIキー選択ロジックを実装する

## 可観測性（Observability） {#_observability}

Spring AIは、OpenAIの呼び出しごとに2つのレイヤーでMicrometerのオブザベーション（observations）を発行します:

- ***チャットモデルレイヤー:*** `gen_ai.client.operation` オブザベーションが `OpenAiChatModel.call(…)` または `.stream(…)` のすべての呼び出しをラップし、リクエストパラメータ、レスポンスメタデータ、およびトークン使用量を伝達します。タグとメトリクスの完全なセットについては、[可観測性リファレンス](../../observability/index.md)を参照してください。
- ***HTTPレイヤー:*** `okhttp.requests` オブザベーションがOpenAI APIへのすべてのHTTP試行をラップし、HTTPメソッド、URI、ステータスコード、および例外タグを伝達します。また、各リクエストは通信経路上で後続のサービス（AIゲートウェイ、OpenAI互換推論サーバー、プロキシ）に対して `traceparent` を伝播します。

`spring-boot-starter-actuator` とトレーシングブリッジ（`micrometer-tracing-bridge-otel` または `micrometer-tracing-bridge-brave`）を備えたSpring Bootアプリケーションでは、両方のレイヤーが自動的に接続されるため、明示的なオプトインは不要です。
非Bootアプリケーションの場合は、`OpenAiChatModel.builder()` に `ObservationRegistry` を渡します:

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### コネクションプールメトリクス（オプトイン） {#_connection_pool_metrics_opt_in}

Spring AIはさらに、OkHttpのコネクションプールゲージ（`state=active|idle` および `client.kind=sync|async` を持つ `okhttp.pool.connection.count`）をアプリケーションの `MeterRegistry` にバインドできます。
これらは二次的なテレメトリであり、キャパシティのチューニングには役立ちますが、トレーシングやリクエストごとのレイテンシには必須ではないため、デフォルトでは無効になっています。

Spring Bootアプリケーションでこれらを有効にするには:

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

非Bootアプリケーションの場合は、ビルダーに `MeterRegistry` を直接渡します。レジストリが提供されるとゲージがバインドされます:

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTPディスパッチャーエグゼキューター（高度な設定） {#_http_dispatcher_executor_advanced}

デフォルトでは、Spring AIはOkHttpディスパッチャーのエグゼキューター（プラットフォームスレッドの無制限プールであり、SDKの標準の動作を再現したもの）を管理します。
HTTP並行性が高いワークロードや、Java 21以降の仮想スレッド（virtual threads）を活用したい場合は、独自の `ExecutorService` を指定できます:

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同じエグゼキューターが同期クライアントと非同期（ストリーミング）クライアントの両方をバックアップします。
独自のエグゼキューターを提供する場合、そのライフサイクルは開発者が管理することになります（Spring AIがそのエグゼキューターに対して `shutdown()` を呼び出すことはありません）。
省略された場合は、内部エグゼキューターが自動的に作成および破棄されます。

::: warning
***ストリーミングのHTTPオブザベーションはチャットモデルオブザベーションの下に親付けされません***

同期呼び出しの場合、`okhttp.requests` スパンは `gen_ai.client.operation` スパンの下に正しくネストされ、完全なトレースツリーが期待通りに形成されます。

ストリーミング呼び出しの場合、`okhttp.requests` スパンが発行されてレジストリに記録され、タイマーが `MeterRegistry` に記録され、送信リクエストで `traceparent` が伝播されますが、このスパンはチャットモデルのスパンの下にネスト***されません***。
これは、OpenAI SDKの非同期ストリーミング実装がSpring AIのHTTPクライアントを呼び出す前に `ForkJoinPool.commonPool()` に切り替わり、その境界で呼び出し元スレッドのオブザベーションコンテキストが破棄されるためです。
Spring AIは、自身のHTTPクライアントラッパー内からそのコンテキストを復元することはできません。

トレーシングUIでストリーミングHTTPスパンを親のチャットモデルスパンと関連付ける必要がある場合は、ホスト `api.openai.com` を持つスパン名 `okhttp.requests` でフィルタリングし、トレースIDまたはタイムスタンプの範囲によって対応する `gen_ai.client.operation` スパンに結合してください。
ストリーミングにおける組み込みの親リンクは、OpenAI Java SDKの上流で対応が進められています。
:::

## HTTPクライアントのカスタマイズ {#_customizing_the_http_client}

Spring AIは内部で公式の `openai-java` SDKを使用し、そのHTTPトランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタムOkHttpクライアントで構成します。
1つ以上の `OpenAiHttpClientBuilderCustomizer` Beanを公開することで、基盤となる `OkHttpClient` が作成される前にそのビルダーをインターセプトできます。
各カスタマイザーは、すべてのOpenAIモデル（チャット、埋め込み、画像、音声、モデレーション）で使用されるのと同じビルダーを受け取るため、カスタマイズが一様に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型的なユースケースには以下が含まれます:

- OkHttpの `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッド経由で非同期I/Oをルーティングするため）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、またはコネクションプールサイズの設定

複数のカスタマイザーが存在する場合、それらはSpring AI独自のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードの設定が優先されます。

`OpenAi*Model.Builder` を介してモデルを手動で構成する場合にも、同じフックを利用できます:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## OpenAI互換サーバーでの追加パラメータの使用 {#openai-compatible-servers}

vLLMやOllamaなどのOpenAI互換推論サーバーは、OpenAIの標準APIで定義されているパラメータ以外の追加パラメータをサポートしていることがよくあります。
例えば、これらのサーバーは、公式のOpenAI APIが認識しない `top_k` や `repetition_penalty`、その他のサンプリング制御パラメータを受け付ける場合があります。

`extraBody` オプションを使用すると、これらのサーバーに任意のパラメータを渡すことができます。
`extraBody` で提供されたキーと値のペアはJSONリクエストの最上位に含まれるため、Spring AIのOpenAIクライアントを使用しながら、サーバー固有の機能を活用できます。

::: warning
`extraBody` パラメータはOpenAI互換サーバーでの使用を目的としており、公式のOpenAI API向けではありません。
公式のOpenAI APIは厳格なバリデーションを適用するため、認識されないフィールドが含まれている場合はHTTP 400エラー（`"Unknown parameter: 'extra_body'"`）を返します。

公式のOpenAI APIと通信している場合は、`extraBody` パラメータを***絶対に***設定しないでください。

また、`extraBody` のMapはシリアライズ時にJSONリクエストの最上位に意図的にフラット化されることにも注意してください。そのため、`extraBody(Map.of("custom_flag", true))` を設定すると、JSONペイロードのルートに `{"custom_flag": true}` が出力され、公式SDKの動作と一致します。
:::

### プロパティによる構成 {#_configuration_with_properties}

Spring Bootプロパティを使用して追加のパラメータを構成できます。
`spring.ai.openai.chat.extra-body` の下にある各プロパティは、リクエストの最上位パラメータになります:

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

この構成により、以下のようなJSONリクエストが生成されます:

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

### ビルダーによるランタイム構成 {#_runtime_configuration_with_builder}

オプションビルダーを使用して、実行時に追加パラメータを指定することもできます:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

### 例: vLLMサーバー {#_example_vllm_server}

Llamaモデルを使用してvLLMを実行する場合、vLLM固有のサンプリングパラメータを使用したい場合があります:

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

サポートされているサンプリングパラメータの完全なリストについては、[vLLMドキュメント](https://docs.vllm.ai/en/latest/)を参照してください。

### 例: Ollamaサーバー {#_example_ollama_server}

OpenAI互換エンドポイントを介してOllamaを使用する場合、Ollama固有のパラメータを渡すことができます:

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

利用可能なパラメータについては、[Ollama APIドキュメント](https://github.com/ollama/ollama/blob/main/docs/api.md)を参照してください。

::: info
`extraBody` パラメータは任意の `Map<String, Object>` を受け付けるため、ターゲットサーバーがサポートするパラメータであれば何でも渡すことができます。
Spring AIはこれらのパラメータを検証せず、直接サーバーに渡します。
この設計により、多様なOpenAI互換実装を操作する際の柔軟性が最大化されます。
:::

### 推論モデルからの推論コンテンツ（Reasoning Content） {#_reasoning_content_from_reasoning_models}

推論モデルをサポートする一部のOpenAI互換サーバー（DeepSeek R1、推論パーサーを備えたvLLMなど）は、APIレスポンスの `reasoning_content` フィールドを介してモデル内部の思考プロセス（chain of thought）を公開します。
このフィールドには、モデルが最終的な答えに到達するために使用した段階的な推論プロセスが含まれます。

Spring AIはこのフィールドを `AssistantMessage` の `ReasoningPart` にマッピングし、`getReasoning()` から利用できるようにします。
同じテキストは、`AssistantMessage` メタデータの `reasoningContent` キーにも書き込まれます。
そのメタデータキーは非推奨であり、将来のリリースで削除される予定です。新しいコードではパーツを読み取るようにしてください。

::: warning
***`reasoning_content` の利用可能性に関する重要な違い:***

- ***OpenAI互換サーバー*** (DeepSeek, vLLM): Chat Completions APIレスポンスで `reasoning_content` を公開します ✅
- ***公式OpenAIモデル*** (GPT-5, o1, o3): Chat Completions APIレスポンスで推論テキストを公開***しません*** ❌

公式のOpenAI推論モデルは、Chat Completions APIを使用する場合、思考プロセスのコンテンツを非表示にします。
利用状況の統計で `reasoning_tokens` の数のみを公開します。
公式のOpenAIモデルから推論サマリーを取得するには、[`OpenAiResponsesChatModel`](./openai-responses-chat.md) を通じてOpenAIのResponses APIを使用してください。
そのエンドポイントは、GPT-5.4以降でツール呼び出しとともに推論をサポートする唯一のエンドポイントでもあります。

***フォールバック動作:*** サーバーによって `reasoning_content` が提供されない場合（例: 公式のOpenAI Chat Completions）、`getReasoning()` は空になり、非推奨の `reasoningContent` メタデータフィールドは空文字列になります。
:::

#### 推論コンテンツへのアクセス {#_accessing_reasoning_content}

互換性のあるサーバーを使用している場合、メッセージパートから推論コンテンツにアクセスできます。

***ChatModelを直接使用する場合:***

```java
// DeepSeek R1 または推論モデルを備えた vLLM を使用するように構成
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// アシスタントメッセージを取得
AssistantMessage message = response.getResult().getOutput();

// パーツから推論コンテンツにアクセス
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 最終的な回答は通常のテキストに含まれる
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***ChatClientを使用する場合:***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// ChatClientで推論コンテンツにアクセスするには、完全なレスポンスを取得する
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

アシスタントメッセージが以降のリクエストの履歴の一部となる場合、その推論パートは `reasoning_content` として送り返されます。これは、DeepSeekの思考モードにおけるアシスタントのツール呼び出しメッセージで必須とされています。

#### 推論コンテンツのストリーミング {#_streaming_reasoning_content}

ストリーミング時、各チャンクはその推論の差分を部分的な `ReasoningPart` として、テキストの差分を部分的な `TextPart` として伝達するため、到着した順に追加していくことができます:

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 推論の差分を蓄積
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 最終的な回答を蓄積
    answer.append(message.getText());
});
```

`ChatClient` または `MessageAggregator` によって生成される集約されたレスポンスには、完全な `ReasoningPart` の後に完全な `TextPart` が含まれます。

::: info
ストリーミングされたチャンクの非推奨メタデータキー `reasoningContent` は、差分ではなくこれまでに蓄積された推論を保持するため、追記（append）してはなりません。
これは、後勝ち（last-wins）のメタデータ集約でも完全なテキストが得られるよう、1つのリリースの間保持されています。
:::

#### 例: DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1は、内部の推論プロセスを公開する推論モデルです:

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

DeepSeek R1にリクエストを行うと、レスポンスには推論コンテンツ（モデルの思考プロセス）と最終的な回答の両方が含まれます。

推論モデルの詳細については、[DeepSeek APIドキュメント](https://api-docs.deepseek.com/guides/reasoning_model)を参照してください。

#### 例: 推論パーサーを備えたvLLM {#_example_vllm_with_reasoning_parser}

vLLMは、推論パーサーを設定することで推論モデルをサポートします:

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

サポートされている推論モデルおよびパーサーについては、[vLLM推論出力ドキュメント](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)を参照してください。

::: info
`reasoning_content` の利用可能性は、使用している推論サーバーに完全に依存します。
推論対応モデルを使用している場合でも、すべてのOpenAI互換サーバーが推論コンテンツを公開しているわけではありません。
レスポンスで利用可能なフィールドを把握するために、常にサーバーのAPIドキュメントを参照してください。
:::

#### マルチターンの会話における推論コンテンツの再送 {#replay-reasoning-content}

推論を含むアシスタントメッセージが後続のリクエストに含まれる場合、Spring AIはその推論を次のリクエストの `reasoning_content` プロパティとしてリプレイ（再送）します（どの推論パートがリプレイされるかについては[メッセージパート](#message-parts)を参照）。
DeepSeekの思考モードなど一部のOpenAI互換推論エンドポイントではこれが必要とされ、プロパティが存在しない場合はHTTP 400が返されます。
一方、Groqなどの他のエンドポイントでは、このプロパティ自体が拒否されます。

この動作は `spring.ai.openai.chat.replay-reasoning-content`（または `OpenAiChatOptions.replayReasoningContent`）で制御できます。
設定されていない場合（デフォルト）、コンテンツが存在するときは常にリプレイされます。
リプレイを抑制するには `false` に設定します:

```properties
# 推論コンテンツのリプレイを無効化（例: Groq向け）
spring.ai.openai.chat.replay-reasoning-content=false
```

またはオプションを介してリクエストごとに設定します:

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

### OpenAI互換プロバイダー向けのツール呼び出し追加プロパティ {#tool-call-additional-properties}

一部のOpenAI互換プロバイダーは、レスポンス内のツール呼び出しオブジェクトに追加のフィールドを付加します。
一般的な例はGoogle GeminiのOpenAI互換エンドポイントであり、マルチターンのツール呼び出しに必要な `thought_signature` フィールドを返します:

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

後続のリクエストにこれらのプロバイダー固有のフィールドが存在しない場合、一部のモデルはツール呼び出し履歴を拒否します。

Spring AIは、プロバイダーのレスポンス内のツール呼び出しオブジェクトに存在する追加フィールドを自動的にキャプチャし、アシスタントメッセージが以降のリクエストに含まれる際にそれらを逐語的にリプレイします。
構成は不要であり、この動作はブロッキングフローとストリーミングフローの両方で透過的に行われます。

追加フィールドは、対応する `ToolCallPart` の `OpaquePayload` 内にプロバイダー `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER` および種類 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES` を持つJSONオブジェクト文字列として保存されるため、メッセージパートとともに保持されます:

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

1つのリリースの間、これらは `openai.tool_calls.additional_properties` メッセージメタデータキー（ツール呼び出しIDから同じJSON文字列へのマップ）にも書き込まれます。
そのキーは非推奨です。リプレイ時にはパーツのペイロードが最初に使用され、メタデータマップは、以前のバージョンによって書き込まれたチャットメモリから復元されたツール呼び出しパーツなど、そのペイロードを持たないツール呼び出しパーツの場合にのみ読み取られます。

::: info
これは、ツール呼び出しオブジェクト自体の追加フィールドにのみ適用されます。
ネストされた `function` オブジェクト内の追加フィールドは保持されません。
:::