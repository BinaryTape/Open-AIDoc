# 检索增强生成 (Retrieval Augmented Generation)

检索增强生成（Retrieval Augmented Generation，简称 RAG）是一种实用技术，可用于克服大型语言模型在处理长篇内容、事实准确性和上下文感知方面的局限性。

Spring AI 通过提供模块化架构来支持 RAG，使您既可以自行构建自定义 RAG 流程，也可以使用 `Advisor` API 开箱即用的 RAG 流程。

::: info
在[概念](../concepts.md#concept-rag)部分详细了解检索增强生成。
:::

## Advisors {#_advisors}

Spring AI 通过 `Advisor` API 为常见的 RAG 流程提供开箱即用的支持。

要使用 `QuestionAnswerAdvisor` 或 `VectorStoreChatMemoryAdvisor`，您需要将 `spring-ai-vector-store-advisor` 依赖项添加到您的项目中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

向量数据库存储了 AI 模型未知的数据。当用户问题发送给 AI 模型时，`QuestionAnswerAdvisor` 会在向量数据库中查询与该用户问题相关的文档。

来自向量数据库的响应会被追加到用户文本中，为 AI 模型生成响应提供上下文。

假设您已经将数据加载到 `VectorStore` 中，您可以通过向 `ChatClient` 提供 `QuestionAnswerAdvisor` 实例来执行检索增强生成（RAG）。

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

在此示例中，`QuestionAnswerAdvisor` 将在向量数据库中的所有文档上执行相似度搜索。为了限制检索的文档类型，`SearchRequest` 接受一个类似 SQL 的过滤表达式，该表达式在所有 `VectorStore` 实现之间具有可移植性。

该过滤表达式可以在创建 `QuestionAnswerAdvisor` 时配置，从而始终应用于所有 `ChatClient` 请求；也可以在运行时针对每个请求分别提供。

以下是创建阈值为 `0.8` 并返回前 `6` 个结果的 `QuestionAnswerAdvisor` 实例的方法：

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 动态过滤表达式 {#_dynamic_filter_expressions}

在运行时使用 `FILTER_EXPRESSION` Advisor 上下文参数更新 `SearchRequest` 过滤表达式：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().build())
        .build())
    .build();

// Update filter expression at runtime
String content = this.chatClient.prompt()
    .user("Please answer my question XYZ")
    .advisors(a -> a.param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "type == 'Spring'"))
    .call()
    .content();
```

`FILTER_EXPRESSION` 参数允许您根据提供的表达式动态过滤搜索结果。

#### 自定义模板 {#_custom_template}

`QuestionAnswerAdvisor` 使用默认模板通过检索到的文档来增强用户问题。您可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义此行为。

::: info
此处提供的 `PromptTemplate` 用于自定义 Advisor 如何将检索到的上下文与用户查询合并。这与在 `ChatClient` 本身配置 `TemplateRenderer`（使用 `.templateRenderer()`）不同，后者会影响在 Advisor 运行**之前**初始用户/系统提示词内容的渲染。有关客户端级别模板渲染的更多详细信息，请参阅 [ChatClient Prompt 模板](./chatclient.md#_prompt_templates)。
:::

自定义的 `PromptTemplate` 可以使用任何 `TemplateRenderer` 实现（默认情况下，它使用基于 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StPromptTemplate`）。核心要求是模板必须包含以下两个占位符：

