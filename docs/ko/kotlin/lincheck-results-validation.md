[//]: # (title: 결과 검증 및 유효성 검사)
[//]: # (description: Lincheck이 동시성 실행 결과를 검증하는 방법에 대해 알아봅니다.)

동시성 데이터 구조에 대해 생성된 시나리오를 실행한 후, Lincheck은 지정된 검증 모델(예: 선형화 가능성(linearizability))에 따라 결과를 검증하고, 선택적으로 사용자가 제공한 유효성 검사 함수를 통해 데이터 구조의 최종 상태를 확인합니다.

## 검증 {id="verification"}

검증 과정에서 Lincheck은 동시성 시나리오의 연산들 중에서 동시성 실행과 동일한 결과를 생성하는 순차적 실행(sequential execution)을 찾으려고 시도합니다:

![Lincheck의 검증 과정을 나타낸 다이어그램. Lincheck은 동시성 실행을 여러 순차적 실행과 비교합니다.](verification-process.svg){width=700}

[검증 모델](#verification-models)에 따라 순차적 실행에 추가적인 제한이 있을 수 있습니다. 검증 속성과 일치하는 순차적 실행이 관찰된 결과를 만들어낼 수 없는 경우, Lincheck은 오류를 보고합니다.

### 순차적 명세 {id="sequential-specification"}

기본적으로 Lincheck은 검증 과정에서 *동시성* 데이터 구조의 연산을 사용하여 순차적 실행을 구성합니다.

일치하는 연산이 포함된 순차적 데이터 구조를 지정하여 다음을 수행할 수 있습니다:
* 동시성 데이터 구조가 순차적 데이터 구조와 동일한 결과를 제공하는지 확인합니다.

  일반적으로 단일 스레드 구현은 스레드 안전(thread-safe)한 구현보다 단순하므로, 정확성을 훨씬 쉽게 검증할 수 있습니다(예: `HashMap`과 `ConcurrentHashMap`, `LinkedList`와 `ConcurrentLinkedQueue`).

  두 버전의 구조의 실행 결과를 비교함으로써, 더 복잡한 동시성 구조가 단일 스레드 환경에서 더 단순한 구조와 유사하게 동작하는지 확인할 수 있습니다.

* 단일 테스트에서 순차적 정확성과 동시성 안전성을 모두 검증합니다.

![Lincheck의 검증 과정을 나타낸 다이어그램. Lincheck은 동시성 실행을 여러 순차적 실행과 비교합니다. 순차적 실행은 지정된 순차적 버전 구조의 연산을 사용합니다.](verification-process-seq.svg){width=700}

데이터 구조의 순차적 버전을 지정하려면:

1. Lincheck에서 테스트하는 모든 동시성 함수의 순차적 버전을 갖춘 데이터 구조를 구현합니다.
2. `scenarioGeneration`에서 `sequentialSpecification` 옵션을 설정합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest.stressTest" }

단일 스레드 `LinkedList`를 `ConcurrentLinkedQueue`의 순차적 명세로 사용하는 Lincheck 테스트 예제:

```kotlin
```
{ src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest,SequentialQueue" }

### 검증 모델 {id="verification-models"}

기본적으로 Lincheck은 동시성 실행 결과를 선형화 가능성 모델을 기준으로 검증합니다. 다른 검증 모델을 적용하려면 `verifier` 옵션을 사용하세요:

```kotlin
```
{ src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.customVerifierTest" }

Lincheck은 다음과 같은 검증기(verifier) 클래스를 제공합니다:

* `LinearizabilityVerifier` – 기본 옵션입니다. 동시성 실행의 연산들 간에 ["happens-before"](https://en.wikipedia.org/wiki/Happened-before) 관계를 유지하는 순차적 실행이 존재하면 동시성 실행이 유효합니다.
* `QuiescentConsistencyVerifier` – 선형화 가능성 모델과 유사하게 동작하지만 `@QuiescentConsistent`로 어노테이션된 연산에는 "happens-before" 제약 조건이 적용되지 않는 *정지 일관성(quiescent consistency)* 모델을 사용합니다:

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier`는 실제 [정지 지점(quiescent points)](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf)을 추적하지 않습니다. 이 검증기는 정지 지점의 경계를 넘어 발생하는 버그를 놓칠 수 있습니다.
   >
   {style="note"}

* `SerializabilityVerifier` – "happens-before" 제약 조건과 상관없이 동시성 실행과 동일한 결과를 생성하는 (어떤 순서로든) 순차적 실행이 존재하면 동시성 실행이 유효하다고 판정하는 *직렬화 가능성(serializability)* 모델을 사용합니다. 동시성 연산의 상대적 순서가 중요하지 않은 구조에 사용할 수 있습니다.

#### 직렬화 가능성과 선형화 가능성 비교 {id="compare-serializability-and-linearizability"}

두 모델의 차이점을 이해하기 위해, 데이터 구조가 직렬화 가능하지만 선형화 가능하지 않은 경우를 살펴보겠습니다:

1. 다음 데이터 구조를 살펴봅니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueue" }

   이 동시성 구조는 올바르지 않게 동작합니다. 일반적인 큐처럼 요소를 저장하지만, 반환할 때는 무작위로 반환합니다.

2. 요소를 올바르게 저장하고 반환하는 큐의 순차적 버전을 구현합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="CorrectSequentialQueue" }

3. 테스트 클래스를 생성하고 `put()` 및 `poll()` 연산을 선언합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-lines="35-43,84" }

4. 직렬화 가능성 테스트를 선언하고 실행합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.serializabilityTest" }

   테스트가 성공적으로 통과할 것입니다.

5. 선형화 가능성 테스트를 선언하고 실행합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.linearizabilityTest" }

   테스트는 다음 리포트와 함께 실패할 것입니다:

   ```text
   | -------------------- |
   | Thread 1  | Thread 2 |
   | -------------------- |
   |           | put(2)   |
   |           | put(1)   |
   | put(3)    |          |
   | poll(): 1 |          |
   | -------------------- |
   ```

6. 결과를 분석합니다.

   직렬화 가능성 테스트가 통과했으므로, `poll(): 1`을 생성하는 `SequentialQueue` 연산의 *어떤* 순차적 순서가 존재한다는 뜻입니다. 예를 들면 다음과 같습니다:

   ![2-스레드 시나리오의 연산들이 단일 스레드 시나리오로 재정렬되는 애니메이션. 스레드 2가 먼저 실행되며 put(2), put(1) 두 연산이 있습니다. 스레드 1이 두 번째로 실행되며 put(3), poll(): 1 두 연산이 있습니다. 단일 스레드 시나리오에서는 연산이 put(1), put(2), put(3), poll(): 1 순서로 정렬됩니다. 이제 put(1)이 첫 번째 연산이므로 poll()은 값 1을 올바르게 반환합니다.](reorder.gif){width=500}

   하지만 선형화 가능성은 연산 순서를 더욱 엄격하게 제한합니다. 동시성 실행에서 연산 `A`가 연산 `B`가 시작되기 전에 완료되었다면, 순차적 실행에서도 `A`는 반드시 `B`보다 먼저 실행되어야 합니다. 선형화 가능한 실행의 예는 다음과 같습니다:

   ![2-스레드 시나리오의 연산들이 단일 스레드 시나리오로 재정렬되는 애니메이션. 스레드 1이 먼저 실행되며 put(1), put(2) 두 연산이 있습니다. 스레드 2가 두 번째로 실행되며 poll(): 1, poll(): 2 두 연산이 있습니다. 단일 스레드 시나리오에서는 연산이 put(1), put(2), poll(): 1, poll(): 2 순서로 정렬됩니다. 모든 poll() 연산이 올바른 값을 반환합니다.](reorderLin.gif){width=500}

   Lincheck은 검증 중에 `put()` 연산의 순서를 바꿀 수 없으므로, 선형화 가능성 제한을 만족하는 순차적 실행을 찾을 수 없습니다. 그 결과 테스트가 실패하게 됩니다.

## 유효성 검사 {id="validation"}

기본적으로 Lincheck은 생성된 시나리오를 실행한 후 동시성 데이터 구조의 상태에 대한 유효성을 검사하지 않습니다. 최종 상태를 확인하려면 테스트 클래스의 유효성 검사 함수에 `@Validate` 어노테이션을 사용하세요:

```kotlin
```
{ src="kotlinx-lincheck/ValidationTest.kt" include-symbol="ValidationTest.validate" }

유효성 검사 함수는 다음 조건을 만족해야 합니다:
* 매개변수를 받지 않아야 합니다.
* 데이터 구조가 유효하지 않은 상태인 경우 예외를 발생시켜야 합니다.

## 다음 단계 {id="what-s-next"}

* [인자 생성 제약 조건 구성](lincheck-argument-generation-constraints.md)
* [연산 실행 구성](lincheck-operation-execution-options.md)
* [논블로킹 진행 보장 확인](lincheck-progress-guarantees.md)