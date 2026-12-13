# Multimodality API

> "자연스럽게 연결되어 있는 모든 것은 함께 가르쳐야 한다" - 요한 아모스 코메니우스(John Amos Comenius), "세계도회(Orbis Sensualium Pictus)", 1658
>

인간은 여러 형태의 데이터 입력을 동시에 받아들여 지식을 처리합니다.
우리가 학습하는 방식과 우리의 경험은 모두 멀티모달(multimodal)입니다.
우리는 시각, 청각, 텍스트 중 어느 하나만 단독으로 사용하지 않습니다.

이러한 원리와 달리, 머신러닝은 단일 모달리티(single modality)를 처리하도록 맞춤화된 전문 모델에 집중되는 경우가 많았습니다.
예를 들어, 텍스트 음성 변환(TTS)이나 음성 텍스트 변환(STT)과 같은 작업에는 오디오 모델을, 객체 탐지 및 분류와 같은 작업에는 컴퓨터 비전 모델을 개발해 왔습니다.

하지만 새로운 멀티모달 대규모 언어 모델(Multimodal Large Language Models)의 물결이 나타나기 시작했습니다.
OpenAI의 GPT, Google의 Gemini, Anthropic의 Claude를 비롯하여 Llama, LLaVA, BakLLaVA와 같은 오픈 소스 모델이 대표적인 예로, 이들은 텍스트, 이미지, 오디오, 비디오를 포함한 다양한 입력을 받아들이고 이를 통합하여 텍스트 응답을 생성할 수 있습니다.

::: info
멀티모달 대규모 언어 모델(LLM) 기능을 사용하면 모델이 이미지, 오디오 또는 비디오와 같은 다른 모달리티와 결합하여 텍스트를 처리하고 생성할 수 있습니다.
:::

## Spring AI Multimodality {#_spring_ai_multimodality}

멀티모달리티(Multimodality)는 텍스트, 이미지, 오디오 및 기타 데이터 형식을 포함한 다양한 소스의 정보를 동시에 이해하고 처리하는 모델의 능력을 의미합니다.

Spring AI Message API는 멀티모달 LLM을 지원하는 데 필요한 모든 추상화를 제공합니다.

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

UserMessage의 `content` 필드는 주로 텍스트 입력에 사용되며, 선택적 필드인 `media`를 사용하면 이미지, 오디오, 비디오와 같은 서로 다른 모달리티의 콘텐츠를 하나 이상 추가할 수 있습니다.
`MimeType`은 모달리티 유형을 지정합니다.
사용하는 LLM에 따라 `Media` 데이터 필드는 `Resource` 객체 형태의 원시 미디어 콘텐츠이거나 콘텐츠를 가리키는 `URI`일 수 있습니다.

::: info
media 필드는 현재 사용자 입력 메시지(예: `UserMessage`)에만 적용할 수 있습니다. 시스템 메시지에는 의미가 없습니다. LLM 응답을 포함하는 `AssistantMessage`는 텍스트 콘텐츠만 제공합니다. 텍스트가 아닌 미디어 출력을 생성하려면 전용 단일 모달리티 모델 중 하나를 활용해야 합니다.
:::

예를 들어, 다음 그림(`multimodal.test.png`)을 입력으로 받아 LLM에게 무엇이 보이는지 설명해 달라고 요청할 수 있습니다.

![Multimodal Test Image](/spring-ai/multimodal.test.png)

대부분의 멀티모달 LLM에 대해 Spring AI 코드는 다음과 같은 형태가 됩니다.

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see in this picture?") // content
    .media(new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource)) // media
    .build();

ChatResponse response = chatModel.call(new Prompt(this.userMessage));
```

또는 플루언트(fluent) 방식의 [ChatClient](./chatclient.md) API를 사용할 수도 있습니다.

```java
String response = ChatClient.create(chatModel).prompt()
		.user(u -> u.text("Explain what do you see on this picture?")
				    .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
		.call()
		.content();
```

그러면 다음과 같은 응답이 생성됩니다.

> 심플한 디자인의 과일 그릇 이미지입니다. 이 그릇은 구부러진 와이어 가장자리가 있는 금속으로 만들어져 있어 구조가 개방되어 있으므로 모든 각도에서 과일을 볼 수 있습니다. 그릇 안에는 빨간 사과로 보이는 것 위에 노란 바나나 두 개가 놓여 있습니다. 바나나 껍질에 있는 갈색 반점으로 보아 약간 과숙된 상태입니다. 그릇 상단에는 금속 고리가 있어 들고 다닐 수 있는 손잡이 역할을 하는 것으로 보입니다. 그릇은 평평한 표면에 놓여 있으며, 중립적인 색상의 배경 덕분에 안쪽의 과일이 선명하게 보입니다.
>

Spring AI는 다음 채팅 모델에 대해 멀티모달 지원을 제공합니다.

- [Anthropic Claude](./chat/anthropic-chat.md#_multi_modal_support)
- [AWS Bedrock Converse](./chat/bedrock-converse.md#_multimodal)
- [Mistral AI (예: Mistral Pixtral 모델)](./chat/mistralai-chat.md#_multimodal)
- [Ollama (예: LLaVA, BakLLaVA, Llama 모델)](./chat/ollama-chat.md#_multimodal)
- [OpenAI (예: GPT 모델)](./chat/openai-chat.md#_multimodal)
- [Google Gemini](./chat/google-genai-chat.md#_multimodal)
- [Qxotic jinfer (예: Gemma 4, LFM2.5-VL, Qwen 3.5 모델)](./chat/jinfer-chat.md#_multimodal)