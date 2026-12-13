# Mistral AI Embeddings

Spring AI 支援 Mistral AI 的文字嵌入 (text embeddings) 模型。
嵌入 (Embeddings) 是文字的向量表示形式，透過高維度向量空間中的位置來捕捉段落的語意。Mistral AI Embeddings API 為文字提供了尖端、頂級的嵌入技術，可用於許多 NLP 任務。

## 可用模型 {#_available_models}

Mistral AI 提供兩種嵌入模型，各自針對不同的使用案例進行了最佳化：

| 模型 | 維度 | 使用案例 | 說明 |
| --- | --- | --- | --- |
| `mistral-embed` | 1024 | 一般文字 | 適用於語意搜尋、分群和文字相似度任務的通用嵌入模型。非常適合自然語言內容。 |
| `codestral-embed` | 1536 | 程式碼 | 專門針對程式碼相似度、程式碼搜尋以及結合程式碼儲存庫的檢索增強生成 (RAG) 進行最佳化的專用嵌入模型。提供專為理解程式碼語意而設計的更高維度嵌入。 |

選擇模型時：

- 對於一般文字內容（例如文件、文章或使用者查詢），請使用 `mistral-embed`
- 在處理程式碼、技術文件或建構具備程式碼感知的 RAG 系統時，請使用 `codestral-embed`

## 先決條件 {#_prerequisites}

您需要向 MistralAI 建立 API 存取權限，以使用 MistralAI 嵌入模型。

