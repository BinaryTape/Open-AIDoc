<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: Flow 运算符)

Flow 运算符可用于转换和处理 flow 流水线中的值。
Kotlin 提供了两种主要的 flow 运算符：

* [**中间运算符**](#intermediate-operators)返回一个新的下游 flow，该 flow 消费来自上游 flow 的值并对其应用操作。
* [**末端运算符**](#terminal-operators)通过收集上游 flow 来触发 flow 流水线的执行。它们也可能会返回一个结果。

尽管 [`kotlinx.coroutines`](https://github.com/Kotlin/kotlinx.coroutines) 库提供了丰富的 flow 运算符，但当你需要内置运算符未提供的行为时，也可以自定义运算符。

> 以下各节不仅介绍了对应的内置运算符，还提供了自定义实现的示例。
>
{style="tip"}

## 中间运算符 {id="intermediate-operators"}

中间运算符会返回一个新的下游 flow，该 flow 消费来自上游 flow 的值。
你可以在收集最终结果之前链式调用多个中间运算符，以构建一条 flow 流水线。

按用途，中间运算符可分为以下几类：

* [**转换运算符**](#transforming-operators)：在将值发射到下游之前对其进行转换。
* [**过滤与大小限制运算符**](#filtering-and-size-limiting-operators)：控制哪些上游值可以继续传递到下游。
* [**并发处理运算符**](#concurrent-processing-operators)：使发射操作与收集操作分开运行。
* [**组合运算符**](#combining-operators)：从多个上游 flow 收集值并将它们发射到一个下游 flow 中。
* [**生命周期运算符**](#lifecycle-operators)：在 flow 收集过程中的特定事件（例如收集开始或上游 flow 完成时）触发响应操作。

### 转换运算符 {id="transforming-operators"}

转换运算符用于转换上游 flow 发射的值。
你可以使用它们将值转换为另一种类型、跳过某些值，或向下游发射额外的值。

> 转换运算符接受挂起 lambda表达式，因此它们的 lambda 可以在处理每个发射的值时调用挂起函数。
> 除非 flow 流水线使用了引入并发的运算符，否则它们仍会按顺序处理值。
>
{style="note"}

[`.transform()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/transform.html) 运算符是一种通用的转换运算符，你可以将其用作更具体的转换运算符（如 [`.map()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/map.html) 和 [`.filter()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/filter.html)）的基础。

以下示例使用 `.transform()` 运算符，将每个上游值发射与其数值相同的次数：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// 默认 .transform() 运算符的简化自定义实现
inline fun <T, R> Flow<T>.myTransform(
    // 接受一个可以向下游发射值的挂起 lambda 表达式
    crossinline transform: suspend FlowCollector<R>.(value: T) -> Unit
): Flow<R> = flow {
    // 从上游 flow 收集值
    this@myTransform.collect { value ->
        // 应用转换并将值发射到下游 flow
        this@flow.transform(value)
    }
}

// 使用默认的 .transform() 运算符
suspend fun main() = withContext(Dispatchers.Default) {
    val flow = (0..4).asFlow().transform { value ->
        // 将每个值发射与其数值相同的次数
        repeat(value) {
            emit(value)
        }
    }
    println(flow.toList())
    // [1, 2, 2, 3, 3, 3, 4, 4, 4, 4]
}
```
{kotlin-runnable="true"}

你可以使用 [`.map()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/map.html) 运算符将每个上游值转换为一个下游值。

以下示例使用 `.map()` 将每个值乘以 4：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// 默认 .map() 运算符的简化自定义实现
inline fun <T, R> Flow<T>.myMap(
    crossinline transform: suspend (value: T) -> R
): Flow<R> = transform { value ->
    emit(transform(value))
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 将每个上游值乘以 4
    val flow = (0..4).asFlow().map { it * 4 }
    println(flow.toList())
    // [0, 4, 8, 12, 16]
}
//sampleEnd
```
{kotlin-runnable="true"}

如果仅发射符合条件的上游值，请使用 [`.filter()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/filter.html) 运算符。

以下示例仅发射除以 `3` 余 `1` 的值：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// 默认 .filter() 运算符的简化自定义实现
inline fun <T> Flow<T>.myFilter(
    crossinline predicate: suspend (value: T) -> Boolean
): Flow<T> = transform { value ->
    // 仅发射符合条件的值
    if (predicate(value))
        emit(value)
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 仅发射除以 3 余 1 的值
    val flow = (0..10).asFlow().filter { it % 3 == 1 }
    println(flow.toList())
    // [1, 4, 7, 10]
}
//sampleEnd
```
{kotlin-runnable="true"}

某些运算符可以结合其他转换运算符（例如 `.map()` 和 `.filter()`）的行为，通过对值进行转换并仅发射符合条件的结果。

例如，使用 [`.mapNotNull()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/map-not-null.html) 转换每个上游值并仅发射非 null 结果：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// 默认 .mapNotNull() 运算符的简化自定义实现
inline fun <T, R: Any> Flow<T>.myMapNotNull(
    crossinline transform: suspend (value: T) -> R?
): Flow<R> = transform { value ->
    transform(value)?.let { transformed ->
        emit(transformed)
    }
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 将每个字符串转换为 Double 并跳过无法转换的值
    val flow = flowOf("1.2", "10", "11", "error", "0.000")
        .mapNotNull { it.toDoubleOrNull() }
    
    println(flow.toList())
    // [1.2, 10.0, 11.0, 0.0]
}
//sampleEnd
```
{kotlin-runnable="true"}

### 过滤与大小限制运算符 {id="filtering-and-size-limiting-operators"}

过滤与大小限制运算符控制 flow 中的哪些值可以继续传递到下游。
你可以使用它们来去除连续重复的值、跳过 flow 开头的值，或在达到指定数量的值后取消收集。

若要忽略连续重复的值，请使用 [`.distinctUntilChanged()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/distinct-until-changed.html) 运算符。
它仅在当前值与先前发射的值不同时才会发射：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// 默认 .distinctUntilChanged() 运算符的简化自定义版本
fun <T> Flow<T>.myDistinctUntilChanged(): Flow<T> = flow {
    var lastEmitted: Any? = Any() // 一个仅与自身相等的值
    this@myDistinctUntilChanged.collect { value ->
        if (lastEmitted != value) {
            this@flow.emit(value)
            lastEmitted = value
        }
    }
}

suspend fun main() = withContext(Dispatchers.Default) {
    // 移除上游 flow 中连续重复的值
    val flow = flowOf(1, 2, 3, 3, 3, 4, 5, 5, 1).distinctUntilChanged()
    println(flow.toList())
    // [1, 2, 3, 4, 5, 1]
}

```
{kotlin-runnable="true"}

你可以使用 [`.drop()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/drop.html) 运算符跳过上游 flow 发射的前几个值。
例如，`.drop(2)` 会跳过前两个值，并将其余值发射到下游：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// 默认 .drop() 运算符的简化自定义版本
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
    // 跳过来自上游 flow 的前两个值    
    val flow = flowOf(1, 2, 3, 4, 5).drop(2)
    println(flow.toList())
    // [3, 4, 5]
}
//sampleEnd
```
{kotlin-runnable="true"}

若要在获取固定数量的值后取消收集，请使用 [`.take()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/take.html) 运算符。
以下示例使用 `.take()` 运算符仅收集前三个值：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.random.*
import java.io.IOException
import kotlin.time.Duration.Companion.milliseconds

// 默认 .take() 运算符的简化自定义版本
fun <T> Flow<T>.myTake(count: Int): Flow<T> = flow {
    require(count > 0)
    val cancellationException = CancellationException()
    var elementsRemaining = count
    try {
        this@myTake.collect {
            emit(it)
            --elementsRemaining
            if (elementsRemaining == 0) {
                // 在达到所请求的值数量后取消上游 flow
                throw cancellationException
            }
        }
    } catch (e: Throwable) {
        if (e === cancellationException) {
            // 处理用于取消上游 flow 的 CancellationException
            // 在 .myTake() 达到设定数量的值后完成 flow
        } else {
            // 重新抛出非预期异常
            throw e
        }
    }
}

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 仅从上游 flow 收集前三个值
    val flow = (0..1000).asFlow().take(3)

    println(flow.toList())
    // [0, 1, 2]
}
//sampleEnd
```
{kotlin-runnable="true"}

### 并发处理运算符 {id="concurrent-processing-operators"}

默认情况下，flow 流水线按顺序处理值。
上游 flow 发射一个值，收集器处理该值后才会发射下一个值。

若要使上游 flow 与下游收集并发运行，可以使用并发处理运算符引入缓冲区。
缓冲区用于存储上游 flow 已发射但收集器尚未处理的值。

引入此缓冲区的一个运算符是 [`.buffer()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/buffer.html) 运算符。
它允许你配置缓冲区容量以及缓冲区已满时的处理方式，例如：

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
        // 允许上游 flow 比收集器提前发射最多四个值
        .buffer(4)
        .collect {
            println("Processed $it!")
            delay(20.milliseconds)
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

当收集器的速度慢于上游 flow 时，流水线需要某种方式来处理收集器尚未处理的值。

默认情况下，收集器会对上游 flow 应用*背压*。
采用这种策略时，上游 flow 会在缓冲区满时挂起，并在收集器释放空间后恢复执行。

若要丢弃值而不是挂起上游 flow，请设置 [`onBufferOverflow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-buffer-overflow/) 参数：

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
        // 在应用溢出策略之前最多存储四个值
        // 缓冲区已满时丢弃最旧的已缓冲值
        .buffer(4, onBufferOverflow = BufferOverflow.DROP_OLDEST)
        .collect { value ->
            println("Processed $value!")
            delay(20.milliseconds)
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

你还可以使用 [`.conflate()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/conflate.html) 运算符，它是 `buffer(1, onBufferOverflow = BufferOverflow.DROP_OLDEST)` 的简写形式。
当你只想处理最新值，并跳过在上一个值收集期间发射的值时，可以使用它：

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

`.conflate()` 运算符仅影响收集器处理哪些已缓冲的值。
它不会取消已经开始的处理。
若要实现该效果，请改用 [`collectLatest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect-latest.html)。

在前面的示例中，`.buffer()` 和 `.conflate()` 运算符在独立的协程中并发运行上游 flow，而不会改变其协程上下文。

若要在不同的协程上下文中运行上游 flow，请使用 [`.flowOn()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flow-on.html) 运算符。
如果这改变了调度器，`.flowOn()` 将在单独的协程中收集上游 flow，并在上游发射与下游收集之间使用缓冲区。

以下是一个简化的示例，使用 `.flowOn()` 在 `Dispatchers.IO` 中运行上游 flow：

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

在此示例中，`.flowOn()` 运算符可以引入并发的上游处理，但未显式配置缓冲区行为。

若要同时配置上游 flow 的协程上下文和缓冲区行为，可以将 `.flowOn()` 与 `.buffer()` 或 `.conflate()` 结合使用。
当一起使用这些运算符时，运算符会执行*运算符融合*并共享单个缓冲区。

以下示例使用 `.flowOn(Dispatchers.IO)` 在 `Dispatchers.IO` 中运行上游 flow，并使用 `.conflate()` 保留最新的已缓冲值：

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
        // 在 Dispatchers.IO 中运行上游 flow
        .flowOn(Dispatchers.IO)
        // 保留最新的已缓冲值并丢弃较旧的值
        .conflate()
        // 从上游 flow 收集前两个值
        .take(2)
        .collect { temperature ->
            println("Received $temperature!")
            sendLatestTemperature(temperature)
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

### 组合运算符 {id="combining-operators"}

组合运算符消费来自多个上游 flow 的值，并返回单个下游 flow。
当收集器需要来自多个 flow 的值时，可以使用它们。

若要配对来自两个上游 flow 的值，请使用 [`.zip()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/zip.html) 运算符。
它组合每个 flow 的第一个值，然后是每个 flow 的第二个值，依此类推。
只要其中一个上游 flow 完成，所生成的 flow 就会立即完成。

示例如下：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.random.Random
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

//sampleStart
suspend fun main() = withContext(Dispatchers.Default) {
    // 每 100 毫秒发射一次定时信号值
    val tickerFlow = flow {
        while (true) {
            emit(Unit)
            delay(100.milliseconds)
        }
    }

    val start = TimeSource.Monotonic.markNow()
    tickerFlow
        // 将每次定时发射与下一个数字组合
        .zip(flowOf(1, 2, 3)) { _, value ->
            value
        }.collect {
            println("${start.elapsedNow()}: received $it")
        }
}
//sampleEnd
```
{kotlin-runnable="true"}

若要组合来自多个 flow 的最新值，请使用 [`.combine()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/combine.html) 运算符。
当任何一个上游 flow 发射值时，它都会使用每个上游 flow 的最新值发射一个新值：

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

// 组合两个上游 flow 的最新值
val uiStateFlow = combine(messagesFlow, themeFlow) { messages, theme ->
    UiState(messages, theme)
}

suspend fun main() {
    withContext(Dispatchers.Default) {
        // 使用 UNDISPATCHED 在第一次更新发生之前进行订阅
        val uiUpdateJob = launch(start = CoroutineStart.UNDISPATCHED) {
            uiStateFlow.collect {
                // 绘制 UI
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

在此示例中，`combine()` 根据 `messagesFlow` 和 `themeFlow` 的最新值创建了 `uiStateFlow`。
更新任一上游 flow 都会发射包含最新消息和主题的全新 `UiState`。

如果你希望并发地从多个 flow 中收集值并将它们的值发射到一个下游 flow 中，请使用 [`.merge()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/merge.html) 运算符：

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
            // 使用 UNDISPATCHED 在第一次更新发生之前进行订阅
            val collectJob = launch(start = CoroutineStart.UNDISPATCHED) {

                // 并发收集两个上游 flow 并将它们的值发射到下游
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

### 生命周期运算符 {id="lifecycle-operators"}

生命周期运算符接受一个挂起 lambda 表达式，该表达式在 flow 收集过程中的特定时刻运行。
你可以使用它们在 flow 被收集前、每个值被发射前、收集完成后，或 flow 未发射任何值便完成时执行逻辑。

[`.onStart()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-start.html) 运算符在上游 flow 被收集之前运行其 lambda。
对于需要在每个值发射之前运行的代码，请使用 [`.onEach()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-each.html)。

> 与 `.onStart()` 类似，对于热流，你可以使用 [`.onSubscription()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-subscription.html) 在订阅者开始收集 flow 之后、但在收集到任何发射的值之前运行代码。
>
{style="note"}

以下示例使用这些运算符在收集开始前以及每个值发射到下游前打印消息：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// 默认 .onStart() 运算符的简化自定义版本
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

若要在收集完成后运行代码，请使用 [`.onCompletion()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-completion.html) 运算符。
当上游 flow 成功完成时，其 lambda 表达式可以向下游发射值，例如：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// 默认 .onCompletion() 运算符的简化自定义版本
fun <T> Flow<T>.myOnCompletion(
    action: suspend FlowCollector<T>.(cause: Throwable?) -> Unit
): Flow<T> = flow {
    var exception: Throwable? = null
    try {
        this@myOnCompletion.collect(this@flow)
    } catch (e: Throwable) {
        // 运行 `action`，但如果 `action` 调用了 `emit`，则从中抛出 `e`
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
            // 在上游 flow 完成后发射一个额外的值
            emit("Last Page!")
        }.collect {
            println("Collected $it")
        }
    }
}
//sampleEnd
```
{kotlin-runnable="true"}

若要在上游 flow 未发射任何值即完成时运行代码，请使用 [`.onEmpty()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/on-empty.html) 运算符：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// 默认 .onEmpty() 运算符的简化自定义版本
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
            // 不会打印任何内容，因为上游 flow 发射了值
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

## 末端运算符 {id="terminal-operators"}

末端运算符用于收集 flow。
你可以使用它们来消费发射的值、根据收集到的值返回结果，或[在指定的 `CoroutineScope` 中收集 flow](#collect-a-flow-in-a-specific-coroutinescope)。

若要收集 flow，请使用 [`collect()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect.html) 运算符。
如果向 `collect()` 传递一个 lambda，它将接收每个发射的值：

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

你也可以在不传入 lambda 的情况下调用 `collect()`：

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

如果你希望收集 flow，但在发射新值时取消未完成的工作，请使用 [`collectLatest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect-latest.html) 运算符：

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

某些末端运算符会收集 flow 并根据收集到的值返回一个结果。
例如，你可以使用 [`.first()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/first.html) 运算符返回第一个发射的值，然后取消收集：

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

你可以使用 [`.toList()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-list.html) 或 [`.toSet()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-set.html) 运算符将发射的值收集到一个集合中：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

// 默认 .toList() 运算符的简化自定义实现
suspend fun <T> Flow<T>.myToList(): List<T> = buildList {
    this@myToList.collect { value ->
        // 将每个发射的值添加到结果列表中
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

若要将发射的值合并为单个结果，请使用 [`.reduce()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/reduce.html) 或 [`.fold()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/fold.html) 运算符。
`.fold()` 运算符使用你提供的值作为其初始值，而 `.reduce()` 运算符则使用第一个发射的值作为初始值。

示例如下：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

//sampleStart
suspend fun main() {
    withContext(Dispatchers.Default) {
        // 使用第一个发射的值作为初始值
        val reduced = flowOf(1, 2, 3).reduce { accumulator, value ->
            accumulator + value
        }

        // 从提供的初始值开始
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

### 在指定的 `CoroutineScope` 中收集 flow {id="collect-a-flow-in-a-specific-coroutinescope"}

当某个界面或另一个长生命周期对象需要来自 flow 的值时，请在该对象的 `CoroutineScope` 中启动收集器。
这可以确保当该对象被销毁并取消其 `CoroutineScope` 时，收集操作也会随之取消。

若要在指定的 `CoroutineScope` 中收集 flow，请使用 [`.launchIn()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/launch-in.html) 末端运算符。
该运算符会返回用于收集的协程的 `Job`。

以下示例演示了一个界面从 `StateFlow` 收集值，并在界面关闭时停止收集协程：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.TimeSource

// 默认 .launchIn() 运算符的简化自定义版本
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
        // 在界面的 CoroutineScope 中开始收集 StateFlow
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