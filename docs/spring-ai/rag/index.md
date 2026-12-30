# 检索增强生成 (Retrieval Augmented Generation)

检索增强生成（Retrieval Augmented Generation，简称 RAG）是一种有用的技术，可用于克服大型语言模型在长篇内容、事实准确性以及上下文感知能力方面的局限性。

Spring AI 通过提供模块化架构来支持 RAG，该架构允许你自己构建自定义 RAG 流程，或者通过 `Advisor` API 使用开箱即用的 RAG 流程。

::: info
在[概念](../concepts.md#concept-rag)部分详细了解检索增强生成。
:::

## Advisor {#_advisors}

Spring AI 通过 `Advisor` API 为常见 RAG 流程提供开箱即用的支持。

要使用 `QuestionAnswerAdvisor` 或 `VectorStoreChatMemoryAdvisor`，你需要向项目中添加 `spring-ai-vector-store-advisor` 依赖项：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

向量数据库存储了 AI 模型不知道的数据。
当用户问题发送给 AI 模型时，`QuestionAnswerAdvisor` 会在向量数据库中查询与该用户问题相关的文档。

来自向量数据库的响应会被附加到用户文本中，为 AI 模型生成响应提供上下文。

假设你已经将数据加载到 `VectorStore` 中，可以通过向 `ChatClient` 提供一个 `QuestionAnswerAdvisor` 实例来执行检索增强生成 (RAG)。

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

在此示例中，`QuestionAnswerAdvisor` 将对向量数据库中的所有文档执行相似度搜索。
为了限制所搜索文档的类型，`SearchRequest` 接受一个类似于 SQL 的筛选表达式，该表达式在所有 `VectorStore` 之间均可移植。

该筛选表达式可以在创建 `QuestionAnswerAdvisor` 时配置，从而始终应用于所有 `ChatClient` 请求；也可以在运行时按请求提供。

以下展示了如何创建一个阈值为 `0.8` 且返回前 `6` 个结果的 `QuestionAnswerAdvisor` 实例。

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 动态筛选表达式 {#_dynamic_filter_expressions}

在运行时使用 `FILTER_EXPRESSION` advisor 上下文形参更新 `SearchRequest` 筛选表达式：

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

`FILTER_EXPRESSION` 形参允许你根据提供的表达式动态筛选搜索结果。

#### 自定义模板 {#_custom_template}

`QuestionAnswerAdvisor` 使用默认模板通过检索到的文档来增强用户问题。
你可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义此行为。

::: info
此处提供的 `PromptTemplate` 自定义了 advisor 如何将检索到的上下文与用户查询进行合并。
这与在 `ChatClient` 本身配置 `TemplateRenderer`（使用 `.templateRenderer()`）不同，后者会影响 advisor 运行**之前**初始用户/系统提示词内容的渲染。
有关客户端级别模板渲染的更多详细信息，请参阅 [ChatClient Prompt 模板](../chatclient/basics.md#_prompt_templates)。
:::

自定义 `PromptTemplate` 可以使用任何 `TemplateRenderer` 实现。
默认情况下，它使用基于 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StTemplateRenderer`。
模板必须包含以下两个占位符：

- 用于接收用户问题的 `query` 占位符。
- 用于接收检索上下文的 `question_answer_context` 占位符。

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
请改用 `.promptTemplate()`。
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AI 包含一个 [RAG 模块库](./modules.md)，可用于构建你自己的 RAG 流程。
`RetrievalAugmentationAdvisor` 是一个 `Advisor`，基于模块化架构为最常见的 RAG 流程提供了开箱即用的实现。

要使用 `RetrievalAugmentationAdvisor`，你需要向项目中添加 `spring-ai-rag` 依赖项：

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

默认情况下，`RetrievalAugmentationAdvisor` 不允许检索到的上下文为空。
发生这种情况时，
它会指示模型不回答用户的查询。
你可以按如下方式允许空上下文。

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

`VectorStoreDocumentRetriever` 接受一个 `Filter.Expression` 以根据元数据筛选搜索结果。
你可以在实例化 `VectorStoreDocumentRetriever` 时提供，也可以在运行时按请求使用 `FILTER_EXPRESSION` advisor 上下文形参来提供。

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

更多信息请参阅 [VectorStoreDocumentRetriever](./modules.md#_vectorstoredocumentretriever)。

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

`QueryExpander` 将该查询拆分转换为多个查询。
advisor 会在其 `TaskExecutor` 上并行检索每个查询的文档，然后由 `DocumentJoiner` 将结果合并为一个列表：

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

如果没有查询扩展器，advisor 只运行单个查询。
默认的合并器是 `ConcatenationDocumentJoiner`，它会去重并按分数对文档进行排序。
默认的任务执行器是具有 4 到 16 个线程的 `ThreadPoolTaskExecutor`，它会将调用线程的线程本地上下文（例如当前 observation）传播到检索任务中。
有关可用模块，请参阅[查询扩展](./modules.md#_query_expansion)和[文档合并](./modules.md#_document_join)。

你还可以使用 `DocumentPostProcessor` API 在将检索到的文档传递给模型之前对其进行后处理。
例如，你可以使用该接口根据文档与查询的相关性对检索到的文档进行重新排序（Re-ranking）、移除不相关或冗余的文档，或者压缩每个文档的内容以减少噪声和冗余。

### Advisor 顺序与工具调用循环 {#rag-advisor-order}

`QuestionAnswerAdvisor` 和 `RetrievalAugmentationAdvisor` 的默认顺序均为 `0`。
`ToolCallingAdvisor` 的顺序为 `Ordered.HIGHEST_PRECEDENCE + 300` (`ToolCallingAdvisor.DEFAULT_ORDER`)，因此默认情况下，这两个 RAG advisor 都在[工具调用循环](../tools/loop.md#the-tool-calling-loop)内部运行。
当模型调用工具时，该循环在每轮工具调用后沿着 advisor 链发送一个新请求。
接着，RAG advisor 会再次执行搜索并增强这些请求中每一个的用户消息。
在没有工具调用的情况下，循环只执行一轮，advisor 仅运行一次。

若要每次 `ChatClient` 调用仅检索一次，可以通过任一构建器的 `order()` 方法设置低于 `ToolCallingAdvisor.DEFAULT_ORDER` 的顺序，从而将 advisor 置于循环外部：

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .order(ToolCallingAdvisor.DEFAULT_ORDER - 50)
        .build();
```

具有更高顺序的 advisor（例如会话内存 advisor `Ordered.HIGHEST_PRECEDENCE + 1000`）随后会接收到已增强的用户消息。
有关顺序如何影响内存的更多信息，请参阅[内存与工具循环](../tools/loop.md#memory-and-the-tool-loop)。

### 响应中检索到的文档 {#rag-retrieved-documents}

两个 advisor 都会将它们使用的文档添加到 `ChatResponse` 的元数据中：

| Advisor | 元数据键 | 值 |
| --- | --- | --- |
| `QuestionAnswerAdvisor` | `QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS` (`"qa_retrieved_documents"`) | 由向量存储搜索返回的 `List<Document>`。 |
| `RetrievalAugmentationAdvisor` | `RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT` (`"rag_document_context"`) | 合并和后处理后的 `List<Document>`，传递给查询增强器。 |

```java
ChatResponse response = chatClient.prompt()
        .advisors(qaAdvisor)
        .user(question)
        .call()
        .chatResponse();

List<Document> documents = response.getMetadata().get(QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS);
```

`ChatClientResponse` 的 advisor 上下文（`.call().chatClientResponse().context()`）在相同的键下保存了相同的列表。
进行流式传输时，只有携带完成原因的响应才包含该元数据。

## 本节内容 {#_in_this_section}

- [模块化 RAG](./modules.md)
- [ETL 流水线](./etl/index.md)
- [Vector Store API](./vector-store/index.md)
- [语义缓存](./semantic-cache.md)