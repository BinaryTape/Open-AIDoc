---
title: "音声モデル"
---

# 音声モデル {#_title}

Spring AIには2種類の音声モデルタイプがあります。文字起こし（transcription）は音声をテキストに変換し、テキスト読み上げ（text-to-speech）はテキストを音声に変換します。
どちらもストリーミングに対応しています。

| モデルタイプ | インターフェースと主なメソッド | 実装 |
| --- | --- | --- |
| [文字起こし](./transcription.md) | `TranscriptionModel`: `transcribe(Resource)` は `String` を返します。`streamTranscribe(Resource)` は `Flux<String>` を返します。 | [OpenAI](../../integrations/models/openai/transcription.md)、[Google GenAI](../../integrations/models/google-genai/transcription.md)、[Quixotic AI Jinfer](../../integrations/models/jinfer/transcription.md)（コミュニティ） |
| [テキスト読み上げ](./speech.md) | `TextToSpeechModel`: `call(String)` は音声を `byte[]` として返します。`stream(String)` は `Flux<byte[]>` を返します。 | [OpenAI](../../integrations/models/openai/speech.md)、[ElevenLabs](../../integrations/models/elevenlabs.md)、[Google GenAI](../../integrations/models/google-genai/speech.md)、[Quixotic AI Jinfer](../../integrations/models/jinfer/speech.md)（コミュニティ） |

各モデルには、オプション付きのプロンプトを受け取り、メタデータを含むレスポンスを返すメソッド（`call(AudioTranscriptionPrompt)` および `call(TextToSpeechPrompt)`）も用意されています。
これら2つのモデルタイプのページでは、これらのメソッドの詳細や、任意のプロバイダーで動作するコードの記述方法について説明しています。

音声入力を受け付ける[チャットモデル](../chat.md)を使用すると、録音に関する質問に回答することもできます。詳しくは[マルチモーダリティ](../../multimodality.md)を参照してください。