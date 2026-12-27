# Ollama Chat

[Ollama](https://ollama.ai/) を使用すると、ローカル環境でさまざまな大規模言語モデル（LLM）を実行し、それらを使ってテキストを生成できます。
Spring AI は、`OllamaChatModel` API を通じて Ollama のチャット補完（Chat Completion）機能をサポートしています。

::: tip
Ollama は OpenAI API 互換のエンドポイントも提供しています。
[OpenAI API の互換性](#_openai_api_compatibility) セクションでは、[Spring AI OpenAI](../openai/chat.md) を使用して Ollama サーバーに接続する方法について説明しています。
:::

## 前提条件 {#_prerequisites}

まず、Ollama インスタンスへのアクセスが必要です。
以下をはじめとするいくつかの方法があります。

- ローカルマシンに [Ollama をダウンロードしてインストール](https://ollama.com/download) する。
- [Testcontainers 経由で Ollama を構成して実行](../../../evaluation/testcontainers.md) する。

アプリケーションで使用したいモデルは、[Ollama モデルライブラリ](https://ollama.com/library) からプルできます。

```shellscript
ollama pull <model-name>
```

また、何千種類とある無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) をプルすることもできます。

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

あるいは、必要なモデルを自動的にダウンロードするオプションを有効にすることも可能です: [モデルの自動プル](#auto-pulling-models)。

## 自動構成 {#_auto_configuration}

Spring AI は、Ollama チャット統合のための Spring Boot 自動構成（Auto-configuration）を提供しています。
これを有効にするには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

### 基本プロパティ {#_base_properties}

プレフィックス `spring.ai.ollama` は、Ollama への接続を構成するためのプロパティプレフィックスです。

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

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.ollama.base-url

</td>
<td>

Ollama API サーバーが稼働しているベース URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

以下は、Ollama 統合の初期化および [モデルの自動プル](#auto-pulling-models) に関するプロパティです。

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

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

起動時にモデルをプルするかどうか、およびその方法。

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

モデルのプル完了を待機する時間。

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

モデルのプル操作における最大リトライ回数。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.include

</td>
<td>

このタイプのモデルを初期化タスクに含めるかどうか。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.chat.additional-models

</td>
<td>

デフォルトプロパティ経由で構成されたモデル以外に、追加で初期化するモデル。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### チャットプロパティ {#_chat_properties}

::: info
チャット自動構成の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルのプロパティで構成されるようになりました。

有効化する場合: `spring.ai.model.chat=ollama`（デフォルトで有効）

無効化する場合: `spring.ai.model.chat=none`（または ollama に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.ollama.chat` は、Ollama チャットモデルを構成するプロパティプレフィックスです。
これには、`model`、`keep-alive`、`format` などの Ollama リクエスト（詳細）パラメータや、Ollama モデルの `options` プロパティが含まれます。

以下は、Ollama チャットモデル用の高度なリクエストパラメータです。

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

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.model.chat

</td>
<td>

Ollama チャットモデルを有効にします。

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.model

</td>
<td>

使用する[サポート対象モデル](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)の名前。

</td>
<td>

mistral

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.format

</td>
<td>

レスポンスを返すフォーマット。`"json"`（任意の JSON 構造）または JSON Schema オブジェクト（強制された構造）のいずれかを受け入れます。詳細は [構造化出力](#_structured_outputs) を参照してください。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.keep_alive

</td>
<td>

リクエスト完了後、モデルをメモリ内に保持する期間を制御します。

</td>
<td>

5m

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.think

</td>
<td>

最終的な回答の前にモデルが推論トレースを出力するかどうかを制御します。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

残りの `options` プロパティは、[Ollama の有効なパラメータと値](https://docs.ollama.com/modelfile#valid-parameters-and-values) および [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go) に基づいています。
デフォルト値は [Ollama Types Defaults](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364) に準拠しています。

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

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-numa

</td>
<td>

NUMA を使用するかどうか。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-ctx

</td>
<td>

次のトークンを生成するために使用されるコンテキストウィンドウのサイズを設定します。

</td>
<td>

2048

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-batch

</td>
<td>

プロンプト処理の最大バッチサイズ。

</td>
<td>

512

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-gpu

</td>
<td>

GPU に送信するレイヤー数。macOS では Metal サポートを有効にするためにデフォルトで 1、無効にするには 0 になります。ここでの 1 は NumGPU を動的に設定する必要があることを示します。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.main-gpu

</td>
<td>

複数の GPU を使用する場合、すべての GPU に計算を分割するオーバーヘッドが見合わない小さなテンソルに使用する GPU を制御します。対象の GPU は、一時的な結果用のスクラッチバッファを格納するためにわずかに多くの VRAM を消費します。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.low-vram

</td>
<td>

-

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.f16-kv

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.logits-all

</td>
<td>

最後のトークンだけでなく、すべてのトークンのロジットを返します。補完で logprobs を返すようにするには、これを true にする必要があります。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.vocab-only

</td>
<td>

重みはロードせず、語彙のみをロードします。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mmap

</td>
<td>

デフォルトではモデルはメモリにマップ（mmap）され、システムが必要に応じてモデルの必要な部分のみをロードできるようになります。ただし、モデルが RAM の合計容量よりも大きい場合や、システムの空きメモリが少ない場合、mmap を使用するとページアウトのリスクが高まり、パフォーマンスに悪影響を与える可能性があります。mmap を無効にするとロード時間は遅くなりますが、mlock を使用していない場合はページアウトを減らせる可能性があります。なお、モデルが RAM の合計容量より大きい場合、mmap をオフにするとモデルがまったくロードできなくなることに注意してください。

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.use-mlock

</td>
<td>

モデルをメモリ内にロックし、メモリマップ時にスワップアウトされるのを防ぎます。これによりパフォーマンスが向上する可能性がありますが、実行により多くの RAM を必要とし、モデルを RAM にロードする際にロード時間が遅くなる可能性があるため、メモリマッピングのいくつかの利点とトレードオフになります。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-thread

</td>
<td>

計算中に使用するスレッド数を設定します。デフォルトでは、最適なパフォーマンスを得るために Ollama がこれを自動検出します。この値には、システムが持つ物理 CPU コア数（論理コア数ではなく）を設定することが推奨されます。0 = ランタイムに決定させる

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-keep

</td>
<td>

-

</td>
<td>

4

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.seed

</td>
<td>

生成に使用する乱数シードを設定します。これを特定の値に設定すると、同じプロンプトに対してモデルが同じテキストを生成するようになります。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.num-predict

</td>
<td>

テキスト生成時に予測する最大トークン数。（-1 = 無制限生成、-2 = コンテキストを満たす）

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-k

</td>
<td>

ナンセンスな出力が生成される確率を減らします。高い値（例: 100）にするとより多様な回答が得られ、低い値（例: 10）にするとより保守的になります。

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.top-p

</td>
<td>

top-k と連携して動作します。高い値（例: 0.95）にするとテキストの多様性が高まり、低い値（例: 0.5）にするとより的を絞った保守的なテキストが生成されます。

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.min-p

</td>
<td>

top_p の代替であり、品質と多様性のバランスを確保することを目的としています。パラメータ p は、最も可能性の高いトークンの確率に対する、考慮されるトークンの最小確率を表します。例えば、p=0.05 で最も可能性の高いトークンの確率が 0.9 の場合、0.045 未満の値のロジットは除外されます。

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tfs-z

</td>
<td>

Tail-free sampling は、出力から確率の低いトークンの影響を減らすために使用されます。高い値（例: 2.0）にすると影響がより減少しますが、1.0 に設定するとこの設定は無効になります。

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.typical-p

</td>
<td>

-

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-last-n

</td>
<td>

繰り返しを防ぐためにモデルがどの程度遡って確認するかを設定します。（デフォルト: 64、0 = 無効、-1 = num_ctx）

</td>
<td>

64

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.temperature

</td>
<td>

モデルの温度（temperature）。温度を上げると、モデルはより創造的な回答をするようになります。

</td>
<td>

0.8

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.repeat-penalty

</td>
<td>

繰り返しに対してどの程度強くペナルティを課すかを設定します。高い値（例: 1.5）にすると繰り返しに対するペナルティが強くなり、低い値（例: 0.9）にするとより寛容になります。

</td>
<td>

1.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.presence-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.frequency-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat

</td>
<td>

パープレキシティ（perplexity）を制御するための Mirostat サンプリングを有効にします。（デフォルト: 0、0 = 無効、1 = Mirostat、2 = Mirostat 2.0）

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-tau

</td>
<td>

出力の一貫性と多様性のバランスを制御します。低い値にすると、より焦点の絞られた一貫性のあるテキストになります。

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.mirostat-eta

</td>
<td>

生成されたテキストからのフィードバックに対してアルゴリズムが応答する速度に影響を与えます。学習率が低いと調整が遅くなり、学習率が高いとアルゴリズムの応答性が高くなります。

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.penalize-newline

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.stop

</td>
<td>

使用する停止シーケンスを設定します。このパターンに遭遇すると、LLM はテキストの生成を停止して結果を返します。modelfile 内で複数の stop パラメータを指定することで、複数の停止パターンを設定できます。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.chat` プレフィックスの付いたすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の [ランタイムオプション](#chat-options) を追加することで、実行時にオーバーライドできます。
:::

## ランタイムオプション {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) クラスは、使用するモデル、温度、思考モードなどのモデル構成を提供します。

::: warning
`OllamaOptions` クラスは削除されました。
チャットモデルには `OllamaChatOptions` を、埋め込みモデルには `OllamaEmbeddingOptions` を使用してください。
:::

起動時に、`OllamaChatModel.builder().options(…)` ビルダーメソッドまたは `spring.ai.ollama.chat.*` プロパティを使用してデフォルトのオプションを構成できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションをオーバーライドできます。
たとえば、特定のリクエストに対してデフォルトのモデルと温度をオーバーライドするには、次のようにします。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_1)
            .temperature(0.4)
            .build()
    ));
```

::: tip
モデル固有の [OllamaChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) に加え、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されたポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## モデルの自動プル {#auto-pulling-models}

Spring AI Ollama は、Ollama インスタンスに対象のモデルが存在しない場合に、モデルを自動的にプルすることができます。
この機能は、開発やテストのほか、新しい環境にアプリケーションをデプロイする際に特に役立ちます。

::: tip
名前を指定することで、何千種類とある無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) もプルできます。
:::

モデルをプルするための戦略には以下の 3 つがあります。

- `always`（`PullModelStrategy.ALWAYS` で定義）: すでに利用可能な場合でも、常にモデルをプルします。
  モデルの最新バージョンを使用していることを確認するのに役立ちます。
- `when_missing`（`PullModelStrategy.WHEN_MISSING` で定義）: まだ利用可能でない場合にのみモデルをプルします。
  古いバージョンのモデルが使用される可能性があります。
- `never`（`PullModelStrategy.NEVER` で定義）: モデルを自動的にプルしません。

::: danger
モデルのダウンロードに伴う遅延が発生する可能性があるため、本番環境での自動プルは推奨されません。
代わりに、事前に必要なモデルを評価し、あらかじめダウンロードしておくことを検討してください。
:::

構成プロパティおよびデフォルトオプションで定義されたすべてのモデルは、起動時に自動的にプルできます。
構成プロパティを使用して、プル戦略、タイムアウト、および最大リトライ回数を設定できます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        timeout: 60s
        max-retries: 1
```

::: danger
指定されたすべてのモデルが Ollama で利用可能になるまで、アプリケーションの初期化は完了しません。
モデルのサイズやインターネット接続速度によっては、アプリケーションの起動時間が大幅に遅くなる可能性があります。
:::

起動時に追加のモデルを初期化することもできます。これは実行時に動的に使用されるモデルに役立ちます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          additional-models:
            - llama3.2
            - qwen2.5
```

特定のタイプのモデルにのみプル戦略を適用したい場合は、初期化タスクからチャットモデルを除外できます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

この設定により、チャットモデル以外のすべてのモデルにプル戦略が適用されます。

## ツール呼び出し {#_tool_calling}

`OllamaChatModel` はツール呼び出し（Tool Calling）をサポートしています。
モデルはツールの実行を要求できますが、モデル自身がツールを実行するわけではありません（実行は Spring AI が処理します）。

::: tip
ツール呼び出しを使用するには Ollama 0.2.8 以降、ストリーミングモードで使用するには Ollama 0.4.6 以降が必要です。
:::

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します。[ツール呼び出し](../../../tools/index.md) を参照してください。
自分でループを制御する低レベルの制御については、[ChatModel のツール呼び出し](../../../tools/chatmodel.md) を参照してください。

## 思考モード（推論） {#_thinking_mode_reasoning}

Ollama は、最終的な回答を提供する前に内部の推論プロセスを出力できる推論モデル向けの思考モード（Thinking Mode）をサポートしています。
この機能は、Qwen3、DeepSeek-v3.1、DeepSeek R1、GPT-OSS などのモデルで利用可能です。

::: tip
思考モードはモデルの推論プロセスを理解するのに役立ち、複雑な問題に対する応答の品質を向上させることができます。
:::

::: warning
**デフォルトの動作（Ollama 0.12+）**: 思考対応モデル（`qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1` など）は、think オプションが明示的に設定されていない場合、**デフォルトで自動的に思考が有効** になります。
標準モデル（`qwen2.5:*`、`llama3.2` など）はデフォルトで思考を有効にしません。
この動作を明示的に制御するには、`.enableThinking()` または `.disableThinking()` を使用してください。
:::

### 思考モードの有効化 {#_enabling_thinking_mode}

ほとんどのモデル（Qwen3、DeepSeek-v3.1、DeepSeek R1）は、単純なブール値による有効化/無効化をサポートしています。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "How many letter 'r' are in the word 'strawberry'?",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

// 思考プロセスへのアクセス
String thinking = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
String answer = response.getResult().getOutput().getText();
```

思考を明示的に無効化することもできます。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is 2+2?",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .disableThinking()
            .build()
    ));
```

### 思考レベル（GPT-OSS のみ） {#_thinking_levels_gpt_oss_only}

GPT-OSS モデルでは、ブール値ではなく明示的な思考レベルが必要です。

```java
// 低い思考レベル
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// 中程度の思考レベル
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// 高い思考レベル
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex problem",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkHigh()
            .build()
    ));
