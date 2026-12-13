# DeepSeek Chat

Spring AIは、DeepSeekのさまざまなAI言語モデルをサポートしています。DeepSeek言語モデルとやり取りしたり、DeepSeekモデルに基づいた多言語会話アシスタントを作成したりできます。

## 前提条件 {#_prerequisites}

DeepSeek言語モデルにアクセスするには、DeepSeekでAPIキーを作成する必要があります。

[DeepSeekの登録ページ](https://platform.deepseek.com/sign_up)でアカウントを作成し、[API Keysページ](https://platform.deepseek.com/api_keys)でトークンを生成してください。

Spring AIプロジェクトでは、`spring.ai.deepseek.api-key`という名前の構成プロパティが定義されており、API Keysページで取得した `API Key` の値を設定する必要があります。

この構成プロパティは、`application.properties` ファイルで設定できます。

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

APIキーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language（SpEL）を使用してカスタム環境変数を参照できます。

```yaml
# application.yml 内
spring:
  ai:
    deepseek:
      api-key: ${DEEPSEEK_API_KEY}
```

```bash
# 環境内または .env ファイル内
export DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

この構成は、アプリケーションコード内でプログラムによって設定することもできます。

```java
// 安全なソースまたは環境変数からAPIキーを取得
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### リポジトリとBOMの追加 {#_add_repositories_and_bom}

Spring AIアーティファクトは、Spring MilestoneおよびSnapshotリポジトリで公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AIはプロジェクト全体で一貫したバージョンのSpring AIが使用されるようにBOM（部品表: bill of materials）を提供しています。ビルドシステムにSpring AI BOMを追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AIは、DeepSeek Chat Model用のSpring Boot自動構成を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、DeepSeek Chatモデルのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | リトライ試行の最大回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ期間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ期間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではないHTTPステータスコードのリスト（例: NonTransientAiException をスローするため）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべきHTTPステータスコードのリスト（例: TransientAiException をスローするため）。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.deepseek` は、DeepSeekに接続するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 接続先のURL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | APIキー | - |

#### 構成プロパティ {#_configuration_properties}

::: info
チャット自動構成の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して構成されるようになりました。

有効にするには: spring.ai.model.chat=deepseek（デフォルトで有効です）

無効にするには: spring.ai.model.chat=none（または deepseek に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.deepseek.chat` は、DeepSeekのチャットモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.deepseek.chat.enabled（削除され、無効になりました） | DeepSeekチャットモデルを有効にします。 | true |
| spring.ai.model.chat | DeepSeekチャットモデルを有効にします。 | deepseek |
| spring.ai.deepseek.chat.base-url | 必要に応じて spring.ai.deepseek.base-url をオーバーライドし、チャット固有のURLを提供します | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 必要に応じて spring.ai.deepseek.api-key をオーバーライドし、チャット固有のAPIキーを提供します | - |
| spring.ai.deepseek.chat.completions-path | チャット完了（chat completions）エンドポイントへのパス | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | ベータ機能エンドポイントへのプレフィックスパス | `/beta` |
| spring.ai.deepseek.chat.model | 使用するモデルのID。deepseek-v4-flash、deepseek-v4-pro、deepseek-chat、または deepseek-reasoner を使用できます。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | -2.0 から 2.0 までの数値。正の値を設定すると、テキスト内での既存の出現頻度に基づいて新しいトークンにペナルティが課され、モデルが同じ行を逐語的に繰り返す可能性が低下します。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | チャット完了で生成されるトークンの最大数。入力トークンと生成されたトークンの合計長は、モデルのコンテキスト長によって制限されます。 | - |
| spring.ai.deepseek.chat.presence-penalty | -2.0 から 2.0 までの数値。正の値を設定すると、テキストにすでに現れているかどうかに基づいて新しいトークンにペナルティが課され、モデルが新しいトピックについて話す可能性が高まります。 | 0.0f |
| spring.ai.deepseek.chat.stop | APIがそれ以上のトークン生成を停止する、最大4つのシーケンス。 | - |
| spring.ai.deepseek.chat.temperature | 使用するサンプリング温度（0から2の間）。0.8 のような高い値にすると出力がよりランダムになり、0.2 のような低い値にするとより集中的で確定的になります。一般的には、これか top_p のどちらか一方のみを変更することをお勧めします。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 温度によるサンプリングの代替手段であり、核サンプリング（nucleus sampling）と呼ばれます。モデルは top_p の確率質量を持つトークンの結果を考慮します。したがって、0.1 は上位10%の確率質量を構成するトークンのみが考慮されることを意味します。一般的には、これか温度のどちらか一方のみを変更することをお勧めします。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 出力トークンの対数確率を返すかどうか。true の場合、メッセージのコンテンツ内で返された各出力トークンの対数確率を返します。 | - |
| spring.ai.deepseek.chat.top-logprobs | 各トークン位置で返される最も可能性の高いトークンの数を指定する 0 から 20 までの整数（それぞれに関連する対数確率が付随）。このパラメータを使用する場合、logprobs を true に設定する必要があります。 | - |
| spring.ai.deepseek.chat.thinking.type | 思考モード（thinking mode）と非思考モードの切り替えを制御します。`enabled` に設定すると思考モードが使用され、`disabled` に設定すると非思考モードが使用されます。 | - |
| spring.ai.deepseek.chat.reasoning-effort | DeepSeekモデルの推論エフォート（reasoning effort）レベルを制御します。通常の要求の場合、`high` がデフォルトです。複雑なAgentスタイルの要求（Claude Code、OpenCodeなど）の場合、自動的に `max` が使用されます。 | - |
| spring.ai.deepseek.chat.tool-callbacks | ChatModelに登録するTool Callback。 | - |

::: info
`ChatModel` 実装用に、共通の `spring.ai.deepseek.base-url` および `spring.ai.deepseek.api-key` をオーバーライドできます。
`spring.ai.deepseek.chat.base-url` および `spring.ai.deepseek.chat.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルやモデルエンドポイントごとに異なるDeepSeekアカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.deepseek.chat` のプレフィックスが付いたすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) は、使用するモデル、temperature、frequency penalty などのモデル構成を提供します。

