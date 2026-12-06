[//]: # (title: コンパイルの設定)

Kotlinマルチプラットフォームプロジェクトでは、アーティファクトを生成するためにコンパイル（compilation）を使用します。各ターゲットには、例えば本番用やテスト用など、1つ以上のコンパイルを設定できます。

各ターゲットのデフォルトのコンパイルには、以下が含まれます。

* JVM、JS、およびNativeターゲット向けの `main` および `test` コンパイル。
* Androidターゲット向けの、[Androidビルドバリアント](https://developer.android.com/build/build-variants)ごとの[コンパイル](#compilation-for-android)。

![Compilations](compilations.svg)

本番コードやユニットテスト以外（例えば統合テストやパフォーマンステストなど）をコンパイルする必要がある場合は、[カスタムコンパイルを作成](#create-a-custom-compilation)できます。

アーティファクトの生成方法は、以下で設定できます。

* プロジェクト内の[すべてのコンパイル](#configure-all-compilations)を一括で設定。
* 1つのターゲットが複数のコンパイルを持つことができるため、[特定のターゲット向けのコンパイル](#configure-compilations-for-one-target)を設定。
* [特定のコンパイル](#configure-one-compilation)を設定。

すべてまたは特定のターゲットで利用可能な[コンパイルパラメータのリスト](multiplatform-dsl-reference.md#compilation-parameters)および[コンパイラオプション](https://kotlinlang.org/docs/gradle-compiler-options.html)を参照してください。

## すべてのコンパイルを設定する {id="configure-all-compilations"}

この例では、すべてのターゲットで共通のコンパイラオプションを設定します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    compilerOptions {
        allWarningsAsErrors.set(true)
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    compilerOptions {
        allWarningsAsErrors = true
    }
}
```

</TabItem>
</Tabs>

## 1つのターゲット向けのコンパイルを設定する {id="configure-compilations-for-one-target"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        compilerOptions {
            jvmTarget.set(JvmTarget.JVM_1_8)
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilerOptions {
            jvmTarget = JvmTarget.JVM_1_8
        }
    }
}
```

</TabItem>
</Tabs>

## 単一のコンパイルを設定する {id="configure-one-compilation"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        val main by compilations.getting {
            compileTaskProvider.configure {
                compilerOptions {
                    jvmTarget.set(JvmTarget.JVM_1_8)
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
        compilations.main {
            compileTaskProvider.configure {
                compilerOptions {
                    jvmTarget = JvmTarget.JVM_1_8
                }
            }
        }
    }
}
```

</TabItem>
</Tabs>

## カスタムコンパイルを作成する {id="create-a-custom-compilation"}

本番コードやユニットテスト以外（例えば統合テストやパフォーマンステストなど）をコンパイルする必要がある場合は、カスタムコンパイルを作成します。

カスタムコンパイルの場合、すべての依存関係を手動で設定する必要があります。カスタムコンパイルのデフォルトソースセットは、`commonMain` および `commonTest` ソースセットには依存しません。
 
例えば、`jvm` ターゲットの統合テスト用のカスタムコンパイルを作成するには、`integrationTest` と `main` コンパイルの間に [`associateWith`](https://kotlinlang.org/docs/gradle-configure-project.html#associate-compiler-tasks) 関係を設定します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        compilations {
            val main by getting
            val integrationTest by creating {
                // mainとそのクラスパスを依存関係としてインポートし、internalの可視性を確立する
                associateWith(main)
                defaultSourceSet {
                    dependencies {
                        implementation(kotlin("test-junit"))
                        /* ... */
                    }
                }
            }

            // このコンパイルによって生成されたテストを実行するためのテストタスクを作成する:
            testRuns.create("integration") {
                // テストタスクを設定する
                setExecutionSourceFrom(integrationTest)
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
            // mainとそのクラスパスを依存関係としてインポートし、internalの可視性を確立する
            associateWith(main)
            defaultSourceSet {
                dependencies {
                    implementation kotlin('test-junit')
                    /* ... */
                }
            }
        }

        // このコンパイルによって生成されたテストを実行するためのテストタスクを作成する
        testRuns.create('integration') {
            // テストタスクを設定する
            setExecutionSourceFrom(compilations.integrationTest)
        }
    }
}
```

</TabItem>
</Tabs>

コンパイルを関連付ける（associate）ことで、メインコンパイルの出力を依存関係として追加し、コンパイル間で `internal` の可視性を確立します。

カスタムコンパイルは、他のケースでも必要になります。例えば、最終的なアーティファクトで異なるJVMバージョンのコンパイルを組み合わせたい場合や、Gradleで既にソースセットを設定していてマルチプラットフォームプロジェクトへ移行したい場合などです。

> [`android`](#compilation-for-android) 用のカスタムコンパイルを作成するには、[Android Gradleプラグイン](https://developer.android.com/build/build-variants)を使用してビルドバリアントを設定してください。
> 
{style="tip"}

## JVM向けのコンパイル {id="compilation-for-jvm"}

マルチプラットフォームプロジェクトで `jvm` ターゲットを宣言すると、Kotlin Multiplatform Gradleプラグインは自動的にJavaソースセットを作成し、JVMターゲットのコンパイルにそれらを含めます。

共通ソースセットにはJavaリソースを含めることができないため、マルチプラットフォームプロジェクトの対応する子ディレクトリに配置する必要があります。例えば:

![Java source files](java-source-paths.png){width=200}

現在、Kotlin Multiplatform GradleプラグインはJavaプラグインによって構成される一部のタスクを置き換えます。

* JARタスク: 標準の `jar` の代わりに、アーティファクトの名前に基づくターゲット固有のタスクを使用します。例えば、`jvm()` ターゲット宣言では `jvmJar`、`jvm("desktop")` では `desktopJar` になります。
* テストタスク: 標準の `test` の代わりに、アーティファクトの名前に基づくターゲット固有のタスク（例: `jvmTest`）を使用します。
* リソース処理: `*ProcessResources` タスクの代わりに、対応するコンパイルタスクによってリソースが処理されます。

これらのタスクはターゲットが宣言されたときに自動的に作成されます。ただし、必要に応じて手動でJARタスクを定義し、設定することもできます。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
// 共有モジュールの `build.gradle.kts` ファイル
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}

kotlin {
    // JVMターゲットを指定
    jvm {
        // JAR生成用のタスクを追加
        tasks.named<Jar>(artifactsTaskName).configure {
            // タスクを設定
        }
    }

    sourceSets {
        jvmMain {
            dependencies {
                // JVM固有の依存関係を追加
            }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
// 共有モジュールの `build.gradle` ファイル
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}

kotlin {
    // JVMターゲットを指定
    jvm {
        // JAR生成用のタスクを追加
        tasks.named<Jar>(artifactsTaskName).configure {
            // タスクを設定
        }
    }

    sourceSets {
        jvmMain {
            dependencies {
                // JVM固有の依存関係を追加
            }
        }
    }
}
```

</TabItem>
</Tabs>

このターゲットはKotlin Multiplatform Gradleプラグインによって公開され、Javaプラグイン固有のステップは必要ありません。

## ネイティブ言語との相互運用性の設定 {id="configure-interop-with-native-languages"}

Kotlinは[ネイティブ言語との相互運用性](https://kotlinlang.org/docs/native-overview.html)と、特定のコンパイル向けにこれを設定するためのDSLを提供しています。

| ネイティブ言語 | サポートされているプラットフォーム | 備考 |
|-----------------------|---------------------------------------------|---------------------------------------------------------------------------|
| C | すべてのプラットフォーム | |
| Objective-C | Appleプラットフォーム (macOS, iOS, watchOS, tvOS) | |
| Objective-C経由のSwift | Appleプラットフォーム (macOS, iOS, watchOS, tvOS) | Kotlinは `@objc` 属性でマークされたSwift宣言のみを使用できます。 |

コンパイルは複数のネイティブライブラリと相互運用できます。[定義ファイル](https://kotlinlang.org/docs/native-definition-file.html)またはビルドファイルの [`cinterops` ブロック](multiplatform-dsl-reference.md#cinterops)で利用可能なプロパティを使用して、相互運用性を設定します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    linuxX64 { // 必要なターゲットに置き換えてください。
        compilations.getByName("main") {
            val myInterop by cinterops.creating {
                // ネイティブAPIを記述するdefファイル。
                // デフォルトのパスは src/nativeInterop/cinterop/<interop-name>.def
                definitionFile.set(project.file("def-file.def"))
                
                // 生成されたKotlin APIを配置するパッケージ。
                packageName("org.sample")
                
                // cinteropツールによってコンパイラに渡されるオプション。
                compilerOpts("-Ipath/to/headers")
              
                // ヘッダーを検索するディレクトリ。
                includeDirs.apply {
                    // ヘッダー検索用のディレクトリ（-I<path> コンパイラオプションと同等）。
                    allHeaders("path1", "path2")
                    
                    // 'headerFilter' defファイルオプションにリストされているヘッダーを検索するための追加ディレクトリ。
                    // -headerFilterAdditionalSearchPrefix コマンドラインオプションと同等。
                    headerFilterOnly("path1", "path2")
                }
                // includeDirs.allHeaders のショートカット。
                includeDirs("include/directory", "another/directory")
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
    linuxX64 { // 必要なターゲットに置き換えてください。
        compilations.main {
            cinterops {
                myInterop {
                    // ネイティブAPIを記述するdefファイル。
                    // デフォルトのパスは src/nativeInterop/cinterop/<interop-name>.def
                    definitionFile = project.file("def-file.def")
                    
                    // 生成されたKotlin APIを配置するパッケージ。
                    packageName 'org.sample'
                    
                    // cinteropツールによってコンパイラに渡されるオプション。
                    compilerOpts '-Ipath/to/headers'
                    
                    // ヘッダー検索用のディレクトリ（-I<path> コンパイラオプションと同等）。
                    includeDirs.allHeaders("path1", "path2")
                    
                    // 'headerFilter' defファイルオプションにリストされているヘッダーを検索するための追加ディレクトリ。
                    // -headerFilterAdditionalSearchPrefix コマンドラインオプションと同等。
                    includeDirs.headerFilterOnly("path1", "path2")
                    
                    // includeDirs.allHeaders のショートカット。
                    includeDirs("include/directory", "another/directory")
                }
                
                anotherInterop { /* ... */ }
            }
        }
    }
}
```

</TabItem>
</Tabs>

## Android向けのコンパイル {id="compilation-for-android"}
 
Androidターゲット用にデフォルトで作成されるコンパイルは、[Androidビルドバリアント](https://developer.android.com/build/build-variants)に紐付けられています。各ビルドバリアントに対して、同じ名前でKotlinコンパイルが作成されます。

次に、各バリアント向けにコンパイルされる各[Androidソースセット](https://developer.android.com/build/build-variants#sourcesets)に対して、そのソースセット名の先頭にターゲット名を付加したKotlinソースセットが作成されます。例えば、Androidソースセット `debug` と `android` という名前のKotlinターゲットに対しては、`androidDebug` というKotlinソースセットが作成されます。これらのKotlinソースセットは、対応するバリアントのコンパイルに追加されます。

デフォルトのソースセット `commonMain` は、各本番用（アプリケーションまたはライブラリ）バリアントのコンパイルに追加されます。同様に、`commonTest` ソースセットはユニットテストおよびインストゥルメンテッドテストのバリアントのコンパイルに追加されます。

[`kapt`](https://kotlinlang.org/docs/kapt.html) を使用したアノテーション処理もサポートされていますが、現在の制限により、`kapt` の依存関係を設定する前にAndroidターゲットが作成されている必要があります。また、この設定はKotlinソースセットの依存関係内ではなく、トップレベルの `dependencies {}` ブロック内で行う必要があります。

```kotlin
kotlin {
    android { /* ... */ }
}

dependencies {
    kapt("com.my.annotation:processor:1.0.0")
}
```

## ソースセット階層のコンパイル {id="compilation-of-the-source-set-hierarchy"}

Kotlinは、`dependsOn` 関係を使用して[ソースセット階層](multiplatform-share-on-platforms.md#share-code-on-similar-platforms)を構築できます。

![Source set hierarchy](jvm-js-main.svg)

ソースセット `jvmMain` がソースセット `commonMain` に依存している場合、以下のようになります。

* `jvmMain` が特定のターゲット向けにコンパイルされる際は常に、`commonMain` もそのコンパイルに参加し、JVMクラスファイルなどの同じターゲットバイナリ形式にコンパイルされます。
* `jvmMain` のソースコードは、internal宣言を含む `commonMain` の宣言を参照でき、`implementation` 依存関係として指定されたものも含めて `commonMain` の[依存関係](multiplatform-add-dependencies.md)も参照できます。
* `jvmMain` は、`commonMain` の[期待される宣言（expected declarations）](multiplatform-expect-actual.md)に対するプラットフォーム固有の実装を含むことができます。
* `commonMain` のリソースは、常に `jvmMain` のリソースと一緒に処理およびコピーされます。
* `jvmMain` と `commonMain` の[言語設定](multiplatform-dsl-reference.md#language-settings)は一貫している必要があります。

言語設定の一貫性は、以下の方法でチェックされます。
* `jvmMain` は、`commonMain` 以上の `languageVersion` を設定する必要があります。
* `jvmMain` は、`commonMain` が有効にしているすべての不安定な言語機能を有効にする必要があります（バグ修正機能にはそのような要件はありません）。
* `jvmMain` は、`commonMain` が使用しているすべての実験的アノテーションを使用する必要があります。
* `apiVersion`、バグ修正言語機能、および `progressiveMode` は任意に設定できます。

## GradleでのIsolated Projects機能の設定 {id="configure-isolated-projects-feature-in-gradle"}

> この機能は[試験的（Experimental）](supported-platforms.md#general-kotlin-stability-levels)であり、現在Gradleではプレアルファ状態です。Gradleバージョン8.10以上でのみ、評価目的でのみ使用してください。この機能は予告なく廃止または変更される可能性があります。[YouTrack](https://youtrack.jetbrains.com/issue/KT-57279/Support-Gradle-Project-Isolation-Feature-for-Kotlin-Multiplatform) でのフィードバックをお待ちしています。オプトインが必要です（詳細は後述）。
> 
{style="warning"}

Gradleは、個々のプロジェクトを相互に「分離（アイソレート）」することでビルドパフォーマンスを向上させる [Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 機能を提供しています。この機能はプロジェクト間でビルドスクリプトとプラグインを分離し、それらを安全に並列実行できるようにします。

この機能を有効にするには、Gradleの手順に従って[システムプロパティを設定](https://docs.gradle.org/current/userguide/isolated_projects.html#how_do_i_use_it)してください。

Isolated Projects機能の詳細については、[Gradleのドキュメント](https://docs.gradle.org/current/userguide/isolated_projects.html)を参照してください。