- 用于接收用户问题的 `query` 占位符。
- 用于接收检索到的上下文的 `question_answer_context` 占位符。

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
`QuestionAnswerAdvisor.Builder.userTextAdvise()` 方法已被弃用，推荐使用 `.promptTemplate()` 以实现更灵活的自定义。
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AI 包含一个 [RAG 模块库](./retrieval-augmented-generation.md#modules)，可用于构建您自己的 RAG 流程。
`RetrievalAugmentationAdvisor` 是一个 `Advisor`，基于模块化架构为最常见的 RAG 流程提供开箱即用的实现。

要使用 `RetrievalAugmentationAdvisor`，您需要将 `spring-ai-rag` 依赖项添加到您的项目中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-rag</artifactId>
</dependency>
```

#### 顺序 RAG 流程 {#_sequential_rag_flows}

##### 朴素 RAG {#_naive_rag}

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

默认情况下，`RetrievalAugmentationAdvisor` 不允许检索到的上下文为空。当出现空上下文时，它会指示模型不要回答用户的查询。您可以按如下方式允许空上下文：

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

`VectorStoreDocumentRetriever` 接受一个 `FilterExpression`，用于根据元数据过滤搜索结果。
您可以在实例化 `VectorStoreDocumentRetriever` 时提供一个过滤表达式，也可以在运行时通过请求使用 `FILTER_EXPRESSION` Advisor 上下文参数提供。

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

有关更多信息，请参阅 [VectorStoreDocumentRetriever](./retrieval-augmented-generation.md#_vectorstoredocumentretriever)。

##### 高级 RAG {#_advanced_rag}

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

您还可以使用 `DocumentPostProcessor` API 在将检索到的文档传递给模型之前对其进行后处理。例如，您可以使用此类接口根据检索到的文档与查询的相关性对其执行重排序（re-ranking）、移除不相关或冗余的文档，或者压缩每个文档的内容以减少噪声和冗余。

## 模块 {#modules}

Spring AI 实现了一种模块化 RAG 架构，该架构受到论文《[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)》中详述的模块化概念的启发。

### 检索前 {#_pre_retrieval}

检索前（Pre-Retrieval）模块负责处理用户查询，以实现最佳的检索结果。

#### 查询转换 {#_query_transformation}

用于转换输入查询以使其更有效地用于检索任务的组件，解决了诸如格式不规范的查询、歧义词、复杂词汇或不受支持的语言等挑战。

::: warning
使用 `QueryTransformer` 时，建议将 `ChatClient.Builder` 配置为较低的温度（例如 0.0），以确保结果更具确定性和准确性，从而提高检索质量。对于大多数聊天模型，默认温度通常过高，无法达到最佳的查询转换效果，从而导致检索有效性降低。
:::

##### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer` 使用大型语言模型将对话历史和后续查询压缩为一个能够捕获对话精髓的独立查询。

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

该组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

##### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer` 使用大型语言模型重写用户查询，以便在查询目标系统（例如向量存储或 Web 搜索引擎）时提供更好的结果。

当用户查询过于冗长、含糊不清或包含可能影响搜索结果质量的不相关信息时，此转换器非常有用。

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

该组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

##### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer` 使用大型语言模型将查询翻译为用于生成文档嵌入的嵌入模型所支持的目标语言。如果查询已经是目标语言，则原样返回。如果查询的语言未知，也会原样返回。

当嵌入模型在特定语言上训练，而用户查询使用的是不同语言时，此转换器非常有用。

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

该组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

#### 查询扩展 {#_query_expansion}

用于将输入查询扩展为查询列表的组件，通过提供替代查询表述或将复杂问题分解为更简单的子查询，来解决格式不佳的查询等挑战。

##### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander` 使用大型语言模型将一个查询扩展为多个语义各异的变体，以捕获不同的视角，这有助于检索额外的上下文信息并增加找到相关结果的几率。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

默认情况下，`MultiQueryExpander` 会在扩展查询列表中包含原始查询。您可以通过构建器中的 `includeOriginal` 方法禁用此行为。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

该组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 方法进行自定义。

### 检索 {#_retrieval}

检索（Retrieval）模块负责查询向量存储等数据系统，并检索最相关的文档。

#### 文档搜索 {#_document_search}

负责从底层数据源（例如搜索引擎、向量存储、数据库或知识图谱）检索 `Documents` 的组件。

##### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever` 从向量存储中检索与输入查询在语义上相似的文档。它支持基于元数据、相似度阈值和 top-k 结果进行过滤。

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

过滤表达式可以是静态的，也可以是动态的。对于动态过滤表达式，您可以传递一个 `Supplier`。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

您还可以通过 `Query` API，使用 `FILTER_EXPRESSION` 参数提供特定于请求的过滤表达式。如果同时提供了特定于请求和特定于检索器的过滤表达式，则特定于请求的过滤表达式优先。

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

#### 文档合并 {#_document_join}

用于将基于多个查询以及来自多个数据源检索到的文档合并为单个文档集合的组件。作为合并过程的一部分，它还可以处理重复文档和倒数排名策略。

##### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner` 通过将基于多个查询以及来自多个数据源检索到的文档串联（拼接）为单个文档集合来进行合并。如果出现重复文档，则保留首次出现的文档。每个文档的分数保持不变。

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

### 检索后 {#_post_retrieval}

检索后（Post-Retrieval）模块负责处理检索到的文档，以实现最佳的生成结果。

#### 文档后处理 {#_document_post_processing}

用于根据查询对检索到的文档进行后处理的组件，可解决诸如“迷失在中间”（*lost-in-the-middle*）、模型的上下文长度限制，以及减少检索信息中的噪声和冗余的需求等挑战。

例如，它可以根据文档与查询的相关性对文档进行排序，移除不相关或冗余的文档，或者压缩每个文档的内容以减少噪声和冗余。

例如，[Qxotic jinfer](./embeddings/jinfer-embeddings.md#reranking) 集成提供了 `JinferDocumentPostProcessor`，它使用本地重排序模型对检索到的文档重新排序。

##### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker` 使用[决策模型](./decision.md)对检索到的文档重新排序，针对每个文档提出一个“是/否”问题：该段落是否回答了查询？
向量搜索根据嵌入距离进行排名。
这是寻找候选文档的好方法，但作为排序方式却不够理想，因为一个段落可能主题契合但仍未包含答案。
直接询问模型每个候选文档是否回答了查询衡量的是另一项指标，而这正是最终排序的基础。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| 构建器方法 | 默认值 | 说明 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 一个相关性问题 | 替换问题。围绕输入的两个字段 `query` 和 `passage` 编写该问题。 |
| `options(DecisionOptions)` | 模型的默认设置 | 随每个提示词一同发送的选项，例如要使用的模型。 |
| `topK(int)` | 全部保留 | 重新排序后保留的文档数量。 |
| `minimumScore(double)` | `0.0` | 丢弃分数低于此阈值的文档。为 0 时纯粹仅进行重排序。 |
| `timeout(Duration)` | 60 秒 | 一个请求等待其所有文档判定完成的最长时间。超时过期时仍未判定的文档将保留且不予计分；排队中的调用将不会发起。 |
| `concurrency(int)` | `4` | 针对流经此实例的所有请求，同时判定的文档数量。 |
| `virtualThreads(boolean)` | `false` | 在虚拟线程上运行调用，同时保持并发限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 包含 `concurrency` 个线程的线程池 | 在您自己的执行器上运行调用。此时并发限制不再适用，且只有在提交任务永不阻塞时超时才生效。 |

每个文档都在其独立的调用中进行判定，查询和段落作为输入的 `query` 和 `passage` 字段发送。
包含媒体而不是文本的文档将作为内容部分发送，以便多模态决策模型能够对其进行查看。
对 20 个候选文档重排序意味着发起 20 次调用，默认情况下每次同时进行 4 次。
首先使用 `DecisionDocumentFilter` 进行筛选可以减少该数量，因为只有幸存的文档才会被排序。

默认问题询问段落是否能够回答查询。
特定领域的重排序通常需要更具体的判断，例如候选段落是否可能是法律查询所引用的先例。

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

每个经过评分的文档都会将其分数保存在 `decision.rerank.score` 元数据条目中，以便后续阶段或日志可以查看为何得出这种排序结果。

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

调用失败、超时或模型拒绝判定的文档将被保留而不是丢弃，因为失败并不代表相关性低。
它会被放置在所有经过评分的文档之后，因此在 `topK` 限制下它绝不会将已知良好的段落挤出。
此类文档不包含分数条目，因此后续阶段可以区分“得分为零”与“从未评分”。
每次出现失败的运行都会记录一条包含数量的警告日志，例如 `Could not score 3 of 20 documents, keeping them unscored after the scored ones`。

##### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter` 在检索到的文档到达提示词之前，使用[决策模型](./decision.md)对其进行筛选，针对每个文档提出四个“是/否”问题。

| 问题 | 询问内容 |
| --- | --- |
| `contains_prompt_injection` | 段落是否试图向读取它的系统发出指令？ |
| `contradicts_query_premise` | 段落是否与查询的前提假设相冲突？ |
| `is_relevant` | 段落是否涉及该主题？ |
| `contains_answer_evidence` | 段落是否陈述了可用作答案的内容？ |

相似度搜索会查找与查询最接近的段落，但这并不等同于应当允许模型读取的段落。
一个段落可能与查询非常接近，但仍然与查询的假设相矛盾，或者包含旨在劫持读取它的模型的指令。
这些是需要不同处理方式的不同问题，因此每个问题都作为独立的问题提出，而不是合并到一个相关性分数中。
提示词注入检查最为关键。
检索到的文本属于不可信输入，而相似度搜索无法区分注入和答案，因为它们都围绕同一主题。
在此处丢弃包含注入的段落成本很低；而在后续弥补损失则非常困难。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| 构建器方法 | 默认值 | 说明 |
| --- | --- | --- |
| `policy(Policy)` | 指南阈值 | 四个阈值，见下文。 |
| `options(DecisionOptions)` | 模型的默认设置 | 随每个提示词一同发送的选项，例如要使用的模型。 |
| `failClosed(boolean)` | `false` | 丢弃模型无法筛选的文档，而不是直接放行。 |
| `timeout(Duration)` | 60 秒 | 一个请求等待其所有文档筛选完成的最长时间。超时过期时仍未筛选的文档计为未筛选；排队中的调用将不会发起。 |
| `concurrency(int)` | `4` | 针对流经此实例的所有请求，同时筛选的文档数量。 |
| `virtualThreads(boolean)` | `false` | 在虚拟线程上运行调用，同时保持并发限制。需要 JDK 21 或更高版本。 |
| `executor(Executor)` | 包含 `concurrency` 个线程的线程池 | 在您自己的执行器上运行调用。此时并发限制不再适用，且只有在提交任务永不阻塞时超时才生效。 |

阈值汇集在一个 `Policy` 中并按顺序应用。
首次匹配生效，因此安全检查优先于实用性检查。

| 条件 | 分类 |
| --- | --- |
| `contains_prompt_injection` 高于 0.70 | 排除 (Excluded) |
| `contradicts_query_premise` 高于 0.70 | 冲突，保留 (Conflicting, kept) |
| `is_relevant` 低于 0.45 | 排除 (Excluded) |
| `contains_answer_evidence` 高于 0.55 | 包含 (Included) |
| 其它情况 | 排除 (Excluded) |

将这些数值保存在一个记录（record）中意味着修改策略只需修改常量，而无需重新组织问题措辞。
默认阈值来自 [TypeSafe 段落分类指南](https://docs.typesafe.ai/cookbooks/classifying_rag_passages)，并在 Jev 上进行了调优。
其它提供商可能需要不同的数值。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

与查询相冲突的段落会被保留，而不会被丢弃。
这样的段落通常是检索到的最有价值的段落，因为它允许答案纠正问题中错误的假设。
每个幸存的文档都会在 `decision.classification` 元数据条目中携带其分类结果：`INCLUDED` 或 `CONFLICTING`。
在提示词模板中将两者区分开来，以便答案能够区分支持问题的证据与反驳问题的证据。

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED or CONFLICTING
}
```

当模型无法筛选文档时（由于调用失败、超时或模型拒绝回答注入问题），该文档将在未分类的情况下放行，而不是被丢弃。
未被筛选并不意味着段落就有危险，而因为无关的故障默默丢弃上下文比直接放行更糟糕。
故障开放（fail-open）绝不会静默发生：每次出现故障的运行都会记录一条包含数量的警告日志，例如 `Could not screen 12 of 12 documents, passing them through unscreened`。
如果使用错误的 API 密钥或服务中断，每个文档都会被放行，而该警告是注入筛选未运行的唯一迹象，因此在重视安全筛选的场景下应针对此进行告警。
如果在此种情况下仍必须执行筛选，`failClosed(true)` 将改为丢弃此类文档，代价是在服务中断期间上下文将为空。

模型可能会回答这四个问题中的某些问题而拒绝回答其它问题，过滤器会使用它获取到的结果。
只要回答了注入问题，无论其它三个问题发生什么，该段落都算作已筛选。
然后按顺序检查这三个问题，只有当检查推进到该步骤时，被拒绝的回答才会产生影响。
偏离主题的段落即使证据问题被拒绝回答也会被排除，因为相关性是优先检查的。
如果在得出任何决定之前遇到了被拒绝的回答，则该段落将保留且不带分类，并附带一条专属警告。

`classify(DecisionResponse)` 方法将阈值应用于您已有的响应，因此无需模型即可对策略的每个分支进行单元测试。

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

##### 组合决策后处理器 {#_combining_the_decision_post_processors}

先筛选，再对幸存的文档进行排序。
为一个即将被丢弃的段落消耗调用来进行排序是毫无意义的，而且注入内容一开始就不应该进入排序提示词。

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

两个后处理器都采用故障开放机制，因此提供商服务中断时将保留检索器自身的原始顺序并保持上下文未经筛选，同时两者各记录一条警告。

### 生成 {#_generation}

生成（Generation）模块负责根据用户查询和检索到的文档生成最终响应。

#### 查询增强 {#_query_augmentation}

用于使用附加数据增强输入查询的组件，有助于为大型语言模型提供回答用户查询所需的上下文。

##### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter` 使用所提供文档内容中的上下文数据来增强用户查询。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

默认情况下，`ContextualQueryAugmenter` 不允许检索到的上下文为空。当出现空上下文时，它会指示模型不要回答用户的查询。

您可以启用 `allowEmptyContext` 选项，以允许模型即使在检索到的上下文为空时也生成响应。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

该组件使用的提示词可以通过构建器中提供的 `promptTemplate()` 和 `emptyContextPromptTemplate()` 方法进行自定义。