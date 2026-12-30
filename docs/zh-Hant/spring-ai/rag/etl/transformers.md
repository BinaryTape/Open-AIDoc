# Document Transformers

## TextSplitter {#_textsplitter}

`TextSplitter` 是一個抽象基底類別，有助於分割文件以符合 AI 模型的上下文視窗 (context window)。

## TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter` 是 `TextSplitter` 的實作，它根據 token 數量將文字分割成區塊 (chunks)。
它支援可設定的編碼類型（例如 `CL100K_BASE`、`P50K_BASE`、`O200K_BASE`），預設為 `CL100K_BASE`。

### 用法 {#_usage}

#### 基本用法 {#_basic_usage}

```java
@Component
class MyTokenTextSplitter {

    public List<Document> splitDocuments(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder().build();
        return splitter.apply(documents);
    }

    public List<Document> splitCustomized(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(1000)
            .withMinChunkSizeChars(400)
            .withMinChunkLengthToEmbed(10)
            .withMaxNumChunks(5000)
            .withKeepSeparator(true)
            .build();
        return splitter.apply(documents);
    }
}
```

#### 自訂編碼類型 {#_custom_encoding_type}

你可以設定用於分詞 (tokenization) 的編碼類型。
當使用採用不同分詞器 (tokenizer) 的模型時，這非常有用：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

#### 自訂標點符號 {#_custom_punctuation_marks}

你可以自訂用於將文字分割為具有語意意義區塊的標點符號。
這對於國際化特別有用：

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // 使用中文標點符號
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // 中文標點符號
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // 混合英文與其他標點符號
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

#### 區塊重疊 {#_chunk_overlap}

預設情況下，連續的區塊之間不共享任何文字。
落在區塊邊界上的句子會被分割到兩個區塊中，導致兩個區塊都沒有完整的句子。
設定區塊重疊 (chunk overlap) 可以讓每個區塊以前一個區塊末尾的 token 作為起始：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

透過重疊，位於邊界附近的文字（例如「set the timeout to 30 seconds」）會完整出現在至少一個區塊中，使搜尋能夠找到它。
重疊部分會計入區塊大小，因此區塊大小絕不會超過 `chunkSize`。
共享的 token 在其出現的每個區塊中都會被儲存和嵌入一次，這會增加儲存和嵌入成本。
重疊值必須大於或等於零，且小於 `chunkSize`。

### 設定 {#_configuration}

使用 `TokenTextSplitter.builder()` 來建立執行個體。
所有建構函式均已被棄用，建議改用 builder。

### 參數 {#_parameters}

- `encodingType`：要使用的分詞器編碼類型（預設值：`CL100K_BASE`）。支援的值包括 `CL100K_BASE`、`P50K_BASE` 和 `O200K_BASE`。
- `chunkSize`：每個文字區塊的目標 token 數量（預設值：800）。
- `chunkOverlap`：每個區塊從前一個區塊末尾重複的 token 數量（預設值：0，無重疊）。
- `minChunkSizeChars`：每個文字區塊的最小字元數（預設值：350）。
- `minChunkLengthToEmbed`：要包含的區塊最小長度（預設值：5）。
- `maxNumChunks`：從單一文字產生的最大區塊數（預設值：10000）。
- `keepSeparator`：是否在區塊中保留分隔符號（如換行符號）（預設值：true）。
- `punctuationMarks`：用作分割句子邊界的字元清單（預設值：`.`、`?`、`!`、`\n`）。

### 行為 {#_behavior}

`TokenTextSplitter` 處理文字內容的流程如下：

1. 使用設定的 `encodingType`（預設為 `CL100K_BASE`）將輸入文字編碼為 token。
2. 根據 `chunkSize` 將編碼後的文字分割為區塊。
3. 對於每個區塊：

   1. 將該區塊解碼回文字。
   2. **僅當總 token 數超過區塊大小時**，它會嘗試在 `minChunkSizeChars` 之後尋找合適的中斷點（使用設定的 `punctuationMarks`）。
   3. 如果找到中斷點，則在該點截斷區塊。
   4. 修剪該區塊，並根據 `keepSeparator` 設定選擇性地移除換行字元。
   5. 如果產生的區塊長度大於 `minChunkLengthToEmbed`，則將其加入至輸出中。
   6. 下一個區塊從目前區塊結束的位置開始；若有設定重疊，則提早 `chunkOverlap` 個 token 開始。

