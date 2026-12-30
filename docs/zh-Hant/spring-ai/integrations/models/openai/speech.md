# OpenAI 文字轉語音 (TTS)

## 簡介 {#_introduction}

Audio API 提供以 OpenAI 的 TTS（文字轉語音）模型為基礎的語音端點，讓使用者能夠：

- 朗讀部落格文章內容。
- 產生多種語言的語音音訊。
- 透過串流提供即時音訊輸出。

::: info
Spring AI 針對所有 OpenAI 模型均使用官方的 `openai-java` SDK。
如果您是從使用 Spring AI OpenAI 用戶端的舊版本升級，請參閱 [OpenAI Java SDK 轉換指南](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如有任何問題，請至 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 回報。
:::

## 先決條件 {#_prerequisites}

1. 建立 OpenAI 帳號並取得 API 金鑰。
   您可以在 [OpenAI 註冊頁面](https://platform.openai.com/signup) 註冊，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys) 產生 API 金鑰。
2. 將 `spring-ai-openai` 相依性新增至專案的組建檔案中。
   如需詳細資訊，請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節。

## 自動配置 {#_auto_configuration}

Spring AI 為 OpenAI 文字轉語音用戶端提供 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的組建檔案中。
:::

## 語音屬性 {#_speech_properties}

### 連線屬性 {#_connection_properties}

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

連線的 URL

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

可選設定，指定 API 請求所使用的組織。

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

60 秒

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI 用戶端重試的最大次數。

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

要新增至 OpenAI 用戶端請求的自訂 HTTP 標頭。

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

是否為底層 OkHttp 用戶端啟用連線集區指標。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
對於屬於多個組織的使用者（或透過其舊版使用者 API 金鑰存取專案的使用者），您可以選擇指定用於 API 請求的組織和專案。
來自這些 API 請求的使用量將計入指定組織和專案的使用量。
:::

### 配置屬性 {#_configuration_properties}

::: info
音訊語音自動配置的啟用與停用，目前已改為透過前綴為 `spring.ai.model.audio.speech` 的頂層屬性來設定。

若要啟用：spring.ai.model.audio.speech=openai（預設啟用）

若要停用：spring.ai.model.audio.speech=none（或任何不符合 openai 的值）

此變更是為了支援多模型的配置。
:::

前綴 `spring.ai.openai.audio.speech` 用作可讓您配置 OpenAI 文字轉語音用戶端的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 啟用音訊語音模型 | openai |
| spring.ai.openai.audio.speech.base-url | 連線的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | API 金鑰 | - |
| spring.ai.openai.audio.speech.organization-id | 可選設定，指定 API 請求所使用的組織。 | - |
| spring.ai.openai.audio.speech.model | 用於產生音訊的模型 ID。可用模型：`gpt-4o-mini-tts`（預設，針對速度和成本進行最佳化）、`gpt-4o-tts`（較高品質）、`tts-1`（舊版，針對速度進行最佳化）或 `tts-1-hd`（舊版，針對品質進行最佳化）。 | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 用於語音合成的聲音。針對 OpenAI 的 TTS API，為所選模型可用的聲音之一：alloy、echo、fable、onyx、nova 和 shimmer。 | alloy |
| spring.ai.openai.audio.speech.response-format | 音訊輸出的格式。支援的格式有 mp3、opus、aac、flac、wav 和 pcm。 | mp3 |
| spring.ai.openai.audio.speech.speed | 語音合成的速度。可接受範圍為 0.25（最慢）到 4.0（最快）。 | 1.0 |
| spring.ai.openai.audio.speech.instructions | 語音表達的控制指示（例如語氣、語速）。僅受 `gpt-4o-mini-tts` 等模型支援；`tts-1` 和 `tts-1-hd` 會忽略此項。 | - |

::: info
您可以覆寫通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 屬性。
若有設定 `spring.ai.openai.audio.speech.base-url`、`spring.ai.openai.audio.speech.api-key` 與 `spring.ai.openai.audio.speech.organization-id` 屬性，其優先權將高於通用屬性。
當您想針對不同的模型和不同的模型端點使用不同的 OpenAI 帳號時，這項設定非常實用。
:::

::: tip
所有以 `spring.ai.openai.audio.speech` 為前綴的屬性均可在執行階段進行覆寫。
:::

## 執行階段選項 {#speech-options}

`OpenAiAudioSpeechOptions` 類別提供了在發出文字轉語音請求時所使用的選項。
啟動時會使用由 `spring.ai.openai.audio.speech` 指定的選項，但您可以在執行階段覆寫這些選項。

`OpenAiAudioSpeechOptions` 類別實作了 `TextToSpeechOptions` 介面，同時提供可移植性配置以及 OpenAI 專屬的配置選項。

例如：

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .speed(1.0)
    .instructions("Friendly; warm tone; natural pauses")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);
```

## 手動配置 {#_manual_configuration}

將 `spring-ai-openai` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或是新增至 Gradle `build.gradle` 組建檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的組建檔案中。
:::

接著，建立 `OpenAiAudioSpeechModel`：

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .speed(1.0)
    .model("gpt-4o-mini-tts")
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// 存取中繼資料 (速率限制資訊)
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## 串流即時音訊 {#_streaming_real_time_audio}

Speech API 支援使用分塊傳輸編碼 (chunk transfer encoding) 進行即時音訊串流。
這意味著音訊在完整檔案產生完成並可用之前，就能夠開始播放。

`OpenAiAudioSpeechModel` 實作了 `StreamingTextToSpeechModel` 介面，同時提供標準與串流功能。

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .model("gpt-4o-mini-tts")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 您也可以直接串流原始音訊位元組
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

串流中的每個元素最多攜帶 8 KB 的音訊，這是 `OpenAiAudioSpeechModel` 從底層 HTTP 回應中提取位元組時使用的內部讀取緩衝區大小；分塊可能小於此值，具體取決於每次讀取時從 OpenAI 接收到的資料量。

::: tip
如果您需要將此串流傳遞給僅接受阻塞式 `java.io.InputStream` 的 API，請參閱[將串流作為阻塞式 InputStream 使用](../../../models/audio/speech.md#streaming-consume-inputstream)以獲取重要實務做法與經過測試的參考實作。
:::

每個開啟的串流在其整個回應持續時間內都會固定佔用一個執行緒，因此 `OpenAiAudioSpeechModel` 會在專屬的 bounded-elastic 排程器上執行串流，而非 Reactor 共用的 `Schedulers.boundedElastic()`，以避免繁重的語音串流負載使應用程式其他地方無關的阻塞式工作產生資源匱乏。
您可以使用 `OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)` 進行覆寫，以便跨組件共用排程器，或針對預期的並行串流負載調整集區大小。

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 建立的自訂 OkHttp 用戶端來配置其 HTTP 傳輸。
您可以在建立底層 `OkHttpClient` 之前，透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` bean 來攔截該建構器。
每個自訂器都會接收所有 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同建構器，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身份驗證、傳播標頭、自訂記錄）；
- 替換分派器 `ExecutorService`（例如，透過虛擬執行緒路由非同步 I/O）；
- 配置 Proxy、SSL、主機名稱驗證，或是建構器所公開的連線集區大小。

當存在多個自訂器時，它們會按照 `@Order` / `Ordered` 的順序套用，且執行於 Spring AI 自身的預設值之後，因此使用者程式碼的設定具有優先權。

透過 `OpenAi*Model.Builder` 手動組裝模型時，也可以使用相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 範例程式碼 {#_example_code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) 測試提供了一些關於如何使用此程式庫的通用範例。