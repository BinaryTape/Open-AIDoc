---
title: AI エージェントと Koin Skills
---

# AI エージェントと Koin Skills

Koin skillsは、Claude Code、Cursor、Codex、Copilotなどのコーディングエージェントに、本ドキュメントの作法に沿ってKoinコードを書くよう指示・ガイドします。KoinチームがGitHubの[koin-skillsリポジトリ](https://github.com/InsertKoinIO/koin-skills)で管理・保守しています。このページでは、それらのインストール方法と各スキルの機能について説明します。

## Claude Code へのインストール {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

最初のコマンドでKoin skillsリポジトリをプラグインマーケットプレイスとして追加し、2番目のコマンドでそこから`koin`プラグインをインストールします。後でアップデートする場合は`/plugin marketplace update koin-skills`を実行します。

Kotlin、Android、Compose、KMP、またはKtorプロジェクトでタスクが依存関係注入（DI）に関わると、スキルは自動的に読み込まれます。名前を指定して明示的に呼び出す必要はありません。

## その他のエージェントへのインストール {id="install-in-other-agents"}

Cursor、Codex、Copilot、Windsurf、Geminiなど、agent skillsを読み込めるその他のエージェントでは、[skills](https://skills.sh) CLI（Node.js 22以降）を使用します。

```bash
npx skills add InsertKoinIO/koin-skills
```

CLIには4つのスキルがリスト表示され、選択したエージェント向けに指定したスキルがインストールされます。確認プロンプトを表示せずにすべてをインストールするには、次のように実行します。

```bash
npx skills add InsertKoinIO/koin-skills --skill '*' -y
```

`InsertKoinIO/koin-skills`の代わりに、完全なURLである`https://github.com/InsertKoinIO/koin-skills`を指定することもできます。また、各[GitHubリリース](https://github.com/InsertKoinIO/koin-skills/releases)には、スキルごとの`.skill`アーカイブと、完全なプラグインである`koin-plugin.zip`が添付されています。

## 各スキルの役割 {id="what-the-skills-do"}

- `koin-setup`: 新規または既存のプロジェクト、あるいは既存のDIコンテナと並行してKoinを追加します。
- `koin`: プロジェクトのスタイルに合わせたKoinコード（定義、モジュール、エントリーポイント、スコープ、テスト）を作成します。
- `di-migration`: Hilt、Dagger、Toothpick、Kodein、Metro、Koin 3.x、Koin DSL、Koin KSPからモジュール単位で移行します。
- `koin-diagnose`: Koinのエラーやクラッシュを修正し、実行時におけるアプリの挙動を確認します。

これらのスキルは本ドキュメントのルールに従います。[コンストラクタインジェクション](/docs/reference/koin-core/dsl)、Compiler Plugin DSL、またはKoin Annotationsを使用し、新規コードでKoin KSPを使用することはありません。移行は段階的に行われ、最後のバインディングが移行されるまで古いコンテナも稼働し続けます。

## Kotzilla MCP サーバー {id="kotzilla-mcp-server"}

これらのスキルは、[Kotzilla](https://kotzilla.io) MCPサーバーを使用してKoinエラーを診断し、実行時における定義の挙動（ライフタイム、スコープ、起動コスト）を計測できます。利用には無料のKotzillaアカウントが必要です。スキルは有用な場合にこれを提案しますが、必須となることはありません。

Claude Codeでは、`koin`プラグインにこのサーバーが含まれています。サインインするまでは非アクティブのままです。`/mcp`を実行し、`plugin:koin:kotzilla`を選択してサインインしてください。その他のエージェントでは、エージェントのMCP設定にエンドポイント`https://mcp.kotzilla.io/mcp`（HTTPトランスポート、OAuth）を追加します。

## 制限事項 {id="limits"}

- これらのスキルは、Kotlin 2.3.20以降と組み合わせたKoin 4.2.2以降を対象としています。古いバージョンのKoinでは現在のセットアップの範囲で動作し、1度だけアップグレードを提案します。
- スキルはエージェントをガイドするものであり、コードレビューの代わりにはなりません。マージする前に変更内容を確認してください。
- ランタイムチェック（起動時間、メモリ、二重生成されたインスタンス）には、アプリ内にKotzilla SDKを組み込む必要があります。SDKがない場合、スキルは計測結果ではなくコードから推測される原因を指摘します。

## 関連情報 {id="related"}

- [Compiler Plugin setup](/docs/setup/compiler-plugin): スキルが依存するビルド時チェック。
- [Koin vs Hilt](/docs/intro/koin-vs-hilt): Hiltから移行する際の変更点。
- [Monitoring](/docs/tooling/monitor): ランタイムチェックを支えるKotzilla SDK。
- [Koin skills on GitHub](https://github.com/InsertKoinIO/koin-skills): ソースコード、Issue、リリース。