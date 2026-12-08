<!--- TEST_NAME ChannelsGuideTest -->
<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 通道)

Deferred 值提供了一种在协程之间传输单个值的便捷方式。
而通道（Channel）则提供了一种传输数据流（stream of values）的方式。

## 通道基础 {id="channel-basics"}

[通道](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/)是允许在协程之间传递数据的通信原语。一个协程可以向通道*发送*（send）某些信息，而另一个协程可以从该通道中*接收*（receive）这些信息。

![使用通道](using-channel.png)

示例如下：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        // 这可能是消耗大量 CPU 的计算或异步逻辑，
        // 这里我们只发送 5 个平方数
        for (x in 1..5) channel.send(x * x)
    }
    // 这里我们打印接收到的 5 个整数：
    repeat(5) { println(channel.receive()) }
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-01.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-01.kt)获取完整代码。
>
{style="note"}

该代码的输出为：

```text
1
4
9
16
25
Done!
```

<!--- TEST -->

发送（生产）信息的协程通常被称为生产者（producer），而接收（消费）信息的协程被称为消费者（consumer）。一个或多个协程可以向同一个通道发送信息，同时也可以有一个或多个协程从该通道接收数据：

![在多个协程中使用通道](using-channel-many-coroutines.png)

当多个协程从同一个通道接收信息时，每个元素只会被其中一个消费者处理一次。一旦元素被处理，它就会立即从通道中移除。

通道在概念上与 `BlockingQueue` 非常相似。一个关键的区别在于，通道没有阻塞的 `put` 操作，而是具有挂起的 [send][SendChannel.send]；没有阻塞的 `take` 操作，而是具有挂起的 [receive][ReceiveChannel.receive]。

### 通道接口 {id="channel-interfaces"}

`Channel` 由三个不同的接口表示：`SendChannel`、`ReceiveChannel` 和 `Channel`，其中后者继承了前两者。通常，您会创建一个通道，并将其作为 `SendChannel` 实例提供给生产者，以便只有它们可以向通道发送信息。
您将通道作为 `ReceiveChannel` 实例提供给消费者，以便只有它们可以从中接收信息。`send` 和 `receive` 方法均声明为 `suspend`：

```kotlin
interface SendChannel<in E> {
    suspend fun send(element: E)
    fun close(): Boolean
}

interface ReceiveChannel<out E> {
    suspend fun receive(): E
}

interface Channel<E> : SendChannel<E>, ReceiveChannel<E>
```

生产者可以关闭通道，以指示不再有后续元素到来。

## 通道类型 {id="channel-types"}

该库中定义了几种类型的通道。它们的区别在于内部可以存储多少个元素，以及 `send()` 调用是否会被挂起。
对于所有通道类型，`receive()` 调用的行为都是相似的：如果通道非空，它就会接收一个元素；否则，它会被挂起。

<deflist collapsible="true">
   <def title="无限通道 (Unlimited channel)" id="unlimited-channel">
       <p>无限通道是与队列最接近的类比：生产者可以向此通道发送元素，并且通道容量会无限增长。<code>send()</code> 调用永远不会被挂起。
如果程序耗尽内存，您将收到 <code>OutOfMemoryException</code>。
无限通道与队列的区别在于，当消费者尝试从空通道接收数据时，它会被挂起，直到有新元素被发送进来。</p>
       <img src="unlimited-channel.png" alt="无限通道" width="500"/>
   </def>
   <def title="缓冲通道 (Buffered channel)" id="buffered-channel">
       <p>缓冲通道的大小受指定数量的限制。
生产者可以向此通道发送元素，直到达到大小限制。所有元素都会在内部存储。
当通道已满时，针对它的下一个 <code>send()</code> 调用将被挂起，直到有更多空闲空间可用。</p>
       <img src="buffered-channel.png" alt="缓冲通道" width="500"/>
   </def>
   <def title="会合通道 (Rendezvous channel)" id="rendezvous-channel">
       <p>“会合 (Rendezvous)”通道是没有缓冲区的通道，等同于大小为零的缓冲通道。
