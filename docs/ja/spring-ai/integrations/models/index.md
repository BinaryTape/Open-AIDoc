---
title: "モデルプロバイダー"
---

# モデルプロバイダー {#_title}

この表は、各プロバイダーのインテグレーションがどの[モデルタイプ](../../models/index.md)を実装しているかを示しています。
依存関係、設定プロパティ、プロバイダー固有の機能については、各リンク先を参照してください。

| プロバイダー | Chat | Embedding | Image | Text to speech | Transcription | Moderation | Decision |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [OpenAI](./openai/index.md) | [Yes](./openai/chat.md) | [Yes](./openai/embeddings.md) | [Yes](./openai/image.md) | [Yes](./openai/speech.md) | [Yes](./openai/transcription.md) | [Yes](./openai/moderation.md) | [Yes](./openai/decision.md) |
| [Anthropic](./anthropic/index.md) | [Yes](./anthropic/chat.md) |  |  |  |  |  |  |
| [Google GenAI](./google-genai/index.md) | [Yes](./google-genai/chat.md) | [Yes](./google-genai/embeddings.md) | [Yes](./google-genai/image.md) | [Yes](./google-genai/speech.md) | [Yes](./google-genai/transcription.md) |  | [Yes](./google-genai/decision.md) |
| [Google Vertex AI](./vertex-ai/index.md) |  | [Yes](./vertex-ai/text-embeddings.md) |  |  |  |  |  |
| [Amazon Bedrock](./bedrock/index.md) | [Yes](./bedrock/converse.md) | [Cohere](./bedrock/cohere-embeddings.md), [Titan](./bedrock/titan-embeddings.md) |  |  |  |  |  |
| [Mistral AI](./mistral-ai/index.md) | [Yes](./mistral-ai/chat.md) | [Yes](./mistral-ai/embeddings.md) |  |  |  | [Yes](./mistral-ai/moderation.md) |  |
| [Ollama](./ollama/index.md) | [Yes](./ollama/chat.md) | [Yes](./ollama/embeddings.md) |  |  |  |  | [Yes](./ollama/decision.md) |
| [DeepSeek](./deepseek.md) | [Yes](./deepseek.md) |  |  |  |  |  |  |
| [ElevenLabs](./elevenlabs.md) |  |  |  | [Yes](./elevenlabs.md) |  |  |  |
| [Stability AI](./stability-ai.md) |  |  | [Yes](./stability-ai.md) |  |  |  |  |
| [System One](./systemone.md) |  |  |  |  |  |  | [Yes](./systemone.md) |
| [Transformers (ONNX)](./transformers.md) |  | [Yes](./transformers.md) |  |  |  |  |  |
| [PostgresML](./postgresml.md) |  | [Yes](./postgresml.md) |  |  |  |  |  |
| [Quixotic AI Jinfer](./jinfer/index.md) (コミュニティ) | [Yes](./jinfer/chat.md) | [Yes](./jinfer/embeddings.md) |  | [Yes](./jinfer/speech.md) | [Yes](./jinfer/transcription.md) |  | [Yes](./jinfer/decision.md) |
| [jitLLM](./jitllm/index.md) (コミュニティ) | [Yes](./jitllm/chat.md) |  |  |  |  |  |  |

チャットモデルの機能ごとの比較については、[チャットモデルの比較](./comparison.md)を参照してください。

## モデルを利用するその他の方法 {#_other_ways_to_reach_a_model}

- Groq、NVIDIA、Perplexity、Docker Model Runner など、OpenAI 互換の API を公開しているサービスやローカルサーバーは、OpenAI モジュールを介して使用します。
  [OpenAI 互換エンドポイント](./openai-compatible/index.md)を参照してください。
- Azure 上にデプロイされた OpenAI モデルは、OpenAI モジュールを介して使用します。
  [Azure と Microsoft Foundry](./openai/azure.md)を参照してください。
- Spring AI リポジトリの外部でメンテナンスされているインテグレーションは、[コミュニティでメンテナンスされているインテグレーション](../community/index.md)に記載されています。