# モデレーション

## はじめに {#_introduction}

Spring AI は、Mistral AI によって導入され、Mistral Moderation モデルを搭載した新しいモデレーションサービスをサポートしています。
これにより、複数のポリシー軸に沿って有害なテキストコンテンツを検出できます。
Mistral AI モデレーションモデルの詳細については、こちらの[リンク](https://docs.mistral.ai/capabilities/guardrailing/)を参照してください。

## 前提条件 {#_prerequisites}

1. Mistral AI アカウントを作成し、API キーを取得します。[Mistral AI 登録ページ](https://auth.mistral.ai/ui/registration)からサインアップし、[API Keys ページ](https://console.mistral.ai/api-keys/)で API キーを生成できます。
2. プロジェクトのビルドファイルに `spring-ai-mistral-ai` 依存関係を追加します。詳細については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Mistral AI Moderation Model の Spring Boot 自動設定を提供します。
有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

または、Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

## モデレーションプロパティ {#_moderation_properties}

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.mistralai` は、Mistral AI への接続を構成するためのプロパティプレフィックスとして使用されます。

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

spring.ai.mistralai.base-url

</td>
<td>

接続先の URL

</td>
<td>

[api.mistral.ai](https://api.mistral.ai)

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.api-key

</td>
<td>

API キー

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 構成プロパティ {#_configuration_properties}

::: info
モデレーション自動設定の有効化と無効化は、プレフィックス `spring.ai.model.moderation` を持つ最上位プロパティで設定するようになりました。

有効にする場合: `spring.ai.model.moderation=mistral`（デフォルトで有効です）

無効にする場合: `spring.ai.model.moderation=none`（または mistral に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.mistralai.moderation` は、Mistral AI モデレーションモデルを設定するためのプロパティプレフィックスとして使用されます。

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

モデレーションモデルの有効化

</td>
<td>

mistral

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.moderation.base-url

</td>
<td>

接続先の URL

</td>
<td>

[api.mistral.ai](https://api.mistral.ai)

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.moderation.api-key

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

spring.ai.mistralai.moderation.model

</td>
<td>

モデレーションに使用するモデルの ID。

</td>
<td>

mistral-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
共通プロパティである `spring.ai.mistralai.base-url` や `spring.ai.mistralai.api-key` をオーバーライドできます。
`spring.ai.mistralai.moderation.base-url` および `spring.ai.mistralai.moderation.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルごとやモデルエンドポイントごとに異なる Mistral AI アカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.mistralai.moderation` で始まるすべてのプロパティは、実行時にオーバーライドできます。
:::

## ランタイムオプション {#_runtime_options}

`MistralAiModerationOptions` クラスは、モデレーションリクエストを実行する際に使用するオプションを提供します。
起動時には `spring.ai.mistralai.moderation` で指定されたオプションが使用されますが、実行時にこれらをオーバーライドできます。

例:

```java
MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = mistralAiModerationModel.call(this.moderationPrompt);

// モデレーション結果にアクセス
Moderation moderation = moderationResponse.getResult().getOutput();

// 一般的な情報を出力
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// モデレーション結果にアクセス（通常は1つのみですが、リスト形式です）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // カテゴリにアクセス
    Categories categories = this.result.getCategories();
    System.out.println("\nCategories:");
    System.out.println("Law: " + categories.isLaw());
    System.out.println("Financial: " + categories.isFinancial());
    System.out.println("PII: " + categories.isPii());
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
    System.out.println("Law: " + scores.getLaw());
    System.out.println("Financial: " + scores.getFinancial());
    System.out.println("PII: " + scores.getPii());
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

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-mistral-ai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

または、Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`MistralAiModerationModel` を作成します。

```java
MistralAiModerationApi mistralAiModerationApi = new MistralAiModerationApi(System.getenv("MISTRAL_AI_API_KEY"));

MistralAiModerationModel mistralAiModerationModel = new MistralAiModerationModel(this.mistralAiModerationApi);

MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.mistralAiModerationModel.call(this.moderationPrompt);
```

## サンプルコード {#_example_code}

`MistralAiModerationModelIT` テストでは、ライブラリの使用方法に関する一般的なサンプルが提供されています。より詳細な使用例については、このテストを参照してください。