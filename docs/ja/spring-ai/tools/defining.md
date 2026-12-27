---
title: "ツールの定義"
---

# ツールの定義 {#_title}

## ツールの定義 {#defining-tools}

Spring AI は、最もハイレベルなものから最も明示的なものまで、ツールを定義する3つの方法を提供しています。

| スタイル | 使用場面 | セクション |
| --- | --- | --- |
| 宣言的 `@Tool` | メソッドを自身で管理しており、定型コードを最小限に抑えたい場合 | [宣言的](#declarative-tool) |
| `MethodToolCallback` | メソッドベースのツールをプログラムから制御する必要がある場合 | [プログラムによる定義: Method](#method-tool-callback) |
| `FunctionToolCallback` | `Function` / `Supplier` / `Consumer` のラムダまたはメソッド参照を公開したい場合 | [プログラムによる定義: Function](#function-tool-callback) |

3つの方法はいずれも、同一のループで処理される `ToolCallback` インスタンスを生成します。
これらのスタイルは自由に組み合わせることができます。

### 宣言的: `@Tool` {#declarative-tool}

任意のメソッド（public、package-private、private、static またはインスタンスメソッド）に `@Tool` アノテーションを付与します。

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` アノテーションは以下をサポートしています。

- `name` — ツール名。
  デフォルトはメソッド名です。
  モデルに提供されるツールセット内で一意である必要があります。
- `description` — ツールが何を行うか、いつ使用するか。
  強く推奨されます。これがない場合、説明はメソッド名となり、モデルがいつツールを呼び出すべきかを判断するのが難しくなります。
- `returnDirect` — 結果をモデルにフィードバックするのではなく、呼び出し元に直接返します。
  [Return Direct](./reference.md#return-direct) を参照してください。
- `requiresConfirmation` — ツールの呼び出しが実行される前にツール呼び出しループを一時停止し、人間がそれを許可または拒否できるようにします。
  [Tool Call Confirmation](./confirmation.md) を参照してください。
- `resultConverter` — 使用する `ToolCallResultConverter`。
  [Result Conversion](./reference.md#result-conversion) を参照してください。

::: info
AOT コンパイル（GraalVM ネイティブイメージ）の場合、`@Tool` メソッドを含むクラスは Spring Bean（例: `@Component`）である必要があります。
そうでない場合は、`@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)` でアノテーションを付与してください。
:::

個々のパラメータを説明するには、`@ToolParam` を追加します。

```java
class WeatherTools {

    @Tool(description = "Get the weather for a city at a specific time")
    public String getWeather(
            @ToolParam(description = "City name") String city,
            @ToolParam(description = "Time in ISO-8601 format", required = false) String at) {
        return weatherService.fetch(city, at);
    }
}
```

デフォルトでは、すべてのパラメータが必須です。
`@ToolParam(required = false)` または `@Nullable` を指定すると、パラメータを任意にできます。
スキーマのカスタマイズオプションの全容については、[JSON Schema](./reference.md#json-schema) を参照してください。

### プログラムによる定義: `MethodToolCallback` {#method-tool-callback}

ソースクラスを直接変更できない場合や、実行時にツール定義を構築したい場合など、動的にツールを登録するには `MethodToolCallback` を使用します。

```java
Method method = ReflectionUtils.findMethod(WeatherTools.class, "getWeather", String.class);

MethodToolCallback callback = MethodToolCallback.builder()
    .toolDefinition(ToolDefinitions.builder(method)
        .description("Get the current weather for a given city")
        .build())
    .toolMethod(method)
    .toolObject(new WeatherTools())
    .build();
```

`toolObject` はインスタンスメソッドの場合は必須で、static メソッドの場合は任意です。
ビルダー API の詳細については、[Tool Specification Reference](./reference.md#tool-specification-reference) を参照してください。

### プログラムによる定義: `FunctionToolCallback` {#function-tool-callback}

ラムダ式やメソッド参照を含む、`Function`、`Supplier`、`Consumer`、または `BiFunction` をベースとするツールの場合は、`FunctionToolCallback` を使用します。

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

ファクトリは名前と関数参照を受け取ります。
ビルダーでは説明と入力タイプ（JSON スキーマ生成に使用）を設定します。

### `ToolCallback` Bean {#tool-callback-beans}

ツールを一度 `ToolCallback` Bean として定義して必要な場所に注入し、`.tools(…)` で渡します。
Spring AI は `ToolCallback` Bean を `ToolCallbackResolver` にも登録し、[解決フォールバック](./reference.md#tool-resolution)が有効な場合に名前によってツールを解決します。

```java
@Configuration(proxyBeanMethods = false)
class WeatherToolsConfig {

    @Bean
    ToolCallback currentWeather(WeatherService weatherService) {
        return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
            .description("Get the weather in location")
            .inputType(WeatherRequest.class)
            .build();
    }
}
```

Bean を注入して `ChatClient` に渡します。

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0 では、プレーンな `Function` Bean が `toolNames(&#8230;&#8203;)` 経由で名前によって解決されていた `SpringBeanToolCallbackResolver` パターンが削除されました。
ツールは明示的な `ToolCallback` Bean として登録する必要があります。
[Upgrading Tool Calling from 1.x to 2.0](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x) を参照してください。
:::

## ChatClient へのツールの受け渡し {#passing-tools}

`ChatClient` は、ツールを提供するための2つのメソッドを公開しています。

```java
// 呼び出しごと — この単一のリクエストでのみ利用可能なツール
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// デフォルトとして — このクライアントから構築されるすべてのリクエストで利用可能なツール
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

どちらのメソッドも***異種混合（heterogeneous）***に対応しています。`@Tool` アノテーションが付与された POJO インスタンス、`ToolCallback` インスタンス、`ToolCallbackProvider` インスタンス、およびこれらいずれかの配列やコレクションを受け入れます。
1 回の呼び出しで複数のスタイルを混在させることができます。

呼び出しごとの `.tools(…)` は、クライアントのデフォルトに***追加（append）***され、上書きされることはありません。
モデルに送信される最終的なツールリストは、`.defaultTools(…)` と呼び出し箇所で追加された任意の `.tools(…)` の和集合になります。

::: warning
デフォルトのツールは、同じ `ChatClient.Builder` から構築されたすべてのリクエスト間で共有されます。
これらは常に利用可能であるべきツールには便利ですが、不注意に使用すると危険を伴う可能性もあります。高リスクなツールや破壊的なツールは、通常デフォルトとしてではなく、呼び出しごとに追加すべきです。
:::

::: info
基盤となる `ChatModel` 上で `ToolCallingChatOptions.toolCallbacks(&#8230;&#8203;)` を介して登録されたツールは、リクエストレベルのツールリストによってオーバーライド***されます***。
優先順位のルールについては、[ChatModel Tool Calling](./chatmodel.md) を参照してください。
:::