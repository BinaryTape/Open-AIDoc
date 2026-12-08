[//]: # (title: Kotlin/Native 支持的目标与主机)

本文档介绍了 Kotlin/Native 编译器支持哪些目标（target）与主机（host）。

> 随着后续发展，我们可能会调整支持的目标与主机列表、层级数量及其特性。
>
{style="tip"}

## 目标层级 {id="target-tiers"}

Kotlin/Native 编译器支持多种不同的目标，但对它们的支持程度各有不同。
为了明确这些支持级别，我们根据编译器对它们的支持程度将目标划分为了几个层级（tier）。

层级表格包含以下各列：

* **Gradle 目标名称**：用于在 Kotlin Multiplatform Gradle 插件中启用该目标的[目标名称](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets)。
* **目标三元组**：根据[编译器常用](https://clang.llvm.org/docs/CrossCompilation.html#target-triple)的 `<architecture>-<vendor>-<system>-<abi>` 结构命名的目标名称。
* **运行测试**：指示该目标是否允许用户在 Gradle 和 IDE 中开箱即用地运行测试（请勿与针对目标本身运行的 CI 测试混淆）。
  
  该功能仅在特定目标的原生主机上可用。例如，你只能在 macOS ARM64 主机上运行 `macosArm64` 和 `iosArm64` 测试。

### Tier 1 {id="tier-1"}

* 该目标会定期在 CI 上进行编译和运行测试。
* 我们在[编译器版本之间提供源码和二进制兼容性](https://youtrack.jetbrains.com/issue/KT-42293)。

| Gradle 目标名称         | 目标三元组                     | 运行测试 | 描述                                                          |
|-------------------------|-------------------------------|----------|---------------------------------------------------------------|
| 仅限 Apple macOS 主机： |                               |          |                                                               |
| `macosArm64`            | `aarch64-apple-macos`         | ✅       | Apple 芯片平台上运行的 Apple macOS 12.0 及更高版本             |
| `iosSimulatorArm64`     | `aarch64-apple-ios-simulator` | ✅       | Apple 芯片平台上运行的 Apple iOS 模拟器 15.0 及更高版本         |
| `iosArm64`              | `aarch64-apple-ios`           |          | ARM64 平台上运行的 Apple iOS 和 iPadOS 15.0 及更高版本         |

### Tier 2 {id="tier-2"}

* 该目标会定期在 CI 上进行编译测试，但可能不会自动测试其能否运行。
* 我们会尽最大努力在[编译器版本之间提供源码和二进制兼容性](https://youtrack.jetbrains.com/issue/KT-42293)。

| Gradle 目标名称         | 目标三元组                         | 运行测试 | 描述                                                             |
|-------------------------|-----------------------------------|----------|------------------------------------------------------------------|
| `linuxX64`              | `x86_64-unknown-linux-gnu`        | ✅       | x86_64 平台上的 Linux                                            |
| `linuxArm64`            | `aarch64-unknown-linux-gnu`       |          | ARM64 平台上的 Linux                                             |
| 仅限 Apple macOS 主机： |                                   |          |                                                                  |
| `watchosSimulatorArm64` | `aarch64-apple-watchos-simulator` | ✅       | Apple 芯片平台上运行的 Apple watchOS 模拟器 8.0 及更高版本        |
| `watchosArm64`          | `arm64_32-apple-watchos`          |          | 采用 ILP32 的 ARM64 平台上运行的 Apple watchOS 8.0 及更高版本    |
| `tvosSimulatorArm64`    | `aarch64-apple-tvos-simulator`    | ✅       | Apple 芯片平台上运行的 Apple tvOS 模拟器 15.0 及更高版本          |
| `tvosArm64`             | `aarch64-apple-tvos`              |          | ARM64 平台上运行的 Apple tvOS 15.0 及更高版本                    |

### Tier 3 {id="tier-3"}

* 不保证在 CI 上对该目标进行测试。
* 我们无法承诺不同编译器版本之间的源码和二进制兼容性，尽管针对这些目标的此类变更十分罕见。

> Tier 3 目标目前未处于活跃开发状态，并可能存在破坏性问题。
> 请谨慎使用。
> 
{style="warning"}

| Gradle 目标名称         | 目标三元组                       | 运行测试 | 描述                                                                                     |
|-------------------------|----------------------------------|----------|------------------------------------------------------------------------------------------|
| `mingwX64`              | `x86_64-pc-windows-gnu`          | ✅       | 使用 [MinGW](https://www.mingw-w64.org) 兼容层的 64 位 Windows 10 及更高版本               |
| 仅限 Apple macOS 主机： |                                  |          |                                                                                          |
| `watchosDeviceArm64`    | `aarch64-apple-watchos`          |          | ARM64 平台上运行的 Apple watchOS 8.0 及更高版本                                          |
| `iosX64`                | `x86_64-apple-ios-simulator`     |          | x86-64 平台上运行的 Apple iOS 模拟器 15.0 及更高版本                                     |

### 已弃用的目标 {id="deprecated-targets"}

以下目标已被弃用，并计划移除：

| 目标                 | 开始弃用版本      | 描述                                                                  |
|----------------------|-------------------|-----------------------------------------------------------------------|
| `androidNativeArm32` | Kotlin 2.5.0      | ARM32 平台上的 [Android NDK](https://developer.android.com/ndk)      |
| `androidNativeArm64` | Kotlin 2.5.0      | ARM64 平台上的 [Android NDK](https://developer.android.com/ndk)      |
| `androidNativeX86`   | Kotlin 2.5.0      | x86 平台上的 [Android NDK](https://developer.android.com/ndk)        |
| `androidNativeX64`   | Kotlin 2.5.0      | x86_64 平台上的 [Android NDK](https://developer.android.com/ndk)     |
| `watchosArm32`       | Kotlin 2.4.20     | ARM32 平台上的 Apple watchOS 设备                                     |
| `macosX64`           | Kotlin 2.3.20     | x86_64 平台上的 Apple macOS                                          |
| `watchosX64`         | Kotlin 2.3.20     | x86_64 平台上的 Apple watchOS 64 位模拟器                             |
| `tvosX64`            | Kotlin 2.3.20     | x86_64 平台上的 Apple tvOS 模拟器                                     |
| `linuxArm32Hfp`      | Kotlin 1.8.20     | ARM32 平台上的 Linux                                                 |

### 支持更低的 Apple 目标版本 {id="supporting-lower-apple-target-versions"}

当前，默认支持的 Apple 目标最低版本为：

* iOS 和 tvOS 为 15.0。
* macOS 为 12.0。
* watchOS 为 8.0。

如果你的项目需要支持低于默认版本的版本，请在构建文件中使用 `freeCompilerArgs` 选项：

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### 面向库作者 {id="for-library-authors"}

我们不建议库作者测试比 Kotlin/Native 编译器更多的目标，或提供比其更严格的保证。在考虑对原生目标的支持时，你可以采用以下策略：

* 支持来自 Tier 1、Tier 2 和 Tier 3 的所有目标。
* 定期测试 Tier 1 和 Tier 2 中支持开箱即用运行测试的目标。

Kotlin 团队在官方 Kotlin 库中也采用了这种方法，例如 [kotlinx.coroutines](coroutines-guide.md) 和 [kotlinx.serialization](serialization.md)。

## 主机 {id="hosts"}

Kotlin/Native 编译器支持以下主机：

| 主机操作系统                                       | 构建最终二进制文件                             | 生成 `.klib` 构建工件                                                  |
|----------------------------------------------------|------------------------------------------------|------------------------------------------------------------------------|
| Apple 芯片 (ARM64) 上的 macOS                      | 任何支持的目标                                 | 任何支持的目标                                                         |
| Intel 芯片 (x86_64) 上的 macOS                     | 任何支持的目标                                 | 任何支持的目标                                                         |
| 采用 x86_64 架构的 Linux                           | 除 Apple 目标外的任何支持的目标                | 任何支持的目标，对于 Apple 目标仅限不含 cinterop 依赖项的情况          |
| 采用 x86_64 架构的 Windows（MinGW 工具链）         | 除 Apple 目标外的任何支持的目标                | 任何支持的目标，对于 Apple 目标仅限不含 cinterop 依赖项的情况          |

### 构建最终二进制文件 {id="building-final-binaries"}

若要生成最终二进制文件，你只能在*支持的主机*上针对[支持的目标](#target-tiers)进行编译。例如，你无法在 FreeBSD 或运行于 ARM64 架构的 Linux 计算机上执行此操作。

同样，也无法在 Linux 和 Windows 上为 Apple 目标构建最终二进制文件。

### 生成 `.klib` 构建工件 {id="producing-klib-artifacts"}

通常，Kotlin/Native 允许在任何*支持的主机*上为支持的目标生成 `.klib` 构建工件。

然而，在 Linux 和 Windows 上为 Apple 目标生成工件仍存在一些限制。如果你的项目使用了 [cinterop 依赖项](native-c-interop.md)（包括 [CocoaPods](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)），则必须使用 macOS 主机。

例如，只有在没有 cinterop 依赖项的情况下，你才能在运行于 x86_64 架构的 Windows 计算机上为 `macosArm64` 目标生成 `.klib`。

## 后续步骤 {id="what-s-next"}

* [构建最终原生二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)
* [针对 Apple 目标的编译](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)