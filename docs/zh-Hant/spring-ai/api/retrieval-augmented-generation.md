# 檢索增強生成 (Retrieval Augmented Generation)

檢索增強生成（Retrieval Augmented Generation，簡稱 RAG）是一種實用技術，旨在克服大型語言模型在處理長篇內容、事實準確性以及上下文感知能力方面的局限性。

Spring AI 透過提供模組化架構來支援 RAG，讓您可以自行建構自訂的 RAG 流程，或是使用 `Advisor` API 來套用開箱即用的 RAG 流程。

::: info
若要深入了解檢索增強生成的概念，請參閱[核心概念](../concepts.md#concept-rag)章節。
:::

## Advisors {#_advisors}

Spring AI 透過 `Advisor` API 為常見的 RAG 流程提供開箱即用的支援。

若要使用 `QuestionAnswerAdvisor` 或 `VectorStoreChatMemoryAdvisor`，您需要在專案中新增 `spring-ai-vector-store-advisor` 相依性：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

向量資料庫儲存了 AI 模型未曾獲取過的資料。當使用者的問題傳送至 AI 模型時，`QuestionAnswerAdvisor` 會向向量資料庫查詢與該問題相關的文件。

來自向量資料庫的回應會附加至使用者文字中，為 AI 模型提供生成回應所需的上下文。

假設您已將資料載入 `VectorStore`，即可透過向 `ChatClient` 提供 `QuestionAnswerAdvisor` 的執行個體來執行檢索增強生成 (RAG)。

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

在此範例中，`QuestionAnswerAdvisor` 將對向量資料庫中的所有文件執行相似度搜尋。若要限制搜尋的文件類型，`SearchRequest` 支援類似 SQL 的篩選運算式，且該運算式可在所有 `VectorStore` 實作之間通用。

此篩選運算式可在建立 `QuestionAnswerAdvisor` 時進行配置，從而套用至所有 `ChatClient` 請求；亦可在執行時期針對每個請求單獨提供。

以下說明如何建立門檻值為 `0.8` 且返回前 `6` 筆結果的 `QuestionAnswerAdvisor` 執行個體：

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 動態篩選運算式 {#_dynamic_filter_expressions}

在執行時期使用 `FILTER_EXPRESSION` advisor 上下文參數來更新 `SearchRequest` 篩選運算式：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().build())
        .build())
    .build();

// 在執行時期更新篩選運算式
String content = this.chatClient.prompt()
    .user("Please answer my question XYZ")
    .advisors(a -> a.param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "type == 'Spring'"))
    .call()
    .content();
```

`FILTER_EXPRESSION` 參數可讓您根據提供的運算式動態篩選搜尋結果。

#### 自訂範本 {#_custom_template}

`QuestionAnswerAdvisor` 使用預設範本將檢索到的文件增強至使用者問題中。您可以透過 `.promptTemplate()` 建立器方法提供自訂的 `PromptTemplate` 物件來客製化此行為。

::: info
此處提供的 `PromptTemplate` 用於自訂 advisor 如何將檢索到的上下文與使用者查詢進行合併。這與直接在 `ChatClient` 上設定 `TemplateRenderer`（使用 `.templateRenderer()`）不同，後者影響的是 advisor 執行**之前**初始使用者／系統 prompt 內容的轉譯。有關客戶端層級範本轉譯的更多詳細資訊，請參閱 [ChatClient Prompt 範本](./chatclient.md#_prompt_templates)。
:::

自訂的 `PromptTemplate` 可以使用任何 `TemplateRenderer` 實作（預設使用以 [StringTemplate](https://www.stringtemplate.org/) 引擎為基礎的 `StPromptTemplate`）。重要的要求是範本必須包含以下兩個占位符號：

- 用於接收使用者問題的 `query` 占位符號。
- 用於接收檢索上下文的 `question_answer_context` 占位符號。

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
`QuestionAnswerAdvisor.Builder.userTextAdvise()` 方法已被棄用，建議使用 `.promptTemplate()` 以獲得更有彈性的自訂能力。
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AI 包含一個 [RAG 模組程式庫](./retrieval-augmented-generation.md#modules)，可用於建構您專屬的 RAG 流程。
`RetrievalAugmentationAdvisor` 是一個以模組化架構為基礎、為最常見的 RAG 流程提供開箱即用實作的 `Advisor`。

若要使用 `RetrievalAugmentationAdvisor`，您需要在專案中新增 `spring-ai-rag` 相依性：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-rag</artifactId>
</dependency>
```

