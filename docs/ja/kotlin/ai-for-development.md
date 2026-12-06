[//]: # (title: Kotlin開発向けAIツール)
<web-summary>AIを活用してKotlin開発を強化し、AI Assistant、Junie、JetBrains Air、Kotlin AI skills、コーディングエージェント、およびIDE統合を使用して、コードの記述、テスト、レビュー、リファクタリングを行う方法を学びます。</web-summary>

AIを活用したツールは、Kotlin開発の多くのタスクを支援できます。コードの生成や解説、機能の実装、テストの作成、変更のレビュー、既存コードのリファクタリング、繰り返しの開発タスクの自動化などを行うことができます。

Kotlinエコシステムには、対話型開発、AIエージェント、および大規模なエージェントオーケストレーションのためのツールが含まれています。ワークフローに応じて、以下のことが行えます。

* [](#develop-in-the-ide): IntelliJ IDEAやAndroid StudioなどのIDEで直接AI機能を使用する。
* [AIエージェントを使用する](#use-ai-agents): Junieやサードパーティ製のエージェントなどのAIエージェントを選択し、Kotlin AI skillsによってそのKotlin専門知識を向上させる。
* [AI開発の管理とスケーリング](#manage-ai-agents): 対話型および自動化されたエージェントワークフローを調整する。

```mermaid
graph LR
    DefineTask["**タスクの定義**
        AIエージェント"]
    Guide["**AIツールのガイド**
        Kotlin AI skills"]
    Connect["**IDEへの接続**
        ACP、MCPサーバー"]
    Implement["**開発**
        AIエージェント"]
    Review["**レビューと改善**
        AIエージェント"]
    Automate["**自動化と管理**
        JetBrains Air"]

    DefineTask --> Guide --> Connect --> Implement --> Review --> Automate

    classDef largeNode font-size:18px;
    class DefineTask,Guide,Connect,Implement,Review,Automate largeNode;
```

このページでは、ツール間の違いと、ワークフローのさまざまな段階でそれらがどのように役立つかについて説明します。

## IDEでの開発 {id="develop-in-the-ide"}

IDEは、開発環境で直接AIを活用した機能を提供できます。IDEを離れることなく、Kotlinコードの記述、変更、レビューが可能です。

### Air in IDEs {id="air-in-ides"}

[Air in IDEs](https://www.jetbrains.com/air/ides/) は、JetBrains IDE内でコーディングエージェントと連携するための環境を提供するプラグインです。プロジェクト間でエージェントセッションを開始し、その進捗を追跡し、コードナビゲーションやインスペクションなどのIDE機能を使用して変更をレビューするために使用します。差分（diff）にコメントを追加し、エージェントに作業の修正を依頼できます。

Airを使用すると、ローカルマシンにインストールされた互換性のあるエージェントを接続したり、[ACPレジストリ](https://agentclientprotocol.com/get-started/registry)からエージェントを選択したりできます。また、タスクをローカルで実行したり、[Air Teams](https://air.jetbrains.cloud/)を通じてより長時間のタスクをクラウドエージェントに委託したりすることも可能です。

[Air in JetBrains IDEs](https://www.jetbrains.com/air/ides/)についての詳細はこちらをご覧ください。

### AI Assistant {id="ai-assistant"}

[AI Assistant](https://plugins.jetbrains.com/plugin/22282-jetbrains-ai-assistant)は、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/)などのJetBrains IDEや、[Android Studio](https://developer.android.com/studio)内で直接AIによる支援を提供します。個々の変更を自分でコントロールしながら進めたい対話型の開発タスクに使用できます。

AI Assistantは以下を提供します:

* [Junie](https://www.jetbrains.com/junie/)、Claude Code、OpenAI Codex、およびAgent Client Protocolをサポートするサードパーティ製エージェントを含む、AIエージェントへのアクセス。
* Gemini、GPT、Claudeなどのクラウドホスト型モデルや、独自のローカルモデルを使用したコンテキスト認識型AIチャット。
* AI支援によるコード補完と次の編集候補（next edit suggestions）の提示。

[JetBrains IDEとのAI Assistantの統合](https://www.jetbrains.com/help/ai-assistant/about-ai-assistant.html)についての詳細はこちらをご覧ください。

## AIエージェントの使用 {id="use-ai-agents"}

AIエージェントは、対話型のAIアシスタントよりも少ない直接的な指示で開発タスクを実行できます。例えば、プロジェクトの調査、実装手順の計画、複数ファイルの変更、コマンドやテストの実行などが可能です。

> どのAIエージェントを使用すべきかわからない場合は、[Kotlin Benchmark](https://kotlinlang.org/benchmark/)をチェックして、Kotlin開発タスクにおけるさまざまなエージェントのパフォーマンスを比較してください。
> 
{style="tip"}

### Air Gateway {id="air-gateway"}

[Air Gateway](https://www.jetbrains.com/air/gateway/)は、Claude Code、Codex、Junie CLIなどのターミナルエージェントを、JetBrainsアカウントを介してJetBrains AIクレジットを使用して実行するためのコマンドラインツールです。エージェントは既存のターミナルワークフローを維持したまま、エージェントやモデルへのアクセスをJetBrains Consoleを通じて一元管理できます。

[Air Gateway](https://www.jetbrains.com/air/gateway/)についての詳細はこちらをご覧ください。

### Air Context {id="air-context"}

[Air Context](https://www.jetbrains.com/air/context/)は、コマンドラインインターフェースを備えたコードベースインデックス作成サービスです。リポジトリのセマンティックインデックスを構築し、コーディングエージェントが関連するコード、API、依存関係、テスト、実装パターンを見つけられるようにします。

エージェントが大規模なコードベースを探索したり、既存の実装やプロジェクトの規約を見つけたりする必要がある場合にAir Contextを使用します。Claude Code、Codex CLI、Junie CLIなどのサポートされているエージェントと統合され、IDEやその他のサポートされているエディタから利用できます。

[Air Context](https://www.jetbrains.com/air/context/)についての詳細はこちらをご覧ください。

### Junie {id="junie"}

[Junie](https://junie.jetbrains.com/)は、JetBrainsのAIエージェントです。Junieは[JetBrains IDEおよびAndroid Studio内](https://plugins.jetbrains.com/plugin/26104-junie-the-ai-coding-agent-by-jetbrains)、[ターミナルから](https://junie.jetbrains.com/docs/junie-cli.html)、またはCI/CDパイプラインにおける[ヘッドレスモード](https://junie.jetbrains.com/docs/junie-headless.html)で使用できます。また、Junieを[GitHubワークフロー](https://junie.jetbrains.com/docs/junie-on-github.html)に統合することも可能です。

Junieは、単一のコード提案やチャットの応答以上のものを必要とするタスク向けに設計されています。複数ファイルに関わる開発タスクや、計画と実行を必要とする開発タスクにJunieを使用してください。機能の実装、複数ファイルにまたがるコードの更新、テストの追加、メンテナンス作業の実行などを依頼できます。

JunieをIDE内で実行すると、プロジェクトのインデックス作成、コードナビゲーション、インスペクション、リファクタリング、デバッグ、フレームワークを考慮したプロジェクト分析などのIDE機能も利用できます。

[Junie](https://junie.jetbrains.com/docs/get-started-with-junie.html)についての詳細はこちらをご覧ください。

### サードパーティ製AIエージェント {id="third-party-ai-agents"}

多くのサードパーティ製AI開発ツールがKotlinをサポートしています。これらはIDE拡張機能、スタンドアロンエディタ、コマンドラインツール、クラウドベースの開発環境として利用可能です。例えば以下のものがあります:

* GitHub Copilot
* Google Gemini
* Claude Code
* OpenAI Codex

好みの開発環境に合っている場合や、ワークフローに適した機能を提供している場合は、サードパーティ製ツールを選択してください。これらのツールの多くは、Kotlinコードの生成、解説、テスト作成、リファクタリングをサポートしています。

サードパーティ製ツールは単体で使用することも、ACPを介して互換性のあるエージェントをJetBrains IDEに接続して使用することもできます。

### MCPサーバー {id="mcp-servers"}

Model Context Protocol（MCP）は、AIモデルを外部のデータソース、ツール、システムに接続します。JetBrainsは、Kotlinの開発体験をより生産的にする複数のMCPサーバーをメンテナンスしています:

* [JetBrains IDE MCPサーバー](https://plugins.jetbrains.com/plugin/26071-mcp-server)はIDEの機能を公開します。このサーバーを使用することで、AIエージェントはプロジェクトのインデックス作成、コードナビゲーション、リファクタリング、インスペクション、ビルド実行などのIDE機能を利用できます。これにより、エージェントはKotlinプロジェクトをより深く理解し、コードの生成や評価をより効率的に行う手段を得られます。
* [MCP Kotlin SDK](kotlin-ai-apps-development-overview.md#model-context-protocol-mcp-kotlin-sdk)は、Kotlin Multiplatformによる実装です。KotlinでAIを活用したアプリケーションを構築し、JVM、WebAssembly、iOSにわたるLLM環境との統合を支援します。
* Kotlin Multiplatformプロジェクト向けには、[klibs.io MCPサーバー](https://github.com/JetBrains/klibs-io/blob/master/integrations/mcp/README.md)が、利用可能なマルチプラットフォームライブラリのカタログへのアクセスをエージェントに提供し、既存のソリューションをより効率的に検索できるようにします。
* Compose Multiplatformプロジェクト向けには、[Compose Hot Reload MCPサーバー](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html#mcp-server-for-ai-agents)により、エージェントがリロード可能なアプリと直接対話（リロードのトリガー、スクリーンショットの取得、セマンティックツリーの読み取りなど）を行えるようになります。

### Kotlin AI skills {id="kotlin-ai-skills"}

Kotlin AI skillsは、Kotlin開発タスクにおいてAIエージェントをガイドする再利用可能な指示です。エージェントがこれらのタスクをより一貫して実行するのに役立ちます。

イディオマティック（慣用的な）Kotlinパターン、Kotlinコーディング規約、プロジェクト固有の期待事項にエージェントを導きたい場合にKotlin AI skillsを使用します。スキルは、Kotlinコードの記述、言語機能の説明、ドキュメントの生成、テストの作成、コードのレビュー、移行ガイダンスの適用などのタスクをAIエージェントが実行するのに役立ちます。

Kotlin AI skillsは、IDEベースのエージェント、コマンドラインエージェント、および再利用可能な指示をサポートする外部AIツールを含む、さまざまなエージェントやワークフローで使用できます。

[](kotlin-ai-skills.md)についての詳細はこちらをご覧ください。

### Kotlin固有の受け入れ基準 {id="kotlin-specific-acceptance-criteria"}

特にKotlin Multiplatformプロジェクトは複雑であるため、エージェントがプロジェクト全体の構造や特定の変更による影響を見失ってしまうことがあります。

エージェントを支援するために、一般的な成功基準（[AGENTS.md](https://agents.md/)）またはタスク固有の成功基準として以下の例を含めることができます:

* 変更を加えた後、ターゲット固有のテストが利用可能な場合は常にそれを実行する。 
* タスクが完了したとみなす前に、設定されているすべてのKMPターゲットが正常にビルドできることを検証する。 
* 後からエージェント（または開発者）が共通コード内でプラットフォーム固有のAPIを誤って使用しないよう、プラットフォーム固有のAPIが共通コードに漏れ出していないか実装をレビューする。

## AIエージェントの管理 {id="manage-ai-agents"}

開発チームでは、繰り返しのタスクを自動化したり、エージェントのアクティビティを監視したり、導入を決定する前にさまざまなツールを評価したりするために、複数のAIエージェントが必要になる場合があります。以下のツールは、個々のコーディングセッションを超えたAI支援開発をサポートします。

### Air Teams {id="air-teams"}

[Air Teams](https://www.jetbrains.com/air/)を使用すると、共有プロジェクトや専用のクラウド環境でチームがエージェントタスクを共同で進めることができます。チームは各プロジェクトのマシンリソース、ネットワークアクセス、変数、シークレットを設定し、MCPサーバーを接続することで、チームメンバーとエージェントが同じ外部ツールを利用できるようにします。

プロジェクトでコラボレーションやレビューのための共有エージェント環境およびセッションが必要な場合に、Air Teamsを使用します。

[Air Teams](https://www.jetbrains.com/air/)についての詳細を確認するか、[Air Teamsにアクセス](https://air.jetbrains.cloud/)してください。

### Air Governance {id="air-governance"}

[Air Governance](https://www.jetbrains.com/air/governance/)は、AI支援開発およびエージェント駆動開発に対する組織レベルの制御を提供します。管理者は開発者が使用できるエージェント、モデル、MCPサーバーを制御し、AIクレジットの上限を設定できます。ポリシーは組織全体に適用することも、特定のチームや個人に合わせて調整することも可能です。利用状況の分析（Usage analytics）により、チームがどのツールを使用しているか、どこに投資すべきかを把握できます。

組織でさまざまなAIツールやプロバイダーにわたるアクセスとコストを管理する必要がある場合にAir Governanceを使用します。JetBrains AIを使用することも、組織独自のプロバイダーAPIキーを提供しながら利用を一元管理することもできます。

[Air Governance](https://www.jetbrains.com/air/governance/)についての詳細はこちらをご覧ください。