```

### 思考コンテンツへのアクセス {#_accessing_thinking_content}

思考コンテンツは、アシスタントメッセージの `ReasoningPart` である `getOutput().getReasoning()` として取得できます。
初期リリースにあった `thinking` メタデータエントリは、2.1.0 以降非推奨となっています。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Calculate 17 × 23",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .enableThinking()
            .build()
    ));

// 推論プロセスを取得
String thinking = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
System.out.println("Reasoning: " + thinking);
// 出力: "17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// 最終回答を取得
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// 出力: "The answer is 391"
```

### 思考を伴うストリーミング {#_streaming_with_thinking}

思考モードはストリーミングレスポンスでも動作します。

```java
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt(
        "Explain quantum entanglement",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

stream.subscribe(response -> {
    String thinking = response.getResult().getOutput().getReasoning().stream()
        .map(ReasoningPart::text)
        .filter(Objects::nonNull)
        .collect(Collectors.joining());
    String content = response.getResult().getOutput().getText();

    if (thinking != null && !thinking.isEmpty()) {
        System.out.println("[Thinking] " + thinking);
    }
    if (content != null && !content.isEmpty()) {
        System.out.println("[Response] " + content);
    }
});
```

::: info
思考が無効になっているか設定されていない場合、`getOutput().getReasoning()` は空のリストを返します。
:::

