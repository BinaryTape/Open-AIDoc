<!--- TEST_NAME ExceptionsGuideTest -->
<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 協同程式例外處理)

本節涵蓋例外處理以及因例外引起的取消。
我們已經知道，被取消的協同程式會在暫停點拋出 [CancellationException]，且協同程式的內部機制會忽略它。在此我們將探討如果在取消過程中拋出例外，或者同一個協同程式的多個子協同程式拋出例外時會發生什麼情況。

## 例外傳播 {id="exception-propagation"}

協同程式建構器分為兩種形式：自動傳播例外（[launch]）或將例外暴露給使用者（[async] 與 [produce]）。
當使用這些建構器建立「根（_root_）」協同程式（即不是另一個協同程式的「子（_child_）」協同程式）時，前者建構器會將例外視為**未捕獲（uncaught）**例外，類似於 Java 的 `Thread.uncaughtExceptionHandler`；而後者則仰賴使用者來取用最終的例外，例如透過 [await][Deferred.await] 或 [receive][ReceiveChannel.receive]（[produce] 與 [receive][ReceiveChannel.receive] 於 [Channels](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/channels.md) 一節中介紹）。

這可以透過一個使用 [GlobalScope] 建立根協同程式的簡單範例來示範：

> [GlobalScope] 是一個精細且脆弱的 API，可能會以意想不到的方式產生副作用。為整個應用程式建立根協同程式是 `GlobalScope` 少數合理的少見用法之一，因此你必須明確使用 `@OptIn(DelicateCoroutinesApi::class)` 來選擇性加入使用 `GlobalScope`。
>
{style="note"}

```kotlin
import kotlinx.coroutines.*

//sampleStart
@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
    val job = GlobalScope.launch { // 使用 launch 的根協同程式
        println("Throwing exception from launch")
        throw IndexOutOfBoundsException() // 將由 Thread.defaultUncaughtExceptionHandler 列印至主控台
    }
    job.join()
    println("Joined failed job")
    val deferred = GlobalScope.async { // 使用 async 的根協同程式
        println("Throwing exception from async")
        throw ArithmeticException() // 不會印出任何內容，仰賴使用者呼叫 await
    }
    try {
        deferred.await()
        println("Unreached")
    } catch (e: ArithmeticException) {
        println("Caught ArithmeticException")
    }
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-01.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-01.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為（搭配 [debug](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/coroutine-context-and-dispatchers.md#debugging-coroutines-and-threads)）：

```text
Throwing exception from launch
Exception in thread "DefaultDispatcher-worker-1 @coroutine#2" java.lang.IndexOutOfBoundsException
Joined failed job
Throwing exception from async
Caught ArithmeticException
```

<!--- TEST EXCEPTION-->

## CoroutineExceptionHandler {id="coroutineexceptionhandler"}

自訂將**未捕獲**例外列印至主控台的預設行為是可行的。
根協同程式上的 [CoroutineExceptionHandler] 上下文元素可用作該根協同程式及其所有子協同程式的通用 `catch` 區塊，以執行自訂的例外處理。
它類似於 [`Thread.uncaughtExceptionHandler`](https://docs.oracle.com/javase/8/docs/api/java/lang/Thread.html#setUncaughtExceptionHandler-java.lang.Thread.UncaughtExceptionHandler-)。
你無法在 `CoroutineExceptionHandler` 中從例外中復原。當此處理常式被呼叫時，協同程式已經伴隨相應的例外完成。通常，該處理常式用於記錄例外、顯示某種錯誤訊息、終止和/或重新啟動應用程式。

`CoroutineExceptionHandler` 僅在**未捕獲**例外上被叫用 &mdash; 即未以任何其他方式處理的例外。
特別是，所有「子」協同程式（在另一個 [Job] 的上下文中建立的協同程式）都會將其例外的處理委派給其父協同程式，而父協同程式又會委派給其父協同程式，依此類推直到根協同程式，因此安裝在其上下文中的 `CoroutineExceptionHandler` 永遠不會被使用。
除此之外，[async] 建構器總是會捕獲所有例外並將其表示在產生的 [Deferred] 物件中，因此其 `CoroutineExceptionHandler` 同樣不會生效。

> 在監督作用域（supervision scope）中執行的協同程式不會將例外傳播給其父協同程式，因此不受此規則限制。本文後續的[監督](#supervision)一節提供了更多詳細資訊。
>
{style="note"}  

```kotlin
import kotlinx.coroutines.*

