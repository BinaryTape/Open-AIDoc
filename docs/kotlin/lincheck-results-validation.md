[//]: # (title: 结果验证与校验)
[//]: # (description: 了解 Lincheck 如何验证并发执行的结果。)

在执行针对并发数据结构生成的场景后，Lincheck 会根据指定的验证模型（例如，线性一致性）来验证执行结果，并可选择根据用户提供的校验函数检查数据结构的最终状态。

## 验证 (Verification) {id="verification"}

在验证过程中，Lincheck 会尝试在并发场景的操作中找到一种顺序执行方式，使其能够达到与并发执行相同的结果：

![Lincheck 中验证过程的图解。Lincheck 将并发执行与不同的顺序执行进行比较。](verification-process.svg){width=700}

根据[验证模型](#verification-models)的不同，对顺序执行可能会有额外的限制。如果没有符合验证属性的顺序执行能够产生所观察到的结果，Lincheck 就会报告错误。

### 顺序规范 (Sequential specification) {id="sequential-specification"}

默认情况下，在验证过程中，Lincheck 会使用*并发*数据结构的操作来构建顺序执行。

你可以指定一个具有匹配操作的顺序数据结构，以便：
* 确保并发数据结构提供与顺序数据结构相同的结果。

  通常，单线程实现比线程安全实现更简单，因此更容易验证其正确性（例如 `HashMap` 与 `ConcurrentHashMap`，`LinkedList` 与 `ConcurrentLinkedQueue`）。

  通过比较同一结构两种版本的执行结果，你可以确保更复杂的并发结构在单线程环境下的行为与更简单的结构一致。

* 在单个测试中同时验证顺序正确性和并发安全性。

![Lincheck 中验证过程的图解。Lincheck 将并发执行与不同的顺序执行进行比较。顺序执行使用所指定结构的顺序版本的操作。](verification-process-seq.svg){width=700}

要指定数据结构的顺序版本：

1. 实现一个数据结构，其中包含由 Lincheck 测试的所有并发函数的顺序版本。
2. 在 `scenarioGeneration` 中设置 `sequentialSpecification` 选项：

   ```kotlin
   @Test
   fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings {
       stress()
       scenarioGeneration {
           sequentialSpecification = SequentialQueue::class.java
       }
   }, this::class)
   ```

以下是使用单线程 `LinkedList` 作为 `ConcurrentLinkedQueue` 的顺序规范的 Lincheck 测试示例：

```kotlin
class ConcurrentLinkedQueueTest {
    private val s = ConcurrentLinkedQueue<Int>()

    @Operation
    fun add(value: Int) = s.add(value)

    @Operation
    fun poll(): Int? = s.poll()

    @Test
    fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings {
        stress()
        scenarioGeneration {
            sequentialSpecification = SequentialQueue::class.java
        }
    }, this::class)
}

class SequentialQueue {
    private val s = LinkedList<Int>()

    fun add(x: Int) = s.add(x)
    fun poll(): Int? = s.poll()
}
```

### 验证模型 (Verification models) {id="verification-models"}

默认情况下，Lincheck 会根据线性一致性 (linearizability) 模型来验证并发执行的结果。
要应用不同的验证模型，请使用 `verifier` 选项：

```kotlin
@Test
fun customVerifierTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking()
    scenarioGeneration {
        verifier = SerializabilityVerifier::class.java
    }
}, this::class)
```

Lincheck 提供了以下验证器类：

* `LinearizabilityVerifier` – 默认选项。如果存在某种顺序执行方式能够保留并发执行中各操作之间的 [“happens-before”](https://en.wikipedia.org/wiki/Happened-before) 关系，则该并发执行有效。
* `QuiescentConsistencyVerifier` – 使用*静态一致性 (quiescent consistency)* 模型，其工作方式与线性一致性模型类似，但 “happens-before” 约束不会应用于带有 `@QuiescentConsistent` 注解的操作：

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier` 不会跟踪实际的[静止点 (quiescent points)](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf)。
   > 该验证器可能会漏掉发生在静止点边界之间的错误。
   >
   {style="note"}

* `SerializabilityVerifier` – 使用*可串行化 (serializability)* 模型，在此模型下，只要存在某种能够产生与并发执行相同结果的顺序执行（任意顺序），无论是否存在 “happens-before” 约束，并发执行都是有效的。它可用于并发操作的相对顺序并不重要的结构。

#### 比较可串行化与线性一致性 {id="compare-serializability-and-linearizability"}

为了理解这两种模型之间的区别，请看一个数据结构如何满足可串行化但不满足线性一致性：

1. 考虑以下数据结构：

   ```kotlin
   class ConcurrentQueue {
       private val elements: MutableList<Int> = ArrayList()
   
       fun put(x: Int) = synchronized(this) {
           elements += x
       }
   
       fun poll(): Int? = synchronized(this) {
           if (elements.isEmpty()) return null
           elements.shuffle()
           elements.removeAt(0)
       }
   }
   ```

   此并发结构的行为不正确：它像普通队列一样存储元素，但返回元素时却是随机的。

2. 实现该队列的顺序版本，使其能够正确存储并返回元素：

   ```kotlin
   class CorrectSequentialQueue {
       private val elements: MutableList<Int> = ArrayList()
   
       fun put(x: Int) {
           elements += x
       }
   
       fun poll(): Int? = if (elements.isEmpty()) null else elements.removeAt(0)
   }
   ```

3. 创建一个测试类并声明 `put()` 和 `poll()` 操作：

   ```kotlin
   @Param(name = "value", gen = IntGen::class, conf = "1:2")
   class ConcurrentQueueTest {
       private val q = ConcurrentQueue()
   
       @Operation
       fun put(@Param(name = "value") x: Int) = q.put(x)
   
       @Operation
       fun poll(): Int? = q.poll()
   }
   ```

4. 声明并运行可串行化测试：

   ```kotlin
   @Test
   fun serializabilityTest() = Lincheck.runConcurrentTest(LincheckSettings {
       modelChecking()
       scenarioGeneration {
           operationsBefore = 0
           operationsAfter = 0
           operationsPerThread = 2
           threads = 2
           // 使用 `SerializabilityVerifier`
           verifier = SerializabilityVerifier::class.java
           // 指定结构的顺序版本
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   该测试应成功通过。

5. 声明并运行线性一致性测试：

   ```kotlin
   @Test
   fun linearizabilityTest() = Lincheck.runConcurrentTest(LincheckSettings {
       modelChecking()
       scenarioGeneration {
           randomScenarios = 100
           invocationsPerScenario = 10_000
           operationsBefore = 0
           operationsAfter = 0
           operationsPerThread = 2
           threads = 2
           // 显示完整的失败场景
           minimizeFailedScenario = false
           // 指定结构的顺序版本
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   测试应失败并显示以下报告：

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

   由于可串行化测试通过了，因此存在 `SequentialQueue` 操作的*某种*顺序能够产生 `poll(): 1`，例如：

   ![双线程场景中的操作重排为单线程场景的动画。线程 2 先执行，包含两个操作：`put(2)` 然后是 `put(1)`。线程 1 后执行，包含两个操作：`put(3)` 然后是 `poll(): 1`。单线程场景的操作顺序如下：`put(1)`、`put(2)`、`put(3)`、`poll(): 1`。由于 `put(1)` 现在是第一个操作，因此 `poll()` 正确返回了值 `1`。](reorder.gif){width=500}

   然而，线性一致性进一步限制了操作顺序：如果并发执行中操作 `A` 在操作 `B` 开始之前完成，则在顺序执行中 `A` 必须在 `B` 之前执行。线性一致执行的示例如下所示：

   ![双线程场景中的操作重排为单线程场景的动画。线程 1 先执行，包含两个操作：`put(1)` 然后是 `put(2)`。线程 2 后执行，包含两个操作：`poll(): 1` 然后是 `poll(): 2`。单线程场景的操作顺序如下：`put(1)`、`put(2)`、`poll(): 1`、`poll(): 2`。所有 `poll()` 操作均返回正确的值。](reorderLin.gif){width=500}

   因为 Lincheck 在验证期间无法重排这些 `put()` 操作，所以它找不到符合线性一致性限制的顺序执行。这就会导致测试失败。

## 校验 (Validation) {id="validation"}

默认情况下，Lincheck 在执行生成的场景后不会校验并发数据结构的状态。
若要检查最终状态，请在测试类中的校验函数上使用 `@Validate` 注解：

```kotlin
@Validate
fun validate() {
    // 检查数据结构的某些属性
    // 如果违反检查则抛出异常
    check(storage.size >= 2) { "Size must be at least 2, but was ${storage.size}" }
}
```

校验函数应当：
* 不接受任何实参。
* 在数据结构处于无效状态时抛出异常。

## 后续步骤 {id="what-s-next"}

* [配置实参生成约束](lincheck-argument-generation-constraints.md)
* [配置操作执行](lincheck-operation-execution-options.md)
* [检查非阻塞进度保证](lincheck-progress-guarantees.md)