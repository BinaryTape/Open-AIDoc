---
title: "モデレーションモデル"
---

# モデレーションモデル {#_title}

モデレーションモデルは、ヘイト、ハラスメント、暴力、自傷行為などの有害なコンテンツがないかテキストをチェックします。
各チェックに対して、テキストがフラグ付けされたかどうか、どのカテゴリでフラグ付けされたか、および各カテゴリのスコアを返します。

ユーザーがアプリケーションに送信した内容や、チャットモデルが回答した内容を次の処理へ渡す前にチェックするために使用します。
[Guardrails](../resilience/guardrails.md) では、不要なコンテンツをブロックする他の方法とモデレーションがどのように連携するかを説明しています。

## API 概要 {#_api_overview}

`ModerationModel` は他の [モデル API](./index.md) の形式を踏襲しています。

```java
public interface ModerationModel extends Model<ModerationPrompt, ModerationResponse> {

	ModerationResponse call(ModerationPrompt request);
}
```

- `ModerationPrompt` は、チェック対象のテキストを `ModerationMessage` として保持し、任意の `ModerationOptions` も保持します。移植性のあるオプションはモデル名のみです。
- `ModerationResponse` は 1 つの `Generation` を保持し、その出力は `Moderation` です。
- `Moderation` はリクエストの ID、応答したモデル、および `ModerationResult` エントリのリストを保持します。
- `ModerationResult` は以下を保持します。

  - `isFlagged()`: テキストが何らかのフラグ付けをされたかどうか。
  - `getCategories()`: `isHate()` や `isViolence()` など、各カテゴリのフラグを持つ `Categories` オブジェクト。
  - `getCategoryScores()`: `getHate()` や `getViolence()` など、各カテゴリのスコアを持つ `CategoryScores` オブジェクト。

## テキストのチェック {#_checking_text}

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

モデルを選択するには、オプションを渡します。

```java
ModerationOptions options = ModerationOptionsBuilder.builder()
    .model("omni-moderation-latest")
    .build();

ModerationResponse response = moderationModel.call(new ModerationPrompt("Text to check", options));
```

## カテゴリ {#_categories}

`Categories` および `CategoryScores` は、プロバイダーがチェックするカテゴリの和集合を保持します。
各プロバイダーは自身がサポートしているカテゴリに値を設定し、それ以外のカテゴリは `false` および `0` のままになります。
たとえば、健康（health）、金融（financial）、法律（law）、個人情報（personal information）のカテゴリは Mistral AI によるものです。
各プロバイダーがチェックするカテゴリについては、各プロバイダーのドキュメントページを参照してください。

## 利用可能な実装 {#_available_implementations}

- [OpenAI Moderation](../integrations/models/openai/moderation.md)
- [Mistral AI Moderation](../integrations/models/mistral-ai/moderation.md)

プロンプトインジェクションなど、モデレーションモデルではカバーされないチェックには、[ディシジョンモデル (Decision Model)](./decision.md) をガードレールとして機能させることもできます。