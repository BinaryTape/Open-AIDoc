# Ollama Chat

[Ollama](https://ollama.ai/) を使用すると、ローカル環境でさまざまな大規模言語モデル（LLM）を実行し、テキストを生成できます。
Spring AI は、`OllamaChatModel` API を通じて Ollama のチャット完了（Chat Completion）機能をサポートしています。

::: tip
Ollama は OpenAI API と互換性のあるエンドポイントも提供しています。
Ollama サーバーへの接続に [Spring AI OpenAI](./openai-chat.md) を使用する方法については、[OpenAI API 互換性](#_openai_api_compatibility)セクションを参照してください。
:::

## 前提条件 {#_prerequisites}

まず、Ollama インスタンスへのアクセスが必要です。以下を含むいくつかの方法があります。

- ローカルマシンに [Ollama をダウンロードしてインストール](https://ollama.com/download) する。
- [Testcontainers 経由で Ollama を構成・実行](../testcontainers.md) する。

アプリケーションで使用するモデルは、[Ollama モデルライブラリ](https://ollama.com/library) から pull できます。

```shellscript
ollama pull <model-name>
```

また、数千に及ぶ無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) の中から任意のモデルを pull することも可能です。

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

あるいは、必要なモデルを自動的にダウンロードするオプションを有効にすることもできます: [モデルの自動 pull（Auto-pulling Models）](#auto-pulling-models)。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成（Auto-configuration）およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Ollama チャット統合用の Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` または Gradle `build.gradle` ビルドファイルに以下の依存関係を追加します。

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
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理（Dependency Management）](../../getting-started.md#dependency-management)セクションを参照してください。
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

以下は、Ollama 統合の初期化および[モデルの自動 pull](#auto-pulling-models)に関するプロパティです。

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

起動時にモデルを pull するかどうか、およびその方法。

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

モデルの pull を待機する時間。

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

モデル pull 操作の最大リトライ回数。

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

初期化タスクにこのタイプのモデルを含めるかどうか。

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

デフォルトプロパティで構成されたモデル以外に初期化する追加モデル。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### チャットプロパティ {#_chat_properties}

::: info
チャット自動構成の有効化および無効化は、プレフィックス `spring.ai.model.chat` を持つトップレベルのプロパティを介して構成するようになりました。

有効化: spring.ai.model.chat=ollama（デフォルトで有効）

無効化: spring.ai.model.chat=none（または ollama 以外の任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.ollama.chat` は、Ollama チャットモデルを構成するプロパティプレフィックスです。
これには、`model`、`keep-alive`、`format` などの Ollama リクエスト（詳細）パラメーターや、Ollama モデルの `options` プロパティが含まれます。

Ollama チャットモデルの詳細リクエストパラメーターは以下のとおりです。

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

spring.ai.ollama.chat.enabled (削除され、無効になりました)

</td>
<td>

Ollama チャットモデルを有効にするかどうか。

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.chat

</td>
<td>

Ollama チャットモデルを有効にする設定。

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

レスポンスを返す形式。`"json"`（任意の JSON 構造）または JSON Schema オブジェクト（厳密な構造）を受け入れます。詳細は[構造化出力（Structured Outputs）](#_structured_outputs)を参照してください。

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

リクエスト完了後、モデルがメモリにロードされたまま維持される時間を制御します。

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

最終回答の前に、モデルが推論トレースを出力するかどうかを制御します。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

残りの `options` プロパティは、[Ollama Valid Parameters and Values](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values) および [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go) に基づいています。デフォルト値は [Ollama Types Defaults](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364) に準拠しています。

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

spring.ai.ollama.chat.numa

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

GPU に送るレイヤーの数。macOS では Metal サポートを有効にするためデフォルトで 1、無効にするには 0。ここでの 1 は NumGPU を動的に設定する必要があることを示します。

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

複数の GPU を使用する場合に、すべての GPU に計算を分割するオーバーヘッドが見合わない小さなテンソルに使用する GPU を制御します。該当の GPU は一時的な結果のスクラッチバッファを保存するために、わずかに多くの VRAM を消費します。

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

最後のトークンだけでなく、すべてのトークンのロジットを返します。完了時に logprobs を返せるようにするには、これを true に設定する必要があります。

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

重みはロードせず、語彙（vocabulary）のみをロードします。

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

デフォルトではモデルはメモリにマップされるため、システムは必要に応じてモデルの必要な部分のみをロードできます。ただし、モデルが RAM の合計サイズより大きい場合や、システムの空きメモリが少ない場合、mmap を使用するとページアウトのリスクが高まり、パフォーマンスに悪影響を与える可能性があります。mmap を無効にするとロード時間は遅くなりますが、mlock を使用していない場合はページアウトを減らせる可能性があります。なお、モデルが RAM の合計サイズよりも大きい場合、mmap を無効にするとモデルをまったくロードできなくなります。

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

モデルをメモリにロックし、メモリマップ時にスワップアウトされるのを防ぎます。これによりパフォーマンスは向上しますが、実行により多くの RAM が必要となり、モデルが RAM にロードされる際にロード時間が遅くなる可能性があるため、メモリマッピングの利点が一部損なわれます。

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

計算中に使用するスレッド数を設定します。デフォルトでは、最適なパフォーマンスを得るために Ollama がこれを自動検出します。システムの物理 CPU コア数（論理コア数ではなく）に設定することをお勧めします。0 = ランタイムに決定させる。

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

生成に使用する乱数シードを設定します。これを特定の値に設定すると、同じプロンプトに対してモデルは同じテキストを生成するようになります。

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

テキスト生成時に予測するトークンの最大数。（-1 = 無制限の生成、-2 = コンテキストを満たすまで）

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

意味不明な出力が生成される確率を低減します。値を高くする（例: 100）とより多様な回答が得られ、低くする（例: 10）とより保守的な回答になります。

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

top-k と連携して動作します。値を高くする（例: 0.95）とより多様なテキストが生成され、低くする（例: 0.5）とより焦点を絞った保守的なテキストが生成されます。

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

top_p の代替であり、品質と多様性のバランスを取ることを目的としています。パラメーター p は、最も確率の高いトークンの確率と比較して、考慮されるトークンの最小確率を表します。例えば、p=0.05 で最も確率の高いトークンの確率が 0.9 の場合、0.045 未満の値を持つロジットは除外されます。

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

Tail-free sampling（TFS）は、出力から確率の低いトークンの影響を減らすために使用されます。値を高くする（例: 2.0）と影響がより減少し、1.0 に設定するとこの設定は無効になります。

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

重複を防ぐために、モデルがどの程度遡って確認するかを設定します。（デフォルト: 64、0 = 無効、-1 = num_ctx）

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

繰り返しをどの程度強くペナルティ化するかを設定します。値を高くする（例: 1.5）と繰り返しに対してより強くペナルティが課され、低くする（例: 0.9）とより寛容になります。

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

パープレキシティを制御するための Mirostat サンプリングを有効にします。（デフォルト: 0、0 = 無効、1 = Mirostat、2 = Mirostat 2.0）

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

出力の一貫性と多様性のバランスを制御します。値を低くすると、より焦点を絞った一貫性のあるテキストになります。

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

生成されたテキストからのフィードバックに対して、アルゴリズムがどれだけ迅速に応答するかに影響します。学習率が低いと調整が遅くなり、学習率が高いとアルゴリズムの応答性が高くなります。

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

使用する停止シーケンスを設定します。このパターンに遭遇すると、LLM はテキストの生成を停止して結果を返します。modelfile で個別の stop パラメーターを複数指定することにより、複数の停止パターンを設定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.chat.tool-callbacks

</td>
<td>

ChatModel に登録する Tool Callback。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.ollama.chat` プレフィックスが付いたすべてのプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時に上書きできます。
:::

## ランタイムオプション {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) クラスは、使用するモデル、温度（temperature）、シンキング（思考）モードなどのモデル構成を提供します。

::: warning
`OllamaOptions` クラスは非推奨（deprecated）になりました。チャットモデルには `OllamaChatOptions` を、埋め込みモデルには `OllamaEmbeddingOptions` を代わりに使用してください。これらの新しいクラスは、型安全でモデル固有の構成オプションを提供します。
:::

起動時には、`OllamaChatModel(api, options)` コンストラクタまたは `spring.ai.ollama.chat.*` プロパティを使用してデフォルトオプションを構成できます。

実行時には、`Prompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションを上書きできます。
例えば、特定のリクエストに対してデフォルトのモデルと温度を上書きするには、以下のようにします。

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
モデル固有の [OllamaChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) に加えて、[ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) で作成されるポータブルな [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) インスタンスを使用することもできます。
:::

## モデルの自動 pull {#auto-pulling-models}

Spring AI Ollama は、Ollama インスタンス内でモデルが利用できない場合、自動的にそのモデルを pull することができます。
この機能は、開発やテストのほか、新しい環境へのアプリケーションのデプロイ時に特に便利です。

::: tip
名前を指定して、数千もの無料の [GGUF Hugging Face モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) を pull することも可能です。
:::

モデルを pull するための戦略は 3 つあります。

- `always`（`PullModelStrategy.ALWAYS` で定義）: すでに利用可能な場合でも、常にモデルを pull します。最新バージョンのモデルを確実に使用したい場合に便利です。
- `when_missing`（`PullModelStrategy.WHEN_MISSING` で定義）: まだ利用可能でない場合にのみモデルを pull します。古いバージョンのモデルが使用される可能性があります。
- `never`（`PullModelStrategy.NEVER` で定義）: モデルを自動的に pull しません。

::: danger
モデルのダウンロードに伴う遅延が発生する可能性があるため、本番環境で自動 pull を行うことは推奨されません。代わりに、必要なモデルを事前に検討し、あらかじめダウンロードしておくことを検討してください。
:::

構成プロパティおよびデフォルトオプションで定義されたすべてのモデルは、起動時に自動的に pull できます。
構成プロパティを使用して、pull 戦略、タイムアウト、および最大リトライ回数を設定できます。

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
指定されたすべてのモデルが Ollama で利用可能になるまで、アプリケーションの初期化は完了しません。モデルのサイズやインターネット接続速度によっては、アプリケーションの起動時間が大幅に遅くなる可能性があります。
:::

実行時に動的に使用されるモデルなどに便利な、起動時に追加のモデルを初期化することも可能です。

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

pull 戦略を特定のタイプのモデルにのみ適用したい場合は、初期化タスクからチャットモデルを除外できます。

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

この設定により、チャットモデルを除くすべてのモデルに pull 戦略が適用されます。

## ツール呼び出し（Tool Calling） {#_tool_calling}

`OllamaChatModel` はツール呼び出しをサポートしています。モデルはツールの実行をリクエストできますが、モデル自身がツールを実行するわけではありません。実行は Spring AI が処理します。

::: tip
ツール呼び出しを使用するには Ollama 0.2.8 以降が必要であり、ストリーミングモードで使用するには Ollama 0.4.6 以降が必要です。
:::

ほとんどのアプリケーションでは、自動登録される `ToolCallingAdvisor` とともに `ChatClient` を使用します（[ツール呼び出し（Tool Calling）](../tools.md)を参照）。ループを自分で制御する低レベルな制御については、[ChatModel のツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

## シンキングモード（推論） {#_thinking_mode_reasoning}

Ollama は、最終的な回答を提供する前に内部の推論プロセスを出力できる推論モデル向けのシンキングモードをサポートしています。この機能は、Qwen3、DeepSeek-v3.1、DeepSeek R1、GPT-OSS などのモデルで利用可能です。

::: tip
シンキングモードは、モデルの推論プロセスを理解するのに役立ち、複雑な問題に対する回答の品質を向上させることができます。
:::

::: warning
**デフォルトの動作（Ollama 0.12+）**: シンキング対応モデル（`qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1` など）は、think オプションが明示的に設定されていない場合、**デフォルトでシンキングが自動有効化**されます。標準モデル（`qwen2.5:*`、`llama3.2` など）はデフォルトではシンキングを有効にしません。この動作を明示的に制御するには、`.enableThinking()` または `.disableThinking()` を使用してください。
:::

### シンキングモードの有効化 {#_enabling_thinking_mode}

ほとんどのモデル（Qwen3、DeepSeek-v3.1、DeepSeek R1）は、単純な boolean 値による有効化/無効化をサポートしています。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "How many letter 'r' are in the word 'strawberry'?",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

// 推論プロセスへのアクセス
String thinking = response.getResult().getMetadata().get("thinking");
String answer = response.getResult().getOutput().getText();
```

明示的にシンキングを無効化することも可能です。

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

### シンキングレベル（GPT-OSS のみ） {#_thinking_levels_gpt_oss_only}

GPT-OSS モデルでは、boolean 値の代わりに明示的なシンキングレベルの指定が必要です。

```java
// Low（低）シンキングレベル
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// Medium（中）シンキングレベル
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// High（高）シンキングレベル
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex problem",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkHigh()
            .build()
    ));
```

### シンキングコンテンツへのアクセス {#_accessing_thinking_content}

シンキング内容はレスポンスのメタデータから取得できます。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Calculate 17 × 23",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .enableThinking()
            .build()
    ));

// 推論プロセスの取得
String thinking = response.getResult().getMetadata().get("thinking");
System.out.println("Reasoning: " + thinking);
// 出力: "17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// 最終回答の取得
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// 出力: "The answer is 391"
```

### シンキングを伴うストリーミング {#_streaming_with_thinking}

シンキングモードはストリーミングレスポンスでも動作します。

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
    String thinking = response.getResult().getMetadata().get("thinking");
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
シンキングが無効になっているか設定されていない場合、`thinking` メタデータフィールドは null または空になります。
:::

## マルチモーダル {#_multimodal}

マルチモーダルとは、テキスト、画像、音声、その他のデータ形式を含む様々なソースからの情報を同時に理解および処理するモデルの能力を指します。

Ollama で利用可能なマルチモーダル対応モデルには、[LLaVA](https://ollama.com/library/llava) や [BakLLaVA](https://ollama.com/library/bakllava) などがあります（[完全なリスト](https://ollama.com/search?c=vision)を参照）。
詳細については、[LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/) を参照してください。

Ollama の [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1) は、メッセージに Base64 エンコードされた画像のリストを含めるための "images" パラメーターを提供しています。

Spring AI の [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) インターフェースは、[Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) タイプを導入することでマルチモーダル AI モデルを支援します。
この型には、Spring の `org.springframework.util.MimeType` および生メディアデータ用の `org.springframework.core.io.Resource` を利用した、メッセージ内のメディア添付ファイルに関するデータと詳細が含まれます。

以下は、[OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java) から抜粋した、ユーザーテキストと画像を融合させる簡単なコード例です。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA)).build());
```

この例では、モデルが入力として `multimodal.test.png` 画像を受け取ります。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

これに「Explain what do you see on this picture?」というテキストメッセージを組み合わせると、以下のようなレスポンスが生成されます。

```text
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 構造化出力（Structured Outputs） {#_structured_outputs}

Ollama は、提供された `JSON Schema` に厳密に準拠したレスポンスをモデルに確実に生成させる、カスタムの [Structured Outputs](https://ollama.com/blog/structured-outputs) API を提供しています。
既存の Spring AI によるモデル非依存の[構造化出力（Structured Output）](../structured-output.md)に加えて、これらの API はより高度な制御と精度を提供します。

### 構造化出力の 2 つのモード {#_two_modes_for_structured_output}

Ollama は、`format` パラメーターを通じて構造化出力の 2 つの異なるモードをサポートしています。

1. ***シンプルな "json" 形式***: Ollama に対し、任意の有効な JSON 構造（予測不能なスキーマ）を返すように指示します。
2. ***JSON Schema 形式***: Ollama に対し、特定のスキーマに準拠した JSON（予測可能な構造）を返すように指示します。

#### シンプルな "json" 形式 {#_simple_json_format}

JSON 出力が必要だが特定の構造を強制する必要がない場合は、これを使用します。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // 任意の有効な JSON
            .build()
    ));
```

モデルは、自身が選択した任意の JSON 構造を返すことができます。

```json
["France", "Germany", "Italy"]
// または
{"countries": ["France", "Germany", "Italy"]}
// または
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema 形式（本番環境に推奨） {#_json_schema_format_recommended_for_production}

保証された予測可能な構造が必要な場合は、これを使用します。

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
            .outputSchema(jsonSchema)  // スキーマの強制
            .build()
    ));
```

モデルは***必ず***この正確な構造を返します。

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 構成 {#_configuration}

Spring AI では、`OllamaChatOptions` ビルダーを使用してプログラムでレスポンス形式を構成できます。

#### JSON Schema を指定してチャットオプションビルダーを使用する {#_using_the_chat_options_builder_with_json_schema}

`OllamaChatOptions` ビルダーを使用し、プログラムでレスポンス形式を設定できます。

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
            .outputSchema(jsonSchema)  // JSON Schema を文字列として渡す
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### BeanOutputConverter ユーティリティとの統合 {#_integrating_with_beanoutputconverter_utilities}

既存の [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) ユーティリティを利用して、ドメインオブジェクトから JSON Schema を自動生成し、後で構造化されたレスポンスをドメイン固有のインスタンスに変換できます。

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
            .outputSchema(outputConverter.getJsonSchema())  // JSON Schema を文字列として取得
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info
フィールドを `required` として正確にマークするスキーマを生成するために、`@JsonProperty(required = true,&#8230;&#8203;)` アノテーションを必ず使用してください。
これは JSON Schema においては任意ですが、構造化レスポンスが正しく機能するために推奨されます。
:::

### API メソッド: `.format()` vs `.outputSchema()` {#_api_methods_format_vs_outputschema}

Spring AI は構造化出力を構成するための 2 つのメソッドを提供しています。

| メソッド | ユースケース | 例 |
| --- | --- | --- |
| `.format("json")` | シンプルな JSON モード - 任意の構造 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema モード - 強制された構造 | `.outputSchema("{\"type\":\"object\",…}")` |
| `.format(mapObject)` | JSON Schema モード - 代替 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip
ほとんどのユースケースでは、JSON Schema 検証には `.outputSchema(jsonSchemaString)` を使用し、単純な JSON 出力には `.format("json")` を使用します。
`.format(Map)` によるアプローチもサポートされていますが、手動での JSON パースが必要になります。
:::

## OpenAI API 互換性 {#_openai_api_compatibility}

Ollama は OpenAI API と互換性があり、[Spring AI OpenAI](./openai-chat.md) クライアントを使用して Ollama と通信し、ツールを使用することができます。
これを行うには、OpenAI のベース URL を Ollama インスタンスに設定し（`spring.ai.openai.chat.base-url=http://localhost:11434/v1`）、提供されている Ollama モデルのいずれかを選択します（`spring.ai.openai.chat.model=mistral`）。

::: tip
Ollama で OpenAI クライアントを使用する場合、[`extraBody` オプション](./openai-chat.md#openai-compatible-servers) を使用して Ollama 固有のパラメーター（`top_k`、`repeat_penalty`、`num_predict` など）を渡すことができます。
これにより、OpenAI クライアントを使用しながら Ollama の全機能を活用できます。
:::

![Ollama OpenAI API compatibility](/spring-ai/spring-ai-ollama-over-openai.jpg)

### OpenAI 互換経由の推論コンテンツ（Reasoning Content） {#_reasoning_content_via_openai_compatibility}

Ollama の OpenAI 互換エンドポイントは、シンキング対応モデル（`qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1` など）の `reasoning_content` フィールドをサポートしています。
Spring AI OpenAI クライアントを Ollama で使用すると、モデルの推論プロセスが自動的にキャプチャされ、レスポンスのメタデータを通じて利用可能になります。

::: info
これは、Ollama ネイティブのシンキングモード API（上記の[シンキングモード（推論）](#_thinking_mode_reasoning)に記載）を使用する代わりの方法です。
どちらのアプローチも Ollama のシンキングモデルで動作しますが、OpenAI 互換エンドポイントでは `thinking` の代わりに `reasoning_content` というフィールド名が使用されます。
:::

以下は、OpenAI クライアントを介して Ollama から推論コンテンツにアクセスする例です。

```java
// Ollama を指すように Spring AI OpenAI クライアントを構成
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

// シンキング対応モデルでモデルを使用
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// メタデータから推論プロセスにアクセス
String reasoning = response.getResult().getMetadata().get("reasoningContent");
if (reasoning != null && !reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// 最終回答の取得
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip
Ollama（0.12+）のシンキング対応モデルは、OpenAI 互換エンドポイント経由でアクセスされた場合、自動的にシンキングモードが有効になります。
追加の設定を必要とせず、推論コンテンツは自動的にキャプチャされます。
:::

Spring AI OpenAI 上での Ollama 使用例については、[OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) テストを参照してください。

## HuggingFace モデル {#_huggingface_models}

Ollama は、すべての [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) チャットモデルに標準でアクセスできます。
これらのモデルは、名前で pull する（`ollama pull hf.co/<username>/<model-repository>`）か、自動 pull 戦略を設定して使用できます: [モデルの自動 pull（Auto-pulling Models）](#auto-pulling-models)。

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`: 使用する [Hugging Face GGUF モデル](https://huggingface.co/models?library=gguf&amp;sort=trending) を指定します。
- `spring.ai.ollama.init.pull-model-strategy=always`: （オプション）起動時の自動モデル pull を有効にします。
  本番環境では、遅延を避けるためにモデルを事前にダウンロードしておく必要があります: `ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`。

## コントローラーのサンプル {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-ollama` を追加します。

`src/main/resources` ディレクトリ配下に `application.yaml` ファイルを追加して、Ollama チャットモデルを有効化および構成します。

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: mistral
          temperature: 0.7
```

::: tip
`base-url` はお使いの Ollama サーバーの URL に置き換えてください。
:::

これにより、クラスにインジェクション可能な `OllamaChatModel` 実装が作成されます。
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

Spring Boot の自動構成を使用したくない場合は、アプリケーション内で `OllamaChatModel` を手動で構成できます。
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
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理（Dependency Management）](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: tip
`spring-ai-ollama` 依存関係により、`OllamaEmbeddingModel` にもアクセスできるようになります。
`OllamaEmbeddingModel` の詳細については、[Ollama Embedding Model](../embeddings/ollama-embeddings.html) セクションを参照してください。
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

// またはストリーミングレスポンスを使用する場合
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions` は、すべてのチャットリクエストに対する構成情報を提供します。

## 低レベル OllamaApi クライアント {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java) は、Ollama Chat Completion API [Ollama Chat Completion API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion) 向けの軽量な Java クライアントを提供します。

以下のクラス図は、`OllamaApi` のチャットインターフェースと構成要素を示しています。

![OllamaApi Chat Completion API Diagram](/spring-ai/ollama-chat-completion-api.jpg)

::: info
`OllamaApi` は低レベルの API であり、直接の使用は推奨されません。代わりに `OllamaChatModel` を使用してください。
:::

以下は、この API をプログラムで直接使用する方法を示す簡単なコードスニペットです。

```java
OllamaApi ollamaApi = new OllamaApi("YOUR_HOST:YOUR_PORT");

// 同期リクエスト
var request = ChatRequest.builder("orca-mini")
    .stream(false) // 非ストリーミング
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
    .ttream(true) // ストリーミング
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```