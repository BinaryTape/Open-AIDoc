# 多模态 API

> “所有自然联系的事物都应当结合起来教授” —— 约翰·阿摩司·夸美纽斯（John Amos Comenius），《世界图解》（"Orbis Sensualium Pictus"），1658 年
>

人类能够跨越多种数据输入模式同时处理知识。
我们的学习方式、我们的体验都是多模态的。
我们所接触的不仅有视觉，还有听觉和文本。

与这些原则相反，机器学习（Machine Learning）过去往往侧重于专为处理单一模态而设计的专用模型。
例如，我们为文本转语音或语音转文本等任务开发了音频模型，为目标检测和分类等任务开发了计算机视觉模型。

然而，新一轮的多模态大型语言模型（multimodal large language models）开始崭露头角。
例如 OpenAI 的 GPT、Google 的 Gemini、Anthropic 的 Claude，以及开源提供的 Llama、LLaVA 和 BakLLaVA，它们能够接收包括文本、图像、音频和视频在内的多种输入，并通过整合这些输入来生成文本响应。

::: info
多模态大型语言模型 (LLM) 功能使模型能够结合图像、音频或视频等其他模态来处理和生成文本。
:::

## Spring AI 多模态 {#_spring_ai_multimodality}

多模态是指模型同时理解和处理来自各种来源（包括文本、图像、音频和其他数据格式）信息的能力。

Spring AI 的 Message API 提供了支持多模态 LLM 所需的所有抽象。

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

UserMessage 的 `content` 字段主要用于文本输入，而可选的 `media` 字段允许添加一个或多个不同模态的附加内容，例如图像、音频和视频。
`MimeType` 指定模态类型。
根据所使用的 LLM，`Media` 数据字段既可以是作为 `Resource` 对象的原始媒体内容，也可以是指向该内容的 `URI`。

::: info
`media` 字段当前仅适用于用户输入消息（例如 `UserMessage`）。它对系统消息没有意义。包含 LLM 响应的 `AssistantMessage` 仅提供文本内容。若要生成非文本媒体输出，应使用专用的单一模态模型。*
:::

例如，我们可以将以下图片（`multimodal.test.png`）作为输入，并要求 LLM 解释它看到了什么。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

对于大多数多模态 LLM，Spring AI 代码大致如下所示：

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see in this picture?") // content
    .media(new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource)) // media
    .build();

ChatResponse response = chatModel.call(new Prompt(this.userMessage));
```

或使用流畅的 [ChatClient](./chatclient.md) API：

```java
String response = ChatClient.create(chatModel).prompt()
		.user(u -> u.text("Explain what do you see on this picture?")
				    .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
		.call()
		.content();
```

并生成如下响应：

> 这是一个设计简约的水果果盘图片。果盘采用金属材质制成，具有弯曲的金属丝边框，构成了开放式结构，可以从各个角度看到里面的水果。果盘内部有两根黄色的香蕉，放在一个看起来是红色的苹果上面。香蕉表皮带有褐色斑点，表明已经略微熟透。果盘顶部有一个金属环，可能是用作手提把手。果盘放置在平坦的表面上，背景为中性色调，能够清晰地展示里面的水果。
>

Spring AI 为以下聊天模型提供多模态支持：

- [Anthropic Claude](./chat/anthropic-chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./chat/bedrock-converse.md#_multimodal)
- [Mistral AI (例如 Mistral Pixtral 模型)](./chat/mistralai-chat.md#_multimodal)
- [Ollama (例如 LLaVA、BakLLaVA、Llama 模型)](./chat/ollama-chat.md#_multimodal)
- [OpenAI (例如 GPT 模型)](./chat/openai-chat.md#_multimodal)
- [Google Gemini](./chat/google-genai-chat.md#_multimodal)
- [Qxotic jinfer (例如 Gemma 4、LFM2.5-VL、Qwen 3.5 模型)](./chat/jinfer-chat.md#_multimodal)