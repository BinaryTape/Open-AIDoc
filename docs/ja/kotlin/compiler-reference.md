[//]: # (title: Kotlin コンパイラオプション)

<show-structure depth="1"/>

Kotlin の各リリースには、サポートされているターゲット用のコンパイラが含まれています: 
JVM、JavaScript、そして[サポートされているプラットフォーム](native-overview.md#target-platforms)用のネイティブバイナリです。

これらのコンパイラは、以下によって使用されます:
* IDE: Kotlin プロジェクトで __Compile__ または __Run__ ボタンをクリックしたとき。
* Gradle: コンソールまたは IDE で `gradle build` を実行したとき。
* Maven: コンソールまたは IDE で `mvn compile` や `mvn test-compile` を実行したとき。

また、[コマンドラインコンパイラの使用](command-line.md)チュートリアルで説明されているように、
コマンドラインから手動で Kotlin コンパイラを実行することもできます。

## コンパイラオプション {id="compiler-options"}

Kotlin コンパイラには、コンパイルプロセスをカスタマイズするための多くのオプションが用意されています。
各ターゲット向けのコンパイラオプションとその説明は、このページに記載されています。

コンパイラオプションとその値（*コンパイラ引数*）を設定する方法はいくつかあります:
* IntelliJ IDEA の場合、**Settings/Preferences** | **Build, Execution, Deployment** | **Compiler** | **Kotlin Compiler** の **Additional command line parameters** テキストボックスにコンパイラ引数を入力します。
* Gradle を使用している場合、Kotlin コンパイルタスクの `compilerOptions` プロパティでコンパイラ引数を指定します。
詳細は [Gradle コンパイラオプション](gradle-compiler-options.md#how-to-define-options) を参照してください。
* Maven を使用している場合、Maven プラグインノードの `<configuration>` 要素内でコンパイラ引数を指定します。
詳細は [Maven](maven-kotlin-compiler.md#specify-compiler-options) を参照してください。
* コマンドラインコンパイラを実行する場合は、ユーティリティ呼び出しに直接コンパイラ引数を追加するか、[argfile](#argfile) に記述します。

  例:

  ```bash
  $ kotlinc hello.kt -include-runtime -d hello.jar
  ```

  > Windows では、区切り文字（空白、`=`、`;`、`,`）を含むコンパイラ引数を渡す場合、
  > それらの引数をダブルクォーテーション（`"`）で囲んでください。
  > ```
  > $ kotlinc.bat hello.kt -include-runtime -d "My Folder\hello.jar"
  > ```
  {style="note"}

## コンパイラオプションのスキーマ {id="schema-for-compiler-options"}

すべてのコンパイラオプションの共通スキーマは、JAR アーティファクトとして [`org.jetbrains.kotlin:kotlin-compiler-arguments-description`](https://central.sonatype.com/artifact/org.jetbrains.kotlin/kotlin-compiler-arguments-description) で公開されています。
このアーティファクトには、（Kotlin 以外の利用者向けに）すべてのコンパイラオプションの説明のコード表現と JSON 等価物の両方が含まれています。また、各オプションが導入または安定化されたバージョンなどのメタデータも含まれています。

## 共通オプション {id="common-options"}

以下のオプションは、すべての Kotlin コンパイラで共通です。

### -api-version _version_ {id="api-version-version"}

実行時にコードが使用できる Kotlin API を制御するために API バージョンを設定します。例えば、Kotlin コンパイラバージョン 2.4.0 で `-api-version=2.1` を使用すると、コードは Kotlin 標準ライブラリ 2.1.0 との互換性を維持します。

`-api-version` の値は、`-language-version` の値より高く設定することはできません。

ほとんどの場合、API バージョンと[言語バージョン](#language-version-version)は同じにする必要があります。例外として、より古いバージョンの Kotlin 標準ライブラリを実行する必要がある利用者のためにライブラリを開発する場合があります。その場合は、それらの利用者が利用できない API を誤って使用しないように、より古い API バージョンを設定してください。

API バージョンが互換性に与える影響についての詳細は、[ライブラリ作成者のための下位互換性ガイドライン](api-guidelines-backward-compatibility.md#choose-compatible-language-and-api-versions)を参照してください。

### -help (-h) {id="help-h"}

使用法情報を表示して終了します。標準オプションのみが表示されます。
高度なオプションを表示するには、`-X` を使用してください。

### -kotlin-home _path_ {id="kotlin-home-path"}

ランタイムライブラリの検出に使用される Kotlin コンパイラへのカスタムパスを指定します。

### -language-version _version_ {id="language-version-version"}

コンパイル中に利用可能な Kotlin 言語機能を制御するために言語バージョンを設定します。

例えば、コンパイラの動作を変更することなく新しいコンパイルパフォーマンスの向上の恩恵を受けたい場合は、新しいコンパイラバージョンと古い言語バージョンを組み合わせて使用できます。古い言語バージョンを使用すると、より新しい言語機能は使用できなくなりますが、そのバージョン以降に導入された新しいエラーや非推奨（deprecation）警告も表示されなくなります。
このアプローチは、古い Kotlin バージョンとの互換性を維持する必要があるライブラリ作成者にとって特に有用です。
詳細については、[ライブラリ作成者のための下位互換性ガイドライン](api-guidelines-backward-compatibility.md#choose-compatible-language-and-api-versions)を参照してください。

最新の安定版 Kotlin バージョン、または過去 3 つのバージョンのいずれかを言語バージョンとして設定できます。
例えば、Kotlin 2.5.0 は言語バージョン 2.2 から 2.5 までをサポートしています。サポートされている最も古いバージョンでは、通常、非推奨警告が発生します。詳細については、[互換性オプション](kotlin-evolution-principles.md#compatibility-options)を参照してください。

古い言語バージョンを使用する場合は、古い API バージョンも使用する必要があります。
詳細については、[](#api-version-version) を参照してください。

> 技術的には、より新しい言語バージョンを設定して、安定化前の今後の言語機能を試すことも可能です。
> ただし、個々の機能については、専用の手順に従って個別に有効にすることをお勧めします。
> 
{style="tip"}

### -opt-in _annotation_ {id="opt-in-annotation"}

指定された完全修飾名を持つ要件アノテーションを使用して、[オプトインが必要な](opt-in-requirements.md) API の使用を有効にします。

### -P plugin:pluginId:optionName=value {id="p-plugin-pluginid-optionname-value"}

Kotlin コンパイラプラグインにオプションを渡します。
コアプラグインとそのオプションは、ドキュメントの [コアコンパイラプラグイン](components-stability.md#core-compiler-plugins) セクションにリストされています。

### -progressive {id="progressive"}

コンパイラの[プログレッシブモード](whatsnew13.md#progressive-mode)を有効にします。

プログレッシブモードでは、段階的な移行サイクルを経る代わりに、不安定なコードに対する非推奨化やバグ修正が直ちに有効になります。
プログレッシブモードで記述されたコードには後方互換性がありますが、非プログレッシブモードで記述されたコードは、プログレッシブモードでコンパイルエラーを引き起こす可能性があります。

### -script {id="script"}

Kotlin スクリプトファイルを評価します。このオプションを指定して呼び出すと、コンパイラは渡された引数の中で最初の Kotlin スクリプト（`*.kts`）ファイルを実行します。

### -verbose {id="verbose"}

コンパイルプロセスの詳細を含む詳細なロギング出力を有効にします。

### -version {id="version"}

コンパイラのバージョンを表示します。

### -X {id="x"}

<primary-label ref="experimental-general"/>

高度なオプションに関する情報を表示して終了します。これらのオプションは現在不安定（unstable）であり、名前や動作が予告なしに変更される可能性があります。

### Kotlin コントラクトオプション {id="kotlin-contract-options"}
<primary-label ref="experimental-general"/>

以下のオプションは、実験的な Kotlin コントラクト（契約）機能を有効にします。

#### -Xallow-contracts-on-more-functions {id="xallow-contracts-on-more-functions"}

プロパティアクセサ、特定の演算子関数、ジェネリック型の型アサーションなど、追加の宣言でコントラクトを有効にします。

#### -Xallow-condition-implies-returns-contracts {id="xallow-condition-implies-returns-contracts"}

特定の条件下で非 null の戻り値を想定するために、コントラクトで `returnsNotNull()` 関数を使用できるようにします。

#### -Xallow-holdsin-contract {id="xallow-holdsin-contract"}

ラムダ内でブール条件が `true` であると仮定するために、コントラクトで `holdsIn` キーワードを使用できるようにします。

### -Xallow-pre-17-runtime-jdk {id="xallow-pre-17-runtime-jdk"}
<primary-label ref="experimental-general"/>

JDK 17 より前の JDK バージョンで実行したときにコンパイラが報告するエラーを抑制します。JDK 17 へのアップグレード中に一時的にこのオプションを使用してください。このオプションは、JDK 17 が必須となる Kotlin 2.5.20 で削除されます。

### -Xallow-reified-type-in-catch {id="xallow-reified-type-in-catch"}
<primary-label ref="experimental-general"/>

`inline` 関数の `catch` 節で実体化された（reified）`Throwable` 型パラメータのサポートを有効にします。

### -Xcollection-literals {id="xcollection-literals"}
<primary-label ref="experimental-general"/>

ブラケット構文 `[]` を使用した[コレクションリテラル](whatsnew24.md#support-for-collection-literals)のサポートを有効にします。

### -Xcompiler-plugin-order={plugin.before>plugin.after} {id="xcompiler-plugin-order-plugin-before-plugin-after"}
<primary-label ref="experimental-general"/>

コンパイラプラグインの実行順序を設定します。コンパイラは最初に `plugin.before` を実行し、その後に `plugin.after` を実行します:

3 つ以上のプラグインに対して複数の順序付けルールを定義できます。例:

```bash
kotlinc -Xcompiler-plugin-order=plugin.first>plugin.middle
kotlinc -Xcompiler-plugin-order=plugin.middle>plugin.last
```

これにより、以下の実行順序になります:

1. `plugin.first`
2. `plugin.middle`
3. `plugin.last`

コンパイラプラグインが存在しない場合、対応するルールは無視されます。

以下のプラグインをその ID で設定できます:

| コンパイラプラグイン        | プラグイン ID                              |
|-----------------------------|--------------------------------------------|
| `all-open`, `kotlin-spring` | `org.jetbrains.kotlin.allopen`             |
| AtomicFU                    | `org.jetbrains.kotlinx.atomicfu`           |
| Compose                     | `androidx.compose.compiler.plugins.kotlin` |
| `js-plain-objects`          | `org.jetbrains.kotlinx.jspo`               |
| `jvm-abi-gen`               | `org.jetbrains.kotlin.jvm.abi`             |
| kapt                        | `org.jetbrains.kotlin.kapt3`               |
| Lombok                      | `org.jetbrains.kotlin.lombok`              |
| `no-arg`, `kotlin-jpa`      | `org.jetbrains.kotlin.noarg`               |
| Parcelize                   | `org.jetbrains.kotlin.parcelize`           |
| Power-assert                | `org.jetbrains.kotlin.powerassert`         |
| SAM with receiver           | `org.jetbrains.kotlin.samWithReceiver`     |
| Serialization               | `org.jetbrains.kotlinx.serialization`      |

この実行順序は、コンパイラプラグインのバックエンドのみを制御し、フロントエンドは制御しません。

### -Xcompanion-blocks {id="xcompanion-blocks"}
<primary-label ref="experimental-opt-in"/>

[コンパニオンブロック](whatsnew25.md#companion-extensions-and-blocks)を有効にし、コンパニオンオブジェクトを宣言することなく型の名前を介してアクセス可能な関数やプロパティを宣言できるようにします。

### -Xcompanion-blocks-and-extensions {id="xcompanion-blocks-and-extensions"}
<primary-label ref="experimental-opt-in"/>

[コンパニオン拡張とブロック](whatsnew25.md#companion-extensions-and-blocks)を有効にし、コンパニオンオブジェクトを宣言することなく型の名前を介してアクセス可能な関数、プロパティ、および拡張を宣言できるようにします。

### -Xdata-flow-based-exhaustiveness {id="xdata-flow-based-exhaustiveness"}
<primary-label ref="experimental-general"/>

`when` 式に対するデータフローベースの網羅性チェックを有効にします。

### -Xexplicit-context-arguments {id="xexplicit-context-arguments"}
<primary-label ref="experimental-general"/>

コンテキストパラメータに対する明示的な[コンテキスト引数](context-parameters.md#pass-context-arguments-explicitly)を有効にします。

これにより、呼び出し元でコンテキスト引数を渡すことでオーバーロードの曖昧さを解消できます。

### -Xfull-value-classes {id="xfull-value-classes"}
<primary-label ref="experimental-general"/>

複数のプロパティを持つ型、抽象値クラス、値オブジェクトなど、完全な値クラス（full value classes）のサポートを有効にします。

詳細については、[完全な値クラス（Full value classes）](whatsnew25.md#full-value-classes)を参照してください。

### -Xklib-ir-inliner {id="xklib-ir-inliner"}
<primary-label ref="experimental-general"/>

Kotlin/Native、Kotlin/JS、および Kotlin/Wasm で[モジュール内インライン展開](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)を有効にするかどうかを設定します。デフォルトでは有効になっています。

このオプションは以下のモードをサポートしています:

* `disabled`: Kotlin/Native、Kotlin/JS、Kotlin/Wasm のモジュール内インライン展開を無効にします。
* `full`: モジュール間インライン展開を有効にします。

### -Xname-based-destructuring {id="xname-based-destructuring"}
<primary-label ref="experimental-opt-in"/>

括弧付き短縮形の[分割宣言（destructuring declarations）](destructuring-declarations.md)に対して、位置ベースの分割を使用するか名前ベースの分割を使用するかをコンパイラに設定します。

このオプションは以下のモードをサポートしています:

* `only-syntax`: 括弧付き短縮形の宣言に位置ベースの分割を使用します（デフォルト）。
* `name-mismatch`: 括弧付き短縮形の宣言に位置ベースの分割を使用し、データクラスに使用された変数名がそのプロパティ名と一致しない場合に警告を報告します。
* `complete`: 括弧付き短縮形の宣言に名前ベースの分割を使用します。

デフォルトの `only-syntax` モードでは、[安定（Stable）](components-stability.md#stability-levels-explained)である明示的な形式の名前ベースの分割が有効になります。
`name-mismatch` モードおよび `complete` モードは[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、オプトインが必要です。

### -Xphases-to-dump-before {id="xphases-to-dump-before"}
<primary-label ref="experimental-general"/>

IR lowering コンパイルステージの後にダンプファイルを作成するには、`ExternalPackageParentPatcherLowering` に設定します。Kotlin/JVM の出力ディレクトリは、[`-Xdump-directory`](#xdump-directory) コンパイラオプションで設定します。

### -Xreturn-value-checker {id="xreturn-value-checker"}

コンパイラが[無視された結果をどのように報告するか](unused-return-value-checker.md)を設定します:

* `check`: チェッカーを有効にし、マークされた関数からの無視された結果に対して警告を報告します（デフォルト）。
* `full`: チェッカーを有効にし、プロジェクト内のすべての関数をマークされたものとして扱い、無視された結果に対して警告を報告します。
* `disable`: 未使用の戻り値チェッカーを無効にします。

### -Xstrict-equality-for-structural-classes {id="xstrict-equality-for-structural-classes"}
<primary-label ref="experimental-opt-in"/>

構造クラス（structural classes）に対する厳密な同値性チェックを有効にし、オペランドの既知の型に基づいて、常に `false`（`==` の場合）または `true`（`!=` の場合）を返す比較を報告します。

### 警告の管理 {id="warning-management"}

#### -nowarn {id="nowarn"}

コンパイル中のすべての警告を抑制します。

#### -Werror {id="werror"}

すべての警告をコンパイルエラーとして扱います。

#### -Wextra {id="wextra"}

該当する場合に警告を発する[宣言、式、型の追加コンパイラチェック](whatsnew21.md#extra-compiler-checks)を有効にします。

#### -Xrender-internal-diagnostic-names {id="xrender-internal-diagnostic-names"}
<primary-label ref="experimental-general"/>

警告とともに対象の内部診断名を出力します。これは、`-Xwarning-level` オプションで設定する `DIAGNOSTIC_NAME` を特定するのに役立ちます。

#### -Xwarning-level {id="xwarning-level"}
<primary-label ref="experimental-general"/>

特定のコンパイラ警告の重大度レベルを設定します:

```bash
kotlinc -Xwarning-level=DIAGNOSTIC_NAME:(error|warning|disabled)
```

* `error`: 指定された警告のみをエラーに引き上げます。
* `warning`: 指定された診断に対して警告を発します（デフォルトで有効）。
* `disabled`: 指定された警告のみをモジュール全体で抑制します。

モジュール全体のルールと特定のルールを組み合わせることで、プロジェクトでの警告レポートを調整できます:

| コマンド                                           | 説明                                                        |
|----------------------------------------------------|-------------------------------------------------------------|
| `-nowarn -Xwarning-level=DIAGNOSTIC_NAME:warning`  | 指定された警告を除き、すべての警告を抑制します。            |
| `-Werror -Xwarning-level=DIAGNOSTIC_NAME:warning`  | 指定された警告を除き、すべての警告をエラーに引き上げます。  |
| `-Wextra -Xwarning-level=DIAGNOSTIC_NAME:disabled` | 指定されたチェックを除き、すべての追加チェックを有効にします。 |

一般的なルールから除外したい警告が多数ある場合は、[`@argfile`](#argfile) を使用して別のファイルにそれらをリストできます。

`DIAGNOSTIC_NAME` を調べるには、[`-Xrender-internal-diagnostic-names`](#xrender-internal-diagnostic-names) を使用できます。

### @argfile {id="argfile"}

指定されたファイルからコンパイラオプションを読み込みます。このようなファイルには、値付きのコンパイラオプションやソースファイルへのパスを含めることができます。オプションとパスは空白で区切る必要があります。例:

```
-include-runtime -d hello.jar hello.kt
```

空白を含む値を渡すには、シングルクォーテーション（**'**）またはダブルクォーテーション（**"**）で囲みます。値の中に引用符が含まれている場合は、バックスラッシュ（**\\**）でエスケープします。

```
-include-runtime -d 'My folder'
```

また、例えばコンパイラオプションとソースファイルを分けるために、複数の引数ファイルを渡すこともできます。

```bash
$ kotlinc @compiler.options @classes
```

ファイルが現在のディレクトリと異なる場所にある場合は、相対パスを使用してください。

```bash
$ kotlinc @options/compiler.options hello.kt
```

## Kotlin/JVM コンパイラオプション {id="kotlin-jvm-compiler-options"}

Kotlin JVM コンパイラは、Kotlin ソースファイルを Java クラスファイルにコンパイルします。
Kotlin から JVM へのコンパイル用のコマンドラインツールは `kotlinc` および `kotlinc-jvm` です。
これらは Kotlin スクリプトファイルの実行にも使用できます。

[共通オプション](#common-options)に加えて、Kotlin/JVM コンパイラには以下のオプションがあります。

### -classpath _path_ (-cp _path_) {id="classpath-path-cp-path"}

指定されたパスでクラスファイルを検索します。クラスパスの要素は、システムのパス区切り文字（Windows では **;**、macOS/Linux では **:**）で区切ります。
クラスパスには、ファイルやディレクトリのパス、ZIP、または JAR ファイルを含めることができます。

### -d _path_ {id="d-path"}

生成されたクラスファイルを指定された場所に配置します。場所にはディレクトリ、ZIP、または JAR ファイルを指定できます。

### -include-runtime {id="include-runtime"}

結果の JAR ファイルに Kotlin ランタイムを含めます。これにより、生成されたアーカイブは Java が有効な任意の環境で実行可能になります。

### -jdk-home _path_ {id="jdk-home-path"}

デフォルトの `JAVA_HOME` と異なる場合に、クラスパスに含めるカスタム JDK ホームディレクトリを使用します。

### -Xjdk-release=version {id="xjdk-release-version"}

<primary-label ref="experimental-general"/>

生成される JVM バイトコードのターゲットバージョンを指定します。クラスパス内の JDK の API を指定された Java バージョンに制限します。
自動的に [`-jvm-target version`](#jvm-target-version) を設定します。
指定可能な値は `1.8`、`9`、`10`、...、`28` です。

> このオプションは、すべての JDK ディストリビューションで効果があることが[保証されているわけではありません](https://youtrack.jetbrains.com/issue/KT-29974)。
>
{style="note"}

### -jvm-default _mode_ {id="jvm-default-mode"}

インターフェースで宣言された関数が JVM 上のデフォルトメソッドにどのようにコンパイルされるかを制御します。

| モード             | 説明                                                                                                                              |
|--------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| `enable`           | インターフェース内にデフォルト実装を生成し、サブクラスおよび `DefaultImpls` クラスにブリッジ関数を含めます。（デフォルト）       |
| `no-compatibility` | インターフェース内にデフォルト実装のみを生成し、互換性ブリッジおよび `DefaultImpls` クラスをスキップします。                       |
| `disable`          | 互換性ブリッジおよび `DefaultImpls` クラスのみを生成し、デフォルトメソッドをスキップします。                                       |

### -jvm-target _version_ {id="jvm-target-version"}

生成される JVM バイトコードのターゲットバージョンを指定します。指定可能な値は `1.8`、`9`、`10`、...、`28` です。
デフォルト値は `%defaultJvmTargetVersion%` です。

### -java-parameters {id="java-parameters"}

メソッドパラメータに対する Java 1.8 リフレクション用のメタデータを生成します。

### -module-name _name_ (JVM) {id="module-name-name-jvm"}

生成される `.kotlin_module` ファイルのカスタム名を設定します。
  
### -no-jdk {id="no-jdk"}

Java ランタイムをクラスパスに自動的に含めないようにします。

### -no-reflect {id="no-reflect"}

Kotlin リフレクション（`kotlin-reflect.jar`）をクラスパスに自動的に含めないようにします。

### -no-stdlib (JVM) {id="no-stdlib-jvm"}

Kotlin/JVM 標準ライブラリ（`kotlin-stdlib.jar`）および Kotlin リフレクション（`kotlin-reflect.jar`）をクラスパスに自動的に含めないようにします。
  
### -script-templates _classnames[,]_ {id="script-templates-classnames"}

スクリプト定義テンプレートクラスを指定します。完全修飾クラス名を使用し、カンマ（**,**）で区切ります。

### -Xadd-modules=module[,] {id="xadd-modules-module"}
<primary-label ref="experimental-general"/>

初期モジュールに加えて解決するルートモジュールを指定します。モジュールパス上のすべてのモジュールを解決するには、`ALL-MODULE-PATH` を設定します。複数のモジュールはカンマ（**,**）で区切ります。

例えば、インキュベーターモジュールを解決するには以下のようにします:

```bash
kotlinc -Xadd-modules=jdk.incubator.vector
```

### -Xdump-directory {id="xdump-directory"}
<primary-label ref="experimental-general"/>

[`-Xphases-to-dump-before`](#xphases-to-dump-before) コンパイラオプションのダンプファイルディレクトリを設定します。

### -Xjvm-expose-boxed {id="xjvm-expose-boxed"}
<primary-label ref="experimental-general"/>

モジュール内のすべてのインライン値クラスのボックス化（boxed）バージョンと、それらを使用する関数のボックス化バリアントを生成し、両方に Java からアクセスできるようにします。詳細については、Java から Kotlin を呼び出すガイドの [インライン値クラス](java-to-kotlin-interop.md#inline-value-classes) を参照してください。

### -Xnullability-annotations {id="xnullability-annotations"}
<primary-label ref="experimental-general"/>

Kotlin コンパイラが特定の Java パッケージからの null 許容性（nullability）アノテーションをどのように解釈するかを設定します。

サポートされているアノテーションと設定オプションの完全なリストについては、[Null 許容性アノテーション](java-interop.md#nullability-annotations) を参照してください。

## Kotlin/JS コンパイラオプション {id="kotlin-js-compiler-options"}

Kotlin JS コンパイラは、Kotlin ソースファイルを JavaScript コードにコンパイルします。
Kotlin から JS へのコンパイル用のコマンドラインツールは `kotlinc-js` です。

[共通オプション](#common-options)に加えて、Kotlin/JS コンパイラには以下のオプションがあります。

### -libraries _path_ {id="libraries-path"}

システムパス区切り文字で区切られた、`.meta.js` および `.kjsm` ファイルを含む Kotlin ライブラリへのパス。

### -main _{call|noCall}_ {id="main-call-nocall"}

実行時に `main` 関数を呼び出すかどうかを定義します。

### -meta-info {id="meta-info"}

メタデータを含む `.meta.js` および `.kjsm` ファイルを生成します。JS ライブラリを作成するときにこのオプションを使用します。

### -module-kind {umd|commonjs|amd|plain} {id="module-kind-umd-commonjs-amd-plain"}

コンパイラによって生成される JS モジュールの種類:

- `umd` - [Universal Module Definition](https://github.com/umdjs/umd) モジュール
- `commonjs` - [CommonJS](http://www.commonjs.org/) モジュール
- `amd` - [Asynchronous Module Definition](https://en.wikipedia.org/wiki/Asynchronous_module_definition) モジュール
- `plain` - プレーンな JS モジュール
    
さまざまな種類の JS モジュールとその違いについて詳しくは、[こちらの記事](https://www.davidbcalhoun.com/2014/what-is-amd-commonjs-and-umd/)を参照してください。

### -no-stdlib (JS) {id="no-stdlib-js"}

デフォルトの Kotlin/JS 標準ライブラリをコンパイル依存関係に自動的に含めないようにします。

### -output _filepath_ {id="output-filepath"}

コンパイル結果の出力先ファイルを設定します。値は、ファイル名を含む `.js` ファイルへのパスである必要があります。

### -output-postfix _filepath_ {id="output-postfix-filepath"}

指定されたファイルの内容を出力ファイルの末尾に追加します。

### -output-prefix _filepath_ {id="output-prefix-filepath"}

指定されたファイルの内容を出力ファイルの先頭に追加します。

### -source-map {id="source-map"}

ソースマップを生成します。

### -source-map-base-dirs _path_ {id="source-map-base-dirs-path"}

指定されたパスをベースディレクトリとして使用します。ベースディレクトリは、ソースマップ内の相対パスを計算するために使用されます。

### -source-map-embed-sources _{always|never|inlining}_ {id="source-map-embed-sources-always-never-inlining"}

ソースファイルをソースマップに埋め込みます。

### -source-map-names-policy _{simple-names|fully-qualified-names|no}_ {id="source-map-names-policy-simple-names-fully-qualified-names-no"}

Kotlin コードで宣言した変数名および関数名をソースマップに追加します。

| 設定                    | 説明                                                            | 出力例                            |
|-------------------------|-----------------------------------------------------------------|-----------------------------------|
| `simple-names`          | 変数名と単純な関数名が追加されます。（デフォルト）               | `main`                            |
| `fully-qualified-names` | 変数名と完全修飾関数名が追加されます。                          | `com.example.kjs.playground.main` |
| `no`                    | 変数名や関数名は追加されません。                                | 該当なし                          |

### -source-map-prefix {id="source-map-prefix"}

ソースマップ内のパスに指定されたプレフィックスを追加します。

### -target {es5|es2015|es2020} {id="target-es5-es2015-es2020"}

指定された ECMA バージョン向けの JS ファイルを生成します。

### -Xenable-implementing-interfaces-from-typescript {id="xenable-implementing-interfaces-from-typescript"}
<primary-label ref="experimental-general"/>

JavaScript/TypeScript から `@JsExport` アノテーション付きでエクスポートされた [Kotlin インターフェースの実装](whatsnew2320.md#implementing-kotlin-interfaces-from-javascript-typescript)を許可します。

### -Xdts-use-unknown-instead-any {id="xdts-use-unknown-instead-any"}
<primary-label ref="experimental-general"/>

`dynamic`、`Any`、および暗黙的にエクスポートされた型に対して、`.d.ts` 宣言ファイルでの [TypeScript `unknown` 型の生成](whatsnew25.md#export-types-as-typescript-unknown)を有効にします。

### -Xes-long-as-bigint {id="xes-long-as-bigint"}

モダンな JavaScript（ES2020）へのコンパイル時に、Kotlin の `Long` 値を表すための JavaScript `BigInt` 型のサポートを有効にします。
このオプションは `es5` および `es2015` ターゲットでのみ必要です。`es2020` ターゲットでは、このオプションはデフォルトで有効になっています。

### -Xexport-kdoc {id="xexport-kdoc"}
<primary-label ref="experimental-general"/>

エクスポートされた Kotlin 宣言から生成された `.d.ts` 宣言ファイルへの [KDoc コメントのコピー](whatsnew25.md#export-of-kdoc-comments-to-typescript-declaration-files)を許可します。

### -Xinteger-division-check {id="xinteger-division-check"}
<primary-label ref="experimental-general"/>

[ゼロ除算に対するランタイムチェック](whatsnew25.md#check-for-integer-division-by-zero)を有効にします。
演算は静かに `0` を返すのではなく、`ArithmeticException` エラーをスローします。

このチェックはすべての整数除算に比較処理を追加するため、わずかな実行時オーバーヘッドが生じます。

### -Xsuspend-lambda-exporting {id="xsuspend-lambda-exporting"}
<primary-label ref="experimental-general"/>

`@JsExport` 宣言内で宣言された[中断ラムダ式（suspending lambda expressions）をエクスポート](js-to-kotlin-interop.md#export-suspending-lambdas)し、JavaScript の `async` 関数として扱うことを許可します。

## Kotlin/Native コンパイラオプション {id="kotlin-native-compiler-options"}

Kotlin/Native コンパイラは、Kotlin ソースファイルを[サポートされているプラットフォーム](native-overview.md#target-platforms)用のネイティブバイナリにコンパイルします。
Kotlin/Native コンパイル用のコマンドラインツールは `kotlinc-native` です。

[共通オプション](#common-options)に加えて、Kotlin/Native コンパイラには以下のオプションがあります。

### -enable-assertions (-ea) {id="enable-assertions-ea"}

生成されたコードで実行時アサーションを有効にします。

### -entry _name_ (-e _name_) {id="entry-name-e-name"}

修飾されたエントリポイント名を指定します。

### -g {id="g"}

デバッグ情報の発行を有効にします。このオプションは最適化レベルを下げるため、[`-opt`](#opt) オプションと組み合わせて使用すべきではありません。
    
### -generate-test-runner (-tr) {id="generate-test-runner-tr"}

プロジェクトからユニットテストを実行するためのアプリケーションを生成します。

### -generate-no-exit-test-runner (-trn) {id="generate-no-exit-test-runner-trn"}

明示的なプロセス終了を行わずにユニットテストを実行するためのアプリケーションを生成します。

### -include-binary _path_ (-ib _path_) {id="include-binary-path-ib-path"}

生成された klib ファイル内に外部バイナリをパックします。

### -library _path_ (-l _path_) {id="library-path-l-path"}

ライブラリとリンクします。Kotlin/Native プロジェクトでのライブラリの使用については、
[Kotlin/Native ライブラリ](native-libraries.md)を参照してください。

### -library-version _version_ (-lv _version_) {id="library-version-version-lv-version"}

ライブラリのバージョンを設定します。

### -linker-option {id="linker-option"}

バイナリビルド時にリンカーに引数を渡します。これは、特定のネイティブライブラリに対してリンクを行う場合に使用できます。

### -linker-options _args_ {id="linker-options-args"}

バイナリビルド時にリンカーに複数の引数を渡します。引数は空白で区切ります。
    
### -list-targets {id="list-targets"}

利用可能なハードウェアターゲットを一覧表示します。

### -manifest _path_ {id="manifest-path"}

マニフェスト付加ファイルを提供します。

### -module-name _name_ (Native) {id="module-name-name-native"}

コンパイルモジュールの名前を指定します。
このオプションは、Objective-C にエクスポートされる宣言の名前プレフィックスを指定するためにも使用できます:
[Kotlin フレームワーク用のカスタム Objective-C プレフィックス/名前を指定するにはどうすればよいですか？](native-faq.md#how-do-i-specify-a-custom-objective-c-prefix-name-for-my-kotlin-framework)

### -native-library _path_ (-nl _path_) {id="native-library-path-nl-path"}

ネイティブビットコードライブラリを含めます。

### -no-default-libs {id="no-default-libs"}

コンパイラに同梱されているビルド済みの[プラットフォームライブラリ](native-platform-libs.md)とユーザーコードとのリンクを無効にします。

### -nomain {id="nomain"}

`main` エントリポイントが外部ライブラリによって提供されることを前提とします。

### -nopack {id="nopack"}

ライブラリを klib ファイルにパックしません。

### -nostdlib {id="nostdlib"}

標準ライブラリ（stdlib）とリンクしません。

### -opt {id="opt"}

コンパイルの最適化を有効にし、実行時パフォーマンスが向上したバイナリを生成します。最適化レベルが低下するため、[`-g`](#g) オプションと組み合わせることは推奨されません。

### -output _name_ (-o _name_) {id="output-name-o-name"}

出力ファイルの名前を設定します。

### -produce _output_ (-p _output_) {id="produce-output-p-output"}

出力ファイルの種類を指定します:

- `program`
- `static`
- `dynamic`
- `framework`
- `library`
- `bitcode`

### -repo _path_ (-r _path_) {id="repo-path-r-path"}

ライブラリの検索パス。詳細については、[ライブラリ検索シーケンス](native-libraries.md#library-search-sequence)を参照してください。

### -target _target_ {id="target-target"}

ハードウェアターゲットを設定します。利用可能なターゲットのリストを表示するには、[`-list-targets`](#list-targets) オプションを使用します。

### -Xccall-mode {id="xccall-mode"}
<primary-label ref="experimental-general"/>

cinterop 経由でインポートされた C または Objective-C ライブラリ用の[新しい相互運用モード](whatsnew2320.md#new-interoperability-mode-for-c-or-objective-c-libraries)を有効にします。

### -Xoverride-konan-properties=min.version.* {id="xoverride-konan-properties-min-version"}
<primary-label ref="experimental-general"/>

Kotlin のデフォルトよりも低い Apple ターゲットのサポートバージョンを設定します。例:

```bash
kotlinc -Xoverride-konan-properties=minVersion.ios=14.0
kotlinc -Xoverride-konan-properties=minVersion.macos=11.0
kotlinc -Xoverride-konan-properties=minVersion.tvos=14.0
kotlinc -Xoverride-konan-properties=minVersion.watchos=7.0
```