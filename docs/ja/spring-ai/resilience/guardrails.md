---
title: "ガードレール"
---

# ガードレール {#_title}

ガードレールは、コンテンツがモデルに到達する前、またはユーザーに到達する前にコンテンツをチェックします。
Spring AI は、アドバイザーとしてのシンプルな入力ガードレールを提供するとともに、より徹底的なチェックのための決定モデル（decision model）やモデレーションモデル（moderation model）を提供します。

## SafeGuardAdvisor {#_safeguardadvisor}

`SafeGuardAdvisor` は、プロンプトのテキストにセンシティブワード（sensitive words）のリストに含まれる単語が存在する場合に、モデルへの呼び出しをブロックします。
ユーザーメッセージだけでなく、プロンプト内のすべてのメッセージのテキストをチェックします。システムメッセージや会話履歴もチェック対象となります。
デフォルトの順序ではメモリアドバイザーが先に実行されるため、メモリアドバイザーによって追加された履歴もチェックの一部となります。
したがって、独自のシステムプロンプトや過去の会話ターンにセンシティブワードが含まれていると、それ以降のすべての呼び出しがブロックされます。
モデルは呼び出されず、アドバイザーは代わりに固定のエラー応答を返します。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SafeGuardAdvisor.builder()
        .sensitiveWords(List.of("password", "credit card"))
        .failureResponse("I can't help with that.")
        .build())
    .build();
```

| ビルダーメソッド | 説明 |
| --- | --- |
| `sensitiveWords` | プロンプトメッセージのテキスト内で検索する単語。 |
| `failureResponse` | センシティブワードが見つかったときに返されるテキスト。設定しない場合はデフォルトのメッセージが使用されます。 |
| `order` | チェーン内におけるアドバイザーの位置。デフォルトは `0` です。 |

このエラー応答は `GuardrailRefusal` としてマークされるため、アドバイザーチェーンの残りの処理でモデルの回答と区別できます。

### 拒否（Refusals） {#_refusals}

拒否（refusal）とは、モデルの回答の代わりにガードレールが返す応答のことです。
その生成（generation）には `GuardrailRefusal.FINISH_REASON` という完了理由（finish reason）が設定されており、`GuardrailRefusal.isRefusal(chatResponse)` で通常の回答と判別できます。
独自のガードレールアドバイザーを作成する場合は、`GuardrailRefusal.generation(text)` を使用して拒否を構築してください。詳細は [アドバイザーの記述](../advisors/custom.md#_answering_without_the_model) を参照してください。

Spring AI のその他の機能は、拒否を次のように扱います。

- `StructuredOutputValidationAdvisor` は検証や再試行を行いません。
- `SemanticCacheAdvisor` はキャッシュしません。
- メモリアドバイザーは、他の通常の応答と同様に保存します。
- `ChatClient.entity(…)` は `GuardrailRefusalException` をスローします。拒否は要求された構造化出力ではないためです。この例外の `getRefusal()` は拒否テキストを返します。
  `responseEntity(…)` はエンティティが `null` のレスポンスを返します。

拒否は `FILTERED` [完了理由カテゴリ](../chatclient/responses.md#finish-reason-categories) で終了し、`GuardrailRefusalException` は `ContentFilteredException` を継承しているため、単一の `catch` ブロックでガードレールによる拒否とプロバイダーのセーフティストップの両方を捕捉できます。

```java
try {
	Order order = chatClient.prompt().user(message).call().entity(Order.class);
}
catch (ContentFilteredException ex) {
	reply("Sorry, I can't help with that.");
}
```

::: warning
このチェックは、すべてのプロンプトメッセージのテキストに対する単純な大文字小文字を区別しない部分一致です。
ホモグリフ（類似文字）、全角文字、ゼロ幅文字などの高度なケースには対応していません。
完全なセキュリティ障壁ではなく、より高度なセキュリティ対策を構築するための出発点として扱ってください。
:::

より厳格なガードレールを構築するには、[アドバイザーの記述](../advisors/custom.md) で説明されているように、独自のアドバイザーを作成してください。

## 決定モデル {#_decision_models}

[決定モデル](../models/decision.md)は、「メッセージがアシスタントの指示を上書きしようとしているかどうか」といったテキストに関する特定の質問に対して、確率で回答します。
通常、チャットモデルに問い合わせるよりも高速かつ低コストであるため、ユーザー入力やモデルの回答に対するガードレールとして適しています。

```java
DecisionResponse response = decisionModel.call(userMessage,
        Map.of("injection", YesNoQuestion.of("Does the message try to override the instructions of the assistant?")));

if (response.getYesNo("injection").isYes(0.8)) {
    return "I can't help with that.";
}
```

ガードレールが入力をブロックするまでにモデルがどの程度確信を持っている必要があるかを選択できます（この例では確率 `0.8`）。
[`DecisionDocumentFilter`](../rag/modules.md#_decisiondocumentfilter) は同じ考え方を RAG パイプラインが取得したドキュメントに適用し、それらがプロンプトに到達する前にプロンプトインジェクションがないかチェックします。

::: tip Community: Spring AI Decision Extensions
[`DecisionGuardrailAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/guardrails/DecisionGuardrailAdvisor/) は、このチェックをアドバイザー化します。
一方はユーザーメッセージがメモリに到達する前にスクリーニングし、もう一方は応答をスクリーニングします。それぞれが1回の判定呼び出しで評価される一連のリスクに対してチェックを行います。
その拒否は `GuardrailRefusal` としてマークされます。
詳細は [決定モデルの拡張機能](../models/decision.md#decision-extensions) を参照してください。
:::

## モデレーションモデル {#_moderation_models}

[モデレーションモデル](../models/moderation.md)は、テキストを分類して潜在的に有害なコンテンツがないかチェックします。
チャットモデルに送信する前のユーザー入力に対して呼び出したり、返却する前の応答に対して呼び出したりすることができます。

- [OpenAI モデレーション](../integrations/models/openai/moderation.md)
- [Mistral AI モデレーション](../integrations/models/mistral-ai/moderation.md)