4. 此過程會持續進行，直到所有 token 處理完畢或達到 `maxNumChunks` 為止。
5. 任何剩餘的文字如果長度大於 `minChunkLengthToEmbed`，則會作為最後一個區塊加入。

::: warning
基於標點符號的分割僅在 token 數量超過區塊大小時適用。
完全符合或小於區塊大小的文字將作為單一區塊傳回，不會進行基於標點符號的截斷。
這可避免對簡短文字進行不必要的分割。
:::

### 範例 {#_example}

```java
Document doc1 = new Document("This is a long piece of text that needs to be split into smaller chunks for processing.",
        Map.of("source", "example.txt"));
Document doc2 = new Document("Another document with content that will be split based on token count.",
        Map.of("source", "example2.txt"));

TokenTextSplitter splitter = TokenTextSplitter.builder().build();
List<Document> splitDocuments = splitter.apply(List.of(doc1, doc2));

for (Document doc : splitDocuments) {
    System.out.println("Chunk: " + doc.getText());
    System.out.println("Metadata: " + doc.getMetadata());
}
```

### 注意事項 {#_notes}

- `TokenTextSplitter` 使用 `jtokkit` 程式庫和設定的編碼計算 token，預設為 `CL100K_BASE`；可使用 builder 的 `withEncodingType()` 方法設定其他編碼。
- 分割器會嘗試在可能的情況下於句子邊界中斷，以建立具有語意意義的區塊。
- 來自原始文件的元資料會被保留，並複製到從該文件衍生的所有區塊中。
- 若 `copyContentFormatter` 設為 `true`（預設行為），原始文件的內容格式化程序（若有設定）也會被複製到衍生的區塊中。
- 此分割器特別適用於為具有 token 限制的大型語言模型準備文字，以確保每個區塊都在模型的處理能力範圍內。
- **自訂標點符號**：預設的標點符號（`.`、`?`、`!`、`\n`）適用於英文文字。對於其他語言或特殊內容，請使用 builder 的 `withPunctuationMarks()` 方法自訂標點符號。
- **效能考量**：雖然分割器可以處理任意數量的標點符號，但建議將清單保持在合理的大小（20 個字元以下）以獲得最佳效能，因為每個區塊都會檢查所有標點符號。
- **擴充性**：`getLastPunctuationIndex(String)` 方法為 `protected`，允許子類別針對特殊使用案例覆寫標點符號偵測邏輯。
- **小型文字處理**：從 2.0 版本開始，小型文字（token 數等於或低於區塊大小）不再於標點符號處分割，從而避免對已符合大小限制的內容造成不必要的零碎化。

## ContentFormatTransformer {#_contentformattransformer}

確保所有文件具有統一的內容格式。

## KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher` 是一個 `DocumentTransformer`，它使用生成式 AI 模型從文件內容中擷取關鍵字，並將其新增為元資料。

### 用法 {#_usage_2}

```java
@Component
class MyKeywordEnricher {

    private final ChatModel chatModel;

    MyKeywordEnricher(ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

        // 或使用自訂範本
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

### 建構函式選項 {#_constructor_options}

`KeywordMetadataEnricher` 提供兩種建構函式選項：

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`：使用預設範本並擷取指定數量的關鍵字。
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`：使用自訂範本進行關鍵字擷取。

### 行為 {#_behavior_2}

`KeywordMetadataEnricher` 處理文件的流程如下：

1. 對於每個輸入文件，它會使用文件內容建立提示詞 (prompt)。
2. 將此提示詞發送給提供的 `ChatModel` 以產生關鍵字。
3. 產生的關鍵字會以 "excerpt_keywords" 為鍵 (key) 新增至文件的元資料中。
4. 傳回擴充後的文件。

### 自訂 {#_customization}

你可以使用預設範本，或透過 `keywordsTemplate` 參數自訂範本。
預設範本為：

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

其中 `{context_str}` 會替換為文件內容，而 `%s` 會替換為指定的關鍵字數量。

### 範例 {#_example_2}

```java
ChatModel chatModel = // 初始化你的 chat model
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// 或使用自訂範本
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordsTemplate(new PromptTemplate("Extract 5 important keywords from the following text and separate them with commas:\n{context_str}"))
                .build();

