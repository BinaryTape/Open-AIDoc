# Titan Embeddings

Bedrock Titan Embedding モデルを提供します。
[Amazon Titan](https://aws.amazon.com/bedrock/titan/) 基盤モデル (FM) は、フルマネージド API を介して、高性能な画像、マルチモーダル埋め込み、およびテキストモデルの幅広い選択肢を顧客に提供します。
Amazon Titan モデルは AWS によって作成され、大規模なデータセットで事前トレーニングされているため、責任ある AI の利用をサポートしながら、さまざまなユースケースに対応できるように構築された強力な汎用モデルとなっています。
そのまま使用することも、独自のデータを使用してプライベートにカスタマイズすることもできます。

::: info
Bedrock Titan Embedding はテキストおよび画像の埋め込みをサポートしています。
:::

::: info
Bedrock Titan Embedding はバッチ埋め込みをサポートして**いません**。
:::

AWS でホストされるモデルの使用方法に関する詳細情報は、[AWS Bedrock Titan モデルのページ](https://aws.amazon.com/bedrock/titan/)および [Amazon Bedrock ユーザーガイド](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)に記載されています。

## 前提条件 {#_prerequisites}

API アクセスの設定については、[Amazon Bedrock に関する Spring AI ドキュメント](../bedrock.md)を参照してください。

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-starter-model-bedrock` 依存関係を追加します:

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### Titan Embedding サポートの有効化 {#_enable_titan_embedding_support}

デフォルトでは、Titan 埋め込みモデルは無効になっています。
有効にするには、アプリケーション構成で `spring.ai.model.embedding` プロパティを `bedrock-titan` に設定します:

```properties
spring.ai.model.embedding=bedrock-titan
```

あるいは、Spring Expression Language (SpEL) を使用して環境変数を参照することもできます:

```yaml
# application.yml 内
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 環境内または .env ファイル内
export AI_MODEL_EMBEDDING=bedrock-titan
```

アプリケーション起動時に Java システムプロパティを使用してこのプロパティを設定することも可能です:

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
| spring.ai.bedrock.aws.profile.configuration-path | AWS 構成ファイルのパス。 | - |

::: info
埋め込み自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルプロパティを介して構成されるようになりました。

有効にする場合: `spring.ai.model.embedding=bedrock-titan` (デフォルトで有効になっています)

無効にする場合: `spring.ai.model.embedding=none` (または `bedrock-titan` に一致しない任意の値)

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.bedrock.titan.embedding` (`BedrockTitanEmbeddingProperties` で定義) は、Titan の埋め込みモデル実装を構成するプロパティプレフィックスです。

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

spring.ai.bedrock.titan.embedding.enabled (削除され、無効になりました)

</td>
<td>

Titan 埋め込みサポートの有効化または無効化

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

Titan 埋め込みサポートの有効化または無効化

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

使用するモデル ID。サポートされているモデルについては `TitanEmbeddingModel` を参照してください。

</td>
<td>

amazon.titan-embed-image-v1

</td>
</tr>
</tbody>
</table>

サポートされている値は、`amazon.titan-embed-image-v1`、`amazon.titan-embed-text-v1`、および `amazon.titan-embed-text-v2:0` です。
モデル ID の値は、[ベースモデル ID に関する AWS Bedrock ドキュメント](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)にも記載されています。

## ランタイムオプション {#embedding-options}

[BedrockTitanEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingOptions.java) は、`input-type` などのモデル構成を提供します。
起動時に、`BedrockTitanEmbeddingOptions.builder().inputType(type).build()` メソッドまたは `spring.ai.bedrock.titan.embedding.input-type` プロパティを使用してデフォルトオプションを設定できます。

実行時には、`EmbeddingRequest` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトの temperature をオーバーライドするには次のようにします:

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockTitanEmbeddingOptions.builder()
        .inputType(InputType.TEXT)
        .build()));
```

## コントローラーのサンプル {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom (または gradle) の依存関係に `spring-ai-starter-model-bedrock` を追加します。

Titan Embedding モデルを有効化および構成するために、`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加します:

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-titan
```

::: tip
`regions`、`access-key`、および `secret-key` をご自身の AWS 認証情報に置き換えてください。
:::

これにより、クラスにインジェクトできる `EmbeddingController` 実装が作成されます。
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

[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) は `EmbeddingModel` を実装し、[低レベル TitanEmbeddingBedrockApi クライアント](#low-level-api)を使用して Bedrock Titan サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-bedrock` 依存関係を追加します:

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) を作成し、テキストの埋め込みに使用します:

```java
var titanEmbeddingApi = new TitanEmbeddingBedrockApi(
	TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

var embeddingModel = new BedrockTitanEmbeddingModel(this.titanEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World")); // NOTE titan does not support batch embedding.
```

## 低レベル TitanEmbeddingBedrockApi クライアント {#low-level-api}

[TitanEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/api/TitanEmbeddingBedrockApi.java) は、AWS Bedrock [Titan 埋め込みモデル](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html)上の軽量な Java クライアントを提供します。

以下のクラス図は、TitanEmbeddingBedrockApi のインターフェースと構成要素を示しています:

![bedrock titan embedding low level api](/spring-ai/bedrock/bedrock-titan-embedding-low-level-api.jpg)

TitanEmbeddingBedrockApi は、単一およびバッチ埋め込み計算用に `amazon.titan-embed-image-v1` および `amazon.titan-embed-image-v1` モデルをサポートしています。

以下は、API をプログラムから使用するためのシンプルなスニペットです:

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_TEXT_V1.id(), Region.US_EAST_1.id());

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputText("I like to eat apples.")
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```

画像を埋め込むには、`base64` 形式に変換する必要があります:

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

byte[] image = new DefaultResourceLoader()
	.getResource("classpath:/spring_framework.png")
	.getContentAsByteArray();

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputImage(Base64.getEncoder().encodeToString(this.image))
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```