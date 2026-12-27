# モデルプロバイダーの選択

Spring AI のコードはポータブルなインターフェースに対して記述されるため、プロバイダーの選定は設計上の選択というよりもデプロイ時の選択肢となります。
このページは、最初に使い始めるプロバイダーを選択するのに役立ちます。

## ホスト型かローカルか {#_hosted_or_local}

- **ホスト型プロバイダー**: [OpenAI](../integrations/models/openai/index.md)、[Anthropic](../integrations/models/anthropic/index.md)、[Google GenAI](../integrations/models/google-genai/index.md)、[Mistral AI](../integrations/models/mistral-ai/index.md)、[Amazon Bedrock](../integrations/models/bedrock/index.md) などはアカウントと認証情報が必要ですが、それ以外にインストールするものは何もありません。
- **ローカルモデル**: 独自のマシン上で実行されます。
  [Ollama](../integrations/models/ollama/index.md) はローカル HTTP API 経由でモデルを提供し、[Transformers (ONNX)](../integrations/models/transformers.md) は JVM 内部で埋め込み（Embedding）を計算します。
  コミュニティによってメンテナンスされている [Quixotic AI Jinfer](../integrations/models/jinfer/index.md) は、チャット、埋め込み、音声、意思決定モデルを JVM 内部で実行します。
  これらはどれも API キーを必要としません。

## 各プロバイダーがサポートする機能 {#_what_each_provider_supports}

プロバイダーによって、提供されるモデルのタイプや、チャットモデルがサポートする機能が異なります。

- [モデルプロバイダー](../integrations/models/index.md) では、どのプロバイダーがチャット、埋め込み、画像、音声、モデレーション、意思決定モデルを提供しているかを一覧で確認できます。
- [チャットモデルの比較](../integrations/models/comparison.md) では、マルチモーダル対応、ツール呼び出し（Tool Calling）、ストリーミング、構造化出力などの観点で各チャットモデルを比較しています。

## OpenAI 互換サーバー {#_openai_compatible_servers}

多くのサービスやローカルサーバーが、OpenAI と互換性のある API を公開しています。
ベース URL とモデル名を変更することで、OpenAI モジュールを使ってそれらのサーバーにアクセスできます。
詳細は [OpenAI 互換エンドポイント](../integrations/models/openai-compatible/index.md) を参照してください。

## 後からの切り替え {#_switching_later}

プロバイダーを変更するには、スターターの依存関係と `spring.ai.<provider>.*` プロパティを置き換えます。
プロバイダー固有のオプションを使用していない限り、`ChatClient`、`ChatModel`、または `EmbeddingModel` を使用するコードを変更する必要はありません。

また、アプリケーションで同時に複数のモデルを使用することも可能です。
詳細は [複数のチャットモデルの利用](../chatclient/multiple-models.md) を参照してください。