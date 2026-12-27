# DeepSeek Chat

Spring AI は DeepSeek の各種 AI 言語モデルをサポートしています。
DeepSeek 言語モデルと対話したり、DeepSeek モデルに基づいた多言語対応の会話アシスタントを作成したりできます。

## 前提条件 {#_prerequisites}

DeepSeek 言語モデルにアクセスするには、DeepSeek で API キーを作成する必要があります。

[DeepSeek 登録ページ](https://platform.deepseek.com/sign_up)でアカウントを作成し、[API Keys ページ](https://platform.deepseek.com/api_keys)でトークンを生成してください。

Spring AI プロジェクトには `spring.ai.deepseek.api-key` という構成プロパティが定義されており、API Keys ページから取得した `API Key` の値を設定する必要があります。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

API キーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照できます。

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

アプリケーションコード内でプログラムによってこの構成を設定することも可能です。

```java
// セキュアなソースまたは環境変数から API キーを取得
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Spring Milestone および Snapshot リポジトリで公開されています。
これらのリポジトリをビルドシステムに追加するには、[Artifact Repositories](../../get-started/project-setup.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。
Spring AI BOM をビルドシステムに追加するには、[Dependency Management](../../get-started/project-setup.md#dependency-management) セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AI は、DeepSeek Chat Model 向けの Spring Boot 自動構成 (Auto-configuration) を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[Dependency Management](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、DeepSeek Chat モデルのリトライメカニズムを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大リトライ試行回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ時間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、`4xx` クライアントエラーコードに対してリトライを試行せず、NonTransientAiException をスローします。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローするため）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローするため）。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.deepseek` は、DeepSeek への接続を構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 接続先の URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API キー | - |

#### 構成プロパティ {#_configuration_properties}

::: info
チャット自動構成の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して構成されるようになりました。

有効にする場合: spring.ai.model.chat=deepseek (デフォルトで有効です)

無効にする場合: spring.ai.model.chat=none (または deepseek に一致しない任意の値)

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.deepseek.chat` は、DeepSeek のチャットモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.chat | DeepSeek チャットモデルを有効化。 | deepseek |
| spring.ai.deepseek.chat.base-url | 任意で spring.ai.deepseek.base-url をオーバーライドし、チャット固有の URL を指定。 | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 任意で spring.ai.deepseek.api-key をオーバーライドし、チャット固有の API キーを指定。 | - |
| spring.ai.deepseek.chat.completions-path | チャット補完エンドポイントへのパス | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | ベータ機能エンドポイントへのプレフィックスパス | `/beta` |
| spring.ai.deepseek.chat.model | 使用するモデルの ID。deepseek-v4-flash、deepseek-v4-pro、deepseek-chat、deepseek-reasoner が使用可能。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | -2.0 から 2.0 までの数値。正の値を設定すると、テキスト内の既存の頻度に基づいて新しいトークンにペナルティが適用され、モデルが同じ行を逐語的に繰り返す可能性が低下します。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | チャット補完で生成する最大トークン数。入力トークンと生成トークンの合計長は、モデルのコンテキスト長によって制限されます。 | - |
| spring.ai.deepseek.chat.presence-penalty | -2.0 から 2.0 までの数値。正の値を設定すると、これまでのテキストに出現しているかどうかに基づいて新しいトークンにペナルティが適用され、モデルが新しいトピックについて話す可能性が高まります。 | 0.0f |
| spring.ai.deepseek.chat.stop | API がそれ以上のトークン生成を停止する、最大 4 つのシーケンス。 | - |
| spring.ai.deepseek.chat.temperature | 使用するサンプリング温度（0 から 2 の間）。0.8 のような高い値にすると出力がよりランダムになり、0.2 のような低い値にするとより集中的で確定的になります。一般的には、これか top_p のどちらか一方のみを変更することをお勧めします。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 温度によるサンプリングの代替手段である核サンプリング (nucleus sampling)。モデルは top_p の確率質量を持つトークンの結果を考慮します。したがって、0.1 は上位 10% の確率質量を構成するトークンのみが考慮されることを意味します。一般的には、これか temperature のどちらか一方のみを変更することをお勧めします。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 出力トークンの対数確率を返すかどうか。true の場合、メッセージのコンテンツ内で返される各出力トークンの対数確率を返します。 | - |
| spring.ai.deepseek.chat.top-logprobs | 各トークン位置で返す最も可能性の高いトークンの数を指定する 0 から 20 の整数。それぞれに関連付けられた対数確率が含まれます。このパラメーターを使用する場合は logprobs を true に設定する必要があります。 | - |
| spring.ai.deepseek.chat.thinking.type | 思考モード (thinking mode) と非思考モードの切り替えを制御します。`enabled` に設定すると思考モードが使用され、`disabled` に設定すると非思考モードが使用されます。 | - |
| spring.ai.deepseek.chat.reasoning-effort | DeepSeek モデルの推論エフォートレベルを制御します。通常のリクエストでは `high` がデフォルトですが、複雑な Agent スタイルのリクエスト（Claude Code、OpenCode など）では自動的に `max` が使用されます。 | - |

::: info
共通の `spring.ai.deepseek.base-url` および `spring.ai.deepseek.api-key` は、`ChatModel` 実装向けにオーバーライドできます。
`spring.ai.deepseek.chat.base-url` および `spring.ai.deepseek.chat.api-key` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルごとやエンドポイントごとに異なる DeepSeek アカウントを使用したい場合に便利です。
:::

::: tip
プレフィックス `spring.ai.deepseek.chat` が付いたすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の [ランタイムオプション](#chat-options) を追加することで実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) は、使用するモデル、温度、頻度ペナルティなどのモデル構成を提供します。

起動時に、`DeepSeekChatModel.builder().options(…)` ビルダーメソッドまたは `spring.ai.deepseek.chat.*` プロパティを使用してデフォルトオプションを構成できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションをオーバーライドできます。
たとえば、特定のリクエストに対してデフォルトのモデルと温度をオーバーライドするには、次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .temperature(0.8)
        .build()
    ));
```

::: tip
モデル固有の [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## サンプルコントローラー（自動構成） {#_sample_controller_auto_configuration}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-deepseek` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、DeepSeek Chat モデルを有効化および構成します。

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip
`api-key` はご自身の DeepSeek 認証情報に置き換えてください。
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

## ツール呼び出し {#_tool_calling}

`DeepSeekChatModel` はツール呼び出し (Tool Calling) をサポートしています。
モデルはツールの実行を要求できますが、モデル自身がツールを実行するわけではありません — ツールの実行は Spring AI が処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します（[ツール呼び出し](../../tools/index.md)を参照）。
ループを自身で駆動するような低レベルの制御を行う場合は、[ChatModel ツール呼び出し](../../tools/chatmodel.md)を参照してください。

## チャットプレフィックス補完 {#_chat_prefix_completion}

チャットプレフィックス補完は Chat Completion API に準拠しており、ユーザーがアシスタントのプレフィックスメッセージを提供することで、モデルに残りのメッセージを補完させます。

プレフィックス補完を使用する場合、ユーザーは `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) メタデータエントリを `true` に設定することで、メッセージリストの最後のメッセージがプレフィックスとしてフラグ付けされた `AssistantMessage` であることを確認する必要があります。

以下は、チャットプレフィックス補完の完全な Java コード例です。
この例では、アシスタントのプレフィックスメッセージに "```python\n" を設定してモデルに Python コードの出力を強制し、モデルによる追加の説明を防ぐために stop パラメーターを [‘`’] に設定しています。

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public CodeGenerateController(DeepSeekChatModel chatModel) {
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

## 推論サポート {#_reasoning_support}

この機能をサポートするモデルは、CoT (思考連鎖 / Chain of Thought) コンテンツを `AssistantMessage` の `ReasoningPart` として返し、`getReasoning()` を介して取得できます（[メッセージパーツ](#message-parts)を参照）。

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // モデルによって生成された CoT コンテンツを取得
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 思考モード {#_thinking_mode}

DeepSeek モデルは、思考モード (thinking mode) と非思考モードの切り替えをサポートしています。
思考モードは `Thinking` オプションで制御でき、`Thinking.ENABLED`（思考モード）または `Thinking.DISABLED`（非思考モード）を受け入れます。
思考が無効になっている場合、モデルは推論コンテンツを一切生成しません。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // 思考が無効化されている場合、推論パーツは生成されません
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考モードは、ビルダーの便利なメソッドである `enableThinking()` および `disableThinking()` で切り替えることも、`spring.ai.deepseek.chat.thinking.type` プロパティを通じてグローバルに構成することも可能です。

### 推論エフォート {#_reasoning_effort}

DeepSeek モデルでは、`ReasoningEffort` オプションを使用して推論エフォートのレベルを制御できます。
通常のリクエストでは `ReasoningEffort.HIGH` がデフォルトですが、複雑な Agent スタイルのリクエスト（Claude Code、OpenCode など）では自動的に `ReasoningEffort.MAX` が使用されます。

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

推論エフォートは、ビルダーの便利なメソッドである `reasoningEffortHigh()` および `reasoningEffortMax()` で設定することも、`spring.ai.deepseek.chat.reasoning-effort` プロパティを通じてグローバルに構成することも可能です。

## 推論モデルのマルチラウンド会話 {#_reasoning_model_multi_round_conversation}

会話の各ラウンドにおいて、モデルは CoT (`reasoning_content`) と最終回答 (`content`) を出力します。
次の図に示すように、会話の次のラウンドでは、以前のラウンドの CoT はコンテキストに連結されません。

![Multimodal Test Image](/spring-ai/deepseek_r1_multiround_example.png)

Spring AI は以前のアシスタントメッセージの推論内容を `reasoning_content` として送り返しますが、リクエストにツールが含まれていない場合、API はこれを無視します。

ツールを含むリクエストは思考モードでは動作が異なります。DeepSeek のドキュメントによると、会話のすべてのアシスタントメッセージに `reasoning_content` が含まれている必要があり、そうでない場合、API はリクエストを拒否する可能性があります。
Spring AI は各アシスタントメッセージの推論パーツをその `reasoning_content` として再生（リプレイ）するため（[メッセージパーツ](#message-parts)を参照）、ストリーミングであるかどうかにかかわらず、`ChatClient` または `ToolCallingManager` によって駆動されるツール呼び出しループは正常に動作し続けます。
別のプロバイダーによって署名された推論（例: Anthropic の思考）を含む会話は、そのような推論が再生されないため、その方法で継続することはできません。
注意: メッセージパーツを保持するのはインメモリの[チャットメモリ](../../memory/chat-memory.md)リポジトリのみです。
他のリポジトリから復元された会話では推論が失われているため、思考モードでツールを含む後続のリクエストはその要件を満たしません。

## メッセージパーツ {#message-parts}

レスポンスの各選択肢 (choice) は `Generation` であり、その `AssistantMessage` は選択肢を順序付けられた[メッセージパーツ](../../models/chat.md#message-parts)として保持します。

| DeepSeek フィールド | メッセージパーツ |
| --- | --- |
| `reasoning_content` | ペイロードを持たず、推論テキストを含む `ReasoningPart` |
| `content` | `TextPart` |
| ツール呼び出し | `ToolCallPart` |

パーツは「推論、テキスト、ツール呼び出し」の順序に従います。これは DeepSeek がそれらを生成する唯一の順序です。
DeepSeek のメッセージには、コンテンツブロックのリストではなくコンテンツの種類ごとに 1 つのフィールドがあり、思考モードでツール呼び出しと交互に配置される推論は、ツール呼び出しラウンドごとに 1 つずつ、複数のアシスタントメッセージにまたがります。
コンテンツが空の選択肢には、他のパーツも存在しない場合を除いて `TextPart` は含まれず、どちらの場合も `getText()` は空の文字列を返します。

::: info
返されるメッセージは `DeepSeekAssistantMessage` ですが、これは削除予定として非推奨 (deprecated) になっています。
その `getReasoningContent()` および `getPrefix()` アクセサーは、推論パーツと `DeepSeekChatModel.PREFIX_METADATA_KEY` メタデータエントリに対するビューであるため、代わりにそれらを読み取ってください。
:::

アシスタントメッセージが送り返される際、そのパーツは単一の DeepSeek メッセージにまとめられます。

- テキストパーツは結合されて `content` になります。
- 推論パーツは結合されて `reasoning_content` になります。ただし、一部が別のプロバイダーによって署名されている場合（例: Anthropic の思考）、推論は送信されません。
- ``ToolCallPart` は `tool_calls` になります。`
- その他のパーツは送信されません。

ストリーミング時、各チャンクの推論およびテキストのデルタ（差分）は合成インデックスが付与された部分的なパーツであるため、`MessageAggregator` が 1 つの `ReasoningPart` と 1 つの `TextPart` を再構築します。
ツール呼び出しのストリーミング中、各引数のデルタは部分的な `ToolCallPart` として即座に届きますが、これは表示目的のみに適しており、完全なツール呼び出しではありません（[Streaming Tool Call Arguments](../../tools/loop.md#streaming-tool-call-arguments) を参照）。
モデルがツール呼び出しを完了すると、デルタと同じインデックスで完全な ``ToolCallPart` としてもう 1 つのチャンクが送信され、`getToolCalls()` によって返されるのはこれらのみとなります。`

## 手動構成 {#_manual_configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java) は `ChatModel` および `StreamingChatModel` を実装し、[低レベル DeepSeekApi クライアント](#low-level-api)を使用して DeepSeek サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-deepseek` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[Dependency Management](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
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

// またはストリーミングレスポンスを使用
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions` は、チャットリクエストの構成情報を提供します。
`DeepSeekChatOptions.Builder` は流れるような (fluent) オプションビルダーです。

### 低レベル DeepSeekApi クライアント {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) は、[DeepSeek API](https://platform.deepseek.com/api-docs/) 向けの軽量な Java クライアントです。

プログラムで API を使用する方法を示すシンプルなスニペットを以下に示します。

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
    .apiKey(System.getenv("DEEPSEEK_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 同期リクエスト
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// ストリーミングリクエスト
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream` は、ストリーミングされたツール呼び出しのチャンクを 1 つのチャンクにマージします。
`chatCompletionStreamRaw` は、各ツール呼び出しの引数デルタを含め、サーバーから送信されたそのままのチャンクを返します。

詳細については、[DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) の JavaDoc を参照してください。

#### DeepSeekApi サンプル {#_deepseekapi_samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) テストには、この軽量ライブラリの使用方法に関する一般的な例が含まれています。