# Mistral AI Embeddings

Spring AIは、Mistral AIのテキスト埋め込み（Embedding）モデルをサポートしています。
埋め込みは、高次元ベクトル空間における位置を通じて段落の意味（セマンティクス）を捉える、テキストのベクトル表現です。
Mistral AI Embeddings APIは、多くのNLPタスクに使用できる最先端（state-of-the-art）のテキスト埋め込みを提供します。

## 利用可能なモデル {#_available_models}

Mistral AIは、それぞれ異なるユースケース向けに最適化された2つの埋め込みモデルを提供しています。

| モデル | 次元数 | ユースケース | 説明 |
| --- | --- | --- | --- |
| `mistral-embed` | 1024 | 一般的なテキスト | セマンティック検索、クラスタリング、テキスト類似度タスクに適した汎用埋め込みモデル。自然言語コンテンツに最適です。 |
| `codestral-embed` | 1536 | コード | コードの類似度、コード検索、およびコードリポジトリを用いた検索拡張生成（RAG）向けに最適化された特化型埋め込みモデル。コードのセマンティクスを理解するために特別に設計された、より高次元の埋め込みを提供します。 |

モデルの選択基準：

- ドキュメント、記事、ユーザーのクエリなどの一般的なテキストコンテンツには `mistral-embed` を使用します
- コードや技術文書の取り扱い、またはコードを意識したRAGシステムの構築には `codestral-embed` を使用します

## 前提条件 {#_prerequisites}

MistralAIの埋め込みモデルにアクセスするには、MistralAIでAPIキーを作成する必要があります。

