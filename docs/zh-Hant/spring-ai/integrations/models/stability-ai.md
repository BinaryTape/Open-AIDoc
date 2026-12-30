# Stability AI 影像生成

Spring AI 支援 Stability AI 的[文字生成影像模型](https://platform.stability.ai/docs/api-reference#tag/v1generation)。

## 前置需求 {#_prerequisites}

您需要建立一個 Stability AI 的 API 金鑰來存取其 AI 模型。
請遵循其[入門文件](https://platform.stability.ai/docs/getting-started/authentication)以取得您的 API 金鑰。

Spring AI 專案定義了一個名為 `spring.ai.stabilityai.api-key` 的設定屬性，您應將其設定為從 Stability AI 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此設定屬性：

```properties
spring.ai.stabilityai.api-key=<your-stabilityai-api-key>
```

為了在處理 API 金鑰等敏感資訊時提高安全性，您可以使用 Spring 運算式語言（SpEL）來參照自訂環境變數：

```yaml
# 於 application.yml 中
spring:
  ai:
    stabilityai:
      api-key: ${STABILITYAI_API_KEY}
```

```bash
# 於您的環境或 .env 檔案中
export STABILITYAI_API_KEY=<your-stabilityai-api-key>
```

您也可以在應用程式程式碼中透過程式化方式進行此設定：

```java
// 從安全來源或環境變數檢索 API 金鑰
String apiKey = System.getenv("STABILITYAI_API_KEY");
```

## 自動設定 {#_auto_configuration}

Spring AI 為 Stability AI Image Generation Client 提供了 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-stability-ai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-stability-ai'
}
```

::: tip
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 影像生成屬性 {#_image_generation_properties}

前綴 `spring.ai.stabilityai` 用作連接至 Stability AI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.stabilityai.base-url | 要連接的 URL | [api.stability.ai/v1](https://api.stability.ai/v1) |
| spring.ai.stabilityai.api-key | API 金鑰 | - |

::: info
啟用與停用影像自動設定現在改由前綴為 `spring.ai.model.image` 的頂層屬性進行設定。

若要啟用：spring.ai.model.image=stabilityai（預設為啟用）

若要停用：spring.ai.model.image=none（或任何與 stabilityai 不符的值）

進行此變更旨在允許設定多個模型。
:::

前綴 `spring.ai.stabilityai.image` 是用於設定 Stability AI 的 `ImageModel` 實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.image | 啟用 Stability AI 影像模型。 | stabilityai |
| spring.ai.stabilityai.image.base-url | 選用，覆寫 spring.ai.openai.base-url 以提供特定的 URL | `https://api.stability.ai/v1` |
| spring.ai.stabilityai.image.api-key | 選用，覆寫 spring.ai.openai.api-key 以提供特定的 api-key | - |
| spring.ai.stabilityai.image.n | 要生成的影像數量。必須介於 1 到 10 之間。 | 1 |
| spring.ai.stabilityai.image.model | Stability AI 中使用的引擎／模型。該模型在 URL 中作為路徑參數傳遞。 | `stable-diffusion-v1-6` |
| spring.ai.stabilityai.image.width | 要生成的影像寬度（像素），增量需能被 64 整除。適用引擎特定的尺寸驗證。 | 512 |
| spring.ai.stabilityai.image.height | 要生成的影像高度（像素），增量需能被 64 整除。適用引擎特定的尺寸驗證。 | 512 |
| spring.ai.stabilityai.image.response-format | 傳回生成影像的格式。必須為 "application/json" 或 "image/png"。 | - |
| spring.ai.stabilityai.image.cfg_scale | 擴散過程嚴格遵循提示文字的程度。範圍：0 到 35。 | 7 |
| spring.ai.stabilityai.image.clip_guidance_preset | 傳入風格預設以引導影像模型趨向特定風格。此風格預設清單可能會變更。 | `NONE` |
| spring.ai.stabilityai.image.sampler | 擴散過程要使用的取樣器。若省略此值，將會自動選取合適的取樣器。 | - |
| spring.ai.stabilityai.image.seed | 隨機雜訊種子碼（省略此選項或使用 0 表示隨機種子碼）。有效範圍：0 到 4294967295。 | 0 |
| spring.ai.stabilityai.image.steps | 要執行的擴散步數。有效範圍：10 到 50。 | 30 |
| spring.ai.stabilityai.image.style_preset | 傳入風格預設以引導影像模型趨向特定風格。此風格預設清單可能會變更。 | - |

## 執行期選項 {#image-options}

[StabilityAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stability-ai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) 提供模型組態，例如要使用的模型、風格、尺寸等。

在啟動時，可以使用 `StabilityAiImageModel(StabilityAiApi stabilityAiApi, StabilityAiImageOptions options)` 建構函式來設定預設選項。
或者，使用前面說明的 `spring.ai.stabilityai.image.*` 屬性。

在執行期，您可以透過在 `ImagePrompt` 呼叫中新增特定於請求的新選項來覆寫預設選項。
例如，若要覆寫 Stability AI 特定的選項（如品質和要建立的影像數量），請使用以下程式碼範例：

```java
ImageResponse response = stabilityaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        StabilityAiImageOptions.builder()
                .stylePreset("cinematic")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
除了模型特定的 [StabilityAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stability-ai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) 之外，您也可以使用透過 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) 建立的可攜式 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 執行個體。
:::