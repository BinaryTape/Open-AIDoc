# OpenAI Embeddings

Spring AI 支援 OpenAI 的文字嵌入（Text Embeddings）模型。
OpenAI 的文字嵌入可用於衡量文字字串之間的關聯性。
嵌入是一個浮點數字的向量（清單）。兩個向量之間的距離代表了它們的關聯程度。距離越小代表關聯度越高，距離越大代表關聯度越低。

::: info
從 `2.0.0-M5` 版本開始，Spring AI 在底層針對所有 OpenAI 模型改採官方的 `openai-java` SDK。這項轉換預期是無縫銜接的，對於現有 OpenAI API 屬性與 Builder 的使用者來說沒有任何破壞性變更（Breaking changes）。如果您發現任何問題，請至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報給我們。
:::

## 先決條件 {#_prerequisites}

您需要向 OpenAI 建立一個 API 金鑰，以存取 OpenAI 嵌入模型。

請在 [OpenAI 註冊頁面](https://platform.openai.com/signup) 建立帳號，並於 [API Keys 頁面](https://platform.openai.com/account/api-keys) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，您應將其設定為從 openai.com 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此設定屬性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

為了在處理像 API 金鑰這類敏感資訊時提升安全性，您可以使用 Spring 運算式語言（SpEL）來參照環境變數：

```yaml
# 於 application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 於您的環境或 .env 檔案中
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在應用程式程式碼中以程式化方式進行設定：

```java
// 從安全來源或環境變數取得 API 金鑰
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 產物已發布至 Maven Central 與 Spring Snapshot 儲存庫。
請參閱[產物儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至您的建構系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統中。

## 自動設定 {#_auto_configuration}

::: info
Spring AI 的自動設定與 Starter 模組產物名稱已有重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI 嵌入模型提供了 Spring Boot 自動設定。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建構檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構檔中。
:::

### 嵌入屬性 {#_embedding_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用於設定 OpenAI 嵌入模型的重試機制屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠時長。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避時長。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，針對 `4xx` 用戶端錯誤代碼將拋出 NonTransientAiException，且不嘗試重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如拋出 NonTransientAiException）。 | 空值 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如拋出 TransientAiException）。 | 空值 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作連線至 OpenAI 的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要連線的 URL | https://api.openai.com |
| spring.ai.openai.api-key | API 金鑰 | - |
| spring.ai.openai.organization-id | 選填，您可以指定 API 請求所使用的組織。 | - |
| spring.ai.openai.project-id | 選填，您可以指定 API 請求所使用的專案。 | - |
| spring.ai.openai.timeout | OpenAI 用戶端的請求逾時時間。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAI 用戶端的最大重試次數。 | 3 |
| spring.ai.openai.proxy | OpenAI 用戶端的 Proxy 設定。 | - |
| spring.ai.openai.custom-headers | 要新增至 OpenAI 用戶端請求的自訂 HTTP 標頭。 | 空值 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否為底層 OkHttp 用戶端啟用連線集區指標。 | false |

::: tip
對於屬於多個組織的使用者（或是透過舊版使用者 API 金鑰存取其專案的使用者），可選填指定 API 請求所使用的組織與專案。
來自這些 API 請求的用量將計入指定組織與專案的用量中。
:::

#### 設定屬性 {#_configuration_properties}

::: info
啟用與停用嵌入自動設定現在是透過前綴為 `spring.ai.model.embedding` 的頂層屬性來設定。

若要啟用：spring.ai.model.embedding=openai（此為預設啟用狀態）

若要停用：spring.ai.model.embedding=none（或任何不符合 openai 的值）

此變更是為了支援多模型設定。
:::

前綴 `spring.ai.openai.embedding` 是用於設定 OpenAI `EmbeddingModel` 實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding | 啟用 OpenAI 嵌入模型。 | openai |
| spring.ai.openai.embedding.base-url | 選填，覆寫 spring.ai.openai.base-url 以提供專屬嵌入的 URL | - |
| spring.ai.openai.embedding.api-key | 選填，覆寫 spring.ai.openai.api-key 以提供專屬嵌入的 API 金鑰 | - |
| spring.ai.openai.embedding.organization-id | 選填，您可以指定 API 請求所使用的組織。 | - |
| spring.ai.openai.embedding.project-id | 選填，您可以指定 API 請求所使用的專案。 | - |
| spring.ai.openai.embedding.metadata-mode | 文件內容擷取模式。 | EMBED |
| spring.ai.openai.embedding.model | 要使用的模型 | text-embedding-ada-002（其他選項：text-embedding-3-large、text-embedding-3-small） |
| spring.ai.openai.embedding.encoding-format | 回傳嵌入的格式。可為 float 或 base64。 | - |
| spring.ai.openai.embedding.user | 代表您終端使用者的唯一識別碼，有助於 OpenAI 監控與偵測濫用行為。 | - |
| spring.ai.openai.embedding.dimensions | 輸出結果嵌入應具備的維度數量。僅在 `text-embedding-3` 及更新的模型中支援。 | - |
| spring.ai.openai.embedding.extra-body | 發送至相容 OpenAI 提供者的額外主體屬性。 | - |

::: info
您可以針對 `ChatModel` 與 `EmbeddingModel` 實作覆寫通用的 `spring.ai.openai.base-url` 與 `spring.ai.openai.api-key`。
如果設定了 `spring.ai.openai.embedding.base-url` 與 `spring.ai.openai.embedding.api-key` 屬性，其優先權高於通用屬性。
同樣地，如果設定了 `spring.ai.openai.chat.base-url` 與 `spring.ai.openai.chat.api-key` 屬性，其優先權也高於通用屬性。
當您想針對不同模型與不同模型端點使用不同的 OpenAI 帳號時，這會非常有用。
:::

::: tip
所有以 `spring.ai.openai.embedding` 為前綴的屬性，都可以在執行時期透過向 `EmbeddingRequest` 呼叫新增特定請求的[執行時期選項](#embedding-options)來覆寫。
:::

## 執行時期選項 {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java) 提供了 OpenAI 的各項設定，例如要使用的模型等等。

預設選項也可以使用 `spring.ai.openai.embedding.options` 屬性進行設定。

在啟動時，使用 `OpenAiEmbeddingModel` 建構函式來設定用於所有嵌入請求的預設選項。
在執行時期，您可以在 `EmbeddingRequest` 中使用 `OpenAiEmbeddingOptions` 執行個體來覆寫預設選項。

例如，針對特定請求覆寫預設模型名稱：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OpenAiEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
        .build()));
```

## 範例控制器 {#_sample_controller}

這將會建立一個 `EmbeddingModel` 實作，您可以將其注入到您的類別中。
以下是一個使用 `EmbeddingModel` 實作的簡單 `@Controller` 類別範例。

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

如果您沒有使用 Spring Boot，可以手動設定 OpenAI 嵌入模型。
為此，請將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建構檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構檔中。
:::

::: info
`spring-ai-openai` 相依性同時也提供存取 `OpenAiChatModel` 的功能。
關於 `OpenAiChatModel` 的更多資訊，請參閱 [OpenAI Chat Client](../chat/openai-chat.html) 章節。
:::

接著，建立一個 `OpenAiEmbeddingModel` 執行個體，並使用它來計算兩個輸入文字之間的相似度：

```java
var embeddingModel = new OpenAiEmbeddingModel(
        MetadataMode.EMBED,
        OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions` 為嵌入請求提供了設定資訊。
API 與選項類別提供了 `builder()`，方便輕鬆建立選項。

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 在底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
您可以在建立底層 `OkHttpClient` 之前，透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean 來攔截該 Builder。
每個 Customizer 都會接收到每個 OpenAI 模型（Chat、Embedding、Image、Audio、Moderation）所使用的相同 Builder，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身分驗證、傳播標頭、自訂記錄）；
- 替換調度器的 `ExecutorService`（例如，將非同步 I/O 路由至虛擬執行緒）；
- 設定 Builder 所公開的 Proxy、SSL、主機名稱驗證或連線集區大小。

當存在多個 Customizer 時，它們會按照 `@Order` / `Ordered` 的順序套用，且位於 Spring AI 本身的預設值之後，因此使用者程式碼的設定具有優先權。

透過 `OpenAi*Model.Builder` 手動裝配模型時，也提供相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```