請在 [MistralAI 註冊頁面](https://auth.mistral.ai/ui/registration) 建立帳戶，並在 [API 金鑰頁面](https://console.mistral.ai/api-keys/) 產生權杖。

Spring AI 專案定義了一個名為 `spring.ai.mistralai.api-key` 的設定屬性，您應將其設定為從 console.mistral.ai 取得的 `API Key` 值。

您可以在 `application.properties` 檔案中設定此組態屬性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

為了在處理 API 金鑰等敏感資訊時提高安全性，您可以使用 Spring 運算式語言 (SpEL) 來參照環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 在您的環境或 .env 檔案中
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

您也可以在應用程式程式碼中以程式設計方式設定此組態：

```java
// 從安全來源或環境變數擷取 API 金鑰
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈在 Maven Central 和 Spring Snapshot 儲存庫中。
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至您的建構系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM (bill of materials)，以確保在整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統中。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 starter 模組的構件名稱發生了重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 MistralAI 嵌入模型提供了 Spring Boot 自動配置。
若要啟用該功能，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 嵌入屬性 {#_embedding_properties}

#### 重試屬性 {#_retry_properties}

前綴 `spring.ai.retry` 用作屬性前綴，可讓您設定 Mistral AI 嵌入模型的重試機制。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 重試嘗試的最大次數。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指數退避原則的初始休眠持續時間。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避間隔乘數。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持續時間。 | 3 分鐘 |
| spring.ai.retry.on-client-errors | 若為 false，則擲出 NonTransientAiException，且不針對 `4xx` 用戶端錯誤代碼進行重試 | false |
| spring.ai.retry.exclude-on-http-codes | 不應觸發重試的 HTTP 狀態碼清單（例如擲出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 應觸發重試的 HTTP 狀態碼清單（例如擲出 TransientAiException）。 | 空 |

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.mistralai` 用作屬性前綴，可讓您連線至 MistralAI。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要連線的 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 金鑰 | - |

#### 組態屬性 {#_configuration_properties}

::: info
啟用與停用嵌入自動配置現在是透過前綴為 `spring.ai.model.embedding` 的頂層屬性進行設定。

若要啟用：spring.ai.model.embedding=mistral（預設為啟用）

若要停用：spring.ai.model.embedding=none（或任何與 mistral 不相符的值）

此變更旨在支援多個模型的設定。
:::

前綴 `spring.ai.mistralai.embedding` 是用於設定 MistralAI 的 `EmbeddingModel` 實作的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.mistralai.embedding.enabled (已移除且不再有效) | 啟用 OpenAI 嵌入模型。 | true |
| spring.ai.model.embedding | 啟用 OpenAI 嵌入模型。 | mistral |
| spring.ai.mistralai.embedding.base-url | 選用，覆寫 spring.ai.mistralai.base-url 以提供特定於嵌入的 url | - |
| spring.ai.mistralai.embedding.api-key | 選用，覆寫 spring.ai.mistralai.api-key 以提供特定於嵌入的 api-key | - |
| spring.ai.mistralai.embedding.metadata-mode | 文件內容擷取模式。 | EMBED |
| spring.ai.mistralai.embedding.model | 要使用的模型 | mistral-embed |
| spring.ai.mistralai.embedding.encoding-format | 回傳嵌入的格式。可以是 float 或 base64。 | - |

::: info
您可以為 `ChatModel` 與 `EmbeddingModel` 實作覆寫通用的 `spring.ai.mistralai.base-url` 與 `spring.ai.mistralai.api-key`。
如果設定了 `spring.ai.mistralai.embedding.base-url` 與 `spring.ai.mistralai.embedding.api-key` 屬性，它們將優先於通用屬性。
同樣地，如果設定了 `spring.ai.mistralai.chat.base-url` 與 `spring.ai.mistralai.chat.api-key` 屬性，它們也將優先於通用屬性。
如果您想針對不同模型與不同模型端點使用不同的 MistralAI 帳戶，這項功能會非常有用。
:::

::: tip
所有前綴為 `spring.ai.mistralai.embedding` 的屬性，都可以在執行階段透過向 `EmbeddingRequest` 呼叫新增特定於請求的[執行階段選項](#embedding-options)來覆寫。
:::

## 執行階段選項 {#embedding-options}

[MistralAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiEmbeddingOptions.java) 提供了 MistralAI 設定，例如要使用的模型等等。

預設選項也可以使用 `spring.ai.mistralai.embedding` 屬性進行設定。

在啟動時，使用 `MistralAiEmbeddingModel` 建構函式來設定用於所有嵌入請求的預設選項。
在執行階段，您可以在 `EmbeddingRequest` 中使用 `MistralAiEmbeddingOptions` 執行個體來覆寫預設選項。

例如，針對特定請求覆寫預設模型名稱：

```java
// 使用 mistral-embed 處理一般文字
EmbeddingResponse textEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        MistralAiEmbeddingOptions.builder()
            .withModel("mistral-embed")
        .build()));

// 使用 codestral-embed 處理程式碼
EmbeddingResponse codeEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("public class HelloWorld {}", "def hello_world():"),
        MistralAiEmbeddingOptions.builder()
            .withModel("codestral-embed")
        .build()));
```

## 控制器範例 {#_sample_controller}

這將建立一個可注入至您的類別中的 `EmbeddingModel` 實作。
以下是一個使用 `EmbeddingModel` 實作的簡易 `@Controller` 類別範例。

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

如果您沒有使用 Spring Boot，可以手動配置 OpenAI 嵌入模型。
為此，請將 `spring-ai-mistral-ai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

::: info
`spring-ai-mistral-ai` 相依性也提供了對 `MistralAiChatModel` 的存取支援。
有關 `MistralAiChatModel` 的詳細資訊，請參閱 [MistralAI Chat 用戶端](../chat/mistralai-chat.html)章節。
:::

接著，建立一個 `MistralAiEmbeddingModel` 執行個體，並使用它來計算兩個輸入文字之間的相似度：

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var embeddingModel = new MistralAiEmbeddingModel(this.mistralAiApi,
        MistralAiEmbeddingOptions.builder()
                .withModel("mistral-embed")
                .withEncodingFormat("float")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`MistralAiEmbeddingOptions` 為嵌入請求提供了組態資訊。
選項類別提供了 `builder()`，方便建立選項。