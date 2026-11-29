[//]: # (title: 연산 실행 옵션)
[//]: # (description: 동시성 연산을 위한 Lincheck의 실행 옵션에 대해 알아봅니다.)

Lincheck은 단일 스레드에서 연산을 실행하거나, 연산을 한 번만 실행하거나, 연산을 블로킹으로 표시하는 등 특정 연산의 실행 방식을 제어하기 위한 일련의 옵션을 제공합니다.

이 문서에서는 다양한 실행 옵션과 이를 설정하는 방법에 대해 알아봅니다.

## 단일 스레드 연산 그룹 {id="single-thread-operation-groups"}

단일 생산자 단일 소비자(single-producer single-consumer) 큐의 연산과 같은 특정 연산들은 절대로 동시에 실행되어서는 안 됩니다.

병렬로 실행되지 않는 연산 그룹을 생성하려면 연산을 선언할 때 `nonParallelGroup` 옵션을 사용하세요.

```kotlin
```
{ src="kotlinx-lincheck/NonParallelGroupTest.kt" include-symbol="NonParallelGroupTest.poll,NonParallelGroupTest.peek,NonParallelGroupTest.offer,NonParallelGroupTest.isEmpty" }

Lincheck은 비병렬 그룹에 속한 연산들이 서로 병렬로 실행되지 않도록 보장합니다. 하지만 이러한 연산들도 비병렬 그룹 외부에 있는 연산들과는 병렬로 실행될 수 있습니다.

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

## 1회 실행 연산 {id="single-use-operations"}

테스트 호출당 연산을 한 번만 실행하려면 `runOnce` 옵션을 사용하세요.

```kotlin
```
{ src="kotlinx-lincheck/RunOnceTest.kt" include-symbol="RunOnceTest.singleOp,RunOnceTest.regularOp" }

생성된 시나리오의 예:

```text
| ----------------------------- |
| Thread 1      | Thread 2      |
| ----------------------------- |
| regularOp()   | singleOp()    |
| regularOp()   | regularOp()   |
| ----------------------------- |
```

## 블로킹 연산 {id="blocking-operations"}

연산이 실행을 차단(block)하도록 의도된 경우 `blocking` 옵션을 사용하세요. 테스트가 [논블로킹 보장](lincheck-progress-guarantees.md)을 확인하는 경우, Lincheck은 `blocking` 옵션으로 표시된 연산에서 실행이 지연되더라도 테스트를 실패로 처리하지 않습니다.

```kotlin
```
{ src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapWithBlockingTest.put" }

## 취소 가능한 연산 {id="cancelable-operations"}

연산이 [일시 중단될 때 취소](https://kotlinlang.org/docs/cancellation-and-timeouts.html#suspension-points-and-cancellation)될 수 있는 경우 `cancellableOnSuspension` 옵션을 사용하세요.

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="CancellableOnSuspensionTest.receive" }

다음 채널 테스트를 살펴보세요.

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="CancellableOnSuspensionTest" }

<table>
<tr><td><code>cancellableOnSuspension = false</code></td><td><code>cancellableOnSuspension = true</code></td></tr>
<tr>
<td><code>receive()</code>가 일시 중단되면, 시나리오가 끝날 때까지 일시 중단된 상태를 유지합니다.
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
<td>Lincheck은 <code>receive()</code>가 일시 중단된 후 취소되는 시나리오를 탐색하므로, 실제 코루틴 코드를 더 잘 모델링합니다.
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

### 즉각적인 취소 (Prompt cancellation) {id="prompt-cancellation"}

`cancellableOnSuspension`이 활성화되어 있고 연산이 [즉각적인 취소(prompt cancellation)](https://kotlinlang.org/docs/cancellation-and-timeouts.html#handle-values-safely-when-canceling-coroutines)를 지원해야 하는 경우, `promptCancellation`을 `true`로 설정할 수도 있습니다.

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="PromptCancellationTest.receive" }

다음 채널 테스트를 살펴보세요.

```kotlin
```
{ src="kotlinx-lincheck/CancellableOperationsTests.kt" include-symbol="PromptCancellationTest" }

<table>
<tr><td><code>promptCancellation = false</code></td><td><code>promptCancellation = true</code></td></tr>
<tr>
<td>Lincheck은 연산이 실제로 일시 중단된 <b>이후에만</b> 취소를 시도할 수 있습니다. Lincheck이 취소를 시도하기 전에 연산이 재개(resumed)된 경우, 취소는 실패하고 연산은 정상적으로 완료됩니다.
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
<td>Lincheck은 연산이 <b>이미 재개되었더라도</b> 아직 실행될 기회를 얻지 못한 상태라면 취소할 수 있습니다. 이는 코루틴이 재개되는 시점과 실제로 결과를 처리하는 시점 사이에 취소될 수 있는 실제 동작을 모델링합니다.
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

## 함께 보기 {id="see-also"}

* [논블로킹 진행 보장 확인](lincheck-progress-guarantees.md)
* [알고리즘의 순차적 사양 정의](lincheck-results-validation.md)