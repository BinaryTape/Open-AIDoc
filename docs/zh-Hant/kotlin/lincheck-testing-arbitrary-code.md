[//]: # (title: 測試任意程式碼)
[//]: # (description: 了解如何使用 Lincheck 的 `runConcurrentTest()` 函式來測試任何並行程式碼。)

Lincheck 提供了 `runConcurrentTest()` 函式來測試任意的並行程式碼。

`runConcurrentTest()` 函式會多次執行並行程式碼區塊，並使用模型檢查 (model checking) 來探索其潛在的執行排程。

若要使用 Lincheck 測試並行程式碼：

1. 建立測試類別：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-lines="8,24" }

2. 使用 `runConcurrentTest()` 建立一個測試函式作為成員函數：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-symbol="CounterTestWithInvocations.test" }

   > 此函式參數是可選的；它指定要探索的執行排程數量。
   > 預設值為 `10_000`。
   >
   {style="tip"}

3. 執行測試。如果測試失敗，Lincheck 會產生一份包含導致錯誤行為的執行排程報告。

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

## 範例：測試 `ConcurrentHashMap` 函式 {id="example-test-concurrenthashmap-functions"}

請參考這個針對 `ConcurrentHashMap` 函式的測試：

```kotlin
```
{ src="kotlinx-lincheck/ConcurrentHashMapDeadlockTest.kt" }

此測試失敗是因為 Lincheck 發現了一種導致死結的執行排程：

1. 執行緒 2 將 `key2` 映射到索引 1 的桶 (bucket)，在此桶上加上鎖，並開始執行 `computeIfAbsent("key1")`。在執行緒 2 映射 `key1` 並鎖定含有 `key1` 的桶**之前**，執行排程切換至執行緒 1。
2. 執行緒 1 將 `key1` 映射到索引 0 的桶，在此桶上加上鎖，並開始執行 `computeIfAbsent("key2")`。執行緒 1 將 `key2` 映射到索引 1 的桶並嘗試鎖定該桶，但該桶已被執行緒 2 鎖定。執行排程從執行緒 1 切換回執行緒 2。
3. 執行緒 2 嘗試鎖定含有 `key1` 的桶，但它已被執行緒 1 鎖定。

兩個執行緒都被鎖定，因此執行過程遇到了死結。

![失敗測試的 Lincheck 報告螢幕截圖。](concurrenthashmapdeadlock.png){thumbnail="true" width=700}

## 下一步 {id="what-s-next"}

了解如何[使用 Lincheck 測試資料結構](lincheck-how-to-test-data-structures.md)。

## 另請參閱 {id="see-also"}

* [Lincheck 中的模型檢查](lincheck-model-checking.md)
* [Kotlin Multiplatform 專案中的 Lincheck](lincheck-kmp.md)