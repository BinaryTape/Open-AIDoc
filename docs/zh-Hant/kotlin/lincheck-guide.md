[//]: # (title: 概覽)
[//]: # (description: Lincheck 是一個用於在 JVM 上測試並行程式碼的架構。Lincheck 會探索程式碼中潛在的) 
[//]: # (執行緒交錯，找出導致不正確行為的情況。)

Lincheck 是一個用於在 JVM 上測試並行程式碼的架構。執行測試時，Lincheck 會探索程式潛在的執行緒交錯情況，並回報導致不正確行為的交錯方式。

> 在 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 專案中，你只能使用 Lincheck 測試 JVM 上的程式碼。
> 
{style="note"}

在 Lincheck 中撰寫並行測試，只需列出每個執行緒要執行的操作以及預期的斷言。其餘的均由 Lincheck 處理：

```kotlin
class CounterTest {
    @Test // Test function declaration
    fun test() = Lincheck.runConcurrentTest {
        var counter = 0

        // Increments the counter concurrently
        val t1 = thread { counter++ }
        val t2 = thread { counter++ }

        // Waits for the threads to finish
        t1.join()
        t2.join()

        // Checks that both increments have been applied
        assertEquals(2, counter)
    }
}
```

如果測試失敗，Lincheck 會提供導致錯誤的執行緒交錯流程與執行緒切換點：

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

## Lincheck 的運作方式 {id="how-lincheck-works"}

JVM 每次執行並行程式碼時，跨執行緒的操作執行順序都可能發生變化。例如，某個操作可能會被另一個執行緒中的操作所中斷。這本身並不是錯誤，但如果程式碼中存在並行錯誤，就可能導致異常。

![此圖比較了程式的執行情境與執行排程。在第一個執行排程中，操作依序逐一執行。在第二個執行排程中，第一個操作被第二個操作所中斷。](scenario-vs-schedule.png){ width="700" }

> **執行情境 (Execution scenario)** 定義了操作如何在各個執行緒之間分佈，以及每個執行緒內部的執行順序。
> 
> **執行排程 (Execution schedule)**（也稱為 **執行緒交錯 (thread interleaving)**）定義了跨所有執行緒的所有操作的執行順序。
>
{style="tip"}

Lincheck 實作了兩種測試策略來尋找導致不正確行為的執行排程：
* **模型檢查 (Model checking)**。Lincheck 透過在程式中插入明確的執行緒切換指令來控制排程。這些指令放置在同步點或共用記憶體存取位置。模型檢查使 Lincheck 能夠產生導致錯誤的精確執行追蹤。
* **壓力測試 (Stress testing)**。由作業系統控制排程。Lincheck 會多次執行每個情境，以增加發現錯誤的機率。

## 探索 Lincheck {id="explore-lincheck"}

* 透過 [Lincheck 快速入門](lincheck-getting-started.md)逐步學習 Lincheck 的功能。
* 了解 Lincheck 中[測試並行資料結構的宣告式方法](lincheck-how-to-test-data-structures.md)。

## 延伸閱讀 {id="learn-more"}

* Nikita Koval 的「我們如何在 Kotlin 協同程式中測試並行演算法」：[影片](https://youtu.be/jZqkWfa11Js)。KotlinConf 2023
* Maria Sokolova 的「Lincheck：在 JVM 上測試並行性」工作坊：[第 1 部分](https://www.youtube.com/watch?v=YNtUK9GK4pA)、[第 2 部分](https://www.youtube.com/watch?v=EW7mkAOErWw)。Hydra 2021
* Nikita Koval 等人的「Lincheck: A Practical Framework for Testing Concurrent Data Structures on JVM」：[論文](https://nikitakoval.org/publications/cav23-lincheck.pdf)。2023