# モデレーション

## はじめに {#_introduction}

Spring AI は、テキスト内の潜在的に有害または機密性の高いコンテンツを検出できる OpenAI のモデレーションモデルをサポートしています。
OpenAI のモデレーションモデルの詳細については、この[ガイド](https://platform.openai.com/docs/guides/moderation)を参照してください。

::: info
バージョン `2.0.0-M5` 以降、Spring AI はすべての OpenAI モデルの内部で公式の `openai-java` SDK を使用しています。この移行はシームレスに行われる見込みであり、OpenAI API のプロパティやビルダーの既存ユーザーにとって互換性を損なう変更（破壊的変更）はありません。問題が見つかった場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) までご報告ください。
:::

## 前提条件 {#_prerequisites}

1. OpenAI アカウントを作成し、API キーを取得します。[OpenAI サインアップページ](https://platform.openai.com/signup)で登録し、[API Keys ページ](https://platform.openai.com/account/api-keys)で API キーを生成できます。
2. プロジェクトのビルドファイルに `spring-ai-openai` 依存関係を追加します。詳細については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に重大な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、OpenAI モデレーションモデル用の Spring Boot 自動構成（Auto-configuration）を提供します。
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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

## モデレーションプロパティ {#_moderation_properties}

### 接続プロパティ {#_connection_properties}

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

デフォルト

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

基盤となる OkHttp クライアントのコネクションプールメトリクスを有効にするかどうか。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
複数の組織に所属しているユーザー（またはレガシーユーザー API キー経由でプロジェクトにアクセスしているユーザー）は、任意で API リクエストに使用する組織およびプロジェクトを指定できます。
これらの API リクエストによる使用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

### 設定プロパティ {#_configuration_properties}

::: info
エンベディング自動構成の有効化および無効化は、プレフィックス `spring.ai.model.moderation` を持つトップレベルのプロパティ経由で設定されるようになりました。

有効にする場合: `spring.ai.model.moderation=openai`（デフォルトで有効です）

無効にする場合: `spring.ai.model.moderation=none`（または `openai` に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

OpenAI モデレーションモデルの設定には、プロパティのプレフィックスとして `spring.ai.openai.moderation` が使用されます。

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

デフォルト

</td>
</tr>
<tr>
<td>

spring.ai.model.moderation

</td>
<td>

モデレーションモデルを有効化

</td>
<td>

openai

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.base-url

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

spring.ai.openai.moderation.api-key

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

spring.ai.openai.moderation.organization-id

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

spring.ai.openai.moderation.project-id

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

spring.ai.openai.moderation.model

</td>
<td>

モデレーションに使用するモデルの ID。

</td>
<td>

omni-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
共通プロパティである `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id`、`spring.ai.openai.project-id` はオーバーライドできます。
`spring.ai.openai.moderation.base-url`、`spring.ai.openai.moderation.api-key`、`spring.ai.openai.moderation.organization-id`、`spring.ai.openai.moderation.project-id` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルごとに異なる OpenAI アカウントや異なるモデルエンドポイントを使用したい場合に便利です。
:::

::: tip
プレフィックス `spring.ai.openai.moderation` が付いたすべてのプロパティは、実行時にオーバーライドできます。
:::

## ランタイムオプション {#_runtime_options}

`OpenAiModerationOptions` クラスは、モデレーションリクエストを実行する際に使用するオプションを提供します。
起動時には `spring.ai.openai.moderation` で指定されたオプションが使用されますが、これらは実行時にオーバーライド可能です。

例:

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = openAiModerationModel.call(this.moderationPrompt);

// モデレーション結果にアクセス
Moderation moderation = moderationResponse.getResult().getOutput();

// 一般情報を出力
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// モデレーション結果にアクセス（通常は1つのみですが、リスト形式です）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // カテゴリにアクセス
    Categories categories = this.result.getCategories();
    System.out.println("\nCategories:");
    System.out.println("Sexual: " + categories.isSexual());
    System.out.println("Hate: " + categories.isHate());
    System.out.println("Harassment: " + categories.isHarassment());
    System.out.println("Self-Harm: " + categories.isSelfHarm());
    System.out.println("Sexual/Minors: " + categories.isSexualMinors());
    System.out.println("Hate/Threatening: " + categories.isHateThreatening());
    System.out.println("Violence/Graphic: " + categories.isViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + categories.isSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + categories.isSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + categories.isHarassmentThreatening());
    System.out.println("Violence: " + categories.isViolence());

    // カテゴリスコアにアクセス
    CategoryScores scores = this.result.getCategoryScores();
    System.out.println("\nCategory Scores:");
    System.out.println("Sexual: " + scores.getSexual());
    System.out.println("Hate: " + scores.getHate());
    System.out.println("Harassment: " + scores.getHarassment());
    System.out.println("Self-Harm: " + scores.getSelfHarm());
    System.out.println("Sexual/Minors: " + scores.getSexualMinors());
    System.out.println("Hate/Threatening: " + scores.getHateThreatening());
    System.out.println("Violence/Graphic: " + scores.getViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + scores.getSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + scores.getSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + scores.getHarassmentThreatening());
    System.out.println("Violence: " + scores.getViolence());
}

```

## 手動構成 {#_manual_configuration}

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`OpenAiModerationModel` を作成します。

```java
OpenAiModerationApi openAiModerationApi = new OpenAiModerationApi(System.getenv("OPENAI_API_KEY"));

OpenAiModerationModel openAiModerationModel = new OpenAiModerationModel(this.openAiModerationApi);

OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.openAiModerationModel.call(this.moderationPrompt);
```

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
基盤となる `OkHttpClient` が作成される前に、1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することでそのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（チャット、エンベディング、画像、音声、モデレーション）で使用されるのと同じビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

一般的なユースケースは次のとおりです。

- OkHttp の `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギングなど）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッドを介して非同期 I/O をルーティングするため）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、またはコネクションプールサイジングの設定

複数のカスタマイザーが存在する場合、それらは Spring AI 独自のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードの設定が優先されます。

`OpenAi*Model.Builder` を介してモデルを手動で構成する場合も、同じフックを利用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## サンプルコード {#_example_code}

`OpenAiModerationModelIT` テストには、ライブラリの使用方法に関する一般的なサンプルがいくつか用意されています。より詳細な使用例については、このテストを参照してください。