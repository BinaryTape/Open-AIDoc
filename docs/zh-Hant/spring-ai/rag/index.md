# 檢索增強生成 (Retrieval Augmented Generation)

檢索增強生成 (Retrieval Augmented Generation，簡稱 RAG) 是一項很有用的技術，可用來克服大型語言模型在處理長篇內容、事實準確性以及上下文感知方面的限制。

Spring AI 透過提供模組化架構來支援 RAG，讓你可以自行建置自訂的 RAG 流程，或是使用 `Advisor` API 所提供的開箱即用 RAG 流程。

::: info
若要進一步了解檢索增強生成，請參閱[概念](../concepts.md#concept-rag)章節。
:::

## Advisors {#_advisors}

Spring AI 透過 `Advisor` API 為常見的 RAG 流程提供開箱即用的支援。

若要使用 `QuestionAnswerAdvisor` 或 `VectorStoreChatMemoryAdvisor`，你需要在專案中新增 `spring-ai-vector-store-advisor` 相依性：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

向量資料庫儲存了 AI 模型所不知曉的資料。
當使用者問題傳送至 AI 模型時，`QuestionAnswerAdvisor` 會向向量資料庫查詢與該使用者問題相關的文件。

來自向量資料庫的回應會附加到使用者文字中，為 AI 模型生成回應提供上下文。

假設你已經將資料載入至 `VectorStore`，你可以藉由向 `ChatClient` 提供 `QuestionAnswerAdvisor` 的執行個體來執行檢索增強生成 (RAG)。

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

在此範例中，`QuestionAnswerAdvisor` 將會對向量資料庫中的所有文件執行相似度搜尋。
為了限制搜尋的文件類型，`SearchRequest` 接受類似 SQL 的篩選運算式，且該運算式可在所有 `VectorStore` 之間移植。

此篩選運算式可以在建立 `QuestionAnswerAdvisor` 時進行設定，從而始終套用至所有 `ChatClient` 請求；或者也可以在執行階段依個別請求提供。

以下說明如何建立門檻值為 `0.8` 且傳回前 `6` 筆結果的 `QuestionAnswerAdvisor` 執行個體。

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 動態篩選運算式 {#_dynamic_filter_expressions}

在執行階段使用 `FILTER_EXPRESSION` advisor 上下文參數更新 `SearchRequest` 篩選運算式：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().build())
        .build())
    .build();

// 在執行階段更新篩選運算式
String content = this.chatClient.prompt()
    .user("Please answer my question XYZ")
    .advisors(a -> a.param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "type == 'Spring'"))
    .call()
    .content();
