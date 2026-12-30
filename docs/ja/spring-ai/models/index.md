---
title: "モデル API"
---

# モデル API {#_title}

Spring AI は、AI モデルの種類ごとにポータブルなインターフェースを定義しています。
各プロバイダー統合はこれらのインターフェースを実装しているため、アプリケーションコードはモデルを呼び出すコードを変更することなくプロバイダーを変更できます。
チャット、文字起こし（transcription）、音声合成（text-to-speech）モデルは出力をストリーミングすることもでき、各実装ではプロバイダー固有のオプションが公開されています。

![Spring AI のモデルインターフェース](/spring-ai/spring-ai-model-hierarchy.svg)

| モデルの種類 | インターフェース | 目的 |
| --- | --- | --- |
| [Chat](./chat.md) | `ChatModel` | メッセージで構成されるプロンプトに対する応答を生成します。 |
| [Embedding](./embeddings.md) | `EmbeddingModel` | 類似性検索のためにテキストをベクトルに変換します。 |
| [Image](./image.md) | `ImageModel` | テキストから画像を生成します。 |
| [Transcription](./audio/transcription.md) | `TranscriptionModel` | 音声をテキストに変換します。 |
| [Text to speech](./audio/speech.md) | `TextToSpeechModel` | テキストを音声に変換します。 |
| [Moderation](./moderation.md) | `ModerationModel` | テキストに有害な可能性のあるコンテンツが含まれていないかチェックします。 |
| [Decision](./decision.md) | `DecisionModel` | はい/いいえ、選択肢、スコアリングの質問に回答します。 |

これらはすべて [Generic Model API](./generic-model.md) を基盤として構築されています。

ほとんどのアプリケーションは、`ChatModel` を直接使用する代わりに、[ChatClient](../chatclient/index.md) を介してチャットモデルとやり取りします。

どのプロバイダーがどのモデルの種類を実装しているかを確認するには、[Model Providers](../integrations/models/index.md) を参照してください。