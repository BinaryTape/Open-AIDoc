[//]: # (title: 进度保证)
[//]: # (description: 了解如何在 Lincheck 中检查算法的无妨碍性。)

许多并发算法都提供了[非阻塞进度保证](https://en.wikipedia.org/wiki/Non-blocking_algorithm)，例如无等待（wait-freedom）、无锁（lock-freedom）或无妨碍（obstruction-freedom）。

Lincheck 仅支持验证无妨碍性。但是，由于无锁和无等待算法本身也是无妨碍的，因此任何违反无妨碍性的情况也表明违反了那些更强的保证。

在 `modelChecking` 中设置 `checkObstructionFreedom = true` 即可验证程序的无妨碍性保证：

```kotlin
@Test
fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking { checkObstructionFreedom = true }
}, this::class)
```

> `checkObstructionFreedom` 选项仅适用于
> [模型检查](lincheck-testing-strategies.md#model-checking)策略。
>
{style="warning"}

Lincheck 通过检查当所有其他线程都暂停时某个线程是否能够继续执行来验证无妨碍性。如果线程的执行[陷入循环停滞](lincheck-testing-strategies-options.md#stalled-execution-detection)，Lincheck 就会报告检测到活跃锁。

如果某些函数是有意设计为阻塞的，可以使用
[`@Operation(blocking = true)`](lincheck-operation-execution-options.md#blocking-operations) 对其进行标记，以避免误报。

## 示例：测试 `ConcurrentHashMap` 的无妨碍性 {id="example-test-concurrenthashmap-for-obstruction-freedom"}

在本示例中，你将测试 `ConcurrentHashMap` 结构的 `put()` 函数。

1. 创建 `ConcurrentHashMapTest.kt` 文件。
2. 为 `ConcurrentHashMap` 创建一个测试类，声明 `put()` 函数以及一个启用了 `checkObstructionFreedom` 选项的测试函数：

   ```kotlin
   class ConcurrentHashMapTest {
       private val map = ConcurrentHashMap<Int, Int>()
   
       @Operation
       fun put(key: Int, value: Int) = map.put(key, value)
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
           modelChecking { checkObstructionFreedom = true }
           scenarioGeneration {
               threads = 2
               operationsPerThread = 1
           }
       }, this::class)
   }
   ```
   
   [`threads`](lincheck-testing-strategies-options.md#scenario-generation) 和
   [`operationsPerThread`](lincheck-testing-strategies-options.md#scenario-generation)
   选项用于减少潜在的执行场景数量。这些选项不会改变测试的通过/失败状态，但会显著缩短测试时间。

3. 运行测试。测试应当失败并显示以下报告：

   ```text
   = The algorithm should be non-blocking, but an active lock is detected =
   | --------------------- |
   | Thread 1  | Thread 2  |
   | --------------------- |
   | put(1, 0) | put(1, 1) |
   | --------------------- |
   
   The following interleaving leads to the error:
   | -------------------------------------------------------------------------------------------------------------- |
   |                                          Thread 1                                          |     Thread 2      |
   | -------------------------------------------------------------------------------------------------------------- |
   | put(1, 0): <hung>                                                                          |                   |
   |   map.put(1, 0)                                                                            |                   |
   |     putVal(1, 0, false)                                                                    |                   |
   |       spread(1): 1                                                                         |                   |
   |       table ➜ null                                                                         |                   |
   |       loop(1 iterations) at ConcurrentHashMap.putVal(ConcurrentHashMap.java:1016)          |                   |
   |         <iteration 1>                                                                      |                   |
   |           initTable()                                                                      |                   |
   |             loop(1 iterations) at ConcurrentHashMap.initTable(ConcurrentHashMap.java:2293) |                   |
   |             table ➜ null                                                                   |                   |
   |             switch                                                                         |                   |
   |                                                                                            | put(1, 1): <hung> |
   | -------------------------------------------------------------------------------------------------------------- |
   ```

4. 为 `put()` 函数的注解添加 `blocking = true` 选项：

   ```kotlin
   @Operation(blocking = true)
   fun put(key: Int, value: Int) = map.put(key, value)
   ```

5. 重新运行测试。测试应当顺利通过。

## 示例：测试 `ConcurrentSkipListMap` 的无妨碍性 {id="example-test-concurrentskiplistmap-for-obstruction-freedom"}

在本示例中，你将测试非阻塞 `ConcurrentSkipListMap` 结构的 `put()` 函数。

1. 创建 `ConcurrentSkipListMapTest.kt` 文件。
2. 为 `ConcurrentSkipListMap` 创建一个测试类，声明 `put()` 函数以及一个启用了 `checkObstructionFreedom` 选项的测试函数：

   ```kotlin
   class ConcurrentSkipListMapTest {
       private val map = ConcurrentSkipListMap<Int, Int>()
   
       @Operation
       fun put(key: Int, value: Int) = map.put(key, value)
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
           modelChecking { checkObstructionFreedom = true }
       }, this::class)
   }
   ```

3. 运行测试。测试应当顺利通过。

## 另请参阅 {id="see-also"}

* [配置实参生成约束](lincheck-argument-generation-constraints.md)
* [配置操作执行](lincheck-operation-execution-options.md)
* [验证执行结果](lincheck-results-validation.md)