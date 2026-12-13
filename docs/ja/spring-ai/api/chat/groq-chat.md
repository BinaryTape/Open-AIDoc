# Groq Chat

[Groq](https://groq.com/) は、様々な [AI モデル](https://console.groq.com/docs/models) をサポートし、`Tool/Function Calling` に対応し、`OpenAI API` 互換のエンドポイントを公開している、LPU™ ベースの非常に高速な AI 推論エンジンです。

Spring AI は、既存の [OpenAI](./openai-chat.md) クライアントを再利用することで [Groq](https://groq.com/) と統合します。
これを行うには、[Groq API キー](https://console.groq.com/keys) を取得し、base-url を [api.groq.com/openai/v1](https://api.groq.com/openai/v1) に設定し、提供されている [Groq モデル](https://console.groq.com/docs/models) のいずれかを選択する必要があります。

![spring ai groq integration](/spring-ai/spring-ai-groq-integration.jpg)

::: info
Groq API は OpenAI API と完全には互換性がありません。
以下の [互換性に関する制約事項](https://console.groq.com/docs/openai) に注意してください。
さらに、現在 Groq はマルチモーダルメッセージをサポートしていません。
:::

Spring AI で Groq を使用する例については、[GroqWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) テストを確認してください。

## 前提条件 {#_prerequisites}

- ***API キーの作成***:
  [こちら](https://console.groq.com/keys) にアクセスして API キーを作成します。
  Spring AI プロジェクトでは `spring.ai.openai.api-key` という名前の設定プロパティが定義されているため、groq.com から取得した `API Key` の値を設定する必要があります。
- ***Groq URL の設定***:
  `spring.ai.openai.base-url` プロパティを `https://api.groq.com/openai/v1` に設定する必要があります。
- ***Groq モデルの選択***:
  利用可能な [Groq モデル](https://console.groq.com/docs/models) から選択するには、`spring.ai.openai.chat.model=<model name>` プロパティを使用します。

これらの設定プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.openai.api-key=<your-groq-api-key>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
```

API キーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照できます。

```yaml
# application.yml 内
spring:
  ai:
    openai:
      api-key: ${GROQ_API_KEY}
      base-url: ${GROQ_BASE_URL}
      chat:
        model: ${GROQ_MODEL}
```

```bash
# 環境内または .env ファイル内
export GROQ_API_KEY=<your-groq-api-key>
export GROQ_BASE_URL=https://api.groq.com/openai/v1
export GROQ_MODEL=llama3-70b-8192
```

アプリケーションコード内でプログラムによってこれらの設定を行うこともできます。

```java
// セキュアなソースや環境変数から設定を取得
String apiKey = System.getenv("GROQ_API_KEY");
String baseUrl = System.getenv("GROQ_BASE_URL");
String model = System.getenv("GROQ_MODEL");
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

Spring AI は OpenAI Chat Client 向けの Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

`spring.ai.retry` プレフィックスは、OpenAI チャットモデルのリトライメカニズムを設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | リトライ試行の最大回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期待機時間。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ時間。 | 3 分 |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試みません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではない HTTP ステータスコードのリスト（例: NonTransientAiException をスローするため）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべき HTTP ステータスコードのリスト（例: TransientAiException をスローするため）。 | 空 |

#### 接続プロパティ {#_connection_properties}

`spring.ai.openai` プレフィックスは、OpenAI への接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先 URL。`https://api.groq.com/openai/v1` に設定する必要があります。 | - |
| spring.ai.openai.api-key | Groq API キー | - |

#### 設定プロパティ {#_configuration_properties}

::: info
チャット自動設定の有効化と無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルのプロパティを介して設定するようになりました。

有効にする場合: spring.ai.model.chat=openai（デフォルトで有効）

無効にする場合: spring.ai.model.chat=none（または openai に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

`spring.ai.openai.chat` プレフィックスは、OpenAI のチャットモデル実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（削除され、無効になりました） | OpenAI チャットモデルを有効にします。 | true |
| spring.ai.openai.chat | OpenAI チャットモデルを有効にします。 | openai |
| spring.ai.openai.chat.base-url | （任意）チャット固有の URL を提供するために spring.ai.openai.base-url をオーバーライドします。`https://api.groq.com/openai/v1` に設定する必要があります。 | - |
| spring.ai.openai.chat.api-key | （任意）チャット固有の API キーを提供するために spring.ai.openai.api-key をオーバーライドします。 | - |
| spring.ai.openai.chat.model | [利用可能なモデル](https://console.groq.com/docs/models) 名は `llama3-8b-8192`、`llama3-70b-8192`、`mixtral-8x7b-32768`、`gemma2-9b-it` です。 | - |
| spring.ai.openai.chat.temperature | 生成される補完の見かけ上の創造性を制御するために使用するサンプリング温度。値が高いほど出力がよりランダムになり、値が低いほど結果がより集中的で決定論的になります。これら2つの設定の相互作用を予測するのは難しいため、同じ補完リクエストで temperature と top_p の両方を変更することはお勧めしません。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでのテキストにおける既存の頻度に基づいて新しいトークンにペナルティが科され、モデルが同じ行を逐語的に繰り返す可能性が低くなります。 | 0.0f |
| spring.ai.openai.chat.max-tokens | チャット補完で生成するトークンの最大数。入力トークンと生成トークンの合計長は、モデルのコンテキスト長によって制限されます。 | - |
| spring.ai.openai.chat.n | 入力メッセージごとに生成するチャット補完の選択肢の数。すべての選択肢にわたって生成されたトークンの数に基づいて課金されることに注意してください。コストを最小限に抑えるには、n を 1 のままにしてください。 | 1 |
| spring.ai.openai.chat.presence-penalty | -2.0 から 2.0 までの数値。正の値を指定すると、これまでのテキストに出現しているかどうかに基づいて新しいトークンにペナルティが科され、モデルが新しいトピックについて話す可能性が高くなります。 | - |
| spring.ai.openai.chat.response-format | モデルが出力しなければならないフォーマットを指定するオブジェクト。`{ "type": "json_object" }` に設定すると JSON モードが有効になり、モデルが生成するメッセージが有効な JSON であることが保証されます。 | - |
| spring.ai.openai.chat.seed | この機能はベータ版です。指定された場合、システムは決定論的にサンプリングするよう最善を尽くし、同じシードとパラメータによる繰り返しのリクエストが同じ結果を返すようにします。 | - |
| spring.ai.openai.chat.stop | API がそれ以上のトークン生成を停止する、最大 4 つのシーケンス。 | - |
| spring.ai.openai.chat.top-p | 核サンプリング（nucleus sampling）と呼ばれる temperature サンプリングの代替手段で、モデルは top_p の確率質量を持つトークンの結果を考慮します。したがって、0.1 は上位 10% の確率質量を構成するトークンのみが考慮されることを意味します。通常、これか temperature のいずれか一方のみを変更することをお勧めします。 | - |
| spring.ai.openai.chat.tools | モデルが呼び出す可能性のあるツールのリスト。現在、ツールとしては関数のみがサポートされています。これを使用して、モデルが JSON 入力を生成できる関数のリストを提供します。 | - |
| spring.ai.openai.chat.tool-choice | モデルによって呼び出される関数（存在する場合）を制御します。none は、モデルが関数を呼び出さず、代わりにメッセージを生成することを意味します。auto は、モデルがメッセージの生成と関数の呼び出しのいずれかを選択できることを意味します。{"type: "function", "function": {"name": "my_function"}} を介して特定の関数を指定すると、モデルはその関数を呼び出すよう強制されます。関数が存在しない場合のデフォルトは none です。関数が存在する場合のデフォルトは auto です。 | - |
| spring.ai.openai.chat.user | エンドユーザーを表す一意の識別子。OpenAI による不正使用の監視と検出に役立ちます。 | - |
| spring.ai.openai.chat.stream-usage | （ストリーミング専用）リクエスト全体に関するトークン使用量の統計情報を含む追加のチャンクを追加するように設定します。このチャンクの `choices` フィールドは空の配列となり、他のすべてのチャンクにも usage フィールドが含まれますが、値は null になります。 | false |
| spring.ai.openai.chat.tool-callbacks | ChatModel に登録する Tool Callback。 | - |

::: tip
`spring.ai.openai.chat` で始まるすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の [ランタイムオプション](#chat-options) を追加することで実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) は、使用するモデル、temperature、frequency penalty などのモデル設定を提供します。

起動時に、`OpenAiChatModel(api, options)` コンストラクタまたは `spring.ai.openai.chat.*` プロパティを使用してデフォルトのオプションを設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
例えば、特定のリクエストに対してデフォルトのモデルと temperature をオーバーライドするには次のようにします。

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
モデル固有の [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成された移植性の高い [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## ツール呼び出し（Tool Calling） {#_tool_calling}

Groq は、選択したモデルがサポートしている場合、[ツール呼び出し（Tool Calling）](https://console.groq.com/docs/tool-use) をサポートします。Spring AI がツールの実行ループを処理します。

::: tip
[サポートされているモデル](https://console.groq.com/docs/tool-use) を確認してください。
:::

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します。[ツール呼び出し](../tools.md) を参照してください。自身でループを制御する低レベルな制御については、[ChatModel のツール呼び出し](../tools/chatmodel-tool-calling.md) を参照してください。

## マルチモーダル {#_multimodal}

::: info
現在、Groq API はメディアコンテンツをサポートしていません。
:::

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを [作成](https://start.spring.io/) し、pom（または gradle）の依存関係に `spring-ai-starter-model-openai` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、OpenAI チャットモデルを有効化および設定します。

```application.properties
spring.ai.openai.api-key=<GROQ_API_KEY>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
spring.ai.openai.chat.temperature=0.7
```

::: tip
`api-key` を Groq の認証情報に置き換えてください。
:::

これにより、クラスにインジェクションできる `OpenAiChatModel` 実装が作成されます。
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

## 手動設定 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) は `ChatModel` および `StreamingChatModel` を実装し、[低レベル API](#low-level-api) を使用して OpenAI サービスに接続します。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

または、Gradle `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

次に、`OpenAiChatModel` を作成し、テキスト生成に使用します。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .baseUrl("https://api.groq.com/openai/v1")
        .apiKey(System.getenv("GROQ_API_KEY"))
        .model("llama3-70b-8192")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスを使用
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` は、チャットリクエストの設定情報を提供します。
`OpenAiChatOptions.Builder` は流暢な（fluent）オプションビルダーです。