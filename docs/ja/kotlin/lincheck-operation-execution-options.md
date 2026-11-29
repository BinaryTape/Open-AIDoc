[//]: # (title: 操作の実行オプション)
[//]: # (description: 並行操作に対するLincheckの実行オプションについて学びます。)

Lincheckは、特定の操作を単一スレッドで実行する、操作を一度だけ実行する、操作をブロッキングとしてマークするなど、特定の操作がどのように実行されるかを制御するための一連のオプションを提供しています。

この記事では、さまざまな実行オプションとその設定方法について学びます。

## 単一スレッド操作グループ {id="single-thread-operation-groups"}

単一プロデューサー・単一コンシューマー（single-producer single-consumer）キューにおける操作のように、特定の操作は決して並行して実行してはならない場合があります。

並行して実行されない操作のグループを作成するには、操作を宣言する際に `nonParallelGroup` オプションを使用します。

```kotlin
```
{ src="kotlinx-lincheck/NonParallelGroupTest.kt" include-symbol="NonParallelGroupTest.poll,NonParallelGroupTest.peek,NonParallelGroupTest.offer,NonParallelGroupTest.isEmpty" }

Lincheckは、非並列グループの操作が互いに並列実行されないことを保証します。ただし、これらの操作は非並列グループ外の操作とは並列に実行される可能性があります。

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

## 1回限りの操作 {id="single-use-operations"}

テスト呼び出しごとに操作を一度だけ実行するには、`runOnce` オプションを使用します。

```kotlin
```
{ src="kotlinx-lincheck/RunOnceTest.kt" include-symbol="RunOnceTest.singleOp,RunOnceTest.regularOp" }

生成されるシナリオの例:

```text
| ----------------------------- |
| Thread 1      | Thread 2      |
| ----------------------------- |
| regularOp()   | singleOp()    |
| regularOp()   | regularOp()   |
| ----------------------------- |
```

## ブロッキング操作 {id="blocking-operations"}

操作が実行をブロックすることを意図している場合は、`blocking` オプションを使用します。テストで[ノンブロッキング保証](lincheck-progress-guarantees.md)をチェックしている場合、Lincheckは `blocking` オプションが付けられた操作で実行が停止（ストール）してもテストを失敗とはみなしません。

```kotlin
```
{ src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapWithBlockingTest.put" }

## キャンセル可能な操作 {id="cancelable-operations"}

操作が[サスペンド時にキャンセル可能](https://kotlinlang.org/docs/cancellation-and-timeouts.html#suspension-points-and-cancellation)な場合は、`cancellableOnSuspension` オプションを使用します。

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="CancellableOnSuspensionTest.receive" }

次のチャネルテストを考えてみましょう。

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="CancellableOnSuspensionTest" }

<table>
<tr><td><code>cancellableOnSuspension = false</code></td><td><code>cancellableOnSuspension = true</code></td></tr>
<tr>
<td><code>receive()</code> がサスペンドされた場合、シナリオの残りの部分でもサスペンドされたままになります。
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
<td>Lincheckは、<code>receive()</code> がサスペンドされた後にキャンセルされるシナリオを探索します。これにより、実際のコルーチンコードをより適切にモデル化できます。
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

### 即時キャンセル {id="prompt-cancellation"}

`cancellableOnSuspension` が有効になっており、かつその操作が[即時キャンセル（prompt cancellation）](https://kotlinlang.org/docs/cancellation-and-timeouts.html#handle-values-safely-when-canceling-coroutines)をサポートする必要がある場合は、`promptCancellation` を `true` に設定することもできます。

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="PromptCancellationTest.receive" }

次のチャネルテストを考えてみましょう。

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="PromptCancellationTest" }

<table>
<tr><td><code>promptCancellation = false</code></td><td><code>promptCancellation = true</code></td></tr>
<tr>
<td>Lincheckは、操作が実際にサスペンドされた<b>後</b>にのみ操作のキャンセルを試行できます。Lincheckがキャンセルを試行する前に操作が再開（resume）された場合、キャンセルは失敗し、操作は通常どおり完了します。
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
<td>Lincheckは、操作が<b>すでに再開されている</b>ものの、まだ実行される機会がなかった場合でも、操作をキャンセルできます。これは、コルーチンが再開された瞬間と実際に結果を処理する瞬間の間にキャンセルされるという、実際の動作をモデル化しています。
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

## 関連項目 {id="see-also"}

* [ノンブロッキング進捗保証のチェック](lincheck-progress-guarantees.md)
* [アルゴリズムの逐次仕様の定義](lincheck-results-validation.md)