其中一个函数（<code>send()</code> 或 <code>receive()</code>）总是会被挂起，直到另一个函数被调用。</p>
       <p>如果调用了 <code>send()</code> 函数，但没有挂起的 <code>receive()</code> 调用准备好处理该元素，则 <code>send()</code>
会被挂起。同样地，如果调用了 <code>receive()</code> 函数且通道为空，换句话说，没有挂起的 <code>send()</code> 调用准备好发送该元素，则 <code>receive()</code> 调用会被挂起。</p>
       <p>“会合 (rendezvous)”这个名称（“在约定的时间和地点会面”）指的是 <code>send()</code> 和 <code>receive()</code> 应该“按时相遇”。</p>
       <img src="rendezvous-channel.png" alt="会合通道" width="500"/>
   </def>
   <def title="合并通道 (Conflated channel)" id="conflated-channel">
       <p>发送到合并通道的新元素将覆盖先前发送的元素，因此接收者将始终只能获取到最新的元素。<code>send()</code> 调用永远不会被挂起。</p>
       <img src="conflated-channel.gif" alt="合并通道" width="500"/>
   </def>
</deflist>

创建通道时，请指定其类型或缓冲区大小（如果需要缓冲通道）：

```kotlin
val rendezvousChannel = Channel<String>()
val bufferedChannel = Channel<String>(10)
val conflatedChannel = Channel<String>(CONFLATED)
val unlimitedChannel = Channel<String>(UNLIMITED)
```

默认情况下，`Channel()` 函数会创建一个“会合 (Rendezvous)”通道，下面的大多数示例都使用这种类型。
有关使用缓冲区的示例，请参阅[缓冲通道](#buffered-channels)。

<!--- CLEAR -->

## 通道的关闭与迭代 {id="closing-and-iteration-over-channels"}

与队列不同，通道可以被关闭以指示不再有后续元素到来。
在接收端，使用常规的 `for` 循环从通道中接收元素是非常方便的。
 
从概念上讲，[close][SendChannel.close] 类似于向通道发送一个特殊的关闭令牌（close token）。
一旦接收到该关闭令牌，迭代就会停止，因此可以保证在关闭之前发送的所有元素都能被正常接收：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        for (x in 1..5) channel.send(x * x)
        channel.close() // 发送完毕
    }
    // 这里我们使用 `for` 循环打印接收到的值（直到通道关闭）
    for (y in channel) println(y)
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-02.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-02.kt)获取完整代码。
>
{style="note"}

<!--- TEST 
1
4
9
16
25
Done!
-->

## 构建通道生产者 {id="building-channel-producers"}

协程生产一系列元素的模式非常普遍。
这是并发代码中常见的*生产者-消费者*模式的一部分。
您可以将这种生产者抽象为一个将通道作为形参的函数，但这违背了“结果应由函数返回”的常理。

有一个便捷的协程构建器名为 [produce]，可以让您在生产者端轻松正确地实现这一点；还有一个扩展函数 [consumeEach]，它在消费者端替代了 `for` 循环：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
fun CoroutineScope.produceSquares(): ReceiveChannel<Int> = produce {
    for (x in 1..5) send(x * x)
}

fun main() = runBlocking {
    val squares = produceSquares()
    squares.consumeEach { println(it) }
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-03.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-03.kt)获取完整代码。
>
{style="note"}

<!--- TEST 
1
4
9
16
25
Done!
-->

## 管道 {id="pipelines"}

