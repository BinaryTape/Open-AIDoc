# Perplexity Chat

[Perplexity AI](https://perplexity.ai/) は、言語モデルとリアルタイム検索機能を統合した独自のAIサービスを提供します。多様なモデルを提供し、対話型AI向けのストリーミングレスポンスをサポートしています。

Spring AIは、既存の [OpenAI](./openai-chat.md) クライアントを再利用することでPerplexity AIと統合します。使い始めるには、[Perplexity APIキー](https://docs.perplexity.ai/guides/getting-started) を取得し、ベースURLを設定した上で、サポートされている [モデル](https://docs.perplexity.ai/guides/model-cards) のいずれかを選択する必要があります。

![spring ai perplexity integration](/spring-ai/spring-ai-perplexity-integration.jpg)

::: info
Perplexity APIは、OpenAI APIと完全な互換性があるわけではありません。
Perplexityは、リアルタイムのWeb検索結果と言語モデルのレスポンスを組み合わせます。
OpenAIとは異なり、Perplexityは `toolCalls` - `function call` メカニズムを公開していません。
さらに、現在のところPerplexityはマルチモーダルメッセージをサポートしていません。
:::

Spring AIでPerplexityを使用するサンプルについては、[PerplexityWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) テストを確認してください。

## 前提条件 {#_prerequisites}

- ***APIキーの作成***:
  [こちら](https://docs.perplexity.ai/guides/getting-started) にアクセスしてAPIキーを作成します。
  Spring AIプロジェクトの `spring.ai.openai.api-key` プロパティを使用して設定します。
- ***PerplexityベースURLの設定***:
  `spring.ai.openai.base-url` プロパティを `https://api.perplexity.ai` に設定します。
- ***Perplexityモデルの選択***:
  モデルを指定するには、`spring.ai.openai.chat.model=<モデル名>` プロパティを使用します。
  利用可能なオプションについては、[サポートされているモデル](https://docs.perplexity.ai/guides/model-cards) を参照してください。

これらの設定プロパティは、`application.properties` ファイルで設定できます。

```properties
spring.ai.openai.api-key=<your-perplexity-api-key>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
```

APIキーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照できます。

```yaml
# application.yml 内
spring:
  ai:
    openai:
      api-key: ${PERPLEXITY_API_KEY}
      base-url: ${PERPLEXITY_BASE_URL}
      chat:
        model: ${PERPLEXITY_MODEL}
```

```bash
# 環境または .env ファイル内
export PERPLEXITY_API_KEY=<your-perplexity-api-key>
export PERPLEXITY_BASE_URL=https://api.perplexity.ai
export PERPLEXITY_MODEL=llama-3.1-sonar-small-128k-online
```

これらの設定は、アプリケーションコード内でプログラムによって設定することも可能です。

```java
// 安全なソースまたは環境変数から設定を取得
String apiKey = System.getenv("PERPLEXITY_API_KEY");
String baseUrl = System.getenv("PERPLEXITY_BASE_URL");
String model = System.getenv("PERPLEXITY_MODEL");
```

### リポジトリとBOMの追加 {#_add_repositories_and_bom}

Spring AIのアーティファクトは、Maven CentralおよびSpring Snapshotリポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするため、Spring AIはプロジェクト全体で一貫したバージョンのSpring AIが使用されるようにするBOM (bill of materials) を提供しています。ビルドシステムにSpring AI BOMを追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AIの自動設定（auto-configuration）およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

Spring AIは、OpenAI Chat Client用のSpring Boot自動設定を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` またはGradle `build.gradle` ビルドファイルに以下の依存関係を追加します。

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
ビルドファイルへのSpring AI BOMの追加については、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### チャットプロパティ {#_chat_properties}

#### リトライプロパティ {#_retry_properties}

プレフィックス `spring.ai.retry` は、OpenAIチャットモデルのリトライメカニズムを設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大リトライ試行回数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数バックオフポリシーの初期スリープ期間。 | 2 sec. |
| spring.ai.retry.backoff.multiplier | バックオフ間隔の乗数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大バックオフ期間。 | 3 min. |
| spring.ai.retry.on-client-errors | false の場合、NonTransientAiException をスローし、`4xx` クライアントエラーコードに対してリトライを試行しません。 | false |
| spring.ai.retry.exclude-on-http-codes | リトライをトリガーすべきではないHTTPステータスコードのリスト（例: NonTransientAiException をスローするコード）。 | 空 |
| spring.ai.retry.on-http-codes | リトライをトリガーすべきHTTPステータスコードのリスト（例: TransientAiException をスローするコード）。 | 空 |

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAIへの接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.openai.base-url | 接続先URL。`https://api.perplexity.ai` に設定する必要があります。 | - |
| spring.ai.openai.chat.api-key | Perplexity APIキー。 | - |

#### 構成プロパティ {#_configuration_properties}

::: info
チャット自動設定の有効化と無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルプロパティを介して設定するようになりました。

有効にする場合: `spring.ai.model.chat=openai`（デフォルトで有効です）

無効にする場合: `spring.ai.model.chat=none`（または `openai` に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.chat` は、OpenAI向けのチャットモデル実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.chat | OpenAIチャットモデルを有効化します。 | openai |
| spring.ai.openai.chat.model | サポートされている [Perplexityモデル](https://docs.perplexity.ai/guides/model-cards) のいずれか。例: `llama-3.1-sonar-small-128k-online`。 | - |
| spring.ai.openai.chat.base-url | 任意。チャット固有のURLを提供するために `spring.ai.openai.base-url` をオーバーライドします。`https://api.perplexity.ai` に設定する必要があります。 | - |
| spring.ai.openai.chat.temperature | レスポンスのランダム性の度合い（0以上2未満の値）。値が大きいほどランダムになり、値が小さいほど決定的になります。必須範囲: `0 < x < 2`。 | 0.2 |
| spring.ai.openai.chat.frequency-penalty | 0より大きい乗法的ペナルティ。1.0より大きい値は、これまでのテキスト内での出現頻度に基づいて新しいトークンにペナルティを与え、モデルが同じ行をそのまま繰り返す可能性を低減します。1.0の値はペナルティがないことを意味します。`presence_penalty` とは併用できません。必須範囲: `x > 0`。 | 1 |
| spring.ai.openai.chat.max-tokens | APIによって返される補完トークンの最大数。`max_tokens` でリクエストされたトークンの合計数と、メッセージで送信されたプロンプトトークンの数の合計は、リクエストされたモデルのコンテキストウィンドウのトークン制限を超えてはなりません。指定しない場合、モデルは停止トークンに達するか、コンテキストウィンドウの末尾に達するまでトークンを生成します。 | - |
| spring.ai.openai.chat.presence-penalty | -2.0から2.0までの値。正の値は、これまでのテキストにすでに出現しているかどうかに基づいて新しいトークンにペナルティを与え、モデルが新しいトピックについて話す可能性を高めます。`frequency_penalty` とは併用できません。必須範囲: `-2 < x < 2`。 | 0 |
| spring.ai.openai.chat.top-p | 各トークンのサンプリング閾値（ニュークリアスサンプリング。0以上1以下の値）。後続の各トークンについて、モデルは top_p の確率質量を持つトークンの結果を考慮します。`top_k` または `top_p` のいずれかを変更することをお勧めしますが、両方を変更することは推奨されません。必須範囲: `0 < x < 1`。 | 0.9 |
| spring.ai.openai.chat.stream-usage | （ストリーミング専用）リクエスト全体に関するトークン使用状況の統計を含む追加のチャンクを追加するように設定します。このチャンクの `choices` フィールドは空の配列となり、他のすべてのチャンクにも usage フィールドが含まれますが、値は null になります。 | false |

::: tip
`spring.ai.openai.chat` で始まるすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の [ランタイムオプション](#chat-options) を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) は、使用するモデル、temperature、frequency penalty などのモデル設定を提供します。

起動時において、デフォルトのオプションは `OpenAiChatModel(api, options)` コンストラクタまたは `spring.ai.openai.chat.*` プロパティを使用して設定できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
たとえば、特定のリクエストに対してデフォルトのモデルと temperature をオーバーライドするには次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("llama-3.1-sonar-large-128k-online")
            .temperature(0.4)
        .build()
    ));
```

::: tip
モデル固有の [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成された移植性のある [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## ツール呼び出し {#_tool_calling}

::: info
Perplexityは明示的なツール呼び出しをサポートしていません。代わりに、検索結果をレスポンスに直接統合します。Spring AIの一般的なツール呼び出しアーキテクチャについては、[ツール呼び出し](../tools.md) を参照してください。
:::

## マルチモーダル {#_multimodal}

::: info
現在、Perplexity APIはメディアコンテンツをサポートしていません。
:::

## サンプルコントローラー {#_sample_controller}

新しいSpring Bootプロジェクトを [作成](https://start.spring.io/) し、pom（またはgradle）の依存関係に `spring-ai-starter-model-openai` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、OpenAIチャットモデルを有効化および設定します。

```application.properties
spring.ai.openai.api-key=<PERPLEXITY_API_KEY>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
spring.ai.openai.chat.temperature=0.7

# Perplexity APIは埋め込みをサポートしていないため、無効にする必要があります。
spring.ai.model.embedding=none
```

::: tip
`api-key` は自身のPerplexity APIキーに置き換えてください。
:::

これにより、クラスに注入できる `OpenAiChatModel` 実装が作成されます。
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

## サポートされているモデル {#_supported_models}

Perplexityは、検索が強化された対話型AI向けに最適化されたいくつかのモデルをサポートしています。詳細については、[サポートされているモデル](https://docs.perplexity.ai/guides/model-cards) を参照してください。

## 参考資料 {#_references}

- [ドキュメントホーム](https://docs.perplexity.ai/home)
- [APIリファレンス](https://docs.perplexity.ai/api-reference/chat-completions)
- [スタートガイド](https://docs.perplexity.ai/guides/getting-started)
- [レート制限](https://docs.perplexity.ai/guides/rate-limits)