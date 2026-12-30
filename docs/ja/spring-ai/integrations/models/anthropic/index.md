---
title: "Anthropic"
---

# Anthropic {#_title}

`spring-ai-anthropic` モジュールは、Anthropic Claude モデルを統合します。
これを自動設定するには、`spring-ai-starter-model-anthropic` スターターを追加します。

- [Chat](./chat.md) では、セットアップ、認証、チャットオプション、ツール呼び出し（tool calling）、ストリーミング、拡張思考（extended thinking）、マルチモーダル入力、構造化出力について説明しています。
- [Prompt Caching](./prompt-caching.md) では、キャッシング戦略とキャッシュトークンの使用量について説明しています。
- [Citations](./citations.md) では、引用ドキュメントおよびレスポンスからの引用の取得について説明しています。
- [Skills and Web Search](./skills-and-web-search.md) では、Anthropic スキルと Web 検索ツールについて説明しています。

このモジュールの以前の実装から移行する場合は、[Anthropic モジュールの公式 Java SDK への移行](../../../upgrading/anthropic-sdk.md) を参照してください。

## Anthropic 互換エンドポイント {#_anthropic_compatible_endpoints}

### MiniMax {#_minimax}

Spring AI 2.0 現在、および [MiniMax ドキュメントで推奨されているように](https://platform.minimax.io/docs/api-reference/text-anthropic-api)、MiniMax モデルには Anthropic サポートを介してアクセスする必要があります。
`spring.ai.anthropic.base-url=https://api.minimax.io/anthropic` を設定し、例えば `spring.ai.anthropic.chat.model=MiniMax-M3` のように MiniMax モデルのいずれかを選択してください。