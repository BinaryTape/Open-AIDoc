# スキーマ検証と自己修正 (Schema Validation &amp; Self-Correction)

デフォルトの [`.entity(…)`](./structured-output.md) 呼び出しは、スキーマに一致する JSON を生成するようモデルに*要求*しますが、それを*強制*することはできません。
モデルが余分なフィールドを返したり、必須フィールドを省略したり、JSON を散文（説明文）で囲んだりすると、パーサーは例外をスローします。

不正な形式の出力を処理する最もシンプルな方法は、それを検出して再試行することです。
Spring AI は、`EntityParamSpec` コンシューマーの単一のスイッチを使用してこれを自動的に行います。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 自己修正ループの仕組み {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` コンシューマーは、自己修正リトライループを有効にします。

1. モデルが応答します。
2. Spring AI が、ターゲット型の JSON スキーマに照らして応答を検証します。
3. 検証に合格すると、型付けされたレコードが返されます。
4. 検証に失敗した場合、検証エラー（例: 「missing required field `actor`」、「expected `array`, got `string`」）がユーザープロンプトに追加され、呼び出しが再発行されます（デフォルトで最大 3 回試行）。

モデルは再試行のたびに*具体的な*エラーを確認できるため、2 回目の試行は盲目的な再試行にはなりません。モデルは何が間違っていたかを把握し、修正することができます。

![Structured Output Self-Correction Loop](/spring-ai/structured-output-self-correction.png)

これは、`validateSchema()` を呼び出したときに自動登録される[再帰 Advisor (recursive advisor)](../advisors-recursive.md) である `StructuredOutputValidationAdvisor` によって実現されています。
何も接続する必要はありません。このスイッチが設定のすべてです。

::: info
`validateSchema()` がアクティブな場合、ストリーミングはサポートされません。
検証を行うには、Advisor が完全な応答を必要とするためです。
:::

## Advisor のカスタマイズ {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor` はデフォルトで**3 回の再試行**を行い、Spring AI のデフォルトの `JsonMapper` を使用します。
試行回数の増加、事前定義されたスキーマ、別のマッパーなどのカスタマイズを行うには、独自のインスタンスを構築して `ChatClient` に登録します。
明示的に登録された Advisor は、自動登録されたものを置き換えます。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

Advisor は `outputType`（スキーマを自動生成）または `outputJsonSchema`（事前に提供されたスキーマ文字列）を介して設定できます。この 2 つのオプションは排他的です。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

主な動作:

- 期待される出力型から JSON スキーマを導出するか、事前に提供されたスキーマ文字列を受け入れます。
- JSON Schema `DRAFT_2020_12` を使用して、LLM の応答をスキーマに対して検証します。
- 検証が失敗した場合に呼び出しを再試行します（デフォルト: 最大 3 回の試行）。
- 再試行時にプロンプトを検証エラーメッセージで拡張し、モデルの自己修正を支援します。
- モデルの出力ではない応答（ツール呼び出しやガードレール Advisor の拒絶など）は、検証や再試行を行わずにそのまま返します。
  ガードレールはその拒絶を `GuardrailRefusal.FINISH_REASON` 終了理由でマークします。
  その後、`entity(…)` は変換に失敗する代わりに、拒絶情報を含む `GuardrailRefusalException` をスローします。
- セーフティフィルターやモデルの拒絶によって停止された応答は再試行しません。検証エラーが原因で無効になっているわけではないためです（[終了理由のカテゴリ](../chatclient.md#finish-reason-categories) を参照）。
- すべての検証試行でトークン使用量を累積するため、返される `ChatResponse` には最終的な試行だけでなく、すべての再試行の累積使用量が報告されます（[マルチステップフロー全体での累積使用量](../usage-handling.md#_cumulative_usage_across_multi_step_flows) を参照）。
- オプションでカスタム `JsonMapper` をサポートします。

この Advisor の背後にある再帰 Advisor のメカニズムの詳細については、[`StructuredOutputValidationAdvisor`](../advisors-recursive.md#structured-output-validation-advisor) を参照してください。

## プロバイダーネイティブの出力との組み合わせ {#_combining_with_provider_native_output}

`validateSchema()` は*応答側*のセーフティネットです。事後的に不正な出力をキャッチして再試行します。
[`useProviderStructuredOutput()`](./native.md) は、それを補完する*リクエスト側*の制約です。
この 2 つは自然に組み合わせることができます。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

これは、ネイティブの強制が部分的にしか機能しないプロバイダーのエッジケース（たとえば、JSON の代わりにプレーンテキストの推論トレースを出力する可能性がある Ollama 推論モデルなど）で特に役立ちます。
[既知の制限事項](./native.md#_known_limitations) を参照してください。