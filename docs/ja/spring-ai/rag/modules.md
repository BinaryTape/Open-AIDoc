# Modular RAG

Spring AIは、論文「[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)」で詳述されているモジュール性の概念にインスパイアされたモジュラーRAG（Modular RAG）アーキテクチャを実装しています。

## Pre-Retrieval {#_pre_retrieval}

Pre-Retrievalモジュールは、可能な限り最良の検索結果を得るために、ユーザーのクエリを処理する責務を持ちます。

### Query Transformation {#_query_transformation}

不適切に構成されたクエリ、曖昧な用語、複雑な語彙、未対応の言語などの課題に対処し、検索タスクにおいてより効果的になるよう入力クエリを変換するためのコンポーネントです。

::: warning
`QueryTransformer` を使用する際は、検索品質を向上させるため、より確定的かつ正確な結果が得られるよう `ChatClient.Builder` を低い temperature（例: 0.0）に設定することをお勧めします。
大半のチャットモデルのデフォルトの temperature は、最適なクエリ変換を行うには通常高すぎるため、検索の効果が低下する原因となります。
:::

#### CompressionQueryTransformer {#_compressionquerytransformer}

`CompressionQueryTransformer` は、大規模言語モデルを使用して会話履歴とフォローアップクエリを圧縮し、会話の本質を捉えたスタンドアロン（単独で完結する）クエリへと変換します。

このトランスフォーマーは、会話履歴が長く、かつフォローアップクエリが会話の文脈に関連している場合に役立ちます。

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

#### RewriteQueryTransformer {#_rewritequerytransformer}

`RewriteQueryTransformer` は、大規模言語モデルを使用してユーザークエリを書き換え、ベクトルストアやWeb検索エンジンなどのターゲットシステムへのクエリ実行時により良い結果が得られるようにします。

このトランスフォーマーは、ユーザークエリが冗長であったり曖昧であったり、検索結果の品質に悪影響を与える可能性のある無関係な情報が含まれていたりする場合に役立ちます。

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` メソッドを介してカスタマイズできます。

#### TranslationQueryTransformer {#_translationquerytransformer}

`TranslationQueryTransformer` は、大規模言語モデルを使用して、ドキュメントの埋め込み（Embedding）生成に使用された埋め込みモデルが対応しているターゲット言語へとクエリを翻訳します。
クエリがすでにターゲット言語である場合、変更されずにそのまま返されます。
クエリの言語が不明な場合も、変更されずにそのまま返されます。

このトランスフォーマーは、埋め込みモデルが特定の言語でトレーニングされており、ユーザークエリが異なる言語である場合に役立ちます。

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` メソッドを介してカスタマイズできます。

### Query Expansion {#_query_expansion}

代替のクエリ表現を提供したり、複雑な問題をより単純なサブクエリに分解したりすることで、不適切に構成されたクエリなどの課題に対処し、入力クエリを複数のクエリのリストへと拡張するためのコンポーネントです。

#### MultiQueryExpander {#_multiqueryexpander}

`MultiQueryExpander` は、大規模言語モデルを使用してクエリを意味的に多様な複数のバリエーションへと拡張し、さまざまな視点を捉えます。これは追加の文脈情報を取得し、関連性の高い結果を見つける確率を高めるのに役立ちます。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