```

`FILTER_EXPRESSION` 參數允許你根據提供的運算式動態篩選搜尋結果。

#### 自訂範本 {#_custom_template}

`QuestionAnswerAdvisor` 使用預設範本，透過檢索到的文件來增強使用者問題。
你可以透過 `.promptTemplate()` 建構器方法提供自己的 `PromptTemplate` 物件來自訂此行為。

::: info
此處提供的 `PromptTemplate` 自訂了 advisor 如何將檢索到的上下文與使用者查詢進行合併。
這與直接在 `ChatClient` 本身設定 `TemplateRenderer`（使用 `.templateRenderer()`）不同，後者會影響在 advisor 執行**之前**初始使用者／系統提示內容的轉譯。
有關用戶端層級範本轉譯的更多詳細資訊，請參閱 [ChatClient 提示範本](../chatclient/basics.md#_prompt_templates)。
:::

自訂的 `PromptTemplate` 可以使用任何 `TemplateRenderer` 實作。
預設情況下，它使用以 [StringTemplate](https://www.stringtemplate.org/) 引擎為基礎的 `StTemplateRenderer`。
範本必須包含以下兩個占位符號：

- 用於接收使用者問題的 `query` 占位符號。
- 用於接收檢索到的上下文的 `question_answer_context` 占位符號。

```java
PromptTemplate customPromptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            <query>

            Context information is below.

			---------------------
			<question_answer_context>
			---------------------

			Given the context information and no prior knowledge, answer the query.

			Follow these rules:

			1. If the answer is not in the context, just say that you don't know.
			2. Avoid statements like "Based on the context..." or "The provided information...".
            """)
    .build();

    String question = "Where does the adventure of Anacletus and Birba take place?";

    QuestionAnswerAdvisor qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .promptTemplate(customPromptTemplate)
        .build();

    String response = ChatClient.builder(chatModel).build()
        .prompt(question)
        .advisors(qaAdvisor)
        .call()
        .content();
```

::: info
`QuestionAnswerAdvisor.Builder.userTextAdvise()` 方法已被移除。
請改用 `.promptTemplate()`。
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AI 包含一個 [RAG 模組程式庫](./modules.md)，可用來建置你自己的 RAG 流程。
`RetrievalAugmentationAdvisor` 是一個 `Advisor`，基於模組化架構為最常見的 RAG 流程提供開箱即用的實作。

若要使用 `RetrievalAugmentationAdvisor`，你需要在專案中新增 `spring-ai-rag` 相依性：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-rag</artifactId>
</dependency>
```

#### 循序 RAG 流程 {#_sequential_rag_flows}

##### Naive RAG {#_naive_rag}

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

預設情況下，`RetrievalAugmentationAdvisor` 不允許檢索到的上下文為空。
發生這種情況時，它會指示模型不要回答使用者的查詢。
你可以按照以下方式允許空的上下文：

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .queryAugmenter(ContextualQueryAugmenter.builder()
                .allowEmptyContext(true)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

`VectorStoreDocumentRetriever` 接受 `Filter.Expression` 來根據元資料篩選搜尋結果。
你可以在具現化 `VectorStoreDocumentRetriever` 時提供，也可以在執行階段依個別請求使用 `FILTER_EXPRESSION` advisor 上下文參數提供。

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .advisors(a -> a.param(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "type == 'Spring'"))
        .user(question)
        .call()
        .content();
```

更多資訊請參閱 [VectorStoreDocumentRetriever](./modules.md#_vectorstoredocumentretriever)。

##### 進階 RAG (Advanced RAG) {#_advanced_rag}

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .queryTransformers(RewriteQueryTransformer.builder()
                .chatClientBuilder(chatClientBuilder.build().mutate())
                .build())
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

`QueryExpander` 會將該查詢轉換為數個查詢。
Advisor 會在其 `TaskExecutor` 上以平行方式為每個查詢檢索文件，並由 `DocumentJoiner` 將結果合併為單一清單：

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .queryExpander(MultiQueryExpander.builder()
                .chatClientBuilder(chatClientBuilder.build().mutate())
                .numberOfQueries(3)
                .build())
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .documentJoiner(new ConcatenationDocumentJoiner())
        .taskExecutor(taskExecutor)
        .build();
```

如果沒有查詢擴展器，advisor 就會執行單一查詢。
預設的合併器為 `ConcatenationDocumentJoiner`，它會移除重複項並依分數排序文件。
預設的工作執行器是具有 4 到 16 個執行緒的 `ThreadPoolTaskExecutor`，它會將呼叫端執行緒的執行緒區域上下文（例如當前的觀測值 observation）傳遞至檢索任務。
有關可用模組，請參閱[查詢擴展](./modules.md#_query_expansion)與[文件合併](./modules.md#_document_join)。

你也可以使用 `DocumentPostProcessor` API 在將檢索到的文件傳遞給模型之前對其進行後處理。
例如，你可以使用此類介面根據文件與查詢的相關性對檢索到的文件進行重新排序 (re-ranking)、移除無關或多餘的文件，或者壓縮每個文件的內容以減少雜訊與冗餘。

### Advisor 順序與工具呼叫迴圈 {#rag-advisor-order}

`QuestionAnswerAdvisor` 與 `RetrievalAugmentationAdvisor` 的預設順序均為 `0`。
`ToolCallingAdvisor` 的順序為 `Ordered.HIGHEST_PRECEDENCE + 300` (`ToolCallingAdvisor.DEFAULT_ORDER`)，因此預設情況下，這兩個 RAG advisor 都會在[工具呼叫迴圈](../tools/loop.md#the-tool-calling-loop)內部執行。
當模型呼叫工具時，迴圈會在每輪工具呼叫後向下沿著 advisor 鏈發送新的請求。
接著 RAG advisor 會重新搜尋，並增強這些請求中的每一個使用者訊息。
如果沒有工具呼叫，迴圈只會執行一輪，advisor 也只會執行一次。

若希望每個 `ChatClient` 呼叫只檢索一次，可以使用任一建構器的 `order()` 方法將順序設定為低於 `ToolCallingAdvisor.DEFAULT_ORDER` 的數值，從而將 advisor 置於迴圈外部：

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .order(ToolCallingAdvisor.DEFAULT_ORDER - 50)
        .build();
```

順序較高的 advisor（例如工作階段記憶體 advisor `Ordered.HIGHEST_PRECEDENCE + 1000`）隨後會接收到增強後的使用者訊息。
有關順序如何影響記憶體，請參閱[記憶體與工具迴圈](../tools/loop.md#memory-and-the-tool-loop)。

### 回應中檢索到的文件 {#rag-retrieved-documents}

這兩個 advisor 都會將其使用的文件新增至 `ChatResponse` 的元資料中：

| Advisor | 元資料金鑰 (Metadata key) | 值 |
| --- | --- | --- |
| `QuestionAnswerAdvisor` | `QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS` (`"qa_retrieved_documents"`) | 由向量存放庫搜尋傳回的 `List<Document>`。 |
| `RetrievalAugmentationAdvisor` | `RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT` (`"rag_document_context"`) | 經過合併與後處理後，傳遞給查詢增強器的 `List<Document>`。 |

```java
ChatResponse response = chatClient.prompt()
        .advisors(qaAdvisor)
        .user(question)
        .call()
        .chatResponse();

List<Document> documents = response.getMetadata().get(QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS);
```

`ChatClientResponse` 的 advisor 上下文 (`.call().chatClientResponse().context()`) 在相同的鍵下也保存了相同的清單。
在以串流 (streaming) 方式執行時，只有攜帶結束原因的回應才包含該元資料。

## 本節內容 {#_in_this_section}

- [模組化 RAG](./modules.md)
- [ETL 管線](./etl/index.md)
- [Vector Store API](./vector-store/index.md)
- [語意快取](./semantic-cache.md)