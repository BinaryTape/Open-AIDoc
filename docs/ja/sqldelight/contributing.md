# コントリビューション

このプロジェクトにおける私たちの目標は、信頼できる、シンプルで高速、かつ安全なコンポーネントを構築することです。一般的なユースケースに容易に対応できるよう意図的にプロジェクトのスコープを定め、さらに特殊なユースケースにも対応できるよう拡張性を持たせています。

## 生成ツールの不使用 {id="no-generative-tools"}

私たちはソースコードやドキュメントにおいてLLMや生成ツールを使用しません。コミット、Issue、プルリクエストにおける人間同士のコミュニケーションでもそれらを使用しません。私たちは「書くことは考えること（writing is thinking）」であると信じており、自分たちの成果物が思慮深いものであってほしいと願っています。

すべてのコントリビューターにも同様にすることを求めます。全員が努力しているときのほうが、ものづくりはずっと楽しいものです。

プロジェクトの文化を守るため、LLMによって生成されたコントリビューションは直ちにリジェクトします。違反を繰り返すユーザーはアクセス禁止（BAN）とします。

このポリシーに対するわずかな例外：

* 英語を母国語としない方は、その旨を開示する場合に限り機械翻訳ツールを使用できます。
* ローカルのオートコンプリート。（トークン単位で課金・測定されるツールは避けてください。）

コーディングは楽しいものです。

## コードのコントリビューション {id="code-contributions"}

本プロジェクトにコードで貢献したい場合は、GitHub上でリポジトリをフォークし、プルリクエストを送信することで行うことができます。

コードを提出する際は、可能な限りコードの可読性を維持するため、既存の規約やスタイルに従うよう最大限努めてください。

## SQLDelight {id="sqldelight"}

コントリビューションを始めたい場合は、SQLDelightのどの部分に貢献したいかに応じて以下のガイドを参照してください。まだよくわからない場合は、調査しているIssueに行き詰まっている点をコメントしていただければそこで回答します。あるいは、行いたいことについてのIssueを作成してディスカッションを開始してください。

### IDEプラグイン {id="ide-plugin"}

バグを修正したりIDEを拡張したい場合、通常は `sqldelight-idea-plugin` モジュールでコードを変更します。
変更内容は `./gradlew runIde` タスクを使用してテストでき、`./gradlew runIde --debug-jvm` を使用してライブデバッグを行うことができます。

