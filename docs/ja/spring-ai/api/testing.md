# 評価テスト

AIアプリケーションのテストでは、AIモデルがハルシネーション（事実に基づかない誤った応答）を生成していないことを確認するために、生成されたコンテンツを評価する必要があります。

応答を評価する1つの方法は、評価にAIモデル自身を使用することです。評価に最適なAIモデルを選択してください。これは、応答の生成に使用されたモデルと同じである必要はありません。

応答を評価するためのSpring AIインターフェースは `Evaluator` であり、次のように定義されています：

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

評価への入力は、次のように定義された `EvaluationRequest` です：

```java
public class EvaluationRequest {

	private final String userText;

	private final List<Content> dataList;

	private final String responseContent;

	public EvaluationRequest(String userText, List<Content> dataList, String responseContent) {
		this.userText = userText;
		this.dataList = dataList;
		this.responseContent = responseContent;
	}

  ...
}
```

- `userText`: ユーザーからの生入力を表す `String`
- `dataList`: 検索拡張生成（Retrieval Augmented Generation: RAG）などから生入力に追加されたコンテキストデータ。
- `responseContent`: AIモデルの応答コンテンツを表す `String`

## Relevancy Evaluator {#_relevancy_evaluator}

`RelevancyEvaluator` は `Evaluator` インターフェースの実装であり、提供されたコンテキストに対するAI生成応答の関連性を評価するように設計されています。このエバリュエーターは、取得されたコンテキストに関して、AIモデルの応答がユーザー入力に関連しているかどうかを判断することで、RAGフローの品質評価を支援します。

この評価は、ユーザー入力、AIモデルの応答、およびコンテキスト情報に基づいています。プロンプトテンプレートを使用して、応答がユーザー入力およびコンテキストに関連しているかどうかをAIモデルに問い合わせます。

以下は、`RelevancyEvaluator` で使用されるデフォルトのプロンプトテンプレートです：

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
`.promptTemplate()` ビルダーメソッドを介して独自の `PromptTemplate` オブジェクトを指定することで、プロンプトテンプレートをカスタマイズできます。詳細は [カスタムテンプレート](#_custom_template) を参照してください。
:::

## 統合テストでの使用法 {#_usage_in_integration_tests}

以下は、`RetrievalAugmentationAdvisor` を使用したRAGフローの結果を検証する、統合テストでの `RelevancyEvaluator` の使用例です：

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
        // AIモデルの応答
        chatResponse.getResult().getOutput().getText()
    );

    RelevancyEvaluator evaluator = new RelevancyEvaluator(ChatClient.builder(chatModel));

    EvaluationResponse evaluationResponse = evaluator.evaluate(evaluationRequest);

    assertThat(evaluationResponse.isPass()).isTrue();
}
```

Spring AIプロジェクトには、`QuestionAnswerAdvisor`（[テスト](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java) を参照）や `RetrievalAugmentationAdvisor`（[テスト](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java) を参照）の機能をテストするために `RelevancyEvaluator` を使用している統合テストがいくつか用意されています。

### カスタムテンプレート {#_custom_template}

`RelevancyEvaluator` は、デフォルトのテンプレートを使用して評価用のプロンプトをAIモデルに送信します。`.promptTemplate()` ビルダーメソッドを介して独自の `PromptTemplate` オブジェクトを指定することで、この動作をカスタマイズできます。

カスタム `PromptTemplate` では、任意の `TemplateRenderer` 実装を使用できます（デフォルトでは、[StringTemplate](https://www.stringtemplate.org/) エンジンに基づいた `StPromptTemplate` が使用されます）。重要な要件として、テンプレートには次のプレースホルダーが含まれている必要があります。

- ユーザーの質問を受け取る `query` プレースホルダー。
- AIモデルの応答を受け取る `response` プレースホルダー。
- コンテキスト情報を受け取る `context` プレースホルダー。

## FactCheckingEvaluator {#_factcheckingevaluator}

FactCheckingEvaluatorはEvaluatorインターフェースのもう1つの実装であり、提供されたコンテキストに対するAI生成応答の事実としての正確性を評価するように設計されています。このエバリュエーターは、特定の主張（claim）が提供されたコンテキスト（document）によって論理的に裏付けられているかどうかを検証することで、AIの出力におけるハルシネーションを検出および軽減するのに役立ちます。

「claim」と「document」がAIモデルに提示されて評価が行われます。BespokeのMinicheckなど、この目的に特化したより小型で効率的なAIモデルが利用可能であり、GPT-4のようなフラグシップモデルと比較して、これらのチェックを実行するコストを削減するのに役立ちます。MinicheckはOllama経由でも利用できます。

### 使用法 {#_usage}

FactCheckingEvaluatorのコンストラクターは、引数としてChatClient.Builderを受け取ります：

```java
public FactCheckingEvaluator(ChatClient.Builder chatClientBuilder) {
  this.chatClientBuilder = chatClientBuilder;
}
```

このエバリュエーターは、ファクトチェック用に次のプロンプトテンプレートを使用します：

```text
Document: {document}
Claim: {claim}
```

ここで、`{document}` はコンテキスト情報、`{claim}` は評価対象となるAIモデルの応答です。

### 例 {#_example}

以下は、OllamaベースのChatModel、特にBespoke-MinicheckモデルでFactCheckingEvaluatorを使用する方法の例です：

```java
@Test
void testFactChecking() {
  // Ollama APIのセットアップ
  OllamaApi ollamaApi = new OllamaApi("http://localhost:11434");

  ChatModel chatModel = new OllamaChatModel(ollamaApi,
				OllamaChatOptions.builder().model(BESPOKE_MINICHECK).numPredict(2).temperature(0.0d).build())

  // FactCheckingEvaluatorの作成
  var factCheckingEvaluator = new FactCheckingEvaluator(ChatClient.builder(chatModel));

  // コンテキストと主張の例
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // EvaluationRequestの作成
  EvaluationRequest evaluationRequest = new EvaluationRequest(context, Collections.emptyList(), claim);

  // 評価の実行
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```