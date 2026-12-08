[//]: # (title: 결과 검증 및 유효성 검사)
[//]: # (description: Lincheck이 동시성 실행 결과를 검증하는 방법에 대해 알아봅니다.)

동시성 자료구조를 위해 생성된 시나리오를 실행한 후, Lincheck은 지정된 검증 모델(예: 선형화 가능성(linearizability))과 비교하여 결과를 검증(Verification)하고, 선택적으로 사용자가 제공한 유효성 검사(Validation) 함수를 통해 자료구조의 최종 상태를 확인합니다.

## 검증 {id="verification"}

검증 과정에서 Lincheck은 동시 실행(concurrent execution)과 동일한 결과를 내는 동시성 시나리오의 연산들에 대한 순차 실행(sequential execution)을 찾으려고 시도합니다.

![Lincheck의 검증 프로세스 다이어그램. Lincheck은 동시 실행을 서로 다른 순차 실행들과 비교합니다.](verification-process.svg){width=700}

[검증 모델](#verification-models)에 따라 순차 실행에 대한 추가적인 제약 조건이 있을 수 있습니다. 검증 속성과 일치하는 순차 실행이 관찰된 결과를 만들어낼 수 없다면, Lincheck은 오류를 보고합니다.

### 순차 명세 {id="sequential-specification"}

기본적으로 검증 과정에서 Lincheck은 _동시성_ 자료구조의 연산을 사용하여 순차 실행을 구성합니다.

다음과 같은 목적으로 일치하는 연산을 가진 순차적 자료구조를 지정할 수 있습니다.
* 동시성 자료구조가 순차적 자료구조와 동일한 결과를 제공하는지 확인하기 위해.

  일반적으로 단일 스레드 구현은 스레드 안전(thread-safe)한 구현보다 단순하므로, 정확성을 훨씬 쉽게 검증할 수 있습니다(예: `HashMap`과 `ConcurrentHashMap`, `LinkedList`와 `ConcurrentLinkedQueue`).

  두 버전의 자료구조 실행 결과를 비교함으로써, 더 복잡한 동시성 구조가 단일 스레드 환경에서 더 단순한 구조와 유사하게 동작하는지 확인할 수 있습니다.

* 단일 테스트에서 순차적 정확성과 동시성 안전성을 모두 검증하기 위해.

![Lincheck의 검증 프로세스 다이어그램. Lincheck은 동시 실행을 서로 다른 순차 실행들과 비교합니다. 순차 실행은 지정된 순차 버전 자료구조의 연산을 사용합니다.](verification-process-seq.svg){width=700}

자료구조의 순차 버전을 지정하는 방법:

1. Lincheck에서 테스트하는 모든 동시성 함수의 순차 버전을 포함하는 자료구조를 구현합니다.
2. `scenarioGeneration`에서 `sequentialSpecification` 옵션을 설정합니다.

   ```kotlin
   @Test
   fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings {
       stress()
       scenarioGeneration {
           sequentialSpecification = SequentialQueue::class.java
       }
   }, this::class)
   ```

`ConcurrentLinkedQueue`의 순차 명세(sequential specification)로 단일 스레드 `LinkedList`를 사용하는 Lincheck 테스트 예시:

```kotlin
class ConcurrentLinkedQueueTest {
    private val s = ConcurrentLinkedQueue<Int>()

    @Operation
    fun add(value: Int) = s.add(value)

    @Operation
    fun poll(): Int? = s.poll()

    @Test
    fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings {
        stress()
        scenarioGeneration {
            sequentialSpecification = SequentialQueue::class.java
        }
    }, this::class)
}

class SequentialQueue {
    private val s = LinkedList<Int>()

    fun add(x: Int) = s.add(x)
    fun poll(): Int? = s.poll()
}
```

### 검증 모델 {id="verification-models"}

기본적으로 Lincheck은 동시 실행 결과를 선형화 가능성(linearizability) 모델과 비교하여 검증합니다.
다른 검증 모델을 적용하려면 `verifier` 옵션을 사용하세요.

```kotlin
@Test
fun customVerifierTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking()
    scenarioGeneration {
        verifier = SerializabilityVerifier::class.java
    }
}, this::class)
```

Lincheck은 다음 검증자(verifier) 클래스를 제공합니다.

* `LinearizabilityVerifier` – 기본 옵션입니다. 동시 실행 중인 연산들 간의 ["선행 발생(happens-before)"](https://en.wikipedia.org/wiki/Happened-before) 관계를 보존하는 순차 실행이 존재하면 동시 실행이 유효하다고 판단합니다.
* `QuiescentConsistencyVerifier` – 선형화 가능성 모델과 유사하게 동작하지만, `@QuiescentConsistent` 어노테이션이 지정된 연산에는 "happens-before" 제약 조건이 적용되지 않는 _정지 일관성(quiescent consistency)_ 모델을 사용합니다.

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier`는 실제 [정지 시점(quiescent points)](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf)을 추적하지 않습니다.
   > 따라서 검증자가 정지 시점의 경계를 넘어 발생하는 버그를 놓칠 가능성이 있습니다.
   >
   {style="note"}

* `SerializabilityVerifier` – "happens-before" 제약 조건과 관계없이 동시 실행과 동일한 결과를 생성하는 (어떤 순서로든) 순차 실행이 존재하면 동시 실행이 유효하다고 판단하는 _직렬화 가능성(serializability)_ 모델을 사용합니다. 동시 연산의 상대적 순서가 중요하지 않은 자료구조에 사용할 수 있습니다.

#### 직렬화 가능성과 선형화 가능성 비교 {id="compare-serializability-and-linearizability"}

두 모델의 차이점을 이해하기 위해, 어떤 자료구조가 직렬화 가능하지만(serializable) 선형화는 불가능한(not linearizable) 경우를 살펴보겠습니다.

1. 다음 자료구조를 고려해 보세요.

   ```kotlin
   class ConcurrentQueue {
       private val elements: MutableList<Int> = ArrayList()
   
       fun put(x: Int) = synchronized(this) {
           elements += x
       }
   
       fun poll(): Int? = synchronized(this) {
           if (elements.isEmpty()) return null
           elements.shuffle()
           elements.removeAt(0)
       }
   }
   ```

   이 동시성 구조는 올바르지 않게 동작합니다. 일반적인 큐처럼 요소를 저장하지만, 반환할 때는 무작위로 반환합니다.

2. 요소를 올바르게 저장하고 반환하는 큐의 순차 버전을 구현합니다.

   ```kotlin
   class CorrectSequentialQueue {
       private val elements: MutableList<Int> = ArrayList()
   
       fun put(x: Int) {
           elements += x
       }
   
       fun poll(): Int? = if (elements.isEmpty()) null else elements.removeAt(0)
   }
   ```

3. 테스트 클래스를 작성하고 `put()` 및 `poll()` 연산을 선언합니다.

   ```kotlin
   @Param(name = "value", gen = IntGen::class, conf = "1:2")
   class ConcurrentQueueTest {
       private val q = ConcurrentQueue()
   
       @Operation
       fun put(@Param(name = "value") x: Int) = q.put(x)
   
       @Operation
       fun poll(): Int? = q.poll()
   }
   ```

4. 직렬화 가능성 테스트를 선언하고 실행합니다.

   ```kotlin
   @Test
   fun serializabilityTest() = Lincheck.runConcurrentTest(LincheckSettings {
       modelChecking()
       scenarioGeneration {
           operationsBefore = 0
           operationsAfter = 0
           operationsPerThread = 2
           threads = 2
           // `SerializabilityVerifier` 사용
           verifier = SerializabilityVerifier::class.java
           // 구조의 순차 버전 지정
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   이 테스트는 성공적으로 통과해야 합니다.

5. 선형화 가능성 테스트를 선언하고 실행합니다.

   ```kotlin
   @Test
   fun linearizabilityTest() = Lincheck.runConcurrentTest(LincheckSettings {
       modelChecking()
       scenarioGeneration {
           randomScenarios = 100
           invocationsPerScenario = 10_000
           operationsBefore = 0
           operationsAfter = 0
           operationsPerThread = 2
           threads = 2
           // 실패한 전체 시나리오 표시
           minimizeFailedScenario = false
           // 구조의 순차 버전 지정
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   테스트는 다음과 같은 보고서와 함께 실패해야 합니다.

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

   직렬화 가능성 테스트가 통과하는 이유는, 예를 들어 다음과 같이 `poll(): 1`을 생성하는 `SequentialQueue` 연산의 _어떤_ 순차적 순서가 존재하기 때문입니다.

   ![2개 스레드 시나리오의 연산들이 단일 스레드 시나리오로 재정렬되는 애니메이션. Thread 2가 먼저 실행되며 두 가지 연산(`put(2)`, 그 다음 `put(1)`)을 갖습니다. Thread 1이 두 번째로 실행되며 두 가지 연산(`put(3)`, 그 다음 `poll(): 1`)을 갖습니다. 단일 스레드 시나리오는 `put(1)`, `put(2)`, `put(3)`, `poll(): 1` 순서로 연산을 실행합니다. 이제 `put(1)`이 첫 번째 연산이므로 `poll()`이 값 `1`을 올바르게 반환합니다.](reorder.gif){width=500}

   그러나 선형화 가능성은 연산 순서를 더 엄격하게 제한합니다. 동시 실행에서 연산 `A`가 연산 `B`가 시작되기 전에 끝났다면, 순차 실행에서도 `A`는 반드시 `B`보다 먼저 실행되어야 합니다. 선형화 가능한 실행의 예는 다음과 같습니다.

   ![2개 스레드 시나리오의 연산들이 단일 스레드 시나리오로 재정렬되는 애니메이션. Thread 1이 먼저 실행되며 두 가지 연산(`put(1)`, 그 다음 `put(2)`)을 갖습니다. Thread 2가 두 번째로 실행되며 두 가지 연산(`poll(): 1`, 그 다음 `poll(): 2`)을 갖습니다. 단일 스레드 시나리오는 `put(1)`, `put(2)`, `poll(): 1`, `poll(): 2` 순서로 연산을 실행합니다. 모든 `poll()` 연산이 올바른 값을 반환합니다.](reorderLin.gif){width=500}

   Lincheck은 검증 과정에서 `put()` 연산의 순서를 재배치할 수 없으므로, 선형화 가능성 제약 조건을 충족하는 순차 실행을 찾을 수 없습니다. 결과적으로 테스트가 실패하게 됩니다.

## 유효성 검사 {id="validation"}

기본적으로 Lincheck은 생성된 시나리오를 실행한 후 동시성 자료구조의 상태를 검사하지 않습니다.
최종 상태를 확인하려면 테스트 클래스의 유효성 검사 함수에 `@Validate` 어노테이션을 사용하세요.

```kotlin
@Validate
fun validate() {
    // 자료구조의 특정 프로퍼티 확인
    // 검사가 위반되면 예외 발생
    check(storage.size >= 2) { "Size must be at least 2, but was ${storage.size}" }
}
```

유효성 검사 함수는 다음 조건을 만족해야 합니다.
* 인자를 받지 않아야 합니다.
* 자료구조가 유효하지 않은 상태인 경우 예외를 던져야 합니다.

## 다음 단계 {id="what-s-next"}

* [인자 생성 제약 조건 구성하기](lincheck-argument-generation-constraints.md)
* [연산 실행 구성하기](lincheck-operation-execution-options.md)
* [넌블로킹 진행 보장 확인하기](lincheck-progress-guarantees.md)