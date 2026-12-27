# Evaluator

AIアプリケーションをテストする際には、AIモデルがハルシネーション（幻覚）による回答を生成していないことを確認するために、生成されたコンテンツを評価する必要があります。

回答を評価する1つの方法は、AIモデル自体を使用して評価を行うことです。
評価には最適なAIモデルを選択してください。これは回答の生成に使用したモデルと同じである必要はありません。

回答を評価するためのSpring AIインターフェースは `Evaluator` であり、次のように定義されています。

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

評価への入力は、以下のように定義されている `EvaluationRequest` です。

```java
public class EvaluationRequest {

	private final String userText;

	private final List<Document> dataList;

	private final String responseContent;

	public EvaluationRequest(String userText, List<Document> dataList, String responseContent) {
		this.userText = userText;
		this.dataList = dataList;
		this.responseContent = responseContent;
	}

  ...
}
```

- `userText`: `String` 型のユーザーからの未加工（生）の入力
- `dataList`: 検索拡張生成（RAG: Retrieval Augmented Generation）によって取得されたドキュメントなど、`Document` のリストとしてのコンテキストデータ
- `responseContent`: `String` 型のAIモデルの回答コンテンツ

::: tip Community: Spring AI Decision Extensions
[`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/) は、[ディシジョンモデル（decision model）](../models/decision.md) を使用して `Evaluator` を実装しています。
チャットモデルにプロンプトを送信してその判定をパースする代わりに、回答に対して型付きの質問を行います。
詳細は [ディシジョンモデルの構築](../models/decision.md#decision-extensions) を参照してください。
:::

## Relevancy Evaluator {#_relevancy_evaluator}

`RelevancyEvaluator` は `Evaluator` インターフェースの実装であり、提供されたコンテキストに対するAI生成回答の関連性を評価するように設計されています。
このエバリュエーターは、取得されたコンテキストに照らし合わせてAIモデルの回答がユーザーの入力に関連しているかどうかを判定することで、RAGフローの品質評価を支援します。

評価はユーザー入力、AIモデルの回答、およびコンテキスト情報に基づいて行われます。
プロンプトテンプレートを使用して、回答がユーザー入力およびコンテキストに関連しているかどうかをAIモデルに問い合わせます。

以下は、`RelevancyEvaluator` で使用されるデフォルトのプロンプトテンプレートです。

```text
Your task is to evaluate if the response for the query
is in line with the context information provided.

You have two options to answer. Either YES or NO.

Answer YES, if the response for the query
is in line with context information otherwise NO.

Query:
{query}

Response:
{response}

Context:
{context}

Answer:
```

::: info
`.promptTemplate()` ビルダーメソッドを介して独自の `PromptTemplate` オブジェクトを提供することで、プロンプトテンプレートをカスタマイズできます。
詳細は [カスタムテンプレート](#_custom_template) を参照してください。
:::

## 統合テストでの使用方法 {#_usage_in_integration_tests}

以下は、`RetrievalAugmentationAdvisor` を使用したRAGフローの結果を検証する、統合テストでの `RelevancyEvaluator` の使用例です。

```java
@Test
void evaluateRelevancy() {
    String question = "Where does the adventure of Anacletus and Birba take place?";

    RetrievalAugmentationAdvisor ragAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(pgVectorStore)
            .build())
        .build();

    ChatResponse chatResponse = ChatClient.builder(chatModel).build()
        .prompt(question)
        .advisors(ragAdvisor)
        .call()
        .chatResponse();

    EvaluationRequest evaluationRequest = new EvaluationRequest(
        // 元のユーザーの質問
        question,
        // RAGフローから取得されたコンテキスト
        chatResponse.getMetadata().get(RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT),
        // AIモデルの回答
        chatResponse.getResult().getOutput().getText()
    );

    RelevancyEvaluator evaluator = new RelevancyEvaluator(ChatClient.builder(chatModel));

    EvaluationResponse evaluationResponse = evaluator.evaluate(evaluationRequest);

    assertThat(evaluationResponse.isPass()).isTrue();
}
```

Spring AIプロジェクト内には、`RelevancyEvaluator` を使用して `QuestionAnswerAdvisor`（[テストコード](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java) を参照）や `RetrievalAugmentationAdvisor`（[テストコード](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java) を参照）の機能をテストする統合テストがいくつか用意されています。

### カスタムテンプレート {#_custom_template}

`RelevancyEvaluator` はデフォルトのテンプレートを使用して、評価のためにAIモデルにプロンプトを送信します。
この動作は、`.promptTemplate()` ビルダーメソッドを介して独自の `PromptTemplate` オブジェクトを指定することでカスタマイズできます。

カスタムの `PromptTemplate` では、任意の `TemplateRenderer` 実装を使用できます。
デフォルトでは、[StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StTemplateRenderer` が使用されます。
テンプレートには次のプレースホルダーを含める必要があります。

