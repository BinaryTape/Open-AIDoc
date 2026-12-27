# jitLLM Chat

[jitLLM](https://github.com/beehive-lab/jitllm) は、アプリケーションの JVM 内において、CPU 上または [TornadoVM](https://github.com/beehive-lab/TornadoVM) を介した GPU（CUDA、OpenCL、または Metal）上で GGUF モデルを実行します。
独立した推論サーバー、Docker コンテナ、Python ランタイムは不要です。モデルはローカルファイルからロードされるか、一度ダウンロードされてキャッシュされ、生成処理はアプリケーションの JVM 内で行われます。

Spring AI アプリケーションは、Spring AI の `ChatModel` および `StreamingChatModel` インターフェースを実装した `JitLlmChatModel` を介して jitLLM を使用します。

::: info
jitLLM Spring AI 統合は jitLLM プロジェクトによってメンテナンスされている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは、jitLLM の各リリースに伴い `io.github.beehive-lab` グループとして Maven Central に公開されます。
最新の詳細情報については、[jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai) を参照してください。
:::

## 前提条件 {#_prerequisites}

- **Java 21 以降:** jitLLM はインキュベーション段階の Vector API を使用するため、実行するすべての JVM で `--add-modules jdk.incubator.vector` が必要です。JDK 21 の場合は `--enable-preview` も必要になります。
- **Spring Boot 4.2 および Spring AI 2.1:** この統合が含まれる最初のリリースである jitLLM `3.1.1` は、Spring Boot `4.2.0` および Spring AI `2.1.0` に対してビルドおよびテストされています。
- **GGUF モデル:** jitLLM がサポートするファミリー（Llama 3、Mistral、Qwen 2.5/3、Phi-3、IBM Granite、Gemma 4、DeepSeek-R1-Distill など）の GGUF モデル（FP16、Q8_0、または Q4_0）。
- **GPU のみ:** 使用する JDK ラインおよび GPU バックエンドに対応した [TornadoVM SDK](https://www.tornadovm.org/downloads)（SDKMAN! から `sdk install tornadovm` でも利用可能）。

API キーや外部サービスは必要ありません。

各 jitLLM リリースには 2 つの JDK ラインが用意されています。JDK 22 以降向けの `<version>-jdk22plus` と、JDK 21 向けの `<version>-jdk21` です。
すべての jitLLM アーティファクトで同じサフィックスを使用してください。各ラインは同じラインの jitLLM に依存します。

## 自動構成 {#_auto_configuration}

jitLLM Spring Boot スターターは、チャットモデルの自動構成（Auto-configuration）を提供します。
Spring AI BOM をインポートし、スターターを追加します。

::: code-group

```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>io.github.beehive-lab</groupId>
        <artifactId>jitllm-spring-ai-spring-boot-starter</artifactId>
        <version>3.1.1-jdk22plus</version> <!-- JDK 21 の場合は 3.1.1-jdk21 -->
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation 'io.github.beehive-lab:jitllm-spring-ai-spring-boot-starter:3.1.1-jdk22plus'
}
```

:::

このスターターは、`spring-ai-client-chat` と、`ChatClient.Builder`、ツール呼び出し（tool calling）、チャットメモリ向けの自動構成も取り込みます。

jitLLM は TornadoVM 自体の処理を TornadoVM SDK に委ねており、SDK は `tornado` ランチャーによってモジュールパスに配置されます。
CPU 実行パスでも TornadoVM の配列型が使用されるため、SDK なしで CPU 上で実行するアプリケーションには、jitLLM がビルドされたバージョンの TornadoVM の `tornado-api` を `runtime` スコープで追加する必要があります。

```xml
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>tornado-api</artifactId>
    <version>8.2.0-jdk22plus</version> <!-- JDK 21 の場合は 8.2.0-jdk21 -->
    <scope>runtime</scope>
</dependency>
```

アプリケーションを TornadoVM 経由で実行する場合は、SDK がすでにこれを提供しているため追加しないでください。

::: tip
[start.spring.io](https://start.spring.io) から生成された Spring Boot プロジェクトの場合は、Java 21 以降および Spring Boot 4.2 を選択し、Spring AI モデルスターターは追加しないでください。
jitLLM はそこには掲載されていないため、上記の依存関係を手動で追加します。
:::

### チャットプロパティ {#_chat_properties}

::: info
チャットの自動構成は、`spring.ai.jitllm.chat.model-path` または `spring.ai.jitllm.chat.model-url` が設定されており、かつ `spring.ai.model.chat` が `jitllm` であるか設定されていない場合に有効になります。

無効にするには、`spring.ai.model.chat` を他の値（例: `none`）に設定します。
:::

プレフィックス `spring.ai.jitllm.chat` は、jitLLM チャットモデルのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.chat | チャットプロバイダーを選択します。`jitllm` に設定します。 | - |
| spring.ai.jitllm.chat.model-path | ロードする GGUF モデルファイル。これまたは `model-url` を設定します。 | - |
| spring.ai.jitllm.chat.model-url | キャッシュディレクトリに一度だけダウンロードする GGUF モデル。`https` URL、または Hugging Face リポジトリの `main` ブランチ上のファイルを示す `hf://<owner>/<repository>/<file>.gguf`。これまたは `model-path` を設定します。 | - |
| spring.ai.jitllm.chat.cache-directory | ダウンロードされたモデルが保持される場所。 | `~/.cache/jitllm/models` |
| spring.ai.jitllm.chat.hugging-face-token | 制限付き（gated）またはプライベートモデル用の Hugging Face アクセストークン。`hf://` の `model-url` に対して、Hugging Face にのみ送信されます。 | - |
| spring.ai.jitllm.chat.thinking | Qwen 3 などの推論フェーズを持つモデルでそれを使用するかどうか: `default`（モデル自身の動作）、`enabled`、または `disabled`。この制御を表現できないモデルは `enabled` および `disabled` を拒否します。 | `default` |
| spring.ai.jitllm.chat.model-name | レスポンスメタデータで報告されるモデル名。 | モデルファイル名 |
| spring.ai.jitllm.chat.on-gpu | TornadoVM を介して GPU 上で実行します。JVM は `-Duse.tornadovm=true` を指定して TornadoVM 経由で起動する必要があります。バックエンドは SDK が提供するものが使用されます。 | `false` |
| spring.ai.jitllm.chat.context-length | 割り当てるコンテキスト長（トークン単位）。`0` の場合はモデル自身の値を使用します。 | `0` |
| spring.ai.jitllm.chat.max-tokens | 生成する最大トークン数。 | `512` |
| spring.ai.jitllm.chat.temperature | サンプリング温度。 | `0.1` |
| spring.ai.jitllm.chat.top-p | Nucleus サンプリングの確率質量。 | `0.95` |
| spring.ai.jitllm.chat.seed | サンプリングシード。 | - |
| spring.ai.jitllm.chat.stop-sequences | 出力内に出現した際に生成を停止するシーケンス。 | - |

`topK`、`frequencyPenalty`、`presencePenalty` は `ChatOptions` で受け入れられますが、jitLLM のサンプラーがサポートしていないため無視されます。

::: tip
サンプリングプロパティ（`max-tokens`、`temperature`、`top-p`、`seed`、`stop-sequences`）は、`JitLlmChatOptions` を使用してリクエストごとにオーバーライドできます。
その他のプロパティはモデルのロード時に固定されます。
:::

## モデルのダウンロード {#_downloading_models}

ローカルファイルを指定する代わりに、ダウンロードするモデル名を指定できます。

```properties
spring.ai.jitllm.chat.model-url=hf://unsloth/Qwen3-0.6B-GGUF/Qwen3-0.6B-Q8_0.gguf
```

ファイルは起動時に `<cache-directory>/<owner>/<repository>/<file>`（`https` URL の場合は `<cache-directory>/<host>/<path>`）へダウンロードされ、以降の起動ではキャッシュされたコピーが使用されます。
ダウンロードは `.part` ファイルに書き込まれ、完了した時点で正式な配置場所に移動されます。

## ランタイムオプション {#chat-options}

`JitLlmChatOptions` はリクエストごとのオプションを提供します。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        JitLlmChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
        .build()
    ));
```

## ツール呼び出し {#_tool_calling}

jitLLM はモデル自身のチャットテンプレートを使用してツールを提示し、モデルが行った呼び出しを解析します。Spring AI はそれらを実行します。[ツール呼び出し](../../../tools/index.md)を参照してください。
この統合は Spring AI 共有の `ToolCallingAdvisor` テストスイートを実行しており、Qwen3.8-27B は `call` および `stream` を通じて完全にパスします。
より小さいモデルでもツールを呼び出すことは可能ですが、1 ターンに複数のツールが存在する場合や、自身で埋め込む必要のあるツールスキーマの処理において信頼性が低くなります。
ツール呼び出しには、Llama 3、Qwen 3、Gemma 4、IBM Granite、LFM2 がサポートしているような、ツール呼び出し対応のチャットフォーマットが必要です。
Mistral や Phi-3 は対応していません。これらにツールを提示するリクエストは `UnsupportedOperationException` で失敗します。モデルが対応しているかどうかは `JitLlmChatModel.supportsToolCalling()` で確認できます。
強制的なツール選択（forced tool choice）や、ツールと JSON レスポンスフォーマットの組み合わせはサポートされていません。
リクエストでツールが提示された場合、ストリーミング呼び出しは単一のチャンクでレスポンスを返します。これは、生成が終了するまで呼び出し内容が判明しないためです。

## 推論（Thinking） {#_reasoning_thinking}

Qwen 3 などの推論モデルでは、`<think>` ブロックの内容が回答から除外され、アシスタントメッセージの `ReasoningPart` として返されます。

- `getReasoning()` は推論内容を返し、`getText()` は回答のみを返します。
- ストリームでは、推論は `ReasoningPart` を持ちテキストを含まない独自のチャンクとして届くため、`ChatClient.stream().content()` は回答のみを返し、`MessageAggregator` は推論を回答から分離して保持します。

```java
AssistantMessage message = chatModel.call(new Prompt("How many r's are in strawberry?"))
    .getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

推論フェーズをスキップして消費トークンと所要時間を削減するには、`spring.ai.jitllm.chat.thinking=disabled` を設定します。
jitLLM は推論モードをモデルの構成として扱うため、リクエストごとではなくモデルのロード時に設定されます。

::: info
推論は `max-tokens` にカウントされます。
デフォルトの 512 の場合、推論モデルが思考のためにバジェットをすべて使い果たし、終了理由（finish reason）`LENGTH` で空の回答を返す可能性があり、特に構造化出力（structured output）が破損する原因となります。
`max-tokens` を増やすか（Qwen 3 には 2048 が適しています）、thinking を無効にしてください。
:::

## GPU 上での実行 {#_running_on_a_gpu}

`spring.ai.jitllm.chat.on-gpu=true` を設定し、TornadoVM のランチャーを介してアプリケーションを起動します。

```bash
tornado --jvm="-Duse.tornadovm=true --add-modules jdk.incubator.vector -Dtornado.device.memory=8GB" \
  -cp "target/classes:$(cat cp.txt)" com.example.Application
```

レスポンスメタデータには `on-gpu` と、プロンプトおよび生成トークンのレートがレポートされます。

GPU にロードする前に、モデルのデバイスメモリがメタデータから予測されてログに出力され、TornadoVM のバジェット（`-Dtornado.device.memory`）と比較されます。超過が予測される場合は警告としてログに記録されます。
デバイスメモリが不足したモデルは、変更すべき内容（より大きなバジェット、より短いコンテキスト、またはより小さいか量子化が進んだモデル）を示す `IllegalStateException` で失敗します。これは起動時、またはその時点で実行プランを構築するバックエンドでは最初のリクエスト時に発生します。

::: info
1 つの JVM につき 1 つの GPU モデルをロードしてください。GPU モデルをクローズすると、同じ JVM 内の別の GPU モデルが依然として使用している TornadoVM の状態がリセットされます。
:::

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用せずに jitLLM を利用するには、スターターをコア統合および `ChatClient` API に置き換えます。

::: code-group

```xml [Maven]
<dependency>
    <groupId>io.github.beehive-lab</groupId>
    <artifactId>jitllm-spring-ai</artifactId>
    <version>3.1.1-jdk22plus</version> <!-- JDK 21 の場合は 3.1.1-jdk21 -->
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'io.github.beehive-lab:jitllm-spring-ai:3.1.1-jdk22plus'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```

:::

`JitLlmChatModel` は、ビルド時にモデルをロードします。
モデルを独自にビルドする場合、その所有権はアプリケーション側にあるため、try-with-resources を使用するかシャットダウン時にクローズしてください。

```java
try (JitLlmChatModel chatModel = JitLlmChatModel.builder()
        .modelPath(Path.of("/models/Qwen3-0.6B-F16.gguf"))
        .onGpu(true)
        .defaultOptions(JitLlmChatOptions.builder().temperature(0.2).build())
        .build()) {
    String answer = ChatClient.create(chatModel).prompt("Tell me a joke").call().content();
}
```

## 関連ページ {#_related_pages}

- [チャットモデル API](../../../models/chat.md)
- [ツール呼び出し](../../../tools/index.md)
- [jitLLM Spring AI README](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)