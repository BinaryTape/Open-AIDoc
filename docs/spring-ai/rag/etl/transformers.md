# 文档转换器 (Document Transformers)

## TextSplitter {#_textsplitter}

`TextSplitter` 是一个抽象基类，用于协助分割文档以适应 AI 模型的上下文窗口。

## TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter` 是 `TextSplitter` 的一个实现，它根据 Token 数量将文本切分为块。
它支持可配置的编码类型（例如 `CL100K_BASE`、`P50K_BASE`、`O200K_BASE`），并且默认使用 `CL100K_BASE`。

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

#### 自定义编码类型 {#_custom_encoding_type}

你可以配置用于分词（Tokenization）的编码类型。
在与使用不同分词器的模型配合使用时，这非常有用：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

#### 自定义标点符号 {#_custom_punctuation_marks}

你可以自定义用于将文本分割为具有语义意义的分块的标点符号。
这对国际化特别有用：

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // 使用中文标点符号
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // 中文标点
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // 混合使用英文和其他标点符号
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

#### 分块重叠 {#_chunk_overlap}

默认情况下，连续的分块之间不共享任何文本。
落在分块边界上的句子会被分割在两个分块之间，导致两个分块都不包含完整的句子。
设置分块重叠可以让每个分块以前一个分块末尾的 Token 开始：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

通过设置重叠，边界附近的文本（如“set the timeout to 30 seconds”）将完整出现在至少一个分块中，以便能够通过搜索找到。
重叠部分计入分块大小，因此分块绝不会超过 `chunkSize`。
共享的 Token 在其出现的每个分块中都会被单独存储并嵌入（embed），这会增加存储和嵌入成本。
重叠大小必须大于等于 0 且小于 `chunkSize`。

### 配置 {#_configuration}

使用 `TokenTextSplitter.builder()` 创建实例。
所有构造函数已被弃用，推荐使用 Builder。

### 形参 {#_parameters}

- `encodingType`：要使用的分词器编码类型（默认：`CL100K_BASE`）。
  支持的值包括 `CL100K_BASE`、`P50K_BASE` 和 `O200K_BASE`。
- `chunkSize`：每个文本块的目标大小，以 Token 为单位（默认：800）。
- `chunkOverlap`：每个分块从前一个分块末尾重复的 Token 数量（默认：0，无重叠）。
- `minChunkSizeChars`：每个文本块的最小字符数（默认：350）。
- `minChunkLengthToEmbed`：要包含的分块的最小长度（默认：5）。
- `maxNumChunks`：一段文本最多生成的分块数量（默认：10000）。
- `keepSeparator`：是否在分块中保留分隔符（如换行符）（默认：true）。
- `punctuationMarks`：用于作为分句边界以进行拆分的字符列表（默认：`.`、`?`、`!`、`\n`）。

### 行为 {#_behavior}

`TokenTextSplitter` 按照以下步骤处理文本内容：

1. 它使用配置的 `encodingType`（默认 `CL100K_BASE`）将输入文本编码为 Token。
2. 它根据 `chunkSize` 将编码后的文本切分为分块。
3. 针对每个分块：

   1. 将分块解码回文本。
   2. **仅当总 Token 数量超过分块大小时**，它会在达到 `minChunkSizeChars` 之后尝试找到合适的断句点（使用配置的 `punctuationMarks`）。
   3. 如果找到断句点，它会在该点截断分块。
   4. 它会修剪（trim）分块，并根据 `keepSeparator` 设置选择性地移除换行符。
   5. 如果生成的分块长度大于 `minChunkLengthToEmbed`，则将其添加到输出中。
   6. 下一个分块从当前分块结束的位置开始；若设置了重叠，则提前 `chunkOverlap` 个 Token 开始。

4. 此过程持续进行，直到所有 Token 处理完毕或达到 `maxNumChunks`。
5. 如果剩余文本长度大于 `minChunkLengthToEmbed`，则将其作为最后一个分块添加。

::: warning
基于标点符号的拆分仅在 Token 数量超过分块大小时生效。
与分块大小完全匹配或小于分块大小的文本将作为单个分块返回，而不会基于标点符号进行截断。
这样可以防止对小文本进行不必要的拆分。
:::

### 示例 {#_example}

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

### 说明 {#_notes}

- `TokenTextSplitter` 使用 `jtokkit` 库和配置的编码来计算 Token 数量，默认编码为 `CL100K_BASE`；你可以通过 Builder 的 `withEncodingType()` 方法设置其他编码。
- 拆分器会尽可能在句子边界处进行拆分，以创建具有语义意义的分块。
- 原始文档的元数据会被保留，并复制到源自该文档的所有分块中。
- 如果将 `copyContentFormatter` 设置为 `true`（默认行为），原始文档的内容格式化程序（若已设置）也会复制到衍生出的分块中。
- 该拆分器在为存在 Token 限制的大型语言模型准备文本时特别有用，可确保每个分块都在模型的处理能力范围内。
- **自定义标点符号**：默认的标点符号（`.`、`?`、`!`、`\n`）对英文文本效果很好。对于其他语言或专门内容，可以使用 Builder 的 `withPunctuationMarks()` 方法自定义标点符号。
- **性能考量**：虽然拆分器可以处理任意数量的标点符号，但为了获得最佳性能，建议将列表保持在合理较小的范围内（20 个字符以下），因为每个分块都会检查每个标点。
- **可扩展性**：`getLastPunctuationIndex(String)` 方法是 `protected` 的，允许子类针对特定用例重写标点检测逻辑。
- **小文本处理**：从 2.0 版本开始，小文本（Token 数量等于或低于分块大小）不再在标点符号处拆分，从而避免对已符合大小限制的内容造成不必要的碎片化。