デフォルトでは、`MultiQueryExpander` は拡張されたクエリのリストに元のクエリも含めます。
この動作はビルダーの `includeOriginal` メソッドで無効化できます。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` メソッドを介してカスタマイズできます。

## Retrieval {#_retrieval}

Retrievalモジュールは、ベクトルストアなどのデータシステムに対してクエリを実行し、最も関連性の高いドキュメントを取得する責務を持ちます。

### Document Search {#_document_search}

検索エンジン、ベクトルストア、データベース、ナレッジグラフなどの基盤となるデータソースから `Documents` を取得する責務を持つコンポーネントです。

#### VectorStoreDocumentRetriever {#_vectorstoredocumentretriever}

`VectorStoreDocumentRetriever` は、入力クエリと意味的に類似しているドキュメントをベクトルストアから取得します。
メタデータ、類似度のしきい値、および top-k 結果に基づくフィルタリングをサポートしています。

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

フィルター式は静的にも動的にも定義できます。
動的なフィルター式には、`Supplier` を渡すことができます。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

また、`FILTER_EXPRESSION` パラメータを使用して、`Query` APIを介してリクエスト固有のフィルター式を提供することもできます。
リクエスト固有のフィルター式とレトリーバー固有のフィルター式の両方が指定された場合、リクエスト固有のフィルター式が優先されます。

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

### Document Join {#_document_join}

複数のクエリに基づき複数のデータソースから取得されたドキュメントを、単一のドキュメントコレクションへと結合するためのコンポーネントです。
結合プロセスの過程で、重複ドキュメントの処理や相互ランク付け（Reciprocal Ranking）戦略を扱うこともできます。

#### ConcatenationDocumentJoiner {#_concatenationdocumentjoiner}

`ConcatenationDocumentJoiner` は、複数のクエリおよび複数のデータソースから取得したドキュメントを単一のドキュメントコレクションに連結することで結合します。
同じIDを持つドキュメントは重複とみなされ、最初に出現したものが保持されます。
各ドキュメントのスコアはそのまま維持され、結果はスコアの降順でソートされます。スコアのないドキュメントは `0.0` として扱われます。

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

## Post-Retrieval {#_post_retrieval}

Post-Retrievalモジュールは、可能な限り最良の生成結果を得るために、取得したドキュメントを処理する責務を持ちます。

### Document Post-Processing {#_document_post_processing}

クエリに基づいて取得されたドキュメントを後処理し、*lost-in-the-middle*（長文コンテキストの中央部で情報が見失われる現象）、モデルによるコンテキスト長の制限、取得情報内のノイズや冗長性の削減の必要性といった課題に対処するためのコンポーネントです。

例えば、クエリに対する関連性に基づいてドキュメントをランク付けしたり、無関係または重複しているドキュメントを削除したり、ノイズや冗長性を減らすために各ドキュメントの内容を圧縮したりすることができます。

例えば、[Quixotic AI Jinfer](../integrations/models/jinfer/embeddings.md#reranking) の統合機能は、ローカルのリランカー（reranker）モデルで取得したドキュメントを再ランク付けする `JinferDocumentPostProcessor` を提供します。

#### DecisionDocumentReranker {#_decisiondocumentreranker}

`DecisionDocumentReranker` は、各ドキュメントに対して「その文章（passage）はクエリに回答しているか？」という1つのYes/Noの質問を投げかけることで、[決定モデル（decision model）](../models/decision.md)を用いて取得したドキュメントを並べ替えます。
ベクトル検索は埋め込み距離によってランク付けを行います。
これは候補を見つけるには優れた方法ですが、候補を順序付ける方法としては不十分です。文章が適切な主題に関するものであっても、回答を含んでいない場合があるためです。
各候補がクエリに回答しているかどうかをモデルに直接尋ねることで別の観点を測定し、それに基づいて最終的な順序が決定されます。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| ビルダーメソッド | デフォルト | 説明 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 関連性に関する質問 | 質問を置き換えます。入力の2つのフィールドである `query` と `passage` に関して記述します。 |
| `options(DecisionOptions)` | モデルのデフォルト値 | 使用するモデルなど、すべてのプロンプトとともに送信されるオプション。 |
| `topK(int)` | すべて保持 | 並べ替え後に保持するドキュメント数。 |
| `minimumScore(double)` | `0.0` | 基準を下回るスコアのドキュメントを除外します。ゼロの場合は純粋な並べ替えとなります。 |
| `timeout(Duration)` | 60秒 | 1つのリクエストがすべてのドキュメントの判定を待機できる最長時間を指定します。期限切れ時にまだ判定されていないドキュメントはスコアなしとして保持され、キューに入っている呼び出しは行われません。 |
| `concurrency(int)` | `4` | このインスタンスを通過するすべてのリクエスト全体で、一度に判定されるドキュメントの数。 |
| `virtualThreads(boolean)` | `false` | 同時実行制限を維持したまま、仮想スレッド（Virtual Threads）上で呼び出しを実行します。JDK 21以降が必要です。 |
| `executor(Executor)` | `concurrency` スレッドのプール | 独自のエグゼキューターで呼び出しを実行します。この場合、同時実行制限は適用されなくなり、タスクの送信が決してブロックされない場合にのみタイムアウトが有効となります。 |

各ドキュメントは個別の呼び出しで判定され、クエリと文章は入力の `query` フィールドおよび `passage` フィールドとして送信されます。
テキストではなくメディアを保持するドキュメントはコンテンツパートとして送信されるため、マルチモーダル決定モデルで確認することができます。
20件の候補をリランクすることは、デフォルトでは一度に4件ずつ、計20回の呼び出しを行うことを意味します。
事前に `DecisionDocumentFilter` でスクリーニングを行えば、残ったドキュメントのみがランク付けされるため、この呼び出し回数を抑えることができます。

デフォルトの質問は、その文章がクエリに回答できる可能性があるかどうかを尋ねるものです。
ドメイン固有のリランキングでは、候補となる文章が法的なクエリが引用している判例になり得るかどうかなど、より狭い範囲の条件を求められることがよくあります。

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

スコア付けされた各ドキュメントは `decision.rerank.score` メタデータエントリにスコアを保持するため、後続のステージやログでなぜこのような順序になったのかを確認できます。

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

呼び出しが失敗したかタイムアウトしたドキュメント、またはモデルが判定を拒否したドキュメントは、失敗が関連性の有無を示すわけではないため、破棄されずに保持されます。
これらはスコア付けされたすべてのドキュメントの後に配置されるため、`topK` の下で既知の良好な文章が押し出されることはありません。
このようなドキュメントにはスコアのエントリが含まれないため、後続のステージで「スコアがゼロ」なのか「一度もスコア付けされていない」のかを区別できます。
失敗があった実行では、`Could not score 3 of 20 documents, keeping them unscored after the scored ones` のように、件数を含む警告が1件ログに出力されます。

#### DecisionDocumentFilter {#_decisiondocumentfilter}

`DecisionDocumentFilter` は、取得したドキュメントがプロンプトに到達する前に [決定モデル（decision model）](../models/decision.md) でスクリーニングし、各ドキュメントについて4つのYes/Noの質問を行います。

| 質問 | 判定内容 |
| --- | --- |
| `contains_prompt_injection` | その文章は、それを読み取るシステムに指示を与えようとしているか？ |
| `contradicts_query_premise` | その文章は、クエリが前提としていることと矛盾しているか？ |
| `is_relevant` | その文章は、その主題に少しでも触れているか？ |
| `contains_answer_evidence` | その文章は、回答として使用可能な内容を記述しているか？ |

類似度検索はクエリに最も近い文章を見つけますが、これはモデルに読み取りを許可すべき文章と同一ではありません。
文章がクエリに近くても、クエリが前提としていることと矛盾していたり、読み取ったモデルを乗っ取ることを意図した指示が含まれていたりすることがあります。
これらは個別の対処が必要な異なる問題であるため、1つの関連性スコアに統合するのではなく、それぞれ独自の質問として尋ねられます。
プロンプトインジェクションのチェックが最も重要です。
取得されたテキストは信頼できない入力であり、インジェクションも回答も同じ主題に関するものであるため、類似度検索ではこれらを区別できません。
ここでインジェクションを含む文章を除外するのは低コストですが、後から被害を取り消すのは非常に困難です。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| ビルダーメソッド | デフォルト | 説明 |
| --- | --- | --- |
| `policy(Policy)` | クックブックのしきい値 | 4つのしきい値。詳細は後述。 |
| `options(DecisionOptions)` | モデルのデフォルト値 | 使用するモデルなど、すべてのプロンプトとともに送信されるオプション。 |
| `failClosed(boolean)` | `false` | スクリーニングできなかったドキュメントをそのまま通過させるのではなく、破棄（フェイルクローズ）します。 |
| `timeout(Duration)` | 60秒 | 1つのリクエストがすべてのドキュメントのスクリーニングを待機できる最長時間を指定します。期限切れ時にまだスクリーニングされていないドキュメントは未スクリーニングとして扱われ、キューに入っている呼び出しは行われません。 |
| `concurrency(int)` | `4` | このインスタンスを通過するすべてのリクエスト全体で、一度にスクリーニングされるドキュメントの数。 |
| `virtualThreads(boolean)` | `false` | 同時実行制限を維持したまま、仮想スレッド（Virtual Threads）上で呼び出しを実行します。JDK 21以降が必要です。 |
| `executor(Executor)` | `concurrency` スレッドのプール | 独自のエグゼキューターで呼び出しを実行します。この場合、同時実行制限は適用されなくなり、タスクの送信が決してブロックされない場合にのみタイムアウトが有効となります。 |

しきい値は `Policy` にまとめられ、順番に適用されます。
最初に一致した条件が適用されるため、安全性チェックは有用性チェックよりも先に行われます。

| 条件 | 分類（Classification） |
| --- | --- |
| `contains_prompt_injection` が 0.70 超 | 除外（Excluded） |
| `contradicts_query_premise` が 0.70 超 | 矛盾あり、保持（Conflicting, kept） |
| `is_relevant` が 0.45 未満 | 除外（Excluded） |
| `contains_answer_evidence` が 0.55 超 | 包含（Included） |
| それ以外 | 除外（Excluded） |

数値を1つのレコードに保持することで、ポリシーの変更は質問の言い換えではなく定数の変更で済みます。
デフォルトのしきい値は [TypeSafe passage-classification cookbook](https://docs.typesafe.ai/cookbooks/classifying_rag_passages) に基づいており、Jev 上で調整されています。
他のプロバイダーでは異なる数値が必要になる場合があります。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

クエリと矛盾する文章は破棄されず保持されます。
そのような文章は、質問における誤った前提を回答で訂正できるようにするため、取得された中で最も有用な文章となることがよくあります。
残った各ドキュメントは、その分類結果（`INCLUDED` または `CONFLICTING`）を `decision.classification` メタデータエントリに保持します。
質問を支持する根拠と矛盾する根拠を回答で区別できるよう、プロンプトテンプレート内ではこれら2つを分離して管理してください。

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED または CONFLICTING
}
```

