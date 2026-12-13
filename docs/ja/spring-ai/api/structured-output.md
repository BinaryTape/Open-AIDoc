# 構造化出力 (Structured Output)

大規模言語モデル（LLM）は、テキストを入力とし、テキストを出力するシステムです。
ダウンストリームのコードがフィールドに基づいてルーティングを行ったり、値を永続化したり、結果に基づいて分岐したりする必要が生じた瞬間、そのテキストを型付きレコードに変換する必要があります。
**構造化出力**はそのギャップを埋めるものです。モデルはスキーマに準拠したテキストを生成するように誘導され、アプリケーションはそれをパースして、コードベースの他の部分が通常のドメイン型と同じように扱える型付きオブジェクトに戻します。

Spring AIは、[`ChatClient`](./chatclient.md) の流れるようなAPI（Fluent API）上で `.entity(…)` を通じて構造化出力を直接公開しています。
返してほしい形状に合わせたJavaの型を定義すれば、残りはSpring AIが処理します。型からJSONスキーマが生成され、モデルにはそれに従うよう指示が出され、レスポンスが定義した型にデシリアライズされます。

このページでは、高レベルな `ChatClient` の利用方法を説明します。
信頼性スイッチや低レベルAPIについては、以下を参照してください。

- [スキーマの検証と自己修正](./structured-output/validation.md) — 不正な形式の出力を検出し、`validateSchema()` で自動的にリトライします。
- [プロバイダーネイティブの構造化出力](./structured-output/native.md) — `useProviderStructuredOutput()` を使用してプロバイダーのAPIレベルでスキーマを強制します。
- [出力コンバーター](./structured-output/converters.md) — 低レベルな `StructuredOutputConverter` API、組み込みコンバーター、およびカスタム/非JSONコンバーター。

## 型付きレスポンス {#_typed_response}

返してほしい形状のJavaレコードを定義します。

```java
record ActorsFilms(String actor, List<String> movies) {}
```

`ChatClient` に値を投入するよう要求します。
生のテキスト応答を返す `.content()` で呼び出しを終了する代わりに、`.entity(…)` で終了し、ターゲットの型を渡します。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

結果は型付きの `ActorsFilms` となり、残りのコードに渡すことができます。

```java
films.actor();     // "Tom Hanks"
films.movies();    // ["Forrest Gump", "Cast Away", ...]
```

内部では、Spring AIが3つの処理を行いました。スキーマジェネレーターが `ActorsFilms` レコードをJSONスキーマに変換し、そのスキーマがプロンプトのシステムコンテキストに追加され、モデルのJSON応答が型コンバーターに渡されてレコードへとパースされました。

![Structured Output Basic Flow](/spring-ai/structured-output-basic.png)

これはSpring AIがサポートするすべてのモデルで動作します。プロバイダー固有の要素はありません。

::: info
`.entity(…)` は `.call()` 専用です。
型付きのパースには完全なレスポンスが必要なため、ストリーミングパスでは利用できません（`.stream()` は型付きオブジェクトではなくテキストのチャンクを返します）。
これは、このページにあるすべてのバリアント（`Class`、`ParameterizedTypeReference`、カスタムコンバーター、信頼性スイッチの有無にかかわらず）に適用されます。
:::

デフォルトの `.entity(…)` 呼び出しには保証がありません。
モデルはスキーマに一致するJSONを生成するよう「依頼（*asked*）」されるだけで、「強制（*forced*）」されるわけではありません。
ほとんどの場合は指示に従いますが、余分なフィールドを返したり、必須フィールドを省略したり、JSONを説明文で囲んだりすることがあり、パーサーが例外をスローします。
以下の2つのスイッチはこれに対処するためのものです。

## ジェネリック型: List、Map、その他 {#_generic_types_lists_maps_and_beyond}

`.entity(Class)` は具象クラス向けです。
ジェネリック型（`List<ActorsFilms>` や `Map<String, ActorsFilms>` など）には `ParameterizedTypeReference` を使用します。

