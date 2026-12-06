<!--- TEST_NAME ChannelsGuideTest -->
<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 通道 (Channels))

Deferred 值提供了一種在協同程式之間傳遞單一值的便利方式。
通道 (Channels) 則提供了一種傳遞值串流的方式。

## 通道基本概念 {id="channel-basics"}

[通道](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/)是用於在協同程式之間傳遞資料的通訊原語。一個協同程式可以向通道_發送 (send)_某些資訊，而另一個協同程式可以從中_接收 (receive)_該資訊。

![Using channels](using-channel.png)

以下是一個範例：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        // 這可能是繁重的 CPU 密集型計算或非同步邏輯，
        // 我們在此僅發送 5 個平方數
        for (x in 1..5) channel.send(x * x)
    }
    // 在此印出接收到的 5 個整數：
    repeat(5) { println(channel.receive()) }
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-01.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-01.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

```text
1
4
9
16
25
Done!
```

<!--- TEST -->

發送（生產）資訊的協同程式通常稱為生產者（producer），而接收（消費）資訊的協同程式則稱為消費者（consumer）。一個或多個協同程式可以向同一個通道發送資訊，且一個或多個協同程式可以從中接收資料：

![Using channels with many coroutines](using-channel-many-coroutines.png)

當多個協同程式從同一個通道接收資訊時，每個元素僅會被其中一個消費者處理一次。元素一旦被處理，就會立即從通道中移除。

通道在概念上與 `BlockingQueue` 非常相似。一個關鍵區別在於：通道使用掛起（suspending）的 [send][SendChannel.send] 操作替代阻塞式的 `put` 操作，並使用掛起的 [receive][ReceiveChannel.receive] 操作替代阻塞式的 `take` 操作。

### 通道介面 {id="channel-interfaces"}

`Channel` 由三個不同的介面表示：`SendChannel`、`ReceiveChannel` 與 `Channel`，其中後者繼承了前兩者。通常你會建立一個通道，並將其作為 `SendChannel` 執行個體提供給生產者，使其僅能向通道發送資訊。
將通道作為 `ReceiveChannel` 執行個體提供給消費者，使其僅能從中接收資料。`send` 與 `receive` 方法均宣告為 `suspend`：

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

生產者可以關閉通道以表明不再有後續元素到來。

## 通道類型 {id="channel-types"}

程式庫中定義了幾種通道類型。它們的差異在於內部可儲存的元素數量，以及 `send()` 呼叫是否會被掛起。
對於所有的通道類型，`receive()` 呼叫的行為都是相似的：如果通道非空，它會接收元素；否則，它將會被掛起。

<deflist collapsible="true">
   <def title="Unlimited channel" id="unlimited-channel">
       <p>無限通道是與佇列最為相似的對應物：生產者可以向此通道發送元素，且通道會無限增長。<code>send()</code> 呼叫永遠不會被掛起。
如果程式耗盡記憶體，你將會遇到 <code>OutOfMemoryException</code>。
無限通道與佇列的差別在於，當消費者嘗試從空通道接收元素時，它會被掛起，直到有新的元素被發送為止。</p>
       <img src="unlimited-channel.png" alt="Unlimited channel" width="500"/>
   </def>
   <def title="Buffered channel" id="buffered-channel">
       <p>緩衝通道的大小受限於指定的數量。
生產者可以向此通道發送元素，直到達到大小限制為止。所有元素均儲存於內部。
當通道已滿時，對其執行的下一次 <code>send()</code> 呼叫將會被掛起，直到有更多可用空間為止。</p>
       <img src="buffered-channel.png" alt="Buffered channel" width="500"/>
   </def>
   <def title="Rendezvous channel" id="rendezvous-channel">
       <p>「會合」(Rendezvous) 通道是沒有緩衝區的通道，等同於大小為零的緩衝通道。
其中一個函式（<code>send()</code> 或 <code>receive()</code>）總是會被掛起，直到另一個函式被呼叫為止。</p>
       <p>如果呼叫了 <code>send()</code> 函式，且沒有已掛起的 <code>receive()</code> 呼叫準備好處理該元素，則 <code>send()</code> 會被掛起。同樣地，如果呼叫了 <code>receive()</code> 函式，而通道為空（換句話說，沒有已掛起的 <code>send()</code> 呼叫準備好發送元素），則 <code>receive()</code> 呼叫會被掛起。</p>
       <p>"rendezvous" 這個名稱（意為「在約定的時間和地點會面」）是指 <code>send()</code> 與 <code>receive()</code> 應該「準時會合」。</p>
       <img src="rendezvous-channel.png" alt="Rendezvous channel" width="500"/>
   </def>
   <def title="Conflated channel" id="conflated-channel">
       <p>發送到合併通道的新元素將覆蓋先前發送的元素，因此接收者將永遠只會獲取最新的元素。<code>send()</code> 呼叫永遠不會被掛起。</p>
       <img src="conflated-channel.gif" alt="Conflated channel" width="500"/>
   </def>
