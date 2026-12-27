# 멀티모달리티(Multimodality) API

> "자연스럽게 연결된 모든 것은 결합하여 가르쳐야 한다" - 요한 아모스 코메니우스(John Amos Comenius), "세계도회(Orbis Sensualium Pictus)", 1658
>

인간은 여러 형태의 데이터 입력을 동시에 활용하여 지식을 처리합니다.
우리가 학습하는 방식과 우리의 경험은 모두 멀티모달(multimodal)입니다.
우리는 시각, 청각, 텍스트 중 단 하나만을 단독으로 사용하지 않습니다.

이러한 원리와 달리, 기존 머신러닝은 단일 모달리티(single modality) 처리에 특화된 모델에 초점을 맞추는 경우가 많았습니다.
예를 들어, 텍스트 음성 변환(TTS)이나 음성 인식(STT) 작업을 위한 오디오 모델을 개발하고, 객체 감지 및 분류 작업을 위한 컴퓨터 비전 모델을 따로 개발했습니다.

그러나 새로운 멀티모달 대규모 언어 모델(Multimodal Large Language Models)의 물결이 나타나기 시작했습니다.
OpenAI의 GPT, Google의 Gemini, Anthropic의 Claude를 비롯하여 Llama, LLaVA, BakLLaVA와 같은 오픈소스 모델들이 그 예시입니다. 이러한 모델들은 텍스트, 이미지, 오디오, 비디오를 포함한 다양한 입력을 받아들이고, 이러한 입력을 종합하여 텍스트 응답을 생성할 수 있습니다.

::: info
멀티모달 대규모 언어 모델(LLM) 기능을 사용하면 모델이 이미지, 오디오, 비디오와 같은 다른 모달리티와 함께 텍스트를 처리하고 생성할 수 있습니다.
:::

## Spring AI 멀티모달리티 {#_spring_ai_multimodality}

멀티모달리티는 텍스트, 이미지, 오디오 및 기타 데이터 형식을 포함한 다양한 소스의 정보를 모델이 동시에 이해하고 처리할 수 있는 능력을 의미합니다.

Spring AI Message API는 멀티모달 LLM을 지원하는 데 필요한 모든 추상화를 제공합니다.

![The Message API](/spring-ai/spring-ai-message-api.svg)

`UserMessage`는 순서가 지정된 파트 목록으로 콘텐츠를 보유합니다. 텍스트를 위한 `TextPart` 항목과 이미지, 오디오, 비디오 및 문서를 위한 `MediaPart` 항목이 있습니다.
`getText()` 및 `getMedia()`는 이러한 파트를 조회하는 뷰(view)이며([Message Parts](./models/chat.md#message-parts) 참조), `MediaContent`는 `getMedia()`를 선언하는 인터페이스입니다.
`MimeType`은 모달리티 유형을 지정합니다.
사용하는 LLM에 따라 `Media` 데이터 필드는 `Resource` 객체 형태의 원시 미디어 콘텐츠이거나 콘텐츠를 가리키는 `URI`일 수 있습니다.

::: info
시스템 메시지(System message)는 미디어를 포함하지 않습니다.
`AssistantMessage` 역시 콘텐츠를 순서가 지정된 파트(텍스트, 추론, 도구 호출 및 미디어)로 보유하며, `getMedia()`는 해당 미디어 파트를 반환합니다.
Gemini에서 생성한 이미지와 같이 미디어를 반환하는 챗 모델은 여기에 미디어를 배치합니다.
기타 텍스트가 아닌 출력의 경우, 이미지 모델이나 텍스트 음성 변환(TTS) 모델과 같은 전용 단일 모달리티 모델을 사용하세요.
:::

예를 들어, 다음 사진(`multimodal.test.png`)을 입력으로 전달하고 LLM에 보이는 내용을 설명해 달라고 요청할 수 있습니다.

![Multimodal Test Image](/spring-ai/multimodal.test.png)

대부분의 멀티모달 LLM에 대해 Spring AI 코드는 다음과 같이 작성됩니다:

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

또는 유연한 [ChatClient](./chatclient/index.md) API를 사용할 수도 있습니다:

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

`MediaPart` 버전은 모델에 전달되어야 하는 순서대로 파트를 추가하므로 텍스트와 미디어를 교차하여 배치할 수 있습니다.
`ChatClient`의 사용자 스펙(user spec)에는 `part(…)` 메서드가 없으므로 `messages(…)`를 통해 메시지를 전달해야 합니다.

각 버전은 다음과 같은 응답을 생성합니다:

> 이 이미지는 심플한 디자인의 과일 바구니를 보여줍니다.
> 바구니는 곡선 와이어 테두리로 된 금속 재질로 만들어져 개방형 구조를 이루고 있어, 모든 각도에서 과일을 볼 수 있습니다.
> 바구니 안에는 빨간 사과로 보이는 것 위에 노란 바나나 두 개가 놓여 있습니다.
> 바나나 껍질에 갈색 반점이 있는 것으로 보아 약간 과숙된 상태입니다.
> 바구니 상단에는 운반용 손잡이 역할을 하는 것으로 보이는 금속 링이 달려 있습니다.
> 바구니는 평평한 표면 위에 놓여 있으며, 내부의 과일이 잘 보이도록 중립적인 색상의 배경이 적용되어 있습니다.
>

Spring AI는 다음 챗 모델에 대한 멀티모달 지원을 제공합니다:

- [Anthropic Claude](./integrations/models/anthropic/chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./integrations/models/bedrock/converse.md#_multimodal)
- [Mistral AI (예: Mistral Pixtral 모델)](./integrations/models/mistral-ai/chat.md#_multimodal)
- [Ollama (예: LLaVA, BakLLaVA, Llama 모델)](./integrations/models/ollama/chat.md#_multimodal)
- [OpenAI (예: GPT 모델)](./integrations/models/openai/chat.md#_multimodal)
- [Google Gemini](./integrations/models/google-genai/chat.md#_multimodal)
- [Quixotic AI Jinfer (예: Gemma 4, LFM2.5-VL, LFM3-Omni, Qwen 3.5 모델)](./integrations/models/jinfer/chat.md#_multimodal)