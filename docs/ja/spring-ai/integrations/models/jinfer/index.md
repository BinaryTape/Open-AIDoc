# Quixotic AI Jinfer

::: info コミュニティメンテナンス
jinfer の Spring AI 統合は、Spring AI プロジェクト外のコミュニティによって保守されており、独自のスケジュールでリリースされています。
その[ドキュメント](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)が公式な情報源（source of truth）であり、質問や問題は[イシュートラッカー](https://github.com/qxoticai/qxotic/issues)に送信してください。
すべてのコミュニティプロジェクトと同様に、Spring AI のサポートおよびセキュリティポリシーの対象外です。[サポートとセキュリティ](../../community/index.md#community-support)を参照してください。
:::

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)（「JVM inference」の略）は、[Quixotic AI](https://qxotic.ai) プロジェクトによる純粋な JVM 推論エンジン（pure-JVM inference engine）です。
独立した推論サーバーを用意することなく、アプリケーションの JVM 内で GGUF モデルを実行します。

この統合は Quixotic AI プロジェクトによって保守されており、そのアーティファクトは Maven Central の `com.qxotic` グループ配下に公開されています。

| モデルタイプ | 対象範囲 |
| --- | --- |
| [Chat](./chat.md) | 画像、音声、動画の入力、音声による返答、ツール呼び出し（tool calling）、文法制約付き構造化出力（grammar-constrained structured output）、推論（reasoning）、プロンプトキャッシュ（prompt caching）、投機的デコーディング（speculative decoding）を伴うチャット。まずはこちらから：このページでは、他のページと共通する前提条件、モデルリファレンス、およびセットアップについても説明しています。 |
| [Embeddings](./embeddings.md) | クエリおよびドキュメントプロンプトが自動適用されるテキストとメディアの埋め込み（embeddings）、および RAG パイプライン用のリランキング（reranking）。 |
| [Text to Speech](./speech.md) | Inflect および Kokoro を使用した音声合成（WAV ファイルまたはストリーミング PCM 形式）。 |
| [Transcription](./transcription.md) | NVIDIA Parakeet による音声認識（単語レベルのタイミングと信頼度を含む）。 |
| [Decision](./decision.md) | Liquid AI d1 および vLLM Semantic Router d3 による意思決定：テキストを生成することなく、yes/no、選択肢、スコアの回答をそれぞれの確率とともに出力。 |