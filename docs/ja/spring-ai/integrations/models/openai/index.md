---
title: "OpenAI"
---

# OpenAI {#_title}

`spring-ai-openai` モジュールは OpenAI プラットフォームを統合します。
自動設定を行うには、`spring-ai-starter-model-openai` スターターを追加してください。

すべての OpenAI モデルタイプは、共通の接続プロパティである `spring.ai.openai.api-key` と `spring.ai.openai.base-url` を共有します。
API キーの取得方法および管理方法については、[OpenAI Chat](./chat.md) で説明しています。

| モデルタイプ | ページ |
| --- | --- |
| Chat | [Chat](./chat.md)、または [Responses API](./responses.md) |
| Embedding | [Embeddings](./embeddings.md) |
| Image | [Image Generation](./image.md) |
| Text to speech | [Text to Speech](./speech.md) |
| Transcription | [Transcription](./transcription.md) |
| Moderation | [Moderation](./moderation.md) |
| Decision | [Decision](./decision.md) |

同じモジュールで以下にもアクセスできます。

- Azure 上にデプロイされた OpenAI モデル（[Azure and Microsoft Foundry](./azure.md) を参照）。
- OpenAI API を実装しているその他のサーバー（[OpenAI-Compatible Endpoints](../openai-compatible/index.md) を参照）。