起動時に、`DeepSeekChatModel(api, options)` コンストラクタまたは `spring.ai.deepseek.chat.*` プロパティを使用してデフォルトのオプションを構成できます。

実行時には、`Prompt` 呼び出しに新しいリクエスト固有のオプションを追加することで、デフォルトのオプションをオーバーライドできます。
たとえば、特定の要求に対してデフォルトのモデルと temperature をオーバーライドするには、次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .withModel(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .withTemperature(0.8f)
        .build()
    ));
```

::: tip
モデル固有の [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成された移植性のある [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## サンプルコントローラー（自動構成） {#_sample_controller_auto_configuration}

新しいSpring Bootプロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-deepseek` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、DeepSeek Chatモデルを有効化および構成します。

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
`api-key` はDeepSeekの認証情報に置き換えてください。
:::

これにより、クラスにインジェクションできる `DeepSeekChatModel` 実装が作成されます。
以下は、テキスト生成にチャットモデルを使用するシンプルな `@Controller` クラスの例です。

```java
@RestController
public class ChatController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## ツール呼び出し（Tool Calling） {#_tool_calling}

`DeepSeekChatModel` はツール呼び出しをサポートしています。モデルはツールの実行を要求できますが、ツール自体を実行することはありません — Spring AIが実行を処理します。

ほとんどのアプリケーションでは、自動登録された `ToolCallingAdvisor` を備えた `ChatClient` を使用します — [ツール呼び出し](../tools.md)を参照してください。独自にループを駆動する低レベルの制御については、[ChatModelのツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

## チャット接頭辞補完（Chat Prefix Completion） {#_chat_prefix_completion}

チャット接頭辞補完はChat Completion APIに従っており、ユーザーがアシスタントの接頭辞メッセージを提供し、モデルがそのメッセージの残りを補完します。

接頭辞補完を使用する場合、ユーザーは `DeepSeekChatModel.PREFIX_METADATA_KEY`（`deepseek.prefix`）メタデータエントリを `true` に設定して、メッセージリスト内の最後のメッセージが接頭辞としてフラグ付けされた `AssistantMessage` であることを確認する必要があります。

以下は、チャット接頭辞補完の完全なJavaコード例です。この例では、モデルにPythonコードを出力させるためにアシスタントの接頭辞メッセージを "```python\n" に設定し、モデルからの追加の説明を防ぐために stop パラメータを [‘```’] に設定しています。

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generatePythonCode")
    public String generate(@RequestParam(value = "message", defaultValue = "Please write quick sort code") String message) {
		UserMessage userMessage = new UserMessage(message);
		Message assistantMessage = AssistantMessage.builder()
			.content("```python\\n")
			.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
			.build();
		Prompt prompt = new Prompt(List.of(userMessage, assistantMessage), ChatOptions.builder().stopSequences(List.of("```")).build());
		ChatResponse response = chatModel.call(prompt);
		return response.getResult().getOutput().getText();
    }
}
```

## 推論（Reasoning）のサポート {#_reasoning_support}

この機能をサポートするモデルは、CoT（思考の連鎖: Chain of Thought）コンテンツを `AssistantMessage` の `ReasoningPart` として返し、これは `getReasoning()` を通じて利用可能です（[メッセージパート](#message-parts)を参照）。

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // モデルによって生成されたCoTコンテンツを取得
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 思考モード（Thinking Mode） {#_thinking_mode}

DeepSeekモデルは、思考モードと非思考モードの切り替えをサポートしています。
思考モードは `Thinking` オプションを介して制御でき、`Thinking.ENABLED`（思考モード）または `Thinking.DISABLED`（非思考モード）を受け入れます。
思考が無効になっている場合、モデルは推論コンテンツを生成しません。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 思考が無効化されている場合、reasoningパートは生成されません
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考モードは、ビルダーの便利なメソッドである `enableThinking()` および `disableThinking()` を使用して切り替えることも、`spring.ai.deepseek.chat.thinking.type` プロパティを通じてグローバルに構成することもできます。

### 推論エフォート（Reasoning Effort） {#_reasoning_effort}

DeepSeekモデルでは、`ReasoningEffort` オプションを使用して推論エフォートレベルを制御できます。
通常のリクエストでは `ReasoningEffort.HIGH` がデフォルトであり、複雑なAgentスタイルのリクエスト（Claude Code、OpenCodeなど）では自動的に `ReasoningEffort.MAX` が使用されます。

```java
public void deepSeekReasoningEffortExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .reasoningEffort(ReasoningEffort.MAX)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

