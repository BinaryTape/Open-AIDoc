<!--- TEST_NAME ChannelsGuideTest -->
<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 채널)

Deferred 값은 코루틴 간에 단일 값을 전달하는 편리한 방법을 제공합니다.
채널(Channel)은 값의 스트림을 전달하는 방법을 제공합니다.

## 채널 기초 {id="channel-basics"}

[채널](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/)은 코루틴 간에 데이터를 전달할 수 있게 해주는 통신 기본 요소(primitive)입니다. 하나의 코루틴이 채널로 정보를 _전송(send)_하면, 다른 코루틴이 해당 채널로부터 그 정보를 _수신(receive)_할 수 있습니다.

![Using channels](using-channel.png)

다음은 예제입니다:

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        // CPU를 많이 사용하는 무거운 연산이거나 비동기 로직일 수 있습니다.
        // 여기서는 단지 5개의 제곱값만 전송합니다.
        for (x in 1..5) channel.send(x * x)
    }
    // 수신된 5개의 정수를 출력합니다.
    repeat(5) { println(channel.receive()) }
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-01.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-01.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

```text
1
4
9
16
25
Done!
```

<!--- TEST -->

정보를 전송(생산)하는 코루틴을 생산자(producer)라고 부르며, 정보를 수신(소비)하는 코루틴을 소비자(consumer)라고 부릅니다. 하나 또는 여러 코루틴이 동일한 채널로 정보를 전송할 수 있으며, 하나 또는 여러 코루틴이 채널로부터 데이터를 수신할 수도 있습니다:

![Using channels with many coroutines](using-channel-many-coroutines.png)

여러 코루틴이 동일한 채널로부터 정보를 수신할 때, 각 요소는 소비자 중 하나에 의해 한 번만 처리됩니다. 요소가 처리되면 채널에서 즉시 제거됩니다.

채널은 개념적으로 `BlockingQueue`와 매우 유사합니다. 주요 차이점은 블로킹 작업인 `put` 대신 일시 중단(suspending) 작업인 [send][SendChannel.send]를 사용하고, 블로킹 작업인 `take` 대신 일시 중단 작업인 [receive][ReceiveChannel.receive]를 사용한다는 점입니다.

### 채널 인터페이스 {id="channel-interfaces"}

`Channel`은 세 가지 인터페이스인 `SendChannel`, `ReceiveChannel`, 그리고 앞의 두 인터페이스를 상속하는 `Channel`로 표현됩니다. 일반적으로 채널을 생성한 후, 생산자에게는 `SendChannel` 인스턴스로 전달하여 채널로 정보를 전송만 할 수 있도록 합니다.
소비자에게는 `ReceiveChannel` 인스턴스로 전달하여 채널로부터 수신만 할 수 있도록 합니다. `send`와 `receive` 메서드는 모두 `suspend`로 선언되어 있습니다:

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

생산자는 더 이상 전송할 요소가 없음을 알리기 위해 채널을 닫을(close) 수 있습니다.

## 채널 종류 {id="channel-types"}

라이브러리에는 여러 종류의 채널이 정의되어 있습니다. 이들은 내부적으로 저장할 수 있는 요소의 개수와 `send()` 호출의 일시 중단 여부에 따라 달라집니다.
모든 채널 종류에서 `receive()` 호출은 유사하게 동작합니다. 채널이 비어 있지 않으면 요소를 수신하고, 비어 있으면 일시 중단됩니다.

<deflist collapsible="true">
   <def title="무제한 채널 (Unlimited channel)" id="unlimited-channel">
       <p>무제한 채널은 큐(queue)와 가장 유사합니다. 생산자는 이 채널로 요소를 계속 전송할 수 있으며 버퍼는 무한히 커집니다. <code>send()</code> 호출은 절대 일시 중단되지 않습니다.
