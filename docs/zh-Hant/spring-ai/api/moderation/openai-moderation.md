# 審查 (Moderation)

## 簡介 {#_introduction}

Spring AI 支援 OpenAI 的審查模型，讓您可以偵測文字中潛在的有害或敏感內容。
請遵循此[指南](https://platform.openai.com/docs/guides/moderation)以獲取更多關於 OpenAI 審查模型的資訊。

::: info
從 `2.0.0-M5` 版本開始，Spring AI 在底層為所有 OpenAI 模型採用官方的 `openai-java` SDK。此過渡預計是無縫的，且對於 OpenAI API 屬性與 builder 的現有使用者而言，沒有任何破壞性變更（breaking changes）。如果您發現任何問題，請至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 向我們回報。
:::

## 先決條件 {#_prerequisites}

1. 建立 OpenAI 帳號並取得 API 金鑰。您可以在 [OpenAI 註冊頁面](https://platform.openai.com/signup)註冊，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys)產生 API 金鑰。
2. 將 `spring-ai-openai` 相依性新增至專案的建置檔案中。如需詳細資訊，請參閱[相依性管理](../../getting-started.md#dependency-management)章節。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 starter 模組的構件名稱有重大變更。
如需詳細資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI 審查模型提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

## 審查屬性 {#_moderation_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作可讓您連線至 OpenAI 的屬性前綴。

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

spring.ai.openai.base-url

</td>
<td>

要連線的 URL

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

API 金鑰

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

可選擇指定用於 API 請求的組織。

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

可選擇指定用於 API 請求的專案。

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

OpenAI 用戶端的請求逾時時間。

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

OpenAI 用戶端的重試次數上限。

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

OpenAI 用戶端的 Proxy 設定。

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

要新增至 OpenAI 用戶端請求的自訂 HTTP 標頭。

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

是否為底層 OkHttp 用戶端啟用連線集區指標。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
對於屬於多個組織的使用者（或透過舊版使用者 API 金鑰存取其專案的使用者），可選擇指定哪個組織與專案用於 API 請求。
來自這些 API 請求的使用量將計入所指定組織和專案的使用量中。
:::

### 配置屬性 {#_configuration_properties}

::: info
啟用與停用嵌入自動配置現在是透過前綴為 `spring.ai.model.moderation` 的最頂層屬性來配置。

若要啟用：spring.ai.model.moderation=openai（預設為啟用）

若要停用：spring.ai.model.moderation=none（或任何不符合 openai 的值）

此項變更是為了支援多模型的配置。
:::

前綴 `spring.ai.openai.moderation` 用作配置 OpenAI 審查模型的屬性前綴。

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

啟用審查模型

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

要連線的 URL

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

API 金鑰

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

可選擇指定用於 API 請求的組織。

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

可選擇指定用於 API 請求的專案。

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

用於審查的模型 ID。

</td>
<td>

omni-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
您可以覆寫共用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 屬性。
若有設定，`spring.ai.openai.moderation.base-url`、`spring.ai.openai.moderation.api-key`、`spring.ai.openai.moderation.organization-id` 和 `spring.ai.openai.moderation.project-id` 屬性將優先於共用屬性。
如果您想針對不同的模型以及不同的模型端點使用不同的 OpenAI 帳號，這會非常有用。
:::

::: tip
所有前綴為 `spring.ai.openai.moderation` 的屬性皆可在執行時進行覆寫。
:::

## 執行時選項 {#_runtime_options}

`OpenAiModerationOptions` 類別提供了在發出審查請求時使用的選項。
在啟動時，會使用由 `spring.ai.openai.moderation` 指定的選項，但您可以在執行時覆寫這些選項。

例如：

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = openAiModerationModel.call(this.moderationPrompt);

// 存取審查結果
Moderation moderation = moderationResponse.getResult().getOutput();

// 列印一般資訊
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 存取審查結果（通常只有一個，但它是一個清單）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 存取類別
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

    // 存取類別分數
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

## 手動配置 {#_manual_configuration}

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接著，建立一個 `OpenAiModerationModel`：

```java
OpenAiModerationApi openAiModerationApi = new OpenAiModerationApi(System.getenv("OPENAI_API_KEY"));

OpenAiModerationModel openAiModerationModel = new OpenAiModerationModel(this.openAiModerationApi);

OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.openAiModerationModel.call(this.moderationPrompt);
```

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 建立的自訂 OkHttp 用戶端來配置其 HTTP 傳輸。
您可以透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean，在建立底層 `OkHttpClient` 之前攔截該 builder。
每個 customizer 都會收到所有 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同 builder，因此該自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（驗證、傳播標頭、自訂記錄）；
- 替換調度器 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 配置 Proxy、SSL、主機名稱驗證，或是 builder 所公開的連線集區大小。

當存在多個 customizer 時，它們會按照 `@Order` / `Ordered` 的順序套用在 Spring AI 自身的預設值之後，因此使用者程式碼具有優先權。

手動透過 `OpenAi*Model.Builder` 組裝模型時，也可以使用相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 範例程式碼 {#_example_code}

`OpenAiModerationModelIT` 測試提供了一些如何使用該程式庫的一般範例。您可以參考此測試以取得更詳細的使用範例。