推論エフォートは、ビルダーの便利なメソッドである `reasoningEffortHigh()` および `reasoningEffortMax()` で設定することも、`spring.ai.deepseek.chat.reasoning-effort` プロパティを通じてグローバルに構成することもできます。

## 推論モデルのマルチラウンド会話 {#_reasoning_model_multi_round_conversation}

会話の各ラウンドにおいて、モデルはCoT（`reasoning_content`）と最終的な回答（`content`）を出力します。次のラウンドの会話では、以下の図に示すように、前のラウンドのCoTはコンテキストに連結されません。

![マルチモーダルテスト画像](/spring-ai/deepseek_r1_multiround_example.png)

Spring AIは、以前のアシスタントメッセージの推論内容を `reasoning_content` として送り返しますが、リクエストにツールが含まれていない場合、APIはこれを無視します。

ツールを含むリクエストは、思考モードにおいて挙動が異なります。DeepSeekのドキュメントによると、会話内のすべてのアシスタントメッセージはその `reasoning_content` を保持している必要があり、そうでない場合APIがリクエストを拒否する可能性があります。
Spring AIは、各アシスタントメッセージの推論パートをその `reasoning_content` としてリプレイするため（[メッセージパート](#message-parts)を参照）、`ChatClient` や `ToolCallingManager` によって駆動されるツール呼び出しループは、ストリーミングであるかどうかにかかわらず動作し続けます。
別のプロバイダーによって署名された推論（例えばAnthropicのthinkingなど）を保持する会話は、そのような推論がリプレイされないため、この方法で継続することはできません。
注記: メッセージパートを保持するのは、インメモリの[チャットメモリ](../chat-memory.md)リポジトリのみです。
他のリポジトリから復元された会話では推論内容が失われているため、思考モードでツールを伴う後続のリクエストはその要件を満たせません。

## メッセージパート（Message Parts） {#message-parts}

レスポンスの各選択肢（choice）は `Generation` であり、その `AssistantMessage` は選択肢を順序付けられた[メッセージパート](../chatmodel.md#message-parts)として保持します。

| DeepSeek フィールド | メッセージパート |
| --- | --- |
| `reasoning_content` | ペイロードを持たない、推論テキストを含む `ReasoningPart` |
| `content` | `TextPart` |
| ツール呼び出し | `ToolCallPart` |

各パートは、推論（reasoning）、テキスト（text）、ツール呼び出し（tool calls）の順序に従います。これはDeepSeekがそれらを生成する唯一の順序です。
DeepSeekのメッセージには、コンテンツブロックのリストではなくコンテンツの種類ごとに1つのフィールドがあり、思考モードでツール呼び出しと交互に現れる推論は、ツール呼び出しラウンドごとに1つずつ、複数のアシスタントメッセージにまたがります。
コンテンツが空の選択肢には `TextPart` がありません（他のパートも存在しない場合を除く）。どちらの場合も `getText()` は空の文字列を返します。

::: info
返されるメッセージは `DeepSeekAssistantMessage` ですが、これは削除予定として非推奨（deprecated）になっています。
その `getReasoningContent()` および `getPrefix()` アクセサは、推論パートおよび `DeepSeekChatModel.PREFIX_METADATA_KEY` メタデータエントリに対するビューです。代わりにこれらを読み取ってください。
:::

アシスタントメッセージが送り返される際、その各パートは単一のDeepSeekメッセージにまとめられます。

- テキストパートは結合されて `content` になります。
- 推論パートは結合されて `reasoning_content` になります。ただし、別のプロバイダーがその一部に署名している場合（例: Anthropic thinking）は推論は送信されません。
- `ToolCallPart` は `tool_calls` になります。
- それ以外のパートは送信されません。

ストリーミング時、各チャンクの推論およびテキストの差分（delta）は合成されたインデックスが付けられた部分パート（partial parts）であるため、`MessageAggregator` が1つの `ReasoningPart` と1つの `TextPart` を再構築します。
ツール呼び出しがストリーミングされる間、その引数の各差分は部分的な `ToolCallPart` として即座に到着しますが、これは表示目的のみに適しており、ツール呼び出しそのものではありません（[ツールの呼び出し引数のストリーミング](../tools.md#streaming-tool-call-arguments)を参照）。
モデルがツール呼び出しを完了すると、さらに1つのチャンクがその差分と同じインデックスで完全な `ToolCallPart` としてそれらを運び、`getToolCalls()` によって返されるのはこれらのみとなります。

## 手動構成 {#_manual_configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java) は `ChatModel` および `StreamingChatModel` を実装し、[低レベル DeepSeekApi クライアント](#low-level-api)を使用してDeepSeekサービスに接続します。

プロジェクトのMaven `pom.xml` ファイルに `spring-ai-deepseek` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`DeepSeekChatModel` を作成し、テキスト生成に使用します。

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
        .apiKey(System.getenv("DEEPSEEK_API_KEY"))
        .build();
DeepSeekChatOptions options = DeepSeekChatOptions.builder()
        .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build();
DeepSeekChatModel chatModel = DeepSeekChatModel.builder()
        .deepSeekApi(deepSeekApi)
        .options(options)
        .build();
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスを使用する場合
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions` は、チャットリクエストの構成情報を提供します。
`DeepSeekChatOptions.Builder` は流暢な（fluent）オプションビルダーです。

### 低レベル DeepSeekApi クライアント {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) は、[DeepSeek API](https://platform.deepseek.com/api-docs/) 用の軽量なJavaクライアントです。

以下は、APIをプログラムで使用する方法を示すシンプルなスニペットです。

```java
DeepSeekApi deepSeekApi =
    new DeepSeekApi(System.getenv("DEEPSEEK_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同期リクエスト
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// ストリーミングリクエスト
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream` は、ストリーミングされたツール呼び出しのチャンクを1つのチャンクにマージします。
`chatCompletionStreamRaw` は、各ツール呼び出し引数の差分を含め、サーバーから送信されたチャンクをそのまま返します。

詳細については、[DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) のJavaDocを参照してください。

#### DeepSeekApi のサンプル {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) テストは、この軽量ライブラリの使用方法に関する一般的な例をいくつか提供しています。