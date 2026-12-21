<!--- TEST_NAME ExceptionsGuideTest -->
<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 코루틴 예외 처리)

이 섹션에서는 예외 처리와 예외 발생 시의 취소에 대해 다룹니다.
이미 취소된 코루틴은 중단 지점에서 [CancellationException]을 던지며, 이 예외는 코루틴 내부 메커니즘에 의해 무시된다는 점을 배웠습니다. 여기서는 취소 도중 예외가 발생하거나 동일한 코루틴의 여러 자식이 예외를 던질 때 어떤 일이 일어나는지 살펴봅니다.

## 예외 전파 {id="exception-propagation"}

코루틴 빌더에는 두 가지 방식이 있습니다. 예외를 자동으로 전파하는 방식([launch])과 사용자에게 예외를 노출하는 방식([async] 및 [produce])입니다.
이러한 빌더가 다른 코루틴의 _자식_이 아닌 _루트(root)_ 코루틴을 생성하는 데 사용될 때, 전자의 빌더들은 Java의 `Thread.uncaughtExceptionHandler`와 유사하게 예외를 **처리되지 않은(uncaught)** 예외로 다룹니다. 반면 후자의 빌더들은 사용자가 [await][Deferred.await] 또는 [receive][ReceiveChannel.receive] 등을 통해 최종 예외를 소비하도록 의존합니다([produce]와 [receive][ReceiveChannel.receive]는 [채널(Channels)](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/channels.md) 섹션에서 다룹니다).

이는 [GlobalScope]를 사용하여 루트 코루틴을 생성하는 간단한 예제를 통해 확인할 수 있습니다.

> [GlobalScope]는 예기치 않은 부작용을 일으킬 수 있는 민감한 API(delicate API)입니다. 애플리케이션 전체를 위한 루트 코루틴을 생성하는 것은 `GlobalScope`를 사용하는 드문 정당한 사례 중 하나이므로, `@OptIn(DelicateCoroutinesApi::class)`를 통해 `GlobalScope` 사용을 명시적으로 선택(opt-in)해야 합니다.
>
{style="note"}

```kotlin
import kotlinx.coroutines.*

//sampleStart
@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
    val job = GlobalScope.launch { // launch를 사용한 루트 코루틴
        println("Throwing exception from launch")
        throw IndexOutOfBoundsException() // Thread.defaultUncaughtExceptionHandler에 의해 콘솔에 출력됩니다.
    }
    job.join()
    println("Joined failed job")
    val deferred = GlobalScope.async { // async를 사용한 루트 코루틴
        println("Throwing exception from async")
        throw ArithmeticException() // 아무것도 출력되지 않으며, 사용자가 await를 호출하는 것에 의존합니다.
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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-01.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다([디버그](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/coroutine-context-and-dispatchers.md#debugging-coroutines-and-threads) 포함):

```text
Throwing exception from launch
Exception in thread "DefaultDispatcher-worker-1 @coroutine#2" java.lang.IndexOutOfBoundsException
Joined failed job
Throwing exception from async
Caught ArithmeticException
```

<!--- TEST EXCEPTION-->

## CoroutineExceptionHandler {id="coroutineexceptionhandler"}

콘솔에 **처리되지 않은** 예외를 출력하는 기본 동작을 커스터마이즈할 수 있습니다.
_루트_ 코루틴에 설정된 [CoroutineExceptionHandler] 컨텍스트 요소는 해당 루트 코루틴과 커스텀 예외 처리가 발생할 수 있는 모든 자식 코루틴을 위한 범용 `catch` 블록으로 사용할 수 있습니다.
이는 [`Thread.uncaughtExceptionHandler`](https://docs.oracle.com/javase/8/docs/api/java/lang/Thread.html#setUncaughtExceptionHandler-java.lang.Thread.UncaughtExceptionHandler-)와 유사합니다.
`CoroutineExceptionHandler` 내에서는 예외로부터 복구할 수 없습니다. 핸들러가 호출되었을 때 코루틴은 이미 해당 예외와 함께 완료된 상태입니다. 일반적으로 핸들러는 예외를 로깅하거나, 오류 메시지를 표시하거나, 애플리케이션을 종료 및/또는 재시작하는 데 사용됩니다.

`CoroutineExceptionHandler`는 다른 어떤 방식으로도 처리되지 않은 **처리되지 않은** 예외에 대해서만 호출됩니다.
특히 모든 _자식_ 코루틴(다른 [Job]의 컨텍스트에서 생성된 코루틴)은 예외 처리를 부모 코루틴에 위임하고, 부모 코루틴 또한 그 부모에게 위임하는 식으로 루트까지 거슬러 올라가므로, 자식 코루틴의 컨텍스트에 등록된 `CoroutineExceptionHandler`는 절대 사용되지 않습니다.
또한, [async] 빌더는 항상 모든 예외를 잡아서 결과인 [Deferred] 객체에 담아 표현하므로, `CoroutineExceptionHandler`를 설정해도 아무런 효과가 없습니다.

> supervision 스코프에서 실행되는 코루틴은 부모에게 예외를 전파하지 않으므로 이 규칙에서 제외됩니다. 자세한 내용은 이 문서의 [Supervision](#supervision) 섹션에서 다룹니다.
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
    val job = GlobalScope.launch(handler) { // GlobalScope에서 실행되는 루트 코루틴
        throw AssertionError()
    }
    val deferred = GlobalScope.async(handler) { // 마찬가지로 루트이지만 launch 대신 async 사용
        throw ArithmeticException() // 아무것도 출력되지 않으며, 사용자가 deferred.await()를 호출하는 것에 의존합니다.
    }
    joinAll(job, deferred)
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-02.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-02.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
CoroutineExceptionHandler got java.lang.AssertionError
```

