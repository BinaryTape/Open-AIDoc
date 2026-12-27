# 構造化出力

大規模言語モデルは、テキストを入力としてテキストを出力するシステムです。
ダウンストリームのコードが特定のフィールドに基づいてルーティングしたり、値を永続化したり、結果に応じて分岐したりする必要が生じた瞬間、そのテキストは型付けされたレコードへと変換されなければなりません。
**構造化出力（Structured output）**はそのギャップを埋めるものです。モデルはスキーマに従ったテキストを生成するように誘導され、アプリケーションはそのテキストをパースして、コードベースの他の部分が通常のドメイン型と同じように扱える型付きオブジェクトに戻します。

Spring AIは、[`ChatClient`](../chatclient/index.md)のFluent API上で`.entity(…)`を介して構造化出力を直接公開しています。
受け取りたい形状に応じたJavaの型を定義するだけで、残りはSpring AIが処理します。指定した型からJSONスキーマが生成され、モデルにはそれに従うよう指示が出され、レスポンスはその型へとデシリアライズされます。

このページでは、高レベルな`ChatClient`の手法について説明します。
信頼性向上のためのスイッチや低レベルAPIについては、以下を参照してください。

- [スキーマ検証と自己修正（Schema Validation &amp; Self-Correction）](./validation.md) — 不正な形式の出力を検知し、`validateSchema()`で自動的に再試行します。
- [プロバイダーネイティブの構造化出力（Provider-Native Structured Output）](./native.md) — `useProviderStructuredOutput()`を使用してプロバイダーのAPIレベルでスキーマを強制します。
- [出力コンバーター（Output Converters）](./converters.md) — 低レベルの`StructuredOutputConverter` API、組み込みコンバーター、およびカスタム/非JSONコンバーターについて説明します。

## 型付きレスポンス {#_typed_response}

受け取りたい形状に対応するJavaのレコードを定義します。

```java
record ActorsFilms(String actor, List<String> movies) {}
```

`ChatClient`に値を格納するよう要求します。
未加工のテキスト応答を返す`.content()`で呼び出しを終了する代わりに、`.entity(…)`で終了し、ターゲットの型を渡します。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

結果として型付けされた`ActorsFilms`が得られ、コードの残りの部分に渡すことができます。

```java
films.actor();     // "Tom Hanks"
films.movies();    // ["Forrest Gump", "Cast Away", ...]
```

背後では、Spring AIが3つの処理を行いました。
スキーマジェネレーターが`ActorsFilms`レコードをJSONスキーマに変換しました。
そのスキーマを含むフォーマット指示が、プロンプトのユーザーメッセージに追加されました。
モデルからのJSON回答が型コンバーターに渡され、元のレコードへとパースされました。

![Structured Output Basic Flow](/spring-ai/structured-output-basic.png)

これはSpring AIがサポートするすべてのモデルで動作し、プロバイダー固有の要素はありません。

::: info
`.entity(…)`は`.call()`専用です。
型付きパースには完全なレスポンスが必要となるため、ストリーミングパスでは利用できません（`.stream()`は型付きオブジェクトではなくテキストチャンクを返します）。
これは、このページにあるすべてのバリエーション（`Class`、`ParameterizedTypeReference`、カスタムコンバーター、信頼性スイッチの有無にかかわらず）に適用されます。
:::

デフォルトの`.entity(…)`呼び出しには保証がありません。
モデルはスキーマに一致するJSONを生成するよう*求められている*だけであり、*強制されている*わけではありません。
ほとんどの場合は従いますが、余分なフィールドを返したり、必須フィールドを省略したり、JSONを文章で囲んだりすることがあり、その場合パーサーが例外をスローします。
以下の2つのスイッチは、この問題に対処します。

## ジェネリック型: List、Mapなど {#_generic_types_lists_maps_and_beyond}

`.entity(Class)`は具象クラス用です。
`List<ActorsFilms>`や`Map<String, ActorsFilms>`などのジェネリック型には、`ParameterizedTypeReference`を使用します。

