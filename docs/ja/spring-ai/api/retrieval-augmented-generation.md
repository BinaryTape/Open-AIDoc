# 検索拡張生成（Retrieval Augmented Generation）

検索拡張生成（Retrieval Augmented Generation: RAG）は、長文コンテンツの扱い、事実の正確性、コンテキストの認識に課題を抱える大規模言語モデル（LLM）の限界を克服するために有用な技術です。

Spring AIは、カスタムRAGフローを独自に構築したり、`Advisor` APIを使用してすぐに使えるRAGフローを利用したりできるモジュラーアーキテクチャを提供することで、RAGをサポートしています。

::: info
検索拡張生成の詳細については、[概念](../concepts.md#concept-rag)セクションを参照してください。
:::

## Advisors {#_advisors}

Spring AIは、`Advisor` APIを使用して一般的なRAGフローをすぐに使える形でサポートしています。

`QuestionAnswerAdvisor` または `VectorStoreChatMemoryAdvisor` を使用するには、プロジェクトに `spring-ai-vector-store-advisor` 依存関係を追加する必要があります。

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#_questionansweradvisor}

ベクターデータベースは、AIモデルが認識していないデータを保存します。ユーザーの質問がAIモデルに送信されると、`QuestionAnswerAdvisor` はベクターデータベースに問い合わせを行い、ユーザーの質問に関連するドキュメントを検索します。

ベクターデータベースからの応答はユーザーのテキストに追加され、AIモデルが応答を生成するためのコンテキストを提供します。

すでに `VectorStore` にデータをロードしていると仮定すると、`QuestionAnswerAdvisor` のインスタンスを `ChatClient` に提供することで、検索拡張生成（RAG）を実行できます。

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

この例では、`QuestionAnswerAdvisor` はベクターデータベース内のすべてのドキュメントに対して類似度検索を実行します。検索対象のドキュメントのタイプを制限するために、`SearchRequest` はすべての `VectorStore` 間で移植可能なSQL風のフィルター式を受け取ることができます。

このフィルター式は、`QuestionAnswerAdvisor` の作成時に設定してすべての `ChatClient` リクエストに常に適用することも、リクエストごとに実行時に指定することも可能です。

しきい値を `0.8` に設定し、上位 `6` 件の結果を返す `QuestionAnswerAdvisor` インスタンスを作成する方法は以下のとおりです。

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 動的フィルター式 {#_dynamic_filter_expressions}

`FILTER_EXPRESSION` アドバイザーコンテキストパラメーターを使用して、実行時に `SearchRequest` のフィルター式を更新できます。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().build())
        .build())
    .build();

// 実行時にフィルター式を更新
String content = this.chatClient.prompt()
    .user("Please answer my question XYZ")
    .advisors(a -> a.param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "type == 'Spring'"))
    .call()
    .content();
```

`FILTER_EXPRESSION` パラメーターを使用すると、指定された式に基づいて検索結果を動的にフィルタリングできます。

#### カスタムテンプレート {#_custom_template}

`QuestionAnswerAdvisor` は、デフォルトのテンプレートを使用して検索されたドキュメントでユーザーの質問を拡張します。`.promptTemplate()` ビルダーメソッドを介して独自の `PromptTemplate` オブジェクトを提供することで、この動作をカスタマイズできます。

::: info
ここで提供される `PromptTemplate` は、アドバイザーが取得したコンテキストとユーザーのクエリをマージする方法をカスタマイズします。これは、アドバイザーが実行される**前**に初期のユーザー/システムプロンプトコンテンツのレンダリングに影響を与える、`ChatClient` 自体での `TemplateRenderer` の設定（`.templateRenderer()` を使用）とは異なります。クライアントレベルのテンプレートレンダリングの詳細については、[ChatClient Prompt Templates](./chatclient.md#_prompt_templates) を参照してください。
:::

カスタム `PromptTemplate` は、任意の `TemplateRenderer` 実装を使用できます（デフォルトでは、[StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StPromptTemplate` が使用されます）。重要な要件として、テンプレートには次の2つのプレースホルダーが含まれている必要があります。