@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
//sampleStart
    val handler = CoroutineExceptionHandler { _, exception -> 
        println("CoroutineExceptionHandler got $exception") 
    }
    val job = GlobalScope.launch(handler) { // 根協同程式，在 GlobalScope 中執行
        throw AssertionError()
    }
    val deferred = GlobalScope.async(handler) { // 也是根協同程式，但使用 async 代替 launch
        throw ArithmeticException() // 不會印出任何內容，仰賴使用者呼叫 deferred.await()
    }
    joinAll(job, deferred)
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-02.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-02.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
CoroutineExceptionHandler got java.lang.AssertionError
```

<!--- TEST-->

## 取消與例外 {id="cancellation-and-exceptions"}

取消與例外密切相關。協同程式內部使用 `CancellationException` 來進行取消，這些例外會被所有處理常式忽略，因此它們僅應作為額外偵錯資訊的來源，並可透過 `catch` 區塊獲取。
當使用 [Job.cancel] 取消協同程式時，它會終止，但不會取消其父協同程式。

```kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
//sampleStart
    val job = launch {
        val child = launch {
            try {
                delay(Long.MAX_VALUE)
            } finally {
                println("Child is cancelled")
            }
        }
        yield()
        println("Cancelling child")
        child.cancel()
        child.join()
        yield()
        println("Parent is not cancelled")
    }
    job.join()
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-03.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-03.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
Cancelling child
Child is cancelled
Parent is not cancelled
```

<!--- TEST-->

如果協同程式遇到除 `CancellationException` 以外的例外，它會以該例外取消其父協同程式。
這種行為無法被覆寫，並用於為[結構化並行](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/composing-suspending-functions.md#structured-concurrency-with-async)提供穩定的協同程式階層結構。[CoroutineExceptionHandler] 的實作不會用於子協同程式。

> 在這些範例中，[CoroutineExceptionHandler] 總是安裝在於 [GlobalScope] 中建立的協同程式上。將例外處理常式安裝在於主 [runBlocking] 作用域內啟動的協同程式上是沒有意義的，因為當其子協同程式因例外而完成時，無論是否安裝了處理常式，主協同程式總是會被取消。
>
{style="note"}

原始例外僅在其所有子協同程式終止時才由父協同程式處理，如下面的範例所示。

```kotlin
import kotlinx.coroutines.*

@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
//sampleStart
    val handler = CoroutineExceptionHandler { _, exception -> 
        println("CoroutineExceptionHandler got $exception") 
    }
    val job = GlobalScope.launch(handler) {
        launch { // 第一個子協同程式
            try {
                delay(Long.MAX_VALUE)
            } finally {
                nonCancellable {
                    println("Children are cancelled, but exception is not handled until all children terminate")
                    delay(100)
                    println("The first child finished its non cancellable block")
                }
            }
        }
        launch { // 第二個子協同程式
            delay(10)
            println("Second child throws an exception")
            throw ArithmeticException()
        }
    }
    job.join()
//sampleEnd 
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-04.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-04.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
Second child throws an exception
Children are cancelled, but exception is not handled until all children terminate
The first child finished its non cancellable block
CoroutineExceptionHandler got java.lang.ArithmeticException
```

<!--- TEST-->

## 例外聚合 {id="exceptions-aggregation"}

當一個協同程式的多個子協同程式因例外而失敗時，通用規則是「首個例外獲勝」，因此第一個例外會被處理。
在第一個例外之後發生的所有額外例外，都會作為被抑制的例外（suppressed exceptions）附加到第一個例外上。

<!--- INCLUDE
import kotlinx.coroutines.exceptions.*
-->

```kotlin
import kotlinx.coroutines.*
import java.io.*

@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
    val handler = CoroutineExceptionHandler { _, exception ->
        println("CoroutineExceptionHandler got $exception with suppressed ${exception.suppressed.contentToString()}")
    }
    val job = GlobalScope.launch(handler) {
        launch {
            try {
                delay(Long.MAX_VALUE) // 當另一個同級協同程式因 IOException 失敗時，它會被取消
            } finally {
                throw ArithmeticException() // 第二個例外
            }
        }
        launch {
            delay(100)
            throw IOException() // 第一個例外
        }
        delay(Long.MAX_VALUE)
    }
    job.join()  
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-05.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-05.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
CoroutineExceptionHandler got java.io.IOException with suppressed [java.lang.ArithmeticException]
```

<!--- TEST-->

> 請注意，此機制目前僅在 Java 版本 1.7+ 上有效。
> JS 和 Native 的限制是暫時的，未來將會解除。
>
{style="note"}

取消例外是透明的，且預設會被解包：

```kotlin
import kotlinx.coroutines.*
import java.io.*

