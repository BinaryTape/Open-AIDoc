[//]: # (title: 범위 지정 함수)

<no-index/>

이 장에서는 확장 함수에 대한 이해를 바탕으로, 범위 지정 함수(scope function)를 사용하여 보다 관용적인(idiomatic) 코드를 작성하는 방법을 알아봅니다.

## 범위 지정 함수 {id="scope-functions"}

프로그래밍에서 범위(scope)란 변수나 객체가 인식되는 영역을 의미합니다. 가장 일반적으로 언급되는 범위는 전역 범위(global scope)와 지역 범위(local scope)입니다.

* **전역 범위(Global scope)** – 프로그램 내 어디에서나 접근할 수 있는 변수 또는 객체입니다.
* **지역 범위(Local scope)** – 정의된 블록이나 함수 내부에서만 접근할 수 있는 변수 또는 객체입니다.

Kotlin에는 객체를 감싸는 임시 범위를 생성하고 그 안에서 코드를 실행할 수 있게 해주는 범위 지정 함수도 제공됩니다.

범위 지정 함수를 사용하면 임시 범위 내에서 객체의 이름을 직접 참조할 필요가 없으므로 코드가 훨씬 간결해집니다. 사용하는 범위 지정 함수에 따라 키워드 `this`를 통해 객체를 참조하거나, 키워드 `it`을 통해 인수로 전달받아 객체에 접근할 수 있습니다.

Kotlin에는 `let`, `apply`, `run`, `also`, `with`의 총 5가지 범위 지정 함수가 있습니다.

각 범위 지정 함수는 람다 식을 인자로 받으며, 객체 자체 또는 람다 식의 결과를 반환합니다. 이번 둘러보기에서는 각 범위 지정 함수와 그 사용법을 설명합니다.

> Kotlin 개발자 어드보킷 Sebastian Aigner의 범위 지정 함수 강연인 [Back to the Stdlib: Making the Most of Kotlin's Standard Library](https://youtu.be/DdvgvSHrN9g?feature=shared&t=1511)
> 영상도 시청하실 수 있습니다.
> 
{style="tip"}

### Let {id="let"}

코드에서 null 검사를 수행한 후 반환된 객체로 추가 작업을 처리하고자 할 때는 `let` 범위 지정 함수를 사용합니다.

다음 예제를 살펴보겠습니다.

```kotlin
fun sendNotification(recipientAddress: String): String {
    println("Yo $recipientAddress!")
    return "Notification sent!"
}

fun getNextAddress(): String {
    return "sebastian@jetbrains.com"
}

fun main() {
    val address: String? = getNextAddress()
    sendNotification(address)
}
```
{validate = "false"}

이 예제에는 두 개의 함수가 있습니다.
* `sendNotification()`: 함수 파라미터 `recipientAddress`를 가지며 문자열을 반환합니다.
* `getNextAddress()`: 함수 파라미터가 없으며 문자열을 반환합니다.

이 예제에서는 널 가능(nullable) `String` 타입의 변수 `address`를 생성합니다. 하지만 `sendNotification()` 함수는 `address`가 `null` 값일 가능성을 예상하지 않으므로, 이 함수를 호출할 때 문제가 발생합니다.
그 결과 컴파일러는 다음과 같은 오류를 발생시킵니다. 

```text
Argument type mismatch: actual type is 'String?', but 'String' was expected.
```

초급 둘러보기에서 배웠듯이 if 조건문으로 null 검사를 수행하거나 [엘비스 연산자 `?:`](kotlin-tour-null-safety.md#use-elvis-operator)를 사용할 수 있습니다.
하지만 나중에 코드에서 반환된 객체를 사용해야 한다면 어떻게 해야 할까요? if 조건문**과** else 분기를 사용하면 이를 처리할 수 있습니다.

```kotlin
fun sendNotification(recipientAddress: String): String {
    println("Yo $recipientAddress!")
    return "Notification sent!"
}

fun getNextAddress(): String {
    return "sebastian@jetbrains.com"
}

fun main() { 
    //sampleStart
    val address: String? = getNextAddress()
    val confirm = if(address != null) {
        sendNotification(address)
    } else { null }
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-let-non-null-if"}

그러나 더 간결한 접근 방식은 `let` 범위 지정 함수를 사용하는 것입니다.

```kotlin
fun sendNotification(recipientAddress: String): String {
    println("Yo $recipientAddress!")
    return "Notification sent!"
}

fun getNextAddress(): String {
    return "sebastian@jetbrains.com"
}

fun main() {
    //sampleStart
    val address: String? = getNextAddress()
    val confirm = address?.let {
        sendNotification(it)
    }
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-let-non-null"}

이 예제는 다음과 같이 동작합니다.
* `address`와 `confirm`이라는 변수를 생성합니다.
* `address` 변수에 `let` 범위 지정 함수를 안전한 호출(safe call)로 사용합니다.
* `let` 범위 지정 함수 내에 임시 범위를 생성합니다.
* `sendNotification()` 함수를 `let` 범위 지정 함수에 람다 식으로 전달합니다.
* 임시 범위를 활용하여 `it`을 통해 `address` 변수를 참조합니다.
* 그 결과를 `confirm` 변수에 할당합니다.

이 방식을 사용하면 `address` 변수가 `null` 값일 가능성을 안전하게 처리할 수 있으며, 이후 코드에서 `confirm` 변수를 활용할 수 있습니다.

### Apply {id="apply"}

코드의 나중 시점이 아니라 객체(예: 클래스 인스턴스)가 생성되는 시점에 바로 초기화하려면 `apply` 범위 지정 함수를 사용합니다. 이러한 접근 방식은 코드를 더 읽기 쉽고 관리하기 편하게 만듭니다.

다음 예제를 살펴보겠습니다.

```kotlin
class Client() {
    var token: String? = null
    fun connect() = println("connected!")
    fun authenticate() = println("authenticated!")
    fun getData() : String {
        println("getting data!")
        return "Mock data"
    }
}

val client = Client()

fun main() {
    client.token = "asdf"
    client.connect()
    // connected!
    client.authenticate()
    // authenticated!
    client.getData()
    // getting data!
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-apply-before"}

이 예제에는 `token`이라는 프로퍼티 하나와 `connect()`, `authenticate()`, `getData()`라는 세 개의 멤버 함수를 포함하는 `Client` 클래스가 있습니다.

예제에서는 `main()` 함수에서 `token` 프로퍼티를 초기화하고 멤버 함수를 호출하기 전에 `Client` 클래스의 인스턴스로 `client`를 생성합니다.

이 예제는 짧고 단순하지만, 실제 프로그래밍 환경에서는 클래스 인스턴스를 생성한 후 이를 설정하고 (멤버 함수를 포함하여) 사용하기까지 상당한 간격이 발생할 수 있습니다. 하지만 `apply` 범위 지정 함수를 사용하면 클래스 인스턴스 생성, 설정, 멤버 함수 호출을 코드의 한 위치에서 모두 처리할 수 있습니다.

```kotlin
class Client() {
    var token: String? = null
    fun connect() = println("connected!")
    fun authenticate() = println("authenticated!")
    fun getData() : String {
        println("getting data!")
        return "Mock data"
    }
}
//sampleStart
val client = Client().apply {
    token = "asdf"
    connect()
    // connected!
    authenticate()
    // authenticated!
}

fun main() {
    client.getData()
    // getting data!
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-apply-after"}

이 예제는 다음과 같이 동작합니다.

* `Client` 클래스의 인스턴스로 `client`를 생성합니다.
* `client` 인스턴스에 `apply` 범위 지정 함수를 사용합니다.
* `apply` 범위 지정 함수 내에 임시 범위를 생성하여 프로퍼티나 함수에 접근할 때 `client` 인스턴스를 명시적으로 참조하지 않아도 되도록 합니다.
* `token` 프로퍼티를 업데이트하고 `connect()` 및 `authenticate()` 함수를 호출하는 람다 식을 `apply` 범위 지정 함수에 전달합니다.
* `main()` 함수에서 `client` 인스턴스의 `getData()` 멤버 함수를 호출합니다.

보시다시피, 이러한 방식은 대규모 코드를 다룰 때 매우 유용합니다.

### Run {id="run"}

`apply`와 유사하게 `run` 범위 지정 함수도 객체를 초기화하는 데 사용할 수 있지만, 코드의 특정 시점에서 객체를 초기화**하고 동시에** 즉시 결과를 계산해 내야 할 때 `run`을 사용하는 것이 더 좋습니다.

앞선 `apply` 함수의 예제를 이어가되, 이번에는 매 요청마다 호출되도록 `connect()`와 `authenticate()` 함수를 묶어서 실행하고 싶다고 가정해 보겠습니다.

예시:

```kotlin
class Client() {
    var token: String? = null
    fun connect() = println("connected!")
    fun authenticate() = println("authenticated!")
    fun getData() : String {
        println("getting data!")
        return "Mock data"
    }
}

//sampleStart
val client: Client = Client().apply {
    token = "asdf"
}

fun main() {
    val result: String = client.run {
        connect()
        // connected!
        authenticate()
        // authenticated!
        getData()
        // getting data!
    }
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-run"}

이 예제는 다음과 같이 동작합니다.

* `Client` 클래스의 인스턴스로 `client`를 생성합니다.
* `client` 인스턴스에 `apply` 범위 지정 함수를 사용합니다.
* `apply` 범위 지정 함수 내에 임시 범위를 생성하여 프로퍼티나 함수에 접근할 때 `client` 인스턴스를 명시적으로 참조하지 않아도 되도록 합니다.
* `token` 프로퍼티를 업데이트하는 람다 식을 `apply` 범위 지정 함수에 전달합니다.

`main()` 함수에서는 다음과 같이 동작합니다.

* `String` 타입의 `result` 변수를 생성합니다.
* `client` 인스턴스에 `run` 범위 지정 함수를 사용합니다.
* `run` 범위 지정 함수 내에 임시 범위를 생성하여 프로퍼티나 함수에 접근할 때 `client` 인스턴스를 명시적으로 참조하지 않아도 되도록 합니다.
* `connect()`, `authenticate()`, `getData()` 함수를 호출하는 람다 식을 `run` 범위 지정 함수에 전달합니다.
* 그 결과를 `result` 변수에 할당합니다.

이제 반환된 결과를 이후 코드에서 활용할 수 있습니다.

### Also {id="also"}

객체를 사용하여 추가 작업을 수행한 다음, 코드에서 계속 사용할 수 있도록 객체 자체를 다시 반환받고자 할 때(예: 로그 기록) `also` 범위 지정 함수를 사용합니다.

다음 예제를 살펴보겠습니다.

```kotlin
fun main() {
    val medals: List<String> = listOf("Gold", "Silver", "Bronze")
    val reversedLongUppercaseMedals: List<String> =
        medals
            .map { it.uppercase() }
            .filter { it.length > 4 }
            .reversed()
    println(reversedLongUppercaseMedals)
    // [BRONZE, SILVER]
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-also-before"}

이 예제는 다음과 같이 동작합니다.

* 문자열 리스트를 포함하는 `medals` 변수를 생성합니다.
* `List<String>` 타입의 `reversedLongUppercaseMedals` 변수를 생성합니다.
* `medals` 변수에 `.map()` 확장 함수를 사용합니다.
* `it` 키워드를 통해 `medals`의 각 요소를 참조하고 여기에 `.uppercase()` 확장 함수를 호출하는 람다 식을 `.map()` 함수에 전달합니다.
* `medals` 변수에 `.filter()` 확장 함수를 사용합니다.
* `it` 키워드를 통해 `medals`의 각 요소를 참조하고 해당 리스트 요소의 길이가 4자를 초과하는지 확인하는 조건식(predicate)으로 람다 식을 `.filter()` 함수에 전달합니다.
* `medals` 변수에 `.reversed()` 확장 함수를 사용합니다.
* 그 결과를 `reversedLongUppercaseMedals` 변수에 할당합니다.
* `reversedLongUppercaseMedals` 변수에 포함된 리스트를 출력합니다.

함수 호출 사이에 로깅을 추가하여 `medals` 변수에 어떤 작업이 일어나는지 확인할 수 있다면 매우 유용할 것입니다.
이럴 때 `also` 함수가 유용합니다.

```kotlin
fun main() {
    val medals: List<String> = listOf("Gold", "Silver", "Bronze")
    val reversedLongUppercaseMedals: List<String> =
        medals
            .map { it.uppercase() }
            .also { println(it) }
            // [GOLD, SILVER, BRONZE]
            .filter { it.length > 4 }
            .also { println(it) }
            // [SILVER, BRONZE]
            .reversed()
    println(reversedLongUppercaseMedals)
    // [BRONZE, SILVER]
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-also-after"}

이제 이 예제는 다음과 같이 동작합니다.

* `medals` 변수에 `also` 범위 지정 함수를 사용합니다.
* `also` 범위 지정 함수 내에 임시 범위를 생성하여 함수 파라미터로 사용할 때 `medals` 변수를 명시적으로 참조하지 않아도 되도록 합니다.
* `it` 키워드를 통해 `medals` 변수를 함수 파라미터로 사용하여 `println()` 함수를 호출하는 람다 식을 `also` 범위 지정 함수에 전달합니다.

`also` 함수는 객체 자체를 반환하므로 로깅뿐만 아니라 디버깅, 여러 작업의 체이닝, 그리고 코드의 주요 흐름에 영향을 주지 않는 기타 부수 효과(side effect) 작업을 수행하는 데 매우 유용합니다.

### With {id="with"}

다른 범위 지정 함수와 달리 `with`는 확장 함수가 아니므로 문법이 다릅니다. 수신 객체(receiver object)를 `with`의 인수로 전달합니다.

어떤 객체에 대해 여러 함수를 연달아 호출하고자 할 때 `with` 범위 지정 함수를 사용합니다.

다음 예제를 살펴보겠습니다.

```kotlin
class Canvas {
    fun rect(x: Int, y: Int, w: Int, h: Int): Unit = println("$x, $y, $w, $h")
    fun circ(x: Int, y: Int, rad: Int): Unit = println("$x, $y, $rad")
    fun text(x: Int, y: Int, str: String): Unit = println("$x, $y, $str")
}

fun main() {
    val mainMonitorPrimaryBufferBackedCanvas = Canvas()

    mainMonitorPrimaryBufferBackedCanvas.text(10, 10, "Foo")
    mainMonitorPrimaryBufferBackedCanvas.rect(20, 30, 100, 50)
    mainMonitorPrimaryBufferBackedCanvas.circ(40, 60, 25)
    mainMonitorPrimaryBufferBackedCanvas.text(15, 45, "Hello")
    mainMonitorPrimaryBufferBackedCanvas.rect(70, 80, 150, 100)
    mainMonitorPrimaryBufferBackedCanvas.circ(90, 110, 40)
    mainMonitorPrimaryBufferBackedCanvas.text(35, 55, "World")
    mainMonitorPrimaryBufferBackedCanvas.rect(120, 140, 200, 75)
    mainMonitorPrimaryBufferBackedCanvas.circ(160, 180, 55)
    mainMonitorPrimaryBufferBackedCanvas.text(50, 70, "Kotlin")
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-with-before"}

이 예제는 `rect()`, `circ()`, `text()`라는 세 개의 멤버 함수를 가진 `Canvas` 클래스를 정의합니다. 이 멤버 함수들은 각각 제공된 함수 파라미터로 구성된 문자열을 출력합니다.

예제에서는 `Canvas` 클래스의 인스턴스로 `mainMonitorPrimaryBufferBackedCanvas`를 생성한 후, 서로 다른 함수 파라미터를 사용하여 해당 인스턴스의 멤버 함수들을 차례로 호출합니다.

이 코드는 한눈에 읽기 어렵다는 것을 알 수 있습니다. `with` 함수를 사용하면 코드를 깔끔하게 정리할 수 있습니다.

```kotlin
class Canvas {
    fun rect(x: Int, y: Int, w: Int, h: Int): Unit = println("$x, $y, $w, $h")
    fun circ(x: Int, y: Int, rad: Int): Unit = println("$x, $y, $rad")
    fun text(x: Int, y: Int, str: String): Unit = println("$x, $y, $str")
}

fun main() {
    //sampleStart
    val mainMonitorSecondaryBufferBackedCanvas = Canvas()
    with(mainMonitorSecondaryBufferBackedCanvas) {
        text(10, 10, "Foo")
        rect(20, 30, 100, 50)
        circ(40, 60, 25)
        text(15, 45, "Hello")
        rect(70, 80, 150, 100)
        circ(90, 110, 40)
        text(35, 55, "World")
        rect(120, 140, 200, 75)
        circ(160, 180, 55)
        text(50, 70, "Kotlin")
    }
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-with-after"}

이 예제는 다음과 같이 동작합니다.
* `mainMonitorSecondaryBufferBackedCanvas` 인스턴스를 수신 객체로 하여 `with` 범위 지정 함수를 사용합니다.
* `with` 범위 지정 함수 내에 임시 범위를 생성하여 멤버 함수를 호출할 때 `mainMonitorSecondaryBufferBackedCanvas` 인스턴스를 명시적으로 참조하지 않아도 되도록 합니다.
* 서로 다른 함수 파라미터를 사용하여 일련의 멤버 함수들을 호출하는 람다 식을 `with` 범위 지정 함수에 전달합니다.

이제 코드가 훨씬 읽기 쉬워졌으므로 실수를 줄일 수 있습니다.

## 사용 사례 한눈에 보기 {id="use-case-overview"}

이 섹션에서는 Kotlin에서 사용할 수 있는 다양한 범위 지정 함수와 코드를 보다 관용적으로 작성하기 위한 주요 사용 사례를 살펴보았습니다. 다음 표를 빠른 참조용으로 활용할 수 있습니다. 이 함수들이 내부적으로 어떻게 동작하는지 완벽하게 이해하지 못하더라도 코드에서 사용하는 데는 지장이 없다는 점을 기억해 두세요.

| 함수 | `x`에 접근하는 방식 | 반환값 | 사용 사례 |
|----------|-------------------|---------------|----------------------------------------------------------------------------------------------|
| `let`    | `it`              | 람다 결과 | 코드에서 null 검사를 수행하고, 이후 반환된 객체로 추가 작업을 처리할 때 |
| `apply`  | `this`            | `x`           | 객체 생성 시점에 초기화할 때 |
| `run`    | `this`            | 람다 결과 | 객체 생성 시점에 초기화**하고 동시에** 결과를 계산할 때 |
| `also`   | `it`              | `x`           | 객체를 반환하기 전에 추가 작업을 처리할 때 |
| `with`   | `this`            | 람다 결과 | 객체에 대해 여러 함수를 호출할 때 |

범위 지정 함수에 대한 자세한 내용은 [범위 지정 함수](scope-functions.md)를 참조하세요.

## 실습 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="안전한 호출과 let을 사용하여 함수 다시 작성하기" id="scope-functions-exercise-1">

안전한 호출 연산자 `?.`와 `let` 범위 지정 함수를 사용하여 `.getPriceInEuros()` 함수를 단일 표현식 함수(single-expression function)로 다시 작성해 보세요.

```kotlin
data class ProductInfo(val priceInDollars: Double?)

class Product {
    fun getProductInfo(): ProductInfo? {
        return ProductInfo(100.0)
    }
}

// 이 함수를 다시 작성하세요
fun Product.getPriceInEuros(): Double? {
    val info = getProductInfo()
    if (info == null) return null
    val price = info.priceInDollars
    if (price == null) return null
    return convertToEuros(price)
}

fun convertToEuros(dollars: Double): Double {
    return dollars * 0.85
}

fun main() {
    val product = Product()
    val priceInEuros = product.getPriceInEuros()

    if (priceInEuros != null) {
        println("Price in Euros: €$priceInEuros")
        // Price in Euros: €85.0
    } else {
        println("Price information is not available.")
    }
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-scope-functions/scope-functions-exercise-1.checks.yaml" id="kotlin-tour-scope-functions-exercise-1"}

> `getProductInfo()` 함수에서 `priceInDollars` 프로퍼티에 안전하게 접근하려면 안전한 호출 연산자 `?.`를 사용하세요. 그런 다음 `let` 범위 지정 함수를 사용하여 `priceInDollars` 값을 유로화로 변환하세요.
{style="hint"}

```kotlin
data class ProductInfo(val priceInDollars: Double?)

class Product {
    fun getProductInfo(): ProductInfo? {
        return ProductInfo(100.0)
    }
}

fun Product.getPriceInEuros() = getProductInfo()?.priceInDollars?.let { convertToEuros(it) }

fun convertToEuros(dollars: Double): Double {
    return dollars * 0.85
}

fun main() {
    val product = Product()
    val priceInEuros = product.getPriceInEuros()

    if (priceInEuros != null) {
        println("Price in Euros: €$priceInEuros")
        // Price in Euros: €85.0
    } else {
        println("Price information is not available.")
    }
}
```
{solution="true" id="kotlin-tour-scope-functions-solution-1"}

</def>
<def title="apply와 also 체이닝하기" id="scope-functions-exercise-2">

사용자의 이메일 주소를 업데이트하는 `updateEmail()` 함수가 있습니다. `apply` 범위 지정 함수를 사용하여 이메일 주소를 업데이트한 다음, `also` 범위 지정 함수를 사용하여 `Updating email for user with ID: ${it.id}` 로그 메시지를 출력해 보세요.

```kotlin
data class User(val id: Int, var email: String)

fun updateEmail(user: User, newEmail: String): User = TODO("Replace the TODO() function")

fun main() {
    val user = User(1, "old_email@example.com")
    val updatedUser = updateEmail(user, "new_email@example.com")
    // Updating email for user with ID: 1

    println("Updated User: $updatedUser")
    // Updated User: User(id=1, email=new_email@example.com)
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-scope-functions/scope-functions-exercise-2.checks.yaml" id="kotlin-tour-scope-functions-exercise-2"}

```kotlin
data class User(val id: Int, var email: String)

fun updateEmail(user: User, newEmail: String): User = user.apply {
    this.email = newEmail
}.also { println("Updating email for user with ID: ${it.id}") }

fun main() {
    val user = User(1, "old_email@example.com")
    val updatedUser = updateEmail(user, "new_email@example.com")
    // Updating email for user with ID: 1

    println("Updated User: $updatedUser")
    // Updated User: User(id=1, email=new_email@example.com)
}
```
{solution="true" id="kotlin-tour-scope-functions-solution-2"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-intermediate-extension-functions.md" mode="outline" icon="arrow-left" icon-position="left">이전 단계</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-lambdas-receiver.md" mode="classic" icon="arrow-right" icon-position="right">다음 단계</a>
  </li>
</list>