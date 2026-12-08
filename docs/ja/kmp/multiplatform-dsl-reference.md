[//]: # (title: Multiplatform Gradle DSL リファレンス)

Kotlin Multiplatform Gradle プラグインは、Kotlin Multiplatform プロジェクトを作成するためのツールです。
ここでは、その内容に関するリファレンスを提供します。Kotlin Multiplatform プロジェクトの Gradle ビルドスクリプトを作成する際のクイックリファレンスとしてご活用ください。[Kotlin Multiplatform プロジェクトの概念、作成および設定方法](multiplatform-discover-project.md)も併せて参照してください。

## ID とバージョン {id="id-and-version"}

Kotlin Multiplatform Gradle プラグインの完全修飾名は `org.jetbrains.kotlin.multiplatform` です。
Kotlin Gradle DSL を使用している場合は、`kotlin("multiplatform")` でプラグインを適用できます。
プラグインのバージョンは Kotlin のリリースバージョンと一致します。最新バージョンは %kotlinVersion% です。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</TabItem>
</Tabs>

## トップレベルブロック {id="top-level-blocks"}

`kotlin {}` は、Gradle ビルドスクリプトにおけるマルチプラットフォームプロジェクト設定のトップレベルブロックです。
`kotlin {}` の内部では、以下のブロックを記述できます。

| **ブロック**            | **説明**                                                                                                                          |
|----------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| _&lt;targetName&gt;_ | プロジェクトの特定のターゲットを宣言します。利用可能なターゲット名は [Targets](#targets) セクションに記載されています。                 |
| `targets`            | プロジェクトのすべてのターゲットを一覧表示します。                                                                                    |
| `sourceSets`         | プロジェクトの事前定義されたソースセットを設定し、カスタム[ソースセット](#source-sets)を宣言します。                                       |
| `compilerOptions`    | すべてのターゲットおよび共有ソースセットのデフォルトとして使用される、共通のエクステンションレベルの[コンパイラオプション](#compiler-options)を指定します。 |
| `dependencies`       | [共通の依存関係](#configure-dependencies-at-the-top-level)を設定します。（実験的）                                                  |

## ターゲット {id="targets"}

*ターゲット（target）*とは、サポートされているプラットフォームのいずれかに向けたソフトウェアの一部をコンパイル、テスト、パッケージ化するビルドの一部です。Kotlin は各プラットフォーム向けのターゲットを提供しているため、その特定のターゲット向けにコードをコンパイルするように Kotlin に指示できます。詳細については、[ターゲットの設定](multiplatform-discover-project.md#targets)を参照してください。

各ターゲットは1つ以上の[コンピレーション（compilation）](#compilations)を持つことができます。テストおよび本番用のデフォルトのコンピレーションに加えて、[カスタムコンピレーションを作成](multiplatform-configure-compilations.md#create-a-custom-compilation)することも可能です。

マルチプラットフォームプロジェクトのターゲットは、`kotlin {}` 内の対応するブロック（例: `jvm`、`android`、`iosArm64`）で記述します。
利用可能なターゲットの完全なリストは以下のとおりです。

<table>
    
<tr>
<th>対象プラットフォーム</th>
        <th>ターゲット</th>
        <th>備考</th>
</tr>

    
<tr>
<td>Kotlin/JVM</td>
        <td><code>jvm</code></td>
        <td></td>
</tr>

    
<tr>
<td rowspan="2">Kotlin/Wasm</td>
        <td><code>wasmJs</code></td>
        <td>JavaScript ランタイムでプロジェクトを実行する予定がある場合に使用します。</td>
</tr>

    
<tr>
<td><code>wasmWasi</code></td>
        <td><a href="https://github.com/WebAssembly/WASI">WASI</a> システムインターフェースのサポートが必要な場合に使用します。</td>
</tr>

    
<tr>
<td>Kotlin/JS</td>
        <td><code>js</code></td>
        <td>
            <p>実行環境を選択します：</p>
            <list>
                <li>ブラウザで実行するアプリケーション用の <code>browser {}</code>。</li>
                <li>Node.js で実行するアプリケーション用の <code>nodejs {}</code>。</li>
            </list>
            <p>詳細については、<a href="https://kotlinlang.org/docs/js-project-setup.html#execution-environments">Kotlin/JS プロジェクトのセットアップ</a>を参照してください。</p>
        </td>
</tr>

    
<tr>
<td>Kotlin/Native</td>
        <td></td>
        <td>
            <p>macOS、Linux、および Windows ホストで現在サポートされているターゲットについては、<a href="https://kotlinlang.org/docs/native-target-support.html">Kotlin/Native ターゲットサポート</a>を参照してください。</p>
        </td>
</tr>

    
<tr>
<td>Android アプリケーションおよびライブラリ</td>
        <td><code>android</code></td>
        <td>
            <p>Android Gradle プラグイン（<code>com.android.application</code> または <code>com.android.kotlin.multiplatform.library</code>）を手動で適用します。</p>
            <p>作成できる Android ターゲットは、Gradle サブプロジェクトごとに1つのみです。</p>
        </td>
</tr>

</table>

> 現在のホストでサポートされていないターゲットは、ビルド中に無視されるため公開されません。
>
{style="note"}

```groovy
kotlin {
    jvm()
    iosArm64()
    macosArm64()
    js().browser()
}
```

ターゲットの設定には、次の2つのパートを含めることができます。

* すべてのターゲットで利用可能な[共通設定](#common-target-configuration)。
* ターゲット固有の設定。

各ターゲットは1つ以上の[コンピレーション](#compilations)を持つことができます。

### 共通ターゲット設定 {id="common-target-configuration"}

どのターゲットブロックでも、以下の宣言を使用できます。

| **名前**            | **説明**                                                                                                                                                                                   | 
|---------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `platformType`      | このターゲットの Kotlin プラットフォーム。利用可能な値: `jvm`、`androidJvm`、`js`、`wasm`、`native`、`common`。                                                                              |
| `artifactsTaskName` | このターゲットの成果物（アーティファクト）をビルドするタスクの名前。                                                                                                                       |
| `components`        | Gradle パブリケーションの設定に使用されるコンポーネント。                                                                                                                                   |
| `compilerOptions`   | このターゲットに使用される[コンパイラオプション](#compiler-options)。この宣言は、[トップレベル](multiplatform-dsl-reference.md#top-level-blocks)で設定された `compilerOptions {}` を上書きします。 |

### Web ターゲット {id="web-targets"}

`js {}` ブロックは Kotlin/JS ターゲットの設定を記述し、`wasmJs {}` ブロックは JavaScript と相互運用可能な Kotlin/Wasm ターゲットの設定を記述します。ターゲットの実行環境に応じて、次の2つのブロックのいずれかを含めることができます。

| **名前**              | **説明**                            | 
|-----------------------|-------------------------------------|
| [`browser`](#browser) | ブラウザターゲットの設定。          |
| [`nodejs`](#node-js)  | Node.js ターゲットの設定。          |

詳細については、[Kotlin/JS プロジェクトの設定](https://kotlinlang.org/docs/js-project-setup.html)を参照してください。

独立した `wasmWasi {}` ブロックは、WASI システムインターフェースをサポートする Kotlin/Wasm ターゲットの設定を記述します。
これは `nodejs` および `wasmtime` の実行環境をサポートします。

```kotlin
kotlin {
    wasmWasi {
        nodejs()
        wasmtime()
        binaries.executable()
    }
}
```

すべての Web ターゲット（`js`、`wasmJs`、`wasmWasi`）は、`binaries.executable()` の呼び出しもサポートしています。これにより、実行可能ファイルを出力するよう Kotlin コンパイラに明示的に指示します。詳細については、Kotlin/JS ドキュメントの[実行環境](https://kotlinlang.org/docs/js-project-setup.html#execution-environments)を参照してください。

#### Browser {id="browser"}

`browser {}` には、以下の設定ブロックを含めることができます。

| **名前**       | **説明**                                                              | 
|----------------|-----------------------------------------------------------------------|
| `testRuns`     | テスト実行の設定。                                                    |
| `runTask`      | プロジェクト実行の設定。                                              |
| `webpackTask`  | [Webpack](https://webpack.js.org/) によるプロジェクトのバンドル設定。 |
| `distribution` | 出力ファイルへのパス。                                                |

```kotlin
kotlin {
    js().browser {
        webpackTask { /* ... */ }
        testRuns { /* ... */ }
        distribution {
            directory = File("$projectDir/customdir/")
        }
    }
}
```

#### Node.js {id="node-js"}

`nodejs {}` には、テストタスクおよび実行タスクの設定を含めることができます。

| **名前**   | **説明**                 | 
|------------|--------------------------|
| `testRuns` | テスト実行の設定。        |
| `runTask`  | プロジェクト実行の設定。  |

```kotlin
kotlin {
    js().nodejs {
        runTask { /* ... */ }
        testRuns { /* ... */ }
    }
}
```

### Native ターゲット {id="native-targets"}

Native ターゲットでは、以下の固有ブロックが利用可能です。

| **名前**    | **説明**                                                | 
|-------------|---------------------------------------------------------|
| `binaries`  | 生成する[バイナリ](#binaries)の設定。                   |
| `cinterops` | [C ライブラリとの相互運用（interop）](#cinterops)の設定。 |

#### バイナリ {id="binaries"}

バイナリには以下の種類があります。

| **名前**     | **説明**              | 
|--------------|-----------------------|
| `executable` | 本番用実行可能ファイル。 |
| `test`       | テスト用実行可能ファイル。 |
| `sharedLib`  | 共有ライブラリ。       |
| `staticLib`  | 静的ライブラリ。       |
| `framework`  | Objective-C フレームワーク。 |

```kotlin
kotlin {
    linuxX64 { // 代わりに目的のターゲットを使用してください。
        binaries {
            executable {
                // バイナリ設定
            }
        }
    }
}
```

バイナリ設定では、以下のパラメータが利用可能です。

| **名前**             | **説明**                                                                                                                                                                                                                                              | 
|----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `compilation`        | バイナリのビルド元となるコンピレーション。デフォルトでは、`test` バイナリは `test` コンピレーションをベースとし、その他のバイナリは `main` コンピレーションをベースとします。                                                                             |
| `linkerOpts`         | バイナリのビルド中にシステムリンカーに渡されるオプション。                                                                                                                                                                                                    |
| `baseName`           | 出力ファイルのカスタムベース名。最終的なファイル名は、このベース名にシステム依存のプレフィックスとポストフィックスを追加して形成されます。                                                                                                                    |
| `entryPoint`         | 実行可能バイナリのエントリポイント関数。デフォルトではルートパッケージの `main()` です。                                                                                                                                                                     |
| `outputFile`         | 出力ファイルへのアクセス。                                                                                                                                                                                                                                   |
| `linkTask`           | リンクタスクへのアクセス。                                                                                                                                                                                                                                   |
| `runTask`            | 実行可能バイナリの実行タスクへのアクセス。`linuxX64`、`macosArm64`、または `mingwX64` 以外のターゲットの場合、値は `null` になります。                                                                                                                         |
| `isStatic`           | Objective-C フレームワーク用。動的ライブラリの代わりに静的ライブラリを含めます。                                                                                                                                                                              |
| `disableNativeCache` | <p>コンパイルキャッシュを無効にします。コンパイル時間が増加するため、例外的な場合にのみ使用してください。</p><p>キャッシュを無効にする Kotlin の `version` と `reason` を含める必要があります。オプションで、バグトラッカーの `issue` への URL を指定できます。</p> |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable("my_executable", listOf(RELEASE)) {
        // test コンピレーションに基づいてバイナリをビルド
        compilation = compilations["test"]

        // リンカー用のカスタムコマンドラインオプション
        linkerOpts = mutableListOf("-L/lib/search/path", "-L/another/search/path", "-lmylib")

        // 出力ファイルのベース名
        baseName = "foo"

        // カスタムエントリポイント関数
        entryPoint = "org.example.main"

        // 出力ファイルへのアクセス
        println("Executable path: ${outputFile.absolutePath}")

        // リンクタスクへのアクセス
        linkTask.dependsOn(additionalPreprocessingTask)

        // 実行タスクへのアクセス
        // 非ホストプラットフォームの場合、runTask は null になることに注意してください
        runTask?.dependsOn(prepareForRun)
    }

    framework("my_framework" listOf(RELEASE)) {
        // フレームワークに動的ライブラリの代わりに静的ライブラリを含める
        isStatic = true

        // このバイナリのコンパイルキャッシュを無効化
        disableNativeCache(
            version = DisableCacheInKotlinVersion.2_3_0,
            reason = "Cache bug",
            issue = URI("https://youtrack.com/YY-1111")
        )
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable('my_executable', [RELEASE]) {
        // test コンピレーションに基づいてバイナリをビルド
        compilation = compilations.test

        // リンカー用のカスタムコマンドラインオプション
        linkerOpts = ['-L/lib/search/path', '-L/another/search/path', '-lmylib']

        // 出力ファイルのベース名
        baseName = 'foo'

        // カスタムエントリポイント関数
        entryPoint = 'org.example.main'

        // 出力ファイルへのアクセス
        println("Executable path: ${outputFile.absolutePath}")

        // リンクタスクへのアクセス
        linkTask.dependsOn(additionalPreprocessingTask)

        // 実行タスクへのアクセス
        // 非ホストプラットフォームの場合、runTask は null になることに注意してください
        runTask?.dependsOn(prepareForRun)
    }

    framework('my_framework' [RELEASE]) {
        // フレームワークに動的ライブラリの代わりに静的ライブラリを含める
        isStatic = true

        // このバイナリのコンパイルキャッシュを無効化
        disableNativeCache(
            version = DisableCacheInKotlinVersion .2_3_0,
            reason = 'Cache bug',
            issue = URI('https://youtrack.com/YY-1111')
        )
    }
}
```

</TabItem>
</Tabs>

詳細については、[Native バイナリのビルド](multiplatform-build-native-binaries.md)を参照してください。

#### Cinterops {id="cinterops"}

`cinterops` は、ネイティブライブラリとの相互運用のための記述のコレクションです。
ライブラリとの相互運用を提供するには、`cinterops` にエントリを追加し、そのパラメータを定義します。

| **名前**         | **説明**                                                | 
|------------------|---------------------------------------------------------|
| `definitionFile` | ネイティブ API を記述した `.def` ファイル。              |
| `packageName`    | 生成される Kotlin API のパッケージプレフィックス。      |
| `compilerOpts`   | cinterop ツールによってコンパイラに渡されるオプション。 |
| `includeDirs`    | ヘッダーを検索するディレクトリ。                         |
| `header`         | バインディングに含めるヘッダー。                         |
| `headers`        | バインディングに含めるヘッダーのリスト。                 |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    linuxX64 { // 必要なターゲットに置き換えてください
        compilations.getByName("main") {
            val myInterop by cinterops.creating {
                // ネイティブ API を記述した定義ファイル
                // デフォルトのパスは src/nativeInterop/cinterop/<interop-name>.def です
                definitionFile.set(project.file("def-file.def"))

                // 生成された Kotlin API を配置するパッケージ
                packageName("org.sample")

                // cinterop ツールによってコンパイラに渡されるオプション
                compilerOpts("-Ipath/to/headers")

                // ヘッダー検索用のディレクトリ（-I<path> コンパイラオプションに相当）
                includeDirs.allHeaders("path1", "path2")

                // includeDirs.allHeaders のショートカット
                includeDirs("include/directory", "another/directory")

                // バインディングに含めるヘッダーファイル
                header("path/to/header.h")
                headers("path/to/header1.h", "path/to/header2.h")
            }

            val anotherInterop by cinterops.creating { /* ... */ }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    linuxX64 { // 必要なターゲットに置き換えてください
        compilations.main {
            cinterops {
                myInterop {
                    // ネイティブ API を記述した定義ファイル
                    // デフォルトのパスは src/nativeInterop/cinterop/<interop-name>.def です
                    definitionFile = project.file("def-file.def")

                    // 生成された Kotlin API を配置するパッケージ
                    packageName 'org.sample'

                    // cinterop ツールによってコンパイラに渡されるオプション
                    compilerOpts '-Ipath/to/headers'

                    // ヘッダー検索用のディレクトリ（-I<path> コンパイラオプションに相当）
                    includeDirs.allHeaders("path1", "path2")

                    // includeDirs.allHeaders のショートカット
                    includeDirs("include/directory", "another/directory")

                    // バインディングに含めるヘッダーファイル
                    header("path/to/header.h")
                    headers("path/to/header1.h", "path/to/header2.h")
                }

                anotherInterop { /* ... */ }
            }
        }
    }
}
```

</TabItem>
</Tabs>

cinterop プロパティの詳細については、[定義ファイル](https://kotlinlang.org/docs/native-definition-file.html#properties)を参照してください。

### Android ターゲット {id="android-targets"}

Kotlin Multiplatform Gradle プラグインには、Android ターゲットの[ビルドバリアント（build variants）](https://developer.android.com/studio/build/build-variants)の設定を支援する専用の関数が用意されています。

| **名前**                      | **説明**                                                                                                                                                 | 
|-------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `publishLibraryVariants()`    | 公開するビルドバリアントを指定します。詳細については、[Android ライブラリの公開](multiplatform-publish-lib-setup.md#publish-an-android-library)を参照してください。 |

```kotlin
kotlin {
    android {
        publishLibraryVariants("release")
    }
}
```

詳細については、[Android 向けのコンパイル](multiplatform-configure-compilations.md#compilation-for-android)を参照してください。

> `kotlin {}` ブロック内の `android` 設定は、Android プロジェクトのビルド設定を置き換えるものではありません。
> Android プロジェクトのビルドスクリプトの記述方法については、[Android デベロッパー向けドキュメント](https://developer.android.com/studio/build)を参照してください。
>
{style="note"}

## ソースセット {id="source-sets"}

`sourceSets {}` ブロックはプロジェクトのソースセットを記述します。ソースセットには、リソースや依存関係とともに、一緒にコンパイルされる Kotlin ソースファイルが含まれます。

マルチプラットフォームプロジェクトには、そのターゲット向けの[事前定義された](#predefined-source-sets)ソースセットが含まれています。開発者は必要に応じて[カスタム](#custom-source-sets)ソースセットを作成することもできます。

### 事前定義されたソースセット {id="predefined-source-sets"}

事前定義されたソースセットは、マルチプラットフォームプロジェクトの作成時に自動的に設定されます。
利用可能な事前定義されたソースセットは以下のとおりです。

| **名前**                                    | **説明**                                                                                                                                                                                                        | 
|---------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `commonMain`                                | すべてのプラットフォーム間で共有されるコードとリソース。すべてのマルチプラットフォームプロジェクトで利用可能。プロジェクトのすべてのメイン[コンピレーション](#compilations)で使用されます。                                                      |
| `commonTest`                                | すべてのプラットフォーム間で共有されるテストコードとリソース。すべてのマルチプラットフォームプロジェクトで利用可能。プロジェクトのすべてのテストコンピレーションで使用されます。                                                                |
| _&lt;targetName&gt;&lt;compilationName&gt;_ | コンピレーション用のターゲット固有のソース。_&lt;targetName&gt;_ は事前定義されたターゲット名、_&lt;compilationName&gt;_ はこのターゲットのコンピレーション名です。例: `jsTest`、`jvmMain`。                                      |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets {
        commonMain { /* ... */ }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets { 
        commonMain { /* ... */ }
    }
}
```

</TabItem>
</Tabs>

詳細については、[ソースセット](multiplatform-discover-project.md#source-sets)を参照してください。

### カスタムソースセット {id="custom-source-sets"}

カスタムソースセットは、プロジェクトの開発者が手動で作成します。
カスタムソースセットを作成するには、`sourceSets` セクション内にその名前を持つセクションを追加します。
Kotlin Gradle DSL を使用している場合は、カスタムソースセットに `by creating` を指定します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets { 
        val myMain by creating { /* ... */ } // 'myMain' という名前で新しいソースセットを作成
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets { 
        myMain { /* ... */ } // 'myMain' という名前でソースセットを作成または設定 
    }
}
```

</TabItem>
</Tabs>

新しく作成されたソースセットは、他のソースセットに接続されていないことに注意してください。プロジェクトのコンピレーションで使用するには、[他のソースセットと接続](multiplatform-hierarchy.md#manual-configuration)する必要があります。

### ソースセットのパラメータ {id="source-set-parameters"}

ソースセットの設定は、`sourceSets {}` の対応するブロック内に格納されます。ソースセットには以下のパラメータがあります。

| **名前**           | **説明**                                                                                 | 
|--------------------|------------------------------------------------------------------------------------------|
| `kotlin.srcDir`    | ソースセットディレクトリ内の Kotlin ソースファイルの場所。                              |
| `resources.srcDir` | ソースセットディレクトリ内のリソースの場所。                                            |
| `dependsOn`        | [別のソースセットとの接続](multiplatform-hierarchy.md#manual-configuration)。            |
| `dependencies`     | ソースセットの[依存関係](#dependencies)。                                                |
| `languageSettings` | 共有ソースセットに適用される[言語設定（language settings）](#language-settings)。       |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin { 
    //...
    sourceSets { 
        commonMain {
            kotlin.srcDir("src")
            resources.srcDir("res")

            dependencies {
                /* ... */
            }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin { 
    //...
    sourceSets { 
        commonMain {
            kotlin.srcDir('src')
            resources.srcDir('res')

            dependencies {
                /* ... */
            }
        }
    }
}
``` 

</TabItem>
</Tabs>

## コンピレーション {id="compilations"}

ターゲットは、本番用やテスト用など、1つ以上のコンピレーション（compilation）を持つことができます。ターゲットの作成時に自動的に追加される[事前定義されたコンピレーション](#predefined-compilations)が存在します。さらに、[カスタムコンピレーション](#custom-compilations)を作成することもできます。

ターゲットのすべてまたは特定のコンピレーションを参照するには、`compilations` オブジェクトコレクションを使用します。
`compilations` からは、名前によってコンピレーションを参照できます。

詳細については、[コンピレーションの設定](multiplatform-configure-compilations.md)を参照してください。

### 事前定義されたコンピレーション {id="predefined-compilations"}

事前定義されたコンピレーションは、Android ターゲットを除くプロジェクトの各ターゲットに対して自動的に作成されます。
利用可能な事前定義されたコンピレーションは以下のとおりです。

| **名前** | **説明**                      | 
|----------|-------------------------------|
| `main`   | 本番用ソースのコンピレーション。 |
| `test`   | テスト用のコンピレーション。     |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        val main by compilations.getting {
            output // main コンピレーションの出力を取得
        }

        compilations["test"].runtimeDependencyFiles // test ランタイムクラスパスを取得
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.main.output // main コンピレーションの出力を取得
        compilations.test.runtimeDependencyFiles // test ランタイムクラスパスを取得
    }
}
```

</TabItem>
</Tabs>

### カスタムコンピレーション {id="custom-compilations"}

事前定義されたコンピレーションに加えて、独自のカスタムコンピレーションを作成できます。
これを行うには、新しいコンピレーションと `main` コンピレーションの間に [`associateWith`](https://kotlinlang.org/docs/gradle-configure-project.html#associate-compiler-tasks) 関係を設定します。Kotlin Gradle DSL を使用している場合は、カスタムコンピレーションに `by creating` を指定します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        compilations {
            val main by getting
            val integrationTest by creating {
                // main とそのクラスパスを依存関係としてインポートし、internal の可視性を確立
                associateWith(main)
                defaultSourceSet {
                    dependencies {
                        implementation(kotlin("test-junit"))
                        /* ... */
                    }
                }

                // このコンピレーションによって生成されたテストを実行するためのテストタスクを作成
                testRuns.create("integration") {
                    // テストタスクの設定
                    setExecutionSourceFrom(integrationTest)
                }
            }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.create('integrationTest') {
            def main = compilations.main
            // main とそのクラスパスを依存関係としてインポートし、internal の可視性を確立
            associateWith(main)
            defaultSourceSet {
                dependencies {
                    implementation kotlin('test-junit')
                    /* ... */
                }
            }

            // このコンピレーションによって生成されたテストを実行するためのテストタスクを作成
            testRuns.create('integration') {
                // テストタスクの設定
                setExecutionSourceFrom(compilations.integrationTest)
            }
        }
    }
}
```

</TabItem>
</Tabs>

コンピレーションを関連付ける（associate）ことで、main コンピレーションの出力を依存関係として追加し、コンピレーション間の `internal` 可視性を確立します。

詳細については、[カスタムコンピレーションの作成](multiplatform-configure-compilations.md#create-a-custom-compilation)を参照してください。

### コンピレーションパラメータ {id="compilation-parameters"}

コンピレーションには以下のパラメータがあります。

| **名前**                 | **説明**                                                                                                                                                                                                         | 
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `defaultSourceSet`       | コンピレーションのデフォルトソースセット。                                                                                                                                                                       |
| `kotlinSourceSets`       | コンピレーションに参加するソースセット。                                                                                                                                                                         |
| `allKotlinSourceSets`    | コンピレーションに参加するソースセットと、それらの `dependsOn()` による接続。                                                                                                                                    |
| `compilerOptions`        | コンピレーションに適用されるコンパイラオプション。利用可能なオプションのリストについては、[コンパイラオプション](https://kotlinlang.org/docs/gradle-compiler-options.html)を参照してください。             |
| `compileKotlinTask`      | Kotlin ソースをコンパイルするための Gradle タスク。                                                                                                                                                              |
| `compileKotlinTaskName`  | `compileKotlinTask` の名前。                                                                                                                                                                                     |
| `compileAllTaskName`     | コンピレーションのすべてのソースをコンパイルするための Gradle タスクの名前。                                                                                                                                     |
| `output`                 | コンピレーションの出力。                                                                                                                                                                                         |
| `compileDependencyFiles` | コンピレーションのコンパイル時依存ファイル（クラスパス）。すべての Kotlin/Native コンピレーションでは、標準ライブラリおよびプラットフォームの依存関係が自動的に含まれます。                                      |
| `runtimeDependencyFiles` | コンピレーションのランタイム依存ファイル（クラスパス）。                                                                                                                                                          |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        val main by compilations.getting {
            compileTaskProvider.configure {
                compilerOptions {
                    // 'main' コンピレーション用の Kotlin コンパイラオプションを設定:
                    jvmTarget.set(JvmTarget.JVM_1_8)
                }
            }
        
            compileKotlinTask // Kotlin タスク 'compileKotlinJvm' を取得
            output // main コンピレーションの出力を取得
        }
        
        compilations["test"].runtimeDependencyFiles // test ランタイムクラスパスを取得
    }

    // すべてのターゲットのすべてのコンピレーションを設定:
    compilerOptions {
        allWarningsAsErrors.set(true)
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.main {
            compileTaskProvider.configure {
                compilerOptions {
                    // 'main' コンピレーション用の Kotlin コンパイラオプションを設定:
                    jvmTarget = JvmTarget.JVM_1_8
                }
            }
        }

        compilations.main.compileKotlinTask // Kotlin タスク 'compileKotlinJvm' を取得
        compilations.main.output // main コンピレーションの出力を取得
        compilations.test.runtimeDependencyFiles // test ランタイムクラスパスを取得
    }

    // すべてのターゲットのすべてのコンピレーションを設定:
    compilerOptions {
        allWarningsAsErrors = true
    }
}
```

</TabItem>
</Tabs>

## コンパイラオプション {id="compiler-options"}

プロジェクトのコンパイラオプションは、次の3つの異なるレベルで設定できます。

* **エクステンションレベル**: `kotlin {}` ブロック内。
* **ターゲットレベル**: ターゲットブロック内。
* **コンピレーションユニットレベル**: 通常、特定のコンパイルタスク内。

![Kotlin コンパイラオプションのレベル](compiler-options-levels.svg){width=700}

上位レベルでの設定は、下位レベルのデフォルトとして機能します。

* エクステンションレベルで設定されたコンパイラオプションは、`commonMain`、`nativeMain`、`commonTest` などの共有ソースセットを含むターゲットレベルのオプションのデフォルトになります。
* ターゲットレベルで設定されたコンパイラオプションは、`compileKotlinJvm` や `compileTestKotlinJvm` タスクなどのコンピレーションユニット（タスク）レベルのオプションのデフォルトになります。

下位レベルで行われた設定は、上位レベルの同様の設定を上書きします。

* タスクレベルのコンパイラオプションは、ターゲットレベルまたはエクステンションレベルの同様の設定を上書きします。
* ターゲットレベルのコンパイラオプションは、エクステンションレベルの同様の設定を上書きします。

利用可能なコンパイラオプションのリストについては、[すべてのコンパイラオプション](https://kotlinlang.org/docs/gradle-compiler-options.html#all-compiler-options)を参照してください。

### エクステンションレベル {id="extension-level"}

プロジェクト内のすべてのターゲットに対してコンパイラオプションを設定するには、トップレベルの `compilerOptions {}` ブロックを使用します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    // すべてのターゲットのすべてのコンピレーションを設定
    compilerOptions {
        allWarningsAsErrors.set(true)
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    // すべてのターゲットのすべてのコンピレーションを設定:
    compilerOptions {
        allWarningsAsErrors = true
    }
}
```

</TabItem>
</Tabs>

### ターゲットレベル {id="target-level"}

プロジェクト内の特定のターゲットに対してコンパイラオプションを設定するには、ターゲットブロック内の `compilerOptions {}` ブロックを使用します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        // JVM ターゲットのすべてのコンピレーションを設定
        compilerOptions {
            allWarningsAsErrors.set(true)
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        // JVM ターゲットのすべてのコンピレーションを設定
        compilerOptions {
            allWarningsAsErrors = true
        }
    }
}
```

</TabItem>
</Tabs>

### コンピレーションユニットレベル {id="compilation-unit-level"}

特定のタスクに対してコンパイラオプションを設定するには、タスク内の `compilerOptions {}` ブロックを使用します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
task.named<KotlinJvmCompile>("compileKotlinJvm") {
    compilerOptions {
        allWarningsAsErrors.set(true)
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
task.named<KotlinJvmCompile>("compileKotlinJvm") {
    compilerOptions {
        allWarningsAsErrors = true
    }
}
```

</TabItem>
</Tabs>

特定のコンピレーションに対してコンパイラオプションを設定するには、コンピレーションのタスクプロバイダ内の `compilerOptions {}` ブロックを使用します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        compilations.named(KotlinCompilation.MAIN_COMPILATION_NAME) {
            compileTaskProvider.configure {
                // 'main' コンピレーションを設定:
                compilerOptions {
                    allWarningsAsErrors.set(true)
                }
            }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.named(KotlinCompilation.MAIN_COMPILATION_NAME) {
            compileTaskProvider.configure {
                // 'main' コンピレーションを設定:
                compilerOptions {
                    allWarningsAsErrors = true
                }
            }
        }
    }
}
```

</TabItem>
</Tabs>

### `kotlinOptions {}` から `compilerOptions {}` への移行 {collapsible="true" id="migrate-from-kotlinoptions-to-compileroptions"}

Kotlin 2.2.0 より前は、`kotlinOptions {}` ブロックを使用してコンパイラオプションを設定できました。Kotlin 2.2.0 で `kotlinOptions {}` ブロックが非推奨となったため、ビルドスクリプトでは代わりに `compilerOptions {}` ブロックを使用する必要があります。
詳細については、[`kotlinOptions{}` から `compilerOptions{}` への移行](https://kotlinlang.org/docs/gradle-compiler-options.html#migrate-from-kotlinoptions-to-compileroptions)を参照してください。

## 依存関係 {id="dependencies"}

ソースセット宣言の `dependencies {}` ブロックには、そのソースセットの依存関係が含まれます。

詳細については、[依存関係の設定](https://kotlinlang.org/docs/gradle-configure-project.html)を参照してください。

依存関係には4つのタイプがあります。

| **名前**         | **説明**                                                                                 | 
|------------------|------------------------------------------------------------------------------------------|
| `api`            | 現在のモジュールの API で使用される依存関係。                                            |
| `implementation` | モジュール内で使用されるが、モジュール外部には公開されない依存関係。                      |
| `compileOnly`    | 現在のモジュールのコンパイルにのみ使用される依存関係。                                   |
| `runtimeOnly`    | ランタイムで利用可能だが、どのモジュールのコンパイル中にも参照できない依存関係。         |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets {
        commonMain {
            dependencies {
                api("com.example:foo-metadata:1.0")
            }
        }
        jvmMain {
            dependencies {
                implementation("com.example:foo-jvm:1.0")
            }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets {
        commonMain {
            dependencies {
                api 'com.example:foo-metadata:1.0'
            }
        }
        jvmMain {
            dependencies {
                implementation 'com.example:foo-jvm:1.0'
            }
        }
    }
}
```

</TabItem>
</Tabs>

さらに、ソースセットは互いに依存して階層を形成することができます。
この場合、[`dependsOn()`](#source-set-parameters) 関係が使用されます。

### トップレベルでの依存関係の設定 {id="configure-dependencies-at-the-top-level"}
<primary-label ref="Experimental"/>

トップレベルの `dependencies {}` ブロックを使用して、共通の依存関係を設定できます。ここで宣言された依存関係は、`commonMain` または `commonTest` ソースセットに追加されたかのように動作します。

トップレベルの `dependencies {}` ブロックを使用するには、ブロックの前に `@OptIn(ExperimentalKotlinGradlePluginApi::class)` アノテーションを追加してオプトインします。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    @OptIn(ExperimentalKotlinGradlePluginApi::class)
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    dependencies {
        implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
    }
}
```

</TabItem>
</Tabs>

プラットフォーム固有の依存関係は、対応するターゲットの `sourceSets {}` ブロック内に追加してください。

この機能に関するフィードバックは、[YouTrack](https://youtrack.jetbrains.com/issue/KT-76446) で共有できます。

## 言語設定 {id="language-settings"}

ソースセット内の `languageSettings {}` ブロックは、プロジェクトの解析とコンパイルの特定の側面を定義します。`languageSettings {}` ブロックは、共有ソースセットに特有の設定を行う場合にのみ使用してください。その他のすべてのケースでは、`compilerOptions {}` ブロックを使用して、エクステンションまたはターゲットレベルで[コンパイラオプションを設定](#compiler-options)します。

以下の言語設定が利用可能です。

| **名前**                | **説明**                                                                                                                                       | 
|-------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| `languageVersion`       | 指定されたバージョンの Kotlin とのソース互換性を提供します。                                                                                   |
| `apiVersion`            | 指定されたバージョンの Kotlin バンドルライブラリからの宣言のみを使用できるようにします。                                                        |
| `enableLanguageFeature` | 指定された言語機能を有効にします。利用可能な値は、現在実験段階にあるか、ある時点で実験的機能として導入された言語機能に対応しています。       |
| `optIn`                 | 指定された[オプトインアノテーション](https://kotlinlang.org/docs/opt-in-requirements.html)を使用できるようにします。                          |
| `progressiveMode`       | [プログレッシブモード（progressive mode）](https://kotlinlang.org/docs/whatsnew13.html#progressive-mode)を有効にします。                      |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets.all {
        languageSettings.apply {
            languageVersion = "%languageVersion%" // 指定可能な値: '2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            apiVersion = "%apiVersion%" // 指定可能な値: '2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            enableLanguageFeature("InlineClasses") // 言語機能名
            optIn("kotlin.ExperimentalUnsignedTypes") // アノテーションの完全修飾名
            progressiveMode = true // デフォルトは false
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = '%languageVersion%' // 指定可能な値: '2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            apiVersion = '%apiVersion%' // 指定可能な値: '2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            enableLanguageFeature('InlineClasses') // 言語機能名
            optIn('kotlin.ExperimentalUnsignedTypes') // アノテーションの完全修飾名
            progressiveMode = true // デフォルトは false
        }
    }
}
```

</TabItem>
</Tabs>