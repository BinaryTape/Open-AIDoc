[//]: # (title: Kotlin 1.9.20 的最新变化)

<web-summary>阅读 Kotlin 1.9.20 发行说明，涵盖新语言功能、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及对 Gradle 和 Maven 的构建工具支持。</web-summary>

_[发布日期：2023 年 11 月 1 日](releases.md#release-history)_

Kotlin 1.9.20 版本已正式发布，面向[所有目标的 K2 编译器现已进入 Beta 阶段](#new-kotlin-k2-compiler-updates)，且 [Kotlin Multiplatform 现已稳定 (Stable)](#kotlin-multiplatform-is-stable)。此外，以下是本次发布的一些主要亮点：

* [用于设置多平台项目的新默认层次结构模板](#template-for-configuring-multiplatform-projects)
* [Kotlin Multiplatform 完全支持 Gradle 配置缓存](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [Kotlin/Native 默认启用自定义内存分配器](#custom-memory-allocator-enabled-by-default)
* [Kotlin/Native 垃圾回收器的性能改进](#performance-improvements-for-the-garbage-collector)
* [Kotlin/Wasm 中新增及重命名的目标](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [Kotlin/Wasm 标准库支持 WASI API](#support-for-the-wasi-api-in-the-standard-library)

你还可以在此视频中查看更新简要概览：

<video src="https://www.youtube.com/v/Ol_96CHKqg8" title="Kotlin 1.9.20 的最新变化"/>

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## IDE 支持 {id="ide-support"}

支持 1.9.20 的 Kotlin 插件适用于：

| IDE            | 支持的版本                               |
|----------------|----------------------------------------|
| IntelliJ IDEA  | 2023.1.x、2023.2.x、2023.x              |
| Android Studio | Hedgehog (2023.1.1)、Iguana (2023.2.1) |

> 从 IntelliJ IDEA 2023.3.x 和 Android Studio Iguana (2023.2.1) Canary 15 开始，Kotlin 插件会自动包含并更新。你只需更新项目中的 Kotlin 版本即可。
>
{style="note"}

## 新 Kotlin K2 编译器更新 {id="new-kotlin-k2-compiler-updates"}

JetBrains 的 Kotlin 团队正在持续推进新 K2 编译器的稳定性工作，该编译器将带来重大性能提升、加速新语言功能的开发、统一 Kotlin 支持的所有平台，并为多平台项目提供更优秀的架构。

目前，面向所有目标的 K2 均处于 **Beta** 阶段。[在发布博客文章中了解详情](https://blog.jetbrains.com/kotlin/2023/11/kotlin-1-9-20-released/)

### 支持 Kotlin/Wasm {id="support-for-kotlin-wasm"}

从本版本开始，Kotlin/Wasm 开始支持新的 K2 编译器。
[了解如何在你的项目中启用它](#how-to-enable-the-kotlin-k2-compiler)。

### 预览配合 K2 的 kapt 编译器插件 {id="preview-kapt-compiler-plugin-with-k2"}

> kapt 编译器插件对 K2 的支持目前处于[实验性阶段 (Experimental)](components-stability.md)。
> 需要显式启用（详见下文），且应仅用于评估目的。
>
{style="warning"}

在 1.9.20 中，你可以尝试将 [kapt 编译器插件](kapt.md)与 K2 编译器结合使用。
要在项目中使用 K2 编译器，请在 `gradle.properties` 文件中添加以下选项：

```text
kotlin.experimental.tryK2=true
kapt.use.k2=true
```

或者，你也可以通过以下步骤为 kapt 启用 K2：
1. 在 `build.gradle.kts` 文件中，[将语言版本设置](gradle-compiler-options.md#example-of-setting-languageversion)为 `2.0`。
2. 在 `gradle.properties` 文件中，添加 `kapt.use.k2=true`。

如果在将 kapt 与 K2 编译器结合使用时遇到任何问题，请向我们的[问题跟踪器](http://kotl.in/issue)进行反馈。

### 如何启用 Kotlin K2 编译器 {id="how-to-enable-the-kotlin-k2-compiler"}

#### 在 Gradle 中启用 K2 {id="enable-k2-in-gradle"}

要启用并测试 Kotlin K2 编译器，请使用带有以下编译器选项的新语言版本：

```bash
-language-version 2.0
```

你可以在 `build.gradle.kts` 文件中进行指定：

```kotlin
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = "2.0"
        }
    }
}
```

#### 在 Maven 中启用 K2 {id="enable-k2-in-maven"}

要启用并测试 Kotlin K2 编译器，请更新 `pom.xml` 文件的 `<project/>` 部分：

```xml
<properties>
    <kotlin.compiler.languageVersion>2.0</kotlin.compiler.languageVersion>
</properties>
```

#### 在 IntelliJ IDEA 中启用 K2 {id="enable-k2-in-intellij-idea"}

要在 IntelliJ IDEA 中启用并测试 Kotlin K2 编译器，请转到 **Settings** | **Build, Execution, Deployment** | **Compiler** | **Kotlin Compiler**，并将 **Language Version** 字段更新为 `2.0 (experimental)`。

### 留下你对新 K2 编译器的反馈 {id="leave-your-feedback-on-the-new-k2-compiler"}

我们非常期待你的任何反馈！

* 在 Kotlin Slack 上直接向 K2 开发者提供反馈——[获取邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)并加入 [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) 频道。
* 在[我们的问题跟踪器](https://kotl.in/issue)上报告你在使用新 K2 编译器时遇到的任何问题。
* [启用发送使用情况统计数据选项](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，允许 JetBrains 收集有关 K2 使用情况的匿名数据。

## Kotlin/JVM {id="kotlin-jvm"}

从 1.9.20 版本开始，编译器可以生成包含 Java 21 字节码的类。

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.9.20 包含了一个稳定的内存管理器，默认启用新的内存分配器，对垃圾回收器进行了性能改进，并带来了其他更新：

* [自定义内存分配器默认启用](#custom-memory-allocator-enabled-by-default)
* [垃圾回收器的性能改进](#performance-improvements-for-the-garbage-collector)
* [`klib` 工件的增量编译](#incremental-compilation-of-klib-artifacts)
* [管理库链接问题](#managing-library-linkage-issues)
* [类构造函数调用时初始化伴生对象](#companion-object-initialization-on-class-constructor-calls)
* [所有 cinterop 声明必须显式启用](#opt-in-requirement-for-all-cinterop-declarations)
* [链接器错误的自定义消息](#custom-message-for-linker-errors)
* [移除旧版内存管理器](#removal-of-the-legacy-memory-manager)
* [调整目标层级 (Target Tiers) 策略](#change-to-our-target-tiers-policy)

### 自定义内存分配器默认启用 {id="custom-memory-allocator-enabled-by-default"}

Kotlin 1.9.20 默认启用了新的内存分配器。它旨在取代之前的默认分配器 `mimalloc`，从而使垃圾回收更加高效，并提升 [Kotlin/Native 内存管理器](native-memory-manager.md)的运行时性能。

新的自定义分配器将系统内存划分为页，允许按连续顺序独立进行清理 (sweeping)。每次分配对应页内的一个内存块，而页会跟踪各个块的大小。不同类型的页针对各种分配大小进行了优化。内存块的连续排列确保了遍历所有已分配块的高效性。

当线程分配内存时，它会根据分配大小寻找合适的页。线程会针对不同大小类别维护一组页。通常，针对特定大小的当前页就能满足分配需求。如果不满足，线程会从共享分配空间请求不同的页。该页可能已立即可用、需要清理，或者必须先行创建。

新分配器支持同时存在多个独立的分配空间，这将使 Kotlin 团队能够尝试不同的页布局，以进一步提高性能。

#### 如何启用自定义内存分配器 {id="how-to-enable-the-custom-memory-allocator"}

从 Kotlin 1.9.20 开始，新的内存分配器已成为默认设置。无需任何额外配置。

如果你遇到高内存消耗的情况，可以在 Gradle 构建脚本中使用 `-Xallocator=mimalloc` 或 `-Xallocator=std` 切换回 `mimalloc` 或系统分配器。请在 [YouTrack](https://kotl.in/issue) 中报告此类问题，以帮助我们改进新的内存分配器。

关于新分配器设计的技术细节，请参阅此 [README](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)。

### 垃圾回收器的性能改进 {id="performance-improvements-for-the-garbage-collector"}

Kotlin 团队持续提升新 Kotlin/Native 内存管理器的性能与稳定性。此版本对垃圾回收器 (GC) 进行了多项重大更改，其中包括以下 1.9.20 的主要亮点：

* [](#full-parallel-mark-to-reduce-the-pause-time-for-the-gc)
* [](#tracking-memory-in-big-chunks-to-improve-the-allocation-performance)

#### 全并行标记以减少 GC 暂停时间 {id="full-parallel-mark-to-reduce-the-pause-time-for-the-gc"}

此前，默认的垃圾回收器仅执行部分并行标记。当突变器线程 (mutator thread) 暂停时，它会从自身的根（如线程局部变量和调用堆栈）开始执行标记。与此同时，单独的 GC 线程负责从全局根以及所有正在积极运行原生代码而未暂停的突变器的根开始标记。

在全局对象数量有限且突变器线程花费大量时间处于可运行状态执行 Kotlin 代码的情况下，这种方式表现良好。然而，对于典型的 iOS 应用程序来说并非如此。

现在，GC 采用全并行标记，结合已暂停的突变器、GC 线程以及可选的标记线程来处理标记队列。默认情况下，标记过程由以下组成：

* 已暂停的突变器。它们不再只是处理自己的根并在未执行代码时处于空闲状态，而是参与整个标记过程。
* GC 线程。这确保了至少有一个线程在执行标记。

这种新方法使标记过程更加高效，缩短了 GC 的暂停时间。

#### 按大块跟踪内存以提高分配性能 {id="tracking-memory-in-big-chunks-to-improve-the-allocation-performance"}

此前，GC 调度器单独跟踪每个对象的分配。然而，无论是新的默认自定义分配器还是 `mimalloc` 内存分配器，都不会为每个对象单独分配存储空间，而是同时为多个对象分配大块区域。

在 Kotlin 1.9.20 中，GC 跟踪大块区域而非单个对象。这通过减少每次分配时执行的任务数量加快了小对象的分配速度，从而有助于将垃圾回收器的内存占用降至最低。

### klib 工件的增量编译 {id="incremental-compilation-of-klib-artifacts"}

> 此功能处于[实验性阶段 (Experimental)](components-stability.md#stability-levels-explained)。
> 它可能随时被放弃或更改。需要显式启用（详见下文）。
> 请仅用于评估目的。我们非常期待你在 [YouTrack](https://kotl.in/issue) 上提供反馈。
>
{style="warning"}

Kotlin 1.9.20 为 Kotlin/Native 引入了一项新的编译时间优化。将 `klib` 工件编译为原生代码的过程现在支持部分增量编译。

在调试模式下将 Kotlin 源代码编译为原生二进制文件时，编译会经历两个阶段：

1. 源代码编译为 `klib` 工件。
2. `klib` 工件连同依赖项一起编译为二进制文件。

为了优化第二阶段的编译时间，团队已经为依赖项实现了编译器缓存。它们只需编译为原生代码一次，并在每次编译二进制文件时复用结果。但是，由项目源码构建的 `klib` 工件在每次项目更改时总是会完全重新编译为原生代码。

引入新的增量编译后，如果项目模块的更改仅导致源代码部分重新编译为 `klib` 工件，那么也只有 `klib` 的对应部分会进一步重新编译为二进制文件。

要启用增量编译，请在 `gradle.properties` 文件中添加以下选项：

```none
kotlin.incremental.native=true
```

如果遇到任何问题，请将此类情况反馈至 [YouTrack](https://kotl.in/issue)。

### 管理库链接问题 {id="managing-library-linkage-issues"}

此版本改进了 Kotlin/Native 编译器处理 Kotlin 库中链接问题的方式。错误消息现在包含更具可读性的声明，因为它们使用签名名称代替了哈希值，帮助你更轻松地发现并修复问题。以下是一个示例：

```text
No function found for symbol 'org.samples/MyClass.removedFunction|removedFunction(kotlin.Int;kotlin.String){}[0]'
```
Kotlin/Native 编译器会检测第三方 Kotlin 库之间的链接问题并在运行时报错。当一个第三方 Kotlin 库的作者对另一个第三方 Kotlin 库所使用的实验性 API 进行了不兼容的更改时，你可能会遇到此类问题。

从 Kotlin 1.9.20 开始，编译器默认在静默模式下检测链接问题。你可以在项目中调整此设置：

* 如果希望在编译日志中记录这些问题，请使用 `-Xpartial-linkage-loglevel=WARNING` 编译器选项启用警告。
* 也可以使用 `-Xpartial-linkage-loglevel=ERROR` 将报告的警告严重级别提升为编译错误。在这种情况下，编译将失败，并且你会在编译日志中获得所有错误。使用此选项可更仔细地检查链接问题。

```kotlin
// 在 Gradle 构建文件中传递编译器选项的示例：
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                // 将链接问题作为警告报告：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=WARNING")

                // 将链接警告提升为错误：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")
            }
        }
    }
}
```

如果你在使用此功能时遇到意外问题，随时可以使用 `-Xpartial-linkage=disable` 编译器选项停用它。请随时向[我们的问题跟踪器](https://kotl.in/issue)报告此类情况。

### 类构造函数调用时初始化伴生对象 {id="companion-object-initialization-on-class-constructor-calls"}

从 Kotlin 1.9.20 开始，Kotlin/Native 后端会在类构造函数中调用伴生对象的静态初始化程序：

```kotlin
class Greeting {
    companion object {
        init {
            print("Hello, Kotlin!") 
        }
    }
}

fun main() {
    val start = Greeting() // 打印 "Hello, Kotlin!"
}
```

该行为现在与 Kotlin/JVM 保持一致：在 Kotlin/JVM 中，伴生对象会在加载（解析）符合 Java 静态初始化程序语义的对应类时进行初始化。

由于该功能的实现在各平台之间更加一致，因此在 Kotlin 多平台项目中共享代码变得更加容易。

### 所有 cinterop 声明必须显式启用 {id="opt-in-requirement-for-all-cinterop-declarations"}

从 Kotlin 1.9.20 开始，由 `cinterop` 工具从 C 和 Objective-C 库（如 libcurl 和 libxml）生成的所有 Kotlin 声明都标记有 `@ExperimentalForeignApi`。如果缺少 opt-in 注解，你的代码将无法编译。

这一要求反映了导入 C 和 Objective-C 库的[实验性 (Experimental)](components-stability.md#stability-levels-explained) 状态。我们建议你将其使用限制在项目的特定区域。一旦我们开始稳定该导入机制，这将使你的迁移更加容易。

> 对于随 Kotlin/Native 附带的原生平台库（如 Foundation、UIKit 和 POSIX），只有它们的部分 API 需要使用 `@ExperimentalForeignApi` 进行 opt-in。在这些情况下，你会收到带有 opt-in 要求的警告。
>
{style="note"}

### 链接器错误的自定义消息 {id="custom-message-for-linker-errors"}

如果你是库作者，现在可以通过自定义消息帮助你的用户解决链接器错误。

如果你的 Kotlin 库依赖于 C 或 Objective-C 库（例如通过使用 [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)），其用户需要在本地计算机上拥有这些依赖库，或者在项目构建脚本中显式配置它们。如果不是这种情况，用户以前会收到令人困惑的“Framework not found”消息。

现在，你可以在编译失败消息中提供具体的说明或链接。为此，请向 `cinterop` 传递 `-Xuser-setup-hint` 编译器选项，或在 `.def` 文件中添加 `userSetupHint=message` 属性。

### 移除旧版内存管理器 {id="removal-of-the-legacy-memory-manager"}

[新的内存管理器](native-memory-manager.md)在 Kotlin 1.6.20 中引入，并在 1.7.20 中成为默认设置。从那时起，它不断获得更新和性能改进，并已成为稳定版 (Stable)。

现在是时候完成弃用周期并移除旧版内存管理器了。如果你仍在使用它，请从 `gradle.properties` 中移除 `kotlin.native.binary.memoryModel=strict` 选项，并按照我们的[迁移指南](native-migration-guide.md)进行必要的更改。

### 调整目标层级 (Target Tiers) 策略 {id="change-to-our-target-tiers-policy"}

我们决定提高对[第 1 层支持 (Tier 1)](native-target-support.md#tier-1) 的要求。Kotlin 团队现在致力于在编译器各版本之间为符合第 1 层条件的目标提供源码与二进制兼容性。它们还必须定期通过 CI 工具进行测试，确保能够正常编译和运行。目前，macOS 主机上的第 1 层包含以下目标：

* `macosX64`
* `macosArm64`
* `iosSimulatorArm64`
* `iosX64`

在 Kotlin 1.9.20 中，我们还移除了一些之前已弃用的目标，即：

* `iosArm32`
* `watchosX86`
* `wasm32`
* `mingwX86`
* `linuxMips32`
* `linuxMipsel32`

查看当前[受支持目标的完整列表](native-target-support.md)。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.9.20 专注于 Kotlin Multiplatform 的稳定性，并通过新的项目向导和其他显著功能在改善开发者体验方面迈出了新的一步：

* [Kotlin Multiplatform 现已稳定 (Stable)](#kotlin-multiplatform-is-stable)
* [用于配置多平台项目的模板](#template-for-configuring-multiplatform-projects)
* [新项目向导](#new-project-wizard)
* [完全支持 Gradle 配置缓存](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [在 Gradle 中更轻松地配置新标准库版本](#easier-configuration-of-new-standard-library-versions-in-gradle)
* [默认支持第三方 cinterop 库](#default-support-for-third-party-cinterop-libraries)
* [Compose Multiplatform 项目支持 Kotlin/Native 编译缓存](#support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects)
* [兼容性指南](#compatibility-guidelines)

### Kotlin Multiplatform 现已稳定 (Stable) {id="kotlin-multiplatform-is-stable"}

1.9.20 版本的发布标志着 Kotlin 演进中的一个重要里程碑：[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 终于进入稳定阶段 (Stable)。这意味着该技术可以安全地用于你的项目中，并且完全可用于生产环境。这还意味着 Kotlin Multiplatform 的后续开发将继续遵循我们严格的[向后兼容性规则](https://kotlinfoundation.org/language-committee-guidelines/)。

请注意，Kotlin Multiplatform 的一些高级功能仍在演进中。在使用它们时，你将收到描述当前功能稳定性状态的警告。在 IntelliJ IDEA 中使用任何实验性功能之前，你需要在 **Settings** | **Advanced Settings** | **Kotlin** | **Experimental Multiplatform** 中显式启用它。

* 访问 [Kotlin 博客](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)以详细了解 Kotlin Multiplatform 的稳定化及未来规划。
* 查看 [Multiplatform 兼容性指南](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)，了解在走向稳定化的过程中做出了哪些重大变更。
* 阅读关于 [expect 和 actual 声明机制](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)的内容，这是 Kotlin Multiplatform 的重要组成部分，在本版本中也已部分稳定。

### 用于配置多平台项目的模板 {id="template-for-configuring-multiplatform-projects"}

从 Kotlin 1.9.20 开始，Kotlin Gradle 插件会自动为常见的多平台场景创建共享源集。如果你的项目属于这些场景之一，则无需手动配置源集层次结构。只需显式指定项目所需的目标即可。

得益于默认层次结构模板——Kotlin Gradle 插件的一项新功能，设置变得更加简单。它是内置在插件中的预定义源集层次结构模板。它包含 Kotlin 为你声明的目标自动创建的中间源集。[查看完整模板](#see-the-full-hierarchy-template)。

#### 更轻松地创建项目 {id="create-your-project-easier"}

考虑一个同时面向 Android 和 iPhone 设备并在搭载 Apple 芯片的 MacBook 上开发的多平台项目。对比该项目在不同 Kotlin 版本之间的设置方式：

<table>
   <tr>
       <td>Kotlin 1.9.0 及更早版本（标准设置）</td>
       <td>Kotlin 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        val commonMain by getting

        val iosMain by creating {
            dependsOn(commonMain)
        }

        val iosArm64Main by getting {
            dependsOn(iosMain)
        }

        val iosSimulatorArm64Main by getting {
            dependsOn(iosMain)
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    // iosMain 源集会自动创建
}
```

</td>
</tr>
</table>

请注意，使用默认层次结构模板如何显著减少了设置项目所需的模板代码量。

当你在代码中声明 `androidTarget`、`iosArm64` 和 `iosSimulatorArm64` 目标时，Kotlin Gradle 插件会从模板中找到合适的共享源集并为你创建。生成的层次结构如下所示：

![使用默认目标层次结构的示例](default-hierarchy-example.svg){thumbnail="true" width="350" thumbnail-same-file="true"}

绿色源集会被实际创建并包含在项目中，而来自默认模板的灰色源集则被忽略。

#### 源集代码补全 {id="use-completion-for-source-sets"}

为了更轻松地处理已创建的项目结构，IntelliJ IDEA 现在为使用默认层次结构模板创建的源集提供补全：

<img src="multiplatform-hierarchy-completion.animated.gif" alt="IDE 中源集名称的代码补全" width="350" preview-src="multiplatform-hierarchy-completion.png"/>

如果你尝试访问因未声明对应目标而并不存在的源集，Kotlin 也会发出警告。在下面的示例中，没有 JVM 目标（只有 `androidTarget`，两者并不相同）。但我们尝试使用 `jvmMain` 源集看看会发生什么：

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        jvmMain {
        }
    }
}
```

在这种情况下，Kotlin 会在构建日志中报告警告：

```none
w: Accessed 'source set jvmMain' without registering the jvm target:
  kotlin {
      jvm() /* <- register the 'jvm' target */

      sourceSets.jvmMain.dependencies {

      }
  }
```

#### 设置目标层次结构 {id="set-up-the-target-hierarchy"}

从 Kotlin 1.9.20 开始，默认层次结构模板会自动启用。在大多数情况下，无需额外设置。

但是，如果你正在迁移 1.9.20 之前创建的现有项目，并且此前曾通过 `dependsOn()` 调用手动引入了中间源，则可能会遇到警告。要解决此问题，请执行以下操作：

* 如果你的中间源集当前已被默认层次结构模板覆盖，请移除所有手动的 `dependsOn()` 调用以及通过 `by creating` 结构创建的源集。

  要查看所有默认源集的列表，请参阅[完整层次结构模板](#see-the-full-hierarchy-template)。

* 如果你想要默认层次结构模板未提供的额外源集（例如在 macOS 和 JVM 目标之间共享代码的源集），请通过显式调用 `applyDefaultHierarchyTemplate()` 重新应用模板来调整层次结构，并像往常一样使用 `dependsOn()` 手动配置额外的源集：

  ```kotlin
  kotlin {
      jvm()
      macosArm64()
      iosArm64()
      iosSimulatorArm64()

      // 显式应用默认层次结构。它将创建例如 iosMain 源集：
      applyDefaultHierarchyTemplate()

      sourceSets {
          // 创建额外的 jvmAndMacos 源集
          val jvmAndMacos by creating {
              dependsOn(commonMain.get())
          }

          macosArm64Main.get().dependsOn(jvmAndMacos)
          jvmMain.get().dependsOn(jvmAndMacos)
      }
  }
  ```

* 如果项目中已经存在与模板生成的源集完全同名、但在不同目标组合之间共享的源集，目前无法修改模板源集之间的默认 `dependsOn` 关系。

  此时你可以选择在默认层次结构模板或手动创建的源集中为你的需求寻找其他源集。另一种选择是完全停用该模板。

  要停用模板，请在 `gradle.properties` 中添加 `kotlin.mpp.applyDefaultHierarchyTemplate=false`，并手动配置所有其他源集。

  我们目前正在开发用于创建自定义层次结构模板的 API，以简化此类情况下的设置过程。

#### 查看完整层次结构模板 {initial-collapse-state="collapsed" collapsible="true" id="see-the-full-hierarchy-template"}

当你声明项目要编译的目标时，插件会相应地从模板中选取共享源集并在项目中创建它们。

![默认层次结构模板](full-template-hierarchy.svg)

> 此示例仅显示项目的生产部分，省略了 `Main` 后缀（例如，使用 `common` 代替 `commonMain`）。不过，对于 `*Test` 源集，规则完全相同。
>
{style="tip"}

### 新项目向导 {id="new-project-wizard"}

JetBrains 团队推出了一种创建跨平台项目的新方式——[Kotlin Multiplatform Web 向导](https://kmp.jetbrains.com)。

这个新 Kotlin Multiplatform 向导的第一个实现涵盖了最流行的 Kotlin Multiplatform 用例。它吸取了关于以往项目模板的所有反馈，并使架构尽可能健壮和可靠。

新向导采用了分布式架构，使我们能够拥有统一的后端和不同的前端，Web 版本是迈出的第一步。我们正在考虑在未来实现 IDE 版本并创建命令行工具。在 Web 上，你始终可以获得最新版本的向导，而在 IDE 中则需要等待下一次发布。

借助新向导，项目设置比以往任何时候都更加容易。你可以根据需要定制项目，选择用于移动端、服务端和桌面开发的目标平台。我们还计划在未来的版本中添加 Web 开发支持。

<img src="multiplatform-web-wizard.png" alt="Multiplatform Web 向导" width="400"/>

新项目向导现在是使用 Kotlin 创建跨平台项目的首选方式。从 1.9.20 开始，Kotlin 插件不再在 IntelliJ IDEA 中提供 **Kotlin Multiplatform** 项目向导。

新向导将轻松引导你完成初始设置，使入门过程更加顺畅。如果遇到任何问题，请向 [YouTrack](https://kotl.in/issue) 报告，以帮助我们改善向导的使用体验。

<a href="https://kmp.jetbrains.com">
   <img src="multiplatform-create-project-button.png" alt="创建项目" style="block"/>
</a>

### Kotlin Multiplatform 完全支持 Gradle 配置缓存 {id="full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform"}

此前，我们推出了 Gradle 配置缓存的[预览版](whatsnew19.md#preview-of-the-gradle-configuration-cache)，该功能适用于 Kotlin 多平台库。在 1.9.20 中，Kotlin Multiplatform 插件更进一步。

它现在支持 [Kotlin CocoaPods Gradle 插件](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html)中的 Gradle 配置缓存，以及 Xcode 构建所需的集成任务（例如 `embedAndSignAppleFrameworkForXcode`）。

现在所有多平台项目都可以享受更短构建时间带来的好处。Gradle 配置缓存通过复用后续构建中配置阶段的结果来加快构建过程。有关更多详细信息和设置说明，请参阅 [Gradle 文档](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)。

### 在 Gradle 中更轻松地配置新标准库版本 {id="easier-configuration-of-new-standard-library-versions-in-gradle"}

创建多平台项目时，会自动向每个源集添加标准库 (`stdlib`) 依赖项。这是开始多平台项目的最简单方法。

此前，如果你想手动配置对标准库的依赖项，需要为每个源集单独配置。从 `kotlin-stdlib:1.9.20` 开始，你只需在 `commonMain` 根源集中配置**一次**依赖项：

<table>
   <tr>
       <td>标准库版本 1.9.10 及更早版本</td>
       <td>标准库版本 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    sourceSets {
        // 用于 common 源集
        val commonMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-common:1.9.10")
            }
        }

        // 用于 JVM 源集
        val jvmMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.10")
            }
        }

        // 用于 JS 源集
        val jsMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-js:1.9.10")
            }
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    sourceSets {
        commonMain {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.20")
            }
        }
    }
}
```

</td>
</tr>
</table>

这一变化的实现归功于标准库的 Gradle 元数据中包含的新信息。这使 Gradle 能够自动解析其他源集的正确标准库工件。

### 默认支持第三方 cinterop 库 {id="default-support-for-third-party-cinterop-libraries"}

Kotlin 1.9.20 为应用了 [Kotlin CocoaPods Gradle](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) 插件的项目中的所有 cinterop 依赖项添加了默认支持（无需手动选择启用）。

这意味着你现在可以共享更多原生代码，而不受特定于平台的依赖项限制。例如，你可以将[对 Pod 库的依赖项](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-libraries.html)添加到 `iosMain` 共享源集。

此前，这仅适用于随 Kotlin/Native 发行版附带的[特定于平台的库](native-platform-libs.md)（例如 Foundation、UIKit 和 POSIX）。现在，所有第三方 Pod 库在共享源集中默认均可用。你不再需要指定单独的 Gradle 属性来支持它们。

### Compose Multiplatform 项目支持 Kotlin/Native 编译缓存 {id="support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects"}

此版本解决了 Compose Multiplatform 编译器插件的兼容性问题，该问题主要影响面向 iOS 的 Compose Multiplatform 项目。

为了解决此问题，此前必须使用 `kotlin.native.cacheKind=none` Gradle 属性来停用缓存。然而，这种变通方法带来了性能代价：由于 Kotlin/Native 编译器中的缓存不起作用，编译时间变慢了。

现在该问题已解决，你可以从 `gradle.properties` 文件中移除 `kotlin.native.cacheKind=none`，并在 Compose Multiplatform 项目中享受更快的编译时间。

有关缩短编译时间的更多提示，请参阅 [Kotlin/Native 文档](native-improving-compilation-time.md)。

### 兼容性指南 {id="compatibility-guidelines"}

配置项目时，请检查 Kotlin Multiplatform Gradle 插件与可用 Gradle、Xcode 和 Android Gradle 插件 (AGP) 版本的兼容性：

| Kotlin Multiplatform Gradle 插件 | Gradle | Android Gradle 插件 | Xcode |
|---------------------------|------|----|----|
| 1.9.20        | 7.5 及更高版本 | 7.4.2–8.2 | 15.0。详见下文 |

从本版本开始，推荐的 Xcode 版本为 15.0。随 Xcode 15.0 一起提供的库已得到完全支持，你可以从 Kotlin 代码中的任何位置访问它们。

不过，Xcode 14.3 在大多数情况下应该仍然可以正常工作。请记住，如果你在本地计算机上使用 14.3 版本，随 Xcode 15 一起提供的库将可见但不可访问。

## Kotlin/Wasm {id="kotlin-wasm"}

在 1.9.20 中，Kotlin Wasm 达到了 [Alpha 级别](components-stability.md)的稳定性。

* [与 Wasm GC 阶段 4 和最终操作码兼容](#compatibility-with-wasm-gc-phase-4-and-final-opcodes)
* [新增 `wasm-wasi` 目标，并将 `wasm` 目标重命名为 `wasm-js`](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [标准库支持 WASI API](#support-for-the-wasi-api-in-the-standard-library)
* [Kotlin/Wasm API 改进](#kotlin-wasm-api-improvements)

> Kotlin Wasm 处于 [Alpha](components-stability.md) 阶段。
> 它可能随时发生变化。请仅用于评估目的。
>
> 我们非常期待你在 [YouTrack](https://kotl.in/issue) 上提供反馈。
>
{style="note"}

### 与 Wasm GC 阶段 4 和最终操作码兼容 {id="compatibility-with-wasm-gc-phase-4-and-final-opcodes"}

Wasm GC 进入最终阶段，需要更新操作码（用于二进制表示的常数值）。Kotlin 1.9.20 支持最新的操作码，因此我们强烈建议将你的 Wasm 项目更新到最新的 Kotlin 版本。
我们还建议在支持 Wasm 的环境中使用最新版本的浏览器：
* Chrome 和基于 Chromium 的浏览器为 119 或更高版本。
* Firefox 为 119 或更高版本。请注意，在 Firefox 119 中，你需要[手动开启 Wasm GC](wasm-faq.md)。

### 新增 wasm-wasi 目标，并将 wasm 目标重命名为 wasm-js {id="new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js"}

在此版本中，我们为 Kotlin/Wasm 引入了一个新目标——`wasm-wasi`。我们还将 `wasm` 目标重命名为 `wasm-js`。
在 Gradle DSL 中，这些目标分别以 `wasmWasi {}` 和 `wasmJs {}` 的形式提供。

要在项目中使用这些目标，请更新 `build.gradle.kts` 文件：

```kotlin
kotlin {
    wasmWasi {
        // ...
    }
    wasmJs {
        // ...
    }
}
```

之前引入的 `wasm {}` 代码块已被弃用，取而代之的是 `wasmJs {}`。

要迁移现有的 Kotlin/Wasm 项目，请执行以下操作：
* 在 `build.gradle.kts` 文件中，将 `wasm {}` 代码块重命名为 `wasmJs {}`。
* 在项目结构中，将 `wasmMain` 目录重命名为 `wasmJsMain`。

### 标准库支持 WASI API {id="support-for-the-wasi-api-in-the-standard-library"}

在此版本中，我们加入了对 [WASI](https://github.com/WebAssembly/WASI)（Wasm 平台的系统接口）的支持。
WASI 支持通过提供一组用于访问系统资源的标准 API，使你更容易在浏览器之外使用 Kotlin/Wasm（例如在服务端应用程序中）。此外，WASI 提供了基于能力的安全性——访问外部资源时的另一层安全保护。

要运行 Kotlin/Wasm 应用程序，你需要一个支持 Wasm 垃圾回收 (GC) 的虚拟机，例如 Node.js 或 Deno。Wasmtime、WasmEdge 等目前仍在致力于实现对 Wasm GC 的完全支持。

要导入 WASI 函数，请使用 `@WasmImport` 注解：

```kotlin
import kotlin.wasm.WasmImport

@WasmImport("wasi_snapshot_preview1", "clock_time_get")
private external fun wasiRawClockTimeGet(clockId: Int, precision: Long, resultPtr: Int): Int
```

[你可以在我们的 GitHub 仓库中找到完整的示例](https://github.com/Kotlin/kotlin-wasm-examples/tree/main/wasi-example)。

> 面向 `wasmWasi` 目标时，无法使用[与 JavaScript 的互操作性](wasm-js-interop.md)。
>
{style="note"}

### Kotlin/Wasm API 改进 {id="kotlin-wasm-api-improvements"}

此版本对 Kotlin/Wasm API 进行了多项使用体验上的改进。
例如，DOM 事件监听器不再要求返回值：

<table>
   <tr>
       <td>1.9.20 之前</td>
       <td>1.9.20 中</td>
   </tr>
   <tr>
<td>

```kotlin
fun main() {
    window.onload = {
        document.body?.sayHello()
        null
    }
}
```

</td>
<td>

```kotlin
fun main() {
    window.onload = { document.body?.sayHello() }
}
```

</td>
</tr>
</table>

## Gradle {id="gradle"}

Kotlin 1.9.20 完全兼容 Gradle 6.8.3 到 8.1 版本。你也可以使用直到最新发布的 Gradle 版本，但如果这样做，请记住可能会遇到弃用警告，或者某些新的 Gradle 功能可能无法正常工作。

该版本带来了以下变更：
* [支持测试固件 (test fixtures) 访问 internal 声明](#support-for-test-fixtures-to-access-internal-declarations)
* [用于配置 Konan 目录路径的新属性](#new-property-to-configure-paths-to-konan-directories)
* [Kotlin/Native 任务的新构建报告指标](#new-build-report-metrics-for-kotlin-native-tasks)

### 支持测试固件 (test fixtures) 访问 internal 声明 {id="support-for-test-fixtures-to-access-internal-declarations"}

在 Kotlin 1.9.20 中，如果你使用 Gradle 的 `java-test-fixtures` 插件，你的[测试固件 (test fixtures)](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures) 现在可以访问主源集类中的 `internal` 声明。此外，任何测试源码也都可以查看测试固件类中的任何 `internal` 声明。

### 用于配置 Konan 目录路径的新属性 {id="new-property-to-configure-paths-to-konan-directories"}

在 Kotlin 1.9.20 中，引入了 `konan.data.dir` Gradle 属性来自定义指向 `~/.konan` 目录的路径，这样你就不必通过环境变量 `KONAN_DATA_DIR` 来配置它了。

或者，你也可以使用 `-Xkonan-data-dir` 编译器选项，通过 `cinterop` 和 `konanc` 工具配置指向 `~/.konan` 目录的自定义路径。

### Kotlin/Native 任务的新构建报告指标 {id="new-build-report-metrics-for-kotlin-native-tasks"}

在 Kotlin 1.9.20 中，Gradle 构建报告现在包含针对 Kotlin/Native 任务的指标。以下是包含这些指标的构建报告示例：

```none
Total time for Kotlin tasks: 20.81 s (93.1 % of all tasks time)
Time   |% of Kotlin time|Task                            
15.24 s|73.2 %          |:compileCommonMainKotlinMetadata
5.57 s |26.8 %          |:compileNativeMainKotlinMetadata

Task ':compileCommonMainKotlinMetadata' finished in 15.24 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 15.24 s
  Spent time before task action: 0.16 s
  Task action before worker execution: 0.21 s
  Run native in process: 2.70 s
    Run entry point: 2.64 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:17

Task ':compileNativeMainKotlinMetadata' finished in 5.57 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 5.57 s
  Spent time before task action: 0.04 s
  Task action before worker execution: 0.02 s
  Run native in process: 1.48 s
    Run entry point: 1.47 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:32
```

此外，`kotlin.experimental.tryK2` 构建报告现在包含已编译的任何 Kotlin/Native 任务，并列出所使用的语言版本：

```none
##### 'kotlin.experimental.tryK2' results #####
:lib:compileCommonMainKotlinMetadata: 2.0 language version
:lib:compileKotlinJvm: 2.0 language version
:lib:compileKotlinIosArm64: 2.0 language version
:lib:compileKotlinIosSimulatorArm64: 2.0 language version
:lib:compileKotlinLinuxX64: 2.0 language version
:lib:compileTestKotlinJvm: 2.0 language version
:lib:compileTestKotlinIosSimulatorArm64: 2.0 language version
:lib:compileTestKotlinLinuxX64: 2.0 language version
##### 100% (8/8) tasks have been compiled with Kotlin 2.0 #####
```

> 如果你使用 Gradle 8.0，可能会遇到一些构建报告相关的问题，尤其是在启用了 Gradle 配置缓存的情况下。这是一个已知问题，已在 Gradle 8.1 及更高版本中修复。
>
{style="note"}

## 标准库 {id="standard-library"}

在 Kotlin 1.9.20 中，[Kotlin/Native 标准库已进入稳定阶段 (Stable)](#the-kotlin-native-standard-library-becomes-stable)，并包含一些新功能：
* [替代 Enum 类的 values 泛型函数](#replacement-of-the-enum-class-values-generic-function)
* [提升了 Kotlin/JS 中 HashMap 操作的性能](#improved-performance-of-hashmap-operations-in-kotlin-js)

### 替代 Enum 类的 values 泛型函数 {id="replacement-of-the-enum-class-values-generic-function"}

> 此功能处于[实验性阶段 (Experimental)](components-stability.md#stability-levels-explained)。它可能随时被放弃或更改。
> 需要显式启用（详见下文）。请仅用于评估目的。我们非常期待你在 [YouTrack](https://kotl.in/issue) 上提供反馈。
>
{style="warning"}

在 Kotlin 1.9.0 中，枚举类的 `entries` 属性已成为稳定版。`entries` 属性是合成的 `values()` 函数的现代化且高效的替代方案。作为 Kotlin 1.9.20 的一部分，泛型 `enumValues<T>()` 函数有了替代品：`enumEntries<T>()`。

> `enumValues<T>()` 函数仍然受支持，但我们建议你改用 `enumEntries<T>()` 函数，因为它的性能开销更小。每次调用 `enumValues<T>()` 时，都会创建一个新数组；而每次调用 `enumEntries<T>()` 时，每次返回的都是同一个列表，效率要高得多。
>
{style="tip"}

例如：

```kotlin
enum class RGB { RED, GREEN, BLUE }

@OptIn(ExperimentalStdlibApi::class)
inline fun <reified T : Enum<T>> printAllValues() {
    print(enumEntries<T>().joinToString { it.name })
}

printAllValues<RGB>()
// RED, GREEN, BLUE
```

#### 如何启用 enumEntries 函数 {id="how-to-enable-the-enumentries-function"}

要尝试此功能，请使用 `@OptIn(ExperimentalStdlibApi)` 进行显式启用，并使用语言版本 1.9 或更高版本。如果使用最新版本的 Kotlin Gradle 插件，则无需指定语言版本即可测试该功能。

### Kotlin/Native 标准库进入稳定阶段 (Stable) {id="the-kotlin-native-standard-library-becomes-stable"}

在 Kotlin 1.9.0 中，我们[解释了](whatsnew19.md#the-kotlin-native-standard-library-s-journey-towards-stabilization)为推进 Kotlin/Native 标准库迈向稳定化目标所采取的措施。在 Kotlin 1.9.20 中，我们终于完成了这项工作，使 Kotlin/Native 标准库达到稳定版 (Stable)。以下是本版本的一些亮点：

* [`Vector128`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/-vector128/) 类已从 `kotlin.native` 包移动到 `kotlinx.cinterop` 包。
* 作为 Kotlin 1.9.0 一部分引入的 `ExperimentalNativeApi` 和 `NativeRuntimeApi` 注解的 opt-in 要求级别已从 `WARNING` 提升为 `ERROR`。
* Kotlin/Native 集合现在可以检测并发修改，例如在 [`ArrayList`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-array-list/) 和 [`HashMap`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-hash-map/) 集合中。
* 来自 `Throwable` 类的 [`printStackTrace()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-throwable/print-stack-trace.html) 函数现在打印到 `STDERR` 而不是 `STDOUT`。
  > `printStackTrace()` 的输出格式尚未稳定，可能会发生变更。
  >
  {style="warning"}

#### 原子操作 (Atomics) API 的改进 {id="improvements-to-the-atomics-api"}

在 Kotlin 1.9.0 中，我们提到当 Kotlin/Native 标准库达到稳定时，Atomics API 也将准备好进入稳定阶段。Kotlin 1.9.20 包含以下附加变更：

* 引入了实验性的 `AtomicIntArray`、`AtomicLongArray` 和 `AtomicArray<T>` 类。这些新类专门设计为与 Java 的原子数组保持一致，以便将来可以将它们包含在通用标准库中。
  > `AtomicIntArray`、`AtomicLongArray` 和 `AtomicArray<T>` 类处于[实验性阶段 (Experimental)](components-stability.md#stability-levels-explained)。它们可能随时被放弃或更改。要尝试它们，请使用 `@OptIn(ExperimentalStdlibApi)` 进行显式启用。请仅用于评估目的。我们非常期待你在 [YouTrack](https://kotl.in/issue) 上提供反馈。
  >
  {style="warning"}
* 在 `kotlin.native.concurrent` 包中，在 Kotlin 1.9.0 中弃用级别为 `WARNING` 的 Atomics API，其弃用级别已提升为 `ERROR`。
* 在 `kotlin.concurrent` 包中，弃用级别为 `ERROR` 的 [`AtomicInt`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-int/index.html) 和 [`AtomicLong`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-long/index.html) 类的成员函数已被移除。
* `AtomicReference` 类所有的[成员函数](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-reference/#functions)现在都使用原子内建函数 (atomic intrinsic functions)。

有关 Kotlin 1.9.20 中所有变更的更多信息，请参阅我们的 [YouTrack 工单](https://youtrack.jetbrains.com/issue/KT-61028/Behavioural-changes-to-the-Native-stdlib-API)。

### 提升了 Kotlin/JS 中 HashMap 操作的性能 {id="improved-performance-of-hashmap-operations-in-kotlin-js"}

Kotlin 1.9.20 提升了 Kotlin/JS 中 `HashMap` 操作的性能并减少了其内存占用。在底层，Kotlin/JS 已将其内部实现更改为开放寻址法 (open addressing)。这意味着在执行以下操作时，你应该会看到性能提升：
* 向 `HashMap` 中插入新元素。
* 在 `HashMap` 中搜索现有元素。
* 遍历 `HashMap` 中的键或值。

## 文档更新 {id="documentation-updates"}

Kotlin 文档经历了一些显著的更新：
* [JVM 元数据](https://kotlinlang.org/api/kotlinx-metadata-jvm/) API 参考——了解如何通过 Kotlin/JVM 解析元数据。
* [时间测量指南](time-measurement.md)——了解如何在 Kotlin 中计算和测量时间。
* [Kotlin 之旅](kotlin-tour-welcome.md)中改进的集合章节——通过包含理论与实践的章节学习 Kotlin 编程语言的基础知识。
* [明确不可空类型](generics.md#definitely-non-nullable-types)——了解明确不可空的泛型类型。
* 改进的[数组页面](arrays.md)——了解数组及其使用场景。
* [Kotlin Multiplatform 中的 expect 和 actual 声明](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)——了解 Kotlin Multiplatform 中 expect 与 actual 声明的 Kotlin 机制。

## 安装 Kotlin 1.9.20 {id="install-kotlin-1-9-20"}

### 检查 IDE 版本 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2023.1.x 和 2023.2.x 会自动提示将 Kotlin 插件更新到 1.9.20 版本。IntelliJ IDEA 2023.3 将内置 Kotlin 1.9.20 插件。

Android Studio Hedgehog (231) 和 Iguana (232) 将在即将发布的版本中支持 Kotlin 1.9.20。

新的命令行编译器可在 [GitHub 发布页面](https://github.com/JetBrains/kotlin/releases/tag/v1.9.20)上下载。

### 配置 Gradle 设置 {id="configure-gradle-settings"}

要下载 Kotlin 工件和依赖项，请更新 `settings.gradle(.kts)` 文件以使用 Maven Central 仓库：

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```
{validate="false"}

如果未指定仓库，Gradle 将使用已被弃用的 JCenter 仓库，这可能会导致获取 Kotlin 工件时出现问题。