[//]: # (title: 结果验证与校验)
[//]: # (description: 了解 Lincheck 如何验证并发执行的结果。)

在为并发数据结构执行生成的场景后，Lincheck 会根据指定的验证模型（例如线性一致性）来验证结果，并可选择根据用户提供的校验函数检查数据结构的最终状态。

## 验证 {id="verification"}

在验证过程中，Lincheck 会尝试为并发场景中的各项操作找到一个能取得与并发执行相同结果的顺序执行：

![Lincheck 验证过程的示意图。Lincheck 将并发执行与不同的顺序执行进行比较。](verification-process.svg){width=700}

取决于[验证模型](#verification-models)，顺序执行可能会受到额外的限制。如果没有符合验证属性的顺序执行能够产生所观察到的结果，Lincheck 将报告错误。

### 顺序规约 {id="sequential-specification"}

默认情况下，在验证过程中，Lincheck 会使用*并发*数据结构自身的操作来构建顺序执行。

你可以指定一个具有对应操作的顺序数据结构，以便：
* 确保并发数据结构提供与顺序数据结构相同的结果。

  通常，单线程实现比线程安全实现更简单，因此更容易验证其正确性（例如 `HashMap` 与 `ConcurrentHashMap`、`LinkedList` 与 `ConcurrentLinkedQueue`）。

  通过比较两种结构版本的执行结果，可以确保更复杂的并发结构在单线程环境下的行为与较简单的结构相似。

* 在单个测试中同时验证顺序正确性和并发安全性。

![Lincheck 验证过程的示意图。Lincheck 将并发执行与不同的顺序执行进行比较。顺序执行使用指定的数据结构顺序版本的操作。](verification-process-seq.svg){width=700}

要指定数据结构的顺序版本：

1. 实现一个数据结构，其中包含 Lincheck 所测试的所有并发函数的顺序版本。
2. 在 `scenarioGeneration` 中设置 `sequentialSpecification` 选项：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest.stressTest" }

以下是一个 Lincheck 测试示例，使用单线程 `LinkedList` 作为 `ConcurrentLinkedQueue` 的顺序规约：

```kotlin
```
{ src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest,SequentialQueue" }

### 验证模型 {id="verification-models"}

默认情况下，Lincheck 会根据线性一致性（linearizability）模型来验证并发执行的结果。
若要应用其他验证模型，请使用 `verifier` 选项：

```kotlin
```
{ src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.customVerifierTest" }

Lincheck 提供了以下验证器类：

* `LinearizabilityVerifier` – 默认选项。如果存在能够保留并发执行中操作间 ["happens-before"](https://en.wikipedia.org/wiki/Happened-before) 关系的顺序执行，则该并发执行有效。
* `QuiescentConsistencyVerifier` – 使用*静态一致性*（quiescent consistency）模型，其运作方式与线性一致性模型类似，但对于带有 `@QuiescentConsistent` 注解的操作不会应用 "happens-before" 约束：

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier` 不会跟踪实际的[静态点（quiescent points）](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf)。
   > 验证器可能会遗漏跨越静态点边界发生的错误。
   >
   {style="note"}

* `SerializabilityVerifier` – 使用*可串行化*（serializability）模型，在该模型下，只要存在某种顺序执行（无论顺序如何）能够产生与并发执行相同的结果，并发执行即有效，不受 "happens-before" 约束的限制。它可用于并发操作的相对顺序无关紧要的结构。

#### 比较可串行化与线性一致性 {id="compare-serializability-and-linearizability"}

为了理解这两种模型之间的差异，请查看数据结构如何满足可串行化却不满足线性一致性：

1. 考虑以下数据结构：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueue" }

   这个并发结构的行为不正确：它像常规队列一样存储元素，但会随机返回它们。

2. 实现队列的顺序版本，使其能够正确存储和返回元素：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="CorrectSequentialQueue" }

3. 创建测试类并声明 `put()` 和 `poll()` 操作：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-lines="35-43,84" }

4. 声明并运行可串行化测试：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.serializabilityTest" }

   该测试应该成功通过。

5. 声明并运行线性一致性测试：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.linearizabilityTest" }

   测试应该失败，并输出以下报告：

   ```text
   | -------------------- |
   | Thread 1  | Thread 2 |
   | -------------------- |
   |           | put(2)   |
   |           | put(1)   |
   | put(3)    |          |
   | poll(): 1 |          |
   | -------------------- |
   ```

6. 分析结果。

   因为可串行化测试通过了，所以存在 `SequentialQueue` 操作的*某种*顺序能够产生 `poll(): 1`，例如：

   ![将双线程场景中的操作重新排序为单线程场景的动画。线程 2 首先执行并包含两个操作：`put(2)`，然后是 `put(1)`。线程 1 随后执行并包含两个操作：`put(3)`，然后是 `poll(): 1`。单线程场景的操作顺序如下：`put(1)`、`put(2)`、`put(3)`、`poll(): 1`。由于 `put(1)` 现在是第一个操作，`poll()` 会正确返回值 `1`。](reorder.gif){width=500}

   然而，线性一致性进一步限制了操作顺序：如果操作 `A` 在并发执行中于操作 `B` 开始前结束，则在顺序执行中 `A` 必须在 `B` 之前执行。线性一致执行的示例如下：

   ![将双线程场景中的操作重新排序为单线程场景的动画。线程 1 首先执行并包含两个操作：`put(1)`，然后是 `put(2)`。线程 2 随后执行并包含两个操作：`poll(): 1`，然后是 `poll(): 2`。单线程场景的操作顺序如下：`put(1)`、`put(2)`、`poll(): 1`、`poll(): 2`。所有 `poll()` 操作均返回正确的值。](reorderLin.gif){width=500}

   因为 Lincheck 在验证过程中无法重新排序 `put()` 操作，所以无法找到符合线性一致性约束的顺序执行。这会导致测试失败。

## 校验 {id="validation"}

默认情况下，Lincheck 在执行完生成的场景后不会校验并发数据结构的状态。
若要检查最终状态，请在测试类中的校验函数上使用 `@Validate` 注解：

```kotlin
```
{ src="kotlinx-lincheck/ValidationTest.kt" include-symbol="ValidationTest.validate" }

校验函数应当：
* 不接收任何实参。
* 在数据结构处于无效状态时抛出异常。

## 下一步 {id="what-s-next"}

* [配置实参生成约束](lincheck-argument-generation-constraints.md)
* [配置操作执行](lincheck-operation-execution-options.md)
* [检查非阻塞进度保证](lincheck-progress-guarantees.md)