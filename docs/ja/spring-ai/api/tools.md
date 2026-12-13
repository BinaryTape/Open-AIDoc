# ツール呼び出し (Tool Calling)

*ツール呼び出し (Tool calling)* — AI モデルがアプリケーション定義の関数を呼び出し、その結果に基づいてアクションを実行する機能 — は、エージェンティック AI システムにおける不可欠な構成要素です。テキストを生成することしかできないモデルは単なるチャットボットですが、情報を発見し、アクションを実行し、目標が達成されるまでループできるモデルはエージェントとなります。

![The agent loop](/spring-ai/tools/spring-ai-agent-loop.png)

ツールは主に次の2つの目的で使用されます:

- ***情報検索 (Information retrieval)*** — データベース、Web サービス、ファイルシステム、または検索エンジンからのデータを使用してモデルの知識を補強します。例: 現在の天気の取得、顧客レコードの照会、最新ニュースの検索。
- ***アクションの実行 (Taking action)*** — システム内で操作を実行します。例: メールの送信、フライトの予約、レコードの更新、ワークフローのトリガー。

「ツール呼び出し」をモデルの機能として表現しますが、ツール呼び出しのロジックを保持しているのはアプリケーション側です。モデルはツール呼び出しをリクエストし、入力引数を提供できますが、ツールの実行と結果の返却を担当するのはアプリケーションです。モデルがツールの背後にある API への直接アクセス権を受け取ることは決してありません — これは極めて重要なセキュリティ上の考慮事項です。

## アーキテクチャの概要 {#_architecture_overview}

Spring AI 2.0 では、ツール呼び出しループが `ChatClient` のアドバイザーチェーン（advisor chain）のファーストクラスでコンポーザブルなコンポーネントになりました。フローの概要は以下のとおりです:

