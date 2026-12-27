# 評価とテスト

モデルの出力は決定論的ではないため、AI アプリケーションのテストでは、単にアサーション（検証）を行うだけでなく、回答を評価することも必要になります。
Spring AI は、2 つの方法でこれを支援します。

## 応答の評価 {#_evaluating_responses}

- [Evaluators](./evaluators.md) では、`Evaluator` インターフェースと、応答の関連性や事実の正確性を検証する Spring AI 同梱のエバリュエーターについて説明します。
- [LLM as a Judge](./llm-as-judge.md) では、あるモデルを使用して別のモデルの回答を採点（スコアリング）する方法を紹介します。

## モデルとストアのローカル実行 {#_running_models_and_stores_locally}

- [Testcontainers](./testcontainers.md) は、統合テスト用のサービス接続を提供します。
- [Docker Compose Dev Services](./docker-compose.md) は、開発時にアプリケーションが必要とするサービスを起動します。