# Text-To-Speech (TTS) API

Spring AIは、`TextToSpeechModel` および `StreamingTextToSpeechModel` インターフェースを通じて、Text-To-Speech (TTS) のための統一されたAPIを提供します。これにより、さまざまなTTSプロバイダー間で動作するポータブルなコードを作成できます。

## サポートされているプロバイダー {#_supported_providers}

- [OpenAI’s Speech API](./speech/openai-speech.md)
- [Eleven Labs Text-To-Speech API](./speech/elevenlabs-speech.md)
- [Google GenAI Text-To-Speech API](./speech/google-genai-speech.md)
- [Qxotic jinfer Text-To-Speech (local, in-JVM)](./speech/jinfer-speech.md)

## 共通インターフェース {#_common_interface}

すべてのTTSプロバイダーは、以下の共通インターフェースを実装しています。

### TextToSpeechModel {#_texttospeechmodel}

`TextToSpeechModel` インターフェースは、テキストを音声に変換するメソッドを提供します。

```java
public interface TextToSpeechModel extends Model<TextToSpeechPrompt, TextToSpeechResponse>, StreamingTextToSpeechModel {

    /**
     * デフォルトのオプションでテキストを音声に変換します。
     */
    default byte[] call(String text) {
        // デフォルト実装
    }

    /**
     * カスタムオプションでテキストを音声に変換します。
     */
    TextToSpeechResponse call(TextToSpeechPrompt prompt);

    /**
     * このモデルのデフォルトオプションを返します。
     */
    default TextToSpeechOptions getOptions() {
        // デフォルト実装
    }
}
```

### StreamingTextToSpeechModel {#_streamingtexttospeechmodel}

`StreamingTextToSpeechModel` インターフェースは、音声をリアルタイムでストリーミングするメソッドを提供します。

```java
@FunctionalInterface
public interface StreamingTextToSpeechModel extends StreamingModel<TextToSpeechPrompt, TextToSpeechResponse> {

    /**
     * メタデータを含むText-to-Speechレスポンスをストリーミングします。
     */
    Flux<TextToSpeechResponse> stream(TextToSpeechPrompt prompt);

    /**
     * 指定されたテキストの音声バイトをストリーミングします。
     */
    default Flux<byte[]> stream(String text) {
        // デフォルト実装
    }
}
```

### TextToSpeechPrompt {#_texttospeechprompt}

`TextToSpeechPrompt` クラスは、入力テキストとオプションをカプセル化します。

```java
TextToSpeechPrompt prompt = new TextToSpeechPrompt(
    "Hello, this is a text-to-speech example.",
    options
);
```

### TextToSpeechResponse {#_texttospeechresponse}

`TextToSpeechResponse` クラスには、生成された音声とメタデータが含まれます。

```java
TextToSpeechResponse response = model.call(prompt);
byte[] audioBytes = response.getResult().getOutput();
TextToSpeechResponseMetadata metadata = response.getMetadata();
```

## プロバイダーに依存しないコードの記述 {#_writing_provider_agnostic_code}

共通TTSインターフェースの主な利点の1つは、変更を加えることなくあらゆるTTSプロバイダーで動作するコードを記述できることです。実際のプロバイダー（OpenAI、ElevenLabsなど）はSpring Bootの設定によって決定されるため、アプリケーションコードを変更せずにプロバイダーを切り替えることができます。

### 基本的なサービスの例 {#_basic_service_example}

共通インターフェースを使用することで、あらゆるTTSプロバイダーで動作するコードを記述できます。

```java
@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text) {
        // あらゆるTTSプロバイダーで動作
        return textToSpeechModel.call(text);
    }

    public byte[] narrateWithOptions(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

このサービスはOpenAI、ElevenLabs、またはその他のTTSプロバイダーとシームレスに連携し、実際の実装はSpring Bootの設定によって決定されます。

### 高度な例: マルチプロバイダーサポート {#_advanced_example_multi_provider_support}

複数のTTSプロバイダーを同時にサポートするアプリケーションを構築できます。

```java
@Service
public class MultiProviderNarrationService {

    private final Map<String, TextToSpeechModel> providers;

