# 与您的文档对话

本教程将构建一个应用程序，使用检索增强生成（RAG）来根据您自己的文档回答问题。
您只需将文档加载到向量存储中一次，针对每个问题，Spring AI 都会检索相关段落并将其添加到 prompt 中。

该项目基于[快速入门指南](../get-started/quickstart.md)中的应用程序构建。

## 添加依赖项 {#_add_the_dependencies}

快速入门指南中的 OpenAI starter 同时提供了聊天模型和嵌入模型。
添加包含 `QuestionAnswerAdvisor` 的模块：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

## 创建向量存储 {#_create_a_vector_store}

向量存储保存文档的嵌入，并查找与问题最相似的文档。
本教程使用内存中的 `SimpleVectorStore`，它不需要任何基础架构：

```java
@Configuration
class RagConfiguration {

    @Bean
    VectorStore vectorStore(EmbeddingModel embeddingModel) {
        return SimpleVectorStore.builder(embeddingModel).build();
    }
}
```

::: warning
`SimpleVectorStore` 仅用于测试和演示。
对于任何其他场景，请选择[向量存储集成](../integrations/vector-stores/index.md)之一。
本教程中的其余代码无需更改。
:::

## 加载文档 {#_load_a_document}

将一个文本文件（例如 `handbook.txt`）放入 `src/main/resources`。
然后在应用程序启动时读取它，将其拆分为块（chunks）并将这些块添加到向量存储中：

```java
@Bean
ApplicationRunner loadDocuments(VectorStore vectorStore,
        @Value("classpath:handbook.txt") Resource handbook) {
    return args -> {
        List<Document> documents = new TextReader(handbook).read();
        List<Document> chunks = TokenTextSplitter.builder().build().apply(documents);
        vectorStore.add(chunks);
    };
}
```

`add` 方法会计算每个块的嵌入并将其存储。
拆分非常重要，因为问题是与各个块进行匹配的，而且单个块必须能够容纳在 prompt 中。

如需读取其他格式（例如 PDF 或 Markdown），请参阅 [Document Readers](../integrations/document-readers/index.md)。

## 根据文档回答问题 {#_answer_questions_from_the_document}

将 `QuestionAnswerAdvisor` 添加到 `ChatClient` 中。
针对每个请求，它都会在向量存储中搜索与问题相关的块，并将它们附加到用户文本中：

```java
@RestController
class HandbookController {

    private final ChatClient chatClient;

    HandbookController(ChatClient.Builder chatClientBuilder, VectorStore vectorStore) {
        this.chatClient = chatClientBuilder
            .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build())
            .build();
    }

    @GetMapping("/ask")
    String ask(@RequestParam String question) {
        return this.chatClient.prompt()
            .user(question)
            .call()
            .content();
    }
}
```

## 运行与测试 {#_run_and_test}

启动应用程序并提出只有您的文档才能回答的问题：

```shell
curl 'http://localhost:8080/ask?question=How+many+vacation+days+do+I+get'
```

## 调优检索 {#_tune_the_retrieval}

该 advisor 接受一个 `SearchRequest`，用于控制检索多少个块以及它们的相似度要求：

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
    .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
    .build();
```

## 后续步骤 {#_next_steps}

- [检索增强生成 (Retrieval Augmented Generation)](../rag/index.md) 详细介绍了 advisor，包括按元数据进行过滤。
- [模块化 RAG (Modular RAG)](../rag/modules.md) 展示了如何重写查询、组合检索器以及后处理结果。
- [ETL 流水线 (ETL Pipeline)](../rag/etl/index.md) 涵盖了读取、转换和写入文档。
- [元数据筛选器 (Metadata Filters)](../rag/vector-store/filters.md) 将搜索限制在部分数据范围内。