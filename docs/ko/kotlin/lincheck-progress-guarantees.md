[//]: # (title: 진행 보장)
[//]: # (description: Lincheck에서 알고리즘의 방해 자유(obstruction-freedom)를 검증하는 방법을 알아봅니다.)

많은 동시성 알고리즘은 대기 자유(wait-freedom), 락 자유(lock-freedom) 또는 방해 자유(obstruction-freedom)와 같은 [넌블로킹 진행 보장(non-blocking progress guarantees)](https://en.wikipedia.org/wiki/Non-blocking_algorithm)을 제공합니다.

Lincheck은 방해 자유(obstruction-freedom)에 대한 검증만 지원합니다. 하지만 락 프리(lock-free) 및 웨이트 프리(wait-free) 알고리즘도 방해 자유(obstruction-free)를 만족하므로, 방해 자유를 위반하는 것은 이러한 더 강력한 보장도 위반한다는 것을 의미합니다.

프로그램의 방해 자유 보장을 검증하려면 `modelChecking`에서 `checkObstructionFreedom = true`를 설정합니다:

```kotlin
```
{ src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentSkipListMapTest.modelCheckingTest" }

> `checkObstructionFreedom` 옵션은 [모델 검사(model checking)](lincheck-testing-strategies.md#model-checking)
> 전략에서만 사용할 수 있습니다.
>
{style="warning"}

Lincheck은 다른 모든 스레드가 일시 중지되었을 때 특정 스레드가 계속 진행할 수 있는지를 확인하여 방해 자유를 검증합니다. 스레드의 실행이 [루프에 갇히는 경우](lincheck-testing-strategies-options.md#stalled-execution-detection), Lincheck은 활성 락(active lock)으로 보고합니다.

특정 함수가 의도적으로 블로킹되는 경우에는 [`@Operation(blocking = true)`](lincheck-operation-execution-options.md#blocking-operations)로 표시하여 오탐을 방지할 수 있습니다.

## 예제: `ConcurrentHashMap`의 방해 자유(obstruction-freedom) 테스트 {id="example-test-concurrenthashmap-for-obstruction-freedom"}

이 예제에서는 `ConcurrentHashMap` 구조의 `put()` 함수를 테스트합니다.

1. `ConcurrentHashMapTest.kt` 파일을 생성합니다.
2. `ConcurrentHashMap`에 대한 테스트 클래스를 작성하고, `put()` 함수와 `checkObstructionFreedom` 옵션이 활성화된 테스트 함수를 선언합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapTest" }
   
   [`threads`](lincheck-testing-strategies-options.md#scenario-generation) 및
   [`operationsPerThread`](lincheck-testing-strategies-options.md#scenario-generation)
   옵션은 잠재적인 실행 시나리오의 수를 줄이기 위해 사용됩니다. 이러한 옵션은 테스트의 성공/실패 여부를 바꾸지는 않지만, 테스트 시간을 크게 단축해 줍니다.

3. 테스트를 실행합니다. 다음과 같은 리포트와 함께 테스트가 실패해야 합니다:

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

4. `put()` 함수 어노테이션에 `blocking = true` 옵션을 추가합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapWithBlockingTest.put" }

5. 테스트를 다시 실행합니다. 이번에는 성공적으로 통과해야 합니다.

## 예제: `ConcurrentSkipListMap`의 방해 자유(obstruction-freedom) 테스트 {id="example-test-concurrentskiplistmap-for-obstruction-freedom"}

이 예제에서는 넌블로킹 `ConcurrentSkipListMap` 구조의 `put()` 함수를 테스트합니다.

1. `ConcurrentSkipListMapTest.kt` 파일을 생성합니다.
2. `ConcurrentSkipListMap`에 대한 테스트 클래스를 작성하고, `put()` 함수와 `checkObstructionFreedom` 옵션이 활성화된 테스트 함수를 선언합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentSkipListMapTest" }

3. 테스트를 실행합니다. 성공적으로 통과해야 합니다.

## 관련 항목 {id="see-also"}

* [인자 생성 제약 조건 구성](lincheck-argument-generation-constraints.md)
* [연산 실행 구성](lincheck-operation-execution-options.md)
* [실행 결과 검증](lincheck-results-validation.md)