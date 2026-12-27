# モデレーション

## はじめに {#_introduction}

Spring AIは、Mistral AIによって導入され、Mistral Moderationモデルによって駆動される新しいモデレーションサービスをサポートしています。
これにより、複数のポリシーディメンションに沿って有害なテキストコンテンツを検出できます。
Mistral AIモデレーションモデルの詳細については、こちらの[リンク](https://docs.mistral.ai/capabilities/guardrailing/)を参照してください。

## 前提条件 {#_prerequisites}

1. Mistral AIアカウントを作成し、APIキーを取得します。
   [Mistral AI登録ページ](https://auth.mistral.ai/ui/registration)でサインアップし、[APIキーページ](https://console.mistral.ai/api-keys/)でAPIキーを生成できます。
2. プロジェクトのビルドファイルに `spring-ai-mistral-ai` 依存関係を追加します。
   詳細については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AIは、Mistral AI Moderation Model向けのSpring Boot自動構成（Auto-configuration）を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

またはGradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

## モデレーションプロパティ {#_moderation_properties}

### 接続プロパティ {#_connection_properties}

Mistral AIへの接続には、`spring.ai.mistralai` がプロパティプレフィックスとして使用されます。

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

spring.ai.mistralai.base-url

</td>
<td>

接続先のURL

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

APIキー

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 設定プロパティ {#_configuration_properties}

::: info
モデレーション自動構成の有効化および無効化は、プレフィックス `spring.ai.model.moderation` を持つトップレベルプロパティを介して構成されるようになりました。

有効にする場合: spring.ai.model.moderation=mistral（デフォルトで有効）

無効にする場合: spring.ai.model.moderation=none（またはmistralに一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

Mistral AIモデレーションモデルの設定には、`spring.ai.mistralai.moderation` がプロパティプレフィックスとして使用されます。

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

モデレーションモデルを有効にする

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

接続先のURL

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

APIキー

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

モデレーションに使用するモデルのID。

</td>
<td>

mistral-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
共通プロパティである `spring.ai.mistralai.base-url` および `spring.ai.mistralai.api-key` はオーバーライドできます。
`spring.ai.mistralai.moderation.base-url` および `spring.ai.mistralai.moderation.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルごとに異なるMistral AIアカウントや異なるモデルエンドポイントを使用したい場合に便利です。
:::

::: tip
`spring.ai.mistralai.moderation` で始まるすべてのプロパティは、実行時にオーバーライドできます。
:::

## ランタイムオプション {#_runtime_options}

`MistralAiModerationOptions` クラスは、モデレーションリクエストを行う際に使用するオプションを提供します。
起動時には `spring.ai.mistralai.moderation` で指定されたオプションが使用されますが、これらは実行時にオーバーライドできます。

例:

```java
MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = mistralAiModerationModel.call(this.moderationPrompt);

// モデレーション結果へのアクセス
Moderation moderation = response.getResult().getOutput();

// 一般情報の出力
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// モデレーション結果へのアクセス（通常は1つですが、リストになっています）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // カテゴリへのアクセス
    Categories categories = result.getCategories();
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

    // カテゴリスコアへのアクセス
    CategoryScores scores = result.getCategoryScores();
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

プロジェクトのMaven `pom.xml` ファイルに `spring-ai-mistral-ai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

またはGradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、`MistralAiModerationModel` を作成します。

```java
MistralAiModerationApi mistralAiModerationApi = MistralAiModerationApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

MistralAiModerationModel mistralAiModerationModel = MistralAiModerationModel.builder()
    .mistralAiModerationApi(mistralAiModerationApi)
    .build();

MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.mistralAiModerationModel.call(this.moderationPrompt);
```

## サンプルコード {#_example_code}

`MistralAiModerationModelIT` テストでは、ライブラリの使用方法に関する一般的な例が提供されています。
より詳細な使用例については、このテストを参照してください。