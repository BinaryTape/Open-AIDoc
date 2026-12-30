---
title: "審查模型"
---

# 審查模型 {#_title}

審查模型會檢查文字是否包含有害內容，例如仇恨、騷擾、暴力或自殘。
它會在每次檢查時傳回該文字是否被標記、被標記為哪些類別，以及各個類別的分數。

在傳遞之前，可使用它來檢查使用者傳送給應用程式的內容，或是聊天模型回覆的內容。
[Guardrails](../resilience/guardrails.md) 說明了審查如何與其他阻擋非預期內容的方式相互配合。

## API 概觀 {#_api_overview}

`ModerationModel` 遵循其他 [模型 API](./index.md) 的結構：

```java
public interface ModerationModel extends Model<ModerationPrompt, ModerationResponse> {

	ModerationResponse call(ModerationPrompt request);
}
```

- `ModerationPrompt` 以 `ModerationMessage` 的形式保存要檢查的文字，並可選擇包含 `ModerationOptions`，其唯一可移植的選項是模型名稱。
- `ModerationResponse` 包含一個 `Generation`，其輸出為 `Moderation`。
- `Moderation` 保存了請求的 ID、進行回應的模型，以及 `ModerationResult` 項目的清單。
- `ModerationResult` 包含：

  - `isFlagged()`：文字是否有被標記。
  - `getCategories()`：一個包含各類別標記的 `Categories` 物件，例如 `isHate()` 或 `isViolence()`。
  - `getCategoryScores()`：一個包含各類別分數的 `CategoryScores` 物件，例如 `getHate()` 或 `getViolence()`。

## 檢查文字 {#_checking_text}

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

若要選擇模型，請傳遞選項：

```java
ModerationOptions options = ModerationOptionsBuilder.builder()
    .model("omni-moderation-latest")
    .build();

ModerationResponse response = moderationModel.call(new ModerationPrompt("Text to check", options));
```

## 類別 {#_categories}

`Categories` 與 `CategoryScores` 包含各提供者所檢查類別的聯集。
每個提供者會填入其支援的類別，其餘類別則保持為 `false` 與 `0`。
例如，健康、財務、法律與個人資訊等類別來自 Mistral AI。
請參閱各提供者的頁面，了解各自檢查的類別。

## 可用的實作 {#_available_implementations}

- [OpenAI Moderation](../integrations/models/openai/moderation.md)
- [Mistral AI Moderation](../integrations/models/mistral-ai/moderation.md)

對於審查模型未涵蓋的檢查（例如提示詞注入），[決策模型](./decision.md)也可以作為防護措施。