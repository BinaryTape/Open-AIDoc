# Cohere Embeddings

Bedrock Cohere Embedding モデルを提供します。
ビジネス成果を向上させる不可欠なアプリケーションやワークフローに、生成 AI 機能を統合できます。

AWS でホストされるモデルの使用方法に関する詳細情報については、[AWS Bedrock Cohere モデルページ](https://aws.amazon.com/bedrock/cohere-command-embed/)および [Amazon Bedrock ユーザーガイド](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)を参照してください。

## 前提条件 {#_prerequisites}

API アクセスの設定については、[Amazon Bedrock に関する Spring AI ドキュメント](../bedrock.md)を参照してください。

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM（bill of materials）を提供しています。ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-starter-model-bedrock` 依存関係を追加します。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### Cohere Embedding サポートの有効化 {#_enable_cohere_embedding_support}

デフォルトでは、Cohere embedding モデルは無効になっています。
有効にするには、アプリケーション設定で `spring.ai.model.embedding` プロパティを `bedrock-cohere` に設定します。

```properties
spring.ai.model.embedding=bedrock-cohere
```

あるいは、Spring Expression Language（SpEL）を使用して環境変数を参照することもできます。

```yaml
# application.yml 内
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 環境内または .env ファイル内
export AI_MODEL_EMBEDDING=bedrock-cohere
```

アプリケーションの起動時に Java システムプロパティを使用してこのプロパティを設定することも可能です。

```shell
java -Dspring.ai.model.embedding=bedrock-cohere -jar your-application.jar
```

### Embedding プロパティ {#_embedding_properties}

プレフィックス `spring.ai.bedrock.aws` は、AWS Bedrock への接続を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 使用する AWS リージョン。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS アクセスキー。 | - |
| spring.ai.bedrock.aws.secret-key | AWS シークレットキー。 | - |
| spring.ai.bedrock.aws.profile.name | AWS プロファイル名。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 認証情報ファイルのパス。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 設定ファイルのパス。 | - |

::: info
embedding の自動設定の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して設定するようになりました。

有効にする場合: spring.ai.model.embedding=bedrock-cohere（デフォルトで有効）

無効にする場合: spring.ai.model.embedding=none（または bedrock-cohere に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.bedrock.cohere.embedding`（`BedrockCohereEmbeddingProperties` で定義）は、Cohere の embedding モデル実装を設定するためのプロパティプレフィックスです。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

Cohere のサポートを有効または無効にします

</td>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.enabled（削除済みであり、無効です）

</td>
<td>

Cohere のサポートを有効または無効にします

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.model

</td>
<td>

使用するモデル ID。サポートされているモデルについては、[CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150) を参照してください。

</td>
<td>

cohere.embed-multilingual-v3

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.input-type

</td>
<td>

各タイプを互いに区別するために特別なトークンを先頭に付加します。検索と取得のためにタイプを混在させる場合を除き、異なるタイプを混在させるべきではありません。この場合は、コーパスを search_document タイプで埋め込み、クエリを search_query タイプで埋め込みます。

</td>
<td>

SEARCH_DOCUMENT

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.truncate

</td>
<td>

最大トークン長を超える入力を API がどのように処理するかを指定します。LEFT または RIGHT を指定すると、残りの入力がモデルの最大入力トークン長と正確に一致するまで、入力が破棄されます。

</td>
<td>

NONE

</td>
</tr>
</tbody>
</table>

::: info
Amazon Bedrock 経由で Cohere にアクセスする場合、切り詰め（truncating）機能は利用できません。これは Amazon Bedrock 側の問題です。Spring AI の `BedrockCohereEmbeddingModel` クラスは、モデルでサポートされている最大長である 2048 文字の長さに切り詰めます。
:::

その他のモデル ID については、[CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150) を参照してください。
サポートされている値は `cohere.embed-multilingual-v3` および `cohere.embed-english-v3` です。
モデル ID の値は、[ベースモデル ID に関する AWS Bedrock ドキュメント](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)にも記載されています。

::: tip
`spring.ai.bedrock.cohere.embedding` のプレフィックスを持つすべてのプロパティは、`EmbeddingRequest` の呼び出しにリクエスト固有の[ランタイムオプション](#embedding-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#embedding-options}

[BedrockCohereEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingOptions.java) は、`input-type` や `truncate` などのモデル設定を提供します。

起動時、デフォルトのオプションは `BedrockCohereEmbeddingModel(api, options)` コンストラクタまたは `spring.ai.bedrock.cohere.embedding.*` プロパティを使用して設定できます。

実行時には、`EmbeddingRequest` の呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
たとえば、特定のリクエストに対してデフォルトの入力タイプをオーバーライドするには、次のようにします。

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockCohereEmbeddingOptions.builder()
        .inputType(InputType.SEARCH_DOCUMENT)
        .build()));
```

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-bedrock` を追加します。

Cohere Embedding モデルを有効化および設定するために、`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加します。

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-cohere
spring.ai.bedrock.cohere.embedding.input-type=search-document
```

::: tip
`regions`、`access-key`、`secret-key` を実際の AWS 認証情報に置き換えてください。
:::

これにより、クラスにインジェクションできる `BedrockCohereEmbeddingModel` 実装が作成されます。
以下は、テキスト生成に chat モデルを使用するシンプルな `@Controller` クラスの例です。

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

[BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) は `EmbeddingModel` を実装し、[低レベル CohereEmbeddingBedrockApi クライアント](#low-level-api)を使用して Bedrock Cohere サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-bedrock` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、[BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) を作成し、テキストの埋め込みに使用します。

```java
var cohereEmbeddingApi =new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(), Region.US_EAST_1.id(), new JsonMapper());

var embeddingModel = new BedrockCohereEmbeddingModel(this.cohereEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 低レベル CohereEmbeddingBedrockApi クライアント {#low-level-api}

[CohereEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java) は、AWS Bedrock [Cohere Command モデル](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-cohere-command.html)上の軽量な Java クライアントを提供します。

次のクラス図は、CohereEmbeddingBedrockApi のインターフェースと構成要素を示しています。

![bedrock cohere embedding low level api](/spring-ai/bedrock/bedrock-cohere-embedding-low-level-api.jpg)

CohereEmbeddingBedrockApi は、単一およびバッチの埋め込み計算用に `cohere.embed-english-v3` および `cohere.embed-multilingual-v3` モデルをサポートしています。

プログラムから API を使用するためのシンプルなスニペットを以下に示します。

```java
CohereEmbeddingBedrockApi api = new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(),
		Region.US_EAST_1.id(), new JsonMapper());

CohereEmbeddingRequest request = new CohereEmbeddingRequest(
		List.of("I like to eat apples", "I like to eat oranges"),
		CohereEmbeddingRequest.InputType.search_document,
		CohereEmbeddingRequest.Truncate.NONE);

CohereEmbeddingResponse response = this.api.embedding(this.request);
```