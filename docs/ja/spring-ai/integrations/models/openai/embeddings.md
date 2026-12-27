# OpenAI Embeddings

Spring AI は OpenAI のテキスト埋め込み（text embeddings）モデルをサポートしています。
OpenAI のテキスト埋め込みは、テキスト文字列間の関連度を測定します。
埋め込みとは、浮動小数点数のベクトル（リスト）です。
2つのベクトル間の距離によって、それらの関連度が測定されます。
距離が小さいほど関連度が高く、距離が大きいほど関連度が低いことを示します。

::: info
Spring AI は、すべての OpenAI モデルに対して公式の `openai-java` SDK を使用しています。
Spring AI 独自の OpenAI クライアントを使用していたバージョンからアップグレードする場合は、[OpenAI Java SDK Transition](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) を参照してください。
問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) で報告してください。
:::

## 前提条件 {#_prerequisites}

OpenAI の埋め込みモデルにアクセスするには、OpenAI の API を作成する必要があります。

[OpenAI サインアップページ](https://platform.openai.com/signup) でアカウントを作成し、[API Keys ページ](https://platform.openai.com/account/api-keys) でトークンを生成してください。

Spring AI プロジェクトには `spring.ai.openai.api-key` という名前の設定プロパティが定義されており、openai.com から取得した `API Key` の値を設定する必要があります。

この設定プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API キーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用して環境変数を参照することができます。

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

アプリケーションコード内でプログラムによってこの設定を行うこともできます。

```java
// 安全なソースまたは環境変数からAPIキーを取得
String apiKey = System.getenv("OPENAI_API_KEY");
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。
ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。

## 自動設定 {#_auto_configuration}

Spring AI は、OpenAI Embedding Model の Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

#### リトライプロパティ {#_retry_properties}

OpenAI モジュールは `spring.ai.retry` プロパティを使用しません。
OpenAI Java SDK 自体が失敗したリクエストをリトライします。すべての OpenAI モデルに対しては `spring.ai.openai.max-retries`（デフォルト `3`）を、このモデルのみに対しては `spring.ai.openai.embedding.max-retries` を設定してください。
Spring AI のリトライを使用するプロバイダーについては、[リトライ](../../../resilience/retry.md) を参照してください。

#### 接続プロパティ {#_connection_properties}

OpenAI への接続には、プロパティのプレフィックスとして `spring.ai.openai` が使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先URL | https://api.openai.com |
| spring.ai.openai.api-key | APIキー | - |
| spring.ai.openai.organization-id | APIリクエストに使用する組織を任意で指定 | - |
| spring.ai.openai.timeout | OpenAIクライアントのリクエストタイムアウト | 60 sec. |
| spring.ai.openai.max-retries | OpenAIクライアントの最大リトライ回数 | 3 |
| spring.ai.openai.proxy | OpenAIクライアントのプロキシ設定 | - |
| spring.ai.openai.custom-headers | OpenAIクライアントのリクエストに追加するカスタムHTTPヘッダー | empty |
| spring.ai.openai.connection-pool-metrics-enabled | 基盤となるOkHttpクライアントのコネクションプールメトリクスを有効にするかどうか | false |

::: tip
複数の組織に所属しているユーザー（またはレガシーなユーザー API キーを介してプロジェクトにアクセスしているユーザー）は、任意で API リクエストに使用する組織およびプロジェクトを指定できます。
これらの API リクエストによる利用は、指定された組織およびプロジェクトの利用としてカウントされます。
:::

#### 設定プロパティ {#_configuration_properties}

::: info
埋め込み自動設定の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して設定するようになりました。

有効にする場合: spring.ai.model.embedding=openai (デフォルトで有効)

無効にする場合: spring.ai.model.embedding=none (または openai に一致しない任意の値)

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.embedding` は、OpenAI の `EmbeddingModel` 実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.embedding | OpenAI 埋め込みモデルを有効化 | openai |
| spring.ai.openai.embedding.base-url | 任意。spring.ai.openai.base-url をオーバーライドして埋め込み固有のURLを提供 | - |
| spring.ai.openai.embedding.api-key | 任意。spring.ai.openai.api-key をオーバーライドして埋め込み固有のAPIキーを提供 | - |
| spring.ai.openai.embedding.organization-id | APIリクエストに使用する組織を任意で指定 | - |
| spring.ai.openai.embedding.metadata-mode | ドキュメントコンテンツの抽出モード | EMBED |
| spring.ai.openai.embedding.model | 使用するモデル | text-embedding-ada-002（その他のオプション: text-embedding-3-large, text-embedding-3-small） |
| spring.ai.openai.embedding.encoding-format | 埋め込みを返すフォーマット。float または base64 のいずれか | - |
| spring.ai.openai.embedding.user | エンドユーザーを表す一意の識別子。OpenAI による不正使用の監視と検出に役立ちます | - |
| spring.ai.openai.embedding.dimensions | 結果として出力される埋め込みの次元数。`text-embedding-3` 以降のモデルでのみサポート | - |
| spring.ai.openai.embedding.extra-body | OpenAI互換プロバイダーに送信する追加のボディプロパティ | - |

::: info
`ChatModel` および `EmbeddingModel` 実装において、共通の `spring.ai.openai.base-url` および `spring.ai.openai.api-key` をオーバーライドできます。
`spring.ai.openai.embedding.base-url` および `spring.ai.openai.embedding.api-key` プロパティが設定されている場合、共通のプロパティよりも優先されます。
同様に、`spring.ai.openai.chat.base-url` および `spring.ai.openai.chat.api-key` プロパティが設定されている場合も、共通のプロパティよりも優先されます。
これは、モデルごとに異なる OpenAI アカウントやエンドポイントを使用したい場合に便利です。
:::

::: tip
`spring.ai.openai.embedding` プレフィックスが付いたすべてのプロパティは、`EmbeddingRequest` 呼び出しにリクエスト固有の [ランタイムオプション](#embedding-options) を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java) は、使用するモデルなどの OpenAI 設定を提供します。

デフォルトのオプションは、`spring.ai.openai.embedding.*` プロパティを使用して設定することもできます。

起動時には、`OpenAiEmbeddingModel.builder().options(…)` を使用して、すべての埋め込みリクエストで使用されるデフォルトのオプションを設定します。
実行時には、`EmbeddingRequest` の一部として `OpenAiEmbeddingOptions` インスタンスを使用することで、デフォルトのオプションをオーバーライドできます。

例えば、特定のリクエストに対してデフォルトのモデル名をオーバーライドするには、以下のようにします。

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OpenAiEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
        .build()));