## マルチモーダル {#_multimodal}

マルチモダリティ（Multimodality）とは、テキスト、画像、音声、その他のデータ形式など、さまざまなソースからの情報をモデルが同時に理解および処理できる能力を指します。

Ollama で利用可能なマルチモーダル対応モデルには、[LLaVA](https://ollama.com/library/llava) や [BakLLaVA](https://ollama.com/library/bakllava) などがあります（[完全なリスト](https://ollama.com/search?c=vision) を参照）。
詳細については、[LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/) を参照してください。

Ollama の [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1) は、メッセージに Base64 エンコードされた画像のリストを含めるための "images" パラメータを提供しています。

Spring AI の [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) タイプを導入することでマルチモーダル AI モデルを支援します。
このタイプは、メッセージ内のメディア添付ファイルに関するデータと詳細をカプセル化し、生のメディアデータには Spring の `org.springframework.util.MimeType` および `org.springframework.core.io.Resource` を利用します。

以下は、[OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java) から抜粋した簡単なコード例で、ユーザーのテキストと画像を融合する方法を示しています。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA).build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA).build()));
```

:::

この例では、モデルが入力として `multimodal.test.png` 画像を受け取ります。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

テキストメッセージ "Explain what do you see on this picture?" とともに渡されると、以下のようなレスポンスが生成されます。

```text
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 構造化出力 {#_structured_outputs}

Ollama は、モデルが指定された `JSON Schema` に厳密に準拠したレスポンスを生成することを保証するカスタム [構造化出力（Structured Outputs）](https://ollama.com/blog/structured-outputs) API を提供します。
既存の Spring AI のモデル非依存な [構造化出力](../../../structured-output/index.md) に加え、これらの API は高度な制御と精度を提供します。

### 構造化出力の 2 つのモード {#_two_modes_for_structured_output}

Ollama は、`format` パラメータを通じて構造化出力の 2 つの異なるモードをサポートしています。

1. ***シンプルな "json" フォーマット***: 任意の有効な JSON 構造（予測不能なスキーマ）を返すよう Ollama に指示します。
2. ***JSON Schema フォーマット***: 特定のスキーマに準拠した JSON（予測可能な構造）を返すよう Ollama に指示します。

#### シンプルな "json" フォーマット {#_simple_json_format}

JSON 出力は必要だが、特定の構造までは必要としない場合に使用します。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // 任意の有効なJSON
            .build()
    ));
