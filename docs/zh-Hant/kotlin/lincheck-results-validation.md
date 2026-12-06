[//]: # (title: 結果驗證與檢驗)
[//]: # (description: 了解 Lincheck 如何驗證並行執行的結果。)

在針對並行資料結構執行產生的場景後，Lincheck 會根據指定的驗證模型（例如：線性一致性／linearizability）來驗證結果，並可選擇性地根據使用者提供的檢驗函式檢查資料結構的最終狀態。

## 驗證 {id="verification"}

在驗證過程中，Lincheck 會嘗試在並行場景的操作中找到一種循序執行順序，使其能夠達到與並行執行相同的結果：

![Lincheck 中的驗證流程圖。Lincheck 將並行執行與不同的循序執行進行比較。](verification-process.svg){width=700}

根據[驗證模型](#verification-models)，循序執行可能會有額外的限制。如果沒有符合驗證屬性的循序執行能夠產生所觀察到的結果，Lincheck 就會回報錯誤。

### 循序規格 {id="sequential-specification"}

預設情況下，在驗證過程中，Lincheck 會使用*並行*資料結構的操作來建構循序執行。

你可以指定一個具有相符操作的循序資料結構來：
* 確保並行資料結構提供與循序資料結構相同的結果。

  通常，單執行緒實作比具備執行緒安全的實作更簡單，因此更容易驗證其正確性（例如：`HashMap` 與 `ConcurrentHashMap`、`LinkedList` 與 `ConcurrentLinkedQueue`）。

  透過比較資料結構兩種版本的執行結果，你可以確保在單執行緒環境中，較複雜的並行結構行為與較簡單的結構一致。

* 在單一測試中同時驗證循序正確性與並行安全性。

![Lincheck 中的驗證流程圖。Lincheck 將並行執行與不同的循序執行進行比較。循序執行使用指定資料結構循序版本的操作。](verification-process-seq.svg){width=700}

若要指定資料結構的循序版本：

1. 實作一個資料結構，其中包含 Lincheck 所測試的所有並行函式的循序版本。
2. 在 `scenarioGeneration` 中設定 `sequentialSpecification` 選項：

   ```kotlin
   @Test
   fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings {
       stress()
       scenarioGeneration {
           sequentialSpecification = SequentialQueue::class.java
       }
   }, this::class)
   ```

以下是使用單執行緒 `LinkedList` 作為 `ConcurrentLinkedQueue` 循序規格的 Lincheck 測試範例：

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

### 驗證模型 {id="verification-models"}

預設情況下，Lincheck 會根據線性一致性（linearizability）模型來驗證並行執行的結果。
若要套用不同的驗證模型，請使用 `verifier` 選項：

```kotlin
@Test
fun customVerifierTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking()
    scenarioGeneration {
        verifier = SerializabilityVerifier::class.java
    }
}, this::class)
```

Lincheck 提供了以下驗證器類別：

* `LinearizabilityVerifier` – 預設選項。如果在循序執行中保留了並行執行中操作之間的 [「happens-before」](https://en.wikipedia.org/wiki/Happened-before) 關係，則並行執行有效。
* `QuiescentConsistencyVerifier` – 使用*靜態一致性（quiescent consistency）*模型，其運作方式類似於線性一致性模型，但「happens-before」條件約束不會套用至加上 `@QuiescentConsistent` 註解的操作：

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier` 不會追蹤實際的[靜止點 (quiescent points)](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf)。該驗證器可能會遺漏跨越靜止點邊界所發生的錯誤。
   >
   {style="note"}

* `SerializabilityVerifier` – 使用*可序列化（serializability）*模型。在此模型下，只要存在某種循序執行（以任意順序）能產生與並行執行相同的結果，不論「happens-before」條件約束為何，並行執行均視為有效。它可用於並行操作的相對順序無關緊要的結構。

#### 比較可序列化與線性一致性 {id="compare-serializability-and-linearizability"}

若要了解這兩種模型之間的差異，請查看資料結構如何做到可序列化但不可線性化：

1. 請考慮以下資料結構：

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

   這個並行結構的行為不正確：它像典型佇列一樣儲存元素，但卻以隨機順序傳回它們。

2. 實作一個能正確儲存和傳回元素的循序佇列版本：

   ```kotlin
   class CorrectSequentialQueue {
       private val elements: MutableList<Int> = ArrayList()
   
       fun put(x: Int) {
           elements += x
       }
   
       fun poll(): Int? = if (elements.isEmpty()) null else elements.removeAt(0)
   }
   ```

3. 建立測試類別並宣告 `put()` 和 `poll()` 操作：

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

4. 宣告並執行可序列化測試：

   ```kotlin
   @Test
   fun serializabilityTest() = Lincheck.runConcurrentTest(LincheckSettings {
       modelChecking()
       scenarioGeneration {
           operationsBefore = 0
           operationsAfter = 0
           operationsPerThread = 2
           threads = 2
           // 使用 `SerializabilityVerifier`
           verifier = SerializabilityVerifier::class.java
           // 指定結構的循序版本
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   它應該會成功通過。

5. 宣告並執行線性一致性測試：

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
           // 顯示完整的失敗場景
           minimizeFailedScenario = false
           // 指定結構的循序版本
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   測試應該會失敗，並顯示以下報告：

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

6. 分析結果。

   由於可序列化測試通過，因此存在 `SequentialQueue` 操作的*某種*循序順序可以產生 `poll(): 1`，例如：

   ![雙執行緒場景中操作重排為單執行緒場景的動畫。Thread 2 首先執行，包含兩個操作：put(2)，接著 put(1)。Thread 1 第二個執行，包含兩個操作：put(3)，接著 poll(): 1。單執行緒場景的操作順序如下：put(1)、put(2)、put(3)、poll(): 1。由於 put(1) 現在是第一個操作，因此 poll() 正確傳回值 1。](reorder.gif){width=500}

   然而，線性一致性進一步限制了操作順序：如果在並行執行中，操作 `A` 在操作 `B` 開始之前結束，那麼在循序執行中 `A` 必須在 `B` 之前執行。可線性化執行的範例如下：

   ![雙執行緒場景中操作重排為單執行緒場景的動畫。Thread 1 首先執行，包含兩個操作：put(1)，接著 put(2)。Thread 2 第二個執行，包含兩個操作：poll(): 1，接著 poll(): 2。單執行緒場景的操作順序如下：put(1)、put(2)、poll(): 1、poll(): 2。所有 poll() 操作均傳回正確的值。](reorderLin.gif){width=500}

   由於 Lincheck 在驗證期間無法重新排序 `put()` 操作，因此找不到符合線性一致性限制的循序執行。這會導致測試失敗。

## 檢驗 {id="validation"}

預設情況下，Lincheck 在執行產生的場景後不會檢驗並行資料結構的狀態。
若要檢查最終狀態，請在測試類別中的檢驗函式上加上 `@Validate` 註解：

```kotlin
@Validate
fun validate() {
    // 檢查資料結構的某些屬性
    // 如果違反檢查條件，則擲出例外
    check(storage.size >= 2) { "Size must be at least 2, but was ${storage.size}" }
}
```

檢驗函式應該：
* 不接受任何引數。
* 當資料結構處於無效狀態時擲出例外。

## 下一步 {id="what-s-next"}

* [設定引數產生限制條件](lincheck-argument-generation-constraints.md)
* [設定操作執行](lincheck-operation-execution-options.md)
* [檢查非阻塞進度保證](lincheck-progress-guarantees.md)