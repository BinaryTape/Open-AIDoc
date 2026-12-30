---
title: "組み込みアドバイザー"
---

# 組み込みアドバイザー {#_title}

Spring AIには以下のアドバイザーが用意されています。
それぞれのアドバイザーは、それが実装する機能のページで詳細に説明されています。

| アドバイザー | モジュール | デフォルトの順序 | 機能 |
| --- | --- | --- | --- |
| `SimpleLoggerAdvisor` | `spring-ai-client-chat` | `0` | `ChatClient` 呼び出しのリクエストとレスポンスをログに記録します。[ChatClient におけるアドバイザーとメモリ](../chatclient/advisors.md) を参照してください。 |
| `SafeGuardAdvisor` | `spring-ai-client-chat` | `0` | ユーザー入力にセンシティブな単語リストのいずれかが含まれている場合、モデルへの呼び出しをブロックします。[ガードレール](../resilience/guardrails.md) を参照してください。 |
| `StructuredOutputValidationAdvisor` | `spring-ai-client-chat` | `LOWEST_PRECEDENCE - 2000` | 期待されるスキーマに照らしてモデルの出力を検証し、一致しない場合は再試行します。[スキーマ検証と自己修正](../structured-output/validation.md) を参照してください。 |
| `ToolCallingAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 300` | ツール呼び出しループを実行します。[ToolCallingAdvisor](../tools/tool-calling-advisor.md) を参照してください。 |
| `ToolSearchToolCallingAdvisor` | `spring-ai-tool-search-advisor` | `HIGHEST_PRECEDENCE + 300` | リクエストごとにすべてのツールを受け取る代わりに、モデルが必要に応じてツールを検出できるようにするツール呼び出しアドバイザー。[ツール検索](../tools/tool-search.md) を参照してください。 |
| `SessionMemoryAdvisor`, `SessionTurnAdvisor` | `spring-ai-session-advisor` | `HIGHEST_PRECEDENCE + 1000` および `+ 200` | `ChatClient` の呼び出しを[セッションメモリ](../memory/session/index.md)に接続します。[ChatClient の統合](../memory/session/chat-client.md) を参照してください。 |
| `MessageChatMemoryAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 200` | `ChatMemory` からの会話履歴をプロンプトに追加します。非推奨となった [Chat Memory](../memory/chat-memory.md) API の一部です。 |
| `VectorStoreChatMemoryAdvisor` | `spring-ai-vector-store-advisor` | `HIGHEST_PRECEDENCE + 200` | ベクターストアに会話メモリを保存および取得します。[Chat Memory](../memory/chat-memory.md) を参照してください。 |
| `QuestionAnswerAdvisor` | `spring-ai-vector-store-advisor` | `0` | ベクターストアからドキュメントを取得し、それらをプロンプトに追加します。[検索拡張生成（RAG）](../rag/index.md) を参照してください。 |
| `RetrievalAugmentationAdvisor` | `spring-ai-rag` | `0` | 構成可能なモジュールから検索拡張生成を実装します。[モジュラー RAG](../rag/modules.md) を参照してください。 |
| `SemanticCacheAdvisor` | `spring-ai-redis-semantic-cache` | `HIGHEST_PRECEDENCE + 200` | 過去に意味的に類似した質問に回答している場合、キャッシュされたレスポンスを返します。[セマンティックキャッシング](../rag/semantic-cache.md) を参照してください。 |

チェーンは常に、チャットモデルにリクエストを送信する `LOWEST_PRECEDENCE` の `ChatModelCallAdvisor` または `ChatModelStreamAdvisor` で終了します。
これらおよび `ToolCallingAdvisor` は `ChatClient` によって自動的に追加されます。[アドバイザーチェーン](./index.md#_the_advisor_chain) を参照してください。
すべての組み込みアドバイザーは、ビルダーまたはコンストラクターを介してその順序を変更できます。

独自のアドバイザーを作成する方法については、[アドバイザーの作成](./custom.md) を参照してください。