```java
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for three random actors.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

## 信頼性スイッチ: `EntityParamSpec` {#_reliability_switches_entityparamspec}

すべての`.entity(…)`（および`.responseEntity(…)`）のオーバーロードは、構成可能で独立した2つの動作を有効にする任意の`Consumer<EntityParamSpec>`を受け取ります。

### 不正な形式の出力で失敗させない: `validateSchema()` {#_dont_fail_on_malformed_output_validateschema}

`validateSchema()`は、自己修正リトライループを有効にします。
Spring AIは、エンティティのスキーマに対してレスポンスを検証します。
検証に失敗した場合、具体的なエラーがプロンプトに追加され、呼び出しが再実行されます。
デフォルトでは、呼び出しは最大3回繰り返されるため、モデルは最大4回呼び出されます。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

リトライループの仕組みやカスタマイズ方法については、[スキーマ検証と自己修正（Schema Validation &amp; Self-Correction）](./validation.md)を参照してください。

### アップストリームでのより強力な保証: `useProviderStructuredOutput()` {#_stronger_upstream_guarantees_useproviderstructuredoutput}

`useProviderStructuredOutput()`はスキーマをプロバイダーにAPIレベルの制約として送信するため、プロンプトの指示に依存するのではなく、プロバイダーのランタイムが適合性を強制します。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

これには、基盤となるモデルがネイティブの構造化出力をサポートしている必要があります。
サポートされているプロバイダーや制限事項については、[プロバイダーネイティブの構造化出力（Provider-Native Structured Output）](./native.md)を参照してください。

### 両方の組み合わせ {#_combining_both}

2つのスイッチは異なる問題を解決し、自然に組み合わせることができます。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

`useProviderStructuredOutput()`は、APIレベルでモデルを制約することにより、不正な形式の出力が発生する可能性を最小限に抑えます。
`validateSchema()`は、残りのケース（プロバイダーのエッジケースや推論モデル特有の癖など）を捕捉し、自動的に修正します。
ダウンストリームのコードが形式のズレ（shape drift）を許容できない場合は、両方を活用してください。

## 完全なレスポンスの取得 {#_getting_the_full_response}

`.entity(…)`はパースされたオブジェクトのみを返します。
トークン使用量、オブザーバビリティのメタデータ、あるいはエンティティ以外の情報のために、基底となる`ChatResponse`も必要な場合は、`.responseEntity(…)`を使用します。

```java
ResponseEntity<ChatResponse, ActorsFilms> result = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .responseEntity(ActorsFilms.class);

ActorsFilms films = result.entity();
ChatResponse raw = result.response();
long totalTokens = raw.getMetadata().getUsage().getTotalTokens();
```

これには`.entity(…)`と同じオーバーロードのセットが用意されており、`Class`、`ParameterizedTypeReference`、カスタム`StructuredOutputConverter`、および`EntityParamSpec`コンシューマーのすべてが適用されます。

## カスタムおよび非JSON出力 {#_custom_and_non_json_output}

組み込みのJSONパースでは不十分な場合（モデルがJSONをMarkdownフェンスで囲んでしまう場合や、YAMLやCSVなどの非JSON形式が必要な場合など）は、独自の`StructuredOutputConverter<T>`を`.entity(…)`に渡します。
詳細は[出力コンバーター（Output Converters）](./converters.md)を参照してください。

## チートシート {#_cheat_sheet}

| 必要なこと | 使用するもの |
| --- | --- |
| デフォルト — すべてのプロバイダーで動作 | `.entity(Type.class)` |
| `List<T>`や`Map<K,V>`のようなジェネリック型 | `.entity(new ParameterizedTypeReference<…>() {})` |
| 不正な形式の出力でも失敗させない | `.entity(Type.class, spec -> spec.validateSchema())` |
| プロバイダーによる強力なアップストリーム保証 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput())` |
| 両方 — リクエスト制約 + レスポンス再試行 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput().validateSchema())` |
| エンティティと共にトークン使用量/メタデータを取得 | `.responseEntity(…)`（同じオーバーロード） |
| モデルがJSONをMarkdownフェンスで囲む、または非JSON形式の場合 | [`StructuredOutputConverter<T>`](./converters.md)を実装して`.entity(…)`に渡す |
| ストリーミングレスポンス | サポート対象外 — `.entity(…)`は`.call()`専用です。`.stream()`は型付きオブジェクトではなくテキストチャンクを返します |

::: tip
構造化出力は、モデルの出力を構造化された型へと変換するためのベストエフォートです。
モデルが要求された構造を返すことが保証されているわけではありません。
正確性が重要な場合は、`validateSchema()`や`useProviderStructuredOutput()`を使用してください。
:::

::: info
LLMの[ツール呼び出し（Tool Calling）](../tools/index.md)では、この機能がデフォルトで本質的に構造化出力を提供するため、`StructuredOutputConverter`は使用されません。
:::