[//]: # (title: Kotlin Gradle 外掛程式中的編譯器選項)

每個 Kotlin 版本都包含適用於支援目標的編譯器：
JVM、JavaScript 以及適用於[支援平台](native-overview.md#target-platforms)的原生二進位檔。

這些編譯器由以下工具使用：
* IDE，當您為 Kotlin 專案點擊 __Compile__ 或 __Run__ 按鈕時。
* Gradle，當您在主控台或 IDE 中呼叫 `gradle build` 時。
* Maven，當您在主控台或 IDE 中呼叫 `mvn compile` 或 `mvn test-compile` 時。

您也可以按照[使用命令列編譯器](command-line.md)教學中的說明，從命令列手動執行 Kotlin 編譯器。

## 如何定義選項 {id="how-to-define-options"}

Kotlin 編譯器具備許多選項，可用於自訂編譯程序。

Gradle DSL 允許對編譯器選項進行全面配置。它適用於 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#compiler-options) 和 [JVM/Android](#target-the-jvm) 專案。

透過 Gradle DSL，您可以在組建指令碼的三個層級配置編譯器選項： 
* **[擴充層級](#extension-level)**：在 `kotlin {}` 區塊中，適用於所有目標和共用原始碼集。
* **[目標層級](#target-level)**：在特定目標的區塊中。
* **[編譯單元層級](#compilation-unit-level)**：通常在特定的編譯任務中。

![Kotlin compiler options levels](compiler-options-levels.svg){width=700}

較高層級的設定會作為較低層級的慣例（預設值）：

* 在擴充層級設定的編譯器選項是目標層級選項的預設值，包括 `commonMain`、`nativeMain` 和 `commonTest` 等共用原始碼集。
* 在目標層級設定的編譯器選項是編譯單元（任務）層級選項的預設值，例如 `compileKotlinJvm` 和 `compileTestKotlinJvm` 任務。

相對地，在較低層級進行的配置會覆寫較高層級的相關設定：

* 任務層級的編譯器選項會覆寫目標層級或擴充層級的相關配置。
* 目標層級的編譯器選項會覆寫擴充層級的相關配置。

若要查明編譯時套用了哪一層級的編譯器引數，請使用 Gradle [記錄 (logging)](https://docs.gradle.org/current/userguide/logging.html) 的 `DEBUG` 級別。
對於 JVM 和 JS/WASM 任務，請在日誌中搜尋 `"Kotlin compiler args:"` 字串；對於 Native 任務，請搜尋 `"Arguments ="` 字串。

> 如果您是第三方外掛程式作者，最好在專案層級套用您的配置，以避免覆寫問題。您可以使用新的 [Kotlin 外掛程式 DSL 擴充型別](whatsnew21.md#new-api-for-kotlin-gradle-plugin-extensions)來達成此目的。建議您在自己的文件中明確記錄此配置。
>
{style="tip"}

### 擴充層級 {id="extension-level"}

您可以在頂層的 `compilerOptions {}` 區塊中，為所有目標和共用原始碼集配置通用的編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        optIn.add("kotlin.RequiresOptIn")
    }
}
```

### 目標層級 {id="target-level"}

您可以在 `target {}` 區塊內的 `compilerOptions {}` 區塊中，為 JVM/Android 目標配置編譯器選項：

```kotlin
kotlin {
    target {
        compilerOptions {
            optIn.add("kotlin.RequiresOptIn")
        }
    }
}
```

在 Kotlin Multiplatform 專案中，您可以在特定目標內部配置編譯器選項。例如 `jvm { compilerOptions {}}`。若要了解更多，請參閱 [Multiplatform Gradle DSL 參考](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html)。

### 編譯單元層級 {id="compilation-unit-level"}

您可以在任務配置內的 `compilerOptions {}` 區塊中，為特定編譯單元或任務配置編譯器選項：

```kotlin
tasks.named<KotlinJvmCompile>("compileKotlin") {
    compilerOptions {
        optIn.add("kotlin.RequiresOptIn")
    }
}
```

您也可以透過 `KotlinCompilation` 在編譯單元層級存取和配置編譯器選項：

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

如果您想要為不同於 JVM/Android 和 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html) 的目標配置外掛程式，請使用相應 Kotlin 編譯任務的 `compilerOptions {}` 屬性。以下範例展示如何在 Kotlin 和 Groovy DSL 中完成此項配置：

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

### 從 `kotlinOptions {}` 遷移到 `compilerOptions {}` {initial-collapse-state="collapsed" collapsible="true" id="migrate-from-kotlinoptions-to-compileroptions"}

在 Kotlin 2.2.0 之前，您可以使用 `kotlinOptions {}` 區塊配置編譯器選項。由於 `kotlinOptions {}` 區塊自 Kotlin 2.0.0 起已棄用，本節提供了將組建指令碼遷移為使用 `compilerOptions {}` 區塊的指引與建議：

* [集中管理編譯器選項並使用型別](#centralize-compiler-options-and-use-types)
* [從 `android.kotlinOptions` 遷移](#migrate-away-from-android-kotlinoptions)
* [遷移 `freeCompilerArgs`](#migrate-freecompilerargs)

#### 集中管理編譯器選項並使用型別 {id="centralize-compiler-options-and-use-types"}

只要可行，請在[擴充層級](#extension-level)配置編譯器選項，並在[編譯單元層級](#compilation-unit-level)為特定任務進行覆寫。

您無法在 `compilerOptions {}` 區塊中使用原始字串，因此需要將其轉換為型別化數值。例如，如果您的程式碼為：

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

遷移後應為：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.jetbrains.kotlin.gradle.dsl.KotlinVersion

plugins {
    kotlin("jvm") version "%kotlinVersion%"
}

kotlin {
    // 擴充層級
    compilerOptions {
        jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
        languageVersion = KotlinVersion.fromVersion("%languageVersion%")
        apiVersion = KotlinVersion.fromVersion("%apiVersion%")
    }
}

// 在編譯單元層級覆寫的範例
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
    // 擴充層級
    compilerOptions {
        jvmTarget = JvmTarget.fromTarget("%jvmLTSVersionSupportedByKotlin%")
        languageVersion = KotlinVersion.fromVersion("%languageVersion%")
        apiVersion = KotlinVersion.fromVersion("%apiVersion%")
    }
}

// 在編譯單元層級覆寫的範例
tasks.named("compileKotlin", KotlinJvmCompile).configure {
    compilerOptions {
        apiVersion = KotlinVersion.fromVersion("%apiVersion%")
    }
}
```

</tab>
</tabs>

#### 從 `android.kotlinOptions` 遷移 {id="migrate-away-from-android-kotlinoptions"}

如果您的組建指令碼先前使用了 `android.kotlinOptions`，請改為遷移至 `kotlin.compilerOptions`。可以在擴充層級或目標層級進行配置。

例如，如果您有一個 Android 專案：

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

更新為：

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

又例如，如果您有一個包含 Android 目標的 Kotlin Multiplatform 專案：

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

更新為：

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

#### 遷移 `freeCompilerArgs` {id="migrate-freecompilerargs"}

* 將所有 `+=` 運算子替換為 `add()` 或 `addAll()` 函式。
* 如果您使用了 `-opt-in` 編譯器選項，請檢查 [KGP API 參考](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/)中是否已有專門的 DSL，並改用該 DSL。
* 將 `-progressive` 編譯器選項的任何使用遷移為專用 DSL：`progressiveMode.set(true)`。
* 將 `-Xjvm-default` 編譯器選項的任何使用遷移為[使用專用 DSL](gradle-compiler-options.md#attributes-specific-to-jvm)：`jvmDefault.set()`。選項請使用以下對應：

  | 遷移前                            | 遷移後                                            |
  |-----------------------------------|---------------------------------------------------|
  | `-Xjvm-default=all-compatibility` | `jvmDefault.set(JvmDefaultMode.ENABLE)`           |
  | `-Xjvm-default=all`               | `jvmDefault.set(JvmDefaultMode.NO_COMPATIBILITY)` | 
  | `-Xjvm-default=disable`           | `jvmDefault.set(JvmDefaultMode.DISABLE)`          |

例如，如果您有：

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

遷移至：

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

## 以 JVM 為目標 {id="target-the-jvm"}

[如前所述](#how-to-define-options)，您可以在擴充層級、目標層級和編譯單元層級（任務）為 JVM/Android 專案定義編譯器選項。

預設的 JVM 編譯任務在正式環境程式碼中稱為 `compileKotlin`，在測試程式碼中稱為 `compileTestKotlin`。自訂原始碼集的任務則根據其 `compile<Name>Kotlin` 模式命名。

您可以在終端中執行 `gradlew tasks --all` 指令，並在 `Other tasks` 群組中搜尋 `compile*Kotlin` 任務名稱，以查看 Android 編譯任務清單。

需注意的一些重要細節：

* `kotlin.compilerOptions` 會配置專案中的每個 Kotlin 編譯任務。
* 您可以使用 `tasks.named<KotlinJvmCompile>("compileKotlin") { }`（或 `tasks.withType<KotlinJvmCompile>().configureEach { }`）方法覆寫 `kotlin.compilerOptions` DSL 所套用的配置。

## 以 JavaScript 為目標 {id="target-javascript"}

JavaScript 編譯任務在正式環境程式碼中稱為 `compileKotlinJs`，在測試程式碼中稱為 `compileTestKotlinJs`，自訂原始碼集則為 `compile<Name>KotlinJs`。

若要配置單一任務，請使用其名稱：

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

請注意，在使用 Gradle Kotlin DSL 時，您應先從專案的 `tasks` 中取得該任務。

JS 和 common 目標請分別使用 `Kotlin2JsCompile` 與 `KotlinCompileCommon` 型別。

您可以在終端中執行 `gradlew tasks --all` 指令，並在 `Other tasks` 群組中搜尋 `compile*KotlinJS` 任務名稱，以查看 JavaScript 編譯任務清單。

## 所有 Kotlin 編譯任務 {id="all-kotlin-compilation-tasks"}

也可以配置專案中的所有 Kotlin 編譯任務：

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

## 所有編譯器選項 {id="all-compiler-options"}

以下是可透過 Kotlin Gradle 外掛程式使用的完整 Kotlin 編譯器選項清單：

### 通用屬性 {id="common-attributes"}

| 名稱 | 說明 | 可選值 | 預設值 |
|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------|---------------|
| `allWarningsAsErrors` | 若有任何警告則回報錯誤 | | false |
| `apiVersion` | 控制程式碼可以使用哪些 Kotlin API。若要了解更多，請參閱 [`-api-version`](compiler-reference.md#api-version-version)。 | "2.2", "2.3", "2.4", "2.5", "2.6"（實驗性） | |
| `extraWarnings` | 啟用[額外的宣告、運算式與型別編譯器檢查](whatsnew21.md#extra-compiler-checks)，若為 true 則發出警告 | `true`, `false` | `false` |
| `freeCompilerArgs` | 額外編譯器引數的清單。您也可以在此處使用實驗性的 `-X` 引數。請參閱[範例](#example-of-additional-arguments-usage-via-freecompilerargs) | | [] |
| `languageVersion` | 控制編譯期間可使用的 Kotlin 語言特性和語法。若要了解更多，請參閱 [`-language-version`](compiler-reference.md#language-version-version)。 | "2.2", "2.3", "2.4", "2.5", "2.6"（實驗性） | |
| `optIn` | 用於配置[選擇加入 (opt-in) 編譯器引數](opt-in-requirements.md)清單的屬性 | `listOf( /* opt-ins */ )` | `emptyList()` |
| `progressiveMode` | 啟用[漸進式編譯器模式](whatsnew13.md#progressive-mode) | `true`, `false` | `false` |
| `suppressWarnings` | 不產生警告 | | false |
| `verbose` | 啟用詳細記錄輸出。僅在[啟用 Gradle 偵錯日誌層級](https://docs.gradle.org/current/userguide/logging.html)時有效 | | false |

> 我們計畫在未來的版本中棄用 `freeCompilerArgs` 屬性。如果 Kotlin Gradle DSL 缺少某些選項，請[回報問題](https://youtrack.jetbrains.com/newissue?project=kt)。
>
{style="warning"}

#### 透過 freeCompilerArgs 使用額外引數的範例 {initial-collapse-state="collapsed" collapsible="true" id="example-of-additional-arguments-usage-via-freecompilerargs"}

使用 `freeCompilerArgs` 屬性提供額外（包括實驗性）的編譯器引數。您可以向該屬性新增單個引數或引數清單：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

kotlin {
    compilerOptions {
        // 指定 Kotlin API 的版本和 JVM 目標
        apiVersion.set(KotlinVersion.%gradleLanguageVersion%)
        jvmTarget.set(JvmTarget.JVM_1_8)
        
        // 單個實驗性引數
        freeCompilerArgs.add("-Xexport-kdoc")

        // 單個額外引數
        freeCompilerArgs.add("-Xno-param-assertions")

        // 解析模組路徑上的額外根模組
        freeCompilerArgs.add("-Xadd-modules=jdk.incubator.vector")

        // 引數清單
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
        // 指定 Kotlin API 的版本和 JVM 目標
        apiVersion = KotlinVersion.%gradleLanguageVersion%
        jvmTarget = JvmTarget.JVM_1_8
        
        // 單個實驗性引數
        freeCompilerArgs.add("-Xexport-kdoc")
        
        // 單個額外引數，可以是鍵值配對
        freeCompilerArgs.add("-Xno-param-assertions")
        
        // 解析模組路徑上的額外根模組
        freeCompilerArgs.add("-Xadd-modules=jdk.incubator.vector")
        
        // 引數清單
        freeCompilerArgs.addAll(["-Xno-receiver-assertions", "-Xno-call-assertions"])
    }
}
```

</tab>
</tabs>

> `freeCompilerArgs` 屬性可在[擴充層級](#extension-level)、[目標層級](#target-level)以及[編譯單元（任務）層級](#compilation-unit-level)使用。
>
{style="tip"}

#### 設定 languageVersion 的範例 {initial-collapse-state="collapsed" collapsible="true" id="example-of-setting-languageversion"}

若要設定語言版本，請使用以下語法：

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

部分屬性使用自訂型別。若要了解更多，請參閱[編譯器選項的型別](#types-for-compiler-options)。

### JVM 專用屬性 {id="attributes-specific-to-jvm"}

| 名稱 | 說明 | 可選值 | 預設值 |
|---------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|
| `javaParameters` | 為方法參數上的 Java 1.8 反射產生元資料 | | false |
| `jvmTarget` | 產生的 JVM 位元組碼之目標版本 | "1.8", "9", "10", ..., "25", 26"。另請參閱[編譯器選項的型別](#types-for-compiler-options) | "%defaultJvmTargetVersion%" |
| `jvmTargetValidationMode` | <list><li>驗證 Kotlin 與 Java 之間的 [JVM 目標相容性](gradle-configure-project.md#check-for-jvm-target-compatibility-of-related-compile-tasks)</li><li>`KotlinCompile` 型別任務的屬性。</li></list> | `WARNING`, `ERROR`, `IGNORE` | `ERROR` |
| `jvmDefault` | 控制介面中宣告的函式如何編譯為 JVM 上的 default 方法 | `ENABLE`, `NO_COMPATIBILITY`, `DISABLE` | `ENABLE` |
| `noJdk` | 不要自動將 Java 執行階段納入類別路徑 | | false |
| `-Xadd-modules` | （實驗性）除初始模組外，解析指定的根模組。設定 `ALL-MODULE-PATH` 值以解析模組路徑上的所有模組。 | 透過 [`freeCompilerArgs`](#example-of-additional-arguments-usage-via-freecompilerargs) 傳入以逗號分隔的模組名稱或 `ALL-MODULE-PATH` | |

### JavaScript 專用屬性 {id="attributes-specific-to-javascript"}

| 名稱 | 說明 | 可選值 | 預設值 |
|-------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------|
| `friendModulesDisabled` | 停用 internal 宣告匯出 | | `false` |
| `main` | 指定執行時是否應呼叫 `main` 函式 | `JsMainFunctionExecutionMode.CALL`, `JsMainFunctionExecutionMode.NO_CALL` | `JsMainFunctionExecutionMode.CALL` |
| `moduleKind` | 編譯器產生的 JS 模組種類 | `JsModuleKind.MODULE_AMD`, `JsModuleKind.MODULE_PLAIN`, `JsModuleKind.MODULE_ES`, `JsModuleKind.MODULE_COMMONJS`, `JsModuleKind.MODULE_UMD` | `null` |
| `sourceMap` | 產生原始碼對應檔 | | `false` |
| `sourceMapEmbedSources` | 將原始檔內嵌至原始碼對應檔中 | `JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_INLINING`, `JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_NEVER`, `JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_ALWAYS` | `null` |
| `sourceMapNamesPolicy` | 將您在 Kotlin 程式碼中宣告的變數與函式名稱加入原始碼對應檔中。有關該行為的更多資訊，請參閱我們的[編譯器參考](compiler-reference.md#source-map-names-policy-simple-names-fully-qualified-names-no) | `JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_FQ_NAMES`, `JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_SIMPLE_NAMES`, `JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_NO` | `null` |
| `sourceMapPrefix` | 為原始碼對應檔中的路徑新增指定前綴 | | `null` |
| `target` | 為特定 ECMA 版本產生 JS 檔案 | `"es5"`, `"es2015"`, `"es2020"` | `"es5"` |
| `useEsClasses` | 允許產生的 JavaScript 程式碼使用 ES2015 類別。對於 ES2015 和 ES2020 目標預設啟用 | | `null` |

### 編譯器選項的型別 {id="types-for-compiler-options"}

部分 `compilerOptions` 使用自訂型別而非 `String` 型別：

| 選項 | 型別 | 範例 |
|------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------|
| `apiVersion` 和 `languageVersion` | [`KotlinVersion`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/KotlinVersion.kt) | `compilerOptions.languageVersion.set(KotlinVersion.%gradleLanguageVersion%)` |
| `jvmTarget` | [`JvmTarget`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JvmTarget.kt) | `compilerOptions.jvmTarget.set(JvmTarget.JVM_11)` |
| `main` | [`JsMainFunctionExecutionMode`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsMainFunctionExecutionMode.kt) | `compilerOptions.main.set(JsMainFunctionExecutionMode.NO_CALL)` |
| `moduleKind` | [`JsModuleKind`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsModuleKind.kt) | `compilerOptions.moduleKind.set(JsModuleKind.MODULE_ES)` |
| `sourceMapEmbedSources` | [`JsSourceMapEmbedMode`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsSourceMapEmbedMode.kt) | `compilerOptions.sourceMapEmbedSources.set(JsSourceMapEmbedMode.SOURCE_MAP_SOURCE_CONTENT_INLINING)` |
| `sourceMapNamesPolicy` | [`JsSourceMapNamesPolicy`](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsSourceMapNamesPolicy.kt) | `compilerOptions.sourceMapNamesPolicy.set(JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_FQ_NAMES)` |

## 後續步驟 {id="what-s-next"}

進一步了解：
* [Kotlin Multiplatform DSL 參考](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html)。
* [增量編譯、快取支援、組建報告以及 Kotlin 常駐程式 (Kotlin daemon)](gradle-compilation-and-caches.md)。
* [Gradle 基礎與專門知識](https://docs.gradle.org/current/userguide/userguide.html)。
* [Gradle 外掛程式變體的支援](gradle-plugin-variants.md)。