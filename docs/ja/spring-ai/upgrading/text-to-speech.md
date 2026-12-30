# 共有Text-to-Speech APIへの移行

非推奨となった `SpeechModel` および `SpeechPrompt` クラスからアップグレードする場合、このガイドでは新しい共有インターフェースへの移行に関する詳細な手順を説明します。

## 破壊的変更の概要 {#_breaking_changes_summary}

この移行には、以下の破壊的変更（breaking changes）が含まれます。

1. ***削除されたクラス***: `org.springframework.ai.openai.audio.speech` パッケージから6つの非推奨クラスが削除されました
2. ***パッケージの変更***: コアTTSクラスが `org.springframework.ai.audio.tts` パッケージに移動しました
3. ***型の変更***: すべてのOpenAI TTSコンポーネントで、`speed` パラメーターが `Float` から `Double` に変更されました
4. ***インターフェース階層***: `TextToSpeechModel` が `StreamingTextToSpeechModel` を継承するようになりました

## クラスマッピングリファレンス {#_class_mapping_reference}

| 非推奨（削除済み） | 新しいインターフェース |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech`（`org.springframework.ai.openai.audio.speech` 内） | `Speech`（`org.springframework.ai.audio.tts` 内） |

## ステップバイステップの移行手順 {#_step_by_step_migration_instructions}

### ステップ 1: インポートの更新 {#_step_1_update_imports}

古い `org.springframework.ai.openai.audio.speech` パッケージからのすべてのインポートを、新しい共有インターフェースに置き換えます。

```text
Find:    import org.springframework.ai.openai.audio.speech.SpeechModel;
Replace: import org.springframework.ai.audio.tts.TextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.StreamingSpeechModel;
Replace: import org.springframework.ai.audio.tts.StreamingTextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.SpeechPrompt;
Replace: import org.springframework.ai.audio.tts.TextToSpeechPrompt;

Find:    import org.springframework.ai.openai.audio.speech.SpeechResponse;
Replace: import org.springframework.ai.audio.tts.TextToSpeechResponse;

Find:    import org.springframework.ai.openai.audio.speech.SpeechMessage;
Replace: import org.springframework.ai.audio.tts.TextToSpeechMessage;

Find:    import org.springframework.ai.openai.audio.speech.Speech;
Replace: import org.springframework.ai.audio.tts.Speech;
```

### ステップ 2: 型参照の更新 {#_step_2_update_type_references}

コード内のすべての型参照を置き換えます。

```text
Find:    SpeechModel
Replace: TextToSpeechModel

Find:    StreamingSpeechModel
Replace: StreamingTextToSpeechModel

Find:    SpeechPrompt
Replace: TextToSpeechPrompt

Find:    SpeechResponse
Replace: TextToSpeechResponse

Find:    SpeechMessage
Replace: TextToSpeechMessage
```

### ステップ 3: speedパラメーターの更新（Float → Double） {#_step_3_update_speed_parameter_float_double}

`speed` パラメーターが `Float` から `Double` に変更されました。
該当箇所をすべて更新します。

```text
Find:    .speed(1.0f)
Replace: .speed(1.0)

Find:    .speed(0.5f)
Replace: .speed(0.5)

Find:    Float speed
Replace: Double speed
```

Float値を含むシリアライズされたデータや設定ファイルがある場合は、それらも更新する必要があります。

```json
// 変更前
{
  "speed": 1.0
}

// 変更後（JSON自体の変更は不要ですが、Java側の型の変更に注意してください）
{
  "speed": 1.0
}
```

### ステップ 4: Bean定義の更新 {#_step_4_update_bean_declarations}

Spring Bootの自動構成または手動のBean定義がある場合:

```java
// 変更前
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 変更後
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

## コード移行の例 {#_code_migration_examples}

### 例 1: 基本的なText-to-Speech変換 {#_example_1_basic_text_to_speech_conversion}

***変更前（非推奨）:***

```java
import org.springframework.ai.openai.audio.speech.*;

@Service
public class OldNarrationService {

    private final SpeechModel speechModel;

    public OldNarrationService(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    public byte[] createNarration(String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

***変更後（共有インターフェースを使用）:***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;

@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createNarration(String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 例 2: カスタムオプションを使用したText-to-Speech {#_example_2_text_to_speech_with_custom_options}

***変更前（非推奨）:***

```java
import org.springframework.ai.openai.audio.speech.*;
import org.springframework.ai.openai.api.OpenAiAudioApi;

SpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0f)  // Float値
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

SpeechPrompt prompt = new SpeechPrompt("Hello, world!", options);
SpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

***変更後（共有インターフェースを使用）:***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import org.springframework.ai.openai.OpenAiAudioSpeechOptions;
import org.springframework.ai.openai.api.OpenAiAudioApi;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0)  // Double値
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

TextToSpeechPrompt prompt = new TextToSpeechPrompt("Hello, world!", options);
TextToSpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

### 例 3: ストリーミングText-to-Speech {#_example_3_streaming_text_to_speech}

***変更前（非推奨）:***

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 音声チャンクを処理
});
```

***変更後（共有インターフェースを使用）:***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import reactor.core.publisher.Flux;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
TextToSpeechPrompt prompt = new TextToSpeechPrompt("Stream this text");

Flux<TextToSpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 音声チャンクを処理
});
```

### 例 4: Spring Bootでの依存性注入 {#_example_4_dependency_injection_with_spring_boot}

***変更前（非推奨）:***

```java
@RestController
public class OldSpeechController {

    private final SpeechModel speechModel;

    @Autowired
    public OldSpeechController(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

***変更後（共有インターフェースを使用）:***

```java
@RestController
public class SpeechController {

    private final TextToSpeechModel textToSpeechModel;

    @Autowired
    public SpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

## Spring Boot設定の変更 {#_spring_boot_configuration_changes}

Spring Bootの自動構成プロパティは変更されていません。
`application.properties` や `application.yml` ファイルの変更は不要です。

ただし、明示的なBean参照やクォリファイア（qualifier）がある場合は、それらを更新してください。

```java
// 変更前
@Qualifier("speechModel")

// 変更後
@Qualifier("textToSpeechModel")
```

## 移行のメリット {#_benefits_of_the_migration}

- ***ポータビリティ***: コードを一度書けば、OpenAI、ElevenLabs、その他のTTSプロバイダー間を簡単に切り替え可能
- ***一貫性***: `ChatModel` やその他のSpring AIの抽象化と同じパターン
- ***型の安全性***: 適切なインターフェース実装による型階層の改善
- ***将来性の確保***: 新しいTTSプロバイダーが既存のコードで自動的に機能
- ***標準化***: すべてのTTSプロバイダーで `speed` パラメーターに一貫した `Double` 型を採用

## よくある移行の課題と解決策 {#_common_migration_issues_and_solutions}

### 課題 1: コンパイルエラー - Cannot Find Symbol SpeechModel {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***エラー:***

```
error: cannot find symbol SpeechModel
```

***解決策:*** ステップ 1 で説明したとおりインポートを更新し、`SpeechModel` を `TextToSpeechModel` に変更します。

### 課題 2: 型の不一致 - Float Cannot Be Converted to Double {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***エラー:***

```
error: incompatible types: float cannot be converted to Double
```

***解決策:*** 浮動小数点リテラルから `f` サフィックスを削除します（例: `1.0f` を `1.0` に変更）。

### 課題 3: 実行時のBean作成エラー {#_issue_3_bean_creation_error_at_runtime}

***エラー:***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***解決策:*** 依存性注入（DI）を更新し、`SpeechModel` の代わりに `TextToSpeechModel` を使用するようにします。