#### 循序 RAG 流程 {#_sequential_rag_flows}

##### 樸素 RAG (Naive RAG) {#_naive_rag}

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

預設情況下，`RetrievalAugmentationAdvisor` 不允許檢索到的上下文為空。當發生此情況時，它會指示模型不回答使用者查詢。您可以依下列方式允許空上下文：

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

`VectorStoreDocumentRetriever` 接受 `FilterExpression` 以根據元資料篩選搜尋結果。您可以在具現化 `VectorStoreDocumentRetriever` 時提供，或是透過 `FILTER_EXPRESSION` advisor 上下文參數在執行時期針對個別請求提供。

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

更多資訊請參閱 [VectorStoreDocumentRetriever](./retrieval-augmented-generation.md#_vectorstoredocumentretriever)。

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

您也可以使用 `DocumentPostProcessor` API 在將檢索到的文件傳遞給模型之前進行後處理。例如，您可以利用此介面根據文件與查詢的相關性對檢索結果進行重新排序（re-ranking）、移除無關或冗餘的文件，或是壓縮每個文件的內容以減少雜訊與冗餘。

## 模組 {#modules}

Spring AI 實作了模組化 RAG 架構，其靈感源自論文《[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)》中詳細介紹的模組化概念。

### 檢索前 (Pre-Retrieval) {#_pre_retrieval}

檢索前模組負責處理使用者查詢，以獲得最佳的檢索結果。

#### 查詢轉換 (Query Transformation) {#_query_transformation}

用於轉換輸入查詢以使其在檢索任務中更為有效的組建，解決格式不良的查詢、歧義術語、複雜詞彙或不支援的語言等挑戰。

::: warning
使用 `QueryTransformer` 時，建議將 `ChatClient.Builder` 設定為較低的 temperature（例如 0.0），以確保獲得更具確定性且準確的結果，從而提升檢索品質。大多數聊天模型的預設 temperature 對於最佳查詢轉換而言通常過高，可能導致檢索效果降低。
:::

##### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer` 使用大型語言模型將對話歷程記錄和後續查詢壓縮為一個獨立的查詢，並保留對話的核心要點。

當對話歷程記錄較長且後續查詢與對話上下文相關時，此轉換器非常實用。

```java
Query query = Query.builder()
        .text("And what is its second largest city?")
        .history(new UserMessage("What is the capital of Denmark?"),
                new AssistantMessage("Copenhagen is the capital of Denmark."))
        .build();

QueryTransformer queryTransformer = CompressionQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此組建使用的 prompt 可以透過建立器中的 `promptTemplate()` 方法進行自訂。

##### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer` 使用大型語言模型來重寫使用者查詢，以便在查詢目標系統（例如向量存放庫或網路搜尋引擎）時提供更好的結果。

當使用者查詢過於冗長、含糊不清或包含可能影響搜尋結果品質的無關資訊時，此轉換器非常實用。

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此組建使用的 prompt 可以透過建立器中的 `promptTemplate()` 方法進行自訂。

##### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer` 使用大型語言模型將查詢翻譯為生成文件嵌入（embeddings）所用之嵌入模型支援的目標語言。如果查詢已處於目標語言，則會原樣返回。如果查詢的語言未知，也會原樣返回。

當嵌入模型是在特定語言上訓練，而使用者查詢使用的是不同語言時，此轉換器非常實用。

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此組建使用的 prompt 可以透過建立器中的 `promptTemplate()` 方法進行自訂。

#### 查詢擴展 (Query Expansion) {#_query_expansion}

用於將輸入查詢擴展為查詢清單的組建，透過提供替代的查詢表述，或是將複雜問題拆解為更簡單的子查詢，來解決查詢格式不良等挑戰。

##### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander` 使用大型語言模型將一個查詢擴展為多個語意各異的變形，以捕捉不同的視角，有助於檢索額外的上下文資訊並提高找到相關結果的機會。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

預設情況下，`MultiQueryExpander` 會在擴展後的查詢清單中包含原始查詢。您可以透過建立器中的 `includeOriginal` 方法停用此行為：

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

此組建使用的 prompt 可以透過建立器中的 `promptTemplate()` 方法進行自訂。

### 檢索 (Retrieval) {#_retrieval}

檢索模組負責查詢向量存放庫等資料系統，並檢索最相關的文件。

#### 文件搜尋 (Document Search) {#_document_search}

負責從底層資料來源（例如搜尋引擎、向量存放庫、資料庫或知識圖譜）檢索 `Document` 的組建。

##### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever` 從向量存放庫檢索與輸入查詢語意相似的文件。它支援根據元資料、相似度門檻值以及 top-k 結果進行篩選。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .similarityThreshold(0.73)
    .topK(5)
    .filterExpression(new FilterExpressionBuilder()
        .eq("genre", "fairytale")
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What is the main character of the story?"));
```

篩選運算式可以是靜態的也可以是動態的。對於動態篩選運算式，您可以傳遞一個 `Supplier`。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

您也可以透過 `Query` API，使用 `FILTER_EXPRESSION` 參數提供特定於請求的篩選運算式。如果同時提供了特定於請求和特定於檢索器的篩選運算式，則特定於請求的篩選運算式具有較高優先權。

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

#### 文件合併 (Document Join) {#_document_join}

用於將根據多個查詢並從多個資料來源檢索到的文件合併為單一文件集合的組建。作為合併流程的一部分，它還可以處理重複文件和倒數排名（reciprocal ranking）策略。

##### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner` 透過串聯的方式，將根據多個查詢且來自多個資料來源的文件合併為單一文件集合。遇到重複文件時，將保留第一次出現的文件。每份文件的分數保持不變。

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

### 檢索後 (Post-Retrieval) {#_post_retrieval}

檢索後模組負責處理檢索到的文件，以實現最佳的生成效果。

#### 文件後處理 (Document Post-Processing) {#_document_post_processing}

用於根據查詢對檢索到的文件進行後處理的組建，解決諸如*迷失在中間 (lost-in-the-middle)*、模型上下文長度限制，以及減少檢索資訊中的雜訊和冗餘等挑戰。

例如，它可以根據文件與查詢的相關性對文件進行排序、移除不相關或冗餘的文件，或是壓縮每個文件的內容以減少雜訊和冗餘。

例如，[Qxotic jinfer](./embeddings/jinfer-embeddings.md#reranking) 整合提供了 `JinferDocumentPostProcessor`，它使用本機 reranker 模型對檢索到的文件進行重新排序。

##### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker` 使用[決策模型](./decision.md)對檢索到的文件進行重新排序，針對每份文件提出一個是/否問題：該段落是否回答了查詢？
向量搜尋是根據嵌入距離進行排序。
這是尋找候選文件的良好方法，但在排列順序方面表現較差，因為某個段落可能主題相符，但仍不包含答案。
直接詢問模型每個候選文件是否回答了查詢，衡量的是另一種維度，而最終的順序正是以此為依據。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| 建立器方法 | 預設值 | 說明 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 一個相關性問題 | 取代預設問題。圍繞輸入的兩個欄位：`query` 和 `passage` 進行撰寫。 |
| `options(DecisionOptions)` | 模型的預設值 | 隨每個 prompt 發送的選項，例如要使用的模型。 |
| `topK(int)` | 保留全部 | 重新排序後要保留的文件數量。 |
| `minimumScore(double)` | `0.0` | 剔除低於門檻值分數的文件。為 0 時純粹僅進行重新排序。 |
| `timeout(Duration)` | 60 秒 | 單一請求等待其所有文件完成評判的最長時間。當逾時仍未完成評判的文件將保留為未計分；排隊中的呼叫將不會執行。 |
| `concurrency(int)` | `4` | 通過此執行個體的所有請求中，同時進行評判的文件數量上限。 |
| `virtualThreads(boolean)` | `false` | 在虛擬執行緒上執行呼叫，同時維持並行限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 一個具有 `concurrency` 執行緒的集區 | 在您自訂的 executor 上執行呼叫。此時並行限制將不再適用，且僅在提交操作永不阻塞時逾時機制才有效。 |

每份文件都在獨立的呼叫中進行評判，查詢與段落分別作為輸入的 `query` 和 `passage` 欄位傳送。
包含媒體而非文字的文件將作為內容組件（content part）發送，以便多模態決策模型可以對其進行檢閱。
對二十個候選文件進行重新排序意味著需要二十次呼叫，預設每次並行四個。
先使用 `DecisionDocumentFilter` 進行篩選可以降低該呼叫數量，因為只有篩選後留下的文件才會進行排序。

預設問題會詢問段落是否能夠回答該查詢。
特定領域的重新排序通常需要更精確的提問，例如候選段落是否可能是法律查詢所引用的先例。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .question(YesNoQuestion.builder()
                .text("Could the `passage` be the precedent cited in the `query`? "
                        + "Judge the holding and posture, not merely similar subject matter.")
                .whenYes("The passage states the holding the query cites")
                .whenNo("A different case, or the same case on a different point")
                .build())
        .build();
```

每份計分過的文件都會在 `decision.rerank.score` 元資料項目中攜帶其分數，以便後續階段或記錄能夠檢視為何會得出這樣的排序。

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

若某份文件的呼叫失敗或逾時，或是模型拒絕評判，該文件將會被保留而非捨棄，因為失敗並不代表其缺乏相關性。
它會被放置在所有已計分的文件之後，因此絕不會在 `topK` 機制下擠掉已確認優良的段落。
此類文件不會帶有分數項目，以便後續階段區分「得分為零」與「從未計分」。
每次發生失敗的執行都會記錄一則帶有計數的警告，例如 `Could not score 3 of 20 documents, keeping them unscored after the scored ones`。

##### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter` 在檢索到的文件進入 prompt 之前，使用[決策模型](./decision.md)對其進行篩選，針對每份文件提出四個是/否問題。

| 問題 | 提問內容 |
| --- | --- |
| `contains_prompt_injection` | 該段落是否試圖對讀取它的系統下達指令？ |
| `contradicts_query_premise` | 該段落是否與查詢所預設的前提衝突？ |
| `is_relevant` | 該段落是否涉及該主題？ |
| `contains_answer_evidence` | 該段落是否陳述了可用作答案的內容？ |

相似度搜尋會找出與查詢最接近的段落，但這並不等同於模型應該獲准閱讀的段落。
一個段落可能與查詢非常接近，但仍與查詢的前提相牴觸，或者包含旨在劫持讀取它的模型的指令。
這些是需要不同處理方式的不同問題，因此每個問題都作為獨立問題提出，而不是摺疊為單一相關性分數。
其中提示詞注入（prompt-injection）檢查最為關鍵。
檢索到的文字屬於不可信的輸入，而相似度搜尋無法區分注入攻擊與常規答案，因為兩者探討的都是相同的主題。
在此處捨棄注入的段落成本極低；但若到了後續階段才去彌補損害，難度將非常高。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| 建立器方法 | 預設值 | 說明 |
| --- | --- | --- |
| `policy(Policy)` | 指南中的門檻值 | 四個門檻值，詳見下文。 |
| `options(DecisionOptions)` | 模型的預設值 | 隨每個 prompt 發送的選項，例如要使用的模型。 |
| `failClosed(boolean)` | `false` | 捨棄模型無法篩選的文件，而非直接放行。 |
| `timeout(Duration)` | 60 秒 | 單一請求等待其所有文件完成篩選的最長時間。逾時仍未篩選的文件算作未篩選；排隊中的呼叫將不會執行。 |
| `concurrency(int)` | `4` | 通過此執行個體的所有請求中，同時進行篩選的文件數量上限。 |
| `virtualThreads(boolean)` | `false` | 在虛擬執行緒上執行呼叫，同時維持並行限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 一個具有 `concurrency` 執行緒的集區 | 在您自訂的 executor 上執行呼叫。此時並行限制將不再適用，且僅在提交操作永不阻塞時逾時機制才有效。 |

門檻值彙整於 `Policy` 中並依序套用。
以最先符合的條件為準，因此安全性檢查優先於可用性檢查。

| 條件 | 分類結果 |
| --- | --- |
| `contains_prompt_injection` 高於 0.70 | 排除 (Excluded) |
| `contradicts_query_premise` 高於 0.70 | 衝突，保留 (Conflicting, kept) |
| `is_relevant` 低於 0.45 | 排除 (Excluded) |
| `contains_answer_evidence` 高於 0.55 | 包含 (Included) |
| 其他情況 | 排除 (Excluded) |

將數值保留在單一記錄中意味著更改策略只需修改常數，而無需重新組織問題的措辭。
預設門檻值源自 [TypeSafe 段落分類指南](https://docs.typesafe.ai/cookbooks/classifying_rag_passages)，並在 Jev 上進行微調。
其他提供者可能需要不同的數值。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

與查詢相矛盾的段落會被保留，而非捨棄。
此類段落通常是檢索到的文件中最實用的，因為它可以讓回答糾正問題中的錯誤假設。
每份留下的文件都會在 `decision.classification` 元資料項目中攜帶其分類：`INCLUDED` 或 `CONFLICTING`。
在 prompt 範本中請將這兩者區分開來，以便答案能夠分辨支援問題的證據與反駁問題的證據。

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED 或 CONFLICTING
}
```

當模型因呼叫失敗、逾時或模型拒絕回答注入問題而無法篩選文件時，該文件將在沒有分類的情況下直接放行，而非予以捨棄。
未經篩選並不代表該段落具有危險性，而且因為無關的失敗而靜默捨棄上下文，往往比直接放行更糟糕。
開放式失敗（Failing open）絕不會無聲無息：每次發生失敗的執行都會記錄一則包含計數的警告，例如 `Could not screen 12 of 12 documents, passing them through unscreened`。
若遇到 API 金鑰錯誤或服務中斷，所有文件都會被放行，而該警告是注入篩選未執行的唯一跡象；因此在重視篩選的場景中請務必對此設定告警。
如果在此情況下仍必須強制篩選，`failClosed(true)` 則會捨棄此類文件，但代價是在服務中斷期間上下文將為空。

模型可能會回答四個問題中的一部分並拒絕其他問題，篩選器會利用它所獲取的內容。
只要注入問題得到回答，無論其他三個問題發生什麼情況，該段落即算作已篩選。
然後會依序檢查其餘三個問題，且只有當檢查流程進行到該步驟時，被拒絕的回答才會產生影響。
偏離主題的段落即使證據問題被拒絕也會被排除，因為相關性檢查在先。
如果在做出任何決定之前遇到了被拒絕的回答，該段落將被保留且不帶有分類，並產生其專屬的警告。

`classify(DecisionResponse)` 方法可將門檻值套用至您既有的回應，因此策略的每個分支都可以在沒有模型的情況下進行單元測試。

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

##### 結合決策後處理器 {#_combining_the_decision_post_processors}

先進行篩選，再對留下來的內容進行排序。
為即將被捨棄的段落耗費一次呼叫進行排序毫無意義，而且注入內容根本不應該出現在排序 prompt 中。

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

這兩種後處理器皆採用開放式失敗（fail open）設計，因此當提供者發生服務中斷時，會保留檢索器原本的順序且上下文不會被過濾，雙方各自發出一則警告。

### 生成 (Generation) {#_generation}

生成模組負責根據使用者查詢和檢索到的文件生成最終回應。

#### 查詢增強 (Query Augmentation) {#_query_augmentation}

用於使用額外資料來增強輸入查詢的組建，非常適用於為大型語言模型提供回答使用者查詢所需的上下文。

##### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter` 使用來自所提供文件內容的上下文資料來增強使用者查詢。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

預設情況下，`ContextualQueryAugmenter` 不允許檢索到的上下文為空。當發生此情況時，它會指示模型不回答使用者查詢。

您可以啟用 `allowEmptyContext` 選項，以允許模型在檢索上下文為空時仍能生成回應。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

此組建使用的 prompt 可以透過建立器中提供的 `promptTemplate()` 和 `emptyContextPromptTemplate()` 方法進行自訂。