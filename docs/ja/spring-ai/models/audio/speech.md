# Text-To-Speech (TTS) API

Spring AIは、`TextToSpeechModel`および`StreamingTextToSpeechModel`インターフェースを介して、Text-To-Speech（TTS: 音声合成）向けの統一APIを提供します。
これにより、異なるTTSプロバイダー間でも動作するポータブルなコードを作成できます。

## サポートされているプロバイダー {#_supported_providers}

- [OpenAI Speech API](../../integrations/models/openai/speech.md)
- [Eleven Labs Text-To-Speech API](../../integrations/models/elevenlabs.md)
- [Google GenAI Text-To-Speech API](../../integrations/models/google-genai/speech.md)
- [Quixotic AI Text-To-Speech (local, in-JVM)](../../integrations/models/jinfer/speech.md)

## 共通インターフェース {#_common_interface}

すべてのTTSプロバイダーは、以下の共有インターフェースを実装しています。

### TextToSpeechModel {#_texttospeechmodel}

`TextToSpeechModel`インターフェースは、テキストを音声に変換するためのメソッドを提供します。

```java
public interface TextToSpeechModel extends Model<TextToSpeechPrompt, TextToSpeechResponse>, StreamingTextToSpeechModel {

    /**
     * Converts text to speech with default options.
     */
    default byte[] call(String text) {
        // デフォルト実装
    }

    /**
     * Converts text to speech with custom options.
     */
    TextToSpeechResponse call(TextToSpeechPrompt prompt);

    /**
     * Returns the default options for this model.
     */
    default TextToSpeechOptions getOptions() {
        // デフォルト実装
    }
}
```

### StreamingTextToSpeechModel {#_streamingtexttospeechmodel}

`StreamingTextToSpeechModel`インターフェースは、音声をリアルタイムでストリーミングするためのメソッドを提供します。

```java
@FunctionalInterface
public interface StreamingTextToSpeechModel extends StreamingModel<TextToSpeechPrompt, TextToSpeechResponse> {

    /**
     * Streams text-to-speech responses with metadata.
     */
    Flux<TextToSpeechResponse> stream(TextToSpeechPrompt prompt);

    /**
     * Streams audio bytes for the given text.
     */
    default Flux<byte[]> stream(String text) {
        // デフォルト実装
    }
}
```

### TextToSpeechPrompt {#_texttospeechprompt}

`TextToSpeechPrompt`クラスは、入力テキストとオプションをカプセル化します。

```java
TextToSpeechPrompt prompt = new TextToSpeechPrompt(
    "Hello, this is a text-to-speech example.",
    options
);
```

### TextToSpeechResponse {#_texttospeechresponse}

`TextToSpeechResponse`クラスには、生成された音声とメタデータが含まれます。

```java
TextToSpeechResponse response = model.call(prompt);
byte[] audioBytes = response.getResult().getOutput();
TextToSpeechResponseMetadata metadata = response.getMetadata();
```

## プロバイダーに依存しないコードの記述 {#_writing_provider_agnostic_code}

共有TTSインターフェースの主な利点の1つは、修正なしで任意のTTSプロバイダーと連携するコードを作成できる点です。
実際のプロバイダー（OpenAI、ElevenLabsなど）はSpring Bootの設定によって決まるため、アプリケーションコードを変更せずにプロバイダーを切り替えることができます。

### 基本的なサービスの例 {#_basic_service_example}

共有インターフェースを使用することで、任意のTTSプロバイダーで動作するコードを記述できます。

```java
@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text) {
        // 任意のTTSプロバイダーで動作
        return textToSpeechModel.call(text);
    }

    public byte[] narrateWithOptions(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

このサービスはOpenAI、ElevenLabs、またはその他の任意のTTSプロバイダーとシームレスに連携し、実際の実装はSpring Bootの設定によって決定されます。

### 高度な例: マルチプロバイダーのサポート {#_advanced_example_multi_provider_support}

複数のTTSプロバイダーを同時にサポートするアプリケーションを構築できます。

```java
@Service
public class MultiProviderNarrationService {

    private final Map<String, TextToSpeechModel> providers;

