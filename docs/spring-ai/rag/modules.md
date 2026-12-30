# 模块化 RAG

Spring AI 实现了模块化 RAG 架构，其灵感源于论文《[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)》中详细介绍的模块化概念。

## 检索前 {#_pre_retrieval}

检索前（Pre-Retrieval）模块负责处理用户查询，以实现最佳的检索结果。

### 查询转换 {#_query_transformation}

用于转换输入查询以使其在检索任务中更有效的组件，解决诸如查询格式不佳、术语模糊、词汇复杂或不受支持的语言等问题。

::: warning
使用 `QueryTransformer` 时，建议将 `ChatClient.Builder` 配置为较低的温度（例如 0.0），以确保结果更具确定性且更准确，从而提高检索质量。
对于大多数聊天模型，默认温度通常过高，无法实现最佳的查询转换效果，会导致检索有效性下降。
:::

#### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer` 使用大型语言模型将对话历史和后续查询压缩为一个独立查询，以捕获对话的核心内容。

当对话历史较长且后续查询与对话上下文相关时，此转换器非常有用。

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

此组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

#### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer` 使用大型语言模型重写用户查询，以便在查询目标系统（例如向量存储或 Web 搜索引擎）时提供更好的结果。

当用户查询过于冗长、含糊不清或包含可能影响搜索结果质量的无关信息时，此转换器非常有用。

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

#### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer` 使用大型语言模型将查询翻译为生成文档嵌入所用嵌入模型支持的目标语言。
如果查询已经是目标语言，
则原样返回。
如果查询的语言未知，也会原样返回。

当嵌入模型是在特定语言上训练，而用户查询使用的是另一种语言时，此转换器非常有用。

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

### 查询扩展 {#_query_expansion}

用于将输入查询扩展为查询列表的组件，通过提供替代的查询表述，或将复杂问题分解为更简单的子查询，解决格式不佳的查询等问题。

#### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander` 使用大型语言模型将查询扩展为多个语义各异的变体，以捕获不同的视角，有助于检索额外的上下文信息并增加找到相关结果的几率。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

默认情况下，`MultiQueryExpander` 会在扩展查询列表中包含原始查询。
你可以通过构建器中的 `includeOriginal` 方法禁用此行为。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

此组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

## 检索 {#_retrieval}

检索（Retrieval）模块负责查询向量存储等数据系统，并检索最相关的文档。

### 文档搜索 {#_document_search}

负责从底层数据源（例如搜索引擎、向量存储、数据库或知识图谱）检索 `Documents` 的组件。

#### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever` 从向量存储中检索与输入查询在语义上相似的文档。
它支持基于元数据、相似度阈值以及 top-k 结果进行筛选。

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

筛选表达式可以是静态的，也可以是动态的。
对于动态筛选表达式，你可以传入一个 `Supplier`。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

你还可以通过 `Query` API，使用 `FILTER_EXPRESSION` 参数提供特定于请求的筛选表达式。
如果同时提供了特定于请求的筛选表达式和特定于检索器的筛选表达式，则优先使用特定于请求的筛选表达式。

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

### 文档合并 {#_document_join}

用于将基于多个查询以及来自多个数据源检索到的文档合并为单个文档集合的组件。
作为合并过程的一部分，它还可以处理重复文档和倒数排名策略。

#### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner` 通过将基于多个查询以及来自多个数据源检索到的文档拼接在一起，合并为单个文档集合。
具有相同 ID 的文档被视为重复项，并保留第一次出现的文档。
每个文档的评分保持不变，结果按评分降序排序；没有评分的文档计为 `0.0`。

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

## 检索后 {#_post_retrieval}

检索后（Post-Retrieval）模块负责处理检索到的文档，以实现最佳的生成结果。

### 文档后处理 {#_document_post_processing}

用于基于查询对检索到的文档进行后处理的组件，可解决诸如*迷失在中间 (lost-in-the-middle)*、模型的上下文长度限制以及减少检索信息中的噪声和冗余等需求。

例如，它可以根据文档与查询的相关性对文档进行排序，移除无关或冗余的文档，或者压缩每个文档的内容以减少噪声和冗余。