</deflist>

建立通道時，請指定其類型或緩衝區大小（如果需要帶有緩衝區的通道）：

```kotlin
val rendezvousChannel = Channel<String>()
val bufferedChannel = Channel<String>(10)
val conflatedChannel = Channel<String>(CONFLATED)
val unlimitedChannel = Channel<String>(UNLIMITED)
```

預設情況下，`Channel()` 函式會建立一個「會合」(Rendezvous) 通道，以下大部分範例都使用這種類型。
有關使用緩衝區的範例，請參閱[緩衝通道](#buffered-channels)。

<!--- CLEAR -->

## 關閉與遍歷通道 {id="closing-and-iteration-over-channels"}

與佇列不同，通道可以被關閉以表明不再有後續元素到來。
在接收端，可以便利地使用一般的 `for` 迴圈來從通道接收元素。
 
在概念上，[close][SendChannel.close] 就像向通道發送一個特殊的關閉標記。
一旦接收到該關閉標記，反覆運算就會停止，因此保證在關閉之前發送的所有元素都能被接收到：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        for (x in 1..5) channel.send(x * x)
        channel.close() // 我們發送完畢
    }
    // 在此使用 `for` 迴圈印出接收到的值（直到通道被關閉）
    for (y in channel) println(y)
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-02.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-02.kt)獲取完整程式碼。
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

## 建構通道生產者 {id="building-channel-producers"}

由協同程式生產元素序列的模式相當常見。
這是並行程式碼中常見的_生產者-消費者 (producer-consumer)_模式的一部分。
你可以將這樣的生產者抽象化為一個以通道為參數的函式，但這違背了函式必須回傳結果的常理。

有一個便利的協同程式建構器 [produce]，可以輕鬆地在生產端完成此操作，還有一個擴充函式 [consumeEach]，用於替換消費端的 `for` 迴圈：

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
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-03.kt)獲取完整程式碼。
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

## 管線 {id="pipelines"}

管線 (Pipeline) 是一種模式，其中一個協同程式生產可能無限的值串流：

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 從 1 開始的無限整數串流
}
```

而另一個或多個協同程式則消費該串流、進行某些處理，並產生其他結果。
在以下範例中，數字只是被計算平方：

```kotlin
fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```

主程式啟動並連接整條管線：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val numbers = produceNumbers() // 從 1 開始產生整數
    val squares = square(numbers) // 計算整數平方
    repeat(5) {
        println(squares.receive()) // 印出前五個
    }
    println("Done!") // 我們已完成
    coroutineContext.cancelChildren() // 取消子協同程式
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 從 1 開始的無限整數串流
}

fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-04.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-04.kt)獲取完整程式碼。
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

> 所有建立協同程式的函式都被定義為 [CoroutineScope] 上的擴充函式，
> 因此我們可以依賴[結構化並行](composing-suspending-functions.md#structured-concurrency-with-async)來確保
> 應用程式中不會有殘留的全域協同程式。
>
{style="note"}

## 使用管線求質數 {id="prime-numbers-with-pipeline"}

讓我們來看一個極致的管線範例：使用協同程式管線來產生質數。我們從一個無限的數字序列開始。

```kotlin
fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // 從 start 開始的無限整數串流
}
```

接下來的管線階段會篩選傳入的數字串流，移除所有可被指定質數整除的數字：

```kotlin
fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```

現在我們從 2 開始建構數字串流管線，從目前通道獲取質數，並為找到的每個質數啟動新的管線階段：
 
```
numbersFrom(2) -> filter(2) -> filter(3) -> filter(5) -> filter(7) ... 
```
 
以下範例在主執行緒的上下文中執行整條管線，並印出前 10 個質數。由於所有協同程式都是在主 [runBlocking] 協同程式的作用域中啟動的，因此我們不需要明確維護所有已啟動協同程式的清單。在印出前 10 個質數後，我們使用 [cancelChildren][kotlin.coroutines.CoroutineContext.cancelChildren] 擴充函式取消所有子協同程式。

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
    coroutineContext.cancelChildren() // 取消所有子協同程式以讓 main 結束
//sampleEnd    
}

fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // 從 start 開始的無限整數串流
}

fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-05.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-05.kt)獲取完整程式碼。
>
{style="note"}

此程式碼的輸出為：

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

請注意，你也可以使用標準庫中的 [`iterator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.sequences/iterator.html) 協同程式建構器來建構相同的管線。
將 `produce` 替換為 `iterator`、`send` 替換為 `yield`、`receive` 替換為 `next`、`ReceiveChannel` 替換為 `Iterator`，並移除協同程式作用域。你也不再需要 `runBlocking`。
然而，如上所示使用通道建構管線的好處在於，如果你在 [Dispatchers.Default] 上下文中執行它，它實際上可以使用多個 CPU 核心。

