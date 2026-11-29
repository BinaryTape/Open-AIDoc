[//]: # (title: 개요)
[//]: # (description: Lincheck은 JVM에서 동시성 코드를 테스트하기 위한 프레임워크입니다. Lincheck은 코드에서 발생할 수 있는 스레드 인터리빙을 탐색하여 올바르지 않은 동작을 유발하는 경우를 찾아냅니다.)

Lincheck은 JVM에서 동시성 코드를 테스트하기 위한 프레임워크입니다. 테스트를 실행할 때 Lincheck은 프로그램에서 발생할 수 있는 잠재적인 스레드 인터리빙(thread interleaving)을 탐색하고, 올바르지 않은 동작을 유발하는 인터리빙을 보고합니다.

> [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 프로젝트에서는 오직 JVM 상의 코드만 Lincheck을 사용하여 테스트할 수 있습니다.
> 
{style="note"}

Lincheck의 동시성 테스트에서는 각 스레드에 대한 작업과 기대하는 assertion(단언)만 나열하면 됩니다. 나머지는 Lincheck이 처리합니다:

```kotlin
```
{ src="kotlinx-lincheck/CounterTest.kt" include-symbol="CounterTest" }

테스트가 실패하면 Lincheck은 오류를 발생시킨 스레드 인터리빙 및 스레드 전환 시점(thread switch point)을 제공합니다:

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

## Lincheck의 동작 방식 {id="how-lincheck-works"}

JVM이 동시성 코드를 실행할 때마다 여러 스레드에 걸친 작업들의 실행 순서가 달라질 수 있습니다.
예를 들어, 한 작업이 다른 스레드의 또 다른 작업에 의해 중단(interrupt)될 수 있습니다. 이것 자체는 오류가 아니지만, 코드에 동시성 버그가 있다면 오류로 이어질 수 있습니다.

![이 이미지는 프로그램의 실행 시나리오와 실행 일정을 비교합니다. 첫 번째 실행 일정에서는 작업이 차례대로 수행됩니다. 두 번째 실행 일정에서는 첫 번째 작업이 두 번째 작업에 의해 중단됩니다.](scenario-vs-schedule.png){ width="700" }

> _실행 시나리오(execution scenario)_는 작업들이 여러 스레드에 어떻게 분배되는지, 그리고 각 스레드 내에서의 실행 순서를 정의합니다.
> 
> _실행 일정(execution schedule)_(또는 _스레드 인터리빙_)은 모든 스레드에 걸친 모든 작업의 실행 순서를 정의합니다.
>
{style="tip"}

Lincheck은 올바르지 않은 동작으로 이어지는 실행 일정을 찾기 위해 두 가지 테스트 전략을 구현합니다:
* **모델 검사(Model checking)**. Lincheck은 프로그램에 명시적인 스레드 전환 명령을 삽입하여 스케줄링을 제어합니다. 이러한 명령은 동기화 지점이나 공유 메모리 접근 위치에 배치됩니다. 모델 검사를 통해 Lincheck은 오류로 이어지는 정확한 실행 추적(execution trace)을 생성할 수 있습니다.
* **스트레스 테스트(Stress testing)**. 운영체제가 스케줄링을 제어합니다. Lincheck은 오류를 발견할 가능성을 높이기 위해 각 시나리오를 여러 번 실행합니다.

## Lincheck 살펴보기 {id="explore-lincheck"}

* [Lincheck 시작하기](lincheck-getting-started.md)에서 Lincheck 기능을 단계별로 알아보세요.
* Lincheck의 [동시성 데이터 구조 테스트를 위한 선언적 접근 방식](lincheck-how-to-test-data-structures.md)에 대해 알아보세요.

## 더 알아보기 {id="learn-more"}

* Nikita Koval의 "How we test concurrent algorithms in Kotlin Coroutines": [동영상](https://youtu.be/jZqkWfa11Js). KotlinConf 2023
* Maria Sokolova의 "Lincheck: Testing concurrency on the JVM" 워크숍: [1부](https://www.youtube.com/watch?v=YNtUK9GK4pA), [2부](https://www.youtube.com/watch?v=EW7mkAOErWw). Hydra 2021
* Nikita Koval 등의 "Lincheck: A Practical Framework for Testing Concurrent Data Structures on JVM": [논문](https://nikitakoval.org/publications/cav23-lincheck.pdf). 2023