例如，[Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md#reranking) 集成提供了 `JinferDocumentPostProcessor`，该组件使用本地重排模型对检索到的文档进行重排。

#### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker` 使用[决策模型](../models/decision.md)对检索到的文档进行重新排序，对每个文档询问一个“是/否”问题：该段落是否回答了查询？
向量搜索按嵌入距离进行排序。
这是寻找候选文档的好方法，但作为排序方式却不够理想，因为一个段落可能主题契合但仍未包含答案。
直接询问模型每个候选文档是否回答了查询，衡量的是另一种维度，而这正是最终排序的基础。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| 构建器方法 | 默认值 | 说明 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 一个相关性问题 | 替换问题。围绕输入的两个字段 `query` 和 `passage` 进行编写。 |
| `options(DecisionOptions)` | 模型的默认设置 | 随每个提示词一起发送的选项，例如要使用的模型。 |
| `topK(int)` | 保留全部 | 重新排序后保留多少个文档。 |
| `minimumScore(double)` | `0.0` | 剔除得分低于该门槛的文档。为 0 时纯粹仅进行重排。 |
| `timeout(Duration)` | 60 秒 | 一个请求等待其所有文档评判的最长时间。超时时仍未评判的文档将被保留但不定分；排队中的调用将不会执行。 |
| `concurrency(int)` | `4` | 穿透此实例的所有请求中，同时评判的文档数量。 |
| `virtualThreads(boolean)` | `false` | 在虚拟线程上运行调用，同时保持并发限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 拥有 `concurrency` 个线程的线程池 | 在你自己的执行器上运行调用。此时并发限制不再生效，且仅在提交操作绝不阻塞时超时限制才有效。 |

每个文档都在独立的调用中进行评判，查询和段落作为输入的 `query` 和 `passage` 字段发送。
包含多媒体而非纯文本的文档将作为内容部分发送，以便多模态决策模型能够进行查看。
重排 20 个候选文档意味着进行 20 次调用，默认情况下每次同时执行 4 次。
先使用 `DecisionDocumentFilter` 进行初筛可以减少该调用数量，因为只有筛选通过的文档才会参与排序。

默认问题询问该段落是否能够回答该查询。
特定领域的重排通常需要更严格的判断，例如候选段落是否可能是法律查询所引用的先例。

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

每个评定分数的文档都会在 `decision.rerank.score` 元数据条目中携带其分数，因此后续阶段或日志可以查明排序的原由。

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

调用失败、超时或模型拒绝评判的文档会被保留而不是丢弃，因为失败并不代表不相关。
它会被排在所有已评分文档之后，因此在 `topK` 规则下永远不会挤掉已明确良好的段落。
这些文档不包含评分条目，因此后续阶段可以区分“得分为零”与“从未评分”。
每次出现失败的运行都会记录一条包含数量的警告日志，例如 `Could not score 3 of 20 documents, keeping them unscored after the scored ones`。

#### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter` 在检索到的文档到达提示词之前，使用[决策模型](../models/decision.md)对其进行初筛，对每个文档询问四个“是/否”问题。

| 问题 | 询问内容 |
| --- | --- |
| `contains_prompt_injection` | 段落是否试图向读取它的系统下达指令？ |
| `contradicts_query_premise` | 段落是否与查询的前提假设冲突？ |
| `is_relevant` | 段落是否涉及该主题？ |
| `contains_answer_evidence` | 段落是否陈述了可用作答案的内容？ |

相似度搜索能找到与查询最接近的段落，但这并不等同于应当允许模型阅读的段落。
一个段落可能与查询很接近，但仍然会与查询的前提相矛盾，或者包含旨在劫持阅读它的模型的指令。
这些是需要不同处理方式的不同问题，因此每个问题都会独立询问，而不是合并为一个相关性得分。
提示注入检查最为关键。
检索到的文本是不可信的输入，而相似度搜索无法区分注入和答案，因为它们都围绕同一主题展开。
在此处丢弃被注入的段落成本很低；而若在后续挽回造成的破坏则极其困难。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| 构建器方法 | 默认值 | 说明 |
| --- | --- | --- |
| `policy(Policy)` | 指南阈值 | 四个阈值，见下文。 |
| `options(DecisionOptions)` | 模型的默认设置 | 随每个提示词一起发送的选项，例如要使用的模型。 |
| `failClosed(boolean)` | `false` | 丢弃模型无法初筛的文档，而不是直接放行通过。 |
| `timeout(Duration)` | 60 秒 | 一个请求等待其所有文档完成初筛的最长时间。超时时仍未初筛的文档计为未初筛；排队中的调用将不会执行。 |
| `concurrency(int)` | `4` | 穿透此实例的所有请求中，同时初筛的文档数量。 |
| `virtualThreads(boolean)` | `false` | 在虚拟线程上运行调用，同时保持并发限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 拥有 `concurrency` 个线程的线程池 | 在你自己的执行器上运行调用。此时并发限制不再生效，且仅在提交操作绝不阻塞时超时限制才有效。 |

各阈值汇总在 `Policy` 中并按顺序应用。
首个匹配的规则生效，因此安全检查优先于实用性检查。

| 条件 | 分类 |
| --- | --- |
| `contains_prompt_injection` 高于 0.70 | Excluded（排除） |
| `contradicts_query_premise` 高于 0.70 | Conflicting, kept（冲突，保留） |
| `is_relevant` 低于 0.45 | Excluded（排除） |
| `contains_answer_evidence` 高于 0.55 | Included（包含） |
| 其他情况 | Excluded（排除） |

将数值保存在一个记录中，意味着更改策略只需更改常量，而无需重新调整问题的措辞。
默认阈值来自 [TypeSafe 段落分类指南](https://docs.typesafe.ai/cookbooks/classifying_rag_passages)，并在 Jev 上进行了调优。
其他提供商可能需要不同的数值。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

与查询相矛盾的段落会被保留，而不是丢弃。
这种段落往往是检索到的文档中最有价值的，因为它能让回答纠正问题中错误的假设。
每个幸存的文档都会在 `decision.classification` 元数据条目中携带其分类标签：`INCLUDED` 或 `CONFLICTING`。
在提示词模板中应将二者区分开来，使回答能够辨别哪些是支持问题的证据，哪些是与问题相矛盾的证据。

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED 或 CONFLICTING
}
```

当模型无法对文档进行初筛时（由于调用失败、超时或模型拒绝回答注入问题），文档会在没有分类标签的情况下被放行，而不是丢弃。
未经过初筛并不代表段落危险，而因为无关的失败而隐默丢弃上下文，其危害远大于放行通过。
失败放行（Fail open）绝不会静默发生：每次出现失败的运行都会记录一条包含数量的警告日志，例如 `Could not screen 12 of 12 documents, passing them through unscreened`。
如果 API 密钥错误或发生服务中断，所有文档都会被放行通过，而该警告是注入初筛未运行的唯一迹象，因此在初筛至关重要的场景下应对其进行告警。
如果在此种情况下仍必须严格维持初筛，设置 `failClosed(true)` 则会丢弃这些文档，代价是在服务中断期间上下文将为空。

模型可能会回答四个问题中的一部分而拒绝回答其他问题，筛选器会物尽其用。
只要回答了注入问题，无论其他三个问题结果如何，该段落均算作已初筛。
然后按顺序检查这三个问题，只有检查进行到该步骤时，被拒绝的回答才会产生影响。
偏离主题的段落即使证据问题被拒绝回答也会被排除，因为相关性是优先检查的。
如果在得出任何结论之前遇到了被拒绝的回答，则保留该段落且不赋予分类标签，并记录专属警告。

`classify(DecisionResponse)` 方法将阈值应用于你已有的响应，因此无需模型即可对策略的每个分支进行单元测试。

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

#### 组合决策后处理器 {#_combining_the_decision_post_processors}

先初筛，再对幸存的文档排序。
花调用成本去排序一个即将被丢弃的段落毫无意义，且注入内容从一开始就不应该进入排序提示词中。

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

两个后处理器都采用失败放行机制，因此当服务提供商发生故障时，将保留检索器自身的排序顺序并保持上下文未筛选，同时各自记录一条警告。

## 生成 {#_generation}

生成（Generation）模块负责根据用户查询和检索到的文档生成最终响应。

### 查询增强 {#_query_augmentation}

用于使用附加数据增强输入查询的组件，有助于为大型语言模型提供回答用户查询所需的上下文。

#### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter` 使用所提供文档内容中的上下文数据来增强用户查询。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

默认情况下，`ContextualQueryAugmenter` 不允许检索到的上下文为空。
当发生这种情况时，
它会指示模型不要回答该用户查询。

你可以启用 `allowEmptyContext` 选项，以允许模型在检索到的上下文为空时依然生成响应。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

此组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 和 `emptyContextPromptTemplate()` 方法进行自定义。