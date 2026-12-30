# 多模態 API

> 「凡自然相連之事物，皆應結合教授」— 約翰·阿摩司·康米紐斯（John Amos Comenius），《世界圖繪》（Orbis Sensualium Pictus），1658 年
>

人類同時透過多種資料輸入模態來處理知識。
我們的學習方式與經驗全都是多模態的。
我們擁有的不僅僅是視覺、聽覺或文字。

與這些原則相反，機器學習過去通常專注於專為處理單一模態而量身打造的專用模型。
例如，我們開發了用於文字轉語音或語音轉文字等任務的音訊模型，以及用於物件偵測與分類等任務的電腦視覺模型。

然而，新一波的多模態大型語言模型已開始湧現。
例如 OpenAI 的 GPT、Google 的 Gemini、Anthropic 的 Claude，以及開源的 Llama、LLaVA 和 BakLLaVA，都能夠接收多種輸入（包括文字、圖片、音訊與視訊），並透過整合這些輸入來產生文字回應。

::: info
多模態大型語言模型（LLM）的功能使模型能夠結合圖片、音訊或視訊等其他模態來處理並產生文字。
:::

## Spring AI 多模態 {#_spring_ai_multimodality}

多模態是指模型同時理解並處理來自各種來源資訊的能力，這些來源包括文字、圖片、音訊和其他資料格式。

Spring AI Message API 提供了支援多模態 LLM 所需的所有抽象。

![Message API](/spring-ai/spring-ai-message-api.svg)

`UserMessage` 將其內容儲存為有序的部件（parts）清單：用於文字的 `TextPart` 項目，以及用於圖片、音訊、視訊和文件的 `MediaPart` 項目。
`getText()` 與 `getMedia()` 是對這些部件的檢視（請參閱 [Message Parts](./models/chat.md#message-parts)），而 `MediaContent` 則是宣告 `getMedia()` 的介面。
`MimeType` 指定模態類型。
根據所使用的 LLM，`Media` 資料欄位可以是作為 `Resource` 物件的原始媒體內容，或是指向該內容的 `URI`。

::: info
系統訊息不包含媒體。
`AssistantMessage` 同樣將其內容儲存為有序部件（文字、推理、工具呼叫和媒體），而 `getMedia()` 會傳回其媒體部件。
傳回媒體的聊天模型（例如由 Gemini 產生的圖片）會將其放在該處。
對於其他非文字輸出，請使用專用的單一模態模型，例如圖片或文字轉語音模型。
:::

例如，我們可以將以下圖片（`multimodal.test.png`）作為輸入，並要求 LLM 解釋它所看到的內容。

![多模態測試圖片](/spring-ai/multimodal.test.png)

對於大多數多模態 LLM，Spring AI 程式碼會類似如下：

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see in this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see in this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage));
```

:::

或是使用流暢的 [ChatClient](./chatclient/index.md) API：

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
String response = ChatClient.create(chatModel).prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

:::

`MediaPart` 版本會依照部件傳送給模型的順序進行新增，因此文字和媒體可以交錯放置。
`ChatClient` 的 user 規格上沒有 `part(…)` 方法，因此請改用 `messages(…)` 傳遞訊息。

每個版本都會產生類似以下的回應：

> 這是一張設計簡約的水果籃圖片。
> 籃子由金屬製成，帶有彎曲的鐵線邊緣，構成開放式結構，讓裡面的水果從各個角度都清晰可見。
> 籃子裡有兩根黃色香蕉放在一顆看似紅蘋果的水果上方。
> 香蕉表皮有褐色斑點，顯示已經稍微過熟。
> 籃子頂部有一個金屬環，可能是用作手提的手把。
> 籃子放置在平坦表面上，中性色調的背景讓人能清楚看見裡面的水果。
>

Spring AI 為以下聊天模型提供多模態支援：

- [Anthropic Claude](./integrations/models/anthropic/chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./integrations/models/bedrock/converse.md#_multimodal)
- [Mistral AI（例如 Mistral Pixtral 模型）](./integrations/models/mistral-ai/chat.md#_multimodal)
- [Ollama（例如 LLaVA、BakLLaVA、Llama 模型）](./integrations/models/ollama/chat.md#_multimodal)
- [OpenAI（例如 GPT 模型）](./integrations/models/openai/chat.md#_multimodal)
- [Google Gemini](./integrations/models/google-genai/chat.md#_multimodal)
- [Quixotic AI Jinfer（例如 Gemma 4、LFM2.5-VL、LFM3-Omni、Qwen 3.5 模型）](./integrations/models/jinfer/chat.md#_multimodal)