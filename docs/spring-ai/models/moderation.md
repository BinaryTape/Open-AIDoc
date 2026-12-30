---
title: "审核模型"
---

# 审核模型 {#_title}

审核模型用于检查文本中是否包含有害内容，例如仇恨、骚扰、暴力或自残。
针对每次检查，它会返回文本是否被标记、因哪些类别被标记以及每个类别的评分。

可以用它在内容传递之前检查用户发送给应用程序的内容，或者聊天模型的回答内容。
[Guardrails](../resilience/guardrails.md) 说明了审核功能如何与其他拦截不良内容的方式配合使用。

## API 概览 {#_api_overview}

`ModerationModel` 遵循与其他[模型 API](./index.md)相同的形式：

```java
public interface ModerationModel extends Model<ModerationPrompt, ModerationResponse> {

	ModerationResponse call(ModerationPrompt request);
}
```

- `ModerationPrompt` 以 `ModerationMessage` 的形式保存要检查的文本，以及可选的 `ModerationOptions`（其唯一通用的可移植选项是模型名称）。
- `ModerationResponse` 包含一个 `Generation`，其输出为一个 `Moderation`。
- `Moderation` 包含请求的 ID、响应的模型以及 `ModerationResult` 条目列表。
- `ModerationResult` 包含：

  - `isFlagged()`，文本是否被标记。
  - `getCategories()`，一个 `Categories` 对象，包含每个类别的标记（例如 `isHate()` 或 `isViolence()`）。
  - `getCategoryScores()`，一个 `CategoryScores` 对象，包含每个类别的评分（例如 `getHate()` 或 `getViolence()`）。

## 检查文本 {#_checking_text}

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

如需选择模型，请传入配置选项：

```java
ModerationOptions options = ModerationOptionsBuilder.builder()
    .model("omni-moderation-latest")
    .build();

ModerationResponse response = moderationModel.call(new ModerationPrompt("Text to check", options));
```

## 类别 {#_categories}

`Categories` 和 `CategoryScores` 包含各个提供商所检查类别的并集。
每个提供商会填充其支持的类别，其余类别则保持为 `false` 和 `0`。
例如，健康、财务、法律和个人信息类别来自 Mistral AI。
请参阅各个提供商的页面以了解各自检查的类别。

## 可用实现 {#_available_implementations}

- [OpenAI Moderation](../integrations/models/openai/moderation.md)
- [Mistral AI Moderation](../integrations/models/mistral-ai/moderation.md)

对于审核模型未涵盖的检查（例如提示词注入），[决策模型](./decision.md)也可以用作护栏。