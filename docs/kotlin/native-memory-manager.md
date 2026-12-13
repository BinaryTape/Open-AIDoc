[//]: # (title: Kotlin/Native 内存管理)

Kotlin/Native 使用了类似于 JVM、Go 以及其他主流技术的现代内存管理器，包含以下特性：

* 对象存储在共享堆中，可以从任意线程访问。
* 定期执行跟踪式垃圾回收，以收集无法从“根”（roots，如局部变量和全局变量）访问到的对象。

## 垃圾回收器 {id="garbage-collector"}

Kotlin/Native 的垃圾回收器（GC）算法在不断演进。目前，它作为不进行分代堆划分的并发标记清除（CMS）回收器运行。

GC 在单独的线程上执行，并根据内存压力启发式算法或计时器启动。或者，也可以[手动调用](#enable-garbage-collection-manually)。

GC 会在多个线程上并行处理标记队列，包括应用程序线程、GC 线程以及可选的标记线程。应用程序线程和至少一个 GC 线程会参与标记过程。默认情况下，标记阶段与应用程序线程并发运行，从而缩短了 GC 暂停时间。你可以通过 [GC 日志](#monitor-gc-performance)监控 GC 性能。

> 你可以通过编译器选项 `kotlin.native.binary.gcMarkSingleThreaded=true` 禁用标记阶段的并行化。
> 但是，对于较大的堆，这可能会增加垃圾回收器的暂停时间。
>
{style="tip"}

标记阶段完成后，GC 会处理弱引用，并将指向未标记对象的引用置空。默认情况下，弱引用也是并发处理的，以减少 GC 暂停时间。

如果遇到 CMS 的问题，可以切换回并行标记并发清除（PMCS）设置。为此，请在 `gradle.properties` 文件中设置以下[二进制选项](native-binary-options.md)：

```none
kotlin.native.binary.gc=pmcs
```

### 手动启用垃圾回收 {id="enable-garbage-collection-manually"}

如需强制启动垃圾回收器，请调用 `kotlin.native.internal.GC.collect()`。该方法会触发一次新的垃圾回收并等待其完成。

### 监控 GC 性能 {id="monitor-gc-performance"}

要监控 GC 性能，你可以查看其日志并诊断问题。若要启用日志记录，请在 Gradle 构建脚本中设置以下编译器选项：

```none
-Xruntime-logs=gc=info
```

目前，日志仅输出到 `stderr`。

在 Apple 平台上，你可以利用 Xcode Instruments 工具包来调试 iOS 应用的性能。垃圾回收器会使用 Instruments 中提供的 signpost 报告暂停。Signpost 可以在应用内启用自定义日志记录，使你能够检查 GC 暂停是否对应于应用程序卡顿。

要在应用中跟踪与 GC 相关的暂停：

1. 若要启用该功能，请在 `gradle.properties` 文件中设置以下编译器选项：
  
   ```none
   kotlin.native.binary.enableSafepointSignposts=true
   ```

2. 打开 Xcode，转到 **Product** | **Profile** 或按 <shortcut>Cmd + I</shortcut>。该操作将编译你的应用并启动 Instruments。
3. 在模板选择中，选择 **os_signpost**。
4. 将其配置为把 `org.kotlinlang.native.runtime` 指定为 **subsystem**，并将 `safepoint` 指定为 **category**。
5. 点击红色的录制按钮运行你的应用，并开始记录 signpost 事件：

   ![将 GC 暂停跟踪为 signpost](native-gc-signposts.png){width=700}

   在这里，最下方图表中的每个蓝色图块（blob）都代表一个单独的 signpost 事件，即一次 GC 暂停。

### 禁用垃圾回收 {id="disable-garbage-collection"}

建议始终保持启用 GC。不过，在某些情况下你可以禁用它，例如用于测试目的，或者遇到问题且程序生命周期较短时。为此，请在 `gradle.properties` 文件中设置以下二进制选项：

```none
kotlin.native.binary.gc=noop
```

> 启用此选项后，GC 不会收集 Kotlin 对象，因此只要程序运行，内存消耗就会持续上升。请注意不要耗尽系统内存。
>
{style="warning"}

## 内存消耗 {id="memory-consumption"}

Kotlin/Native 使用了自己的[内存分配器](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)。它将系统内存划分为页（page），允许按连续顺序进行独立清除。每次分配都会成为页内的一个内存块，并且由页来跟踪块的大小。不同的页类型针对不同的分配大小进行了优化。内存块的连续排列确保了可以高效地遍历所有已分配的块。

当线程分配内存时，它会根据分配大小寻找合适的页。线程为不同的大小类别维护了一组页。通常，给定大小的当前页即可容纳该分配。如果不能，线程会从共享分配空间中请求另一个页。该页可能已经是可用状态、需要清除，或者必须先创建。

Kotlin/Native 内存分配器自带针对内存分配突增的保护机制。它可以防止突发分配大量垃圾对象导致 GC 线程无法跟上、从而使内存使用量无休止增长的情况。在这种情况下，GC 会强制执行 stop-the-world 阶段，直到该轮迭代完成。

你可以自行监控内存消耗、检查内存泄漏以及调整内存消耗。

### 监控内存消耗 {id="monitor-memory-consumption"}

要调试内存问题，你可以检查内存管理器指标。此外，在 Apple 平台上还可以跟踪 Kotlin 的内存消耗。

#### 检查内存泄漏 {id="check-for-memory-leaks"}

要访问内存管理器指标，请调用 `kotlin.native.internal.GC.lastGCInfo()`。该方法返回垃圾回收器上一次运行的统计信息。这些统计数据可用于：

* 在使用全局变量时调试内存泄漏
* 在运行测试时检查泄漏

```kotlin
import kotlin.native.internal.*
import kotlin.test.*

class Resource

val global = mutableListOf<Resource>()

@OptIn(ExperimentalStdlibApi::class)
fun getUsage(): Long {
    GC.collect()
    return GC.lastGCInfo!!.memoryUsageAfter["heap"]!!.totalObjectsSizeBytes
}

fun run() {
    global.add(Resource())
    // 如果移除下一行，测试将会失败
    global.clear()
}

@Test
fun test() {
    val before = getUsage()
    // 使用一个单独的函数来确保所有临时对象都被清理
    run()
    val after = getUsage()
    assertEquals(before, after)
}
```

#### 在 Apple 平台上跟踪内存消耗 {id="track-memory-consumption-on-apple-platforms"}

在 Apple 平台上调试内存问题时，你可以查看 Kotlin 代码保留了多少内存。Kotlin 占用的份额会标记一个标识符，并可以通过 Xcode Instruments 中的 VM Tracker 等工具进行跟踪。

仅当满足以下_所有_条件时，该功能才适用于默认的 Kotlin/Native 内存分配器：

* **启用了标记**。内存必须使用有效的标识符进行标记。Apple 建议使用 240 到 255 之间的数字；默认值为 246。

  如果设置了 `kotlin.native.binary.mmapTag=0` Gradle 属性，则会禁用标记。

* **使用 mmap 分配**。分配器应使用 `mmap` 系统调用将文件映射到内存中。

  如果设置了 `kotlin.native.binary.disableMmap=true` Gradle 属性，默认分配器将使用 `malloc` 而不是 `mmap`。

* **启用了分页**。应启用分配的分页（缓冲）。

  如果设置了 [`kotlin.native.binary.pagedAllocator=false`](#disable-allocator-paging) Gradle 属性，内存将改为基于单个对象进行保留。

### 调整内存消耗 {id="adjust-memory-consumption"}

如果你遇到异常偏高的内存消耗，请尝试以下解决方案：

#### 更新 Kotlin {id="update-kotlin"}

将 Kotlin 更新到最新版本。我们一直在不断改进内存管理器，因此即使是简单的编译器更新也可能会改善内存消耗。

#### 禁用分配器分页 {id="disable-allocator-paging"}
<primary-label ref="experimental-opt-in"/>

你可以禁用分配的分页（缓冲），以便内存分配器按对象保留内存。在某些情况下，这有助于满足严格的内存限制或减少应用程序启动时的内存消耗。

为此，请在 `gradle.properties` 文件中设置以下选项：

```none
kotlin.native.binary.pagedAllocator=false
```

> 禁用分配器分页后，将无法[在 Apple 平台上跟踪内存消耗](#track-memory-consumption-on-apple-platforms)。
> 
{style="note"}

#### 启用对 Latin-1 字符串的支持 {id="enable-support-for-latin-1-strings"}
<primary-label ref="experimental-opt-in"/>

默认情况下，Kotlin 中的字符串使用 UTF-16 编码存储，其中每个字符由两个字节表示。在某些情况下，这会导致字符串在二进制文件中占用的空间是源代码的两倍，并且读取数据也会占用两倍的内存。

要减小应用程序的二进制文件大小并调整内存消耗，你可以启用对 Latin-1 编码字符串的支持。[Latin-1 (ISO 8859-1)](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) 编码仅用一个字节来表示前 256 个 Unicode 字符中的每一个。

若要启用它，请在 `gradle.properties` 文件中设置以下选项：

```none
kotlin.native.binary.latin1Strings=true
```

启用 Latin-1 支持后，只要所有字符都在其范围内，字符串就会以 Latin-1 编码存储。否则，将使用默认的 UTF-16 编码。

> 虽然该功能处于实验阶段，但 cinterop 扩展函数 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html)、[`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 以及 [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 的效率会有所降低。每次调用它们都可能触发字符串向 UTF-16 的自动转换。
> 
{style="note"}

如果这些选项均无帮助，请在 [YouTrack](https://kotl.in/issue) 中创建问题。

## 在后台运行单元测试 {id="unit-tests-in-the-background"}

在单元测试中，没有任何机制来处理主线程队列，因此除非进行了模拟（mock），否则请不要使用 `Dispatchers.Main`。可以通过调用 `kotlinx-coroutines-test` 中的 `Dispatchers.setMain` 来进行模拟。

如果你不依赖 `kotlinx.coroutines`，或者出于某种原因 `Dispatchers.setMain` 对你不适用，请尝试以下实现测试启动器的变通方案：

```kotlin
package testlauncher

import platform.CoreFoundation.*
import kotlin.native.concurrent.*
import kotlin.native.internal.test.*
import kotlin.system.*

@OptIn(ObsoleteWorkersApi::class)
fun mainBackground(args: Array<String>): Unit = withWorker("main-background") {
    executeAfter(0L) {
        @OptIn(kotlin.experimental.ExperimentalNativeApi::class)
        val result = testLauncherEntryPoint(args)
        exitProcess(result)
    }
    CFRunLoopRun()
    error("CFRunLoopRun should never return")
}
```
{initial-collapse-state="collapsed" collapsible="true"}

然后，使用 `-e testlauncher.mainBackground` 编译器选项编译测试二进制文件。

## 后续步骤 {id="what-s-next"}

* [从旧版内存管理器迁移](native-migration-guide.md)
* [了解与 Swift/Objective-C ARC 集成的具体细节](native-arc-integration.md)