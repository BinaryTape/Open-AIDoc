# Docker Model Runner チャット

[Docker Model Runner](https://docs.docker.com/desktop/features/model-runner/) は、[さまざまなプロバイダー](https://hub.docker.com/u/ai)からの幅広いモデルを提供する AI 推論エンジン（AI Inference Engine）です。

Spring AI は、既存の [OpenAI](./openai-chat.md) バックエンドの `ChatClient` を再利用することで Docker Model Runner と統合します。
これを行うには、ベース URL を `http://localhost:12434/engines/v1` に設定し、提供されている [LLM モデル](https://hub.docker.com/u/ai) のいずれかを選択します。

Docker Model Runner を Spring AI と組み合わせて使用する例については、[DockerModelRunnerWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) のテストを確認してください。

## 前提条件 {#_prerequisite}

- Docker Desktop for Mac 4.40.0 をダウンロードします。

Model Runner を有効にするには、以下のいずれかのオプションを選択します。

オプション 1:

- `docker desktop enable model-runner --tcp 12434` を実行して Model Runner を有効にします。
- base-url を `http://localhost:12434/engines/v1` に設定します。

オプション 2:

- `docker desktop enable model-runner` を実行して Model Runner を有効にします。
- Testcontainers を使用し、以下のように base-url を設定します。

```java
@Container
private static final DockerModelRunnerContainer DMR = new DockerModelRunnerContainer("alpine/socat:1.7.4.3-r0");

@Bean
public OpenAiChatModel chatModel() {
	var baseUrl = DMR.getOpenAIEndpoint();
	return OpenAiChatModel.builder()
		.options(OpenAiChatOptions.builder().baseUrl(baseUrl).apiKey("test").build())
		.build();
}
```

Docker Model Runner の詳細については、[Run LLMs Locally with Docker](https://www.docker.com/blog/run-llms-locally/) のブログ記事を参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI スターターモジュールのアーティファクト ID は、バージョン 1.0.0.M7 以降で変更されました。依存関係名は、モデル、ベクターストア、MCP スターターの更新された命名パターンに従う必要があります。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、OpenAI Chat Client の Spring Boot 自動設定（auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに以下を追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、OpenAI チャットモデルのリトライメカニズムを設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大リトライ試行回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ時間。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ時間。 | 3 分 |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーしない（例: NonTransientAiException をスローする）HTTP ステータスコードのリスト。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーする（例: TransientAiException をスローする）HTTP ステータスコードのリスト。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAI への接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先の URL。`http://localhost:12434/engines/v1` に設定する必要があります。 | - |
| spring.ai.openai.api-key | 任意の文字列 | - |

#### 構成プロパティ {#_configuration_properties}

::: info
チャットの自動設定の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して行われるようになりました。

有効にするには: `spring.ai.model.chat=openai`（デフォルトで有効）

無効にするには: `spring.ai.model.chat=none`（または openai に一致しない任意の値）

この変更により、アプリケーション内で複数のモデルを設定できるようになります。
:::

プレフィックス `spring.ai.openai.chat` は、OpenAI のチャットモデル実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（削除され、無効になりました） | OpenAI チャットモデルを有効にします。 | true |
| spring.ai.model.chat | OpenAI チャットモデルを有効にします。 | openai |
| spring.ai.openai.chat.base-url | 任意指定。`spring.ai.openai.base-url` をオーバーライドして、チャット固有の URL を提供します。`http://localhost:12434/engines/v1` に設定する必要があります。 | - |
| spring.ai.openai.chat.api-key | 任意指定。spring.ai.openai.api-key をオーバーライドして、チャット固有の API キーを提供します。 | - |
| spring.ai.openai.chat.model | 使用する [LLM モデル](https://hub.docker.com/u/ai) | - |
| spring.ai.openai.chat.temperature | 生成される補完の見かけの創造性を制御するサンプリング温度。値が高いほど出力がランダムになり、値が低いほど結果がより集中的かつ決定的になります。これら 2 つの設定の相互作用を予測するのは難しいため、同じ補完リクエストで temperature と top_p の両方を変更することは推奨されません。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでのテキスト内での既存の頻度に基づいて新しいトークンにペナルティが課され、モデルが同じ行を逐語的に繰り返す可能性が低くなります。 | 0.0f |
| spring.ai.openai.chat.max-tokens | チャット補完で生成するトークンの最大数。入力トークンと生成されたトークンの合計長は、モデルのコンテキスト長によって制限されます。 | - |
| spring.ai.openai.chat.n | 入力メッセージごとに生成するチャット補完の選択肢の数。すべての選択肢にわたって生成されたトークンの数に基づいて課金されることに注意してください。コストを最小限に抑えるには、n を 1 のままにします。 | 1 |
| spring.ai.openai.chat.presence-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでのテキストに出現しているかどうかに基づいて新しいトークンにペナルティが課され、モデルが新しいトピックについて話す可能性が高くなります。 | - |
| spring.ai.openai.chat.response-format | モデルが出力しなければならないフォーマットを指定するオブジェクト。`{ "type": "json_object" }` に設定すると JSON モードが有効になり、モデルが生成するメッセージが有効な JSON であることが保証されます。 | - |
| spring.ai.openai.chat.seed | この機能はベータ版です。指定された場合、システムは決定論的にサンプリングするように最善の努力を払うため、同じシードとパラメーターを使用した繰り返しのリクエストは同じ結果を返します。 | - |
| spring.ai.openai.chat.stop | API がそれ以上のトークンの生成を停止する、最大 4 つのシーケンス。 | - |
| spring.ai.openai.chat.top-p | 温度によるサンプリングの代替手段であり、核サンプリング（nucleus sampling）と呼ばれます。モデルは top_p の確率質量を持つトークンの結果を考慮します。したがって、0.1 は上位 10% の確率質量を構成するトークンのみが考慮されることを意味します。通常、これまたは temperature のいずれかを変更し、両方を変更しないことをお勧めします。 | - |
| spring.ai.openai.chat.tools | モデルが呼び出す可能性のあるツールのリスト。現在、ツールとしては関数（functions）のみがサポートされています。これを使用して、モデルが JSON 入力を生成できる関数のリストを提供します。 | - |
| spring.ai.openai.chat.tool-choice | モデルによってどの関数が呼び出されるか（呼び出される場合）を制御します。none はモデルが関数を呼び出さず、代わりにメッセージを生成することを意味します。auto はモデルがメッセージの生成または関数の呼び出しのいずれかを選択できることを意味します。`{"type: "function", "function": {"name": "my_function"}}` を使用して特定の関数を指定すると、モデルはその関数の呼び出しを強制されます。関数が存在しない場合のデフォルトは none です。関数が存在する場合のデフォルトは auto です。 | - |
| spring.ai.openai.chat.user | エンドユーザーを表す一意の識別子。OpenAI が不正使用を監視および検出するのに役立ちます。 | - |
| spring.ai.openai.chat.stream-usage | （ストリーミングのみ）リクエスト全体でのトークン使用統計を含む追加のチャンクを追加するように設定します。このチャンクの `choices` フィールドは空の配列となり、他のすべてのチャンクにも usage フィールドが含まれますが、値は null になります。 | false |
| spring.ai.openai.chat.tool-callbacks | ChatModel に登録するツールコールバック。 | - |

::: tip
プレフィックス `spring.ai.openai.chat` が付いたすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) は、使用するモデル、temperature、frequency penalty などのモデル設定を提供します。

起動時に、`OpenAiChatModel(api, options)` コンストラクターまたは `spring.ai.openai.chat.*` プロパティを使用してデフォルトのオプションを設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトのモデルと temperature をオーバーライドするには、次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("ai/gemma3:4B-F16")
        .build()
    ));
```

::: tip
モデル固有の [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成された移植性のある [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## ツール呼び出し {#_tool_calling}

Docker Model Runner は、選択したモデルがサポートしている場合、ツール呼び出し（Tool Calling）をサポートします。Spring AI はツール実行ループを処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します。[ツール呼び出し](../tools.md)を参照してください。独自にループを駆動する低レベルの制御については、[ChatModel ツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-openai` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、OpenAI チャットモデルを有効化および設定します。

```application.properties
spring.ai.openai.api-key=test
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.chat.model=ai/gemma3:4B-F16

# Docker Model Runner doesn't support embeddings, so we need to disable them.
spring.ai.model.embedding=none
```

以下は、テキスト生成にチャットモデルを使用するシンプルな `@Controller` クラスの例です。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```