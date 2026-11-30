[//]: # (title: 如何测试数据结构)
[//]: # (description: 了解如何使用 Lincheck 测试并发数据结构：)
[//]: # (设置测试并了解测试流程的内部原理。)

Lincheck 提供了用于测试并发数据结构的声明式接口。
你无需描述如何执行测试，而是声明所有需要测试的操作，Lincheck 便会自动生成并发执行场景、运行这些场景并分析结果。

让我们使用 Lincheck 测试这个 `Counter` 数据结构：

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="Counter" }

1. 创建测试类：

    ```kotlin
    class CounterTest {
    }
    ```

2. 创建一个保存该数据结构实例的类属性：

   ```kotlin
   private val c = Counter()
   ```

3. 将要测试的操作声明为成员函数，并为其添加 `@Operation` 注解：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.inc,CounterStructureTest.dec" }

   此注解会告知 Lincheck 在生成执行场景时应包含哪些方法。

4. 使用 `Lincheck.runConcurrentTest()` 声明一个测试函数，并为其添加 `@Test` 注解。

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.test" }

   > 在[测试策略](lincheck-testing-strategies.md)一文中详细了解模型检查与压力测试之间的区别。
   >
   {style="tip"}

5. 运行测试。如果测试失败，Lincheck 将生成一份错误报告，其中包含导致不正确行为的场景：

    ```text
    = Invalid execution results =
    | -------------------- |
    | Thread 1  | Thread 2 |
    | -------------------- |
    | dec(): -1 | inc(): 1 |
    | -------------------- |
    ```

## 测试流程 {id="the-testing-process"}

在测试数据结构时，Lincheck 会生成一系列执行场景，运行它们，并分析结果。

以该 `Counter` 数据结构为例：

![包含 inc() 和 dec() 两个方法的 Counter 数据结构图示](counter_structure.svg){width=150}

为了对其进行测试，Lincheck 会执行以下步骤：

1. 通过将已声明的操作随机分布在不同线程中，生成一系列随机执行场景：

   ![四个执行场景的图示。在每个场景中，操作按不同顺序分布在两个线程中。](execution_scenarios.svg){width=400}

   你可以使用 Lincheck 提供的[配置选项](lincheck-testing-strategies-options.md#scenario-generation)指定线程数以及每个线程的操作数。

2. 使用指定的测试策略执行所生成的场景：[模型检查或压力测试](lincheck-testing-strategies.md)。每个生成的场景都会执行多次，以检验不同的执行调度：

   ![四个执行调度的图示。所有调度均对应同一个执行场景。在每个调度中，操作在不同的时间点相互中断。](execution_schedules.svg){width=400}

3. 根据正确性属性验证执行结果。默认情况下为[线性一致性](https://en.wikipedia.org/wiki/Linearizability)。

   ![验证流程图示。将某个执行调度的结果与按顺序执行相同操作的结果进行比较。](verification.svg){width=300}

   在此步骤中，如果提供了[验证函数](lincheck-results-validation.md)，Lincheck 还可以对该结构进行验证。

## 示例：测试 Treiber 栈结构的实现 {id="example-test-an-implementation-of-a-treiber-stack-structure"}

来看这个 [Treiber 栈](https://en.wikipedia.org/wiki/Treiber_stack)的*错误*实现：

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStack" }

你可以使用 Lincheck 测试该结构，以检查注入的错误会如何影响程序的行为：

1. 创建测试结构：

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest" }

2. 运行测试。Lincheck 会生成错误报告，并提供导致不正确行为的执行场景：

   ```text
   | ------------------------------ |
   |   Thread 1    |    Thread 2    |
   | ------------------------------ |
   | push(1): void |                |
   | ------------------------------ |
   | pop(): 1      | push(-1): void |
   | ------------------------------ |
   | pop(): -1     |                |
   | pop(): 1      |                |
   | ------------------------------ |
   ```

   该图展示了操作在不同线程间的分布情况以及各个操作的返回值。Lincheck 还提供了导致不正确结果的具体线程交织情况：

   ```text
   | ----------------------------------------------------- |
   |                  Thread 1                  | Thread 2 |
   | ----------------------------------------------------- |
   | push(1)                                    |          |
   | ----------------------------------------------------- |
   | pop(): 1                                   |          |
   |   stack.pop(): 1                           |          |
   |     top.get(): Node#1                      |          |
   |     switch                                 |          |
   |                                            | push(-1) |
   |     oldHead.getNext(): null                |          |
   |     top.compareAndSet(Node#1, null): false |          |
   |     oldHead.getItem(): 1                   |          |
   |   result: 1                                |          |
   | ----------------------------------------------------- |
   | pop(): -1                                  |          |
   | pop(): 1                                   |          |
   | ----------------------------------------------------- |
   ```

   由于该实现未考虑到其他线程可能会中断 `pop()` 函数，导致 `pop()` 返回了两次 `1`，这在理论上是不可能的。

3. 修复该数据结构。正确的实现应在返回结果前将 `oldHead` 变量更新为最新值：

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackCorrect.pop" }

## 下一步 {id="what-s-next"}

了解 Lincheck 中可用的[测试策略](lincheck-testing-strategies.md)。

## 另请参阅 {id="see-also"}

* [生成操作实参](lincheck-argument-generation-constraints.md)
* [配置操作执行选项](lincheck-operation-execution-options.md)
* [检查非阻塞进度保证](lincheck-progress-guarantees.md)
* [定义算法的顺序规范](lincheck-results-validation.md)