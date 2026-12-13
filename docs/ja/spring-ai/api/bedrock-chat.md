# Amazon Bedrock

::: info
Bedrockの推奨事項に従い、Spring AIはSpring AIにおけるすべてのチャット会話実装でAmazon BedrockのConverse APIを使用するように移行しました。
[Bedrock Converse API](./chat/bedrock-converse.md)には、以下のような主な利点があります。

- 統一されたインターフェース：一度コードを書けば、サポートされている任意のAmazon Bedrockモデルで使用可能
- モデルの柔軟性：コードを変更することなく、異なる会話モデル間をシームレスに切り替え可能
- 拡張機能：専用の構造体を介したモデル固有のパラメータのサポート
- ツールのサポート：ファンクション呼び出し（Function Calling）およびツール使用機能とのネイティブな統合
- マルチモーダル機能：ビジョンやその他のマルチモーダル機能の組み込みサポート
- 将来性：Amazon Bedrockの推奨ベストプラクティスに準拠

Converse APIは埋め込み（Embedding）操作をサポートしていないため、これらは現在のAPIに残り、既存の`InvokeModel API`における埋め込みモデル機能は維持されます。
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)は、さまざまなAIプロバイダーの基盤モデル（Foundation Models）を統一されたAPIを通じて提供するフルマネージドサービスです。

Spring AIは、Springの`EmbeddingModel`インターフェースを実装することにより、Amazon Bedrockを通じて利用可能な[埋め込みAIモデル](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)をサポートします。

さらに、Spring AIはすべてのクライアント向けにSpring Auto-ConfigurationとBoot Starterを提供しており、Bedrockモデルのブートストラップと構成を容易に行うことができます。

## はじめに {#_getting_started}

利用を開始するには、以下の手順を実行します。

- プロジェクトにBedrock用のSpring Boot Starterを追加します。
- AWSクレデンシャルを取得する：AWSアカウントとAWS CLIをまだ設定していない場合は、こちらのビデオガイド（[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)）が設定の参考になります。アクセスキーとシークレットキーを取得してください。
- 使用するモデルを有効化する：[Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)にアクセスし、左側の[Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess)メニューから使用するモデルへのアクセスを設定します。

### プロジェクトの依存関係 {#_project_dependencies}

次に、プロジェクトのMaven `pom.xml`ビルドファイルにSpring Boot Starterの依存関係を追加します。

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

またはGradleの`build.gradle`ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加する方法については、[依存関係の管理](../getting-started.md#dependency-management)セクションを参照してください。
:::

### AWS Bedrockへの接続 {#_connect_to_aws_bedrock}

`BedrockAwsConnectionProperties`を使用して、AWSのクレデンシャルとリージョンを設定します。

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWSクレデンシャルは、次の順序で解決されます。

1. Spring AI Bedrockの`spring.ai.bedrock.aws.access-key`および`spring.ai.bedrock.aws.secret-key`プロパティ。
2. Spring AI Bedrockの`spring.ai.bedrock.aws.profile.name`。`spring.ai.bedrock.aws.profile.credentials-path`および`spring.ai.bedrock.aws.profile.configuration-path`が指定されていない場合、Spring AIは標準のAWS共有ファイルを使用します（クレデンシャル用には`~/.aws/credentials`、設定用には`~/.aws/config`）。
3. Javaシステムプロパティ - `aws.accessKeyId`および`aws.secretAccessKey`。
4. 環境変数 - `AWS_ACCESS_KEY_ID`および`AWS_SECRET_ACCESS_KEY`。
5. システムプロパティまたは環境変数からのWeb Identity Tokenクレデンシャル。
6. すべてのAWS SDKおよびAWS CLIで共有されるデフォルトの場所（`~/.aws/credentials`）にあるクレデンシャルプロファイルファイル。
7. `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI`環境変数が設定されており、セキュリティマネージャーがその変数へのアクセス権限を持っている場合に、Amazon EC2コンテナサービスを通じて配信されるクレデンシャル。
8. Amazon EC2メタデータサービスを通じて配信されるインスタンスプロファイルクレデンシャル、または`AWS_ACCESS_KEY_ID`および`AWS_SECRET_ACCESS_KEY`環境変数。

AWSリージョンは、次の順序で解決されます。

1. Spring AI Bedrockの`spring.ai.bedrock.aws.region`プロパティ。
2. Javaシステムプロパティ - `aws.region`。
3. 環境変数 - `AWS_REGION`。
4. すべてのAWS SDKおよびAWS CLIで共有されるデフォルトの場所（`~/.aws/credentials`）にあるクレデンシャルプロファイルファイル。
5. Amazon EC2メタデータサービスを通じて配信されるインスタンスプロファイルリージョン。
6. リージョンが定義されていない場合はデフォルトの`US_EAST_1`。

Spring AI Bedrockの標準的なクレデンシャルおよびリージョンプロパティの設定に加えて、Spring AIはカスタムの`AwsCredentialsProvider`および`AwsRegionProvider` Beanのサポートも提供しています。

::: info
例えば、Spring AIと[Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws)を同時に使用する場合などです。Spring AIはSpring Cloud for Amazon Web Servicesのクレデンシャル設定と互換性があります。
:::

### 選択したBedrockモデルの有効化 {#_enable_selected_bedrock_model}

::: info
デフォルトでは、すべてのモデルが無効になっています。`spring.ai.model.embedding=<model-name>`プロパティを使用して、選択したBedrockモデルを明示的に有効にする必要があります。
:::

サポートされている`<model-name>`は以下のとおりです。

<table>
<tbody>
<tr>
<td>

モデル

</td>
</tr>
<tr>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

bedrock-titan (バッチは未サポート)

</td>
</tr>
</tbody>
</table>

例えば、Bedrock Cohere埋め込みモデルを有効にするには、`spring.ai.model.embedding=bedrock-cohere`を設定する必要があります。

次に、提供されている`spring.ai.bedrock.<model>.embedding.*`プロパティを使用して、各モデルを設定できます。

詳細については、サポートされている各モデルに関する以下のドキュメントを参照してください。

- [Spring AI Bedrock Cohere Embeddings](./embeddings/bedrock-cohere-embedding.md): `spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan Embeddings](./embeddings/bedrock-titan-embedding.md): `spring.ai.model.embedding=bedrock-titan`