```

## サンプルコントローラー {#_sample_controller}

これにより、クラスにインジェクトできる `EmbeddingModel` 実装が作成されます。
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

## 手動設定 {#_manual_configuration}

Spring Boot を使用していない場合は、OpenAI Embedding Model を手動で設定できます。
そのためには、プロジェクトの Maven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

::: info
`spring-ai-openai` 依存関係は `OpenAiChatModel` へのアクセスも提供します。
`OpenAiChatModel` の詳細については、[OpenAI チャットクライアント](./chat.md) セクションを参照してください。
:::

次に、`OpenAiEmbeddingModel` インスタンスを作成し、それを使用して2つの入力テキスト間の類似度を計算します。

```java
var embeddingModel = OpenAiEmbeddingModel.builder()
        .metadataMode(MetadataMode.EMBED)
        .options(OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build())
        .build();

EmbeddingResponse embeddingResponse = embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions` は、埋め込みリクエストの設定情報を提供します。
API およびオプションクラスには、簡単にオプションを作成できるように `builder()` が用意されています。

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
基盤となる `OkHttpClient` が作成される前に、1つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、そのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（チャット、埋め込み、画像、音声、モデレーション）で使用される同一のビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型的なユースケースには以下が含まれます。

- OkHttp の `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッド経由で非同期 I/O をルーティングするため）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、またはコネクションプールサイズの設定

複数のカスタマイザーが存在する場合、それらは Spring AI 自身のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーのコードが優先されます。

`OpenAi*Model.Builder` を介してモデルを手動で構成する場合にも、同じフックを利用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```