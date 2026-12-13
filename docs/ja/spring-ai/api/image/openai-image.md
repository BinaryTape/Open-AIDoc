# OpenAI 画像生成

Spring AI は、OpenAI の画像生成モデルである DALL-E をサポートしています。

::: info
バージョン `2.0.0-M5` 以降、Spring AI はすべての OpenAI モデルの内部で公式の `openai-java` SDK を使用しています。この移行はシームレスに行われる見込みであり、OpenAI API のプロパティやビルダーの既存ユーザーに対する破壊的変更はありません。問題が見つかった場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) まで報告してください。
:::

## 前提条件 {#_prerequisites}

ChatGPT モデルにアクセスするには、OpenAI で API キーを作成する必要があります。

[OpenAI サインアップページ](https://platform.openai.com/signup) でアカウントを作成し、[API キーページ](https://platform.openai.com/account/api-keys) でトークンを生成します。

Spring AI プロジェクトは `spring.ai.openai.api-key` という名前の構成プロパティを定義しており、openai.com から取得した `API Key` の値を設定する必要があります。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API キーのような機密情報を処理する際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照できます。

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

また、アプリケーションコード内でプログラムによってこの構成を設定することもできます。

```java
// 安全なソースまたは環境変数から API キーを取得
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

Spring AI は、OpenAI 画像生成クライアント用の Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### 画像生成プロパティ {#_image_generation_properties}

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAI への接続を可能にするプロパティプレフィックスとして使用されます。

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

任意で、API リクエストに使用する組織を指定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.project-id

</td>
<td>

任意で、API リクエストに使用するプロジェクトを指定できます。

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

60 sec.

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

empty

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
複数の組織に所属しているユーザー（またはレガシーなユーザー API キーを介してプロジェクトにアクセスしているユーザー）は、任意で API リクエストに使用する組織およびプロジェクトを指定できます。
これらの API リクエストによる使用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、OpenAI 画像クライアントのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大リトライ試行回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ期間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ期間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローする場合）。 | empty |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローする場合）。 | empty |

#### 構成プロパティ {#_configuration_properties}

::: info
画像の自動構成の有効化および無効化は、プレフィックス `spring.ai.model.image` を持つトップレベルプロパティを介して構成するようになりました。

有効にする場合: spring.ai.model.image=openai (デフォルトで有効)

無効にする場合: spring.ai.model.image=none (または openai に一致しない任意の値)

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.image` は、OpenAI 用の `ImageModel` 実装を構成するためのプロパティプレフィックスです。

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

spring.ai.openai.image.enabled (削除され、無効になりました)

</td>
<td>

OpenAI 画像モデルを有効にします。

</td>
<td>

true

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

任意で spring.ai.openai.base-url をオーバーライドし、チャット固有の URL を提供します。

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

任意で spring.ai.openai.api-key をオーバーライドし、チャット固有の API キーを提供します。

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

任意で、API リクエストに使用する組織を指定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.project-id

</td>
<td>

任意で、API リクエストに使用するプロジェクトを指定できます。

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

生成する画像の数。1 から 10 の間である必要があります。dall-e-3 の場合、n=1 のみがサポートされます。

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

ImageModel.GPT_IMAGE_1_MINI.toString()

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.quality

</td>
<td>

生成される画像の品質。HD は、より細かいディテールと画像全体にわたる高い一貫性を持つ画像を作成します。このパラメーターは dall-e-3 のみでサポートされています。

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

生成された画像が返される形式。URL または b64_json のいずれかでなければなりません。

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

生成される画像のサイズ。dall-e-2 の場合は 256x256、512x512、または 1024x1024 のいずれかでなければなりません。dall-e-3 モデルの場合は 1024x1024、1792x1024、または 1024x1792 のいずれかでなければなりません。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.size_width`

</td>
<td>

生成される画像の幅。dall-e-2 の場合は 256、512、または 1024 のいずれかでなければなりません。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.size_height`

</td>
<td>

生成される画像の高さ。dall-e-2 の場合は 256、512、または 1024 のいずれかでなければなりません。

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

生成される画像のスタイル。vivid または natural のいずれかでなければなりません。Vivid は、モデルを超現実的でドラマチックな画像の生成へと傾倒させます。Natural は、モデルにより自然で、超現実感を抑えた画像を生成させます。このパラメーターは dall-e-3 のみでサポートされています。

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

エンドユーザーを表す一意の識別子。OpenAI が悪用を監視および検出するのに役立ちます。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
共通の `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id`、および `spring.ai.openai.project-id` プロパティをオーバーライドできます。
`spring.ai.openai.image.base-url`、`spring.ai.openai.image.api-key`、`spring.ai.openai.image.organization-id`、および `spring.ai.openai.image.project-id` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、異なるモデルや異なるモデルエンドポイントに対して異なる OpenAI アカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.openai.image.options` で始まるすべてのプロパティは、実行時にオーバーライドできます。
:::

## ランタイムオプション {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) は、使用するモデル、品質、サイズなどのモデル構成を提供します。

起動時に、`OpenAiImageModel` コンストラクタに `OpenAiImageOptions` を渡すことでデフォルトのオプションを構成できます。あるいは、前述の `spring.ai.openai.image.*` プロパティを使用します。

実行時には、`ImagePrompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
例えば、品質や生成する画像の数など、OpenAI 固有のオプションをオーバーライドするには、次のコード例を使用します。

```java
ImageResponse response = openaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        OpenAiImageOptions.builder()
                .quality("hd")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
モデル固有の [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) に加えて、[ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) で作成されたポータブルな [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) インスタンスを使用することもできます。
:::

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
基盤となる `OkHttpClient` が作成される前に、1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、そのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（チャット、埋め込み、画像、オーディオ、モデレーション）で使用されるのと同じビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

一般的なユースケースには以下が含まれます。

- OkHttp の `Interceptor` インスタンスの登録（認証、プロパゲーションヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッドを介して非同期 I/O をルーティングするため）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、または接続プールサイズの設定

複数のカスタマイザーが存在する場合、Spring AI 自身のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードが優先されます。

同様のフックは、`OpenAi*Model.Builder` を介してモデルを手動で接続する場合にも使用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```