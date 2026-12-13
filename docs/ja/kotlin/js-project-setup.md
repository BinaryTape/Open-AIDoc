[//]: # (title: Kotlin/JS プロジェクトのセットアップ)

Kotlin/JS プロジェクトはビルドシステムとして Gradle を使用します。開発者が Kotlin/JS プロジェクトを簡単に管理できるように、JavaScript 開発で一般的なルーチンを自動化するヘルパータスクとともに、プロジェクト構成ツールを提供する `kotlin.multiplatform` Gradle プラグインを用意しています。

このプラグインは、[npm](https://www.npmjs.com/) または [Yarn](https://yarnpkg.com/) パッケージマネージャーを使用してバックグラウンドで npm 依存関係をダウンロードし、[webpack](https://webpack.js.org/) を使用して Kotlin プロジェクトから JavaScript バンドルをビルドします。依存関係の管理と設定の調整の大部分は Gradle ビルドファイルから直接行うことができ、完全に制御するために自動生成された設定をオーバーライドするオプションもあります。

`org.jetbrains.kotlin.multiplatform` プラグインは、`build.gradle(.kts)` ファイルで Gradle プロジェクトに手動で適用できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

Kotlin Multiplatform Gradle プラグインを使用すると、ビルドスクリプトの `kotlin {}` ブロックでプロジェクトのさまざまな側面を管理できます。

```groovy
kotlin {
    // ...
}
```

`kotlin {}` ブロック内では、以下の側面を管理できます。

* [ターゲット実行環境](#execution-environments): ブラウザまたは Node.js 
* [ECMAScript ターゲットの設定](#set-an-ecmascript-target): ES5、ES2015、または ES2020
* [出力の粒度を設定](#configure-output-granularity)
* [TypeScript 宣言ファイルの生成](#generation-of-typescript-declaration-files-d-ts)
* [プロジェクトの依存関係](#dependencies): Maven および npm
* [実行設定](#run-task)
* [テスト設定](#test-task)
* ブラウザプロジェクト向けの[バンドル](#webpack-bundling)および [CSS サポート](#css)
* [ターゲットディレクトリ](#distribution-target-directory)および[モジュール名](#module-name)
* [プロジェクトの `package.json` ファイル](#package-json-customization)

## 実行環境 {id="execution-environments"}

Kotlin/JS プロジェクトは、2 つの異なる実行環境をターゲットにできます。

* ブラウザ: ブラウザでのクライアントサイドスクリプティング用
* [Node.js](https://nodejs.org/): サーバーサイドスクリプティングなど、ブラウザ外で JavaScript コードを実行するため

Kotlin/JS プロジェクトのターゲット実行環境を定義するには、内部に `browser {}` または `nodejs {}` を含めた `js {}` ブロックを追加します。

```kotlin
kotlin {
    js {
        browser {
        }
        binaries.executable()
    }
}
```

`binaries.executable()` という指示は、実行可能な `.js` ファイルを出力するように Kotlin コンパイラに明示的に指示します。
`binaries.executable()` を省略すると、コンパイラは Kotlin 内部ライブラリファイルのみを生成します。これは他のプロジェクトから使用できますが、単独で実行することはできません。

> これは通常、実行可能ファイルを作成するよりも高速であり、
> プロジェクトの非リーフモジュール（末端以外のモジュール）を扱う場合に可能な最適化となり得ます。
>
{style="tip"}

Kotlin Multiplatform プラグインは、選択された環境で動作するようにタスクを自動的に設定します。
これには、アプリケーションの実行とテストに必要な環境と依存関係のダウンロードおよびインストールが含まれます。
これにより、開発者は追加の設定なしでシンプルなプロジェクトをビルド、実行、テストできます。既存のインストール環境を使用するオプションもあります。詳細は [インストール済みの Node.js の使用](#use-pre-installed-node-js) を参照してください。

## ECMAScript ターゲットの設定 {id="set-an-ecmascript-target"}

Kotlin/JS は、ECMAScript 標準の ES5、ES2015、および ES2020 バージョン向けの JavaScript を生成できます。ターゲット環境でサポートされている最新のバージョンを選択してください。

* `es5`: 古い JavaScript 環境との互換性を提供し、デフォルトのターゲットです。
* `es2015`: 以下の ES2015 機能のサポートを有効にします。
    * モジュール: コードベースを簡素化し、保守性を向上させます。
    * クラス: OOP（オブジェクト指向プログラミング）の原則を取り入れることができ、よりクリーンで直感的なコードになります。
    * ジェネレータ: [中断関数 (suspend functions)](https://kotlinlang.org/docs/composing-suspending-functions.html) をコンパイルするため。最終的なバンドルサイズを改善し、デバッグを容易にします。
    * [JavaScript コードのインライン化](js-interop.md#inline-javascript)。
* `es2020`: サポートされているすべての ES2015 機能が含まれ、生成された JavaScript コードでコンパイラが ECMAScript 2020 の機能を使用できるようになります。たとえば、Kotlin の `Long` 値を JavaScript の `BigInt` 値にコンパイルします。

ECMAScript ターゲットを設定するには、`build.gradle(.kts)` ファイルで `target` プロパティを設定します。たとえば、ES2020 をターゲットにするには次のようにします。

```kotlin
tasks.withType<KotlinJsCompile>().configureEach {
    compilerOptions {
        target = "es2020"
    }
}
```

[ES5](https://262.ecma-international.org/5.1/)、[ES2015](https://262.ecma-international.org/6.0/)、および [ES2020](https://262.ecma-international.org/11.0/) 標準の詳細をご確認ください。

## 出力の粒度を設定 {id="configure-output-granularity"}

コンパイラがプロジェクト内の `.js` ファイルをどのように出力するかを選択できます。

* **モジュールごとに 1 つ (One per module)**: デフォルトでは、JS コンパイラはコンパイル結果としてプロジェクトモジュールごとに個別の `.js` ファイルを出力します。
* **プロジェクトごとに 1 つ (One per project)**: `gradle.properties` ファイルに次の行を追加することで、プロジェクト全体を単一の `.js` ファイルにコンパイルできます。

  ```properties
  # Default: per-module
  kotlin.js.ir.output.granularity=whole-program
  ```

* **ファイルごとに 1 つ (One per file)**: 各 Kotlin ファイルごとに 1 つ（エクスポートされた宣言がファイルに含まれている場合は 2 つ）の JavaScript ファイルを生成する、より細かい粒度の出力を設定できます。ファイルごとのコンパイルモードを有効にするには、次のようにします。
  1. プロジェクトで ES2015 機能をサポートするために、[コンパイルターゲット](#set-an-ecmascript-target) として `es2015` または `es2020` を設定します。
  2. `gradle.properties` ファイルに次の行を追加します。
  
     ```properties
     # Default: per-module
     kotlin.js.ir.output.granularity=per-file
     ```

## TypeScript 宣言ファイル (`d.ts`) の生成 {id="generation-of-typescript-declaration-files-d-ts"}
<primary-label ref="experimental-opt-in"/>

Kotlin/JS コンパイラは、Kotlin コードから TypeScript 定義を生成できます。これらの定義は、ハイブリッドアプリケーションで作業する際に、JavaScript ツールや IDE で次のような目的で使用できます。

* オートコンプリートの提供
* 静的アナライザーのサポート
* JavaScript および TypeScript プロジェクトへの Kotlin コードの追加の簡素化

TypeScript 定義の生成は、特に[ビジネスロジックの共有ユースケース](js-overview.md#use-cases-for-kotlin-js)において非常に価値があります。

コンパイラは、[`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) でマークされたトップレベルの宣言を収集し、`.d.ts` ファイルに TypeScript 定義を自動的に生成します。

TypeScript 定義を生成するには、Gradle ビルドファイルで明示的に設定します。
`build.gradle.kts` ファイルの [`js {}` ブロック](js-project-setup.md#execution-environments) に `generateTypeScriptDefinitions()` 関数を追加します。

```kotlin
kotlin {
    js {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

定義は、対応する webpack 前の JavaScript コードとともに、`build/js/packages/<package_name>/kotlin` ディレクトリ内に生成されます。

## 依存関係 {id="dependencies"}

依存関係を宣言するには、`build.gradle(.kts)` ファイル内の `jsMain` ソースセットの `dependencies {}` ブロックを使用します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation("org.example.myproject:1.1.0")
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation 'org.example.myproject:1.1.0'
            }
        }
    }
}
```

</tab>
</tabs>

Kotlin/JS 用のアーティファクトを含むライブラリのみを依存関係として使用できます。依存関係を解決するには、`build.gradle(.kts)` ファイルの `repositories {}` ブロックで Gradle がそれらを検索するリポジトリを宣言します。たとえば、以下のようになります。

```kotlin
repositories {
    mavenCentral()
}
```

追加するライブラリが [npm のパッケージ](#npm-dependencies) に依存している場合、Gradle はこれらの推移的依存関係も自動的に解決します。

### Kotlin 標準ライブラリ {id="kotlin-standard-libraries"}

[標準ライブラリ](https://kotlinlang.org/api/latest/jvm/stdlib/index.html) への依存関係は自動的に追加されます。標準ライブラリのバージョンは、Kotlin Multiplatform プラグインのバージョンと同じになります。

マルチプラットフォームテスト用には、[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) API が利用可能です。マルチプラットフォームプロジェクトを作成する場合、`commonTest` で単一の依存関係を使用することで、すべてのソースセットにテストの依存関係を追加できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test")) // すべてのプラットフォームの依存関係を自動的に導入します
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // すべてのプラットフォームの依存関係を自動的に導入します
            }
        }
    }
}
```

</tab>
</tabs>

### npm 依存関係 {id="npm-dependencies"}

JavaScript の世界では、依存関係を管理する最も一般的な方法は [npm](https://www.npmjs.com/) です。
これは、JavaScript モジュールの最大のパブリックリポジトリを提供しています。

[Kotlin 2.5.0](#migrate-from-the-old-dsl) 以降、Kotlin Multiplatform Gradle プラグインは、ソースセットの `dependencies {}` ブロックで npm 依存関係を宣言するための専用 DSL を提供しています。

通常の npm 依存関係を宣言するには、そのパッケージ名とバージョンを `npm()` 関数に渡します。[npm の semver 構文](https://docs.npmjs.com/about-semantic-versioning) に基づいて、1 つまたは複数のバージョン範囲を指定できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("core-js", "^3.38.1")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm 'core-js', '^3.38.1'
        }
    }
}
```

</tab>
</tabs>

呼び出す関数によって、生成される `package.json` ファイルのどのフィールドに依存関係が配置されるかが決まります。以下の関数は、npm 宣言を `package.json` フィールドにマップします。

| 関数             | `package.json` フィールド | 説明                                          |
|------------------|-----------------------|-----------------------------------------------|
| `npm()`          | `dependencies`        |                                               |
| `npmDev()`       | `devDependencies`     |                                               |
| `npmOptional()`  | `optionalDependencies`|                                               |
| `npmPeer()`      | `peerDependencies`    | ファイルベースの依存関係はサポートしていません。 |

各タイプの依存関係がどのような状況に最も適しているかについての詳細は、公式の [`package.json` に関する npm ドキュメント](https://docs.npmjs.com/cli/v12/configuring-npm/package-json) を参照してください。

これらの関数は遅延宣言もサポートしており、`Provider<String>` のバージョンを受け入れます。ローカルパッケージの場合、`npm()`、`npmDev()`、および `npmOptional()` 関数は `File` の場所を受け入れます。

> `npmDevDirectory()` および `npmOptionalDirectory()` 関数は[試験的 (Experimental)](components-stability.md#stability-levels-explained) であり、オプトインが必要です。これらは `Provider<Directory>` の場所のみを受け入れます。
>
{style="warning"}

たとえば、npm 依存関係のバージョンに Gradle バージョンカタログを使用できます。

```toml
# gradle/libs.versions.toml
[versions]
npm-bundleAnalyzerVersion = "^1.0.0"
```

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("my-design-system", file("local-packages/my-design-system"))
            npmDev("webpack-bundle-analyzer", libs.versions.npm.bundleAnalyzerVersion)
        }
    }
}
```

デフォルトでは、プラグインは [Yarn](https://yarnpkg.com/lang/en/) パッケージマネージャーの独立したインスタンスを使用して npm 依存関係をダウンロードおよびインストールします。追加の設定なしですぐに動作しますが、[特定のニーズに合わせて調整](#yarn) することもできます。

Yarn の代わりに、[npm](https://www.npmjs.com/) パッケージマネージャーを使用して依存関係をダウンロードおよびインストールするようにプラグインを設定することもできます。この場合、プラグインは `yarn.lock` の代わりに `package-lock.json` ファイルを作成します。npm をパッケージマネージャーとして使用するには、`gradle.properties` ファイルで次のプロパティを設定します。

```none
kotlin.js.yarn=false
```

> Yarn から npm に切り替える前に、`./gradlew clean` を実行するか、プロジェクトのルートにある `build/` ディレクトリを手動で削除してください。
> そうしないと、npm が残っている `node_modules` ディレクトリから配置に依存した `package-lock.json` ファイルを作成してしまい、依存関係のインストールに失敗する可能性があります。詳細については、[KT-88943](https://youtrack.jetbrains.com/issue/KT-88943) を参照してください。
>
{style="warning"}

npm 依存関係がインストールされると、[Kotlin から JS を呼び出す](js-interop.md) で説明されているように、コード内でその API を使用できます。

#### 従来の DSL からの移行 {id="migrate-from-the-old-dsl"}

npm 依存関係用の新しい DSL は Kotlin 2.5.0 から利用可能です。ビルドスクリプトで古い DSL を使用していた場合は、まず移行を行ってください。

1. 非推奨となった Gradle 設定ラッパー（`implementation`、`api`、`runtimeOnly`、または `compileOnly`）を削除します。
   例: `implementation(npm("..."))` → `npm("...")`。

   設定ラッパーを削除する IDE のクイックフィックス候補に従うこともできます。
2. 非推奨の関数を次のように更新します。

   | 非推奨          | 新しい DSL      |
   |----------------|-----------------|
   | `devNpm()`     | `npmDev()`      |
   | `optionalNpm()`| `npmOptional()` |
   | `peerNpm()`    | `npmPeer()`     |

コンパイル時には、使用されるすべてのソースセット（例: `commonMain`、`webMain`、`jsMain`）から npm 宣言が収集されます。`package.json` のフィールドにはパッケージを 1 度しかリストできないため、プラグインは重複した宣言をマージします。

* 同一の宣言は重複排除されます。
* `file:`、`git:`、または tarball URL などの場所指定子はマージできません。この場合、プラグインはすべての競合とそのソースセットを 1 つの診断情報として報告します。

## run タスク {id="run-task"}

Kotlin Multiplatform Gradle プラグインは、純粋な Kotlin/JS プロジェクトを追加の設定なしで実行できる `jsBrowserDevelopmentRun` タスクを提供します。

ブラウザで Kotlin/JS プロジェクトを実行する場合、このタスクは `browserDevelopmentRun` タスク（Kotlin マルチプラットフォームプロジェクトでも利用可能）のエイリアスです。JavaScript アーティファクトを提供するために [webpack-dev-server](https://webpack.js.org/configuration/dev-server/) を使用します。
`webpack-dev-server` で使用される設定をカスタマイズしたい場合（サーバーが動作するポートを調整するなど）、[webpack 設定ファイル](#webpack-bundling) を使用してください。

Node.js をターゲットとする Kotlin/JS プロジェクトを実行する場合は、`nodeRun` タスクのエイリアスである `jsNodeDevelopmentRun` タスクを使用します。

プロジェクトを実行するには、標準のライフサイクルタスクである `jsBrowserDevelopmentRun`、またはそれに対応するエイリアスを実行します。

```bash
./gradlew jsBrowserDevelopmentRun
```

ソースファイルに変更を加えた後にアプリケーションの再ビルドを自動的にトリガーするには、Gradle の[継続的ビルド (continuous build)](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:continuous_build) 機能を使用します。

```bash
./gradlew jsBrowserDevelopmentRun --continuous
```

または 

```bash
./gradlew jsBrowserDevelopmentRun -t
```

プロジェクトのビルドが成功すると、`webpack-dev-server` は自動的にブラウザページを更新します。

## test タスク {id="test-task"}

Kotlin Multiplatform Gradle プラグインは、プロジェクトのテストインフラストラクチャを自動的にセットアップします。必要なテストランナーやその他の依存関係をダウンロードしてインストールします。

ブラウザプロジェクトの場合、[Karma](#karma) テストランナーと新しい [ブラウザテスト用 DSL](#dsl-for-browser-testing) のいずれかを選択できます。
Node.js プロジェクトでは、[Mocha](#node-js) テストフレームワークが利用可能です。

プラグインは、次のような便利なテスト機能も提供します。

* ソースマップの生成
* テストレポートの生成
* コンソールでのテスト実行結果の表示

### Karma {id="karma"}

> Karma プロジェクトは[非推奨 (deprecated)](https://github.com/karma-runner/karma#karma) となりました。新機能の追加やバグ修正は予定されていません。ブラウザテストの代替手段として、新しい [ブラウザテスト用 DSL](#dsl-for-browser-testing) を試してみてください。
> 
{style="warning"}

[Karma](https://karma-runner.github.io/) テストランナーを設定するには、`build.gradle(.kts)` ファイル内のブラウザの `testTask` 内に `useKarma {}` ブロックを追加します。たとえば、特定のブラウザに対してテストを実行するには、次のように記述します。

```kotlin
kotlin {
    js {
        browser {
            testTask {
                useKarma {
                    useIe()
                    useSafari()
                    useFirefox()
                    useChrome()
                    useChromeCanary()
                    useChromeHeadless()
                    usePhantomJS()
                    useOpera()
                }
            }
        }
        binaries.executable()
        // ...
    }
}
```

あるいは、`gradle.properties` ファイルにブラウザのテストターゲットを追加することもできます。

```text
kotlin.js.browser.karma.browsers=firefox,safari
```

これにより、すべてのモジュールに対するブラウザのリストを定義し、特定のモジュールのビルドファイルで個別のブラウザを追加できるようになります。

Kotlin Multiplatform Gradle プラグインは、ビルド時に `build/js/packages/projectName-test/karma.conf.js` に Karma 設定ファイルを自動的に生成します。このファイルには、ビルドファイルの `useKarma {}` ブロックで設定した設定が含まれます。

プロジェクトのルートにある `karma.config.d` ディレクトリ内に追加の設定ファイルを配置することもできます。このディレクトリ内のすべての `.js` 設定ファイルは検出され、ビルド時に生成された `karma.conf.js` に自動的にマージされます。

Karma の設定の詳細については、[Karma のドキュメント](https://karma-runner.github.io/6.4/config/configuration-file.html) を参照してください。

### ブラウザテスト用 DSL {id="dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>

Kotlin は、ブラウザ環境で Kotlin/JS テストを実行するための実験的な DSL を提供しています。これはテクノロジーにとらわれないように設計されています。
現在の実装では、内部で以下のツールが使用されています。

* [Playwright](https://playwright.dev/): Chromium、Firefox、WebKit (Safari) ブラウザエンジンをサポートするブラウザドライバおよびディストリビューションマネージャーとして機能します。
* [Mocha](https://mochajs.org/): テストランナーとして機能します。
* [webpack](https://webpack.js.org/): バンドラーとして機能します（[将来のリリース](https://youtrack.jetbrains.com/issue/KT-48308/) で [Vite](https://vite.dev/) に置き換えられる予定です）。

ブラウザテスト用の新しい DSL を試すには、Kotlin/JS ターゲットの `browser {}` 内にオプトインの `test {}` ブロックを追加します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    js {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // すべてのランナーのデフォルトのタイムアウトを kotlin.Duration で設定
                timeout = 30.seconds
                // Gradle プロバイダーを使用してヘッドレスモードを設定
                headless = providers
                    .environmentVariable("IS_IN_CI")
                    .map { it.toBoolean() }
                    .orElse(false)
                // カスタム Chromium ランナーを有効化して設定
                chromium("chromium-no-webgl2") {
                    // このランナーのデフォルトタイムアウトをオーバーライド
                    timeout = 10.seconds

                    // Chromium 固有の追加起動引数
                    launchArgs.add("--disable-webgl2")
                }
                // Firefox ランナーを有効化
                firefox()
                // WebKit (Safari) テストランナーを有効化
                webkit()
                // カスタム WebKit ランナーを有効化して設定
                webkit("headful") {
                    headless = false
                }
            }
        }
    }
}
```

ブラウザテスト用の新しい DSL の設定の詳細については、[Kotlin/JS でのテストの実行](js-running-tests.md#advanced-configuration) を参照してください。

### Node.js {id="node-js-test-task"}

Node.js プロジェクトの場合、Kotlin Multiplatform Gradle プラグインは自動的に [Mocha](https://mochajs.org/) テストフレームワークをセットアップします。

Node.js テストランナーで使用される環境変数を指定する（たとえば、外部情報をテストに渡したり、パッケージ解決を細かく調整したりする）には、ビルドファイルの `testTask {}` ブロック内でキーと値のペアを指定して `environment()` 関数を使用します。

```kotlin
kotlin {
    js {
        nodejs {
            testTask {
                environment("key", "value")
            }
        }
    }
}
```

### テストの実行 {id="run-tests"}

デフォルトでは、Kotlin Multiplatform Gradle プラグインは [Headless Chrome](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md) を使用してブラウザテストを実行します。プラグインにはブラウザが同梱されておらず、不足しているブラウザの処理方法はテストランナーによって異なります。

* [Karma](#karma) を使用する場合、プラグインがテストを実行できるように、他のブラウザはすでにマシンにインストールされている必要があります。CI（継続的インテグレーション）サーバーで Kotlin/JS テストを実行する場合は、テスト対象のブラウザがそこにもインストールされていることを確認してください。
* 新しい [ブラウザテスト用 DSL](#dsl-for-browser-testing) では、プラグインは [`playwright install`](https://playwright.dev/docs/browsers#install-browsers) コマンドを使用して初回の実行時に必要なブラウザをインストールします。Playwright はこれらのブラウザの場所を管理し、ローカルにインストールされたブラウザは使用しません。

テストを実行するには、標準のライフサイクルタスクである `check` を実行します。

```bash
./gradlew check
```

テストをスキップしたい場合は、ビルドファイルの `testTask {}` ブロックでテストを無効にします。

```kotlin
kotlin {
    js {
        browser {
            testTask {
                enabled.set(false)
            }
        }
        binaries.executable()
        // ...
    }
}
```

## webpack によるバンドル {id="webpack-bundling"}

ブラウザターゲットの場合、Kotlin Multiplatform Gradle プラグインは広く知られている [webpack](https://webpack.js.org/) モジュールバンドラーを使用します。

### webpack タスク {id="webpack-task"}

最も一般的な webpack の調整は、Gradle ビルドファイルの `kotlin.js.browser.webpackTask {}` 設定ブロックを介して直接行うことができます。
* `mainOutputFileName`: webpack された出力ファイルの名前。webpack タスクの実行後に `<projectDir>/build/kotlin-webpack/<targetName>/<binaryName>` に生成されます。デフォルト値はプロジェクト名です。
* `output.libraryTarget`: webpack された出力のモジュールシステム。[Kotlin/JS プロジェクトで利用可能なモジュールシステム](js-modules.md) について詳細をご確認ください。デフォルト値は `umd` です。
  
```groovy
webpackTask {
    mainOutputFileName = "mycustomfilename.js"
    output.libraryTarget = "commonjs2"
}
```

また、`commonWebpackConfig {}` ブロック内で、バンドル、実行、テストの各タスクで使用する共通の webpack 設定を行うこともできます。

### webpack 設定ファイル {id="webpack-configuration-file"}

Kotlin Multiplatform Gradle プラグインは、ビルド時に標準の webpack 設定ファイルを自動的に生成します。これは `build/js/packages/projectName/webpack.config.js` に配置されます。

webpack の設定をさらに調整したい場合は、プロジェクトのルートにある `webpack.config.d` というディレクトリ内に追加の設定ファイルを配置します。プロジェクトをビルドする際、すべての `.js` 設定ファイルが `build/js/packages/projectName/webpack.config.js` ファイルに自動的にマージされます。
たとえば、新しい [webpack ローダー](https://webpack.js.org/loaders/) を追加するには、`webpack.config.d` ディレクトリ内の `.js` ファイルに次のように追加します。

> この場合、設定オブジェクトはグローバルオブジェクトの `config` です。スクリプト内でこれを変更する必要があります。
>
{style="note"}

```groovy
config.module.rules.push({
    test: /\.extension$/,
    loader: 'loader-name'
});
```

webpack のすべての設定機能については、その[ドキュメント](https://webpack.js.org/concepts/configuration/)で詳しく説明されています。

### 実行可能ファイルのビルド {id="building-executables"}

webpack を介して実行可能な JavaScript アーティファクトをビルドするために、Kotlin Multiplatform Gradle プラグインには `jsBrowserDevelopmentWebpack` および `jsBrowserProductionWebpack` Gradle タスクが含まれています。

* `jsBrowserDevelopmentWebpack` は開発用アーティファクトを作成します。これらはサイズが大きくなりますが、作成にかかる時間は短くなります。そのため、アクティブな開発中は `jsBrowserDevelopmentWebpack` タスクを使用してください。
* `jsBrowserProductionWebpack` は、生成されたアーティファクトにデッドコード削除 (DCE) を適用し、結果の JavaScript ファイルを縮小 (minify) します。これには時間がかかりますが、より小さな実行可能ファイルが生成されます。そのため、プロジェクトを本番環境向けに準備する場合は、`jsBrowserProductionWebpack` タスクを使用してください。
 
 いずれかのタスクを実行して、開発用または本番用のそれぞれのアーティファクトを取得します。[特に指定しない限り](#distribution-target-directory)、生成されたファイルは `build/kotlin-webpack` で利用可能になります。

```bash
./gradlew jsBrowserProductionWebpack
```

これらのタスクは、ターゲットが（`binaries.executable()` を介して）実行可能ファイルを生成するように設定されている場合にのみ使用可能になることに注意してください。

`build/dist/<targetName>/<binaryName>` ディレクトリにディストリビューションを生成するには、代わりに `jsBrowserDistribution` タスクを実行します。

```bash
./gradlew jsBrowserDistribution
```

このタスクは、プロジェクトリソースを含む、すぐに使用可能なディストリビューションを生成します。

## CSS {id="css"}

Kotlin Multiplatform Gradle プラグインは、webpack の [CSS](https://webpack.js.org/loaders/css-loader/) ローダーおよび [style](https://webpack.js.org/loaders/style-loader/) ローダーのサポートも提供しています。プロジェクトのビルドに使用される [webpack 設定ファイル](#webpack-bundling) を直接変更することですべてのオプションを変更できますが、最も一般的に使用される設定は `build.gradle(.kts)` ファイルから直接利用できます。

プロジェクトで CSS サポートを有効にするには、Gradle ビルドファイルの `commonWebpackConfig {}` ブロックで `cssSupport.enabled` オプションを設定します。この設定は、ウィザードを使用して新しいプロジェクトを作成する場合、デフォルトで有効になっています。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    commonWebpackConfig {
        cssSupport {
            enabled.set(true)
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    commonWebpackConfig {
        cssSupport {
            it.enabled = true
        }
    }
}
```

</tab>
</tabs>

または、`webpackTask {}`、`runTask {}`、および `testTask {}` に対して個別に CSS サポートを追加することもできます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    webpackTask {
        cssSupport {
            enabled.set(true)
        }
    }
    runTask {
        cssSupport {
            enabled.set(true)
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                enabled.set(true)
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    webpackTask {
        cssSupport {
            it.enabled = true
        }
    }
    runTask {
        cssSupport {
            it.enabled = true
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                it.enabled = true
            }
        }
    }
}
```

</tab>
</tabs>

プロジェクトで CSS サポートを有効にすると、設定されていないプロジェクトからスタイルシートを使用しようとしたときに発生する一般的なエラー（`Module parse failed: Unexpected character '@' (14:0)` など）を防ぐのに役立ちます。

`cssSupport.mode` を使用して、検出された CSS をどのように処理するかを指定できます。以下の値が利用可能です。

* `"inline"`（デフォルト）: スタイルがグローバルの `<style>` タグに追加されます。
* `"extract"`: スタイルが別ファイルに抽出されます。その後、HTML ページから読み込むことができます。
* `"import"`: スタイルが文字列として処理されます。これは、コードから CSS にアクセスする必要がある場合（`val styles = require("main.css")` など）に便利です。

同じプロジェクトで異なるモードを使用するには、`cssSupport.rules` を使用します。ここでは、モードと [include](https://webpack.js.org/configuration/module/#ruleinclude) パターンおよび [exclude](https://webpack.js.org/configuration/module/#ruleexclude) パターンをそれぞれ定義した `KotlinWebpackCssRules` のリストを指定できます。

## Node.js {id="node-js"}

Node.js をターゲットとする Kotlin/JS プロジェクトの場合、プラグインはホスト上に Node.js 環境を自動的にダウンロードしてインストールします。既存の Node.js インスタンスがある場合は、それを使用することもできます。

Node.js の設定は、各サブプロジェクトごとに構成することも、プロジェクト全体に対して設定することもできます。ビルド全体に対する代替手段については、[Node.js ツールチェーン](#node-js-toolchain-provisioning) を参照してください。

### インストール済みの Node.js の使用 {id="use-pre-installed-node-js"}

Kotlin/JS プロジェクトをビルドするホストにすでに Node.js がインストールされている場合、独自の Node.js インスタンスをインストールする代わりにそれを使用するように Kotlin Multiplatform Gradle プラグインを設定できます。

デフォルトのルートプロジェクト設定で事前インストールされた Node.js インスタンスを使用するには、`build.gradle(.kts)` ファイルに次の行を追加します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    // デフォルトの動作にする場合は `true` に設定
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().download = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    // デフォルトの動作にする場合は `true` に設定
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).download = false
}
```

</tab>
</tabs>

デフォルトのルートプロジェクト設定の代替として、新しい Node.js ツールチェーンを使用することもできます。

### Node.js ツールチェーンのプロビジョニング {id="node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>

Node.js ツールチェーンは、ビルド全体で共有される Gradle ビルドサービスで動作します。新しいツールチェーンには次のような特徴があります。

* Gradle リポジトリを設定することなく、[公式 Node.js ウェブサイト](https://nodejs.org/dist) から直接 Node.js ディストリビューションをダウンロードします。
* ディストリビューションは、デフォルトで Kotlin ユーザーホームディレクトリ（`~/.kotlin/toolchains/nodejs`）にインストールされます。各ディストリビューションは、バージョンおよびプラットフォームごとに 1 度だけダウンロードされます。マシン上のすべてのビルド（並列で実行されるビルドを含む）が同じディストリビューションを再利用します。
* タスクが Node.js 実行可能ファイルを必要とする場合にのみインストールをセットアップします。

ツールチェーンを有効にするには、`settings.gradle.kts` ファイルに `org.jetbrains.kotlin.ecosystem` 設定プラグインを適用し、明示的にツールチェーンサービスを登録します。

Node.js ツールチェーン DSL は[試験的 (Experimental)](components-stability.md#stability-levels-explained) であるため、`@OptIn(ExperimentalNodeJsToolchainDsl::class)` でオプトインします。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinVersion%"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // デフォルトのダウンロードベースのサービスを有効化
        }
    }
}
```

あるいは、`gradle.properties` ファイルで `kotlin.js.nodeJsToolchainMode=download` プロパティを使用して、デフォルトの Node.js ツールチェーンサービスを有効にして登録することも可能です。両方が適用されている場合、DSL の設定が優先されます。

カスタムミラーから Node.js をダウンロードするには、`downloadBaseUrl` プロパティを設定します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

オフラインビルドやエアギャップ（隔離）環境のビルドなど、ホストにすでにインストールされている Node.js インスタンスを使用するには、代わりに事前インストール済みのツールチェーンサービスを選択します。明示的なパスを設定しない場合、プラグインは `PATH` の `node` を使用します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

ツールチェーンの設定はビルド全体でのみ利用可能なため、サブプロジェクトが競合するツールチェーンオプションを宣言することはできません。以前に回避策として `repositoriesMode = PREFER_SETTINGS` を使用して手動で Ivy リポジトリを宣言していた場合は、それを削除できます。

ツールチェーンを有効にするまで、プロジェクトは引き続き[デフォルトのルートプロジェクト設定](#node-js) を使用します。
`version` や `download = false` などの `NodeJsEnvSpec` 設定は、Kotlin/JS および Kotlin/Wasm ターゲットに対して引き続き機能します。

### Node.js バージョンの変更 {id="change-node-js-version"}

現在のデフォルトの Node.js バージョンは `%defaultNodeJsVersion%` です。ビルド全体でこれを変更するには、`gradle.properties` ファイルに次のプロパティを追加します。

```properties
kotlin.defaultNodeJsVersion=26.2.0
```

このプロパティは、[Node.js ツールチェーン](#node-js-toolchain-provisioning) と [デフォルトのルートプロジェクト設定](#node-js) の両方に適用されます。

デフォルトのルートプロジェクト設定を使用していて、特定のサブプロジェクトで別のバージョンが必要な場合は、そのサブプロジェクトの `build.gradle(.kts)` ファイルに次の行を追加します。たとえば、以下のようになります。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "26.2.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).version = "26.2.0"
}
```

</tab>
</tabs>

Node.js ツールチェーンは `NodeJsEnvSpec.version` の設定を無視します。

## Yarn {id="yarn"}

デフォルトでは、ビルド時に宣言された依存関係をダウンロードしてインストールするために、プラグインは [Yarn](https://yarnpkg.com/lang/en/) パッケージマネージャーの独自のインスタンスを管理します。追加の設定なしですぐに動作しますが、調整したり、ホストにすでにインストールされている Yarn を使用したりすることもできます。

### 追加の Yarn 機能: .yarnrc {id="additional-yarn-features-yarnrc"}

追加の Yarn 機能を設定するには、プロジェクトのルートに `.yarnrc` ファイルを配置します。
ビルド時に自動的に読み込まれます。

たとえば、npm パッケージにカスタムレジストリを使用するには、プロジェクトルートの `.yarnrc` というファイルに次の行を追加します。

```text
registry "http://my.registry/api/npm/"
```

`.yarnrc` の詳細については、[Yarn の公式ドキュメント](https://classic.yarnpkg.com/en/docs/yarnrc/) を参照してください。

### インストール済みの Yarn の使用 {id="use-pre-installed-yarn"}

Kotlin/JS プロジェクトをビルドするホストにすでに Yarn がインストールされている場合、独自の Yarn インスタンスをインストールする代わりにそれを使用するように Kotlin Multiplatform Gradle プラグインを設定できます。

事前インストールされた Yarn インスタンスを使用するには、`build.gradle(.kts)` に次の行を追加します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec>().download = false
    // デフォルトの動作にする場合は "true"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec).download = false
}
 
```

</tab>
</tabs>

### kotlin-js-store によるバージョンのロック {id="version-locking-via-kotlin-js-store"}

プロジェクトルートにある `kotlin-js-store` ディレクトリは、バージョンのロックに必要な `yarn.lock` ファイルを保持するために Kotlin Multiplatform Gradle プラグインによって自動的に生成されます。ロックファイルは Yarn プラグインによって完全に管理され、`kotlinNpmInstall` Gradle タスクの実行中に更新されます。

[推奨されるプラクティス](https://classic.yarnpkg.com/blog/2016/11/24/lockfiles-for-all/) に従い、`kotlin-js-store` とその内容をバージョン管理システムにコミットしてください。これにより、すべてのマシンでまったく同じ依存関係ツリーを使用してアプリケーションがビルドされるようになります。

必要に応じて、`build.gradle(.kts)` でディレクトリ名とロックファイル名の両方を変更できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileDirectory =
        project.rootDir.resolve("my-kotlin-js-store")
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileName = "my-yarn.lock"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileDirectory =
        file("my-kotlin-js-store")
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileName = 'my-yarn.lock'
}
```

</tab>
</tabs>

> ロックファイルの名前を変更すると、依存関係検査ツールがファイルを認識できなくなる可能性があります。
> 
{style="warning"}

`yarn.lock` の詳細については、[Yarn の公式ドキュメント](https://classic.yarnpkg.com/lang/en/docs/yarn-lock/) を参照してください。

### yarn.lock が更新されたことのレポート {id="reporting-that-yarn-lock-has-been-updated"}

Kotlin/JS は、`yarn.lock` ファイルが更新された場合に通知できる Gradle 設定を提供しています。
CI ビルドプロセス中に `yarn.lock` が暗黙的に変更された場合に通知を受け取りたいときに、これらの設定を使用できます。

* `YarnLockMismatchReport`: `yarn.lock` ファイルへの変更がどのように報告されるかを指定します。以下の値のいずれかを使用できます。
    * `FAIL`: 対応する Gradle タスクを失敗させます。これがデフォルトです。
    * `WARNING`: 変更に関する情報を警告ログに書き込みます。
    * `NONE`: レポートを無効にします。
* `reportNewYarnLock`: 最近作成された `yarn.lock` ファイルについて明示的にレポートします。デフォルトでは、このオプションは無効になっています。初回起動時に新しい `yarn.lock` ファイルを生成するのが一般的なプラクティスであるためです。このオプションを使用して、ファイルがリポジトリにコミットされていることを確認できます。
* `yarnLockAutoReplace`: Gradle タスクが実行されるたびに `yarn.lock` を自動的に置き換えます。

これらのオプションを使用するには、`build.gradle(.kts)` を次のように更新します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<YarnRootExtension>().yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.the<YarnRootExtension>().reportNewYarnLock = false // true
    rootProject.the<YarnRootExtension>().yarnLockAutoReplace = false // true
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).reportNewYarnLock = false // true
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockAutoReplace = false // true
}
```

</tab>
</tabs>

### デフォルトでの --ignore-scripts による npm 依存関係のインストール {id="installing-npm-dependencies-with-ignore-scripts-by-default"}

侵害された npm パッケージから悪意のあるコードが実行される可能性を減らすため、Kotlin Multiplatform Gradle プラグインはデフォルトで、npm 依存関係のインストール中に[ライフサイクルスクリプト](https://docs.npmjs.com/cli/v8/using-npm/scripts#life-cycle-scripts) の実行を禁止しています。

`build.gradle(.kts)` に次の行を追加することで、ライフサイクルスクリプトの実行を明示的に有効にできます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> { 
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().ignoreScripts = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).ignoreScripts = false
}
```

</tab>
</tabs>

## 配布ターゲットディレクトリ {id="distribution-target-directory"}

デフォルトでは、Kotlin/JS プロジェクトのビルド結果はプロジェクトルート内の `/build/dist/<targetName>/<binaryName>` ディレクトリに配置されます。

プロジェクトの配布ファイルの場所を別に設定するには、ビルドスクリプトの `browser {}` ブロック内に `distribution {}` ブロックを追加し、`set()` メソッドを使用して `outputDirectory` プロパティに値を割り当てます。
プロジェクトのビルドタスクを実行すると、Gradle は出力バンドルをプロジェクトリソースとともにこの場所に保存します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    js {
        browser {
            distribution {
                outputDirectory.set(projectDir.resolve("output"))
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    js {
        browser {
            distribution {
                outputDirectory = file("$projectDir/output")
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
</tabs>

## モジュール名 {id="module-name"}

対応する `.js` ファイルおよび `.d.ts` ファイルを含む、JavaScript _モジュール_（`build/js/packages/myModuleName` に生成される）の名前を調整するには、`outputModuleName` オプションを使用します。

```kotlin
kotlin {
    js {
        outputModuleName = "myModuleName"
    }
}
```

これは `build/dist` 内の webpack された出力には影響しないことに注意してください。

## package.json のカスタマイズ {id="package-json-customization"}

`package.json` ファイルは、JavaScript パッケージのメタデータを保持します。npm などの人気のあるパッケージレジストリでは、公開されるすべてのパッケージにこのようなファイルが含まれている必要があります。これらはパッケージの公開を追跡および管理するために使用されます。

Kotlin Multiplatform Gradle プラグインは、ビルド時に Kotlin/JS プロジェクト用の `package.json` を自動的に生成します。デフォルトでは、このファイルには名前、バージョン、ライセンス、依存関係、その他のパッケージ属性などの基本データが含まれています。

基本的なパッケージ属性以外にも、`package.json` は JavaScript プロジェクトがどのように動作するかを定義できます（実行可能なスクリプトの指定など）。

Gradle DSL を介して、プロジェクトの `package.json` にカスタムエントリを追加できます。`package.json` にカスタムフィールドを追加するには、コンパイルの `packageJson` ブロックで `customField()` 関数を使用します。

```kotlin
kotlin {
    js {
        compilations["main"].packageJson {
            customField("hello", mapOf("one" to 1, "two" to 2))
        }
    }
}
```

プロジェクトをビルドすると、このコードによって `package.json` ファイルに次のブロックが追加されます。

```json
"hello": {
    "one": 1,
    "two": 2
}
```

npm レジストリ用の `package.json` ファイルの記述方法の詳細については、[npm ドキュメント](https://docs.npmjs.com/cli/v12/configuring-npm/package-json) を参照してください。