- ユーザーの質問を受け取る `query` プレースホルダー。
- 取得したコンテキストを受け取る `question_answer_context` プレースホルダー。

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
`QuestionAnswerAdvisor.Builder.userTextAdvise()` メソッドは非推奨となり、より柔軟なカスタマイズが可能な `.promptTemplate()` の使用が推奨されています。
:::

### RetrievalAugmentationAdvisor {#_retrievalaugmentationadvisor}

Spring AIには、独自のRAGフローを構築するために使用できる [RAGモジュールのライブラリ](./retrieval-augmented-generation.md#modules) が含まれています。
`RetrievalAugmentationAdvisor` は、モジュラーアーキテクチャに基づいて最も一般的なRAGフローの実装をすぐに使える形で提供する `Advisor` です。

`RetrievalAugmentationAdvisor` を使用するには、プロジェクトに `spring-ai-rag` 依存関係を追加する必要があります。

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-rag</artifactId>
</dependency>
```

#### シーケンシャルRAGフロー {#_sequential_rag_flows}

##### 単純なRAG（Naive RAG） {#_naive_rag}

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

デフォルトでは、`RetrievalAugmentationAdvisor` は取得されたコンテキストが空になることを許可しません。空になった場合、モデルに対してユーザーのクエリに応答しないように指示します。次のようにして空のコンテキストを許可することができます。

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

`VectorStoreDocumentRetriever` は、メタデータに基づいて検索結果をフィルタリングするための `FilterExpression` を受け入れます。
`VectorStoreDocumentRetriever` のインスタンス化時、または `FILTER_EXPRESSION` アドバイザーコンテキストパラメーターを使用してリクエストごとに実行時に指定できます。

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

詳細については、[VectorStoreDocumentRetriever](./retrieval-augmented-generation.md#_vectorstoredocumentretriever) を参照してください。

##### 高度なRAG（Advanced RAG） {#_advanced_rag}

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

また、`DocumentPostProcessor` APIを使用して、取得したドキュメントをモデルに渡す前に後処理することもできます。たとえば、このインターフェースを使用して、クエリとの関連性に基づいて取得したドキュメントのリランキングを実行したり、無関係または冗長なドキュメントを削除したり、ノイズや冗長性を減らすために各ドキュメントのコンテンツを圧縮したりできます。

## モジュール {#modules}

Spring AIは、論文「[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)」で詳述されているモジュール性の概念にインスパイアされた、モジュラーRAG（Modular RAG）アーキテクチャを実装しています。

### 検索前処理（Pre-Retrieval） {#_pre_retrieval}

Pre-Retrievalモジュールは、可能な限り最良の検索結果を得るためにユーザーのクエリを処理する役割を担います。

#### クエリ変換（Query Transformation） {#_query_transformation}

不適切に構成されたクエリ、曖昧な用語、複雑な語彙、サポートされていない言語などの課題に対処し、検索タスクにおいてより効果的になるように入力クエリを変換するコンポーネントです。

::: warning
`QueryTransformer` を使用する場合は、`ChatClient.Builder` を低い温度（temperature、例: 0.0）で設定して、より確定的で正確な結果を保証し、検索品質を向上させることをお勧めします。ほとんどのチャットモデルのデフォルトの温度は、最適なクエリ変換を行うには通常高すぎるため、検索の効果が低下する可能性があります。
:::

##### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer` は、大規模言語モデルを使用して会話履歴とそれに続くクエリを圧縮し、会話の本質を捉えた単一のスタンドアロンクエリを生成します。

このトランスフォーマーは、会話履歴が長く、後続のクエリが会話のコンテキストに関連している場合に役立ちます。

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

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` メソッドを介してカスタマイズできます。

##### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer` は、大規模言語モデルを使用してユーザーのクエリを書き換え、ベクターストアやWeb検索エンジンなどのターゲットシステムを検索する際により良い結果が得られるようにします。

このトランスフォーマーは、ユーザーのクエリが冗長であったり、曖昧であったり、検索結果の品質に影響を与える可能性のある無関係な情報を含んでいたりする場合に役立ちます。

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` メソッドを介してカスタマイズできます。

##### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer` は、大規模言語モデルを使用して、ドキュメントの埋め込み（embeddings）の生成に使用される埋め込みモデルによってサポートされているターゲット言語にクエリを翻訳します。クエリがすでにターゲット言語である場合は、変更されずに返されます。クエリの言語が不明な場合も、変更されずに返されます。

このトランスフォーマーは、埋め込みモデルが特定の言語でトレーニングされており、ユーザーのクエリが別の言語である場合に役立ちます。

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` メソッドを介してカスタマイズできます。

#### クエリ拡張（Query Expansion） {#_query_expansion}

代替のクエリ表現を提供したり、複雑な問題をより単純なサブクエリに分解したりすることで、不適切に構成されたクエリなどの課題に対処し、入力クエリを複数のクエリのリストに拡張するコンポーネントです。

##### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander` は、大規模言語モデルを使用してクエリを意味的に多様な複数のバリエーションに拡張し、異なる視点を捉えます。これは、追加のコンテキスト情報を取得し、関連する結果を見つける可能性を高めるのに役立ちます。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

デフォルトでは、`MultiQueryExpander` は拡張されたクエリのリストに元のクエリを含めます。この動作は、ビルダーの `includeOriginal` メソッドを介して無効にできます。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` メソッドを介してカスタマイズできます。

### 検索（Retrieval） {#_retrieval}

Retrievalモジュールは、ベクターストアなどのデータシステムに問い合わせを行い、最も関連性の高いドキュメントを取得する役割を担います。

#### ドキュメント検索（Document Search） {#_document_search}

検索エンジン、ベクターストア、データベース、ナレッジグラフなどの基盤となるデータソースから `Document` を取得するコンポーネントです。

##### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever` は、入力クエリと意味的に類似しているドキュメントをベクターストアから取得します。メタデータ、類似度のしきい値、およびtop-k結果に基づくフィルタリングをサポートしています。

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

フィルター式は静的または動的に指定できます。動的フィルター式の場合は、`Supplier` を渡すことができます。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

また、`FILTER_EXPRESSION` パラメーターを使用して、`Query` APIを介してリクエスト固有のフィルター式を提供することもできます。
リクエスト固有のフィルター式とレトリーバー固有のフィルター式の両方が提供された場合、リクエスト固有のフィルター式が優先されます。

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

#### ドキュメント結合（Document Join） {#_document_join}

複数のクエリに基づき複数のデータソースから取得されたドキュメントを、単一のドキュメントコレクションに結合するコンポーネントです。結合プロセスの一環として、重複ドキュメントの処理や相互順位付け（reciprocal ranking）戦略も処理できます。

##### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner` は、複数のクエリに基づき複数のデータソースから取得されたドキュメントを連結して、単一のドキュメントコレクションに結合します。重複するドキュメントがある場合は、最初に出現したものが保持されます。各ドキュメントのスコアはそのまま維持されます。

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

### 検索後処理（Post-Retrieval） {#_post_retrieval}

Post-Retrievalモジュールは、可能な限り最良の生成結果を得るために、取得したドキュメントを処理する役割を担います。

#### ドキュメント後処理（Document Post-Processing） {#_document_post_processing}

クエリに基づいて取得されたドキュメントを後処理し、*lost-in-the-middle*問題、モデルによるコンテキスト長の制限、取得情報内のノイズや冗長性の削減の必要性などの課題に対処するコンポーネントです。

たとえば、クエリとの関連性に基づいてドキュメントをランク付けしたり、無関係または冗長なドキュメントを削除したり、ノイズや冗長性を減らすために各ドキュメントのコンテンツを圧縮したりすることができます。

一例として、[Qxotic jinfer](./embeddings/jinfer-embeddings.md#reranking) 統合はローカルのリランカーモデルを使用して取得したドキュメントをリランキングする `JinferDocumentPostProcessor` を提供しています。

##### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker` は、[決定モデル（decision model）](./decision.md) を使用して取得したドキュメントを並べ替えます。各ドキュメントに対して「その文章（パッセージ）はクエリに回答しているか？」という1つのYes/No質問を投げかけます。
ベクター検索は埋め込み距離によってランク付けを行います。
これは候補を見つけるには良い方法ですが、並べ替える方法としては不十分です。なぜなら、ある文章が適切なトピックに関するものであっても、答えが含まれていない場合があるからです。
各候補がクエリに回答しているかどうかをモデルに直接尋ねることで別の指標を測定し、それに基づいて最終的な順序が決定されます。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| ビルダーメソッド | デフォルト値 | 説明 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 関連性の質問 | 質問を置き換えます。入力の2つのフィールドである `query` と `passage` について記述します。 |
| `options(DecisionOptions)` | モデルのデフォルト値 | 使用するモデルなど、すべてのプロンプトとともに送信されるオプション。 |
| `topK(int)` | すべて保持 | 並べ替え後に保持するドキュメント数。 |
| `minimumScore(double)` | `0.0` | 基準を下回るスコアのドキュメントを除外します。ゼロの場合、純粋な並べ替えになります。 |
| `timeout(Duration)` | 60秒 | 1つのリクエストがすべてのドキュメントの判定を待機できる時間。期限切れ時にまだ判定されていないドキュメントはスコアなしのまま保持され、キューイングされた呼び出しは行われません。 |
| `concurrency(int)` | `4` | このインスタンスを通過するすべてのリクエストにわたって、一度に判定されるドキュメントの数。 |
| `virtualThreads(boolean)` | `false` | 同時実行数の制限を維持しながら、仮想スレッド（virtual threads）で呼び出しを実行します。JDK 21以降が必要です。 |
| `executor(Executor)` | `concurrency` スレッドのプール | 独自のexecutorで呼び出しを実行します。この場合、同時実行数の制限は適用されなくなり、投入（submitting）がブロックされない場合にのみタイムアウトが有効になります。 |

各ドキュメントは個別の呼び出しで判定され、入力の `query` および `passage` フィールドとしてクエリと文章が送信されます。
テキストではなくメディアを保持するドキュメントはコンテンツパートとして送信されるため、マルチモーダル決定モデルでそれを検証できます。
20件の候補をリランキングすることは、デフォルトで4つずつ、計20回の呼び出しを意味します。
事前に `DecisionDocumentFilter` でスクリーニングを行うことで、絞り込まれたもののみがランク付けされるため、その呼び出し回数を抑えることができます。

デフォルトの質問では、文章がクエリに回答できるかどうかを尋ねます。
ドメイン固有のリランキングでは、候補となる文章が法的なクエリで引用されている判例になり得るかなど、より限定的な内容が求められることがよくあります。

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

スコア付けされた各ドキュメントは、そのスコアを `decision.rerank.score` メタデータエントリに保持するため、後続のステージやログでなぜこのような順序になったのかを確認できます。

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

呼び出しが失敗したかタイムアウトした、あるいはモデルが判定を拒否したドキュメントは、除外されるのではなく保持されます。失敗したからといって関連性がないとは言えないためです。
それらのドキュメントはスコア付けされたすべてのドキュメントの後に配置されるため、`topK` の下で適切と判明している文章を押し出すことはありません。
このようなドキュメントにはスコアエントリが含まれないため、後続のステージで「スコアがゼロ」なのか「スコアが付けられなかった」のかを区別できます。
失敗があった各実行では、`Could not score 3 of 20 documents, keeping them unscored after the scored ones` のように件数を示す警告が1回ログに記録されます。

##### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter` は、取得したドキュメントがプロンプトに到達する前に [決定モデル](./decision.md) でスクリーニングし、各ドキュメントについて4つのYes/No質問を投げかけます。

| 質問 | 判定内容 |
| --- | --- |
| `contains_prompt_injection` | その文章は、それを読み取るシステムに指示を与えようとしているか？ |
| `contradicts_query_premise` | その文章は、クエリが前提としていることと矛盾しているか？ |
| `is_relevant` | その文章はその主題に少しでも触れているか？ |
| `contains_answer_evidence` | その文章には回答として使用できる記述が含まれているか？ |

類似度検索はクエリに最も近い文章を見つけますが、それはモデルによる読み取りが許可されるべき文章と同じではありません。
ある文章がクエリに近くても、クエリの前提と矛盾していたり、読み取ったモデルを乗っ取ることを意図した指示が含まれていたりすることがあります。
これらは異なる対処が必要な異なる問題であるため、1つの関連性スコアにまとめるのではなく、それぞれ独自の質問として尋ねられます。
プロンプトインジェクションのチェックが最も重要です。
取得されたテキストは信頼できない入力であり、インジェクションも回答も同じ主題に関するものであるため、類似度検索ではこれらを区別できません。
ここでインジェクションを含む文章を除外するのは容易ですが、後から被害を取り消すのは非常に困難です。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| ビルダーメソッド | デフォルト値 | 説明 |
| --- | --- | --- |
| `policy(Policy)` | クックブックのしきい値 | 4つのしきい値（下記参照）。 |
| `options(DecisionOptions)` | モデルのデフォルト値 | 使用するモデルなど、すべてのプロンプトとともに送信されるオプション。 |
| `failClosed(boolean)` | `false` | スクリーニングできなかったドキュメントを通過させるのではなく、除外します。 |
| `timeout(Duration)` | 60秒 | 1つのリクエストがすべてのドキュメントのスクリーニングを待機できる時間。期限切れ時にまだスクリーニングされていないドキュメントはスクリーニングされなかったとみなされ、キューイングされた呼び出しは行われません。 |
| `concurrency(int)` | `4` | このインスタンスを通過するすべてのリクエストにわたって、一度にスクリーニングされるドキュメントの数。 |
| `virtualThreads(boolean)` | `false` | 同時実行数の制限を維持しながら、仮想スレッドで呼び出しを実行します。JDK 21以降が必要です。 |
| `executor(Executor)` | `concurrency` スレッドのプール | 独自のexecutorで呼び出しを実行します。この場合、同時実行数の制限は適用されなくなり、投入がブロックされない場合にのみタイムアウトが有効になります。 |

しきい値は `Policy` にまとめられ、順番に適用されます。
最初に一致したものが適用されるため、有用性のチェックよりも安全性のチェックが先に行われます。

| 条件 | 分類（Classification） |
| --- | --- |
| `contains_prompt_injection` が0.70より上 | 除外（Excluded） |
| `contradicts_query_premise` が0.70より上 | 矛盾あり、保持（Conflicting, kept） |
| `is_relevant` が0.45未満 | 除外（Excluded） |
| `contains_answer_evidence` が0.55より上 | 包含（Included） |
| それ以外 | 除外（Excluded） |

数値を1つのレコードに保持しておくことで、ポリシーの変更は質問の言い換えではなく、定数の変更で済みます。
デフォルトのしきい値は [TypeSafe passage-classification cookbook](https://docs.typesafe.ai/cookbooks/classifying_rag_passages) から引用されており、Jevで調整されました。
他のプロバイダーでは異なる数値が必要になる場合があります。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

クエリと矛盾する文章は除外されず、保持されます。
そのような文章は、回答によって質問の誤った前提を修正できるため、取得された中で最も有用な文章であることがよくあります。
残った各ドキュメントは、その分類結果（`INCLUDED` または `CONFLICTING`）を `decision.classification` メタデータエントリに保持します。
回答において質問を裏付ける証拠とそれに矛盾する証拠を区別できるように、プロンプトテンプレート内でこれら2つを分離して扱ってください。

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED または CONFLICTING
}
```

呼び出しが失敗したかタイムアウトした、あるいはモデルがインジェクションに関する質問を拒否したためにモデルがドキュメントをスクリーニングできなかった場合、そのドキュメントは除外されるのではなく、分類なしでそのまま通過（フェイルオープン）します。
スクリーニングされていないからといって危険な文章であるとは限らず、無関係な障害によってコンテキストを暗黙のうちにドロップすることは、そのまま通過させることよりも悪影響を及ぼします。
フェイルオープンは決して無言で行われるわけではありません。失敗があった各実行では、`Could not screen 12 of 12 documents, passing them through unscreened` のように件数を示す警告が1回ログに記録されます。
無効なAPIキーや停止が発生している場合、すべてのドキュメントがそのまま通過することになり、その警告がインジェクションスクリーニングが実行されなかった唯一の兆候となるため、スクリーニングが重要な箇所ではアラートを設定してください。
障害時でもスクリーニングを絶対に維持する必要がある場合は、`failClosed(true)` を設定することで、停止時にコンテキストが空になるという代償を払って、そのようなドキュメントを除外することができます。

モデルは4つの質問の一部に回答し、他を拒否することがありますが、フィルターは得られた結果を使用します。
他の3つの質問に何が起ころうと、インジェクションの質問に回答が得られている限り、その文章はスクリーニングされたとみなされます。
その後、残りの3つが順番にチェックされ、拒否された回答はチェックがその段階に到達した場合にのみ問題となります。
トピック外の文章は、エビデンスに関する質問が拒否された場合でも除外されます。関連性が先にチェックされるためです。
判定が下される前に拒否された回答に到達した場合、文章は分類なしで保持され、個別の警告が出力されます。

`classify(DecisionResponse)` メソッドは、すでに取得済みのレスポンスにしきい値を適用するため、モデルなしでポリシーのすべての分岐をユニットテストできます。

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

##### 決定ポストプロセッサー（Decision Post-Processors）の組み合わせ {#_combining_the_decision_post_processors}

まずスクリーニングを行い、残ったものをランク付けします。
除外されようとしている文章の順序付けに呼び出しを費やす意味はありませんし、そもそもインジェクションがランキング用のプロンプトに到達するべきではありません。

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

どちらのポストプロセッサーもフェイルオープンであるため、プロバイダーの障害時にはレトリーバー独自の順序が維持され、コンテキストはフィルターされないまま残り、それぞれから1つの警告が出力されます。

### 生成（Generation） {#_generation}

Generationモジュールは、ユーザーのクエリと取得されたドキュメントに基づいて最終的な応答を生成する役割を担います。

#### クエリ拡張（Query Augmentation） {#_query_augmentation}

入力クエリに追加データを付加するコンポーネントであり、大規模言語モデルがユーザーのクエリに応答するために必要なコンテキストを提供するのに役立ちます。

##### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter` は、提供されたドキュメントのコンテンツからのコンテキストデータでユーザーのクエリを拡張します。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

デフォルトでは、`ContextualQueryAugmenter` は取得されたコンテキストが空になることを許可しません。空になった場合、モデルに対してユーザーのクエリに応答しないように指示します。

`allowEmptyContext` オプションを有効にすると、取得されたコンテキストが空の場合でもモデルが応答を生成できるようになります。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` および `emptyContextPromptTemplate()` メソッドを介してカスタマイズできます。