無論如何，這是一種極不實用的求質數方式。在實務中，管線確實會涉及其他掛起呼叫（例如對遠端服務的非同步呼叫），而這些管線無法使用 `sequence`/`iterator` 來建構，因為它們不像完全非同步的 `produce` 那樣允許任意掛起。
 
## 扇出 (Fan-out) {id="fan-out"}

多個協同程式可以從同一個通道接收資料，從而在彼此之間分配工作。
讓我們從一個定期生產整數（每秒 10 個數字）的生產者協同程式開始：

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 從 1 開始
    while (true) {
        send(x++) // 生產下一個
        delay(100) // 等待 0.1 秒
    }
}
```

接著我們可以有多個處理器協同程式。在這個範例中，它們僅印出自己的 ID 和接收到的數字：

```kotlin
fun CoroutineScope.launchProcessor(id: Int, channel: ReceiveChannel<Int>) = launch {
    for (msg in channel) {
        println("Processor #$id received $msg")
    }    
}
```

現在讓我們啟動 5 個處理器，讓它們運作近一秒鐘。來看看會發生什麼：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val producer = produceNumbers()
    repeat(5) { launchProcessor(it, producer) }
    delay(950)
    producer.cancel() // 取消生產者協同程式，從而終止它們全部
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 從 1 開始
    while (true) {
        send(x++) // 生產下一個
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
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-06.kt)獲取完整程式碼。
>
{style="note"}

輸出將類似於以下內容，不過接收各個特定整數的處理器 ID 可能會有所不同：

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

請注意，取消生產者協同程式會關閉其通道，從而最終終止處理器協同程式正在執行的通道遍歷。

另外，請注意我們在 `launchProcessor` 程式碼中如何明確地使用 `for` 迴圈遍歷通道以執行扇出。
與 `consumeEach` 不同，這種 `for` 迴圈模式在多個協同程式中使用是完全安全的。如果其中一個處理器協同程式失敗，其他處理器仍會繼續處理該通道；而透過 `consumeEach` 編寫的處理器在其正常或異常完成時，總是會消費（取消）底層通道。

## 扇入 (Fan-in) {id="fan-in"}

多個協同程式可以向同一個通道發送資料。
例如，我們有一個字串通道，以及一個掛起函式，它會以指定的延遲重複向該通道發送指定字串：

```kotlin
suspend fun sendString(channel: SendChannel<String>, s: String, time: Long) {
    while (true) {
        delay(time)
        channel.send(s)
    }
}
```

現在，讓我們看看如果啟動幾個發送字串的協同程式會發生什麼（在此範例中，我們在主執行緒的上下文中將它們作為主協同程式的子協同程式啟動）：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<String>()
    launch { sendString(channel, "foo", 200L) }
    launch { sendString(channel, "BAR!", 500L) }
    repeat(6) { // 接收前六個
        println(channel.receive())
    }
    coroutineContext.cancelChildren() // 取消所有子協同程式以讓 main 結束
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
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-07.kt)獲取完整程式碼。
>
{style="note"}

輸出為：

```text
foo
foo
BAR!
foo
foo
BAR!
```

<!--- TEST -->

## 緩衝通道 {id="buffered-channels"}

到目前為止展示的範例都使用「會合」(Rendezvous) 通道，它們沒有緩衝區。

[Channel()] 工廠函式和 [produce] 建構器都可以接收一個可選的 `capacity` 參數來指定_緩衝區大小_。緩衝區允許發送者在掛起之前發送多個元素，類似於具有指定容量的 `BlockingQueue`，後者會在緩衝區滿時阻塞。

請查看以下程式碼的行為：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val channel = Channel<Int>(4) // 建立緩衝通道
    val sender = launch { // 啟動發送者協同程式
        repeat(10) {
            println("Sending $it") // 在發送每個元素之前印出
            channel.send(it) // 當緩衝區滿時將會掛起
        }
    }
    // 不接收任何東西... 只是等待....
    delay(1000)
    sender.cancel() // 取消發送者協同程式
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-08.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-08.kt)獲取完整程式碼。
>
{style="note"}

使用容量為 _4_ 的緩衝通道，它印出 "sending" _5_ 次：

```text
Sending 0
Sending 1
Sending 2
Sending 3
Sending 4
```

<!--- TEST -->

前四個元素被加入緩衝區中，而發送者在嘗試發送第五個元素時被掛起。

## 通道是公平的 {id="channels-are-fair"}

對於來自多個協同程式的呼叫順序，通道的發送與接收操作是_公平 (fair)_的。它們遵循先進先出（FIFO）的原則，例如第一個呼叫 `receive` 的協同程式會取得元素。在以下範例中，兩個協同程式 "ping" 與 "pong" 從共用的 "table" 通道接收 "ball" 物件。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
data class Ball(var hits: Int)

fun main() = runBlocking {
    val table = Channel<Ball>() // 共用的球桌
    launch { player("ping", table) }
    launch { player("pong", table) }
    table.send(Ball(0)) // 發球
    delay(1000) // 延遲 1 秒
    coroutineContext.cancelChildren() // 遊戲結束，取消它們
}

suspend fun player(name: String, table: Channel<Ball>) {
    for (ball in table) { // 在迴圈中接收球
        ball.hits++
        println("$name $ball")
        delay(300) // 稍微等待一下
        table.send(ball) // 將球打回
    }
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-09.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-09.kt)獲取完整程式碼。
>
{style="note"}

"ping" 協同程式首先啟動，因此它是第一個接收到球的。儘管 "ping" 協同程式在將球發回桌子後立即再次開始接收球，但球會被 "pong" 協同程式接收，因為後者已經在等待它了：

```text
ping Ball(hits=1)
pong Ball(hits=2)
ping Ball(hits=3)
pong Ball(hits=4)
```

<!--- TEST -->

請注意，有時由於所使用的執行器 (executor) 的特性，通道可能會產生看似不公平的執行順序。詳情請參閱[此問題](https://github.com/Kotlin/kotlinx.coroutines/issues/111)。

## Ticker 通道 {id="ticker-channels"}

Ticker 通道是一種特殊的會合通道，每次自該通道最後一次消費後經過指定的延遲時，它都會產生 `Unit`。
雖然它單獨看起來似乎沒什麼用處，但它是建立複雜的基於時間的 [produce] 管線，以及執行視窗化（windowing）和其他時間相關處理的運算子的實用建構模塊。
Ticker 通道可在 [select] 中用於執行 "on tick" 操作。

要建立此類通道，請使用工廠方法 [ticker]。
若要表示不再需要後續元素，請對其使用 [ReceiveChannel.cancel] 方法。

現在讓我們看看它在實務中如何運作：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
fun main() = runBlocking<Unit> {
    val tickerChannel = ticker(delayMillis = 200, initialDelayMillis = 0) // 建立 ticker 通道
    var nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Initial element is available immediately: $nextElement") // 無初始延遲

    nextElement = withTimeoutOrNull(100) { tickerChannel.receive() } // 所有後續元素都有 200 毫秒延遲
    println("Next element is not ready in 100 ms: $nextElement")

    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 200 ms: $nextElement")

    // 模擬較大的消費延遲
    println("Consumer pauses for 300ms")
    delay(300)
    // 下一個元素立即可用
    nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Next element is available immediately after large consumer delay: $nextElement")
    // 請注意，`receive` 呼叫之間的暫停會被納入考量，下一個元素到達速度更快
    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 100ms after consumer pause in 300ms: $nextElement")

    tickerChannel.cancel() // 表示不再需要更多元素
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-10.kt -->
> 你可以在[此處](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-10.kt)獲取完整程式碼。
>
{style="note"}

它會印出以下內容：

```text
Initial element is available immediately: kotlin.Unit
Next element is not ready in 100 ms: null
Next element is ready in 200 ms: kotlin.Unit
Consumer pauses for 300ms
Next element is available immediately after large consumer delay: kotlin.Unit
Next element is ready in 100ms after consumer pause in 300ms: kotlin.Unit
```

<!--- TEST -->

請注意，[ticker] 能夠感知可能發生的消費者暫停，並且在預設情況下，如果發生暫停，它會調整下一個產生元素的延遲，嘗試維持產生元素的固定速率。
 
可選地，可以指定等於 [TickerMode.FIXED_DELAY] 的 `mode` 參數，以維持元素之間的固定延遲。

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