[//]: # (title: Kotlinコンパイラオプション)

<show-structure depth="1"/>

Kotlinの各リリースには、サポートされているターゲット（JVM、JavaScript、および[サポート対象プラットフォーム](native-overview.md#target-platforms)向けのネイティブバイナリ）用のコンパイラが含まれています。

これらのコンパイラは、以下によって使用されます。
* IDE: Kotlinプロジェクトで __Compile__ または __Run__ ボタンをクリックしたとき。
* Gradle: コンソールまたはIDEで `gradle build` を実行したとき。
* Maven: コンソールまたはIDEで `mvn compile` または `mvn test-compile` を実行したとき。

また、[コマンドラインコンパイラの使用](command-line.md)チュートリアルで説明されているように、コマンドラインから手動でKotlinコンパイラを実行することもできます。

## コンパイラオプション {id="compiler-options"}

Kotlinコンパイラには、コンパイルプロセスを細かく調整するためのオプションが多数用意されています。
各ターゲット向けのコンパイラオプションとその説明は、このページに記載されています。

コンパイラオプションとその値（_コンパイラ引数_）を設定する方法はいくつかあります。
* IntelliJ IDEAの場合: **Settings/Preferences** | **Build, Execution, Deployment** | **Compiler** | **Kotlin Compiler** にある **Additional command line parameters** テキストボックスにコンパイラ引数を入力します。
* Gradleを使用している場合: Kotlinコンパイルタスクの `compilerOptions` プロパティでコンパイラ引数を指定します。
詳細は、[Gradleコンパイラオプション](gradle-compiler-options.md#how-to-define-options)を参照してください。
* Mavenを使用している場合: Mavenプラグインノードの `<configuration>` 要素内でコンパイラ引数を指定します。
詳細は、[Maven](maven-kotlin-compiler.md#specify-compiler-options)を参照してください。
* コマンドラインコンパイラを実行する場合: ユーティリティの呼び出しに直接コンパイラ引数を追加するか、[argfile](#argfile)に記述します。

  例:

  ```bash
  $ kotlinc hello.kt -include-runtime -d hello.jar
  ```

  > Windowsでは、区切り文字（空白、`=`、`;`、`,`）を含むコンパイラ引数を渡す場合、それらの引数を二重引用符（`"`）で囲んでください。
  > ```
  > $ kotlinc.bat hello.kt -include-runtime -d "My Folder\hello.jar"
  > ```
  {style="note"}

## コンパイラオプションのスキーマ {id="schema-for-compiler-options"}

すべてのコンパイラオプションの共通スキーマが、JARアーティファクトとして [`org.jetbrains.kotlin:kotlin-compiler-arguments-description`](https://central.sonatype.com/artifact/org.jetbrains.kotlin/kotlin-compiler-arguments-description) に公開されています。このアーティファクトには、すべてのコンパイラオプションの説明のコード表現と（Kotlin以外の利用者向けの）JSON版が含まれています。また、各オプションが導入または安定化されたバージョンなどのメタデータも含まれています。

## 共通オプション {id="common-options"}

以下のオプションは、すべてのKotlinコンパイラで共通です。

### -api-version _version_ {id="api-version-version"}

コードが実行時に使用できるKotlin APIを制御するためのAPIバージョンを設定します。たとえば、Kotlinコンパイラバージョン2.4.0で `-api-version=2.1` を使用すると、コードはKotlin標準ライブラリ2.1.0との互換性を維持します。

`-api-version` の値は、`-language-version` の値より大きくすることはできません。

ほとんどの場合、APIバージョンと[言語バージョン](#language-version-version)は同じにする必要があります。例外として、古いバージョンのKotlin標準ライブラリを実行しなければならない利用者のためにライブラリを開発するケースがあります。その場合は、それらの利用者が使用できないAPIを誤って使用しないように、古いAPIバージョンを設定してください。

APIバージョンが互換性にどのように影響するかについての詳細は、[ライブラリ作成者のための後方互換性ガイドライン](api-guidelines-backward-compatibility.md#choose-compatible-language-and-api-versions)を参照してください。

### -help (-h) {id="help-h"}

使用方法の情報を表示して終了します。標準オプションのみが表示されます。
高度なオプションを表示するには、`-X` を使用してください。

### -kotlin-home _path_ {id="kotlin-home-path"}

ランタイムライブラリの検出に使用されるKotlinコンパイラのカスタムパスを指定します。

### -language-version _version_ {id="language-version-version"}

コンパイル中に利用可能なKotlin言語機能を制御するための言語バージョンを設定します。

たとえば、コンパイラの動作を変更することなく新しいコンパイルパフォーマンスの向上の恩恵を受けたい場合は、新しいコンパイラバージョンと古い言語バージョンを組み合わせて使用できます。古い言語バージョンを使用すると、新しい言語機能は使用できなくなりますが、そのバージョン以降に導入された新しいエラーや非推奨の警告も表示されなくなります。このアプローチは、古いKotlinバージョンとの互換性を維持する必要があるライブラリ作成者にとって特に有用です。
詳細については、[ライブラリ作成者のための後方互換性ガイドライン](api-guidelines-backward-compatibility.md#choose-compatible-language-and-api-versions)を参照してください。

言語バージョンとしては、最新の安定版Kotlinバージョンまたはその前の3つのバージョンのいずれかを設定できます。
たとえば、Kotlin 2.5.0は言語バージョン2.2から2.5までをサポートします。サポートされる最も古いバージョンでは、通常、非推奨の警告が出力されます。詳細については、[互換性オプション](kotlin-evolution-principles.md#compatibility-options)を参照してください。

古い言語バージョンを使用する場合は、古いAPIバージョンも使用する必要があります。
詳細については、[](#api-version-version)を参照してください。

> 技術的には、新しい言語バージョンを設定して、今後の言語機能が安定化する前に試すことができます。
> ただし、個々の機能はそれぞれの専用の指示に従って有効にすることをお勧めします。
> 
{style="tip"}

### -opt-in _annotation_ {id="opt-in-annotation"}

指定された完全修飾名を持つ要求アノテーションを使用して、[オプトインを必要とする](opt-in-requirements.md)APIの使用を有効にします。

### -P plugin:pluginId:optionName=value {id="p-plugin-pluginid-optionname-value"}

Kotlinコンパイラプラグインにオプションを渡します。
コアプラグインとそのオプションについては、ドキュメントの[コアコンパイラプラグイン](components-stability.md#core-compiler-plugins)セクションに記載されています。

### -progressive {id="progressive"}

コンパイラの[プログレッシブモード](whatsnew13.md#progressive-mode)を有効にします。

プログレッシブモードでは、段階的な移行サイクルを経る代わりに、非推奨の機能や不安定なコードに対するバグ修正が直ちに有効になります。
プログレッシブモードで記述されたコードには後方互換性がありますが、非プログレッシブモードで記述されたコードは、プログレッシブモードでコンパイルエラーを引き起こす可能性があります。

### -script {id="script"}

Kotlinスクリプトファイルを評価します。このオプションを指定して呼び出すと、コンパイラは渡された引数の中で最初のKotlinスクリプト（`*.kts`）ファイルを実行します。

### -verbose {id="verbose"}

コンパイルプロセスの詳細を含む詳細なログ出力を有効にします。

### -version {id="version"}

コンパイラのバージョンを表示します。

### -X {id="x"}

<primary-label ref="experimental-general"/>

高度なオプションに関する情報を表示して終了します。これらのオプションは現在不安定であり、予告なしに名前や動作が変更される可能性があります。

### Kotlinコントラクトオプション {id="kotlin-contract-options"}
<primary-label ref="experimental-general"/>

以下のオプションは、実験的なKotlinコントラクト機能を有効にします。

#### -Xallow-contracts-on-more-functions {id="xallow-contracts-on-more-functions"}

プロパティアクセサ、特定の演算子関数、ジェネリック型に対する型アサーションなど、追加の宣言でコントラクトを有効にします。

#### -Xallow-condition-implies-returns-contracts {id="xallow-condition-implies-returns-contracts"}

コントラクト内で `returnsNotNull()` 関数を使用して、指定された条件に対して非nullの戻り値を仮定できるようにします。

#### -Xallow-holdsin-contract {id="xallow-holdsin-contract"}

コントラクト内で `holdsIn` キーワードを使用して、ラムダの内部でブール条件が `true` であると仮定できるようにします。

### -Xallow-pre-17-runtime-jdk {id="xallow-pre-17-runtime-jdk"}
<primary-label ref="experimental-general"/>

17より前のJDKバージョンで実行した際にコンパイラが報告するエラーを抑制します。JDK 17へのアップグレード中に一時的にこのオプションを使用してください。このオプションは、JDK 17が必須となるKotlin 2.5.20で削除される予定です。

### -Xallow-reified-type-in-catch {id="xallow-reified-type-in-catch"}
<primary-label ref="experimental-general"/>

`inline` 関数の `catch` 節において、実体化された（reified）`Throwable` 型パラメータのサポートを有効にします。

### -Xcollection-literals {id="xcollection-literals"}
<primary-label ref="experimental-general"/>

ブラケット構文 `[]` による[コレクションリテラル](whatsnew24.md#support-for-collection-literals)のサポートを有効にします。

### -Xcompiler-plugin-order={plugin.before>plugin.after} {id="xcompiler-plugin-order-plugin-before-plugin-after"}
<primary-label ref="experimental-general"/>

コンパイラプラグインの実行順序を設定します。コンパイラは最初に `plugin.before` を実行し、その後に `plugin.after` を実行します。

3つ以上のプラグインに対して複数の順序ルールを定義できます。例:

```bash
kotlinc -Xcompiler-plugin-order=plugin.first>plugin.middle
kotlinc -Xcompiler-plugin-order=plugin.middle>plugin.last
```

これにより、以下の実行順序になります。

1. `plugin.first`
2. `plugin.middle`
3. `plugin.last`

コンパイラプラグインが存在しない場合、対応するルールは無視されます。

以下のプラグインをIDで設定できます。

| コンパイラプラグイン | プラグインID |
|---|---|
| `all-open`, `kotlin-spring` | `org.jetbrains.kotlin.allopen` |
| AtomicFU | `org.jetbrains.kotlinx.atomicfu` |
| Compose | `androidx.compose.compiler.plugins.kotlin` |
| `js-plain-objects` | `org.jetbrains.kotlinx.jspo` |
| `jvm-abi-gen` | `org.jetbrains.kotlin.jvm.abi` |
| kapt | `org.jetbrains.kotlin.kapt3` |
| Lombok | `org.jetbrains.kotlin.lombok` |
| `no-arg`, `kotlin-jpa` | `org.jetbrains.kotlin.noarg` |
| Parcelize | `org.jetbrains.kotlin.parcelize` |
| Power-assert | `org.jetbrains.kotlin.powerassert` |
| SAM with receiver | `org.jetbrains.kotlin.samWithReceiver` |
| Serialization | `org.jetbrains.kotlinx.serialization` |

この実行順序はコンパイラプラグインのバックエンドのみを制御し、フロントエンドは制御しません。

### -Xcompanion-blocks {id="xcompanion-blocks"}
<primary-label ref="experimental-opt-in"/>

[コンパニオンブロック](whatsnew25.md#companion-extensions-and-blocks)を有効にし、コンパニオンオブジェクトを宣言することなく、型の名前を通じてアクセス可能な関数やプロパティを宣言できるようにします。

### -Xcompanion-blocks-and-extensions {id="xcompanion-blocks-and-extensions"}
<primary-label ref="experimental-opt-in"/>

[コンパニオン拡張とブロック](whatsnew25.md#companion-extensions-and-blocks)を有効にし、コンパニオンオブジェクトを宣言することなく、型の名前を通じてアクセス可能な関数、プロパティ、拡張を宣言できるようにします。

### -Xdata-flow-based-exhaustiveness {id="xdata-flow-based-exhaustiveness"}
<primary-label ref="experimental-general"/>

`when` 式に対するデータフローベースの網羅性チェックを有効にします。

### -Xexplicit-context-arguments {id="xexplicit-context-arguments"}
<primary-label ref="experimental-general"/>

コンテキストパラメータに対する明示的な[コンテキスト引数](context-parameters.md#pass-context-arguments-explicitly)を有効にします。

これにより、呼び出し側でコンテキスト引数を渡すことで、オーバーロードの曖昧さを解決できます。

### -Xfull-value-classes {id="xfull-value-classes"}
<primary-label ref="experimental-general"/>

複数のプロパティを持つ型、抽象バリュークラス、バリューオブジェクトなど、完全なバリュークラスのサポートを有効にします。

詳細については、[完全なバリュークラス](whatsnew25.md#full-value-classes)を参照してください。

### -Xklib-ir-inliner {id="xklib-ir-inliner"}
<primary-label ref="experimental-general"/>

Kotlin/Native、Kotlin/JS、Kotlin/Wasmで[モジュール内インライン展開](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)を有効にするかどうかを設定します。デフォルトで有効になっています。

このオプションは以下のモードをサポートしています。

* `disabled`: Kotlin/Native、Kotlin/JS、Kotlin/Wasmのモジュール内インライン展開を無効にします。
* `full`: モジュール間インライン展開を有効にします。

### -Xname-based-destructuring {id="xname-based-destructuring"}
<primary-label ref="experimental-opt-in"/>

括弧付きの短縮形式の[分解宣言](destructuring-declarations.md)に対して、位置ベースまたは名前ベースの分解を使用するようにコンパイラを設定します。

このオプションは以下のモードをサポートしています。

* `only-syntax`: 括弧付きの短縮形式の宣言に対して位置ベースの分解を使用します（デフォルト）。
* `name-mismatch`: 括弧付きの短縮形式の宣言に対して位置ベースの分解を使用し、データクラスに使用されている変数名がそのプロパティ名と一致しない場合に警告を報告します。
* `complete`: 括弧付きの短縮形式の宣言に対して名前ベースの分解を使用します。

デフォルトの `only-syntax` モードでは、[安定（Stable）](components-stability.md#stability-levels-explained)している名前ベースの分解の明示的な形式が有効になります。
`name-mismatch` モードおよび `complete` モードは[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、オプトインが必要です。

### -Xphases-to-dump-before {id="xphases-to-dump-before"}
<primary-label ref="experimental-general"/>

IR loweringコンパイルステージの後にダンプファイルを作成するには、`ExternalPackageParentPatcherLowering` に設定します。Kotlin/JVMの出力ディレクトリは、[`-Xdump-directory`](#xdump-directory) コンパイラオプションで設定してください。

### -Xrepl {id="xrepl"}
<primary-label ref="experimental-general"/>

Kotlin REPLを起動します。

```bash
kotlinc -Xrepl
```

### -Xreturn-value-checker {id="xreturn-value-checker"}

コンパイラが[無視された結果をどのように報告するか](unused-return-value-checker.md)を設定します。

* `check`: チェッカーを有効にし、マークされた関数からの無視された結果に対して警告を報告します（デフォルト）。
* `full`: チェッカーを有効にし、プロジェクト内のすべての関数をマークされたものとして扱い、無視された結果に対して警告を報告します。
* `disable`: 未使用の戻り値チェッカーを無効にします。

### -Xstrict-equality-for-structural-classes {id="xstrict-equality-for-structural-classes"}
<primary-label ref="experimental-opt-in"/>

構造クラスに対する厳密な等値性チェックを有効にし、オペランドの既知の型に基づいて、常に `false`（`==` の場合）または `true`（`!=` の場合）を返す比較を報告します。

### 警告の管理 {id="warning-management"}

#### -nowarn {id="nowarn"}

コンパイル中のすべての警告を抑制します。

#### -Werror {id="werror"}

すべての警告をコンパイルエラーとして扱います。

#### -Wextra {id="wextra"}

該当する場合に警告を発行する、[追加の宣言、式、型のコンパイラチェック](whatsnew21.md#extra-compiler-checks)を有効にします。

#### -Xrender-internal-diagnostic-names {id="xrender-internal-diagnostic-names"}
<primary-label ref="experimental-general"/>

警告とともに対象の内部診断名を出力します。これは、`-Xwarning-level` オプション用に設定する `DIAGNOSTIC_NAME` を特定するのに役立ちます。

#### -Xwarning-level {id="xwarning-level"}
<primary-label ref="experimental-general"/>

特定のコンパイラ警告の重大度レベルを設定します。

```bash
kotlinc -Xwarning-level=DIAGNOSTIC_NAME:(error|warning|disabled)
```

* `error`: 指定された警告のみをエラーに引き上げます。
* `warning`: 指定された診断に対して警告を発行します（デフォルトで有効）。
* `disabled`: 指定された警告のみをモジュール全体で抑制します。

モジュール全体のルールと特定のルールを組み合わせることで、プロジェクト内の警告レポートを調整できます。

| コマンド | 説明 |
|---|---|
| `-nowarn -Xwarning-level=DIAGNOSTIC_NAME:warning` | 指定されたものを除き、すべての警告を抑制します。 |
| `-Werror -Xwarning-level=DIAGNOSTIC_NAME:warning` | 指定されたものを除き、すべての警告をエラーに引き上げます。 |
| `-Wextra -Xwarning-level=DIAGNOSTIC_NAME:disabled` | 指定されたものを除き、すべての追加チェックを有効にします。 |

一般的なルールから除外したい警告が多数ある場合は、[`@argfile`](#argfile) を使用して別ファイルに一覧を記述できます。

`DIAGNOSTIC_NAME` を確認するには、[`-Xrender-internal-diagnostic-names`](#xrender-internal-diagnostic-names) を使用できます。

### @argfile {id="argfile"}

指定されたファイルからコンパイラオプションを読み込みます。このファイルには、値付きのコンパイラオプションやソースファイルへのパスを含めることができます。オプションとパスは空白で区切る必要があります。例:

```
-include-runtime -d hello.jar hello.kt
```

空白を含む値を渡すには、一重引用符（**'**）または二重引用符（**"**）で囲んでください。値の中に引用符が含まれている場合は、バックスラッシュ（**\\**）でエスケープします。

```
-include-runtime -d 'My folder'
```

複数の引数ファイルを渡すことも可能です。たとえば、コンパイラオプションとソースファイルを分ける場合などに利用できます。

```bash
$ kotlinc @compiler.options @classes
```

ファイルがカレントディレクトリとは異なる場所にある場合は、相対パスを使用してください。

```bash
$ kotlinc @options/compiler.options hello.kt
```

## Kotlin/JVMコンパイラオプション {id="kotlin-jvm-compiler-options"}

JVM向けのKotlinコンパイラは、KotlinソースファイルをJavaクラスファイルにコンパイルします。
KotlinからJVMへのコンパイル用コマンドラインツールは `kotlinc` および `kotlinc-jvm` です。
これらはKotlinスクリプトファイルを実行するためにも使用できます。

[共通オプション](#common-options)に加えて、Kotlin/JVMコンパイラには以下のオプションがあります。

### -classpath _path_ (-cp _path_) {id="classpath-path-cp-path"}

指定されたパスでクラスファイルを検索します。クラスパスの要素はシステムのパス区切り文字（Windowsでは **;**、macOS/Linuxでは **:**）で区切ります。
クラスパスには、ファイルやディレクトリのパス、ZIPファイル、JARファイルを含めることができます。

### -d _path_ {id="d-path"}

生成されたクラスファイルを指定した場所に配置します。場所にはディレクトリ、ZIPファイル、またはJARファイルを指定できます。

### -include-runtime {id="include-runtime"}

結果のJARファイルにKotlinランタイムを含めます。これにより、生成されたアーカイブをJavaが利用可能なあらゆる環境で実行できるようになります。

### -jdk-home _path_ {id="jdk-home-path"}

デフォルトの `JAVA_HOME` と異なる場合に、クラスパスに含めるカスタムJDKホームディレクトリを使用します。

### -Xjdk-release=version {id="xjdk-release-version"}

<primary-label ref="experimental-general"/>

生成されるJVMバイトコードのターゲットバージョンを指定します。クラスパス内のJDKのAPIを指定したJavaバージョンに制限します。
自動的に [`-jvm-target version`](#jvm-target-version) も設定されます。
指定可能な値は `1.8`、`9`、`10`、...、`28` です。

> このオプションは、すべてのJDKディストリビューションで効果があることが[保証されているわけではありません](https://youtrack.jetbrains.com/issue/KT-29974)。
>
{style="note"}

### -jvm-default _mode_ {id="jvm-default-mode"}

インターフェースで宣言された関数をJVM上のデフォルトメソッドにコンパイルする方法を制御します。

| モード | 説明 |
|---|---|
| `enable` | インターフェース内にデフォルト実装を生成し、サブクラスおよび `DefaultImpls` クラスにブリッジ関数を含めます（デフォルト）。 |
| `no-compatibility` | インターフェース内にデフォルト実装のみを生成し、互換性ブリッジと `DefaultImpls` クラスをスキップします。 |
| `disable` | 互換性ブリッジと `DefaultImpls` クラスのみを生成し、デフォルトメソッドをスキップします。 |

### -jvm-target _version_ {id="jvm-target-version"}

生成されるJVMバイトコードのターゲットバージョンを指定します。指定可能な値は `1.8`、`9`、`10`、...、`28` です。
デフォルト値は `%defaultJvmTargetVersion%` です。

### -java-parameters {id="java-parameters"}

メソッドパラメータに関するJava 1.8リフレクション用のメタデータを生成します。

### -module-name _name_ (JVM) {id="module-name-name-jvm"}

生成される `.kotlin_module` ファイルのカスタム名を設定します。
  
### -no-jdk {id="no-jdk"}

Javaランタイムを自動的にクラスパスに含めないようにします。

### -no-reflect {id="no-reflect"}

Kotlinリフレクション（`kotlin-reflect.jar`）を自動的にクラスパスに含めないようにします。

### -no-stdlib (JVM) {id="no-stdlib-jvm"}

Kotlin/JVM stdlib（`kotlin-stdlib.jar`）およびKotlinリフレクション（`kotlin-reflect.jar`）を自動的にクラスパスに含めないようにします。
  
### -script-templates _classnames[,]_ {id="script-templates-classnames"}

スクリプト定義のテンプレートクラスを指定します。完全修飾クラス名を使用し、カンマ（**,**）で区切ります。

### -Xadd-modules=module[,] {id="xadd-modules-module"}
<primary-label ref="experimental-general"/>

初期モジュールに加えて解決するルートモジュールを指定します。モジュールパス上のすべてのモジュールを解決するには、`ALL-MODULE-PATH` を設定します。複数のモジュールはカンマ（**,**）で区切ります。

たとえば、incubatorモジュールを解決するには次のようにします。

```bash
kotlinc -Xadd-modules=jdk.incubator.vector
```

### -Xdump-directory {id="xdump-directory"}
<primary-label ref="experimental-general"/>

[`-Xphases-to-dump-before`](#xphases-to-dump-before) コンパイラオプションのダンプファイルディレクトリを設定します。

### -Xjvm-expose-boxed {id="xjvm-expose-boxed"}
<primary-label ref="experimental-general"/>

モジュール内のすべてのインラインバリュークラスのボックス化（boxed）バージョンと、それらを使用する関数のボックス化バリアントを生成し、Javaから両方にアクセスできるようにします。詳細については、JavaからKotlinを呼び出すガイドの[インラインバリュークラス](java-to-kotlin-interop.md#inline-value-classes)を参照してください。

### -Xnullability-annotations {id="xnullability-annotations"}
<primary-label ref="experimental-general"/>

Kotlinコンパイラが特定のJavaパッケージからのNull許容性アノテーションをどのように解釈するかを設定します。

サポートされているアノテーションと設定オプションの完全なリストについては、[Null許容性アノテーション](java-interop.md#nullability-annotations)を参照してください。

## Kotlin/JSコンパイラオプション {id="kotlin-js-compiler-options"}

JS向けのKotlinコンパイラは、KotlinソースファイルをJavaScriptコードにコンパイルします。
KotlinからJSへのコンパイル用コマンドラインツールは `kotlinc-js` です。

[共通オプション](#common-options)に加えて、Kotlin/JSコンパイラには以下のオプションがあります。

### -libraries _path_ {id="libraries-path"}

`.meta.js` および `.kjsm` ファイルを含むKotlinライブラリへのパスを、システムのパス区切り文字で区切って指定します。

### -main _{call|noCall}_ {id="main-call-nocall"}

実行時に `main` 関数を呼び出すかどうかを定義します。

### -meta-info {id="meta-info"}

メタデータを含む `.meta.js` および `.kjsm` ファイルを生成します。JSライブラリを作成するときにこのオプションを使用します。

### -module-kind {umd|commonjs|amd|plain} {id="module-kind-umd-commonjs-amd-plain"}

コンパイラによって生成されるJSモジュールの種類を指定します。

- `umd` - [Universal Module Definition](https://github.com/umdjs/umd) モジュール
- `commonjs` - [CommonJS](http://www.commonjs.org/) モジュール
- `amd` - [Asynchronous Module Definition](https://en.wikipedia.org/wiki/Asynchronous_module_definition) モジュール
- `plain` - プレーンなJSモジュール
    
さまざまな種類のJSモジュールとその違いについての詳細は、[こちらの記事](https://www.davidbcalhoun.com/2014/what-is-amd-commonjs-and-umd/)を参照してください。

### -no-stdlib (JS) {id="no-stdlib-js"}

デフォルトのKotlin/JS stdlibをコンパイル依存関係に自動的に含めないようにします。

### -output _filepath_ {id="output-filepath"}

コンパイル結果の出力先ファイルを設定します。値には、ファイル名を含む `.js` ファイルへのパスを指定する必要があります。

### -output-postfix _filepath_ {id="output-postfix-filepath"}

指定されたファイルの内容を出力ファイルの末尾に追加します。

### -output-prefix _filepath_ {id="output-prefix-filepath"}

指定されたファイルの内容を出力ファイルの先頭に追加します。

### -source-map {id="source-map"}

ソースマップを生成します。

### -source-map-base-dirs _path_ {id="source-map-base-dirs-path"}

指定されたパスをベースディレクトリとして使用します。ベースディレクトリは、ソースマップ内の相対パスを計算するために使用されます。

### -source-map-embed-sources _{always|never|inlining}_ {id="source-map-embed-sources-always-never-inlining"}

ソースマップにソースファイルを埋め込みます。

### -source-map-names-policy _{simple-names|fully-qualified-names|no}_ {id="source-map-names-policy-simple-names-fully-qualified-names-no"}

Kotlinコードで宣言した変数名や関数名をソースマップに追加します。

| 設定 | 説明 | 出力例 |
|---|---|---|
| `simple-names` | 変数名と単純な関数名が追加されます（デフォルト）。 | `main` |
| `fully-qualified-names` | 変数名と完全修飾関数名が追加されます。 | `com.example.kjs.playground.main` |
| `no` | 変数名や関数名は追加されません。 | N/A |

### -source-map-prefix {id="source-map-prefix"}

ソースマップ内のパスに指定されたプレフィックスを追加します。

### -target {es5|es2015|es2020} {id="target-es5-es2015-es2020"}

指定されたECMAバージョン向けのJSファイルを生成します。

### -Xenable-implementing-interfaces-from-typescript {id="xenable-implementing-interfaces-from-typescript"}
<primary-label ref="experimental-general"/>

`@JsExport` アノテーションを付けてエクスポートされた[Kotlinインターフェースの実装](whatsnew2320.md#implementing-kotlin-interfaces-from-javascript-typescript)をJavaScript/TypeScriptから行えるようにします。

### -Xdts-use-unknown-instead-of-any {id="xdts-use-unknown-instead-of-any"}
<primary-label ref="experimental-general"/>

`dynamic`、`Any`、および暗黙的にエクスポートされた型に対して、`.d.ts` 宣言ファイル内でTypeScriptの [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型を生成します。

### -Xes-long-as-bigint {id="xes-long-as-bigint"}

モダンなJavaScript（ES2020）へのコンパイル時に、Kotlinの `Long` 値を表すためにJavaScriptの `BigInt` 型のサポートを有効にします。
このオプションは `es5` および `es2015` ターゲットにのみ必要です。`es2020` ターゲットではデフォルトでこのオプションが有効になっています。

### -Xexport-kdoc {id="xexport-kdoc"}
<primary-label ref="experimental-general"/>

エクスポートされたKotlin宣言から、生成される `.d.ts` 宣言ファイルに[KDoc](kotlin-doc.md)コメントをコピーします。

### -Xinteger-division-check {id="xinteger-division-check"}
<primary-label ref="experimental-general"/>

ゼロ除算に対するランタイムチェックを有効にします。この操作により、警告なしに `0` を返す代わりに `ArithmeticException` エラーがスローされます。

このチェックはすべての整数除算に比較処理を追加するため、わずかな実行時オーバーヘッドが生じます。

### -Xsuspend-lambda-exporting {id="xsuspend-lambda-exporting"}
<primary-label ref="experimental-general"/>

`@JsExport` 宣言内で宣言された[suspendラムダ式のエクスポート](js-to-kotlin-interop.md#export-suspending-lambdas)を、JavaScriptの `async` 関数として行えるようにします。

## Kotlin/Nativeコンパイラオプション {id="kotlin-native-compiler-options"}

Kotlin/Nativeコンパイラは、Kotlinソースファイルを[サポート対象プラットフォーム](native-overview.md#target-platforms)向けのネイティブバイナリにコンパイルします。
Kotlin/Nativeコンパイル用のコマンドラインツールは `kotlinc-native` です。

[共通オプション](#common-options)に加えて、Kotlin/Nativeコンパイラには以下のオプションがあります。

### -enable-assertions (-ea) {id="enable-assertions-ea"}

生成されたコードで実行時アサーションを有効にします。

### -entry _name_ (-e _name_) {id="entry-name-e-name"}

修飾されたエントリポイント名を指定します。

### -g {id="g"}

デバッグ情報の出力を有効にします。このオプションは最適化レベルを下げるため、[`-opt`](#opt) オプションと組み合わせるべきではありません。
    
### -generate-test-runner (-tr) {id="generate-test-runner-tr"}

プロジェクトのユニットテストを実行するためのアプリケーションを生成します。

### -generate-no-exit-test-runner (-trn) {id="generate-no-exit-test-runner-trn"}

明示的なプロセス終了を行わない、ユニットテスト実行用アプリケーションを生成します。

### -include-binary _path_ (-ib _path_) {id="include-binary-path-ib-path"}

生成されたklibファイル内に外部バイナリをパックします。

### -library _path_ (-l _path_) {id="library-path-l-path"}

ライブラリとリンクします。Kotlin/Nativeプロジェクトでのライブラリの使用については、[Kotlin/Nativeライブラリ](native-libraries.md)を参照してください。

### -library-version _version_ (-lv _version_) {id="library-version-version-lv-version"}

ライブラリのバージョンを設定します。

### -linker-option {id="linker-option"}

バイナリのビルド中にリンカに引数を渡します。これは、特定のネイティブライブラリに対してリンクを行う場合などに使用できます。

### -linker-options _args_ {id="linker-options-args"}

バイナリのビルド中にリンカに複数の引数を渡します。引数は空白で区切ります。
    
### -list-targets {id="list-targets"}

利用可能なハードウェアターゲットの一覧を表示します。

### -manifest _path_ {id="manifest-path"}

マニフェスト付加ファイルを提供します。

### -module-name _name_ (Native) {id="module-name-name-native"}

コンパイルモジュールの名前を指定します。
このオプションは、Objective-Cにエクスポートされる宣言の名前プレフィックスを指定するためにも使用できます:
[Kotlinフレームワーク用のカスタムObjective-Cプレフィックス/名前を指定するにはどうすればよいですか？](native-faq.md#how-do-i-specify-a-custom-objective-c-prefix-name-for-my-kotlin-framework)

### -native-library _path_ (-nl _path_) {id="native-library-path-nl-path"}

ネイティブビットコードライブラリを含めます。

### -no-default-libs {id="no-default-libs"}

コンパイラに同梱されているビルド済みの[プラットフォームライブラリ](native-platform-libs.md)とユーザーコードのリンクを無効にします。

### -nomain {id="nomain"}

`main` エントリポイントが外部ライブラリから提供されるものと仮定します。

### -nopack {id="nopack"}

ライブラリをklibファイルにパックしません。

### -nostdlib {id="nostdlib"}

stdlibとリンクしません。

### -opt {id="opt"}

コンパイルの最適化を有効にし、実行時パフォーマンスが向上したバイナリを生成します。最適化レベルを下げる [`-g`](#g) オプションと組み合わせることは推奨されません。

### -output _name_ (-o _name_) {id="output-name-o-name"}

出力ファイルの名前を設定します。

### -produce _output_ (-p _output_) {id="produce-output-p-output"}

出力ファイルの種類を指定します。

- `program`
- `static`
- `dynamic`
- `framework`
- `library`
- `bitcode`

### -repo _path_ (-r _path_) {id="repo-path-r-path"}

ライブラリの検索パスです。詳細については、[ライブラリ検索順序](native-libraries.md#library-search-sequence)を参照してください。

### -target _target_ {id="target-target"}

ハードウェアターゲットを設定します。利用可能なターゲットの一覧を表示するには、[`-list-targets`](#list-targets) オプションを使用します。

### -Xccall-mode {id="xccall-mode"}
<primary-label ref="experimental-general"/>

cinterop経由でインポートされたCまたはObjective-Cライブラリ向けの[新しい相互運用モード](whatsnew2320.md#new-interoperability-mode-for-c-or-objective-c-libraries)を有効にします。

### -Xoverride-konan-properties=min.version.* {id="xoverride-konan-properties-min-version"}
<primary-label ref="experimental-general"/>

Kotlinのデフォルトよりも低いAppleターゲットのサポートバージョンを設定します。例:

```bash
kotlinc -Xoverride-konan-properties=minVersion.ios=14.0
kotlinc -Xoverride-konan-properties=minVersion.macos=11.0
kotlinc -Xoverride-konan-properties=minVersion.tvos=14.0
kotlinc -Xoverride-konan-properties=minVersion.watchos=7.0
```