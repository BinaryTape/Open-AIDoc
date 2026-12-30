# Quixotic AI Chat

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)（「JVM inference」の意）は、[Quixotic AI](https://qxotic.ai) プロジェクトによる純粋な JVM（pure-JVM）推論エンジンです。
アプリケーションの JVM 内で直接 GGUF モデルを実行します。
独立した推論サーバー、Docker コンテナ、Python ランタイム、ONNX ランタイム、HTTP 呼び出しなどは一切使用しません。
モデルは Hugging Face などのホストから一度ダウンロードされ、ローカルにキャッシュされます。
その後は、推論処理のすべてがローカルマシン上で実行されます。

Spring AI アプリケーションは、Spring AI の `ChatModel` および `StreamingChatModel` インターフェースを実装した `JinferChatModel` を通じて jinfer を利用します。

::: info
jinfer の Spring AI 統合は Quixotic AI プロジェクトによってメンテナンスされている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは `com.qxotic` グループとして Maven Central に公開されています。
最新の詳細については、[jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai) を参照してください。
:::

## 前提条件 {#_prerequisites}

- **Java 25 以降。** jinfer は Foreign Function &amp; Memory API とインキュベーション段階の Vector API を使用します。
- **JVM フラグ。** jinfer を実行するすべての JVM で以下のオプションが必要です。

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.2 および Spring AI 2.1。** jinfer `0.4.0` は、Spring Boot `4.2.0` および Spring AI `2.1.0` を対象にビルドおよびテストされています。

API キーや外部サービスは必要ありません。

### サポートされているモデルファミリ {#_supported_model_families}

jinfer は GGUF チェックポイントをロードします。
各モデルアーキテクチャは個別のアーティファクトとなっており、`jinfer-models-all` はそれらすべてを同梱しています。
これらのアーティファクトにはアーキテクチャのコードのみが含まれており、モデルの重み（ウェイト）は含まれていません。

<table>
<tbody>
<tr>
<td>

ファミリ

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

チャット、ビジョン（画像および動画）、音声、投機的デコーディング（MTP）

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

チャット、ビジョン、埋め込み（embeddings）、リランキング（reranking）

</td>
<td>

`jinfer-lfm2`

</td>
</tr>
<tr>
<td>

Liquid AI LFM3

</td>
<td>

チャット（LFM3）；ビジョン（LFM3-VL）；ビジョン、音声入力および音声応答（LFM3-Omni）

</td>
<td>

`jinfer-lfm3`

</td>
</tr>
<tr>
<td>

Alibaba Qwen 3.5+

</td>
<td>

チャット、ビジョン、投機的デコーディング（MTP）

</td>
<td>

`jinfer-qwen35`

</td>
</tr>
<tr>
<td>

PrismML Ternary Bonsai 2

</td>
<td>

チャット、ビジョン（2ビットおよび三値（ternary）重み：`Q2_0`、`PQ2_0`、`PTQ1_0` をサポート）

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

Google EmbeddingGemma 2

</td>
<td>

テキスト、画像、音声、動画の埋め込み

</td>
<td>

`jinfer-gemma-embedding2`

</td>
</tr>
<tr>
<td>

Liquid AI d1、vLLM Semantic Router d3

</td>
<td>

ディシジョン（decisions）

</td>
<td>

`jinfer-lfm3` (d1)、`jinfer-qwen35` (d3)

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

Meta Llama 3+、IBM Granite 4.1+、Mistral Ministral 3、Hugging Face SmolLM3、OpenBMB MiniCPM5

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

サポートされている量子化形式は、`Q4_0`、`Q4_1`、`Q5_0`、`Q5_1`、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、`MXFP4`、`NVFP4`、`Q1_0`、`Q2_0`、`PQ2_0`、`PTQ1_0`、`TQ1_0`、`TQ2_0`、および Dense 形式の `F32`、`F16`、`BF16` です。
jinfer では、品質と速度のバランスが取れた `Q8_0` を推奨しています。

### モデル参照 {#_model_references}

モデルは、ローカルの `.gguf` パスまたはモデル参照のいずれかとして設定します。

```text
[host/]owner/repository[@revision][/path][:quant]
```

例：

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`：Hugging Face リポジトリから `Q8_0` ファイルを選択します。
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf`：リポジトリ内の特定の1ファイルを選択します。
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0`：別のホストからファイルを選択します。

リモートの参照はアプリケーションコンテキストの起動時に解決され、まだキャッシュされていない場合はダウンロードされます。
そのため、モデル名にタイプミスがある場合は、最初のリクエスト時ではなく起動時に `ModelNotFoundException`（`IllegalArgumentException`）が発生して失敗します。
Hugging Face のモデルは共有 Hugging Face キャッシュ（`$HF_HUB_CACHE`、`$HF_HOME/hub`、`$XDG_CACHE_HOME/huggingface/hub`、または `~/.cache/huggingface/hub`）に保存されるため、llama.cpp や `hf` CLI からも同じファイルが認識されます。
その他のモデルは、`~/Library/Caches/jinfer`（macOS）、`$XDG_CACHE_HOME/jinfer` または `~/.cache/jinfer`（Linux）、あるいは `%LOCALAPPDATA%\jinfer`（Windows）にキャッシュされます。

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

モデルのキャッシュディレクトリをオーバーライドします。Hugging Face からのダウンロードも含め、すべてのダウンロードがこの場所に保存されます。

</td>
</tr>
<tr>
<td>

`JINFER_OFFLINE=1`

</td>
<td>

すでにキャッシュされているモデルのみを使用し、ダウンロードは一切行いません。

</td>
</tr>
<tr>
<td>

`HF_TOKEN`

</td>
<td>

アクセス制限（gated）またはプライベートな Hugging Face リポジトリ用のトークンです。

</td>
</tr>
</tbody>
</table>

## 自動設定（Auto-configuration） {#_auto_configuration}

jinfer の Spring Boot スターターは、チャット、埋め込み、リランキング、ディシジョン、音声合成（Text-to-Speech）、文字起こし（Transcription）モデルの自動設定を提供します。
Spring AI および jinfer の BOM をインポートし、スターターと少なくとも1つのモデルファミリを追加します。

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
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.4.0</version>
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
    <!-- または jinfer-lfm2、jinfer-qwen35、jinfer-gemma4 などの単一ファミリ -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.1.0')
    implementation platform('com.qxotic:jinfer-bom:0.4.0')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```

:::

このスターターは、`spring-ai-client-chat`、`spring-ai-rag`、ならびに `ChatClient.Builder`、ツール呼び出し、[セッションメモリ](../../../memory/session/index.md)の自動設定も取り込みます。
アプリケーションが JDBC リポジトリなどの別のリポジトリを定義しない限り、`SessionService` はインメモリの `SessionRepository` を使用します。

::: tip
[start.spring.io](https://start.spring.io) から生成された Spring Boot プロジェクトの場合は、Java 25 と Spring Boot 4.2 を選択し、Spring AI モデルスターターは追加しないでください。
jinfer はそこにはリストされていないため、上記の依存関係を手動で追加します。
:::

### オプションの行列乗算バックエンド {#_optional_matrix_multiplication_backends}

推論を高速化する2つのオプションのランタイムアーティファクトがあります。

- `jam-native`：手作業でチューニングされたネイティブ SIMD カーネルを提供します。
- `jam-vector`：Vector API に基づく純粋な Java 実装を提供します。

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

両方が存在する場合、jinfer はネイティブバックエンドを使用し、必要に応じて Vector API バックエンドにフォールバックします。
どちらも存在しない場合は、組み込みのカーネルを使用します。

### JVM オプション {#_jvm_options}

`spring-boot:run` に jinfer の JVM フラグを渡します。
また、JIT コンパイラを制限して推論を著しく遅くしてしまう最適化起動（optimized launch）は無効化してください。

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

同じフラグを `java -jar`、テスト用の `maven-surefire-plugin` の `<argLine>`、および IDE の実行構成にも指定してください。

### チャットプロパティ {#_chat_properties}

::: info
チャットの自動設定は、以下のいずれかの場合に有効になります。

- `spring.ai.model.chat=jinfer` が設定されている場合。
  このとき `spring.ai.jinfer.chat.model` が未設定だと、起動時エラーとして報告されます。
- `spring.ai.model.chat` がまったく設定されておらず、`spring.ai.jinfer.chat.model` が設定されている場合。

無効にするには、`spring.ai.model.chat` に `none` などの別の値を設定します。
:::

`spring.ai.jinfer.chat` プレフィックスは、jinfer チャットモデル用のプロパティプレフィックスです。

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

デフォルト

</td>
</tr>
<tr>
<td>

spring.ai.model.chat

</td>
<td>

チャットプロバイダーを選択します。`jinfer` に設定します。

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

**必須。** ローカルの GGUF パスまたはモデル参照（例：`LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`）。URL は受け付けられません。事前にファイルをダウンロードし、そのローカルパスを設定してください。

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

機能に応じた補助ファイルを、パスまたはモデル参照として指定します。マルチモーダルプロジェクター（`mmproj`）には `media` を、ドラフトヘッドには `speculation` を使用します。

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

会話コンテキストの上限（トークン数）。`0` はデフォルトを選択し、`-1` はモデルの最大コンテキスト長を選択します。モデルの最大値を超える値を指定すると起動時にエラーになります。

</td>
<td>

`0`（4096、またはそれより小さい場合はモデルの最大値）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.retained-sessions

</td>
<td>

メモリ内に保持される完了した会話状態の数。それらのいずれかを拡張する後続のリクエストは、履歴全体を再処理する代わりにその状態を再利用します。`0` を設定すると何も保持しません。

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

モデルの推奨値、未指定時は `0.8`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-p

</td>
<td>

ニュークリアスサンプリングの確率質量（`(0, 1]` の範囲）。

</td>
<td>

モデルの推奨値、未指定時は `0.95`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.top-k

</td>
<td>

Top-k カットオフ。`0` で無効化されます。

</td>
<td>

モデルの推奨値、未指定時は `40`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.min-p

</td>
<td>

最も確率の高いトークンに対する最小トークン確率の相対値（`[0, 1]` の範囲）。

</td>
<td>

モデルの推奨値、未指定時は `0.05`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.max-tokens

</td>
<td>

生成（Completion）トークンの最大数。設定されていない場合、コンテキストのみが応答を制限します。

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

サンプリングシード。サンプリング結果に再現性を持たせたい場合に設定します。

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

モデルの推論（Reasoning）の有効/無効を切り替えます。推論に対応していないテンプレートでは無視されます。常に推論を行うモデルでは `false` を指定するとエラーになります。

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

推論に費やされるトークンの最大数。`-1` で無制限になります。

</td>
<td>

モデルファミリのポリシー

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.reasoning-cutoff-message

</td>
<td>

推論の制限に達したときに挿入されるテキスト（モデル自身の言葉として表現されます）。

</td>
<td>

改段落（段落の区切り）

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.timeout

</td>
<td>

1回の生成の実時間（wall-clock time）の制限（例：`30s`）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.output-modalities

</td>
<td>

応答を構成するモダリティ。`text,audio` を指定すると音声機能を持つモデルが文字起こし付きの音声で応答し、`audio` を指定すると文字起こしなしで音声のみで話します。`audio` を許可すると推論（reasoning）は無効になります。[音声応答](#spoken-replies)を参照してください。

</td>
<td>

テキストのみ

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.chat.speculation-depth

</td>
<td>

投機的デコーディングにおける検証ステップあたりのドラフトトークン数（`0` から `8` まで）。`0` で無効になります。これはドラフトヘッドを持つモデル（`speculation` コンパニオンを持つ Gemma 4、または MTP ヘッドを組み込んだ Qwen 3.5 GGUF）でのみ有効です。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

::: tip
サンプリングプロパティ、`max-tokens`、`thinking`、`timeout`、`output-modalities` など、`spring.ai.jinfer.chat` で始まるすべての生成プロパティは、`Prompt` 呼び出しにリクエスト固有の[ランタイムオプション](#chat-options)を追加することで実行時にオーバーライドできます。
:::

最小限の設定は以下のようになります。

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

Spring は `JinferChatModel` Bean を作成し、アプリケーションのシャットダウン時にそれをクローズしてモデルの重みを解放します。

## ランタイムオプション {#chat-options}

`JinferChatOptions` クラスは、リクエストの生成オプションを保持します。
起動時には、`spring.ai.jinfer.chat` プロパティから構築されたオプションがデフォルトになります。
リクエスト時に渡されたオプションは、それらをオーバーライドします。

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

`temperature`、`topP`、`topK`、`maxTokens`、`stopSequences`

</td>
<td>

標準の Spring AI `ChatOptions` です。

</td>
</tr>
<tr>
<td>

`toolCallbacks`、`toolContext`

</td>
<td>

標準の Spring AI ツール呼び出しオプションです。

</td>
</tr>
<tr>
<td>

`seed`

</td>
<td>

サンプリングシードです。

</td>
</tr>
<tr>
<td>

`minP`

</td>
<td>

min-p カットオフです。

</td>
</tr>
<tr>
<td>

`thinking`

</td>
<td>

推論（reasoning）のオン/オフを切り替えます。

</td>
</tr>
<tr>
<td>

`maxReasoningTokens`

</td>
<td>

推論トークンの最大数です。`-1` で無制限になります。

</td>
</tr>
<tr>
<td>

`reasoningCutoffMessage`

</td>
<td>

推論の上限に達したときに挿入されるテキストです。

</td>
</tr>
<tr>
<td>

`timeout`

</td>
<td>

生成時間の制限です。

</td>
</tr>
<tr>
<td>

`outputSchema`

</td>
<td>

応答が準拠しなければならない JSON スキーマです。jinfer はトークンのサンプリング中にこれを適用します。[構造化出力](#structured-output)を参照してください。

</td>
</tr>
<tr>
<td>

`grammar`

</td>
<td>

応答が準拠しなければならない生の [GBNF 文法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md) です。`outputSchema` と組み合わせることはできません。

</td>
</tr>
<tr>
<td>

`outputModalities`

</td>
<td>

応答を構成できるモダリティ（`Modality.TEXT` および `Modality.AUDIO`）です。[音声応答](#spoken-replies)を参照してください。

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

一部のオプションは、暗黙的に無視されるのではなく拒否されます。

- `frequencyPenalty` および `presencePenalty` はサポートされていません。
- ロードされたモデルと異なるリクエスト単位の `model` は失敗します。
  各 `JinferChatModel` インスタンスは単一の GGUF ファイルにバインドされます。
- サンプリング値が範囲外の場合、該当のオプション名を明示したメッセージとともにエラーになります。

## ツール呼び出し（Tool Calling） {#_tool_calling}

`JinferChatModel` は、ブロッキングとストリーミングの両方のツール呼び出しをサポートしています。
モデルがツール呼び出しを要求し、Spring AI の `ToolCallingAdvisor` がそれを実行して結果を返します。
jinfer は、Spring AI の再利用可能なツール呼び出しアドバイザーテストスイートに対して検証されています。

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

リクエスト内の各ツールには一意の名前が必要であり、各ツールの結果は会話内の過去の特定の1つのツール呼び出しに正確に応答しなければなりません。
会話の履歴をトリミング（切り詰め）する場合は、ツール呼び出しとその結果をセットで保持してください。

::: tip
小規模なモデルは、ツール呼び出しをどれだけ確実に実行できるかに大きなばらつきがあります。
マルチステップのツールループにおいては、`LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`（アクティブパラメータ約1Bの MoE モデル）が優れたパフォーマンスを発揮します。
温度（temperature）を `0.0` に設定すると、ループの再現性が高まります。
:::

ほとんどのアプリケーションでは、[ツール呼び出し](../../../tools/index.md)で説明されているように、自動登録される `ToolCallingAdvisor` を備えた `ChatClient` を使用します。
ループをご自身で制御する場合は、[ChatModel のツール呼び出し](../../../tools/chatmodel.md)を参照してください。

## 構造化出力（Structured Output） {#structured-output}

`JinferChatOptions` は `StructuredOutputChatOptions` を実装しているため、jinfer は[ネイティブ構造化出力](../../../structured-output/native.md)をサポートしています。
jinfer は JSON スキーマを文法にコンパイルし、サンプリング中にその文法を破る可能性のあるすべてのトークンをマスクします。
その結果、トークン制限、タイムアウト、キャンセルによって応答が途中で中断されない限り、出力は常にパース可能であり、常にスキーマと一致します。
文法で強制できない制約（`number` の範囲制約（`integer` の範囲制約はサポートされています）、`pattern`、`allOf`、`uniqueItems`、または `false` 以外の `additionalProperties` など）を使用するスキーマは、キーワード名を明示したメッセージとともに拒否されます。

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
`useProviderStructuredOutput` を使用する場合は、タスクと期待されるフィールドをご自身で説明してください。
`useProviderStructuredOutput` を使用しない場合、Spring AI のデフォルトの `BeanOutputConverter` がプロンプトにフォーマットの指示を追加し、出力は文法によって制約されません。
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

## 推論（Thinking / Reasoning） {#_reasoning_thinking}

Qwen 3.5、gpt-oss、Nemotron-H などの応答前に推論を行うモデルの場合、jinfer は推論内容を回答から分離して保持します。

- 推論は `AssistantMessage` の `ReasoningPart` となり、テキストおよびツール呼び出しの前に配置され、`getReasoning()` によって返されます。
  `getText()` は回答のみを返します。
  メッセージが会話履歴として送り返される際、推論は再び含まれます。
- ストリームでは、推論はテキストチャンクとは別の `ReasoningPart` チャンクとして到着するため、`ChatClient` および `MessageAggregator` はそれをコンテンツから除外します。
- ネイティブの使用状況（native usage）では、推論に費やされた生成トークンの数が報告されます。
  [使用状況とレスポンスメタデータ](#usage-metadata)を参照してください。

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = message.getReasoning().stream()
    .map(ReasoningPart::text)
    .collect(Collectors.joining());
String answer = message.getText();
```

推論をサポートしているテンプレートで推論を無効にするには `thinking(false)` を使用し、常に推論を行うモデルで推論を制限するには `maxReasoningTokens` を使用します。

`ChatClient.stream().content()` は回答テキストのみを返します。
ストリーミング時に推論を表示するには、各チャンクから `getReasoning()` を読み取ります。

```java
Flux<String> reasoning = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null)
    .flatMapIterable(r -> r.getResult().getOutput().getReasoning())
    .map(ReasoningPart::text);
```

## 会話メモリ {#_conversation_memory}

このスターターは Spring AI の[セッションメモリ](../../../memory/session/index.md)を設定します。
自動設定された `SessionService` Bean でセッションアドバイザーを一度登録し、呼び出しごとにセッション名を指定します。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt("My name is Ada.")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();

String name = chatClient.prompt("What is my name?")
    .advisors(SessionAdvisors.session("s1"))
    .call()
    .content();
```

応答は、推論やツール呼び出しも含めて到着したそのままの状態でセッションに保存されます。
そのため、その状態がメモリ内に保持されている `spring.ai.jinfer.chat.retained-sessions` 個の状態の中に残っている限り、後続のターンは保持された会話状態を拡張し、新しいメッセージのみを処理します。
[コンパクション（Compaction）](../../../memory/session/compaction.md)は会話の開始部分を書き換えるため、その直後のターンでは保持された状態は再利用されません。

## マルチモーダル {#_multimodal}

ロードされたモデルが該当の入力タイプをサポートしている場合、jinfer は Spring AI の `Media` タイプを介して画像、音声、動画を受け入れます。
llama.cpp の `mmproj` 規則に従い、マルチモーダルモデルではそのプロジェクターを `media` コンパニオンとして設定する必要があります。

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Describe this image in one sentence."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png"))))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

:::

メディアはローカルでデコードされ、モデルの埋め込み（embeddings）に変換されます。
jinfer が推論中にネットワークからメディアを取得することはありません。
画像と音声は、`PATH` に `ffmpeg` が存在する場合はそれを使用してデコードされ、存在しない場合は読み取れるフォーマットが少ない JDK の ImageIO および `javax.sound` でデコードされます（たとえば MP3 には `ffmpeg` が必要です）。
音声は常に 16 kHz モノラル PCM にデコードされます。
動画は `file:` URI を指定した `new Media(mimeType, uri)` として渡す必要があります。インラインの動画バイトやリモート URL は拒否されます。
動画フレームは `ffmpeg` を通じてサンプリングされます。
デフォルトでは、動画全体から均等に 32 フレームをサンプリングします。
フレームの選択方法を変更するには、`VideoSampler` Bean を宣言します。

Gemma 4 は画像、音声、動画の入力をサポートしています。
LFM3-Omni は画像と音声の入力をサポートしています。
LFM2.5-VL、LFM3-VL、Qwen 3.5、Ternary Bonsai 2 は画像入力をサポートしています。

## 音声応答 {#spoken-replies}

LFM3-Omni は、プロジェクターを `media` コンパニオンとして設定することで、音声で応答できます。
`outputModalities` オプションで制御します。未設定の場合はテキストのみ、`TEXT` と `AUDIO` は文字起こし付きの音声応答、`AUDIO` 単独の場合は文字起こしなしの音声のみを提供します。
決定するのはプロンプトではなく、常にオプションです。
音声は文字起こしの隣に配置される `audio/wav` タイプの `MediaPart` であり、`call` では全体として返され、`stream` では発話の区間ごとに1つのパートとして返されます。

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM3-Omni-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM3-Omni-2B-GGUF/mmproj-LFM3-Omni-2B-F16.gguf
        output-modalities: text,audio
```

```java
ChatResponse response = chatModel.call(new Prompt(List.of(
    new SystemMessage("Respond with interleaved text and audio."),
    new UserMessage("What is the capital of France?"))));

AssistantMessage reply = response.getResult().getOutput();
String transcript = reply.getText();
for (MessagePart part : reply.getParts()) {
    if (part instanceof MediaPart speech) {
        Files.write(Path.of("reply.wav"), speech.media().getDataAsByteArray());
    }
}
```

システムメッセージは LiquidAI の音声チャット用プロンプトであり、短い音声応答を形成します。
これによって音声が有効になるわけではなく、このプロンプトのもとでテキストのみの応答を行うと文の途中で停止することがあるため、音声を出力するリクエストにのみ送信してください。

`Modality` は `com.qxotic.jinfer.chat.Modality` です。
リクエストの `JinferChatOptions` に同じオプションを設定すると、そのリクエストのみ音声を有効または無効にできます。
音声応答は推論を行わないため、音声を許可すると `thinking` は無効になります。
音声応答はツールや文法を使用できず、そのようなリクエストは `IllegalArgumentException` で失敗します。
音声機能のないモデルは、`TEXT` および `AUDIO` に対してテキストで応答し、`AUDIO` 単独の場合は拒否します。
ストリームでは音声チャンクは集約されません。`ChatClient.stream().content()` は文字起こしを返し、`ChatModel.stream` のサブスクライバーがそれぞれ独立した WAV クリップである音声パートを収集します。

## プロンプトキャッシング {#prompt-caching}

jinfer は、以前に計算されたモデル状態（KV キャッシュ）を次の3つの方法で再利用します。

- **プレフィックスの共有（Shared prefixes）。** `withCachedPrompt(messages, tools)` は、長いシステムプロンプト、ツール定義、Few-shot の例など、固定されたプレフィックスを持つモデルのビューを返します。
  プレフィックスは一度だけ処理され、そのビューを通じたすべてのリクエストはその保存された状態から開始されます。
- **会話の再利用（Conversation reuse）。** `spring.ai.jinfer.chat.retained-sessions` は完了した会話をメモリに保持するため、後続のターンでは新しいメッセージのみを処理します。
- **永続キャッシュ（Persistent caches）。** `saveCachedPrompts(path)` は、定義されたプレフィックスを `.jkv` ファイルに書き込みます。
  別のプロセスが `spring.ai.jinfer.chat.prompt-cache`（またはビルダーの `promptCache(path)`）を使用してそのファイルをロードし、プレフィックスの処理を完全にスキップできます。

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // 指示はすでにキャッシュに存在します

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

キャッシングによって出力が変わることはありません。キャッシュされたリクエストは、キャッシュされていないリクエストとまったく同じトークンを生成します。
ビューはベースモデルのライフタイムを共有するため、ビューではなくベースモデルをクローズしてください。
キャッシュが使用された場合、再利用されたトークン数は `Usage.getCacheReadInputTokens()` で報告されます。

## 投機的デコーディング（Speculative Decoding） {#_speculative_decoding}

Gemma 4 や Qwen 3.5 など、ドラフトヘッドを備えているモデルは、それを投機的デコーディングに使用できます。
投機的デコーディングはデフォルトで無効になっています。有効にするには `spring.ai.jinfer.chat.speculation-depth` を設定してください。
Gemma 4 の場合は、ドラフトヘッドを `speculation` コンパニオンとしても設定します。

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
        speculation-depth: 4
```

高速化の度合いは、ドラフトヘッドがテキストをどれだけ正確に予測できるかによって異なります。
jinfer が 16 コア CPU で Gemma 4 E2B を測定したところ、リストでは約 2.0 倍、コードでは約 1.7 倍、散文（一般的な文章）では約 0.9 倍（速度低下）でした。
ご自身のワークロードで効果を確認してください。
ネイティブの使用状況では、ドラフトされたトークン数と受け入れられたトークン数が報告されます。

## 使用状況とレスポンスメタデータ {#usage-metadata}

`ChatResponse` のメタデータには以下が含まれます。

- 推定値ではなくモデルの実際のトークナイザーによってカウントされた `Usage.getPromptTokens()` および `getCompletionTokens()`。
- キャッシュから復元されたプロンプトトークン数である `Usage.getCacheReadInputTokens()`。
  キャッシュを使用しなかったリクエストでは `null` になります。
- `Usage.getNativeUsage()`：プロンプトおよびデコードの時間（`promptNanos`、`predictedNanos`）、推論トークン数（`reasoningTokens`）、プロンプトを提供したキャッシュ層（`servedFrom`）、投機的デコーディングのカウンター（`speculatedDrafted`、`speculatedAccepted`、`speculatedForwards`）を含む `JinferChatModel.JinferUsage` レコード。
- `prompt-eval-duration` および `eval-duration` メタデータエントリ。
- `stop`、`length`、`tool_calls`、`other` のいずれかの終了理由（finish reason）。

## オブザーバビリティ {#_observability}

`JinferChatModel` は、`jinfer` プロバイダー名を使用して Spring AI の標準チャットモデル観測（observations）を記録します。
自動設定は、アプリケーションの `ObservationRegistry` およびオプションの `ChatModelObservationConvention` Bean を使用します。
[Chat Model のオブザーバビリティ](../../../observability/index.md#_chat_model)を参照してください。

## 並行性とリソース {#_concurrency_and_resources}

`JinferChatModel` インスタンスはリクエストを1つずつ順番に処理します。並行リクエストは公平なキュー（fair queue）で待機します。
並列処理を行うには、コードで管理するアリーナに `com.qxotic.jinfer.chat.Models.load(path, arena)` を使用して重みを一度ロードし、パイプラインごとに `model(loaded)` を使用して `JinferChatModel` を1つずつ構築します。
これらのモデルは重みのみを共有し、その他のリソースは共有しません。各モデルにはコンテキスト1つ分の追加コストがかかります。
アリーナを閉じる前に、各モデルを閉じてください。

モデルは、その重み、最大 `retained-sessions` 個の会話状態、および最大 2 GiB の KV ブロックキャッシュをメモリ内に保持します。
それに応じて JVM ホストのサイズを調整してください。
`close()` は処理中のリクエストが終了するまでブロックし、その後ネイティブメモリを解放します。

## コントローラーのサンプル {#_sample_controller}

Java 25 と Spring Boot 4.2 を使用して新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、[自動設定](#_auto_configuration)で説明した依存関係を追加し、[JVM オプション](#_jvm_options)で説明したフラグを指定し、[チャットプロパティ](#_chat_properties)に示されているように `application.yaml` にモデルを設定します。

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

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用せずに jinfer を利用する場合は、スターターをコア統合および `ChatClient` API に置き換えます。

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

[自動設定](#_auto_configuration)で説明した BOM およびモデルファミリの依存関係はそのまま維持してください。

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // または .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // またはストリーミングレスポンス
    chatModel.stream(new Prompt("Write a haiku about rivers."))
        .doOnNext(r -> System.out.print(r.getResult().getOutput().getText()))
        .blockLast();
}
```

モデルをご自身で構築する場合、アプリケーションがその所有権を持ちます。try-with-resources を使用するか、シャットダウン時にクローズしてください。
コンパニオンは `companion(capability, ref)` または `companionPath(capability, path)` で設定します。

## 関連ページ {#_related_pages}

- [Quixotic AI の埋め込みとリランキング](./embeddings.md)
- [Quixotic AI ディシジョンモデル](./decision.md)
- [Quixotic AI 音声合成（Text-to-Speech）](./speech.md)
- [Quixotic AI 文字起こし（Transcriptions）](./transcription.md)
- [Chat Model API](../../../models/chat.md)
- [サンプル：単一 JVM でのローカル RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [サンプル：自己改善アドバイザーにおけるローカルの文法制約付きジャッジ](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)