[MistralAIの登録ページ](https://auth.mistral.ai/ui/registration)でアカウントを作成し、[API Keysページ](https://console.mistral.ai/api-keys/)でトークンを生成してください。

Spring AIプロジェクトでは、console.mistral.aiから取得した `API Key` の値を設定するための `spring.ai.mistralai.api-key` という構成プロパティを定義しています。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

APIキーなどの機密情報を扱う際のセキュリティを強化するために、Spring Expression Language（SpEL）を使用して環境変数を参照できます。

```yaml
# application.yml の場合
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 環境変数または .env ファイルの場合
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

アプリケーションコード内でプログラムからこの構成を設定することも可能です。

```java
// 安全なソースまたは環境変数からAPIキーを取得
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### リポジトリとBOMの追加 {#_add_repositories_and_bom}

Spring AIのアーティファクトは、Maven CentralおよびSpring Snapshotリポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AIはプロジェクト全体で一貫したバージョンのSpring AIが使用されるようにBOM（部品表: bill of materials）を提供しています。
ビルドシステムにSpring AI BOMを追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AIは、MistralAI Embeddingモデル用のSpring Boot自動構成（Auto-configuration）を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
ビルドファイルへのSpring AI BOMの追加については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

#### リトライプロパティ {#_retry_properties}

`spring.ai.retry` プレフィックスは、Mistral AI Embeddingモデルのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大リトライ試行回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ時間。 | 3 min. |
| spring.ai.retry.on-client-errors | falseの場合、NonTransientAiExceptionをスローし、`4xx` クライアントエラーコードに対するリトライを試行しません | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではないHTTPステータスコードのリスト（例: NonTransientAiExceptionをスローするため）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべきHTTPステータスコードのリスト（例: TransientAiExceptionをスローするため）。 | 空 |

#### 接続プロパティ {#_connection_properties}

`spring.ai.mistralai` プレフィックスは、MistralAIへの接続を構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 接続先URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | APIキー | - |

#### 構成プロパティ {#_configuration_properties}

::: info
埋め込み自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して構成されるようになりました。

有効化する場合: spring.ai.model.embedding=mistral（デフォルトで有効）

無効化する場合: spring.ai.model.embedding=none（またはmistralに一致しない任意の値）

この変更は、複数モデルの構成を可能にするために行われました。
:::

`spring.ai.mistralai.embedding` プレフィックスは、MistralAIの `EmbeddingModel` 実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.embedding | OpenAI embeddingモデルを有効にします。 | mistral |
| spring.ai.mistralai.embedding.base-url | 埋め込み固有のURLを提供するためにspring.ai.mistralai.base-urlを任意でオーバーライドします | - |
| spring.ai.mistralai.embedding.api-key | 埋め込み固有のAPIキーを提供するためにspring.ai.mistralai.api-keyを任意でオーバーライドします | - |
| spring.ai.mistralai.embedding.metadata-mode | ドキュメントコンテンツの抽出モード。 | EMBED |
| spring.ai.mistralai.embedding.model | 使用するモデル | mistral-embed |
| spring.ai.mistralai.embedding.encoding-format | 埋め込みを返すフォーマット。floatまたはbase64のいずれかを指定できます。 | - |

::: info
`ChatModel` および `EmbeddingModel` 実装に対して、共通の `spring.ai.mistralai.base-url` および `spring.ai.mistralai.api-key` をオーバーライドできます。
`spring.ai.mistralai.embedding.base-url` および `spring.ai.mistralai.embedding.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
同様に、`spring.ai.mistralai.chat.base-url` および `spring.ai.mistralai.chat.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、異なるモデルや異なるモデルエンドポイントに対して異なるMistralAIアカウントを使用したい場合に役立ちます。
:::

::: tip
`spring.ai.mistralai.embedding` プレフィックスが付いたすべてのプロパティは、`EmbeddingRequest` 呼び出しにリクエスト固有の[ランタイムオプション](#embedding-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

[MistralAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiEmbeddingOptions.java) は、使用するモデルなどのMistralAI構成を提供します。

デフォルトのオプションは、`spring.ai.mistralai.embedding` プロパティを使用して構成することもできます。

起動時には、`MistralAiEmbeddingModel` コンストラクタを使用して、すべての埋め込みリクエストに使用されるデフォルトオプションを設定します。
実行時には、`EmbeddingRequest` の一部として `MistralAiEmbeddingOptions` インスタンスを使用することで、デフォルトオプションをオーバーライドできます。

例えば、特定のリクエストに対してデフォルトのモデル名をオーバーライドするには、次のようにします。

```java
// 一般的なテキストに mistral-embed を使用
EmbeddingResponse textEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        MistralAiEmbeddingOptions.builder()
            .model("mistral-embed")
        .build()));

// コードに codestral-embed を使用
EmbeddingResponse codeEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("public class HelloWorld {}", "def hello_world():"),
        MistralAiEmbeddingOptions.builder()
            .model("codestral-embed")
        .build()));
```

## サンプルコントローラー {#_sample_controller}

これにより、クラスにインジェクションできる `EmbeddingModel` 実装が作成されます。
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

Spring Bootを使用していない場合は、OpenAI Embeddingモデルを手動で構成できます。
これを行うには、プロジェクトのMaven `pom.xml` ファイルに `spring-ai-mistral-ai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
ビルドファイルへのSpring AI BOMの追加については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

::: info
`spring-ai-mistral-ai` 依存関係は、`MistralAiChatModel` へのアクセスも提供します。
`MistralAiChatModel` の詳細については、[MistralAI チャットクライアント](./chat.md)セクションを参照してください。
:::

次に、`MistralAiEmbeddingModel` インスタンスを作成し、それを使用して2つの入力テキスト間の類似度を計算します。

```java
var mistralAiApi = MistralAiApi.builder()
        .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
        .build();

var embeddingModel = MistralAiEmbeddingModel.builder()
        .mistralAiApi(mistralAiApi)
        .options(MistralAiEmbeddingOptions.builder()
                .model("mistral-embed")
                .encodingFormat("float")
                .build())
        .build();

EmbeddingResponse embeddingResponse = embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`MistralAiEmbeddingOptions` は、埋め込みリクエストの構成情報を提供します。
このオプションクラスには、オプションを簡単に作成できるように `builder()` が用意されています。