---
title: "チャットモデルの比較"
---

# チャットモデルの比較 {#_title}

以下の表は、Spring AI のチャットモデル統合を比較したものです。

- **Input**: テキスト以外にモデルが受け付ける入力。[マルチモーダリティ (Multimodality)](../../multimodality.md) を参照してください。
- **Tool calling**: モデルが[ツール](../../tools/index.md)を呼び出せるかどうか。
- **Streaming**: モデルが回答をストリーミングできるかどうか。
- **Retry**: 失敗した呼び出しがリトライされるかどうか。[リトライ (Retry)](../../resilience/retry.md) を参照してください。
- **Observability**: モデルがメトリクスとトレースをレポートするかどうか。[可観測性 (Observability)](../../observability/index.md) を参照してください。
- **Native structured output**: チャットオプションが[プロバイダーネイティブの構造化出力](../../structured-output/native.md)をサポートしているかどうか。
- **Local**: 自身のマシン上でモデルを実行できるかどうか。
- **OpenAI-compatible**: サービスが OpenAI 互換 API も提供しているかどうか。

| Provider | Input | Tool calling | Streaming | Retry | Observability | Native structured output | Local | OpenAI-compatible |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Anthropic](./anthropic/chat.md) | テキスト、PDF、画像 | Yes | Yes | Yes | Yes | Yes | No | No |
| [Amazon Bedrock Converse](./bedrock/converse.md) | テキスト、画像、動画、ドキュメント | Yes | Yes | Yes | Yes | Yes | No | No |
| [DeepSeek](./deepseek.md) | テキスト | Yes | Yes | Yes | Yes | No | No | Yes |
| [Google GenAI](./google-genai/chat.md) | テキスト、PDF、画像、音声、動画 | Yes | Yes | Yes | Yes | Yes | No | No |
| [Mistral AI](./mistral-ai/chat.md) | テキスト、画像 | Yes | Yes | Yes | Yes | Yes | No | Yes |
| [Ollama](./ollama/chat.md) | テキスト、画像 | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| [OpenAI Chat Completions](./openai/chat.md) | テキスト、画像、音声（テキストまたは音声で回答） | Yes | Yes | Yes | Yes | Yes | No | Yes |
| [OpenAI Responses API](./openai/responses.md) | テキスト、画像、PDF（テキストまたは画像で回答） | Yes | Yes | Yes | Yes | Yes | No | - |
| [MiniMax](./anthropic/index.md#_anthropic_compatible_endpoints)（Anthropic モジュール経由） | テキスト、画像 | Yes | Yes | Yes | Yes | サービスに依存 | No | Yes |
| [Groq](./openai-compatible/groq.md)（OpenAI モジュール経由） | テキスト、画像 | Yes | Yes | Yes | Yes | サービスに依存 | No | Yes |
| [NVIDIA](./openai-compatible/nvidia.md)（OpenAI モジュール経由） | テキスト、画像 | Yes | Yes | Yes | Yes | サービスに依存 | No | Yes |
| [Perplexity](./openai-compatible/perplexity.md)（OpenAI モジュール経由） | テキスト | No | Yes | Yes | Yes | サービスに依存 | No | Yes |
| [Docker Model Runner](./openai-compatible/docker-model-runner.md)（OpenAI モジュール経由） | モデルに依存 | モデルに依存 | Yes | Yes | Yes | モデルに依存 | Yes | Yes |
| [Quixotic AI Jinfer](./jinfer/chat.md) (Community) | テキスト、画像、音声、動画（モデルに依存） | Yes | Yes | No | Yes | Yes | Yes | No |
| [jitLLM](./jitllm/chat.md) (Community) | テキスト | Yes | Yes | No | Yes | No | Yes | No |

OpenAI モジュールなど、他のモジュールを介して使用されるサービスは、そのモジュールのチャットオプションを使用します。
ネイティブの構造化出力をサポートするか、あるいは元のプロバイダー固有のオプションをサポートするかは、サービスによって異なります。