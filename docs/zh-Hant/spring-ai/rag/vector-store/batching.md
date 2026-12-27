# 批次處理與架構初始化

## 批次處理策略 {#_batching_strategy}

在使用向量存放庫時，通常需要對大量文件進行嵌入（embed）。
雖然一次呼叫來嵌入所有文件看似最直接，但這種做法可能會引發問題。
嵌入模型會將文字處理為 Token，並且有最大 Token 限制，通常稱為上下文視窗大小。
此限制約束了單一嵌入請求中可以處理的文字量。
嘗試在單次呼叫中嵌入過多 Token 可能會導致錯誤或嵌入結果被截斷。

為了解決這個 Token 限制，Spring AI 實作了批次處理策略。
這種方法將大量文件拆分為適合嵌入模型最大上下文視窗的較小批次。
批次處理不僅解決了 Token 限制問題，還能提升效能並更有效率地利用 API 速率限制。

Spring AI 透過 `BatchingStrategy` 介面提供此功能，該介面允許根據文件的 Token 數量分批次處理文件。

核心的 `BatchingStrategy` 介面定義如下：

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

此介面定義了一個方法 `batch`，該方法接收文件清單並傳回文件批次清單。

### 預設實作 {#_default_implementation}

Spring AI 提供了一個名為 `TokenCountBatchingStrategy` 的預設實作。
此策略會根據文件的 Token 數量對文件進行批次處理，確保每個批次不會超過計算出的最大輸入 Token 數量。

`TokenCountBatchingStrategy` 的主要特性：

