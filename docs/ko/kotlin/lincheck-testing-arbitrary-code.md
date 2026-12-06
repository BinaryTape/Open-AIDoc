[//]: # (title: 임의의 코드 테스트하기)
[//]: # (description: Lincheck의 `runConcurrentTest()` 함수를 사용하여 임의의 동시성 코드를 테스트하는 방법을 알아봅니다.)

Lincheck은 임의의 동시성 코드를 테스트할 수 있는 `runConcurrentTest()` 함수를 제공합니다.

`runConcurrentTest()` 함수는 동시성 코드 블록을 여러 번 실행하고, 모델 검사(model checking)를 사용하여 가능한 실행 스케줄을 탐색합니다.

Lincheck으로 동시성 코드를 테스트하려면 다음과 같이 진행합니다.

1. 테스트 클래스를 생성합니다.

   ```kotlin
   class CounterTestWithInvocations {
   }
   ```

2. `runConcurrentTest()`를 사용하는 멤버 함수로 테스트 함수를 작성합니다.

   ```kotlin
   @Test
   fun test() = Lincheck.runConcurrentTest(100_000) {
       var counter = 0
   
       // 카운터를 동시에 증가시킵니다.
       val t1 = thread { counter++ }
       val t2 = thread { counter++ }
   
       // 스레드가 완료될 때까지 대기합니다.
       t1.join()
       t2.join()
   
       // 두 증가 연산이 모두 적용되었는지 확인합니다.
       assertEquals(2, counter)
   }
   ```

   > 함수의 매개변수는 선택 사항이며, 탐색할 실행 스케줄의 수를 지정합니다.
   > 기본값은 `10_000`입니다.
   >
   {style="tip"}

3. 테스트를 실행합니다. 테스트가 실패하면 Lincheck은 올바르지 않은 동작을 유발한 실행 스케줄이 포함된 보고서를 생성합니다.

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

`ConcurrentHashMap` 함수에 대한 다음 테스트를 살펴보겠습니다.

```kotlin
package org.lincheck.docs

import org.jetbrains.lincheck.*
import kotlin.test.Test
import java.util.concurrent.*
import kotlin.concurrent.*

// 이 테스트는 두 스레드가 서로 반대 순서로 중첩된 `computeIfAbsent`를
// 호출할 때 발생하는 데드락(교착 상태)을 보여줍니다.
class ConcurrentHashMapDeadlockTest {
    @Test
    fun test() = Lincheck.runConcurrentTest {
        val map = ConcurrentHashMap<String, String>()

        // `key1`을 잠근 상태에서 `key2`를 업데이트합니다.
        val thread1 = thread {
            map.computeIfAbsent("key1") {
                map.computeIfAbsent("key2") { "value2" }
                "value1"
            }
        }
        
        // `key2`를 잠근 상태에서 `key1`을 업데이트합니다.
        val thread2 = thread {
            map.computeIfAbsent("key2") {
                map.computeIfAbsent("key1") { "value1" }
                "value2"
            }
        }

        // 두 스레드가 모두 완료될 때까지 대기합니다.
        thread1.join()
        thread2.join()
    }
}
```

Lincheck이 데드락으로 이어지는 실행 스케줄을 발견하므로 이 테스트는 실패합니다.

1. Thread 2가 `key2`를 인덱스 1의 버킷에 매핑하고, 이 버킷에 락을 건 후 `computeIfAbsent("key1")` 실행을 시작합니다. Thread 2가 `key1`을 매핑하고 `key1` 버킷에 락을 걸기 **전에** 실행 흐름이 Thread 2에서 Thread 1로 전환됩니다.
2. Thread 1이 `key1`을 인덱스 0의 버킷에 매핑하고, 이 버킷에 락을 건 후 `computeIfAbsent("key2")` 실행을 시작합니다. Thread 1이 `key2`를 인덱스 1의 버킷에 매핑하고 락을 걸려고 시도하지만, 이미 Thread 2에 의해 락이 걸려 있습니다. 실행 흐름이 Thread 1에서 Thread 2로 전환됩니다.
3. Thread 2가 `key1` 버킷에 락을 걸려고 시도하지만, 이미 Thread 1에 의해 락이 걸려 있습니다.

두 스레드가 모두 대기 상태에 갇히면서 데드락이 발생합니다.

![실패한 테스트에 대한 Lincheck 보고서 스크린샷](concurrenthashmapdeadlock.png){thumbnail="true" width=700}

## 다음 단계 {id="what-s-next"}

[Lincheck을 사용하여 자료구조를 테스트하는 방법](lincheck-how-to-test-data-structures.md)을 알아보세요.

## 관련 항목 {id="see-also"}

* [Lincheck의 모델 검사(Model checking)](lincheck-model-checking.md)
* [Kotlin Multiplatform 프로젝트에서의 Lincheck](lincheck-kmp.md)