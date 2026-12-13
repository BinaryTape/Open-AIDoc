# OpenAI 轉錄 (Transcriptions)

Spring AI 支援 [OpenAI 的轉錄模型](https://platform.openai.com/docs/api-reference/audio/createTranscription)。

::: info
從 `2.0.0-M5` 版本開始，Spring AI 底層針對所有 OpenAI 模型改採官方的 `openai-java` SDK。此過渡預計是無縫的，且對於現有使用 OpenAI API 屬性與 Builder 的使用者來說，不會有重大變更 (breaking changes)。如果您發現任何問題，請至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報給我們。
:::

## 先決條件 {#_prerequisites}

您需要向 OpenAI 建立一個 API 金鑰以存取 ChatGPT 模型。
在 [OpenAI 註冊頁面](https://platform.openai.com/signup)建立帳戶，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys)產生權杖。
Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，您應將其設定為從 openai.com 取得的 `API Key` 值。
匯出環境變數是設定該設定屬性的一種方式：

## 自動配置 {#_auto_configuration}

::: info
Spring AI 的自動配置與 starter 模組的構件名稱已發生重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 OpenAI 轉錄用戶端提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案中。
:::

### 轉錄屬性 {#_transcription_properties}

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用作可讓您連線至 OpenAI 的屬性前綴。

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

可選擇指定用於 API 請求的組織。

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

可選擇指定用於 API 請求的專案。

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

OpenAI 用戶端的請求逾時時間。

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

OpenAI 用戶端的重試次數上限。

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

OpenAI 用戶端的 Proxy 設定。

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

要加入至 OpenAI 用戶端請求的自訂 HTTP 標頭。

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

是否為底層的 OkHttp 用戶端啟用連線集區指標。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
對於屬於多個組織的使用者（或是透過舊版使用者 API 金鑰存取其專案的使用者），可以選擇指定用於 API 請求的組織和專案。
來自這些 API 請求的使用量將計入所指定組織和專案的使用量中。
:::

#### 設定屬性 {#_configuration_properties}

::: info
啟用與停用語音轉錄自動配置現在是透過帶有前綴 `spring.ai.model.audio.transcription` 的頂層屬性來配置。

若要啟用：spring.ai.model.audio.transcription=openai（預設為啟用）

若要停用：spring.ai.model.audio.transcription=none（或任何不符合 openai 的值）

進行此變更是為了允許配置多個模型。
:::

前綴 `spring.ai.openai.audio.transcription` 用作讓您配置 OpenAI 轉錄模型重試機制的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.audio.transcription | 啟用 OpenAI 語音轉錄模型 | openai |
| spring.ai.openai.audio.transcription.base-url | 要連線的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.transcription.api-key | API 金鑰 | - |
| spring.ai.openai.audio.transcription.organization-id | 可選擇指定用於 API 請求的組織。 | - |
| spring.ai.openai.audio.transcription.project-id | 可選擇指定用於 API 請求的專案。 | - |
| spring.ai.openai.audio.transcription.model | 用於轉錄的模型 ID。可用模型：`gpt-4o-transcribe`（由 GPT-4o 驅動的語音轉文字）、`gpt-4o-mini-transcribe`（由 GPT-4o mini 驅動的語音轉文字）、`gpt-4o-transcribe-diarize`（說話者日誌標記／說話者分離辨識）、或 `whisper-1`（通用語音辨識模型，預設）。 | whisper-1 |
| spring.ai.openai.audio.transcription.response-format | 轉錄輸出的格式：`json`、`text`、`srt`、`verbose_json`、`vtt` 或 `diarized_json`（已標記說話者的片段，需要 `gpt-4o-transcribe-diarize`）。 | text |
| spring.ai.openai.audio.transcription.prompt | 選擇性文字，用以引導模型的風格或接續先前的音訊片段。提示詞應與音訊語言相符。 |  |
| spring.ai.openai.audio.transcription.language | 輸入音訊的語言。以 ISO-639-1 格式提供輸入語言將有助於提高精準度並降低延遲。 |  |
| spring.ai.openai.audio.transcription.temperature | 取樣溫度，介於 0 和 1 之間。較高的數值（如 0.8）會使輸出更加隨機，而較低的數值（如 0.2）則會使其更加集中且具確定性。若設定為 0，模型將使用對數機率自動調高溫度，直到達到特定閾值為止。 | 0 |
| spring.ai.openai.audio.transcription.timestamp-granularities | 此轉錄要填入的時間戳記資料細微性。response_format 必須設定為 `verbose_json` 才能使用時間戳記細微性。支援以下其中一種或兩種選項：`word` 或 `segment`。注意：片段時間戳記不會產生額外延遲，但產生單字時間戳記會導致額外延遲。 | segment |
| spring.ai.openai.audio.transcription.known-speaker-names | 說話者名稱（最多 4 位），與 `known-speaker-references` 依位置對應。僅適用於 `gpt-4o-transcribe-diarize`。 |  |
| spring.ai.openai.audio.transcription.known-speaker-references | 已知說話者的音訊範例（以資料 URL 格式呈現，例如 `data:audio/wav;base64,…`），與 `known-speaker-names` 依位置對應。僅適用於 `gpt-4o-transcribe-diarize`。 |  |
| spring.ai.openai.audio.transcription.chunking-strategy | 控制音訊如何切塊 (chunking)。此屬性僅支援 `auto`；若要進行語音活動偵測 (VAD) 微調，請以程式化方式使用 `OpenAiAudioTranscriptionOptions.Builder`。`whisper-1` 不支援此選項。 |  |
| spring.ai.openai.audio.transcription.diarized-json-workaround-enabled | 是否規避已知的 OpenAI Java SDK 錯誤 ([openai-java#802](https://github.com/openai/openai-java/issues/802))，該錯誤會將 `diarized_json` 回應錯誤分類。請參閱 [`diarized_json` SDK 因應措施](#diarized-json-workaround)。 | true |

::: info
您可以覆寫通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 屬性。
若有設定 `spring.ai.openai.audio.transcription.base-url`、`spring.ai.openai.audio.transcription.api-key`、`spring.ai.openai.audio.transcription.organization-id` 和 `spring.ai.openai.audio.transcription.project-id` 屬性，其優先權高於通用屬性。
如果您想針對不同模型與不同模型端點使用不同的 OpenAI 帳戶，這將非常實用。
:::

::: tip
所有以前綴 `spring.ai.openai.audio.transcription` 開頭的屬性均可在執行階段進行覆寫。
:::

## 執行階段選項 {#transcription-options}

`OpenAiAudioTranscriptionOptions` 類別提供了在執行轉錄時要使用的選項。
啟動時，會使用由 `spring.ai.openai.audio.transcription` 指定的選項，但您可以在執行階段覆寫這些選項。

例如：

```java
OpenAiAudioTranscriptionOptions transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .language("en")
    .prompt("Ask not this, but ask that")
    .temperature(0f)
    .responseFormat(AudioResponseFormat.VTT)
    .build();
AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiTranscriptionModel.call(transcriptionRequest);
```

### 回應元資料 {#_response_metadata}

對於 `verbose_json` 和 `diarized_json`，`response.getMetadata()` 是一個 `OpenAiAudioTranscriptionResponseMetadata`，除了轉錄的文字之外，還公開了 `getDuration()`、`getLanguage()`、`getUsage()`、`getSegments()` 和 `getWords()`。對於其他回應格式，這些值均為 `null` 或為空。

### `diarized_json` SDK 因應措施 {#diarized-json-workaround}

OpenAI Java SDK（截至 `4.42.0` 版本）會將 `diarized_json` 回應錯誤分類，否則會直接將原始 JSON 酬載作為轉錄文字傳出 ([openai-java#802](https://github.com/openai/openai-java/issues/802))。Spring AI 會偵測到此情況並自動復原乾淨的文字、說話者片段與使用量資訊。在此格式下 `duration` 仍無法使用，因為 API 並未傳回該數值。若要停用此因應措施，可使用 `OpenAiAudioTranscriptionOptions.Builder#diarizedJsonWorkaroundEnabled(false)` 或設定 `spring.ai.openai.audio.transcription.diarized-json-workaround-enabled=false`。

## 手動配置 {#_manual_configuration}

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案中。
:::

接著，建立 `OpenAiAudioTranscriptionModel`：

```java
var transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .responseFormat(AudioResponseFormat.TEXT)
    .temperature(0f)
    .build();

var openAiAudioTranscriptionModel = OpenAiAudioTranscriptionModel.builder()
    .options(transcriptionOptions)
    .build();

var audioFile = new FileSystemResource("/path/to/your/resource/speech/jfk.flac");

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiAudioTranscriptionModel.call(transcriptionRequest);
```

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過由 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來配置其 HTTP 傳輸。
您可以在建立底層的 `OkHttpClient` 之前，透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean 來攔截該 Builder。
每個自訂器都會接收到與所有 OpenAI 模型（chat、embedding、image、audio、moderation）相同的 Builder，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身分驗證、傳播標頭、自訂記錄）；
- 替換分派器的 `ExecutorService`（例如，透過虛擬執行緒傳遞非同步 I/O）；
- 配置 Builder 公開的 Proxy、SSL、主機名稱驗證或連線集區大小。

當存在多個自訂器時，它們會依照 `@Order` / `Ordered` 的順序套用，且位於 Spring AI 本身的預設值之後，因此使用者程式碼的設定具有優先權。

透過 `OpenAi*Model.Builder` 手動裝配模型時，也提供相同的掛鉤 (hook)：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 範例程式碼 {#_example_code}

- [OpenAiAudioTranscriptionModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/transcription/OpenAiAudioTranscriptionModelIT.java) 測試提供了一些如何使用該程式庫的一般範例。