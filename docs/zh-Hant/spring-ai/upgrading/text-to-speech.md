# 遷移至共用 Text-to-Speech API

如果您正從已棄用的 `SpeechModel` 與 `SpeechPrompt` 類別進行升級，本指南將提供遷移至新共用介面的詳細指引。

## 破壞性變更摘要 {#_breaking_changes_summary}

本次遷移包含以下破壞性變更：

1. ***已移除的類別***：已從 `org.springframework.ai.openai.audio.speech` 套件中移除六個已棄用的類別
2. ***套件變更***：核心 TTS 類別已移至 `org.springframework.ai.audio.tts` 套件
3. ***型別變更***：所有 OpenAI TTS 組件中的 `speed` 參數已從 `Float` 變更為 `Double`
4. ***介面階層結構***：`TextToSpeechModel` 現在繼承了 `StreamingTextToSpeechModel`

## 類別對應參考 {#_class_mapping_reference}

| 已棄用（已移除） | 新介面 |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech`（位於 `org.springframework.ai.openai.audio.speech`） | `Speech`（位於 `org.springframework.ai.audio.tts`） |

## 逐步遷移指引 {#_step_by_step_migration_instructions}

### 步驟 1：更新匯入 {#_step_1_update_imports}

將所有來自舊有 `org.springframework.ai.openai.audio.speech` 套件的匯入替換為新的共用介面：

```text
尋找：   import org.springframework.ai.openai.audio.speech.SpeechModel;
替換為： import org.springframework.ai.audio.tts.TextToSpeechModel;

尋找：   import org.springframework.ai.openai.audio.speech.StreamingSpeechModel;
替換為： import org.springframework.ai.audio.tts.StreamingTextToSpeechModel;

尋找：   import org.springframework.ai.openai.audio.speech.SpeechPrompt;
替換為： import org.springframework.ai.audio.tts.TextToSpeechPrompt;

尋找：   import org.springframework.ai.openai.audio.speech.SpeechResponse;
替換為： import org.springframework.ai.audio.tts.TextToSpeechResponse;

尋找：   import org.springframework.ai.openai.audio.speech.SpeechMessage;
替換為： import org.springframework.ai.audio.tts.TextToSpeechMessage;

尋找：   import org.springframework.ai.openai.audio.speech.Speech;
替換為： import org.springframework.ai.audio.tts.Speech;
```

### 步驟 2：更新型別參照 {#_step_2_update_type_references}

替換您程式碼中的所有型別參照：

```text
尋找：   SpeechModel
替換為： TextToSpeechModel

尋找：   StreamingSpeechModel
替換為： StreamingTextToSpeechModel

尋找：   SpeechPrompt
替換為： TextToSpeechPrompt

尋找：   SpeechResponse
替換為： TextToSpeechResponse

尋找：   SpeechMessage
替換為： TextToSpeechMessage
```

### 步驟 3：更新 Speed 參數（Float → Double） {#_step_3_update_speed_parameter_float_double}

`speed` 參數已從 `Float` 變更為 `Double`。
請更新所有出現之處：

```text
尋找：   .speed(1.0f)
替換為： .speed(1.0)

尋找：   .speed(0.5f)
替換為： .speed(0.5)

尋找：   Float speed
替換為： Double speed
```

如果您的序列化資料或設定檔中包含 Float 值，也需要一併更新：

```json
// 變更前
{
  "speed": 1.0
}

// 變更後（JSON 不需要變更程式碼，但請注意 Java 中的型別變更）
{
  "speed": 1.0
}
```

### 步驟 4：更新 Bean 宣告 {#_step_4_update_bean_declarations}

如果您使用了 Spring Boot 自動設定或手動 Bean 定義：

```java
// 變更前
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 變更後
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

## 程式碼遷移範例 {#_code_migration_examples}

### 範例 1：基本文字轉語音轉換 {#_example_1_basic_text_to_speech_conversion}

***變更前（已棄用）：***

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

***變更後（使用共用介面）：***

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

### 範例 2：帶有自訂選項的文字轉語音 {#_example_2_text_to_speech_with_custom_options}

***變更前（已棄用）：***

```java
import org.springframework.ai.openai.audio.speech.*;
import org.springframework.ai.openai.api.OpenAiAudioApi;

SpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0f)  // Float 值
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

SpeechPrompt prompt = new SpeechPrompt("Hello, world!", options);
SpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

***變更後（使用共用介面）：***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import org.springframework.ai.openai.OpenAiAudioSpeechOptions;
import org.springframework.ai.openai.api.OpenAiAudioApi;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0)  // Double 值
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

TextToSpeechPrompt prompt = new TextToSpeechPrompt("Hello, world!", options);
TextToSpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

### 範例 3：串流文字轉語音 {#_example_3_streaming_text_to_speech}

***變更前（已棄用）：***

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 處理音訊區塊
});
```

***變更後（使用共用介面）：***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import reactor.core.publisher.Flux;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
TextToSpeechPrompt prompt = new TextToSpeechPrompt("Stream this text");

Flux<TextToSpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 處理音訊區塊
});
```

### 範例 4：使用 Spring Boot 進行相依注入 {#_example_4_dependency_injection_with_spring_boot}

***變更前（已棄用）：***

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

***變更後（使用共用介面）：***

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

## Spring Boot 設定變更 {#_spring_boot_configuration_changes}

Spring Boot 自動設定屬性保持不變。
您的 `application.properties` 或 `application.yml` 檔案無需進行任何變更。

但是，如果您有明確的 Bean 參照或限定詞（qualifiers），請進行更新：

```java
// 變更前
@Qualifier("speechModel")

// 變更後
@Qualifier("textToSpeechModel")
```

## 遷移的優點 {#_benefits_of_the_migration}

- ***可攜性***：一次編寫程式碼，即可輕鬆在 OpenAI、ElevenLabs 或其他 TTS 提供者之間切換
- ***一致性***：遵循與 `ChatModel` 及其他 Spring AI 抽象概念相同的模式
- ***型別安全性***：透過適當的介面實作改善型別階層結構
- ***迎向未來***：新的 TTS 提供者將能自動與您現有的程式碼搭配運作
- ***標準化***：在所有 TTS 提供者之間統一將 `speed` 參數採用 `Double` 型別

## 常見遷移問題與解決方案 {#_common_migration_issues_and_solutions}

### 問題 1：編譯錯誤 - 找不到符號 SpeechModel {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***錯誤：***

```
error: cannot find symbol SpeechModel
```

***解決方案：*** 請按照步驟 1 所述更新您的匯入，將 `SpeechModel` 變更為 `TextToSpeechModel`。

### 問題 2：型別不符 - Float 無法轉換為 Double {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***錯誤：***

```
error: incompatible types: float cannot be converted to Double
```

***解決方案：*** 移除浮點字面值中的 `f` 字面值後綴（例如：將 `1.0f` 變更為 `1.0`）。

### 問題 3：執行時 Bean 建立錯誤 {#_issue_3_bean_creation_error_at_runtime}

***錯誤：***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***解決方案：*** 更新您的相依注入，使用 `TextToSpeechModel` 取代 `SpeechModel`。