[//]: # (title: Kotlinコードスタイルへの移行)

<no-index/>

> Kotlin 1.4.0 以降、IntelliJ IDEA ではすべてのプロジェクトで公式コードスタイルフォーマットがデフォルトで有効になっています。
> 
{style="note"}

## Kotlinコーディング規約とIntelliJ IDEAフォーマッター {id="kotlin-coding-conventions-and-intellij-idea-formatter"}

[Kotlinコーディング規約](coding-conventions.md)は慣用的なKotlinを書くためのいくつかの側面に関わっており、その中にはKotlinコードの可読性向上を目的とした一連のフォーマット推奨事項も含まれています。

IntelliJ IDEAに組み込まれているコードフォーマッターは、以前は現在推奨されているものとは異なるフォーマットを生成するデフォルト設定になっていました。

IntelliJ IDEAのデフォルト設定を切り替えてフォーマットをKotlinコーディング規約と一致させることで、この不整合を解消したいと考えました。そのため、以下のような移行プランが実施されました:

* Kotlin 1.3.0 以降、公式コードスタイルのフォーマットは新規プロジェクトでのみデフォルトで有効になりました（古いフォーマットを手動で有効にすることも可能です）。
* 既存プロジェクトの作成者は、Kotlinコーディング規約への移行を選択できます。
* 既存プロジェクトの作成者は、プロジェクトで古いコードスタイルを使用することを明示的に宣言することを選択できます（これにより、将来デフォルトが切り替わってもプロジェクトは影響を受けません）。
* Kotlin 1.4.0 以降、Kotlinコーディング規約と一致させるため、すべてのプロジェクトでデフォルトフォーマットが有効になりました。

## 「Kotlinコーディング規約」と「IntelliJ IDEAデフォルトコードスタイル」の違い {id="differences-between-kotlin-coding-conventions-and-intellij-idea-default-code-style"}

最も顕著な変更点は、継続インデント（continuation indentation）のポリシーです。複数行にわたる式が前の行で終わっていないことを示すためにダブルインデントを使用するのは良いアイデアです。これはシンプルで一般的なルールですが、このようにフォーマットすると一部のKotlin構文が少し不格好に見えてしまいます。Kotlinコーディング規約では、以前は長い継続インデントが強制されていたケースでも、シングルインデントを使用することが推奨されています。

<img src="code-formatting-diff.png" alt="Code formatting" width="700"/>

実際にはかなりのコードが影響を受けるため、これは主要なコードスタイルのアップデートと見なすことができます。

## 新しいコードスタイルへの移行に関する検討 {id="migration-to-a-new-code-style-discussion"}

古い方法でフォーマットされたコードが存在しない新規プロジェクトから開始する場合、新しいコードスタイルの採用はごく自然なプロセスとなるでしょう。そのため、バージョン1.3.0以降、Kotlin IntelliJプラグインは[コーディング規約](coding-conventions.md)ドキュメントのフォーマットがデフォルトで有効になった状態で新規プロジェクトを作成します。

既存のプロジェクトでフォーマットを変更することははるかに負担の大きいタスクであり、おそらくチームですべての注意事項を話し合うことから始めるべきです。

既存プロジェクトでコードスタイルを変更する最大のデメリットは、VCS（バージョン管理システム）の blame / annotate 機能が無関係なコミットを指すことが多くなる点です。各VCSにはこの問題に対処する何らかの方法がありますが（IntelliJ IDEAでは["Annotate Previous Revision"](https://www.jetbrains.com/help/idea/investigate-changes.html)を使用できます）、新しいスタイルがすべての労力に見合う価値があるかどうかを判断することが重要です。コードの再フォーマットを行うコミットと意味のある変更のコミットを分離するプラクティスは、後からの調査に非常に役立ちます。

また、複数のサブシステムにわたって大量のファイルをコミットすると各個人のブランチでマージコンフリクトが発生する可能性があるため、大規模なチームほど移行が困難になることがあります。個々のコンフリクトの解決は通常ささいなものですが、現在作業中の大規模な機能ブランチがないかどうかを把握しておくのが賢明です。

一般的に、小規模なプロジェクトではすべてのファイルを一度に変換することをおすすめします。

中規模から大規模のプロジェクトでは、判断が難しい場合があります。すぐに多くのファイルを更新する準備ができていない場合は、モジュールごとに移行するか、変更されたファイルのみを対象に段階的な移行を続けるという選択もできます。

## 新しいコードスタイルへの移行 {id="migration-to-a-new-code-style"}

Kotlinコーディング規約のコードスタイルへの切り替えは、**Settings/Preferences** | **Editor** | **Code Style** | **Kotlin** ダイアログで行えます。スキームを **Project** に切り替え、**Set from...** | **Kotlin style guide** を有効にします。

これらの変更をプロジェクトのすべての開発者と共有するには、`.idea/codeStyle` フォルダをVCSにコミットする必要があります。

プロジェクトの構成に外部ビルドシステムが使用されており、`.idea/codeStyle` フォルダを共有しない方針をとる場合は、追加のプロパティを設定することでKotlinコーディング規約を強制できます:

### Gradle の場合 {id="in-gradle"}

プロジェクトルートの `gradle.properties` ファイルに `kotlin.code.style=official` プロパティを追加し、そのファイルをVCSにコミットします。

### Maven の場合 {id="in-maven"}

プロジェクトルートの `pom.xml` ファイルに `kotlin.code.style` プロパティとして `official` を追加します。

```
<properties>
  <kotlin.code.style>official</kotlin.code.style>
</properties>
```

>**kotlin.code.style** オプションを設定すると、プロジェクトのインポート時にコードスタイルのスキームが変更され、コードスタイル設定が変わる可能性があります。
>
{style="warning"}

コードスタイル設定を更新した後、プロジェクトビューで対象のスコープに対して **Reformat Code** を実行します。

<img src="reformat-code.png" alt="Reformat code" width="500"/>

段階的な移行を行う場合は、**File is not formatted according to project settings** インスペクションを有効にすることができます。これにより、再フォーマットすべき箇所がハイライト表示されます。**Apply only to modified files** オプションを有効にすると、インスペクションは変更されたファイル内のフォーマット問題のみを表示します。そのようなファイルはいずれにせよ近いうちにコミットされる可能性が高いでしょう。

## プロジェクトに古いコードスタイルを保持する {id="store-old-code-style-in-project"}

プロジェクトの適切なコードスタイルとして、IntelliJ IDEA のコードスタイルを明示的に設定することも常に可能です:

1. **Settings/Preferences** | **Editor** | **Code Style** | **Kotlin** で、**Project** スキームに切り替えます。
2. **Load/Save** タブを開き、**Use defaults from** で **Kotlin obsolete IntelliJ IDEA codestyle** を選択します。

プロジェクトの開発者間で変更を共有するには、`.idea/codeStyle` フォルダをVCSにコミットする必要があります。
あるいは、Gradle や Maven で構成されたプロジェクトでは **kotlin.code.style**=**obsolete** を使用することもできます。