[//]: # (title: 함수)

Kotlin에서 함수를 선언하려면 다음을 따릅니다:
* `fun` 키워드를 사용합니다.
* 괄호 `()` 안에 매개변수(parameter)를 지정합니다.
* 필요한 경우 [반환 타입](#return-types)을 포함합니다.

예시:

```kotlin
//sampleStart
// 'double'은 함수의 이름입니다.
// 'x'는 Int 타입의 매개변수입니다.
// 기대되는 반환값 역시 Int 타입입니다.
fun double(x: Int): Int {
    return 2 * x
}
//sampleEnd

fun main() {
    println(double(5))
    // 10
}
```
{kotlin-runnable="true" validate="false" id="kotlin-function-double"}

## 함수 사용법 {id="function-usage"}

함수는 일반적인 방식으로 호출합니다:

```kotlin
val result = double(2)
```

[멤버 함수](classes.md) 또는 [확장 함수](extensions.md#extension-functions)를 호출할 때는 점(`.`)을 사용합니다:

```kotlin
// Stream 클래스의 인스턴스를 생성하고 read()를 호출합니다.
Stream().read()
```

### 매개변수 {id="parameters"}

함수 매개변수는 파스칼 표기법(`name: Type`)으로 선언합니다.
매개변수는 쉼표로 구분해야 하며, 각 매개변수의 타입을 명시적으로 지정해야 합니다:

```kotlin
fun powerOf(number: Int, exponent: Int): Int { /*...*/ }
```

객체를 함수에 전달할 때 컴파일러는 해당 객체에 대한 참조의 복사본을 전달합니다.
복사된 참조는 동일한 객체를 가리키므로, 함수 내에서 객체의 가변 상태(mutable state)를 수정할 수 있습니다.

함수 매개변수는 함수 본문 내에서 읽기 전용(암시적으로 `val`로 선언됨)이므로 재할당할 수 없습니다:

```kotlin
class Counter(var value: Int)

fun reset(counter: Counter) {
    counter.value = 0    // 허용됨: 객체를 수정함
    counter = Counter(0) // 오류: 'val'은 재할당할 수 없음
}
```

함수 매개변수를 선언할 때 [후행 쉼표(trailing comma)](coding-conventions.md#trailing-commas)를 사용할 수 있습니다:

```kotlin
fun powerOf(
    number: Int,
    exponent: Int, // 후행 쉼표
) { /*...*/ }
```

후행 쉼표는 리팩터링과 코드 유지보수에 유용합니다.
어떤 매개변수가 마지막이 될지 신경 쓰지 않고도 선언 내에서 매개변수의 순서를 이동할 수 있습니다.

> Kotlin 함수는 다른 함수를 매개변수로 받거나 인자로 전달할 수 있습니다.
> 자세한 내용은 [](lambdas.md)를 참고하세요.
> 
{style="note"}

### 기본값이 있는 매개변수 {id="parameters-with-default-values"}

매개변수에 기본값(default value)을 지정하여 선택적 매개변수(optional parameter)로 만들 수 있습니다.
Kotlin은 해당 매개변수에 대응하는 인자를 전달하지 않고 함수를 호출할 때 기본값을 사용합니다.
기본값이 있는 매개변수는 _선택적 매개변수(optional parameters)_라고도 합니다.

선택적 매개변수를 사용하면 적절한 기본값을 가진 매개변수를 생략하기 위해 함수의 여러 버전을 오버로드할 필요가 없으므로 여러 오버로드의 필요성이 줄어듭니다.

매개변수 선언 뒤에 `=`를 추가하여 기본값을 설정합니다:

```kotlin
fun read(
    b: ByteArray,
    // 'off'의 기본값은 0입니다.
    off: Int = 0,
    // 'len'의 기본값은 'b' 배열의
    // 크기로 계산됩니다.
    len: Int = b.size,
) { /*...*/ }
```

기본값이 **있는** 매개변수를 기본값이 **없는** 매개변수보다 앞에 선언한 경우, [명명된 인자(named argument)](#named-arguments)를 사용해야만 기본값을 적용할 수 있습니다:

```kotlin
fun greeting(
    userId: Int = 0,
    message: String,
) { /*...*/ }

fun main() {
    // 'userId'의 기본값으로 0을 사용합니다.
    greeting(message = "Hello!")

    // 오류: 'message' 매개변수에 전달된 값이 없습니다.
    greeting("Hello!")
}
```
{kotlin-runnable="true" validate="false" id="default-before-ordinary"}

[후행 람다(trailing lambda)](lambdas.md#passing-trailing-lambdas)는 이 규칙의 예외입니다.
마지막 매개변수가 전달된 함수와 일치해야 하기 때문입니다:

```kotlin
fun main() {
//sampleStart
fun greeting(
    userId: Int = 0,
    message: () -> Unit,
) {
    println(userId)
    message()
}

// 'userId'의 기본값을 사용합니다.
greeting() { 
    println("Hello!") 
}
// 0
// Hello!
//sampleEnd
}
```
{kotlin-runnable="true" id="default-before-trailing-lambda"}

[메서드 오버라이딩](inheritance.md#overriding-methods) 시 항상 기본 메서드의 기본 매개변수 값을 사용합니다.
기본 매개변수 값을 가진 메서드를 오버라이드할 때는 시그니처에서 기본 매개변수 값을 생략해야 합니다:

```kotlin
open class Shape {
    open fun draw(width: Int = 10, height: Int = 5) { /*...*/ }
}

class Rectangle : Shape() {
    // 여기서는 기본값을 지정할 수 없지만,
    // 이 함수 역시 기본적으로 'width'에 10, 'height'에 5를
    // 사용합니다.
    override fun draw(width: Int, height: Int) { /*...*/ }
}
```

#### 비상수 표현식을 기본값으로 사용 {id="non-constant-expressions-as-default-values"}

상수가 아닌 표현식을 매개변수의 기본값으로 지정할 수 있습니다.
예를 들어, 기본값은 아래 예제의 `len` 매개변수처럼 함수 호출의 결과나 다른 인자의 값을 사용하는 계산식일 수 있습니다:

```kotlin
fun read(
    b: ByteArray,
    off: Int = 0,
    len: Int = b.size,
) { /*...*/ }
```

다른 매개변수의 값을 참조하는 매개변수는 반드시 순서상 뒤에 선언되어야 합니다.
이 예제에서 `len`은 반드시 `b` 뒤에 선언되어야 합니다.

일반적으로 어떠한 표현식이든 매개변수의 기본값으로 할당할 수 있습니다.
그러나 기본값은 해당 매개변수 **없이** 함수가 호출되어 기본값을 할당해야 하는 경우에만 평가됩니다.
예를 들어, 다음 함수는 `print` 매개변수 없이 호출될 때만 문자열을 출력합니다:

```kotlin
fun main() {
//sampleStart
    fun read(
        b: Int,
        print: Unit? = println("No argument passed for 'print'")
    ) { println(b) }
    
    // "No argument passed for 'print'"를 출력한 후 "1"을 출력합니다.
    read(1)
    // "1"만 출력합니다.
    read(1, null)
//sampleEnd
}
```
{kotlin-runnable="true" id="non-constant-default"}

함수 선언의 마지막 매개변수가 함수형 타입인 경우, 해당하는 [람다](lambdas.md#lambda-expression-syntax) 인자를 명명된 인자로 전달하거나 [괄호 외부](lambdas.md#passing-trailing-lambdas)로 전달할 수 있습니다:

```kotlin
fun main() {
    //sampleStart
    fun log(
        level: Int = 0,
        code:  Int = 1,
        action: () -> Unit,
    ) { println (level)
        println (code)
        action() }
    
    // 'level'에 1을 전달하고 'code'에는 기본값 1을 사용합니다.
    log(1) { println("Connection established") }
    
    // 두 기본값을 모두 사용합니다('level'은 0, 'code'는 1).
    log(action = { println("Connection established") })
    
    // 이전 호출과 동일하며 두 기본값을 모두 사용합니다.
    log { println("Connection established") }
    //sampleEnd
}
```
{kotlin-runnable="true" id="lambda-outside-parentheses"}

### 명명된 인자 {id="named-arguments"}

함수를 호출할 때 하나 이상의 인자에 이름을 지정할 수 있습니다.
이는 함수 호출에 인자가 많을 때 유용할 수 있습니다.
이러한 경우 어떤 값이 어떤 인자에 해당하는지 연결하기 어려우며, 특히 그 값이 `null`이거나 불리언(Boolean) 값일 때 더욱 그렇습니다.

함수 호출에서 명명된 인자를 사용할 때는 원하는 순서대로 나열할 수 있습니다.

기본값을 가진 4개의 인자가 있는 `reformat()` 함수를 살펴보겠습니다:

```kotlin
fun reformat(
    str: String,
    normalizeCase: Boolean = true,
    upperCaseFirstLetter: Boolean = true,
    divideByCamelHumps: Boolean = false,
    wordSeparator: Char = ' ',
) { /*...*/ }
```

이 함수를 호출할 때 일부 인자에 이름을 지정할 수 있습니다:

```kotlin
reformat(
    "String!",
    normalizeCase = false,
    upperCaseFirstLetter = false,
    divideByCamelHumps = true,
    '_'
)
```

기본값이 있는 모든 인자를 생략할 수도 있습니다:

```kotlin
reformat("This is a long String!")
```

기본값이 있는 인자를 모두 생략하는 대신 _일부만_ 생략할 수도 있습니다.
그러나 첫 번째로 생략된 인자 이후의 모든 인자에는 반드시 이름을 지정해야 합니다:

```kotlin
reformat(
    "This is a short String!",
    upperCaseFirstLetter = false,
    wordSeparator = '_'
)
```

해당 인자의 이름을 지정하여 [가변 개수 인자(vararg)](#variable-number-of-arguments-varargs)를 전달할 수 있습니다.
이 예제에서는 배열을 전달합니다:

```kotlin
fun mergeStrings(vararg strings: String) { /*...*/ }

mergeStrings(strings = arrayOf("a", "b", "c"))
```

<!-- Rationale for named arguments interaction with varargs is here https://youtrack.jetbrains.com/issue/KT-52505#focus=Comments-27-6147916.0-0 -->

> JVM에서 Java 함수를 호출할 때는 명명된 인자 구문을 사용할 수 없습니다. Java 바이트코드가 함수 매개변수의 이름을
> 항상 보존하지는 않기 때문입니다.
>
{style="note"}

### 반환 타입 {id="return-types"}

블록 본문을 가진 함수(중괄호 `{}` 안에 명령문을 넣는 방식)를 선언할 때는 항상 반환 타입을 명시적으로 지정해야 합니다.
유일한 예외는 함수가 `Unit`을 반환하는 경우이며, [이 경우에는 반환 타입 지정을 생략할 수 있습니다](#unit-returning-functions).

Kotlin은 블록 본문을 가진 함수의 반환 타입을 추론하지 않습니다. 제어 흐름이 복잡할 수 있어 읽는 사람이나 때로는 컴파일러에게도 반환 타입이 불분명해질 수 있기 때문입니다. 그러나 [단일 표현식 함수](#single-expression-functions)의 경우 반환 타입을 지정하지 않아도 Kotlin이 추론할 수 있습니다.

Kotlin 함수는 단일 값을 반환하지만, 그 값에 여러 개의 데이터가 포함될 수 있습니다. 이러한 값을 표현하는 방법은 [여러 값 반환하기](#return-multiple-values)를 참고하세요.

#### 여러 값 반환하기 {id="return-multiple-values"}

명확한 의미를 가진 여러 개의 연관된 값을 반환해야 하는 경우, 단 하나의 함수에서만 사용하더라도 [데이터 클래스(data class)](data-classes.md)를 선언하세요:

```kotlin
data class OrderSummary(
    val subtotal: Double,
    val tax: Double,
)

fun calculateOrderSummary(prices: List<Double>): OrderSummary {
    val subtotal = prices.sum()
    val tax = subtotal * 0.2
    return OrderSummary(subtotal, tax)
}

fun main() {
    val summary = calculateOrderSummary(listOf(12.50, 8.00, 4.50))

    println(summary.subtotal)
    // 25.0
    println(summary.tax)
    // 5.0
}
```
{kotlin-runnable="true" id="return-multiple-values-data-class"}

데이터 클래스는 서로 다른 의미를 가진 여러 값을 반환할 때 매우 유용합니다. 반환되는 값들이 동일한 종류이고 이를 하나의 그룹으로 다루고자 한다면 컬렉션을 반환하는 것을 고려해 보세요:

```kotlin
data class Person(val name: String)

val friendGroups = listOf(
    listOf(Person("Alice"), Person("Bob")),
    listOf(Person("Charlie"), Person("Diana"), Person("Eve")),
    listOf(Person("Frank"))
)

fun findLargestGroupOfFriends(): List<Person> {
    return friendGroups.maxByOrNull { it.size } ?: emptyList()
}

fun main() {
    val largestGroup = findLargestGroupOfFriends()

    println(largestGroup.map { it.name })
    // [Charlie, Diana, Eve]
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4" id="return-multiple-values-list"}

고정된 개수의 값을 반환해야 한다면 표준 라이브러리의 [`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/) 또는 [`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/) 데이터 클래스를 사용할 수도 있습니다. 그러나 이들의 프로퍼티 이름은 `first`, `second`, `third`와 같이 제네릭하므로 결과를 이해하기 어려울 수 있습니다.

예를 들어, `calculateOrderTotals()` 함수가 `Pair`를 반환하더라도 각 `Double`이 무엇을 나타내는지 명확하지 않습니다:

```kotlin
fun calculateOrderTotals(prices: List<Double>): Pair<Double, Double> {
    val subtotal = prices.sum()
    val tax = subtotal * 0.2
    return Pair(subtotal, tax)
}

fun main() {
    val totals = calculateOrderTotals(listOf(12.50, 8.00, 4.50))

    // 'first'가 무엇을 의미하는가?
    println(totals.first)
    // 25.0
  
    // 'second'는 무엇을 의미하는가?
    println(totals.second)
    // 5.0
}
```
{kotlin-runnable="true" id="return-multiple-values-pair"}

서로 다른 의미를 가진 결과라면 [`OrderSummary` 데이터 클래스 예제](#return-multiple-values)처럼 설명적인 프로퍼티 이름을 가진 데이터 클래스를 사용하는 것이 좋습니다.

### 단일 표현식 함수 {id="single-expression-functions"}

함수 본문이 단일 표현식으로 구성된 경우 중괄호를 생략하고 `=` 기호 뒤에 본문을 지정할 수 있습니다:

```kotlin
fun double(x: Int): Int = x * 2
```

대부분의 경우 [반환 타입](#return-types)을 명시적으로 선언하지 않아도 됩니다:

```kotlin
// 컴파일러가 함수가 Int를 반환한다고 추론합니다.
fun double(x: Int) = x * 2
```

단일 표현식에서 반환 타입을 추론할 때 컴파일러에 문제가 발생할 수 있습니다.
이러한 경우에는 반환 타입을 명시적으로 작성해야 합니다.
예를 들어 재귀 함수나 상호 재귀 함수(서로 호출하는 함수), 그리고 `fun empty() = null`과 같이 타입 없는 표현식을 사용하는 함수는 항상 반환 타입이 필요합니다.

추론된 반환 타입을 사용할 때는 컴파일러가 의도와 다른 덜 유용한 타입을 추론할 수 있으므로 실제 결과를 반드시 확인하세요.
위 예제에서 `double()` 함수가 `Int` 대신 `Number`를 반환하도록 하려면 이를 명시적으로 선언해야 합니다.

표현식 본문 내에서 `return` 문을 사용하는 경우 반환 타입을 명시적으로 지정해야 합니다:

```kotlin
fun getDisplayNameOrDefault(userId: String?): String =
    getDisplayName(userId ?: return "default")
```

### Unit을 반환하는 함수 {id="unit-returning-functions"}

함수에 블록 본문이 있고 명시적인 반환 타입이 없는 경우, 컴파일러는 반환 타입을 `Unit`으로 추론합니다.

`Unit`은 `Unit`이라는 단 하나의 값만 가지는 타입입니다. 이 값은 [객체(object)](object-declarations.md)이므로 단 하나의 `Unit` 인스턴스만 존재합니다.
다른 프로그래밍 언어의 `void`와 달리 `Unit`은 실제 타입이며, 코드에서 값이 필요한 경우 해당 값을 사용할 수 있습니다.
이 방식을 통해 결과를 생성하는 함수와 동작만 수행하는 함수가 동일한 타입 모델에 맞출 수 있습니다. 둘 다 값을 반환하며, 함수형 타입으로 표현되거나 제네릭 API와 함께 사용될 수 있습니다.

함수 선언에서 `Unit`을 명시하거나 그 값을 명시적으로 반환할 필요는 없습니다. 그러나 `() -> Unit`과 같이 함수형 타입의 일부인 경우에는 반드시 `Unit`을 명시해야 합니다. 예를 들어, `Unit`을 명시적으로 반환하지 않는 `printHello()` 함수를 선언해 보겠습니다:

```kotlin
// 함수형 타입 매개변수('action')의 선언에는 
// 여전히 명시적인 반환 타입이 필요합니다.
fun printHello(name: String?, action: () -> Unit) {
    if (name != null)
        println("Hello $name")
    else
        println("Hi there!")

    action()
}

fun main() {
    printHello("Kodee") {
        println("This runs after the greeting.")
        // Hello Kodee
        // This runs after the greeting.
    }

    printHello(null) {
        println("No name provided, but action still runs.")
        // Hi there!
        // No name provided, but action still runs.
    }
}
```
{kotlin-runnable="true" validate="false" id="return-unit-implicit"}

이는 반환 타입과 반환값을 명시적으로 지정하는 다음과 같은 더 장황한 선언과 동일합니다:

```kotlin
//sampleStart
// `() -> Unit` 함수형 타입에는 `Unit`이 필수이지만,
// `printHello()`의 반환 타입으로 `: Unit`을 선언하는 것은 선택 사항입니다.
fun printHello(name: String?, action: () -> Unit): Unit {
    if (name != null)
        println("Hello $name")
    else
        println("Hi there!")

    action()
    // `Unit` 값을 명시적으로 반환하는 것은 선택 사항입니다.
    return Unit
}
//sampleEnd
fun main() {
    printHello("Kodee") {
        println("This action runs when a name is given.")
        // Hello Kodee
        // This action runs when a name is given.
    }
    printHello(null) {
        println("This action runs when no name is provided.")
        // Hi there!
        // This action runs when no name is provided.
    }
}
```
{kotlin-runnable="true" validate="false" id="return-unit-explicit"}

### 가변 개수 인자 (vararg) {id="variable-number-of-arguments-varargs"}

함수에 가변 개수의 인자를 전달하려면 매개변수(일반적으로 마지막 매개변수) 중 하나를 `vararg` 수정자로 지정할 수 있습니다.
함수 내부에서는 `T` 타입의 `vararg` 매개변수를 `T`의 배열로 사용할 수 있습니다:

```kotlin
fun <T> asList(vararg ts: T): List<T> {
    val result = ArrayList<T>()
    for (t in ts) // ts는 Array입니다.
        result.add(t)
    return result
}
```

그런 다음 함수에 가변 개수의 인자를 전달할 수 있습니다:

```kotlin
fun <T> asList(vararg ts: T): List<T> {
    val result = ArrayList<T>()
    for (t in ts) // ts는 Array입니다.
        result.add(t)
    return result
}

fun main() {
    //sampleStart
    val list = asList(1, 2, 3)
    println(list)
    // [1, 2, 3]
    //sampleEnd
}
```
{kotlin-runnable="true" validate="false" id="varargs-aslist"}

단 하나의 매개변수만 `vararg`로 지정할 수 있습니다.
매개변수 목록의 마지막이 아닌 위치에 `vararg` 매개변수를 선언하는 경우, 뒤따르는 매개변수들의 값은 명명된 인자를 사용하여 전달해야 합니다.
매개변수가 함수형 타입인 경우 괄호 외부에 람다를 배치하여 값을 전달할 수도 있습니다.

`vararg` 함수를 호출할 때는 `asList(1, 2, 3)` 예제처럼 인자를 개별적으로 전달할 수 있습니다.
이미 배열이 있고 그 내용을 `vararg` 매개변수로 또는 그 일부로 함수에 전달하려는 경우, 배열 이름 앞에 `*`를 붙여 [스프레드 연산자(spread operator)](arrays.md#pass-variable-number-of-arguments-to-a-function)를 사용하세요:

```kotlin
fun <T> asList(vararg ts: T): List<T> {
    val result = ArrayList<T>()
    for (t in ts)
        result.add(t)
    return result
}

fun main() {
    //sampleStart
    val a = arrayOf(1, 2, 3)

    // 함수는 [-1, 0, 1, 2, 3, 4] 배열을 받습니다.
    list = asList(-1, 0, *a, 4)

    println(list)
    // [-1, 0, 1, 2, 3, 4]
    //sampleEnd
}
```
{kotlin-runnable="true" validate="false" id="varargs-aslist-with-array"}

[원시 타입 배열(primitive type array)](arrays.md#primitive-type-arrays)을 `vararg`로 전달하려면 [`.toTypedArray()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-typed-array.html) 함수를 사용하여 일반(타입이 지정된) 배열로 변환해야 합니다:

```kotlin
// 'a'는 원시 타입 배열인 IntArray입니다.
val a = intArrayOf(1, 2, 3)
val list = asList(-1, 0, *a.toTypedArray(), 4)
```

### 중위 표기법 (Infix notation) {id="infix-notation"}

`infix` 키워드를 사용하면 괄호나 점 없이 호출할 수 있는 함수를 선언할 수 있습니다.
이를 통해 코드에서 간단한 함수 호출을 더 읽기 쉽게 만들 수 있습니다.

```kotlin
infix fun Int.shl(x: Int): Int { /*...*/ }

// 일반적인 표기법을 사용하여 함수를 호출합니다.
1.shl(2)

// 중위 표기법을 사용하여 함수를 호출합니다.
1 shl 2
```

중위 함수는 다음 요구 사항을 충족해야 합니다:

* 클래스의 멤버 함수이거나 [확장 함수](extensions.md)여야 합니다.
* 단 하나의 매개변수만 가져야 합니다.
* 매개변수는 [가변 개수 인자](#variable-number-of-arguments-varargs)(`vararg`)를 받을 수 없으며 [기본값](#parameters-with-default-values)을 가질 수 없습니다.

> 중위 함수 호출은 산술 연산자, 타입 캐스트, `rangeTo` 연산자보다 우선순위가 낮습니다.
> 다음 표현식들은 동일합니다:
> * `1 shl 2 + 3`은 `1 shl (2 + 3)`과 동일합니다.
> * `0 until n * 2`는 `0 until (n * 2)`와 동일합니다.
> * `xs union ys as Set<*>`는 `xs union (ys as Set<*>)`과 동일합니다.
>
> 반면에 중위 함수 호출의 우선순위는 불리언 연산자 `&&` 및 `||`, `is` 및 `in` 검사, 그리고 기타 일부 연산자보다 높습니다. 다음 표현식들 또한 동일합니다:
> * `a && b xor c`는 `a && (b xor c)`와 동일합니다.
> * `a xor b in c`는 `(a xor b) in c`와 동일합니다.
>
{style="note"}

중위 함수는 항상 수신 객체(receiver)와 매개변수가 모두 명시되어야 합니다.
현재 수신 객체에서 중위 표기법을 사용하여 메서드를 호출할 때는 명시적으로 `this`를 사용하세요.
이를 통해 모호함 없는 구문 분석이 보장됩니다.

```kotlin
class MyStringCollection {
    val items = mutableListOf<String>()

    infix fun add(s: String) {
        println("Adding: $s")
        items += s
    }

    fun build() {
        add("first")      // 올바름: 일반적인 함수 호출
        this add "second" // 올바름: 명시적 수신 객체를 사용한 중위 호출
        // add "third"    // 컴파일러 오류: 명시적 수신 객체가 필요함
    }

    fun printAll() = println("Items = $items")
}

fun main() {
    val myStrings = MyStringCollection()
    // 리스트에 "first"와 "second"를 추가합니다.
    myStrings.build()
      
    myStrings.printAll()
    // Adding: first
    // Adding: second
    // Items = [first, second]
}
```
{kotlin-runnable="true" id="infix-notation-example"}

## 함수 스코프 {id="function-scope"}

Kotlin 함수는 파일의 최상위 레벨(top level)에 선언할 수 있으므로, 함수를 담기 위해 별도의 클래스를 생성할 필요가 없습니다.
함수는 또한 _멤버 함수_ 또는 _확장 함수_로 지역적으로 선언될 수도 있습니다.

### 지역 함수 {id="local-functions"}

Kotlin은 다른 함수 내부에 선언된 함수인 지역 함수(local function)를 지원합니다.
예를 들어, 다음 코드는 주어진 그래프에 대한 깊이 우선 탐색(DFS) 알고리즘을 구현합니다.
외부 `dfs()` 함수 내부의 지역 `dfs()` 함수를 사용하여 구현을 숨기고 재귀 호출을 처리합니다:

```kotlin
class Person(val name: String) {
    val friends = mutableListOf<Person>()
}
class SocialGraph(val people: List<Person>)
//sampleStart
fun dfs(graph: SocialGraph) {
    fun dfs(current: Person, visited: MutableSet<Person>) {
        if (!visited.add(current)) return
        println("Visited ${current.name}")
        for (friend in current.friends)
            dfs(friend, visited)
    }
    dfs(graph.people[0], HashSet())
}
//sampleEnd
fun main() {
    val alice = Person("Alice")
    val bob = Person("Bob")
    val charlie = Person("Charlie")
    alice.friends += bob
    bob.friends += charlie
    charlie.friends += alice
    val network = SocialGraph(listOf(alice, bob, charlie))
    dfs(network)
}
```
{kotlin-runnable="true" id="local-functions-dfs"}

지역 함수는 외부 함수의 지역 변수(클로저)에 접근할 수 있습니다.
위의 경우 `visited` 함수 매개변수를 지역 변수로 만들 수 있습니다:

```kotlin
class Person(val name: String) {
    val friends = mutableListOf<Person>()
}
class SocialGraph(val people: List<Person>)
//sampleStart
fun dfs(graph: SocialGraph) {
    val visited = HashSet<Person>()
    fun dfs(current: Person) {
        if (!visited.add(current)) return
        println("Visited ${current.name}")
        for (friend in current.friends)
            dfs(friend)
    }
    dfs(graph.people[0])
}
//sampleEnd
fun main() {
    val alice = Person("Alice")
    val bob = Person("Bob")
    val charlie = Person("Charlie")
    alice.friends += bob
    bob.friends += charlie
    charlie.friends += alice
    val network = SocialGraph(listOf(alice, bob, charlie))
    dfs(network)
}
```
{kotlin-runnable="true" id="local-functions-dfs-with-local-variable"}

### 멤버 함수 {id="member-functions"}

멤버 함수는 클래스나 객체 내부에 정의된 함수입니다:

```kotlin
class Sample {
    fun foo() { print("Foo") }
}
```

멤버 함수를 호출하려면 인스턴스 또는 객체 이름을 작성한 후 점(`.`)을 추가하고 함수 이름을 작성합니다:

```kotlin
// Stream 클래스의 인스턴스를 생성하고 read()를 호출합니다.
Stream().read()
```

클래스와 멤버 오버라이딩에 대한 자세한 내용은 [클래스](classes.md) 및 [상속](classes.md#inheritance)을 참고하세요.

## 제네릭 함수 {id="generic-functions"}

함수 이름 앞에 꺾쇠괄호 `<>`를 사용하여 함수의 제네릭 매개변수를 지정할 수 있습니다:

```kotlin
fun <T> singletonList(item: T): List<T> { /*...*/ }
```

제네릭 함수에 대한 자세한 내용은 [제네릭](generics.md)을 참고하세요.

## 꼬리 재귀 함수 {id="tail-recursive-functions"}

Kotlin은 [꼬리 재귀(tail recursion)](https://en.wikipedia.org/wiki/Tail_call)로 알려진 함수형 프로그래밍 스타일을 지원합니다.
일반적으로 루프를 사용하는 일부 알고리즘의 경우 스택 오버플로의 위험 없이 재귀 함수를 대신 사용할 수 있습니다.
함수에 `tailrec` 수정자가 붙어 있고 필수적인 형식적 조건을 충족하면, 컴파일러가 재귀를 최적화하여 빠르고 효율적인 루프 기반 버전으로 대체합니다:

```kotlin
import kotlin.math.cos
import kotlin.math.abs

// 임의의 "충분히 정밀한" 정확도
val eps = 1E-10

tailrec fun findFixPoint(x: Double = 1.0): Double =
    if (abs(x - cos(x)) < eps) x else findFixPoint(cos(x))
```

이 코드는 코사인 함수의 고정점(수학 상수)을 계산합니다.
이 함수는 결과가 더 이상 변하지 않을 때까지 `1.0`부터 시작하여 `cos()`를 반복적으로 호출하며, 지정된 정밀도 `eps`에 대해 `0.7390851332151611`이라는 결과를 산출합니다.
이 코드는 다음과 같은 보다 전통적인 스타일과 동일합니다:

```kotlin
import kotlin.math.cos
import kotlin.math.abs

// 임의의 "충분히 정밀한" 정확도
val eps = 1E-10

private fun findFixPoint(): Double {
    var x = 1.0
    while (true) {
        val y = cos(x)
        if (abs(x - y) < eps) return x
        x = cos(x)
    }
}
```

`tailrec` 수정자는 함수가 마지막 작업으로 자기 자신을 호출할 때만 적용할 수 있습니다.
재귀 호출 뒤에 추가 코드가 있는 경우, [`try`/`catch`/`finally` 블록](exceptions.md#handle-exceptions-using-try-catch-blocks) 내부인 경우,
또는 함수가 [`open`](inheritance.md) 상태인 경우에는 꼬리 재귀를 사용할 수 없습니다.

**참고 항목**:
* [인라인 함수](inline-functions.md)
* [확장 함수](extensions.md)
* [고차 함수 및 람다](lambdas.md)