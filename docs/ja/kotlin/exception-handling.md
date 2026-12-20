<!--- TEST_NAME ExceptionsGuideTest -->
<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: コルーチンの例外処理)

このセクションでは、例外処理および例外によるキャンセルについて説明します。
キャンセルされたコルーチンは中断ポイント（suspension points）で [CancellationException] をスローし、それがコルーチンの仕組みによって無視されることはすでに学びました。ここでは、キャンセル中に例外がスローされた場合や、同じコルーチンの複数の子コルーチンが例外をスローした場合に何が起こるかを見ていきます。

## 例外の伝播 {id="exception-propagation"}

コルーチンビルダーには2つの種類があります。例外を自動的に伝播するもの（[launch]）と、ユーザーに公開するもの（[async] および [produce]）です。
これらのビルダーを使用して、他のコルーチンの*子*ではない*ルート*コルーチンを作成する場合、前者のビルダーはJavaの `Thread.uncaughtExceptionHandler` と同様に例外を**キャッチされない例外（uncaught exception）**として扱いますが、後者は最終的な例外をユーザーが消費することに依存します（例えば [await][Deferred.await] や [receive][ReceiveChannel.receive] を介して行われます。[produce] と [receive][ReceiveChannel.receive] については [チャネル](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/channels.md) のセクションで扱います）。

これは、[GlobalScope] を使用してルートコルーチンを作成する簡単な例で示すことができます。

> [GlobalScope] は扱いに注意が必要なAPI（delicate API）であり、予期せぬ重大な問題を引き起こす可能性があります。アプリケーション全体に対するルートコルーチンの作成は、`GlobalScope` の数少ない正当なユースケースの1つです。そのため、`GlobalScope` を使用するには `@OptIn(DelicateCoroutinesApi::class)` で明示的にオプトインする必要があります。
>
{style="note"}

