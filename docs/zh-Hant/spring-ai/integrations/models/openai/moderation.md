# 內容審查 (Moderation)

## 簡介 {#_introduction}

Spring AI 支援 OpenAI 的審核模型（Moderation model），讓你能偵測文字中潛在的有害或敏感內容。
請參閱此[指南](https://platform.openai.com/docs/guides/moderation)以獲取更多關於 OpenAI 審核模型的資訊。

::: info
Spring AI 對所有 OpenAI 模型皆使用官方的 `openai-java` SDK。
若你是從使用 Spring AI OpenAI 用戶端的舊版本進行升級，請參閱 [OpenAI Java SDK 遷移](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如有任何問題，請在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報。
:::

## 前提條件 {#_prerequisites}

1. 建立 OpenAI 帳戶並取得 API 金鑰。
   你可以前往 [OpenAI 註冊頁面](https://platform.openai.com/signup)進行註冊，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys)產生 API 金鑰。
2. 將 `spring-ai-openai` 相依性新增至專案的組建檔案中。
   更多資訊請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節。

## 自動配置 {#_auto_configuration}

Spring AI 為 OpenAI 審核模型提供了 Spring Boot 自動配置。
若要啟用此功能，請在專案的 Maven `pom.xml` 檔案中加入以下相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是加入至 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 加入至你的組建檔案中。
:::

## 審核屬性 {#_moderation_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 作為讓你連線至 OpenAI 的屬性前綴。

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

（選填）你可以指定 API 請求所使用的組織。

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

60 sec.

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

要加入至 OpenAI 用戶端請求中的自訂 HTTP 標頭。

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

是否為底層 OkHttp 用戶端啟用連線池指標。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
對於屬於多個組織的使用者（或是透過舊版使用者 API 金鑰存取其專案的使用者），你可以選填指定 API 請求所使用的組織與專案。
來自這些 API 請求的使用量將計入指定的組織與專案中。
:::

### 配置屬性 {#_configuration_properties}

::: info
啟用與停用 embedding 自動配置現在是透過前綴為 `spring.ai.model.moderation` 的頂層屬性進行配置。

若要啟用：`spring.ai.model.moderation=openai`（預設為啟用）

若要停用：`spring.ai.model.moderation=none`（或任何不符合 `openai` 的值）

此項變更是為了支援多模型的配置。
:::

前綴 `spring.ai.openai.moderation` 作為配置 OpenAI 審核模型的屬性前綴。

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

（選填）你可以指定 API 請求所使用的組織。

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

用於審核的模型 ID。

</td>
<td>

omni-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
你可以覆寫通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key` 與 `spring.ai.openai.organization-id` 屬性。
若設定了 `spring.ai.openai.moderation.base-url`、`spring.ai.openai.moderation.api-key` 和 `spring.ai.openai.moderation.organization-id` 屬性，其優先權高於通用屬性。
當你希望針對不同模型與不同模型端點使用不同的 OpenAI 帳戶時，這項設定非常實用。
:::

::: tip
所有以 `spring.ai.openai.moderation` 為前綴的屬性皆可在執行時進行覆寫。
:::

## 執行時選項 {#_runtime_options}

`OpenAiModerationOptions` 類別提供了發起審核請求時所使用的選項。
在啟動時會使用由 `spring.ai.openai.moderation` 指定的選項，但你可以在執行時覆寫這些選項。

例如：

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", moderationOptions);
ModerationResponse response = openAiModerationModel.call(moderationPrompt);

// 存取審核結果
Moderation moderation = response.getResult().getOutput();

// 列印一般資訊
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 存取審核結果（通常只有一個，但此處為 List）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 存取分類類別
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

    // 存取分類分數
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

## 手動配置 {#_manual_configuration}

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或是加入至 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 加入至你的組建檔案中。
:::

接著，建立 `OpenAiModerationModel`：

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

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 所建構的自訂 OkHttp 用戶端來配置其 HTTP 傳輸。
你可以透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` bean，在底層 `OkHttpClient` 建立前攔截該 builder。
每個 customizer 都會接收到所有 OpenAI 模型（聊天、嵌入、圖片、音訊、審核）所使用的同一個 builder，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身分驗證、傳播標頭、自訂記錄）；
- 替換排程器的 `ExecutorService`（例如：將非同步 I/O 路由至虛擬執行緒）；
- 配置 builder 公開的 Proxy、SSL、主機名稱驗證或連線池大小。

當存在多個 customizer 時，它們會依據 `@Order` / `Ordered` 的順序套用，且會在 Spring AI 本身的預設值之後執行，因此使用者程式碼具有決定性優先權。

透過 `OpenAi*Model.Builder` 手動裝配模型時，也提供了相同的掛鉤（hook）：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 範例程式碼 {#_example_code}

`OpenAiModerationModelIT` 測試提供了如何使用該程式庫的一些通用範例。
你可以參考此測試以取得更詳細的使用範例。