<!--- TEST_NAME ChannelsGuideTest -->
<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: チャネル)

Deferred 値は、コルーチン間で単一の値をやり取りするための便利な方法を提供します。
チャネル（Channel）は、値のストリーム（一連の値）を転送する方法を提供します。

## チャネルの基本 {id="channel-basics"}

[チャネル](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/)は、コルーチン間でデータを受け渡すための通信プリミティブです。あるコルーチンがチャネルに情報を*送信*（send）し、別のコルーチンがそのチャネルから情報を*受信*（receive）できます。

![チャネルの使用](using-channel.png)

以下は例です：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        // これはCPUを大量に消費する計算や非同期ロジックかもしれませんが、
        // ここでは単純に5つの平方数を送信します
        for (x in 1..5) channel.send(x * x)
    }
    // ここで受信した5つの整数を出力します：
    repeat(5) { println(channel.receive()) }
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-01.kt -->
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-01.kt)から入手できます。
>
{style="note"}

このコードの出力は次のようになります：

```text
1
4
9
16
25
Done!
```

<!--- TEST -->

情報を送信（生成）するコルーチンはプロデューサー（producer）、情報を受信（消費）するコルーチンはコンシューマー（consumer）と呼ばれることがよくあります。1つまたは複数のコルーチンが同じチャネルに情報を送信でき、1つまたは複数のコルーチンがそのチャネルからデータを受信できます。

![複数のコルーチンでのチャネルの使用](using-channel-many-coroutines.png)

多くのコルーチンが同じチャネルから情報を受信する場合、各要素はコンシューマーのいずれか1つによって一度だけ処理されます。要素はいったん処理されると、直ちにチャネルから削除されます。

チャネルは概念的に `BlockingQueue` と非常に似ています。主な違いの1つは、ブロッキング操作の `put` の代わりに中断関数（suspending function）である [send][SendChannel.send] を持ち、ブロッキング操作の `take` の代わりに中断関数である [receive][ReceiveChannel.receive] を持つ点です。

### チャネルのインターフェース {id="channel-interfaces"}

`Channel` は、`SendChannel`、`ReceiveChannel`、そしてこの2つを継承する `Channel` という3つの異なるインターフェースによって表されます。通常はチャネルを作成し、プロデューサーにはそのチャネルに情報のみを送信できるように `SendChannel` インスタンスとして渡します。
コンシューマーには受信のみができるように `ReceiveChannel` インスタンスとしてチャネルを渡します。`send` と `receive` メソッドはどちらも `suspend` として宣言されています：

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

プロデューサーはチャネルをクローズ（close）して、これ以上要素が送られてこないことを示すことができます。

## チャネルの種類 {id="channel-types"}

ライブラリではいくつかの種類のチャネルが定義されています。これらは、内部にいくつの要素を保存できるか、および `send()` の呼び出しが中断（suspend）されるかどうかが異なります。
どのチャネルタイプでも、`receive()` の呼び出しは同様に振る舞います。チャネルが空でなければ要素を受信し、空であれば中断されます。

<deflist collapsible="true">
   <def title="Unlimited channel（無制限チャネル）" id="unlimited-channel">
       <p>無制限チャネルはキューに最も近いものです。プロデューサーはこのチャネルに要素を送信でき、チャネルは無制限に拡張し続けます。<code>send()</code> の呼び出しが中断されることはありません。
プログラムのメモリが不足した場合、<code>OutOfMemoryException</code> が発生します。
無制限チャネルとキューの違いは、コンシューマーが空のチャネルから受信しようとした場合、新しい要素が送信されるまで中断される点です。</p>
       <img src="unlimited-channel.png" alt="Unlimited channel" width="500"/>
   </def>
   <def title="Buffered channel（バッファ付きチャネル）" id="buffered-channel">
       <p>バッファ付きチャネルのサイズは、指定された数に制限されます。
