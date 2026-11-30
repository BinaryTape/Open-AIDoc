[//]: # (title: 모델 검사)
[//]: # (description: Lincheck에서 모델 검사가 작동하는 방식과 제한 사항에 대해 알아봅니다.)

모델 검사(model checking) 전략을 사용하여 코드를 테스트하기 위해, Lincheck은 공유 메모리 접근(`read` 및 `write`) 지점이나 락(lock) 획득 및 해제, `park`/`unpark`, `wait`/`notify` 등의 동기화 지점에 명시적인 스레드 전환 명령을 삽입합니다. 이 방식을 통해 Lincheck은 프로그램의 실행 스케줄을 제어 가능한 방식으로 탐색하고 잘못된 결과를 초래하는 스케줄을 찾아낼 수 있습니다.

모델 검사를 사용하여 동시성 코드를 테스트할 때, Lincheck은 실행 스케줄 탐색이 다음 특성을 갖도록 보장합니다:
* [결정론적(Deterministic)](#deterministic-exploration). 입력 데이터가 변경되지 않았다면 모델 검사 테스트의 각 호출은 항상 동일한 결과를 반환합니다.
* [제한적(Bounded)](#bounded-exploration). 각 테스트는 제한된 수의 실행 스케줄만 탐색합니다. 가능한 실행 스케줄의 수는 프로그램의 크기에 따라 기하급수적으로 증가하므로, 모든 스케줄을 항상 탐색하면 테스트 시간이 크게 늘어납니다. [`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation)의 값을 변경하여 이 제한을 조정할 수 있습니다.

스트레스 테스트와 비교했을 때, 모델 검사는 Lincheck이 실행 추적(trace)을 수집할 수 있도록 하며 실패한 테스트에 대한 버그 재현을 보장합니다. 더 자세한 비교는 [테스트 전략](lincheck-testing-strategies.md) 문서의 표를 참조하세요.

## 결정론적 탐색 {id="deterministic-exploration"}

Lincheck의 모델 검사에서는 동일한 입력 데이터와 실행 스케줄이 주어졌을 때 테스트 대상 코드가 동일한 결과를 생성해야 합니다. 모델 검사에서의 결정론적 실행은 Lincheck이 실행 추적을 수집하고 실패한 테스트에 대한 버그 재현을 보장할 수 있도록 해주는 핵심 요소입니다. 즉, 비결정론적 코드가 있으면 모델 검사가 제대로 작동하지 않습니다.

실행 결과가 비결정론적인 경우, Lincheck은 오류를 보고합니다:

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

비결정론의 원인 중 일부는 Lincheck에 의해 제어되지만, 다른 원인들은 사용이 제한되거나 예기치 않은 테스트 실패를 초래할 수 있습니다.

### 제어되는 비결정론 원인 {id="controlled-sources-of-non-determinism"}

모델 검사 전략으로 테스트를 실행할 때, Lincheck은 다음과 같은 비결정론 원인들을 제어합니다:

* **스레드 전환(Thread-switching)**. JVM에 스레드 전환을 의존하는 대신, Lincheck은 공유 메모리 접근(`read` 및 `write`) 지점이나 락 획득 및 해제, `park`/`unpark`, `wait`/`notify` 등의 동기화 지점에 명시적인 스레드 전환 명령을 삽입합니다.
* **난수 생성기(Random number generator)**. Lincheck은 랜덤 시드(seed)를 고정합니다.
* **식별 해시 코드(Identity hash code)**. Lincheck은 객체의 [식별 해시 코드](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object)를 고정합니다.
* **시간 API 호출**. Lincheck은 시간 관련 API 호출을 가로채서 [결정론적인 결과를 반환](#time-api-calls)합니다.
* **최상위 및 `companion object` 프로퍼티**. Lincheck은 모델 검사 테스트의 호출 사이에 최상위 `var` 프로퍼티 및 `companion object` 프로퍼티(전역 변수에 해당하는 Kotlin 프로퍼티)의 값을 초기화합니다:

  ```kotlin
  ```
  { src="kotlinx-lincheck/VariableResetTest.kt" include-symbol="VariableResetTest" }

### 제어되지 않는 비결정론 원인 {id="uncontrolled-sources-of-non-determinism"}

Lincheck은 [일부 비결정론 원인을 제어](#controlled-sources-of-non-determinism)하지만 전부는 아닙니다. Lincheck이 제어할 수 없는 방식으로 비결정론적 코드를 사용하면 해당 코드 부분에서 Lincheck을 사용할 수 없게 되거나 우회 방법(workaround)이 필요합니다.

제어되지 않는 각 비결정론 원인은 전용 섹션에서 자세히 설명합니다:

* [스레드 로컬 변수](#thread-local-variables)
* [약한 참조](#weak-references)
* [I/O API 호출](#i-o-api-calls)

## 제한적 탐색 {id="bounded-exploration"}

동시성 코드를 테스트할 때 Lincheck은 각 실행 시나리오를 여러 번 실행하며, 시나리오를 호출할 때마다 프로그램의 서로 다른 실행 스케줄을 탐색합니다. 가능한 실행 스케줄의 수는 프로그램의 크기에 따라 기하급수적으로 증가하기 때문에, 테스트 시간을 단축하기 위해 단일 실행 시나리오 테스트에 대한 [호출 횟수](lincheck-testing-strategies-options.md#scenario-generation)가 제한됩니다.
모든 실행 스케줄을 탐색하는 데 필요한 호출 횟수가 지정된 제한을 초과하면 Lincheck은 탐색을 중단합니다.

Lincheck이 _모든_ 실행 스케줄을 분석할 수 없는 경우, 논리적으로 서로 다른 스케줄을 균등하게 분석하려고 시도합니다:
* Lincheck은 먼저 단일 선점형 스레드 전환이 있는 모든 스케줄을 탐색한 다음, 전환이 두 개인 모든 스케줄을 탐색하는 방식으로 진행합니다.
* 다음에 탐색할 스케줄을 선택할 때, Lincheck은 새로운 위치에서 스레드 전환이 일어나는 스케줄을 우선시합니다.

### 예시: 스레드 전환이 1회인 스케줄 {id="example-schedules-with-one-thread-switch"}

2개 스레드 시나리오에서 Lincheck이 단일 선점형 스레드 전환이 있는 실행 스케줄을 모델링하는 방식을 살펴보세요:

![스레드 간 단일 스레드 전환이 있는 동일한 2개 스레드 시나리오에 대해 Lincheck이 모델링한 4개의 실행 스케줄 다이어그램.](model-checking.svg){width=700}

Lincheck은 첫 번째 스레드에서 스레드 전환이 발생하는 스케줄을 모델링하는 것부터 시작하기 때문에, 다음으로 모델링되는 스케줄은 두 번째 스레드에서 스레드 전환이 발생할 가능성이 더 높습니다. 이러한 과정은 Lincheck이 탐색 스케줄 한도에 도달하거나 가능한 모든 스케줄을 소진할 때까지 계속됩니다.

## 알려진 제한 사항 및 우회 방법 {id="known-limitations-and-workarounds"}

모델 검사 전략에는 다음과 같은 알려진 제한 사항이 있습니다.

### 완화된 자바 메모리 모델 {id="relaxed-java-memory-model"}

모델 검사를 수행하려면 Lincheck이 실행에 대해 [순차 일관성 메모리 모델(sequentially consistent memory model)](https://en.wikipedia.org/wiki/Sequential_consistency)을 가정해야 합니다.

Java에서 사용하는 [완화된 메모리 모델(relaxed memory model)](https://en.wikipedia.org/wiki/Java_memory_model)은 명령어 재정렬(instruction reordering), 메모리 캐시 동작 및 기타 유사한 효과와 관련된 버그를 유발할 수 있습니다. 모델 검사로는 Lincheck이 이러한 효과를 시뮬레이션할 수 없으므로 이와 관련된 버그를 잡아낼 수 없습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/370)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

대부분의 동시성 버그는 순차 일관성 메모리 모델을 가정하더라도 발견할 수 있습니다. 그러나 Lincheck은 저수준 효과로 인해 발생하는 일부 버그를 놓칠 수 있습니다. 예를 들어, `@Volatile` 한정자가 누락되면 저장 버퍼(store buffer)나 컴파일러 재정렬로 인해 버그가 발생할 수 있는데, 이는 Lincheck의 모델 검사기로 잡아낼 수 없습니다:

```kotlin
```
{ src="kotlinx-lincheck/RelaxedMemoryModelTest.kt" include-symbol="RelaxedMemoryModelTest" }

#### 우회 방법 {id="workaround-relaxed-java-memory-model"}

순차 일관성 메모리 모델에 대한 가정 없이 동시성 코드를 테스트하려는 경우, Lincheck은 동시성 자료 구조를 위한 [스트레스 테스트 전략](lincheck-testing-strategies.md#stress-testing)을 제공합니다.

### 시나리오 외부에서 생성된 스레드 {id="threads-created-outside-the-scenario"}

Lincheck은 동시성 시나리오 내부에서 생성된 스레드만 추적할 수 있습니다. [코루틴의 기본 디스패처](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)를 사용하거나 Java의 [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) 공용 스레드 풀을 사용할 때와 같이 외부에서 생성된 스레드에서 발생하는 버그는 놓칠 수 있습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/388)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

#### 우회 방법 {id="workaround-externally-created-threads"}

고정 스레드 풀(fixed thread pool)을 사용하세요:

* 로컬 코루틴 디스패처로 사용
* `ForkJoinPool`이 사용하는 공용 스레드 풀 대신 사용

이렇게 하면 Lincheck이 동시성 시나리오에서 스레드의 라이프사이클과 활동을 추적할 수 있습니다:

<tabs>
 <tab id="coroutines" title="로컬 코루틴 디스패처로 사용">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolDispatcherTest"/>
 </tab>
 <tab id="forkjoinpool" title="공용 스레드 풀 대신 사용">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolExecutorServiceTest"/>
 </tab>
</tabs>

### 스레드 로컬 변수 {id="thread-local-variables"}

Lincheck은 동일한 시나리오를 여러 번 호출하는 동안 스레드 로컬 변수를 초기화하지 않습니다([최상위 `var` 프로퍼티 및 `companion object` 프로퍼티](#controlled-sources-of-non-determinism)와 다름).
이로 인해 동일한 테스트 실행 간에 불일치가 발생할 수 있습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/571)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

예시:

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableTest,localCounter" }

시나리오 호출에 걸쳐 카운터 값이 누적되기 때문에 이 테스트는 오류와 함께 실패합니다:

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

#### 우회 방법 {id="workaround-thread-local-variables"}

스레드 ID를 키로 사용하는 `ConcurrentHashMap`에 값을 저장하여 스레드 로컬 변수를 직접 생성하세요:

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableWorkaroundTest" }

`threadLocalCounters`는 [최상위 `var` 프로퍼티](#controlled-sources-of-non-determinism)이므로, Lincheck이 호출 사이에 이를 재설정하여 누적 문제를 방지합니다.

### 약한 참조 {id="weak-references"}

Lincheck은 가비지 컬렉터가 약한 참조(weak reference)로만 참조되는 객체를 수거하는 시점을 제어하지 않습니다.
이러한 객체에 `get()`을 호출하면 비결정론적인 결과가 발생합니다. 약한 참조를 사용하더라도 테스트가 성공적으로 통과할 수 있지만, Lincheck이 [동일한 테스트의 실행 간 불일치](#deterministic-exploration)를 감지하면 비결정론 오류를 발생시킵니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/279)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

### 시간 API 호출 {id="time-api-calls"}

Lincheck은 [동일한 테스트의 실행 간 불일치를 방지](#deterministic-exploration)하기 위해 항상 미리 정의된 상수를 반환하는 방식으로 `java.lang.System.nanoTime()` 및 `java.lang.System.currentTimeMillis()` 호출을 시뮬레이션합니다.

이 방식은 타임아웃, 경과 시간 비교, 속도 제한(rate-limiting) 또는 경과 시간에 의존하는 기타 로직을 올바르게 시뮬레이션하지 못할 수 있습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/390)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

### I/O API 호출 {id="i-o-api-calls"}

Lincheck은 [동일한 테스트의 실행 간 불일치를 방지](#deterministic-exploration)하기 위해 파일 및 소켓 작업을 포함한 I/O API 호출을 지원하지 않습니다.

> [GitHub](https://github.com/JetBrains/lincheck/issues/1027)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

I/O API를 호출하면 `java.lang.IllegalStateException`이 발생합니다:

```kotlin
```
{ src="kotlinx-lincheck/FilesCreateTempFileTest.kt" include-symbol="FilesCreateTempFileTest" }

### 가상 스레드 {id="virtual-threads"}

[가상 스레드(Virtual threads)](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)에 대한 지원은 검증되지 않았으며 보장되지 않습니다. 지원이 검증될 때까지 모델 검사가 필요한 시나리오에서는 플랫폼 스레드를 사용하는 것을 고려하세요.

> [GitHub](https://github.com/JetBrains/lincheck/issues/261)에서 관련 이슈에 투표하고 진행 상황을 확인하세요.
>
{style="tip"}

## 함께 보기 {id="see-also"}

* 모델 검사를 사용하여 [임의의 동시성 코드 테스트하기](lincheck-testing-arbitrary-code.md)
* 모델 검사를 사용하여 [동시성 자료 구조 테스트하기](lincheck-how-to-test-data-structures.md)
* [Lincheck 테스트 전략 구성하기](lincheck-testing-strategies-options.md)
* [모델 검사와 스트레스 테스트 비교하기](lincheck-testing-strategies.md)