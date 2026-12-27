# ドキュメントとのチャット

このチュートリアルでは、検索拡張生成（RAG: Retrieval Augmented Generation）を使用して、独自のドキュメントに基づいて質問に回答するアプリケーションを構築します。
ドキュメントをベクターストア（vector store）に一度ロードしておけば、質問があるたびに Spring AI が関連する一節を検索し、プロンプトに追加してくれます。

このチュートリアルは、[クイックスタート](../get-started/quickstart.md)のアプリケーションをベースにしています。

## 依存関係の追加 {#_add_the_dependencies}

クイックスタートの OpenAI スターターは、チャットモデルと埋め込みモデル（embedding model）の両方を提供します。
`QuestionAnswerAdvisor` を含むモジュールを追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

## ベクターストアの作成 {#_create_a_vector_store}

ベクターストアは、ドキュメントの埋め込み（embeddings）を保持し、質問に最も類似したドキュメントを見つけます。
このチュートリアルでは、インフラストラクチャを必要としないインメモリの `SimpleVectorStore` を使用します。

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
`SimpleVectorStore` はテストやデモンストレーションを目的としています。
それ以外の用途では、[ベクターストアの統合](../integrations/vector-stores/index.md)のいずれかを選択してください。
このチュートリアルの残りのコードを変更する必要はありません。
:::

## ドキュメントの読み込み {#_load_a_document}

テキストファイル（例: `handbook.txt`）を `src/main/resources` に配置します。
次に、アプリケーションの起動時にそのファイルを読み込み、チャンク（chunk）に分割してベクターストアに追加します。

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

`add` メソッドは各チャンクの埋め込みを計算して保存します。
質問はチャンクと照合され、チャンクはプロンプト内に収まる必要があるため、分割することが重要になります。

PDF や Markdown など、その他の形式を読み込む方法については、[ドキュメントリーダー](../integrations/document-readers/index.md)を参照してください。

## ドキュメントに基づく質問への回答 {#_answer_questions_from_the_document}

`ChatClient` に `QuestionAnswerAdvisor` を追加します。
リクエストごとに、ベクターストアから質問に関連するチャンクを検索し、ユーザーのテキストに追加します。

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

## 実行とテスト {#_run_and_test}

アプリケーションを起動し、対象のドキュメントでしか答えられない質問を投げかけてみます。

```shell
curl 'http://localhost:8080/ask?question=How+many+vacation+days+do+I+get'
```

## 検索のチューニング {#_tune_the_retrieval}

アドバイザーは、取得するチャンク数や必要な類似度を制御する `SearchRequest` を受け入れます。

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
    .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
    .build();
```

## 次のステップ {#_next_steps}

- [検索拡張生成 (RAG)](../rag/index.md) では、メタデータによるフィルタリングを含め、アドバイザーについて詳しく解説しています。
- [モジュラー RAG](../rag/modules.md) では、クエリの書き換え、リトリーバー（retriever）の組み合わせ、結果の後処理を行う方法を紹介しています。
- [ETL パイプライン](../rag/etl/index.md) では、ドキュメントの読み込み、変換、書き込みについて説明しています。
- [メタデータフィルター](../rag/vector-store/filters.md) は、検索範囲をデータの一部に限定します。