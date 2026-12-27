# モデレーション

## はじめに {#_introduction}

Spring AI は OpenAI の Moderation モデルをサポートしており、テキスト内の潜在的に有害または機密性の高いコンテンツを検出できます。
OpenAI のモデレーションモデルに関する詳細情報については、この[ガイド](https://platform.openai.com/docs/guides/moderation)を参照してください。

::: info
Spring AI はすべての OpenAI モデルに対して公式の `openai-java` SDK を使用します。
Spring AI OpenAI クライアントを使用していたバージョンからアップグレードする場合は、[OpenAI Java SDK Transition](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) を参照してください。
問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) で報告してください。
:::

## 前提条件 {#_prerequisites}

1. OpenAI アカウントを作成し、API キーを取得します。
   [OpenAI サインアップページ](https://platform.openai.com/signup)で登録し、[API キーのページ](https://platform.openai.com/account/api-keys)で API キーを生成できます。
2. プロジェクトのビルドファイルに `spring-ai-openai` 依存関係を追加します。
   詳細については、[依存関係管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AI は、OpenAI Moderation モデル用の Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

## モデレーションプロパティ {#_moderation_properties}

### 接続プロパティ {#_connection_properties}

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

オプションで、API リクエストに使用する組織を指定できます。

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

OpenAI クライアントの最大再試行回数。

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

OpenAI クライアントリクエストに追加するカスタム HTTP ヘッダー。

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
複数の組織に所属しているユーザー（またはレガシーユーザー API キーを介してプロジェクトにアクセスしているユーザー）は、オプションで API リクエストに使用する組織およびプロジェクトを指定できます。
これらの API リクエストによる使用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

### 構成プロパティ {#_configuration_properties}

::: info
モデレーションの自動構成の有効化および無効化は、プレフィックス `spring.ai.model.moderation` を持つトップレベルのプロパティを介して構成されるようになりました。

有効化するには: spring.ai.model.moderation=openai (デフォルトで有効)

無効化するには: spring.ai.model.moderation=none (または openai に一致しない任意の値)

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.moderation` は、OpenAI モデレーションモデルを構成するためのプロパティプレフィックスとして使用されます。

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

spring.ai.model.moderation

</td>
<td>

モデレーションモデルを有効化する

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

オプションで、API リクエストに使用する組織を指定できます。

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
共通プロパティである `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` をオーバーライドできます。
`spring.ai.openai.moderation.base-url`、`spring.ai.openai.moderation.api-key`、`spring.ai.openai.moderation.organization-id` プロパティが設定されている場合、これらは共通プロパティよりも優先されます。
これは、異なるモデルや異なるモデルエンドポイントに対して異なる OpenAI アカウントを使用したい場合に役立ちます。
:::

::: tip
`spring.ai.openai.moderation` プレフィックスが付いたすべてのプロパティは、実行時にオーバーライドできます。
:::

## 実行時オプション {#_runtime_options}

`OpenAiModerationOptions` クラスは、モデレーションリクエストを行う際に使用するオプションを提供します。
起動時には `spring.ai.openai.moderation` で指定されたオプションが使用されますが、これらは実行時にオーバーライドできます。

例:

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", moderationOptions);
ModerationResponse response = openAiModerationModel.call(moderationPrompt);

// モデレーション結果へのアクセス
Moderation moderation = response.getResult().getOutput();

// 一般情報の出力
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// モデレーション結果へのアクセス（通常は1つのみですが、リスト形式になっています）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // カテゴリへのアクセス
    Categories categories = result.getCategories();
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

    // カテゴリスコアへのアクセス
    CategoryScores scores = result.getCategoryScores();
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

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、`OpenAiModerationModel` を作成します。

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .model("omni-moderation-latest")
    .build();

OpenAiModerationModel openAiModerationModel = OpenAiModerationModel.builder()
    .options(moderationOptions)
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", moderationOptions);
ModerationResponse response = openAiModerationModel.call(moderationPrompt);
```

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
基盤となる `OkHttpClient` が作成される前に、1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、そのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（chat、embedding、image、audio、moderation）で使用されるものと同じビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型的なユースケースには以下が含まれます。

- OkHttp の `Interceptor` インスタンスの登録（認証、プロパゲーションヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（仮想スレッド経由で非同期 I/O をルーティングするなど）
- プロキシ、SSL、ホスト名検証、またはビルダーによって公開されている接続プールサイズの設定

複数のカスタマイザーが存在する場合、それらは Spring AI 自身のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードの設定が優先されます。

`OpenAi*Model.Builder` を使用してモデルを手動で構成する場合にも、同じフックを利用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## サンプルコード {#_example_code}

`OpenAiModerationModelIT` テストでは、ライブラリの使用方法に関する一般的な例をいくつか提供しています。
より詳細な使用例については、このテストを参照してください。