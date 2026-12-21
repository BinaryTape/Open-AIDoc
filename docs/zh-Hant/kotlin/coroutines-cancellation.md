<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 取消與逾時)

取消操作可讓你在協同程式完成之前請求停止它。
它可以停止不再需要的工作，例如當協同程式仍在執行時，使用者關閉了視窗或在使用者介面中導覽至其他頁面。

你可以使用取消來提早釋放資源，並防止協同程式存取已處置的物件。
你也可以用它來停止執行重複工作的長時間執行協同程式，例如：

* 傳送活動訊號（Heartbeats）。
* 執行排程任務。
* 更新狀態以反映最新讀數，例如在時鐘 UI 中。

取消是透過 [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 控制代碼運作的，它代表協同程式的生命週期及其父子關係。
`Job` 允許你檢查協同程式是否處於作用中狀態，並允許你依照[結構化並行](coroutines-basics.md#coroutine-scope-and-structured-concurrency)的定義，將其連同其子協同程式一起取消。

## 取消協同程式 {id="cancel-coroutines"}

當協同程式的 `Job` 控制代碼上呼叫了 [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 函式時，該協同程式就會被取消。
諸如 [`.launch()`](coroutines-basics.md#coroutinescope-launch) 等[協同程式建構器函式](coroutines-basics.md#coroutine-builder-functions)會傳回一個 `Job`。[`.async()`](coroutines-basics.md#coroutinescope-async)
函式則會傳回一個 [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/)，它
實作了 `Job` 並支援相同的取消行為。

你可以手動呼叫 `cancel()` 函式，或者在父協同程式被取消時透過取消傳播自動呼叫。

當協同程式被取消時，它會在下一次檢查取消狀態時拋出 [`CancellationException`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-cancellation-exception/)。
`kotlinx.coroutines` 程式庫中的暫停函式（例如 `delay()` 函式）在暫停時都會檢查取消狀態。

你可以使用 [`awaitCancellation()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-cancellation.html) 函式來暫停協同程式，直到它被取消為止。
這等同於呼叫 `delay(Duration.INFINITE)`。

> 有關協同程式如何以及何時檢查取消狀態的詳細資訊，請參閱[暫停點與取消](#suspension-points-and-cancellation)。
>
{style="tip"}

以下是手動取消協同程式的範例：

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    // 用作協同程式已開始執行的訊號
    val childStarted = CompletableDeferred<Unit>()
    
    val childJob: Job = launch {
        println("The coroutine has started")

        // 完成 CompletableDeferred，
        // 發出協同程式已開始執行的訊號
        childStarted.complete(Unit)
        try {
            // 無限期暫停
            // 除非協同程式被取消，否則此呼叫永遠不會返回
            awaitCancellation()
        } catch (e: CancellationException) {
            println("The coroutine was canceled: $e")
          
            // 請務必重新拋出取消例外！
            throw e
        }
        println("This line will never be executed")
    }
  
    // 在取消協同程式之前等待其啟動
    childStarted.await()

    // 取消協同程式，
    // 因此 awaitCancellation() 會拋出 CancellationException
    childJob.cancel()
}
// 協同程式建構器（例如 withContext() 或 coroutineScope()）
// 會等待所有子協同程式完成，
// 即使子協同程式已被取消
println("All coroutines have completed")
//sampleEnd
}
```
{kotlin-runnable="true" id="manual-cancellation-example"}

在此範例中，[`CompletableDeferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-completable-deferred/) 被用作協同程式已開始執行的訊號。
協同程式在開始執行時呼叫 `complete()`，而 `await()` 僅在該 `CompletableDeferred` 完成後才會返回。
要取消協同程式，你其實不需要此檢查。
這裡包含它是為了確保協同程式在被取消之前已經啟動並印出其訊息，使範例具備可重現性。

因為 `Deferred` 實作了 `Job`，所以取消由 `async()` 協同程式建構器函式建立的協同程式也是以相同方式運作：

```kotlin
val deferred = async { /* ... */ }
deferred.cancel()
```

> 捕捉 `CancellationException` 可能會中斷取消傳播。
> 如果你必須捕捉它，請重新拋出它，以使取消操作能夠正確地在協同程式階層結構中傳播。
>
> 如需詳細資訊，請參閱[協同程式例外處理](exception-handling.md#cancellation-and-exceptions)。
>
{style="warning"}

### 取消傳播 {id="cancellation-propagation"}

[結構化並行](coroutines-basics.md#coroutine-scope-and-structured-concurrency)確保取消某個協同程式也會取消其所有子協同程式。
這可以防止子協同程式在其父協同程式被取消後繼續執行工作。

這是一個範例：

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
    withContext(Dispatchers.Default) {
//sampleStart
// 用作子協同程式已啟動的訊號
val childrenLaunched = CompletableDeferred<Unit>()

// 啟動兩個子協同程式
val parentJob = launch {
    launch {
        println("Child coroutine 1 has started running")
        try {
            awaitCancellation()
        } finally {
            println("Child coroutine 1 has been canceled")
        }
    }
    launch {
        println("Child coroutine 2 has started running")
        try {
            awaitCancellation()
        } finally {
            println("Child coroutine 2 has been canceled")
        }
    }
    // 完成 CompletableDeferred，
    // 發出子協同程式已啟動的訊號
    childrenLaunched.complete(Unit)
}
// 等待父協同程式發出已啟動所有子協同程式的訊號
childrenLaunched.await()

// 取消父協同程式，這將取消其所有子協同程式
parentJob.cancel()
//sampleEnd
    }
}
```
{kotlin-runnable="true" id="cancellation-propagation-example"}

在此範例中，每個子協同程式都使用一個 [`finally` 區塊](exceptions.md#the-finally-block)，因此其中的程式碼會在協同程式被取消時執行。
在此處，`CompletableDeferred` 用來示意子協同程式在被取消前已經啟動，但這並不保證它們已開始執行。
如果它們先被取消，則不會印出任何內容。

## 讓協同程式對取消作出回應 {id="cancellation-is-cooperative"}

在 Kotlin 中，協同程式的取消是*協作式的*（cooperative）。
協同程式只有在透過[暫停](#suspension-points-and-cancellation)或[明確檢查取消狀態](#check-for-cancellation-explicitly)進行協作時，才會對取消作出回應。

在本節中，你將學習如何藉由新增[暫停點](#suspension-points-and-cancellation)（例如呼叫 [yield()](#the-yield-suspending-function) 函式），使協同程式能夠對取消作出回應。

### 暫停點與取消 {id="suspension-points-and-cancellation"}

當協同程式被取消時，它會繼續執行，直到達到程式碼中可能會暫停的位置，這也稱為*暫停點*（suspension point）。
如果協同程式在該處暫停，暫停函式將會檢查它是否已被取消。
如果已被取消，該協同程式就會停止並拋出 `CancellationException`。

對 `suspend` 函式的呼叫就是一個暫停點，但它並不一定總是會暫停。
例如，在等待 `Deferred` 的結果時，協同程式僅在該 `Deferred` 尚未完成時才會暫停。

以下是使用常見暫停函式進行暫停的範例，使協同程式能夠在被取消時進行檢查並停止：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.channels.Channel
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    val childJobs = listOf(
        launch {
            // 暫停直到被取消
            awaitCancellation()
        },
        launch {
            // 暫停直到被取消
            delay(Duration.INFINITE)
        },
        launch {
            val channel = Channel<Int>()
            // 在等待從未傳送的值時暫停
            channel.receive()
        },
        launch {
            val deferred = CompletableDeferred<Int>()
            // 在等待從未完成的值時暫停
            deferred.await()
        },
        launch {
            val mutex = Mutex(locked = true)
            // 在等待無限期保持鎖定狀態的互斥鎖時暫停
            mutex.lock()
        }
    )
    
    // 給予子協同程式啟動和暫停的時間
    delay(100.milliseconds)
    
    // 取消所有子協同程式
    childJobs.forEach { it.cancel() }
}
println("All child jobs completed!")
//sampleEnd
}
```
{kotlin-runnable="true" id="suspension-points-example"}

> `kotlinx.coroutines` 程式庫中的所有暫停函式都能與取消協作，因為它們在內部使用了 [`suspendCancellableCoroutine()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/suspend-cancellable-coroutine.html)，它會在協同程式暫停時檢查取消狀態。
> 相較之下，使用 [`suspendCoroutine()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/suspend-coroutine.html) 的自訂暫停函式則不會對取消作出回應。
>
{style="tip"}

### `yield()` 暫停函式 {id="the-yield-suspending-function"}

如果協同程式沒有暫停，其他協同程式就無法在同一個執行緒上執行，直到該協同程式完成為止。
因此，不暫停的協同程式將在該執行緒上循序執行。
如果協同程式長時間不暫停，那麼當它被取消時也不會停止。

在 CPU 密集型運算以及其他長時間執行而不暫停的程式碼中，請定期呼叫 [`yield()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/yield.html) 函式。
此函式會釋放當前執行緒，讓其他協同程式有機會在其上執行。
它還能確保協同程式定期檢查取消狀態。如果協同程式已被取消，`yield()` 函式將會拋出 `CancellationException`。

![未檢查、使用 ensureActive() 或 isActive 以及使用 yield() 的協同程式取消處理比較](yield-and-cancellation.svg)

這是一個範例：

```kotlin
import kotlinx.coroutines.*

fun main() {
//sampleStart
// runBlocking 使用當前執行緒來執行所有協同程式
runBlocking {
    val coroutineCount = 5
    repeat(coroutineCount) { coroutineIndex ->
        launch {
            val id = coroutineIndex + 1
            repeat(5) { iterationIndex ->
                val iteration = iterationIndex + 1
                // 暫時暫停以讓其他協同程式有機會執行
                // 沒有這個呼叫，協同程式將會循序執行
                yield()
                // 印出協同程式索引與反覆運算索引
                println("$id * $iteration = ${id * iteration}")
            }
        }
    }
}
//sampleEnd
}
```
{kotlin-runnable="true" id="yield-example"}

在此範例中，每個協同程式都使用 `yield()`，以允許其他協同程式在各次反覆運算之間執行。

### 明確檢查取消狀態 {id="check-for-cancellation-explicitly"}

你可以明確檢查取消狀態，這使長時間執行的程式碼無需暫停即可對取消作出回應。
不暫停的長時間執行協同程式可能會阻止同一執行緒上的其他協同程式執行，直到它完成。
除非這種行為對於你的使用案例是有意為之的，否則請改用 [`yield()`](#the-yield-suspending-function) 函式。

根據所使用的 API，此檢查會傳回布林值或拋出例外：

* 當協同程式被取消時，[`isActive`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/is-active.html) 屬性會傳回 `false`。
* 當協同程式被取消時，[`ensureActive()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/ensure-active.html) 函式會拋出 `CancellationException`。

### 當協同程式被取消時中斷阻塞程式碼 {id="interrupt-blocking-code-when-coroutines-are-canceled"}

在 JVM 上，某些阻塞函式（例如 `Thread.sleep()` 或 `BlockingQueue.take()`）可能會阻塞當前執行緒。
這些阻塞函式可以被插斷（interrupt），從而提早停止它們。
但是，當你從協同程式中呼叫它們時，取消操作並不會插斷該執行緒。

若要在取消協同程式時插斷執行緒，請將阻塞程式碼包裝在 [`runInterruptible()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-interruptible.html) 函式中：

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    val childStarted = CompletableDeferred<Unit>()
    val childJob = launch {
        try {
            // 取消操作會觸發執行緒插斷
            runInterruptible {
                childStarted.complete(Unit)
                try {
                    // 阻塞當前執行緒非常長的時間
                    Thread.sleep(Long.MAX_VALUE)
                } catch (e: InterruptedException) {
                    println("Thread interrupted (Java): $e")
                    throw e
                }
            }
        } catch (e: CancellationException) {
            println("Coroutine canceled (Kotlin): $e")
            throw e
        }
    }
    childStarted.await()

    // 取消協同程式並插斷執行 Thread.sleep() 的執行緒
    childJob.cancel()
}
//sampleEnd
}
```
{kotlin-runnable="true" id="interrupt-cancellation-example"}

## 在取消協同程式時安全處理數值 {id="handle-values-safely-when-canceling-coroutines"}

當暫停的協同程式被取消時，它會以 `CancellationException` 恢復執行，而不是傳回任何數值，即使這些數值已經可用也是如此。
這種行為稱為*即時取消*（prompt cancellation）。
它可以防止你的程式碼在已取消的協同程式作用域中繼續執行，例如更新已經關閉的畫面。

這是一個範例：

```kotlin
// 定義使用 UI 執行緒的協同程式作用域
class ScreenWithButtons(private val scope: CoroutineScope) {
    fun loadAndUpdateButtons(filename: String) {
        scope.launch {
            // withContext() 會在進入區塊之前
            // 以及區塊返回之後檢查取消狀態
            val buttonNames = withContext(Dispatchers.IO) {
                // 這是一個不對取消作出回應的阻塞呼叫
                readLines(filename)
            }
            
            // 呼叫 updateUi() 是安全的
            // 因為如果協同程式被取消，withContext() 就不會返回，
            // 並且在 UI 執行緒上執行的任何程式碼都不會在此呼叫之前處置按鈕
            updateUi(buttonNames)
        }
    }

    // 僅從 UI 執行緒呼叫此函式，因為它會存取按鈕
    // 如果在按鈕處置後呼叫，則會拋出例外
    private fun updateUi(buttonNames: List<String>) {
        // 用指定名稱更新按鈕的占位程式碼
    }

    // 僅從 UI 執行緒呼叫此函式
    fun leaveScreen() {
        // 離開畫面時取消作用域
        // 你將無法再更新 UI
        scope.cancel()
    }
}

// UI 控制器程式碼
setHandler(Event.ScreenClosed) {
    // 在 UI 執行緒上執行
    screenWithButtons.leaveScreen()
    buttons.dispose()
}
```

在此範例中，`withContext(Dispatchers.IO)` 與取消協作，並在 `leaveScreen()` 函式於 `withContext(Dispatchers.IO)` 傳回按鈕名稱之前取消協同程式時，防止 `updateUi()` 執行。

雖然即時取消可防止使用不再有效的值，但它也可能會在某個重要數值仍在使用時停止程式碼執行，從而可能導致遺失該數值。
當協同程式接收到一個值（例如 `AutoCloseable` 資源），但在到達關閉它的程式碼部分之前被取消時，就可能發生這種情況。
為了防止這種情況發生，請將清理邏輯保留在即使接收該值的協同程式被取消也能保證執行的位置。

這是一個範例：

```kotlin
import java.nio.file.*
import java.nio.charset.*
import kotlinx.coroutines.*
import java.io.*

// 使用在 UI 執行緒上執行其協同程式的作用域
class ScreenWithFileContents(private val scope: CoroutineScope) {
    fun displayFile(path: Path) {
        scope.launch {
            // 將 reader 儲存在變數中，以便 finally 區塊可以關閉它
            var reader: BufferedReader? = null
            
            try {
                withContext(Dispatchers.IO) {
                    reader = Files.newBufferedReader(
                        path, Charset.forName("US-ASCII")
                    )
                }
                // 在 withContext() 完成後使用儲存的 reader
                updateUi(reader!!)
            } finally {
                // 即使協同程式被取消，也確保 reader 被關閉
                reader?.close()
            }
        }
    }

    private suspend fun updateUi(reader: BufferedReader) {
        // 顯示檔案內容
        while (true) {
            val line = withContext(Dispatchers.IO) {
                reader.readLine()
            }
            if (line == null)
                break
            addOneLineToUi(line)
        }
    }

    private fun addOneLineToUi(line: String) {
        // 向 UI 新增一行的占位程式碼
    }

    // 僅可從 UI 執行緒呼叫
    fun leaveScreen() {
        // 取消作用域並防止其協同程式更新 UI
        scope.cancel()
    }
}
```

在此範例中，將 `BufferedReader` 儲存在變數中並在 `finally` 區塊中關閉它，可確保即使協同程式被取消也能釋放該資源。

### 執行不可取消的區塊 {id="run-non-cancelable-blocks"}

你可以使用 [`nonCancellable`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/non-cancellable.html) 函式來防止取消操作影響協同程式的某些部分。

當你需要確保某些操作（例如使用暫停的 `close()` 函式關閉資源）即使在完成前協同程式被取消也能順利完成時，`nonCancellable` 非常有用。

這是一個範例：

```kotlin
import kotlinx.coroutines.*
import kotlin.time.Duration.Companion.milliseconds

//sampleStart
val serviceStarted = CompletableDeferred<Unit>()

fun startService() {
    println("Starting the service...")
    serviceStarted.complete(Unit)
}

suspend fun shutdownServiceAndWait() {
    println("Shutting down...")
    delay(100.milliseconds)
    println("Successfully shut down!")
}

suspend fun main() {
    withContext(Dispatchers.Default) {
        val childJob = launch {
            startService()
            try {
                awaitCancellation()
            } finally {
                nonCancellable {
                    // 如果沒有 nonCancellable，
                    // 由於協同程式已被取消，此函式將無法完成
                    shutdownServiceAndWait()
                }
            }
        }
        serviceStarted.await()
        childJob.cancel()
    }
    println("Exiting the program")
}
//sampleEnd
```
{kotlin-runnable="true" id="noncancellable-blocks-example"}

## 逾時 {id="timeout"}

逾時機制可讓你在指定時間過後自動取消協同程式。
你可以用它來停止耗時過長的操作。

例如，如果從伺服器下載圖片的請求逾時，你可以重試或備援至本機快取。

若要指定逾時，請使用帶有 `Duration` 的 [`withTimeoutOrNull()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-timeout-or-null.html) 函式：

```kotlin
import kotlinx.coroutines.*
import kotlin.time.Duration.Companion.milliseconds

//sampleStart
suspend fun slowOperation(): String {
    try {
        delay(300.milliseconds)
        return "A"
    } catch (e: CancellationException) {
        println("The slow operation has been canceled: $e")
        throw e
    }
}

suspend fun fastOperation(): String {
    try {
        delay(15.milliseconds)
        return "B"
    } catch (e: CancellationException) {
        println("The fast operation has been canceled: $e")
        throw e
    }
}

suspend fun main() {
    withContext(Dispatchers.Default) {
        val slow = withTimeoutOrNull(100.milliseconds) {
            slowOperation()
        }
        println("The slow operation finished with $slow")
        val fast = withTimeoutOrNull(100.milliseconds) {
            fastOperation()
        }
        println("The fast operation finished with $fast")
    }
}
//sampleEnd
```
{kotlin-runnable="true" id="timeout-example"}

如果逾時超過指定的 `Duration`，`withTimeoutOrNull()` 將傳回 `null`。