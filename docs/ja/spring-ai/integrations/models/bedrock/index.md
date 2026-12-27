# Amazon Bedrock

::: info
Bedrock の推奨事項に従い、Spring AI は Spring AI 内のすべてのチャット対話の実装において、Amazon Bedrock の Converse API を使用するように移行しました。
[Bedrock Converse API](./converse.md) には以下の主な利点があります：

- 統一されたインターフェース：コードを一度記述すれば、サポートされている任意の Amazon Bedrock モデルで使用可能
- モデルの柔軟性：コードを変更することなく、異なる対話モデル間をシームレスに切り替え
- 拡張された機能：専用の構造を通じたモデル固有のパラメータのサポート
- ツールのサポート：関数呼び出し（function calling）およびツール使用機能とのネイティブな統合
- マルチモーダル機能：ビジョンやその他のマルチモーダル機能の組み込みサポート
- 将来性：Amazon Bedrock の推奨ベストプラクティスに準拠

Converse API は埋め込み（embedding）操作をサポートしていないため、これらは現在の API のまま残り、既存の `InvokeModel API` における埋め込みモデル機能は維持されます。
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) は、様々な AI プロバイダーが提供する基盤モデルを統一された API を通じて利用できるフルマネージドサービスです。

Spring AI は、Spring の `EmbeddingModel` インターフェースを実装することで、Amazon Bedrock で利用可能な[埋め込み AI モデル（Embedding AI models）](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)をサポートしています。

さらに、Spring AI はすべてのクライアント向けに Spring Auto-Configuration と Boot Starter を提供しており、Bedrock モデルのブートストラップと設定を簡単に行うことができます。

## はじめに {#_getting_started}

使い始めるにはいくつかのステップがあります。

- Bedrock 用の Spring Boot スターターをプロジェクトに追加します。
- AWS 認証情報を取得します：AWS アカウントと AWS CLI がまだ設定されていない場合は、こちらの動画ガイドが設定の参考になります：[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。
  アクセスキーとシークレットキーが取得できるはずです。
- 使用するモデルを有効化します：[Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home) にアクセスし、左側の [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) メニューから使用予定のモデルへのアクセスを設定します。

### プロジェクトの依存関係 {#_project_dependencies}

次に、プロジェクトの Maven `pom.xml` ビルドファイルに Spring Boot Starter の依存関係を追加します：

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

または Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理（Dependency Management）](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### AWS Bedrock への接続 {#_connect_to_aws_bedrock}

AWS の認証情報とリージョンを設定するには、`BedrockAwsConnectionProperties` を使用します：

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWS の認証情報は以下の優先順位で解決されます：

1. Spring AI Bedrock の `spring.ai.bedrock.aws.access-key` および `spring.ai.bedrock.aws.secret-key` プロパティ。
2. Spring AI Bedrock の `spring.ai.bedrock.aws.profile.name`。`spring.ai.bedrock.aws.profile.credentials-path` および `spring.ai.bedrock.aws.profile.configuration-path` が指定されていない場合、Spring AI は標準の AWS 共有ファイル（認証情報には `~/.aws/credentials`、設定には `~/.aws/config`）を使用します。
3. Java システムプロパティ - `aws.accessKeyId` および `aws.secretAccessKey`。
4. 環境変数 - `AWS_ACCESS_KEY_ID` および `AWS_SECRET_ACCESS_KEY`。
5. システムプロパティまたは環境変数からの Web Identity Token 認証情報。
6. すべての AWS SDK および AWS CLI で共有されるデフォルトの場所（`~/.aws/credentials`）にある認証情報プロファイルファイル。
7. `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 環境変数が設定されており、セキュリティマネージャーがその変数へのアクセス権を持っている場合に、Amazon EC2 コンテナサービスを介して提供される認証情報。
8. Amazon EC2 メタデータサービスを介して提供されるインスタンスプロファイル認証情報、または `AWS_ACCESS_KEY_ID` と `AWS_SECRET_ACCESS_KEY` 環境変数の設定。

AWS リージョンは `spring.ai.bedrock.aws.region` プロパティであり、デフォルトは `us-east-1` です。
このプロパティには常に値が設定されているため、AWS SDK のリージョンチェーン（`aws.region` システムプロパティ、`AWS_REGION` 環境変数、プロファイルファイル、EC2 メタデータサービス）は使用されません。
このチェーンを使用するには、プロパティを空の値（`spring.ai.bedrock.aws.region=`）に設定するか、独自の `AwsRegionProvider` Bean を定義してください。

標準の Spring AI Bedrock 認証情報およびリージョンプロパティの設定に加えて、Spring AI はカスタムの `AwsCredentialsProvider` および `AwsRegionProvider` Bean のサポートも提供しています。

::: info
例えば、Spring AI と [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws) を同時に使用する場合などです。
Spring AI は Spring Cloud for Amazon Web Services の認証情報設定と互換性があります。
:::

### 選択した Bedrock モデルの有効化 {#_enable_selected_bedrock_model}

::: info
両方の Bedrock 埋め込みモデルがデフォルトで有効になっています。
どちらか一方のみを使用する場合は、`spring.ai.model.embedding=<model-name>` プロパティを設定してください。
:::

サポートされている `<model-name>` は以下のとおりです：

<table>
<tbody>
<tr>
<td>

Model

</td>
</tr>
<tr>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

bedrock-titan (現時点ではバッチ未サポート)

</td>
</tr>
</tbody>
</table>

例えば、Bedrock Cohere 埋め込みモデルのみを使用するには、`spring.ai.model.embedding=bedrock-cohere` を設定します。

次に、提供されている `spring.ai.bedrock.<model>.embedding.*` プロパティを使用して、各モデルを設定できます。

詳細については、サポートされている各モデルの以下のドキュメントを参照してください。

- [Spring AI Bedrock Cohere Embeddings](./cohere-embeddings.md): `spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan Embeddings](./titan-embeddings.md): `spring.ai.model.embedding=bedrock-titan`