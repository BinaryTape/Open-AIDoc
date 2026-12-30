# OpenAI 圖像生成

Spring AI 支援來自 OpenAI 的圖像生成模型，例如 GPT Image 模型。

::: info
Spring AI 為所有 OpenAI 模型使用官方的 `openai-java` SDK。
如果您是從使用 Spring AI OpenAI 用戶端的版本升級，請參閱 [OpenAI Java SDK Transition](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
若有任何問題，請在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報。
:::

## 先決條件 {#_prerequisites}

您需要向 OpenAI 建立 API 金鑰以存取 ChatGPT 模型。

在 [OpenAI 註冊頁面](https://platform.openai.com/signup)建立帳戶，並在 [API 金鑰頁面](https://platform.openai.com/account/api-keys)產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的配置屬性，您應將其設定為從 openai.com 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此配置屬性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

處理如 API 金鑰等敏感資訊時，為了加強安全性，您可以使用 Spring 運算式語言 (SpEL) 來參照自訂環境變數：

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# In your environment or .env file
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在應用程式程式碼中以程式化方式設定此配置：

```java
// Retrieve API key from a secure source or environment variable
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 自動配置 {#_auto_configuration}

Spring AI 為 OpenAI 圖像生成用戶端提供 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱 [相依性管理](../../../get-started/project-setup.md#dependency-management) 章節，將 Spring AI BOM 新增至您的建置檔案。
:::

### 圖像生成屬性 {#_image_generation_properties}

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作讓您連線至 OpenAI 的屬性前綴。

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

可選，您可以指定 API 請求所使用的組織。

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
對於屬於多個組織（或透過舊版使用者 API 金鑰存取其專案）的使用者，您可以選擇性地指定 API 請求所使用的組織與專案。來自這些 API 請求的用量將計入指定組織與專案的使用量中。
:::

#### 重試屬性 {#_retry_properties}

OpenAI 模組不使用 `spring.ai.retry` 屬性。
OpenAI Java SDK 本身會重試失敗的請求：為所有 OpenAI 模型設定 `spring.ai.openai.max-retries`（預設為 `3`），或僅為此模型設定 `spring.ai.openai.image.max-retries`。
關於使用 Spring AI 重試機制的提供者，請參閱 [重試](../../../resilience/retry.md)。

#### 配置屬性 {#_configuration_properties}

::: info
圖像自動配置的啟用與停用現在透過前綴為 `spring.ai.model.image` 的頂層屬性進行配置。

若要啟用：spring.ai.model.image=openai（預設為啟用）

若要停用：spring.ai.model.image=none（或任何不符合 openai 的值）

進行此變更旨在支援多個模型的配置。
:::

前綴 `spring.ai.openai.image` 是讓您配置 OpenAI 的 `ImageModel` 實作的屬性前綴。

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

可選，覆寫 spring.ai.openai.base-url 以提供聊天專用的 URL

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

可選，覆寫 spring.ai.openai.api-key 以提供聊天專用的 API 金鑰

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

可選，您可以指定 API 請求所使用的組織。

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

要生成的圖像數量。必須介於 1 到 10 之間。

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

`gpt-image-2.6-flare`

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.quality

</td>
<td>

將生成的圖像品質：針對 GPT Image 模型可為 `auto`（API 預設值）、`low`、`medium` 或 `high`。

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

已淘汰的 DALL-E 模型的舊版參數：`url` 或 `b64_json`。GPT Image 模型不支援此參數，且一律傳回 Base64 編碼的圖像。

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

生成圖像的尺寸，例如 `1024x1024`、`1536x1024`、`1024x1536` 或 `auto`。支援的尺寸取決於模型。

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

生成圖像的寬度。與 `height` 一同設定 `size`。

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

生成圖像的高度。與 `width` 一同設定 `size`。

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

已淘汰的 DALL-E 模型的舊版參數：`vivid` 或 `natural`。GPT Image 模型不支援此參數：請在提示詞中描述風格。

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

代表您終端使用者的唯一識別碼，有助於 OpenAI 監控與偵測濫用行為。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
您可以覆寫通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 屬性。
若有設定 `spring.ai.openai.image.base-url`、`spring.ai.openai.image.api-key` 與 `spring.ai.openai.image.organization-id` 屬性，其優先順序將高於通用屬性。
如果您想針對不同模型與不同模型端點使用不同的 OpenAI 帳戶，這項設定將非常有用。
:::

::: tip
所有以前綴 `spring.ai.openai.image` 開頭的屬性均可在執行階段覆寫。
:::

## 執行階段選項 {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 提供了模型配置，例如要使用的模型、品質、尺寸等。

在啟動時，可以透過將 `OpenAiImageOptions` 傳遞至 `OpenAiImageModel.builder().options(…)` 來配置預設選項。或者，也可以使用前述的 `spring.ai.openai.image.*` 屬性。

在執行階段，您可以透過將新的特定於請求的選項新增至 `ImagePrompt` 呼叫中，來覆寫預設選項。例如，若要覆寫 OpenAI 特定的選項（如品質與要建立的圖像數量），請使用以下程式碼範例：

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
除了特定於模型的 [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 之外，您還可以使用透過 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) 建立的可攜式 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 執行個體。
:::

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 所建置的自訂 OkHttp 用戶端來配置其 HTTP 傳輸。
您可以透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` bean，在建立底層 `OkHttpClient` 之前攔截該 builder。
每個自訂器都會接收所有 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同 builder，因此該自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身分驗證、傳播標頭、自訂記錄）；
- 替換發送器的 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 配置 builder 公開的 Proxy、SSL、主機名稱驗證或連線集區大小。

當存在多個自訂器時，它們會依照 `@Order` / `Ordered` 順序在 Spring AI 自身的預設值之後套用，因此使用者程式碼優先。

透過 `OpenAi*Model.Builder` 手動裝配模型時，也可以使用相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```