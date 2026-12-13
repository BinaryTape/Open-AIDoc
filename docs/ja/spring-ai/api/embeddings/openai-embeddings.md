# OpenAI Embeddings

Spring AI は、OpenAI のテキストエンベディング（text embeddings）モデルをサポートしています。
OpenAI のテキストエンベディングは、テキスト文字列の関連性を測定します。
エンベディングとは、浮動小数点数のベクトル（リスト）です。2 つのベクトル間の距離によって、それらの関連性が測定されます。距離が小さいほど関連性が高く、距離が大きいほど関連性が低いことを示します。

::: info
バージョン `2.0.0-M5` 以降、Spring AI は内部ですべての OpenAI モデルに対して公式の `openai-java` SDK を使用しています。この移行はシームレスに行われる見込みであり、OpenAI API のプロパティやビルダーの既存ユーザーに対する破壊的変更（breaking changes）はありません。問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) まで報告してください。
:::

## 前提条件 {#_prerequisites}

OpenAI のエンベディングモデルにアクセスするには、OpenAI で API を作成する必要があります。

[OpenAI 登録ページ](https://platform.openai.com/signup)でアカウントを作成し、[API Keys ページ](https://platform.openai.com/account/api-keys)でトークンを生成してください。

Spring AI プロジェクトには `spring.ai.openai.api-key` という名前の構成プロパティが定義されており、openai.com から取得した `API Key` の値を設定する必要があります。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API キーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用して環境変数を参照することもできます。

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

アプリケーションコード内でプログラムによってこの構成を設定することもできます。

```java
// セキュアなソースまたは環境変数から API キーを取得
String apiKey = System.getenv("OPENAI_API_KEY");
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリに公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM (bill of materials) を提供しています。Spring AI BOM をビルドシステムに追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、OpenAI Embedding Model のための Spring Boot 自動構成を提供します。
有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

Gradle の `build.gradle` ビルドファイルの場合は以下を追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### エンベディングプロパティ {#_embedding_properties}

#### リトライプロパティ {#_retry_properties}

`spring.ai.retry` プレフィックスは、OpenAI Embedding モデルのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | リトライ試行の最大回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | バックオフの最大継続時間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローする場合）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローする場合）。 | 空 |

#### 接続プロパティ {#_connection_properties}

`spring.ai.openai` プレフィックスは、OpenAI への接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先の URL。 | https://api.openai.com |
| spring.ai.openai.api-key | API キー。 | - |
| spring.ai.openai.organization-id | 任意で、API リクエストに使用する組織を指定できます。 | - |
| spring.ai.openai.project-id | 任意で、API リクエストに使用するプロジェクトを指定できます。 | - |
| spring.ai.openai.timeout | OpenAI クライアントのリクエストタイムアウト。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAI クライアントのリトライ最大回数。 | 3 |
| spring.ai.openai.proxy | OpenAI クライアントのプロキシ設定。 | - |
| spring.ai.openai.custom-headers | OpenAI クライアントのリクエストに追加するカスタム HTTP ヘッダー。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 基盤となる OkHttp クライアントのコネクションプールメトリクスを有効にするかどうか。 | false |

::: tip
複数の組織に所属しているユーザー（またはレガシーなユーザー API キーを使用してプロジェクトにアクセスしているユーザー）は、任意で API リクエストに使用する組織およびプロジェクトを指定できます。
これらの API リクエストによる利用量は、指定された組織およびプロジェクトの利用量としてカウントされます。
:::

#### 構成プロパティ {#_configuration_properties}

::: info
エンベディングの自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して構成されるようになりました。

有効にする場合: `spring.ai.model.embedding=openai`（デフォルトで有効）

無効にする場合: `spring.ai.model.embedding=none`（または openai と一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

`spring.ai.openai.embedding` プレフィックスは、OpenAI 用の `EmbeddingModel` 実装を構成するプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.embedding | OpenAI エンベディングモデルを有効にします。 | openai |
| spring.ai.openai.embedding.base-url | 任意。spring.ai.openai.base-url をオーバーライドして、エンベディング専用の URL を指定します。 | - |
| spring.ai.openai.embedding.api-key | 任意。spring.ai.openai.api-key をオーバーライドして、エンベディング専用の API キーを指定します。 | - |
| spring.ai.openai.embedding.organization-id | 任意で、API リクエストに使用する組織を指定できます。 | - |
| spring.ai.openai.embedding.project-id | 任意で、API リクエストに使用するプロジェクトを指定できます。 | - |
| spring.ai.openai.embedding.metadata-mode | ドキュメントコンテンツの抽出モード。 | EMBED |
| spring.ai.openai.embedding.model | 使用するモデル。 | text-embedding-ada-002（その他のオプション: text-embedding-3-large, text-embedding-3-small） |
| spring.ai.openai.embedding.encoding-format | エンベディングを返すフォーマット。float または base64 を指定できます。 | - |
| spring.ai.openai.embedding.user | エンドユーザーを表す一意の識別子。OpenAI による不正使用の監視と検出に役立ちます。 | - |
| spring.ai.openai.embedding.dimensions | 出力されるエンベディングの次元数。`text-embedding-3` 以降のモデルでのみサポートされています。 | - |
| spring.ai.openai.embedding.extra-body | OpenAI 互換プロバイダーに送信する追加のボディプロパティ。 | - |

::: info
`ChatModel` および `EmbeddingModel` 実装のために、共通の `spring.ai.openai.base-url` と `spring.ai.openai.api-key` をオーバーライドできます。
`spring.ai.openai.embedding.base-url` および `spring.ai.openai.embedding.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
同様に、`spring.ai.openai.chat.base-url` および `spring.ai.openai.chat.api-key` プロパティが設定されている場合も、共通プロパティよりも優先されます。
これは、モデルごと、またはモデルのエンドポイントごとに異なる OpenAI アカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.openai.embedding` で始まるすべてのプロパティは、`EmbeddingRequest` の呼び出し時にリクエスト固有の[ランタイムオプション](#embedding-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java) は、使用するモデルなどの OpenAI 構成を提供します。

デフォルトのオプションは、`spring.ai.openai.embedding.options` プロパティを使用して構成することもできます。

起動時には、`OpenAiEmbeddingModel` コンストラクタを使用して、すべてのエンベディングリクエストで使用されるデフォルトのオプションを設定します。
実行時には、`EmbeddingRequest` の一部として `OpenAiEmbeddingOptions` インスタンスを使用することで、デフォルトのオプションをオーバーライドできます。

例えば、特定のリクエストに対してデフォルトのモデル名をオーバーライドするには以下のようにします。

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OpenAiEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
        .build()));
```

## サンプルコントローラー {#_sample_controller}

これにより、クラスにインジェクション可能な `EmbeddingModel` 実装が作成されます。
以下は、`EmbeddingModel` 実装を使用するシンプルな `@Controller` クラスの例です。

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.embedding.model=text-embedding-ada-002
```

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動構成 {#_manual_configuration}

Spring Boot を使用していない場合は、OpenAI Embedding Model を手動で構成できます。
そのためには、プロジェクトの Maven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

Gradle の `build.gradle` ビルドファイルの場合は以下を追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: info
`spring-ai-openai` 依存関係は、`OpenAiChatModel` へのアクセスも提供します。
`OpenAiChatModel` の詳細については、[OpenAI Chat クライアント](../chat/openai-chat.html)セクションを参照してください。
:::

次に、`OpenAiEmbeddingModel` インスタンスを作成し、それを使用して 2 つの入力テキスト間の類似度を計算します。

```java
var embeddingModel = new OpenAiEmbeddingModel(
        MetadataMode.EMBED,
        OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions` は、エンベディングリクエストの構成情報を提供します。
API および options クラスは、オプションを簡単に作成できるように `builder()` を提供しています。

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、基盤となる `OkHttpClient` が作成される前にそのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（chat、embedding、image、audio、moderation）で使用されるものと同じビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

代表的なユースケースには以下が含まれます。

- OkHttp の `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例えば、非同期 I/O を仮想スレッド (virtual threads) 経由でルーティングする場合など）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、またはコネクションプールサイズの設定

複数のカスタマイザーが存在する場合、それらは Spring AI 自身のデフォルト設定が適用された後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードが優先されます。

`OpenAi*Model.Builder` を介してモデルを手動で接続（配線）する場合にも、同じフックが利用可能です。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```