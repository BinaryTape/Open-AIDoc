[//]: # (title: 임의의 코드 테스트하기)
[//]: # (description: Lincheck의 `runConcurrentTest()` 함수를 사용하여 동시성 코드를 테스트하는 방법을 알아봅니다.)

Lincheck는 임의의 동시성 코드를 테스트할 수 있는 `runConcurrentTest()` 함수를 제공합니다.

`runConcurrentTest()` 함수는 동시성 코드 블록을 여러 번 실행하고 모델 검사(model checking)를 사용하여 잠재적인 실행 스케줄을 탐색합니다.

Lincheck로 동시성 코드를 테스트하려면 다음과 같이 진행합니다.

1. 테스트 클래스를 생성합니다.

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-lines="8,24" }

2. `runConcurrentTest()`를 사용하는 멤버 함수로 테스트 함수를 작성합니다.

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-symbol="CounterTestWithInvocations.test" }

   > 함수 파라미터는 선택 사항이며, 탐색할 실행 스케줄의 수를 지정합니다.
   > 기본값은 `10_000`입니다.
   >
   {style="tip"}

3. 테스트를 실행합니다. 테스트가 실패하면 Lincheck는 올바르지 않은 동작을 유발한 실행 스케줄이 포함된 리포트를 생성합니다.

   ```text
   | ------------------------------------------------------------------------------- |
   |                   Main Thread                   |   Thread 1    |   Thread 2    |
   | ------------------------------------------------------------------------------- |
   | thread(block = Lambda#2): Thread#1              |               |               |
   | thread(block = Lambda#3): Thread#2              |               |               |
   | switch (reason: waiting for Thread 1 to finish) |               |               |
   |                                                 |               | run()         |
   |                                                 |               |   counter ➜ 0 |
   |                                                 |               |   switch      |
   |                                                 | run()         |               |
   |                                                 |   counter ➜ 0 |               |
   |                                                 |   counter = 1 |               |
   |                                                 |               |   counter = 1 |
   | Thread#1.join()                                 |               |               |
   | Thread#2.join()                                 |               |               |
   | counter.element ➜ 1                             |               |               |
   | assertEquals(2, 1): threw AssertionFailedError  |               |               |
   | ------------------------------------------------------------------------------- |
   ```

## 예제: `ConcurrentHashMap` 함수 테스트 {id="example-test-concurrenthashmap-functions"}

다음 `ConcurrentHashMap` 함수 테스트를 살펴보겠습니다.

```kotlin
```
{ src="kotlinx-lincheck/ConcurrentHashMapDeadlockTest.kt" }

이 테스트는 Lincheck가 데드락(교착 상태)으로 이어지는 실행 스케줄을 발견하여 실패합니다.

1. Thread 2가 `key2`를 인덱스 1의 버킷에 매핑하고, 이 버킷에 락을 건 후 `computeIfAbsent("key1")` 실행을 시작합니다. Thread 2가 `key1`을 매핑하고 `key1`이 있는 버킷에 락을 걸기 **전에** 실행이 Thread 2에서 Thread 1로 전환됩니다.
2. Thread 1이 `key1`을 인덱스 0의 버킷에 매핑하고, 이 버킷에 락을 건 후 `computeIfAbsent("key2")` 실행을 시작합니다. Thread 1이 `key2`를 인덱스 1의 버킷에 매핑하고 해당 버킷에 락을 걸려고 시도하지만, 이미 Thread 2에 의해 락이 걸려 있습니다. 실행이 Thread 1에서 Thread 2로 전환됩니다.
3. Thread 2가 `key1`이 있는 버킷에 락을 걸려고 시도하지만, 이미 Thread 1에 의해 락이 걸려 있습니다.

두 스레드 모두 락에 걸려 있으므로 실행이 데드락에 빠지게 됩니다.

![실패한 테스트에 대한 Lincheck 리포트 스크린샷](concurrenthashmapdeadlock.png){thumbnail="true" width=700}

## 다음 단계 {id="what-s-next"}

[Lincheck를 사용하여 데이터 구조를 테스트하는 방법](lincheck-how-to-test-data-structures.md)을 알아보세요.

## 관련 항목 {id="see-also"}

* [Lincheck의 모델 검사](lincheck-model-checking.md)
* [Kotlin Multiplatform 프로젝트에서의 Lincheck](lincheck-kmp.md)