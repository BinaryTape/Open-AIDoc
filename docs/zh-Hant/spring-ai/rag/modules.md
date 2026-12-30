# Modular RAG

Spring AI 實作了 Modular RAG 架構，其靈感源自論文
「[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)」中詳述的模組化概念。

## 檢索前（Pre-Retrieval） {#_pre_retrieval}

檢索前模組負責處理使用者查詢，以達到最佳的檢索結果。

### 查詢轉換（Query Transformation） {#_query_transformation}

此組件用於轉換輸入查詢，使其更有效地用於檢索任務，解決諸如格式不良的查詢、模稜兩可的詞彙、複雜詞彙或不支援的語言等挑戰。

::: warning
使用 `QueryTransformer` 時，建議將 `ChatClient.Builder` 設定為較低的 temperature（例如 0.0），以確保獲得更具確定性且準確的結果，進而提升檢索品質。
大多數聊天模型的預設 temperature 通常過高，不利於最佳的查詢轉換，會導致檢索效果降低。
:::

#### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer` 使用大型語言模型將對話歷程記錄和後續查詢壓縮為一個能擷取對話精髓的獨立查詢。

當對話歷程記錄很長且後續查詢與對話上下文相關時，此轉換器非常有用。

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

此組件所使用的提示詞可透過 builder 中提供的 `promptTemplate()` 方法進行自訂。

#### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer` 使用大型語言模型來重寫使用者查詢，以便在查詢向量存放庫或網路搜尋引擎等目標系統時提供更好的結果。

當使用者查詢冗長、模稜兩可或包含可能影響搜尋結果品質的無關資訊時，此轉換器非常有用。

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此組件所使用的提示詞可透過 builder 中提供的 `promptTemplate()` 方法進行自訂。

#### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer` 使用大型語言模型將查詢翻譯為用於產生文件嵌入（embedding）的模型所支援的目標語言。
如果查詢已經是目標語言，則保持原樣傳回。
如果查詢的語言未知，也會保持原樣傳回。

當嵌入模型是針對特定語言進行訓練，而使用者查詢使用的是不同語言時，此轉換器非常有用。

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此組件所使用的提示詞可透過 builder 中提供的 `promptTemplate()` 方法進行自訂。

### 查詢擴展（Query Expansion） {#_query_expansion}

此組件用於將輸入查詢擴展為查詢清單，透過提供替代的查詢表達方式，或將複雜問題分解為更簡單的子查詢，來應對諸如格式不良的查詢等挑戰。

#### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander` 使用大型語言模型將查詢擴展為多個語意多樣的變體，以擷取不同的視角，這有助於檢索額外的上下文資訊並增加找到相關結果的機會。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

預設情況下，`MultiQueryExpander` 會將原始查詢包含在擴展查詢清單中。
你可以透過 builder 中的 `includeOriginal` 方法停用此行為。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

此組件所使用的提示詞可透過 builder 中提供的 `promptTemplate()` 方法進行自訂。

## 檢索（Retrieval） {#_retrieval}

檢索模組負責查詢向量存放庫等資料系統並擷取最相關的文件。

### 文件搜尋（Document Search） {#_document_search}

負責從底層資料來源（如搜尋引擎、向量存放庫、資料庫或知識圖譜）擷取 `Documents` 的組件。

#### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever` 從向量存放庫中擷取與輸入查詢語意相似的文件。
它支援基於元資料、相似度閾值和 Top-K 結果的篩選。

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

篩選運算式可以是靜態的也可以是動態的。
對於動態篩選運算式，你可以傳入一個 `Supplier`。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

你也可以透過 `Query` API 使用 `FILTER_EXPRESSION` 參數提供特定於請求的篩選運算式。
如果同時提供了特定於請求和特定於 retriever 的篩選運算式，則以特定於請求的篩選運算式為準。

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

### 文件合併（Document Join） {#_document_join}

此組件用於將基於多個查詢以及從多個資料來源擷取的文件合併為單一文件集合。
作為合併過程的一部分，它還可以處理重複文件和交互排序（reciprocal ranking）策略。

#### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner` 透過將基於多個查詢以及從多個資料來源擷取的文件串接，合併為單一文件集合。
具有相同 ID 的文件會被視為重複項，並保留第一次出現的文件。
每份文件的評分保持不變，結果按評分降冪排序；沒有評分的文件視為 `0.0`。

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

## 檢索後（Post-Retrieval） {#_post_retrieval}

檢索後模組負責處理擷取到的文件，以實現最佳的生成結果。

### 文件後處理（Document Post-Processing） {#_document_post_processing}

此組件用於根據查詢對擷取到的文件進行後處理，解決諸如*迷失在中間（lost-in-the-middle）*、模型的上下文長度限制，以及減少擷取資訊中的噪聲和冗餘等挑戰。

