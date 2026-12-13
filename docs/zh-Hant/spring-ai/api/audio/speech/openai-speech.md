# OpenAI 文字轉語音 (TTS)

## 簡介 {#_introduction}

Audio API 提供基於 OpenAI TTS (文字轉語音) 模型的語音端點，讓使用者能夠：

- 朗讀撰寫好的部落格文章。
- 產生多種語言的語音音訊。
- 使用串流提供即時音訊輸出。

::: info
從 `2.0.0-M5` 版本開始，Spring AI 在底層針對所有 OpenAI 模型使用官方的 `openai-java` SDK。此過渡預計是無縫的，且現有使用 OpenAI API 屬性與 builder 的使用者不會遇到任何破壞性變更 (breaking changes)。若您發現任何問題，請在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報給我們。
:::

## 先決條件 {#_prerequisites}

1. 建立 OpenAI 帳戶並取得 API 金鑰。您可以在 [OpenAI 註冊頁面](https://platform.openai.com/signup) 進行註冊，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys) 產生 API 金鑰。
2. 將 `spring-ai-openai` 相依性新增至專案的建置檔中。如需詳細資訊，請參閱[相依性管理](../../../getting-started.md#dependency-management)章節。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置、starter 模組的構件名稱有了重大變更。
如需詳細資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI 文字轉語音客戶端提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔中。
:::

## 語音屬性 {#_speech_properties}

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用於做為讓您連線至 OpenAI 的屬性前綴。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.openai.base-url

</td>
<td>

要連線的 URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API 金鑰

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

（選用）您可以指定 API 請求所使用的組織。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.project-id

</td>
<td>

（選用）您可以指定 API 請求所使用的專案。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAI 客戶端的請求逾時時間。

</td>
<td>

60 sec.

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI 客戶端的重試次數上限。

</td>
<td>

3

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAI 客戶端的 Proxy 設定。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

要新增至 OpenAI 客戶端請求中的自訂 HTTP 標頭。

</td>
<td>

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

是否為底層的 OkHttp 客戶端啟用連線池指標。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
對於屬於多個組織的使用者（或是透過舊版使用者 API 金鑰存取其專案的使用者），可以選用指定用於 API 請求的組織和專案。
來自這些 API 請求的使用量將計入指定組織與專案的使用量中。
:::

### 配置屬性 {#_configuration_properties}

::: info
音訊語音自動配置的啟用與停用現在已透過前綴為 `spring.ai.model.audio.speech` 的頂層屬性進行配置。

若要啟用：`spring.ai.model.audio.speech=openai`（預設為啟用）

若要停用：`spring.ai.model.audio.speech=none`（或任何不符合 openai 的值）

此變更是為了允許配置多個模型。
:::

前綴 `spring.ai.openai.audio.speech` 用於做為配置 OpenAI 文字轉語音客戶端的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 啟用音訊語音模型 | openai |
| spring.ai.openai.audio.speech.base-url | 要連線的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | API 金鑰 | - |
| spring.ai.openai.audio.speech.organization-id | （選用）您可以指定 API 請求所使用的組織。 | - |
| spring.ai.openai.audio.speech.project-id | （選用）您可以指定 API 請求所使用的專案。 | - |
| spring.ai.openai.audio.speech.model | 用於產生音訊的模型 ID。可用模型：`gpt-4o-mini-tts`（預設，針對速度與成本進行最佳化）、`gpt-4o-tts`（較高品質）、`tts-1`（舊版，針對速度最佳化）或 `tts-1-hd`（舊版，針對品質最佳化）。 | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 用於語音合成的聲音。針對 OpenAI 的 TTS API，為所選模型的可用聲音之一：alloy、echo、fable、onyx、nova 與 shimmer。 | alloy |
| spring.ai.openai.audio.speech.response-format | 音訊輸出的格式。支援的格式有 mp3、opus、aac、flac、wav 與 pcm。 | mp3 |
| spring.ai.openai.audio.speech.speed | 語音合成的速度。可接受的範圍為 0.25（最慢）至 4.0（最快）。 | 1.0 |
| spring.ai.openai.audio.speech.instructions | 語音表達的控制指令（例如語氣、節奏）。僅有諸如 `gpt-4o-mini-tts` 等模型支援；`tts-1` 與 `tts-1-hd` 會忽略此項。 | - |

::: info
您可以覆寫通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 與 `spring.ai.openai.project-id` 屬性。
若設定了 `spring.ai.openai.audio.speech.base-url`、`spring.ai.openai.audio.speech.api-key`、`spring.ai.openai.audio.speech.organization-id` 和 `spring.ai.openai.audio.speech.project-id` 屬性，其優先權高於通用屬性。
當您想針對不同的模型和不同的模型端點使用不同的 OpenAI 帳戶時，這會非常有用。
:::

::: tip
所有以前綴 `spring.ai.openai.audio.speech` 開頭的屬性都可以在執行階段被覆寫。
:::

## 執行階段選項 {#speech-options}

`OpenAiAudioSpeechOptions` 類別提供了在發起文字轉語音請求時所使用的選項。
啟動時，會使用由 `spring.ai.openai.audio.speech` 指定的選項，但您可以在執行階段覆寫這些選項。

`OpenAiAudioSpeechOptions` 類別實作了 `TextToSpeechOptions` 介面，同時提供具可攜性與 OpenAI 專屬的配置選項。

例如：

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .instructions("Friendly; warm tone; natural pauses")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);
```

## 手動配置 {#_manual_configuration}

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔中。
:::

接著，建立一個 `OpenAiAudioSpeechModel`：

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// 存取元資料（速率限制資訊）
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## 即時音訊串流 {#_streaming_real_time_audio}

Speech API 支援使用分塊傳輸編碼 (chunk transfer encoding) 進行即時音訊串流。這意味著在完整檔案產生完畢並可供存取之前，音訊就能夠先行播放。

`OpenAiAudioSpeechModel` 實作了 `StreamingTextToSpeechModel` 介面，同時提供標準與串流功能。

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 您也可以直接串流原始音訊位元組
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

串流中的每個元素最多攜帶 8 KB 的音訊，這是 `OpenAiAudioSpeechModel` 從底層 HTTP 回應提取位元組時所使用的內部讀取緩衝區大小；區塊可能會小於該值，具體取決於每次讀取時從 OpenAI 送達的資料量。

::: tip
若您需要將此串流傳遞給僅接受阻塞式 `java.io.InputStream` 的 API，請參閱[以阻塞式 InputStream 取用串流](./speech.md#streaming-consume-inputstream)，了解重要實務與經過測試的參考實作。
:::

每個開啟的串流在其整個回應持續期間都會固定佔用一個執行緒，因此 `OpenAiAudioSpeechModel` 會在專用的 bounded-elastic 排程器上執行串流，而非 Reactor 共用的 `Schedulers.boundedElastic()`，以避免大量語音串流負載使應用程式中其他地方無關的阻塞式工作產生飢餓 (starving)。
使用 `OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)` 可覆寫它，以便跨組件共用排程器，或針對預期的並行串流負載調整執行緒池大小。

## 自訂 HTTP 客戶端 {#_customizing_the_http_client}

Spring AI 在底層使用官方的 `openai-java` SDK，並透過由 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 客戶端來配置其 HTTP 傳輸。
您可以透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean，在底層 `OkHttpClient` 建立之前攔截該 builder。
每個 customizer 都會接收到每個 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同 builder，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（驗證、傳播標頭、自訂記錄）；
- 替換派送器的 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 配置 builder 公開的 Proxy、SSL、主機名稱驗證或連線池大小調整。

當存在多個 customizer 時，它們會依 `@Order` / `Ordered` 的順序套用，且位於 Spring AI 自身的預設值之後，因此使用者程式碼具有最高優先權。

透過 `OpenAi*Model.Builder` 手動組裝模型時，也可以使用相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 遷移指南 {#_migration_guide}

若您要從已棄用的 `SpeechModel` 與 `SpeechPrompt` 類別升級，本指南將提供遷移至新共用介面的詳細說明。

### 重大變更摘要 {#_breaking_changes_summary}

此遷移包含以下重大變更：

1. ***已移除的類別***：已從 `org.springframework.ai.openai.audio.speech` 套件中移除六個已棄用的類別
2. ***套件變更***：核心 TTS 類別移至 `org.springframework.ai.audio.tts` 套件
3. ***型別變更***：所有 OpenAI TTS 組件中的 `speed` 參數從 `Float` 變更為 `Double`
4. ***介面階層***：`TextToSpeechModel` 現在繼承了 `StreamingTextToSpeechModel`

### 類別對應參考 {#_class_mapping_reference}

| 已棄用（已移除） | 新介面 |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech`（位於 `org.springframework.ai.openai.audio.speech`） | `Speech`（位於 `org.springframework.ai.audio.tts`） |