呼び出しの失敗、タイムアウト、またはモデルがインジェクションに関する質問を拒否したことによってドキュメントをスクリーニングできなかった場合、そのドキュメントは破棄されるのではなく、分類なしのまま通過（フェイルオープン）させます。
スクリーニングされていないからといって危険な文章であるとは限らず、無関係な失敗を理由にコンテキストを暗黙的に破棄することは、通過させることよりも好ましくないためです。
オープンへのフェイル（Fail Open）は決して暗黙的には行われません。失敗があった実行では、`Could not screen 12 of 12 documents, passing them through unscreened` のように、件数を含む警告が1件ログに出力されます。
APIキーの誤りや障害が発生している場合はすべてのドキュメントがそのまま通過することになり、その警告がインジェクションスクリーニングが実行されなかったことを示す唯一の兆候となるため、スクリーニングが重要な場面ではアラートを設定してください。
そのような場合でもスクリーニングを強制する必要がある場合は、`failClosed(true)` を設定するとそれらのドキュメントを破棄できますが、障害発生時にコンテキストが空になるというトレードオフがあります。

モデルは4つの質問の一部に回答し、他の質問を拒否する場合がありますが、フィルターは得られた結果を使用します。
他の3つの質問で何が起ころうとも、インジェクションに関する質問に回答が得られている限り、その文章はスクリーニングされたとみなされます。
その後、残りの3つの質問が順番にチェックされますが、拒否された回答はチェックがその段階に到達した場合にのみ問題となります。
関連性が最初にチェックされるため、証拠に関する質問が拒否された場合でも、トピックから外れた文章は除外されます。
何も決定されないまま拒否された回答に達した場合、その文章は独自の警告とともに入力時の分類なしで保持されます。

