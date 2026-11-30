[//]: # (title: KSP入門)
<web-summary>Kotlin Symbol Processing（KSP）に基づくアノテーションプロセッサをプロジェクトに追加するか、KSP APIを使用して独自のプロセッサを作成します。</web-summary>

このガイドでは、以下の内容について学びます。

* KSPベースのアノテーションプロセッサをプロジェクトに追加する方法
* KSP APIを使用して独自のプロセッサを作成する方法
* プロセッサによって生成されたコードの確認場所

## KSPベースのプロセッサをプロジェクトに追加する {id="add-a-ksp-based-processor-to-your-project"}

プロジェクトで外部プロセッサを使用するには、`build.gradle(.kts)` ファイルの [`plugins {}` ブロック](https://docs.gradle.org/current/userguide/plugins.html#sec:plugins_block) にKSPを追加します。プロセッサが特定のモジュールでのみ必要な場合は、代わりにそのモジュールの `build.gradle(.kts)` ファイルに追加してください。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts

plugins {
    kotlin("jvm") version "%kotlinVersion%"
    id("com.google.devtools.ksp") version "%kspVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle

plugins {
    id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
    id 'com.google.devtools.ksp' version '%kspVersion%'
}
```

</tab>
</tabs>

> KSPの最新バージョンを確認するには、GitHubの [Releases](https://github.com/google/ksp/releases) を参照してください。
>
{style="tip"}

トップレベルの `dependencies {}` ブロックに、使用するプロセッサを追加します。この例では [Moshi](https://github.com/square/moshi?tab=readme-ov-file#codegen) を使用していますが、他のプロセッサでも手順は同様です。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts

dependencies {
    ksp("com.squareup.moshi:moshi-kotlin-codegen:1.15.2")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle

dependencies {
    ksp 'com.squareup.moshi:moshi-kotlin-codegen:1.15.2'
}
```

</tab>
</tabs>

`ksp(...)` 設定は、プロセッサをアプリケーションのソースコードにのみ適用します。テストのソースコードを処理する場合は、`kspTest(...)` 設定を使用してプロセッサを追加してください。

> `ksp(...)` 設定はシングルプラットフォームプロジェクトでのみ利用可能です。
> Kotlin Multiplatformの個別のターゲットおよびコンピレーション向けにプロセッサを設定する方法については、[Kotlin MultiplatformでのKSP](ksp-multiplatform.md) を参照してください。
>
{style="note"}

## 独自のプロセッサを作成する {id="create-your-own-processor"}

以下のセクションでは、`helloWorld()` 関数を生成するシンプルなシンボルプロセッサの作成方法について説明します。実用的なものではありませんが、独自のプロセッサやアノテーションを作成する基本を理解するのに役立ちます。

### プロジェクトにKSPを追加する {id="add-ksp-to-the-project"}

新しいKotlinプロジェクトを作成し、KSPプラグインを追加します。

1. IntelliJ IDEAで、**File | New | Project** を選択します。
2. 左側のリストで **Kotlin** を選択します。
3. ビルドシステムとして **Gradle** を選択し、**Create** をクリックします。

    ![新規プロジェクトの作成](ksp-new-project.png){width=700}

4. `build.gradle(.kts)` ファイルにKSPプラグインを追加します。

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // build.gradle.kts

    plugins {
        kotlin("jvm") version "%kotlinVersion%"
        id("com.google.devtools.ksp") version "%kspVersion%" apply false
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
        id 'com.google.devtools.ksp' version '%kspVersion%' apply false
    }
    ```

    </tab>
    </tabs>

### アノテーションを作成する {id="create-an-annotation"}

プロジェクトのルートに新しいモジュールを作成し、アノテーションを宣言します。

1. **File | New | Module** を選択します。
2. 左側のリストで **Kotlin** を選択します。
3. 次のフィールドを指定して **Create** をクリックします。

    * **Name**: annotations
    * **Build system**: Gradle

    ![新規モジュールの作成](ksp-new-module.png){width=700}

4. モジュール内に `HelloWorldAnnotation.kt` ファイルを作成し、`HelloWorldAnnotation` を宣言します。

    ```kotlin
    // annotations/src/main/kotlin/com/example/annotations/HelloWorldAnnotation.kt

    package com.example.annotations

    annotation class HelloWorldAnnotation
    ```

### プロセッサを作成して登録する {id="create-and-register-a-processor"}

1. プロジェクトのルートに `processor` モジュールを作成します。
2. モジュールの `build.gradle(.kts)` ファイルに、KSP APIと宣言したアノテーションを依存関係として追加します。

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // processor/build.gradle.kts

    plugins {
        kotlin("jvm")
    }

    dependencies {
        implementation(project(":annotations"))
        implementation("com.google.devtools.ksp:symbol-processing-api:%kspVersion%")
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // processor/build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm'
    }

    dependencies {
        implementation project(':annotations')
        implementation 'com.google.devtools.ksp:symbol-processing-api:%kspVersion%'
    }
    ```

    </tab>
    </tabs>

3. プロセッサモジュール内に新しく `HelloWorldProcessor.kt` ファイルを作成し、以下のコードを追加します。

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessor.kt

    class HelloWorldProcessor(val codeGenerator: CodeGenerator, val greeting: String) : SymbolProcessor {
        // 1️⃣ process() 関数
        override fun process(resolver: Resolver): List<KSAnnotated> {
            resolver
                .getSymbolsWithAnnotation("com.example.annotations.HelloWorldAnnotation")
                .filter { it.validate() }
                .filterIsInstance<KSFunctionDeclaration>()
                .forEach { it.accept(HelloWorldVisitor(), Unit) }

            return emptyList()
        }

        // 2️⃣ Visitor
        inner class HelloWorldVisitor : KSVisitorVoid() {
            override fun visitFunctionDeclaration(function: KSFunctionDeclaration, data: Unit) {
                createNewFileFrom(function).use { file ->
                    file.write(
                        """
                            fun helloWorld() {
                                println("$greeting from function generated by KSP")
                            }
                        """.trimIndent()
                    )
                }
            }
        }

        // 3️⃣ createNewFileFrom() 関数
        private fun createNewFileFrom(function: KSFunctionDeclaration): OutputStream {
            return codeGenerator.createNewFile(
                dependencies = createDependencyOn(function),
                packageName = "",
                fileName = "GeneratedHelloWorld"
            )
        }

        // 3️⃣ createDependencyOn() 関数
        private fun createDependencyOn(function: KSFunctionDeclaration): Dependencies {
            return Dependencies(aggregating = false, function.containingFile!!)
        }
    }

    // OutputStreamに文字列を書き込む
    fun OutputStream.write(string: String) {
        this.write(string.toByteArray())
    }
    ```

    IDEが提案するインポートを追加します。`Resolver` と `Dependencies` は必ず `com.google.devtools.ksp.processing` パッケージからインポートしてください。または、以下の行を `HelloWorldProcessor.kt` の先頭にコピーしてください。

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessor.kt

    import com.google.devtools.ksp.processing.CodeGenerator
    import com.google.devtools.ksp.processing.Dependencies
    import com.google.devtools.ksp.processing.Resolver
    import com.google.devtools.ksp.processing.SymbolProcessor
    import com.google.devtools.ksp.symbol.KSAnnotated
    import com.google.devtools.ksp.symbol.KSFunctionDeclaration
    import com.google.devtools.ksp.symbol.KSVisitorVoid
    import com.google.devtools.ksp.validate
    import java.io.OutputStream
    ```
    {collapsible="true" collapsed-title="インポート文"}

    コードの内容を確認してみましょう。

    * 1️⃣ `process()` 関数には、プロセッサのメインロジックが含まれています。`HelloWorldAnnotation` でアノテーションされたシンボルを検索し、無効なものをスキップして、各関数宣言を `HelloWorldVisitor` で走査（visit）します。

      `process()` 関数は、後続のラウンドで処理するための未処理シンボルのリストを返します。この例では、安全に `emptyList()` を返しています。詳細については、[マルチラウンド処理](ksp-multi-round.md) を参照してください。

    * 2️⃣ プロセッサは Visitor を使用してシンボルを走査し、宣言を検査します。`HelloWorldProcessor` クラス内では、`HelloWorldVisitor` クラスが Visitor にあたります。`HelloWorldAnnotation` は関数にのみ使用されるため、Visitor は `visitFunctionDeclaration()` のみをオーバーライドしています。生成される `helloWorld()` 関数は、プロセッサがプロバイダから受け取った `greeting` を出力します。

      > `KSVisitorVoid` は、オーバーライドしてカスタマイズできる、KSPが提供する Visitor クラスの1つです。
      > [`KSVisitor<D, R>` インターフェース](https://github.com/google/ksp/blob/main/api/src/main/kotlin/com/google/devtools/ksp/symbol/KSVisitor.kt) を実装して独自の Visitor を作成することもできます。
      >
      {style="tip"}

    * 3️⃣ `createNewFileFrom()` は、プロセッサが生成コードを書き込むファイルを作成します。`createDependencyOn()` は、出力ファイルをアノテーションが使用されているソースファイルに依存させます。

      > KSPがファイルをどのように作成・管理するかについての詳細は、[`CodeGenerator` インターフェース](https://github.com/google/ksp/blob/main/api/src/main/kotlin/com/google/devtools/ksp/processing/CodeGenerator.kt) のソースコードを参照してください。
      >
      {style="tip"}

4. `HelloWorldProcessorProvider.kt` ファイルを作成します。その中で、`SymbolProcessorProvider` インターフェースを実装した `HelloWorldProcessorProvider` クラスを宣言します。

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessorProvider.kt

    import com.google.devtools.ksp.processing.SymbolProcessor
    import com.google.devtools.ksp.processing.SymbolProcessorEnvironment
    import com.google.devtools.ksp.processing.SymbolProcessorProvider

    class HelloWorldProcessorProvider : SymbolProcessorProvider {
        override fun create(environment: SymbolProcessorEnvironment): SymbolProcessor {
            // greeting オプションが設定されていない場合は "Hello world" にフォールバック
            val greeting = environment.options["greeting"] ?: "Hello world"
            return HelloWorldProcessor(environment.codeGenerator, greeting)
        }
    }
    ```

    このプロバイダは、`SymbolProcessorEnvironment.options` から `greeting` プロセッサオプションを読み取り、プロセッサに渡します。これにより、プロセッサのコードを変更することなく、プロセッサの利用者が挨拶のメッセージを変更できるようになります。詳細については、[プロセッサにオプションを渡す](#pass-options-to-processors) を参照してください。

5. プロセッサプロバイダを登録します。`resources/META-INF/services` ディレクトリに `com.google.devtools.ksp.processing.SymbolProcessorProvider` ファイルを作成し、プロバイダの完全修飾名を追加します。

    ```text
    # processor/src/main/resources/META-INF/services/com.google.devtools.ksp.processing.SymbolProcessorProvider

    HelloWorldProcessorProvider
    ```

### プロセッサを使用する {id="use-your-processor"}

これでプロセッサをテストする準備が整いました。以下の手順に従ってクライアントモジュールを作成し、アノテーションが付与された要素に基づいてプロセッサにコードを生成させます。

1. プロジェクトのルートに `app` という名前のモジュールを作成します。
2. モジュールの `build.gradle(.kts)` ファイルで次を行います。

    * `plugins {}` ブロックにKSPプラグインを追加します。
    * `dependencies {}` ブロックに作成したプロセッサとアノテーションを追加します。

    例：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // app/build.gradle.kts

    plugins {
        kotlin("jvm")
        id("com.google.devtools.ksp")
    }

    dependencies {
        implementation(project(":annotations"))
        ksp(project(":processor"))
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // app/build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm'
        id 'com.google.devtools.ksp'
    }

    dependencies {
        implementation project(':annotations')
        ksp project(':processor')
    }
    ```

    </tab>
    </tabs>

3. プロジェクトレベルの `settings.gradle(.kts)` ファイルで、すべてのサブモジュールが含まれていることを確認します。

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // settings.gradle.kts

    include("annotations")
    include("app")
    include("processor")
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // settings.gradle

    include 'annotations'
    include 'app'
    include 'processor'
    ```

    </tab>
    </tabs>

4. `app` モジュール内に `Main.kt` ファイルを作成し、以下のコードを追加します。

    ```kotlin
    // app/src/main/kotlin/Main.kt

    import com.example.annotations.HelloWorldAnnotation

    @HelloWorldAnnotation
    fun main() {
        helloWorld()
    }
    ```

    > `main()` 関数は、まだ存在しない `helloWorld()` を呼び出しています。IDEは `helloWorld()` を未解決の参照（unresolved reference）としてハイライト表示しますが、これは想定通りの挙動です。プロセッサはビルド中に `helloWorld()` 関数を生成します。
    >
    {style="note"}

5. プログラムを実行します。コンソールに `helloWorld()` 関数の出力が表示されます。

    ```text
    Hello world from function generated by KSP
    ```

    プロセッサは `GeneratedHelloWorld.kt` ファイル内にコードを生成します。

    ```text
    app/build/generated/ksp/main/kotlin/GeneratedHelloWorld.kt
    ```

### プロジェクト構造の確認 {id="explore-the-project-structure"}

プロジェクトの最終的なファイル構造は以下のようになります（その他のファイルやディレクトリが存在する場合もあります）。

```text
.
├── app
│   ├── build.gradle.kts
│   └── src
│       └── main
│           └── kotlin
│               └── Main.kt
├── annotations
│   ├── build.gradle.kts
│   └── src
│       └── main
│           └── kotlin
│               └── com
│                   └── example
│                       └── annotations
│                           └── HelloWorldAnnotation.kt
├── processor
│   ├── build.gradle.kts
│   └── src
│       └── main
│           ├── kotlin
│           │   ├── HelloWorldProcessor.kt
│           │   └── HelloWorldProcessorProvider.kt
│           └── resources/META-INF/services
│               └── com.google.devtools.ksp.processing.SymbolProcessorProvider
├── build.gradle.kts
└── settings.gradle.kts
```
{collapsible="true" collapsed-title="プロジェクト構造"}

## プロセッサにオプションを渡す {id="pass-options-to-processors"}

プロセッサによっては、コード生成の方法を変更するためのオプションを受け付けるものがあります。プロセッサにオプションを渡すには、そのプロセッサを使用するモジュールの `build.gradle(.kts)` ファイルに `ksp {}` ブロックを追加し、各オプションに対して `arg()` を呼び出します。KSPは、モジュール内のすべてのプロセッサに同じオプションを渡します。

[独自のプロセッサを作成する](#create-your-own-processor) セクションのプロセッサは、`greeting` オプションを受け付けます。挨拶のメッセージを変更するには次のようにします。

1. `app` モジュールの `build.gradle(.kts)` ファイルに `ksp {}` ブロックを追加し、`greeting` オプションを設定します。

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // app/build.gradle.kts

    ksp {
        arg("greeting", "Hi")
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // app/build.gradle

    ksp {
        arg('greeting', 'Hi')
    }
    ```

    </tab>
    </tabs>

2. プログラムを再実行します。出力に新しい挨拶が表示されます。

    ```text
    Hi from function generated by KSP
    ```

## 次のステップ {id="what-s-next"}

* KSPリポジトリで [このサンプルの完全なコード](https://github.com/google/ksp/tree/main/examples/hello-world) を確認してください。
* [KSPリポジトリ](https://github.com/google/ksp/tree/main/examples) で、より複雑なサンプルを確認してください。
* [KSPがコードをどのように表現するか](ksp-kotlin-model.md) について学んでください。
* [KSPをサポートしているライブラリ](ksp-overview.md#supported-libraries) のリストを参照してください。