### 逐步遷移指引 {#_step_by_step_migration_instructions}

#### 步驟 1：更新匯入 {#_step_1_update_imports}

將來自舊套件 `org.springframework.ai.openai.audio.speech` 的所有匯入替換為新的共用介面：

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

#### 步驟 2：更新型別參照 {#_step_2_update_type_references}

替換程式碼中的所有型別參照：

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

#### 步驟 3：更新 Speed 參數 (Float → Double) {#_step_3_update_speed_parameter_float_double}

`speed` 參數已從 `Float` 變更為 `Double`。請更新所有出現之處：

```text
尋找：   .speed(1.0f)
替換為： .speed(1.0)

尋找：   .speed(0.5f)
替換為： .speed(0.5)

尋找：   Float speed
替換為： Double speed
```

若您有包含 Float 值的序列化資料或配置檔，也需要同步更新：

```json
// 修改前
{
  "speed": 1.0
}

// 修改後（JSON 不需要修改程式碼，但請注意 Java 中的型別變更）
{
  "speed": 1.0
}
```

#### 步驟 4：更新 Bean 宣告 {#_step_4_update_bean_declarations}

若您有 Spring Boot 自動配置或手動 Bean 定義：

```java
// 修改前
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 修改後
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

### 程式碼遷移範例 {#_code_migration_examples}

#### 範例 1：基本文字轉語音轉換 {#_example_1_basic_text_to_speech_conversion}

***修改前（已棄用）：***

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

***修改後（使用共用介面）：***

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

#### 範例 2：具備自訂選項的文字轉語音 {#_example_2_text_to_speech_with_custom_options}

***修改前（已棄用）：***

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

***修改後（使用共用介面）：***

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

#### 範例 3：串流文字轉語音 {#_example_3_streaming_text_to_speech}

***修改前（已棄用）：***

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

***修改後（使用共用介面）：***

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

#### 範例 4：使用 Spring Boot 進行相依性注入 {#_example_4_dependency_injection_with_spring_boot}

***修改前（已棄用）：***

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

***修改後（使用共用介面）：***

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

### Spring Boot 配置變更 {#_spring_boot_configuration_changes}

Spring Boot 自動配置屬性保持不變。您的 `application.properties` 或 `application.yml` 檔案不需要做任何變更。

但是，若您有明確的 Bean 參照或限定詞 (qualifiers)，請進行更新：

```java
// 修改前
@Qualifier("speechModel")

