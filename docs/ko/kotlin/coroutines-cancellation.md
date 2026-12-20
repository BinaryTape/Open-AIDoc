<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 취소와 타임아웃)

취소를 사용하면 코루틴이 완료되기 전에 중단을 요청할 수 있습니다.
코루틴이 여전히 실행 중인 동안 사용자가 창을 닫거나 사용자 인터페이스에서 다른 화면으로 이동하는 경우처럼 더 이상 필요하지 않은 작업을 중단합니다.

취소를 활용하여 리소스를 조기에 해제하고, 객체가 폐기(disposal)된 후 코루틴이 해당 객체에 접근하는 것을 방지할 수 있습니다.
또한 다음과 같이 반복적인 작업을 수행하는 장기 실행 코루틴을 중단하는 데에도 사용할 수 있습니다.

* 하트비트 전송
* 예약된 작업 실행
* 시계 UI 등에서 최신 값을 반영하기 위한 상태 업데이트

취소는 코루틴의 수명 주기 및 부모-자식 관계를 나타내는 [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 핸들을 통해 동작합니다.
`Job`을 사용하면 코루틴의 활성 여부를 확인하고, [구조화된 동시성(structured concurrency)](coroutines-basics.md#coroutine-scope-and-structured-concurrency)에 정의된 대로 해당 코루틴 및 그 자식 코루틴들을 함께 취소할 수 있습니다.

## 코루틴 취소 {id="cancel-coroutines"}

코루틴은 해당 `Job` 핸들의 [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 함수가 호출될 때 취소됩니다.
[`.launch()`](coroutines-basics.md#coroutinescope-launch)와 같은 [코루틴 빌더 함수](coroutines-basics.md#coroutine-builder-functions)는 `Job`을 반환합니다. [`.async()`](coroutines-basics.md#coroutinescope-async) 함수는 `Job`을 구현하며 동일한 취소 동작을 지원하는 [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/)를 반환합니다.

`cancel()` 함수를 수동으로 직접 호출할 수도 있고, 부모 코루틴이 취소될 때 취소 전파(cancellation propagation)를 통해 자동으로 호출될 수도 있습니다.

코루틴이 취소되면 다음 번에 취소 여부를 확인할 때 [`CancellationException`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-cancellation-exception/)을 던집니다.
`delay()` 함수와 같은 `kotlinx.coroutines` 라이브러리의 일시 중단 함수들은 일시 중단될 때 취소 여부를 확인합니다.

코루틴이 취소될 때까지 일시 중단하려면 [`awaitCancellation()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-cancellation.html) 함수를 사용할 수 있습니다.
이는 `delay(Duration.INFINITE)`를 호출하는 것과 같습니다.

> 코루틴이 언제, 어떻게 취소 여부를 확인하는지에 대한 자세한 내용은 [일시 중단 지점과 취소](#suspension-points-and-cancellation)를 참고하세요.
>
{style="tip"}

다음은 코루틴을 수동으로 취소하는 예제입니다.

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    // 코루틴이 실행을 시작했음을 알리는 신호로 사용됩니다
    val childStarted = CompletableDeferred<Unit>()
    
    val childJob: Job = launch {
        println("The coroutine has started")

        // CompletableDeferred를 완료하여
        // 코루틴이 실행을 시작했음을 알립니다
        childStarted.complete(Unit)
        try {
            // 무기한 일시 중단됩니다
            // 코루틴이 취소되지 않는 한 이 호출은 절대 반환되지 않습니다
            awaitCancellation()
        } catch (e: CancellationException) {
            println("The coroutine was canceled: $e")
          
            // CancellationException은 항상 다시 던져야 합니다!
            throw e
        }
        println("This line will never be executed")
    }
  
    // 코루틴이 시작될 때까지 기다린 후 취소합니다
    childStarted.await()

    // 코루틴을 취소하므로
    // awaitCancellation()이 CancellationException을 던집니다
    childJob.cancel()
}
// withContext()나 coroutineScope() 같은 코루틴 빌더는
// 자식이 취소되더라도
// 모든 자식 코루틴이 완료될 때까지 대기합니다
println("All coroutines have completed")
//sampleEnd
}
```
{kotlin-runnable="true" id="manual-cancellation-example"}

이 예제에서는 코루틴이 실행을 시작했음을 알리는 신호로 [`CompletableDeferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-completable-deferred/)를 사용합니다.
코루틴은 실행을 시작할 때 `complete()`를 호출하며, `await()`는 해당 `CompletableDeferred`가 완료된 후에만 반환됩니다.
코루틴을 취소하기 위해 반드시 이러한 확인이 필요한 것은 아닙니다.
여기서는 코루틴이 취소되기 전에 정상적으로 시작되어 메시지를 출력하도록 하여 예제의 재현성을 확보하기 위해 포함되었습니다.

`Deferred`는 `Job`을 구현하므로, `async()` 코루틴 빌더 함수로 생성된 코루틴에서도 취소가 동일한 방식으로 작동합니다.

```kotlin
val deferred = async { /* ... */ }
deferred.cancel()
```

> `CancellationException`을 잡으면(catch) 취소 전파가 중단될 수 있습니다.
> 이를 반드시 잡아야 한다면 다시 던져서(rethrow) 코루틴 계층 구조를 통해 취소가 올바르게 전파되도록 하세요.
>
> 자세한 내용은 [코루틴 예외 처리](exception-handling.md#cancellation-and-exceptions)를 참고하세요.
>
{style="warning"}

### 취소 전파 {id="cancellation-propagation"}

[구조화된 동시성](coroutines-basics.md#coroutine-scope-and-structured-concurrency)은 코루틴을 취소하면 모든 자식 코루틴도 함께 취소되도록 보장합니다.
이를 통해 부모 코루틴이 취소된 후 자식 코루틴이 작업을 계속하는 것을 방지합니다.

다음은 예제입니다.

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
    withContext(Dispatchers.Default) {
//sampleStart
// 자식 코루틴들이 실행되었음을 알리는 신호로 사용됩니다
val childrenLaunched = CompletableDeferred<Unit>()

// 두 개의 자식 코루틴을 실행합니다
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
    // CompletableDeferred를 완료하여
    // 자식 코루틴들이 실행되었음을 알립니다
    childrenLaunched.complete(Unit)
}
// 부모 코루틴이 모든 자식 코루틴을 실행했다는 신호를 보낼 때까지
// 대기합니다
childrenLaunched.await()

// 부모 코루틴을 취소하여 모든 자식 코루틴을 취소합니다
parentJob.cancel()
//sampleEnd
    }
}
```
{kotlin-runnable="true" id="cancellation-propagation-example"}

이 예제에서 각 자식 코루틴은 [`finally` 블록](exceptions.md#the-finally-block)을 사용하므로, 코루틴이 취소될 때 블록 내부의 코드가 실행됩니다.
여기서 `CompletableDeferred`는 자식 코루틴들이 취소되기 전에 실행(launch)되었음을 알리지만, 실제로 실행을 시작했는지는 보장하지 않습니다.
만약 이들이 먼저 취소되면 아무것도 출력되지 않습니다.

## 코루틴이 취소에 반응하도록 만들기 {id="cancellation-is-cooperative"}

Kotlin에서 코루틴 취소는 _협력적(cooperative)_입니다.
코루틴은 [일시 중단](#suspension-points-and-cancellation)하거나 [명시적으로 취소 여부를 확인](#check-for-cancellation-explicitly)하여 협력할 때만 취소에 반응합니다.

이 섹션에서는 [yield()](#the-yield-suspending-function) 함수 호출과 같은 [일시 중단 지점](#suspension-points-and-cancellation)을 추가하여 코루틴이 취소에 반응하도록 만드는 방법을 알아봅니다.

### 일시 중단 지점과 취소 {id="suspension-points-and-cancellation"}

코루틴이 취소되면 일시 중단될 수 있는 코드 지점, 즉 _일시 중단 지점(suspension point)_에 도달할 때까지 계속 실행됩니다.
코루틴이 그 지점에서 일시 중단되면, 일시 중단 함수가 취소 여부를 확인합니다.
취소된 상태라면 코루틴은 중단되고 `CancellationException`을 던집니다.

`suspend` 함수 호출은 일시 중단 지점이지만, 항상 일시 중단되는 것은 아닙니다.
예를 들어, `Deferred` 결과를 기다릴 때 해당 `Deferred`가 아직 완료되지 않은 경우에만 코루틴이 일시 중단됩니다.

다음은 일시 중단되는 일반적인 일시 중단 함수들을 사용하여 코루틴이 취소되었을 때 이를 확인하고 중단할 수 있도록 하는 예제입니다.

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
            // 취소될 때까지 일시 중단됩니다
            awaitCancellation()
        },
        launch {
            // 취소될 때까지 일시 중단됩니다
            delay(Duration.INFINITE)
        },
        launch {
            val channel = Channel<Int>()
            // 절대 전송되지 않는 값을 기다리며 일시 중단됩니다
            channel.receive()
        },
        launch {
            val deferred = CompletableDeferred<Int>()
            // 절대 완료되지 않는 값을 기다리며 일시 중단됩니다
            deferred.await()
        },
        launch {
            val mutex = Mutex(locked = true)
            // 무기한 잠겨 있는 뮤텍스를 기다리며 일시 중단됩니다
            mutex.lock()
        }
    )
    
    // 자식 코루틴들이 시작되고 일시 중단될 시간을 줍니다
    delay(100.milliseconds)
    
    // 모든 자식 코루틴을 취소합니다
    childJobs.forEach { it.cancel() }
}
println("All child jobs completed!")
//sampleEnd
}
```
{kotlin-runnable="true" id="suspension-points-example"}

> `kotlinx.coroutines` 라이브러리의 모든 일시 중단 함수는 코루틴이 일시 중단될 때 취소 여부를 확인하는 [`suspendCancellableCoroutine()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/suspend-cancellable-coroutine.html)을 내부적으로 사용하므로 취소에 협력합니다.
> 반면, [`suspendCoroutine()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/suspend-coroutine.html)을 사용하는 커스텀 일시 중단 함수는 취소에 반응하지 않습니다.
>
{style="tip"}

### `yield()` 일시 중단 함수 {id="the-yield-suspending-function"}

코루틴이 일시 중단되지 않으면 완료될 때까지 동일한 스레드에서 다른 코루틴이 실행될 수 없습니다.
결과적으로 일시 중단되지 않는 코루틴들은 해당 스레드에서 순차적으로 실행됩니다.
코루틴이 오랜 시간 동안 일시 중단되지 않으면 취소되더라도 중단되지 않습니다.

CPU 집약적인 연산이나 일시 중단 없이 오래 실행되는 코드에서는 주기적으로 [`yield()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/yield.html) 함수를 호출하세요.
이 함수는 현재 스레드를 양보하여 다른 코루틴이 해당 스레드에서 실행될 수 있는 기회를 제공합니다.
또한 코루틴이 정기적으로 취소 여부를 확인하도록 보장합니다. 코루틴이 취소되면 `yield()` 함수는 `CancellationException`을 던집니다.

![확인 없는 경우, `ensureActive()` 또는 `isActive`를 사용하는 경우, 그리고 `yield()`를 사용하는 경우의 코루틴 취소 처리 비교](yield-and-cancellation.svg)

다음은 예제입니다.

```kotlin
import kotlinx.coroutines.*

fun main() {
//sampleStart
// runBlocking은 모든 코루틴을 실행하는 데 현재 스레드를 사용합니다
runBlocking {
    val coroutineCount = 5
    repeat(coroutineCount) { coroutineIndex ->
        launch {
            val id = coroutineIndex + 1
            repeat(5) { iterationIndex ->
                val iteration = iterationIndex + 1
                // 다른 코루틴이 실행될 수 있도록 일시적으로 중단합니다
                // 이것이 없으면 코루틴들은 순차적으로 실행됩니다
                yield()
                // 코루틴 인덱스와 반복 인덱스를 출력합니다
                println("$id * $iteration = ${id * iteration}")
            }
        }
    }
}
//sampleEnd
}
```
{kotlin-runnable="true" id="yield-example"}

이 예제에서 각 코루틴은 반복(iteration) 사이에 `yield()`를 사용하여 다른 코루틴이 실행될 수 있도록 합니다.

### 명시적으로 취소 확인하기 {id="check-for-cancellation-explicitly"}

취소 여부를 명시적으로 확인하면 오래 실행되는 코드가 일시 중단 없이도 취소에 반응하도록 만들 수 있습니다.
일시 중단되지 않는 장기 실행 코루틴은 완료될 때까지 동일한 스레드의 다른 코루틴이 실행되는 것을 차단할 수 있습니다.
이러한 동작이 사용 사례에서 의도된 것이 아니라면 대신 [`yield()`](#the-yield-suspending-function) 함수를 사용하세요.

API에 따라 확인 결과로 Boolean 값을 반환하거나 예외를 던집니다.

* [`isActive`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/is-active.html) 프로퍼티는 코루틴이 취소되었을 때 `false`를 반환합니다.
* [`ensureActive()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/ensure-active.html) 함수는 코루틴이 취소되었을 때 `CancellationException`을 던집니다.

### 코루틴 취소 시 블로킹 코드 인터럽트하기 {id="interrupt-blocking-code-when-coroutines-are-canceled"}

JVM에서 `Thread.sleep()`이나 `BlockingQueue.take()` 같은 일부 블로킹 함수는 현재 스레드를 차단(block)할 수 있습니다.
이러한 블로킹 함수는 인터럽트(interrupt)될 수 있으며, 이를 통해 조기에 중단시킬 수 있습니다.
하지만 코루틴에서 이 함수들을 호출할 경우 코루틴 취소가 스레드를 인터럽트하지는 않습니다.

코루틴을 취소할 때 스레드를 인터럽트하려면 블로킹 코드를 [`runInterruptible()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-interruptible.html) 함수로 감싸세요.

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    val childStarted = CompletableDeferred<Unit>()
    val childJob = launch {
        try {
            // 취소 시 스레드 인터럽트가 트리거됩니다
            runInterruptible {
                childStarted.complete(Unit)
                try {
                    // 매우 오랜 시간 동안 현재 스레드를 블록합니다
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

    // 코루틴을 취소하고 Thread.sleep()을 실행 중인 스레드를 인터럽트합니다
    childJob.cancel()
}
//sampleEnd
}
```
{kotlin-runnable="true" id="interrupt-cancellation-example"}

## 코루틴 취소 시 안전하게 값 다루기 {id="handle-values-safely-when-canceling-coroutines"}

일시 중단된 코루틴이 취소되면 값이 이미 사용 가능하더라도 값을 반환하는 대신 `CancellationException`과 함께 재개됩니다.
이러한 동작을 _즉각적인 취소(prompt cancellation)_라고 부릅니다.
이는 이미 닫힌 화면을 업데이트하는 것과 같이 취소된 코루틴의 스코프에서 코드가 계속 실행되는 것을 방지합니다.

다음은 예제입니다.

```kotlin
// UI 스레드를 사용하는 코루틴 스코프를 정의합니다
class ScreenWithButtons(private val scope: CoroutineScope) {
    fun loadAndUpdateButtons(filename: String) {
        scope.launch {
            // withContext()는 블록에 진입하기 전과
            // 블록이 반환된 후에 취소 여부를 확인합니다
            val buttonNames = withContext(Dispatchers.IO) {
                // 취소에 반응하지 않는 블로킹 호출입니다
                readLines(filename)
            }
            
            // updateUi()를 호출하는 것은 안전합니다
            // 코루틴이 취소되면 withContext()가 반환되지 않으며,
            // UI 스레드에서 실행 중인 어떤 코드도 이 호출 전에 버튼을 폐기할 수 없기 때문입니다
            updateUi(buttonNames)
        }
    }

    // 버튼에 접근하므로 이 함수는 UI 스레드에서만 호출해야 합니다
    // 버튼이 폐기된 후 호출되면 예외를 던집니다
    private fun updateUi(buttonNames: List<String>) {
        // 지정된 이름으로 버튼을 업데이트하는 플레이스홀더 코드
    }

    // UI 스레드에서만 이 함수를 호출해야 합니다
    fun leaveScreen() {
        // 화면을 벗어날 때 스코프를 취소합니다
        // 더 이상 UI를 업데이트할 수 없습니다
        scope.cancel()
    }
}

// UI 컨트롤러 코드
setHandler(Event.ScreenClosed) {
    // UI 스레드에서 실행됩니다
    screenWithButtons.leaveScreen()
    buttons.dispose()
}
```

이 예제에서 `withContext(Dispatchers.IO)`는 취소에 협력하므로, `withContext(Dispatchers.IO)`가 버튼 이름을 반환하기 전에 `leaveScreen()` 함수가 코루틴을 취소하면 `updateUi()`가 실행되지 않도록 방지합니다.

즉각적인 취소는 유효하지 않게 된 값을 사용하는 것을 방지하지만, 중요한 값이 아직 사용 중일 때 코드를 중단시켜 해당 값을 잃어버리게 만들 수도 있습니다.
이는 코루틴이 `AutoCloseable` 리소스와 같은 값을 받았지만 이를 닫는(close) 코드 부분에 도달하기 전에 취소되는 경우에 발생할 수 있습니다.
이를 방지하려면 값을 받은 코루틴이 취소되더라도 반드시 실행되도록 보장된 위치에 정리(cleanup) 로직을 작성해야 합니다.

다음은 예제입니다.

```kotlin
import java.nio.file.*
import java.nio.charset.*
import kotlinx.coroutines.*
import java.io.*

// UI 스레드에서 코루틴을 실행하는 스코프를 사용합니다
class ScreenWithFileContents(private val scope: CoroutineScope) {
    fun displayFile(path: Path) {
        scope.launch {
            // finally 블록에서 닫을 수 있도록 reader를 변수에 저장합니다
            var reader: BufferedReader? = null
            
            try {
                withContext(Dispatchers.IO) {
                    reader = Files.newBufferedReader(
                        path, Charset.forName("US-ASCII")
                    )
                }
                // withContext()가 완료된 후 저장된 reader를 사용합니다
                updateUi(reader!!)
            } finally {
                // 코루틴이 취소되더라도 reader가 닫히도록 보장합니다
                reader?.close()
            }
        }
    }

    private suspend fun updateUi(reader: BufferedReader) {
        // 파일 내용을 표시합니다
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
        // UI에 한 줄을 추가하는 코드를 위한 플레이스홀더
    }

    // UI 스레드에서만 호출 가능합니다
    fun leaveScreen() {
        // 스코프를 취소하고 해당 코루틴들이 UI를 업데이트하지 못하게 방지합니다
        scope.cancel()
    }
}
```

이 예제에서는 `BufferedReader`를 변수에 저장하고 `finally` 블록에서 닫아줌으로써 코루틴이 취소되더라도 리소스가 해제되도록 보장합니다.

### 취소 불가 블록 실행하기 {id="run-non-cancelable-blocks"}

[`nonCancellable`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/non-cancellable.html) 함수를 사용하면 취소가 코루틴의 특정 부분에 영향을 미치지 않도록 방지할 수 있습니다.

`nonCancellable`은 일시 중단 `close()` 함수로 리소스를 닫는 작업 등 특정 작업이 완료되기 전에 코루틴이 취소되더라도 해당 작업이 끝까지 완료되도록 보장해야 할 때 유용합니다.

다음은 예제입니다.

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
                    // nonCancellable이 없으면
                    // 코루틴이 취소되었기 때문에 이 함수가 완료되지 않습니다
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

## 타임아웃 {id="timeout"}

타임아웃(timeout)을 사용하면 지정된 시간이 지난 후 코루틴을 자동으로 취소할 수 있습니다.
너무 오래 걸리는 작업을 중단하는 데 활용할 수 있습니다.

예를 들어 서버에서 사진을 다운로드하는 요청에 타임아웃이 발생하면 재시도하거나 로컬 캐시로 대체(fallback)할 수 있습니다.

타임아웃을 지정하려면 `Duration`과 함께 [`withTimeoutOrNull()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-timeout-or-null.html) 함수를 사용합니다.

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

지정된 `Duration`을 초과하여 타임아웃이 발생하면 `withTimeoutOrNull()`은 `null`을 반환합니다.