[//]: # (title: オペレーションの実行オプション)
[//]: # (description: 並行オペレーションに対するLincheckの実行オプションについて学びます。)

Lincheckは、オペレーションを単一スレッドで実行する、オペレーションを一度だけ実行する、オペレーションをブロッキングとしてマークするなど、特定のオペレーションがどのように実行されるかを制御するための一連のオプションを提供しています。

この記事では、さまざまな実行オプションとその設定方法について学びます。

## 単一スレッドオペレーショングループ {id="single-thread-operation-groups"}

単一プロデューサー・単一コンシューマー（SPSC）キュー内のオペレーションなど、一部のオペレーションは決して並行して実行してはならないという要件があります。

並列に実行されないオペレーションのグループを作成するには、オペレーションを宣言する際に `nonParallelGroup` オプションを使用します。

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

Lincheckは、同じ非並列グループ（non-parallel group）に属するオペレーション同士が決して並列に実行されないように保証します。ただし、これらのオペレーションは非並列グループ外のオペレーションとは並行して実行される可能性があります。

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

## 単一実行オペレーション {id="single-use-operations"}

テストの呼び出しごとにオペレーションを一度だけ実行するには、`runOnce` オプションを使用します。

```kotlin
@Operation(runOnce = true)
fun singleOp() = struct.singleOp()

@Operation
fun regularOp() = struct.regularOp()
```

生成されるシナリオの例:

```text
| ----------------------------- |
| Thread 1      | Thread 2      |
| ----------------------------- |
| regularOp()   | singleOp()    |
| regularOp()   | regularOp()   |
| ----------------------------- |
```

## ブロッキングオペレーション {id="blocking-operations"}

オペレーションが実行をブロックすることを意図している場合は、`blocking` オプションを使用します。テストで[ノンブロッキング保証](lincheck-progress-guarantees.md)をチェックしている場合、`blocking` オプションが付けられたオペレーションで実行が停止（ストール）しても、Lincheckはそのテストを失敗とはみなしません。

```kotlin
@Operation(blocking = true)
fun put(key: Int, value: Int) = map.put(key, value)
```

## キャンセル可能なオペレーション {id="cancelable-operations"}

オペレーションが[中断時にキャンセル可能](https://kotlinlang.org/docs/cancellation-and-timeouts.html#suspension-points-and-cancellation)な場合は、`cancellableOnSuspension` オプションを使用します。

```kotlin
@Operation(cancellableOnSuspension = true)
suspend fun receive() = ch.receive()
```

次のチャネルテストを考えてみましょう。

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
<td><code>receive()</code> が中断されると、シナリオの残りの部分でも中断されたままになります。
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
<td>Lincheckは <code>receive()</code> が中断された後にキャンセルされるシナリオを探索します。これにより、実際のコルーチンコードをより忠実にモデル化できます。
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

### 即時キャンセル (Prompt cancellation) {id="prompt-cancellation"}

`cancellableOnSuspension` が有効で、かつオペレーションが[即時キャンセル (prompt cancellation)](https://kotlinlang.org/docs/cancellation-and-timeouts.html#handle-values-safely-when-canceling-coroutines) をサポートする必要がある場合は、`promptCancellation` を `true` に設定することもできます。

```kotlin
@Operation(cancellableOnSuspension = true, promptCancellation = true)
suspend fun receive() = ch.receive()
```

次のチャネルテストを考えてみましょう。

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
<td>Lincheckは、オペレーションが実際に中断された<b>後</b>にのみ、そのオペレーションのキャンセルを試みることができます。Lincheckがキャンセルを試みる前にオペレーションが再開（resume）された場合、キャンセルは失敗し、オペレーションは通常通り完了します。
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
<td>Lincheckは、オペレーションが<b>すでに再開されている</b>ものの、まだ実行される機会を得ていない場合でもキャンセルできます。これは、コルーチンが再開された瞬間と実際に結果を処理する瞬間の間にキャンセルされる可能性があるという、実際の動作をモデル化しています。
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

## 関連情報 {id="see-also"}

* [ノンブロッキング進行保証の検証](lincheck-progress-guarantees.md)
* [アルゴリズムの逐次仕様の定義](lincheck-results-validation.md)