```

モデルは、選択した任意の JSON 構造を返すことができます。

```json
["France", "Germany", "Italy"]
// または
{"countries": ["France", "Germany", "Italy"]}
// または
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema フォーマット（本番環境向け推奨） {#_json_schema_format_recommended_for_production}

保証された予測可能な構造が必要な場合に使用します。

```java
String jsonSchema = """
{
    "type": "object",
    "properties": {
        "countries": {
            "type": "array",
            "items": { "type": "string" }
        }
    },
    "required": ["countries"]
}
""";

ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .outputSchema(jsonSchema)  // 強制されるスキーマ
            .build()
    ));
```

モデルは***必ず***この正確な構造を返します。

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 構成 {#_configuration}

Spring AI では、`OllamaChatOptions` ビルダーを使用してプログラムでレスポンスフォーマットを構成できます。

#### JSON Schema でのチャットオプションビルダーの使用 {#_using_the_chat_options_builder_with_json_schema}

`OllamaChatOptions` ビルダーを使用して、プログラムでレスポンスフォーマットを設定できます。

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(jsonSchema)  // JSON Schemaを文字列として渡す
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### BeanOutputConverter ユーティリティとの統合 {#_integrating_with_beanoutputconverter_utilities}

既存の [BeanOutputConverter](../../../structured-output/converters.md#_bean_output_converter) ユーティリティを活用して、ドメインオブジェクトから JSON Schema を自動生成し、後から構造化レスポンスをドメイン固有のインスタンスに変換できます。

```java
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(outputConverter.getJsonSchema())  // JSON Schemaを文字列として取得
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info
フィールドを `required` として正確にマークするスキーマを生成するために、`@JsonProperty(required = true,&#8230;&#8203;)` アノテーションを必ず使用してください。
これは JSON Schema においてはオプションですが、構造化レスポンスが正しく機能するために推奨されます。
:::

### API メソッド: `.format()` vs `.outputSchema()` {#_api_methods_format_vs_outputschema}

Spring AI は、構造化出力を構成するための 2 つのメソッドを提供しています。

| メソッド | ユースケース | 例 |
| --- | --- | --- |
| `.format("json")` | シンプルな JSON モード - 任意の構造 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema モード - 強制された構造 | `.outputSchema("{\"type\":\"object\",…}")` |
| `.format(mapObject)` | JSON Schema モード - 代替 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip
ほとんどのユースケースでは、JSON Schema 検証には `.outputSchema(jsonSchemaString)` を使用し、シンプルな JSON 出力には `.format("json")` を使用します。
`.format(Map)` によるアプローチもサポートされていますが、手動での JSON パースが必要です。
:::

## OpenAI API の互換性 {#_openai_api_compatibility}

Ollama は OpenAI API と互換性があり、[Spring AI OpenAI](../openai/chat.md) クライアントを使用して Ollama と通信し、ツールを使用することができます。
これを行うには、Ollama インスタンスを指定するように OpenAI ベース URL を設定し（`spring.ai.openai.chat.base-url=http://localhost:11434/v1`）、提供されている Ollama モデルのいずれかを選択します（`spring.ai.openai.chat.model=mistral`）。

::: tip
OpenAI クライアントを Ollama と組み合わせて使用する場合、[`extraBody` オプション](../openai-compatible/index.md) を使用して Ollama 固有のパラメータ（`top_k`、`repeat_penalty`、`num_predict` など）を渡すことができます。
これにより、OpenAI クライアントを使用しながら、Ollama の機能を最大限に活用できます。
:::

![Ollama OpenAI API compatibility](/spring-ai/spring-ai-ollama-over-openai.jpg)

### OpenAI 互換経由の推論コンテンツ {#_reasoning_content_via_openai_compatibility}

Ollama の OpenAI 互換エンドポイントは、思考対応モデル（`qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1` など）向けの `reasoning_content` フィールドをサポートしています。
Spring AI OpenAI クライアントを Ollama と併用すると、モデルの推論プロセスはアシスタントメッセージの `ReasoningPart` である `getOutput().getReasoning()` として自動的にキャプチャされます。

::: info
これは、Ollama ネイティブの思考モード API（上記の [思考モード（推論）](#_thinking_mode_reasoning) で説明）を使用する代替手段です。
どちらのアプローチも Ollama の思考モデルで動作しますが、OpenAI 互換エンドポイントでは `thinking` ではなく `reasoning_content` というフィールド名が使用されます。
:::

以下は、OpenAI クライアントを介して Ollama から推論コンテンツにアクセスする例です。

```java
// Ollamaを指すようにSpring AI OpenAIクライアントを構成
@Configuration
class OllamaConfig {
    @Bean
    OpenAiChatModel ollamaChatModel() {
        return OpenAiChatModel.builder()
            .options(OpenAiChatOptions.builder()
                .baseUrl("http://localhost:11434/v1")
                .apiKey("ollama")
                .model("deepseek-r1")  // または qwen3, deepseek-v3.1 など
                .build())
            .build();
    }
}

// 思考対応モデルでモデルを使用
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// 推論プロセスへのアクセス
String reasoning = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .filter(Objects::nonNull)
    .collect(Collectors.joining());
if (!reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// 最終回答を取得
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip
Ollama（0.12+）の思考対応モデルは、OpenAI 互換エンドポイント経由でアクセスされた場合、自動的に思考モードが有効になります。
追加の設定を必要とせずに、推論コンテンツが自動的にキャプチャされます。
:::

Spring AI OpenAI 経由で Ollama を使用する例については、[OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) テストを確認してください。

## Hugging Face モデル {#_huggingface_models}

Ollama は、設定なしでそのまま、すべての [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) チャットモデルにアクセスできます。
名前を指定してこれらのモデルをプルすることも（`ollama pull hf.co/<username>/<model-repository>`）、自動プル戦略を構成することもできます（[モデルの自動プル](#auto-pulling-models) を参照）。

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`: 使用する [Hugging Face GGUF モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) を指定します。
- `spring.ai.ollama.init.pull-model-strategy=always`: （オプション）起動時のモデル自動プルを有効にします。
  本番環境では、遅延を防ぐために事前にモデルをダウンロードしておく必要があります: `ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`。

## コントローラーのサンプル {#_sample_controller}

新しい Spring Boot プロジェクトを [作成](https://start.spring.io/) し、pom（または gradle）の依存関係に `spring-ai-starter-model-ollama` を追加します。

`src/main/resources` ディレクトリ配下に `application.yaml` ファイルを追加し、Ollama チャットモデルを有効化および構成します。

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        model: mistral
        temperature: 0.7
```

::: tip
`base-url` はお使いの Ollama サーバーの URL に置き換えてください。
:::

これにより、クラスにインジェクションできる `OllamaChatModel` の実装が作成されます。
以下は、テキスト生成にチャットモデルを使用するシンプルな `@RestController` クラスの例です。

```java
@RestController
public class ChatController {

    private final OllamaChatModel chatModel;

    @Autowired
    public ChatController(OllamaChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }

}
```

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用しない場合は、アプリケーションで `OllamaChatModel` を手動で構成できます。
[OllamaChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/OllamaChatModel.java) は `ChatModel` および `StreamingChatModel` を実装しており、[低レベル OllamaApi クライアント](#low-level-api) を使用して Ollama サービスに接続します。

これを使用するには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに `spring-ai-ollama` 依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

::: tip
`spring-ai-ollama` 依存関係により、`OllamaEmbeddingModel` にもアクセスできるようになります。
`OllamaEmbeddingModel` の詳細については、[Ollama 埋め込みモデル](./embeddings.md) セクションを参照してください。
:::

次に、`OllamaChatModel` インスタンスを作成し、それを使用してテキスト生成リクエストを送信します。

```java
var ollamaApi = OllamaApi.builder().build();

var chatModel = OllamaChatModel.builder()
                    .ollamaApi(ollamaApi)
                    .options(
                        OllamaChatOptions.builder()
                            .model(OllamaModel.MISTRAL)
                            .temperature(0.9)
                            .build())
                    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// またはストリーミングレスポンスを使用
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions` は、すべてのチャットリクエストの構成情報を提供します。

## 低レベル OllamaApi クライアント {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java) は、Ollama Chat Completion API（[Ollama チャット補完 API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion)）用の軽量な Java クライアントを提供します。

以下のクラス図は、`OllamaApi` のチャットインターフェースと構成要素を示しています。

![OllamaApi Chat Completion API Diagram](/spring-ai/ollama-chat-completion-api.jpg)

::: info
`OllamaApi` は低レベルの API であり、直接使用することは推奨されません。
代わりに `OllamaChatModel` を使用してください。
:::

以下は、プログラムから API を使用する方法を示す簡単なスニペットです。

```java
OllamaApi ollamaApi = OllamaApi.builder()
    .baseUrl("YOUR_HOST:YOUR_PORT")
    .build();

// 同期リクエスト
var request = ChatRequest.builder("orca-mini")
    .stream(false) // ストリーミングなし
    .messages(List.of(
            Message.builder(Role.SYSTEM)
                .content("You are a geography teacher. You are talking to a student.")
                .build(),
            Message.builder(Role.USER)
                .content("What is the capital of Bulgaria and what is the size? "
                        + "What is the national anthem?")
                .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build())
    .build();

ChatResponse response = this.ollamaApi.chat(this.request);

// ストリーミングリクエスト
var request2 = ChatRequest.builder("orca-mini")
    .stream(true) // ストリーミング
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```