1. 使用 [OpenAI 的最大輸入 Token 數](https://developers.openai.com/api/docs/guides/embeddings#embedding-models) (8191) 作為預設上限。
2. 包含一個保留百分比（預設為 10%），為潛在的額外開銷提供緩衝。
3. 計算實際最大輸入 Token 數：`actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

該策略會預估每份文件的 Token 數，在不超過最大輸入 Token 數的情況下將它們分組為批次，並在單一文件超過此限制時拋出例外。

您也可以自訂 `TokenCountBatchingStrategy`，以更好地滿足您的具體需求。
這可以透過在 Spring Boot 的 `@Configuration` 類別中使用自訂參數建立新執行個體來完成。

以下是如何建立自訂 `TokenCountBatchingStrategy` Bean 的範例：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // 指定編碼類型
            8000,                      // 設定最大輸入 Token 數
            0.1                        // 設定保留百分比
        );
    }
}
```

在此設定中：

1. `EncodingType.CL100K_BASE`：指定用於分詞（tokenization）的編碼類型。
   此編碼類型由 `JTokkitTokenCountEstimator` 使用，用於精確預估 Token 數。
2. `8000`：設定最大輸入 Token 數。
   此值應小於或等於嵌入模型的最大上下文視窗大小。
3. `0.1`：設定保留百分比。
   從最大輸入 Token 數中保留的 Token 百分比。
   這為處理過程中潛在的 Token 數增加提供了緩衝。

預設情況下，此建構函式使用 `Document.DEFAULT_CONTENT_FORMATTER` 進行內容格式化，並使用 `MetadataMode.NONE` 處理元資料。
如果您需要自訂這些參數，可以使用帶有額外參數的完整建構函式。

定義完成後，向量存放庫的自動配置將使用此 Bean 來取代預設策略。
向量存放庫在嵌入其新增的文件時，會將其 `BatchingStrategy` 傳遞給 `EmbeddingModel`。

`TokenCountBatchingStrategy` 在內部使用 `TokenCountEstimator`（具體為 `JTokkitTokenCountEstimator`）來計算 Token 數以實現高效批次處理。
這確保了根據指定的編碼類型進行精確的 Token 預估。

此外，`TokenCountBatchingStrategy` 還允許您傳入自己的 `TokenCountEstimator` 介面實作，從而提供彈性。
此功能使您能夠使用針對特定需求量身打造的自訂 Token 計數策略。
例如：

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 使用自動截斷 {#_working_with_auto_truncation}

某些嵌入模型（例如 Google Vertex AI 文字嵌入）支援 `auto_truncate` 功能。
啟用時，模型會預設自動截斷超過最大大小的文字輸入並繼續處理；停用時，它會針對過大的輸入拋出明確的錯誤。

當批次處理策略搭配自動截斷使用時，您必須為批次處理策略配置遠高於模型實際最大值的輸入 Token 數。
這可以防止批次處理策略對大型文件引發例外，從而允許嵌入模型在內部處理截斷。

#### 自動截斷的設定 {#_configuration_for_auto_truncation}

啟用自動截斷時，請將批次處理策略的最大輸入 Token 數設定為遠高於模型的實際限制。
這可以防止批次處理策略對大型文件引發例外，從而允許嵌入模型在內部處理截斷。

以下是在 Vertex AI 中使用自動截斷與自訂 `BatchingStrategy`，並在 PgVectorStore 中使用它們的設定範例：

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 啟用自動截斷
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 僅在嵌入模型啟用了自動截斷時才使用高 Token 限制。
        // 設定遠高於模型實際支援的 Token 數
        // (例如，當 Vertex AI 僅支援高達 20,000 時，設定為 132,900)
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 人為調高的限制
                0.1      // 10% 保留
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            .batchingStrategy(batchingStrategy)  // 使用自訂策略
            // 此處省略其他屬性
            .build();
    }
}
```

在此設定中：

1. 嵌入模型啟用了自動截斷，使其能夠從容處理過大的輸入。
2. 批次處理策略使用人為調高的 Token 限制 (132,900)，該限制遠大於實際的模型限制 (20,000)。
3. 向量存放庫使用已設定的嵌入模型與自訂的 `BatchingStrategy` Bean。

#### 運作原理 {#_why_this_works}

此方法之所以可行，是因為：

1. `TokenCountBatchingStrategy` 會檢查是否有任何單一文件超過設定的最大值，如果超過則拋出 `IllegalArgumentException`。
2. 透過在批次處理策略中設定非常高的限制，我們確保此檢查永遠不會失敗。
3. 超過模型限制的文件或批次會被嵌入模型的自動截斷功能預設截斷並繼續處理。

#### 最佳實務 {#_best_practices}

使用自動截斷時：

- 將批次處理策略的最大輸入 Token 數設定為至少比模型的實際限制大 5-10 倍，以避免批次處理策略過早拋出例外。
- 監視日誌中來自嵌入模型的截斷警告（注意：並非所有模型都會記錄截斷事件）。
- 考慮無聲截斷對嵌入品質造成的影響。
- 使用範例文件進行測試，以確保截斷後的嵌入仍符合您的需求。
- 為日後的維護人員記錄此項設定，因為這屬於非標準配置。

::: danger
雖然自動截斷可以防止錯誤，但它可能會導致嵌入不完整。
長文件末尾的重要資訊可能會遺失。
如果您的應用程式需要嵌入所有內容，請在嵌入前將文件拆分成較小的區塊。
:::

#### Spring Boot 自動配置 {#_spring_boot_auto_configuration}

如果您使用的是 Spring Boot 自動配置，則必須提供自訂的 `BatchingStrategy` Bean 來覆寫 Spring AI 隨附的預設 Bean：

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // 此 Bean 將覆寫預設的 BatchingStrategy
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // 遠高於模型的實際限制
            0.1
    );
}
```

應用程式上下文中存在此 Bean 時，將取代自動配置向量存放庫的預設批次處理策略。

### 自訂實作 {#_custom_implementation}

雖然 `TokenCountBatchingStrategy` 提供了健全的預設實作，但您可以自訂批次處理策略以符合您的特定需求。
這可以透過 Spring Boot 的自動配置來完成。

若要自訂批次處理策略，請在 Spring Boot 應用程式中定義一個 `BatchingStrategy` Bean：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

自動配置的向量存放庫隨後將使用此自訂 `BatchingStrategy`。
如果您自行建立向量存放庫，請使用其 Builder 的 `batchingStrategy(…)` 方法傳遞該策略。

::: info
Spring AI 支援的向量存放庫皆已設定為使用預設的 `TokenCountBatchingStrategy`。
:::

## 架構初始化 {#_schema_initialization}

某些向量存放庫要求在呼叫前先初始化其後端架構（Schema）。
預設情況下，系統不會為您進行初始化。
您必須選擇加入（opt-in），方法是為對應的建構函式引數傳入 `boolean` 值，或者如果使用 Spring Boot，在 `application.properties` 或 `application.yml` 中將對應的 `initialize-schema` 屬性設定為 `true`。
請查閱您正在使用的向量存放庫文件以獲取具體的屬性名稱。