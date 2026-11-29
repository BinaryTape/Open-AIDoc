[//]: # (title: 测试任意代码)
[//]: # (description: 了解如何使用 Lincheck 的 `runConcurrentTest()` 函数测试任意并发代码。)

Lincheck 提供了 `runConcurrentTest()` 函数来测试任意并发代码。

`runConcurrentTest()` 函数会多次执行一段并发代码块，并使用模型检查来探索其潜在的执行调度。

要使用 Lincheck 测试并发代码：

1. 创建测试类：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-lines="8,24" }

2. 使用 `runConcurrentTest()` 创建一个测试函数作为成员函数：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-symbol="CounterTestWithInvocations.test" }

   > 该函数形参是可选的；它指定了要探索的执行调度次数。
   > 默认值为 `10_000`。
   >
   {style="tip"}

3. 运行测试。如果测试失败，Lincheck 将生成一份包含导致不正确行为的执行调度的报告。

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

## 示例：测试 `ConcurrentHashMap` 函数 {id="example-test-concurrenthashmap-functions"}

请看下面这个针对 `ConcurrentHashMap` 函数的测试：

```kotlin
```
{ src="kotlinx-lincheck/ConcurrentHashMapDeadlockTest.kt" }

该测试失败是因为 Lincheck 发现了一个导致死锁的执行调度：

1. 线程 2 将 `key2` 映射到索引为 1 的存储桶（bucket），在该存储桶上加锁，并开始执行 `computeIfAbsent("key1")`。在线程 2 映射 `key1` 并锁定包含 `key1` 的存储桶**之前**，执行从线程 2 切换到线程 1。
2. 线程 1 将 `key1` 映射到索引为 0 的存储桶，在该存储桶上加锁，并开始执行 `computeIfAbsent("key2")`。线程 1 将 `key2` 映射到索引为 1 的存储桶并尝试锁定该存储桶，但它已经被线程 2 锁定。执行从线程 1 切换到线程 2。
3. 线程 2 尝试锁定包含 `key1` 的存储桶，但它已经被线程 1 锁定。

两个线程均被锁定，因此执行遭遇了死锁。

![失败测试的 Lincheck 报告屏幕截图。](concurrenthashmapdeadlock.png){thumbnail="true" width=700}

## 下一步 {id="what-s-next"}

了解如何[使用 Lincheck 测试数据结构](lincheck-how-to-test-data-structures.md)。

## 另请参阅 {id="see-also"}

* [Lincheck 中的模型检查](lincheck-model-checking.md)
* [Kotlin Multiplatform 项目中的 Lincheck](lincheck-kmp.md)