<!--- TEST-->

## 취소와 예외 {id="cancellation-and-exceptions"}

취소는 예외와 밀접하게 연관되어 있습니다. 코루틴은 내부적으로 취소를 위해 `CancellationException`을 사용하며, 이러한 예외는 모든 핸들러에 의해 무시되므로 `catch` 블록을 통해 얻을 수 있는 추가적인 디버그 정보의 원천으로만 사용되어야 합니다.
[Job.cancel]을 사용하여 코루틴이 취소되면 코루틴은 종료되지만, 부모 코루틴을 취소하지는 않습니다.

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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-03.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
Cancelling child
Child is cancelled
Parent is not cancelled
```

<!--- TEST-->

코루틴이 `CancellationException` 이외의 예외를 만나면, 해당 예외와 함께 부모를 취소합니다.
이 동작은 재정의할 수 없으며, [구조화된 동시성(structured concurrency)](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/composing-suspending-functions.md#structured-concurrency-with-async)을 위한 안정적인 코루틴 계층 구조를 제공하는 데 사용됩니다.
자식 코루틴에서는 [CoroutineExceptionHandler] 구현이 사용되지 않습니다.

> 이 예제들에서 [CoroutineExceptionHandler]는 항상 [GlobalScope]에서 생성된 코루틴에 설치됩니다. 메인 [runBlocking] 스코프에서 실행되는 코루틴에 예외 핸들러를 설치하는 것은 의미가 없습니다. 메인 코루틴은 핸들러가 설치되어 있더라도 자식이 예외와 함께 완료되면 항상 취소되기 때문입니다.
>
{style="note"}

원래의 예외는 모든 자식이 종료된 후에만 부모에 의해 처리되며, 이는 다음 예제를 통해 확인할 수 있습니다.

```kotlin
import kotlinx.coroutines.*

