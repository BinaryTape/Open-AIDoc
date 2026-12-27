---
title: "jitLLM"
---

# jitLLM {#_title}

::: info コミュニティによるメンテナンス
jitLLM の Spring AI 統合機能は、Spring AI プロジェクト外でコミュニティによってメンテナンスされており、独自のスケジュールでリリースされます。
その[ドキュメント](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)が公式な情報源（source of truth）であり、質問や問題の報告は[イシュートラッカー](https://github.com/beehive-lab/jitllm/issues)に送信してください。
すべてのコミュニティプロジェクトと同様に、Spring AI のサポートおよびセキュリティポリシーの対象外です。詳細は[サポートとセキュリティ](../../community/index.md#community-support)を参照してください。
:::

[jitLLM](https://github.com/beehive-lab/jitllm) は、個別の推論サーバーを必要とせず、アプリケーションの JVM 内で GGUF モデルを実行します。
モデルは CPU、または [TornadoVM](https://github.com/beehive-lab/TornadoVM) を介して GPU（NVIDIA (CUDA)、Intel および AMD (OpenCL)、Apple Silicon (Metal)）上で、同一の JAR から動作します。

この統合機能は jitLLM プロジェクトによってメンテナンスされ、jitLLM とともにリリースされています。また、そのアーティファクトは `io.github.beehive-lab` グループとして Maven Central に公開されています。

| モデルタイプ | 対象範囲 |
| --- | --- |
| [Chat](./chat.md) | CPU または GPU 上でのチャットおよびストリーミング、ツール呼び出し（Tool Calling）、推論（thinking）制御、Hugging Face からのモデルダウンロード、およびデバイスメモリの事前チェック（preflight）。 |