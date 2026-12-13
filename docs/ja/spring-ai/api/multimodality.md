# マルチモダリティ API (Multimodality API)

> 「自然に結びついているものはすべて、組み合わせて教えられるべきである」 - ジョン・エイモス・コメニウス、『世界図絵』 (Orbis Sensualium Pictus)、1658年
>

人間は、複数のモードのデータ入力を同時に横断しながら知識を処理します。
私たちが学ぶ方法も、私たちの経験も、すべてマルチモーダルです。
私たちは視覚だけ、音声だけ、あるいはテキストだけで生きているわけではありません。

こうした原則とは対照的に、従来の機械学習（Machine Learning）は単一のモダリティを処理することに特化した専用モデルに焦点を当てることが多くありました。
例えば、テキスト読み上げ（TTS）や音声認識（STT）のようなタスクのための音声モデルや、物体検出や分類といったタスクのためのコンピュータビジョンモデルを開発してきました。

しかし、マルチモーダルな大規模言語モデル（LLM）の新たな潮流が生まれ始めています。
例えば、OpenAI の GPT、Google の Gemini、Anthropic の Claude、そしてオープンソースで提供されている Llama、LLaVA、BakLLaVA などは、テキスト、画像、音声、動画を含む複数の入力を受け取り、これらを統合してテキストの応答を生成できます。

::: info
マルチモーダル大規模言語モデル（LLM）の機能により、モデルはテキストを画像、音声、動画などの他のモダリティと連携させて処理および生成できるようになります。
:::

## Spring AI のマルチモダリティ {#_spring_ai_multimodality}

マルチモダリティとは、テキスト、画像、音声、その他のデータ形式を含むさまざまなソースからの情報を、モデルが同時に理解・処理する能力を指します。

Spring AI の Message API は、マルチモーダル LLM をサポートするために必要なすべての抽象化を提供します。

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

UserMessage の `content` フィールドは主にテキスト入力に使用され、オプションの `media` フィールドを使用すると、画像、音声、動画などの異なるモダリティの追加コンテンツを1つ以上追加できます。
`MimeType` はモダリティのタイプを指定します。
使用する LLM に応じて、`Media` のデータフィールドには `Resource` オブジェクトとしての未加工のメディアコンテンツ、またはコンテンツへの `URI` のいずれかを指定できます。

::: info
メディアフィールドは現在、ユーザー入力メッセージ（例: `UserMessage`）にのみ適用可能です。システムメッセージには意味を持ちません。LLM の応答を含む `AssistantMessage` は、テキストコンテンツのみを提供します。テキスト以外のメディア出力を生成するには、専用の単一モダリティモデルのいずれかを利用する必要があります。*
:::

例えば、以下の画像（`multimodal.test.png`）を入力として受け取り、何が見えるかを LLM に説明させることができます。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

多くのマルチモーダル LLM では、Spring AI のコードは次のようになります。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see in this picture?") // content
    .media(new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource)) // media
    .build();

ChatResponse response = chatModel.call(new Prompt(this.userMessage));
```

または、流れるような [ChatClient](./chatclient.md) API を使用することもできます。

```java
String response = ChatClient.create(chatModel).prompt()
		.user(u -> u.text("Explain what do you see on this picture?")
				    .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
		.call()
		.content();
```

これにより、次のような応答が生成されます。

> This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear view of the fruit inside.
>

Spring AI は、以下のチャットモデルに対してマルチモーダルサポートを提供しています。

- [Anthropic Claude](./chat/anthropic-chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./chat/bedrock-converse.md#_multimodal)
- [Mistral AI (例: Mistral Pixtral モデル)](./chat/mistralai-chat.md#_multimodal)
- [Ollama (例: LLaVA、BakLLaVA、Llama モデル)](./chat/ollama-chat.md#_multimodal)
- [OpenAI (例: GPT モデル)](./chat/openai-chat.md#_multimodal)
- [Google Gemini](./chat/google-genai-chat.md#_multimodal)
- [Qxotic jinfer (例: Gemma 4、LFM2.5-VL、Qwen 3.5 モデル)](./chat/jinfer-chat.md#_multimodal)