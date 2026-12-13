# Mistral AI 埋め込み（Embeddings）

Spring AI は、Mistral AI のテキスト埋め込みモデルをサポートしています。
埋め込み（Embeddings）は、高次元ベクトル空間内での位置を通じて段落のセマンティック（意味的）な意味を捉えるテキストのベクトル表現です。Mistral AI Embeddings API は、多くの NLP（自然言語処理）タスクに使用できる最先端の高品質なテキスト埋め込みを提供します。

## 利用可能なモデル {#_available_models}

Mistral AI は、それぞれ異なるユースケース向けに最適化された2つの埋め込みモデルを提供しています。

| モデル | 次元数 | ユースケース | 説明 |
| --- | --- | --- | --- |
| `mistral-embed` | 1024 | 一般テキスト | セマンティック検索、クラスタリング、テキスト類似度タスクに適した汎用埋め込みモデル。自然言語コンテンツに最適です。 |
| `codestral-embed` | 1536 | コード | コードの類似性判定、コード検索、コードリポジトリを用いた検索拡張生成（RAG）向けに最適化された専用埋め込みモデル。コードのセマンティクスを理解するために特別に設計された、より高次元の埋め込みを提供します。 |

モデルの選択基準：

- ドキュメント、記事、ユーザーのクエリなどの一般的なテキストコンテンツには `mistral-embed` を使用します
- コード、技術ドキュメントの処理、またはコード対応の RAG システムを構築する場合は `codestral-embed` を使用します

## 前提条件 {#_prerequisites}

MistralAI の埋め込みモデルにアクセスするには、MistralAI で API を作成する必要があります。

[MistralAI の登録ページ](https://auth.mistral.ai/ui/registration)でアカウントを作成し、[API Keys ページ](https://console.mistral.ai/api-keys/)でトークンを生成します。

Spring AI プロジェクトでは `spring.ai.mistralai.api-key` という名前の構成プロパティが定義されており、これに console.mistral.ai から取得した `API Key` の値を設定する必要があります。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

API キーのような機密情報を処理する際のセキュリティを強化するために、Spring Expression Language（SpEL）を使用して環境変数を参照できます。

```yaml
# application.yml の場合
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 環境変数または .env ファイル内
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

また、アプリケーションコード内でプログラムによってこの構成を設定することもできます。

```java
// セキュアなソースまたは環境変数から API キーを取得
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM（部品表: Bill of Materials）を提供しています。Spring AI BOM をビルドシステムに追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動構成（Auto-configuration） {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、MistralAI 埋め込みモデル用の Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、Mistral AI 埋め込みモデルのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | リトライ試行の最大回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ期間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ期間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試みません | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローするため）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローするため）。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.mistralai` は、MistralAI への接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 接続先の URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API キー | - |

#### 構成プロパティ {#_configuration_properties}

::: info
埋め込みの自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルプロパティを介して構成されるようになりました。

有効にする場合: spring.ai.model.embedding=mistral（デフォルトで有効）

無効にする場合: spring.ai.model.embedding=none（または mistral に一致しない任意の文字列）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.mistralai.embedding` は、MistralAI の `EmbeddingModel` 実装を構成するプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.mistralai.embedding.enabled（削除され無効になりました） | OpenAI 埋め込みモデルを有効にします。 | true |
| spring.ai.model.embedding | OpenAI 埋め込みモデルを有効にします。 | mistral |
| spring.ai.mistralai.embedding.base-url | 任意。spring.ai.mistralai.base-url をオーバーライドして埋め込み固有の URL を指定します | - |
| spring.ai.mistralai.embedding.api-key | 任意。spring.ai.mistralai.api-key をオーバーライドして埋め込み固有の API キーを指定します | - |
| spring.ai.mistralai.embedding.metadata-mode | ドキュメントコンテンツの抽出モード。 | EMBED |
| spring.ai.mistralai.embedding.model | 使用するモデル | mistral-embed |
| spring.ai.mistralai.embedding.encoding-format | 埋め込みを返すフォーマット。float または base64 のいずれかを指定できます。 | - |

::: info
`ChatModel` および `EmbeddingModel` 実装向けに、共通の `spring.ai.mistralai.base-url` と `spring.ai.mistralai.api-key` をオーバーライドできます。
`spring.ai.mistralai.embedding.base-url` および `spring.ai.mistralai.embedding.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
同様に、`spring.ai.mistralai.chat.base-url` および `spring.ai.mistralai.chat.api-key` プロパティが設定されている場合も、共通プロパティより優先されます。
これは、異なるモデルや異なるモデルエンドポイントに対して異なる MistralAI アカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.mistralai.embedding` で始まるすべてのプロパティは、`EmbeddingRequest` 呼び出しにリクエスト固有の[ランタイムオプション](#embedding-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

[MistralAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiEmbeddingOptions.java) は、使用するモデルなどの MistralAI 構成を提供します。

デフォルトのオプションは、`spring.ai.mistralai.embedding` プロパティを使用して設定することもできます。

起動時には `MistralAiEmbeddingModel` のコンストラクタを使用して、すべての埋め込みリクエストで使用されるデフォルトオプションを設定します。
実行時には、`EmbeddingRequest` の一部として `MistralAiEmbeddingOptions` インスタンスを使用することで、デフォルトオプションをオーバーライドできます。

例えば、特定のリクエストに対してデフォルトのモデル名をオーバーライドするには次のようにします。

```java
// 一般テキストに mistral-embed を使用
EmbeddingResponse textEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        MistralAiEmbeddingOptions.builder()
            .withModel("mistral-embed")
        .build()));

// コードに codestral-embed を使用
EmbeddingResponse codeEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("public class HelloWorld {}", "def hello_world():"),
        MistralAiEmbeddingOptions.builder()
            .withModel("codestral-embed")
        .build()));
```

## サンプルコントローラー {#_sample_controller}

これにより、クラスにインジェクション可能な `EmbeddingModel` 実装が作成されます。
以下は、`EmbeddingModel` 実装を使用するシンプルな `@Controller` クラスの例です。

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.embedding.model=mistral-embed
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
        var embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動構成 {#_manual_configuration}

Spring Boot を使用していない場合は、OpenAI 埋め込みモデルを手動で構成できます。
そのためには、プロジェクトの Maven `pom.xml` ファイルに `spring-ai-mistral-ai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: info
`spring-ai-mistral-ai` 依存関係は、`MistralAiChatModel` へのアクセスも提供します。
`MistralAiChatModel` の詳細については、[MistralAI チャットクライアント](../chat/mistralai-chat.html)セクションを参照してください。
:::

次に、`MistralAiEmbeddingModel` インスタンスを作成し、それを使用して2つの入力テキスト間の類似度を計算します。

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var embeddingModel = new MistralAiEmbeddingModel(this.mistralAiApi,
        MistralAiEmbeddingOptions.builder()
                .withModel("mistral-embed")
                .withEncodingFormat("float")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`MistralAiEmbeddingOptions` は、埋め込みリクエスト用の構成情報を提供します。
このオプションクラスには、簡単にオプションを作成できる `builder()` が用意されています。