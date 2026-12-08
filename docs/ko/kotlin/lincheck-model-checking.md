[//]: # (title: 모델 검사)
[//]: # (description: Lincheck에서 모델 검사가 어떻게 작동하는지와 그 한계에 대해 알아봅니다.)

모델 검사(model checking) 전략을 사용하여 코드를 테스트하기 위해, Lincheck은 공유 메모리 접근(`read` 및 `write`) 지점이나 락 획득 및 해제, `park`/`unpark`, `wait`/`notify` 등과 같은 동기화 지점에 명시적인 스레드 전환(thread-switch) 명령을 삽입합니다. 이러한 방식을 통해 Lincheck은 프로그램의 실행 스케줄을 제어하며 탐색하고 잘못된 결과를 초래하는 스케줄을 찾아낼 수 있습니다.

모델 검사를 사용하여 동시성 코드를 테스트할 때, Lincheck은 실행 스케줄 탐색이 다음 특성을 갖도록 보장합니다:
* [결정론적(Deterministic) 탐색](#deterministic-exploration). 입력 데이터가 변경되지 않았다면 모델 검사 테스트를 호출할 때마다 항상 동일한 결과를 반환합니다.
* [제한된(Bounded) 탐색](#bounded-exploration). 각 테스트는 제한된 수의 실행 스케줄만 탐색합니다. 가능한 실행 스케줄의 수는 프로그램의 크기에 따라 기하급수적으로 증가하므로, 모든 스케줄을 항상 탐색하면 테스트 시간이 크게 늘어납니다. [`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation)의 값을 변경하여 이 제한을 조정할 수 있습니다.

스트레스 테스트와 비교했을 때, 모델 검사는 Lincheck이 실행 추적(trace)을 수집할 수 있게 해주며 실패한 테스트에 대한 버그 재현을 보장합니다. 더 자세한 비교는 [테스트 전략](lincheck-testing-strategies.md) 문서의 표를 참고하세요.

## 결정론적 탐색 {id="deterministic-exploration"}

Lincheck의 모델 검사는 동일한 입력 데이터와 실행 스케줄이 주어졌을 때 테스트 대상 코드가 항상 동일한 결과를 생성해야 합니다. 모델 검사의 결정론적 실행은 Lincheck이 실행 추적을 수집하고 실패한 테스트의 버그 재현을 보장할 수 있게 해주는 핵심 요소이므로, 비결정론적 코드가 있으면 모델 검사가 제대로 작동하지 않습니다.

실행 결과가 비결정론적으로 나타나면 Lincheck은 오류를 보고합니다:

```text
Non-determinism found. Probably caused by non-deterministic code (WeakHashMap, Object.hashCode, etc).
== Reporting the first execution without execution trace ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 2 |
| -------- |

== Reporting the second execution ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 3 |
| -------- |
```

비결정론의 원인 중 일부는 Lincheck에 의해 제어되지만, 다른 일부는 사용이 제한되거나 예기치 않은 테스트 실패를 초래할 수 있습니다.

### 제어되는 비결정론의 원인 {id="controlled-sources-of-non-determinism"}

모델 검사 전략으로 테스트를 실행할 때, Lincheck은 다음과 같은 비결정론의 원인을 제어합니다:

* **스레드 전환(Thread-switching)**. JVM에 스레드 전환을 의존하는 대신, Lincheck은 공유 메모리 접근(`read` 및 `write`) 지점이나 락 획득 및 해제, `park`/`unpark`, `wait`/`notify` 등과 같은 동기화 지점에 명시적인 스레드 전환 명령을 삽입합니다.
* **난수 생성기(Random number generators)**. Lincheck은 랜덤 시드(seed)를 고정합니다.
* **식별 해시 코드(Identity hash codes)**. Lincheck은 객체의 [식별 해시 코드(identity hash code)](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object)를 고정합니다.
* **Time API 호출**. Lincheck은 시간 관련 API 호출을 가로채서 [결정론적인 결과를 반환합니다](#time-api-calls).
* **최상위 및 `companion object` 프로퍼티**. Lincheck은 모델 검사 테스트의 호출 간에 최상위 `var` 프로퍼티와 `companion object` 프로퍼티(전역 변수에 해당하는 Kotlin 요소)의 값을 재설정(초기화)합니다:

  ```kotlin
  @TestMethodOrder(MethodOrderer.OrderAnnotation::class)
  class VariableResetTest {
      companion object {
          private var atomicInt = AtomicInteger(0)
      }
  
      @Test
      @Order(1)
      fun modelCheckingTest() = Lincheck.runConcurrentTest {
          val t1 = thread { atomicInt.getAndIncrement() }
          val t2 = thread { atomicInt.getAndIncrement() }
  
          t1.join()
          t2.join()
  
          check(atomicInt.get() == 2)
      }
  
      @Test
      @Order(2)
      fun resetAfterModelCheckingTest() {
          // `modelCheckingTest()` 이후 `atomicInt`가 0으로 재설정되었는지 확인합니다
          check(atomicInt.get() == 0)
      }
  
      @Test
      @Order(3)
      fun regularIncTest() {
          atomicInt.getAndIncrement()
          check(atomicInt.get() == 1)
      }
  
      @Test
      @Order(4)
      fun valuePersistsAfterRegularIncTest() {
          // `regularIncTest()` 이후에도 `atomicInt`가 1을 유지하는지 확인합니다
          check(atomicInt.get() == 1)
      }
  }
  ```

### 제어되지 않는 비결정론의 원인 {id="uncontrolled-sources-of-non-determinism"}

Lincheck은 [일부 비결정론의 원인을 제어](#controlled-sources-of-non-determinism)하지만, 전부는 아닙니다. Lincheck이 제어할 수 없는 방식으로 비결정론적 코드를 사용하면 해당 코드 부분에 Lincheck을 사용할 수 없게 되거나 우회 방법이 필요합니다.

제어되지 않는 각 비결정론의 원인은 전용 섹션에서 자세히 설명합니다:

* [스레드 로컬 변수](#thread-local-variables)
* [약한 참조](#weak-references)
* [I/O API 호출](#i-o-api-calls)

## 제한된 탐색 {id="bounded-exploration"}

동시성 코드를 테스트할 때, Lincheck은 각 실행 시나리오를 여러 번 실행합니다. 이때 시나리오가 호출될 때마다 프로그램의 서로 다른 실행 스케줄이 탐색됩니다. 가능한 실행 스케줄의 수는 프로그램 크기에 따라 기하급수적으로 증가하기 때문에, 테스트 시간을 줄이기 위해 단일 실행 시나리오 테스트에 대한 [호출 횟수](lincheck-testing-strategies-options.md#scenario-generation)가 제한됩니다.
모든 실행 스케줄을 탐색하는 데 필요한 호출 횟수가 지정된 제한을 초과하면 Lincheck은 탐색을 중단합니다.

Lincheck이 _모든_ 실행 스케줄을 분석할 수 없는 경우, 논리적으로 서로 다른 스케줄을 균등하게 분석하려고 시도합니다:
* Lincheck은 먼저 단일 선점형 스레드 전환(preemptive thread switch)을 갖는 모든 스케줄을 탐색한 다음, 두 개의 스레드 전환을 갖는 모든 스케줄을 탐색하는 방식으로 진행합니다.
* 다음에 탐색할 스케줄을 선택할 때, Lincheck은 새로운 위치에서 스레드 전환이 일어나는 스케줄을 우선시합니다.

### 예시: 스레드 전환이 1회인 스케줄 {id="example-schedules-with-one-thread-switch"}

Lincheck이 2스레드 시나리오에서 단일 선점형 스레드 전환을 갖는 실행 스케줄을 어떻게 모델링하는지 확인해 보세요:

![스레드 간 단일 스레드 전환이 있는 동일한 2스레드 시나리오에 대해 Lincheck이 모델링한 4개의 실행 스케줄 다이어그램.](model-checking.svg){width=700}

Lincheck은 첫 번째 스레드에서 스레드 전환이 발생하는 스케줄을 모델링하는 것으로 시작하므로, 다음으로 모델링되는 스케줄은 두 번째 스레드에서 스레드 전환이 발생할 가능성이 높습니다. 이는 Lincheck이 탐색할 스케줄의 한도에 도달하거나 가능한 모든 스케줄을 소진할 때까지 계속됩니다.

## 알려진 제한 사항 및 해결 방법 {id="known-limitations-and-workarounds"}

모델 검사 전략에는 다음과 같은 알려진 제한 사항이 있습니다.

### 완화된 자바 메모리 모델 {id="relaxed-java-memory-model"}

모델 검사를 수행하려면 Lincheck이 실행에 대해 [순차적 일관성 메모리 모델(sequentially consistent memory model)](https://en.wikipedia.org/wiki/Sequential_consistency)을 가정해야 합니다.

Java에서 사용되는 [완화된 메모리 모델(relaxed memory model)](https://en.wikipedia.org/wiki/Java_memory_model)은 명령어 재정렬(instruction reordering), 메모리 캐시 동작 및 기타 유사한 효과와 관련된 버그를 유발할 수 있습니다. 모델 검사를 사용할 때 Lincheck은 이러한 효과를 시뮬레이션할 수 없으며 이와 관련된 버그를 포착할 수 없습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/370)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

대부분의 동시성 버그는 순차적 일관성 메모리 모델 가정하에서도 발견될 수 있습니다. 그러나 Lincheck은 저수준 효과로 인해 발생하는 일부 버그를 놓칠 수 있습니다. 예를 들어, `@Volatile` 수식어가 누락된 경우 저장 버퍼(store buffer)나 컴파일러 재정렬로 인해 버그가 발생할 수 있지만, Lincheck의 모델 검사기는 이를 포착할 수 없습니다:

```kotlin
class RelaxedMemoryModelTest {
    var x = 0 // @Volatile이 아님
    var y = 0 // @Volatile이 아님

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        thread {
            x = 1
            y = 1
        }
        thread {
            if (y == 1 && x == 0) {
                // 이 블록의 코드는 저장 버퍼 및 컴파일러 재정렬로 인해
                // 실제 하드웨어에서 실행될 수 있습니다.
                // Lincheck은 모델 검사로 이 동작을 모델링할 수 없습니다.
                error("Unreachable under sequential consistency")
            }
        }
    }
}
```

#### 해결 방법 {id="workaround-relaxed-java-memory-model"}

순차적 일관성 메모리 모델 가정 없이 동시성 코드를 테스트하려면, Lincheck이 동시성 데이터 구조에 대해 제공하는 [스트레스 테스트 전략](lincheck-testing-strategies.md#stress-testing)을 사용하세요.

### 시나리오 외부에서 생성된 스레드 {id="threads-created-outside-the-scenario"}

Lincheck은 동시성 시나리오 내부에서 생성된 스레드만 추적할 수 있습니다. [코루틴의 기본 디스패처](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)를 사용하거나 Java의 [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) 공용 스레드 풀을 사용하는 경우처럼 외부에서 생성된 스레드에서 발생하는 버그는 놓칠 수 있습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/388)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

#### 해결 방법 {id="workaround-externally-created-threads"}

고정 스레드 풀(fixed thread pool)을 다음과 같이 사용하세요:

* 로컬 코루틴 디스패처로 사용
* `ForkJoinPool`에서 사용하는 공용 스레드 풀 대신 사용

이렇게 하면 Lincheck이 동시성 시나리오에서 스레드의 수명 주기와 활동을 확실하게 추적할 수 있습니다:

<tabs>
 <tab id="coroutines" title="로컬 코루틴 디스패처로 사용">
     <code-block lang="kotlin" code="class FixedThreadPoolDispatcherTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val dispatcher = Executors.newFixedThreadPool(nThreads).asCoroutineDispatcher()&#10;        dispatcher.use {&#10;            runBlocking(dispatcher) {&#10;                val counter = AtomicInteger(0)&#10;                val coro = launch {&#10;                    while (isActive) { counter.getAndIncrement() }&#10;                }&#10;                coro.cancel()&#10;                coro.join()&#10;            }&#10;        }&#10;    }&#10;}"/>
 </tab>
 <tab id="forkjoinpool" title="공용 스레드 풀 대신 사용">
     <code-block lang="kotlin" code="class FixedThreadPoolExecutorServiceTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val executorService = Executors.newFixedThreadPool(nThreads)&#10;        try {&#10;            val counter = AtomicInteger(0)&#10;            val task = Runnable { counter.getAndIncrement() }&#10;            val future1 = executorService.submit(task)&#10;            val future2 = executorService.submit(task)&#10;            future1.get()&#10;            future2.get()&#10;        } finally {&#10;            executorService.shutdown()&#10;        }&#10;    }&#10;}"/>
 </tab>
</tabs>

### 스레드 로컬 변수 {id="thread-local-variables"}

Lincheck은 동일한 시나리오를 여러 번 호출하는 동안 스레드 로컬(thread-local) 변수를 재설정하지 않습니다([최상위 `var` 프로퍼티 및 `companion object` 프로퍼티](#controlled-sources-of-non-determinism)의 경우와 다름).
이로 인해 동일한 테스트 실행 간에 불일치가 발생할 수 있습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/571)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

예시:

```kotlin
class ThreadLocalVariableTest {
    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = localCounter.get()
}

// ThreadLocal을 사용하여 변수를 생성하면 테스트가 실패합니다
private val localCounter: ThreadLocal<AtomicInteger> = ThreadLocal.withInitial {
    AtomicInteger(0)
}
```

이 테스트는 시나리오 호출 전반에 걸쳐 카운터 값이 누적되기 때문에 오류와 함께 실패합니다:

```text
| ---------------------------------------------------------------------------------------- |
|                   Main Thread                   |                Thread 1                |
| ---------------------------------------------------------------------------------------- |
| getLocalCounter(): AtomicInteger#1              |                                        |
| thread(block = Lambda#1): Thread#1              |                                        |
| switch (reason: waiting for Thread 1 to finish) |                                        |
|                                                 | run()                                  |
|                                                 |   counter ➜ AtomicInteger#1            |
|                                                 |   AtomicInteger#1.getAndIncrement(): 2 |
| Thread#1.join()                                 |                                        |
| counter.element ➜ AtomicInteger#1               |                                        |
| AtomicInteger#1.get(): 3                        |                                        |
| ---------------------------------------------------------------------------------------- |
```

#### 해결 방법 {id="workaround-thread-local-variables"}

스레드 ID를 키로 사용하는 `ConcurrentHashMap`에 값을 저장하여 스레드 로컬 변수를 수동으로 만듭니다:

```kotlin
class ThreadLocalVariableWorkaroundTest {
    var threadLocalCounters = ConcurrentHashMap<Long, AtomicInteger>()

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = threadLocalCounters.computeIfAbsent(Thread.currentThread().id) {
        AtomicInteger(0)
    }
}
```

`threadLocalCounters`는 [최상위 `var` 프로퍼티](#controlled-sources-of-non-determinism)이므로 Lincheck이 호출 간에 이를 재설정하여 누적 문제를 방지합니다.

### 약한 참조 {id="weak-references"}

Lincheck은 가비지 컬렉터가 약한 참조(weak reference)로만 참조되는 객체를 언제 제거하는지 제어하지 않습니다.
이러한 객체에 `get()`을 호출하면 비결정론적인 결과가 발생합니다. 약한 참조를 사용하더라도 테스트가 통과할 수도 있지만, Lincheck이 [동일한 테스트 실행 간의 불일치](#deterministic-exploration)를 발견하면 비결정론 오류를 발생시킵니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/279)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

### Time API 호출 {id="time-api-calls"}

Lincheck은 [동일한 테스트 실행 간의 불일치를 방지](#deterministic-exploration)하기 위해 항상 미리 정의된 상수를 반환하는 방식으로 `java.lang.System.nanoTime()` 및 `java.lang.System.currentTimeMillis()`의 호출을 시뮬레이션합니다.

이 방식은 타임아웃, 경과 시간 비교, 속도 제한(rate-limiting) 또는 경과 시간에 의존하는 기타 로직을 올바르게 시뮬레이션하지 못할 수 있습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/390)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

### I/O API 호출 {id="i-o-api-calls"}

Lincheck은 [동일한 테스트 실행 간의 불일치를 방지](#deterministic-exploration)하기 위해 파일 및 소켓 작업을 포함한 I/O API 호출을 지원하지 않습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/1027)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

I/O API를 호출하면 `java.lang.IllegalStateException`이 발생합니다:

```kotlin
class FilesCreateTempFileTest {
    @Operation
    fun operation(): List<String> = List(10) {
        val tempFile = Files.createTempFile("test-prefix", ".txt")
        require(Files.exists(tempFile)) { "File was not created: $tempFile" }
        tempFile.toString()
    }

    // 테스트가 다음 오류 메시지와 함께 실패합니다:
    // "java.lang.IllegalStateException: File operations are not supported in Lincheck"
    @Test
    fun modelChecking() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
}
```

### 가상 스레드 {id="virtual-threads"}

[가상 스레드(virtual threads)](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)에 대한 지원은 아직 검증되지 않았으며 보장되지 않습니다. 지원이 검증될 때까지는 모델 검사가 필요한 시나리오에 플랫폼 스레드를 사용하는 것을 고려하세요.

> [GitHub](https://github.com/JetBrains/lincheck/issues/261)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

## 참고 항목 {id="see-also"}

* 모델 검사로 [임의의 동시성 코드 테스트](lincheck-testing-arbitrary-code.md)
* 모델 검사를 사용하여 [동시성 데이터 구조 테스트](lincheck-how-to-test-data-structures.md)
* [Lincheck 테스트 전략 구성](lincheck-testing-strategies-options.md)
* [모델 검사와 스트레스 테스트 비교](lincheck-testing-strategies.md)