# スキーマ検証 &amp; 自己修正

デフォルトの [`.entity(…)`](./index.md) 呼び出しは、スキーマに一致する JSON を生成するようモデルに*要求*しますが、それを*強制*することはできません。
モデルが余分なフィールドを返したり、必須フィールドを省略したり、JSON を散文でラップしたりすると、パーサーは例外をスローします。

不正な形式の出力を処理する最もシンプルな方法は、それを検出して再試行することです。
Spring AI では、`EntityParamSpec` コンシューマーの単一のスイッチを使用してこれを自動的に行います。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 自己修正ループの仕組み {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` コンシューマーは、自己修正の再試行ループを有効にします。

1. モデルが応答します。
2. Spring AI は、ターゲット型の JSON スキーマに照らして応答を検証します。
3. 検証に合格すると、型付けされたレコードが返されます。
4. 検証に失敗した場合、検証エラー（例えば、「missing required field ``actor`」、「expected `array``, got `string`」など）がユーザープロンプトに追加され、呼び出しが再実行されます。
   デフォルトでは、呼び出しは最大 3 回繰り返されるため、モデルは最大 4 回呼び出されます。

モデルは再試行のたびに*具体的な*エラーを確認できるため、2 回目の試行は盲目的な再試行ではありません。モデルは何が問題だったのかを認識し、修正することができます。

![Structured Output Self-Correction Loop](/spring-ai/structured-output-self-correction.png)

これは、`validateSchema()` を呼び出したときに自動登録される[再帰的アドバイザー（Recursive Advisor）](../advisors/recursive.md)である `StructuredOutputValidationAdvisor` によって機能します。
何も接続する必要はありません。このスイッチが設定のすべてです。

::: info
`validateSchema()` が有効な場合、ストリーミングはサポートされません。
アドバイザーが検証を行うには、完全な応答が必要となるためです。
:::

## アドバイザーのカスタマイズ {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor` は、初回の呼び出し後に**最大 3 回の再試行**を行うのがデフォルトで、Spring AI のデフォルトの `JsonMapper` を使用します。
試行回数を増やしたり、事前定義されたスキーマを提供したり、別のマッパーを使用したりするなど、カスタマイズを行う場合は、独自のインスタンスを構築して `ChatClient` に登録します。

明示的に登録されたアドバイザーは、`validateSchema()` が追加するアドバイザーを置き換えるわけではありません。両方を指定すると 2 つのバリデーターが実行され、それぞれが独自の再試行回数を持つことになります。
`validateSchema()` を呼び出す**代わりに**独自のアドバイザーを登録し、`entity(…)` をそれなしで呼び出してください。

デフォルトのアドバイザーは、`content()` など、この型を要求しない呼び出しを含め、`ChatClient` を介して行われるすべての呼び出しを検証します。
以下の例のように、この型専用で使用される `ChatClient` に対してのみ `defaultAdvisors(…)` で登録してください。
それ以外の場合は、`.advisors(validationAdvisor)` を使用して単一の呼び出しに追加します。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

アドバイザーは、`outputType`（スキーマが自動的に導出される）または `outputJsonSchema`（事前に指定されたスキーマ文字列）を介して設定できます。これら 2 つのオプションは排他的です。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

主な動作:

- 期待される出力型から JSON スキーマを導出するか、事前に指定されたスキーマ文字列を受け入れます。
- JSON Schema `DRAFT_2020_12` を使用して、LLM の応答をスキーマに照らして検証します。
- 検証が失敗した場合に呼び出しを再試行します（デフォルト: 最大 3 回の繰り返し、合計で最大 4 回の呼び出し）。
- 再試行時にプロンプトを検証エラーメッセージで拡張し、モデルの自己修正を支援します。
- ツール呼び出しやガードレールアドバイザーの拒否など、モデルの出力ではない応答は、検証や再試行を行わずにそのまま返します。
  ガードレールは、その拒否を `GuardrailRefusal.FINISH_REASON` 終了理由でマークします。
  その後、`entity(…)` は変換に失敗するのではなく、拒否情報を含む `GuardrailRefusalException` をスローします。
- 安全フィルターやモデルの拒否によって停止した応答は再試行しません。検証エラーが原因で無効になっているわけではないためです（[終了理由のカテゴリ](../chatclient/responses.md#finish-reason-categories)を参照）。
- 各検証試行全体のトークン使用量を累積するため、返される `ChatResponse` は最終的な試行のみではなく、すべての再試行の累積使用量を報告します（[マルチステップフロー全体での累積使用量](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows)を参照）。
- オプションでカスタム `JsonMapper` をサポートします。

このアドバイザーの背後にある再帰的アドバイザーの仕組みの詳細については、[`StructuredOutputValidationAdvisor`](../advisors/recursive.md#structured-output-validation-advisor) を参照してください。

## プロバイダーネイティブ出力との組み合わせ {#_combining_with_provider_native_output}

`validateSchema()` は*レスポンス側*のセーフティネットであり、事後的に不正な出力をキャッチして再試行します。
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

これは、JSON ではなくプレーンテキストの推論トレースを出力する可能性がある Ollama 推論モデルなど、ネイティブの強制が不完全なプロバイダーのエッジケースで特に役立ちます。
[既知の制限事項](./native.md#_known_limitations)を参照してください。