プロデューサーは、サイズ制限に達するまでこのチャネルに要素を送信できます。すべての要素は内部に保存されます。
チャネルが一杯になると、次の <code>send()</code> の呼び出しは、空き容量ができるまで中断されます。</p>
       <img src="buffered-channel.png" alt="Buffered channel" width="500"/>
   </def>
   <def title="Rendezvous channel（ランデブーチャネル）" id="rendezvous-channel">
       <p>「ランデブー」チャネルはバッファを持たないチャネルであり、サイズがゼロのバッファ付きチャネルと同じです。
関数（<code>send()</code> または <code>receive()</code>）のどちらか一方が呼び出されると、もう一方が呼び出されるまで常に中断されます。</p>
       <p><code>send()</code> 関数が呼び出され、その要素を処理する準備ができている中断状態の <code>receive()</code> 呼び出しがない場合、<code>send()</code> は中断されます。同様に、<code>receive()</code> 関数が呼び出され、チャネルが空である場合（言い換えれば、要素を送信する準備ができている中断状態の <code>send()</code> 呼び出しがない場合）、<code>receive()</code> 呼び出しは中断されます。</p>
       <p>「rendezvous」（「合意された時間と場所での出会い」）という名前は、<code>send()</code> と <code>receive()</code> が「時間通りに出会う」必要があるという事実に由来しています。</p>
       <img src="rendezvous-channel.png" alt="Rendezvous channel" width="500"/>
   </def>
   <def title="Conflated channel（合流・最新値チャネル）" id="conflated-channel">
       <p>コンフレーションチャネルに送信された新しい要素は、直前に送信された要素を上書きするため、レシーバーは常に最新の要素のみを取得します。<code>send()</code> の呼び出しが中断されることはありません。</p>
       <img src="conflated-channel.gif" alt="Conflated channel" width="500"/>
   </def>
</deflist>

チャネルを作成する際は、そのタイプまたはバッファサイズ（バッファ付きが必要な場合）を指定します：

```kotlin
val rendezvousChannel = Channel<String>()
val bufferedChannel = Channel<String>(10)
val conflatedChannel = Channel<String>(CONFLATED)
val unlimitedChannel = Channel<String>(UNLIMITED)
```

デフォルトでは、`Channel()` 関数は「ランデブー」チャネルを作成し、以下のほとんどの例ではこのタイプを使用しています。
バッファを使用する例については、[バッファ付きチャネル](#buffered-channels)を参照してください。

<!--- CLEAR -->

## チャネルのクローズとイテレーション {id="closing-and-iteration-over-channels"}

キューとは異なり、チャネルはこれ以上要素が来ないことを示すためにクローズすることができます。
レシーバー側では、通常の `for` ループを使用してチャネルから要素を受信すると便利です。

概念的には、[close][SendChannel.close] はチャネルに特別なクローズ用トークンを送信するようなものです。
イテレーションはこのクローズトークンを受信するとすぐに停止するため、クローズ前に送信されたすべての要素が確実に受信されることが保証されます：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        for (x in 1..5) channel.send(x * x)
        channel.close() // 送信完了
    }
    // ここでは `for` ループを使用して受信した値を出力します（チャネルがクローズされるまで）
    for (y in channel) println(y)
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-02.kt -->
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-02.kt)から入手できます。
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

## チャネルプロデューサーの構築 {id="building-channel-producers"}

コルーチンが一連の要素を生成するパターンは非常によく見られます。
これは並行処理コードで頻繁に見られる*プロデューサー・コンシューマー*（producer-consumer）パターンの一部です。
このようなプロデューサーを、チャネルをパラメータとして受け取る関数に抽象化することもできますが、これは結果は関数から返されるべきであるという常識に反します。

プロデューサー側でこれを正しく簡単に行うための [produce] という便利なコルーチンビルダーと、コンシューマー側で `for` ループの代わりとなる拡張関数 [consumeEach] が用意されています：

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
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-03.kt)から入手できます。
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

## パイプライン {id="pipelines"}

