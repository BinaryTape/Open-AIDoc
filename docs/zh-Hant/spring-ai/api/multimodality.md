# 多模態 API

> 「凡本質上相互關聯的事物，皆應結合起來教授」——約翰·阿摩司·夸美紐斯（John Amos Comenius），《世界圖繪》（"Orbis Sensualium Pictus"），1658 年
>

人類能夠同時跨多種資料輸入模式來處理知識。
我們學習的方式與生活經驗全都是多模態的。
我們擁有的不僅僅是視覺、不僅僅是聽覺，也不僅僅是文字。

與這些原則相反的是，過去機器學習往往專注於量身打造以處理單一模態的專用模型。
例如，我們為文字轉語音或語音轉文字等任務開發音訊模型，並為物件偵測與分類等任務開發電腦視覺模型。

然而，新一代的多模態大型語言模型已開始嶄露頭角。
例如 OpenAI 的 GPT、Google 的 Gemini、Anthropic 的 Claude，以及開源的 Llama、LLaVA 和 BakLLaVA，它們都能夠接收包括文字、影像、音訊和視訊等多種輸入，並透過整合這些輸入來產生文字回應。

::: info
多模態大型語言模型（LLM）的功能讓模型能夠結合影像、音訊或視訊等其他模態來處理與產生文字。
:::

## Spring AI 多模態 {#_spring_ai_multimodality}

多模態是指模型能夠同時理解並處理來自各種來源資訊的能力，包括文字、影像、音訊和其他資料格式。

Spring AI 的 Message API 提供了支援多模態 LLM 所需的所有抽象概念。

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

UserMessage 的 `content` 欄位主要用於文字輸入，而選填的 `media` 欄位則允許新增一個或多個不同模態的額外內容，例如影像、音訊和視訊。
`MimeType` 指定了模態類型。
視所使用的 LLM 而定，`Media` 資料欄位可以是作為 `Resource` 物件的原始媒體內容，或是指向該內容的 `URI`。

::: info
媒體欄位目前僅適用於使用者輸入訊息（例如 `UserMessage`）。它對系統訊息沒有意義。包含 LLM 回應的 `AssistantMessage` 僅提供文字內容。若要產生非文字的媒體輸出，你應該使用專用的單一模態模型。*
:::

例如，我們可以將以下圖片（`multimodal.test.png`）作為輸入，並要求 LLM 解釋它所看到的內容。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

對於大多數多模態 LLM，Spring AI 的程式碼看起來會像這樣：

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see in this picture?") // content
    .media(new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource)) // media
    .build();

ChatResponse response = chatModel.call(new Prompt(this.userMessage));
```

或者使用流暢的 [ChatClient](./chatclient.md) API：

```java
String response = ChatClient.create(chatModel).prompt()
		.user(u -> u.text("Explain what do you see on this picture?")
				    .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
		.call()
		.content();
```

並產生如下的回應：

> 這是一張設計簡約的水果籃圖片。水果籃由金屬製成，具有彎曲的金屬絲邊緣，形成了開放式結構，讓水果可以從各個角度被看見。籃子內部有兩根黃色香蕉放在看似紅蘋果的水果上方。香蕉表面有褐色斑點，顯示稍微過熟。籃子頂部有一個金屬環，可能是用作提手以便搬運。籃子放置在平坦的表面上，背景顏色呈中性色調，讓人能夠清晰地看清裡面的水果。
>

Spring AI 為以下聊天模型提供多模態支援：

- [Anthropic Claude](./chat/anthropic-chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./chat/bedrock-converse.md#_multimodal)
- [Mistral AI (例如 Mistral Pixtral 模型)](./chat/mistralai-chat.md#_multimodal)
- [Ollama (例如 LLaVA、BakLLaVA、Llama 模型)](./chat/ollama-chat.md#_multimodal)
- [OpenAI (例如 GPT 模型)](./chat/openai-chat.md#_multimodal)
- [Google Gemini](./chat/google-genai-chat.md#_multimodal)
- [Qxotic jinfer (例如 Gemma 4、LFM2.5-VL、Qwen 3.5 模型)](./chat/jinfer-chat.md#_multimodal)