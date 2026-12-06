[//]: # (title: 연산 실행 옵션)
[//]: # (description: 동시성 연산에 대한 Lincheck의 실행 옵션에 대해 알아봅니다.)

Lincheck는 단일 스레드에서 연산 실행하기, 연산을 한 번만 실행하기, 연산을 블로킹으로 표시하기 등 특정 연산이 실행되는 방식을 제어하기 위한 일련의 옵션을 제공합니다.

이 문서에서는 다양한 실행 옵션과 이를 설정하는 방법에 대해 알아봅니다.

## 단일 스레드 연산 그룹 {id="single-thread-operation-groups"}

단일 생산자-단일 소비자(single-producer single-consumer) 큐의 연산처럼 특정 연산은 절대로 동시에 실행되어서는 안 되는 경우가 있습니다.

절대로 병렬로 실행되지 않는 연산 그룹을 생성하려면, 연산을 선언할 때 `nonParallelGroup` 옵션을 사용하세요.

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

Lincheck는 비병렬 그룹에 속한 연산들이 서로 병렬로 실행되지 않도록 보장합니다. 하지만 이 연산들도 비병렬 그룹 외부에 있는 연산들과는 병렬로 실행될 수 있습니다.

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

## 1회성 연산 {id="single-use-operations"}

테스트 호출(invocation)당 연산을 한 번만 실행하려면 `runOnce` 옵션을 사용하세요.

```kotlin
@Operation(runOnce = true)
fun singleOp() = struct.singleOp()

@Operation
fun regularOp() = struct.regularOp()
```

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

연산이 실행을 블로킹(차단)하도록 의도된 경우 `blocking` 옵션을 사용하세요. 테스트에서 [논블로킹 보장(non-blocking guarantees)](lincheck-progress-guarantees.md)을 검사할 때, Lincheck는 `blocking` 옵션이 지정된 연산에서 실행이 지연(stall)되더라도 테스트를 실패로 처리하지 않습니다.

```kotlin
@Operation(blocking = true)
fun put(key: Int, value: Int) = map.put(key, value)
```

## 취소 가능한 연산 {id="cancelable-operations"}

연산이 [일시 중단(suspend)될 때 취소](https://kotlinlang.org/docs/cancellation-and-timeouts.html#suspension-points-and-cancellation)될 수 있는 경우 `cancellableOnSuspension` 옵션을 사용하세요.

```kotlin
@Operation(cancellableOnSuspension = true)
suspend fun receive() = ch.receive()
```

다음 채널 테스트를 살펴보세요.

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
<td><code>receive()</code>가 일시 중단되면, 시나리오의 나머지 부분 동안 계속 일시 중단된 상태로 유지됩니다.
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
<td>Lincheck는 <code>receive()</code>가 일시 중단된 후 취소되는 시나리오를 탐색하므로, 실제 코루틴 코드를 더 잘 모델링합니다.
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

### 즉시 취소 {id="prompt-cancellation"}

`cancellableOnSuspension`이 활성화되어 있고 연산이 [즉시 취소(prompt cancellation)](https://kotlinlang.org/docs/cancellation-and-timeouts.html#handle-values-safely-when-canceling-coroutines)를 지원해야 한다면, `promptCancellation`도 `true`로 설정할 수 있습니다.

```kotlin
@Operation(cancellableOnSuspension = true, promptCancellation = true)
suspend fun receive() = ch.receive()
```

다음 채널 테스트를 살펴보세요.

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
<td>Lincheck는 연산이 실제로 일시 중단된 <b>이후에만</b> 취소를 시도할 수 있습니다. Lincheck가 취소를 시도하기 전에 연산이 재개(resume)된 경우 취소는 실패하며 연산이 정상적으로 완료됩니다.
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
<td>Lincheck는 연산이 <b>이미 재개되었더라도</b> 아직 실행될 기회를 얻지 못한 상태라면 취소할 수 있습니다. 이는 코루틴이 재개된 시점과 실제로 결과를 처리하는 시점 사이에 취소될 수 있는 실제 동작을 모델링합니다.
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

* [논블로킹 진행 보장 검사](lincheck-progress-guarantees.md)
* [알고리즘의 순차 명세 정의](lincheck-results-validation.md)