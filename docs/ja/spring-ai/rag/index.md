# Retrieval Augmented Generation

検索拡張生成（Retrieval Augmented Generation: RAG）は、長文コンテンツ、事実の正確性、コンテキストの認識に課題を抱える大規模言語モデル（LLM）の限界を克服するのに役立つ手法です。

Spring AI はモジュール式のアーキテクチャを提供することで RAG をサポートしており、カスタムの RAG フローを独自に構築することも、`Advisor` API を使用して標準で用意されている RAG フローを利用することもできます。

::: info
Retrieval Augmented Generation の詳細については、[概念](../concepts.md#concept-rag)セクションを参照してください。
:::

## Advisors {#_advisors}

Spring AI は、`Advisor` API を使用した一般的な RAG フローの標準サポートを提供しています。

`QuestionAnswerAdvisor` または `VectorStoreChatMemoryAdvisor` を使用するには、プロジェクトに `spring-ai-vector-store-advisor` の依存関係を追加する必要があります。

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

ベクトルデータベースには、AI モデルが認識していないデータが格納されます。
ユーザーの質問が AI モデルに送信されると、`QuestionAnswerAdvisor` はベクトルデータベースにクエリを発行し、ユーザーの質問に関連するドキュメントを検索します。

ベクトルデータベースからの応答はユーザーテキストに追加され、AI モデルが応答を生成するためのコンテキストを提供します。

`VectorStore` にデータがすでにロードされている場合、`QuestionAnswerAdvisor` のインスタンスを `ChatClient` に提供することで、検索拡張生成（RAG）を実行できます。

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

この例では、`QuestionAnswerAdvisor` はベクトルデータベース内のすべてのドキュメントに対して類似度検索を実行します。
検索対象となるドキュメントの種類を制限するために、`SearchRequest` はすべての `VectorStore` 実装間で移植可能な SQL ライクなフィルター式を受け取ります。

このフィルター式は、`QuestionAnswerAdvisor` の作成時に設定してすべての `ChatClient` リクエストに常に適用することも、リクエストごとに実行時に指定することもできます。

以下は、しきい値を `0.8` に設定し、上位 `6` 件の結果を返す `QuestionAnswerAdvisor` のインスタンスを作成する方法です。

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 動的フィルター式 {#_dynamic_filter_expressions}

`FILTER_EXPRESSION` Advisor コンテキストパラメーターを使用して、実行時に `SearchRequest` のフィルター式を更新します。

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

`FILTER_EXPRESSION` パラメーターを使用すると、指定された式に基づいて検索結果を動的にフィルタリングできます。

#### カスタムテンプレート {#_custom_template}

`QuestionAnswerAdvisor` はデフォルトのテンプレートを使用して、取得したドキュメントでユーザーの質問を拡張します。
この動作は、`.promptTemplate()` ビルダーメソッドを介して独自の `PromptTemplate` オブジェクトを提供することでカスタマイズできます。

::: info
ここで提供される `PromptTemplate` は、Advisor が取得したコンテキストをユーザークエリとマージする方法をカスタマイズします。
これは、Advisor が実行される**前**に初期のユーザー/システムプロンプトコンテンツのレンダリングに影響を与える、`ChatClient` 自体での `TemplateRenderer` の設定（`.templateRenderer()` を使用）とは異なります。
クライアントレベルのテンプレートレンダリングの詳細については、[ChatClient プロンプトテンプレート](../chatclient/basics.md#_prompt_templates)を参照してください。
:::

カスタム `PromptTemplate` では、任意の `TemplateRenderer` 実装を使用できます。
デフォルトでは、[StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StTemplateRenderer` が使用されます。
テンプレートには、次の 2 つのプレースホルダーを含める必要があります。

- ユーザーの質問を受け取るための `query` プレースホルダー
- 取得したコンテキストを受け取るための `question_answer_context` プレースホルダー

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
`QuestionAnswerAdvisor.Builder.userTextAdvise()` メソッドは削除されました。
代わりに `.promptTemplate()` を使用してください。
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AI には、独自の RAG フローを構築するために使用できる [RAG モジュールライブラリ](./modules.md)が含まれています。
`RetrievalAugmentationAdvisor` は、モジュール式アーキテクチャに基づいて最も一般的な RAG フローの標準実装を提供する `Advisor` です。

`RetrievalAugmentationAdvisor` を使用するには、プロジェクトに `spring-ai-rag` の依存関係を追加する必要があります。

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-rag</artifactId>
</dependency>
```

#### シーケンシャル RAG フロー {#_sequential_rag_flows}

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

デフォルトでは、`RetrievalAugmentationAdvisor` は取得されたコンテキストが空であることを許可しません。
コンテキストが空の場合、モデルにユーザークエリへ回答しないよう指示します。
次のようにして、空のコンテキストを許可することができます。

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

`VectorStoreDocumentRetriever` は、メタデータに基づいて検索結果をフィルタリングするための `Filter.Expression` を受け入れます。
これは、`VectorStoreDocumentRetriever` のインスタンス生成時に指定することも、`FILTER_EXPRESSION` Advisor コンテキストパラメーターを使用してリクエストごとに実行時に指定することもできます。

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

詳細については、[VectorStoreDocumentRetriever](./modules.md#_vectorstoredocumentretriever) を参照してください。

##### Advanced RAG {#_advanced_rag}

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

`QueryExpander` はクエリを複数のクエリに変換します。
Advisor はそれぞれのクエリに対するドキュメントを `TaskExecutor` 上で並行して取得し、`DocumentJoiner` がその結果を単一のリストにマージします。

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

クエリ拡張機能がない場合、Advisor は単一のクエリを実行します。
デフォルトの結合機能（joiner）は `ConcatenationDocumentJoiner` で、重複を排除してドキュメントをスコア順にソートします。
デフォルトのタスクエグゼキューターは、現在のオブザベーション（observation）など、呼び出し元スレッドのスレッドローカルコンテキストを取得タスクに伝播する 4〜16 スレッドの `ThreadPoolTaskExecutor` です。
利用可能なモジュールについては、[クエリ拡張](./modules.md#_query_expansion)および[ドキュメントの結合](./modules.md#_document_join)を参照してください。

また、`DocumentPostProcessor` API を使用して、取得したドキュメントをモデルに渡す前に後処理することもできます。
たとえば、このようなインターフェースを使用して、クエリに対する関連性に基づいて取得したドキュメントのリランキングを実行したり、無関係または冗長なドキュメントを削除したり、ノイズや冗長性を減らすために各ドキュメントのコンテンツを圧縮したりできます。

### Advisor の順序とツール呼び出しループ {#rag-advisor-order}

`QuestionAnswerAdvisor` と `RetrievalAugmentationAdvisor` のデフォルトの順序（order）はどちらも `0` です。
`ToolCallingAdvisor` の順序は `Ordered.HIGHEST_PRECEDENCE + 300`（`ToolCallingAdvisor.DEFAULT_ORDER`）であるため、デフォルトでは両方の RAG Advisor は[ツール呼び出しループ](../tools/loop.md#the-tool-calling-loop)の内部で実行されます。
モデルがツールを呼び出すと、ループはツール呼び出しの各ラウンドの後に Advisor チェーンに新しいリクエストを送信します。
その後、RAG Advisor は再度検索を行い、これらの各リクエストのユーザーメッセージを拡張します。
ツール呼び出しがない場合、ループは 1 ラウンドのみ実行され、Advisor は 1 回だけ実行されます。

`ChatClient` の呼び出しごとに 1 回だけ取得を実行するには、いずれかのビルダーの `order()` メソッドを使用して `ToolCallingAdvisor.DEFAULT_ORDER` よりも低い順序を設定します。これにより、Advisor はループの外側に配置されます。

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .order(ToolCallingAdvisor.DEFAULT_ORDER - 50)
        .build();
```

これにより、セッションメモリアドバイザー（`Ordered.HIGHEST_PRECEDENCE + 1000`）など、より高い順序を持つ Advisor が拡張されたユーザーメッセージを受け取ります。
順序がメモリにどのように影響するかについては、[メモリとツールループ](../tools/loop.md#memory-and-the-tool-loop)を参照してください。

### レスポンス内の取得ドキュメント {#rag-retrieved-documents}

どちらの Advisor も、使用したドキュメントを `ChatResponse` のメタデータに追加します。

| Advisor | メタデータキー | 値 |
| --- | --- | --- |
| `QuestionAnswerAdvisor` | `QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS` (`"qa_retrieved_documents"`) | ベクトルストア検索によって返された `List<Document>`。 |
| `RetrievalAugmentationAdvisor` | `RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT` (`"rag_document_context"`) | クエリオーグメンターに渡された、結合および後処理後の `List<Document>`。 |

```java
ChatResponse response = chatClient.prompt()
        .advisors(qaAdvisor)
        .user(question)
        .call()
        .chatResponse();

List<Document> documents = response.getMetadata().get(QuestionAnswerAdvisor.RETRIEVED_DOCUMENTS);
```

`ChatClientResponse` の Advisor コンテキスト（`.call().chatClientResponse().context()`）は、同じキーで同じリストを保持します。
ストリーミングの場合、終了理由（finish reason）を含むレスポンスのみがこのメタデータを保持します。

## このセクションの内容 {#_in_this_section}

- [モジュール式 RAG](./modules.md)
- [ETL パイプライン](./etl/index.md)
- [Vector Store API](./vector-store/index.md)
- [セマンティックキャッシング](./semantic-cache.md)