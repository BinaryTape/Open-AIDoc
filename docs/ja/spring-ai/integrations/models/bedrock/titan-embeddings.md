# Titan Embeddings

Bedrock Titan Embedding モデルを提供します。
[Amazon Titan](https://aws.amazon.com/bedrock/titan/) 基盤モデル（FM）は、フルマネージド API を通じて、高性能な画像、マルチモーダル埋め込み、テキストモデルの幅広い選択肢をユーザーに提供します。
Amazon Titan モデルは AWS によって作成され、大規模なデータセットで事前学習されているため、責任ある AI の利用をサポートしつつ、さまざまなユースケースに対応できるように構築された強力な汎用モデルとなっています。
そのまま利用することも、独自のデータを使用してプライベートにカスタマイズすることも可能です。

::: info
Bedrock Titan Embedding はテキストおよび画像の埋め込み（Embedding）をサポートしています。
:::

::: info
Bedrock Titan Embedding はバッチ埋め込みをサポートしていません。
:::

AWS でホストされているモデルの使用方法に関する詳細情報は、[AWS Bedrock Titan モデルページ](https://aws.amazon.com/bedrock/titan/)および [Amazon Bedrock ユーザーガイド](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)に記載されています。

## 前提条件 {#_prerequisites}

API アクセスの設定については、[Amazon Bedrock に関する Spring AI ドキュメント](./index.md)を参照してください。

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring スナップショットリポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM（Bill of Materials）を提供しています。
ビルドシステムに Spring AI BOM を追加するには、[依存関係管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-starter-model-bedrock` 依存関係を追加します。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### Titan Embedding サポートの有効化 {#_enable_titan_embedding_support}

Titan 埋め込みモデルは、同じスターターに含まれる Cohere 埋め込みモデルとともに、デフォルトで有効になっています。
Titan モデルのみを使用するには、アプリケーション設定で `spring.ai.model.embedding` プロパティを `bedrock-titan` に設定します。

```properties
spring.ai.model.embedding=bedrock-titan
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
# 環境または .env ファイル内
export AI_MODEL_EMBEDDING=bedrock-titan
```

アプリケーションの起動時に Java システムプロパティを使用してこのプロパティを設定することも可能です。

```shell
java -Dspring.ai.model.embedding=bedrock-titan -jar your-application.jar
```

### 埋め込みプロパティ {#_embedding_properties}

プレフィックス `spring.ai.bedrock.aws` は、AWS Bedrock への接続を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 使用する AWS リージョン。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS アクセスキー。 | - |
| spring.ai.bedrock.aws.secret-key | AWS シークレットキー。 | - |
| spring.ai.bedrock.aws.profile.name | AWS プロファイル名。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 認証情報ファイルのパス。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 設定ファイルのパス。 | - |

::: info
埋め込み自動設定の有効化と無効化は、プレフィックス `spring.ai.model.embedding` を持つ最上位プロパティによって設定されるようになりました。

有効にする場合: `spring.ai.model.embedding=bedrock-titan`（デフォルトで有効）

無効にする場合: `spring.ai.model.embedding=none`（または `bedrock-titan` に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.bedrock.titan.embedding`（`BedrockTitanEmbeddingProperties` で定義）は、Titan 用の埋め込みモデル実装を構成するプロパティプレフィックスです。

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

Titan 埋め込みサポートを有効または無効にします。

</td>
<td>

bedrock-titan

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.titan.embedding.model

</td>
<td>

使用するモデル ID。サポートされているモデルについては、`TitanEmbeddingBedrockApi.TitanEmbeddingModel` enum を参照してください。

</td>
<td>

amazon.titan-embed-image-v1

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.titan.embedding.input-type

</td>
<td>

入力の送信方法: `IMAGE`（Base64 エンコードされた画像）または `TEXT`。テキストを埋め込む場合は `TEXT` に設定します。

</td>
<td>

IMAGE

</td>
</tr>
</tbody>
</table>

サポートされている値は、`amazon.titan-embed-image-v1`、`amazon.titan-embed-text-v1`、および `amazon.titan-embed-text-v2:0` です。
モデル ID の値は、[ベースモデル ID に関する AWS Bedrock ドキュメント](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)にも記載されています。

## ランタイムオプション {#embedding-options}

[BedrockTitanEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingOptions.java) は、`input-type` などのモデル構成を提供します。
起動時に、デフォルトの入力タイプは `BedrockTitanEmbeddingModel#withInputType(…)` メソッドまたは `spring.ai.bedrock.titan.embedding.input-type` プロパティで設定されます。

実行時には、`EmbeddingRequest` の呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションを上書きできます。
例えば、特定のリクエストでデフォルトの入力タイプを上書きするには、以下のように記述します。

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockTitanEmbeddingOptions.builder()
        .inputType(InputType.TEXT)
        .build()));
```

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-bedrock` を追加します。

Titan Embedding モデルを有効にして設定するために、`src/main/resources` ディレクトリ配下に `application.properties` ファイルを追加します。

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-titan
spring.ai.bedrock.titan.embedding.model=amazon.titan-embed-text-v2:0
spring.ai.bedrock.titan.embedding.input-type=text
```

::: tip
`regions`、`access-key`、`secret-key` を実際の AWS 認証情報に置き換えてください。
:::

これにより、クラスにインジェクト可能な `EmbeddingController` の実装が作成されます。
以下は、テキスト生成のためにチャットモデルを使用するシンプルな `@Controller` クラスの例です。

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

[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) は `EmbeddingModel` を実装しており、[低レベル TitanEmbeddingBedrockApi クライアント](#low-level-api)を使用して Bedrock Titan サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-bedrock` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) を作成し、テキストの埋め込みに使用します。

```java
var titanEmbeddingApi = new TitanEmbeddingBedrockApi(
	TitanEmbeddingModel.TITAN_EMBED_TEXT_V2.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

var embeddingModel = new BedrockTitanEmbeddingModel(titanEmbeddingApi, ObservationRegistry.NOOP);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World")); // 入力テキストごとに1回のBedrock呼び出し
```

## 低レベル TitanEmbeddingBedrockApi クライアント {#low-level-api}

[TitanEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/api/TitanEmbeddingBedrockApi.java) は、AWS Bedrock の [Titan Embedding モデル](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html)上で動作する軽量な Java クライアントを提供します。

以下のクラス図は、TitanEmbeddingBedrockApi インターフェースと構成要素を示しています。

![bedrock titan embedding low level api](/spring-ai/bedrock/bedrock-titan-embedding-low-level-api.jpg)

`TitanEmbeddingBedrockApi` は、`amazon.titan-embed-image-v1`、`amazon.titan-embed-text-v1`、および `amazon.titan-embed-text-v2:0` モデルをサポートしています。
各リクエストは1つの埋め込みを計算します。Titan API にはバッチ埋め込みがないため、`BedrockTitanEmbeddingModel` は入力ごとに1つのリクエストを送信します。

以下は、プログラムから API を使用するためのシンプルなスニペットです。

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_TEXT_V2.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.inputText("I like to eat apples.")
	.build();

TitanEmbeddingResponse response = titanEmbedApi.embedding(request);
```

画像を埋め込むには、`base64` 形式に変換する必要があります。

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

byte[] image = new DefaultResourceLoader()
	.getResource("classpath:/spring_framework.png")
	.getContentAsByteArray();

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.inputImage(Base64.getEncoder().encodeToString(image))
	.build();

TitanEmbeddingResponse response = titanEmbedApi.embedding(request);
```