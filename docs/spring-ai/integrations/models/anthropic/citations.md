# Anthropic 引文 (Citations)

Anthropic 的 [Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations) 允许 Claude 在生成回答时引用所提供文档的具体部分。
当提示词（prompt）中包含引文文档时，Claude 可以引用源材料，并且引文元数据（字符范围、页码或内容块）会在响应元数据中返回。

引文有助于提升：

- ***准确性验证***：用户可以对照源材料验证 Claude 的回答
- ***透明度***：确切了解文档的哪些部分为回答提供了依据
- ***合规性***：满足受监管行业中对于来源归属的要求
- ***信任度***：通过展示信息来源来建立信心

::: info
**支持的模型**

所有当前处于活跃状态的 Claude 模型均支持引文功能。

**文档类型**

支持三种类型的引文文档：

- ***纯文本 (Plain Text)***：带有字符级引文的文本内容
- ***PDF***：带有页面级引文的 PDF 文档
- ***自定义内容 (Custom Content)***：带有块级引文的用户自定义内容块
:::

## 创建引文文档 {#_creating_citation_documents}

使用 `AnthropicCitationDocument` 构建器来创建可被引用的文档：

### 纯文本文档 {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

### PDF 文档 {#_pdf_documents}

```java
// 来自文件路径
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// 来自字节数组
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

### 自定义内容块 {#_custom_content_blocks}

若需进行细粒度的引文控制，请使用自定义内容块：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

## 在请求中使用引文 {#_using_citations_in_requests}

在你的聊天选项中包含引文文档：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

### 多个文档 {#_multiple_documents}

你可以提供多个文档供 Claude 参考：

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

## 缓存引文文档 {#_caching_citation_documents}

引文文档作为第一条用户消息的一部分发送，通常体积较大且在多次请求之间保持相同，这使得它们非常适合进行[提示词缓存](./prompt-caching.md)。
当激活除 `NONE` 或 `TOOLS_ONLY` 之外的缓存策略时，会在最后一个引文文档块上设置一个缓存断点。
该断点覆盖请求中的所有文档，Anthropic 在后续发送相同文档的请求中会直接从缓存中读取它们。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

文档断点使用 `MessageType.SYSTEM` 的 TTL，并消耗每个请求允许的四个缓存断点之一。
`TOOLS_ONLY` 不会缓存文档，因为文档块上的断点也会同时缓存其前面的系统提示词。

在多轮对话中，文档仅附加在第一条用户消息上，因此随着对话的增加，已缓存的前缀能够保持稳定。

## 访问引文 {#_accessing_citations}

引文会在响应元数据中返回：

```java
ChatResponse response = chatModel.call(prompt);

// 从元数据获取引文
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 可选：直接从元数据获取引文数量
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 处理每条引文
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

## 引文类型 {#_citation_types}

根据文档类型，引文包含不同的位置信息：

### 字符位置（纯文本） {#_character_location_plain_text}

对于纯文本文档，引文包含字符索引：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

### 页面位置（PDF） {#_page_location_pdf}

对于 PDF 文档，引文包含页码：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

### 内容块位置（自定义内容） {#_content_block_location_custom_content}

对于自定义内容，引文引用特定的内容块：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

## 完整示例 {#_complete_example}

以下是演示引文用法的完整示例：

```java
// 创建引文文档
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// 附带文档调用模型
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// 显示响应
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 处理引文
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

## 最佳实践 {#_best_practices}

1. ***使用描述性标题***：为引文文档提供有意义的标题，以帮助用户在引文中识别来源。
2. ***检查空引文***：并非所有响应都会包含引文，因此在访问引文元数据之前务必验证其是否存在。
3. ***考虑文档大小***：较大的文档能提供更多上下文，但会消耗更多的输入 token，并可能影响响应时间。
4. ***利用多文档能力***：当回答涉及多个来源的问题时，请在单个请求中提供所有相关文档，而不是进行多次调用。
5. ***使用适当的文档类型***：对于简单内容选择纯文本，对于已有文档选择 PDF，当需要对引文粒度进行细粒度控制时使用自定义内容块。

## 引文文档选项 {#_citation_document_options}

### Context 字段 {#_context_field}

可选择性地提供关于文档的上下文信息，该部分不会被引用，但可以辅助 Claude 理解：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

### 控制引文 {#_controlling_citations}

默认情况下，所有文档均禁用引文（选择加入模式，opt-in）。
若要启用引文，请显式设置 `citationsEnabled(true)`：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // 为该文档显式启用引文
    .build();
```

你也可以提供不带引文的文档作为背景上下文：

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled 默认为 false - Claude 会使用此内容但不会对其进行引用
    .build();
```

::: info
Anthropic 要求请求中的所有文档具有一致的引文设置。
你不能在同一个请求中混用启用引文和禁用引文的文档。
:::