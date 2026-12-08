---
title: AIエージェントとKoinスキル
---

# AIエージェントとKoinスキル

Koinスキルは、コーディングエージェントにKoin 4.xおよびKoin Compiler Pluginの扱い方（どのスタイルを使用するか、定義をどのように宣言・接続（ワイヤリング）するか、他のDIフレームワークからどのように移行するか、Koinエラーをどう診断するかなど）を教えます。これらはGitHub上の[koin-skillsリポジトリ](https://github.com/InsertKoinIO/koin-skills)でKoinチームによってメンテナンスされており、Claude Code向けの`koin`プラグインや、他のエージェント向けの標準エージェントスキルとして公開されています。このページでは、それらのインストール方法と各スキルの機能について説明します。

## Claude Codeへのインストール {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

最初のコマンドでKoinスキルリポジトリをプラグインマーケットプレイスとして追加し、2番目のコマンドでそこから`koin`プラグインをインストールします。後でアップデートする場合は`/plugin marketplace update koin-skills`を実行します。

タスクがKotlin、Android、Compose、KMP、またはKtorプロジェクトにおける依存性注入（DI）に関わる場合、スキルは自動的にロードされます。名前を指定して明示的に呼び出す必要はありません。

## その他のエージェントへのインストール {id="install-in-other-agents"}

Cursor、Codex、Copilot、Windsurf、Geminiなど、エージェントスキルを読み込めるその他のエージェントの場合は、[skills](https://skills.sh) CLI（Node.js 22以降）を使用します。

```bash
npx skills add InsertKoinIO/koin-skills
```

このコマンドは[koin-skillsリポジトリ](https://github.com/InsertKoinIO/koin-skills)（完全なURLである`https://github.com/InsertKoinIO/koin-skills`も使用可能）からスキルを読み込み、4つのスキルを一覧表示して、選択したエージェント向けに選択したスキルをインストールします。プロンプトを表示せずにすべてインストールするには、`npx skills add InsertKoinIO/koin-skills --skill '*' -y`を実行します。また、各[GitHubリリース](https://github.com/InsertKoinIO/koin-skills/releases)には、スキルごとの`.skill`アーカイブと、完全なプラグインである`koin-plugin.zip`も添付されています。

## 各スキルの機能 {id="what-the-skills-do"}

| スキル | 用途 |
|---|---|
| `koin-setup` | 新規または既存のプロジェクトへのKoinの追加、あるいは既存のDIコンテナとの併用 |
| `koin` | プロジェクトのスタイルに応じたKoinコードの記述：定義、モジュール、エントリーポイント、スコープ、テスト |
| `di-migration` | Hilt、Dagger、Toothpick、Kodein、Metro、Koin 3.x、Koin DSL、またはKoin KSPからのモジュール単位の移行 |
| `koin-diagnose` | Koinのエラーやクラッシュの修正、およびランタイムでのアプリの動作チェック |

各スキルはこのドキュメントのルールに従います。新しいコードには[コンストラクタインジェクション](/docs/reference/koin-core/dsl)、Compiler Plugin DSL、またはKoin Annotationsを使用し、Koin KSPは決して使用しません。移行は段階的に行われ、最後のバインディングが移行されるまで既存のコンテナは動作し続けます。

## Kotzilla MCPサーバー {id="kotzilla-mcp-server"}

各スキルは、Koinエラーの診断やランタイムにおける定義の振る舞い（ライフタイム、スコープ、起動コスト）の計測のために、[Kotzilla](https://kotzilla.io) MCPサーバーを利用できます。利用には無料のKotzillaアカウントが必要です。スキルは有用な場合にこれを提案しますが、必須となることはありません。

Claude Codeでは、`koin`プラグインにこのサーバーが含まれています。サインインするまでは非アクティブのままです。`/mcp`を実行し、`plugin:koin:kotzilla`を選択してサインインしてください。その他のエージェントでは、エージェントのMCP設定にエンドポイント`https://mcp.kotzilla.io/mcp`（HTTPトランスポート、OAuth）を追加します。

## 制限事項 {id="limits"}

- これらのスキルは、Kotlin 2.3.20以降と組み合わせたKoin 4.2.2以降を対象としています。これより古いKoinの場合、現在のセットアップ内で動作し、1度だけアップグレードを提案します。
- スキルはエージェントをガイドするものであり、人間によるレビューに代わるものではありません。マージする前に変更内容を確認してください。
- ランタイムチェック（起動、メモリ、二重生成されたインスタンス）にはアプリ内にKotzilla SDKが必要です。SDKがない場合、スキルは計測値ではなくコードから推測される原因を指摘します。

## 関連情報 {id="related"}

- [Compiler Pluginのセットアップ](/docs/setup/compiler-plugin): スキルが依存するビルド時チェック。
- [Koin vs Hilt](/docs/intro/koin-vs-hilt): Hiltから移行する際の変更点。
- [モニタリング](/docs/tooling/monitor): ランタイムチェックの基盤となるKotzilla SDK。
- [GitHub上のKoin skills](https://github.com/InsertKoinIO/koin-skills): ソースコード、Issue、リリース。