```java
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for three random actors.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

## 信頼性スイッチ: `EntityParamSpec` {#_reliability_switches_entityparamspec}

すべての `.entity(…)`（および `.responseEntity(…)`）オーバーロードは、2つの独立した合成可能な動作を有効にする任意の `Consumer<EntityParamSpec>` を受け入れます。

### 不正な形式の出力で失敗させない: `validateSchema()` {#_dont_fail_on_malformed_output_validateschema}

`validateSchema()` は自己修正リトライループを有効にします。Spring AIはエンティティのスキーマに対してレスポンスを検証し、検証に失敗した場合は特定のエラーがプロンプトに追加されて呼び出しが再実行されます（デフォルトで最大3回試行）。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

リトライループの仕組みとカスタマイズ方法については、[スキーマの検証と自己修正](./structured-output/validation.md)を参照してください。

### アップストリームでのより強力な保証: `useProviderStructuredOutput()` {#_stronger_upstream_guarantees_useproviderstructuredoutput}

`useProviderStructuredOutput()` はスキーマをAPIレベルの制約としてプロバイダーに送信するため、プロンプトの指示に依存するのではなく、プロバイダーのランタイムが適合性を強制します。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

これには、基盤となるモデルがネイティブの構造化出力をサポートしている必要があります。
サポートされているプロバイダーと制限事項については、[プロバイダーネイティブの構造化出力](./structured-output/native.md)を参照してください。

### 両方の組み合わせ {#_combining_both}

これら2つのスイッチは異なる問題を解決し、自然に組み合わせることができます。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

`useProviderStructuredOutput()` は、APIレベルでモデルを制約することにより、不正な形式の出力が発生する可能性を最小限に抑えます。
`validateSchema()` は残りのケース（プロバイダーのエッジケースや推論モデルの癖など）をキャッチし、自動的に修正します。
ダウンストリームのコードがスキーマ形状のズレを許容できない場合は、両方を活用してください。

## 完全なレスポンスの取得 {#_getting_the_full_response}

`.entity(…)` はパースされたオブジェクトのみを返します。
トークン使用量、オブザーバビリティのメタデータ、あるいはエンティティ以外の情報など、基盤となる `ChatResponse` も必要な場合は、`.responseEntity(…)` を使用します。

```java
ResponseEntity<ChatResponse, ActorsFilms> result = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .responseEntity(ActorsFilms.class);

ActorsFilms films = result.entity();
ChatResponse raw = result.response();
long totalTokens = raw.getMetadata().getUsage().getTotalTokens();
```

これは `.entity(…)` と同じオーバーロードのセットを備えており、`Class`、`ParameterizedTypeReference`、カスタム `StructuredOutputConverter`、および `EntityParamSpec` のコンシューマーがすべて適用されます。

## カスタムおよび非JSON出力 {#_custom_and_non_json_output}

組み込みのJSONパースでは不十分な場合（モデルがJSONをMarkdownのコードブロックで囲んでしまう場合や、YAMLやCSVなどの非JSON形式が必要な場合）、独自の `StructuredOutputConverter<T>` を `.entity(…)` に渡します。
[出力コンバーター](./structured-output/converters.md)を参照してください。

## チートシート {#_cheat_sheet}

| 必要なこと | 使用方法 |
| --- | --- |
| デフォルト — すべてのプロバイダーで動作 | `.entity(Type.class)` |
| `List<T>` や `Map<K,V>` などのジェネリック型 | `.entity(new ParameterizedTypeReference<…>() {})` |
| 不正な形式の出力で失敗させない | `.entity(Type.class, spec -> spec.validateSchema())` |
| プロバイダーからのより強力なアップストリーム保証 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput())` |
| 両方 — リクエスト制約 + レスポンスリトライ | `.entity(Type.class, spec -> spec.useProviderStructuredOutput().validateSchema())` |
| エンティティと共にトークン使用量 / メタデータを取得 | `.responseEntity(…)`（同じオーバーロード） |
| モデルがJSONをMarkdownフェンスで囲む、または非JSON形式の場合 | [`StructuredOutputConverter<T>`](./structured-output/converters.md) を実装して `.entity(…)` に渡す |
| ストリーミングレスポンス | 非対応 — `.entity(…)` は `.call()` 専用です。`.stream()` は型付きオブジェクトではなくテキストチャンクを返します |

::: tip
構造化出力は、モデルの出力を構造化された型へ変換するためのベストエフォートなアプローチです。
モデルが要求された構造を返すことは保証されません。
正確性が重要となる場合は、`validateSchema()` や `useProviderStructuredOutput()`（あるいはその両方）を使用してください。
:::

::: info
LLMの[ツール呼び出し（Tool Calling）](./tools.md)では、この機能が本質的にデフォルトで構造化出力を提供するため、`StructuredOutputConverter` は使用されません。
:::