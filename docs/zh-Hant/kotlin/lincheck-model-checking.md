[//]: # (title: 模型檢查)
[//]: # (description: 了解模型檢查在 Lincheck 中的運作方式及其限制。)

若要使用模型檢查策略測試程式碼，Lincheck 會在共用記憶體存取（`read` 與 `write`）點或同步點（例如鎖的取得與釋放、`park`/`unpark`、`wait`/`notify` 等）插入明確的執行緒切換指令。這種方法使 Lincheck 能夠以可控的方式探索程式的執行排程，並找出導致不正確結果的排程。

當使用模型檢查測試並行程式碼時，Lincheck 會確保對執行排程的探索具備以下特性：
* [確定性](#deterministic-exploration)：如果輸入資料未變更，模型檢查測試的每次呼叫都會傳回相同的結果。
* [有界性](#bounded-exploration)：每次測試僅探索有限數量的執行排程。可能的執行排程數量會隨著程式規模呈指數級增長，若總是探索所有排程，將大幅增加測試時間。您可以透過變更 [`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation) 的值來調整限制。

相較於壓力測試，模型檢查使 Lincheck 能夠收集執行追蹤，並保證失敗測試的錯誤重現性。若需更詳細的比較，請參閱[測試策略](lincheck-testing-strategies.md)文章中的表格。

## 確定性探索 {id="deterministic-exploration"}

Lincheck 中的模型檢查要求：在給定相同輸入資料和執行排程的情況下，受測程式碼必須產生相同的結果。模型檢查中的確定性執行是 Lincheck 能夠收集執行追蹤並保證失敗測試錯誤重現的關鍵，這意味著任何非確定性程式碼都會阻礙模型檢查正常運作。

如果某次執行產生了非確定性結果，Lincheck 會回報錯誤：

```text
Non-determinism found. Probably caused by non-deterministic code (WeakHashMap, Object.hashCode, etc).
== Reporting the first execution without execution trace ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 2 |
| -------- |

== Reporting the second execution ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 3 |
| -------- |
```

某些非確定性來源可由 Lincheck 控制，而其他來源則會被限制使用，或可能導致非預期的測試失敗。

### 可控的非確定性來源 {id="controlled-sources-of-non-determinism"}

當使用模型檢查策略執行測試時，Lincheck 會控制以下非確定性來源：

* **執行緒切換**：Lincheck 不依賴 JVM 進行執行緒切換，而是在共用記憶體存取（`read` 與 `write`）點或同步點（例如鎖的取得與釋放、`park`/`unpark`、`wait`/`notify` 等）插入明確的執行緒切換指令。
* **亂數產生器**：Lincheck 會固定隨機種子。
* **識別雜湊碼 (Identity hash codes)**：Lincheck 會固定物件的[識別雜湊碼](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object)。
* **Time API 呼叫**：Lincheck 會攔截 Time API 呼叫並[傳回確定性結果](#time-api-calls)。
* **頂層與 `companion object` 屬性**：Lincheck 會在模型檢查測試的各次呼叫之間重設頂層 `var` 屬性和 `companion object` 屬性（Kotlin 中相當於全域變數的概念）的值：

  ```kotlin
  ```
  { src="kotlinx-lincheck/VariableResetTest.kt" include-symbol="VariableResetTest" }

### 不受控的非確定性來源 {id="uncontrolled-sources-of-non-determinism"}

Lincheck 可以控制[部分非確定性來源](#controlled-sources-of-non-determinism)，但無法控制所有來源。以 Lincheck 無法控制的方式使用非確定性程式碼，將導致您無法針對該特定程式碼使用 Lincheck，或者需要採取因應措施。

每個不受控的非確定性來源都會在專門章節中詳細說明：

* [執行緒區域變數](#thread-local-variables)
* [弱引用 (Weak references)](#weak-references)
* [I/O API 呼叫](#i-o-api-calls)

## 有界探索 {id="bounded-exploration"}

在測試並行程式碼時，Lincheck 會多次執行每個執行場景——在每次場景呼叫中探索程式的不同執行排程。由於可能的執行排程數量會隨著程式規模呈指數級增長，單一執行場景測試的[呼叫次數](lincheck-testing-strategies-options.md#scenario-generation)受到限制，以減少測試時間。如果探索所有執行排程所需的呼叫次數超過指定的限制，Lincheck 就會停止探索。

當 Lincheck 無法分析「所有」執行排程時，它會嘗試平均分析邏輯上不同的排程：
* Lincheck 首先探索所有具有單次搶佔式執行緒切換的排程，接著探索所有具有兩次切換的排程，依此類推。
* 在選擇下一個要探索的排程時，Lincheck 會優先考慮在全新位置發生執行緒切換的排程。

### 範例：包含一次執行緒切換的排程 {id="example-schedules-with-one-thread-switch"}

了解 Lincheck 如何在雙執行緒場景中對具有單次搶佔式執行緒切換的執行排程進行建模：

![Lincheck 為同一個雙執行緒場景建模的四個執行排程圖表，執行緒之間僅有一次執行緒切換。](model-checking.svg){width=700}

由於 Lincheck 首先對第一個執行緒中發生執行緒切換的排程進行建模，因此下一個建模的排程更有可能在第二個執行緒中進行執行緒切換。這會持續進行，直到 Lincheck 達到探索排程的限制或耗盡所有可能的排程為止。

## 已知限制與因應措施 {id="known-limitations-and-workarounds"}

模型檢查策略具有以下已知限制。

### 寬鬆 Java 記憶體模型 {id="relaxed-java-memory-model"}

模型檢查需要 Lincheck 假設執行的[循序一致記憶體模型](https://en.wikipedia.org/wiki/Sequential_consistency)。

Java 中使用的[寬鬆記憶體模型](https://en.wikipedia.org/wiki/Java_memory_model)可能會引入與指令重排、記憶體快取行為及其他類似影響相關的錯誤。透過模型檢查，Lincheck 無法模擬此類影響並擷取與之相關的錯誤。

> 為相關問題投票並在 [GitHub](https://github.com/JetBrains/lincheck/issues/370) 上追蹤其進度。
>
{style="tip"}

大多數並行錯誤即使在循序一致記憶體模型的假設下也能被發現。然而，Lincheck 可能會遺漏一些由低階層效應引起的錯誤。例如，缺少 `@Volatile` 修飾詞可能會產生由儲存緩衝區或編譯器重排引起的錯誤，而 Lincheck 的模型檢查器無法擷取這些錯誤：

```kotlin
```
{ src="kotlinx-lincheck/RelaxedMemoryModelTest.kt" include-symbol="RelaxedMemoryModelTest" }

#### 因應措施 {id="workaround-relaxed-java-memory-model"}

如果您想在不假設循序一致記憶體模型的情況下測試並行程式碼，Lincheck 針對並行資料結構提供了[壓力測試策略](lincheck-testing-strategies.md#stress-testing)。

### 在場景外部建立的執行緒 {id="threads-created-outside-the-scenario"}

Lincheck 只能追蹤在並行場景內部建立的執行緒。它可能會遺漏在外部建立的執行緒中發生的錯誤，例如搭配[協同程式使用預設發送器 (default dispatcher)](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)，或搭配 Java 的 [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) 使用通用執行緒集區時。

> 為相關問題投票並在 [GitHub](https://github.com/JetBrains/lincheck/issues/388) 上追蹤其進度。
>
{style="tip"}

#### 因應措施 {id="workaround-externally-created-threads"}

使用固定執行緒集區 (fixed thread pool)：

* 作為本機協同程式發送器
* 取代 `ForkJoinPool` 使用的通用執行緒集區

這可確保 Lincheck 能夠追蹤並行場景中執行緒的生命週期與活動：

<tabs>
 <tab id="coroutines" title="As a local coroutine dispatcher">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolDispatcherTest"/>
 </tab>
 <tab id="forkjoinpool" title="Instead of the common thread pool">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolExecutorServiceTest"/>
 </tab>
</tabs>

### 執行緒區域變數 {id="thread-local-variables"}

Lincheck 在同一個場景的多次呼叫中不會重設執行緒區域變數（thread-local variables，不同於它處理[頂層 `var` 屬性與 `companion object` 屬性](#controlled-sources-of-non-determinism)的方式）。這會導致同一個測試的多次執行之間產生不一致。

> 為相關問題投票並在 [GitHub](https://github.com/JetBrains/lincheck/issues/571) 上追蹤其進度。
>
{style="tip"}

範例：

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableTest,localCounter" }

由於計數器的值在各次場景呼叫中持續累積，此測試將失敗並顯示錯誤：

```text
| ---------------------------------------------------------------------------------------- |
|                   Main Thread                   |                Thread 1                |
| ---------------------------------------------------------------------------------------- |
| getLocalCounter(): AtomicInteger#1              |                                        |
| thread(block = Lambda#1): Thread#1              |                                        |
| switch (reason: waiting for Thread 1 to finish) |                                        |
|                                                 | run()                                  |
|                                                 |   counter ➜ AtomicInteger#1            |
|                                                 |   AtomicInteger#1.getAndIncrement(): 2 |
| Thread#1.join()                                 |                                        |
| counter.element ➜ AtomicInteger#1               |                                        |
| AtomicInteger#1.get(): 3                        |                                        |
| ---------------------------------------------------------------------------------------- |
```

#### 因應措施 {id="workaround-thread-local-variables"}

手動建立執行緒區域變數：將值儲存在以執行緒 ID 作為鍵的 `ConcurrentHashMap` 中：

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableWorkaroundTest" }

由於 `threadLocalCounters` 是一個[頂層 `var` 屬性](#controlled-sources-of-non-determinism)，Lincheck 會在每次呼叫之間重設它，進而避免數值累積的問題。

### 弱引用 {id="weak-references"}

Lincheck 無法控制記憶體回收何時會移除僅由弱引用（weak reference）參照的物件。對此類物件呼叫 `get()` 會產生非確定性的結果。儘管使用了弱引用，測試仍可能順利通過，但如果 Lincheck 遇到[同一個測試的不同執行之間存在不一致](#deterministic-exploration)，它將引發非確定性錯誤。

> 為相關問題投票並在 [GitHub](https://github.com/JetBrains/lincheck/issues/279) 上追蹤其進度。
>
{style="tip"}

### Time API 呼叫 {id="time-api-calls"}

Lincheck 透過一律傳回預定義的常數來模擬 `java.lang.System.nanoTime()` 和 `java.lang.System.currentTimeMillis()` 的呼叫，以[防止同一個測試的不同執行之間產生不一致](#deterministic-exploration)。

這種方法可能無法正確模擬逾時、經過時間比較、速率限制或依賴經過時間的其他邏輯。

> 為相關問題投票並在 [GitHub](https://github.com/JetBrains/lincheck/issues/390) 上追蹤其進度。
>
{style="tip"}

### I/O API 呼叫 {id="i-o-api-calls"}

Lincheck 不支援對 I/O API 的呼叫（包括檔案與通訊端操作），以[防止同一個測試的不同執行之間產生不一致](#deterministic-exploration)。

> 為相關問題投票並在 [GitHub](https://github.com/JetBrains/lincheck/issues/1027) 上追蹤其進度。
>
{style="tip"}

呼叫 I/O API 會導致 `java.lang.IllegalStateException`：

```kotlin
```
{ src="kotlinx-lincheck/FilesCreateTempFileTest.kt" include-symbol="FilesCreateTempFileTest" }

### 虛擬執行緒 {id="virtual-threads"}

對[虛擬執行緒](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)的支援尚未經過驗證且無法獲得保證。在支援經過驗證之前，對於需要模型檢查的場景，請考慮使用平台執行緒。

> 為相關問題投票並在 [GitHub](https://github.com/JetBrains/lincheck/issues/261) 上追蹤其進度。
>
{style="tip"}

## 相關內容 {id="see-also"}

* 使用模型檢查[測試任意並行程式碼](lincheck-testing-arbitrary-code.md)
* 使用模型檢查[測試並行資料結構](lincheck-how-to-test-data-structures.md)
* [設定 Lincheck 測試策略](lincheck-testing-strategies-options.md)
* [比較模型檢查與壓力測試](lincheck-testing-strategies.md)