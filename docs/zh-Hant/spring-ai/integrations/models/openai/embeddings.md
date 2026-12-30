# OpenAI Embeddings

Spring AI 支援 OpenAI 的文字嵌入（text embeddings）模型。
OpenAI 的文字嵌入可測量文字字串的關聯性。
嵌入是一個浮點數字的向量（清單）。
兩個向量之間的距離衡量了它們的關聯性。
距離較小表示關聯性高，距離較大表示關聯性低。

::: info
Spring AI 針對所有 OpenAI 模型使用官方的 `openai-java` SDK。
如果您是從使用 Spring AI OpenAI 用戶端的版本升級，請參閱 [OpenAI Java SDK Transition](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
若有任何問題，請至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報。
:::

## 先決條件 {#_prerequisites}

您需要向 OpenAI 建立一個 API 以存取 OpenAI 嵌入模型。

請在 [OpenAI 註冊頁面](https://platform.openai.com/signup) 建立帳戶，並在 [API 金鑰頁面](https://platform.openai.com/account/api-keys) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，您應將其設定為從 openai.com 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此組態屬性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

為了在處理 API 金鑰等敏感資訊時提高安全性，您可以使用 Spring 運算式語言 (SpEL) 來參照環境變數：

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

您也可以在應用程式程式碼中透過程式設計方式進行此設定：

```java
// 從安全來源或環境變數檢索 API 金鑰
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈在 Maven Central 和 Spring Snapshot 儲存庫中。
請參閱[構件儲存庫](../../../get-started/project-setup.md#artifact-repositories)章節，將這些儲存庫新增至您的組建系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的組建系統中。

## 自動設定 {#_auto_configuration}

Spring AI 為 OpenAI 嵌入模型提供 Spring Boot 自動設定。
若要啟用它，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的組建檔案中。
:::

### 嵌入屬性 {#_embedding_properties}

#### 重試屬性 {#_retry_properties}

OpenAI 模組不使用 `spring.ai.retry` 屬性。
OpenAI Java SDK 本身會重試失敗的請求：您可以為所有 OpenAI 模型設定 `spring.ai.openai.max-retries`（預設為 `3`），或僅為此模型設定 `spring.ai.openai.embedding.max-retries`。
請參閱[重試](../../../resilience/retry.md)以了解使用 Spring AI 重試的提供者。

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作可讓您連線至 OpenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL | https://api.openai.com |
| spring.ai.openai.api-key | API 金鑰 | - |
| spring.ai.openai.organization-id | 選用，您可以指定用於 API 請求的組織。 | - |
| spring.ai.openai.timeout | OpenAI 用戶端的請求逾時時間。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAI 用戶端重試次數上限。 | 3 |
| spring.ai.openai.proxy | OpenAI 用戶端的 Proxy 設定。 | - |
| spring.ai.openai.custom-headers | 要新增至 OpenAI 用戶端請求的自訂 HTTP 標頭。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否為底層 OkHttp 用戶端啟用連線集區指標。 | false |

::: tip
對於屬於多個組織（或透過舊版使用者 API 金鑰存取專案）的使用者，您可以選用指定用於 API 請求的組織和專案。
來自這些 API 請求的使用量將計入指定組織和專案的使用量。
:::

#### 設定屬性 {#_configuration_properties}

::: info
嵌入自動設定的啟用與停用現在透過前綴為 `spring.ai.model.embedding` 的頂層屬性進行設定。

若要啟用：`spring.ai.model.embedding=openai`（預設為啟用）

若要停用：`spring.ai.model.embedding=none`（或任何不符合 openai 的值）

此變更旨在允許設定多個模型。
:::

前綴 `spring.ai.openai.embedding` 是為 OpenAI 設定 `EmbeddingModel` 實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding | 啟用 OpenAI 嵌入模型。 | openai |
| spring.ai.openai.embedding.base-url | 選用，覆寫 spring.ai.openai.base-url 以提供嵌入專用的 URL | - |
| spring.ai.openai.embedding.api-key | 選用，覆寫 spring.ai.openai.api-key 以提供嵌入專用的 API 金鑰 | - |
| spring.ai.openai.embedding.organization-id | 選用，您可以指定用於 API 請求的組織。 | - |
| spring.ai.openai.embedding.metadata-mode | 文件內容擷取模式。 | EMBED |
| spring.ai.openai.embedding.model | 要使用的模型 | text-embedding-ada-002（其他選項：text-embedding-3-large、text-embedding-3-small） |
| spring.ai.openai.embedding.encoding-format | 傳回嵌入的格式。可以是 float 或 base64。 | - |
| spring.ai.openai.embedding.user | 代表終端使用者的唯一識別碼，可協助 OpenAI 監控和偵測濫用行為。 | - |
| spring.ai.openai.embedding.dimensions | 結果輸出嵌入應具有的維度數量。僅在 `text-embedding-3` 及更新版本模型中支援。 | - |
| spring.ai.openai.embedding.extra-body | 傳送至與 OpenAI 相容之提供者的額外主體屬性。 | - |

::: info
您可以為 `ChatModel` 和 `EmbeddingModel` 實作覆寫通用的 `spring.ai.openai.base-url` 與 `spring.ai.openai.api-key`。
若設定了 `spring.ai.openai.embedding.base-url` 和 `spring.ai.openai.embedding.api-key` 屬性，其優先權高於通用屬性。
同樣地，若設定了 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 屬性，其優先權也高於通用屬性。
如果您想為不同的模型和不同的模型端點使用不同的 OpenAI 帳戶，這將非常有用。
:::

::: tip
所有前綴為 `spring.ai.openai.embedding` 的屬性都可以在執行階段透過將特定請求的[執行階段選項](#embedding-options)新增至 `EmbeddingRequest` 呼叫中來進行覆寫。
:::

## 執行階段選項 {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java) 提供了 OpenAI 設定，例如要使用的模型等。

預設選項也可以使用 `spring.ai.openai.embedding.*` 屬性進行設定。

在啟動時，使用 `OpenAiEmbeddingModel.builder().options(…)` 設定用於所有嵌入請求的預設選項。
在執行階段，您可以透過在 `EmbeddingRequest` 中使用 `OpenAiEmbeddingOptions` 執行個體來覆寫預設選項。

例如，為特定請求覆寫預設模型名稱：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OpenAiEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
        .build()));
```

## 範例控制器 {#_sample_controller}

這將建立一個可注入至您的類別中的 `EmbeddingModel` 實作。
以下是使用 `EmbeddingModel` 實作的簡易 `@Controller` 類別範例。

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.embedding.model=text-embedding-ada-002
```

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動設定 {#_manual_configuration}

如果您沒有使用 Spring Boot，您可以手動設定 OpenAI 嵌入模型。
為此，請將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的組建檔案中。
:::

::: info
`spring-ai-openai` 相依性同時也提供對 `OpenAiChatModel` 的存取。
有關 `OpenAiChatModel` 的更多資訊，請參閱 [OpenAI Chat Client](./chat.md) 章節。
:::

接著，建立一個 `OpenAiEmbeddingModel` 執行個體，並使用它來計算兩個輸入文字之間的相似度：

```java
var embeddingModel = OpenAiEmbeddingModel.builder()
        .metadataMode(MetadataMode.EMBED)
        .options(OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build())
        .build();

EmbeddingResponse embeddingResponse = embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions` 為嵌入請求提供設定資訊。
API 和選項類別提供了 `builder()`，方便建立選項。

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
您可以在建立底層 `OkHttpClient` 之前，透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean 來攔截該建構器。
每個自訂器都會接收到每個 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同建構器，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身分驗證、傳遞標頭、自訂記錄）；
- 替換排程器 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 設定 Proxy、SSL、主機名稱驗證，或建構器公開的連線集區大小。

當存在多個自訂器時，它們會依照 `@Order` / `Ordered` 的順序，在 Spring AI 本身的預設值之後套用，因此使用者程式碼具有優先權。

透過 `OpenAi*Model.Builder` 手動裝配模型時，也可以使用相同的 Hook：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```