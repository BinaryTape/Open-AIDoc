---
title: "メモリ"
---

# メモリ {#_title}

大規模言語モデル（LLM）はステートレスです。つまり、以前のリクエストを記憶していません。
会話を継続するには、アプリケーション側で発言内容を保存し、新しいリクエストごとにその関連する部分を送信する必要があります。

Spring AI には、このための2つの API が用意されています。

| API | ステータス |
| --- | --- |
| [Session API](./session/index.md) | 推奨される API。セッションは会話をイベントの追記専用（append-only）ログとして保持し、セッションメモリはそのログのビューからプロンプトを構築します。 |
| [Chat Memory](./chat-memory.md) | 2.1.0 から非推奨（deprecated）となり、3.0.0 で削除される予定です。[`VectorStoreChatMemoryAdvisor`](./chat-memory.md#_vectorstorechatmemoryadvisor) は非推奨ではありません。 |

新規アプリケーションにはセッションメモリを使用してください。
すでに `ChatMemory` API を使用している場合は、[Session Memory への移行](../upgrading/session-memory.md) で一方の API からもう一方へのマッピング方法を説明しています。

会話がどこに永続化されるかについては、[セッションおよびメモリストア](../integrations/stores/index.md) で解説されています。

## 長期メモリ {#_long_term_memory}

どちらの API も1つの会話を保持します。
ユーザーの好みなど、複数の会話をまたいで事実を記憶するために、アプリケーションはデータベース、ベクターストア、ファイルなどに独自に保存します。

::: tip コミュニティ: Spring AI Agent Utils
コミュニティがメンテナンスしている [Spring AI Agent Utils](../agents/agent-utils.md#_long_term_memory) ライブラリは、長期メモリをツールとして提供します。モデルが記憶すべき内容を判断してファイルに保持し、それらはバックグラウンドで統合されます。
:::