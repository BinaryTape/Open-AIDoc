<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: Flow演算子)

Flow演算子を使用すると、Flowのパイプライン内で値を変換および処理できます。
Kotlinには、主に2種類のFlow演算子が用意されています。

* [**中間演算子**](#intermediate-operators)は、アップストリーム（上流）のFlowから値を消費して操作を適用し、新しいダウンストリーム（下流）のFlowを返します。
* [**終端演算子**](#terminal-operators)は、アップストリームのFlowを収集（collect）することで、Flowパイプラインの実行をトリガーします。結果の値を返す場合もあります。

[`kotlinx.coroutines`](https://github.com/Kotlin/kotlinx.coroutines) ライブラリには豊富なFlow演算子が用意されていますが、組み込みの演算子では対応できない動作が必要な場合は、独自のカスタム演算子を定義することもできます。

> 以下のセクションでは、組み込み演算子に対応するカスタム実装の例も併せて紹介しています。
>
{style="tip"}

## 中間演算子 {id="intermediate-operators"}

中間演算子は、アップストリームFlowから値を消費する新しいダウンストリームFlowを返します。
最終的な結果をcollectする前に、複数の中間演算子をチェーンしてFlowパイプラインを構築できます。

中間演算子は、その目的に応じて以下のカテゴリに分類できます。

* [**変換演算子**](#transforming-operators): ダウンストリームにemit（送出）する前に値を変換します。
* [**フィルタリングおよびサイズ制限演算子**](#filtering-and-size-limiting-operators): アップストリームのどの値をダウンストリームへ流すかを制御します。
* [**並行処理演算子**](#concurrent-processing-operators): emitとcollectを別々に並行して実行できるようにします。
* [**結合演算子**](#combining-operators): 複数のアップストリームFlowから値をcollectし、1つのダウンストリームFlowにemitします。
* [**ライフサイクル演算子**](#lifecycle-operators): Flowの収集開始時やアップストリームFlowの完了時など、Flowのcollect中における特定のイベントに応じてアクションを実行します。

### 変換演算子 {id="transforming-operators"}

変換演算子は、アップストリームFlowからemitされた値を変換します。
値を別の型に変換したり、値をスキップしたり、追加の値をダウンストリームにemitしたりする用途に使用できます。

> 変換演算子はサスペンディングラムダ（suspending lambda）を受け取るため、そのラムダ内ではemitされた各値を処理しながら中断関数（suspending function）を呼び出すことができます。
> Flowパイプラインに並行性を導入する演算子を使用しない限り、値はシーケンシャル（順次）に処理されます。
>
{style="note"}

[`.transform()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/transform.html) 演算子は汎用的な変換演算子であり、[`.map()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/map.html) や [`.filter()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/filter.html) などのより具体的な変換演算子の基盤として使用できます。

以下は、`.transform()` 演算子を使用して、アップストリームの各値をその数値と同じ回数だけemitする例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// デフォルトの .transform() 演算子の簡略化されたカスタム実装
inline fun <T, R> Flow<T>.myTransform(
    // ダウンストリームに値をemitできるサスペンディングラムダを受け取る
    crossinline transform: suspend FlowCollector<R>.(value: T) -> Unit
): Flow<R> = flow {
    // アップストリームFlowから値をcollectする
    this@myTransform.collect { value ->
        // 変換を適用し、ダウンストリームFlowへ値をemitする
        this@flow.transform(value)
    }
}

// デフォルトの .transform() 演算子を使用する例
suspend fun main() = withContext(Dispatchers.Default) {
    val flow = (0..4).asFlow().transform { value ->
        // 各値をその数値の回数分だけemitする
        repeat(value) {
            emit(value)
        }
    }
    println(flow.toList())
    // [1, 2, 2, 3, 3, 3, 4, 4, 4, 4]
}
```
{kotlin-runnable="true"}

[`.map()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/map.html) 演算子を使用すると、アップストリームの各値を1つのダウンストリームの値に変換できます。

以下は、`.map()` を使用して各値を4倍にする例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// デフォルトの .map() 演算子の簡略化されたカスタム実装
inline fun <T, R> Flow<T>.myMap(
    crossinline transform: suspend (value: T) -> R
): Flow<R> = transform { value ->
    emit(transform(value))
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 各アップストリームの値を4倍にする
    val flow = (0..4).asFlow().map { it * 4 }
    println(flow.toList())
    // [0, 4, 8, 12, 16]
}
//sampleEnd
```
{kotlin-runnable="true"}

条件に一致するアップストリームの値のみをemitするには、[`.filter()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/filter.html) 演算子を使用します。

以下は、`3` で割った余りが `1` になる値のみをemitする例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// デフォルトの .filter() 演算子の簡略化されたカスタム実装
inline fun <T> Flow<T>.myFilter(
    crossinline predicate: suspend (value: T) -> Boolean
): Flow<T> = transform { value ->
    // 条件に一致する値のみをemitする
    if (predicate(value))
        emit(value)
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 3で割った余りが1になる値のみをemitする
    val flow = (0..10).asFlow().filter { it % 3 == 1 }
    println(flow.toList())
    // [1, 4, 7, 10]
}
//sampleEnd
```
{kotlin-runnable="true"}

演算子の中には、値を変換しつつ条件に一致する結果のみをemitすることで、`.map()` と `.filter()` のような他の変換演算子の動作を組み合わせたものもあります。

例えば、[`.mapNotNull()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/map-not-null.html) を使用すると、アップストリームの各値を変換し、null以外の結果のみをemitできます。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// デフォルトの .mapNotNull() 演算子の簡略化されたカスタム実装
inline fun <T, R: Any> Flow<T>.myMapNotNull(
    crossinline transform: suspend (value: T) -> R?
): Flow<R> = transform { value ->
    transform(value)?.let { transformed ->
        emit(transformed)
    }
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 各文字列をDoubleに変換し、変換できない値はスキップする
    val flow = flowOf("1.2", "10", "11", "error", "0.000")
        .mapNotNull { it.toDoubleOrNull() }
    
    println(flow.toList())
    // [1.2, 10.0, 11.0, 0.0]
}
//sampleEnd
```
{kotlin-runnable="true"}

### フィルタリングおよびサイズ制限演算子 {id="filtering-and-size-limiting-operators"}

フィルタリングおよびサイズ制限演算子は、Flowからどの値をダウンストリームに流すかを制御します。
連続する重複値を除外したり、Flowの先頭の値をスキップしたり、指定した個数の値を受け取った後にcollectをキャンセルしたりする用途に使用できます。

連続する重複値を無視するには、[`.distinctUntilChanged()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/distinct-until-changed.html) 演算子を使用します。
直前にemitされた値と異なる場合にのみ値をemitします。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// デフォルトの .distinctUntilChanged() 演算子の簡略化されたカスタムバージョン
fun <T> Flow<T>.myDistinctUntilChanged(): Flow<T> = flow {
    var lastEmitted: Any? = Any() // 自身とのみ等しい値
    this@myDistinctUntilChanged.collect { value ->
        if (lastEmitted != value) {
            this@flow.emit(value)
            lastEmitted = value
        }
    }
}

suspend fun main() = withContext(Dispatchers.Default) {
    // アップストリームFlowから連続する重複した値を除外する
    val flow = flowOf(1, 2, 3, 3, 3, 4, 5, 5, 1).distinctUntilChanged()
    println(flow.toList())
    // [1, 2, 3, 4, 5, 1]
}

```
{kotlin-runnable="true"}

アップストリームFlowからemitされる最初の数個の値をスキップするには、[`.drop()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/drop.html) 演算子を使用できます。
例えば、`.drop(2)` は最初の2つの値をスキップし、残りの値をダウンストリームにemitします。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// デフォルトの .drop() 演算子の簡略化されたカスタムバージョン
fun <T> Flow<T>.myDrop(count: Int): Flow<T> = flow {
    require(count >= 0)
    var elementsAlreadyDropped = 0
    this@myDrop.collect { value ->
        if (elementsAlreadyDropped == count) {
            this@flow.emit(value)
        } else {
            ++elementsAlreadyDropped
        }
    }
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // アップストリームFlowの最初の2つの値をスキップする    
    val flow = flowOf(1, 2, 3, 4, 5).drop(2)
    println(flow.toList())
    // [3, 4, 5]
}
//sampleEnd
```
{kotlin-runnable="true"}

指定した個数の値を受け取った後にcollectをキャンセルするには、[`.take()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/take.html) 演算子を使用します。
以下は、`.take()` 演算子を使用して最初の3つの値のみをcollectする例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.random.*
import java.io.IOException
import kotlin.time.Duration.Companion.milliseconds

// デフォルトの .take() 演算子の簡略化されたカスタムバージョン
fun <T> Flow<T>.myTake(count: Int): Flow<T> = flow {
    require(count > 0)
    val cancellationException = CancellationException()
    var elementsRemaining = count
    try {
        this@myTake.collect {
            emit(it)
            --elementsRemaining
            if (elementsRemaining == 0) {
                // 要求された個数の値を受け取った後、アップストリームFlowをキャンセルする
                throw cancellationException
            }
        }
    } catch (e: Throwable) {
        if (e === cancellationException) {
            // アップストリームFlowのキャンセルに使用されたCancellationExceptionを処理する
            // .myTake() で設定された個数の値に達した後にFlowを完了する
        } else {
            // 予期しない例外を再スローする
            throw e
        }
    }
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // アップストリームFlowから最初の3つの値のみをcollectする
    val flow = (0..1000).asFlow().take(3)

    println(flow.toList())
    // [0, 1, 2]
}
//sampleEnd
```
{kotlin-runnable="true"}

### 並行処理演算子 {id="concurrent-processing-operators"}

デフォルトでは、Flowパイプラインは値をシーケンシャルに処理します。
アップストリームFlowが値をemitし、コレクター（collector）がその値を処理し終えてから次の値がemitされます。

アップストリームFlowとダウンストリームのcollectを並行して実行するには、並行処理演算子を使用してバッファを導入します。
バッファは、アップストリームFlowがemitしたものの、コレクターがまだ処理していない値を保持します。

このバッファを導入する演算子の1つが [`.buffer()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/buffer.html) 演算子です。
バッファの容量や、バッファがいっぱいになったときの挙動を設定できます。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    flow {
        repeat(10) {
            emit(it)
            println("Emitted $it!")
        }
    }
        // コレクターの処理より先行して、アップストリームFlowが最大4つの値をemitできるようにする
        .buffer(4)
        .collect {
            println("Processed $it!")
            delay(20.milliseconds)
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

コレクターの処理速度がアップストリームFlowよりも遅い場合、パイプラインにはまだ処理されていない値を扱う手段が必要になります。

デフォルトでは、コレクターはアップストリームFlowに対して*バックプレッシャー（背圧、backpressure）*を適用します。
この戦略では、バッファがいっぱいになるとアップストリームFlowが中断（suspend）し、コレクターがバッファの空き領域を作ると再開します。

アップストリームFlowを中断させる代わりに値を破棄（ドロップ）するには、[`onBufferOverflow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-buffer-overflow/) パラメータを設定します。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.BufferOverflow
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    flow {
        repeat(10) {
            emit(it)
            println("Emitted $it!")
        }
    }
        // オーバーフローの動作を適用する前に最大4つの値を保持する
        // バッファがいっぱいになった場合、最も古いバッファ値を破棄する
        .buffer(4, onBufferOverflow = BufferOverflow.DROP_OLDEST)
        .collect { value ->
            println("Processed $value!")
            delay(20.milliseconds)
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

また、`buffer(1, onBufferOverflow = BufferOverflow.DROP_OLDEST)` の短縮形である [`.conflate()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/conflate.html) 演算子を使用することもできます。
直前の値がcollectされている間にemitされた値をスキップし、最新の値のみを処理したい場合に使用します。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    flow {
        repeat(10) {
            emit(it)
            println("Emitted $it!")
        }
    }.conflate().collect {
        println("Processed $it!")
        delay(20.milliseconds)
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

`.conflate()` 演算子は、コレクターがどのバッファ値を処理するかにのみ影響します。
すでに開始された処理はキャンセルされません。
処理自体をキャンセルしたい場合は、代わりに [`collectLatest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect-latest.html) を使用してください。

前述の例では、`.buffer()` および `.conflate()` 演算子はコルーチンコンテキストを変更することなく、別のコルーチンでアップストリームFlowを並行して実行します。

アップストリームFlowを異なるコルーチンコンテキストで実行するには、[`.flowOn()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flow-on.html) 演算子を使用します。
これによりディスパッチャが変更される場合、`.flowOn()` は別のコルーチンでアップストリームFlowをcollectし、アップストリームのemitとダウンストリームのcollectの間にバッファを使用します。

以下は、`.flowOn()` を使用してアップストリームFlowを `Dispatchers.IO` で実行する簡略化された例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    flow {
        repeat(10) {
            emit(it)
        }
        println("Finished emitting!")
    }.flowOn(Dispatchers.IO).collect {
        println("Received $it!")
        delay(10.milliseconds)
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

この例では、`.flowOn()` 演算子によって並行したアップストリーム処理を導入できますが、バッファの動作は明示的には設定されていません。

アップストリームFlowのコルーチンコンテキストとバッファの動作の両方を設定するには、`.flowOn()` を `.buffer()` または `.conflate()` と組み合わせます。
これらを一緒に使用すると、演算子の融合（*operator fusion*）が行われ、単一のバッファが共有されます。

以下は、`.flowOn(Dispatchers.IO)` を使用してアップストリームFlowを `Dispatchers.IO` で実行し、`.conflate()` を使用して最新のバッファ値のみを保持する例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.random.Random
import kotlin.time.Duration.Companion.milliseconds
import kotlin.math.round

//sampleStart
fun awaitSensorSignal(): SensorSignal {
    Thread.sleep(10)
    val reading =
        round(Random.nextDouble(25.0, 100.0) * 100.0)/100.0
    println("Measured $reading as the temperature")
    return SensorSignal(temperatureCelsius = reading)
}

data class SensorSignal(
    val temperatureCelsius: Double
)

suspend fun sendLatestTemperature(temperatureCelsius: Double) {
    println("Starting to send $temperatureCelsius...")
    delay(50.milliseconds)
    println("Sent $temperatureCelsius.")
}

suspend fun main() = withContext(Dispatchers.Default) {
    val smartHomeTemperatureFlow = flow {
        while (true) {
            val signal = awaitSensorSignal()
            emit(signal.temperatureCelsius)
            println("Emitted $signal")
        }
    }
        // アップストリームFlowをDispatchers.IOで実行
        .flowOn(Dispatchers.IO)
        // 最新のバッファ値を保持し、古い値は破棄
        .conflate()
        // アップストリームFlowから最初の2つの値をcollect
        .take(2)
        .collect { temperature ->
            println("Received $temperature!")
            sendLatestTemperature(temperature)
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

### 結合演算子 {id="combining-operators"}

結合演算子は、複数のアップストリームFlowから値を消費し、単一のダウンストリームFlowを返します。
コレクターが複数のFlowからの値を必要とする場合に使用します。

2つのアップストリームFlowの値をペアにするには、[`.zip()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/zip.html) 演算子を使用します。
各Flowの1番目の値どうし、2番目の値どうしを順に結合していきます。
結果のFlowは、いずれかのアップストリームFlowが完了した時点で完了します。

例を以下に示します。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.random.Random
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 100ミリ秒ごとにticker値をemitする
    val tickerFlow = flow {
        while (true) {
            emit(Unit)
            delay(100.milliseconds)
        }
    }

    val start = TimeSource.Monotonic.markNow()
    tickerFlow
        // 各tickerのemitを次の数値と結合する
        .zip(flowOf(1, 2, 3)) { _, value ->
            value
        }.collect {
            println("${start.elapsedNow()}: received $it")
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

複数のFlowの最新の値を結合するには、[`.combine()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/combine.html) 演算子を使用します。
いずれかのアップストリームFlowが値をemitするたびに、各アップストリームFlowの最新の値を使用して新しい値をemitします。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

//sampleStart
enum class Theme {
    Dark,
    Light,
}

data class UiState(
    val messages: List<String>,
    val theme: Theme,
)

val messagesFlow = MutableStateFlow(
    listOf(
        "Hello!",
        "Is anyone here?",
    )
)

val themeFlow = MutableStateFlow(
    Theme.Light
)

// 両方のアップストリームFlowからの最新の値を結合する
val uiStateFlow = combine(messagesFlow, themeFlow) { messages, theme ->
    UiState(messages, theme)
}

suspend fun main() {
    withContext(Dispatchers.Default) {
        // 最初の更新が発生する前に購読（subscribe）するため、UNDISPATCHEDを使用する
        val uiUpdateJob = launch(start = CoroutineStart.UNDISPATCHED) {
            uiStateFlow.collect {
                // UIを描画する
                println(it)
            }
        }
        messagesFlow.update { messages -> messages + "I'll be back!" }
        delay(100.milliseconds)
        
        themeFlow.value = Theme.Dark
        delay(100.milliseconds)
        
        uiUpdateJob.cancel()
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

この例では、`combine()` によって `messagesFlow` と `themeFlow` の最新値から `uiStateFlow` が作成されます。
いずれかのアップストリームFlowが更新されると、最新のメッセージとテーマを含む新しい `UiState` がemitされます。

複数のFlowから並行して値をcollectし、それらの値を1つのダウンストリームFlowにemitしたい場合は、[`.merge()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/merge.html) 演算子を使用します。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

//sampleStart
interface UiEvent

class ClickEvent: UiEvent

class RightClickEvent: UiEvent

suspend fun main() {
    withContext(Dispatchers.Default) {

        val clickFlow = MutableSharedFlow<ClickEvent>()
        val rightClickFlow = MutableSharedFlow<RightClickEvent>()

        coroutineScope {
            // 最初の更新が発生する前に購読するため、UNDISPATCHEDを使用する
            val collectJob = launch(start = CoroutineStart.UNDISPATCHED) {

                // 両方のアップストリームFlowを並行してcollectし、その値をダウンストリームにemitする
                merge(clickFlow, rightClickFlow).collect {
                    println("Observed an event: $it")
                }
            }
            clickFlow.emit(ClickEvent())
            delay(100.milliseconds)
            
            clickFlow.emit(ClickEvent())
            delay(100.milliseconds)
            
            rightClickFlow.emit(RightClickEvent())
            delay(100.milliseconds)
            
            collectJob.cancel()
        }
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

### ライフサイクル演算子 {id="lifecycle-operators"}

ライフサイクル演算子は、Flowの収集（collect）中の特定のタイミングで実行されるサスペンディングラムダを受け取ります。
Flowがcollectされる前、各値がemitされる前、collectの完了後、または値がemitされずにFlowが完了したときにロジックを実行するために使用できます。

[`.onStart()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-start.html) 演算子は、アップストリームFlowがcollectされる前にそのラムダを実行します。
emitされる各値の前に実行する必要があるコードには、[`.onEach()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-each.html) を使用します。

> `.onStart()` と同様に、ホットなFlow（hot flow）に対して [`.onSubscription()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-subscription.html) を使用すると、購読者（subscriber）がFlowのcollectを開始した後、emitされた値をcollectする前にコードを実行できます。
>
{style="note"}

以下は、これらの演算子を使用して、collect開始前およびダウンストリームに各値がemitされる前にメッセージを出力する例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// デフォルトの .onStart() 演算子の簡略化されたカスタムバージョン
fun <T> Flow<T>.myOnStart(
    action: suspend FlowCollector<T>.() -> Unit
): Flow<T> = flow {
    this@flow.action()
    this@myOnStart.collect(this@flow)
}

suspend fun main() {
    withContext(Dispatchers.Default) {
        flowOf("Page 1", "Page 2", "Page 3").onStart {
            println("Processing pages!")
        }.onEach {
            println("Emitted $it")
        }.collect {
            println("Collected $it")
        }
    }
}
```
{kotlin-runnable="true"}

collect完了後にコードを実行するには、[`.onCompletion()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-completion.html) 演算子を使用します。
そのラムダは、アップストリームFlowが正常に完了した際にダウンストリームへ値をemitすることもできます。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// デフォルトの .onCompletion() 演算子の簡略化されたカスタムバージョン
fun <T> Flow<T>.myOnCompletion(
    action: suspend FlowCollector<T>.(cause: Throwable?) -> Unit
): Flow<T> = flow {
    var exception: Throwable? = null
    try {
        this@myOnCompletion.collect(this@flow)
    } catch (e: Throwable) {
        // `action` を実行するが、もし `action` が `emit` を呼び出した場合は、そこから `e` をスローする
        FlowCollector<T> { throw e }.action(e)
        throw e
    }
    this@flow.action(null)
}

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        flowOf("Page 1", "Page 2", "Page 3").onCompletion {
            println("Almost done...")
            // アップストリームFlowの完了後に追加の値をemitする
            emit("Last Page!")
        }.collect {
            println("Collected $it")
        }
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

アップストリームFlowが値を1つもemitせずに完了したときにコードを実行するには、[`.onEmpty()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-empty.html) 演算子を使用します。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// デフォルトの .onEmpty() 演算子の簡略化されたカスタムバージョン
fun <T> Flow<T>.myOnEmpty(
    action: suspend FlowCollector<T>.() -> Unit
): Flow<T> = flow {
    var emittedSomething = false
    this@myOnEmpty.collect { value ->
        emittedSomething = true
        this@flow.emit(value)
    }
    if (!emittedSomething) {
        action()
    }
}

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        flowOf("Page 1", "Page 2", "Page 3").onEmpty {
            // アップストリームFlowが値をemitするため、何も出力されない
            println("No pages to load!")
        }.collect()
        flowOf<Int>().onEmpty {
            println("No pages to load!")
            // No pages to load!
        }.collect()
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

## 終端演算子 {id="terminal-operators"}

終端演算子はFlowをcollect（収集）します。
emitされた値を消費したり、collectした値に基づいて結果を返したり、[特定の `CoroutineScope` でFlowをcollect](#collect-a-flow-in-a-specific-coroutinescope) したりするために使用できます。

Flowをcollectするには、[`collect()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect.html) 演算子を使用します。
ラムダを `collect()` に渡すと、emitされた各値を受け取ります。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        flowOf(1, 2, 3).collect {
            println("Collected $it!")
        }
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

また、ラムダなしで `collect()` を呼び出すこともできます。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        flowOf(1, 2, 3).onEach {
            println("Collected $it!")
        }.collect()
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

Flowをcollectしつつ、新しい値がemitされたときに未完了の処理をキャンセルしたい場合は、[`collectLatest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect-latest.html) 演算子を使用します。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        flow {
            println("Emitting Page 1")
            emit("Page 1")
            delay(50.milliseconds)
            println("Emitting Page 2 in quick succession")
            emit("Page 2")
            delay(200.milliseconds)
            println("Emitting Page 3")
            emit("Page 3")
        }.flowOn(Dispatchers.IO).collectLatest {
            println("Starting to process $it!")
            try {
                delay(100.milliseconds)
            } catch (e: CancellationException) {
                println("Canceled processing $it.")
                throw e
            }
            println("Done processing!")
        }
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

終端演算子の中には、Flowをcollectし、収集された値に基づいて結果を返すものもあります。
例えば、[`.first()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/first.html) 演算子を使用すると、最初にemitされた値を返した後にcollectをキャンセルできます。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

suspend fun main() { 
    withContext(Dispatchers.Default) {
        val firstValue = flowOf(1, 2, 3).first()

        println(firstValue)
        // 1
    }
}
```
{kotlin-runnable="true"}

[`.toList()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-list.html) や [`.toSet()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-set.html) 演算子を使用すると、emitされた値をコレクションに収集できます。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// デフォルトの .toList() 演算子の簡略化されたカスタム実装
suspend fun <T> Flow<T>.myToList(): List<T> = buildList {
    this@myToList.collect { value ->
        // emitされた各値を結果のリストに追加する
        add(value)
    }
}

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        val list = flowOf(1, 2, 3).toList()
        println(list)
        // [1, 2, 3]

        val set = flowOf(1, 2, 2, 3).toSet()
        println(set)
        // [1, 2, 3]
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

emitされた値を1つの結果にまとめるには、[`.reduce()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/reduce.html) または [`.fold()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/fold.html) 演算子を使用します。
`.fold()` 演算子は指定された初期値を使用しますが、`.reduce()` 演算子は代わりに最初にemitされた値を初期値として使用します。

例を以下に示します。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        // 最初にemitされた値を初期値として使用
        val reduced = flowOf(1, 2, 3).reduce { accumulator, value ->
            accumulator + value
        }

        // 指定された初期値から開始
        val folded = flowOf(1, 2, 3).fold(2) { accumulator, value ->
            accumulator + value
        }

        println(reduced)
        // 6

        println(folded)
        // 8
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

### 特定の `CoroutineScope` でFlowをcollectする {id="collect-a-flow-in-a-specific-coroutinescope"}

画面やその他の生存期間の長いオブジェクトがFlowの値を必要とする場合、そのオブジェクトの `CoroutineScope` でコレクターを開始します。
これにより、オブジェクトが破棄されたときにそのオブジェクトの `CoroutineScope` をキャンセルすることで、Flowの収集も確実にキャンセルされるようになります。

特定の `CoroutineScope` でFlowをcollectするには、[`.launchIn()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/launch-in.html) 終端演算子を使用します。
この演算子は、collectを行うコルーチンの `Job` を返します。

以下は、画面が `StateFlow` から値をcollectし、画面が閉じたときにcollectコルーチンを停止する例です。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// デフォルトの .launchIn() 演算子の簡略化されたカスタムバージョン
fun <T> Flow<T>.myLaunchIn(scope: CoroutineScope): Job = scope.launch {
    this@myLaunchIn.collect()
}

//sampleStart
data class Coordinate(val x: Int, val y: Int)

class MyScreen(val scope: CoroutineScope) {
    private val _mousePosition =
        MutableStateFlow<Coordinate>(Coordinate(0, 0))
    val mousePosition get() = _mousePosition.asStateFlow()

    init {
        // 画面の CoroutineScope で StateFlow の収集を開始する
        mousePosition.onEach {
            updateStatusBar()
        }.launchIn(scope)
    }

    fun moveMouse(newCoordinate: Coordinate) {
        _mousePosition.value = newCoordinate
    }

    private fun updateStatusBar() {
        println("Mouse is at ${_mousePosition.value}")
    }
}

suspend fun main() {
    withContext(Dispatchers.Default) {
        val childScope = CoroutineScope(
            currentCoroutineContext() + Job(currentCoroutineContext()[Job])
        )
        val screen = MyScreen(childScope)
        delay(100.milliseconds)
        
        screen.moveMouse(Coordinate(10, 15))
        delay(100.milliseconds)
        
        screen.moveMouse(Coordinate(1, 3))
        delay(100.milliseconds)
        
        childScope.cancel()
    }
}
//sampleEnd
```
{kotlin-runnable="true"}