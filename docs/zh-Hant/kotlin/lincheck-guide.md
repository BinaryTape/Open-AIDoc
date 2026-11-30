[//]: # (title: 概觀)
[//]: # (description: Lincheck 是一個用於在 JVM 上測試並行程式碼的架構。Lincheck 會探索程式碼中潛在的) 
[//]: # (執行緒交錯，以找出導致不正確行為的情況。)

Lincheck 是一個用於在 JVM 上測試並行程式碼的架構。在執行測試時，Lincheck 會探索程式潛在的執行緒交錯，並報告導致不正確行為的情況。

> 在 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 專案中，你只能使用 Lincheck 來測試 JVM 上的程式碼。
> 
{style="note"}

在 Lincheck 中進行並行測試，只需列出每個執行緒的操作以及預期的斷言。Lincheck 會處理其餘的一切：

```kotlin
```
{ src="kotlinx-lincheck/CounterTest.kt" include-symbol="CounterTest" }

如果測試失敗，Lincheck 會提供導致錯誤的執行緒交錯以及執行緒切換點：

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

## Lincheck 如何運作 {id="how-lincheck-works"}

每次 JVM 執行並行程式碼時，跨執行緒操作的執行順序都可能會改變。例如，某個操作可能會被另一個執行緒中的其他操作插斷。這本身並不是錯誤，但如果程式碼中存在並行錯誤（concurrency bug），就可能導致錯誤發生。

![此圖比較了程式的執行情境與執行排程。在第一個執行排程中，操作依序執行。在第二個執行排程中，第一個操作被第二個操作插斷。](scenario-vs-schedule.png){ width="700" }

> _執行情境（execution scenario）_ 定義了操作如何在多個執行緒之間分派，以及每個執行緒內部的執行順序。
> 
> _執行排程（execution schedule）_（也稱為 _執行緒交錯_）定義了跨所有執行緒之所有操作的執行順序。
>
{style="tip"}

Lincheck 實作了兩種測試策略來尋找導致不正確行為的執行排程：
* **模型檢查 (Model checking)**。Lincheck 透過在程式中插入明確的執行緒切換指令來控制排程。這些指令會放置在同步點或共享記憶體存取處。模型檢查使 Lincheck 能夠產生導致錯誤的確切執行追蹤。
* **壓力測試 (Stress testing)**。由作業系統控制排程。Lincheck 會多次執行每個情境，以增加發現錯誤的機率。

## 探索 Lincheck {id="explore-lincheck"}

* 在 [Lincheck 快速入門](lincheck-getting-started.md) 中逐步了解 Lincheck 的功能。
* 了解 Lincheck 中[測試並行資料結構的宣告式方法](lincheck-how-to-test-data-structures.md)。

## 了解更多 {id="learn-more"}

* Nikita Koval 的「我們如何在 Kotlin Coroutines 中測試並行演算法」：[影片](https://youtu.be/jZqkWfa11Js)。KotlinConf 2023
* Maria Sokolova 的「Lincheck：在 JVM 上測試並行性」工作坊：[第 1 部分](https://www.youtube.com/watch?v=YNtUK9GK4pA)、[第 2 部分](https://www.youtube.com/watch?v=EW7mkAOErWw)。Hydra 2021
* Nikita Koval 等人的「Lincheck: A Practical Framework for Testing Concurrent Data Structures on JVM」：[論文](https://nikitakoval.org/publications/cav23-lincheck.pdf)。2023