프로그램의 메모리가 부족해지면 <code>OutOfMemoryException</code>이 발생합니다.
무제한 채널과 큐의 차이점은 소비자가 빈 채널에서 요소를 수신하려고 할 때, 새로운 요소가 전송될 때까지 일시 중단된다는 점입니다.</p>
       <img src="unlimited-channel.png" alt="Unlimited channel" width="500"/>
   </def>
   <def title="버퍼 채널 (Buffered channel)" id="buffered-channel">
       <p>버퍼 채널의 크기는 지정된 수로 제한됩니다.
생산자는 크기 제한에 도달할 때까지 이 채널로 요소를 전송할 수 있습니다. 모든 요소는 내부에 저장됩니다.
채널이 가득 차면, 여유 공간이 생길 때까지 다음 <code>send()</code> 호출이 일시 중단됩니다.</p>
       <img src="buffered-channel.png" alt="Buffered channel" width="500"/>
   </def>
   <def title="랑데부 채널 (Rendezvous channel)" id="rendezvous-channel">
       <p>랑데부 채널은 버퍼가 없는 채널로, 크기가 0인 버퍼 채널과 같습니다.
함수 중 하나(<code>send()</code> 또는 <code>receive()</code>)는 다른 함수가 호출될 때까지 항상 일시 중단됩니다.</p>
       <p><code>send()</code> 함수가 호출되었을 때 해당 요소를 처리할 준비가 된 일시 중단된 <code>receive()</code> 호출이 없다면, <code>send()</code>는 일시 중단됩니다. 마찬가지로 <code>receive()</code> 함수가 호출되었을 때 채널이 비어 있거나, 즉 요소를 전송할 준비가 된 일시 중단된 <code>send()</code> 호출이 없다면 <code>receive()</code> 호출은 일시 중단됩니다.</p>
       <p>"랑데부(Rendezvous)"라는 이름("약속된 시간과 장소에서의 만남")은 <code>send()</code>와 <code>receive()</code>가 "제시간에 만나야 한다"는 사실에서 유래했습니다.</p>
       <img src="rendezvous-channel.png" alt="Rendezvous channel" width="500"/>
   </def>
   <def title="합류 채널 (Conflated channel)" id="conflated-channel">
       <p>합류 채널로 전송된 새 요소는 이전에 전송된 요소를 덮어쓰므로, 수신자는 항상 최신 요소만 받게 됩니다. <code>send()</code> 호출은 절대 일시 중단되지 않습니다.</p>
       <img src="conflated-channel.gif" alt="Conflated channel" width="500"/>
   </def>
</deflist>

채널을 생성할 때 채널의 유형이나 버퍼 크기를 지정합니다(버퍼 채널이 필요한 경우):

```kotlin
val rendezvousChannel = Channel<String>()
val bufferedChannel = Channel<String>(10)
val conflatedChannel = Channel<String>(CONFLATED)
val unlimitedChannel = Channel<String>(UNLIMITED)
```

기본적으로 `Channel()` 팩토리 함수는 "랑데부" 채널을 생성하며, 아래의 대부분의 예제에서도 이 유형을 사용합니다.
버퍼를 사용하는 예제는 [버퍼 채널](#buffered-channels)을 참조하세요.

<!--- CLEAR -->

## 채널 닫기 및 순회 {id="closing-and-iteration-over-channels"}

큐와 달리, 채널은 더 이상 전달될 요소가 없음을 나타내기 위해 닫을 수 있습니다.
수신 측에서는 일반적인 `for` 루프를 사용하여 채널로부터 요소를 편리하게 수신할 수 있습니다.
 
개념적으로 [close][SendChannel.close]는 채널에 특수한 종료 토큰을 보내는 것과 같습니다.
이 종료 토큰을 수신하는 즉시 순회가 중단되므로, 닫기 이전에 전송된 모든 요소가 정상적으로 수신되었음을 보장할 수 있습니다.

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<Int>()
    launch {
        for (x in 1..5) channel.send(x * x)
        channel.close() // 전송이 완료되었음을 알림
    }
    // `for` 루프를 사용하여 수신된 값을 출력 (채널이 닫힐 때까지)
    for (y in channel) println(y)
    println("Done!")
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-02.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-02.kt)에서 확인할 수 있습니다.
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