パイプラインとは、1つのコルーチンが（場合によっては無限の）値のストリームを生成するパターンです：

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 1から始まる無限の整数ストリーム
}
```

そして別のコルーチン（または複数のコルーチン）がそのストリームを消費し、何らかの処理を行って、他の結果を生成します。
以下の例では、数値が単に2乗されます：

```kotlin
fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```

メインのコードでは、パイプライン全体を起動して接続します：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val numbers = produceNumbers() // 1からの整数を生成
    val squares = square(numbers) // 整数を2乗
    repeat(5) {
        println(squares.receive()) // 最初の5つを出力
    }
    println("Done!") // 完了
    coroutineContext.cancelChildren() // 子コルーチンをキャンセル
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 1から始まる無限の整数ストリーム
}

fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-04.kt -->
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-04.kt)から入手できます。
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

> コルーチンを作成するすべての関数は [CoroutineScope] の拡張として定義されているため、[構造化された並行性（structured concurrency）](composing-suspending-functions.md#structured-concurrency-with-async)を利用して、アプリケーション内に不要なグローバルコルーチンが残り続けないようにすることができます。
>
{style="note"}

## パイプラインを用いた素数の生成 {id="prime-numbers-with-pipeline"}

コルーチンのパイプラインを使用して素数を生成する例で、パイプラインを極限まで活用してみましょう。まずは数値の無限シーケンスから始めます。

```kotlin
fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // startから始まる整数の無限ストリーム
}
```

次のパイプラインステージでは、入力された数値のストリームをフィルタリングし、指定された素数で割り切れるすべての数値を除外します：

```kotlin
fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```

これで、2から始まる数値のストリームを開始し、現在のチャネルから素数を取得し、見つかった素数ごとに新しいパイプラインステージを起動することでパイプラインを構築します：
 
```
numbersFrom(2) -> filter(2) -> filter(3) -> filter(5) -> filter(7) ... 
```
 
以下の例では、メインスレッドのコンテキストでパイプライン全体を実行し、最初の10個の素数を出力します。すべてのコルーチンはメインの [runBlocking] コルーチンのスコープ内で起動されるため、開始したすべてのコルーチンの明示的なリストを保持する必要はありません。最初の10個の素数を出力した後に、[cancelChildren][kotlin.coroutines.CoroutineContext.cancelChildren] 拡張関数を使用してすべての子コルーチンをキャンセルします。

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
    coroutineContext.cancelChildren() // mainを終了させるためにすべての子コルーチンをキャンセル
//sampleEnd    
}

fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // startから始まる整数の無限ストリーム
}

fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-05.kt -->
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-05.kt)から入手できます。
>
{style="note"}

このコードの出力は次のようになります：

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

標準ライブラリの [`iterator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.sequences/iterator.html) コルーチンビルダーを使用しても、同じパイプラインを構築できることに注意してください。
`produce` を `iterator` に、`send` を `yield` に、`receive` を `next` に、`ReceiveChannel` を `Iterator` に置き換え、コルーチンスコープを省きます。`runBlocking` も不要になります。
ただし、上記のようにチャネルを使用するパイプラインの利点は、[Dispatchers.Default] コンテキストで実行した場合に実際に複数のCPUコアを活用できることです。

いずれにせよ、これは素数を見つける方法としては極めて非実用的です。実際には、パイプラインには他のサスペンド呼び出し（リモートサービスへの非同期呼び出しなど）が含まれます。完全に非同期である `produce` とは異なり、`sequence`/`iterator` は任意の中断（suspension）を許可しないため、このようなパイプラインをそれらで構築することはできません。
 
## ファンアウト (Fan-out) {id="fan-out"}

