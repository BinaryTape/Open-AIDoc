[//]: # (title: 操作执行选项)
[//]: # (description: 了解 Lincheck 用于并发操作的执行选项。)

Lincheck 提供了一组选项来控制特定操作的执行方式，例如在单线程上运行操作、仅执行一次操作、将操作标记为阻塞等。

在本文中，你将了解不同的执行选项以及如何设置它们。

## 单线程操作组 {id="single-thread-operation-groups"}

某些操作要求绝不能并发运行，例如单生产者单消费者队列中的操作。

要创建一组绝不并行执行的操作，请在声明操作时使用 `nonParallelGroup` 选项：

```kotlin
@Operation(nonParallelGroup = "consumers")
fun poll(): Int? = queue.poll()

@Operation(nonParallelGroup = "consumers")
fun peek(): Int? = queue.peek()

@Operation(nonParallelGroup = "producer")
fun offer(x: Int) = queue.offer(x)

@Operation
fun isEmpty(): Boolean = queue.isEmpty()
```

Lincheck 确保来自非并行组的操作之间绝不并行执行。但是，这些操作仍可以与非并行组之外的操作并行运行：

```text
| --------------------- |
| Thread 1  | Thread 2  |
| --------------------- |
| poll()    | offer(0)  |
| peek()    | offer(0)  |
| poll()    | isEmpty() |
| poll()    | isEmpty() |
| isEmpty() | isEmpty() |
| --------------------- |
```

## 单次操作 {id="single-use-operations"}

使用 `runOnce` 选项可使操作在每次测试调用中仅执行一次：

```kotlin
@Operation(runOnce = true)
fun singleOp() = struct.singleOp()

@Operation
fun regularOp() = struct.regularOp()
```

生成的场景示例：

```text
| ----------------------------- |
| Thread 1      | Thread 2      |
| ----------------------------- |
| regularOp()   | singleOp()    |
| regularOp()   | regularOp()   |
| ----------------------------- |
```

## 阻塞操作 {id="blocking-operations"}

如果操作旨在阻塞执行，请使用 `blocking` 选项。如果测试检查[非阻塞保证](lincheck-progress-guarantees.md)，当执行在标记有 `blocking` 选项的操作上停止时，Lincheck 不会判定测试失败：

```kotlin
@Operation(blocking = true)
fun put(key: Int, value: Int) = map.put(key, value)
```

## 可取消操作 {id="cancelable-operations"}

如果操作在其[挂起时可被取消](https://kotlinlang.org/docs/cancellation-and-timeouts.html#suspension-points-and-cancellation)，请使用 `cancellableOnSuspension` 选项：

```kotlin
@Operation(cancellableOnSuspension = true)
suspend fun receive() = ch.receive()
```

考虑以下通道测试：

```kotlin
@Param(name = "value", gen = IntGen::class, conf = "1:3")
class CancellableOnSuspensionTest {
    private val ch = Channel<Int>()

    @Operation
    suspend fun send(@Param(name = "value") value: Int) = ch.send(value)

    @Operation(cancellableOnSuspension = true)
    suspend fun receive() = ch.receive()

    @Test
    fun test() = Lincheck.runConcurrentTest(LincheckSettings {
        modelChecking()
        scenarioGeneration {
            randomScenarios = 50
            invocationsPerScenario = 1000
        }
    }, this::class)
}
```

<table>
<tr><td><code>cancellableOnSuspension = false</code></td><td><code>cancellableOnSuspension = true</code></td></tr>
<tr>
<td>如果 <code>receive()</code> 挂起，它将在该场景的剩余部分中保持挂起状态：
<code-block lang="text">
| ----------------------------------- |
|      Thread 1    |      Thread 2    |
| ----------------------------------- |
| send(3)          | send(3) + cancel |
| receive()        | send(2) + cancel |
| receive()        | receive()        |
| receive()        | receive()        |
| send(1) + cancel | receive()        |
| ----------------------------------- |
</code-block>
</td>
<td>Lincheck 会探索 <code>receive()</code> 挂起然后被取消的场景，这更好地模拟了现实生活中的协程代码：
<code-block lang="text">
| --------------------------------------- |
|      Thread 1      |      Thread 2      |
| --------------------------------------- |
| send(3)            | send(3) + cancel   |
| receive() + cancel | send(2) + cancel   |
| receive() + cancel | receive()          |
| receive() + cancel | receive() + cancel |
| send(1) + cancel   | receive() + cancel |
| --------------------------------------- |
</code-block>
</td>
</tr>
</table>

### 及时取消 {id="prompt-cancellation"}

如果启用了 `cancellableOnSuspension`，并且该操作应支持[及时取消 (Prompt Cancellation)](https://kotlinlang.org/docs/cancellation-and-timeouts.html#handle-values-safely-when-canceling-coroutines)，还可以将 `promptCancellation` 设置为 `true`：

```kotlin
@Operation(cancellableOnSuspension = true, promptCancellation = true)
suspend fun receive() = ch.receive()
```

考虑以下通道测试：

```kotlin
@Param(name = "value", gen = IntGen::class, conf = "1:3")
class PromptCancellationTest {
    private val ch = Channel<Int>()

    @Operation
    suspend fun send(@Param(name = "value") value: Int) = ch.send(value)

    @Operation(cancellableOnSuspension = true, promptCancellation = true)
    suspend fun receive() = ch.receive()

    @Test
    fun test() = Lincheck.runConcurrentTest(LincheckSettings {
        modelChecking()
        scenarioGeneration {
            randomScenarios = 50
            invocationsPerScenario = 1000
        }
    }, this::class)
}
```

<table>
<tr><td><code>promptCancellation = false</code></td><td><code>promptCancellation = true</code></td></tr>
<tr>
<td>Lincheck 只能在操作实际被挂起<b>之后</b>尝试取消该操作。如果在 Lincheck 尝试取消之前操作已恢复，则取消失败，操作正常完成：
<code-block lang="text">
| --------------------------------------- |
|      Thread 1      |      Thread 2      |
| --------------------------------------- |
| send(2)            | send(2)            |
| send(2) + cancel   | receive() + cancel |
| receive() + cancel | receive()          |
| receive()          | send(3) + cancel   |
| send(2)            | receive()          |
| --------------------------------------- |
</code-block>
</td>
<td>即使操作<b>已经恢复</b>但尚未有机会运行，Lincheck 也可以取消该操作。这模拟了现实生活中的行为，即协程可以在其恢复与实际处理结果之间被取消：
<code-block lang="text">
| ---------------------------------------------- |
|      Thread 1      |         Thread 2          |
| ---------------------------------------------- |
| send(2)            | send(2)                   |
| send(2) + cancel   | receive() + cancel        |
| receive() + cancel | receive() + prompt_cancel |
| receive()          | send(3) + cancel          |
| send(2)            | receive()                 |
| ---------------------------------------------- |
</code-block>
</td>
</tr>
</table>

## 另请参阅 {id="see-also"}

* [检查非阻塞进度保证](lincheck-progress-guarantees.md)
* [定义算法的顺序规约](lincheck-results-validation.md)