---
title: "모더레이션 모델"
---

# 모더레이션 모델 {#_title}

모더레이션 모델(Moderation model)은 혐오, 괴롭힘, 폭력, 자해와 같은 유해한 콘텐츠가 텍스트에 포함되어 있는지 검사합니다.
검사할 때마다 텍스트에 플래그가 지정되었는지 여부, 플래그가 지정된 카테고리, 그리고 각 카테고리의 점수를 반환합니다.

이를 활용하여 사용자가 애플리케이션으로 전송한 내용이나 챗 모델이 응답한 내용이 전달되기 전에 검사할 수 있습니다.
[가드레일(Guardrails)](../resilience/guardrails.md) 문서에서는 원치 않는 콘텐츠를 차단하는 다른 방법들과 모더레이션이 어떻게 조화를 이루는지 보여줍니다.

## API 개요 {#_api_overview}

`ModerationModel`은 다른 [모델 API](./index.md)와 동일한 형태를 따릅니다:

```java
public interface ModerationModel extends Model<ModerationPrompt, ModerationResponse> {

	ModerationResponse call(ModerationPrompt request);
}
```

- `ModerationPrompt`는 `ModerationMessage` 형태의 검사 대상 텍스트와 선택적 `ModerationOptions`를 포함하며, 여기서 이식 가능한(portable) 유일한 옵션은 모델 이름입니다.
- `ModerationResponse`는 하나의 `Generation`을 보유하며, 그 출력값은 `Moderation`입니다.
- `Moderation`은 요청 ID, 응답한 모델, 그리고 `ModerationResult` 항목 목록을 포함합니다.
- `ModerationResult`는 다음을 포함합니다:

  - `isFlagged()`: 텍스트에 플래그가 지정되었는지 여부.
  - `getCategories()`: `isHate()` 또는 `isViolence()`와 같이 각 카테고리별 플래그를 담은 `Categories` 객체.
  - `getCategoryScores()`: `getHate()` 또는 `getViolence()`와 같이 각 카테고리별 점수를 담은 `CategoryScores` 객체.

## 텍스트 검사 {#_checking_text}

```java
ModerationResponse response = moderationModel.call(new ModerationPrompt("Text to check"));
Moderation moderation = response.getResult().getOutput();

for (ModerationResult result : moderation.getResults()) {
    if (result.isFlagged()) {
        Categories categories = result.getCategories();
        System.out.println("Hate: " + categories.isHate() + ", violence: " + categories.isViolence());
    }
}
```

모델을 선택하려면 다음과 같이 옵션을 전달합니다:

```java
ModerationOptions options = ModerationOptionsBuilder.builder()
    .model("omni-moderation-latest")
    .build();

ModerationResponse response = moderationModel.call(new ModerationPrompt("Text to check", options));
```

## 카테고리 {#_categories}

`Categories`와 `CategoryScores`는 프로바이더들이 검사하는 카테고리들의 합집합을 포함합니다.
각 프로바이더는 자신이 지원하는 카테고리만 채우며, 지원하지 않는 나머지 항목은 `false` 및 `0`으로 유지됩니다.
예를 들어 건강(health), 금융(financial), 법률(law), 개인정보(personal information) 카테고리는 Mistral AI에서 제공합니다.
각 프로바이더가 검사하는 카테고리는 해당 프로바이더 페이지를 참조하세요.

## 사용 가능한 구현체 {#_available_implementations}

- [OpenAI Moderation](../integrations/models/openai/moderation.md)
- [Mistral AI Moderation](../integrations/models/mistral-ai/moderation.md)

프롬프트 인젝션(prompt injection)과 같이 모더레이션 모델이 다루지 않는 검사의 경우, [결정 모델(Decision Model)](./decision.md)도 가드레일 역할을 할 수 있습니다.