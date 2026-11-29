[//]: # (title: 進度保證)
[//]: # (description: 了解如何在 Lincheck 中檢查演算法的無障礙性 (obstruction-freedom)。)

許多並行演算法都提供[非阻塞進度保證 (non-blocking progress guarantees)](https://en.wikipedia.org/wiki/Non-blocking_algorithm)，例如無等待 (wait-freedom)、無鎖 (lock-freedom) 或無障礙 (obstruction-freedom)。

Lincheck 僅支援無障礙性的驗證。然而，由於無鎖和無等待演算法本質上也具備無障礙性，因此任何違反無障礙性的情況，也意味著違反了那些更嚴格的保證。

在 `modelChecking` 中設定 `checkObstructionFreedom = true`，以驗證程式的無障礙性保證：

```kotlin
```
{ src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentSkipListMapTest.modelCheckingTest" }

> `checkObstructionFreedom` 選項僅適用於
> [模型檢查 (model checking)](lincheck-testing-strategies.md#model-checking) 策略。
>
{style="warning"}

Lincheck 透過檢查在所有其他執行緒暫停時，某個執行緒是否能夠繼續取得進展，藉此驗證無障礙性。
如果某個執行緒的執行[卡在迴圈中](lincheck-testing-strategies-options.md#stalled-execution-detection)，Lincheck 就會回報存在作用中的鎖 (active lock)。

如果某些函式刻意設計為阻塞式，你可以使用
[`@Operation(blocking = true)`](lincheck-operation-execution-options.md#blocking-operations) 進行標記，以防止誤報。

## 範例：測試 `ConcurrentHashMap` 的無障礙性 {id="example-test-concurrenthashmap-for-obstruction-freedom"}

在這個範例中，你將測試 `ConcurrentHashMap` 結構的 `put()` 函式。

1. 建立一個 `ConcurrentHashMapTest.kt` 檔案。
2. 為 `ConcurrentHashMap` 建立一個測試類別，宣告 `put()` 函式以及啟用了 `checkObstructionFreedom` 選項的測試函式：

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapTest" }
   
   [`threads`](lincheck-testing-strategies-options.md#scenario-generation) 與
   [`operationsPerThread`](lincheck-testing-strategies-options.md#scenario-generation)
   選項可用於減少潛在的執行情境數量。這些選項不會改變測試的通過／失敗狀態，但能顯著縮短測試時間。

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

4. 在 `put()` 函式的註解中新增 `blocking = true` 選項：

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapWithBlockingTest.put" }

5. 重新執行測試。此時測試應該會順利通過。

## 範例：測試 `ConcurrentSkipListMap` 的無障礙性 {id="example-test-concurrentskiplistmap-for-obstruction-freedom"}

在這個範例中，你將測試非阻塞 `ConcurrentSkipListMap` 結構的 `put()` 函式。

1. 建立一個 `ConcurrentSkipListMapTest.kt` 檔案。
2. 為 `ConcurrentSkipListMap` 建立一個測試類別，宣告 `put()` 函式以及啟用了 `checkObstructionFreedom` 選項的測試函式：

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentSkipListMapTest" }

3. 執行測試。此時測試應該會順利通過。

## 另請參閱 {id="see-also"}

* [設定引數產生約束](lincheck-argument-generation-constraints.md)
* [設定操作執行](lincheck-operation-execution-options.md)
* [驗證執行結果](lincheck-results-validation.md)