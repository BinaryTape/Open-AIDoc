[//]: # (title: 進展保證)
[//]: # (description: 了解如何在 Lincheck 中檢查演算法的無障礙性 (obstruction-freedom)。)

許多並行演算法都提供[非阻塞進展保證 (non-blocking progress guarantees)](https://en.wikipedia.org/wiki/Non-blocking_algorithm)，例如無等待 (wait-freedom)、無鎖 (lock-freedom) 或無障礙 (obstruction-freedom)。

Lincheck 僅支援無障礙性 (obstruction-freedom) 的驗證。然而，由於無鎖和無等待演算法同時也具備無障礙性，因此任何違反無障礙性的情況也意味著違反了這些更強的保證。

在 `modelChecking` 中設定 `checkObstructionFreedom = true` 即可驗證程式的無障礙保證：

```kotlin
@Test
fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking { checkObstructionFreedom = true }
}, this::class)
```

> `checkObstructionFreedom` 選項僅適用於
> [模型檢查 (model checking)](lincheck-testing-strategies.md#model-checking) 策略。
>
{style="warning"}

Lincheck 透過檢查當所有其他執行緒暫停時，某個執行緒是否能夠取得進展，來驗證無障礙性。如果執行緒的執行[卡在迴圈中](lincheck-testing-strategies-options.md#stalled-execution-detection)，Lincheck 就會回報活躍鎖 (active lock)。

若某些函式本就是刻意設計為阻塞的，你可以使用 [`@Operation(blocking = true)`](lincheck-operation-execution-options.md#blocking-operations) 來標註它們，以防止誤報。

## 範例：測試 `ConcurrentHashMap` 的無障礙性 {id="example-test-concurrenthashmap-for-obstruction-freedom"}

在此範例中，你將測試 `ConcurrentHashMap` 結構的 `put()` 函式。

1. 建立 `ConcurrentHashMapTest.kt` 檔案。
2. 為 `ConcurrentHashMap` 建立一個測試類別，宣告 `put()` 函式，以及啟用了 `checkObstructionFreedom` 選項的測試函式：

   ```kotlin
   class ConcurrentHashMapTest {
       private val map = ConcurrentHashMap<Int, Int>()
   
       @Operation
       fun put(key: Int, value: Int) = map.put(key, value)
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
           modelChecking { checkObstructionFreedom = true }
           scenarioGeneration {
               threads = 2
               operationsPerThread = 1
           }
       }, this::class)
   }
   ```
   
   [`threads`](lincheck-testing-strategies-options.md#scenario-generation) 和 [`operationsPerThread`](lincheck-testing-strategies-options.md#scenario-generation) 選項用於減少潛在的執行情境數量。這些選項不會改變測試的通過／失敗狀態，但能大幅縮短測試時間。

3. 執行測試。測試應該會失敗，並顯示以下報告：

   ```text
   = The algorithm should be non-blocking, but an active lock is detected =
   | --------------------- |
   | Thread 1  | Thread 2  |
   | --------------------- |
   | put(1, 0) | put(1, 1) |
   | --------------------- |
   
   The following interleaving leads to the error:
   | -------------------------------------------------------------------------------------------------------------- |
   |                                          Thread 1                                          |     Thread 2      |
   | -------------------------------------------------------------------------------------------------------------- |
   | put(1, 0): <hung>                                                                          |                   |
   |   map.put(1, 0)                                                                            |                   |
   |     putVal(1, 0, false)                                                                    |                   |
   |       spread(1): 1                                                                         |                   |
   |       table ➜ null                                                                         |                   |
   |       loop(1 iterations) at ConcurrentHashMap.putVal(ConcurrentHashMap.java:1016)          |                   |
   |         <iteration 1>                                                                      |                   |
   |           initTable()                                                                      |                   |
   |             loop(1 iterations) at ConcurrentHashMap.initTable(ConcurrentHashMap.java:2293) |                   |
   |             table ➜ null                                                                   |                   |
   |             switch                                                                         |                   |
   |                                                                                            | put(1, 1): <hung> |
   | -------------------------------------------------------------------------------------------------------------- |
   ```

4. 在 `put()` 函式註解中加入 `blocking = true` 選項：

   ```kotlin
   @Operation(blocking = true)
   fun put(key: Int, value: Int) = map.put(key, value)
   ```

5. 重新執行測試。此時測試應該會順利通過。

## 範例：測試 `ConcurrentSkipListMap` 的無障礙性 {id="example-test-concurrentskiplistmap-for-obstruction-freedom"}

在此範例中，你將測試非阻塞 `ConcurrentSkipListMap` 結構的 `put()` 函式。

1. 建立 `ConcurrentSkipListMapTest.kt` 檔案。
2. 為 `ConcurrentSkipListMap` 建立一個測試類別，宣告 `put()` 函式，以及啟用了 `checkObstructionFreedom` 選項的測試函式：

   ```kotlin
   class ConcurrentSkipListMapTest {
       private val map = ConcurrentSkipListMap<Int, Int>()
   
       @Operation
       fun put(key: Int, value: Int) = map.put(key, value)
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
           modelChecking { checkObstructionFreedom = true }
       }, this::class)
   }
   ```

3. 執行測試。此時測試應該會順利通過。

## 請參閱 {id="see-also"}

* [設定引數產生限制](lincheck-argument-generation-constraints.md)
* [設定操作執行](lincheck-operation-execution-options.md)
* [驗證執行結果](lincheck-results-validation.md)