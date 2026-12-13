# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis) は、[さまざまなプロバイダー](https://docs.api.nvidia.com/nim/reference/llm-apis#models)が提供する幅広いモデルを利用できるプロキシAI推論エンジンです。

Spring AI は、既存の [OpenAI](./openai-chat.md) クライアントを再利用することで NVIDIA LLM API と統合します。
この連携を行うには、base-url を `https://integrate.api.nvidia.com` に設定し、提供されている [LLMモデル](https://docs.api.nvidia.com/nim/reference/llm-apis#model) のいずれかを選択して、その `api-key` を取得する必要があります。

![spring ai nvidia llm api 1](/spring-ai/spring-ai-nvidia-llm-api-1.jpg)

::: info
NVIDIA LLM API では、`max-tokens` パラメーターを明示的に設定する必要があります。設定しない場合、サーバーエラーが発生します。
:::

Spring AI で NVIDIA LLM API を使用する例については、[NvidiaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) のテストを確認してください。

## 前提条件 {#_prerequisite}

- 十分なクレジットがある [NVIDIA](https://build.nvidia.com/explore/discover) アカウントを作成します。
- 使用する LLM モデルを選択します。例えば、以下のスクリーンショットにある `meta/llama-3.1-70b-instruct` です。
- 選択したモデルのページから、このモデルにアクセスするための `api-key` を取得できます。

![spring ai nvidia registration](/spring-ai/spring-ai-nvidia-registration.jpg)

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、OpenAI Chat クライアント用の Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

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
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初回待機時間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ待機時間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローするため）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローするため）。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAI への接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先の URL。`https://integrate.api.nvidia.com` に設定する必要があります。 | - |
| spring.ai.openai.api-key | NVIDIA API キー | - |

#### 構成プロパティ {#_configuration_properties}

::: info
チャット自動設定の有効化と無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルのプロパティを介して構成されるようになりました。

有効化する場合: spring.ai.model.chat=openai (デフォルトで有効)

無効化する場合: spring.ai.model.chat=none (または openai に一致しない任意の値)

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.chat` は、OpenAI のチャットモデル実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled (削除され、無効になりました) | OpenAI チャットモデルを有効化します。 | true |
| spring.ai.model.chat | OpenAI チャットモデルを有効化します。 | openai |
| spring.ai.openai.chat.base-url | 任意。spring.ai.openai.base-url をオーバーライドして、チャット固有の URL を指定します。`https://integrate.api.nvidia.com` に設定する必要があります。 | - |
| spring.ai.openai.chat.api-key | 任意。spring.ai.openai.api-key をオーバーライドして、チャット固有の api-key を指定します。 | - |
| spring.ai.openai.chat.model | 使用する [NVIDIA LLM モデル](https://docs.api.nvidia.com/nim/reference/llm-apis#models)。 | - |
| spring.ai.openai.chat.temperature | 生成される補完の見かけ上の創造性を制御するサンプリング温度。値が高いほど出力がランダムになり、値が低いほど結果がより集中的かつ決定論的になります。temperature と top_p の相互作用を予測するのは難しいため、同じ補完リクエストで両方を変更することはお勧めしません。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでのテキストにおける既存の出現頻度に基づいて新しいトークンにペナルティが課され、モデルが同じ行を逐語的に繰り返す可能性が低くなります。 | 0.0f |
| spring.ai.openai.chat.max-tokens | チャット補完で生成するトークンの最大数。入力トークンと生成トークンの合計長は、モデルのコンテキスト長によって制限されます。 | 注意: NVIDIA LLM API では、`max-tokens` パラメーターを明示的に設定する必要があります。設定しない場合、サーバーエラーが発生します。 |
| spring.ai.openai.chat.n | 入力メッセージごとに生成するチャット補完の選択肢の数。すべての選択肢で生成されたトークンの数に基づいて課金されることに注意してください。コストを最小限に抑えるには、n を 1 のままにしてください。 | 1 |
| spring.ai.openai.chat.presence-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでのテキストに出現しているかどうかに基づいて新しいトークンにペナルティが課され、モデルが新しいトピックについて話す可能性が高くなります。 | - |
| spring.ai.openai.chat.response-format | モデルが出力しなければならないフォーマットを指定するオブジェクト。`{ "type": "json_object" }` に設定すると JSON モードが有効になり、モデルが生成するメッセージが有効な JSON であることが保証されます。 | - |
| spring.ai.openai.chat.seed | この機能はベータ版です。指定された場合、システムは決定論的にサンプリングするよう最大限の努力を払い、同じシードとパラメーターを使用した繰り返しのリクエストが同じ結果を返すようにします。 | - |
| spring.ai.openai.chat.stop | API がそれ以上のトークン生成を停止する、最大4つのシーケンス。 | - |
| spring.ai.openai.chat.top-p | 温度によるサンプリングの代替手段であり、核サンプリング（nucleus sampling）と呼ばれます。モデルは top_p の確率質量を持つトークンの結果を考慮します。したがって、0.1 は上位 10% の確率質量を構成するトークンのみが考慮されることを意味します。一般的には、これか temperature のどちらか一方のみを変更することをお勧めします。 | - |
| spring.ai.openai.chat.tools | モデルが呼び出す可能性のあるツールのリスト。現在、ツールとしては関数のみがサポートされています。これを使用して、モデルが JSON 入力を生成できる関数のリストを提供します。 | - |
| spring.ai.openai.chat.tool-choice | モデルによってどの関数が呼び出されるか（あるいは呼び出されないか）を制御します。none はモデルが関数を呼び出さず、代わりにメッセージを生成することを意味します。auto はモデルがメッセージの生成または関数の呼び出しのいずれかを選択できることを意味します。`{"type: "function", "function": {"name": "my_function"}}` を使用して特定の関数を指定すると、モデルはその関数を強制的に呼び出します。関数が存在しない場合のデフォルトは none です。関数が存在する場合のデフォルトは auto です。 | - |
| spring.ai.openai.chat.user | エンドユーザーを表す一意の識別子。OpenAI が悪用を監視および検出するのに役立ちます。 | - |
| spring.ai.openai.chat.stream-usage | （ストリーミング専用）リクエスト全体に関するトークン使用統計を含む追加のチャンクを追加する場合に設定します。このチャンクの `choices` フィールドは空の配列となり、他のすべてのチャンクにも usage フィールドが含まれますが、値は null になります。 | false |
| spring.ai.openai.chat.tool-callbacks | ChatModel に登録するツールコールバック。 | - |

::: tip
`spring.ai.openai.chat` で始まるすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) は、使用するモデル、temperature、frequency penalty などのモデル構成を提供します。

起動時に、デフォルトのオプションは `OpenAiChatModel(api, options)` コンストラクターまたは `spring.ai.openai.chat.*` プロパティを使用して設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトのモデルと temperature をオーバーライドするには以下のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("mixtral-8x7b-32768")
            .temperature(0.4)
        .build()
    ));
```

::: tip
モデル固有の [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## ツール呼び出し {#_tool_calling}

NVIDIA LLM API は、選択したモデルがサポートしている場合、ツール呼び出しをサポートします。Spring AI はツールの実行ループを処理します。

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します — [ツール呼び出し](../tools.md)を参照してください。自身でループを制御する低レベルの制御については、[ChatModel のツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-openai` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、OpenAI チャットモデルを有効化および設定します。

```application.properties
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.base-url=https://integrate.api.nvidia.com
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct

# NVIDIA LLM API は Embedding をサポートしていないため、無効にする必要があります。
spring.ai.model.embedding=none

# NVIDIA LLM API では、このパラメーターを明示的に設定する必要があります。設定しない場合、サーバー内部エラーがスローされます。
spring.ai.openai.chat.max-tokens=2048
```

::: tip
`api-key` を NVIDIA の認証情報に置き換えてください。
:::

::: info
NVIDIA LLM API では、`max-token` パラメーターを明示的に設定する必要があります。設定しない場合、サーバーエラーが発生します。
:::

テキスト生成にチャットモデルを使用するシンプルな `@Controller` クラスの例を以下に示します。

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