IDEでバグが発生しているもののサンプルプロジェクトで再現できない場合は、IDE自体をライブデバッグできます。これを行うには、2つ目のIntelliJをインストールする必要があります。[Toolbox](https://www.jetbrains.com/toolbox-app/) を使用し、IDEリストの下部までスクロールして別のバージョンのIntelliJを選択することで準備できます。

デバッガを使用したい側のIDEでSQLDelightリポジトリをチェックアウトし、新しい `Remote` の実行構成（Run Configuration）を作成します。「Command line arguments for remote JVM」に、`-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005` のような値があらかじめ入力されます。その値をコピーし、デバッグ対象のIDEを開きます。`Help -> Edit Custom VM Options` を選択し、開いたファイルの末尾にコピーした行を貼り付けます。デバッグ対象のIDEを再起動し、起動したら実行構成を作成した側のIDEを開いて、作成したリモート構成を使用してデバッガをアタッチします。

IDEプラグインのビルドや機能開発に関する詳細は、[Official Jetbrains Documentation](https://jetbrains.org/intellij/sdk/docs/reference_guide/custom_language_support.html) を参照するか、[Jetbrains Platform Slack](https://blog.jetbrains.com/platform/2019/10/introducing-jetbrains-platform-slack-for-plugin-developers/) にご参加ください。

### ドライバー {id="drivers"}

独自のドライバーを作成したい場合は、`runtime` アーティファクトを使用してSQLDelightリポジトリの外部で作成できます。ドライバーをテストするには、`driver-test` に依存関係を追加し、`DriverTest` と `TransactionTest` を継承してSQLDelightが期待するとおりに動作することを確認できます。

#### 非同期ドライバー {id="asynchronous-drivers"}

非同期呼び出しを行うドライバーは、`runtime-async` アーティファクトを使用して実装できます。

### Gradle {id="gradle"}

Gradleに関する問題が発生した場合は、まず `sqldelight-gradle-plugin/src/test` 配下の他のフォルダと同様に、問題を再現するテストフィクスチャ（test fixture）を作成してください。修正方法がわからない場合は、この失敗するテストを含むPRを開くだけでも問題ありません！テストケースの提供には非常に感謝しています。
統合テストでは、SQLite/MySQL/PostgreSQLなどを実行し、それぞれのランタイム環境とSQLDelightを使用してSQLクエリを実行するGradleプロジェクト全体をセットアップする方法が示されています。SQLDelightでランタイムの問題が発生している場合は、これらの既存の統合テストにテストを追加することを検討してください。

### コンパイラ {id="compiler"}

SQLDelightのコンパイラには多くのレイヤーがあります。（SQLの構文解析ではなく）コード生成（codegen）のみに関心がある場合は、`sqldelight-compiler` モジュールにコントリビューションを行うことになります。パーサーに関心がある場合は、[sql-psi](https://github.com/alecstrong/sql-psi) に貢献する必要があります。SQLDelightはKotlinコードの生成に [kotlinpoet](https://github.com/square/kotlinpoet) を使用しています。インポートが正しく機能するように、Kotlinの型を参照する際は必ずそのAPIを使用してください。コード生成を何らかの形で変更した場合は、プルリクエストを開く前に `./gradlew build` を実行してください。これにより `sqldelight-compiler:integration-tests` の統合テストが更新されます。統合テスト（ランタイム環境でSQLクエリを実行すること）を作成したい場合は、`sqldelight-compiler:integration-tests` にテストを追加してください。

---

## SQL PSI {id="sql-psi"}

次のセクションでは、パーサーおよびPSIレイヤーへのコントリビューション方法について説明しますが、その前に [multiple dialects](https://www.alecstrong.com/posts/multiple-dialects/) のブログ記事を読んで、[sql-psi](https://github.com/AlecStrong/sql-psi) のさまざまな構成要素を理解しておく必要があります。SQLDelightと同様に、問題に直面しているものの修正方法がわからない場合やサポートが必要な場合は、GitHubのIssueにコメントするか、新しいIssueを作成してディスカッションを開始してください。

SQL-PSIの変更については、対応する `core/src/test/fixtures_*` フォルダにテストフィクスチャを追加する必要があります。接尾辞のない `fixtures` フォルダは、すべてのダイアレクト（方言）を対象に実行されます。変更がsql-psiにマージされた後、SQLDelight側でも変更が必要な場合は、SQLDelightの `sql-psi-dev` ブランチをチェックアウトし、そのブランチをPRのターゲットに指定してください。このブランチはsql-psiのスナップショットリリースを使用しているため、sql-psiの変更がマージされてから約10分後にSQLDelightの変更をビルドできます。

### 文法（Grammar） {id="grammar"}

文法に追加を行う場合は、まずそれが既存の文法に追加する新しいルールなのか、それともANSI SQL（[sql.bnf](https://github.com/AlecStrong/sql-psi/blob/master/core/src/main/kotlin/com/alecstrong/sql/psi/core/sql.bnf) にあります）からオーバーライドしたいルールなのかを判断してください。どちらの場合も新しい文法でそのルールを定義する必要がありますが、ANSI SQLのルールをオーバーライドする場合は、overridesリストに追加し、ルールにoverride属性を設定してください：

```bnf
overrides ::= my_rule

my_rule ::= SOME_TOKEN {
  override = true
}
```

ルールの定義は、ANSI-SQLのルールをそのままコピー＆ペーストすることから始めてください。ANSI-SQLのルールを参照するには `{}` で囲む必要があります。そのため、オーバーライドルール内のすべての外部ルールは `{}` で囲む必要があります：

```bnf
my_rule ::= internal_rule {external_rule} {
  override = true
}
internal_rule ::= SOME_TOKEN
```

注意点として、ANSI-SQLの `expr` ルールを参照する場合は、特殊でありオーバーライドできないため、`<<expr '-1'>>` のように記述する必要があります。

ANSI SQLから使用したいトークンも手動でインポートする必要があります：

```bnf
{
  parserImports = [
    "static com.alecstrong.sql.psi.core.psi.SqlTypes.DELETE"
    "static com.alecstrong.sql.psi.core.psi.SqlTypes.FROM"
  ]
}
overrides ::= delete

delete ::= DELETE FROM {table_name} {
  override = true
}
```

ダイアレクト独自でトークンを追加することはできませんが、`""` で囲むことで完全一致するテキストを要求できます：

```bnf
my_rule ::= "SOME_TOKEN"
```

オーバーライドルールであっても、元のルールの型に準拠したコードを生成する必要があるため、元のルール用の既存の型を必ず `implement` および `extend` してください：

```bnf
my_rule ::= internal_rule {external_rule} {
  extends = "com.alecstrong.sql.psi.core.psi.impl.SqlMyRuleImpl"
  implements = "com.alecstrong.sql.psi.core.psi.SqlMyRule"
  overrides = true
}
```

文法におけるルールのオーバーライドの例については、PostgreSQLに `RETURNING` 構文を追加した [this pr](https://github.com/AlecStrong/sql-psi/pull/163/files) を参照してください。

### ルールの挙動（Rule Behavior） {id="rule-behavior"}

多くの場合、PSIレイヤーの挙動を変更したいことがあります（例えば、コンパイルを失敗させたい状況でエラーをスローするなど）。これを行うには、ルールの `extends` の代わりに、新しいロジックを含む自作のクラスを指定する `mixin` を使用します：

```bnf
my_rule ::= interal_rule {external_rule} {
  mixin = "com.alecstrong.sql.psi.MyRuleMixin"
  implements = "com.alecstrong.sql.psi.core.psi.SqlMyRule"
  overrides = true
}
```

そしてそのクラスで、元のANSI SQLの型とSQL-PSIの基底クラスである `SqlCompositeElementImpl` を確実に実装・継承してください：

```
class MyRule(
  node: ASTNode
) : SqlCompositeElementImpl(node),
    SqlMyRule {
  fun annotate(annotationHolder: SqlAnnotationHolder) {
    if (internal_rule.text == "bad_text") {
      annotationHolder.createErrorAnnotation("Invalid text value", internal_rule)
    }
  }
}
```

例えば、[DropIndexMixin](https://github.com/AlecStrong/sql-psi/blob/f1137ff82dd0aa77f741a09d88855fbf9b751c00/core/src/main/kotlin/com/alecstrong/sql/psi/core/psi/mixins/DropIndexMixin.kt) は、ドロップされるインデックスがスキーマ内に存在することを検証します。

---

このドキュメントで説明されていないコントリビューションに関する質問がある場合は、気軽にSQLDelightにIssueを起票するか、改善のためのPRを作成してください！