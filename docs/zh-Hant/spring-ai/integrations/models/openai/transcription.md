# OpenAI 轉錄 (OpenAI Transcriptions)

Spring AI 支援 [OpenAI 的 Transcription 模型](https://platform.openai.com/docs/api-reference/audio/createTranscription)。

::: info
Spring AI 針對所有 OpenAI 模型皆使用官方的 `openai-java` SDK。
如果您是從使用 Spring AI OpenAI 用戶端的舊版本升級，請參閱 [OpenAI Java SDK 遷移指南](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如有任何問題，請至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報。
:::

## 先決條件 {#_prerequisites}

您需要向 OpenAI 建立一組 API 金鑰才能存取 ChatGPT 模型。
請在 [OpenAI 註冊頁面](https://platform.openai.com/signup)建立帳戶，並於 [API Keys 頁面](https://platform.openai.com/account/api-keys)產生權杖。
Spring AI 專案定義了一個名為 `spring.ai.openai.api-key` 的設定屬性，您應將其設定為從 openai.com 取得的 `API Key` 值。
匯出環境變數是設定該組態屬性的一種方式：

## 自動配置 {#_auto_configuration}

Spring AI 為 OpenAI Transcription 用戶端提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 轉錄屬性 {#_transcription_properties}

#### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 用於做為連線至 OpenAI 的屬性前綴。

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

可選，指定用於 API 請求的組織。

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

要新增至 OpenAI 用戶端請求中的自訂 HTTP 標頭。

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

是否為底層的 OkHttp 用戶端啟用連線池計量指標。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
對於屬於多個組織的使​​用者（或透過其舊版使用者 API 金鑰存取其專案的使用者），可選地指定用於 API 請求的組織和專案。
來自這些 API 請求的使用量將計為指定組織和專案的使用量。
:::

#### 組態屬性 {#_configuration_properties}

::: info
音訊轉錄自動配置的啟用與停用，目前已改由前綴為 `spring.ai.model.audio.transcription` 的最上層屬性進行配置。

若要啟用：`spring.ai.model.audio.transcription=openai`（預設為啟用）

若要停用：`spring.ai.model.audio.transcription=none`（或任何不符合 openai 的值）

此變更是為了支援多模型的配置。
:::

前綴 `spring.ai.openai.audio.transcription` 用於做為設定 OpenAI 轉錄模型重試機制的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.audio.transcription | 啟用 OpenAI 音訊轉錄模型 | openai |
| spring.ai.openai.audio.transcription.base-url | 要連線的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.transcription.api-key | API 金鑰 | - |
| spring.ai.openai.audio.transcription.organization-id | 可選，指定用於 API 請求的組織。 | - |
| spring.ai.openai.audio.transcription.model | 用於轉錄的模型識別碼 (ID)。可用模型：`gpt-4o-transcribe`（由 GPT-4o 驅動的語音轉文字）、`gpt-4o-mini-transcribe`（由 GPT-4o mini 驅動的語音轉文字）、`gpt-4o-transcribe-diarize`（說話者分離）或 `whisper-1`（通用語音辨識模型，預設）。 | whisper-1 |
| spring.ai.openai.audio.transcription.response-format | 轉錄輸出的格式：`json`、`text`、`srt`、`verbose_json`、`vtt` 或 `diarized_json`（標記說話者的分段，需要 `gpt-4o-transcribe-diarize`）。 | text |
| spring.ai.openai.audio.transcription.prompt | 可選文字，用於引導模型的風格或接續先前的音訊片段。提示詞應與音訊語言一致。 |  |
| spring.ai.openai.audio.transcription.language | 輸入音訊的語言。以 ISO-639-1 格式提供輸入語言將提高準確性並降低延遲。 |  |
| spring.ai.openai.audio.transcription.temperature | 取樣溫度，介於 0 與 1 之間。較高的數值（如 0.8）會使輸出更加隨機，而較低的數值（如 0.2）則會使輸出更加聚焦且具確定性。若設為 0，模型將使用對數機率自動增加溫度，直到達到特定閾值。 | 0 |
| spring.ai.openai.audio.transcription.timestamp-granularities | 此轉錄要填入的時間戳記細微度。`response_format` 必須設定為 `verbose_json` 才能使用時間戳記細微度。支援以下任一或兩種選項：`word` 或 `segment`。注意：分段時間戳記不會產生額外延遲，但產生單詞時間戳記會導致額外延遲。 | segment |
| spring.ai.openai.audio.transcription.known-speaker-names | 說話者名稱（最多 4 位），依位置與 `known-speaker-references` 配對。僅與 `gpt-4o-transcribe-diarize` 搭配使用。 |  |
| spring.ai.openai.audio.transcription.known-speaker-references | 已知說話者的音訊範本（作為資料 URL，例如 `data:audio/wav;base64,…`），依位置與 `known-speaker-names` 配對。僅與 `gpt-4o-transcribe-diarize` 搭配使用。 |  |
| spring.ai.openai.audio.transcription.chunking-strategy | 控制音訊分塊的方式。此屬性僅支援 `auto`；若要進行語音活動檢測 (VAD) 調優，請以程式化方式使用 `OpenAiAudioTranscriptionOptions.Builder`。`whisper-1` 不支援此選項。 |  |
| spring.ai.openai.audio.transcription.diarized-json-workaround-enabled | 是否規避已知的 OpenAI Java SDK 錯誤（[openai-java#802](https://github.com/openai/openai-java/issues/802)），該錯誤會錯誤分類 `diarized_json` 回應。請參閱 [`diarized_json` SDK 融通方案](#diarized-json-workaround)。 | true |

::: info
您可以覆寫通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 屬性。
如果設定了 `spring.ai.openai.audio.transcription.base-url`、`spring.ai.openai.audio.transcription.api-key` 和 `spring.ai.openai.audio.transcription.organization-id` 屬性，其優先級將高於通用屬性。
當您想針對不同的模型和不同的模型端點使用不同的 OpenAI 帳戶時，這項設定非常有用。
:::

::: tip
所有前綴為 `spring.ai.openai.audio.transcription` 的屬性皆可在執行期進行覆寫。
:::

## 執行期選項 {#transcription-options}

`OpenAiAudioTranscriptionOptions` 類別提供了在執行轉錄時所使用的選項。
啟動時會使用 `spring.ai.openai.audio.transcription` 指定的選項，但您可以在執行期覆寫這些選項。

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

對於 `verbose_json` 和 `diarized_json`，`response.getMetadata()` 是一個 `OpenAiAudioTranscriptionResponseMetadata`，除了轉錄文字之外，還公開了 `getDuration()`、`getLanguage()`、`getUsage()`、`getSegments()` 和 `getWords()`。
對於其他回應格式，這些值均為 `null` 或為空。

### `diarized_json` SDK 融通方案 {#diarized-json-workaround}

OpenAI Java SDK（截至 `4.42.0` 版本）會錯誤分類 `diarized_json` 回應，否則會將原始 JSON 酬載呈現為轉錄文字（[openai-java#802](https://github.com/openai/openai-java/issues/802)）。
Spring AI 會偵測到此情況並自動復原乾淨的文字、說話者分段和使用量。
由於 API 不會傳回 `duration`，因此該格式的持續時間仍不可用。
若要停用此融通方案，可使用 `OpenAiAudioTranscriptionOptions.Builder#diarizedJsonWorkaroundEnabled(false)` 或設定 `spring.ai.openai.audio.transcription.diarized-json-workaround-enabled=false`。

## 手動配置 {#_manual_configuration}

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立 `OpenAiAudioTranscriptionModel`：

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

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
您可以透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean，在底層 `OkHttpClient` 建立之前攔截該 Builder。
每個 Customizer 都會接收到每個 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的同一個 Builder，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身份驗證、傳播標頭、自訂記錄）；
- 替換分發器的 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 配置 Proxy、SSL、主機名稱驗證或由 Builder 公開的連線池大小設定。

當存在多個 Customizer 時，它們會依照 `@Order` / `Ordered` 的順序，在 Spring AI 本身的預設值之後套用，因此使用者程式碼具有更高優先級。

透過 `OpenAi*Model.Builder` 手動裝配模型時，也可以使用相同的 Hook：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 範例程式碼 {#_example_code}

- [OpenAiAudioTranscriptionModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/transcription/OpenAiAudioTranscriptionModelIT.java) 測試提供了一些關於如何使用該程式庫的一般範例。