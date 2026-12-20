<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 取消与超时)

取消允许你在协程完成之前请求停止它。
它可以停止不再需要的工作，例如当协程仍在运行时用户关闭了窗口或在用户界面中导航离开。

你可以使用取消来提前释放资源，并阻止协程访问已被释放的对象。
你还可以用它来停止执行重复性工作的长时间运行的协程，例如：

* 发送心跳。
* 运行定时任务。
* 更新状态以反映最新读数，例如在时钟 UI 中。

取消通过 [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 句柄起作用，它代表协程的生命周期及其父子关系。
`Job` 允许你检查协程是否处于活动状态，并允许你按照[结构化并发](coroutines-basics.md#coroutine-scope-and-structured-concurrency)的定义将其连同其子协程一起取消。

## 取消协程 {id="cancel-coroutines"}

当在其 `Job` 句柄上调用 [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 函数时，协程将被取消。
诸如 [`.launch()`](coroutines-basics.md#coroutinescope-launch) 等[协程构建器函数](coroutines-basics.md#coroutine-builder-functions)会返回一个 `Job`。[`.async()`](coroutines-basics.md#coroutinescope-async) 函数返回一个 [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/)，它实现了 `Job` 并支持相同的取消行为。

你可以手动调用 `cancel()` 函数，或者当父协程被取消时，也可以通过取消传播自动调用该函数。

当协程被取消时，它会在下一次检查取消状态时抛出 [`CancellationException`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-cancellation-exception/)。
`kotlinx.coroutines` 库中的挂起函数（如 `delay()` 函数）会在挂起时检查取消状态。

你可以使用 [`awaitCancellation()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-cancellation.html) 函数将协程挂起，直到它被取消。
这等同于调用 `delay(Duration.INFINITE)`。

> 要详细了解协程如何以及何时检查取消状态，请参阅[挂起点与取消](#suspension-points-and-cancellation)。
>
{style="tip"}

以下是一个如何手动取消协程的示例：

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    // 用作协程已开始运行的信号
    val childStarted = CompletableDeferred<Unit>()
    
    val childJob: Job = launch {
        println("The coroutine has started")

        // 完成 CompletableDeferred，
        // 发出协程已开始运行的信号
        childStarted.complete(Unit)
        try {
            // 无限期挂起
            // 除非协程被取消，否则此调用永远不会返回
            awaitCancellation()
        } catch (e: CancellationException) {
            println("The coroutine was canceled: $e")
          
            // 务必重新抛出取消异常！
            throw e
        }
        println("This line will never be executed")
    }
  
    // 在取消协程之前等待其启动
    childStarted.await()

    // 取消协程，
    // 从而使 awaitCancellation() 抛出 CancellationException
    childJob.cancel()
}
// 协程构建器（如 withContext() 或 coroutineScope()）
// 会等待所有子协程完成，
// 即使子协程已被取消也是如此
println("All coroutines have completed")
//sampleEnd
}
```
{kotlin-runnable="true" id="manual-cancellation-example"}

在此示例中，[`CompletableDeferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-completable-deferred/) 被用作协程已开始运行的信号。
协程在开始执行时调用 `complete()`，而 `await()` 只有在该 `CompletableDeferred` 完成后才会返回。
取消协程并不需要此检查。
这里包含它是为了确保协程在被取消之前启动并打印其消息，从而使示例具有可复现性。

由于 `Deferred` 实现了 `Job`，取消对于由 `async()` 协程构建器函数创建的协程具有相同的工作方式：

```kotlin
val deferred = async { /* ... */ }
deferred.cancel()
```

> 捕获 `CancellationException` 可能会破坏取消传播。
> 如果必须捕获它，请将其重新抛出，以便取消能够正确地在协程层次结构中传播。
>
> 要了解更多信息，请参阅[协程异常处理](exception-handling.md#cancellation-and-exceptions)。
>
{style="warning"}

### 取消传播 {id="cancellation-propagation"}

[结构化并发](coroutines-basics.md#coroutine-scope-and-structured-concurrency)可确保取消某个协程的同时也会取消其所有子协程。
这可以防止子协程在其父协程被取消后继续工作。

示例如下：

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
    withContext(Dispatchers.Default) {
//sampleStart
// 用作子协程已启动的信号
val childrenLaunched = CompletableDeferred<Unit>()

// 启动两个子协程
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
    // 发出子协程已启动的信号
    childrenLaunched.complete(Unit)
}
// 等待父协程发出它已启动所有子协程的信号
childrenLaunched.await()

// 取消父协程，这会取消其所有子协程
parentJob.cancel()
//sampleEnd
    }
}
```
{kotlin-runnable="true" id="cancellation-propagation-example"}

在此示例中，每个子协程都使用了 [`finally` 块](exceptions.md#the-finally-block)，因此当协程被取消时，其中的代码就会运行。
在这里，`CompletableDeferred` 发出子协程在被取消之前已启动的信号，但这并不保证它们已开始运行。
如果它们先被取消，则不会打印任何内容。

## 使协程响应取消 {id="cancellation-is-cooperative"}

在 Kotlin 中，协程取消是*协作式的*。
协程仅在通过[挂起](#suspension-points-and-cancellation)或[显式检查取消](#check-for-cancellation-explicitly)进行协作时，才会响应取消。

在本节中，你可以了解添加[挂起点](#suspension-points-and-cancellation)（例如调用 [yield()](#the-yield-suspending-function) 函数）如何让协程响应取消。

### 挂起点与取消 {id="suspension-points-and-cancellation"}

当协程被取消时，它会继续运行，直到到达代码中可能发生挂起的位置，这也被称为*挂起点*。
如果协程在该处挂起，挂起函数就会检查它是否已被取消。
如果已被取消，协程将停止并抛出 `CancellationException`。

对 `suspend` 函数的调用是一个挂起点，但它并不总是会挂起。
例如，在等待 `Deferred` 结果时，仅当该 `Deferred` 尚未完成时协程才会挂起。

以下是一个使用常见挂起函数的示例，这些函数会发生挂起，从而使协程能够在被取消时进行检查并停止：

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
            // 挂起直到被取消
            awaitCancellation()
        },
        launch {
            // 挂起直到被取消
            delay(Duration.INFINITE)
        },
        launch {
            val channel = Channel<Int>()
            // 在等待永远不会发送的值时挂起
            channel.receive()
        },
        launch {
            val deferred = CompletableDeferred<Int>()
            // 在等待永远不会完成的值时挂起
            deferred.await()
        },
        launch {
            val mutex = Mutex(locked = true)
            // 在等待无限期保持锁定状态的互斥锁时挂起
            mutex.lock()
        }
    )
    
    // 给子协程留出启动和挂起的时间
    delay(100.milliseconds)
    
    // 取消所有子协程
    childJobs.forEach { it.cancel() }
}
println("All child jobs completed!")
//sampleEnd
}
```
{kotlin-runnable="true" id="suspension-points-example"}

> `kotlinx.coroutines` 库中的所有挂起函数都会与取消配合，因为它们在内部使用了 [`suspendCancellableCoroutine()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/suspend-cancellable-coroutine.html)，该函数会在协程挂起时检查取消状态。
> 相比之下，使用 [`suspendCoroutine()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/suspend-coroutine.html) 的自定义挂起函数不会响应取消。
>
{style="tip"}

### `yield()` 挂起函数 {id="the-yield-suspending-function"}

如果协程没有挂起，则在它完成之前，其他协程无法在同一线程上运行。
因此，不挂起的协程在该线程上会按顺序运行。
如果协程长时间不挂起，那么在被取消时它也不会停止。

在 CPU 密集型计算和其他长时间运行而不挂起的代码中，请定期调用 [`yield()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/yield.html) 函数。
该函数会释放当前线程，让其他协程有机会在上面运行。
它还能确保协程定期检查取消状态。如果协程已被取消，`yield()` 函数会抛出 `CancellationException`。

![不进行检查、使用 ensureActive() 或 isActive，以及使用 yield() 的协程取消处理对比](yield-and-cancellation.svg)

示例如下：

```kotlin
import kotlinx.coroutines.*

fun main() {
//sampleStart
// runBlocking 使用当前线程运行所有协程
runBlocking {
    val coroutineCount = 5
    repeat(coroutineCount) { coroutineIndex ->
        launch {
            val id = coroutineIndex + 1
            repeat(5) { iterationIndex ->
                val iteration = iterationIndex + 1
                // 临时挂起以使其他协程有机会运行
                // 如果没有此调用，各协程将按顺序运行
                yield()
                // 打印协程索引与迭代索引
                println("$id * $iteration = ${id * iteration}")
            }
        }
    }
}
//sampleEnd
}
```
{kotlin-runnable="true" id="yield-example"}

在此示例中，每个协程都使用 `yield()` 以便在迭代之间让其他协程运行。

### 显式检查取消 {id="check-for-cancellation-explicitly"}

你可以显式检查取消，这可以让长时间运行的代码在不挂起的情况下响应取消。
不挂起的长时间运行的协程会阻止同一线程上的其他协程运行，直到它完成。
除非这种行为对于你的用例而言是有意为之，否则请改用 [`yield()`](#the-yield-suspending-function) 函数。

根据所使用的 API，检查操作要么返回布尔值，要么抛出异常：

* 当协程被取消时，[`isActive`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/is-active.html) 属性返回 `false`。
* 当协程被取消时，[`ensureActive()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/ensure-active.html) 函数抛出 `CancellationException`。

### 在协程被取消时中断阻塞代码 {id="interrupt-blocking-code-when-coroutines-are-canceled"}

在 JVM 上，某些阻塞函数（例如 `Thread.sleep()` 或 `BlockingQueue.take()`）可能会阻塞当前线程。
这些阻塞函数可以被中断，从而提前停止它们。
然而，当你从协程中调用它们时，取消协程并不会中断线程。

要在取消协程时中断线程，请将阻塞代码包裹在 [`runInterruptible()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-interruptible.html) 函数中：

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    val childStarted = CompletableDeferred<Unit>()
    val childJob = launch {
        try {
            // 取消会触发线程中断
            runInterruptible {
                childStarted.complete(Unit)
                try {
                    // 长时间阻塞当前线程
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

    // 取消协程并中断执行 Thread.sleep() 的线程
    childJob.cancel()
}
//sampleEnd
}
```
{kotlin-runnable="true" id="interrupt-cancellation-example"}

## 取消协程时安全处理值 {id="handle-values-safely-when-canceling-coroutines"}

当挂起的协程被取消时，它会带着 `CancellationException` 恢复运行，而不是返回任何值，即使这些值已经可用。
这种行为被称为*即时取消*。
它可以防止你的代码在已取消的协程作用域中继续执行，例如更新已经关闭的界面。

示例如下：

```kotlin
// 定义一个使用 UI 线程的协程作用域
class ScreenWithButtons(private val scope: CoroutineScope) {
    fun loadAndUpdateButtons(filename: String) {
        scope.launch {
            // withContext() 会在进入代码块之前以及代码块返回之后检查取消状态
            val buttonNames = withContext(Dispatchers.IO) {
                // 这是一个不响应取消的阻塞调用
                readLines(filename)
            }
            
            // 调用 updateUi() 是安全的，
            // 因为如果协程被取消，withContext() 就不会返回，
            // 并且在 UI 线程上运行的代码在此调用之前无法释放这些按钮
            updateUi(buttonNames)
        }
    }

    // 仅从 UI 线程调用此函数，因为它会访问按钮
    // 如果在按钮被释放后调用，将抛出异常
    private fun updateUi(buttonNames: List<String>) {
        // 使用指定名称更新按钮的占位代码
    }

    // 仅从 UI 线程调用此函数
    fun leaveScreen() {
        // 离开界面时取消作用域
        // 你无法再更新 UI
        scope.cancel()
    }
}

// UI 控制器代码
setHandler(Event.ScreenClosed) {
    // 在 UI 线程上运行
    screenWithButtons.leaveScreen()
    buttons.dispose()
}
```

在此示例中，如果 `leaveScreen()` 函数在 `withContext(Dispatchers.IO)` 返回按钮名称之前取消了协程，`withContext(Dispatchers.IO)` 会配合取消并阻止 `updateUi()` 运行。

虽然即时取消可以防止在值不再有效后继续使用它们，但它也可能在某个重要的值仍在使用时停止你的代码，这可能会导致该值丢失。
当协程接收到一个值（例如 `AutoCloseable` 资源），但在到达关闭它的代码部分之前被取消时，就可能发生这种情况。
为了防止这种情况，请将清理逻辑放在即使接收该值的协程被取消也保证能运行的位置。

示例如下：

```kotlin
import java.nio.file.*
import java.nio.charset.*
import kotlinx.coroutines.*
import java.io.*

// 使用在 UI 线程上运行其协程的作用域
class ScreenWithFileContents(private val scope: CoroutineScope) {
    fun displayFile(path: Path) {
        scope.launch {
            // 将 reader 保存在变量中，以便 finally 块可以将其关闭
            var reader: BufferedReader? = null
            
            try {
                withContext(Dispatchers.IO) {
                    reader = Files.newBufferedReader(
                        path, Charset.forName("US-ASCII")
                    )
                }
                // 在 withContext() 完成后使用保存的 reader
                updateUi(reader!!)
            } finally {
                // 确保即使协程被取消也能关闭 reader
                reader?.close()
            }
        }
    }

    private suspend fun updateUi(reader: BufferedReader) {
        // 显示文件内容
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
        // 向 UI 添加一行的占位代码
    }

    // 仅能从 UI 线程调用
    fun leaveScreen() {
        // 取消作用域并阻止其协程更新 UI
        scope.cancel()
    }
}
```

在此示例中，将 `BufferedReader` 保存在变量中并在 `finally` 块中将其关闭，可确保即使协程被取消也能释放资源。

### 运行不可取消的代码块 {id="run-non-cancelable-blocks"}

你可以使用 [`nonCancellable`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/non-cancellable.html) 函数防止取消影响协程的某些部分。

当你需要确保某些操作（例如使用挂起的 `close()` 函数关闭资源）即使在完成之前协程被取消也能够顺利完成时，`nonCancellable` 非常有用。

示例如下：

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
                    // 如果没有 nonCancellable，
                    // 此函数将无法完成，因为协程已被取消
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

## 超时 {id="timeout"}

超时允许你在指定时长后自动取消协程。
你可以使用它来停止耗时过长的操作。

例如，如果从服务器下载图片的请求超时，你可以重试或回退到本地缓存。

要指定超时，请将 [`withTimeoutOrNull()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-timeout-or-null.html) 函数与 `Duration` 结合使用：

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

如果超时超过了指定的 `Duration`，`withTimeoutOrNull()` 将返回 `null`。