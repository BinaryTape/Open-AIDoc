[//]: # (title: 模型检验)
[//]: # (description: 了解 Lincheck 中的模型检验如何运作及其局限性。)

若要使用模型检验策略测试代码，Lincheck 会在共享内存访问（`read` 和 `write`）处或同步点（例如锁的获取与释放、`park`/`unpark`、`wait`/`notify` 等）插入显式的线程切换指令。这种方法使 Lincheck 能够可控地探索程序的执行调度，并找出导致不正确结果的调度方案。

当使用模型检验测试并发代码时，Lincheck 会确保执行调度的探索满足以下特性：
* [确定性](#deterministic-exploration)。在输入数据未发生变化的情况下，每次模型检验测试调用的返回结果都是相同的。
* [有界性](#bounded-exploration)。每次测试仅探索有限数量的执行调度。可能的执行调度数量会随程序规模呈指数级增长，若总是探索所有调度，将大幅增加测试时间。你可以通过更改 [`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation) 的值来调整此限制。

与压力测试相比，模型检验使 Lincheck 能够收集执行跟踪，并确保失败测试的错误可重现。有关更详细的对比，请参阅[测试策略](lincheck-testing-strategies.md)文章中的表格。

## 确定性探索 {id="deterministic-exploration"}

Lincheck 中的模型检验要求：在给定相同输入数据和执行调度的情况下，受测代码必须产生相同的结果。模型检验中的确定性执行是 Lincheck 能够收集执行跟踪并确保失败测试错误可重现的关键所在，这意味着任何非确定性代码都会阻碍模型检验的正常运行。

如果某次执行产生了非确定性的结果，Lincheck 会报告错误：

```text
Non-determinism found. Probably caused by non-deterministic code (WeakHashMap, Object.hashCode, etc).
== Reporting the first execution without execution trace ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 2 |
| -------- |

== Reporting the second execution ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 3 |
| -------- |
```

某些非确定性来源由 Lincheck 控制，而其他来源要么被限制使用，要么可能会导致意外的测试失败。

### 受控的非确定性来源 {id="controlled-sources-of-non-determinism"}

当使用模型检验策略运行测试时，Lincheck 会控制以下非确定性来源：

* **线程切换**。Lincheck 不依赖 JVM 进行线程切换，而是在共享内存访问（`read` 和 `write`）点或同步点（如锁的获取与释放、`park`/`unpark`、`wait`/`notify` 等）插入显式的线程切换指令。
* **随机数生成器**。Lincheck 会固定随机种子。
* **标识哈希码（Identity hash codes）**。Lincheck 会固定对象的[标识哈希码](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object)。
* **时间 API 调用**。Lincheck 会拦截时间 API 的调用并[返回确定性的结果](#time-api-calls)。
* **顶层和 `companion object` 属性**。Lincheck 会在模型检验测试的各次调用之间重置顶层 `var` 属性和 `companion object` 属性（Kotlin 中等同于全局变量的概念）的值：

  ```kotlin
  ```
  { src="kotlinx-lincheck/VariableResetTest.kt" include-symbol="VariableResetTest" }

### 不受控的非确定性来源 {id="uncontrolled-sources-of-non-determinism"}

Lincheck 控制了[部分非确定性来源](#controlled-sources-of-non-determinism)，但并非全部。以 Lincheck 无法控制的方式使用非确定性代码，要么会导致你无法在这一特定代码段上使用 Lincheck，要么需要采用变通方案。

每个不受控的非确定性来源均在专用小节中进行了详细说明：

* [线程局部变量](#thread-local-variables)
* [弱引用](#weak-references)
* [I/O API 调用](#i-o-api-calls)

## 有界探索 {id="bounded-exploration"}

在测试并发代码时，Lincheck 会多次运行每个执行场景——在每次场景调用中都会探索程序的不同执行调度。由于可能的执行调度数量会随程序规模呈指数级增长，因此单次执行场景测试的[调用次数](lincheck-testing-strategies-options.md#scenario-generation)受到限制，以缩短测试时间。如果探索所有执行调度所需的调用次数超过了指定的限制，Lincheck 将停止探索。

当 Lincheck 无法分析_所有_执行调度时，它会尝试均匀地分析逻辑上不同的调度：
* Lincheck 首先探索具有单个抢占式线程切换的所有调度，然后探索具有两个抢占式线程切换的所有调度，以此类推。
* 在选择下一个要探索的调度时，Lincheck 会优先考虑在全新位置发生线程切换的调度。

### 示例：包含单次线程切换的调度 {id="example-schedules-with-one-thread-switch"}

查看 Lincheck 如何在双线程场景中为单次抢占式线程切换建模执行调度：

![Lincheck 为相同的双线程场景建模的四个执行调度示意图，线程之间仅发生一次线程切换。](model-checking.svg){width=700}

因为 Lincheck 首先对在第一个线程中发生线程切换的调度进行建模，所以下一个建模的调度更有可能在第二个线程中发生线程切换。这一过程会持续进行，直到 Lincheck 达到已探索调度的上限，或穷尽所有可能的调度。

## 已知局限性与变通方案 {id="known-limitations-and-workarounds"}

模型检验策略具有以下已知局限性。

### 宽松 Java 内存模型 {id="relaxed-java-memory-model"}

模型检验需要 Lincheck 假定执行采用[顺序一致内存模型](https://en.wikipedia.org/wiki/Sequential_consistency)。

Java 中使用的[宽松内存模型](https://en.wikipedia.org/wiki/Java_memory_model)可能会引入与指令重排、内存缓存行为以及其他类似效应相关的错误。使用模型检验时，Lincheck 无法模拟此类效应，也无法捕获与之相关的错误。

> 可以在 [GitHub](https://github.com/JetBrains/lincheck/issues/370) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

大多数并发错误即使在假定顺序一致内存模型的前提下也能被发现。然而，Lincheck 可能会遗漏一些由底层效应引起的错误。例如，缺少 `@Volatile` 修饰符可能会导致由存储缓冲区或编译器重排引起的错误，而这类错误无法被 Lincheck 的模型检验器捕获：

```kotlin
```
{ src="kotlinx-lincheck/RelaxedMemoryModelTest.kt" include-symbol="RelaxedMemoryModelTest" }

#### 变通方案 {id="workaround-relaxed-java-memory-model"}

如果你希望在不假定顺序一致内存模型的情况下测试并发代码，Lincheck 为并发数据结构提供了[压力测试策略](lincheck-testing-strategies.md#stress-testing)。

### 在场景外创建的线程 {id="threads-created-outside-the-scenario"}

Lincheck 只能跟踪在并发场景内部创建的线程。它可能会遗漏在外部创建的线程中发生的错误，例如使用[协程的默认调度器](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)或 Java 的 [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) 公共线程池时。

> 可以在 [GitHub](https://github.com/JetBrains/lincheck/issues/388) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

#### 变通方案 {id="workaround-externally-created-threads"}

使用固定线程池：

* 用作局部协程调度器
* 替代 `ForkJoinPool` 使用的公共线程池

这可以确保 Lincheck 能够跟踪并发场景中线程的生命周期和活动：

<tabs>
 <tab id="coroutines" title="用作局部协程调度器">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolDispatcherTest"/>
 </tab>
 <tab id="forkjoinpool" title="替代公共线程池">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolExecutorServiceTest"/>
 </tab>
</tabs>

### 线程局部变量 {id="thread-local-variables"}

在同一场景的多次调用中，Lincheck 不会重置线程局部变量（这与处理[顶层 `var` 属性和 `companion object` 属性](#controlled-sources-of-non-determinism)不同）。这会导致同一测试的多次运行之间产生不一致。

> 可以在 [GitHub](https://github.com/JetBrains/lincheck/issues/571) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

示例：

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableTest,localCounter" }

由于计数器的值会在跨场景调用中持续累加，该测试会失败并报错：

```text
| ---------------------------------------------------------------------------------------- |
|                   Main Thread                   |                Thread 1                |
| ---------------------------------------------------------------------------------------- |
| getLocalCounter(): AtomicInteger#1              |                                        |
| thread(block = Lambda#1): Thread#1              |                                        |
| switch (reason: waiting for Thread 1 to finish) |                                        |
|                                                 | run()                                  |
|                                                 |   counter ➜ AtomicInteger#1            |
|                                                 |   AtomicInteger#1.getAndIncrement(): 2 |
| Thread#1.join()                                 |                                        |
| counter.element ➜ AtomicInteger#1               |                                        |
| AtomicInteger#1.get(): 3                        |                                        |
| ---------------------------------------------------------------------------------------- |
```

#### 变通方案 {id="workaround-thread-local-variables"}

通过在以线程 ID 作为键的 `ConcurrentHashMap` 中存储值，手动创建线程局部变量：

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableWorkaroundTest" }

因为 `threadLocalCounters` 是一个[顶层 `var` 属性](#controlled-sources-of-non-determinism)，所以 Lincheck 会在每次调用之间重置它，从而避免累加问题。

### 弱引用 {id="weak-references"}

当对象仅被弱引用关联时，Lincheck 无法控制垃圾回收器何时回收这些对象。在此类对象上调用 `get()` 会产生非确定性的结果。即使使用了弱引用，测试也可能成功通过，但如果 Lincheck 遇到[同一测试各次运行之间的不一致](#deterministic-exploration)，就会抛出非确定性错误。

> 可以在 [GitHub](https://github.com/JetBrains/lincheck/issues/279) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

### 时间 API 调用 {id="time-api-calls"}

Lincheck 通过始终返回预定义的常量来模拟 `java.lang.System.nanoTime()` 和 `java.lang.System.currentTimeMillis()` 的调用，以[防止同一测试各次运行之间出现不一致](#deterministic-exploration)。

这种方法可能无法正确模拟超时、耗时比较、速率限制或其他依赖于流逝时间的逻辑。

> 可以在 [GitHub](https://github.com/JetBrains/lincheck/issues/390) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

### I/O API 调用 {id="i-o-api-calls"}

Lincheck 不支持对包括文件和套接字操作在内的 I/O API 调用，以[防止同一测试各次运行之间出现不一致](#deterministic-exploration)。

> 可以在 [GitHub](https://github.com/JetBrains/lincheck/issues/1027) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

调用 I/O API 会引发 `java.lang.IllegalStateException`：

```kotlin
```
{ src="kotlinx-lincheck/FilesCreateTempFileTest.kt" include-symbol="FilesCreateTempFileTest" }

### 虚拟线程 {id="virtual-threads"}

对[虚拟线程](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)的支持尚未经过验证且无法予以保证。在支持得到验证之前，对于需要模型检验的场景，建议考虑使用平台线程。

> 可以在 [GitHub](https://github.com/JetBrains/lincheck/issues/261) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

## 另请参阅 {id="see-also"}

* 使用模型检验[测试任意并发代码](lincheck-testing-arbitrary-code.md)
* 使用模型检验[测试并发数据结构](lincheck-how-to-test-data-structures.md)
* [配置 Lincheck 测试策略](lincheck-testing-strategies-options.md)
* [模型检验与压力测试对比](lincheck-testing-strategies.md)