## 채널 생산자 빌드 {id="building-channel-producers"}

코루틴이 요소의 시퀀스를 생성하는 패턴은 매우 흔합니다.
이는 동시성 프로그래밍에서 자주 발견되는 _생산자-소비자(producer-consumer)_ 패턴의 일부입니다.
이러한 생산자를 채널을 파라미터로 받는 함수로 추상화할 수도 있지만, 이는 결과는 함수에서 반환되어야 한다는 상식적인 접근에 어긋납니다.

생산자 측에서 올바르게 작업할 수 있도록 도와주는 [produce]라는 편리한 코루틴 빌더가 있으며, 소비자 측에서 `for` 루프를 대체하는 [consumeEach]라는 확장 함수가 있습니다.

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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-03.kt)에서 확인할 수 있습니다.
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

## 파이프라인 {id="pipelines"}

파이프라인은 한 코루틴이 무한할 수도 있는 값의 스트림을 생성하는 패턴입니다.

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 1부터 시작하는 무한 정수 스트림
}
```

그리고 또 다른 코루틴(또는 여러 코루틴)이 해당 스트림을 소비하고 몇 가지 처리를 수행한 후 다른 결과를 생성합니다.
아래 예제에서는 숫자를 제곱하기만 합니다.

```kotlin
fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```

메인 코드는 전체 파이프라인을 시작하고 연결합니다:

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val numbers = produceNumbers() // 1부터 시작하는 정수 생성
    val squares = square(numbers) // 정수를 제곱
    repeat(5) {
        println(squares.receive()) // 처음 5개 출력
    }
    println("Done!") // 작업 완료
    coroutineContext.cancelChildren() // 자식 코루틴 취소
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1
    while (true) send(x++) // 1부터 시작하는 무한 정수 스트림
}

fun CoroutineScope.square(numbers: ReceiveChannel<Int>): ReceiveChannel<Int> = produce {
    for (x in numbers) send(x * x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-04.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-04.kt)에서 확인할 수 있습니다.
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

> 코루틴을 생성하는 모든 함수는 [CoroutineScope]의 확장 함수로 정의되어 있으므로, [구조화된 동시성(structured concurrency)](composing-suspending-functions.md#structured-concurrency-with-async)에 의존하여 애플리케이션에 잔존하는 전역 코루틴이 없도록 보장할 수 있습니다.
>
{style="note"}

## 파이프라인을 사용한 소수 생성 {id="prime-numbers-with-pipeline"}

코루틴 파이프라인을 사용하여 소수를 생성하는 예제로 파이프라인을 극한까지 활용해 보겠습니다. 먼저 무한한 숫자 시퀀스로 시작합니다.

```kotlin
fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // start부터 시작하는 무한 정수 스트림
}
```

다음 파이프라인 단계는 들어오는 숫자 스트림을 필터링하여 주어진 소수로 나누어 떨어지는 모든 숫자를 제거합니다.

```kotlin
fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```

이제 2부터 시작하는 숫자 스트림을 생성하고, 현재 채널에서 소수를 가져온 다음, 발견된 각 소수에 대해 새로운 파이프라인 단계를 실행하여 파이프라인을 구축합니다.
 
```
numbersFrom(2) -> filter(2) -> filter(3) -> filter(5) -> filter(7) ... 
```
 
다음 예제는 메인 스레드 컨텍스트에서 전체 파이프라인을 실행하여 처음 10개의 소수를 출력합니다. 모든 코루틴이 메인 [runBlocking] 코루틴의 스코프 내에서 실행되므로, 시작한 모든 코루틴의 명시적인 목록을 유지할 필요가 없습니다. 처음 10개의 소수를 출력한 후 [cancelChildren][kotlin.coroutines.CoroutineContext.cancelChildren] 확장 함수를 사용하여 모든 자식 코루틴을 취소합니다.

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
    coroutineContext.cancelChildren() // main이 종료될 수 있도록 모든 자식 취소
//sampleEnd    
}

fun CoroutineScope.numbersFrom(start: Int) = produce<Int> {
    var x = start
    while (true) send(x++) // start부터 시작하는 무한 정수 스트림
}

fun CoroutineScope.filter(numbers: ReceiveChannel<Int>, prime: Int) = produce<Int> {
    for (x in numbers) if (x % prime != 0) send(x)
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-05.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-05.kt)에서 확인할 수 있습니다.
>
{style="note"}

이 코드의 출력 결과는 다음과 같습니다:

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

표준 라이브러리의 [`iterator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.sequences/iterator.html) 코루틴 빌더를 사용해도 동일한 파이프라인을 구축할 수 있습니다.
`produce`를 `iterator`로, `send`를 `yield`로, `receive`를 `next`로, `ReceiveChannel`을 `Iterator`로 바꾸고 코루틴 스코프를 제거하면 됩니다. `runBlocking`도 필요하지 않습니다.
하지만 위와 같이 채널을 사용하는 파이프라인의 장점은 [Dispatchers.Default] 컨텍스트에서 실행할 경우 실제로 여러 CPU 코어를 활용할 수 있다는 것입니다.

