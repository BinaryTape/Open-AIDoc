[//]: # (title: 建置工具 API)

<primary-label ref="beta"/>

<tldr>BTA 支援 Kotlin/JVM、Kotlin/JS 與 Kotlin/Wasm。<p/> 目前尚未支援 Kotlin/Native。</tldr>

Kotlin 提供了建置工具 API（Build tools API，簡稱 BTA），用於簡化建置系統與 Kotlin 編譯器的整合方式。

要為建置系統新增完整的 Kotlin 支援（例如累加編譯、Kotlin 編譯器外掛程式、常駐程式以及 Kotlin Multiplatform），需要付出相當大的心力。BTA 旨在透過提供建置系統與 Kotlin 編譯器生態系統之間的統一 API，來降低這種複雜度。

BTA 定義了建置系統可以實作的單一進入點。這消除了深入整合編譯器內部細節的需求。

其穩定性等級因目標平台而異：BTA 在 Kotlin/JVM 上為 Beta 版，在 Kotlin/JS 與 Kotlin/Wasm 上則為 Alpha 版。
如需更多詳細資訊，請參閱 [](components-stability.md#build-tools-api-bta)。使用 BTA 時，需要透過 `@OptIn(ExperimentalBuildToolsApi::class)` 進行明確同意（opt-in）。

> 如果你對此提案感興趣或希望分享回饋，請參閱 [KEEP](https://github.com/Kotlin/KEEP/blob/build-tools-api/proposals/extensions/build-tools-api.md)。
> 也歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76255) 上追蹤其實作進度。
> 
{style="note"}

## 與 Gradle 整合 {id="integration-with-gradle"}

Kotlin Gradle 外掛程式 (KGP) 在編譯以下目標平台時，預設使用 BTA：

* Kotlin/JVM
* Kotlin/JS
* Kotlin 元資料
* Kotlin/Wasm

> 我們非常期待你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56574) 上分享使用 KGP 的經驗與回饋。
> 
{style="note"}

### 設定不同的編譯器版本 {id="configure-different-compiler-versions"}

透過 BTA，你現在可以使用與 KGP 本身不同的 Kotlin 編譯器版本。這在以下情況中特別有用：

* 想嘗試新的 Kotlin 功能，但尚未更新建置指令碼。
* 需要最新的外掛程式修復，但目前仍想保留在較舊的編譯器版本。

#### 相容的 Kotlin 編譯器與 KGP 版本 {id="compatible-kotlin-compiler-and-kgp-versions"}

BTA 支援：

* 前三個 Kotlin 主要發布系列。
* 後一個 Kotlin 主要發布系列。

例如，對於 KGP 2.4.0，所支援的 Kotlin 發布系列包括：

* 2.1.x
* 2.2.x
* 2.3.x
* 2.4.x
* 2.5.x

#### 設定 Kotlin 編譯器版本 {id="configure-the-kotlin-compiler-version"}

<tabs group="kotlin-projects">
<tab title="Kotlin/JVM" group-key="kotlin-jvm">

對於 Kotlin/JVM 專案，請在 `build.gradle.kts` 中設定 `compilerVersion` 屬性：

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
    compilerVersion.set("2.4.21") // different version than 2.5.0
}
```

</tab>
<tab title="Kotlin/JS and Kotlin/Wasm" group-key="kotlin-js-wasm">

對於含有 Kotlin/JS 或 Kotlin/Wasm 目標的專案，請在 `build.gradle.kts` 中將 `compilerVersion` 與 [`coreLibrariesVersion`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl/-kotlin-top-level-extension-config/core-libraries-version.html) 屬性設為相同版本。此範例雖然僅包含 Kotlin/JS 目標，但相同的設定也適用於 Kotlin/Wasm 目標：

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

// Keep the compiler and core libraries on the same version
val kotlinCompilerVersion = "2.4.21"

kotlin {
    js {
        browser()
    }

    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set(kotlinCompilerVersion) // different version
                                               // than 2.5.0

    // Aligns kotlin-stdlib and dependencies declared with kotlin()
    coreLibrariesVersion = kotlinCompilerVersion

    sourceSets {
        commonTest.dependencies {
            // coreLibrariesVersion sets the version for kotlin("test")
            implementation(kotlin("test"))
        }
    }
}
```

> `coreLibrariesVersion` 屬性不會覆蓋帶有明確宣告版本的相依性（例如在版本目錄 version catalog 中定義的相依性）。請將這些相依性設定為與 `compilerVersion` 相同的版本。
>
{style="note"}

</tab>
</tabs>

#### 限制 {id="limitations"}

搭配編譯器外掛程式使用不同的編譯器版本可能會導致 Kotlin 編譯器例外狀況。你可能需要單獨對齊它們的版本。以下範例將名稱以 `kotlinCompilerPluginClasspath` 開頭的組態中的所有 `org.jetbrains.kotlin` 相依性設定為使用與 `compilerVersion` 相同的版本：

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
    compilerVersion.set("2.3.21") // different version 
                                  // than 2.4.20
}

@OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
configurations
    .matching { it.name.startsWith("kotlinCompilerPluginClasspath") }
    .configureEach {
        resolutionStrategy.eachDependency {
            // Aligns each dependency with the Kotlin compiler version
            if (requested.group == "org.jetbrains.kotlin") {
                useVersion(kotlin.compilerVersion.get())
            }
        }
    }
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Example"}

Kotlin 團隊計畫在未來的 Kotlin 版本中解決這個問題。

### 透過「行程內」(in process) 策略啟用累加編譯 {id="enable-incremental-compilation-with-in-process-strategy"}

KGP 支援三種[編譯器執行策略](compiler-execution-strategy.md)。
一般情況下，「行程內」(in-process) 策略（即在 Gradle 常駐程式中執行編譯器）不支援累加編譯。

透過 BTA，「行程內」策略現在已經支援累加編譯。若要啟用它，請將以下屬性新增至你的 `gradle.properties` 檔案：

```kotlin
kotlin.compiler.execution.strategy=in-process
```

## 與 Maven 整合 {id="integration-with-maven"}

BTA 讓 [`kotlin-maven-plugin`](maven.md) 能夠支援 [Kotlin daemon](kotlin-daemon.md)，這也是預設的[編譯器執行策略](maven-kotlin-compiler.md#choose-execution-strategy)。`kotlin-maven-plugin` 預設使用 BTA，因此無需進行任何額外設定。

BTA 也為未來提供更多功能（例如[累加編譯穩定化](https://youtrack.jetbrains.com/issue/KT-77086)）奠定了基礎。