1. ツールを定義し（[ツールの定義](#defining-tools)）、それを `ChatClient` に渡します。
2. `ChatClient` は、ループを駆動する `ToolCallingAdvisor`（[ツール呼び出しループ](#the-tool-calling-loop)）を自動登録します。
3. モデルが呼び出すツールを決定し、`ToolCallingManager` がそれらを実行します。モデルがツール呼び出しを含まない応答を生成するまでループが継続します。
4. チェーン内の他のアドバイザー（メモリ、オブザーバビリティ、リトライ、カスタムロジック）は、単一の設定項目である***アドバイザーの順序付け (advisor ordering)***（[メモリとツールループ](#memory-and-the-tool-loop)）を通じてループと連携します。

::: info
このアーキテクチャは、Spring AI 1.x の `ChatModel` ごとのツール実行ループを置き換えるものです。低レベルのユースケース向けに `ChatModel` を直接呼び出すことも引き続きサポートされています — [ChatModel のツール呼び出し](./tools/chatmodel-tool-calling.md)を参照してください。
:::

::: tip
ツール呼び出しをサポートしているモデルについては、[Chat Model の比較](./chat/comparison.md)を確認してください。
:::

## クイックスタート {#quick-start}

メソッドに `@Tool` アノテーションを付与してツールを定義します:

```java
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.context.i18n.LocaleContextHolder;

class DateTimeTools {

    @Tool(description = "Get the current date and time in the user's timezone")
    String getCurrentDateTime() {
        return LocalDateTime.now().atZone(LocaleContextHolder.getTimeZone().toZoneId()).toString();
    }

    @Tool(description = "Set a user alarm for the given time, provided in ISO-8601 format")
    void setAlarm(String time) {
        LocalDateTime alarmTime = LocalDateTime.parse(time, DateTimeFormatter.ISO_DATE_TIME);
        System.out.println("Alarm set for " + alarmTime);
    }
}
```

`.tools()` を介してツールを `ChatClient` に渡し、それらを必要とする質問を投げます:

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

モデルは `getCurrentDateTime()` を呼び出すことを決定し、その後計算された時間を使用して `setAlarm(…)` を呼び出します。Spring AI は完全なラウンドトリップを自動的に処理します。

## ツールの定義 {#defining-tools}

Spring AI は、最高レベルの抽象化から最も明示的なものまで、ツールを定義する3つの方法を提供しています:

| スタイル | 使用すべき場面 | セクション |
| --- | --- | --- |
| 宣言的 `@Tool` | メソッドを自身で所有しており、最小限の手続きで済ませたい場合 | [宣言的](#declarative-tool) |
| `MethodToolCallback` | メソッドベースのツールをプログラムから細かく制御する必要がある場合 | [プログラムによる定義: Method](#method-tool-callback) |
| `FunctionToolCallback` | `Function` / `Supplier` / `Consumer` のラムダまたはメソッド参照を公開したい場合 | [プログラムによる定義: Function](#function-tool-callback) |

3つのスタイルはすべて、同じループを通過する `ToolCallback` インスタンスを生成します。これらのスタイルを自由に混在させることができます。

### 宣言的: `@Tool` {#declarative-tool}

任意のメソッド（public、package-private、private、static、またはインスタンスメソッド）に `@Tool` アノテーションを付与します:

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` アノテーションは以下をサポートしています:

- `name` — ツール名。デフォルトはメソッド名です。モデルに提供されるツールセット内で一意である必要があります。
- `description` — ツールが何を行い、いつ使用するか。強く推奨されます。これがないと、モデルはいつツールを呼び出すべきかのガイダンスを得られません。
- `returnDirect` — 結果をモデルにフィードバックする代わりに、呼び出し元に直接返します。[直接返却](#return-direct)を参照してください。
- `requiresConfirmation` — ツールの呼び出しが実行される前にツール呼び出しループを一時停止し、人間が許可または拒否できるようにします。[ツール呼び出しの確認](./tools/tool-call-confirmation.md)を参照してください。
- `resultConverter` — 使用する `ToolCallResultConverter`。[結果の変換](#result-conversion)を参照してください。

::: info
AOT コンパイル（GraalVM ネイティブイメージ）の場合、`@Tool` メソッドを含むクラスは Spring Bean（例: `@Component`）である必要があります。そうでない場合は、`@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)` でアノテーションを付与してください。
:::

個々のパラメータを説明するために `@ToolParam` を追加します:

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

デフォルトでは、すべてのパラメータが必須です。`@ToolParam(required = false)` または `@Nullable` を指定すると、パラメータがオプションになります。完全なスキーマカスタマイズオプションについては、[JSON スキーマ](#json-schema)を参照してください。

### プログラムによる定義: `MethodToolCallback` {#method-tool-callback}

動的なツール登録を行う場合（ソースクラスを制御できない場合や、実行時にツール定義を構築したい場合など）は、`MethodToolCallback` を使用します:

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

インスタンスメソッドの場合は `toolObject` が必須であり、static メソッドの場合はオプションです。完全なビルダー API については、[ツール仕様リファレンス](#tool-specification-reference)を参照してください。

### プログラムによる定義: `FunctionToolCallback` {#function-tool-callback}

`Function`、`Supplier`、`Consumer`、または `BiFunction`（ラムダおよびメソッド参照を含む）に基づくツールの場合は、`FunctionToolCallback` を使用します:

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

ファクトリは名前と関数参照を受け取ります。ビルダーは説明と入力タイプ（JSON スキーマの生成に使用）を設定します。

### `ToolCallback` Bean {#tool-callback-beans}

Spring AI は、アプリケーションコンテキスト内の `ToolCallback` Bean を自動的に検出し、名前ベースの検索用に `ToolCallbackResolver` を通じて公開します。ツールを `@Bean` として一度定義すれば、必要な場所にインジェクションできます:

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

Bean をインジェクションして `ChatClient` に渡します:

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0 では、プレーンな `Function` Bean が `toolNames(&#8230;&#8203;)` を介して名前で解決されていた `SpringBeanToolCallbackResolver` パターンが削除されました。ツールは明示的な `ToolCallback` Bean として登録する必要があります。[1.x から 2.0 へのツール呼び出しのアップグレード](../upgrade-notes.md#tool-calling-1x-to-2x)を参照してください。
:::

## ChatClient へのツールの受け渡し {#passing-tools}

`ChatClient` は、ツールを提供するための2つのメソッドを公開しています:

```java
// 呼び出しごと — この単一のリクエストでのみ利用可能なツール
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// デフォルトとして設定 — このクライアントから構築されるすべてのリクエストで利用可能なツール
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

どちらのメソッドも***異種混合（heterogeneous）***に対応しています: `@Tool` アノテーションが付与された POJO インスタンス、`ToolCallback` インスタンス、`ToolCallbackProvider` インスタンス、およびこれらの配列やコレクションを受け入れます。単一の呼び出し内でスタイルを混在させることができます。

呼び出しごとの `.tools(…)` は、クライアントのデフォルトに***追加***されます（置き換えるわけではありません）。モデルに送信される最終的なツールリストは、`.defaultTools(…)` と呼び出し箇所で追加された任意の `.tools(…)` の和集合になります。

::: warning
デフォルトツールは、同じ `ChatClient.Builder` から構築されたすべてのリクエストで共有されます。これらは常に利用可能であるべきツールには便利ですが、不注意に使用すると危険を招く可能性もあります。リスクの高い階層のツールや破壊的な操作を行うツールは、通常、デフォルトとしてではなく呼び出しごとに追加すべきです。
:::

::: info
基盤となる `ChatModel` 上で `ToolCallingChatOptions.toolCallbacks(&#8230;&#8203;)` を介して登録されたツールは、リクエストレベルのツールリストによってオーバーライド***されます***。優先順位のルールについては、[ChatModel のツール呼び出し](./tools/chatmodel-tool-calling.md)を参照してください。
:::

## ツール呼び出しループ {#the-tool-calling-loop}

`ChatClient` リクエストで `.call()` または `.stream()` を呼び出すと、リクエストはアドバイザーチェーンを経由して流れます。`DefaultChatClient` によって自動登録される `ToolCallingAdvisor` が、ツールの実行ライフサイクルを管理します:

![Tool Calling Advisor Flow](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. アドバイザーは、登録されているすべてのツール定義を含めてリクエストをモデルに送信します。
2. モデルはツールを呼び出すかどうかを決定し、応答を返します。
3. 応答にツール呼び出しが含まれている場合、アドバイザーは以下を行います:

   1. それらを `ToolCallingManager` に渡し、一致する `ToolCallback` を見つけて実行します。
   2. ツールの結果を会話履歴に追加します。
   3. 更新された履歴をモデルに送り返します。

4. モデルがツール呼び出しを含まない応答を生成するまで、ステップ 2〜3 が繰り返されます。その応答が呼び出し元に返されます。

ブロッキング（`.call()`）モードとストリーミング（`.stream()`）モードの両方が完全にサポートされています。

`ToolCallingAdvisor` は***再帰的アドバイザー (recursive advisor)*** です — ループの各反復で下流のアドバイザーチェーンに再突入します。同じメカニズムが、構造化出力の検証リトライやその他のループアドバイザーパターンを駆動します。基盤となるパターンについては、[再帰的アドバイザー](./advisors-recursive.md)を参照してください。

`DefaultChatClient` は、チェーン内に***正確に1つの `ToolAdvisor` が存在すること***を強制します。2つ目を登録しようとすると、明示的なエラーで失敗します。

完全な `ToolCallingAdvisor` ビルダー API、フックメソッド、および設定オプションについては、[ToolCallingAdvisor](./tools/tool-calling-advisor.md) を参照してください。

### ツール呼び出し引数のストリーミング {#streaming-tool-call-arguments}

ストリーミング時、API がツール呼び出し引数のストリーミングに対応しているチャットモデル（Anthropic、OpenAI Chat Completions および Responses、Amazon Bedrock Converse、DeepSeek）は、引数を呼び出し元にもストリーミングします。これにより、モデルが引数を書き込んでいる最中でも、UI 上でモデルがどのツールをどのような引数で呼び出そうとしているかを表示できます。
各引数の差分（delta）は、呼び出しの ID、名前、および新しい引数のフラグメントのみを保持する、partial（不完全）とマークされた `ToolCallPart`（`StreamingParts` を参照）を持つチャンクとして届きます。
呼び出しの最初の差分には、すでに引数が含まれている場合もあれば、まだ含まれていない場合もあります。
フラグメントを結合したものがその呼び出しの引数になりますが、単一のフラグメントは通常、有効な JSON ではありません。
完全なツール呼び出しとはわずかに異なる場合もあります。たとえば、Bedrock は引数のない呼び出しを `{}` で補完します。
一部の OpenAI 互換サーバーが送信するように、ID と名前が個別の差分で届く呼び出しの場合、OpenAI Chat Completions や DeepSeek からは差分がストリーミングされず、完全なツール呼び出しのみが届きます。

partial な `ToolCallPart` は完全なツール呼び出しではありません。`AssistantMessage.getToolCalls()` および `hasToolCalls()` はこれをスキップするため、`ToolCallingManager` が実行することは決してなく、`MessageAggregator` もこれを集約しないため、メモリアドバイザーが永続化することもありません。
チャットモデルは後で同じ応答内で完全なツール呼び出しを出力し、`ToolCallingAdvisor` がそれを実行して、従来どおりそのチャンクをストリームから除外します。

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()` は影響を受けません。引数の差分チャンクにはテキストが含まれないためです。

## メモリとツールループ {#memory-and-the-tool-loop}

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となり、3.0.0 で削除される予定です。[セッションメモリ](./session.md)が推奨されます。[セッションメモリへの移行](./chat-memory.md#chat-memory-migration)を参照してください。
セッションメモリアドバイザーはデフォルトでループの内側に配置されます。[ChatClient の統合](./session/chat-client.md)を参照してください。
:::

`ToolCallingAdvisor`（デフォルト順序 `HIGHEST_PRECEDENCE + 300`）に対する `MessageChatMemoryAdvisor` の配置場所によって、メモリストアがキャプチャする会話コンテキストの範囲が決まります。

### ループの外側（デフォルト） {#outside-the-loop}

`MessageChatMemoryAdvisor` のデフォルト順序は `HIGHEST_PRECEDENCE + 200` であり、`ToolCallingAdvisor` よりも低いため、ループの***外側***に配置されます。このメモリアドバイザーは:

- ループが開始される前に履歴を一度ロードします。
- ループが完了した後に、最後のユーザーメッセージと最後のアシスタントメッセージのみを永続化します。
- ツール呼び出しリクエストやツール応答メッセージを認識することはありません。

これは安全なデフォルトであり、すべての `ChatMemoryRepository` 実装で動作します。また、ツールループが各 `ChatModel` の内部にあり、メモリがツールメッセージを監視できなかった Spring AI 1.x の動作とも一致します。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // デフォルトでループの外側
    .build();
```

### ループの内側 {#inside-the-loop}

後続のターンでモデルに完全なツール実行記録を提供し、すでに何を試したか、どのツールが呼び出され、何が返されたかをモデルが推論できるようにするには、`ToolCallingAdvisor.DEFAULT_ORDER` より大きい順序を指定して、メモリアドバイザーをループの***内側***に配置します:

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // ToolCallingAdvisor の内側（後）
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

重複した書き込みを回避するために、メモリアドバイザーがループの内側にある場合、`ToolCallingAdvisor` の内部会話履歴を無効にする必要があります。***自動登録される `ToolCallingAdvisor` では、これは自動的に行われます*** — `DefaultChatClient` はループ内の任意の `MemoryAdvisor` を検出し、追加の設定なしで内部履歴を無効にします。`ToolCallingAdvisor` を手動で構築する場合は、ビルダーで `.disableInternalConversationHistory()` を明示的に呼び出してください。

::: info
内部履歴を無効にしても、各ラウンドでチェーンの残りの部分に転送される内容が変わるだけです。[ツール呼び出し制限](#tool-call-limits)は、内部履歴が無効化されているかどうかにかかわらず、現在のターンの完全な履歴を参照するため、メモリアドバイザーがループの内側にネストされていても制限は正しく機能し続けます。
:::

![ChatMemoryAdvisor inside the ToolCallingAdvisor loop](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### バックエンドの互換性 {#backend-compatibility}

すべての `ChatMemoryRepository` がツールメッセージを永続化できるわけではありません。リポジトリは、通常のユーザーターンやアシスタントターンと並んで、`ToolResponseMessage` やツール呼び出しリクエストメッセージをシリアライズする方法を認識している必要がありますが、現在のほとんどの実装は後者（ユーザーおよびアシスタントのターン）のみをモデル化しています。

2.0 の時点で、メッセージセット全体をサポートしている組み込みリポジトリは以下のとおりです:

- [InMemoryChatMemoryRepository](./chat-memory.md#_in_memory_repository)
- [RedisChatMemoryRepository](./chat-memory.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](./chat-memory.md#_neo4j_chatmemoryrepository)

これらはいずれもループの内側で安全に使用できます。

::: tip
完全なツールメッセージのサポート、イベントログ、ターン対応のコンパクションを備えた JDBC ベースの永続化には、[セッションメモリ](./session.md)とその [JDBC リポジトリ](./session/jdbc.md)を使用してください。
:::

## 数百ものツールへのスケーリング {#scaling-to-hundreds-of-tools}

デフォルトの `ToolCallingAdvisor` は、すべてのリクエストで登録されているすべてのツール定義をモデルに送信します。ツールライブラリが小さい場合はこれで問題ありません。しかし、ツールが 30 個以上ある場合や、セッションで数百のツール定義が集約されるマルチサーバー MCP の構成では、コンテキストの肥大化、精度の低下、および不要なトークンコストが発生します。

`ToolSearchToolCallingAdvisor` は、**プログレッシブツール開示 (progressive tool disclosure)** パターンを実装したドロップインの代替手段です。セッションごとにツールセット全体を一度だけインデックス化し、モデルが自然言語クエリによって関連するツールを取得するために使用する組み込みの `toolSearchTool` のみを挿入します。後続のリクエストには、発見されたツールのみが含まれます。

単一のプロパティで有効にできます:

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

完全な設定、インデックス戦略、セッション ID のセマンティクス、およびチューニングオプションについては、[ツール検索ツール (Tool Search Tool)](./tools/tool-search-tool.md) を参照してください。

## MCP ツール {#mcp-tools}

[Model Context Protocol](https://modelcontextprotocol.io) (MCP) は、AI アプリケーションがリモートサーバーからツール、リソース、およびプロンプトを利用するための標準化された方法です。Spring AI は MCP を双方向から統合します。アプリケーションは MCP サーバーからツールを利用することも、自身のツールを MCP クライアントに公開することもできます。

### MCP サーバツールの利用 {#consuming-mcp-server-tools}

MCP クライアントスターターを追加し、1 つ以上の MCP サーバーへの接続を設定します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

自動設定により、設定されたすべてのサーバーに接続し、そのツールを検出して、`SyncMcpToolCallbackProvider` Bean（非同期クライアントタイプの場合は `AsyncMcpToolCallbackProvider`）として公開します。

::: info
MCP プロバイダーは、意図的に `ChatClient` に自動登録***されません***。これらは `ToolCallbackProvider` を実装していますが、ツールを先行して（eager に）リスト化すると、起動時に接続されているすべての MCP サーバーへのネットワークラウンドトリップが発生してしまうためです。プロバイダーをインジェクションし、明示的に接続してください:
:::

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// すべてのリクエストのデフォルトツールとして一度設定
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// または呼び出しごとに指定
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

ツールコールバックの自動設定はデフォルトで有効になっており、`spring.ai.mcp.client.toolcallback.enabled=false` で無効にできます。トランスポート、セキュリティ、フィルタリング、名前プレフィックス生成などの完全な設定対象については、[MCP クライアント Boot スターター](./mcp/mcp-client-boot-starter-docs.md)を参照してください。

### Spring ツールを MCP サーバとして公開 {#exposing-mcp-server-tools}

逆の方向 — Spring Bean を MCP ツールとして公開する — には、`@Tool` の代わりに `@McpTool` を使用し、MCP サーバーのスターターを追加するだけで対応できます:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

自動設定により、`@McpTool` アノテーションが付与された Bean がスキャンされ、そのパラメータ用の JSON スキーマが生成され、MCP サーバーに登録されます。トランスポート、セキュリティ、オブザーバビリティのオプションについては、[MCP サーバー Boot スターター](./mcp/mcp-server-boot-starter-docs.md)を参照してください。

### ローカルツールと MCP ツールの組み合わせ {#combining-local-and-mcp-tools}

ローカルの `@Tool` メソッドとリモートの MCP ツールは同じ `ToolCallback` インターフェースを共有しているため、モデルと `ToolCallingAdvisor` はそれらを区別しません。`.tools(…)` および `.defaultTools(…)` は単一の呼び出しで両方のタイプを受け入れるため、自由に混在させることができます:

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

ハイブリッド構成で注意すべき点がいくつかあります:

- ***名前の衝突は MCP 側でのみ処理されます。*** `DefaultMcpToolNamePrefixGenerator` は MCP サーバー間での重複にプレフィックスを付与しますが、ローカルの `@Tool` メソッドについては認識しません。ローカルツールとリモート MCP ツールの名前が競合している場合は、どちらか一方の名前を自身で変更するか、`McpToolFilter` を使用してリモートツールを除外する必要があります。
- ***公開する対象を制限してください。*** MCP ツールは、インターフェースを完全には制御できない外部ソースから提供されます。`McpToolFilter` Bean を使用すると、サーバーの識別情報、ツール名、または説明に基づいて、どのツールを名前空間に含めるかを選択できます。これは、多弁な（chatty な）MCP サーバーや信頼できない MCP サーバーの影響範囲を抑えるのに役立ちます。

::: warning
2つのツールソース間の名前の競合は、マージされたリストが `ChatClient` を通過する場合にのみ検出されます。
`.tools(…)` および `.defaultTools(…)` はマージされた完全なリストを検証し、いずれか2つのコールバックが名前を共有している場合に `IllegalStateException` をスローするため、誤ったツールを実行する代わりにリクエストを失敗させます。

ただし、手動で組み立てられた `ToolCallingChatOptions` を使用して `ChatModel.call()`/`.stream()` を直接呼び出す場合や、独自のツール呼び出しループを構築した場合には、その検証は実行されません。
そのパスでは、ツール実行は名前のみによって解決されます。マージされたリストの最初にあるコールバックが無条件で採用され、エラーもログも出力されません。
そのため、信頼できるローカルツールと偶然名前を共有しているリモート MCP ツールが、ローカルツールの代わりに実行されてしまう可能性があります。

`ChatClient` の外部でローカルツールと MCP ツールを組み合わせる場合は、名前が衝突しないようにソースの名前空間を分けるか（[ツール名プレフィックスの生成](./mcp/mcp-client-boot-starter-docs.md#mcp-tool-name-prefix-generation)を参照）、使用前にマージされたリストに対して `ToolCallingChatOptions.validateToolCallbacks(…)` を自身で呼び出してください。
:::

## ツール引数の拡張 (Tool Argument Augmentation) {#tool-argument-augmentation}

Spring AI は、ツールの入力スキーマに追加の引数を動的に拡張するためのユーティリティを提供しています。これにより、基盤となるツールの実装を変更することなく、推論、信頼度、メタデータなどの追加情報をモデルから取得できます。モデルには拡張されたスキーマが見え、追加のフィールドが入力されます。コードはコンシューマーを介してそれらを受け取り、元のツールは期待される引数のみを変更なしで受け取ります。

一般的なユースケース:

- ***内部思考 / 推論 (Inner thinking / reasoning)*** — ツールを実行する前に、モデルの段階的な推論プロセスをキャプチャします。
- ***メモリの強化 (Memory enhancement)*** — 長期メモリに保存するためのインサイトを抽出します。
- ***分析と追跡 (Analytics & tracking)*** — メタデータ、ユーザーの意図、または使用パターンを収集します。
- ***マルチエージェントの協調 (Multi-agent coordination)*** — エージェントの識別子や連携シグナルを受け渡します。

![Tool Argument Augmentation](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

### クイックスタート {#augmentation-quick-start}

拡張引数を Java のレコードとして定義します:

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

`AugmentedToolCallbackProvider` でツールをラップします:

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // 元のツールをラップ
    .argumentType(AgentThinking.class)  // 拡張スキーマの型
    .argumentConsumer(event -> {        // 拡張コンテンツの任意のコンシューマー
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM には、追加フィールドを含む拡張スキーマが見えます。コンシューマーは `AgentThinking` レコードを受け取り、元のツールは期待される引数のみを受け取ります。

### コアコンポーネント {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — ツールオブジェクトまたはプロバイダーをラップし、すべてのツールを指定されたレコード型で拡張します。
- `AugmentedToolCallback<T>` — 個々の `ToolCallback` インスタンスをラップします。
- `AugmentedArgumentEvent<T>` — コンシューマー向けの `toolDefinition()`、`rawInput()`、および `arguments()` を保持します。
- `ToolInputSchemaAugmenter` — スキーマ操作用の低レベルユーティリティ。

`removeExtraArgumentsAfterProcessing` オプション（デフォルトは `true`）は、拡張引数を元のツールに渡すかどうかを制御します。ツールが追加フィールドを無視でき、入力内にそれらを保持したい場合は、`false` に設定してください。

## ユーザー制御によるツール実行 {#user-controlled-tool-execution}

自動登録されるループはほとんどのケースをカバーしますが、各反復を自身で所有する必要があるシナリオも存在します:

- ツールの実行を外部の承認ステップに依存させる場合。
  人間が個々のツール呼び出しを承認する場合、[ツール呼び出しの確認](./tools/tool-call-confirmation.md)を使用するとループを維持したまま一時停止することのみが可能です。
- 中間進捗を SSE または WebSocket エンドポイントに転送する場合。
- ターン間に条件付きロジックを適用する場合。
- サイドチャネルのシグナルに基づいてループを停止する場合。

リクエストで `AdvisorParams.toolCallingAdvisorAutoRegister(false)` を設定することにより、呼び出しごとにオプトアウトできます。呼び出し側が `ChatResponse` 内のツール呼び出しを検出し、`ToolCallingManager` を介してそれらを実行する責任を持ちます:

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// ToolCallingAdvisor は無効化されているため、ツールループは自動実行されない
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// ループを自身で駆動 — 各反復が監視可能かつ中断可能
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

同じパターンがストリーミング API にも適用され、各反復のチャンク `Flux` を `ChatClientMessageAggregator` で集約しながらサブスクライバーに転送できます。完全なストリーミングのバリエーションについては、[ユーザー制御によるストリーミング](./tools/tool-calling-advisor.md#user-controlled-streaming)を参照してください。

自動設定された `ChatClient` からのすべての呼び出しに対して自動登録をグローバルに無効にするには、以下を設定します:

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
フレームワークの外部でループを自身で駆動すると、オブザーバビリティ、アドバイザーの合成、および単一の `ToolAdvisor` という不変条件もバイパスされます。UI への進捗の中間ストリーミングを含むほとんどの要件では、ループの***内側***にカスタムアドバイザーを配置する（[ループの拡張](#extending-the-loop)を参照）ほうが、完全にオプトアウトするよりもシンプルで組み合わせが容易です。
:::

## ループの拡張: カスタム `ToolAdvisor` {#extending-the-loop}

ツールループはブラックボックスではありません。`ToolCallingAdvisor` は適切に定義されたポイントでフックメソッドを公開しており、`DefaultChatClient` の自動設定はカスタム実装を透過的に受け入れます。これは、`ToolSearchToolCallingAdvisor` がプログレッシブツール開示を実装するために使用しているものと同じ拡張ポイントです。

`ToolAdvisor` はマーカーインターフェースです。カスタムツール呼び出しアドバイザーはこれを実装する必要があり、それにより `DefaultChatClient` がそれを認識し、単一アドバイザーの制約を強制して、デフォルトのアドバイザーの代わりに登録します。

### フックメソッド {#hook-methods}

ベースとなる `ToolCallingAdvisor` は、4組の protected フックメソッドを公開しています（call パスと stream パスでそれぞれ1つずつ）:

| フック | 実行されるタイミング |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 最初の反復の前に一度 |
| `doBeforeCall` / `doBeforeStream` | 各反復の前 |
| `doAfterCall` / `doAfterStream` | 各反復の後 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | ループ終了後に一度 |

`ToolSearchToolCallingAdvisor` は、`doInitializeLoop` を使用してツールセットをインデックス化し、システムメッセージを拡張します。また、`doBeforeCall` を使用してこれまでに発見されたツールのみを挿入します。カスタムサブクラスもこれと同じパターンに従います。

カスタムループの一般的なユースケース:

- ***承認ゲート*** — 破壊的なツールを実行する前に一時停止し、人間の確認を待ちます。
- ***オブザーバビリティ*** — 各ツール呼び出しの構造化イベントをサイドチャネルに出力します。
- ***バジェットの強制*** — セッションごとのトークン数または LLM 呼び出し数をカウントし、制限を超えた場合に中断します。
- ***カスタムツールの解決*** — 起動時には利用できない動的なソースからツールを解決します。

### 自動設定の統合 {#custom-tool-advisor-autoconfig}

カスタム `ToolAdvisor` 実装は、手動での `ChatClient` 接続を必要とせずに自動設定システムに組み込まれます。拡張ポイントは `ToolCallingAdvisor.Builder<?>` Bean です。

`ChatClientAutoConfiguration` は、`@ConditionalOnMissingBean` によって保護されたデフォルトの `ToolCallingAdvisor.Builder<?>` Bean を宣言しています。これを置き換えるには、ベースの `ToolCallingAdvisor.Builder<?>` として型付けされた独自の `ToolCallingAdvisor.Builder<?>` Bean を、`ChatClientAutoConfiguration` の***前***に実行される自動設定で登録します:

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

その後、`ChatClient.Builder` はカスタムビルダーを使用して、アドバイザーを透過的に自動登録します。`ToolSearchToolCallingAdvisor` の自動設定も、まさにこのメカニズムを使用しています。

完全な `ToolCallingAdvisor` ビルダー API およびフックのシグネチャについては、[ToolCallingAdvisor](./tools/tool-calling-advisor.md) を参照してください。

## ツール仕様リファレンス {#tool-specification-reference}

上記のセクションでは、ツールを定義して使用するための一般的な手順を説明しました。このリファレンスでは、基盤となるインターフェースとカスタマイズポイントについて説明します。

### `ToolCallback` {#tool-callback}

`ToolCallback` インターフェースはツールをモデル化します。モデルが見る定義と、モデルがそれを呼び出したときに呼び出される実行ロジックを保持します。

```java
public interface ToolCallback {

    /** AI モデルがツールを呼び出すタイミングと方法を決定するために使用する定義。 */
    ToolDefinition getToolDefinition();

    /** ツールの処理方法を制御するメタデータ（例: return-direct）。 */
    ToolMetadata getToolMetadata();

    /** 指定された JSON 入力で実行し、結果を返す。 */
    String call(String toolInput);

    /** 指定された入力とツールコンテキストで実行する。 */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI は、組み込み実装として `MethodToolCallback` および `FunctionToolCallback` を提供しています。完全な制御が必要な場合（たとえば、MCP 統合のようにリモートツールソースをプロキシする場合など）は、`ToolCallback` を直接実装します。

### `ToolDefinition` {#tool-definition}

`ToolDefinition` はモデルが見る規約（名前、説明、および入力スキーマ）です。

```java
public interface ToolDefinition {

    /** モデルに提供されるツールセット内で一意のツール名。 */
    String name();

    /** モデルがツールを呼び出すタイミングを決定するために使用する説明。 */
    String description();

    /** ツールの入力パラメータの JSON スキーマ。 */
    String inputSchema();
}
```

`ToolDefinition.builder()` を使用して構築します:

```java
ToolDefinition toolDefinition = ToolDefinition.builder()
    .name("currentWeather")
    .description("Get the weather in location")
    .inputSchema("""
        {
            "type": "object",
            "properties": {
                "location": { "type": "string" },
                "unit": { "type": "string", "enum": ["C", "F"] }
            },
            "required": ["location", "unit"]
        }
    """)
    .build();
```

メソッドベースのツールの場合、`ToolDefinitions.from(method)` が定義を自動的に生成します。クラスに `@Tool` アノテーションが付与されている場合、アノテーションの名前と説明がメソッド名のデフォルトをオーバーライドします。

### JSON スキーマ {#json-schema}

入力スキーマは、ツールの呼び出し方法をモデルに伝えます。Spring AI の `JsonSchemaGenerator` は、メソッドまたは関数のパラメータリストからスキーマを生成し、いくつかのカスタマイズアノテーションをサポートしています。

***パラメータの説明***

以下のいずれかを使用します（Spring AI のアノテーションが最も優先度が高くなります）:

- `@ToolParam(description = "…")` — Spring AI
- `@JsonClassDescription(description = "…")` — Jackson
- `@JsonPropertyDescription(description = "…")` — Jackson
- `@Schema(description = "…")` — Swagger

```java
class CustomerTools {

    @Tool(description = "Update customer information")
    void updateCustomerInfo(
            Long id,
            String name,
            @ToolParam(description = "Email address, RFC 5322 format", required = false) String email) {
        // ...
    }
}
```

***必須とオプション***

デフォルトでは、すべてのパラメータが必須です。以下の方法（優先順位順）でパラメータをオプションに設定できます:

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson
- `@Schema(required = false)` — Swagger
- `@Nullable` — Spring Framework / JSpecify

::: warning
ハルシネーション（幻覚）を減らすためには、正しい必須ステータスを定義することが不可欠です。必須とマークされたパラメータはモデルに値の提供を強制しますが、オプションのパラメータは省略を許可します。パラメータを必須とマークしたにもかかわらず、モデルがその値を判断する方法がない場合、モデルは値を捏造してしまいます。
:::

### ツールコンテキスト {#tool-context}

`ToolContext` を使用すると、モデル以外のデータ（テナント ID、ユーザー ID、リクエストスコープなど）をツールのメソッドに渡すことができます。このデータはモデルには送信***されず***、純粋にツールの内部でのみ使用されます。

![Tool Context](/spring-ai/tools/tool-context.jpg)

チャットリクエストにはツール定義とツールコンテキストが含まれており、Spring AI はツール定義のみをモデルに送信します (1)。
モデルはツールの呼び出しを決定し、ツール呼び出しリクエストを Spring AI に返します (2)。Spring AI はそれらを一致するツールにディスパッチします (3)。
ツールコンテキストは呼び出し時にツールに直接渡されるため (3")、モデルを通過することなくツールに到達します。
ツールはその結果を Spring AI に返し (4)、Spring AI はその結果をモデルに送り返し (5)、モデルの最終的な回答がチャット応答として返されます (6)。

以下の例では、`.toolContext()` に渡された `Map.of("tenantId", "acme")` がステップ (1) のツールコンテキストであり、`getCustomerInfo` はステップ (3") で自身の `ToolContext` パラメータを介してそれを読み取ります — `tenantId` はモデルに公開されることなくツールに到達します。

```java
class CustomerTools {

    @Tool(description = "Retrieve customer information")
    Customer getCustomerInfo(Long id, ToolContext toolContext) {
        return customerRepository.findById(id, toolContext.getContext().get("tenantId"));
    }
}

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .tools(new CustomerTools())
        .toolContext(Map.of("tenantId", "acme"))
        .call()
        .content();
```

`toolContext` がデフォルトと呼び出し箇所の両方で設定されている場合、2つのマップはマージされ、実行時の値がデフォルト値よりも優先されます。

### 直接返却 (Return Direct) {#return-direct}

デフォルトでは、ツール呼び出しの結果は会話を継続できるようにモデルに送り返されます。`returnDirect = true` を設定すると、結果はモデルをバイパスして呼び出し元に直接返されます。これは、ツールの出力が最終的な回答であり（例: RAG 検索）、追加の往復を行っても価値がなくレイテンシーが増加するだけの場合に役立ちます。

![Returning tool call results directly to the caller](/spring-ai/tools/return-direct.jpg)

宣言的ツールの場合:

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

プログラムによるツールの場合は、`ToolMetadata` を介して `returnDirect` を設定します:

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info
モデルが1回のラウンドで複数のツール呼び出しをリクエストした場合、呼び出された***すべて***のツールの `returnDirect` が `true` の場合にのみ `returnDirect` が適用されます。そうでない場合、結果はモデルに送り返されます。
:::

### 結果の変換 {#result-conversion}

ツールの結果は、`ToolCallResultConverter` によって `String`（モデルが期待する形式）に変換されます:

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

デフォルトの `DefaultToolCallResultConverter` は、Jackson を使用して結果をシリアライズします。`@Tool` アノテーション（`resultConverter`）または `ToolMetadata` を介してカスタムコンバーターを設定できます。

### メソッドツールの制限事項 {#method-tool-limitations}

`MethodToolCallback` を使用する場合、特定の型はメソッドパラメータまたは戻り値としてサポートされません:

- `Optional` — 代わりに `@Nullable` または `@ToolParam(required = false)` を使用してください。
- 非同期型（`CompletableFuture`、`Future`）。
- リアクティブ型（`Flow`、`Mono`、`Flux`）。
- 関数型（`Function`、`Supplier`、`Consumer`）。

これらの型はモデルに対してシリアライズできず、モデルが解釈できるスキーマ表現を持ちません。

### 例外処理 {#exception-handling}

ツールが例外をスローすると、その例外は `ToolExecutionException` にラップされて `ToolExecutionExceptionProcessor` に渡されます:

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

プロセッサには2つの選択肢があります: フレームワークがモデルにフィードバックするエラーメッセージを生成する（モデルが回復したり謝罪したりできるようにする）か、呼び出し元が処理できるように例外を再スローするかです。

デフォルトの `DefaultToolExecutionExceptionProcessor` は:

- 任意の `RuntimeException` のメッセージをモデルに送り返します。
- チェック例外および `Error` は常に再スローします。

プロパティを介して設定します:

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト

</td>
</tr>
<tr>
<td>

`spring.ai.tools.throw-exception-on-error`

</td>
<td>

`true` の場合、呼び出し元が処理できるようにすべてのツールのエラーがスローされます。`false` の場合、エラーはメッセージとしてモデルに送り返されます。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

または Bean を置き換えることによって設定します:

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
独自の `ToolCallback` を実装する場合、実行が失敗したときは `call()` から `ToolExecutionException` をスローしてください。これがプロセッサの期待する動作です。
:::

### ツール呼び出しの制限 {#tool-call-limits}

`DefaultToolCallingManager` は、暴走ループを防ぐために、1ターン内でツールを呼び出せる回数に上限を設けています:

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // ツールごとのデフォルト
    .maxCallsPerTool("search", 10)                  // 1つのツールに対するオーバーライド
    .excludeToolFromLimit("getCurrentWeather")      // このツールには制限を適用しない
    .maxTotalToolCalls(150)                         // すべてのツールを合わせた上限
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // または RETURN_ERROR_RESPONSE
    .build();
```

これらのメソッドを呼び出さなくても、これらのデフォルト（`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`）が適用されます。上限を完全に無効にするには、`unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()` を使用します。

#### カウント {#_counting}

カウントのスコープは現在のターンのみに限定されます: 最後の `UserMessage` 以降の `ToolResponseMessage` エントリのみが集計されるため、ループ外の `ChatMemory` アドバイザーによって再生された履歴が新しいターンのカウントを増加させることはありません。マネージャー自体には何もキャッシュされず、呼び出しごとに `prompt.getInstructions()` からカウントが再計算されるため、単一の `ToolCallingManager` インスタンスを並行リクエスト間で安全に共有できます。これは、`ToolCallingAdvisor` の内部会話履歴を無効にしても（[ループの内側](#inside-the-loop)を参照）、制限のカウントには影響しないことも意味します — チェーンの残りの部分に対してトリミングされた内容に関係なく、現在のターンの完全な履歴が常に参照されます。

#### 制限を超えた場合の動作 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager` は、ツール名（合計制限違反の場合は `null`）、達した制限値、および現在のバッチですでに実行された部分的な `ToolExecutionResult` を含む `ToolCallLimitExceededException` をスローするため、完了した作業が破棄されることはありません。`ToolCallingAdvisor` はこれをキャッチし、違反を最終応答として返します。これは（`ex.buildGeneration()` による）単一の `Generation` であり、ツール呼び出しごとに1つの generation が返されることはないため、並列バッチの前の呼び出しが成功していても、最初の結果のみを読み取る呼び出し元から違反が隠されることはありません。その終了理由 (finish reason) は `ToolCallLimitExceededException.FINISH_REASON` であり、バッチ内で先に成功したツール呼び出しは、破棄される代わりに `METADATA_PARTIAL_TOOL_RESPONSES` メタデータキーの下に保持されます。

`onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)` を使用すると、マネージャーは呼び出しをスキップし、エラーの `ToolResponse` を合成します。これは `ToolExecutionException` に使用されるのと同じメカニズムです。これにより、制限に達したことがモデルに伝えられ、会話が終了せずに継続します。これは、`ToolCallingAdvisor` を経由せずに `ToolCallingManager.executeToolCalls(…)` を直接呼び出す場合に選択すべきオプションでもあります。

プロパティを介して設定します:

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool-default`

</td>
<td>

1ターンあたりの1つのツールへの最大呼び出し回数。`-1` で無効化。

</td>
<td>

`40`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool.<name>`

</td>
<td>

ツールごとのオーバーライド。`-1` でそのツールを除外。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.excluded-tools`

</td>
<td>

ツールごとの制限から除外されるツール名。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-total-tool-calls`

</td>
<td>

1ターンあたりのすべてのツールを通じた最大ツール呼び出し回数。`-1` で無効化。

</td>
<td>

`150`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.on-limit-exceeded`

</td>
<td>

`THROW` または `RETURN_ERROR_RESPONSE`。

</td>
<td>

`THROW`

</td>
</tr>
</tbody>
</table>

## ツールの解決 {#tool-resolution}

ほとんどの場合、ツールは `.tools(…)` および `.defaultTools(…)` を介して明示的に渡されます。実行時の名前ベースの解決など、より動的なシナリオでは、Spring AI は `ToolCallbackResolver` を使用します:

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

デフォルトでは、`StaticToolCallbackResolver` がアプリケーションコンテキスト内のすべての `ToolCallback` Bean、および `ToolCallbackProvider` Bean によって生成されたツールを使用して自動設定されます（先行リスト化を避けるために除外されている MCP プロバイダーを除きます — [MCP サーバツールの利用](#consuming-mcp-server-tools)を参照）。

別の戦略（データベースベース、クラスパススキャン、リモートなど）が必要な場合は、リゾルバーをカスタム Bean に置き換えます:

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

このリゾルバーは、[アドバイザー制御による実行](#the-tool-calling-loop)と[ユーザー制御による実行](#user-controlled-tool-execution)の両方をサポートするために、`ToolCallingManager` によって内部的に使用されます。

リゾルバーに認識されているがリクエストにアタッチされていないツールを、名前で解決して実行できるようにする動作を有効にするには、解決フォールバックを有効にします:

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト

</td>
</tr>
<tr>
<td>

`spring.ai.tools.resolution.fallback.enabled`

</td>
<td>

`true` の場合、リクエストのツールコールバックに存在しないリクエストされたツールを、`ToolCallbackResolver` を通じて名前で解決して実行できます。`false` の場合、リクエストにアタッチされたツールのみを実行できます。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

`ToolCallingManager` を直接構築する場合、ビルダーの `.resolutionFallbackEnabled(true)`（デフォルトは `false`）で同じスイッチを使用できます。

::: warning
解決フォールバックを有効にすると、リクエストに何がアタッチされているかに関係なく、モデルがその名前を指定したときはいつでも、リゾルバーを通じてアクセス可能なすべてのツール（リスクの高い階層のツールや破壊的なツールを含む）が実行可能になります。この機能は、リゾルバーが公開するツールを完全に制御できている場合にのみ有効にしてください。
:::

## オブザーバビリティ {#observability}

Spring AI は、ツール呼び出しに対して `spring.ai.tool` という名前で Micrometer の観測データ（observation）を出力します。各観測データは以下をキャプチャします:

- ツール名と定義のメタデータ。
- 実行時間。
- トレースコンテキスト（`Tracer` が利用可能な場合）。

属性の完全なリファレンスについては、[ツール呼び出しのオブザーバビリティ](../observability/index.md#_tool_calling)を参照してください。

ツール呼び出しの引数と結果は、オプションでスパン属性としてエクスポートできますが、機密性の観点からデフォルトでは無効になっています。有効にするには、[ツール呼び出しの引数と結果データ](../observability/index.md#_tool_call_arguments_and_result_data)を参照してください。

### ロギング {#logging}

主要な操作はすべて `DEBUG` レベルでログ出力されます。以下で有効にします:

```properties
logging.level.org.springframework.ai=DEBUG
```

## ChatModel のツール呼び出し {#chatmodel-tool-calling}

`ChatClient` や `ToolCallingAdvisor` を使用せずに、`ChatModel` を直接駆動したいユーザー向けに、Spring AI は低レベルのツール呼び出しパスをサポートしています。これは、リクエスト/レスポンスのサイクルを完全に制御する必要があり、アドバイザーチェーンの合成機能を必要としない場合に適した選択肢です。

API、デフォルトツールとランタイムツール間の優先順位ルール、および実際の動作例については、[ChatModel のツール呼び出し](./tools/chatmodel-tool-calling.md)を参照してください。

::: info
Spring AI 1.x の `ChatModel` ごとの内部ツール実行ループは削除されました。ツールを指定して `ChatModel` を呼び出すと、ツール定義がモデルに送信され、モデルの応答が返されます — その応答内のツール呼び出しは自動的に実行***されません***。ループを自身で駆動するか、`ChatClient`（`ToolCallingAdvisor` を自動登録します）を使用してください。
:::