管道（Pipeline）是一种模式，其中一个协程正在生产（可能是无限的）数据流：

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 从 1 开始的无限整数流
}
```

而另一个或多个协程正在消费该流，进行某些处理，并生产其他结果。
在下面的示例中，数字仅被求平方：

```kotlin
fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```

主代码启动并连接整个管道：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val numbers = produceNumbers() // 生产从 1 开始的整数
    val squares = square(numbers) // 对整数求平方
    repeat(5) {
        println(squares.receive()) // 打印前五个
    }
    println("Done!") // 完成
    coroutineContext.cancelChildren() // 取消子协程
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 从 1 开始的无限整数流
}

fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-04.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-04.kt)获取完整代码。
>
{style="note"}

<!--- TEST 
1
4
9
16
25
Done!
-->

> 所有创建协程的函数都被定义为 [CoroutineScope] 上的扩展，
> 这样我们就可以依靠[结构化并发](composing-suspending-functions.md#structured-concurrency-with-async)来确保应用程序中不会存在残留的全局协程。
>
{style="note"}

## 使用管道计算素数 {id="prime-numbers-with-pipeline"}

让我们来看一个使用协程管道生成素数的极致示例。我们从一个无限数字序列开始。

```kotlin
fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // 从 start 开始的无限整数流
}
```

以下管道阶段会过滤传入的数字流，去除所有可被给定素数整除的数字：

```kotlin
fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```

现在我们通过从 2 开始启动一个数字流，从当前通道中取出一个素数，并为找到的每个素数启动新的管道阶段来构建我们的管道：
 
```
numbersFrom(2) -> filter(2) -> filter(3) -> filter(5) -> filter(7) ... 
```
 
以下示例打印了前十个素数，
整个管道都在主线程的上下文中运行。由于所有协程都在主 [runBlocking] 协程的作用域中启动，
我们无需显式保留已启动的所有协程的列表。
在打印了前十个素数后，我们使用 [cancelChildren][kotlin.coroutines.CoroutineContext.cancelChildren] 扩展函数来取消所有的子协程。

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    var cur = numbersFrom(2)
    repeat(10) {
        val prime = cur.receive()
        println(prime)
        cur = filter(cur, prime)
    }
    coroutineContext.cancelChildren() // 取消所有子协程以允许 main 结束
//sampleEnd    
}

fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // 从 start 开始的无限整数流
}

fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-05.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-05.kt)获取完整代码。
>
{style="note"}

该代码的输出为：

```text
2
3
5
7
11
13
17
19
23
29
```

<!--- TEST -->

请注意，您可以使用标准库中的 [`iterator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.sequences/iterator.html) 协程构建器来构建相同的管道。
将 `produce` 替换为 `iterator`，将 `send` 替换为 `yield`，将 `receive` 替换为 `next`，将 `ReceiveChannel` 替换为 `Iterator`，并省去协程作用域。您也不再需要 `runBlocking`。
然而，如上所示使用通道构建管道的好处在于，如果您在 [Dispatchers.Default] 上下文中运行它，它实际上可以利用多个 CPU 核心。

无论如何，这都是一种极其不切实际的寻找素数的方法。在实践中，管道确实涉及一些其他挂起调用（例如对远程服务的异步调用），并且这些管道不能使用 `sequence`/`iterator` 构建，因为它们不像完全异步的 `produce` 那样允许任意挂起。
 
## 扇出 (Fan-out) {id="fan-out"}