어쨌든 이것은 소수를 찾는 데 있어 매우 비실용적인 방법입니다. 실제로 파이프라인에는 다른 일시 중단 호출(예: 원격 서비스로의 비동기 호출)이 포함되는 경우가 많으며, 이러한 파이프라인은 `sequence`/`iterator`를 사용해 구축할 수 없습니다. 완전히 비동기적인 `produce`와 달리 임의의 일시 중단을 허용하지 않기 때문입니다.
 
## 팬아웃 (Fan-out) {id="fan-out"}

여러 코루틴이 동일한 채널로부터 데이터를 수신하여 작업을 분담할 수 있습니다.
주기적으로 정수를 생성하는(초당 10개) 생산자 코루틴으로 시작하겠습니다.

```kotlin
fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 1부터 시작
    while (true) {
        send(x++) // 다음 요소 생성
        delay(100) // 0.1초 대기
    }
}
```

그런 다음 여러 개의 처리기(processor) 코루틴을 가질 수 있습니다. 이 예제에서는 단지 자신의 ID와 수신된 숫자를 출력하기만 합니다.

```kotlin
fun CoroutineScope.launchProcessor(id: Int, channel: ReceiveChannel<Int>) = launch {
    for (msg in channel) {
        println("Processor #$id received $msg")
    }    
}
```

이제 5개의 처리기를 실행하고 거의 1초 동안 동작하도록 해보겠습니다. 어떤 결과가 나오는지 확인해 보세요:

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val producer = produceNumbers()
    repeat(5) { launchProcessor(it, producer) }
    delay(950)
    producer.cancel() // 생산자 코루틴을 취소하여 모든 처리기를 종료
//sampleEnd
}

fun CoroutineScope.produceNumbers() = produce<Int> {
    var x = 1 // 1부터 시작
    while (true) {
        send(x++) // 다음 요소 생성
        delay(100) // 0.1초 대기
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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-06.kt)에서 확인할 수 있습니다.
>
{style="note"}

출력은 다음과 유사할 것이나, 특정 정수를 수신하는 처리기의 ID는 다를 수 있습니다:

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

생산자 코루틴을 취소하면 해당 채널이 닫히며, 결과적으로 처리기 코루틴들이 수행 중인 채널 순회도 종료된다는 점에 유의하세요.

또한 `launchProcessor` 코드에서 팬아웃을 수행하기 위해 `for` 루프로 채널을 명시적으로 순회하는 방식에 주목하세요.
`consumeEach`와 달리 이 `for` 루프 패턴은 여러 코루틴에서 사용하기에 완전히 안전합니다. 처리기 코루틴 중 하나가 실패하더라도 다른 코루틴들은 여전히 채널을 처리할 수 있지만, `consumeEach`를 통해 작성된 처리기는 정상 종료든 비정상 종료든 항상 기본 채널을 소비(취소)해 버립니다.

## 팬인 (Fan-in) {id="fan-in"}

여러 코루틴이 동일한 채널로 전송할 수 있습니다.
예를 들어 문자열 채널이 있고, 지정된 지연 시간마다 채널로 특정 문자열을 반복해서 전송하는 일시 중단 함수가 있다고 가정해 보겠습니다.

```kotlin
suspend fun sendString(channel: SendChannel<String>, s: String, time: Long) {
    while (true) {
        delay(time)
        channel.send(s)
    }
}
```

이제 문자열을 전송하는 몇 개의 코루틴을 실행하면 어떤 일이 일어나는지 살펴보겠습니다(이 예제에서는 메인 코루틴의 자식으로서 메인 스레드 컨텍스트에서 실행합니다).

<!--- CLEAR -->

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
//sampleStart
    val channel = Channel<String>()
    launch { sendString(channel, "foo", 200L) }
    launch { sendString(channel, "BAR!", 500L) }
    repeat(6) { // 처음 6개 수신
        println(channel.receive())
    }
    coroutineContext.cancelChildren() // main이 종료될 수 있도록 모든 자식 취소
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
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-07.kt)에서 확인할 수 있습니다.
>
{style="note"}

