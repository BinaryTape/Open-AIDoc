[//]: # (title: 測試任意程式碼)
[//]: # (description: 了解如何使用 Lincheck 的 `runConcurrentTest()` 函式測試任何並行程式碼。)

Lincheck 提供了 `runConcurrentTest()` 函式來測試任意的並行程式碼。

`runConcurrentTest()` 函式會多次執行並行程式碼區塊，並使用模型檢查 (model checking) 來探索其潛在的執行排程。

要使用 Lincheck 測試並行程式碼：

1. 建立測試類別：

   ```kotlin
   class CounterTestWithInvocations {
   }
   ```

2. 使用 `runConcurrentTest()` 建立一個作為成員函數的測試函式：

   ```kotlin
   @Test
   fun test() = Lincheck.runConcurrentTest(100_000) {
       var counter = 0
   
       // 並行遞增計數器
       val t1 = thread { counter++ }
       val t2 = thread { counter++ }
   
       // 等待執行緒完成
       t1.join()
       t2.join()
   
       // 檢查兩次遞增是否均已套用
       assertEquals(2, counter)
   }
   ```

   > 此函式參數為選填；它指定了要探索的執行排程數量。
   > 預設值為 `10_000`。
   >
   {style="tip"}

3. 執行測試。若測試失敗，Lincheck 會產生一份包含導致不正確行為之執行排程的報告。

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

請參考以下針對 `ConcurrentHashMap` 函式的測試：

```kotlin
package org.lincheck.docs

import org.jetbrains.lincheck.*
import kotlin.test.Test
import java.util.concurrent.*
import kotlin.concurrent.*

// 此測試示範了兩個執行緒以相反順序
// 執行巢狀 `computeIfAbsent` 呼叫所導致的死結。
class ConcurrentHashMapDeadlockTest {
    @Test
    fun test() = Lincheck.runConcurrentTest {
        val map = ConcurrentHashMap<String, String>()

        // 在鎖定 `key1` 的同時更新 `key2`。
        val thread1 = thread {
            map.computeIfAbsent("key1") {
                map.computeIfAbsent("key2") { "value2" }
                "value1"
            }
        }
        
        // 在鎖定 `key2` 的同時更新 `key1`。
        val thread2 = thread {
            map.computeIfAbsent("key2") {
                map.computeIfAbsent("key1") { "value1" }
                "value2"
            }
        }

        // 等待兩個執行緒皆完成。
        thread1.join()
        thread2.join()
    }
}
```

該測試之所以失敗，是因為 Lincheck 發現了一種會導致死結的執行排程：

1. 執行緒 2 將 `key2` 對應到索引 1 的儲存桶，在此儲存桶加上鎖，並開始執行 `computeIfAbsent("key1")`。在執行緒 2 將 `key1` 對應並鎖定含有 `key1` 的儲存桶**之前**，執行排程從執行緒 2 切換到了執行緒 1。
2. 執行緒 1 將 `key1` 對應到索引 0 的儲存桶，在此儲存桶加上鎖，並開始執行 `computeIfAbsent("key2")`。執行緒 1 將 `key2` 對應到索引 1 的儲存桶並嘗試鎖定該儲存桶，但它已經被執行緒 2 鎖定了。接著執行排程從執行緒 1 切換到執行緒 2。
3. 執行緒 2 嘗試鎖定含有 `key1` 的儲存桶，但它已經被執行緒 1 鎖定了。

兩個執行緒都被鎖定，因此執行遭遇了死結。

![失敗測試的 Lincheck 報告螢幕截圖。](concurrenthashmapdeadlock.png){thumbnail="true" width=700}

## 後續步驟 {id="what-s-next"}

了解如何[使用 Lincheck 測試資料結構](lincheck-how-to-test-data-structures.md)。

## 另請參閱 {id="see-also"}

* [Lincheck 中的模型檢查](lincheck-model-checking.md)
* [Kotlin Multiplatform 專案中的 Lincheck](lincheck-kmp.md)