    public MultiProviderNarrationService(List<TextToSpeechModel> models) {
        // Springが利用可能なすべてのTextToSpeechModel Beanを注入
        this.providers = models.stream()
            .collect(Collectors.toMap(
                model -> model.getClass().getSimpleName(),
                model -> model
            ));
    }

    public byte[] narrateWithProvider(String text, String providerName) {
        TextToSpeechModel model = providers.get(providerName);
        if (model == null) {
            throw new IllegalArgumentException("Unknown provider: " + providerName);
        }
        return model.call(text);
    }

    public Set<String> getAvailableProviders() {
        return providers.keySet();
    }
}
```

### 音声ストリーミングの例 {#_streaming_audio_example}

共通インターフェースは、リアルタイム音声生成のためのストリーミングもサポートしています。

```java
@Service
public class StreamingNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public StreamingNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public Flux<byte[]> streamNarration(String text) {
        // TextToSpeechModelはStreamingTextToSpeechModelを継承
        return textToSpeechModel.stream(text);
    }

    public Flux<TextToSpeechResponse> streamWithMetadata(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        return textToSpeechModel.stream(prompt);
    }
}
```

### RESTコントローラーの例 {#_rest_controller_example}

プロバイダーに依存しないTTSを使用したREST APIの構築：

```java
@RestController
@RequestMapping("/api/tts")
public class TextToSpeechController {

    private final TextToSpeechModel textToSpeechModel;

    public TextToSpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping(value = "/synthesize", produces = "audio/mpeg")
    public ResponseEntity<byte[]> synthesize(@RequestBody SynthesisRequest request) {
        byte[] audio = textToSpeechModel.call(request.text());
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .header("Content-Disposition", "attachment; filename=\"speech.mp3\"")
            .body(audio);
    }

