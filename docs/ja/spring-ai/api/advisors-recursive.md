# 再帰的 Advisor

## 再帰的 Advisor とは？ {#_what_is_a_recursive_advisor}

![Advisors Recursive](/spring-ai/advisors-recursive.png)
再帰的 Advisor は、ダウンストリーム（後続）の Advisor チェーンを複数回ループして実行できる特殊なタイプの Advisor です。
このパターンは、次のように特定の条件が満たされるまで LLM を繰り返し呼び出す必要がある場合に役立ちます。

- 呼び出すツールがなくなるまで、ループ内でツール呼び出しを実行する
- 構造化出力を検証し、検証に失敗した場合はリトライする
- リクエストに変更を加えながら評価ロジックを実装する
- リクエストに変更を加えながらリトライロジックを実装する

`CallAdvisorChain.copy(CallAdvisor after)` メソッドは、再帰的 Advisor パターンを実現するための重要なユーティリティです。
このメソッドは、元のチェーン内で指定された Advisor より後にある Advisor のみを含む新しい Advisor チェーンを作成し、再帰的 Advisor が必要に応じてこのサブチェーンを呼び出せるようにします。
このアプローチにより、以下の点が保証されます。

- 再帰的 Advisor がチェーン内の残りの Advisor をループ処理できる
- チェーン内の他の Advisor が各イテレーションを監視およびインターセプトできる
- Advisor チェーンが適切な順序付けと可観測性を維持できる
- 再帰的 Advisor が自身より前にあった Advisor を再実行しない

## 組み込みの再帰的 Advisor {#_built_in_recursive_advisors}

Spring AI には、このパターンを示す 2 つの組み込み再帰的 Advisor が用意されています。

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor` は、`ChatModel` ごとの内部実行に依存するのではなく、Advisor チェーンの一部としてツール呼び出しループを実装します。これはツールが存在する場合は常に `DefaultChatClient` によって自動登録され、`ChatClient` がツール拡張の会話を実行するデフォルトのメカニズムとなります。

主な特徴:

- `ToolExecutionEligibilityChecker` がツール呼び出しの終了を報告するまで、Advisor チェーンをループ処理します。
- `callAdvisorChain.copy(this)` を使用して再帰呼び出し用のサブチェーンを作成します。他の Advisor はすべてのイテレーションを監視およびインターセプトできます。
- ダイレクト返却（return-direct）のサポート: ツールの結果に `returnDirect = true` が設定されている場合、Advisor はループを中断し、ツールの結果を LLM に送り返すことなく呼び出し元に返します。
- `ToolAdvisor` マーカーインターフェースを実装しており、`DefaultChatClient` はこれを使用して「単一ツール Advisor の不変条件（single-tool-advisor invariant）」を適用します。カスタムサブクラスは透過的に代替として登録されます。
- ループの各イテレーションでトークン使用量を累積するため、最終的な `ChatResponse` には最後の呼び出しだけでなく、すべてのモデル呼び出しの累積使用量がレポートされます（[複数ステップのフローにおける累積使用量](./usage-handling.md#_cumulative_usage_across_multi_step_flows) を参照）。

簡単な例:

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

ビルダー API、フックメソッド、構成オプション、メモリ Advisor の順序付けとの相互作用、ユーザー制御の実行パターン、カスタムサブクラスの拡張パターンの詳細については、[`ToolCallingAdvisor`](./tools/tool-calling-advisor.md) を参照してください。

ツールループが広範なツール呼び出しアーキテクチャにどのように適合するかという概念の概要については、[ツール呼び出し: ツール呼び出しループ](./tools.md#the-tool-calling-loop) を参照してください。

`ToolCallingAdvisor` の拡張フックを使用して段階的なツールの開示（progressive tool disclosure）を実装する具体的なサブクラスについては、[ツール検索ツール](./tools/tool-search-tool.md) を参照してください。

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor` は、構造化 JSON 出力を JSON スキーマに対して検証し、検証が失敗した場合は設定可能な試行回数まで呼び出しをリトライします。

主な機能:

- 期待される出力型から JSON スキーマを導出するか、事前指定されたスキーマ文字列を受け入れます。
- スキーマに照らして LLM のレスポンスを検証します。
- 検証が失敗した場合に呼び出しをリトライします（デフォルト: 最大 3 回の試行）。
- リトライ時にモデルが自己修正できるように、プロンプトに検証エラーメッセージを追加します。
- `callAdvisorChain.copy(this)` を使用して再帰呼び出し用のサブチェーンを作成します。
- すべての検証試行でトークン使用量を累積するため、返される `ChatResponse` には最終的な試行だけでなく、すべてのリトライの累積使用量がレポートされます（[複数ステップのフローにおける累積使用量](./usage-handling.md#_cumulative_usage_across_multi_step_flows) を参照）。
- オプションでカスタム `JsonMapper` をサポートします。

この Advisor は `outputType`（スキーマを自動導出）または `outputJsonSchema`（事前指定のスキーマ文字列）で構成できます。これら 2 つのオプションは相互に排他的です。

`outputType` を使用した例:

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(MyResponseType.class)
    .maxRepeatAttempts(3)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

事前指定された JSON スキーマを使用した例:

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

あるいは、`EntityParamSpec` コンシューマーを介して Advisor を手動で構成することなく、`entity()` 呼び出しで直接スキーマ検証を有効にすることもできます。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec.validateSchema());
```

高レベルな使用法については、[スキーマ検証と自己修正](./structured-output/validation.md) を参照してください。

## カスタム再帰 Advisor におけるトークン使用量の累積 {#_accumulating_token_usage_in_custom_recursive_advisors}

再帰的 Advisor は 1 回の呼び出しにつき複数回のモデル呼び出しを実行するため、正しい累積合計をレポートするには各呼び出しのトークン使用量を累積する必要があります。そうしないと、最後の呼び出しの使用量しか呼び出し元に表示されません。
Spring AI は、これを簡単に行うための `org.springframework.ai.chat.client.advisor.UsageAccumulator` を提供しています。
`adviseCall` の呼び出しごとに（またはストリームのサブスクリプションごとに、サブスクリプションローカルを維持するために `Flux.defer` 内で）1 つのインスタンスを作成し、`addRoundResponse(…)` で各ラウンドのレスポンスをまとめ、`applyAccumulatedUsage(…)` で最終レスポンスに累積合計を適用します。

```java
UsageAccumulator usage = new UsageAccumulator();
ChatClientResponse response;
do {
    response = callAdvisorChain.copy(this).nextCall(request);
    usage.addRoundResponse(response.chatResponse());
    // ... 再度ループするかどうかを判断 ...
}
while (loopAgain);
return usage.applyAccumulatedUsage(response);
```

基礎となるトークン計算処理は、`UsageAccumulator` がラップしている `org.springframework.ai.support.UsageCalculator`（`accumulateResponseUsage` および `withUsage`）に存在します。