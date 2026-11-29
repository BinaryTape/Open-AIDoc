[//]: # (title: 如何測試資料結構)
[//]: # (description: 了解如何使用 Lincheck 測試並行資料結構：)
[//]: # (設定測試並了解測試流程的內部運作。)

Lincheck 提供了用於測試並行資料結構的宣告式介面。
無需描述如何執行測試，只需宣告所有需要測試的操作，Lincheck 便會產生並行執行情境、執行它們並分析結果。

讓我們使用 Lincheck 測試此 `Counter` 資料結構：

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="Counter" }

1. 建立測試類別：

    ```kotlin
    class CounterTest {
    }
    ```

2. 建立一個存放資料結構執行個體的類別屬性：

   ```kotlin
   private val c = Counter()
   ```

3. 將要測試的操作宣告為成員函式，並加上 `@Operation` 註解：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.inc,CounterStructureTest.dec" }

   此註解告訴 Lincheck 在產生執行情境時要包含哪些方法。    

4. 使用 `Lincheck.runConcurrentTest()` 宣告測試函式，並加上 `@Test` 註解。

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.test" }

   > 在[測試策略 (Testing Strategies)](lincheck-testing-strategies.md) 文章中了解模型檢查與壓力測試之間的差異。
   >
   {style="tip"}

5. 執行測試。如果失敗，Lincheck 會產生包含導致不正確行為情境的錯誤報告：

    ```text
    = Invalid execution results =
    | -------------------- |
    | Thread 1  | Thread 2 |
    | -------------------- |
    | dec(): -1 | inc(): 1 |
    | -------------------- |
    ```

## 測試流程 {id="the-testing-process"}

測試資料結構時，Lincheck 會產生一系列執行情境、執行它們並分析結果。

考慮以下 `Counter` 資料結構：

![包含 inc() 和 dec() 兩個方法的 Counter 資料結構圖表](counter_structure.svg){width=150}

為了測試它，Lincheck 會執行以下步驟：

1. 透過在不同執行緒中隨機排列已宣告的操作，產生一系列隨機執行情境：

   ![四個執行情境的圖表。在每個情境中，操作以不同的順序排列在兩個執行緒中。](execution_scenarios.svg){width=400}

   你可以使用 Lincheck 提供的[設定選項](lincheck-testing-strategies-options.md#scenario-generation)來指定執行緒數量以及每個執行緒的操作數量。

2. 使用指定的測試策略執行產生的情境：[模型檢查或壓力測試](lincheck-testing-strategies.md)。每個產生的情境都會執行多次，以檢查不同的執行排程：

   ![四個執行排程的圖表。所有排程對應於單一執行情境。在每個排程中，操作在不同的時間點相互中斷。](execution_schedules.svg){width=400}

3. 根據正確性屬性驗證執行結果。預設為[可線性化 (linearizability)](https://en.wikipedia.org/wiki/Linearizability)。

   ![驗證流程的圖表。將一個執行排程的結果與循序執行相同操作的結果進行比較。](verification.svg){width=300}

   在此步驟中，若提供了[驗證函式](lincheck-results-validation.md)，Lincheck 也可以對結構進行驗證。

## 範例：測試 Treiber 堆疊結構的實作 {id="example-test-an-implementation-of-a-treiber-stack-structure"}

考慮以下 [Treiber 堆疊 (Treiber Stack)](https://en.wikipedia.org/wiki/Treiber_stack) 的*不正確*實作：

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStack" }

你可以使用 Lincheck 測試此結構，以檢查注入的錯誤如何影響程式的行為：

1. 建立測試結構：

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest" }

2. 執行測試。Lincheck 會產生錯誤報告，並提供導致不正確行為的執行情境：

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

   此圖表顯示了操作在不同執行緒上的分佈以及操作的傳回值。Lincheck 還提供了導致不正確結果的特定執行緒交錯：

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

   由於該實作未考慮到另一個執行緒中斷 `pop()` 函式的情況，`pop()` 傳回了兩次 `1`，這在正常情況下是不可能的。

3. 修復資料結構。正確的實作會在傳回結果之前將 `oldHead` 變數更新為最新值：

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackCorrect.pop" }

## 下一步 {id="what-s-next"}

了解 Lincheck 中提供的[測試策略](lincheck-testing-strategies.md)。

## 請參閱 {id="see-also"}

* [產生操作引數](lincheck-argument-generation-constraints.md)
* [設定操作執行選項](lincheck-operation-execution-options.md)
* [檢查非阻塞進度保證](lincheck-progress-guarantees.md)
* [定義演算法的循序規格](lincheck-results-validation.md)