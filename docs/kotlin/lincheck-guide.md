[//]: # (title: 概览)
[//]: # (description: Lincheck 是一个用于在 JVM 上测试并发代码的框架。Lincheck 会探索代码中潜在的) 
[//]: # (线程交错，以找出导致不正确行为的交错情况。)

Lincheck 是一个用于在 JVM 上测试并发代码的框架。运行测试时，Lincheck 会探索程序潜在的线程交错，并报告导致不正确行为的交错情况。

> 在 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 项目中，你只能使用 Lincheck 在 JVM 上测试代码。
> 
{style="note"}

在 Lincheck 中进行并发测试时，只需列出每个线程的操作以及预期的断言。其余工作均由 Lincheck 处理：

```kotlin
class CounterTest {
    @Test // 测试函数声明
    fun test() = Lincheck.runConcurrentTest {
        var counter = 0

        // 并发递增计数器
        val t1 = thread { counter++ }
        val t2 = thread { counter++ }

        // 等待线程完成
        t1.join()
        t2.join()

        // 检查两次递增是否均已生效
        assertEquals(2, counter)
    }
}
```

如果测试失败，Lincheck 会提供导致错误的线程交错及线程切换点：

```text
| ------------------------------------------------------------------------------- |
|                   Main Thread                   |   Thread 1    |   Thread 2    |
| ------------------------------------------------------------------------------- |
| thread(block = Lambda#2): Thread#1              |               |               |
| thread(block = Lambda#3): Thread#2              |               |               |
| switch (reason: waiting for Thread 1 to finish) |               |               |
|                                                 |               | run()         |
|                                                 |               |   counter ➜ 0 |
|                                                 |               |   switch      |
|                                                 | run()         |               |
|                                                 |   counter ➜ 0 |               |
|                                                 |   counter = 1 |               |
|                                                 |               |   counter = 1 |
| Thread#1.join()                                 |               |               |
| Thread#2.join()                                 |               |               |
| counter.element ➜ 1                             |               |               |
| assertEquals(2, 1): threw AssertionFailedError  |               |               |
| ------------------------------------------------------------------------------- |
```

## Lincheck 的工作原理 {id="how-lincheck-works"}

每当 JVM 运行并发代码时，各个线程之间操作的执行顺序都可能会发生变化。例如，某个操作可能会被另一个线程中的操作打断。这本身并不是错误，但如果代码中存在并发缺陷，就可能会引发错误。

![该图将程序的执行场景与执行调度进行了对比。在第一个执行调度中，操作按先后顺序依次执行。在第二个执行调度中，第一个操作被第二个操作打断。](scenario-vs-schedule.png){ width="700" }

> _执行场景_（execution scenario）定义了操作在各个线程之间的分布方式以及每个线程内的执行顺序。
> 
> _执行调度_（execution schedule，也称为 _线程交错_）定义了所有线程中所有操作的执行顺序。
>
{style="tip"}

Lincheck 实现了两种测试策略来查找导致不正确行为的执行调度：
* **模型检查（Model checking）**。Lincheck 通过在程序中插入显式的线程切换指令来控制调度。这些指令放置在同步点或共享内存访问处。模型检查使 Lincheck 能够生成导致错误的精确执行跟踪。
* **压力测试（Stress testing）**。由操作系统控制调度。Lincheck 会多次执行每个场景，以增加发现错误的机会。

## 探索 Lincheck {id="explore-lincheck"}

* 在 [Lincheck 入门指南](lincheck-getting-started.md)中逐步了解 Lincheck 的各项功能。
* 了解在 Lincheck 中[测试并发数据结构的声明式方法](lincheck-how-to-test-data-structures.md)。

## 了解详情 {id="learn-more"}

* Nikita Koval 的演讲“How we test concurrent algorithms in Kotlin Coroutines”：[视频](https://youtu.be/jZqkWfa11Js)。KotlinConf 2023
* Maria Sokolova 的工作坊“Lincheck: Testing concurrency on the JVM”：[第 1 部分](https://www.youtube.com/watch?v=YNtUK9GK4pA)、[第 2 部分](https://www.youtube.com/watch?v=EW7mkAOErWw)。Hydra 2021
* Nikita Koval 等人的论文“Lincheck: A Practical Framework for Testing Concurrent Data Structures on JVM”：[论文](https://nikitakoval.org/publications/cav23-lincheck.pdf)。2023