Document doc = new Document("This is a document about artificial intelligence and its applications in modern technology.");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc));

Document enrichedDoc = this.enrichedDocs.get(0);
String keywords = (String) this.enrichedDoc.getMetadata().get("excerpt_keywords");
System.out.println("Extracted keywords: " + keywords);
```

### 注意事項 {#_notes_2}

- `KeywordMetadataEnricher` 需要正常運作的 `ChatModel` 才能產生關鍵字。
- 關鍵字數量必須大於或等於 1。
- 擴充器會為每個處理過的文件新增 "excerpt_keywords" 元資料欄位。
- 產生的關鍵字會以逗號分隔的字串形式傳回。
- 此擴充器特別適用於提高文件的可搜尋性，以及為文件產生標籤或類別。
- 在 Builder 模式中，如果設定了 `keywordsTemplate` 參數，則 `keywordCount` 參數將會被忽略。

## SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher` 是一個 `DocumentTransformer`，它使用生成式 AI 模型為文件建立摘要，並將其新增為元資料。
它可以為目前文件以及相鄰文件（上一個與下一個）產生摘要。

### 用法 {#_usage_3}

```java
@Configuration
class EnricherConfig {

    @Bean
    public SummaryMetadataEnricher summaryMetadata(OpenAiChatModel aiClient) {
        return new SummaryMetadataEnricher(aiClient,
            List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));
    }
}

@Component
class MySummaryEnricher {

    private final SummaryMetadataEnricher enricher;

    MySummaryEnricher(SummaryMetadataEnricher enricher) {
        this.enricher = enricher;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        return this.enricher.apply(documents);
    }
}
```

### 建構函式 {#_constructor}

`SummaryMetadataEnricher` 提供兩個建構函式：

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

### 參數 {#_parameters_2}

- `chatModel`：用於產生摘要的 AI 模型。
- `summaryTypes`：`SummaryType` 列舉值的清單，指示要產生哪些摘要（PREVIOUS、CURRENT、NEXT）。
- `summaryTemplate`：用於產生摘要的自訂範本（選填）。
- `metadataMode`：指定在產生摘要時如何處理文件元資料（選填）。

### 行為 {#_behavior_3}

`SummaryMetadataEnricher` 處理文件的流程如下：

1. 對於每個輸入文件，它會使用文件內容與指定的摘要範本建立提示詞。
2. 將此提示詞發送給提供的 `ChatModel` 以產生摘要。
3. 根據指定的 `summaryTypes`，將以下元資料新增至每個文件：

   - `section_summary`：目前文件的摘要。
   - `prev_section_summary`：上一個文件的摘要（如果有的話且有請求）。
   - `next_section_summary`：下一個文件的摘要（如果有的話且有請求）。

4. 傳回擴充後的文件。

### 自訂 {#_customization_2}

可以透過提供自訂的 `summaryTemplate` 來客製化摘要產生提示詞。
預設範本為：

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

### 範例 {#_example_3}

```java
ChatModel chatModel = // 初始化你的 chat model
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// 檢查擴充後文件的元資料
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

提供的範例展示了預期的行為：

- 對於包含兩個文件的清單，兩份文件都會收到 `section_summary`。
- 第一份文件會收到 `next_section_summary`，但不會收到 `prev_section_summary`。
- 第二份文件會收到 `prev_section_summary`，但不會收到 `next_section_summary`。
- 第一份文件的 `section_summary` 與第二份文件的 `prev_section_summary` 相符。
- 第一份文件的 `next_section_summary` 與第二份文件的 `section_summary` 相符。

### 注意事項 {#_notes_3}

- `SummaryMetadataEnricher` 需要正常運作的 `ChatModel` 才能產生摘要。
- 擴充器可以處理任何大小的文件清單，並妥善處理第一份和最後一份文件的邊緣情況。
- 此擴充器特別適用於建立具有上下文感知的摘要，有助於更好地理解序列中文件之間的關聯。
- `MetadataMode` 參數允許控制在摘要產生過程中如何納入現有的元資料。