[//]: # (title: 結果驗證與檢驗)
[//]: # (description: 了解 Lincheck 如何驗證並行執行的結果。)

在執行為並行資料結構產生的場景後，Lincheck 會根據指定的驗證模型（例如可線性化，linearizability）驗證結果，並可選擇性地根據使用者提供的檢驗函式檢查資料結構的最終狀態。

## 驗證 (Verification) {id="verification"}

在驗證過程中，Lincheck 會嘗試在並行場景中尋找一種操作的循序執行方式，使其能達到與並行執行相同的結果：

![Lincheck 驗證過程的圖解。Lincheck 將並行執行與不同的循序執行進行比較。](verification-process.svg){width=700}

根據[驗證模型](#verification-models)的不同，循序執行可能會受到額外的限制。如果沒有符合驗證特性的循序執行能夠產生觀察到的結果，Lincheck 就會回報錯誤。

### 循序規格 {id="sequential-specification"}

預設情況下，在驗證過程中，Lincheck 會使用*並行*資料結構的操作來建構循序執行。

你可以指定一個具有相符操作的循序資料結構，以便：
* 確保並行資料結構提供與循序資料結構相同的結果。

  通常，單執行緒實作比具備執行緒安全的實作更簡單，因此更容易驗證其正確性（例如 `HashMap` 與 `ConcurrentHashMap`、`LinkedList` 與 `ConcurrentLinkedQueue`）。

  透過比較結構的兩個版本的執行結果，你可以確保較複雜的並行結構在單執行緒環境下的行為與較簡單的結構類似。

* 在單一測試中同時驗證循序正確性與並行安全性。

![Lincheck 驗證過程的圖解。Lincheck 將並行執行與不同的循序執行進行比較。循序執行使用指定結構之循序版本的操作。](verification-process-seq.svg){width=700}

若要指定資料結構的循序版本：

1. 實作一個資料結構，其中包含由 Lincheck 測試的所有並行函式的循序版本。
2. 在 `scenarioGeneration` 中設定 `sequentialSpecification` 選項：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest.stressTest" }

以下是一個使用單執行緒 `LinkedList` 作為 `ConcurrentLinkedQueue` 循序規格的 Lincheck 測試範例：

```kotlin
```
{ src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest,SequentialQueue" }

### 驗證模型 {id="verification-models"}

預設情況下，Lincheck 會依據可線性化 (linearizability) 模型驗證並行執行的結果。
若要套用不同的驗證模型，請使用 `verifier` 選項：

```kotlin
```
{ src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.customVerifierTest" }

Lincheck 提供以下驗證器類別：

* `LinearizabilityVerifier` – 預設選項。如果存在一個保留了並行執行中各操作間 ["happens-before"](https://en.wikipedia.org/wiki/Happened-before) 關係的循序執行，則該並行執行有效。
* `QuiescentConsistencyVerifier` – 使用*靜態一致性 (quiescent consistency)* 模型，其運作方式類似於可線性化模型，但「happens-before」條件約束不會套用至加上 `@QuiescentConsistent` 註解的操作：

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier` 不會追蹤實際的[靜態點 (quiescent points)](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf)。
   > 該驗證器有可能會遺漏跨越靜態點邊界所發生的錯誤。
   >
   {style="note"}

* `SerializabilityVerifier` – 使用*可序列化 (serializability)* 模型。在此模型下，只要存在某種循序執行（以任意順序）能產生與並行執行相同的結果，無論「happens-before」條件約束為何，該並行執行即屬有效。它可用於並行操作的相對順序並不重要的結構。

#### 比較可序列化與可線性化 {id="compare-serializability-and-linearizability"}

為了理解這兩種模型之間的差異，請查看資料結構如何可以滿足可序列化但無法滿足可線性化：

1. 考慮以下資料結構：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueue" }

   這個並行結構的行為不正確：它像典型佇列一樣儲存元素，但會隨機傳回元素。

2. 實作正確儲存並傳回元素的循序版本佇列：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="CorrectSequentialQueue" }

3. 建立測試類別並宣告 `put()` 和 `poll()` 操作：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-lines="35-43,84" }

4. 宣告並執行可序列化測試：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.serializabilityTest" }

   該測試應該會順利通過。

5. 宣告並執行可線性化測試：

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.linearizabilityTest" }

   測試應該會失敗，並產生以下回報：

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

   因為可序列化測試通過，所以存在*某種* `SequentialQueue` 操作的循序順序可以產生 `poll(): 1`，例如：

   ![雙執行緒場景中操作重新排序為單執行緒場景的動畫。Thread 2 先執行，有兩個操作：先是 `put(2)`，然後是 `put(1)`。Thread 1 第二個執行，有兩個操作：先是 `put(3)`，然後是 `poll(): 1`。單執行緒場景的操作順序如下：`put(1)`、`put(2)`、`put(3)`、`poll(): 1`。由於 `put(1)` 現在是第一個操作，因此 `poll()` 正確傳回值 `1`。](reorder.gif){width=500}

   然而，可線性化進一步限制了操作順序：如果操作 `A` 在並行執行中於操作 `B` 開始之前完成，則在循序執行中 `A` 必須在 `B` 之前執行。可線性化執行的範例如下所示：

   ![雙執行緒場景中操作重新排序為單執行緒場景的動畫。Thread 1 先執行，有兩個操作：先是 `put(1)`，然後是 `put(2)`。Thread 2 第二個執行，有兩個操作：先是 `poll(): 1`，然後是 `poll(): 2`。單執行緒場景的操作順序如下：`put(1)`、`put(2)`、`poll(): 1`、`poll(): 2`。所有 `poll()` 操作均傳回正確的值。](reorderLin.gif){width=500}

   因為 Lincheck 在驗證過程中無法重新排序 `put()` 操作，所以無法找到符合可線性化限制的循序執行。這會導致測試失敗。

## 檢驗 (Validation) {id="validation"}

預設情況下，Lincheck 在執行產生的場景後不會檢驗並行資料結構的狀態。
若要檢查最終狀態，請在測試類別中的檢驗函式上使用 `@Validate` 註解：

```kotlin
```
{ src="kotlinx-lincheck/ValidationTest.kt" include-symbol="ValidationTest.validate" }

檢驗函式應該：
* 不接受任何引數。
* 如果資料結構處於無效狀態，則擲出例外。

## 後續步驟 {id="what-s-next"}

* [設定引數產生條件約束](lincheck-argument-generation-constraints.md)
* [設定操作執行](lincheck-operation-execution-options.md)
* [檢查非阻塞進度保證](lincheck-progress-guarantees.md)