多个协程可以从同一个通道接收数据，从而在它们之间分配工作。
让我们从一个定期生产整数（每秒生产十个数字）的生产者协程开始：

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 从 1 开始
    while (true) {
        send(x++) // 生产下一个
        delay(100) // 等待 0.1 秒
    }
}
```

然后我们可以有几个处理器（processor）协程。在此示例中，它们仅打印自己的 id 和接收到的数字：

```kotlin
fun CoroutineScope.launchProcessor(id: Int, channel: ReceiveChannel<Int>) = launch {
    for (msg in channel) {
        println("Processor #$id received $msg")
    }    
}
```

现在让我们启动五个处理器并让它们工作将近一秒钟。看看会发生什么：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val producer = produceNumbers()
    repeat(5) { launchProcessor(it, producer) }
    delay(950)
    producer.cancel() // 取消生产者协程，从而终止它们全部
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 从 1 开始
    while (true) {
        send(x++) // 生产下一个
        delay(100) // 等待 0.1 秒
    }
}

fun CoroutineScope.launchProcessor(id: Int, channel: ReceiveChannel<Int>) = launch {
    for (msg in channel) {
        println("Processor #$id received $msg")
    }    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-06.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-06.kt)获取完整代码。
>
{style="note"}

输出将类似于以下内容，不过接收每个特定整数的处理器 id 可能会有所不同：

```text
Processor #2 received 1
Processor #4 received 2
Processor #0 received 3
Processor #1 received 4
Processor #3 received 5
Processor #2 received 6
Processor #4 received 7
Processor #0 received 8
Processor #1 received 9
Processor #3 received 10
```

<!--- TEST lines.size == 10 && lines.withIndex().all { (i, line) -> line.startsWith("Processor #") && line.endsWith(" received ${i + 1}") } -->

请注意，取消生产者协程会关闭其通道，从而最终终止处理器协程正在进行的通道迭代。

此外，还要注意我们在 `launchProcessor` 代码中是如何显式使用 `for` 循环迭代通道以执行扇出的。
与 `consumeEach` 不同，在多个协程中使用这种 `for` 循环模式是绝对安全的。如果其中一个处理器协程失败，其他协程仍将继续处理通道，而通过 `consumeEach` 编写的处理器在其正常或异常完成时总是会消费（取消）底层通道。

## 扇入 (Fan-in) {id="fan-in"}

多个协程可以向同一个通道发送数据。
例如，假设我们有一个字符串通道，以及一个以指定延迟向此通道重复发送指定字符串的挂起函数：

```kotlin
suspend fun sendString(channel: SendChannel<String>, s: String, time: Long) {
    while (true) {
        delay(time)
        channel.send(s)
    }
}
```

现在，让我们看看启动几个发送字符串的协程时会发生什么（在此示例中，我们在主线程的上下文中将它们作为主协程的子协程启动）：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<String>()
    launch { sendString(channel, "foo", 200L) }
    launch { sendString(channel, "BAR!", 500L) }
    repeat(6) { // 接收前六个
        println(channel.receive())
    }
    coroutineContext.cancelChildren() // 取消所有子协程以允许 main 结束
//sampleEnd
}

suspend fun sendString(channel: SendChannel<String>, s: String, time: Long) {
    while (true) {
        delay(time)
        channel.send(s)
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-07.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-07.kt)获取完整代码。
>
{style="note"}

输出为：

```text
foo
foo
BAR!
foo
foo
BAR!
```

<!--- TEST -->

## 缓冲通道 {id="buffered-channels"}

到目前为止展示的示例都使用了没有缓冲区的“会合 (Rendezvous)”通道。

[Channel()] 工厂方法和 [produce] 构建器都可以接受一个可选的 `capacity` 形参来指定*缓冲区大小*。缓冲区允许发送者在挂起之前发送多个元素，类似于具有指定容量的 `BlockingQueue`（当缓冲区已满时它会阻塞）。

查看以下代码的行为：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val channel = Channel<Int>(4) // 创建缓冲通道
    val sender = launch { // 启动发送者协程
        repeat(10) {
            println("Sending $it") // 在发送每个元素之前打印
            channel.send(it) // 当缓冲区满时将挂起
        }
    }
    // 不接收任何内容... 只是等待....
    delay(1000)
    sender.cancel() // 取消发送者协程
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-08.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-08.kt)获取完整代码。
>
{style="note"}

在使用容量为 *4* 的缓冲通道时，它打印了 *5* 次“sending”：

```text
Sending 0
Sending 1
Sending 2
Sending 3
Sending 4
```

<!--- TEST -->

前四个元素被添加到缓冲区中，发送者在尝试发送第五个元素时挂起。

## 通道是公平的 {id="channels-are-fair"}

对于来自多个协程的调用顺序，通道的发送和接收操作是*公平*的。它们遵循先进先出（FIFO）的顺序提供服务，例如，最先调用 `receive` 的协程会获取到元素。在以下示例中，两个协程 "ping" 和 "pong" 正在从共享的 "table" 通道接收 "ball" 对象。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
data class Ball(var hits: Int)

fun main() = runBlocking {
    val table = Channel<Ball>() // 共享的球桌
    launch { player("ping", table) }
    launch { player("pong", table) }
    table.send(Ball(0)) // 发球
    delay(1000) // 延迟 1 秒
    coroutineContext.cancelChildren() // 游戏结束，取消它们
}

suspend fun player(name: String, table: Channel<Ball>) {
    for (ball in table) { // 循环接收球
        ball.hits++
        println("$name $ball")
        delay(300) // 稍作等待
        table.send(ball) // 将球打回
    }
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-09.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-09.kt)获取完整代码。
>
{style="note"}

"ping" 协程首先启动，因此它是第一个接收到球的协程。即使 "ping" 协程在将球送回球桌后立即再次开始接收球，该球也会被 "pong" 协程接收，因为 "pong" 已经在等待它了：

```text
ping Ball(hits=1)
pong Ball(hits=2)
ping Ball(hits=3)
pong Ball(hits=4)
```

<!--- TEST -->

请注意，由于所使用的执行器（executor）的性质，通道有时可能会产生看起来不公平的执行结果。有关详细信息，请参阅[此问题](https://github.com/Kotlin/kotlinx.coroutines/issues/111)。

## Ticker 通道 {id="ticker-channels"}

Ticker 通道是一种特殊的会合通道，每次自该通道上次被消费经过给定延迟后，它都会生产一个 `Unit`。
虽然单独看起来可能没有用，但它是一个有用的构建块，用于创建复杂的基于时间的 [produce] 管道以及执行窗口化和其他时间相关处理的运算符。
Ticker 通道可在 [select] 中使用，以执行“打勾（on tick）”操作。

要创建此类通道，请使用工厂方法 [ticker]。
若要指示不再需要后续元素，请在其上调用 [ReceiveChannel.cancel] 方法。

现在让我们看看它在实践中是如何工作的：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
fun main() = runBlocking<Unit> {
    val tickerChannel = ticker(delayMillis = 200, initialDelayMillis = 0) // 创建 ticker 通道
    var nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Initial element is available immediately: $nextElement") // 没有初始延迟

    nextElement = withTimeoutOrNull(100) { tickerChannel.receive() } // 所有后续元素均有 200 毫秒延迟
    println("Next element is not ready in 100 ms: $nextElement")

    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 200 ms: $nextElement")

    // 模拟较长的消费延迟
    println("Consumer pauses for 300ms")
    delay(300)
    // 下一个元素立即可用
    nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Next element is available immediately after large consumer delay: $nextElement")
    // 请注意，`receive` 调用之间的暂停已被考虑在内，下一个元素到达得更快
    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 100ms after consumer pause in 300ms: $nextElement")

    tickerChannel.cancel() // 指示不再需要后续元素
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-10.kt -->
> 您可以在[此处](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-10.kt)获取完整代码。
>
{style="note"}

它打印以下各行：

```text
Initial element is available immediately: kotlin.Unit
Next element is not ready in 100 ms: null
Next element is ready in 200 ms: kotlin.Unit
Consumer pauses for 300ms
Next element is available immediately after large consumer delay: kotlin.Unit
Next element is ready in 100ms after consumer pause in 300ms: kotlin.Unit
```

<!--- TEST -->

请注意，[ticker] 能够感知到潜在的消费者暂停，并且默认情况下，如果发生暂停，它会调整下一个生成元素的延迟，从而尽量维持生成元素的固定速率。
 
可选地，可以指定等于 [TickerMode.FIXED_DELAY] 的 `mode` 形参，以保持元素之间固定的延迟间隔。

<!--- MODULE kotlinx-coroutines-core -->
<!--- INDEX kotlinx.coroutines -->

[CoroutineScope]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-scope/index.html
[runBlocking]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/run-blocking.html
[kotlin.coroutines.CoroutineContext.cancelChildren]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/cancel-children.html
[Dispatchers.Default]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-default.html

<!--- INDEX kotlinx.coroutines.channels -->

[SendChannel.send]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/send.html
[ReceiveChannel.receive]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-receive-channel/receive.html
[SendChannel.close]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/close.html
[produce]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/produce.html
[consumeEach]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/consume-each.html
[Channel()]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel.html
[ticker]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/ticker.html
[ReceiveChannel.cancel]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-receive-channel/cancel.html
[TickerMode.FIXED_DELAY]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-ticker-mode/-f-i-x-e-d_-d-e-l-a-y/index.html

<!--- INDEX kotlinx.coroutines.selects -->

[select]: https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.selects/select.html

<!--- END -->