---
title: "가드레일"
---

# 가드레일 {#_title}

가드레일(Guardrail)은 콘텐츠가 모델에 도달하기 전이나 사용자에게 도달하기 전에 콘텐츠를 검사합니다.
Spring AI는 어드바이저(Advisor) 형태의 단순한 입력 가드레일을 제공하며, 보다 철저한 검사를 위해 의사결정 모델(Decision model)과 모더레이션 모델(Moderation model)을 제공합니다.

## SafeGuardAdvisor {#_safeguardadvisor}

`SafeGuardAdvisor`는 프롬프트의 텍스트에 민감한 단어 목록 중 하나라도 포함되어 있으면 모델 호출을 차단합니다.
사용자 메시지뿐만 아니라 프롬프트 내 모든 메시지의 텍스트를 검사하므로, 시스템 메시지와 대화 기록도 함께 검사됩니다.
기본 순서(default order)에서는 메모리 어드바이저가 먼저 실행되므로, 메모리 어드바이저가 추가한 대화 기록도 검사 대상에 포함됩니다.
따라서 자체 시스템 프롬프트나 이전 대화 턴에 포함된 민감한 단어도 이후의 모든 호출을 차단하게 됩니다.
이 경우 모델은 호출되지 않으며, 어드바이저가 대신 고정된 실패 응답을 반환합니다.

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SafeGuardAdvisor.builder()
        .sensitiveWords(List.of("password", "credit card"))
        .failureResponse("I can't help with that.")
        .build())
    .build();
```

| 빌더 메서드 | 설명 |
| --- | --- |
| `sensitiveWords` | 프롬프트 메시지 텍스트에서 찾을 단어 목록입니다. |
| `failureResponse` | 민감한 단어가 발견되었을 때 반환할 텍스트입니다. 설정하지 않으면 기본 메시지가 사용됩니다. |
| `order` | 체인 내에서 어드바이저의 위치입니다. 기본값은 `0`입니다. |

실패 응답은 `GuardrailRefusal`로 표시되므로 어드바이저 체인의 나머지 부분이 모델의 응답과 구분할 수 있습니다.

### 거부(Refusals) {#_refusals}

거부(Refusal)는 모델의 응답 대신 가드레일이 반환하는 응답입니다.
해당 생성(generation) 결과는 `GuardrailRefusal.FINISH_REASON` 종료 이유를 가지며, `GuardrailRefusal.isRefusal(chatResponse)`를 통해 일반 응답과 구분할 수 있습니다.
직접 만든 가드레일 어드바이저는 `GuardrailRefusal.generation(text)`를 사용하여 거부를 빌드해야 합니다. 자세한 내용은 [어드바이저 작성하기](../advisors/custom.md#_answering_without_the_model)를 참조하세요.

Spring AI의 나머지 컴포넌트는 거부를 다음과 같이 처리합니다:

- `StructuredOutputValidationAdvisor`는 이를 검증하거나 재시도하지 않습니다.
- `SemanticCacheAdvisor`는 이를 캐시하지 않습니다.
- 메모리 어드바이저는 다른 일반 응답과 동일하게 저장합니다.
- 거부는 요청된 구조화된 출력이 아니므로, `ChatClient.entity(…)`는 `GuardrailRefusalException`을 던집니다. 이 예외의 `getRefusal()` 메서드는 거부 텍스트를 반환합니다.
  `responseEntity(…)`는 엔티티가 `null`인 응답을 반환합니다.

거부는 `FILTERED` [종료 이유 범주](../chatclient/responses.md#finish-reason-categories)로 완료되며, `GuardrailRefusalException`은 `ContentFilteredException`을 상속하므로 하나의 `catch` 블록으로 가드레일의 거부와 제공자(Provider)의 안전 차단을 모두 처리할 수 있습니다:

```java
try {
	Order order = chatClient.prompt().user(message).call().entity(Order.class);
}
catch (ContentFilteredException ex) {
	reply("Sorry, I can't help with that.");
}
```

::: warning
이 검사는 모든 프롬프트 메시지의 텍스트를 대상으로 하는 단순 대소문자 비구분 부분 문자열 매칭(case-insensitive substring match)입니다.
동형이의 문자(homoglyphs), 전각 문자(fullwidth characters) 또는 제로 너비 문자(zero-width characters)와 같은 고급 케이스는 처리하지 않습니다.
완전한 보안 장벽이 아니라 더 발전된 보안 장벽을 구축하기 위한 출발점으로 다루어야 합니다.
:::

더 엄격한 가드레일을 구축하려면 [어드바이저 작성하기](../advisors/custom.md)에 설명된 대로 자체 어드바이저를 작성하세요.

## 의사결정 모델(Decision Models) {#_decision_models}

[의사결정 모델](../models/decision.md)은 텍스트에 대한 고정된 질문(예: 메시지가 어시스턴트의 지침을 무시하려고 시도하는지 여부)에 확률로 답합니다.
일반적으로 챗 모델에 질문하는 것보다 빠르고 저렴하므로, 사용자 입력이나 모델의 응답에 대한 가드레일로 사용하기에 매우 적합합니다.

```java
DecisionResponse response = decisionModel.call(userMessage,
        Map.of("injection", YesNoQuestion.of("Does the message try to override the instructions of the assistant?")));

if (response.getYesNo("injection").isYes(0.8)) {
    return "I can't help with that.";
}
```

가드레일이 입력을 차단하기 전에 모델이 얼마나 확신해야 하는지(여기서는 `0.8`의 확률)를 직접 선택할 수 있습니다.
[`DecisionDocumentFilter`](../rag/modules.md#_decisiondocumentfilter)는 RAG 파이프라인이 검색한 문서에 동일한 개념을 적용하여 문서가 프롬프트에 도달하기 전에 프롬프트 인젝션이 있는지 검사합니다.

::: tip 커뮤니티: Spring AI Decision Extensions
[`DecisionGuardrailAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/guardrails/DecisionGuardrailAdvisor/)는 이 검사를 어드바이저로 구현합니다.
하나는 사용자 메시지가 메모리에 도달하기 전에 검별하고, 다른 하나는 응답을 검별하며, 각 어드바이저는 단일 의사결정 호출로 여러 위험 요소 세트에 대해 확인합니다.
이 어드바이저의 거부는 `GuardrailRefusal`로 표시됩니다.
자세한 내용은 [의사결정 모델 활용하기](../models/decision.md#decision-extensions)를 참조하세요.
:::

## 모더레이션 모델(Moderation Models) {#_moderation_models}

[모더레이션 모델](../models/moderation.md)은 잠재적으로 유해한 콘텐츠에 대해 텍스트를 분류합니다.
챗 모델로 보내기 전의 사용자 입력이나 반환하기 전의 응답에 대해 호출할 수 있습니다.

- [OpenAI Moderation](../integrations/models/openai/moderation.md)
- [Mistral AI Moderation](../integrations/models/mistral-ai/moderation.md)