@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
//sampleStart
    val handler = CoroutineExceptionHandler { _, exception ->
        println("CoroutineExceptionHandler got $exception")
    }
    val job = GlobalScope.launch(handler) {
        val innerJob = launch { // 整個協同程式堆疊都將被取消
            launch {
                launch {
                    throw IOException() // 原始例外
                }
            }
        }
        try {
            innerJob.join()
        } catch (e: CancellationException) {
            println("Rethrowing CancellationException with original cause")
            throw e // 重新拋出取消例外，但原始的 IOException 仍會傳遞至處理常式  
        }
    }
    job.join()
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-06.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-06.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
Rethrowing CancellationException with original cause
CoroutineExceptionHandler got java.io.IOException
```

<!--- TEST-->

## 監督 {id="supervision"}

正如我們先前所學，協同程式的失敗是一種在整個協同程式階層結構中雙向傳播的關係。讓我們來看看需要單向失敗傳播的情況。

這種需求的一個典型範例是在其作用域中定義了 job 的 UI 組建。如果 UI 的任何子任務失敗，並不一定總是需要取消（實際上是終止）整個 UI 組建；但如果 UI 組建被銷毀（且其 job 被取消），則有必要取消所有子 job，因為它們的結果已不再需要。

另一個範例是產生多個子 job 的伺服器處理序，它需要「監督（_supervise_）」這些 job 的執行，追蹤它們的失敗，並僅重新啟動失敗的 job。

### 監督 Job {id="supervision-job"}

[SupervisorJob][SupervisorJob()] 可用於這些用途。
它類似於常規的 [Job][Job()]，唯一的例外是子協同程式的失敗或取消不會傳播給監督 job 或其其他子協同程式。這可以透過以下範例輕鬆展示：

```kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
//sampleStart
    val supervisor = SupervisorJob()
    with(CoroutineScope(coroutineContext + supervisor)) {
        // 啟動第一個子協同程式 -- 在此範例中其例外被忽略（實務上請勿這樣做！）
        val firstChild = launch(CoroutineExceptionHandler { _, _ ->  }) {
            println("The first child is failing")
            throw AssertionError("The first child is cancelled")
        }
        // 啟動第二個子協同程式
        val secondChild = launch {
            firstChild.join()
            // 第一個子協同程式的取消不會傳播給第二個子協同程式
            println("The first child is cancelled: ${firstChild.isCancelled}, but the second one is still active")
            try {
                delay(Long.MAX_VALUE)
            } finally {
                // 但監督者的取消會傳播
                println("The second child is cancelled because the supervisor was cancelled")
            }
        }
        // 等待直到第一個子協同程式失敗並完成
        firstChild.join()
        println("Cancelling the supervisor")
        supervisor.cancel()
        secondChild.join()
    }
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-supervision-01.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-01.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
The first child is failing
The first child is cancelled: true, but the second one is still active
Cancelling the supervisor
The second child is cancelled because the supervisor was cancelled
```

<!--- TEST-->

### 監督作用域 {id="supervision-scope"}

對於「限定作用域（_scoped_）」的並行，我們可以使用 [supervisorScope][_supervisorScope] 來代替 [coroutineScope][_coroutineScope]。它僅在單一方向傳播取消，且僅在自身失敗時才取消其所有子協同程式。它也會像 [coroutineScope][_coroutineScope] 一樣，在完成之前等待所有子協同程式。

```kotlin
import kotlin.coroutines.*
import kotlinx.coroutines.*

fun main() = runBlocking {
//sampleStart
    try {
        supervisorScope {
            val child = launch {
                try {
                    println("The child is sleeping")
                    delay(Long.MAX_VALUE)
                } finally {
                    println("The child is cancelled")
                }
            }
            // 使用 yield 讓子協同程式有機會執行並輸出
            yield()
            println("Throwing an exception from the scope")
            throw AssertionError()
        }
    } catch(e: AssertionError) {
        println("Caught an assertion error")
    }
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-supervision-02.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-02.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
The child is sleeping
Throwing an exception from the scope
The child is cancelled
Caught an assertion error
```

<!--- TEST-->

#### 被監督協同程式中的例外 {id="exceptions-in-supervised-coroutines"}

常規 job 與監督 job 之間的另一個關鍵差異在於例外處理。
每個子協同程式都應透過例外處理機制自行處理其例外。
這種差異源於子協同程式的失敗不會傳播給父協同程式的事實。
這意味著直接在 [supervisorScope][_supervisorScope] 內啟動的協同程式，使用安裝在其作用域中的 [CoroutineExceptionHandler] 的方式，與根協同程式完全相同
（詳情請參閱 [CoroutineExceptionHandler](#coroutineexceptionhandler) 一節）。

```kotlin
import kotlin.coroutines.*
import kotlinx.coroutines.*

fun main() = runBlocking {
//sampleStart
    val handler = CoroutineExceptionHandler { _, exception -> 
        println("CoroutineExceptionHandler got $exception") 
    }
    supervisorScope {
        val child = launch(handler) {
            println("The child throws an exception")
            throw AssertionError()
        }
        println("The scope is completing")
    }
    println("The scope is completed")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-supervision-03.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-03.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
The scope is completing
The child throws an exception
CoroutineExceptionHandler got java.lang.AssertionError
The scope is completed
```

<!--- TEST-->

<!--- MODULE kotlinx-coroutines-core -->
<!--- INDEX kotlinx.coroutines -->

[CancellationException]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-cancellation-exception/index.html
[launch]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html
[async]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html
[Deferred.await]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/await.html
[GlobalScope]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-global-scope/index.html
[CoroutineExceptionHandler]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/index.html
[Job]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/index.html
[Deferred]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/index.html
[Job.cancel]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/cancel.html
[runBlocking]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-blocking.html
[SupervisorJob()]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-supervisor-job.html
[Job()]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job.html
[_coroutineScope]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/coroutine-scope.html
[_supervisorScope]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/supervisor-scope.html

<!--- INDEX kotlinx.coroutines.channels -->

[produce]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/produce.html
[ReceiveChannel.receive]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-receive-channel/receive.html

<!--- END -->