# Anthropic Citations

Anthropic 的 [Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations) 允許 Claude 在產生回應時引用所提供文件的特定部分。
當提示詞中包含引文文件時，Claude 可以引用來源資料，且引文元資料（字元範圍、頁碼或內容區塊）會在回應的元資料中傳回。

引文有助於改善：

- ***準確性驗證***：使用者可以對照來源資料來驗證 Claude 的回應
- ***透明度***：清楚查看回應是基於文件的哪些具體部分
- ***法規遵循***：滿足受監管行業中對於來源標註的需求
- ***信任度***：藉由展示資訊來源來建立信心

::: info
**支援的模型**

所有目前啟用的 Claude 模型皆支援引文。

**文件類型**

支援三種類型的引文文件：

- ***純文字 (Plain Text)***：具有字元層級引文的文字內容
- ***PDF***：具有頁面層級引文的 PDF 文件
- ***自訂內容 (Custom Content)***：具有區塊層級引文的使用者定義內容區塊
:::

## 建立引文文件 {#_creating_citation_documents}

使用 `AnthropicCitationDocument` 的 builder 來建立可被引用的文件：

### 純文字文件 {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

### PDF 文件 {#_pdf_documents}

```java
// 從檔案路徑
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// 從位元組陣列
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

### 自訂內容區塊 {#_custom_content_blocks}

若需要細緻的引文控制，請使用自訂內容區塊：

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

## 在請求中使用引文 {#_using_citations_in_requests}

在聊天選項中包含引文文件：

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

### 多份文件 {#_multiple_documents}

你可以提供多份文件供 Claude 參考：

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

## 快取引文文件 {#_caching_citation_documents}

引文文件作為第一則使用者訊息的一部分發送，且通常體積龐大並在多個請求之間完全相同，這使得它們非常適合使用 [prompt caching (提示詞快取)](./prompt-caching.md)。
當啟用 `NONE` 或 `TOOLS_ONLY` 以外的快取策略時，快取中斷點會被放置在最後一個引文文件區塊上。
該中斷點涵蓋請求中的所有文件，而 Anthropic 會在後續發送相同文件的請求中從快取讀取它們。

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

文件快取中斷點使用 `MessageType.SYSTEM` TTL，並消耗每個請求所允許的四個快取中斷點之一。
`TOOLS_ONLY` 不會快取文件，因為在文件區塊上的中斷點同時也會快取其前面的系統提示詞 (system prompt)。

在多輪對話中，文件僅附加在第一則使用者訊息上，因此隨著對話進行，已快取的前綴部分能保持穩定。

## 存取引文 {#_accessing_citations}

引文會傳回在回應的元資料中：

```java
ChatResponse response = chatModel.call(prompt);

// 從元資料中取得引文
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 選用：直接從元資料中取得引文數量
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 處理各個引文
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

## 引文類型 {#_citation_types}

引文會根據文件類型包含不同的位置資訊：

### 字元位置（純文字） {#_character_location_plain_text}

對於純文字文件，引文包含字元索引：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

### 頁面位置 (PDF) {#_page_location_pdf}

對於 PDF 文件，引文包含頁碼：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

### 內容區塊位置（自訂內容） {#_content_block_location_custom_content}

對於自訂內容，引文會參照特定的內容區塊：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

## 完整範例 {#_complete_example}

以下是示範引文用法的完整範例：

```java
// 建立引文文件
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// 附帶該文件呼叫模型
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

// 顯示回應
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 處理引文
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

## 最佳實務 {#_best_practices}

1. ***使用具描述性的標題***：為引文文件提供有意義的標題，以幫助使用者在引文中識別來源。
2. ***檢查 null 引文***：並非所有回應都會包含引文，因此在存取引文元資料之前，請務必先驗證其是否存在。
3. ***考量文件大小***：較大的文件可提供更多上下文，但會消耗更多輸入 token 並可能影響回應時間。
4. ***善用多份文件***：在回答涉及多個來源的問題時，請在單一請求中提供所有相關文件，而非發起多次呼叫。
5. ***使用適當的文件類型***：簡單內容請選擇純文字，現有文件選擇 PDF，而當需要對引文細緻度進行嚴密控制時，則選擇自訂內容區塊。

## 引文文件選項 {#_citation_document_options}

### Context 欄位 {#_context_field}

可選填提供關於文件的上下文 (context)，這部分不會被引用，但可引導 Claude 的理解：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

### 控制引文 {#_controlling_citations}

預設情況下，所有文件均停用引文（需主動啟用）。
若要啟用引文，請明確設定 `citationsEnabled(true)`：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // 明確為此文件啟用引文
    .build();
```

你也可以提供不含引文的文件作為背景上下文：

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled 預設為 false - Claude 會使用此內容但不會引用它
    .build();
```

::: info
Anthropic 要求單一請求中的所有文件必須有一致的引文設定。
你不能在同一個請求中混合使用已啟用引文與未啟用引文的文件。
:::