    public MultiProviderNarrationService(List<TextToSpeechModel> models) {
        // Springが利用可能なすべてのTextToSpeechModel Beanをインジェクトします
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

共有インターフェースは、リアルタイム音声生成のためのストリーミングもサポートしています。

```java
@Service
public class StreamingNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public StreamingNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public Flux<byte[]> streamNarration(String text) {
        // TextToSpeechModelはStreamingTextToSpeechModelを拡張しています
        return textToSpeechModel.stream(text);
    }

    public Flux<TextToSpeechResponse> streamWithMetadata(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        return textToSpeechModel.stream(prompt);
    }
}
```

### RESTコントローラーの例 {#_rest_controller_example}

プロバイダーに依存しないTTSを使用したREST APIの構築:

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

### ストリームをブロッキング `InputStream` として消費する {#streaming-consume-inputstream}

一部のAPIは、リアクティブな`Flux`ではなく`java.io.InputStream`しか受け付けません。
音声再生ライブラリや、ブロッキングI/Oでディスクに順次書き込むコードなどが代表的な例です。
`Flux<byte[]>`を`InputStream`にブリッジするのは簡単ですが、そのようなブリッジが実際に何を保証するのかを正確に把握しておく価値があります。

適切に動作するブリッジは、`Flux`から一度に1チャンクずつリクエストする必要があります。これにより、`InputStream`のコンシューマーが読み取った量を超えて、受信済みのチャンクを複数バッファリングしないようにします。
また、ストリームの終端に達する前に`InputStream`がクローズされた場合は、基盤底のサブスクリプションをキャンセルする必要があります。これにより、再生の中止などコンシューマーが早期に停止した場合に、レスポンスが完了するまで実行したままにするのではなく、プロバイダーとの接続を直ちに解放します。
`Flux#toIterable()`に基づいて構築されたブリッジでは、そのイテレーターがサブスクリプションをキャンセルする方法を提供していないため、この2つ目の特性を提供できません。
`reactor.core.publisher.BaseSubscriber`を介してブリッジすることで、両方の特性が得られます。つまり、`hookOnNext`から一度に1要素ずつリクエストし、`close()`から`Subscriber.dispose()`経由でキャンセルします。

`InputStream`コンシューマーを一時停止すると、OpenAIのようにクライアントがHTTP/2を使用しているプロバイダーに対して、実際のバックプレッシャー（Backpressure）が伝播します。
基盤となるトランスポートであるOkHttpは、アプリケーションコードがバッファリングされたバイトを実際に読み取った後にのみ、サーバーにより多くのデータを送信するよう伝える`WINDOW_UPDATE`フレームを送信します。そのため、コンシューマーが停止すると、最終的にはサーバーがその接続でのさらなるデータ送信を停止します。
この効果は本物ですが粒度は粗く、単一の未読チャンクの後ではなく、HTTP/2のフロー制御ウィンドウ全体の未読データ（通常は数十キロバイト）が蓄積した時点で機能します。
また、これはトランスポートが送信を停止することのみを保証します。送信バッファがいっぱいになったときに、特定のプロバイダーのバックエンドがサーバー側でバッファリングを続けるのではなく、実際に音声の生成速度を落とすかどうかはプロバイダー固有であり、クライアント側のブリッジが制御または検証できるものではありません。

::: tip
完全でテスト済みのリファレンス実装である`FluxInputStream`は、`spring-ai-openai`モジュールのテストソース内の`OpenAiAudioSpeechModelIT`で利用可能です。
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
        model-id: eleven_turbo_v2_5
        voice-id: your_voice_id
```

次に、目的のプロバイダーをアクティブにします。

```bash
# OpenAIを使用
java -jar app.jar --spring.profiles.active=openai

# ElevenLabsを使用
java -jar app.jar --spring.profiles.active=elevenlabs
```

### ポータブルなオプションの使用 {#_using_portable_options}

最大限の移植性を確保するには、共通の`TextToSpeechOptions`インターフェースのメソッドのみを使用します。

```java
@Service
public class PortableNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public PortableNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createPortableNarration(String text) {
        // 最大限の移植性を確保するためにプロバイダーのデフォルトオプションを使用
        TextToSpeechOptions options = textToSpeechModel.getOptions();
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### プロバイダー固有の機能の利用 {#_working_with_provider_specific_features}

プロバイダー固有の機能が必要な場合でも、コードベースの移植性を維持したままそれらを使用できます。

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
                .merge(baseOptions)
                .model("gpt-4o-mini-tts")  // OpenAI固有のモデル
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

### ポータブルなコードのためのベストプラクティス {#_best_practices_for_portable_code}

1. ***インターフェースに依存する***: 具体的な実装クラスではなく、常に`TextToSpeechModel`をインジェクトします。
2. ***共通オプションを使用する***: 最大限の移植性を維持するために、`TextToSpeechOptions`インターフェースのメソッドを利用します。
3. ***メタデータを適切に処理する***: プロバイダーによって返されるメタデータは異なるため、汎用的に処理します。
4. ***複数のプロバイダーでテストする***: コードが少なくとも2つのTTSプロバイダーで動作することを確認します。
5. ***プロバイダーの前提条件を文書化する***: 特定のプロバイダーの動作に依存する場合は、それを明確に記述します。

## プロバイダー固有の機能 {#_provider_specific_features}

共有インターフェースによって移植性が提供される一方で、各プロバイダーはプロバイダー固有のオプションクラス（`OpenAiAudioSpeechOptions`や`ElevenLabsTextToSpeechOptions`など）を通じて固有の機能も提供します。
これらのクラスは`TextToSpeechOptions`インターフェースを実装しつつ、プロバイダー固有の機能を追加します。