[//]: # (title: 操作执行选项)
[//]: # (description: 了解 Lincheck 用于并发操作的执行选项。)

Lincheck 提供了一组选项，用于控制特定操作的执行方式，例如在单个线程上运行操作、仅执行一次操作、将操作标记为阻塞等。

在本文中，你将了解不同的执行选项以及如何设置它们。

## 单线程操作组 {id="single-thread-operation-groups"}

某些操作绝不能并发运行，例如单生产者单消费者队列中的操作。

要创建绝不并行执行的操作组，请在声明操作时使用 `nonParallelGroup` 选项：

```kotlin
```
{ src="kotlinx-lincheck/NonParallelGroupTest.kt" include-symbol="NonParallelGroupTest.poll,NonParallelGroupTest.peek,NonParallelGroupTest.offer,NonParallelGroupTest.isEmpty" }

Lincheck 确保非并行组中的操作绝不会相互并行执行。但是，这些操作仍然可以与非并行组之外的操作并行运行：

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

使用 `runOnce` 选项可以在每次测试调用中仅执行该操作一次：

```kotlin
```
{ src="kotlinx-lincheck/RunOnceTest.kt" include-symbol="RunOnceTest.singleOp,RunOnceTest.regularOp" }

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

如果操作旨在阻塞执行，请使用 `blocking` 选项。如果测试检查[非阻塞保证](lincheck-progress-guarantees.md)，当执行在标记有 `blocking` 选项的操作上停滞时，Lincheck 不会使测试失败：

```kotlin
```
{ src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapWithBlockingTest.put" }

## 可取消操作 {id="cancelable-operations"}

如果操作可以在[挂起时被取消](https://kotlinlang.org/docs/cancellation-and-timeouts.html#suspension-points-and-cancellation)，请使用 `cancellableOnSuspension` 选项：

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="CancellableOnSuspensionTest.receive" }

考虑以下通道测试：

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="CancellableOnSuspensionTest" }

<table>
<tr><td><code>cancellableOnSuspension = false</code></td><td><code>cancellableOnSuspension = true</code></td></tr>
<tr>
<td>如果 <code>receive()</code> 被挂起，它将在场景的剩余部分中保持挂起状态：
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
<td>Lincheck 会探索 <code>receive()</code> 被挂起然后被取消的场景，这能更好地模拟真实的协程代码：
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

如果启用了 `cancellableOnSuspension` 且该操作应支持[及时取消](https://kotlinlang.org/docs/cancellation-and-timeouts.html#handle-values-safely-when-canceling-coroutines)，还可以将 `promptCancellation` 设置为 `true`：

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="PromptCancellationTest.receive" }

考虑以下通道测试：

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="PromptCancellationTest" }

<table>
<tr><td><code>promptCancellation = false</code></td><td><code>promptCancellation = true</code></td></tr>
<tr>
<td>Lincheck 只能在操作实际挂起<b>之后</b>尝试取消它。如果该操作在 Lincheck 尝试取消之前已恢复，则取消失败且操作正常完成：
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
<td>即使操作<b>已经恢复</b>但尚未有机会运行，Lincheck 也可以取消该操作。这模拟了协程在被恢复到实际处理结果之间可能被取消的真实行为：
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