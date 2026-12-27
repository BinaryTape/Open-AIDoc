# マルチモダリティ API

> "All things that are naturally connected ought to be taught in combination"（自然に結びついているすべてのものは、組み合わせて教えられるべきである） - ヨハン・アモス・コメニウス、『世界図絵』 (Orbis Sensualium Pictus), 1658年
>

人間は、複数のデータ入力モードを同時に横断して知識を処理します。
私たちが学ぶ方法も、私たちの経験も、すべてがマルチモーダル（複合的）です。
視覚だけ、音声だけ、テキストだけということはありません。

こうした原則とは対照的に、機械学習は従来、単一のモダリティを処理することに特化した専用モデルに焦点を当てることが多くありました。
例えば、Text-to-Speech（音声合成）やSpeech-to-Text（音声認識）のようなタスク向けの音声モデルや、物体検出や分類のようなタスク向けのコンピュータビジョンモデルを開発してきました。

しかし、マルチモーダルな大規模言語モデル（LLM）の新たな波が現れ始めています。
例えば、OpenAIのGPT、GoogleのGemini、AnthropicのClaude、そしてオープンソースとして提供されているLlama、LLaVA、BakLLaVAなどは、テキスト、画像、音声、動画を含む複数の入力を受け付け、これらを統合してテキスト応答を生成できます。

::: info
マルチモーダル大規模言語モデル（LLM）機能により、モデルは画像、音声、動画などの他のモダリティと連携してテキストを処理および生成できるようになります。
:::

## Spring AI におけるマルチモダリティ {#_spring_ai_multimodality}

マルチモダリティとは、テキスト、画像、音声、その他のデータフォーマットを含む様々なソースからの情報を同時に理解し、処理するモデルの能力を指します。

Spring AIのMessage APIは、マルチモーダルLLMをサポートするために必要なすべての抽象化を提供します。

![The Message API](/spring-ai/spring-ai-message-api.svg)

`UserMessage` は、そのコンテンツをパーツの順序付きリストとして保持します。テキスト用の `TextPart` エントリと、画像、音声、動画、ドキュメント用の `MediaPart` エントリです。
`getText()` と `getMedia()` はこれらのパーツに対するビューであり（[Message Parts](./models/chat.md#message-parts) を参照）、`MediaContent` は `getMedia()` を宣言するインターフェースです。
`MimeType` はモダリティのタイプを指定します。
使用するLLMに応じて、`Media` のデータフィールドには、`Resource` オブジェクトとしての未加工のメディアコンテンツか、コンテンツへの `URI` のいずれかを指定できます。

::: info
システムメッセージはメディアを保持しません。
`AssistantMessage` も同様にコンテンツを順序付きパーツ（テキスト、推論、ツール呼び出し、メディア）として保持し、`getMedia()` はそのメディアパーツを返します。
Geminiによって生成された画像のように、メディアを返すチャットモデルは、そのメディアをここに配置します。
その他の非テキスト出力については、画像モデルやText-to-Speechモデルなど、専用の単一モダリティモデルのいずれかを使用してください。
:::

例えば、次の画像（`multimodal.test.png`）を入力として受け取り、何が見えるかを説明するようLLMに求めることができます。

![Multimodal Test Image](/spring-ai/multimodal.test.png)

ほとんどのマルチモーダルLLMでは、Spring AIのコードは次のようになります。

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

または、流れるような [ChatClient](./chatclient/index.md) APIを使用する場合：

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

`MediaPart` バージョンでは、モデルに到達すべき順序でパーツが追加されるため、テキストとメディアを交互に配置できます。
`ChatClient` のユーザー仕様には `part(…)` メソッドがないため、`messages(…)` でメッセージを渡します。

どちらのバージョンでも、次のようなレスポンスが生成されます。

> これはシンプルなデザインのフルーツボウルの画像です。
> ボウルは金属製で、ワイヤーの縁が湾曲したオープン構造になっており、あらゆる角度からフルーツが見えるようになっています。
> ボウルの中には、赤いリンゴと思われるものの上に黄色いバナナが2本置かれています。
> バナナの皮には茶色の斑点があり、少し熟しすぎていることがわかります。
> ボウルの上部には金属製のリングがあり、持ち運び用の取っ手として機能していると考えられます。
> ボウルは平らな場所に置かれており、無彩色の背景によって中のフルーツがはっきりと見えます。
>

Spring AIは、以下のチャットモデルに対するマルチモーダルサポートを提供しています。

- [Anthropic Claude](./integrations/models/anthropic/chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./integrations/models/bedrock/converse.md#_multimodal)
- [Mistral AI (e.g. Mistral Pixtral models)](./integrations/models/mistral-ai/chat.md#_multimodal)
- [Ollama (e.g. LLaVA, BakLLaVA, Llama models)](./integrations/models/ollama/chat.md#_multimodal)
- [OpenAI (e.g. GPT models)](./integrations/models/openai/chat.md#_multimodal)
- [Google Gemini](./integrations/models/google-genai/chat.md#_multimodal)
- [Quixotic AI Jinfer (e.g. Gemma 4, LFM2.5-VL, LFM3-Omni, Qwen 3.5 models)](./integrations/models/jinfer/chat.md#_multimodal)