# ChatClient を使用したエージェント

[`ChatClient`](../chatclient/index.md) は Spring AI の安定した Fluent API であり、それ自体が自律的なエージェントでもあります。その[ツール呼び出しループ](../tools/loop.md)により、モデルはタスクが完了するまでツールを呼び出すことができ、アドバイザーはエージェントの[ハーネス（harness）](./index.md#agent-harness)を形成します。

`ChatClient` 上に構築されたエージェントの場合、ハーネスのバックボーンとなるのはクライアントの[アドバイザーチェーン](../advisors/index.md)です。
すべての呼び出しはこのチェーンを経由して実行され、最後のアドバイザーのみがモデルを呼び出します。それ以外のすべてのアドバイザーはハーネスの一部です。
また、このチェーンはハーネスをツール、MCP サーバー、セッションストア、ベクトルストアなど、外部にあるものと接続します。

![Agent = Model + Harness: ChatClient のアドバイザーチェーンとそれが呼び出すものがハーネスを形成し、チャットモデルはその外部にある](/spring-ai/spring-ai-agent-harness.svg)

したがって、`ChatClient` 上でエージェントを構築するということは、アドバイザーとツールを選択することを意味します。
次の表は、ハーネスの責務と Spring AI における機能の対応関係を示しています。

| ハーネスの責務 | Spring AI における対応 |
| --- | --- |
| ループ | `ToolCallingAdvisor` によって実行される[ツール呼び出しループ](../tools/loop.md)は、モデルがツールの呼び出しを要求しなくなるまで、モデルが要求したツールを実行してその結果を返送します。 |
| ツール | Java メソッドとして定義された[ツール](../tools/defining.md)や、MCP サーバーによって提供される [MCP ツール](../tools/mcp.md)。[ツール検索](../tools/tool-search.md)は、エージェントが多数のツールを持っている場合にプロンプトのサイズを抑えます。 |
| コンテキストとメモリ | [セッションメモリ](../memory/session/index.md)は、ツール呼び出しを含む会話履歴をリクエスト間で保持し、肥大化した場合は[圧縮](../memory/session/compaction.md)し、モデルがそれを[検索](../memory/session/recall.md)できるようにします。 |
| フック | [独自のアドバイザー](../advisors/custom.md)。順序に応じて、各呼び出しの前後や、ループの各ターンの前後で実行されます。 |
| 権限管理 | [ツール呼び出しの確認](../tools/confirmation.md)は、人間がツール呼び出しを承認できるようにループを一時停止します。コミュニティの [Session Extensions](../integrations/community/index.md#session-extensions) のターンアドバイザーを使用すると、一時停止状態がセッションに保持され、永続化セッションリポジトリを用いた再起動後であっても、任意のインスタンスで再開できます。 |
| ガードレールと検証 | [ガードレール](../resilience/guardrails.md)は、`SafeGuardAdvisor` を使用して入力をチェックするか、判定モデルやモデレーションモデルを使用して入力と回答をチェックします。[スキーマ検証](../structured-output/validation.md)は、回答がスキーマと一致しない場合にモデルを再呼び出しします。スキーマ検証の基盤となるメカニズムである[再帰的アドバイザー](../advisors/recursive.md)は、独自の自己修正ループにも利用できます。 |
| ステップ間の引き継ぎ | [構造化出力](../structured-output/index.md)により、あるステップから次のステップへ型付けされたデータを引き渡すことができます。 |
| 記録・ログ | [可観測性（Observability）](../observability/index.md)：各アドバイザーと各ツール呼び出しは、呼び出しトレースにおけるスパンとして記録されます。 |
| Agent Skills、ファイルシステム、シェル、サンドボックス、ユーザーへの質問、長期メモリ | **コミュニティ:** [Spring AI Agent Utils](./agent-utils.md)。 |

`ChatClient` は他のエージェントと組み合わせることもできます。

- 任意の `Agent<I, O>` をツールとして呼び出すことができます。詳細は [ツールとしてのエージェント（Agent as a Tool）](./subagents.md#subagents-as-tools) を参照してください。
- `ChatClientAgent` はそれを `Agent<String, O>` として公開するため、グラフのステップとして実行したり（[GraphAgent](./subagents.md#graph-agent) を参照）、A2A エージェントとして実行したりできます（[A2A](./protocols.md#a2a) を参照）。