例如，它可以根據文件與查詢的關聯性對文件進行排序、移除不相關或冗餘的文件，或者壓縮每份文件的內容以減少噪聲和冗餘。

例如，[Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md#reranking) 整合提供了 `JinferDocumentPostProcessor`，它使用本機重排模型對擷取的文件重新排序。

#### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker` 使用[決策模型（decision model）](../models/decision.md)對擷取到的文件重新排序，對每份文件詢問一個「是/否」問題：該段落是否回答了查詢？
向量搜尋是按嵌入距離進行排序。
這是尋找候選段落的好方法，但卻不是排序它們的好方法，因為一個段落可能涉及正確的主題，但仍不包含答案。
直接詢問模型每個候選段落是否回答了查詢，衡量的是另一回事，而這正是最終排序的依據。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| Builder 方法 | 預設 | 描述 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 關聯性問題 | 替換問題。針對輸入的兩個欄位 `query` 和 `passage` 撰寫問題。 |
| `options(DecisionOptions)` | 模型的預設值 | 隨每個提示詞發送的選項，例如要使用的模型。 |
| `topK(int)` | 全部保留 | 重新排序後要保留多少份文件。 |
| `minimumScore(double)` | `0.0` | 捨棄評分低於門檻的文件。為零時純粹是重新排序。 |
| `timeout(Duration)` | 60 秒 | 單一請求等待其所有文件完成評判的時間。逾時時仍未評判的文件將保留且不予評分；排隊中的呼叫不會執行。 |
| `concurrency(int)` | `4` | 通過此執行個體的所有請求中，一次可以同時評判多少份文件。 |
| `virtualThreads(boolean)` | `false` | 在虛擬執行緒上執行呼叫，並保持並行限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 包含 `concurrency` 個執行緒的執行緒集區 | 在你自己的 executor 上執行呼叫。此時並行限制不再適用，且僅在提交永不阻塞時逾時才會生效。 |

每份文件都在其單獨的呼叫中進行評判，查詢和段落將作為輸入的 `query` 和 `passage` 欄位發送。
包含媒體而非文字的文件會作為內容部分發送，以便多模態決策模型可以檢視它。
對二十個候選項目重新排序意味著進行二十次呼叫，預設情況下一次四次。
先使用 `DecisionDocumentFilter` 進行篩選可以降低該數量，因為只有留下來的項目才會進行排序。

預設問題詢問段落是否可以回答查詢。
領域特定的重新排序通常需要更精確的條件，例如候選段落是否可能是法律查詢所引用的先例。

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

每份已評分的文件都會在 `decision.rerank.score` 元資料項目中包含其評分，以便後續階段或日誌可以查看為何產生這種排序結果。

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

呼叫失敗、逾時或模型拒絕評判的文件會被保留而不是被捨棄，因為失敗並不代表無關。
它會被放置在所有已評分文件的後面，因此它絕不會在 `topK` 下將已知良好的段落擠出。
此類文件不包含評分項目，因此後續階段可以區分「評分為零」與「從未評分」。
每次出現失敗的執行都會記錄一則帶有計數的警告，例如 `Could not score 3 of 20 documents, keeping them unscored after the scored ones`。

#### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter` 在擷取到的文件到達提示詞之前，使用[決策模型（decision model）](../models/decision.md)對其進行篩選，對每份文件詢問四個「是/否」問題。

| 問題 | 詢問內容 |
| --- | --- |
| `contains_prompt_injection` | 該段落是否試圖指示讀取它的系統？ |
| `contradicts_query_premise` | 該段落是否與查詢所假設的前提衝突？ |
| `is_relevant` | 該段落是否涉及該主題？ |
| `contains_answer_evidence` | 該段落是否陳述了可用作答案的內容？ |

相似度搜尋會找到與查詢最接近的段落，但這並不等同於應該允許模型讀取的段落。
一個段落可能與查詢很接近，但仍與查詢所假設的前提相矛盾，或者包含旨在劫持讀取該段落之模型的指令。
這些是需要不同處理的不同問題，因此每個問題都是作為獨立的問題提出，而不是合併為單一關聯性評分。
提示詞注入（prompt-injection）檢查最為關鍵。
擷取的文字是不可信的輸入，而相似度搜尋無法區分注入與答案，因為兩者都涉及相同的主題。
在此處捨棄注入的段落成本很低；日後要挽回損失則極其困難。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| Builder 方法 | 預設 | 描述 |
| --- | --- | --- |
| `policy(Policy)` | 指南閾值 | 四個閾值，見下文。 |
| `options(DecisionOptions)` | 模型的預設值 | 隨每個提示詞發送的選項，例如要使用的模型。 |
| `failClosed(boolean)` | `false` | 捨棄模型無法篩選的文件，而不是讓它們通過。 |
| `timeout(Duration)` | 60 秒 | 單一請求等待其所有文件完成篩選的時間。逾時時仍未篩選的文件視為未篩選；排隊中的呼叫不會執行。 |
| `concurrency(int)` | `4` | 通過此執行個體的所有請求中，一次可以同時篩選多少份文件。 |
| `virtualThreads(boolean)` | `false` | 在虛擬執行緒上執行呼叫，並保持並行限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 包含 `concurrency` 個執行緒的執行緒集區 | 在你自己的 executor 上執行呼叫。此時並行限制不再適用，且僅在提交永不阻塞時逾時才會生效。 |

這些閾值收集在 `Policy` 中並按順序套用。
首個符合者勝出，因此安全檢查優先於實用性檢查。

| 條件 | 分類 |
| --- | --- |
| `contains_prompt_injection` 高於 0.70 | Excluded（排除） |
| `contradicts_query_premise` 高於 0.70 | Conflicting, kept（衝突，保留） |
| `is_relevant` 低於 0.45 | Excluded（排除） |
| `contains_answer_evidence` 高於 0.55 | Included（包含） |
| 其他情況 | Excluded（排除） |

將這些數字保留在單一記錄中意味著變更策略只需變更常數，而無需重新調整問題的措辭。
預設閾值來自 [TypeSafe passage-classification 指南](https://docs.typesafe.ai/cookbooks/classifying_rag_passages)，並在 Jev 上進行了微調。
其他提供者可能需要不同的數值。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

與查詢相矛盾的段落會被保留，而不是捨棄。
這樣的段落通常是擷取到的段落中最有用的一個，因為它能讓答案修正問題中的錯誤假設。
每份留下來的文件都會在 `decision.classification` 元資料項目中帶有其分類：`INCLUDED` 或 `CONFLICTING`。
在提示詞範本中應將這兩者分開，以便答案能夠區分支援問題的證據與矛盾的證據。

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED 或 CONFLICTING
}
```

當模型無法篩選文件時（由於呼叫失敗、逾時或模型拒絕回答注入問題），該文件會不帶分類直接通過，而不是被捨棄。
未經篩選並不代表段落有危險，而因為不相關的失敗而無聲無息地捨棄上下文，比讓它通過更糟。
故障開啟（fail open）絕不是無聲的：每次出現失敗的執行都會記錄一則帶有計數的警告，例如 `Could not screen 12 of 12 documents, passing them through unscreened`。
若 API 金鑰錯誤或發生服務中斷，每份文件都會直接通過，而該警告是注入篩選未執行的唯一跡象，因此在篩選要求嚴格的場合應對此設置警報。
如果即使在那種情況下也必須保持篩選，`failClosed(true)` 則會捨棄此類文件，代價是在服務中斷期間上下文會為空。

模型可能會回答四個問題中的一部分而拒絕其他問題，篩選器會利用它收到的內容。
只要注入問題得到回答，無論其他三個問題發生了什麼，該段落都被算作已篩選。
然後按順序檢查這三個問題，被拒絕的答案只有在檢查進行到該步驟時才會有影響。
即使證據問題被拒絕，離題的段落也會被排除，因為關聯性是優先檢查的。
如果在做出任何決定之前遇到被拒絕的答案，該段落將不帶分類被保留，並伴隨其自身的警告。

`classify(DecisionResponse)` 方法將閾值套用至你已擁有的回應，因此策略的每個分支都可以在沒有模型的情況下進行單元測試。

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

#### 合併決策後處理器（Combining the Decision Post-Processors） {#_combining_the_decision_post_processors}

先篩選，然後對留下來的內容進行排序。
花費一次呼叫去排序即將被捨棄的段落毫無意義，而且注入內容根本不應該到達排序提示詞中。

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

這兩個後處理器都採用故障開啟（fail open），因此提供者服務中斷時會保留檢索器本身的順序，並且上下文保持未經篩選的狀態，每個後處理器都會發出一則警告。

## 生成（Generation） {#_generation}

生成模組負責根據使用者查詢和擷取的文件生成最終回應。

### 查詢擴增（Query Augmentation） {#_query_augmentation}

此組件用於使用額外資料擴增輸入查詢，有助於為大型語言模型提供回答使用者查詢所需的上下文。

#### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter` 使用來自所提供文件內容的上下文資料來擴增使用者查詢。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

預設情況下，`ContextualQueryAugmenter` 不允許擷取到的上下文為空。
當發生這種情況時，它會指示模型不要回答使用者查詢。

你可以啟用 `allowEmptyContext` 選項，以允許模型即使在擷取的上下文為空時也能生成回應。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

此組件所使用的提示詞可透過 builder 中提供的 `promptTemplate()` 和 `emptyContextPromptTemplate()` 方法進行自訂。