# 多模态 API

> “凡本质上相互联系的事物，都应当结合起来教授” —— 约翰·阿摩司·夸美纽斯，《世界图解》，1658年
>

人类处理知识时，会同时跨多种数据输入模态进行。
我们的学习方式与自身经历都是多模态的。
我们所拥有的绝不仅仅是单一的视觉、单一的听觉或单一的文本。

与这些原则相反，机器学习以往通常专注于为处理单一模态量身定制的专用模型。
例如，我们针对文本转语音或语音转文本等任务开发了音频模型，并针对目标检测和分类等任务开发了计算机视觉模型。

然而，新一轮多模态大型语言模型开始崭露头角。
例如 OpenAI 的 GPT、Google 的 Gemini、Anthropic 的 Claude，以及开源产品 Llama、LLaVA 和 BakLLaVA，它们能够接收包括文本、图像、音频和视频在内的多种输入，并通过整合这些输入生成文本响应。

::: info
多模态大型语言模型 (LLM) 功能使模型能够结合图像、音频或视频等其他模态来处理和生成文本。
:::

## Spring AI 多模态 {#_spring_ai_multimodality}

多模态是指模型同时理解和处理来自不同来源信息的能力，这些来源包括文本、图像、音频以及其他数据格式。

Spring AI 的 Message API 提供了支持多模态 LLM 所需的所有抽象。

![The Message API](/spring-ai/spring-ai-message-api.svg)

`UserMessage` 将其内容保存为有序的部件 (part) 列表：用于文本的 `TextPart` 条目，以及用于图像、音频、视频和文档的 `MediaPart` 条目。
`getText()` 和 `getMedia()` 是这些部件的视图（参见[消息部件](./models/chat.md#message-parts)），而 `MediaContent` 是声明了 `getMedia()` 的接口。
`MimeType` 指定模态类型。
根据所使用的 LLM，`Media` 数据字段既可以是作为 `Resource` 对象的原始媒体内容，也可以是指向内容的 `URI`。

::: info
系统消息不包含媒体。
`AssistantMessage` 同样将其内容保存为有序部件（文本、推理、工具调用和媒体），且 `getMedia()` 会返回其媒体部件。
返回媒体的聊天模型（例如 Gemini 生成的图像）会将其存放在此处。
对于其他非文本输出，请使用专用的单模态模型之一，例如图像或文本转语音模型。
:::

例如，我们可以将以下图片（`multimodal.test.png`）作为输入，并让 LLM 解释它看到了什么。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

对于大多数多模态 LLM，Spring AI 代码大致如下所示：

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

或者使用流式风格的 [ChatClient](./chatclient/index.md) API：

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

`MediaPart` 版本按部件送达模型的顺序添加各部分，因此文本和媒体可以相互交错。
`ChatClient` 的 user 规范中没有 `part(…)` 方法，因此请通过 `messages(…)` 传递消息。

每个版本都会产生类似于以下内容的响应：

> 这是一张设计简约的水果果盘图片。
> 果盘由金属制成，带有弯曲的金属丝边缘，形成开放式结构，可以从各个角度看到其中的水果。
> 果盘内有两根黄色的香蕉，放在看似红苹果的上方。
> 从香蕉皮上的褐色斑点可以看出，香蕉有些偏熟。
> 果盘顶部有一个金属环，可能是用作手提的把手。
> 果盘放置在一个平坦的表面上，背景为中性色调，使内部的水果清晰可见。
>

Spring AI 为以下聊天模型提供多模态支持：

- [Anthropic Claude](./integrations/models/anthropic/chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./integrations/models/bedrock/converse.md#_multimodal)
- [Mistral AI (例如 Mistral Pixtral 模型)](./integrations/models/mistral-ai/chat.md#_multimodal)
- [Ollama (例如 LLaVA、BakLLaVA、Llama 模型)](./integrations/models/ollama/chat.md#_multimodal)
- [OpenAI (例如 GPT 模型)](./integrations/models/openai/chat.md#_multimodal)
- [Google Gemini](./integrations/models/google-genai/chat.md#_multimodal)
- [Quixotic AI Jinfer (例如 Gemma 4、LFM2.5-VL、LFM3-Omni、Qwen 3.5 模型)](./integrations/models/jinfer/chat.md#_multimodal)