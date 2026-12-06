[//]: # (title: Kotlin 1.9.0 的最新变化)

<web-summary>阅读 Kotlin 1.9.0 发布说明，涵盖新增语言功能、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及对 Gradle 和 Maven 的构建工具支持。</web-summary>

_[发布日期：2023 年 7 月 6 日](releases.md#release-history)_

Kotlin 1.9.0 版本现已发布，适用于 JVM 的 K2 编译器目前已进入 **Beta** 阶段。此外，以下是本次发布的一些主要亮点：

* [Kotlin K2 编译器的新更新](#new-kotlin-k2-compiler-updates)
* [枚举类 values 函数的稳定替代方案](#stable-replacement-of-the-enum-class-values-function)
* [针对左闭右开区间的稳定 `..<` 运算符](#stable-operator-for-open-ended-ranges)
* [通过名称获取正则表达式捕获组的全新通用函数](#new-common-function-to-get-regex-capture-group-by-name)
* [用于创建父目录的全新 Path 实用工具](#new-path-utility-to-create-parent-directories)
* [Kotlin Multiplatform 中 Gradle 配置缓存的预览版](#preview-of-the-gradle-configuration-cache)
* [Kotlin Multiplatform 中 Android 目标支持的变更](#changes-to-android-target-support)
* [Kotlin/Native 中自定义内存分配器的预览版](#preview-of-custom-memory-allocator)
* [Kotlin/Native 中的库链接](#library-linkage-in-kotlin-native)
* [Kotlin/Wasm 中与体积相关的优化](#size-related-optimizations)

你也可以通过此视频查看更新的简要概述：

<video src="https://www.youtube.com/v/fvwTZc-dxsM" title="Kotlin 1.9.0 的最新变化"/>

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## IDE 支持 {id="ide-support"}

支持 1.9.0 的 Kotlin 插件适用于以下 IDE：

| IDE | 支持的版本 |
|--|--|
| IntelliJ IDEA | 2022.3.x, 2023.1.x |
| Android Studio | Giraffe (223), Hedgehog (231)* |

*Kotlin 1.9.0 插件将包含在 Android Studio Giraffe (223) 和 Hedgehog (231) 的后续版本中。

Kotlin 1.9.0 插件将包含在即将发布的 IntelliJ IDEA 2023.2 版本中。

> 要下载 Kotlin 工件和依赖项，请[配置你的 Gradle 设置](#configure-gradle-settings)以使用 Maven Central 仓库。
>
{style="warning"}

## Kotlin K2 编译器的新更新 {id="new-kotlin-k2-compiler-updates"}

JetBrains 的 Kotlin 团队持续推进 K2 编译器的稳定性，1.9.0 版本带来了进一步的发展。
面向 JVM 的 K2 编译器现已进入 **Beta** 阶段。

现在还提供了对 Kotlin/Native 和多平台项目的基本支持。

### kapt 编译器插件与 K2 编译器的兼容性 {id="compatibility-of-the-kapt-compiler-plugin-with-the-k2-compiler"}

你可以在项目中将 [kapt 插件](kapt.md)与 K2 编译器配合使用，但存在一些限制。
即使将 `languageVersion` 设置为 `2.0`，kapt 编译器插件仍会使用旧编译器。

如果你在 `languageVersion` 设置为 `2.0` 的项目中执行 kapt 编译器插件，kapt 将自动切换到 `1.9` 并禁用特定的版本兼容性检查。此行为等效于包含以下命令参数：
* `-Xskip-metadata-version-check`
* `-Xskip-prerelease-check`
* `-Xallow-unstable-dependencies`

这些检查仅针对 kapt 任务禁用。所有其他编译任务将继续使用新的 K2 编译器。

如果你在将 kapt 与 K2 编译器配合使用时遇到任何问题，请将其报告至我们的[问题跟踪器](http://kotl.in/issue)。

### 在你的项目中试用 K2 编译器 {id="try-the-k2-compiler-in-your-project"}

从 1.9.0 开始直到 Kotlin 2.0 发布，你可以通过在 `gradle.properties` 文件中添加 `kotlin.experimental.tryK2=true` Gradle 属性来轻松测试 K2 编译器。你也可以运行以下命令：

```shell
./gradlew assemble -Pkotlin.experimental.tryK2=true
```

该 Gradle 属性会自动将语言版本设置为 2.0，并在构建报告中更新使用 K2 编译器与当前编译器编译的 Kotlin 任务数量对比：

```none
##### 'kotlin.experimental.tryK2' results (Kotlin/Native not checked) #####
:lib:compileKotlin: 2.0 language version
:app:compileKotlin: 2.0 language version
##### 100% (2/2) tasks have been compiled with Kotlin 2.0 #####
```

### Gradle 构建报告 {id="gradle-build-reports"}

[Gradle 构建报告](gradle-compilation-and-caches.md#build-reports)现在会显示编译代码时使用的是当前编译器还是 K2 编译器。在 Kotlin 1.9.0 中，你可以在 [Gradle build scans](https://scans.gradle.com/) 中查看此信息：

![Gradle build scan - K1](gradle-build-scan-k1.png){width=700}

![Gradle build scan - K2](gradle-build-scan-k2.png){width=700}

你还可以在构建报告中直接找到项目中使用的 Kotlin 版本：

```none
Task info:
  Kotlin language version: 1.9
```

> 如果使用 Gradle 8.0，你可能会在构建报告中遇到一些问题，尤其是在启用了 Gradle 配置缓存时。这是一个已知问题，已在 Gradle 8.1 及更高版本中修复。
>
{style="note"}

### 当前 K2 编译器的局限性 {id="current-k2-compiler-limitations"}

在 Gradle 项目中启用 K2 会带来某些限制，在以下情况下可能会影响使用低于 8.3 版本 Gradle 的项目：

* 编译来自 `buildSrc` 的源代码。
* 在包含的构建（included builds）中编译 Gradle 插件。
* 编译其他 Gradle 插件（如果这些插件在 Gradle 版本低于 8.3 的项目中使用）。
* 构建 Gradle 插件依赖项。

如果遇到上述任何问题，可以采取以下步骤加以解决：

* 为 `buildSrc`、所有 Gradle 插件及其依赖项设置语言版本：

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
        apiVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
    }
}
```

* 当 Gradle 8.3 正式可用时，将项目中的 Gradle 版本更新至 8.3。

### 对新 K2 编译器留下你的反馈 {id="leave-your-feedback-on-the-new-k2-compiler"}

如果你有任何反馈，我们将不胜感激！

* 在 Kotlin 的 Slack 中直接向 K2 开发者提供反馈——[获取邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)并加入 [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) 频道。
* 在[我们的问题跟踪器](https://kotl.in/issue)上报告你在使用新 K2 编译器时遇到的任何问题。
* [启用 **Send usage statistics**（发送使用情况统计）选项](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，允许 JetBrains 收集关于 K2 使用情况的匿名数据。

## 语言 {id="language"}

在 Kotlin 1.9.0 中，我们对早先引入的一些新语言功能进行了稳定化：
* [枚举类 values 函数的替代方案](#stable-replacement-of-the-enum-class-values-function)
* [与数据类保持对称的 data object](#stable-data-objects-for-symmetry-with-data-classes)
* [支持在内联值类中使用带有函数体的辅助构造函数](#support-for-secondary-constructors-with-bodies-in-inline-value-classes)

### 枚举类 values 函数的稳定替代方案 {id="stable-replacement-of-the-enum-class-values-function"}

在 1.8.20 中，枚举类的 `entries` 属性作为实验性功能引入。`entries` 属性是合成的 `values()` 函数的现代化且高性能的替代方案。在 1.9.0 中，`entries` 属性已达到 Stable（稳定）。

> `values()` 函数仍受支持，但我们建议你改用 `entries` 属性。
>
{style="tip"}

```kotlin
enum class Color(val colorName: String, val rgb: String) {
    RED("Red", "#FF0000"),
    ORANGE("Orange", "#FF7F00"),
    YELLOW("Yellow", "#FFFF00")
}

fun findByRgb(rgb: String): Color? = Color.entries.find { it.rgb == rgb }
```
{validate="false"}

有关枚举类 `entries` 属性的更多信息，请参阅 [Kotlin 1.8.20 的最新变化](whatsnew1820.md#a-modern-and-performant-replacement-of-the-enum-class-values-function)。

### 与数据类保持对称的稳定 data object {id="stable-data-objects-for-symmetry-with-data-classes"}

在 [Kotlin 1.8.20](whatsnew1820.md#preview-of-data-objects-for-symmetry-with-data-classes) 中引入的 data object 声明现已达到 Stable。这包括为与数据类保持对称而添加的函数：`toString()`、`equals()` 和 `hashCode()`。

该功能在 `sealed` 层次结构（例如 `sealed class` 或 `sealed interface` 层次结构）中特别有用，因为 `data object` 声明可以与 `data class` 声明配合使用，非常方便。在此示例中，将 `EndOfFile` 声明为 `data object` 而非普通的 `object`，意味着它会自动具备 `toString()` 函数，而无需手动重写它。这保持了与随附的数据类定义之间的对称性。

```kotlin
sealed interface ReadResult
data class Number(val number: Int) : ReadResult
data class Text(val text: String) : ReadResult
data object EndOfFile : ReadResult

fun main() {
    println(Number(7)) // Number(number=7)
    println(EndOfFile) // EndOfFile
}
```
{validate="false"}

有关更多信息，请参阅 [Kotlin 1.8.20 的最新变化](whatsnew1820.md#preview-of-data-objects-for-symmetry-with-data-classes)。

### 支持在内联值类中使用带有函数体的辅助构造函数 {id="support-for-secondary-constructors-with-bodies-in-inline-value-classes"}

从 Kotlin 1.9.0 开始，在[内联值类](inline-classes.md)中使用带有函数体的辅助构造函数已默认可用：

```kotlin
@JvmInline
value class Person(private val fullName: String) {
    // 自 Kotlin 1.4.30 起允许：
    init {
        check(fullName.isNotBlank()) {
            "Full name shouldn't be empty"
        }
    }
    // 自 Kotlin 1.9.0 起默认允许：
    constructor(name: String, lastName: String) : this("$name $lastName") {
        check(lastName.isNotBlank()) {
            "Last name shouldn't be empty"
        }
    }
}
```
{validate="false"}

此前，Kotlin 仅允许在内联类中使用公有主构造函数。因此，无法封装底层值或创建表示某些受限值的内联类。

随着 Kotlin 的发展，这些问题得到了解决。Kotlin 1.4.30 解除了对 `init` 块的限制，随后 Kotlin 1.8.20 提供了带有函数体的辅助构造函数预览版。它们现在默认可用。有关 Kotlin 内联类发展的更多信息，请参阅[此 KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-classes.md)。

## Kotlin/JVM {id="kotlin-jvm"}

从 1.9.0 版本开始，编译器可以生成字节码版本对应于 JVM 20 的类。此外，对 `JvmDefault` 注解及旧版 `-Xjvm-default` 模式的弃用流程仍在继续。

### 弃用 JvmDefault 注解和旧版 -Xjvm-default 模式 {id="deprecation-of-jvmdefault-annotation-and-legacy-xjvm-default-modes"}

从 Kotlin 1.5 开始，`JvmDefault` 注解的使用已被弃用，取而代之的是较新的 `-Xjvm-default` 模式：`all` 和 `all-compatibility`。随着 Kotlin 1.4 中引入 `JvmDefaultWithoutCompatibility` 以及 Kotlin 1.6 中引入 `JvmDefaultWithCompatibility`，这些模式提供了对 `DefaultImpls` 类生成的全面控制，确保与旧版 Kotlin 代码的无缝兼容。

因此在 Kotlin 1.9.0 中，`JvmDefault` 注解不再具有任何意义，已被标记为弃用并报错。它最终将从 Kotlin 中移除。

## Kotlin/Native {id="kotlin-native"}

除其他改进外，此版本还对 [Kotlin/Native 内存管理器](native-memory-manager.md)进行了进一步的优化，从而增强其健壮性和性能：

* [自定义内存分配器的预览版](#preview-of-custom-memory-allocator)
* [主线程上的 Objective-C 或 Swift 对象释放钩子](#objective-c-or-swift-object-deallocation-hook-on-the-main-thread)
* [在 Kotlin/Native 中访问常量值时不进行对象初始化](#no-object-initialization-when-accessing-constant-values-in-kotlin-native)
* [能够为 iOS 模拟器测试配置独立模式](#ability-to-configure-standalone-mode-for-ios-simulator-tests-in-kotlin-native)
* [Kotlin/Native 中的库链接](#library-linkage-in-kotlin-native)

### 自定义内存分配器的预览版 {id="preview-of-custom-memory-allocator"}

Kotlin 1.9.0 引入了自定义内存分配器的预览版。其分配系统提升了 [Kotlin/Native 内存管理器](native-memory-manager.md)的运行时性能。

Kotlin/Native 当前的对象分配系统使用通用分配器，该分配器不具备高效垃圾回收的功能。为了弥补这一点，它会维护所有已分配对象的线程局部链表，然后垃圾回收器（GC）将它们合并为单个列表，该列表可在清除（sweeping）期间进行遍历。这种方法带来了一些性能缺陷：

* 清除顺序缺乏内存局部性，常常导致分散的内存访问模式，从而引发潜在的性能问题。
* 链表需要为每个对象占用额外的内存，这增加了内存使用量，尤其是在处理大量小对象时。
* 已分配对象的单一列表使得清除操作难以并行化，当变异线程（mutator thread）分配对象的速度快于 GC 线程回收对象的速度时，可能会导致内存使用问题。

为了解决这些问题，Kotlin 1.9.0 引入了自定义分配器的预览版。它将系统内存划分为页（pages），允许按连续顺序独立清除。每次分配都会成为页面内的一个内存块，并且页面会跟踪块的大小。不同的页面类型针对不同的分配大小进行了优化。内存块的连续排列确保了遍历所有已分配块的高效性。

当线程分配内存时，它会根据分配大小寻找合适的页面。线程会为不同的尺寸类别维护一组页面。通常，给定尺寸的当前页面即可满足分配需求。如果不满足，线程会从共享分配空间中请求另一个页面。该页面可能已经可用、需要清除，或者需要先创建。

新的分配器允许同时存在多个独立的分配空间，这将使 Kotlin 团队能够尝试不同的页面布局以进一步提高性能。

有关新分配器设计的更多信息，请参阅此 [README](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)。

#### 如何启用 {id="how-to-enable"}

添加 `-Xallocator=custom` 编译器选项：

```kotlin
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                freeCompilerArgs.add("-Xallocator=custom")
            }
        }
    }
}
```
{validate="false"}

#### 提供反馈 {id="leave-feedback"}

如果你能在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-55364/Implement-custom-allocator-for-Kotlin-Native) 中提供反馈以帮助改进自定义分配器，我们将不胜感激。

### 主线程上的 Objective-C 或 Swift 对象释放钩子 {id="objective-c-or-swift-object-deallocation-hook-on-the-main-thread"}

从 Kotlin 1.9.0 开始，如果 Objective-C 或 Swift 对象是在主线程上传递给 Kotlin 的，则其对象释放钩子也会在主线程上调用。[Kotlin/Native 内存管理器](native-memory-manager.md)此前处理 Objective-C 对象引用的方式可能会导致内存泄漏。我们相信新行为应能提升内存管理器的健壮性。

考虑在 Kotlin 代码中引用的 Objective-C 对象，例如作为实参传递、由函数返回或从集合中检索时。在这种情况下，Kotlin 会创建自己的对象来持有对 Objective-C 对象的引用。当 Kotlin 对象被释放时，Kotlin/Native 运行时会调用 `objc_release` 函数来释放该 Objective-C 引用。

此前，Kotlin/Native 内存管理器在专用的 GC 线程上运行 `objc_release`。如果这是最后一个对象引用，该对象就会被释放。当 Objective-C 对象具有自定义释放钩子（例如 Objective-C 中的 `dealloc` 方法或 Swift 中的 `deinit` 块），并且这些钩子预期在特定线程上调用时，就可能会出现问题。

由于主线程上对象的钩子通常期望在主线程上被调用，因此 Kotlin/Native 运行时现在也会在主线程上调用 `objc_release`。这应当能涵盖 Objective-C 对象在主线程上传递给 Kotlin 并在那里创建了 Kotlin 对等对象的情况。这仅在主调度队列（main dispatch queue）被处理时有效，常规 UI 应用程序即属于这种情况。当它不是主队列或者对象是在非主线程上传递给 Kotlin 时，`objc_release` 将像以前一样在专用的 GC 线程上调用。

#### 如何选择退出 {id="how-to-opt-out"}

如果遇到问题，可以在 `gradle.properties` 文件中使用以下选项禁用此行为：

```none
kotlin.native.binary.objcDisposeOnMain=false
```

如果遇到此类情况，请随时向[我们的问题跟踪器](https://kotl.in/issue)报告。

### 在 Kotlin/Native 中访问常量值时不进行对象初始化 {id="no-object-initialization-when-accessing-constant-values-in-kotlin-native"}

从 Kotlin 1.9.0 开始，Kotlin/Native 后端在访问 `const val` 字段时不会初始化对象：

```kotlin
object MyObject {
    init {
        println("side effect!")
    }

    const val y = 1
}

fun main() {
    println(MyObject.y) // 起初不进行初始化
    val x = MyObject    // 发生初始化
    println(x.y)
}
```
{validate="false"}

现在的行为已与 Kotlin/JVM 统一，其实现与 Java 保持一致，在这种情况下绝不会初始化对象。得益于这一变更，你还可以期待 Kotlin/Native 项目带来一些性能提升。

### 能够为 iOS 模拟器测试配置独立模式 {id="ability-to-configure-standalone-mode-for-ios-simulator-tests-in-kotlin-native"}

默认情况下，在为 Kotlin/Native 运行 iOS 模拟器测试时，会使用 `--standalone` 标志以避免手动启动和关闭模拟器。在 1.9.0 中，你现在可以通过 `standalone` 属性在 Gradle 任务中配置是否使用此标志。默认情况下会使用 `--standalone` 标志，因此独立模式处于启用状态。

以下是在 `build.gradle.kts` 文件中禁用独立模式的示例：

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.targets.native.tasks.KotlinNativeSimulatorTest>().configureEach {
    standalone.set(false)
}
```
{validate="false"}

> 如果禁用独立模式，则必须手动启动模拟器。要在命令行中启动模拟器，可以使用以下命令：
>
> ```shell
> /usr/bin/xcrun simctl boot <DeviceId>
>```
>
{style="warning"}

### Kotlin/Native 中的库链接 {id="library-linkage-in-kotlin-native"}

从 Kotlin 1.9.0 开始，Kotlin/Native 编译器处理 Kotlin 库中的链接问题的方式与 Kotlin/JVM 相同。如果某个第三方 Kotlin 库的作者在实验性 API 中进行了不兼容的更改，而另一个第三方 Kotlin 库使用了该 API，你可能会遇到此类问题。

现在，如果第三方 Kotlin 库之间出现链接问题，构建不会在编译期间失败。相反，你只会在运行时遇到这些错误，这与 JVM 上的表现完全一致。

每当 Kotlin/Native 编译器检测到库链接问题时，都会报告警告。你可以在编译日志中找到此类警告，例如：

```text
No function found for symbol 'org.samples/MyRemovedClass.doSomething|3657632771909858561[0]'

Can not get instance of singleton 'MyEnumClass.REMOVED_ENTRY': No enum entry found for symbol 'org.samples/MyEnumClass.REMOVED_ENTRY|null[0]'

Function 'getMyRemovedClass' can not be called: Function uses unlinked class symbol 'org.samples/MyRemovedClass|null[0]'
```

你可以在项目中进一步配置甚至禁用此行为：

* 如果不想在编译日志中看到这些警告，可以使用 `-Xpartial-linkage-loglevel=INFO` 编译器选项将其抑制。
* 也可以使用 `-Xpartial-linkage-loglevel=ERROR` 将报告的警告严重级别提升为编译错误。在这种情况下，编译将失败，并且你将在编译日志中看到所有错误。使用此选项可以更深入地排查链接问题。
* 如果在此功能中遇到意外问题，你可以随时使用 `-Xpartial-linkage=disable` 编译器选项选择退出。遇到此类情况请随时向[我们的问题跟踪器](https://kotl.in/issue)报告。

```kotlin
// 通过 Gradle 构建文件传递编译器选项的示例。
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                // 抑制链接警告：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=INFO")

                // 将链接警告提升为错误：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")

                // 完全禁用此功能：
                freeCompilerArgs.add("-Xpartial-linkage=disable")
            }
        }
    }
}
```
{validate="false"}

### C 互操作隐式整数转换的编译器选项 {id="compiler-option-for-c-interop-implicit-integer-conversions"}

我们为 C 互操作引入了一个编译器选项，允许你使用隐式整数转换。经过仔细权衡，我们引入此编译器选项以防止非预期的使用，因为该功能仍有改进空间，而我们的目标是提供最高质量的 API。

在此代码示例中，隐式整数转换允许使用 `options = 0`，即使 [`options`](https://developer.apple.com/documentation/foundation/nscalendar/options) 属于无符号类型 `UInt` 且 `0` 是有符号的。

```kotlin
val today = NSDate()
val tomorrow = NSCalendar.currentCalendar.dateByAddingUnit(
    unit = NSCalendarUnitDay,
    value = 1,
    toDate = today,
    options = 0
)
```
{validate="false"}

要在原生互操作库中使用隐式转换，请使用 `-XXLanguage:+ImplicitSignedToUnsignedIntegerConversion` 编译器选项。

你可以在 Gradle 的 `build.gradle.kts` 文件中进行如下配置：
```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile>().configureEach {
    compilerOptions.freeCompilerArgs.addAll(
        "-XXLanguage:+ImplicitSignedToUnsignedIntegerConversion"
    )
}
```
{validate="false"}

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin Multiplatform 在 1.9.0 中获得了一些旨在改善开发者体验的重要更新：

* [Android 目标支持的变更](#changes-to-android-target-support)
* [默认启用的全新 Android 源集布局](#new-android-source-set-layout-enabled-by-default)
* [多平台项目中 Gradle 配置缓存的预览版](#preview-of-the-gradle-configuration-cache)

### Android 目标支持的变更 {id="changes-to-android-target-support"}

我们继续致力于稳定 Kotlin Multiplatform。其中至关重要的一步是为 Android 目标提供头等支持。我们很高兴地宣布，未来 Google 的 Android 团队将提供自己的 Gradle 插件来支持 Kotlin Multiplatform 中的 Android。

为了给 Google 的这一新方案铺平道路，我们在 1.9.0 中重命名了当前 Kotlin DSL 中的 `android` 块。请将构建脚本中出现的所有 `android` 块更改为 `androidTarget`。这是一项临时更改，旨在为 Google 即将推出的 DSL 腾出 `android` 名称。

Google 插件将是在多平台项目中进行 Android 开发的首选方式。准备就绪后，我们将提供必要的迁移说明，以便你可以像以前一样使用简短的 `android` 名称。

### 默认启用的全新 Android 源集布局 {id="new-android-source-set-layout-enabled-by-default"}

从 Kotlin 1.9.0 开始，新的 Android 源集布局成为默认设置。它取代了先前的目录命名架构，后者在多个方面容易造成混淆。新布局具有以下优势：

* 简化的类型语义——新的 Android 源布局提供了清晰且一致的命名约定，有助于区分不同类型的源集。
* 改进的源代码目录布局——采用新布局后，`SourceDirectories` 的排列更加清晰，使得组织代码和查找源文件变得更加容易。
* 清晰的 Gradle 配置命名架构——现在该架构在 `KotlinSourceSets` 和 `AndroidSourceSets` 中更加一致且更可预测。

新布局需要 Android Gradle 插件版本为 7.0 或更高版本，并在 Android Studio 2022.3 及更高版本中受支持。请参阅我们的[迁移指南](https://kotlinlang.org/docs/multiplatform/multiplatform-android-layout.html)在 `build.gradle(.kts)` 文件中完成必要的更改。

### Gradle 配置缓存的预览版 {id="preview-of-the-gradle-configuration-cache"}

<p id="preview-of-gradle-configuration-cache">Kotlin 1.9.0 在多平台库中引入了对 <a href="https://docs.gradle.org/current/userguide/configuration_cache.html">Gradle 配置缓存</a>的支持。如果你是库作者，现在就可以从构建性能的提升中获益。</p>

Gradle 配置缓存通过在后续构建中复用配置阶段的结果来加快构建过程。该功能自 Gradle 8.1 起已达到 Stable。要启用它，请按照 [Gradle 文档](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)中的说明进行操作。

> Kotlin Multiplatform 插件仍不支持在 Xcode 集成任务或 [Kotlin CocoaPods Gradle 插件](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html)中使用 Gradle 配置缓存。我们希望在未来的 Kotlin 版本中添加此功能。
>
{style="note"}

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 团队继续对新的 Kotlin/Wasm 目标进行实验。此版本引入了多项性能和[与体积相关的优化](#size-related-optimizations)，以及 [JavaScript 互操作更新](#updates-in-javascript-interop)。

### 体积相关优化 {id="size-related-optimizations"}

Kotlin 1.9.0 针对 WebAssembly (Wasm) 项目带来了显著的体积缩减。通过对比两个“Hello World”项目，Kotlin 1.9.0 中针对 Wasm 的代码占用空间比 Kotlin 1.8.20 缩小了 10 倍以上。

![Kotlin/Wasm 与体积相关的优化](wasm-1-9-0-size-improvements.png){width=700}

当使用 Kotlin 代码面向 Wasm 平台时，这些体积优化能够实现更高效的资源利用并提升性能。

### JavaScript 互操作更新 {id="updates-in-javascript-interop"}

此 Kotlin 更新对 Kotlin/Wasm 中 Kotlin 与 JavaScript 之间的互操作性进行了更改。由于 Kotlin/Wasm 是一项[实验性](components-stability.md#stability-levels-explained)功能，其互操作性存在一定限制。

#### 限制 Dynamic 类型 {id="restriction-of-dynamic-types"}

从 1.9.0 版本开始，Kotlin 不再支持在 Kotlin/Wasm 中使用 `Dynamic` 类型。该类型现已被弃用，取而代之的是促进 JavaScript 互操作的全新通用 `JsAny` 类型。

有关更多详细信息，请参阅 [Kotlin/Wasm 与 JavaScript 的互操作性](wasm-js-interop.md)文档。

#### 限制非 external 类型 {id="restriction-of-non-external-types"}

Kotlin/Wasm 在向 JavaScript 传递值或从 JavaScript 接收值时，支持特定 Kotlin 静态类型的转换。这些受支持的类型包括：

* 原语类型，例如有符号数字、`Boolean` 和 `Char`。
* `String`。
* 函数类型。

其他类型会作为不透明引用不经转换直接传递，从而导致 JavaScript 和 Kotlin 子类型化之间的不一致。

为了解决这个问题，Kotlin 将 JavaScript 互操作限制为一组得到良好支持的类型。从 Kotlin 1.9.0 开始，Kotlin/Wasm 的 JavaScript 互操作仅支持外部（external）、原语、字符串和函数类型。此外，还引入了一个名为 `JsReference` 的独立显式类型，用于表示可在 JavaScript 互操作中使用的 Kotlin/Wasm 对象句柄。

有关更多详细信息，请参阅 [Kotlin/Wasm 与 JavaScript 的互操作性](wasm-js-interop.md)文档。

### Kotlin Playground 中的 Kotlin/Wasm {id="kotlin-wasm-in-kotlin-playground"}

Kotlin Playground 支持 Kotlin/Wasm 目标。
你可以编写、运行并分享面向 Kotlin/Wasm 的 Kotlin 代码。[快来试试吧！](https://pl.kotl.in/HDFAvimga)

> 使用 Kotlin/Wasm 需要在浏览器中启用实验性功能。
>
> [详细了解如何启用这些功能](wasm-faq.md)。
>
{style="note"}

```kotlin
import kotlin.time.*
import kotlin.time.measureTime

fun main() {
    println("Hello from Kotlin/Wasm!")
    computeAck(3, 10)
}

tailrec fun ack(m: Int, n: Int): Int = when {
    m == 0 -> n + 1
    n == 0 -> ack(m - 1, 1)
    else -> ack(m - 1, ack(m, n - 1))
}

fun computeAck(m: Int, n: Int) {
    var res = 0
    val t = measureTime {
        res = ack(m, n)
    }
    println()
    println("ack($m, $n) = ${res}")
    println("duration: ${t.inWholeNanoseconds / 1e6} ms")
}
```
{kotlin-runnable="true" id="kotlin-whats-new-1-9-0-kotlin-wasm-playground"}

## Kotlin/JS {id="kotlin-js"}

此版本引入了针对 Kotlin/JS 的更新，包括移除旧版 Kotlin/JS 编译器、弃用 Kotlin/JS Gradle 插件以及对 ES2015 的实验性支持：

* [移除旧版 Kotlin/JS 编译器](#removal-of-the-old-kotlin-js-compiler)
* [弃用 Kotlin/JS Gradle 插件](#deprecation-of-the-kotlin-js-gradle-plugin)
* [弃用 external enum](#deprecation-of-external-enum)
* [对 ES2015 类和模块的实验性支持](#experimental-support-for-es2015-classes-and-modules)
* [更改了 JS 生产分发的默认目标路径](#changed-default-destination-of-js-production-distribution)
* [从 stdlib-js 中提取 org.w3c 声明](#extract-org-w3c-declarations-from-stdlib-js)

> 从 1.9.0 版本开始，[部分库链接](#library-linkage-in-kotlin-native)也已对 Kotlin/JS 启用。
>
{style="note"}

### 移除旧版 Kotlin/JS 编译器 {id="removal-of-the-old-kotlin-js-compiler"}

在 Kotlin 1.8.0 中，我们[宣布](whatsnew18.md#stable-js-ir-compiler-backend)基于 IR 的后端已达到 [Stable](components-stability.md)。从那时起，未指定编译器就会引发错误，而使用旧编译器会导致警告。

在 Kotlin 1.9.0 中，使用旧后端将导致错误。请迁移到 IR 编译器。

### 弃用 Kotlin/JS Gradle 插件 {id="deprecation-of-the-kotlin-js-gradle-plugin"}

从 Kotlin 1.9.0 开始，`kotlin-js` Gradle 插件已被弃用。我们建议你改用带有 `js()` 目标的 `kotlin-multiplatform` Gradle 插件。

Kotlin/JS Gradle 插件的功能在本质上与 `kotlin-multiplatform` 插件重复，并且在底层共享相同的实现。这种重叠造成了困惑，并增加了 Kotlin 团队的维护负担。

有关迁移说明，请参阅我们的 [Kotlin Multiplatform 兼容性指南](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migration-from-kotlin-js-gradle-plugin-to-kotlin-multiplatform-gradle-plugin)。如果发现该指南中未涵盖的任何问题，请将其报告至我们的[问题跟踪器](http://kotl.in/issue)。

### 弃用 external enum {id="deprecation-of-external-enum"}

在 Kotlin 1.9.0 中，由于像 `entries` 这样无法存在于 Kotlin 之外的静态枚举成员问题，external enum 的使用将被弃用。我们建议改用带有 object 子类的 external sealed class：

```kotlin
// 之前
external enum class ExternalEnum { A, B }

// 之后
external sealed class ExternalEnum {
    object A: ExternalEnum
    object B: ExternalEnum
}
```
{validate="false"}

通过切换为带有 object 子类的 external sealed class，你可以在避免与默认方法相关的问题的同时，实现与 external enum 类似的功能。

从 Kotlin 1.9.0 开始，使用 external enum 将被标记为弃用。我们建议你更新代码，采用建议的 external sealed class 实现，以确保兼容性和未来的可维护性。

### 对 ES2015 类和模块的实验性支持 {id="experimental-support-for-es2015-classes-and-modules"}

此版本引入了对 ES2015 模块和 ES2015 类生成的[实验性](components-stability.md#stability-levels-explained)支持：
* 模块提供了一种简化代码库并提高可维护性的方法。
* 类允许你融入面向对象编程（OOP）原则，从而生成更整洁、更直观的代码。

要启用这些功能，请相应地更新 `build.gradle.kts` 文件：

```kotlin
// build.gradle.kts
kotlin {
    js(IR) {
        useEsModules() // 启用 ES2015 模块
        browser()
    }
}

// 启用 ES2015 类生成
tasks.withType<KotlinJsCompile>().configureEach {
    kotlinOptions {
        useEsClasses = true
    }
}
```
{validate="false"}

[在官方文档中详细了解 ES2015（ECMAScript 2015，ES6）](https://262.ecma-international.org/6.0/)。

### 更改了 JS 生产分发的默认目标路径 {id="changed-default-destination-of-js-production-distribution"}

在 Kotlin 1.9.0 之前，分发目标目录为 `build/distributions`。然而，这是 Gradle 归档文件的常用目录。为了解决这个问题，我们在 Kotlin 1.9.0 中将默认分发目标目录更改为：`build/dist/<targetName>/<binaryName>`。

例如，`productionExecutable` 原本位于 `build/distributions`。在 Kotlin 1.9.0 中，它位于 `build/dist/js/productionExecutable`。

> 如果你的流水线使用了这些构建的结果，请务必更新相应目录。
>
{style="warning"}

### 从 stdlib-js 中提取 org.w3c 声明 {id="extract-org-w3c-declarations-from-stdlib-js"}

自 Kotlin 1.9.0 起，`stdlib-js` 不再包含 `org.w3c` 声明。相反，这些声明已移至一个独立的 Gradle 依赖项中。当你在 `build.gradle.kts` 文件中添加 Kotlin Multiplatform Gradle 插件时，这些声明将像标准库一样自动包含在项目中。

无需任何手动操作或迁移。必要的调整将自动处理。

## Gradle {id="gradle"}

Kotlin 1.9.0 带来了全新的 Gradle 编译器选项以及更多内容：

* [移除了 classpath 属性](#removed-classpath-property)
* [新增 Gradle 编译器选项](#new-compiler-options)
* [面向 Kotlin/JVM 的项目级编译器选项](#project-level-compiler-options-for-kotlin-jvm)
* [面向 Kotlin/Native 模块名称的编译器选项](#compiler-option-for-kotlin-native-module-name)
* [Kotlin 官方库的独立编译器插件](#separate-compiler-plugins-for-official-kotlin-libraries)
* [提升了最低支持版本](#incremented-minimum-supported-version)
* [kapt 不会导致任务的即时创建](#kapt-doesn-t-cause-eager-task-creation-in-gradle)
* [以编程方式配置 JVM 目标验证模式](#programmatic-configuration-of-the-jvm-target-validation-mode)

### 移除了 classpath 属性 {id="removed-classpath-property"}

在 Kotlin 1.7.0 中，我们宣布开始对 `KotlinCompile` 任务的 `classpath` 属性执行弃用周期。在 Kotlin 1.8.0 中，弃用级别提升为 `ERROR`。在此版本中，我们最终移除了 `classpath` 属性。
现在，所有编译任务都应使用 `libraries` 输入来获取编译所需的库列表。

### 新增编译器选项 {id="new-compiler-options"}

Kotlin Gradle 插件现在为选择加入（opt-in）和编译器的 progressive 模式提供了新属性。

* 要选择加入新 API，现在可以使用 `optIn` 属性并传递字符串列表，例如：`optIn.set(listOf(a, b, c))`。
* 要启用 progressive 模式，请使用 `progressiveMode.set(true)`。

### 面向 Kotlin/JVM 的项目级编译器选项 {id="project-level-compiler-options-for-kotlin-jvm"}

从 Kotlin 1.9.0 开始，`kotlin` 配置块内提供了一个全新的 `compilerOptions` 块：

```kotlin
kotlin {
    compilerOptions {
        jvmTarget.set(JVM.Target_11)
    }
}
```
{validate="false"}

它使得配置编译器选项变得更加容易。但是，需要注意一些重要细节：

* 该配置仅在项目级别生效。
* 对于 Android 插件，此块配置的对象与以下内容相同：

```kotlin
android {
    kotlinOptions {}
}
```
{validate="false"}

* `android.kotlinOptions` 和 `kotlin.compilerOptions` 配置块会相互覆盖。构建文件中最后（最下方）的块始终生效。
* 如果在项目级别配置了 `moduleName`，其值在传递给编译器时可能会发生改变。这对于 `main` 编译不会发生，但对于其他类型（例如测试源），Kotlin Gradle 插件会添加 `_test` 后缀。
* `tasks.withType<KotlinJvmCompile>().configureEach {}`（或 `tasks.named<KotlinJvmCompile>("compileKotlin") { }`）内部的配置会同时覆盖 `kotlin.compilerOptions` 和 `android.kotlinOptions`。

### 面向 Kotlin/Native 模块名称的编译器选项 {id="compiler-option-for-kotlin-native-module-name"}

Kotlin/Native 的 [`module-name`](compiler-reference.md#module-name-name-native) 编译器选项现在可以在 Kotlin Gradle 插件中轻松使用。

该选项指定编译模块的名称，也可以用于为导出到 Objective-C 的声明添加名称前缀。

你现在可以直接在 Gradle 构建文件的 `compilerOptions` 块中设置模块名称：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.named<org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile>("compileKotlinLinuxX64") {
    compilerOptions {
        moduleName.set("my-module-name")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.named("compileKotlinLinuxX64", org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile.class) {
    compilerOptions {
        moduleName = "my-module-name"
    }
}
```

</tab>
</tabs>

### Kotlin 官方库的独立编译器插件 {id="separate-compiler-plugins-for-official-kotlin-libraries"}

Kotlin 1.9.0 为其官方库引入了独立的编译器插件。此前，编译器插件是内嵌在其对应的 Gradle 插件中的。如果编译器插件针对的 Kotlin 版本高于 Gradle 构建的 Kotlin 运行时版本，则可能会导致兼容性问题。

现在，编译器插件作为独立的依赖项添加，因此你不会再遇到与较旧 Gradle 版本的兼容性问题。这种新方法的另一个主要优势是，新的编译器插件可以与其他构建系统（如 [Bazel](https://bazel.build/)）一起使用。

以下是我们目前发布到 Maven Central 的新编译器插件列表：

* kotlin-atomicfu-compiler-plugin
* kotlin-allopen-compiler-plugin
* kotlin-lombok-compiler-plugin
* kotlin-noarg-compiler-plugin
* kotlin-sam-with-receiver-compiler-plugin
* kotlinx-serialization-compiler-plugin

每个插件都有其对应的 `-embeddable` 版本，例如，`kotlin-allopen-compiler-plugin-embeddable` 旨在与 `kotlin-compiler-embeddable` 工件配合使用，这是脚本工件的默认选项。

Gradle 将这些插件作为编译器参数添加。你无需对现有项目进行任何更改。

### 提升了最低支持版本 {id="incremented-minimum-supported-version"}

从 Kotlin 1.9.0 开始，支持的最低 Android Gradle 插件版本为 4.2.2。

请参阅[文档中关于 Kotlin Gradle 插件与可用 Gradle 版本的兼容性](gradle-configure-project.md#apply-the-plugin)。

### kapt 不会导致任务的即时创建 {id="kapt-doesn-t-cause-eager-task-creation-in-gradle"}

在 1.9.0 之前，[kapt 编译器插件](kapt.md)通过请求 Kotlin 编译任务的已配置实例，导致了任务的即时创建（eager task creation）。此行为已在 Kotlin 1.9.0 中修复。如果你在 `build.gradle.kts` 文件中使用默认配置，则你的设置不会受到此变更的影响。

> 如果你使用了自定义配置，你的设置将受到不利影响。
> 例如，如果你使用 Gradle 的 tasks API 修改了 `KotlinJvmCompile` 任务，则必须在构建脚本中对 `KaptGenerateStubs` 任务进行类似的修改。
>
> 例如，如果你的脚本对 `KotlinJvmCompile` 任务有如下配置：
> ```kotlin
> tasks.named<KotlinJvmCompile>("compileKotlin") { // 你的自定义配置 }
> ```
> {validate="false"}
>
> 在这种情况下，你需要确保将相同的修改作为 `KaptGenerateStubs` 任务的一部分包含在内：
> ```kotlin
> tasks.named<KaptGenerateStubs>("kaptGenerateStubs") { // 你的自定义配置 }
>```
> {validate="false"}
> 
{style="warning"}

有关更多信息，请参阅我们的 [YouTrack 工单](https://youtrack.jetbrains.com/issue/KT-54468/KAPT-Gradle-plugin-causes-eager-task-creation)。

### 以编程方式配置 JVM 目标验证模式 {id="programmatic-configuration-of-the-jvm-target-validation-mode"}

在 Kotlin 1.9.0 之前，调整 Kotlin 和 Java 之间 JVM 目标不兼容性检测的方法只有一种。你必须在 `gradle.properties` 中为整个项目设置 `kotlin.jvm.target.validation.mode=ERROR`。

现在，你也可以在 `build.gradle.kts` 文件中的任务级别对其进行配置：

```kotlin
tasks.named<org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile>("compileKotlin") {
    jvmTargetValidationMode.set(org.jetbrains.kotlin.gradle.dsl.jvm.JvmTargetValidationMode.WARNING)
}
```
{validate="false"}

## 标准库 {id="standard-library"}

Kotlin 1.9.0 对标准库进行了一些重大改进：
* [`..<` 运算符](#stable-operator-for-open-ended-ranges)与[时间 API](#stable-time-api) 达到 Stable。
* [Kotlin/Native 标准库经过了全面的审查与更新](#the-kotlin-native-standard-library-s-journey-towards-stabilization)
* [`@Volatile` 注解可用于更多平台](#stable-volatile-annotation)
* [提供了通过名称获取正则表达式捕获组的**通用**函数](#new-common-function-to-get-regex-capture-group-by-name)
* [引入了用于格式化和解析十六进制数的 `HexFormat` 类](#new-hexformat-class-to-format-and-parse-hexadecimals)

### 针对左闭右开区间的稳定 ..< 运算符 {id="stable-operator-for-open-ended-ranges"}

在 [Kotlin 1.7.20](whatsnew1720.md#preview-of-the-operator-for-creating-open-ended-ranges) 中引入并在 1.8.0 中达到 Stable 的用于左闭右开区间的新 `..<` 运算符，在 1.9.0 中，用于处理左闭右开区间的标准库 API 也已达到 Stable。

我们的研究表明，新的 `..<` 运算符更容易让人理解何时声明了左闭右开区间。如果使用 [`until`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.ranges/until.html) 中缀函数，很容易错误地以为上限是包含在内的。

以下是使用 `until` 函数的示例：

```kotlin
fun main() {
    for (number in 2 until 10) {
        if (number % 2 == 0) {
            print("$number ")
        }
    }
    // 2 4 6 8
}
```
{validate="false"}

以下是使用新 `..<` 运算符的示例：

```kotlin
fun main() {
    for (number in 2..<10) {
        if (number % 2 == 0) {
            print("$number ")
        }
    }
    // 2 4 6 8
}
```
{validate="false"}

> 从 IntelliJ IDEA 2023.1.1 版本开始，提供了一项新的代码检查，它会在你可以使用 `..<` 运算符时进行高亮显示。
>
{style="note"}

有关可以使用此运算符进行哪些操作的更多信息，请参阅 [Kotlin 1.7.20 的最新变化](whatsnew1720.md#preview-of-the-operator-for-creating-open-ended-ranges)。

### 稳定的时间 API {id="stable-time-api"}

自 1.3.50 以来，我们推出了新时间测量 API 的预览版。该 API 的 duration（时长）部分已在 1.6.0 中达到 Stable。在 1.9.0 中，剩余的时间测量 API 也已达到 Stable。

旧的时间 API 提供了 `measureTimeMillis` 和 `measureNanoTime` 函数，它们使用起来不够直观。尽管显而易见它们分别以不同的单位测量时间，但并不清楚 `measureTimeMillis` 使用[挂钟时间](https://en.wikipedia.org/wiki/Elapsed_real_time)来测量时间，而 `measureNanoTime` 使用单调时间源。新的时间 API 解决了这个问题及其他问题，使 API 更加易用。

借助新的时间 API，你可以轻松实现：
* 使用单调时间源并以你所需的时间单位测量执行某些代码所花费的时间。
* 标记某一时间点。
* 比较两个时间点并找出它们之间的差异。
* 检查自某个特定时间点以来已经过去了多少时间。
* 检查当前时间是否已超过某个特定时间点。

#### 测量代码执行时间 {id="measure-code-execution-time"}

要测量执行一段代码块所花费的时间，请使用 [`measureTime`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/measure-time.html) 内联函数。

要测量执行一段代码块所花费的时间**并**返回该代码块的结果，请使用 [`measureTimedValue`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/measure-timed-value.html) 内联函数。

默认情况下，这两个函数都使用单调时间源。但是，如果你想使用经过真实时间源，也可以实现。
例如，在 Android 上，默认时间源 `System.nanoTime()` 仅在设备处于活动状态时计时。当设备进入深度睡眠时，它会失去对时间的跟踪。为了在设备处于深度睡眠时保持对时间的跟踪，你可以创建一个使用 [`SystemClock.elapsedRealtimeNanos()`](https://developer.android.com/reference/android/os/SystemClock#elapsedRealtimeNanos()) 的时间源：

```kotlin
object RealtimeMonotonicTimeSource : AbstractLongTimeSource(DurationUnit.NANOSECONDS) {
    override fun read(): Long = SystemClock.elapsedRealtimeNanos()
}
```
{validate="false"}

#### 标记并测量时间差 {id="mark-and-measure-differences-in-time"}

要标记特定的时间点，请使用 [`TimeSource`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-source/) 接口和 [`markNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-source/mark-now.html) 函数创建 [`TimeMark`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/)。要测量来自同一时间源的 `TimeMark` 之间的差异，请使用减法运算符（`-`）：

```kotlin
import kotlin.time.*

fun main() {
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    Thread.sleep(500) // 休眠 0.5 秒。
    val mark2 = timeSource.markNow()

    repeat(4) { n ->
        val mark3 = timeSource.markNow()
        val elapsed1 = mark3 - mark1
        val elapsed2 = mark3 - mark2

        println("Measurement 1.${n + 1}: elapsed1=$elapsed1, elapsed2=$elapsed2, diff=${elapsed1 - elapsed2}")
    }
    // 也可以将时间标记相互进行比较。
    println(mark2 > mark1) // 结果为 true，因为 mark2 是在 mark1 之后捕获的。
}
```
{kotlin-runnable="true" id="kotlin-whats-new-time-elapsed"}

要检查截止时间是否已过或超时是否已达到，请使用 [`hasPassedNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/has-passed-now.html) 和 [`hasNotPassedNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/has-not-passed-now.html) 扩展函数：

```kotlin
import kotlin.time.*
import kotlin.time.Duration.Companion.seconds

fun main() {
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    val fiveSeconds: Duration = 5.seconds
    val mark2 = mark1 + fiveSeconds

    // 尚未经过 5 秒
    println(mark2.hasPassedNow())
    // false

    // 等待 6 秒
    Thread.sleep(6000)
    println(mark2.hasPassedNow())
    // true
}
```
{kotlin-runnable="true" id="kotlin-whats-new-time-passednow"}

### Kotlin/Native 标准库走向稳定之路 {id="the-kotlin-native-standard-library-s-journey-towards-stabilization"}

随着我们面向 Kotlin/Native 的标准库不断发展，我们认为现在应该对其进行一次全面审查，以确保它符合我们的高标准。作为其中的一部分，我们仔细审查了**每一个**现有的公共签名。对于每个签名，我们都考虑了它是否：

* 具有独特的用途。
* 与其他 Kotlin API 保持一致。
* 与 JVM 上的对应项具有相似的行为。
* 面向未来（具备良好的扩展性）。

基于这些考虑，我们做出了以下决定之一：
* 将其稳定化（Stable）。
* 将其设为实验性（Experimental）。
* 将其标记为 `private`。
* 修改其行为。
* 将其移动到其他位置。
* 将其弃用。
* 将其标记为过时（obsolete）。

> 如果某个现有签名已被：
> * 移动到其他包，则该签名在原包中仍然存在，但其弃用级别变为 `WARNING`。IntelliJ IDEA 会在代码检查时自动建议替换项。
> * 弃用，则其弃用级别为 `WARNING`。
> * 标记为过时，则你可以继续使用它，但未来它将被替换。
>
{style="note"}

我们在此不会列出审查的所有结果，但以下是一些亮点：
* 我们对 Atomics API 进行了稳定化。
* 我们将 [`kotlinx.cinterop`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/) 设为 Experimental，现在使用该包需要不同的选择加入方式。有关更多信息，请参阅[显式 C 互操作稳定性保证](#explicit-c-interoperability-stability-guarantees)。
* 我们将 [`Worker`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-worker/) 类及其相关 API 标记为过时。
* 我们将 [`BitSet`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-bit-set/) 类标记为过时。
* 我们将 `kotlin.native.internal` 包中的所有 `public` API 标记为 `private` 或移动到了其他包中。

#### 显式 C 互操作稳定性保证 {id="explicit-c-interoperability-stability-guarantees"}

为了保持 API 的高质量，我们决定将 [`kotlinx.cinterop`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/) 设为 Experimental。尽管 `kotlinx.cinterop` 经过了充分的测试和验证，但在我们满意并将其稳定化之前，仍有改进的空间。我们建议你使用此 API 进行互操作，但尽量将其使用限制在项目中的特定区域。一旦我们开始演进此 API 以使其稳定化，这将使你的迁移更加容易。

如果你想使用类 C 的外部 API（如指针），必须使用 `@OptIn(ExperimentalForeignApi)` 进行选择加入，否则你的代码将无法编译。

要使用 `kotlinx.cinterop` 的其余部分（涵盖 Objective-C/Swift 互操作性），必须使用 `@OptIn(BetaInteropApi)` 进行选择加入。如果你在没有选择加入的情况下尝试使用此 API，代码可以编译，但编译器会发出警告，明确说明你可以预期的行为。

有关这些注解的更多信息，请参阅我们关于 [`Annotations.kt`](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/Interop/Runtime/src/main/kotlin/kotlinx/cinterop/Annotations.kt) 的源代码。

有关作为此次审查一部分的**所有**变更的更多信息，请参阅我们的 [YouTrack 工单](https://youtrack.jetbrains.com/issue/KT-55765)。

如果你有任何反馈，我们将不胜感激！你可以通过在[工单](https://youtrack.jetbrains.com/issue/KT-57728)下发表评论来直接提供反馈。

### 稳定的 @Volatile 注解 {id="stable-volatile-annotation"}

如果使用 `@Volatile` 注解某个 `var` 属性，则会标记支持字段，使得对该字段的任何读取或写入都是原子的，并且写入始终对其他线程可见。

在 1.8.20 之前，[`kotlin.jvm.Volatile` 注解](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-volatile/)在通用标准库中可用。然而，该注解仅在 JVM 上有效。如果在其他平台上使用它，它会被忽略，从而导致错误。

在 1.8.20 中，我们引入了一个实验性的通用注解 `kotlin.concurrent.Volatile`，你可以在 JVM 和 Kotlin/Native 中对其进行预览。

在 1.9.0 中，`kotlin.concurrent.Volatile` 已达到 Stable。如果你在多平台项目中使用 `kotlin.jvm.Volatile`，我们建议你迁移到 `kotlin.concurrent.Volatile`。

### 通过名称获取正则表达式捕获组的全新通用函数 {id="new-common-function-to-get-regex-capture-group-by-name"}

在 1.9.0 之前，每个平台都有自己的扩展来从正则表达式匹配项中按名称获取正则表达式捕获组。但是没有通用的函数。在 Kotlin 1.8.0 之前无法提供通用函数，因为标准库当时仍支持 JVM 目标 1.6 和 1.7。

从 Kotlin 1.8.0 开始，标准库已使用 JVM 目标 1.8 进行编译。因此在 1.9.0 中，现在有了一个**通用**的 [`groups`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-match-result/groups.html) 函数，你可以使用它通过名称检索正则表达式匹配的捕获组内容。当你想要访问属于特定捕获组的正则表达式匹配结果时，这非常有用。

以下是一个包含三个捕获组的正则表达式示例：`city`、`state` 和 `areaCode`。你可以使用这些组名来访问匹配的值：

```kotlin
fun main() {
    val regex = """\b(?<city>[A-Za-z\s]+),\s(?<state>[A-Z]{2}):\s(?<areaCode>[0-9]{3})\b""".toRegex()
    val input = "Coordinates: Austin, TX: 123"
    
    val match = regex.find(input)!!
    println(match.groups["city"]?.value)
    // Austin
    println(match.groups["state"]?.value)
    // TX
    println(match.groups["areaCode"]?.value)
    // 123
}
```
{validate="false"}

### 用于创建父目录的全新 Path 实用工具 {id="new-path-utility-to-create-parent-directories"}

在 1.9.0 中，新增了一个 `createParentDirectories()` 扩展函数，你可以使用它创建新文件以及所有必需的父目录。当向 `createParentDirectories()` 提供文件路径时，它会检查父目录是否已存在。如果存在，则什么也不做。但是，如果不存在，它会为你创建它们。

`createParentDirectories()` 在复制文件时特别有用。例如，你可以将其与 `copyToRecursively()` 函数结合使用：

 ```kotlin
sourcePath.copyToRecursively(
    destinationPath.createParentDirectories(), 
    followLinks = false
 )
 ```
{validate="false"}

### 用于格式化和解析十六进制数的全新 HexFormat 类 {id="new-hexformat-class-to-format-and-parse-hexadecimals"}

> 新的 `HexFormat` 类及其相关扩展函数属于[实验性](components-stability.md#stability-levels-explained)功能，要使用它们，可以通过 `@OptIn(ExperimentalStdlibApi::class)` 或编译器参数 `-opt-in=kotlin.ExperimentalStdlibApi` 进行选择加入。
>
{style="warning"}

在 1.9.0 中，[`HexFormat`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-hex-format/) 类及其相关扩展函数作为实验性功能提供，允许你在数值和十六进制字符串之间进行转换。具体来说，你可以使用扩展函数在十六进制字符串与 `ByteArrays` 或其他数字类型（`Int`、`Short`、`Long`）之间进行转换。

例如：

```kotlin
println(93.toHexString()) // "0000005d"
```
{validate="false"}

`HexFormat` 类包含格式化选项，你可以使用 `HexFormat{}` 构建器进行配置。

如果处理的是 `ByteArrays`，你可以使用以下可通过属性配置的选项：

| 选项 | 说明 |
|--|--|
| `upperCase` | 十六进制数字是大写还是小写。默认假定为小写。`upperCase = false`。 |
| `bytes.bytesPerLine` | 每行的最大字节数。 |
| `bytes.bytesPerGroup` | 每组的最大字节数。 |
| `bytes.bytesSeparator` | 字节之间的分隔符。默认为无。 |
| `bytes.bytesPrefix` | 每个字节的两位十六进制表示形式前面的字符串，默认为无。 |
| `bytes.bytesSuffix` | 每个字节的两位十六进制表示形式后面的字符串，默认为无。 |

例如：

```kotlin
val macAddress = "001b638445e6".hexToByteArray()

// 使用 HexFormat{} 构建器通过冒号分隔十六进制字符串
println(macAddress.toHexString(HexFormat { bytes.byteSeparator = ":" }))
// "00:1b:63:84:45:e6"

// 使用 HexFormat{} 构建器：
// * 将十六进制字符串变为大写
// * 将字节两两成组
// * 使用句点进行分隔
val threeGroupFormat = HexFormat { upperCase = true; bytes.bytesPerGroup = 2; bytes.groupSeparator = "." }

println(macAddress.toHexString(threeGroupFormat))
// "001B.6384.45E6"
```
{validate="false"}

如果处理的是数字类型，你可以使用以下可通过属性配置的选项：

| 选项 | 说明 |
|--|--|
| `number.prefix` | 十六进制字符串的前缀，默认为无。 |
| `number.suffix` | 十六进制字符串的后缀，默认为无。 |
| `number.removeLeadingZeros` | 是否移除十六进制字符串中的前导零。默认不移除前导零。`number.removeLeadingZeros = false` |

例如：

```kotlin
// 使用 HexFormat{} 构建器解析带有前缀 "0x" 的十六进制数。
println("0x3a".hexToInt(HexFormat { number.prefix = "0x" })) // "58"
```
{validate="false"}

## 文档更新 {id="documentation-updates"}

Kotlin 文档经历了一些显著的变更：
* [Kotlin 之旅](kotlin-tour-welcome.md)——通过包含理论与实践的各章节学习 Kotlin 编程语言的基础知识。
* [Android 源集布局](https://kotlinlang.org/docs/multiplatform/multiplatform-android-layout.html)——了解全新的 Android 源集布局。
* [Kotlin Multiplatform 兼容性指南](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)——了解在使用 Kotlin Multiplatform 开发项目时可能遇到的不兼容变更。
* [Kotlin Wasm](wasm-overview.md)——了解 Kotlin/Wasm 以及如何在 Kotlin Multiplatform 项目中使用它。

## 安装 Kotlin 1.9.0 {id="install-kotlin-1-9-0"}

### 检查 IDE 版本 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2022.3.3 和 2023.1.1 会自动建议将 Kotlin 插件更新到 1.9.0 版本。IntelliJ IDEA 2023.2 将内置 Kotlin 1.9.0 插件。

Android Studio Giraffe (223) 和 Hedgehog (231) 将在后续版本中支持 Kotlin 1.9.0。

全新的命令行编译器可在 [GitHub 发布页面](https://github.com/JetBrains/kotlin/releases/tag/v1.9.0)下载。

### 配置 Gradle 设置 {id="configure-gradle-settings"}

要下载 Kotlin 工件和依赖项，请更新你的 `settings.gradle(.kts)` 文件以使用 Maven Central 仓库：

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```
{validate="false"}

如果未指定仓库，Gradle 会使用已停用的 JCenter 仓库，这可能会导致 Kotlin 工件出现问题。

## Kotlin 1.9.0 兼容性指南 {id="compatibility-guide-for-kotlin-1-9-0"}

Kotlin 1.9.0 是一个特性版本，因此可能会带来与你针对该语言早期版本编写的代码不兼容的变更。请在 [Kotlin 1.9.0 兼容性指南](compatibility-guide-19.md)中找到这些变更的详细列表。