출력 결과는 다음과 같습니다:

```text
foo
foo
BAR!
foo
foo
BAR!
```

<!--- TEST -->

## 버퍼 채널 (Buffered channels) {id="buffered-channels"}

지금까지 살펴본 예제들은 버퍼가 없는 "랑데부" 채널을 사용했습니다.

[Channel()] 팩토리 함수와 [produce] 빌더는 모두 _버퍼 크기_를 지정할 수 있는 선택적 `capacity` 파라미터를 받습니다. 버퍼를 사용하면 버퍼가 가득 찼을 때 블로킹되는 특정 용량의 `BlockingQueue`와 유사하게, 발신자가 일시 중단되기 전에 여러 요소를 전송할 수 있습니다.

다음 코드의 동작을 살펴보세요:

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking<Unit> {
//sampleStart
    val channel = Channel<Int>(4) // 버퍼 채널 생성
    val sender = launch { // 발신자 코루틴 실행
        repeat(10) {
            println("Sending $it") // 각 요소를 보내기 전에 출력
            channel.send(it) // 버퍼가 가득 차면 일시 중단됨
        }
    }
    // 아무것도 수신하지 않고... 그냥 대기...
    delay(1000)
    sender.cancel() // 발신자 코루틴 취소
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-08.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-08.kt)에서 확인할 수 있습니다.
>
{style="note"}

용량이 _4_인 버퍼 채널을 사용하여 "sending"을 _다섯_ 번 출력합니다:

```text
Sending 0
Sending 1
Sending 2
Sending 3
Sending 4
```

<!--- TEST -->

처음 네 개의 요소는 버퍼에 추가되며, 발신자는 다섯 번째 요소를 보내려고 할 때 일시 중단됩니다.

## 채널의 공정성 (Channels are fair) {id="channels-are-fair"}

채널에 대한 전송 및 수신 작업은 여러 코루틴에서 호출되는 순서에 대해 _공정(fair)_합니다. 선입선출(FIFO) 순서로 처리되므로, 예를 들어 `receive`를 먼저 호출한 코루틴이 요소를 가져옵니다. 다음 예제에서는 "ping"과 "pong" 두 코루틴이 공유된 "table" 채널에서 "ball" 객체를 주고받습니다.

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
data class Ball(var hits: Int)

fun main() = runBlocking {
    val table = Channel<Ball>() // 공유 탁구대
    launch { player("ping", table) }
    launch { player("pong", table) }
    table.send(Ball(0)) // 서브 넣기
    delay(1000) // 1초 대기
    coroutineContext.cancelChildren() // 경기 종료, 코루틴 취소
}

suspend fun player(name: String, table: Channel<Ball>) {
    for (ball in table) { // 루프에서 공을 받음
        ball.hits++
        println("$name $ball")
        delay(300) // 잠시 대기
        table.send(ball) // 공을 다시 넘김
    }
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-09.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-09.kt)에서 확인할 수 있습니다.
>
{style="note"}

