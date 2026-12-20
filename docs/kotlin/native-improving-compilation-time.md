[//]: # (title: 优化编译时间的提示)

<show-structure depth="1"/>

Kotlin/Native 编译器一直在持续更新以提升其性能。借助最新的 Kotlin/Native 编译器以及正确配置的构建环境，你可以显著缩短包含 Kotlin/Native 目标的项目的编译时间。

请阅读下文，了解我们关于如何加快 Kotlin/Native 编译过程的提示。

> 你也可以使用我们[准备好的技能 (skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-native-build-performance/SKILL.md)，将构建性能分析交给所选的 AI agent。
> 请注意，AI 的处理结果并非完全可预测。
>
{style="tip"}

## 通用建议 {id="general-recommendations"}

### 使用最新版本的 Kotlin {id="use-the-latest-version-of-kotlin"}

这样，你始终可以获得最新的性能提升。最新的 Kotlin 版本是 %kotlinVersion%。

### 避免创建庞大的类 {id="avoid-creating-huge-classes"}

尽量避免创建在执行期间需要很长时间来编译和加载的庞大类。

### 在多次构建之间保留下载和缓存的组件 {id="preserve-downloaded-and-cached-components-between-builds"}

编译项目时，Kotlin/Native 会下载所需的组件，并将其部分工作结果缓存到 `$USER_HOME/.konan` 目录中。编译器会在后续编译中使用该目录，从而缩短完成编译所需的时间。

在容器（例如 Docker）中或使用持续集成系统进行构建时，编译器可能必须在每次构建时从头创建 `~/.konan` 目录。为避免此步骤，请配置你的环境以在多次构建之间保留 `~/.konan`。例如，使用 `konan.data.dir` Gradle 属性重新定义其位置。

或者，你可以使用 `-Xkonan-data-dir` 编译器选项，通过 `cinterop` 和 `konanc` 工具配置指向该目录的自定义路径。

## Gradle 配置 {id="gradle-configuration"}

使用 Gradle 进行首次编译通常比后续编译耗时更多，因为需要下载依赖项、构建缓存并执行额外步骤。你应该至少构建两次项目，以准确获知实际的编译时间。

以下是配置 Gradle 以获得更佳编译性能的一些建议。

### 增加 Gradle 堆大小 {id="increase-gradle-heap-size"}

要增加 [Gradle 堆大小](https://docs.gradle.org/current/userguide/performance.html#adjust_the_daemons_heap_size)，请将 `org.gradle.jvmargs=-Xmx3g` 添加到你的 `gradle.properties` 文件中。

如果你使用[并行构建](https://docs.gradle.org/current/userguide/performance.html#parallel_execution)，可能需要通过 `org.gradle.workers.max` 属性或 `--max-workers` 命令行选项来选择合适的工作线程数。默认值为 CPU 处理器数量。

### 仅构建必需的二进制文件 {id="build-only-necessary-binaries"}

除非确实需要，否则不要运行构建整个项目的 Gradle 任务（例如 `build` 或 `assemble`）。这些任务会多次构建相同的代码，从而增加编译时间。在典型情况下（例如从 IntelliJ IDEA 运行测试或从 Xcode 启动应用），Kotlin 工具集会避免执行不必要的任务。

如果你的情况或构建配置比较特殊，可能需要自行选择任务：

* `linkDebug*`。在开发期间运行代码时，通常只需要一个二进制文件，因此运行相应的 `linkDebug*` 任务即可。
* `embedAndSignAppleFrameworkForXcode`。由于 iOS 模拟器和设备具有不同的处理器架构，将 Kotlin/Native 二进制文件作为通用（胖/fat）框架分发是一种常见做法。

  但是，在本地开发期间，仅针对当前使用的平台构建 `.framework` 文件速度会更快。
  要构建特定于平台的框架，请使用 [embedAndSignAppleFrameworkForXcode](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html#connect-the-framework-to-your-project) 任务。

### 仅针对必需的目标进行构建 {id="build-only-for-necessary-targets"}

与上述建议类似，不要一次性为所有原生平台构建二进制文件。例如，编译 [XCFramework](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#build-xcframeworks)（使用 `*XCFramework` 任务）会为所有目标构建相同的代码，其耗时会按比例多于针对单一目标进行构建。

如果你的配置确实需要 XCFramework，则可以减少目标的数量。例如，如果你不在基于 Intel 的 Mac 上的 iOS 模拟器中运行此项目，就不需要 `iosX64`。

> 针对不同目标的二进制文件是通过 `linkDebug*$Target` 和 `linkRelease*$Target` Gradle 任务构建的。你可以通过使用 `--scan` 选项运行 Gradle 构建，在构建日志或 [Gradle 构建扫描 (build scan)](https://docs.gradle.org/current/userguide/build_scans.html) 中查看已执行的任务。
>
{style="tip"}

### 不要构建不必要的 release 二进制文件 {id="don-t-build-unnecessary-release-binaries"}

Kotlin/Native 支持两种构建模式：[debug 与 release](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#declare-binaries)。Release 模式经过了高度优化，这会消耗大量时间：编译 release 二进制文件所需的时间比 debug 二进制文件高出一个数量级。

除了实际发布之外，在典型的开发周期中，所有这些优化可能都是不必要的。如果你在开发过程中使用了名称中包含 `Release` 的任务，请考虑将其替换为 `Debug`。同样，例如与其运行 `assembleXCFramework`，不如运行 `assembleSharedDebugXCFramework`。

> Release 二进制文件是通过 `linkRelease*` Gradle 任务构建的。你可以通过使用 `--scan` 选项运行 Gradle 构建，在构建日志或 [Gradle 构建扫描 (build scan)](https://docs.gradle.org/current/userguide/build_scans.html) 中检查它们。
>
{style="tip"}

### 为 release 二进制文件启用缓存 {id="enable-caches-for-release-binaries"}
<primary-label ref="experimental-opt-in"/>

默认情况下，Kotlin/Native 会以链接时优化 (LTO) 模式编译 release 二进制文件：所有模块会被一起编译和优化。这可以使 release 二进制文件在运行时的速度更快，但会显著增加编译时间。

如果你希望优先加快编译速度而不是获得部分编译器优化，可以在 release 模式下启用缓存。要启用缓存，请将以下两个选项都添加到你的 `gradle.properties` 文件中：

```properties
# 允许编译器在 release 模式下使用缓存
kotlin.native.binary.enableReleaseBinaryCache=true
# 使 Kotlin Gradle 插件使用 `-Xauto-cache-from` 及相关选项调用编译器
kotlin.internal.native.enableReleaseBinaryCache=true
```

> 该功能正在积极开发中，因此运行时性能仍有改进空间。性能改进已计划在后续的 Kotlin 版本中推出。
> 
{style="warning"}

### 减小 release 二进制文件的大小 {id="reduce-the-size-of-release-binaries"}
<primary-label ref="experimental-opt-in"/>

要减小 release 二进制文件的大小并缩短构建时间，请尝试[启用二进制选项](native-binary-options.md#how-to-enable) `smallBinary`。

它实际上会在 LLVM 编译阶段将 `-Oz` 设置为编译器的默认优化实参。该选项仍处于[实验性阶段](components-stability.md#stability-levels-explained)，在某些情况下可能会影响运行时性能。

### 不要使用传递导出 {id="don-t-use-transitive-export"}

在许多情况下，使用 [`transitiveExport = true`](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries) 会禁用无效代码消除，因此编译器必须处理大量未使用的代码。这会增加编译时间。相反，应显式使用 `export` 方法来导出所需的项目和依赖项。

### 避免过多导出模块 {id="don-t-export-modules-too-much"}

尽量避免不必要的[模块导出](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries)。每个导出的模块都会对编译时间和二进制文件大小产生负面影响。

### 使用 Gradle 构建缓存 {id="use-gradle-build-caching"}

启用 Gradle [构建缓存](https://docs.gradle.org/current/userguide/build_cache.html)功能：

* **本地构建缓存**。对于本地缓存，请将 `org.gradle.caching=true` 添加到你的 `gradle.properties` 文件中，或在命令行中使用 `--build-cache` 选项运行构建。
* **远程构建缓存**。了解如何针对持续集成环境[配置远程构建缓存](https://docs.gradle.org/current/userguide/build_cache.html#sec:build_cache_configure_remote)。

### 使用 Gradle 配置缓存 {id="use-gradle-configuration-cache"}

Gradle [配置缓存](https://docs.gradle.org/current/userguide/configuration_cache.html)通过缓存配置阶段的结果来提升构建性能。它还支持在单个项目内并行执行独立任务，并隐式启用 `org.gradle.parallel` 属性，从而允许跨不同项目的任务[并行执行](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)。

要使用 Gradle 配置缓存，请将 `org.gradle.configuration-cache=true` 属性添加到你的 `gradle.properties` 文件中。

> 配置缓存还会启用 `link*` 任务的并行运行，这可能会对计算机造成较重的负载，特别是在 CPU 核心数量较多的情况下。该问题将在 [KT-70915](https://youtrack.jetbrains.com/issue/KT-70915) 中解决。
>
{style="note"}

### 重新启用之前禁用的功能 {id="enable-previously-disabled-features"}

你过去可能禁用过某些 Kotlin/Native 功能以临时解决构建问题。例如：

* `kotlin.native.disableCompilerDaemon=true` 会禁用 [Gradle daemon](https://docs.gradle.org/current/userguide/gradle_daemon.html)。
* `disableNativeCache` 会禁用[编译缓存](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#binaries)。

最初需要这些变通方案的问题可能已经得到修复。如果你的 `gradle.properties` 文件或 Gradle 构建文件中包含这些内容，请将其移除并检查构建是否能够顺利完成。

### 尝试 klib 工件的增量编译 {id="try-incremental-compilation-of-klib-artifacts"}
<primary-label ref="beta"/>

借助增量编译，如果项目模块生成的 `klib` 工件只有一部分发生更改，则仅重新编译 `klib` 的该部分为二进制文件。

该功能目前处于 [Beta](components-stability.md#stability-levels-explained) 阶段。要启用它，请将以下选项添加到你的 `gradle.properties` 文件中：

```properties
kotlin.incremental.native=true
```

如果遇到任何问题，请在 [YouTrack 中创建问题](https://kotl.in/issue)。

## Windows 配置 {id="windows-configuration"}

Windows 安全中心可能会降低 Kotlin/Native 编译器的速度。你可以通过将 `.konan` 目录（默认位于 `%\USERPROFILE%`）添加到 Windows 安全中心的排除项中来避免这种情况。了解如何[向 Windows 安全中心添加排除项](https://support.microsoft.com/en-us/windows/add-an-exclusion-to-windows-security-811816c0-4dfd-af4a-47e4-c301afe13b26)。

## LLVM 配置 {id="llvm-configuration"}
<primary-label ref="advanced"/>

如果上述提示对优化编译时间没有帮助，请考虑[自定义 LLVM 后端](native-llvm-passes.md)。