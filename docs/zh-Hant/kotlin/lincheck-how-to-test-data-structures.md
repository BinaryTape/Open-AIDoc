[//]: # (title: 如何測試資料結構)
[//]: # (description: 了解如何使用 Lincheck 測試並行資料結構：)
[//]: # (set up a test and understand the internals of the testing process.)

Lincheck 為測試並行資料結構提供了宣告式介面。
您無需描述如何執行測試，而是宣告所有需要測試的操作，Lincheck 便會產生並行執行場景、執行這些場景並分析結果。

讓我們使用 Lincheck 來測試這個 `Counter` 資料結構：

```kotlin
class Counter {
    var value = 0

    fun inc(): Int = ++value
    fun dec(): Int = --value
}
```

1. 建立測試類別：

    ```kotlin
    class CounterTest {
    }
    ```

2. 建立一個類別屬性來保存該結構的執行個體：

   ```kotlin
   private val c = Counter()
   ```

3. 將您想要測試的操作宣告為成員函式，並加上 `@Operation` 註解：

   ```kotlin
   @Operation
   fun inc() = c.inc()
   
   @Operation
   fun dec() = c.dec()
   ```

   此註解會告知 Lincheck 在產生執行場景時應包含哪些方法。    

4. 使用 `Lincheck.runConcurrentTest()` 宣告測試函式，並加上 `@Test` 註解。

   ```kotlin
   @Test
   fun test() = Lincheck.runConcurrentTest(this::class)
   ```

   > 請在[測試策略](lincheck-testing-strategies.md)文章中了解模型檢查 (model checking) 與壓力測試 (stress testing) 之間的差異。
   >
   {style="tip"}

5. 執行測試。若測試失敗，Lincheck 會產生包含導致不正確行為之場景的錯誤報告：

    ```text
    = Invalid execution results =
    | -------------------- |
    | Thread 1  | Thread 2 |
    | -------------------- |
    | dec(): -1 | inc(): 1 |
    | -------------------- |
    ```

## 測試過程 {id="the-testing-process"}

在測試資料結構時，Lincheck 會產生一系列執行場景，執行它們並分析結果。

以下方的 `Counter` 資料結構為例：

![包含兩個方法：inc() 和 dec() 的 Counter 資料結構圖表](counter_structure.svg){width=150}

為了對其進行測試，Lincheck 會執行以下步驟：

1. 透過隨機將宣告的操作分配到不同執行緒中，產生隨機執行場景的清單：

   ![四個執行場景的圖表。在每個場景中，操作在兩個執行緒中以不同順序排列。](execution_scenarios.svg){width=400}

   您可以使用 Lincheck 提供的[設定選項](lincheck-testing-strategies-options.md#scenario-generation)來指定執行緒數量以及每個執行緒的操作數量。

2. 使用指定的測試策略執行產生的場景：
   [模型檢查或壓力測試](lincheck-testing-strategies.md)。每個產生的場景都會執行多次，以檢查不同的執行排程：

   ![四個執行排程的圖表。所有排程都對應於單一執行場景。在每個排程中，操作在不同時間點互相插斷。](execution_schedules.svg){width=400}

3. 根據正確性屬性驗證執行結果。預設為[線性化能力 (linearizability)](https://en.wikipedia.org/wiki/Linearizability)。

   ![驗證過程圖表。將某個執行排程的結果與循序執行相同操作的結果進行比較。](verification.svg){width=300}

   在此步驟中，如果提供了[驗證函式](lincheck-results-validation.md)，Lincheck 還可以對結構進行驗證。

## 範例：測試 Treiber 堆疊結構的實作 {id="example-test-an-implementation-of-a-treiber-stack-structure"}

考慮這個[Treiber 堆疊](https://en.wikipedia.org/wiki/Treiber_stack)的*錯誤*實作：

```kotlin
class TreiberStack<E> {
    private val top = AtomicReference<Node<E>?>(null)

    fun push(item: E) {
        val newHead = Node(item)
        var oldHead: Node<E>?

        do {
            oldHead = top.get()
            newHead.next = oldHead
        } while (!top.compareAndSet(oldHead, newHead))
    }

    fun pop(): E? {
        val oldHead = top.get()

        if (oldHead == null) {
            return null
        }

        val newHead = oldHead.next
        top.compareAndSet(oldHead, newHead)

        // 錯誤：當 `pop()` 完成執行時，
        // 另一個執行緒可能已經彈出此項目。
        return oldHead.item
    }

    private class Node<E>(
        val item: E,
        var next: Node<E>? = null
    )
}
```

您可以使用 Lincheck 測試此結構，以檢驗植入的錯誤如何影響程式的行為：

1. 建立測試結構：

   ```kotlin
   class TreiberStackTest {
       private val stack = TreiberStack<Int>()
   
       @Operation
       fun push(value: Int) = stack.push(value)
   
       @Operation
       fun pop(): Int? = stack.pop()
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
   }
   ```

2. 執行測試。Lincheck 會產生錯誤報告並提供導致不正確行為的執行場景：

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

   此圖表顯示了操作如何在不同的執行緒之間分配以及這些操作的傳回值。Lincheck 還提供了導致錯誤結果的特定執行緒交錯情況：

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

   由於實作中未考慮到另一個執行緒插斷 `pop()` 函式的情況，`pop()` 傳回了兩次 `1`，這在正常情況下是不可能發生的。

3. 修復資料結構。正確的實作會在傳回結果之前將 `oldHead` 變數更新為最新值：

   ```kotlin
   fun pop(): E? {
       var oldHead: Node<E>?
       var newHead: Node<E>?
   
       do {
           oldHead = top.get()
           if (oldHead == null) return null
           newHead = oldHead.next
       } while (!top.compareAndSet(oldHead, newHead))
   
       return oldHead.item
    }
   ```

## 後續步驟 {id="what-s-next"}

了解 Lincheck 中提供的[測試策略](lincheck-testing-strategies.md)。

## 相關內容 {id="see-also"}

* [產生操作引數](lincheck-argument-generation-constraints.md)
* [設定操作執行選項](lincheck-operation-execution-options.md)
* [檢查非阻塞進度保證](lincheck-progress-guarantees.md)
* [定義演算法的循序規格](lincheck-results-validation.md)