```kotlin
import kotlinx.coroutines.*

//sampleStart
@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
    val job = GlobalScope.launch { // launch によるルートコルーチン
        println("Throwing exception from launch")
        throw IndexOutOfBoundsException() // Thread.defaultUncaughtExceptionHandler によってコンソールに出力される
    }
    job.join()
    println("Joined failed job")
    val deferred = GlobalScope.async { // async によるルートコルーチン
        println("Throwing exception from async")
        throw ArithmeticException() // 何も出力されない。ユーザーが await を呼び出すことに依存している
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
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-01.kt) から取得できます。
>
{style="note"}

このコードの出力は次のようになります（[デバッグ](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/coroutine-context-and-dispatchers.md#debugging-coroutines-and-threads) を有効にした場合）：

```text
Throwing exception from launch
Exception in thread "DefaultDispatcher-worker-1 @coroutine#2" java.lang.IndexOutOfBoundsException
Joined failed job
Throwing exception from async
Caught ArithmeticException
```

<!--- TEST EXCEPTION-->

## CoroutineExceptionHandler {id="coroutineexceptionhandler"}

**キャッチされない例外**をコンソールに出力するデフォルトの動作は、カスタマイズすることが可能です。
*ルート*コルーチンの [CoroutineExceptionHandler] コンテキスト要素は、このルートコルーチンおよびカスタム例外処理が行われる可能性のあるすべての子コルーチンに対する汎用的な `catch` ブロックとして使用できます。
これは [`Thread.uncaughtExceptionHandler`](https://docs.oracle.com/javase/8/docs/api/java/lang/Thread.html#setUncaughtExceptionHandler-java.lang.Thread.UncaughtExceptionHandler-) に似ています。
なお、`CoroutineExceptionHandler` 内で例外から回復することはできません。ハンドラーが呼び出された時点で、コルーチンはすでに対応する例外で完了しています。通常、このハンドラーは例外のログ記録、エラーメッセージの表示、アプリケーションの終了や再起動などに使用されます。

`CoroutineExceptionHandler` は、**キャッチされない例外**（他の方法で処理されなかった例外）に対してのみ呼び出されます。
特に、すべての*子*コルーチン（別の [Job] のコンテキストで作成されたコルーチン）は例外の処理を親コルーチンに委譲し、その親もまた親に委譲し、最終的にルートに到達するまで繰り返されます。そのため、子コルーチンのコンテキストに設定された `CoroutineExceptionHandler` が使用されることはありません。
さらに、[async] ビルダーは常にすべての例外をキャッチして結果の [Deferred] オブジェクトで表現するため、その `CoroutineExceptionHandler` も効果を持ちません。

> スーパービジョンスコープ（supervision scope）で実行されているコルーチンは例外を親に伝播しないため、このルールの例外となります。詳細については、本書の後述の [スーパービジョン](#supervision) セクションを参照してください。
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
    val job = GlobalScope.launch(handler) { // GlobalScope で実行されるルートコルーチン
        throw AssertionError()
    }
    val deferred = GlobalScope.async(handler) { // こちらもルートだが、launch の代わりに async を使用
        throw ArithmeticException() // 何も出力されない。ユーザーが deferred.await() を呼び出すことに依存している
    }
    joinAll(job, deferred)
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-02.kt -->
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-02.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

```text
CoroutineExceptionHandler got java.lang.AssertionError
```

<!--- TEST-->

## キャンセルと例外 {id="cancellation-and-exceptions"}

キャンセルは例外と密接に関連しています。コルーチンは内部的にキャンセルのために `CancellationException` を使用します。これらの例外はすべてのハンドラーによって無視されるため、`catch` ブロックで取得できる追加のデバッグ情報のソースとしてのみ使用されるべきです。
コルーチンが [Job.cancel] を使用してキャンセルされると、そのコルーチンは終了しますが、親コルーチンはキャンセルされません。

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
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-03.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

```text
Cancelling child
Child is cancelled
Parent is not cancelled
```

<!--- TEST-->

コルーチンが `CancellationException` 以外の例外に遭遇した場合、その例外で親コルーチンをキャンセルします。
この動作はオーバーライドできず、[構造化並行性（structured concurrency）](https://github.com/Kotlin/kotlinx.coroutines/blob/master/docs/composing-suspending-functions.md#structured-concurrency-with-async) のための安定したコルーチン階層を提供するために利用されます。
子コルーチンでは [CoroutineExceptionHandler] の実装は使用されません。

> これらの例では、[CoroutineExceptionHandler] は常に [GlobalScope] で作成されたコルーチンに設定されています。メインの [runBlocking] のスコープ内で起動されたコルーチンに例外ハンドラーを設定しても意味がありません。なぜなら、ハンドラーが設定されていても、子コルーチンが例外で終了した時点でメインコルーチンは常にキャンセルされてしまうからです。
>
{style="note"}

元の例外は、そのすべての子コルーチンが終了した後にのみ親によって処理されます。これは次の例で示されています。

```kotlin
import kotlinx.coroutines.*

@OptIn(DelicateCoroutinesApi::class)
fun main() = runBlocking {
//sampleStart
    val handler = CoroutineExceptionHandler { _, exception -> 
        println("CoroutineExceptionHandler got $exception") 
    }
    val job = GlobalScope.launch(handler) {
        launch { // 1番目の子コルーチン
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
        launch { // 2番目の子コルーチン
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
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-04.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

```text
Second child throws an exception
Children are cancelled, but exception is not handled until all children terminate
The first child finished its non cancellable block
CoroutineExceptionHandler got java.lang.ArithmeticException
```

<!--- TEST-->

## 例外の集約 {id="exceptions-aggregation"}

コルーチンの複数の子コルーチンが例外で失敗した場合、一般的なルールは「最初の例外が勝つ（first exception wins）」であり、最初の例外が処理されます。
最初の例外の後に発生した他のすべての追加の例外は、抑制された例外（suppressed exception）として最初の例外に関連付けられます。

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
                delay(Long.MAX_VALUE) // もう1つの兄弟コルーチンが IOException で失敗したときにキャンセルされる
            } finally {
                throw ArithmeticException() // 2番目の例外
            }
        }
        launch {
            delay(100)
            throw IOException() // 最初の例外
        }
        delay(Long.MAX_VALUE)
    }
    job.join()  
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-05.kt -->
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-05.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

```text
CoroutineExceptionHandler got java.io.IOException with suppressed [java.lang.ArithmeticException]
```

<!--- TEST-->

> このメカニズムは現在、Javaバージョン 1.7 以上でのみ機能することに注意してください。
> JS および Native での制限は一時的なものであり、将来的には解除される予定です。
>
{style="note"}

キャンセル例外は透過的であり、デフォルトでアンラップされます：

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
        val innerJob = launch { // このコルーチンスタック全体がキャンセルされる
            launch {
                launch {
                    throw IOException() // 元の例外
                }
            }
        }
        try {
            innerJob.join()
        } catch (e: CancellationException) {
            println("Rethrowing CancellationException with original cause")
            throw e // CancellationException が再スローされるが、ハンドラーには元の IOException が渡される
        }
    }
    job.join()
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-exceptions-06.kt -->
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-exceptions-06.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