    @GetMapping(value = "/stream", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public Flux<byte[]> streamSynthesis(@RequestParam String text) {
        return textToSpeechModel.stream(text);
    }

    record SynthesisRequest(String text) {}
}
```

### ブロッキング `InputStream` としてストリームを消費する {#streaming-consume-inputstream}

一部のAPIは、リアクティブな `Flux` ではなく `java.io.InputStream` のみを受け付けます。
音声再生ライブラリや、ブロッキングI/Oでディスクへ段階的に書き込むコードなどが典型的な例です。
`Flux<byte[]>` を `InputStream` にブリッジすることは容易ですが、そのようなブリッジが実際に何を保証するのかを正確に把握しておく価値があります。

適切に動作するブリッジは、`Flux` に対して一度に1つのチャンクのみを要求する必要があります。これにより、`InputStream` のコンシューマーが読み取った位置よりも先に、受信済みのチャンクが1つを超えてバッファリングされるのを防ぎます。
また、ストリームの終端に達する前に `InputStream` が閉じられた場合は、基盤底となるサブスクリプションをキャンセルする必要があります。これにより、再生を中止するなどして途中で停止したコンシューマーが、レスポンスが完了するまで接続を維持し続けるのではなく、プロバイダーとの接続を即座に解放できるようになります。
`Flux#toIterable()` をベースにしたブリッジでは、そのイテレータがサブスクリプションをキャンセルする手段を提供しないため、この2つ目の特性を満たすことができません。
`reactor.core.publisher.BaseSubscriber` を介してブリッジすることで、両方の特性が得られます。つまり、`hookOnNext` から一度に1つの要素を要求し、`close()` から `Subscriber.dispose()` 経由でキャンセルします。

`InputStream` コンシューマーを一時停止すると、クライアントがHTTP/2を使用しているプロバイダー（OpenAIなど）に対して実際のバックプレッシャーが伝播します。
基盤となるトランスポートであるOkHttpは、アプリケーションコードが実際にバッファリングされたバイトを読み取った段階で初めて、サーバーにさらなるデータ送信を指示する `WINDOW_UPDATE` フレームを送信するため、処理が滞ったコンシューマーによって最終的にサーバーはその接続での追加データ送信を停止します。
この効果は実質的ではあるものの粒度は粗く、単一の未読チャンクの後ではなく、HTTP/2のフロー制御ウィンドウ全体に相当する未読データ（通常は数十キロバイト）が蓄積された時点で作用します。
また、これはトランスポート層が送信を停止することのみを保証します。特定のプロバイダーのバックエンドが、送信バッファがいっぱいになった際にサーバー側でバッファリングを継続するのではなく、実際に音声生成速度を落とすかどうかはプロバイダー固有の挙動であり、クライアント側のブリッジが制御または検証できるものではありません。

::: tip
完全にテストされたリファレンス実装である `FluxInputStream` は、`spring-ai-openai` モジュールのテストソース内の `OpenAiAudioSpeechModelIT` で利用可能です。
:::

### 設定ベースのプロバイダー選択 {#_configuration_based_provider_selection}

Springのプロファイルまたはプロパティを使用してプロバイダーを切り替えます。

```yaml
# application-openai.yml
spring:
  ai:
    model:
      audio:
        speech: openai
    openai:
      api-key: ${OPENAI_API_KEY}
      audio:
        speech:
          options:
            model: gpt-4o-mini-tts
            voice: alloy

# application-elevenlabs.yml
spring:
  ai:
    model:
      audio:
        speech: elevenlabs
    elevenlabs:
      api-key: ${ELEVENLABS_API_KEY}
      tts:
        options:
          model-id: eleven_turbo_v2_5
          voice-id: your_voice_id
```

その後、目的のプロバイダーをアクティブにします。

```bash
# OpenAIを使用
java -jar app.jar --spring.profiles.active=openai

# ElevenLabsを使用
java -jar app.jar --spring.profiles.active=elevenlabs
```

### ポータブルなオプションの使用 {#_using_portable_options}

ポータビリティを最大限に高めるには、共通の `TextToSpeechOptions` インターフェースのメソッドのみを使用します。

```java
@Service
public class PortableNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public PortableNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createPortableNarration(String text) {
        // 最大限のポータビリティを確保するためプロバイダーのデフォルトオプションを使用
        TextToSpeechOptions options = textToSpeechModel.getOptions();
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### プロバイダー固有の機能の操作 {#_working_with_provider_specific_features}

プロバイダー固有の機能が必要な場合でも、ポータブルなコードベースを維持しながらそれらを利用できます。

```java
@Service
public class FlexibleNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public FlexibleNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text, TextToSpeechOptions baseOptions) {
        TextToSpeechOptions options = baseOptions;

        // 利用可能な場合はプロバイダー固有の最適化を適用
        if (textToSpeechModel instanceof OpenAiAudioSpeechModel) {
            options = OpenAiAudioSpeechOptions.builder()
                .from(baseOptions)
                .model("gpt-4o-tts")  // OpenAI固有: 高品質モデルを使用
                .speed(1.0)
                .build();
        } else if (textToSpeechModel instanceof ElevenLabsTextToSpeechModel) {
            // ここにElevenLabs固有のオプションを設定可能
        }

        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### ポータブルなコードのベストプラクティス {#_best_practices_for_portable_code}

1. ***インターフェースへの依存***: 具体的な実装クラスではなく、常に `TextToSpeechModel` をインジェクションする
2. ***共通オプションの使用***: ポータビリティを最大化するために、`TextToSpeechOptions` インターフェースのメソッドを使用する
3. ***メタデータを適切に処理する***: プロバイダーによって返されるメタデータが異なるため、汎用的に処理する
4. ***複数のプロバイダーでテストする***: コードが少なくとも2つのTTSプロバイダーで動作することを確認する
5. ***プロバイダーの前提条件を文書化する***: 特定のプロバイダーの動作に依存する場合は、それを明確に記述する

## プロバイダー固有の機能 {#_provider_specific_features}

共通インターフェースがポータビリティを提供する一方で、各プロバイダーはプロバイダー固有のオプションクラス（例: `OpenAiAudioSpeechOptions`、`ElevenLabsSpeechOptions`）を介して特定の機能も提供します。これらのクラスは、`TextToSpeechOptions` インターフェースを実装しつつ、プロバイダー固有の機能を追加します。