@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
//sampleStart
    val handler = CoroutineExceptionHandler { _, exception -> 
        println("CoroutineExceptionHandler got $exception") 
    }
    val job = GlobalScope.launch(handler) {
        launch { // 첫 번째 자식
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
        launch { // 두 번째 자식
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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-04.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
Second child throws an exception
Children are cancelled, but exception is not handled until all children terminate
The first child finished its non cancellable block
CoroutineExceptionHandler got java.lang.ArithmeticException
```

<!--- TEST-->

## 예외 집계 (Exceptions aggregation) {id="exceptions-aggregation"}

코루틴의 여러 자식이 예외로 인해 실패할 때 일반적인 규칙은 "첫 번째 예외가 승리한다(the first exception wins)"이므로, 첫 번째 예외가 처리됩니다.
첫 번째 예외 이후에 발생하는 모든 추가 예외는 억제된 예외(suppressed exceptions)로서 첫 번째 예외에 첨부됩니다.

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
                delay(Long.MAX_VALUE) // 다른 형제 코루틴이 IOException으로 실패할 때 취소됩니다.
            } finally {
                throw ArithmeticException() // 두 번째 예외
            }
        }
        launch {
            delay(100)
            throw IOException() // 첫 번째 예외
        }
        delay(Long.MAX_VALUE)
    }
    job.join()  
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-05.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-05.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
CoroutineExceptionHandler got java.io.IOException with suppressed [java.lang.ArithmeticException]
```

<!--- TEST-->

> 이 메커니즘은 현재 Java 버전 1.7 이상에서만 동작합니다.
> JS 및 Native에서의 제약은 일시적이며 향후 해제될 예정입니다.
>
{style="note"}

취소 예외는 투명하며 기본적으로 언래핑(unwrapped)됩니다:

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
        val innerJob = launch { // 이 코루틴 스택 전체가 취소됩니다.
            launch {
                launch {
                    throw IOException() // 원본 예외
                }
            }
        }
        try {
            innerJob.join()
        } catch (e: CancellationException) {
            println("Rethrowing CancellationException with original cause")
            throw e // CancellationException이 다시 던져지지만, 원래의 IOException이 핸들러에 전달됩니다.
        }
    }
    job.join()
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-06.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-06.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
Rethrowing CancellationException with original cause
CoroutineExceptionHandler got java.io.IOException
```

<!--- TEST-->

## 감독 (Supervision) {id="supervision"}

앞서 살펴본 바와 같이, 코루틴의 실패는 전체 코루틴 계층 구조를 통해 전파되는 양방향 관계입니다. 이제 단방향 실패 전파가 필요한 경우를 살펴보겠습니다.

이러한 요구 사항의 좋은 예는 자체 스코프에 Job이 정의된 UI 컴포넌트입니다. UI의 자식 태스크 중 하나가 실패했다고 해서 전체 UI 컴포넌트를 취소(실질적으로 파괴)할 필요는 없지만, UI 컴포넌트가 파괴되면(그리고 해당 Job이 취소되면) 그 결과가 더 이상 필요하지 않으므로 모든 자식 Job을 취소해야 합니다.

또 다른 예로는 여러 자식 Job을 생성하고 이들의 실행을 _감독(supervise)_하며, 실패를 추적하여 실패한 Job만 재시작해야 하는 서버 프로세스가 있습니다.

### 감독 Job (Supervision job) {id="supervision-job"}

이러한 용도로 [SupervisorJob][SupervisorJob()]을 사용할 수 있습니다.
자식의 실패나 취소가 슈퍼바이저(supervisor) Job이나 다른 자식으로 전파되지 않는다는 점을 제외하면 일반 [Job][Job()]과 유사합니다. 이는 다음 예제를 통해 쉽게 확인할 수 있습니다:

```kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
//sampleStart
    val supervisor = SupervisorJob()
    with(CoroutineScope(coroutineContext + supervisor)) {
        // 첫 번째 자식을 실행합니다. 이 예제에서는 예외가 무시됩니다(실제로는 이렇게 하지 마세요!).
        val firstChild = launch(CoroutineExceptionHandler { _, _ ->  }) {
            println("The first child is failing")
            throw AssertionError("The first child is cancelled")
        }
        // 두 번째 자식을 실행합니다.
        val secondChild = launch {
            firstChild.join()
            // 첫 번째 자식의 취소가 두 번째 자식으로 전파되지 않습니다.
            println("The first child is cancelled: ${firstChild.isCancelled}, but the second one is still active")
            try {
                delay(Long.MAX_VALUE)
            } finally {
                // 하지만 슈퍼바이저의 취소는 전파됩니다.
                println("The second child is cancelled because the supervisor was cancelled")
            }
        }
        // 첫 번째 자식이 실패하고 완료될 때까지 대기합니다.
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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-01.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
The first child is failing
The first child is cancelled: true, but the second one is still active
Cancelling the supervisor
The second child is cancelled because the supervisor was cancelled
```

<!--- TEST-->

### 감독 스코프 (Supervision scope) {id="supervision-scope"}

_스코프가 지정된(scoped)_ 동시성을 위해 [coroutineScope][_coroutineScope] 대신 [supervisorScope][_supervisorScope]를 사용할 수 있습니다. 이는 취소를 한 방향으로만 전파하며, 자기 자신이 실패한 경우에만 모든 자식을 취소합니다. 또한 [coroutineScope][_coroutineScope]와 마찬가지로 완료되기 전에 모든 자식이 끝날 때까지 기다립니다.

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
            // yield를 사용하여 자식이 실행되고 출력할 수 있는 기회를 줍니다.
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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-02.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
The child is sleeping
Throwing an exception from the scope
The child is cancelled
Caught an assertion error
```

<!--- TEST-->

#### 감독 코루틴에서의 예외 {id="exceptions-in-supervised-coroutines"}

일반 Job과 슈퍼바이저 Job의 또 다른 결정적인 차이점은 예외 처리입니다.
모든 자식은 자체적인 예외 처리 메커니즘을 통해 자신의 예외를 직접 처리해야 합니다.
이러한 차이는 자식의 실패가 부모에게 전파되지 않는다는 사실에서 비롯됩니다.
즉, [supervisorScope][_supervisorScope] 내에서 직접 실행된 코루틴은 루트 코루틴과 동일한 방식으로 자신의 스코프에 설정된 [CoroutineExceptionHandler]를 _사용합니다_
(자세한 내용은 [CoroutineExceptionHandler](#coroutineexceptionhandler) 섹션을 참조하세요).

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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-03.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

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