```text
Rethrowing CancellationException with original cause
CoroutineExceptionHandler got java.io.IOException
```

<!--- TEST-->

## スーパービジョン {id="supervision"}

前述したように、コルーチンの失敗は双方向の関係であり、コルーチンの階層全体に伝播します。それでは、単方向の失敗伝播が必要とされるケースを見てみましょう。

そのような要件の良い例として、スコープ内に Job が定義されているUIコンポーネントがあります。UIの子タスクのいずれかが失敗した場合でも、UIコンポーネント全体を必ずしもキャンセル（実質的に破棄）する必要はありません。しかし、UIコンポーネント自体が破棄された（そしてその Job がキャンセルされた）場合は、その結果がもはや不要であるため、すべての子 Job をキャンセルする必要があります。

別の例としては、複数の子 Job を生成し、それらの実行を*監視（supervise）*し、失敗を追跡して失敗したものだけを再起動する必要があるサーバープロセスが挙げられます。

### スーパービジョンジョブ {id="supervision-job"}

これらの目的には [SupervisorJob][SupervisorJob()] を使用できます。
これは通常の [Job][Job()] に似ていますが、唯一の例外として、子の失敗またはキャンセルがスーパーバイザージョブやその兄弟ジョブに伝播しません。これは以下の例で簡単に示すことができます：

```kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
//sampleStart
    val supervisor = SupervisorJob()
    with(CoroutineScope(coroutineContext + supervisor)) {
        // 1番目の子コルーチンを起動 -- この例では例外は無視される（実際のコードではこのようなことはしないでください！）
        val firstChild = launch(CoroutineExceptionHandler { _, _ ->  }) {
            println("The first child is failing")
            throw AssertionError("The first child is cancelled")
        }
        // 2番目の子コルーチンを起動
        val secondChild = launch {
            firstChild.join()
            // 1番目の子コルーチンのキャンセルは2番目の子コルーチンに伝播しない
            println("The first child is cancelled: ${firstChild.isCancelled}, but the second one is still active")
            try {
                delay(Long.MAX_VALUE)
            } finally {
                // ただし、スーパーバイザーのキャンセルは伝播する
                println("The second child is cancelled because the supervisor was cancelled")
            }
        }
        // 1番目の子コルーチンが失敗して完了するのを待つ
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
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-01.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

```text
The first child is failing
The first child is cancelled: true, but the second one is still active
Cancelling the supervisor
The second child is cancelled because the supervisor was cancelled
```

<!--- TEST-->

### スーパービジョンスコープ {id="supervision-scope"}

スコープ付きの並行処理には、[coroutineScope][_coroutineScope] の代わりに [supervisorScope][_supervisorScope] を使用できます。これはキャンセルを一方向にのみ伝播し、自身が失敗した場合にのみすべての子コルーチンをキャンセルします。また、[coroutineScope][_coroutineScope] と同様に、完了する前にすべての子コルーチンを待機します。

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
            // yield を使用して子コルーチンに実行と出力の機会を与える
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
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-02.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

```text
The child is sleeping
Throwing an exception from the scope
The child is cancelled
Caught an assertion error
```

<!--- TEST-->

#### スーパービジョン下のコルーチンにおける例外 {id="exceptions-in-supervised-coroutines"}

通常の Job と SupervisorJob のもう1つの重要な違いは、例外処理です。
各子コルーチンは、例外処理メカニズムを介して自分自身で例外を処理する必要があります。
この違いは、子の失敗が親に伝播しないという事実に由来します。
これは、[supervisorScope][_supervisorScope] 内で直接起動されたコルーチンが、ルートコルーチンと同じ方法でそのスコープに設定された [CoroutineExceptionHandler] を使用することを意味します（詳細は [CoroutineExceptionHandler](#coroutineexceptionhandler) セクションを参照してください）。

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
> 完全なコードは [こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-supervision-03.kt) から取得できます。
>
{style="note"}

このコードの出力は次のとおりです：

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