# OpenAI 画像生成

Spring AI は、GPT Image モデルなど、OpenAI の画像生成モデルをサポートしています。

::: info
Spring AI は、すべての OpenAI モデルに公式の `openai-java` SDK を使用しています。
Spring AI 独自の OpenAI クライアントを使用していた以前のバージョンからアップグレードする場合は、[OpenAI Java SDK への移行](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) を参照してください。
問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) で報告してください。
:::

## 前提条件 {#_prerequisites}

ChatGPT モデルにアクセスするには、OpenAI で API キーを作成する必要があります。

[OpenAI サインアップページ](https://platform.openai.com/signup) でアカウントを作成し、[API Keys ページ](https://platform.openai.com/account/api-keys) でトークンを生成してください。

Spring AI プロジェクトには `spring.ai.openai.api-key` という名前の設定プロパティが定義されており、openai.com から取得した `API Key` の値を設定する必要があります。

この設定プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API キーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照することもできます。

```yaml
# application.yml の場合
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 環境または .env ファイル内
export OPENAI_API_KEY=<your-openai-api-key>
```

アプリケーションコード内でプログラム的にこの設定を行うことも可能です。

```java
// 安全なソースまたは環境変数から API キーを取得
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 自動設定 (Auto-configuration) {#_auto_configuration}

Spring AI は、OpenAI Image Generation Client 向けの Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

### 画像生成プロパティ {#_image_generation_properties}

#### 接続プロパティ {#_connection_properties}

OpenAI への接続には、プロパティのプレフィックスとして `spring.ai.openai` が使用されます。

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

spring.ai.openai.base-url

</td>
<td>

接続先の URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API キー

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

API リクエストで使用する組織を任意で指定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAI クライアントのリクエストタイムアウト。

</td>
<td>

60 秒

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI クライアントの最大リトライ回数。

</td>
<td>

3

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAI クライアントのプロキシ設定。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

OpenAI クライアントのリクエストに追加するカスタム HTTP ヘッダー。

</td>
<td>

空

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

基盤となる OkHttp クライアントの接続プールメトリクスを有効にするかどうか。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
複数の組織に所属しているユーザー（またはレガシーなユーザー API キーを使用してプロジェクトにアクセスしているユーザー）は、任意で API リクエストに使用する組織およびプロジェクトを指定できます。
これらの API リクエストによる利用量は、指定された組織およびプロジェクトの利用量としてカウントされます。
:::

#### リトライプロパティ {#_retry_properties}

OpenAI モジュールは `spring.ai.retry` プロパティを使用しません。
OpenAI Java SDK 自体が失敗したリクエストをリトライします。すべての OpenAI モデルに対しては `spring.ai.openai.max-retries`（デフォルト `3`）を、このモデルのみに対しては `spring.ai.openai.image.max-retries` を設定してください。
Spring AI のリトライを使用するプロバイダーについては、[リトライ](../../../resilience/retry.md) を参照してください。

#### 設定プロパティ {#_configuration_properties}

::: info
画像の自動設定の有効化と無効化は、プレフィックス `spring.ai.model.image` を持つトップレベルのプロパティを介して設定するようになりました。

有効化する場合: `spring.ai.model.image=openai`（デフォルトで有効です）

無効化する場合: `spring.ai.model.image=none`（または openai に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.image` は、OpenAI 向けの `ImageModel` 実装を設定するためのプロパティプレフィックスです。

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

spring.ai.model.image

</td>
<td>

OpenAI 画像モデルを有効にします。

</td>
<td>

openai

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.base-url

</td>
<td>

spring.ai.openai.base-url を上書きしてチャット固有の URL を指定するオプション。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.api-key

</td>
<td>

spring.ai.openai.api-key を上書きしてチャット固有の API キーを指定するオプション。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.organization-id

</td>
<td>

API リクエストで使用する組織を任意で指定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.n

</td>
<td>

生成する画像の数。1 から 10 の間である必要があります。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.model

</td>
<td>

画像生成に使用するモデル。

</td>
<td>

`gpt-image-2.6-flare`

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.quality

</td>
<td>

生成される画像の品質。GPT Image モデルでは `auto`（API のデフォルト）、`low`、`medium`、`high` のいずれか。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.response_format

</td>
<td>

廃止された DALL-E モデルのレガシーパラメーター: `url` または `b64_json`。GPT Image モデルではサポートされておらず、常に Base64 エンコードされた画像が返されます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.size`

</td>
<td>

生成される画像のサイズ（例: `1024x1024`、`1536x1024`、`1024x1536`、`auto`）。サポートされるサイズはモデルによって異なります。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.width`

</td>
<td>

生成される画像の幅。`height` と組み合わせて `size` を設定します。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.height`

</td>
<td>

生成される画像の高さ。`width` と組み合わせて `size` を設定します。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.style`

</td>
<td>

廃止された DALL-E モデルのレガシーパラメーター: `vivid` または `natural`。GPT Image モデルではサポートされていません。スタイルはプロンプト内で指定してください。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.user`

</td>
<td>

エンドユーザーを表す一意の識別子。OpenAI が不正利用を監視・検出するのに役立ちます。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
共通の `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` プロパティを上書きできます。
`spring.ai.openai.image.base-url`、`spring.ai.openai.image.api-key`、`spring.ai.openai.image.organization-id` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルごとやモデルエンドポイントごとに異なる OpenAI アカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.openai.image` で始まるすべてのプロパティは、実行時に上書きできます。
:::

## ランタイムオプション {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) は、使用するモデル、品質、サイズなどのモデル設定を提供します。

起動時に、`OpenAiImageModel.builder().options(…)` に `OpenAiImageOptions` を渡すことでデフォルトのオプションを設定できます。
または、前述の `spring.ai.openai.image.*` プロパティを使用します。

実行時には、`ImagePrompt` の呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションを上書きできます。
例えば、品質や作成する画像数といった OpenAI 固有のオプションを上書きするには、以下のコード例を使用します。

```java
ImageResponse response = openaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        OpenAiImageOptions.builder()
                .quality("high")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
モデル固有の [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) に加えて、[ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) で作成されるポータブルな [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) インスタンスを使用することもできます。
:::

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によってビルドされたカスタム OkHttp クライアントで構成します。
1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、基盤となる `OkHttpClient` が作成される前にそのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（チャット、埋め込み、画像、音声、モデレーション）で使用される同一のビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

一般的なユースケースは以下のとおりです。

- OkHttp の `Interceptor` インスタンスの登録（認証、プロパゲーションヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例えば、仮想スレッドを経由して非同期 I/O をルーティングするため）
- プロキシ、SSL、ホスト名検証、またはビルダーによって公開されている接続プールのサイジングの設定

複数のカスタマイザーが存在する場合、それらは Spring AI 独自のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードの設定が優先されます。

`OpenAi*Model.Builder` を介して手動でモデルを構成する場合にも、同じフックが利用可能です。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```