- ユーザーの質問を受け取るための `query` プレースホルダー
- AIモデルの回答を受け取るための `response` プレースホルダー
- コンテキスト情報を受け取るための `context` プレースホルダー

## FactCheckingEvaluator {#_factcheckingevaluator}

FactCheckingEvaluatorは、`Evaluator` インターフェースのもう1つの実装であり、提供されたコンテキストに対するAI生成回答の事実関係の正確性を評価するように設計されています。
このエバリュエーターは、指定された言明（claim）が提供されたコンテキスト（document）によって論理的に裏付けられているかどうかを検証することで、AI出力におけるハルシネーションの検出と低減を支援します。

「claim」と「document」は評価のためにAIモデルに提示されます。
この目的に特化した、より小型で効率的なAIモデル（BespokeのMinicheckなど）が利用可能であり、GPT-4のようなフラグシップモデルと比較してこれらのチェックを実行するコストを削減できます。
MinicheckはOllama経由でも利用可能です。

### 使用方法 {#_usage}

エバリュエーターは `FactCheckingEvaluator.builder(ChatClient.Builder)` で作成します。
ジャッジ（判定役）がBespoke Minicheckモデルの場合は、代わりに `FactCheckingEvaluator.forBespokeMinicheck(ChatClient.Builder)` を使用します。

```java
// 汎用モデルをジャッジとして使用
FactCheckingEvaluator evaluator = FactCheckingEvaluator.builder(ChatClient.builder(chatModel)).build();

// Bespoke Minicheckをジャッジとして使用
FactCheckingEvaluator minicheckEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));
```

`builder(…)` で構築されたエバリュエーターは、以下のプロンプトテンプレートを使用します。
ビルダーの `evaluationPrompt(String)` を使用して置き換えることができます。

```text
Evaluate whether or not the following claim is supported by the provided document.
Respond with "yes" if the claim is supported, or "no" if it is not.

Document:
{document}

Claim:
{claim}
```

`forBespokeMinicheck(…)` のエバリュエーターは、Bespoke Minicheckのトレーニング対象である入力形式に従い、ドキュメントと言明のみを送信します。

`{document}` はコンテキスト情報です。これはリクエストの `dataList` にあるドキュメントのテキストを行区切り文字で結合したものです。
`{claim}` は評価対象となるAIモデルの回答であり、リクエストの `responseContent` です。
ジャッジが `yes` と回答した場合に評価は合格となります。

### 例 {#_example}

以下は、OllamaベースのChatModel、特にBespoke-MinicheckモデルでFactCheckingEvaluatorを使用する方法の例です。

```java
@Test
void testFactChecking() {
  // Ollama APIのセットアップ
  OllamaApi ollamaApi = OllamaApi.builder().baseUrl("http://localhost:11434").build();

  ChatModel chatModel = OllamaChatModel.builder()
      .ollamaApi(ollamaApi)
      .options(OllamaChatOptions.builder().model("bespoke-minicheck").numPredict(2).temperature(0.0d).build())
      .build();

  // FactCheckingEvaluatorの作成
  var factCheckingEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));

  // コンテキストと言明（claim）の例
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // EvaluationRequestを作成: コンテキストがdocument、claimがresponseとなる
  EvaluationRequest evaluationRequest = new EvaluationRequest(List.of(new Document(context)), claim);

  // 評価の実行
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```