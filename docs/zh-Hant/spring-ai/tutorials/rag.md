# 與您的文件對話

本教學將建置一個使用檢索增強生成 (Retrieval Augmented Generation, RAG) 來回答來自您自己文件問題的應用程式。
您只需將文件載入至向量存放區一次，對於每個問題，Spring AI 都會檢索相關段落並將其新增至提示中。

此應用程式以[快速入門](../get-started/quickstart.md)中的應用程式為基礎進行建置。

## 新增相依性 {#_add_the_dependencies}

快速入門中的 OpenAI starter 同時提供了聊天模型與嵌入模型。
新增包含 `QuestionAnswerAdvisor` 的模組：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

## 建立向量存放區 {#_create_a_vector_store}

向量存放區會保存文件的嵌入向量，並找出與問題最相似的內容。
本教學使用記憶體內的 `SimpleVectorStore`，它不需要任何基礎結構：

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
`SimpleVectorStore` 僅適用於測試與示範。
若有其他需求，請選擇其中一種[向量存放區整合](../integrations/vector-stores/index.md)。
本教學中的其餘程式碼不需要變更。
:::

## 載入文件 {#_load_a_document}

將文字檔案（例如 `handbook.txt`）放入 `src/main/resources`。
接著在應用程式啟動時讀取它、將其切分為區塊，並將這些區塊新增至向量存放區：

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

`add` 方法會計算每個區塊的嵌入向量並將其儲存。
切分相當重要，因為問題是與各個區塊進行比對，且區塊的大小必須能容納在提示中。

若要讀取其他格式（例如 PDF 或 Markdown），請參閱[文件讀取器](../integrations/document-readers/index.md)。

## 根據文件回答問題 {#_answer_questions_from_the_document}

將 `QuestionAnswerAdvisor` 新增至 `ChatClient`。
針對每個請求，它會在向量存放區中搜尋與問題相關的區塊，並將其附加至使用者文字：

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

## 執行與測試 {#_run_and_test}

啟動應用程式並詢問只有您的文件才能回答的問題：

```shell
curl 'http://localhost:8080/ask?question=How+many+vacation+days+do+I+get'
```

## 微調檢索 {#_tune_the_retrieval}

Advisor 接受 `SearchRequest`，用來控制檢索出多少個區塊以及它們必須達到的相似度：

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
    .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
    .build();
```

## 後續步驟 {#_next_steps}

- [檢索增強生成 (Retrieval Augmented Generation)](../rag/index.md) 詳細介紹了 advisor，包含依元資料進行篩選。
- [模組化 RAG](../rag/modules.md) 展示如何重寫查詢、結合檢索器以及對結果進行後處理。
- [ETL 管線](../rag/etl/index.md) 涵蓋了文件的讀取、轉換與寫入。
- [元資料篩選器](../rag/vector-store/filters.md) 將搜尋限制在部分資料範圍內。