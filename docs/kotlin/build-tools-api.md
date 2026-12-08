[//]: # (title: 构建工具 API)

<primary-label ref="beta"/>

<tldr>BTA 支持 Kotlin/JVM、Kotlin/JS 以及 Kotlin/Wasm。<p/>  目前暂不支持 Kotlin/Native。</tldr>

Kotlin 提供了构建工具 API (BTA)，用于简化构建系统与 Kotlin 编译器的集成方式。

为构建系统添加完整的 Kotlin 支持（例如增量编译、Kotlin 编译器插件、守护进程以及 Kotlin Multiplatform）需要付出大量精力。BTA 旨在通过在构建系统与 Kotlin 编译器生态系统之间提供统一的 API，来降低这一复杂性。

BTA 定义了一个可供构建系统实现的单一入口点。这样就无需深入集成到编译器的内部实现细节中。

各个目标的稳定性级别各不相同：对于 Kotlin/JVM，BTA 处于 Beta 阶段；对于 Kotlin/JS 和 Kotlin/Wasm，处于 Alpha 阶段。详细信息请参阅 [](components-stability.md#build-tools-api-bta)。使用 BTA 需要通过 `@OptIn(ExperimentalBuildToolsApi::class)` 选择使用。

> 如果你对该提案感兴趣或想要分享反馈，请参阅 [KEEP](https://github.com/Kotlin/KEEP/blob/build-tools-api/proposals/extensions/build-tools-api.md)。
> 在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76255) 中关注其实施状态。
> 
{style="note"}

## 与 Gradle 集成 {id="integration-with-gradle"}

Kotlin Gradle 插件 (KGP) 在编译以下内容时默认使用 BTA：

* Kotlin/JVM
* Kotlin/JS
* Kotlin 元数据
* Kotlin/Wasm

> 欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56574) 中反馈你使用 KGP 的体验。
> 
{style="note"}

### 配置不同的编译器版本 {id="configure-different-compiler-versions"}

借助 BTA，你现在可以使用与 KGP 所用版本不同的 Kotlin 编译器版本。这在以下情况下非常有用：

* 想要尝试新的 Kotlin 语言功能，但尚未更新构建脚本。
* 需要最新的插件修复，但暂时希望保持使用较旧的编译器版本。

#### 兼容的 Kotlin 编译器与 KGP 版本 {id="compatible-kotlin-compiler-and-kgp-versions"}

BTA 支持：

* 之前的 3 个 Kotlin 发布版本系列。
* 后续的 1 个 Kotlin 发布版本系列。

例如，对于 KGP 2.4.0，支持的 Kotlin 发布版本系列为：

* 2.1.x
* 2.2.x
* 2.3.x
* 2.4.x
* 2.5.x

#### 配置 Kotlin 编译器版本 {id="configure-the-kotlin-compiler-version"}

<tabs group="kotlin-projects">
<tab title="Kotlin/JVM" group-key="kotlin-jvm">

对于 Kotlin/JVM 项目，请在 `build.gradle.kts` 中设置 `compilerVersion` 属性：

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
    compilerVersion.set("2.4.21") // 与 2.5.0 不同的版本
}
```

</tab>
<tab title="Kotlin/JS and Kotlin/Wasm" group-key="kotlin-js-wasm">

对于包含 Kotlin/JS 或 Kotlin/Wasm 目标的项目，请在 `build.gradle.kts` 中将 `compilerVersion` 和 [`coreLibrariesVersion`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl/-kotlin-top-level-extension-config/core-libraries-version.html) 属性设置为相同的版本。本示例中仅包含 Kotlin/JS 目标，但相同的配置也适用于 Kotlin/Wasm 目标：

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

// 保持编译器与核心库版本一致
val kotlinCompilerVersion = "2.4.21"

kotlin {
    js {
        browser()
    }

    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set(kotlinCompilerVersion) // 与 2.5.0 不同的版本

    // 对齐 kotlin-stdlib 以及通过 kotlin() 声明的依赖项
    coreLibrariesVersion = kotlinCompilerVersion

    sourceSets {
        commonTest.dependencies {
            // coreLibrariesVersion 会设置 kotlin("test") 的版本
            implementation(kotlin("test"))
        }
    }
}
```

> `coreLibrariesVersion` 属性不会覆盖显式声明了版本的依赖项（例如在版本目录中）。请将这些依赖项设置为与 `compilerVersion` 相同的版本。
>
{style="note"}

</tab>
</tabs>

#### 局限性 {id="limitations"}

将不同的编译器版本与编译器插件一起使用可能会导致 Kotlin 编译器异常。你可能需要分别对齐它们的版本。以下示例将名称以 `kotlinCompilerPluginClasspath` 开头的配置中的所有 `org.jetbrains.kotlin` 依赖项配置为使用与 `compilerVersion` 相同的版本：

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
    compilerVersion.set("2.3.21") // 与 2.4.20 不同的版本
}

@OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
configurations
    .matching { it.name.startsWith("kotlinCompilerPluginClasspath") }
    .configureEach {
        resolutionStrategy.eachDependency {
            // 将各个依赖项与 Kotlin 编译器版本对齐
            if (requested.group == "org.jetbrains.kotlin") {
                useVersion(kotlin.compilerVersion.get())
            }
        }
    }
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="示例"}

Kotlin 团队计划在未来的 Kotlin 版本中解决此问题。

### 启用“进程内”策略的增量编译 {id="enable-incremental-compilation-with-in-process-strategy"}

KGP 支持三种[编译器执行策略](compiler-execution-strategy.md)。通常，“进程内 (in-process)”策略（在 Gradle 守护进程中运行编译器）不支持增量编译。

借助 BTA，“进程内”策略现已支持增量编译。要启用该策略，请将以下属性添加到你的 `gradle.properties` 文件中：

```kotlin
kotlin.compiler.execution.strategy=in-process
```

## 与 Maven 集成 {id="integration-with-maven"}

BTA 使 [`kotlin-maven-plugin`](maven.md) 能够支持 [Kotlin daemon](kotlin-daemon.md)，后者是默认的[编译器执行策略](maven-kotlin-compiler.md#choose-execution-strategy)。`kotlin-maven-plugin` 默认使用 BTA，因此无需进行任何配置。

BTA 使得未来提供更多功能（如[增量编译稳定性支持](https://youtrack.jetbrains.com/issue/KT-77086)）成为可能。