## ContentFormatTransformer {#_contentformattransformer}

确保所有文档的内容格式统一。

## KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher` 是一个 `DocumentTransformer`，它使用生成式 AI 模型从文档内容中提取关键词，并将其添加为元数据。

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

        // 或者使用自定义模板
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

### 构造函数选项 {#_constructor_options}

`KeywordMetadataEnricher` 提供了两种构造函数选项：

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`：使用默认模板并提取指定数量的关键词。
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`：使用自定义模板进行关键词提取。

### 行为 {#_behavior_2}

`KeywordMetadataEnricher` 按照以下步骤处理文档：

1. 对于每个输入文档，它使用该文档的内容创建一个 Prompt。
2. 它将该 Prompt 发送给提供的 `ChatModel` 以生成关键词。
3. 生成的关键词将作为元数据添加到文档中，键名为 "excerpt_keywords"。
4. 返回丰富后的文档。

### 自定义 {#_customization}

你可以使用默认模板，也可以通过 `keywordsTemplate` 形参自定义模板。
默认模板为：

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

其中 `{context_str}` 会被替换为文档内容，而 `%s` 会被替换为指定的关键词数量。

### 示例 {#_example_2}

```java
ChatModel chatModel = // 初始化你的 chat model
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// 或者使用自定义模板
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordsTemplate(new PromptTemplate("Extract 5 important keywords from the following text and separate them with commas:\n{context_str}"))
                .build();

Document doc = new Document("This is a document about artificial intelligence and its applications in modern technology.");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc));

Document enrichedDoc = this.enrichedDocs.get(0);
String keywords = (String) this.enrichedDoc.getMetadata().get("excerpt_keywords");
System.out.println("Extracted keywords: " + keywords);
```

### 说明 {#_notes_2}

- `KeywordMetadataEnricher` 需要一个正常运行的 `ChatModel` 来生成关键词。
- 关键词数量必须大于等于 1。
- 该丰富器会为每个处理过的文档添加 "excerpt_keywords" 元数据字段。
- 生成的关键词作为逗号分隔的字符串返回。
- 该丰富器对于提高文档的可搜索性以及为文档生成标签或类别特别有用。
- 在 Builder 模式中，如果设置了 `keywordsTemplate` 形参，`keywordCount` 形参将被忽略。

## SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher` 是一个 `DocumentTransformer`，它使用生成式 AI 模型为文档创建摘要，并将其添加为元数据。
它可以为当前文档以及相邻文档（上一篇和下一篇）生成摘要。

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

### 构造函数 {#_constructor}

`SummaryMetadataEnricher` 提供了两个构造函数：

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

### 形参 {#_parameters_2}

- `chatModel`：用于生成摘要的 AI 模型。
- `summaryTypes`：一个 `SummaryType` 枚举值列表，指示要生成哪些摘要（PREVIOUS、CURRENT、NEXT）。
- `summaryTemplate`：用于生成摘要的自定义模板（可选）。
- `metadataMode`：指定在生成摘要时如何处理文档元数据（可选）。

### 行为 {#_behavior_3}

`SummaryMetadataEnricher` 按照以下步骤处理文档：

1. 对于每个输入文档，它使用文档内容和指定的摘要模板创建一个 Prompt。
2. 它将该 Prompt 发送给提供的 `ChatModel` 以生成摘要。
3. 根据指定的 `summaryTypes`，它向每个文档添加以下元数据：

   - `section_summary`：当前文档的摘要。
   - `prev_section_summary`：上一篇文档的摘要（若可用且已请求）。
   - `next_section_summary`：下一篇文档的摘要（若可用且已请求）。

4. 返回丰富后的文档。

### 自定义 {#_customization_2}

可以通过提供自定义的 `summaryTemplate` 来自定义摘要生成 Prompt。
默认模板为：

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

### 示例 {#_example_3}

```java
ChatModel chatModel = // 初始化你的 chat model
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// 检查丰富后文档的元数据
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

提供的示例演示了预期行为：

- 对于包含两个文档的列表，两个文档都会获得 `section_summary`。
- 第一个文档会获得 `next_section_summary`，但没有 `prev_section_summary`。
- 第二个文档会获得 `prev_section_summary`，但没有 `next_section_summary`。
- 第一个文档的 `section_summary` 与第二个文档的 `prev_section_summary` 相匹配。
- 第一个文档的 `next_section_summary` 与第二个文档的 `section_summary` 相匹配。

### 说明 {#_notes_3}

- `SummaryMetadataEnricher` 需要一个正常运行的 `ChatModel` 来生成摘要。
- 该丰富器可以处理任意大小的文档列表，能够妥善处理第一个和最后一个文档的边缘情况。
- 该丰富器对于创建具有上下文感知能力的摘要特别有用，有助于更好地理解序列中文档之间的关联。
- `MetadataMode` 形参允许控制如何将现有元数据整合到摘要生成过程中。