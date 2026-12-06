[//]: # (title: Kotlin Gradle プラグインにおけるコンパイラーオプション)

Kotlin の各リリースには、サポートされているターゲット（JVM、JavaScript、および[サポートされているプラットフォーム](native-overview.md#target-platforms)用のネイティブバイナリ）向けのコンパイラーが含まれています。

これらのコンパイラーは、以下によって使用されます。
* IDE: Kotlin プロジェクトで __Compile__ または __Run__ ボタンをクリックしたとき。
* Gradle: コンソールまたは IDE で `gradle build` を呼び出したとき。
* Maven: コンソールまたは IDE で `mvn compile` または `mvn test-compile` を呼び出したとき。

また、[コマンドラインコンパイラーの使用](command-line.md)のチュートリアルで説明されているように、コマンドラインから手動で Kotlin コンパイラーを実行することもできます。

## オプションの定義方法 {id="how-to-define-options"}

Kotlin コンパイラーには、コンパイルプロセスをカスタマイズするための多くのオプションが用意されています。

Gradle DSL を使用すると、コンパイラーオプションを包括的に設定できます。これは [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#compiler-options) および [JVM/Android](#target-the-jvm) プロジェクトで利用可能です。

Gradle DSL を使用すると、ビルドスクリプト内で以下の3つのレベルでコンパイラーオプションを設定できます。
* **[エクステンションレベル（Extension level）](#extension-level)**: すべてのターゲットおよび共有ソースセットを対象とした、`kotlin {}` ブロック内。
* **[ターゲットレベル（Target level）](#target-level)**: 特定のターゲット用のブロック内。
* **[コンパイル単位レベル（Compilation unit level）](#compilation-unit-level)**: 通常、特定のコンパイルタスク内。

![Kotlin compiler options levels](compiler-options-levels.svg){width=700}

上位レベルの設定は、下位レベルの規約（デフォルト値）として使用されます。

* エクステンションレベルで設定されたコンパイラーオプションは、`commonMain`、`nativeMain`、`commonTest` などの共有ソースセットを含む、ターゲットレベルのオプションのデフォルト値になります。
* ターゲットレベルで設定されたコンパイラーオプションは、`compileKotlinJvm` や `compileTestKotlinJvm` タスクなどのコンパイル単位（タスク）レベルのオプションのデフォルト値になります。

同様に、下位レベルで行われた設定は、関連する上位レベルの設定をオーバーライドします。

* タスクレベルのコンパイラーオプションは、ターゲットレベルまたはエクステンションレベルの関連する設定をオーバーライドします。
* ターゲットレベルのコンパイラーオプションは、エクステンションレベルの関連する設定をオーバーライドします。

コンパイルにどのレベルのコンパイラー引数が適用されているかを確認するには、Gradle の `DEBUG` レベルの[ロギング](https://docs.gradle.org/current/userguide/logging.html)を使用します。
JVM および JS/WASM タスクの場合はログ内で `"Kotlin compiler args:"` という文字列を検索し、Native タスクの場合は `"Arguments ="` という文字列を検索してください。

> サードパーティプラグインの作成者の場合は、オーバーライドに関する問題を回避するために、プロジェクトレベルで設定を適用することをお勧めします。これには、新しい [Kotlin プラグイン DSL エクステンション型](whatsnew21.md#new-api-for-kotlin-gradle-plugin-extensions)を使用できます。この設定については、プラグイン側で明示的にドキュメント化しておくことが推奨されます。
>
{style="tip"}

### エクステンションレベル {id="extension-level"}

すべてのターゲットおよび共有ソースセットに対する共通のコンパイラーオプションは、トップレベルの `compilerOptions {}` ブロックで設定できます。

```kotlin
kotlin {
    compilerOptions {
        optIn.add("kotlin.RequiresOptIn")
    }
}
```

### ターゲットレベル {id="target-level"}

JVM/Android ターゲット向けのコンパイラーオプションは、`target {}` ブロック内の `compilerOptions {}` ブロックで設定できます。

```kotlin
kotlin {
    target {
        compilerOptions {
            optIn.add("kotlin.RequiresOptIn")
        }
    }
}
```

Kotlin Multiplatform プロジェクトでは、特定のターゲット内でコンパイラーオプションを設定できます。例えば、`jvm { compilerOptions {}}` のように記述します。詳細については、[Multiplatform Gradle DSL リファレンス](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html)を参照してください。

### コンパイル単位レベル {id="compilation-unit-level"}

特定のコンパイル単位またはタスクに対するコンパイラーオプションは、タスク設定内の `compilerOptions {}` ブロックで設定できます。

```kotlin
tasks.named<KotlinJvmCompile>("compileKotlin") {
    compilerOptions {
        optIn.add("kotlin.RequiresOptIn")
    }
}
```

また、`KotlinCompilation` を介してコンパイル単位レベルでコンパイラーオプションにアクセスし、設定することもできます。

```kotlin
kotlin {
    target {
        val main by compilations.getting {
            compileTaskProvider.configure {
                compilerOptions {
                    optIn.add("kotlin.RequiresOptIn")
                }
            }
        }
    }
}
```

JVM/Android および [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html) 以外のターゲットのプラグインを設定したい場合は、対応する Kotlin コンパイルタスクの `compilerOptions {}` プロパティを使用します。以下の例は、Kotlin DSL と Groovy DSL の両方でこの設定を行う方法を示しています。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.named("compileKotlin", org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask::class.java) {
    compilerOptions {
        apiVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_0)
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.named('compileKotlin', org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class) {
    compilerOptions {
        apiVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_0)
    }
}
```

</tab>
</tabs>

### `kotlinOptions {}` から `compilerOptions {}` への移行 {initial-collapse-state="collapsed" collapsible="true" id="migrate-from-kotlinoptions-to-compileroptions"}

Kotlin 2.2.0 より前は、`kotlinOptions {}` ブロックを使用してコンパイラーオプションを設定できました。`kotlinOptions {}` ブロックは Kotlin 2.0.0 から非推奨（deprecated）となったため、このセクションでは、ビルドスクリプトを代わりに `compilerOptions {}` ブロックを使用するように移行するためのガイダンスと推奨事項を提供します。

* [コンパイラーオプションの一元化と型の使用](#centralize-compiler-options-and-use-types)
* [`android.kotlinOptions` からの移行](#migrate-away-from-android-kotlinoptions)
* [`freeCompilerArgs` の移行](#migrate-freecompilerargs)

#### コンパイラーオプションの一元化と型の使用 {id="centralize-compiler-options-and-use-types"}

可能な限り、コンパイラーオプションは[エクステンションレベル](#extension-level)で設定し、特定のタスクについては[コンパイル単位レベル](#compilation-unit-level)でオーバーライドしてください。

`compilerOptions {}` ブロックでは生の文字列を使用できないため、型指定された値に変換します。例えば、以下のような設定がある場合：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("jvm") version "%kotlinVersion%"
}

tasks.withType<KotlinCompile>().configureEach {
    kotlinOptions {
        jvmTarget = "%jvmLTSVersionSupportedByKotlin%"
        languageVersion = "%languageVersion%"
        apiVersion = "%apiVersion%"
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
plugins {
    id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
}

tasks.withType(KotlinCompile).configureEach {
    kotlinOptions {
        jvmTarget = '%jvmLTSVersionSupportedByKotlin%'
        languageVersion = '%languageVersion%'
        apiVersion = '%apiVersion%'
    }
}
```

</tab>
</tabs>

移行後は次のようになります。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.jetbrains.kotlin.gradle.dsl.KotlinVersion

plugins {
    kotlin("jvm") version "%kotlinVersion%"
}

kotlin {
    // エクステンションレベル
    compilerOptions {
        jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
        languageVersion = KotlinVersion.fromVersion("%languageVersion%")
        apiVersion = KotlinVersion.fromVersion("%apiVersion%")
    }
}

// コンパイル単位レベルでのオーバーライドの例
tasks.named<KotlinJvmCompile>("compileKotlin") {
    compilerOptions {
        apiVersion = KotlinVersion.fromVersion("%apiVersion%")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.jetbrains.kotlin.gradle.dsl.KotlinVersion

plugins {
    id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
}

kotlin {
    // エクステンションレベル
    compilerOptions {
        jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
        languageVersion = KotlinVersion.fromVersion("%languageVersion%")
        apiVersion = KotlinVersion.fromVersion("%apiVersion%")
    }
}

// コンパイル単位レベルでのオーバーライドの例
tasks.named("compileKotlin", KotlinJvmCompile).configure {
    compilerOptions {
        apiVersion = KotlinVersion.fromVersion("%apiVersion%")
    }
}
```

</tab>
</tabs>

#### `android.kotlinOptions` からの移行 {id="migrate-away-from-android-kotlinoptions"}

ビルドスクリプトで以前 `android.kotlinOptions` を使用していた場合は、代わりにエクステンションレベルまたはターゲットレベルの `kotlin.compilerOptions` へ移行してください。

例えば、Android プロジェクトの場合：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("com.android.application")
    kotlin("android")
}

android {
    kotlinOptions {
        jvmTarget = "%jvmLTSVersionSupportedByKotlin%"
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
}

android {
    kotlinOptions {
        jvmTarget = '%jvmLTSVersionSupportedByKotlin%'
    }
}
```
</tab>
</tabs>

以下のように更新します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("com.android.application")
    kotlin("android")
}

kotlin {
    compilerOptions {
        jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
}

kotlin {
    compilerOptions {
        jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
    }
}
```

</tab>
</tabs>

また、例えば Android ターゲットを持つ Kotlin Multiplatform プロジェクトの場合：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform")
    id("com.android.application")
}

kotlin {
    androidTarget {
        compilations.all {
            kotlinOptions.jvmTarget = "%jvmLTSVersionSupportedByKotlin%"
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
plugins {
    id 'org.jetbrains.kotlin.multiplatform'
    id 'com.android.application'
}

kotlin {
    androidTarget {
        compilations.all {
            kotlinOptions {
                jvmTarget = '%jvmLTSVersionSupportedByKotlin%'
            }
        }
    }
}
```

</tab>
</tabs>

以下のように更新します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform")
    id("com.android.application")
}

kotlin {
    androidTarget {
        compilerOptions {
            jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
plugins {
    id 'org.jetbrains.kotlin.multiplatform'
    id 'com.android.application'
}

kotlin {
    androidTarget {
        compilerOptions {
            jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
        }
    }
}
```

</tab>
</tabs>

#### `freeCompilerArgs` の移行 {id="migrate-freecompilerargs"}

* すべての `+=` 演算を `add()` または `addAll()` 関数に置き換えます。
* `-opt-in` コンパイラーオプションを使用している場合は、[KGP API リファレンス](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/)に対応する専用 DSL がすでに利用可能かどうかを確認し、代わりにそれを使用してください。
* `-progressive` コンパイラーオプションの使用は、専用 DSL である `progressiveMode.set(true)` を使用するように移行します。
* `-Xjvm-default` コンパイラーオプションの使用は、[専用 DSL を使用する](gradle-compiler-options.md#attributes-specific-to-jvm)ように移行します（`jvmDefault.set()`）。オプションには以下のマッピングを使用してください。

  | 移行前                            | 移行後                                            |
  |-----------------------------------|---------------------------------------------------|
  | `-Xjvm-default=all-compatibility` | `jvmDefault.set(JvmDefaultMode.ENABLE)`           |
  | `-Xjvm-default=all`               | `jvmDefault.set(JvmDefaultMode.NO_COMPATIBILITY)` | 
  | `-Xjvm-default=disable`           | `jvmDefault.set(JvmDefaultMode.DISABLE)`          |

例えば、以下のような設定がある場合：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlinOptions {
    freeCompilerArgs += "-opt-in=kotlin.RequiresOptIn"
    freeCompilerArgs += listOf("-Xcontext-parameters", "-Xinline-classes", "-progressive", "-Xjvm-default=all")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
kotlinOptions {
    freeCompilerArgs += "-opt-in=kotlin.RequiresOptIn"
    freeCompilerArgs += ["-Xcontext-parameters", "-Xinline-classes", "-progressive", "-Xjvm-default=all"]
}
```

</tab>
</tabs>

以下のように移行します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    compilerOptions {
        optIn.add("kotlin.RequiresOptIn")
        freeCompilerArgs.addAll(listOf("-Xcontext-parameters", "-Xinline-classes"))
        progressiveMode.set(true)
        jvmDefault.set(JvmDefaultMode.NO_COMPATIBILITY)
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
kotlin {
    compilerOptions {
        optIn.add("kotlin.RequiresOptIn")
        freeCompilerArgs.addAll(["-Xcontext-parameters", "-Xinline-classes"])
        progressiveMode.set(true)
        jvmDefault.set(JvmDefaultMode.NO_COMPATIBILITY)
    }
}
```

</tab>
</tabs>

## JVM をターゲットにする {id="target-the-jvm"}

[前述のとおり](#how-to-define-options)、JVM/Android プロジェクトのコンパイラーオプションは、エクステンション、ターゲット、コンパイル単位（タスク）の各レベルで定義できます。

デフォルトの JVM コンパイルタスクは、製品コード用が `compileKotlin`、テストコード用が `compileTestKotlin` という名前です。カスタムソースセット用のタスクは、`compile<Name>Kotlin` パターンに従って命名されます。

ターミナルで `gradlew tasks --all` コマンドを実行し、`Other tasks` グループ内で `compile*Kotlin` というタスク名を検索することで、Android のコンパイルタスクの一覧を確認できます。

注意すべき重要な詳細事項：

* `kotlin.compilerOptions` は、プロジェクト内のすべての Kotlin コンパイルタスクを設定します。
* `tasks.named<KotlinJvmCompile>("compileKotlin") { }`（または `tasks.withType<KotlinJvmCompile>().configureEach { }`）のアプローチを使用することで、`kotlin.compilerOptions` DSL によって適用された設定をオーバーライドできます。

## JavaScript をターゲットにする {id="target-javascript"}

JavaScript のコンパイルタスクは、製品コード用が `compileKotlinJs`、テストコード用が `compileTestKotlinJs`、カスタムソースセット用が `compile<Name>KotlinJs` という名前です。

単一のタスクを設定するには、その名前を使用します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

val compileKotlin: KotlinCompilationTask<*> by tasks

compileKotlin.compilerOptions.suppressWarnings.set(true)
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named('compileKotlin', KotlinCompilationTask) {
    compilerOptions {
        suppressWarnings = true
    }
}
```

</tab>
</tabs>

Gradle Kotlin DSL では、最初にプロジェクトの `tasks` からタスクを取得する必要があることに注意してください。

JS ターゲットおよび common ターゲットには、それぞれ `Kotlin2JsCompile` および `KotlinCompileCommon` 型を使用します。

ターミナルで `gradlew tasks --all` コマンドを実行し、`Other tasks` グループ内で `compile*KotlinJS` というタスク名を検索することで、JavaScript のコンパイルタスクの一覧を確認できます。

## すべての Kotlin コンパイルタスク {id="all-kotlin-compilation-tasks"}

プロジェクト内のすべての Kotlin コンパイルタスクを設定することも可能です。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named<KotlinCompilationTask<*>>("compileKotlin").configure {
    compilerOptions { /*...*/ }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named('compileKotlin', KotlinCompilationTask) {
    compilerOptions { /*...*/ }
}
```

</tab>
</tabs>

## すべてのコンパイラーオプション {id="all-compiler-options"}

Kotlin Gradle プラグインを通じて利用可能な Kotlin コンパイラーオプションの完全なリストは以下のとおりです。

### 共通属性 {id="common-attributes"}

| 名前 | 説明 | 指定可能な値 | デフォルト値 |
|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------|---------------|
| `allWarningsAsErrors` | 警告がある場合にエラーとして報告する | | false |
| `apiVersion` | コードで使用できる Kotlin API を制御する。詳細については、[`-api-version`](compiler-reference.md#api-version-version) を参照。 | "2.2", "2.3", "2.4", "2.5", "2.6" (EXPERIMENTAL) | |
| `extraWarnings` | true の場合、警告を出力する[追加の宣言、式、および型のコンパイラーチェック](whatsnew21.md#extra-compiler-checks)を有効にする | `true`, `false` | `false` |
| `freeCompilerArgs` | 追加のコンパイラー引数のリスト。ここには実験的な `-X` 引数も使用可能。[例](#example-of-additional-arguments-usage-via-freecompilerargs)を参照 | | [] |
| `languageVersion` | コンパイル中に利用可能な Kotlin 言語機能および構文を制御する。詳細については、[`-language-version`](compiler-reference.md#language-version-version) を参照。 | "2.2", "2.3", "2.4", "2.5", "2.6" (EXPERIMENTAL) | |
| `optIn` | [オプトインコンパイラー引数](opt-in-requirements.md)のリストを設定するためのプロパティ | `listOf( /* opt-ins */ )` | `emptyList()` |
| `progressiveMode` | [プログレッシブコンパイラーモード](whatsnew13.md#progressive-mode)を有効にする | `true`, `false` | `false` |
| `suppressWarnings` | 警告を生成しない | | false |
| `verbose` | 詳細なログ出力を有効にする。[Gradle のデバッグログレベルが有効](https://docs.gradle.org/current/userguide/logging.html)な場合のみ動作する | | false |

> 将来のリリースで `freeCompilerArgs` 属性を非推奨にする予定です。Kotlin Gradle DSL に不足しているオプションがある場合は、[課題を提出](https://youtrack.jetbrains.com/newissue?project=kt)してください。
>
{style="warning"}

#### freeCompilerArgs を介した追加引数の使用例 {initial-collapse-state="collapsed" collapsible="true" id="example-of-additional-arguments-usage-via-freecompilerargs"}

追加の（実験的機能を含む）コンパイラー引数を指定するには、`freeCompilerArgs` 属性を使用します。
この属性には、単一の引数または引数のリストを追加できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

kotlin {
    compilerOptions {
        // Kotlin API のバージョンと JVM ターゲットを指定
        apiVersion.set(KotlinVersion.%gradleLanguageVersion%)
        jvmTarget.set(JvmTarget.JVM_1_8)
        
        // 単一の実験的引数
        freeCompilerArgs.add("-Xexport-kdoc")

        // 単一の追加引数
        freeCompilerArgs.add("-Xno-param-assertions")

        // モジュールパス上の追加のルートモジュールを解決
        freeCompilerArgs.add("-Xadd-modules=jdk.incubator.vector")

        // 引数のリスト
        freeCompilerArgs.addAll(
            listOf(
                "-Xno-receiver-assertions",
                "-Xno-call-assertions"
            )
        ) 
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named('compileKotlin', KotlinCompilationTask) {
    compilerOptions {
        // Kotlin API のバージョンと JVM ターゲットを指定
        apiVersion = KotlinVersion.%gradleLanguageVersion%
        jvmTarget = JvmTarget.JVM_1_8
        
        // 単一の実験的引数
        freeCompilerArgs.add("-Xexport-kdoc")
        
        // 単一の追加引数（キー・値のペアも可能）
        freeCompilerArgs.add("-Xno-param-assertions")
        
        // モジュールパス上の追加のルートモジュールを解決
        freeCompilerArgs.add("-Xadd-modules=jdk.incubator.vector")
        
        // 引数のリスト
        freeCompilerArgs.addAll(["-Xno-receiver-assertions", "-Xno-call-assertions"])
    }
}
```

</tab>
</tabs>

> `freeCompilerArgs` 属性は、[エクステンション](#extension-level)、[ターゲット](#target-level)、および[コンパイル単位（タスク）](#compilation-unit-level)レベルで使用可能です。
>
{style="tip"}

#### languageVersion の設定例 {initial-collapse-state="collapsed" collapsible="true" id="example-of-setting-languageversion"}

言語バージョンを設定するには、次の構文を使用します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.%gradleLanguageVersion%)
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.%gradleLanguageVersion%
    }
```

</tab>
</tabs>

一部の属性ではカスタム型が使用されます。詳細については、[コンパイラーオプションの型](#types-for-compiler-options)を参照してください。

### JVM 固有の属性 {id="attributes-specific-to-jvm"}

| 名前 | 説明 | 指定可能な値 | デフォルト値 |
|---------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|
| `javaParameters` | メソッドパラメーターに対する Java 1.8 リフレクション用のメタデータを生成する | | false |
| `jvmTarget` | 生成される JVM バイトコードのターゲットバージョン | "1.8", "9", "10", ..., "25", "26"。また、[コンパイラーオプションの型](#types-for-compiler-options)も参照 | "%defaultJvmTargetVersion%" |
| `jvmTargetValidationMode` | <list><li>Kotlin と Java 間の [JVM ターゲット互換性](gradle-configure-project.md#check-for-jvm-target-compatibility-of-related-compile-tasks)の検証</li><li>`KotlinCompile` 型のタスク用のプロパティ。</li></list> | `WARNING`, `ERROR`, `IGNORE` | `ERROR` |
| `jvmDefault` | インターフェースで宣言された関数を JVM 上のデフォルトメソッドにどのようにコンパイルするかを制御する | `ENABLE`, `NO_COMPATIBILITY`, `DISABLE` | `ENABLE` |
| `noJdk` | Java ランタイムをクラスパスに自動的に含めない | | false |
| `-Xadd-modules` | （実験的機能）初期モジュールに加えて指定されたルートモジュールを解決する。モジュールパス上のすべてのモジュールを解決するには、`ALL-MODULE-PATH` の値を設定する。 | カンマ区切りのモジュール名、または [`freeCompilerArgs`](#example-of-additional-arguments-usage-via-freecompilerargs) 経由で渡される `ALL-MODULE-PATH` | |

### JavaScript 固有の属性 {id="attributes-specific-to-javascript"}

| 名前 | 説明 | 指定可能な値 | デフォルト値 |
|-------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------|
| `friendModulesDisabled` | internal 宣言のエクスポートを無効にする | | `false` |
| `main` | 実行時に `main` 関数を呼び出すかどうかを指定する | `JsMainFunctionExecutionMode.CALL`, `JsMainFunctionExecutionMode.NO_CALL` | `JsMainFunctionExecutionMode.CALL` |
| `moduleKind` | コンパイラーによって生成される JS モジュールの種類 | `JsModuleKind.MODULE_AMD`, `JsModuleKind.MODULE_PLAIN`, `JsModuleKind.MODULE_ES`, `JsModuleKind.MODULE_COMMONJS`, `JsModuleKind.MODULE_UMD` | `null` |
| `sourceMap` | ソースマップを生成する | | `false` |
| `sourceMapEmbedSources` | ソースファイルをソースマップに埋め込む | `JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_INLINING`, `JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_NEVER`, `JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_ALWAYS` | `null` |
| `sourceMapNamesPolicy` | Kotlin コードで宣言した変数名と関数名をソースマップに追加する。動作の詳細については、[コンパイラーリファレンス](compiler-reference.md#source-map-names-policy-simple-names-fully-qualified-names-no)を参照 | `JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_FQ_NAMES`, `JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_SIMPLE_NAMES`, `JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_NO` | `null` |
| `sourceMapPrefix` | ソースマップ内のパスに指定されたプレフィックスを追加する | | `null` |
| `target` | 特定の ECMA バージョン向けの JS ファイルを生成する | `"es5"`, `"es2015"`, `"es2020"` | `"es5"` |
| `useEsClasses` | 生成される JavaScript コードで ES2015 クラスを使用できるようにする。ES2015 および ES2020 ターゲットの使用時はデフォルトで有効 | | `null` |

### コンパイラーオプションの型 {id="types-for-compiler-options"}

`compilerOptions` の一部では、`String` 型の代わりにカスタム型が使用されます。

| オプション | 型 | 例 |
|------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------|
| `apiVersion` および `languageVersion` | [`KotlinVersion`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/KotlinVersion.kt) | `compilerOptions.languageVersion.set(KotlinVersion.%gradleLanguageVersion%)` |
| `jvmTarget` | [`JvmTarget`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JvmTarget.kt) | `compilerOptions.jvmTarget.set(JvmTarget.JVM_11)` |
| `main` | [`JsMainFunctionExecutionMode`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsMainFunctionExecutionMode.kt) | `compilerOptions.main.set(JsMainFunctionExecutionMode.NO_CALL)` |
| `moduleKind` | [`JsModuleKind`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsModuleKind.kt) | `compilerOptions.moduleKind.set(JsModuleKind.MODULE_ES)` |
| `sourceMapEmbedSources` | [`JsSourceMapEmbedMode`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsSourceMapEmbedMode.kt) | `compilerOptions.sourceMapEmbedSources.set(JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_INLINING)` |
| `sourceMapNamesPolicy` | [`JsSourceMapNamesPolicy`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsSourceMapNamesPolicy.kt) | `compilerOptions.sourceMapNamesPolicy.set(JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_FQ_NAMES)` |

## 次のステップ {id="what-s-next"}

以下について詳しく学ぶ：
* [Kotlin Multiplatform DSL リファレンス](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html)
* [インクリメンタルコンパイル、キャッシュサポート、ビルドレポート、および Kotlin デーモン](gradle-compilation-and-caches.md)
* [Gradle の基本と詳細](https://docs.gradle.org/current/userguide/userguide.html)
* [Gradle プラグインバリアントのサポート](gradle-plugin-variants.md)