[//]: # (title: 模型檢查 (Model checking))
[//]: # (description: 了解 Lincheck 中模型檢查的運作方式及其限制。)

若要使用模型檢查策略測試程式碼，Lincheck 會在共用記憶體存取點（`read` 與 `write`）或同步處理點（例如鎖定獲取與釋放、`park`/`unpark`、`wait`/`notify` 等）插入明確的執行緒切換指令。這種方法讓 Lincheck 能夠以受控的方式探索程式的執行排程，並找出導致不正確結果的排程。

使用模型檢查測試並行程式碼時，Lincheck 會確保對執行排程的探索具備：
* [確定性 (Deterministic)](#deterministic-exploration)：如果輸入資料沒有變更，模型檢查測試的每次呼叫都會傳回相同的結果。
* [有界性 (Bounded)](#bounded-exploration)：每次測試僅探索有限數量的執行排程。可能的執行排程數量會隨著程式規模呈指數級增長，若總是探索所有排程，將大幅增加測試時間。你可以透過變更 [`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation) 的值來調整上限。

與壓力測試相比，模型檢查讓 Lincheck 能夠收集執行追蹤，並保證失敗測試的錯誤重現性。若需更詳細的比較，請參閱[測試策略](lincheck-testing-strategies.md)一文中的表格。

## 確定性探索 {id="deterministic-exploration"}

Lincheck 中的模型檢查要求在給定相同輸入資料和執行排程的情況下，受測程式碼必須產生相同的結果。模型檢查中的確定性執行使 Lincheck 能夠收集執行追蹤，並保證失敗測試的錯誤重現性，這表示任何非確定性的程式碼都會阻礙模型檢查正常運作。

如果某次執行產生了非確定性的結果，Lincheck 會回報錯誤：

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

某些非確定性來源是由 Lincheck 控制的，而其他來源則受到使用限制，或是可能會導致非預期的測試失敗。

### 受控的非確定性來源 {id="controlled-sources-of-non-determinism"}

使用模型檢查策略執行測試時，Lincheck 會控制以下非確定性來源：

* **執行緒切換**：Lincheck 不依賴 JVM 進行執行緒切換，而是在共用記憶體存取點（`read` 與 `write`）或同步處理點（例如鎖定獲取與釋放、`park`/`unpark`、`wait`/`notify` 等）插入明確的執行緒切換指令。
* **亂數產生器**：Lincheck 會固定隨機種子。
* **識別雜湊碼 (Identity hash codes)**：Lincheck 會固定物件的[識別雜湊碼](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object)。
* **時間 API 呼叫**：Lincheck 會攔截時間 API 呼叫並[傳回確定性結果](#time-api-calls)。
* **頂層與 `companion object` 屬性**：Lincheck 會在模型檢查測試的各次呼叫之間重設頂層 `var` 屬性與 `companion object` 屬性（Kotlin 中相當於全域變數的概念）的值：

  ```kotlin
  @TestMethodOrder(MethodOrderer.OrderAnnotation::class)
  class VariableResetTest {
      companion object {
          private var atomicInt = AtomicInteger(0)
      }
  
      @Test
      @Order(1)
      fun modelCheckingTest() = Lincheck.runConcurrentTest {
          val t1 = thread { atomicInt.getAndIncrement() }
          val t2 = thread { atomicInt.getAndIncrement() }
  
          t1.join()
          t2.join()
  
          check(atomicInt.get() == 2)
      }
  
      @Test
      @Order(2)
      fun resetAfterModelCheckingTest() {
          // 驗證 `atomicInt` 在 `modelCheckingTest()` 之後已被重設為 0
          check(atomicInt.get() == 0)
      }
  
      @Test
      @Order(3)
      fun regularIncTest() {
          atomicInt.getAndIncrement()
          check(atomicInt.get() == 1)
      }
  
      @Test
      @Order(4)
      fun valuePersistsAfterRegularIncTest() {
          // 驗證 `atomicInt` 在 `regularIncTest()` 之後仍保持為 1
          check(atomicInt.get() == 1)
      }
  }
  ```

### 非受控的非確定性來源 {id="uncontrolled-sources-of-non-determinism"}

Lincheck 控制了[部分非確定性來源](#controlled-sources-of-non-determinism)，但並非全部。如果以 Lincheck 無法控制的方式使用非確定性程式碼，將導致你無法對這部分程式碼使用 Lincheck，或是需要採用因應措施。

每個非受控的非確定性來源都在專門的章節中有詳細說明：

* [執行緒區域變數 (Thread-local variables)](#thread-local-variables)
* [弱引用 (Weak references)](#weak-references)
* [I/O API 呼叫](#i-o-api-calls)

## 有界探索 {id="bounded-exploration"}

在測試並行程式碼時，Lincheck 會多次執行每個執行情境——在每次情境呼叫中探索程式的不同執行排程。由於可能的執行排程數量會隨著程式規模呈指數級增長，因此單一執行情境測試的[呼叫次數](lincheck-testing-strategies-options.md#scenario-generation)是有上限的，以減少測試時間。如果探索所有執行排程所需的呼叫次數超過了指定的上限，Lincheck 就會停止探索。

當 Lincheck 無法分析「所有」執行排程時，它會嘗試均勻地分析邏輯上不同的排程：
* Lincheck 首先會探索所有包含單一搶占式執行緒切換的排程，接著探索所有包含兩次切換的排程，依此類推。
* 在選擇下一個要探索的排程時，Lincheck 會優先考慮在全新位置發生執行緒切換的排程。

### 範例：包含一次執行緒切換的排程 {id="example-schedules-with-one-thread-switch"}

了解 Lincheck 如何在雙執行緒情境中建立包含單一搶占式執行緒切換的執行排程模型：

![Lincheck 為同一個雙執行緒情境所建立的四個執行排程圖表，執行緒之間僅有單一執行緒切換。](model-checking.svg){width=700}

由於 Lincheck 首先建立在第一個執行緒中進行切換的排程模型，因此下一個建立模型的排程更有可能在第二個執行緒中進行切換。此過程會持續進行，直到 Lincheck 達到探索排程上限或耗盡所有可能的排程為止。

## 已知限制與因應措施 {id="known-limitations-and-workarounds"}

模型檢查策略具有以下已知限制。

### 寬鬆的 Java 記憶體模型 (Relaxed Java memory model) {id="relaxed-java-memory-model"}

模型檢查需要 Lincheck 假定執行過程採用[循序一致記憶體模型 (Sequentially consistent memory model)](https://en.wikipedia.org/wiki/Sequential_consistency)。

Java 中使用的[寬鬆記憶體模型](https://en.wikipedia.org/wiki/Java_memory_model)可能會引入與指令重排、快取記憶體行為及其他類似影響相關的錯誤。使用模型檢查時，Lincheck 無法模擬這些影響，也無法捕捉與之相關的錯誤。

> 歡迎在 [GitHub](https://github.com/JetBrains/lincheck/issues/370) 上為相關 issue 投票並追蹤其進度。
>
{style="tip"}

大多數並行錯誤即使在循序一致記憶體模型的假定下也能被發現。然而，Lincheck 可能會遺漏一些由底層影響引起的錯誤。例如，遺漏 `@Volatile` 修飾詞可能會因儲存緩衝區 (Store buffer) 或編譯器重排而產生錯誤，而 Lincheck 的模型檢查器無法捕捉此類錯誤：

```kotlin
class RelaxedMemoryModelTest {
    var x = 0 // 非 @Volatile
    var y = 0 // 非 @Volatile

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        thread {
            x = 1
            y = 1
        }
        thread {
            if (y == 1 && x == 0) {
                // 由於儲存緩衝區和編譯器重排，
                // 此區塊中的程式碼可能會在真實硬體上執行。
                // Lincheck 無法透過模型檢查模擬此行為。
                error("Unreachable under sequential consistency")
            }
        }
    }
}
```

#### 因應措施 {id="workaround-relaxed-java-memory-model"}

如果你希望在不假定循序一致記憶體模型的情況下測試並行程式碼，Lincheck 針對並行資料結構提供了[壓力測試策略](lincheck-testing-strategies.md#stress-testing)。

### 在情境之外建立的執行緒 {id="threads-created-outside-the-scenario"}

Lincheck 只能追蹤在並行情境內部建立的執行緒。它可能會遺漏在外部建立的執行緒中發生的錯誤，例如搭配[協同程式使用預設分派器 (Default dispatcher)](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)，或是搭配 Java 的 [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) 使用共用執行緒池時。

> 歡迎在 [GitHub](https://github.com/JetBrains/lincheck/issues/388) 上為相關 issue 投票並追蹤其進度。
>
{style="tip"}

#### 因應措施 {id="workaround-externally-created-threads"}

使用固定執行緒池：

* 作為本機協同程式分派器
* 取代 `ForkJoinPool` 所使用的共用執行緒池

這可確保 Lincheck 能夠追蹤並行情境中執行緒的生命週期與活動：

<tabs>
 <tab id="coroutines" title="作為本機協同程式分派器">
     <code-block lang="kotlin" code="class FixedThreadPoolDispatcherTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val dispatcher = Executors.newFixedThreadPool(nThreads).asCoroutineDispatcher()&#10;        dispatcher.use {&#10;            runBlocking(dispatcher) {&#10;                val counter = AtomicInteger(0)&#10;                val coro = launch {&#10;                    while (isActive) { counter.getAndIncrement() }&#10;                }&#10;                coro.cancel()&#10;                coro.join()&#10;            }&#10;        }&#10;    }&#10;}"/>
 </tab>
 <tab id="forkjoinpool" title="取代共用執行緒池">
     <code-block lang="kotlin" code="class FixedThreadPoolExecutorServiceTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val executorService = Executors.newFixedThreadPool(nThreads)&#10;        try {&#10;            val counter = AtomicInteger(0)&#10;            val task = Runnable { counter.getAndIncrement() }&#10;            val future1 = executorService.submit(task)&#10;            val future2 = executorService.submit(task)&#10;            future1.get()&#10;            future2.get()&#10;        } finally {&#10;            executorService.shutdown()&#10;        }&#10;    }&#10;}"/>
 </tab>
</tabs>

### 執行緒區域變數 (Thread-local variables) {id="thread-local-variables"}

在同一個情境的多次呼叫中，Lincheck 不會重設執行緒區域變數（與它對[頂層 `var` 屬性與 `companion object` 屬性](#controlled-sources-of-non-determinism)的處理不同）。這會導致同一個測試的各次執行之間出現不一致的情況。

> 歡迎在 [GitHub](https://github.com/JetBrains/lincheck/issues/571) 上為相關 issue 投票並追蹤其進度。
>
{style="tip"}

範例：

```kotlin
class ThreadLocalVariableTest {
    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = localCounter.get()
}

// 使用 ThreadLocal 建立變數會導致測試失敗
private val localCounter: ThreadLocal<AtomicInteger> = ThreadLocal.withInitial {
    AtomicInteger(0)
}
```

此測試會因計數器的值在情境呼叫之間不斷累積而失敗並報錯：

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

手動建立執行緒區域變數，將值儲存在以執行緒 ID 為鍵的 `ConcurrentHashMap` 中：

```kotlin
class ThreadLocalVariableWorkaroundTest {
    var threadLocalCounters = ConcurrentHashMap<Long, AtomicInteger>()

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = threadLocalCounters.computeIfAbsent(Thread.currentThread().id) {
        AtomicInteger(0)
    }
}
```

由於 `threadLocalCounters` 屬於[頂層 `var` 屬性](#controlled-sources-of-non-determinism)，Lincheck 會在呼叫之間將其重設，從而避免累加問題。

### 弱引用 (Weak references) {id="weak-references"}

Lincheck 無法控制垃圾收集何時回收僅由弱引用參照的物件。對此類物件呼叫 `get()` 會產生非確定性的結果。儘管使用了弱引用，測試仍可能順利通過，但如果 Lincheck 遇到[同一個測試的各次執行之間不一致](#deterministic-exploration)，就會引發非確定性錯誤。

> 歡迎在 [GitHub](https://github.com/JetBrains/lincheck/issues/279) 上為相關 issue 投票並追蹤其進度。
>
{style="tip"}

### 時間 API 呼叫 {id="time-api-calls"}

Lincheck 透過始終傳回預定義常數來模擬 `java.lang.System.nanoTime()` 和 `java.lang.System.currentTimeMillis()` 的呼叫，以[防止同一個測試的各次執行之間產生不一致](#deterministic-exploration)。

這種方法可能無法正確模擬逾時、經過時間比較、速率限制或依賴經過時間的其他邏輯。

> 歡迎在 [GitHub](https://github.com/JetBrains/lincheck/issues/390) 上為相關 issue 投票並追蹤其進度。
>
{style="tip"}

### I/O API 呼叫 {id="i-o-api-calls"}

Lincheck 不支援對 I/O API 的呼叫（包含對檔案和通訊端 Socket 的操作），以[防止同一個測試的各次執行之間產生不一致](#deterministic-exploration)。

> 歡迎在 [GitHub](https://github.com/JetBrains/lincheck/issues/1027) 上為相關 issue 投票並追蹤其進度。
>
{style="tip"}

呼叫 I/O API 會導致 `java.lang.IllegalStateException`：

```kotlin
class FilesCreateTempFileTest {
    @Operation
    fun operation(): List<String> = List(10) {
        val tempFile = Files.createTempFile("test-prefix", ".txt")
        require(Files.exists(tempFile)) { "File was not created: $tempFile" }
        tempFile.toString()
    }

    // 測試失敗並顯示以下錯誤訊息：
    // "java.lang.IllegalStateException: File operations are not supported in Lincheck"
    @Test
    fun modelChecking() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
}
```

### 虛擬執行緒 (Virtual threads) {id="virtual-threads"}

對[虛擬執行緒](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)的支援尚未經過驗證，且不予保證。在支援經過驗證之前，對於需要模型檢查的情境，請考慮使用平台執行緒。

> 歡迎在 [GitHub](https://github.com/JetBrains/lincheck/issues/261) 上為相關 issue 投票並追蹤其進度。
>
{style="tip"}

## 相關內容 {id="see-also"}

* 使用模型檢查[測試任意並行程式碼](lincheck-testing-arbitrary-code.md)
* 使用模型檢查[測試並行資料結構](lincheck-how-to-test-data-structures.md)
* [設定 Lincheck 測試策略](lincheck-testing-strategies-options.md)
* [比較模型檢查與壓力測試](lincheck-testing-strategies.md)