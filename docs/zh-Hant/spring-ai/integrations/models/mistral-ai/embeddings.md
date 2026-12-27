# Mistral AI 嵌入 (Embeddings)

Spring AI 支援 Mistral AI 的文字嵌入 (text embeddings) 模型。
嵌入是文字的向量表示，透過高維度向量空間中的位置來捕捉段落的語意。
Mistral AI Embeddings API 為文字提供最尖端、最先進的嵌入技術，可用於許多 NLP 任務。

## 可用模型 {#_available_models}

Mistral AI 提供兩種嵌入模型，各自針對不同的使用案例進行最佳化：

| 模型 | 維度 | 使用案例 | 說明 |
| --- | --- | --- | --- |
| `mistral-embed` | 1024 | 通用文字 | 適用於語意搜尋、分群與文字相似度任務的通用嵌入模型。非常適合自然語言內容。 |
| `codestral-embed` | 1536 | 程式碼 | 針對程式碼相似度、程式碼搜尋以及程式碼儲存庫的檢索增強生成 (RAG) 最佳化的專用嵌入模型。提供專為理解程式碼語意而設計的更高維度嵌入。 |

選擇模型時：

- 對於一般文字內容（如文件、文章或使用者查詢），請使用 `mistral-embed`
- 處理程式碼、技術文件或建構具備程式碼感知能力的 RAG 系統時，請使用 `codestral-embed`

## 先決條件 {#_prerequisites}

您需要向 MistralAI 建立 API 存取權限才能存取 MistralAI 嵌入模型。

請在 [MistralAI 註冊頁面](https://auth.mistral.ai/ui/registration) 建立帳號，並在 [API Keys 頁面](https://console.mistral.ai/api-keys/) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.mistralai.api-key` 的設定屬性，您應將其設定為從 console.mistral.ai 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此配置屬性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

為了在處理 API 金鑰等敏感資訊時提高安全性，您可以使用 Spring 運算式語言 (SpEL) 來參照環境變數：

```yaml
# In application.yml
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# In your environment or .env file
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

您也可以在應用程式程式碼中以程式化方式進行此配置：

```java
// Retrieve API key from a secure source or environment variable
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 成品發佈於 Maven Central 和 Spring Snapshot 儲存庫。
請參閱[成品儲存庫](../../../get-started/project-setup.md#artifact-repositories)小節，將這些儲存庫新增至您的建構系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM (bill of materials)，以確保整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建構系統中。

## 自動配置 {#_auto_configuration}

Spring AI 為 MistralAI 嵌入模型提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建構檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建構檔中。
:::

### 嵌入屬性 {#_embedding_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 作為屬性前綴，用於設定 Mistral AI 嵌入模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重試次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避策略的初始休眠持續時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 min. |
| spring.ai.retry.on-client-errors | 若為 false，拋出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼進行重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如拋出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如拋出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.mistralai` 作為屬性前綴，用於連線至 MistralAI。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要連線的 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 金鑰 | - |

#### 配置屬性 {#_configuration_properties}

::: info
啟用與停用嵌入自動配置現在是透過前綴為 `spring.ai.model.embedding` 的頂層屬性來設定。

若要啟用：spring.ai.model.embedding=mistral（預設啟用）

若要停用：spring.ai.model.embedding=none（或任何不符合 mistral 的值）

進行此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.mistralai.embedding` 是用於設定 MistralAI 的 `EmbeddingModel` 實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.embedding | 啟用 OpenAI 嵌入模型。 | mistral |
| spring.ai.mistralai.embedding.base-url | （可選）覆寫 spring.ai.mistralai.base-url 以提供嵌入專屬的 URL | - |
| spring.ai.mistralai.embedding.api-key | （可選）覆寫 spring.ai.mistralai.api-key 以提供嵌入專屬的 API 金鑰 | - |
| spring.ai.mistralai.embedding.metadata-mode | 文件內容擷取模式。 | EMBED |
| spring.ai.mistralai.embedding.model | 要使用的模型 | mistral-embed |
| spring.ai.mistralai.embedding.encoding-format | 傳回嵌入的格式。可以是 float 或 base64。 | - |

::: info
您可以針對 `ChatModel` 與 `EmbeddingModel` 實作覆寫通用的 `spring.ai.mistralai.base-url` 與 `spring.ai.mistralai.api-key`。
如果設定了 `spring.ai.mistralai.embedding.base-url` 和 `spring.ai.mistralai.embedding.api-key` 屬性，其優先權高於通用屬性。
同樣地，如果設定了 `spring.ai.mistralai.chat.base-url` 和 `spring.ai.mistralai.chat.api-key` 屬性，其優先權也高於通用屬性。
若您希望針對不同的模型與不同的模型端點使用不同的 MistralAI 帳戶，這將非常有用。
:::

::: tip
所有前綴為 `spring.ai.mistralai.embedding` 的屬性，都可以在執行階段透過在 `EmbeddingRequest` 呼叫中新增特定請求的[執行階段選項](#embedding-options)來進行覆寫。
:::

## 執行階段選項 {#embedding-options}

[MistralAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiEmbeddingOptions.java) 提供 MistralAI 的配置，例如要使用的模型等。

預設選項也可以使用 `spring.ai.mistralai.embedding` 屬性進行設定。

在啟動時，使用 `MistralAiEmbeddingModel` 建構函式來設定用於所有嵌入請求的預設選項。
在執行階段，您可以使用 `MistralAiEmbeddingOptions` 執行個體作為 `EmbeddingRequest` 的一部分來覆寫預設選項。

例如，覆寫特定請求的預設模型名稱：

```java
// 對一般文字使用 mistral-embed
EmbeddingResponse textEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        MistralAiEmbeddingOptions.builder()
            .model("mistral-embed")
        .build()));

// 對程式碼使用 codestral-embed
EmbeddingResponse codeEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("public class HelloWorld {}", "def hello_world():"),
        MistralAiEmbeddingOptions.builder()
            .model("codestral-embed")
        .build()));
```

## Controller 範例 {#_sample_controller}

這將建立一個您可以注入至類別中的 `EmbeddingModel` 實作。
以下是一個使用 `EmbeddingModel` 實作的簡單 `@Controller` 類別範例。

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.embedding.model=mistral-embed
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
        var embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動配置 {#_manual_configuration}

如果您沒有使用 Spring Boot，可以手動設定 OpenAI 嵌入模型。
為此，請將 `spring-ai-mistral-ai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建構檔中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建構檔中。
:::

::: info
`spring-ai-mistral-ai` 相依性同時也提供對 `MistralAiChatModel` 的存取。
有關 `MistralAiChatModel` 的詳細資訊，請參閱 [MistralAI Chat Client](./chat.md) 小節。
:::

接下來，建立一個 `MistralAiEmbeddingModel` 執行個體，並用它來計算兩個輸入文字之間的相似度：

```java
var mistralAiApi = MistralAiApi.builder()
        .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
        .build();

var embeddingModel = MistralAiEmbeddingModel.builder()
        .mistralAiApi(mistralAiApi)
        .options(MistralAiEmbeddingOptions.builder()
                .model("mistral-embed")
                .encodingFormat("float")
                .build())
        .build();

EmbeddingResponse embeddingResponse = embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`MistralAiEmbeddingOptions` 提供嵌入請求的配置資訊。
該選項類別提供了 `builder()`，方便輕鬆建立選項。