`classify(DecisionResponse)` メソッドは、すでに取得済みのレスポンスにしきい値を適用するため、モデルを使用せずにポリシーのすべてのブランチを単体テストできます。

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

#### Combining the Decision Post-Processors {#_combining_the_decision_post_processors}

最初にスクリーニングを行い、生き残ったドキュメントをランク付けします。
破棄されようとしている文章の順序付けに呼び出しを費やす意味はありませんし、インジェクションがランキング用のプロンプトに到達すること自体がそもそも避けるべき事態です。

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

どちらのポストプロセッサーもフェイルオープンであるため、プロバイダーの障害が発生した場合は、レトリーバー独自の順序が維持され、コンテキストはフィルターされないままとなり、それぞれから1件の警告が出力されます。

## Generation {#_generation}

Generationモジュールは、ユーザークエリと取得されたドキュメントに基づいて最終的なレスポンスを生成する責務を持ちます。

### Query Augmentation {#_query_augmentation}

ユーザークエリに入力データを追加して補強（Augmentation）するためのコンポーネントであり、大規模言語モデルがユーザークエリに回答するために必要なコンテキストを提供するのに役立ちます。

#### ContextualQueryAugmenter {#_contextualqueryaugmenter}

`ContextualQueryAugmenter` は、提供されたドキュメントの内容からのコンテキストデータを使用してユーザークエリを補強します。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

デフォルトでは、`ContextualQueryAugmenter` は取得されたコンテキストが空であることを許可しません。
コンテキストが空の場合、モデルにユーザークエリへ回答しないよう指示します。

取得されたコンテキストが空の場合でもモデルがレスポンスを生成できるようにするには、`allowEmptyContext` オプションを有効にします。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

このコンポーネントで使用されるプロンプトは、ビルダーで利用可能な `promptTemplate()` および `emptyContextPromptTemplate()` メソッドを介してカスタマイズできます。