複数のコルーチンが同じチャネルから受信し、作業を分散して処理することができます。
定期的に整数を生成する（1秒間に10個の数値）プロデューサーコルーチンから始めましょう：

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 1から開始
    while (true) {
        send(x++) // 次を生成
        delay(100) // 0.1秒待機
    }
}
```

次に、いくつかのプロセッサーコルーチンを用意します。この例では、それらのIDと受信した数値を出力するだけです：

```kotlin
fun CoroutineScope.launchProcessor(id: Int, channel: ReceiveChannel<Int>) = launch {
    for (msg in channel) {
        println("Processor #$id received $msg")
    }    
}
```

それでは、5つのプロセッサーを起動し、ほぼ1秒間動作させてみましょう。どうなるか確認します：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val producer = produceNumbers()
    repeat(5) { launchProcessor(it, producer) }
    delay(950)
    producer.cancel() // プロデューサーコルーチンをキャンセルし、すべてを終了させる
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 1から開始
    while (true) {
        send(x++) // 次を生成
        delay(100) // 0.1秒待機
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
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-06.kt)から入手できます。
>
{style="note"}

各特定の整数を受信するプロセッサーIDは異なる可能性がありますが、出力は次のようになります：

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

プロデューサーコルーチンをキャンセルするとそのチャネルがクローズされ、結果としてプロセッサーコルーチンが実行しているチャネルのイテレーションが最終的に終了することに注意してください。

また、`launchProcessor` のコードでファンアウトを実行するために、`for` ループを使用してチャネルを明示的にイテレートしている方法にも注目してください。
`consumeEach` とは異なり、この `for` ループのパターンは複数のコルーチンから安全に使用できます。いずれかのプロセッサーコルーチンが失敗した場合でも他のコルーチンはチャネルの処理を継続しますが、`consumeEach` で記述されたプロセッサーは、正常終了時または異常終了時に基盤となるチャネルを常に消費（キャンセル）してしまいます。

## ファンイン (Fan-in) {id="fan-in"}

複数のコルーチンが同じチャネルに送信できます。
例えば、文字列のチャネルと、指定された遅延を挟みながら指定された文字列をこのチャネルに繰り返し送信する中断関数があるとします：

```kotlin
suspend fun sendString(channel: SendChannel<String>, s: String, time: Long) {
    while (true) {
        delay(time)
        channel.send(s)
    }
}
```

ここで、文字列を送信する2つのコルーチンを起動するとどうなるかを見てみましょう（この例では、メインスレッドのコンテキストでメインコルーチンの子として起動します）：

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<String>()
    launch { sendString(channel, "foo", 200L) }
    launch { sendString(channel, "BAR!", 500L) }
    repeat(6) { // 最初の6つを受信
        println(channel.receive())
    }
    coroutineContext.cancelChildren() // mainを終了させるためにすべての子コルーチンをキャンセル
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
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-07.kt)から入手できます。
>
{style="note"}

出力は次の通りです：

```text
foo
foo
BAR!
foo
foo
BAR!
```

<!--- TEST -->

## バッファ付きチャネル {id="buffered-channels"}

これまでに示した例では、バッファを持たない「ランデブー」チャネルを使用していました。

ファクトリ関数 [Channel()] と [produce] ビルダーは、どちらも*バッファサイズ*を指定するためのオプションの `capacity` パラメータを受け取ります。バッファを使用すると、バッファが一杯になったときにブロックする容量指定付きの `BlockingQueue` と同様に、センダー（送信側）は中断する前に複数の要素を送信できます。

以下のコードの動作を見てみましょう：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val channel = Channel<Int>(4) // バッファ付きチャネルを作成
    val sender = launch { // 送信者コルーチンを起動
        repeat(10) {
            println("Sending $it") // 各要素を送信する前に出力
            channel.send(it) // バッファが一杯になると中断する
        }
    }
    // 何も受信せず... ただ待機する...
    delay(1000)
    sender.cancel() // 送信者コルーチンをキャンセル
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-08.kt -->
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-08.kt)から入手できます。
>
{style="note"}

キャパシティが *4* のバッファ付きチャネルを使用して、「sending」が *5回* 出力されます：

```text
Sending 0
Sending 1
Sending 2
Sending 3
Sending 4
```

<!--- TEST -->

最初の4つの要素がバッファに追加され、センダーは5つ目の要素を送信しようとしたときに中断されます。

## チャネルの公平性 {id="channels-are-fair"}

チャネルへの送信および受信操作は、複数のコルーチンからの呼び出し順序に関して*公平*（fair）です。これらは先入れ先出し（FIFO: first-in first-out）の順序で処理されます。例えば、最初に `receive` を呼び出したコルーチンが要素を取得します。以下の例では、「ping」と「pong」という2つのコルーチンが、共有された「table」チャネルから「ball」オブジェクトを受信しています。

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
data class Ball(var hits: Int)

fun main() = runBlocking {
    val table = Channel<Ball>() // 共有されるテーブル
    launch { player("ping", table) }
    launch { player("pong", table) }
    table.send(Ball(0)) // ボールをサーブする
    delay(1000) // 1秒間待機
    coroutineContext.cancelChildren() // ゲームオーバー、コルーチンをキャンセル
}

suspend fun player(name: String, table: Channel<Ball>) {
    for (ball in table) { // ループ内でボールを受信
        ball.hits++
        println("$name $ball")
        delay(300) // 少し待機
        table.send(ball) // ボールを打ち返す
    }
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-09.kt -->
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-09.kt)から入手できます。
>
{style="note"}

「ping」コルーチンが最初に開始されるため、最初にボールを受け取るのは「ping」です。「ping」コルーチンはテーブルにボールを打ち返した後すぐに再びボールの受信を開始しますが、ボールは「pong」コルーチンによって受信されます。なぜなら「pong」がすでにボールを待っていたからです：

```text
ping Ball(hits=1)
pong Ball(hits=2)
ping Ball(hits=3)
pong Ball(hits=4)
```

<!--- TEST -->

使用されているエグゼキュータ（executor）の性質により、チャネルの実行が不公平に見える場合があることに注意してください。詳細は[このissue](https://github.com/Kotlin/kotlinx.coroutines/issues/111)を参照してください。

## ティッカーチャネル (Ticker channels) {id="ticker-channels"}

ティッカーチャネルは特別なランデブーチャネルで、このチャネルから最後に消費されてから指定された遅延が経過するたびに `Unit` を生成します。
単独では役に立たないように見えるかもしれませんが、ウィンドウ処理やその他の時間に依存する処理を行う、時間ベースの複雑な [produce] パイプラインやオペレーターを作成するための便利な構成要素です。
ティッカーチャネルは [select] 内で「ティック（tick）時」のアクションを実行するために使用できます。

このようなチャネルを作成するには、ファクトリメソッド [ticker] を使用します。
これ以上の要素が不要であることを示すには、チャネルに対して [ReceiveChannel.cancel] メソッドを使用します。

それでは、実際にどのように機能するか見てみましょう：

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
fun main() = runBlocking<Unit> {
    val tickerChannel = ticker(delayMillis = 200, initialDelayMillis = 0) // ティッカーチャネルを作成
    var nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Initial element is available immediately: $nextElement") // 初回遅延なし

    nextElement = withTimeoutOrNull(100) { tickerChannel.receive() } // 以降のすべての要素は200msの遅延を持つ
    println("Next element is not ready in 100 ms: $nextElement")

    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 200 ms: $nextElement")

    // コンシューマーの大きな遅延をエミュレート
    println("Consumer pauses for 300ms")
    delay(300)
    // 次の要素はすぐに利用可能
    nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Next element is available immediately after large consumer delay: $nextElement")
    // `receive` 呼び出し間のポーズが考慮され、次の要素はより速く到着することに注意
    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 100ms after consumer pause in 300ms: $nextElement")

    tickerChannel.cancel() // これ以上の要素が不要であることを示す
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-10.kt -->
> 完全なコードは[こちら](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-10.kt)から入手できます。
>
{style="note"}

以下の行が出力されます：

```text
Initial element is available immediately: kotlin.Unit
Next element is not ready in 100 ms: null
Next element is ready in 200 ms: kotlin.Unit
Consumer pauses for 300ms
Next element is available immediately after large consumer delay: kotlin.Unit
Next element is ready in 100ms after consumer pause in 300ms: kotlin.Unit
```

<!--- TEST -->

[ticker] はコンシューマーのポーズ（一時停止）の可能性を認識しており、デフォルトではポーズが発生した場合に次に生成される要素の遅延を調整し、要素の生成レートを一定に維持しようとすることに注意してください。
 
任意で、要素間の固定の遅延を維持するために、[TickerMode.FIXED_DELAY] と等しい `mode` パラメータを指定することもできます。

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