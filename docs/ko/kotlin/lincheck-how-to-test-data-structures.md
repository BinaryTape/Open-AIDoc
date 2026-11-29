[//]: # (title: 자료 구조 테스트 방법)
[//]: # (description: Lincheck을 사용하여 동시성 자료 구조를 테스트하는 방법을 알아봅니다:)
[//]: # (set up a test and understand the internals of the testing process.)

Lincheck은 동시성 자료 구조를 테스트하기 위한 선언적 인터페이스를 제공합니다.
테스트 수행 방식을 일일이 기술하는 대신 테스트해야 할 모든 연산을 선언하기만 하면, Lincheck이 동시 실행 시나리오를 생성하고 실행한 뒤 결과를 분석합니다.

다음 `Counter` 자료 구조를 Lincheck으로 테스트해 보겠습니다.

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="Counter" }

1. 테스트 클래스를 생성합니다.

    ```kotlin
    class CounterTest {
    }
    ```

2. 자료 구조의 인스턴스를 보관하는 클래스 프로퍼티를 생성합니다.

   ```kotlin
   private val c = Counter()
   ```

3. 테스트하려는 연산을 멤버 함수로 선언하고 `@Operation`을 추가합니다.

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.inc,CounterStructureTest.dec" }

   이 어노테이션은 실행 시나리오를 생성할 때 어떤 메서드를 포함할지 Lincheck에 알려줍니다.

4. `Lincheck.runConcurrentTest()`를 사용하여 테스트 함수를 선언하고 `@Test`를 추가합니다.

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.test" }

   > 모델 검사(model checking)와 스트레스 테스트의 차이점에 대해서는
   > [테스트 전략](lincheck-testing-strategies.md) 문서에서 자세히 알아볼 수 있습니다.
   >
   {style="tip"}

5. 테스트를 실행합니다. 테스트가 실패하면 Lincheck은 올바르지 않은 동작을 유발한 시나리오가 포함된 오류 보고서를 생성합니다.

    ```text
    = Invalid execution results =
    | -------------------- |
    | Thread 1  | Thread 2 |
    | -------------------- |
    | dec(): -1 | inc(): 1 |
    | -------------------- |
    ```

## 테스트 프로세스 {id="the-testing-process"}

자료 구조를 테스트할 때 Lincheck은 실행 시나리오 목록을 생성하고 실행한 다음 결과를 분석합니다.

다음 `Counter` 자료 구조를 살펴보겠습니다.

![두 개의 메서드 `inc()`와 `dec()`가 있는 `Counter` 자료 구조의 다이어그램](counter_structure.svg){width=150}

이를 테스트하기 위해 Lincheck은 다음 단계를 수행합니다.

1. 선언된 연산들을 여러 스레드에 무작위로 배치하여 무작위 실행 시나리오 목록을 생성합니다.

   ![4개의 실행 시나리오 다이어그램. 각 시나리오에서는 연산들이 두 스레드에 서로 다른 순서로 배치됩니다.](execution_scenarios.svg){width=400}

   Lincheck에서 제공하는 [구성 옵션](lincheck-testing-strategies-options.md#scenario-generation)을 사용하여 스레드 수와 스레드당 연산 수를 지정할 수 있습니다.

2. 지정된 테스트 전략([모델 검사 또는 스트레스 테스트](lincheck-testing-strategies.md))을 사용하여 생성된 시나리오를 실행합니다. 서로 다른 실행 스케줄을 검사하기 위해 생성된 각 시나리오를 여러 번 실행합니다.

   ![4개의 실행 스케줄 다이어그램. 모든 스케줄은 단일 실행 시나리오에 해당합니다. 각 스케줄에서 연산들은 서로 다른 시점에 서로를 중단합니다.](execution_schedules.svg){width=400}

3. 정확성 속성(correctness property)에 대해 실행 결과를 검증합니다. 기본값은 [선형화 가능성(Linearizability)](https://en.wikipedia.org/wiki/Linearizability)입니다.

   ![검증 프로세스 다이어그램. 하나의 실행 스케줄 결과가 순차적으로 실행된 동일한 연산의 결과와 비교됩니다.](verification.svg){width=300}

   이 단계에서 [검증 함수](lincheck-results-validation.md)가 제공된 경우 Lincheck은 자료 구조의 유효성을 검사할 수도 있습니다.

## 예제: Treiber 스택 구조 구현 테스트 {id="example-test-an-implementation-of-a-treiber-stack-structure"}

[Treiber 스택(Treiber Stack)](https://en.wikipedia.org/wiki/Treiber_stack)의 _올바르지 않은_ 구현을 살펴보겠습니다.

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStack" }

Lincheck으로 이 자료 구조를 테스트하여 주입된 버그가 프로그램의 동작에 어떤 영향을 미치는지 살펴볼 수 있습니다.

1. 테스트 구조를 생성합니다.

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest" }

2. 테스트를 실행합니다. Lincheck은 오류 보고서를 생성하고 올바르지 않은 동작을 유발하는 실행 시나리오를 제공합니다.

   ```text
   | ------------------------------ |
   |   Thread 1    |    Thread 2    |
   | ------------------------------ |
   | push(1): void |                |
   | ------------------------------ |
   | pop(): 1      | push(-1): void |
   | ------------------------------ |
   | pop(): -1     |                |
   | pop(): 1      |                |
   | ------------------------------ |
   ```

   이 다이어그램은 연산이 여러 스레드에 어떻게 배치되었는지와 각 연산의 반환값을 보여줍니다. 또한 Lincheck은 잘못된 결과를 초래하는 구체적인 스레드 인터리빙(interleaving)도 제공합니다.

   ```text
   | ----------------------------------------------------- |
   |                  Thread 1                  | Thread 2 |
   | ----------------------------------------------------- |
   | push(1)                                    |          |
   | ----------------------------------------------------- |
   | pop(): 1                                   |          |
   |   stack.pop(): 1                           |          |
   |     top.get(): Node#1                      |          |
   |     switch                                 |          |
   |                                            | push(-1) |
   |     oldHead.getNext(): null                |          |
   |     top.compareAndSet(Node#1, null): false |          |
   |     oldHead.getItem(): 1                   |          |
   |   result: 1                                |          |
   | ----------------------------------------------------- |
   | pop(): -1                                  |          |
   | pop(): 1                                   |          |
   | ----------------------------------------------------- |
   ```

   구현에서 다른 스레드가 `pop()` 함수를 중단하는 상황을 고려하지 않았기 때문에, `pop()`이 일어날 수 없어야 하는 결과인 `1`을 두 번 반환하게 됩니다.

3. 자료 구조를 수정합니다. 올바른 구현은 결과를 반환하기 전에 `oldHead` 변수를 최신 값으로 업데이트합니다.

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackCorrect.pop" }

## 다음 단계 {id="what-s-next"}

Lincheck에서 사용할 수 있는 [테스트 전략](lincheck-testing-strategies.md)에 대해 알아보세요.

## 관련 항목 {id="see-also"}

* [연산 인수 생성](lincheck-argument-generation-constraints.md)
* [연산 실행 옵션 구성](lincheck-operation-execution-options.md)
* [논블로킹 진행 보장 검사](lincheck-progress-guarantees.md)
* [알고리즘의 순차 명세 정의](lincheck-results-validation.md)