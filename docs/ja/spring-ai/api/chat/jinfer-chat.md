# Qxotic jinfer チャット

[jinfer](https://qxotic.ai/jinfer)（「JVM inference」）は、[Qxotic AI](https://qxotic.ai) プロジェクトによる純粋な JVM 推論エンジンです。
アプリケーションの JVM 内部で GGUF モデルを実行します。
独立した推論サーバー、Docker コンテナ、Python ランタイム、ONNX ランタイム、HTTP 呼び出しは一切使用しません。
モデルは初回使用時に Hugging Face からダウンロードされ、ローカルにキャッシュされます。
その後、推論は完全にマシン上で実行されます。

Spring AI アプリケーションは、Spring AI の `ChatModel` および `StreamingChatModel` インターフェースを実装した `JinferChatModel` を通じて jinfer を使用します。

::: info
jinfer Spring AI 統合は、Spring AI リポジトリの一部ではなく、Qxotic AI プロジェクトによって保守されている外部モジュールです。
そのアーティファクトは、`com.qxotic` グループの下で Maven Central に公開されています。
最新の詳細については、[jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai) を参照してください。
:::

## 前提条件 {#_prerequisites}

- **Java 25 以降。** jinfer は Foreign Function &amp; Memory API と incubating 段階の Vector API を使用します。
- **JVM フラグ。** jinfer を実行するすべての JVM で、以下のオプションが必要です。

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.1 および Spring AI 2.0。** jinfer `0.3.1` は、Spring Boot `4.1.1` および Spring AI `2.0.1` に対してビルドおよびテストされています。

API キーや外部サービスは必要ありません。

### サポートされているモデルファミリー {#_supported_model_families}

jinfer は GGUF チェックポイントをロードします。各モデルアーキテクチャは個別のアーティファクトとなっており、`jinfer-models-all` はそれらすべてをバンドルしています。
これらのアーティファクトにはアーキテクチャコードのみが含まれており、モデルの重みは含まれていません。

<table>
<tbody>
<tr>
<td>

ファミリー

</td>
<td>

機能

</td>
<td>

アーティファクト

</td>
</tr>
<tr>
<td>

Google Gemma 4

</td>
<td>

チャット、ビジョン（画像および動画）、音声、投機的デコード（speculative decoding: MTP）

</td>
<td>

`jinfer-gemma4`

</td>
</tr>
<tr>
<td>

Liquid AI LFM 2.5

</td>
<td>

チャット、ビジョン、埋め込み（embeddings）、リランキング

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

チャット、ビジョン、投機的デコード（MTP）

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3

</td>
<td>

埋め込み、リランキング

</td>
<td>

`jinfer-qwen3`

</td>
</tr>
<tr>
<td>

OpenAI gpt-oss

</td>
<td>

チャット

</td>
<td>

`jinfer-gptoss`

</td>
</tr>
<tr>
<td>

Meta Llama 3+, IBM Granite 4.1+, Mistral Ministral 3, Hugging Face SmolLM3, OpenBMB MiniCPM5

</td>
<td>

チャット

</td>
<td>

`jinfer-llama`

</td>
</tr>
<tr>
<td>

NVIDIA Nemotron-H

</td>
<td>

チャット

</td>
<td>

`jinfer-nemotronh`

</td>
</tr>
<tr>
<td>

Poolside Laguna XS 2.1

</td>
<td>

チャット

</td>
<td>

`jinfer-laguna`

</td>
</tr>
<tr>
<td>

JetBrains Mellum 2

</td>
<td>

チャット

</td>
<td>

`jinfer-mellum`

</td>
</tr>
<tr>
<td>

inclusionAI Ling 3

</td>
<td>

チャット

</td>
<td>

`jinfer-bailingmoe3`

</td>
</tr>
</tbody>
</table>

サポートされている量子化形式は、`Q4_0`、`Q4_1`、`Q5_0`、`Q5_1`、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、`MXFP4`、`NVFP4`、`Q1_0`、`TQ1_0`、`TQ2_0`、および dense な `F32`、`F16`、`BF16` フォーマットです。
jinfer では、品質と速度のバランスが取れた `Q8_0` を推奨しています。

### モデル参照 {#_model_references}

モデルは、ローカルの `.gguf` パスまたはモデル参照として設定されます。

```text
[provider.com/]owner/repository[@revision][/path][:quant]
```

例:

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0` は、Hugging Face リポジトリから `Q8_0` ファイルを選択します。
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf` は、リポジトリ内の特定の1ファイルを選択します。
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0` は、別のプロバイダーからファイルを選択します。

リモート参照は、アプリケーションコンテキストの起動時に解決され、まだキャッシュされていない場合はダウンロードされます。
そのため、モデル名の入力ミスは最初のリクエスト時ではなく、起動時に失敗します。
ダウンロードされたモデルは、`~/Library/Caches/jinfer`（macOS）、`~/.cache/jinfer`（Linux）、または `%LOCALAPPDATA%\jinfer`（Windows）にキャッシュされます。

<table>
<tbody>
<tr>
<td>

環境変数

</td>
<td>

説明

</td>
</tr>
<tr>
<td>

`JINFER_MODELS`

</td>
<td>

モデルのキャッシュディレクトリをオーバーライドします。

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

すでにキャッシュされているモデルのみを使用し、ダウンロードは行いません。

</td>
</tr>
</tbody>
</table>

## 自動構成 {#_auto_configuration}

jinfer Spring Boot スターターは、チャット、埋め込み、リランキング、テキスト読み上げ、文字起こしモデルの自動構成を提供します。
Spring AI と jinfer の BOM をインポートし、スターターと少なくとも1つのモデルファミリーを追加します。

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.0.1</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.3.1</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
    </dependency>
    <!-- または単一のファミリー（例: jinfer-lfm2, jinfer-qwen35, jinfer-gemma4） -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

このスターターは、`spring-ai-client-chat`、`spring-ai-rag`、ならびに `ChatClient.Builder`、ツール呼び出し、`ChatMemory` の自動構成も取り込みます。

::: tip
[start.spring.io](https://start.spring.io) から生成された Spring Boot プロジェクトの場合は、Java 25 を選択し、Spring AI モデルスターターを追加しないでください。jinfer はそこにリストされていないため、上記の依存関係を手動で追加します。
:::

### オプションの行列乗算バックエンド {#_optional_matrix_multiplication_backends}

推論を高速化する2つのオプションのランタイムアーティファクトがあります。

- `jam-native` は、手動でチューニングされたネイティブ SIMD カーネルを提供します。
- `jam-vector` は、Vector API に基づく純粋な Java 実装を提供します。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-native</artifactId>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-vector</artifactId>
    <scope>runtime</scope>
</dependency>
```

両方が存在する場合、jinfer はネイティブバックエンドを使用し、Vector API バックエンドにフォールバックします。
どちらもない場合は、組み込みのカーネルを使用します。

### JVM オプション {#_jvm_options}

jinfer の JVM フラグを `spring-boot:run` に渡します。
また、JIT コンパイラを制限して推論を著しく遅くする optimized launch（最適化された起動）も無効にします。

```xml
<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <optimizedLaunch>false</optimizedLaunch>
        <jvmArguments>--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED</jvmArguments>
    </configuration>
</plugin>
```

同じフラグを `java -jar`、テスト用の `maven-surefire-plugin` の `<argLine>`、および IDE の実行構成にも渡してください。

### チャットプロパティ {#_chat_properties}

::: info
チャットの自動構成は、次の2つのケースのいずれかで有効になります。

- `spring.ai.model.chat=jinfer` が設定されている場合。このとき `spring.ai.jinfer.chat.model` が欠落していると、起動時エラーとして報告されます。
- `spring.ai.model.chat` がまったく設定されておらず、`spring.ai.jinfer.chat.model` が設定されている場合。

無効にするには、`spring.ai.model.chat` を他の値（例: `none`）に設定します。
:::

`spring.ai.jinfer.chat` は、jinfer チャットモデルのプロパティプレフィックスです。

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

チャットプロバイダーを選択します。`jinfer` に設定してください。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.model

</td>
<td>

**必須。** ローカルの GGUF パスまたはモデル参照（例: `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`）。URL は拒否されます。事前にファイルをダウンロードし、そのローカルパスを設定してください。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.companions.&lt;capability&gt;

</td>
<td>

機能のための補助ファイル。パスまたはモデル参照として指定します。マルチモーダルプロジェクター（`mmproj`）には `media` を、ドラフトヘッドには `speculation` を使用します。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.context-capacity

</td>
<td>

会話コンテキストの上限（トークン単位）。`0` を指定すると、モデルの最大コンテキスト長が使用されます。モデルの最大値を超える値を指定すると、起動時に失敗します。

</td>
<td>

`4096`（またはモデルの最大値がこれより小さい場合はその最大値）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

メモリ内に保持される完了した会話状態の数。そのいずれかを延長する後続のリクエストは、履歴全体を再処理する代わりにその状態を再利用します。`0` を指定すると保持しません。

</td>
<td>

`1`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.prompt-cache

</td>
<td>

起動時に読み取り専用でロードするキャッシュ済みプロンプトファイル（`.jkv`）のパス。[プロンプトキャッシング](#prompt-caching)を参照してください。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.temperature

</td>
<td>

サンプリング温度。`0` は貪欲法（greedy decoding）になります。

</td>
<td>

モデルの推奨値

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-p

</td>
<td>

Nucleus サンプリングの確率質量（` (0, 1] ` の範囲）。

</td>
<td>

モデルの推奨値

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

Top-k カットオフ。`0` は無効化します。

</td>
<td>

モデルの推奨値

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

最も確率の高いトークンに対する最小トークン確率（` [0, 1] ` の範囲）。

</td>
<td>

モデルの推奨値（ない場合は `0.05`）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-tokens

</td>
<td>

完了トークンの最大数。設定されていない場合、コンテキストのみが応答を制限します。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.seed

</td>
<td>

サンプリングシード。サンプリングの再現性を確保するために設定します。

</td>
<td>

リクエストごとに新しいランダムシード

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.thinking

</td>
<td>

モデルの推論（reasoning）のオン/オフを切り替えます。推論に対応していないテンプレートでは無視されます。常に推論を行うモデルでは `false` を設定すると拒否されます。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-reasoning-tokens

</td>
<td>

推論に費やされる最大トークン数。`-1` は制限を解除します。

</td>
<td>

モデルファミリーのポリシー

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.reasoning-cutoff-message

</td>
<td>

推論制限に達したときに挿入されるテキスト（モデル自身の言葉として表現されます）。

</td>
<td>

段落の改行

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.timeout

</td>
<td>

1回の生成の実時間（wall-clock time）制限（例: `30s`）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

投機的デコードにおける検証ステップごとのドラフトトークン数。`0` は無効化します。`speculation` コンパニオンが設定されている場合にのみ効果があります。

</td>
<td>

エンジンのデフォルト値

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.jinfer.chat` プレフィックスが付いたすべてのサンプリングプロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで、実行時にオーバーライドできます。
:::

最小限の構成は次のようになります。

```yaml
spring:
  ai:
    model:
      chat: jinfer
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0
        context-capacity: 8192
        max-tokens: 512
```

Spring は `JinferChatModel` Bean を作成し、アプリケーションのシャットダウン時にそれをクローズして、モデルの重みを解放します。

## ランタイムオプション {#chat-options}

`JinferChatOptions` クラスは、リクエストの生成オプションを保持します。
起動時には、`spring.ai.jinfer.chat` プロパティから構築されたオプションがデフォルトになります。
リクエストとともに渡されたオプションは、これらをオーバーライドします。

<table>
<tbody>
<tr>
<td>

オプション

</td>
<td>

説明

</td>
</tr>
<tr>
<td>

`temperature`, `topP`, `topK`, `maxTokens`, `stopSequences`

</td>
<td>

標準の Spring AI `ChatOptions`。

</td>
</tr>
<tr>
<td>

`toolCallbacks`, `toolContext`

</td>
<td>

標準の Spring AI ツール呼び出しオプション。

</td>
</tr>
<tr>
<td>

`seed`

</td>
<td>

サンプリングシード。

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

Min-p カットオフ。

</td>
</tr>
<tr>
<td>

`thinking`

</td>
<td>

推論のオン/オフを切り替えます。

</td>
</tr>
<tr>
<td>

`maxReasoningTokens`

</td>
<td>

推論トークンの最大数。`-1` は制限を解除します。

</td>
</tr>
<tr>
<td>

`reasoningCutoffMessage`

</td>
<td>

推論制限に達したときに挿入されるテキスト。

</td>
</tr>
<tr>
<td>

`timeout`

</td>
<td>

生成の時間制限。

</td>
</tr>
<tr>
<td>

`outputSchema`

</td>
<td>

応答が準拠しなければならない JSON スキーマ。jinfer はトークンのサンプリング時にこれを強制します。[構造化出力](#structured-output)を参照してください。

</td>
</tr>
<tr>
<td>

`grammar`

</td>
<td>

応答が準拠しなければならない生の [GBNF 文法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。`outputSchema` と組み合わせることはできません。

</td>
</tr>
</tbody>
</table>

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates.",
        JinferChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
            .seed(42L)
            .build()));
```

いくつかのオプションは、暗黙的に無視されるのではなく拒否されます。

- `frequencyPenalty` と `presencePenalty` はサポートされていません。
- ロードされたモデルと異なるリクエストごとの `model` は失敗します。各 `JinferChatModel` インスタンスは1つの GGUF ファイルにバインドされています。
- 範囲外のサンプリング値は、オプション名を明示したメッセージとともに失敗します。

## ツール呼び出し {#_tool_calling}

`JinferChatModel` は、ブロッキングとストリーミングの両方でツール呼び出しをサポートしています。
モデルがツール呼び出しを要求し、Spring AI の `ToolCallingAdvisor` がそれらを実行して結果を送り返します。
jinfer は、Spring AI の再利用可能なツール呼び出し Advisor テストスイートに対して検証されています。

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a city")
    String weather(@ToolParam(description = "City name, for example Paris") String city) {
        return "18C, sunny in " + city;
    }
}

String answer = ChatClient.create(chatModel)
    .prompt("What's the weather in Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

jinfer は、[Tool Search Tool](../tools/tool-search-tool.md) Advisor とも連携します。
そのためには、`VectorStore` ベースのツールインデックスの背後に jinfer 埋め込みモデルを設定します。

::: tip
小規模なモデルは、ツールを呼び出す信頼性に大きなばらつきがあります。
マルチステップのツールループでは、`LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`（約 1B のアクティブパラメータを持つ Mixture-of-Experts モデル）が優れたパフォーマンスを発揮します。
温度（temperature）を `0.0` に設定すると、ループの再現性が高まります。
:::

ほとんどのアプリケーションでは、[ツール呼び出し](../tools.md)で説明されているように、自動登録される `ToolCallingAdvisor` を備えた `ChatClient` を使用してください。
ループをご自身で制御する場合は、[ChatModel ツール呼び出し](../tools/chatmodel-tool-calling.md)を参照してください。

## 構造化出力 {#structured-output}

`JinferChatOptions` は `StructuredOutputChatOptions` を実装しているため、jinfer は[ネイティブ構造化出力](../structured-output/native.md)をサポートしています。
jinfer は JSON スキーマを文法にコンパイルし、サンプリング中にスキーマに違反するすべてのトークンをマスクします。
その結果、トークン制限やキャンセルによって応答が途中で遮断されない限り、出力は常にパース可能であり、常にスキーマに一致します。

```java
record Incident(String severity, String summary, boolean pageOnCall) {}

Incident incident = ChatClient.create(chatModel)
    .prompt("""
        Extract this incident as a JSON object with severity (low, medium or high),
        summary (one short sentence) and pageOnCall (a boolean).
        Checkout has returned HTTP 503 for ten minutes. Page the on-call engineer.
        """)
    .call()
    .entity(Incident.class, ChatClient.EntityParamSpec::useProviderStructuredOutput);
```

::: info
jinfer はプロンプト内でスキーマを繰り返しません。
`useProviderStructuredOutput` を使用する場合は、タスクと期待されるフィールドをご自身で記述してください。
`useProviderStructuredOutput` を使用しない場合、Spring AI のデフォルトの `BeanOutputConverter` がプロンプトにフォーマット手順を追加しますが、出力は文法によって制約されません。
:::

JSON スキーマの代わりに任意の形式に応答を制約するには、GBNF 文法を渡します。

```java
String grammar = """
    root ::= "yes" | "no"
    """;

String answer = ChatClient.create(chatModel)
    .prompt("Is Paris the capital of France? Answer yes or no.")
    .options(JinferChatOptions.builder().grammar(grammar))
    .call()
    .content();
```

## 推論（Thinking） {#_reasoning_thinking}

Qwen 3.5、gpt-oss、Nemotron-H など、回答する前に推論を行うモデルの場合、jinfer は推論を回答から分離して保持します。

- ブロッキング呼び出しでは、推論テキストは `AssistantMessage` のメタデータ内の `thinking` キーの下に保存されます。メッセージが会話履歴として送り返されると、推論も再び含まれます。
- ストリームでは、推論チャンクに `isThought` メタデータフラグが付けられるため、それらを個別に表示したり除外したりできます。
- ネイティブの使用量情報には、推論に消費された完了トークンの数が報告されます。[使用量とレスポンスのメタデータ](#usage-metadata)を参照してください。

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = (String) message.getMetadata().get("thinking");
String answer = message.getText();
```

推論に対応しているテンプレートで推論をオフにするには `thinking(false)` を使用し、常に推論を行うモデルで推論を制限するには `maxReasoningTokens` を使用します。

::: warning
`ChatClient.stream().content()` は、推論チャンクを含むすべてのチャンクのテキストを返します。
推論モデルを使用する場合は、代わりに `chatResponse()` をストリーミングして `isThought` のマークが付いたチャンクをスキップするか、推論をオフにしてください。
:::

```java
Flux<String> answerOnly = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null
            && !Boolean.TRUE.equals(r.getResult().getOutput().getMetadata().get("isThought")))
    .map(r -> r.getResult().getOutput().getText())
    .filter(StringUtils::hasLength);
```

## マルチモーダル {#_multimodal}

ロードされたモデルがその入力タイプをサポートしている場合、jinfer は Spring AI の `Media` タイプを介して画像、音声、動画を受け入れます。
llama.cpp の `mmproj` 規則に従い、マルチモーダルモデルにはそのプロジェクターを `media` コンパニオンとして構成する必要があります。

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

```java
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

メディアはローカルでデコードされ、モデルの埋め込みに変換されます。
jinfer が推論中にネットワークからメディアを取得することは決してありません。
画像はプラットフォームの画像 API を使用してデコードされます。
音声は `javax.sound` を使用して 16 kHz モノラル PCM にデコードされますが、MP3 などの読み取れないフォーマットの場合は `ffmpeg`（`PATH` 上）にフォールバックします。
動画フレームは `ffmpeg` を通じてサンプリングされます。フレームの選択方法を変更するには、`VideoSampler` Bean を宣言してください。デフォルトでは均等にフレームをサンプリングします。

Gemma 4 は画像、音声、動画の入力をサポートしています。LFM 2.5-VL と Qwen 3.5 は画像の入力をサポートしています。

## プロンプトキャッシング {#prompt-caching}

jinfer は、以前に計算されたモデル状態（KV キャッシュ）を次の3つの方法で再利用します。

- **共有プレフィックス（Shared prefixes）。** `withCachedPrompt(messages, tools)` は、長いシステムプロンプト、ツール定義、few-shot 例などの固定プレフィックスを持つモデルのビューを返します。プレフィックスは1回だけ処理され、そのビューを介したすべてのリクエストはその保存された状態から開始されます。
- **会話の再利用（Conversation reuse）。** `spring.ai.jinfer.chat.retained-sessions` は完了した会話をメモリ内に保持するため、後続のターンでは新しいメッセージのみが処理されます。
- **永続的キャッシュ（Persistent caches）。** `saveCachedPrompts(path)` は、定義されたプレフィックスを `.jkv` ファイルに書き込みます。別のプロセスが `spring.ai.jinfer.chat.prompt-cache`（またはビルダーの `promptCache(path)`）を使用してそのファイルを読み込むことで、プレフィックスの処理を完全にスキップできます。

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // 指示はすでにキャッシュに存在します

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

キャッシングが出力を変更することはありません。キャッシュされたリクエストは、キャッシュされていないリクエストとまったく同じトークンを生成します。
ビューはベースモデルのライフタイムを共有するため、ビューではなくベースモデルをクローズしてください。
キャッシュが使用されると、再利用されたトークン数が `Usage.getCacheReadInputTokens()` に報告されます。

## 投機的デコード {#_speculative_decoding}

Gemma 4 や Qwen 3.5 など、ドラフトヘッドを備えたモデルは、それを投機的デコードに使用できます。
ドラフトヘッドを `speculation` コンパニオンとして設定します。

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
```

高速化の度合いはモデルではなく、ドラフトヘッドがテキストをどれだけ正確に予測できるかに依存します。
jinfer が 16 コア CPU で Gemma 4 E2B を測定したところ、リストでは約 2.0 倍、コードでは 1.7 倍、散文では 0.9 倍でした。
ご自身のワークロードで効果を確認してください。ネイティブの使用量情報には、ドラフトされたトークン数と受け入れられたトークン数が報告されます。

## 使用量とレスポンスのメタデータ {#usage-metadata}

`ChatResponse` のメタデータには以下が含まれます。

- `Usage.getPromptTokens()` および `getCompletionTokens()`: 推定値ではなく、モデルの実際のトークナイザーによってカウントされます。
- `Usage.getCacheReadInputTokens()`: キャッシュから復元されたプロンプトトークンの数。キャッシュを使用しなかったリクエストでは `null` になります。
- `Usage.getNativeUsage()`: プロンプトとデコードのタイミング、推論トークン数、プロンプトを提供したキャッシュ階層、および投機的デコードのカウンターを含む `JinferChatModel.JinferUsage` レコード。
- `prompt-eval-duration` および `eval-duration` メタデータエントリ。
- `stop`、`length`、`tool_calls`、または `other` の終了理由（finish reason）。

## 可観測性（Observability） {#_observability}

`JinferChatModel` は、`jinfer` プロバイダー名を使用して Spring AI の標準チャットモデル観察（observation）を記録します。
自動構成では、アプリケーションの `ObservationRegistry` およびオプションの `ChatModelObservationConvention` Bean を使用します。
[可観測性](../../observability/index.md)を参照してください。

## 並行性とリソース {#_concurrency_and_resources}

`JinferChatModel` インスタンスは、リクエストを1つずつ処理します。並行リクエストは公平なキューで待機します。
並列処理を行うには、コードで管理する arena（アリーナ）にご自身で重みをロードし（`Models.load(path, arena)`）、`model(loaded)` を使用してモデルを構築してください。
その後、`fork()` を使用して追加のパイプラインを作成します。
各フォークに必要なコストは追加のコンテキスト1つ分のみであり、重みの別のコピーは不要です。
自動構成された Bean を含む、独自の重みをロードしたモデルはフォークできません。

モデルは、重み、最大 `retained-sessions` 個の会話状態、および最大 2 GiB の KV ブロックキャッシュをメモリ内に保持します。
それに応じて JVM ホストのサイズを決定してください。
`close()` は処理中のリクエストが終了するまでブロックし、その後ネイティブメモリを解放します。

## サンプルコントローラー {#_sample_controller}

Java 25 で新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、[自動構成](#_auto_configuration)で説明されている依存関係を追加して、[チャットプロパティ](#_chat_properties)に示されているように `application.yaml` でモデルを設定します。

```java
@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    String generate(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).call().content();
    }

    @GetMapping(value = "/ai/generateStream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<String> generateStream(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用せずに jinfer を使用するには、スターターをコア統合および `ChatClient` API に置き換えます。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

BOM および[自動構成](#_auto_configuration)で説明されているモデルファミリーの依存関係はそのまま維持してください。

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // または .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // またはストリーミングレスポンスを使用
    Flux<ChatResponse> stream = chatModel.stream(new Prompt("Write a haiku about rivers."));
}
```

モデルをご自身で構築する場合、アプリケーションがそのモデルを所有することになります。try-with-resources を使用するか、シャットダウン時にクローズしてください。
コンパニオンは `companion(capability, ref)` または `companionPath(capability, path)` で構成します。

## 関連ページ {#_related_pages}

- [Qxotic jinfer 埋め込みとリランキング](../embeddings/jinfer-embeddings.md)
- [Qxotic jinfer テキスト読み上げ](../audio/speech/jinfer-speech.md)
- [Qxotic jinfer 文字起こし](../audio/transcriptions/jinfer-transcriptions.md)
- [例: 単一 JVM でのローカル RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [例: self-refine advisor におけるローカルの文法制約付き judge](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)