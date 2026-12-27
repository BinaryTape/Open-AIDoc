---
status: deprecated
---

# A2A 0.3 SDK

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koogには、個別の `a2a-v0_3-*` および `agents-features-a2a-v0_3-*` モジュールとして公開されている、A2A（Agent-to-Agent）プロトコルバージョン0.3の凍結された実装が含まれています。
これは、既存のアプリケーションが現在のA2A SDKへ移行する間も動作し続けられるように維持されています。
0.3 SDKは非推奨（deprecated）であり、新機能の追加は行われません。

現在のSDKへ移行するには、[0.3からの移行](../migration-from-v0_3.md) を参照してください。
プロトコル自体については、[A2Aの概要](../index.md) を参照してください。

## 0.3 SDKの相違点 {id="what-is-different-in-the-03-sdk"}

- パッケージは `ai.koog.a2a.v0_3.*` および `ai.koog.agents.a2a.v0_3.*` です。
- アーティファクトは `a2a-v0_3-*` および `agents-features-a2a-v0_3-*` です。
- Koogメッセージのメタデータキーは `a2a_0_3_metadata` です。
- このセクションのドキュメントページでは0.3 APIについて説明しています。それらのコードスニペットは、非推奨警告を抑制した状態でドキュメントビルド時にコンパイルされています。

## ドキュメント {id="documentation"}

- [A2Aサーバー](a2a-server.md): A2Aプロトコルを介してエージェントを公開します。
- [A2Aクライアント](a2a-client.md): A2A準拠のエージェントと通信します。
- [A2AとKoogの統合](a2a-koog-integration.md): KoogエージェントをA2Aサーバーとして公開し、Koogエージェントを他のA2Aエージェントに接続します。

実行可能なサンプルについては、[0.3のサンプル](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3) を参照してください。
それらのGradle実行タスクには、例えば `runExampleSimpleJokeAgentServerV0_3` のように `V0_3` サフィックスが付いています。