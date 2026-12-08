[//]: # (title: 模型检查)
[//]: # (description: 了解 Lincheck 中模型检查的工作原理及其局限性。)

若要使用模型检查策略测试代码，Lincheck 会在共享内存访问（`read` 和 `write`）处或同步点（例如锁获取与释放、`park`/`unpark`、`wait`/`notify` 等）插入显式的线程切换指令。这种方法使 Lincheck 能够可控地探索程序的执行调度，并找出导致错误结果的调度。

在使用模型检查测试并发代码时，Lincheck 会确保对执行调度的探索是：
* [确定性的](#deterministic-exploration)。如果输入数据未发生变化，则模型检查测试的每次调用都会返回相同的结果。
* [有界的](#bounded-exploration)。每次测试仅探索有限数量的执行调度。可能的执行调度数量会随程序规模呈指数级增长，若始终探索所有调度，将显著增加测试时间。您可以通过更改 [`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation) 的值来调整该限制。

与压力测试相比，模型检查使 Lincheck 能够收集执行跟踪，并保证失败测试的错误复现。如需更详细的比较，请参阅[测试策略](lincheck-testing-strategies.md)一文中的表格。

## 确定性探索 {id="deterministic-exploration"}

Lincheck 中的模型检查要求：在给定相同输入数据和执行调度的情况下，受测代码必须产生相同的结果。模型检查中的确定性执行正是使 Lincheck 能够收集执行跟踪并保证失败测试可复现错误的关键所在，这意味着任何非确定性代码都会阻碍模型检查的正常工作。

如果某次执行产生了非确定性的结果，Lincheck 将报告错误：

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

一些非确定性来源由 Lincheck 控制，而另一些则受到使用限制，或者可能会导致意外的测试失败。

### 受控的非确定性来源 {id="controlled-sources-of-non-determinism"}

当使用模型检查策略运行测试时，Lincheck 会控制以下非确定性来源：

* **线程切换**。Lincheck 不依赖 JVM 进行线程切换，而是在共享内存访问（`read` 和 `write`）处或同步点（例如锁获取与释放、`park`/`unpark`、`wait`/`notify` 等）插入显式的线程切换指令。
* **随机数生成器**。Lincheck 会固定随机数种子。
* **标识哈希码**。Lincheck 会固定对象的[标识哈希码](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object)。
* **时间 API 调用**。Lincheck 会拦截时间 API 调用并[返回确定性的结果](#time-api-calls)。
* **顶层和 `companion object` 属性**。Lincheck 会在模型检查测试的各次调用之间重置顶层 `var` 属性和 `companion object` 属性（全局变量在 Kotlin 中的等价物）的值：

  ```kotlin
  @TestMethodOrder(MethodOrderer.OrderAnnotation::class)
  class VariableResetTest {
      companion object {
          private var atomicInt = AtomicInteger(0)
      }
  
      @Test
      @Order(1)
      fun modelCheckingTest() = Lincheck.runConcurrentTest {
          val t1 = thread { atomicInt.getAndIncrement() }
          val t2 = thread { atomicInt.getAndIncrement() }
  
          t1.join()
          t2.join()
  
          check(atomicInt.get() == 2)
      }
  
      @Test
      @Order(2)
      fun resetAfterModelCheckingTest() {
          // 验证 `atomicInt` 在 `modelCheckingTest()` 之后已被重置为 0
          check(atomicInt.get() == 0)
      }
  
      @Test
      @Order(3)
      fun regularIncTest() {
          atomicInt.getAndIncrement()
          check(atomicInt.get() == 1)
      }
  
      @Test
      @Order(4)
      fun valuePersistsAfterRegularIncTest() {
          // 验证 `atomicInt` 在 `regularIncTest()` 之后仍然保持为 1
          check(atomicInt.get() == 1)
      }
  }
  ```

### 非受控的非确定性来源 {id="uncontrolled-sources-of-non-determinism"}

Lincheck 控制了[部分非确定性来源](#controlled-sources-of-non-determinism)，但并非全部。以 Lincheck 无法控制的方式使用非确定性代码，要么会导致您无法在这一特定代码部分使用 Lincheck，要么需要采用变通方案。

每个非受控的非确定性来源都在专门的小节中进行了详细说明：

* [线程局部变量](#thread-local-variables)
* [弱引用](#weak-references)
* [I/O API 调用](#i-o-api-calls)

## 有界探索 {id="bounded-exploration"}

在测试并发代码时，Lincheck 会多次运行每个执行场景——在每次场景调用中都会探索程序的不同执行调度。由于可能的执行调度数量会随程序规模呈指数级增长，因此单个执行场景测试的[调用次数](lincheck-testing-strategies-options.md#scenario-generation)是有限制的，以减少测试时间。如果探索所有执行调度所需的调用次数超过了指定的限制，Lincheck 将停止探索。

当 Lincheck 无法分析*所有*执行调度时，它会尝试均匀地分析逻辑上不同的调度：
* Lincheck 首先探索包含单次可抢占线程切换的所有调度，然后探索包含两次线程切换的所有调度，依此类推。
* 在选择下一个要探索的调度时，Lincheck 会优先选择在全新位置发生线程切换的调度。

### 示例：包含单次线程切换的调度 {id="example-schedules-with-one-thread-switch"}

查看 Lincheck 如何在双线程场景中为包含单次抢占式线程切换的执行调度建模：

![Lincheck 为相同的双线程场景（线程之间包含单次线程切换）建模的四个执行调度示意图。](model-checking.svg){width=700}

由于 Lincheck 首先对在第一个线程中发生线程切换的调度进行建模，因此下一个建模的调度更有可能在第二个线程中发生线程切换。这一过程会持续进行，直到 Lincheck 达到已探索调度的限制或穷尽所有可能的调度。

## 已知局限性与变通方案 {id="known-limitations-and-workarounds"}

模型检查策略存在以下已知局限性。

### 宽松的 Java 内存模型 {id="relaxed-java-memory-model"}

模型检查要求 Lincheck 假定执行采用[顺序一致内存模型](https://en.wikipedia.org/wiki/Sequential_consistency)。

Java 中使用的[宽松内存模型](https://en.wikipedia.org/wiki/Java_memory_model)可能会引入与指令重排、内存缓存行为及其他类似效应相关的错误。使用模型检查时，Lincheck 无法模拟这些效应并捕获与之相关的错误。

> 在 [GitHub](https://github.com/JetBrains/lincheck/issues/370) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

即使在假定顺序一致内存模型的前提下，绝大多数并发错误也能够被发现。但是，Lincheck 可能会遗漏一些由低级效应引起的错误。例如，缺少 `@Volatile` 修饰符可能会导致由存储缓冲区或编译器重排引起的错误，而 Lincheck 的模型检查器无法捕获该错误：

```kotlin
class RelaxedMemoryModelTest {
    var x = 0 // 未添加 @Volatile
    var y = 0 // 未添加 @Volatile

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        thread {
            x = 1
            y = 1
        }
        thread {
            if (y == 1 && x == 0) {
                // 由于存储缓冲区和编译器重排，
                // 此块中的代码可能会在真实硬件上执行。
                // Lincheck 无法通过模型检查为这种行为建模。
                error("Unreachable under sequential consistency")
            }
        }
    }
}
```

#### 变通方案 {id="workaround-relaxed-java-memory-model"}

如果您希望在不假定顺序一致内存模型的情况下测试并发代码，Lincheck 为并发数据结构提供了[压力测试策略](lincheck-testing-strategies.md#stress-testing)。

### 场景外部创建的线程 {id="threads-created-outside-the-scenario"}

Lincheck 只能跟踪在并发场景内部创建的线程。它可能会遗漏在外部创建的线程中发生的错误，例如使用[协程的默认调度器](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)或 Java [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) 的通用线程池时。

> 在 [GitHub](https://github.com/JetBrains/lincheck/issues/388) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

#### 变通方案 {id="workaround-externally-created-threads"}

使用固定大小的线程池：

* 作为局部协程调度器
* 替代 `ForkJoinPool` 使用的通用线程池

这可以确保 Lincheck 能够跟踪并发场景中线程的生命周期和活动：

<tabs>
 <tab id="coroutines" title="作为局部协程调度器">
     <code-block lang="kotlin" code="class FixedThreadPoolDispatcherTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val dispatcher = Executors.newFixedThreadPool(nThreads).asCoroutineDispatcher()&#10;        dispatcher.use {&#10;            runBlocking(dispatcher) {&#10;                val counter = AtomicInteger(0)&#10;                val coro = launch {&#10;                    while (isActive) { counter.getAndIncrement() }&#10;                }&#10;                coro.cancel()&#10;                coro.join()&#10;            }&#10;        }&#10;    }&#10;}"/>
 </tab>
 <tab id="forkjoinpool" title="替代通用线程池">
     <code-block lang="kotlin" code="class FixedThreadPoolExecutorServiceTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val executorService = Executors.newFixedThreadPool(nThreads)&#10;        try {&#10;            val counter = AtomicInteger(0)&#10;            val task = Runnable { counter.getAndIncrement() }&#10;            val future1 = executorService.submit(task)&#10;            val future2 = executorService.submit(task)&#10;            future1.get()&#10;            future2.get()&#10;        } finally {&#10;            executorService.shutdown()&#10;        }&#10;    }&#10;}"/>
 </tab>
</tabs>

### 线程局部变量 {id="thread-local-variables"}

Lincheck 在同一场景的多次调用之间不会重置线程局部变量（这与对待[顶层 `var` 属性和 `companion object` 属性](#controlled-sources-of-non-determinism)不同）。这会导致同一测试的不同次运行之间出现不一致。

> 在 [GitHub](https://github.com/JetBrains/lincheck/issues/571) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

示例：

```kotlin
class ThreadLocalVariableTest {
    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = localCounter.get()
}

// 使用 ThreadLocal 创建变量会导致测试失败
private val localCounter: ThreadLocal<AtomicInteger> = ThreadLocal.withInitial {
    AtomicInteger(0)
}
```

该测试因计数器的值跨场景调用累加而失败并报错：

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

通过在 `ConcurrentHashMap` 中存储以线程 ID 为键的值来手动创建线程局部变量：

```kotlin
class ThreadLocalVariableWorkaroundTest {
    var threadLocalCounters = ConcurrentHashMap<Long, AtomicInteger>()

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = threadLocalCounters.computeIfAbsent(Thread.currentThread().id) {
        AtomicInteger(0)
    }
}
```

由于 `threadLocalCounters` 是一个[顶层 `var` 属性](#controlled-sources-of-non-determinism)，Lincheck 会在调用之间重置它，从而避免了累加问题。

### 弱引用 {id="weak-references"}

Lincheck 无法控制垃圾回收器何时回收仅由弱引用引用的对象。在这些对象上调用 `get()` 会产生非确定性的结果。尽管使用了弱引用，测试仍可能成功通过，但如果 Lincheck 遇到[同一测试各次运行之间的不一致](#deterministic-exploration)，就会抛出非确定性错误。

> 在 [GitHub](https://github.com/JetBrains/lincheck/issues/279) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

### 时间 API 调用 {id="time-api-calls"}

Lincheck 通过始终返回预定义的常量来模拟 `java.lang.System.nanoTime()` 和 `java.lang.System.currentTimeMillis()` 的调用，以[防止同一测试各次运行之间的不一致](#deterministic-exploration)。

这种方法可能无法正确模拟超时、耗时比较、速率限制或其他依赖于耗时的逻辑。

> 在 [GitHub](https://github.com/JetBrains/lincheck/issues/390) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

### I/O API 调用 {id="i-o-api-calls"}

Lincheck 不支持调用 I/O API（包括对文件和套接字的操作），以[防止同一测试各次运行之间的不一致](#deterministic-exploration)。

> 在 [GitHub](https://github.com/JetBrains/lincheck/issues/1027) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

调用 I/O API 会引发 `java.lang.IllegalStateException`：

```kotlin
class FilesCreateTempFileTest {
    @Operation
    fun operation(): List<String> = List(10) {
        val tempFile = Files.createTempFile("test-prefix", ".txt")
        require(Files.exists(tempFile)) { "File was not created: $tempFile" }
        tempFile.toString()
    }

    // 测试失败并显示以下错误消息：
    // "java.lang.IllegalStateException: File operations are not supported in Lincheck"
    @Test
    fun modelChecking() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
}
```

### 虚拟线程 {id="virtual-threads"}

对[虚拟线程](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)的支持尚未经过验证，且无法得到保证。在支持得到验证之前，对于需要模型检查的场景，请考虑使用平台线程。

> 在 [GitHub](https://github.com/JetBrains/lincheck/issues/261) 上为相关问题投票并跟踪其进展。
>
{style="tip"}

## 另请参阅 {id="see-also"}

* 使用模型检查[测试任意并发代码](lincheck-testing-arbitrary-code.md)
* 使用模型检查[测试并发数据结构](lincheck-how-to-test-data-structures.md)
* [配置 Lincheck 测试策略](lincheck-testing-strategies-options.md)
* [比较模型检查与压力测试](lincheck-testing-strategies.md)