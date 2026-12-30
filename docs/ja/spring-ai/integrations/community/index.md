# コミュニティ管理のインテグレーション

このページにあるインテグレーションは、Spring AI リポジトリの外部でメンテナンスされています。
セットアップや設定についての正式な情報源（source of truth）は、各プロジェクト独自のドキュメントです。

| インテグレーション | 提供機能 | ドキュメント |
| --- | --- | --- |
| Quixotic AI Jinfer | JVM 内で実行されるチャット、埋め込み（embedding）、音声合成（text-to-speech）、文字起こし（transcription）、および判定（decision）モデル | [Quixotic AI Jinfer](../models/jinfer/index.md) |
| jitLLM | TornadoVM を介して、JVM 内、CPU、または GPU（CUDA、OpenCL、Metal）上で GGUF モデルを実行するチャットモデル | [jitLLM](../models/jitllm/index.md) |
| Oracle Cloud Infrastructure Generative AI | チャットおよび埋め込みモデル | [Spring Cloud Oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) |
| Azure Cosmos DB | ベクターストア | [Azure Cosmos DB for Spring AI](https://azurecosmosdb.github.io/spring-ai/docs/index.html) |
| Spring AI Agent Utils | エージェントツール、Agent Skills、長期メモリ、サブエージェント、およびサンドボックス実行 | [Spring AI Agent Utils](../../agents/agent-utils.md) |
| MCP Security | MCP サーバーおよびクライアント向けの OAuth 2.0 および API キーセキュリティ | [MCP Security](../../mcp/security.md) |
| <a id="a2a"></a>Spring AI A2A | `ChatClient` 上に構築された Spring AI エージェントを、[Agent2Agent (A2A) プロトコル](https://a2a-protocol.org/)のサーバーとして公開 | [spring-ai-a2a](https://github.com/spring-ai-community/spring-ai-a2a) |
| <a id="acp"></a>ACP Spring Boot Autoconfiguration | [Agent Client Protocol (ACP)](https://agentclientprotocol.com) Java SDK 向けの自動設定されたクライアント、エージェント、トランスポート | [acp-autoconfig](https://github.com/spring-ai-community/acp-autoconfig) |
| <a id="acp-harness-client"></a>Spring AI ACP Harness Client | Goose、Codex、OpenCode など、ACP をサポートするコーディングエージェント向けの統一されたプログラミングモデルと設定 | [spring-ai-acp-harness-client](https://spring-ai-community.github.io/spring-ai-acp-harness-client/) |
| <a id="decision-extensions"></a>Spring AI Decision Extensions | Model-as-a-judge、self-refine、ガードレールアドバイザー、および [`DecisionModel`](../../models/decision.md) API 上に構築されたパターン | [Building on Decision Models](../../models/decision.md#decision-extensions) |
| <a id="session-extensions"></a>Spring AI Session Extensions | [セッションメモリ](../../memory/session/index.md)向けアドオン：各セッションのターンステータス、およびセッションログに保持され任意のインスタンスで再開可能なツール呼び出しの確認 | [spring-ai-session-extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) |
| <a id="agentcore"></a>Spring AI AgentCore | Spring AI 向け Amazon Bedrock AgentCore：ランタイムエンドポイント、ID 管理、メモリ、ブラウザ、コードインタープリターなど | [spring-ai-agentcore](https://github.com/spring-ai-community/spring-ai-agentcore) |

このセクション以外にあるコミュニティメンテナンスのプロジェクトに関するページには、ナビゲーションに「(Community)」とマークされています。
各プロジェクトのメインページは、プロジェクト自身のドキュメントや課題トラッカー（issue tracker）へのリンクを含む「Community-maintained」の注記から始まります。

## サポートとセキュリティ {#community-support}

コミュニティプロジェクトは、コアプロジェクトにとどまらないインテグレーションや機能によって Spring AI を拡張しており、その多くは利用する価値が十分にあります。
これらは Spring AI チームではなく各プロジェクトの作者によってメンテナンスされており、利用条件も異なります。

- **サポート:** Spring AI の[サポートポリシー](https://spring.io/support-policy)や商用サポートの対象外であり、Spring AI BOM によるバージョン管理も行われません。
- **セキュリティ:** [Spring セキュリティポリシー](https://spring.io/security-policy)の対象外です。脆弱性の報告、修正、開示は、各プロジェクトが独自のスケジュールで対応します。
- **バージョン:** 各プロジェクトは独自のリリーススケジュールとバージョニングに従います。0.x バージョンでは、リリース間で API が変更される可能性があります。
- **互換性:** 各リリースは特定の Spring AI バージョンを対象としています。いずれかをアップグレードする前に、プロジェクトのドキュメントを確認してください。

コミュニティプロジェクトを本番環境で使用する前に、他のサードパーティ製依存関係を評価する際と同様に、リリース履歴、課題トラッカーのアクティビティ状況、セキュリティレポートへの対応方法などを確認してください。