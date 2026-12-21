<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: キャンセルとタイムアウト)

キャンセルを使用すると、コルーチンが完了する前に停止をリクエストできます。
コルーチンがまだ実行中であるにもかかわらずユーザーがウィンドウを閉じるかUIから別の画面に遷移した場合など、不要になった処理を停止できます。

キャンセルを使用することで、リソースを早期に解放したり、コルーチンが破棄済みのオブジェクトにアクセスするのを防ぐことができます。
また、次のような繰り返し処理を行う長時間実行コルーチンを停止するためにも使用できます。

* ハートビートの送信。
* スケジュールされたタスクの実行。
* 時計のUIなどで、最新の測定値を反映するための状態の更新。

キャンセルは、コルーチンのライフサイクルと親子関係を表す [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) ハンドルを介して動作します。
`Job` を使用すると、コルーチンがアクティブかどうかを確認でき、[構造化並行性（structured concurrency）](coroutines-basics.md#coroutine-scope-and-structured-concurrency)で定義されているとおり、そのコルーチンを子コルーチンとともにキャンセルできます。

## コルーチンのキャンセル {id="cancel-coroutines"}

コルーチンは、その `Job` ハンドルで [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 関数が呼び出されるとキャンセルされます。
[`.launch()`](coroutines-basics.md#coroutinescope-launch) などの[コルーチンビルダー関数](coroutines-basics.md#coroutine-builder-functions)は `Job` を返します。[`.async()`](coroutines-basics.md#coroutinescope-async) 関数は [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/) を返しますが、これは `Job` を実装しており、同じキャンセル動作をサポートしています。

`cancel()` 関数は手動で呼び出すこともできますし、親コルーチンがキャンセルされたときにキャンセルの伝播を通じて自動的に呼び出されることもあります。

コルーチンがキャンセルされると、次にキャンセルをチェックしたタイミングで [`CancellationException`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-cancellation-exception/) をスローします。
`delay()` 関数など、`kotlinx.coroutines` ライブラリ内の中断関数（suspending functions）は、中断時にキャンセルをチェックします。

コルーチンがキャンセルされるまで中断させるには、[`awaitCancellation()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-cancellation.html) 関数を使用できます。
これは `delay(Duration.INFINITE)` を呼び出すのと同等です。

> コルーチンがキャンセルをチェックする方法とタイミングの詳細については、[中断ポイントとキャンセル](#suspension-points-and-cancellation)を参照してください。
>
{style="tip"}

コルーチンを手動でキャンセルする例を以下に示します。

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    // コルーチンが実行を開始した合図として使用
    val childStarted = CompletableDeferred<Unit>()
    
    val childJob: Job = launch {
        println("The coroutine has started")

        // CompletableDeferred を完了させ、
        // コルーチンが実行を開始したことを通知
        childStarted.complete(Unit)
        try {
            // 無期限に中断
            // コルーチンがキャンセルされない限り、この呼び出しから戻ることはない
            awaitCancellation()
        } catch (e: CancellationException) {
            println("The coroutine was canceled: $e")
          
            // キャンセル例外は必ず再スローしてください！
            throw e
        }
        println("This line will never be executed")
    }
  
    // コルーチンが開始するのを待ってからキャンセルする
    childStarted.await()

    // コルーチンをキャンセル。
    // これにより awaitCancellation() が CancellationException をスローする
    childJob.cancel()
}
// withContext() や coroutineScope() などのコルーチンビルダーは、
// 子コルーチンがキャンセルされた場合でも、
// すべての子コルーチンが完了するのを待機する
println("All coroutines have completed")
//sampleEnd
}
```
{kotlin-runnable="true" id="manual-cancellation-example"}

この例では、コルーチンが実行を開始した合図として [`CompletableDeferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-completable-deferred/) が使用されています。
コルーチンは実行を開始すると `complete()` を呼び出し、`await()` はその `CompletableDeferred` が完了したときに初めて戻ります。
コルーチンをキャンセルするためにこのチェックが必須というわけではありません。
ここでは、コルーチンがキャンセルされる前に確実に起動してメッセージを出力させ、サンプルを再現可能にするために含まれています。

`Deferred` は `Job` を実装しているため、`async()` コルーチンビルダー関数によって作成されたコルーチンでもキャンセルは同様に機能します。

```kotlin
val deferred = async { /* ... */ }
deferred.cancel()
```

> `CancellationException` をキャッチすると、キャンセルの伝播が中断される可能性があります。
> キャッチせざるを得ない場合は、コルーチンの階層構造を通じてキャンセルが正しく伝播するように再スローしてください。
>
> 詳細については、[コルーチンの例外処理](exception-handling.md#cancellation-and-exceptions)を参照してください。
>
{style="warning"}

### キャンセルの伝播 {id="cancellation-propagation"}

[構造化並行性](coroutines-basics.md#coroutine-scope-and-structured-concurrency)により、コルーチンをキャンセルするとそのすべての子コルーチンも確実にキャンセルされます。
これにより、親コルーチンがキャンセルされた後に子コルーチンが処理を継続してしまうのを防ぎます。

以下はその例です。

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
    withContext(Dispatchers.Default) {
//sampleStart
// 子コルーチンが起動された合図として使用
val childrenLaunched = CompletableDeferred<Unit>()

// 2つの子コルーチンを起動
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
    // CompletableDeferred を完了させ、
    // 子コルーチンが起動されたことを通知
    childrenLaunched.complete(Unit)
}
// 親コルーチンがすべての子コルーチンを起動したという
// 通知を待機
childrenLaunched.await()

// 親コルーチンをキャンセルすると、そのすべての子コルーチンもキャンセルされる
parentJob.cancel()
//sampleEnd
    }
}
```
{kotlin-runnable="true" id="cancellation-propagation-example"}

この例では、各子コルーチンが [`finally` ブロック](exceptions.md#the-finally-block)を使用しているため、コルーチンがキャンセルされたときにその中のコードが実行されます。
ここでの `CompletableDeferred` は、子コルーチンがキャンセルされる前に「起動（launch）」されたことを通知しますが、実際に「実行を開始（start running）」したことまでは保証しません。
子コルーチンが実行を開始する前にキャンセルされた場合、何も出力されません。

## コルーチンをキャンセルに協調させる {id="cancellation-is-cooperative"}

Kotlinにおけるコルーチンのキャンセルは _協調的（cooperative）_ です。
コルーチンは、[中断する](#suspension-points-and-cancellation)か、[明示的にキャンセルをチェックする](#check-for-cancellation-explicitly)ことによって協調した場合にのみ、キャンセルに反応します。

このセクションでは、[yield()](#the-yield-suspending-function) 関数の呼び出しなど、[中断ポイント](#suspension-points-and-cancellation)を追加することでコルーチンをキャンセルに反応させる方法を学びます。

### 中断ポイントとキャンセル {id="suspension-points-and-cancellation"}

コルーチンがキャンセルされると、中断する可能性のあるコード内のポイント（_中断ポイント（suspension point）_ とも呼ばれます）に到達するまで実行を継続します。
コルーチンがそこで中断する場合、中断関数はキャンセルされているかどうかをチェックします。
キャンセルされていた場合、コルーチンは停止し、`CancellationException` をスローします。

`suspend` 関数の呼び出しは中断ポイントですが、常に中断するとは限りません。
例えば、`Deferred` の結果を待機（await）する場合、その `Deferred` がまだ完了していない場合にのみコルーチンは中断します。

以下は、一般的な中断関数を使用してコルーチンを中断させ、キャンセルされたときにチェックして停止できるようにする例です。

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
            // キャンセルされるまで中断
            awaitCancellation()
        },
        launch {
            // キャンセルされるまで中断
            delay(Duration.INFINITE)
        },
        launch {
            val channel = Channel<Int>()
            // 送信されない値を待ち受けて中断
            channel.receive()
        },
        launch {
            val deferred = CompletableDeferred<Int>()
            // 完了しない値を待ち受けて中断
            deferred.await()
        },
        launch {
            val mutex = Mutex(locked = true)
            // 無期限にロックされたままの Mutex を待機して中断
            mutex.lock()
        }
    )
    
    // 子コルーチンが起動して中断するまでの時間を与える
    delay(100.milliseconds)
    
    // すべての子コルーチンをキャンセル
    childJobs.forEach { it.cancel() }
}
println("All child jobs completed!")
//sampleEnd
}
```
{kotlin-runnable="true" id="suspension-points-example"}

> `kotlinx.coroutines` ライブラリのすべての中断関数は、内部で [`suspendCancellableCoroutine()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/suspend-cancellable-coroutine.html) を使用しているため、キャンセルと協調します。これはコルーチンが中断したときにキャンセルをチェックします。
> 対照的に、[`suspendCoroutine()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/suspend-coroutine.html) を使用するカスタム中断関数はキャンセルに反応しません。
>
{style="tip"}

### `yield()` 中断関数 {id="the-yield-suspending-function"}

コルーチンが中断しない場合、そのコルーチンが完了するまで同じスレッド上で他のコルーチンを実行することはできません。
その結果、中断しないコルーチンはそのスレッド上で順次実行されます。
コルーチンが長時間中断しない場合、キャンセルされても停止しません。

CPU負荷の高い計算や、中断せずに長時間実行されるその他のコードでは、定期的に [`yield()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/yield.html) 関数を呼び出してください。
この関数は現在のスレッドを解放し、他のコルーチンにそのスレッドで実行される機会を与えます。
また、コルーチンが定期的にキャンセルをチェックすることも保証します。コルーチンがキャンセルされている場合、`yield()` 関数は `CancellationException` をスローします。

![チェックなし、`ensureActive()` または `isActive` あり、および `yield()` ありでのコルーチンキャンセル処理の比較](yield-and-cancellation.svg)

以下はその例です。

```kotlin
import kotlinx.coroutines.*

fun main() {
//sampleStart
// runBlocking は現在のスレッドを使用してすべてのコルーチンを実行する
runBlocking {
    val coroutineCount = 5
    repeat(coroutineCount) { coroutineIndex ->
        launch {
            val id = coroutineIndex + 1
            repeat(5) { iterationIndex ->
                val iteration = iterationIndex + 1
                // 他のコルーチンに実行の機会を与えるために一時的に中断
                // これがないと、コルーチンは順次実行されてしまう
                yield()
                // コルーチンインデックスとイテレーションインデックスを出力
                println("$id * $iteration = ${id * iteration}")
            }
        }
    }
}
//sampleEnd
}
```
{kotlin-runnable="true" id="yield-example"}

この例では、各コルーチンが `yield()` を使用して、イテレーションの合間に他のコルーチンが実行できるようにしています。

### 明示的なキャンセルのチェック {id="check-for-cancellation-explicitly"}

明示的にキャンセルをチェックすることもできます。これにより、中断することなく長時間実行されるコードをキャンセルに反応させることができます。
中断しない長時間実行コルーチンは、完了するまで同じスレッド上の他のコルーチンの実行を妨げる可能性があります。
この動作がユースケースにとって意図的なものでない限り、代わりに [`yield()`](#the-yield-suspending-function) 関数を使用してください。

APIに応じて、チェックはBoolean値を返すか、例外をスローします。

* [`isActive`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/is-active.html) プロパティは、コルーチンがキャンセルされると `false` を返します。
* [`ensureActive()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/ensure-active.html) 関数は、コルーチンがキャンセルされると `CancellationException` をスローします。

### コルーチンがキャンセルされたときのブロッキングコードの割り込み {id="interrupt-blocking-code-when-coroutines-are-canceled"}

JVM上では、`Thread.sleep()` や `BlockingQueue.take()` などの一部のブロッキング関数が現在のスレッドをブロックすることがあります。
これらのブロッキング関数は割り込み（interrupt）が可能であり、途中で停止させることができます。
しかし、コルーチンからこれらを呼び出しても、キャンセルによってスレッドに割り込みが発生することはありません。

コルーチンをキャンセルするときにスレッドに割り込みを行うには、ブロッキングコードを [`runInterruptible()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-interruptible.html) 関数でラップします。

```kotlin
import kotlinx.coroutines.*

suspend fun main() {
//sampleStart
withContext(Dispatchers.Default) {
    val childStarted = CompletableDeferred<Unit>()
    val childJob = launch {
        try {
            // キャンセルによりスレッドの割り込みがトリガーされる
            runInterruptible {
                childStarted.complete(Unit)
                try {
                    // 現在のスレッドを非常に長い時間ブロックする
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

    // コルーチンをキャンセルし、Thread.sleep() を実行しているスレッドに割り込む
    childJob.cancel()
}
//sampleEnd
}
```
{kotlin-runnable="true" id="interrupt-cancellation-example"}

## コルーチンのキャンセル時に値を安全に処理する {id="handle-values-safely-when-canceling-coroutines"}

中断されたコルーチンがキャンセルされると、値がすでに利用可能であっても、値を返す代わりに `CancellationException` で再開（resume）します。
この動作は _即時キャンセル（prompt cancellation）_ と呼ばれます。
これにより、すでに閉じられた画面を更新してしまうなど、キャンセルされたコルーチンのスコープでコードが処理を継続するのを防ぎます。

以下はその例です。

```kotlin
// UIスレッドを使用するコルーチンスコープを定義
class ScreenWithButtons(private val scope: CoroutineScope) {
    fun loadAndUpdateButtons(filename: String) {
        scope.launch {
            // withContext() はブロックに入る前と、
            // ブロックから戻った後の両方でキャンセルをチェックする
            val buttonNames = withContext(Dispatchers.IO) {
                // これはキャンセルに反応しないブロッキング呼び出し
                readLines(filename)
            }
            
            // コルーチンがキャンセルされた場合は withContext() が値を返さないため、
            // updateUi() の呼び出しは安全であり、
            // この呼び出しより前にUIスレッド上で実行されているコードがボタンを破棄することはない
            updateUi(buttonNames)
        }
    }

    // ボタンにアクセスするため、UIスレッドからのみこの関数を呼び出す
    // ボタンが破棄された後に呼び出されると例外をスローする
    private fun updateUi(buttonNames: List<String>) {
        // 指定された名前でボタンを更新するプレースホルダーコード
    }

    // UIスレッドからのみ呼び出すこと
    fun leaveScreen() {
        // 画面を離れる際にスコープをキャンセル
        // これ以降はUIを更新できなくなる
        scope.cancel()
    }
}

// UIコントローラーのコード
setHandler(Event.ScreenClosed) {
    // UIスレッドで実行
    screenWithButtons.leaveScreen()
    buttons.dispose()
}
```

この例では、`withContext(Dispatchers.IO)` がボタン名を返す前に `leaveScreen()` 関数がコルーチンをキャンセルした場合、`withContext(Dispatchers.IO)` はキャンセルと協調して `updateUi()` の実行を防ぎます。

即時キャンセルは有効でなくなった値の使用を防ぐ一方で、重要な値がまだ使用中である間にコードを停止させてしまい、その値が失われる原因になることもあります。
これは、コルーチンが `AutoCloseable` リソースなどの値を受け取ったものの、それをクローズするコード部分に到達する前にキャンセルされた場合に発生する可能性があります。
これを防ぐには、値を受け取るコルーチンがキャンセルされた場合でも確実に実行される場所にクリーンアップロジックを配置してください。

以下はその例です。

```kotlin
import java.nio.file.*
import java.nio.charset.*
import kotlinx.coroutines.*
import java.io.*

// UIスレッドでコルーチンを実行するスコープを使用
class ScreenWithFileContents(private val scope: CoroutineScope) {
    fun displayFile(path: Path) {
        scope.launch {
            // finally ブロックでクローズできるように、reader を変数に保持する
            var reader: BufferedReader? = null
            
            try {
                withContext(Dispatchers.IO) {
                    reader = Files.newBufferedReader(
                        path, Charset.forName("US-ASCII")
                    )
                }
                // withContext() の完了後に保持された reader を使用
                updateUi(reader!!)
            } finally {
                // コルーチンがキャンセルされた場合でも確実に reader をクローズする
                reader?.close()
            }
        }
    }

    private suspend fun updateUi(reader: BufferedReader) {
        // ファイルの内容を表示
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
        // UIに1行追加するコードのプレースホルダー
    }

    // UIスレッドからのみ呼び出し可能
    fun leaveScreen() {
        // スコープをキャンセルし、そのコルーチンによるUI更新を防止
        scope.cancel()
    }
}
```

この例では、`BufferedReader` を変数に保持して `finally` ブロックでクローズすることにより、コルーチンがキャンセルされた場合でもリソースが確実に解放されます。

### キャンセル不可なブロックの実行 {id="run-non-cancelable-blocks"}

[`nonCancellable`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/non-cancellable.html) 関数を使用すると、コルーチンの特定の部分がキャンセルによる影響を受けないようにすることができます。

`nonCancellable` は、中断を伴う `close()` 関数によるリソースの解放など、完了する前にコルーチンがキャンセルされた場合でも特定の操作を確実に完了させたい場合に役立ちます。

以下はその例です。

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
                    // nonCancellable がない場合、
                    // コルーチンがキャンセルされているためこの関数は完了しない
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

## タイムアウト {id="timeout"}

タイムアウトを使用すると、指定した時間の経過後にコルーチンを自動的にキャンセルできます。
これを使用すると、時間がかかりすぎている操作を停止できます。

例えば、サーバーから画像をダウンロードするリクエストがタイムアウトした場合、再試行するかローカルキャッシュへフォールバックすることができます。

タイムアウトを指定するには、`Duration` とともに [`withTimeoutOrNull()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/with-timeout-or-null.html) 関数を使用します。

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

タイムアウトが指定された `Duration` を超えた場合、`withTimeoutOrNull()` は `null` を返します。