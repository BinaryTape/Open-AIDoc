# OpenAI 圖像生成

Spring AI 支援 OpenAI 的圖像生成模型 DALL-E。

::: info
從 `2.0.0-M5` 版本開始，Spring AI 底層針對所有 OpenAI 模型使用官方的 `openai-java` SDK。這項轉換應當是無縫銜接的，對於現有使用 OpenAI API 屬性和建構器（builder）的使用者來說沒有破壞性變更。如果您發現任何問題，請在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報給我們。
:::

## 先決條件 {#_prerequisites}

您需要向 OpenAI 建立 API 金鑰才能存取 ChatGPT 模型。

在 [OpenAI 註冊頁面](https://platform.openai.com/signup)建立帳戶，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys)產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，您應將其設定為從 openai.com 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此設定屬性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

處理 API 金鑰等敏感資訊時，為了提高安全性，您可以使用 Spring Expression Language（SpEL）來參照自訂環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 在您的環境或 .env 檔案中
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在應用程式程式碼中以程式設計方式設定此組態：

```java
// 從安全來源或環境變數檢索 API 金鑰
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI 圖像生成用戶端提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或者新增至 Gradle 的 `build.gradle` 建構檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至建置檔案中。
:::

### 圖像生成屬性 {#_image_generation_properties}

#### 連線屬性 {#_connection_properties}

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

（可選）您可以指定用於 API 請求的組織。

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

（可選）您可以指定用於 API 請求的專案。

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

OpenAI 用戶端的最大重試次數。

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

要新增到 OpenAI 用戶端請求中的自訂 HTTP 標頭。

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
對於屬於多個組織的使用者（或透過其舊版使用者 API 金鑰存取專案的使用者），可選指定用於 API 請求的組織與專案。
來自這些 API 請求的用量將計入指定組織與專案的用量中。
:::

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作可讓您為 OpenAI 圖像用戶端設定重試機制的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數輪詢退讓原則的初始休眠持續時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退讓間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退讓持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，則拋出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如拋出 NonTransientAiException）。 | empty |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如拋出 TransientAiException）。 | empty |

#### 設定屬性 {#_configuration_properties}

::: info
圖像自動配置的啟用與停用現在透過前綴為 `spring.ai.model.image` 的頂層屬性進行設定。

若要啟用：spring.ai.model.image=openai（預設為啟用）

若要停用：spring.ai.model.image=none（或任何不符合 openai 的值）

進行此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.openai.image` 是可讓您為 OpenAI 設定 `ImageModel` 實作的屬性前綴。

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

spring.ai.openai.image.enabled（已移除且不再有效）

</td>
<td>

啟用 OpenAI 圖像模型。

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

啟用 OpenAI 圖像模型。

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

（可選）覆寫 spring.ai.openai.base-url 以提供聊天專用的 URL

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

（可選）覆寫 spring.ai.openai.api-key 以提供聊天專用的 api-key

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

（可選）您可以指定用於 API 請求的組織。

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

（可選）您可以指定用於 API 請求的專案。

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

要產生的圖像數量。必須介於 1 到 10 之間。對於 dall-e-3，僅支援 n=1。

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

用於圖像生成的模型。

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

將產生的圖像品質。HD 會建立具有更精細細節和更高整幅一致性的圖像。此參數僅 dall-e-3 支援。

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

傳回所產生圖像的格式。必須為 URL 或 b64_json 之一。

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

產生的圖像大小。對於 dall-e-2，必須是 256x256、512x512 或 1024x1024 之一。對於 dall-e-3 模型，必須是 1024x1024、1792x1024 或 1024x1792 之一。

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

產生的圖像寬度。對於 dall-e-2，必須是 256、512 或 1024 之一。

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

產生的圖像高度。對於 dall-e-2，必須是 256、512 或 1024 之一。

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

產生的圖像風格。必須為 vivid 或 natural 之一。Vivid 會使模型傾向於產生超逼真且戲劇化的圖像。Natural 會使模型產生更自然、較不具超逼真感的圖像。此參數僅 dall-e-3 支援。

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

代表您終端使用者的唯一識別碼，可協助 OpenAI 監控和偵測濫用行為。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
您可以覆寫通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 以及 `spring.ai.openai.project-id` 屬性。
若設定了 `spring.ai.openai.image.base-url`、`spring.ai.openai.image.api-key`、`spring.ai.openai.image.organization-id` 和 `spring.ai.openai.image.project-id` 屬性，其優先權高於通用屬性。
若您希望針對不同的模型與不同的模型端點使用不同的 OpenAI 帳戶，這會非常有用。
:::

::: tip
所有以 `spring.ai.openai.image.options` 為前綴的屬性都可以在執行時被覆寫。
:::

## 執行時選項 {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 提供了模型設定，例如要使用的模型、品質、大小等。

啟動時，可以透過將 `OpenAiImageOptions` 傳遞給 `OpenAiImageModel` 建構函式來設定預設選項。或者，使用前面描述的 `spring.ai.openai.image.*` 屬性。

在執行時，您可以透過在 `ImagePrompt` 呼叫中新增特定於請求的新選項來覆寫預設選項。
例如，若要覆寫 OpenAI 的專有選項（如品質以及要建立的圖像數量），請使用以下程式碼範例：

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
除了特定於模型的 [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 之外，您還可以使用透過 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) 建立的可攜式 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 執行個體。
:::

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並使用由 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
您可以在建立底層 `OkHttpClient` 之前，透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean 來攔截該建構器。
每個自訂器都會接收到每個 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同建構器，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（驗證、傳遞標頭、自訂記錄）；
- 更換調度器 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 設定由建構器公開的 Proxy、SSL、主機名稱驗證或連線集區大小調整。

當存在多個自訂器時，它們會按照 `@Order` / `Ordered` 的順序，在 Spring AI 自身的預設設定之後套用，因此使用者程式碼具有優先權。

透過 `OpenAi*Model.Builder` 手動裝配模型時，也可以使用相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```