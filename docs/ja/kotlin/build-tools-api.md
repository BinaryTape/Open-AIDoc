[//]: # (title: ビルドツールAPI)

<primary-label ref="beta"/>

<tldr>BTAはKotlin/JVM、Kotlin/JS、Kotlin/Wasmをサポートしています。<p/>現在、Kotlin/Nativeはサポートしていません。</tldr>

Kotlinには、ビルドシステムとKotlinコンパイラの統合を簡素化するBuild tools API（BTA）が用意されています。

ビルドシステムに完全なKotlinサポート（インクリメンタルコンパイル、Kotlinコンパイラプラグイン、デーモン、Kotlin Multiplatformなど）を追加するには、多大な労力が必要です。BTAは、ビルドシステムとKotlinコンパイラエコシステムの間に統一されたAPIを提供することで、この複雑さを軽減することを目指しています。

BTAは、ビルドシステムが実装できる単一のエントリポイントを定義します。これにより、コンパイラ内部の詳細に深く統合する必要がなくなります。

安定性レベルはターゲットごとに異なります。BTAはKotlin/JVMではベータ（Beta）、Kotlin/JSおよびKotlin/Wasmではアルファ（Alpha）です。詳細については、[](components-stability.md#build-tools-api-bta) を参照してください。BTAを使用するには、`@OptIn(ExperimentalBuildToolsApi::class)` によるオプトインが必要です。

> プロポーザルに関心がある場合やフィードバックを共有したい場合は、[KEEP](https://github.com/Kotlin/KEEP/blob/build-tools-api/proposals/extensions/build-tools-api.md) をご覧ください。
> 実装の進捗状況は [YouTrack](https://youtrack.jetbrains.com/issue/KT-76255) で確認できます。
> 
{style="note"}

## Gradleとの統合 {id="integration-with-gradle"}

Kotlin Gradleプラグイン（KGP）は、以下のコンパイル時にデフォルトでBTAを使用します。

* Kotlin/JVM
* Kotlin/JS
* Kotlinメタデータ
* Kotlin/Wasm

> KGPの使用体験に関するフィードバックを [YouTrack](https://youtrack.jetbrains.com/issue/KT-56574) でお待ちしています。
> 
{style="note"}

### 異なるコンパイラバージョンの設定 {id="configure-different-compiler-versions"}

BTAを使用すると、KGPが使用するバージョンとは異なるKotlinコンパイラバージョンを使用できるようになりました。これは、以下のような場合に役立ちます。

* 新しいKotlinの機能を試したいが、ビルドスクリプトをまだ更新していない場合。
* プラグインの最新の修正が必要だが、今のところは古いコンパイラバージョンにとどまりたい場合。

#### 互換性のあるKotlinコンパイラとKGPのバージョン {id="compatible-kotlin-compiler-and-kgp-versions"}

BTAは以下をサポートしています。

* 過去3つのKotlinリリースライン
* 先行する1つのKotlinリリースライン

例えば、KGP 2.4.0でサポートされているKotlinリリースラインは以下のとおりです。

* 2.1.x
* 2.2.x
* 2.3.x
* 2.4.x
* 2.5.x

#### Kotlinコンパイラバージョンの設定 {id="configure-the-kotlin-compiler-version"}

<tabs group="kotlin-projects">
<tab title="Kotlin/JVM" group-key="kotlin-jvm">

Kotlin/JVMプロジェクトの場合は、`build.gradle.kts` で `compilerVersion` プロパティを設定します。

```kotlin
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins {
    kotlin("jvm") version "2.5.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

kotlin {
    jvmToolchain(17)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set("2.4.21") // 2.5.0とは異なるバージョン
}
```

</tab>
<tab title="Kotlin/JSおよびKotlin/Wasm" group-key="kotlin-js-wasm">

Kotlin/JSまたはKotlin/Wasmターゲットを持つプロジェクトの場合は、`build.gradle.kts` で `compilerVersion` および [`coreLibrariesVersion`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl/-kotlin-top-level-extension-config/core-libraries-version.html) プロパティを同じバージョンに設定します。この例にはKotlin/JSターゲットしかありませんが、同じ設定がKotlin/Wasmターゲットにも適用されます。

```kotlin
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins {
    kotlin("multiplatform") version "2.5.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

// コンパイラとコアライブラリを同じバージョンに保つ
val kotlinCompilerVersion = "2.4.21"

kotlin {
    js {
        browser()
    }

    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set(kotlinCompilerVersion) // 2.5.0とは異なる
                                               // バージョン

    // kotlin-stdlibとkotlin()で宣言された依存関係を揃える
    coreLibrariesVersion = kotlinCompilerVersion

    sourceSets {
        commonTest.dependencies {
            // coreLibrariesVersionはkotlin("test")のバージョンを設定する
            implementation(kotlin("test"))
        }
    }
}
```

> `coreLibrariesVersion` プロパティは、バージョンカタログなどで明示的に宣言されたバージョンを持つ依存関係を上書きしません。これらの依存関係は `compilerVersion` と同じバージョンに設定してください。
>
{style="note"}

</tab>
</tabs>

#### 制限事項 {id="limitations"}

異なるコンパイラバージョンをコンパイラプラグインと一緒に使用すると、Kotlinコンパイラの例外が発生する場合があります。それらのバージョンを個別に揃える必要があるかもしれません。次の例では、名前が `kotlinCompilerPluginClasspath` で始まるコンフィグレーション内のすべての `org.jetbrains.kotlin` 依存関係が `compilerVersion` と同じバージョンを使用するように設定しています。

```kotlin
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins {
    kotlin("jvm") version "2.4.20"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

kotlin {
    jvmToolchain(17)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set("2.3.21") // 2.4.20とは異なる
                                  // バージョン
}

@OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
configurations
    .matching { it.name.startsWith("kotlinCompilerPluginClasspath") }
    .configureEach {
        resolutionStrategy.eachDependency {
            // 各依存関係をKotlinコンパイラのバージョンに揃える
            if (requested.group == "org.jetbrains.kotlin") {
                useVersion(kotlin.compilerVersion.get())
            }
        }
    }
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="例"}

Kotlinチームは、将来のKotlinリリースでこの問題に対処する予定です。

### 「in-process」戦略によるインクリメンタルコンパイルの有効化 {id="enable-incremental-compilation-with-in-process-strategy"}

KGPは3つの[コンパイラ実行戦略](compiler-execution-strategy.md)をサポートしています。通常、「in-process」戦略（Gradleデーモン内でコンパイラを実行する戦略）はインクリメンタルコンパイルをサポートしていません。

BTAにより、「in-process」戦略でもインクリメンタルコンパイルがサポートされるようになりました。有効にするには、`gradle.properties` ファイルに次のプロパティを追加します。

```kotlin
kotlin.compiler.execution.strategy=in-process
```

## Mavenとの統合 {id="integration-with-maven"}

BTAにより、[`kotlin-maven-plugin`](maven.md) はデフォルトの[コンパイラ実行戦略](maven-kotlin-compiler.md#choose-execution-strategy)である [Kotlinデーモン](kotlin-daemon.md) をサポートできるようになりました。`kotlin-maven-plugin` はデフォルトでBTAを使用するため、特に設定を行う必要はありません。

BTAによって、将来的には[インクリメンタルコンパイルの安定化](https://youtrack.jetbrains.com/issue/KT-77086)などのさらなる機能を提供することが可能になります。