"ping" 코루틴이 먼저 시작되었으므로 가장 먼저 공을 받습니다. "ping" 코루틴이 탁구대로 공을 다시 보낸 후 즉시 다시 공을 받으려고 하더라도, "pong" 코루틴이 이미 대기 중이었기 때문에 "pong" 코루틴이 공을 받게 됩니다:

```text
ping Ball(hits=1)
pong Ball(hits=2)
ping Ball(hits=3)
pong Ball(hits=4)
```

<!--- TEST -->

사용 중인 실행기(executor)의 특성으로 인해 때때로 채널 실행이 불공정하게 보일 수 있다는 점에 유의하세요. 자세한 내용은 [이 이슈](https://github.com/Kotlin/kotlinx.coroutines/issues/111)를 참조하세요.

## 티커 채널 (Ticker channels) {id="ticker-channels"}

티커 채널은 이 채널에서 마지막으로 소비된 이후 지정된 지연 시간이 지날 때마다 `Unit`을 생성하는 특별한 랑데부 채널입니다.
단독으로는 쓸모없어 보일 수 있지만, 윈도잉(windowing)이나 기타 시간 기반 처리를 수행하는 복잡한 시간 기반 [produce] 파이프라인 및 연산자를 생성하는 유용한 빌딩 블록입니다.
티커 채널은 [select]에서 "on tick" 동작을 수행하는 데 사용될 수 있습니다.

이러한 채널을 생성하려면 팩토리 메서드 [ticker]를 사용하세요.
더 이상 요소가 필요하지 않음을 나타내려면 채널에서 [ReceiveChannel.cancel] 메서드를 사용합니다.

이제 실제로 어떻게 작동하는지 살펴보겠습니다:

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

//sampleStart
fun main() = runBlocking<Unit> {
    val tickerChannel = ticker(delayMillis = 200, initialDelayMillis = 0) // 티커 채널 생성
    var nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Initial element is available immediately: $nextElement") // 초기 지연 없음

    nextElement = withTimeoutOrNull(100) { tickerChannel.receive() } // 이후의 모든 요소는 200ms 지연
    println("Next element is not ready in 100 ms: $nextElement")

    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 200 ms: $nextElement")

    // 긴 소비 지연 에뮬레이션
    println("Consumer pauses for 300ms")
    delay(300)
    // 다음 요소는 즉시 사용 가능
    nextElement = withTimeoutOrNull(1) { tickerChannel.receive() }
    println("Next element is available immediately after large consumer delay: $nextElement")
    // `receive` 호출 사이의 일시 중지가 고려되어 다음 요소가 더 빨리 도착함에 주목
    nextElement = withTimeoutOrNull(120) { tickerChannel.receive() }
    println("Next element is ready in 100ms after consumer pause in 300ms: $nextElement")

    tickerChannel.cancel() // 더 이상 요소가 필요 없음을 알림
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.3"}
<!--- KNIT example-channel-10.kt -->
> 전체 코드는 [여기](https://github.com/Kotlin/kotlinx.coroutines/blob/master/kotlinx-coroutines-core/jvm/test/guide/example-channel-10.kt)에서 확인할 수 있습니다.
>
{style="note"}

출력 결과는 다음과 같습니다:

```text
Initial element is available immediately: kotlin.Unit
Next element is not ready in 100 ms: null
Next element is ready in 200 ms: kotlin.Unit
Consumer pauses for 300ms
Next element is available immediately after large consumer delay: kotlin.Unit
Next element is ready in 100ms after consumer pause in 300ms: kotlin.Unit
```

<!--- TEST -->

[ticker]는 소비자의 일시 중지 가능성을 인지하고 있으며, 기본적으로 일시 중지가 발생하면 다음에 생성될 요소의 지연 시간을 조정하여 요소가 일정한 속도로 생성되도록 유지하려고 시도합니다.
 
선택적으로 요소 간에 고정된 지연 시간을 유지하도록 `mode` 파라미터를 [TickerMode.FIXED_DELAY]로 지정할 수 있습니다.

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