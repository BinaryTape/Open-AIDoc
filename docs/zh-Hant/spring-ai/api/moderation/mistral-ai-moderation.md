# 審核

## 簡介 {#_introduction}

Spring AI 支援由 Mistral AI 推出並由 Mistral Moderation 模型驅動的全新審核服務。
它能夠根據多個政策面向來偵測有害的文字內容。
請透過此[連結](https://docs.mistral.ai/capabilities/guardrailing/)以取得關於 Mistral AI 審核模型的更多資訊。

## 前置需求 {#_prerequisites}

1. 建立 Mistral AI 帳戶並取得 API 金鑰。您可以在 [Mistral AI 註冊頁面](https://auth.mistral.ai/ui/registration)註冊，並在 [API 金鑰頁面](https://console.mistral.ai/api-keys/)產生 API 金鑰。
2. 將 `spring-ai-mistral-ai` 相依性新增至專案的建置檔案中。如需詳細資訊，請參閱[相依性管理](../../getting-started.md#dependency-management)小節。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 starter 模組的構件名稱發生了重大變更。
如需詳細資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Mistral AI 審核模型提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案中。
:::

## 審核屬性 {#_moderation_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.mistralai` 用作讓您連線至 Mistral AI 的屬性前綴。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.base-url

</td>
<td>

要連線的 URL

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

API 金鑰

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 設定屬性 {#_configuration_properties}

::: info
啟用與停用審核自動配置現在透過前綴為 `spring.ai.model.moderation` 的頂層屬性進行設定。

若要啟用：spring.ai.model.moderation=mistral（預設已啟用）

若要停用：spring.ai.model.moderation=none（或任何不符合 mistral 的值）

進行此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.mistralai.moderation` 用作設定 Mistral AI 審核模型的屬性前綴。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.model.moderation

</td>
<td>

啟用審核模型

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

要連線的 URL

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

API 金鑰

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

用於審核的模型 ID。

</td>
<td>

mistral-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
您可以覆寫通用的 `spring.ai.mistralai.base-url`、`spring.ai.mistralai.api-key` 屬性。
若有設定，`spring.ai.mistralai.moderation.base-url`、`spring.ai.mistralai.moderation.api-key` 屬性將優先於通用屬性。
如果您想針對不同模型與不同模型端點使用不同的 Mistral AI 帳戶，這會非常有用。
:::

::: tip
所有以 `spring.ai.mistralai.moderation` 為前綴的屬性皆可在執行時期進行覆寫。
:::

## 執行時選項 {#_runtime_options}

`MistralAiModerationOptions` 類別提供了在發起審核請求時可使用的選項。
在啟動時會使用由 `spring.ai.mistralai.moderation` 指定的選項，但您可以在執行時期覆寫這些選項。

例如：

```java
MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = mistralAiModerationModel.call(this.moderationPrompt);

// 存取審核結果
Moderation moderation = moderationResponse.getResult().getOutput();

// 列印一般資訊
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 存取審核結果（通常只有一個，但這是一個清單）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 存取類別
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

    // 存取類別評分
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

## 手動設定 {#_manual_configuration}

將 `spring-ai-mistral-ai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案中。
:::

接著，建立 `MistralAiModerationModel`：

```java
MistralAiModerationApi mistralAiModerationApi = new MistralAiModerationApi(System.getenv("MISTRAL_AI_API_KEY"));

MistralAiModerationModel mistralAiModerationModel = new MistralAiModerationModel(this.mistralAiModerationApi);

MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.mistralAiModerationModel.call(this.moderationPrompt);
```

## 範例程式碼 {#_example_code}

`MistralAiModerationModelIT` 測試提供了一些關於如何使用此程式庫的通用範例。您可以參考此測試以取得更詳細的使用範例。