// 修改後
@Qualifier("textToSpeechModel")
```

### 遷移的好處 {#_benefits_of_the_migration}

- ***可攜性***：一次撰寫程式碼，即可輕鬆在 OpenAI、ElevenLabs 或其他 TTS 提供者之間切換
- ***一致性***：與 ChatModel 及其他 Spring AI 抽象採用相同的模式
- ***型別安全***：透過適當的介面實作提供更完善的型別階層結構
- ***面向未來***：新的 TTS 提供者將能自動與您現有的程式碼搭配使用
- ***標準化***：所有 TTS 提供者的 speed 參數均採用一致的 `Double` 型別

### 常見遷移問題與解決方案 {#_common_migration_issues_and_solutions}

#### 問題 1：編譯錯誤 - 找不到符號 SpeechModel {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***錯誤：***

```
error: cannot find symbol SpeechModel
```

***解決方案：*** 按照步驟 1 所述更新您的匯入，將 `SpeechModel` 變更為 `TextToSpeechModel`。

#### 問題 2：型別不符合 - Float 無法轉換為 Double {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***錯誤：***

```
error: incompatible types: float cannot be converted to Double
```

***解決方案：*** 移除浮點數字面值中的 `f` 字尾（例如，將 `1.0f` 改為 `1.0`）。

#### 問題 3：執行階段 Bean 建立錯誤 {#_issue_3_bean_creation_error_at_runtime}

***錯誤：***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***解決方案：*** 更新您的相依性注入，使用 `TextToSpeechModel` 代替 `SpeechModel`。

## 範例程式碼 {#_example_code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) 測試提供了一些如何使用該程式庫的一般範例。