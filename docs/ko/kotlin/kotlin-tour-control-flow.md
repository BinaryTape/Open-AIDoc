[//]: # (title: 제어 흐름)

<no-index/>

다른 프로그래밍 언어와 마찬가지로, Kotlin은 특정 코드 조각이 참(true)으로 평가되는지 여부에 따라 결정을 내릴 수 있습니다. 이러한 코드 조각을 **조건식(conditional expression)**이라고 부릅니다. 또한 Kotlin은 루프(loop)를 생성하고 반복 순회할 수도 있습니다.

## 조건식 {id="conditional-expressions"}

Kotlin은 조건식을 확인하기 위해 `if`와 `when`을 제공합니다. 

> `if`와 `when` 중에서 선택해야 한다면, 다음과 같은 이유로 `when`을 사용하는 것을 권장합니다:
> 
> * 코드의 가독성이 향상됩니다.
> * 다른 분기(branch)를 추가하기가 더 쉽습니다.
> * 코드 작성 시 실수를 줄일 수 있습니다.
> 
{style="note"}

### If {id="if"}

`if`를 사용하려면 괄호 `()` 안에 조건식을 넣고, 결과가 참일 때 실행할 동작을 중괄호 `{}` 안에 추가합니다:

```kotlin
fun main() {
//sampleStart
    val d: Int
    val check = true

    if (check) {
        d = 1
    } else {
        d = 2
    }

    println(d)
    // 1
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-if"}

Kotlin에는 삼항 연산자 `condition ? then : else`가 없습니다. 대신 `if`를 표현식(expression)으로 사용할 수 있습니다. 동작별로 실행할 코드가 한 줄뿐이라면 중괄호 `{}`를 생략할 수 있습니다:

```kotlin
fun main() { 
//sampleStart
    val a = 1
    val b = 2

    println(if (a > b) a else b) // Returns a value: 2
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-if-expression"}

### When {id="when"}

여러 개의 분기를 가진 조건식이 필요할 때는 `when`을 사용하세요.

`when`을 사용하는 방법은 다음과 같습니다:

* 평가하려는 값을 괄호 `()` 안에 넣습니다.
* 분기들을 중괄호 `{}` 안에 넣습니다.
* 각 분기마다 `->`를 사용하여 검사 조건과 해당 조건이 충족될 때 실행할 동작을 구분합니다.

`when`은 문(statement) 또는 표현식(expression)으로 사용할 수 있습니다. **문(statement)**은 아무런 값도 반환하지 않고 동작만 수행합니다.

다음은 `when`을 문으로 사용하는 예시입니다:

```kotlin
fun main() {
//sampleStart
    val obj = "Hello"

    when (obj) {
        // Checks whether obj equals to "1"
        "1" -> println("One")
        // Checks whether obj equals to "Hello"
        "Hello" -> println("Greeting")
        // Default statement
        else -> println("Unknown")     
    }
    // Greeting
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-when-statement"}

> 모든 분기 조건은 만족하는 분기가 나타날 때까지 순차적으로 검사됩니다. 따라서 가장 먼저 일치하는 분기 하나만 실행됩니다.
>
{style="note"}

**표현식(expression)**은 코드의 뒷부분에서 사용할 수 있는 값을 반환합니다.

다음은 `when`을 표현식으로 사용하는 예시입니다. `when` 표현식의 결과가 변수에 즉시 할당되고, 이후 이 변수가 `println()` 함수와 함께 사용됩니다:

```kotlin
fun main() {
//sampleStart    
    val obj = "Hello"    
    
    val result = when (obj) {
        // If obj equals "1", sets result to "one"
        "1" -> "One"
        // If obj equals "Hello", sets result to "Greeting"
        "Hello" -> "Greeting"
        // Sets result to "Unknown" if no previous condition is satisfied
        else -> "Unknown"
    }
    println(result)
    // Greeting
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-when-expression"}

지금까지 살펴본 `when` 예시에서는 모두 대상(subject)인 `obj`가 있었습니다. 하지만 `when`은 대상 없이도 사용할 수 있습니다.

다음 예시는 대상 **없이** `when` 표현식을 사용하여 일련의 불리언(Boolean) 식을 검사합니다:

```kotlin
fun main() {
    val trafficLightState = "Red" // This can be "Green", "Yellow", or "Red"

    val trafficAction = when {
        trafficLightState == "Green" -> "Go"
        trafficLightState == "Yellow" -> "Slow down"
        trafficLightState == "Red" -> "Stop"
        else -> "Malfunction"
    }

    println(trafficAction)
    // Stop
}
```
{kotlin-runnable="true" id="kotlin-tour-when-expression-boolean"}

그러나 대상을 지정하여 `trafficLightState`를 검사하도록 동일한 코드를 작성할 수도 있습니다:

```kotlin
fun main() {
    val trafficLightState = "Red" // This can be "Green", "Yellow", or "Red"

    val trafficAction = when (trafficLightState) {
        "Green" -> "Go"
        "Yellow" -> "Slow down"
        "Red" -> "Stop"
        else -> "Malfunction"
    }

    println(trafficAction)  
    // Stop
}
```
{kotlin-runnable="true" id="kotlin-tour-when-expression-boolean-subject"}

대상을 포함하여 `when`을 사용하면 코드를 읽고 유지보수하기가 더 쉬워집니다. 또한 `when` 표현식에 대상을 사용할 경우, 가능한 모든 케이스가 빠짐없이 처리되었는지 Kotlin이 검증하는 데에도 도움이 됩니다. 반대로 대상 없이 `when` 표현식을 사용한다면 반드시 else 분기를 제공해야 합니다.

## 실습: 조건식 {id="practice-conditional-expressions"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="주사위 두 개의 눈이 일치하는지 확인하기" id="conditional-expressions-exercise-1">

두 개의 주사위를 굴려 같은 숫자가 나오면 승리하는 간단한 게임을 만들어 보세요. `if`를 사용하여 주사위 숫자가 일치하면 `You win :)`을 출력하고, 그렇지 않으면 `You lose :(`를 출력하세요.

> 이 연습 문제에서는 임의의 `Int`를 얻기 위해 `Random.nextInt()` 함수를 사용할 수 있도록 패키지를 가져옵니다(import).
> 패키지 가져오기에 대한 자세한 내용은 [패키지와 임포트(Packages and imports)](packages.md)를 참조하세요.
>
{style="tip"}

```kotlin
import kotlin.random.Random

fun main() {
    val firstResult = Random.nextInt(6)
    val secondResult = Random.nextInt(6)
    // Write your code here
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/conditional-exercise-1.checks.yaml" id="kotlin-tour-control-flow-conditional-exercise-1"}

> 주사위 결과를 비교하려면 [동등 연산자(equality operator)](operator-overloading.md#equality-and-inequality-operators) (`==`)를 사용하세요.
{style="hint"}

```kotlin
import kotlin.random.Random

fun main() {
    val firstResult = Random.nextInt(6)
    val secondResult = Random.nextInt(6)
    if (firstResult == secondResult)
        println("You win :)")
    else
        println("You lose :(")
}
```
{solution="true" id="kotlin-tour-control-flow-conditional-solution-1"}

</def>
<def title="게임 콘솔 버튼에 해당하는 동작 출력하기" id="conditional-expressions-exercise-2">

`when` 표현식을 사용하여 표에 나와 있는 게임 콘솔 버튼별 동작을 출력하도록 다음 프로그램을 수정하세요. `button`의 초깃값은 `"A"`이지만 다른 버튼으로 변경하여 테스트해 볼 수 있습니다.

| **버튼** | **동작**                 |
|------------|-------------------------|
| A          | Yes                     |
| B          | No                      |
| X          | Menu                    |
| Y          | Nothing                 |
| 기타       | There is no such button |

```kotlin
var button = "A"

fun main() {
    println(
        // Write your code here
    )
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/conditional-exercise-2.checks.yaml" id="kotlin-tour-control-flow-conditional-exercise-2"}

```kotlin
var button = "A"

fun main() {
    println(
        when (button) {
            "A" -> "Yes"
            "B" -> "No"
            "X" -> "Menu"
            "Y" -> "Nothing"
            else -> "There is no such button"
        }
    )
}
```
{solution="true" id="kotlin-tour-control-flow-conditional-solution-2"}

</def>
</deflist>

## 범위(Ranges) {id="ranges"}

루프에 대해 알아보기 전에, 루프가 반복 순회할 수 있도록 범위를 생성하는 방법을 알아두면 유용합니다.

Kotlin에서 범위를 생성하는 가장 일반적인 방법은 `..` 연산자를 사용하는 것입니다. 예를 들어 `1..4`는 `1, 2, 3, 4`와 동일합니다.

끝 값을 포함하지 않는 범위를 선언하려면 `..<` 연산자를 사용합니다. 예를 들어 `1..<4`는 `1, 2, 3`과 동일합니다.

역순으로 범위를 선언하려면 [`downTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/down-to.html)를 사용하세요. 예를 들어 `4 downTo 1`은 `4, 3, 2, 1`과 동일합니다.

1이 아닌 특정 간격으로 증가하는 범위를 선언하려면 [`step`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/step.html)과 원하는 증가값을 함께 사용하세요.
예를 들어 `1..5 step 2`는 `1, 3, 5`와 동일합니다.

`Char` 범위에서도 동일한 방식을 사용할 수 있습니다:

* `'a'..'d'`는 `'a', 'b', 'c', 'd'`와 동일합니다.
* `'z' downTo 's' step 2`는 `'z', 'x', 'v', 't'`와 동일합니다.

## 루프(Loops) {id="loops"}

프로그래밍에서 가장 흔히 사용되는 루프 구조는 `for`와 `while`입니다. 값의 범위를 반복 순회하면서 특정 동작을 수행할 때는 `for`를 사용하세요. 특정 조건이 충족될 때까지 동작을 계속 반복할 때는 `while`을 사용하세요.

### For {id="for"}

앞서 배운 범위에 대한 지식을 활용하여 1부터 5까지 숫자를 순회하며 매번 해당 숫자를 출력하는 `for` 루프를 작성할 수 있습니다.

키워드 `in`과 함께 괄호 `()` 안에 반복자(iterator)와 범위를 지정합니다. 실행하고자 하는 동작은 중괄호 `{}` 안에 추가합니다:

```kotlin
fun main() {
//sampleStart
    for (number in 1..5) { 
        // number is the iterator and 1..5 is the range
        print(number)
    }
    // 12345
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-for-loop"}

컬렉션 역시 루프로 순회할 수 있습니다:

```kotlin
fun main() { 
//sampleStart
    val cakes = listOf("carrot", "cheese", "chocolate")

    for (cake in cakes) {
        println("Yummy, it's a $cake cake!")
    }
    // Yummy, it's a carrot cake!
    // Yummy, it's a cheese cake!
    // Yummy, it's a chocolate cake!
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-for-collection-loop"}

### While {id="while"}

`while`은 두 가지 방식으로 사용할 수 있습니다:

  * 조건식이 참인 동안 코드 블록을 실행합니다. (`while`)
  * 코드 블록을 먼저 실행한 다음 조건식을 확인합니다. (`do-while`)

첫 번째 사용 방식(`while`):

* 괄호 `()` 안에 while 루프가 계속 실행되기 위한 조건식을 선언합니다.
* 중괄호 `{}` 안에 실행하려는 동작을 추가합니다.

> 다음 예제에서는 [증가 연산자(increment operator)](operator-overloading.md#increments-and-decrements) `++`를 사용하여 `cakesEaten` 변수의 값을 증가시킵니다.
>
{style="tip"}

```kotlin
fun main() {
//sampleStart
    var cakesEaten = 0
    while (cakesEaten < 3) {
        println("Eat a cake")
        cakesEaten++
    }
    // Eat a cake
    // Eat a cake
    // Eat a cake
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-while-loop"}

두 번째 사용 방식(`do-while`):

* 괄호 `()` 안에 while 루프가 계속 실행되기 위한 조건식을 선언합니다.
* 키워드 `do`와 함께 중괄호 `{}` 안에 실행하려는 동작을 정의합니다.

```kotlin
fun main() {
//sampleStart
    var cakesEaten = 0
    var cakesBaked = 0
    while (cakesEaten < 3) {
        println("Eat a cake")
        cakesEaten++
    }
    do {
        println("Bake a cake")
        cakesBaked++
    } while (cakesBaked < cakesEaten)
    // Eat a cake
    // Eat a cake
    // Eat a cake
    // Bake a cake
    // Bake a cake
    // Bake a cake
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-while-do-loop"}

조건식과 루프에 대한 자세한 정보와 예시는 [조건과 루프(Conditions and loops)](control-flow.md)를 참조하세요.

이제 Kotlin 제어 흐름의 기본기를 익혔으므로, 나만의 [함수(functions)](kotlin-tour-functions.md)를 작성하는 방법을 배울 차례입니다.

## 실습: 루프 {completion-point="true" id="practice-loops"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="while 및 do-while 루프를 사용하여 피자 조각 수 세기" id="loops-exercise-1">

피자 한 판인 8조각이 될 때까지 피자 조각 수를 세는 프로그램이 있습니다. 이 프로그램을 두 가지 방식으로 리팩터링하세요:

* `while` 루프 사용하기.
* `do-while` 루프 사용하기.

```kotlin
fun main() {
    var pizzaSlices = 0
    // Start refactoring here
    pizzaSlices++
    println("There's only $pizzaSlices slice/s of pizza :(")
    pizzaSlices++
    println("There's only $pizzaSlices slice/s of pizza :(")
    pizzaSlices++
    println("There's only $pizzaSlices slice/s of pizza :(")
    pizzaSlices++
    println("There's only $pizzaSlices slice/s of pizza :(")
    pizzaSlices++
    println("There's only $pizzaSlices slice/s of pizza :(")
    pizzaSlices++
    println("There's only $pizzaSlices slice/s of pizza :(")
    pizzaSlices++
    println("There's only $pizzaSlices slice/s of pizza :(")
    pizzaSlices++
    // End refactoring here
    println("There are $pizzaSlices slices of pizza. Hooray! We have a whole pizza! :D")
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt,tour/basics/kotlin-tour-control-flow/ControlFlowLoopsExercise1Test.kt" id="kotlin-tour-control-flow-loops-exercise-1"}

```kotlin
fun main() {
    var pizzaSlices = 0
    while ( pizzaSlices < 7 ) {
        pizzaSlices++
        println("There's only $pizzaSlices slice/s of pizza :(")
    }
    pizzaSlices++
    println("There are $pizzaSlices slices of pizza. Hooray! We have a whole pizza! :D")
}
```
{solution="true" id="kotlin-tour-control-flow-loops-exercise-1-solution-1"}

```kotlin
fun main() {
    var pizzaSlices = 0
    pizzaSlices++
    do {
        println("There's only $pizzaSlices slice/s of pizza :(")
        pizzaSlices++
    } while ( pizzaSlices < 8 )
    println("There are $pizzaSlices slices of pizza. Hooray! We have a whole pizza! :D")
}
```
{solution="true" id="kotlin-tour-control-flow-loops-exercise-1-solution-2"}

</def>
<def title="Fizz buzz 게임 만들기" id="loops-exercise-2">

[Fizz buzz](https://en.wikipedia.org/wiki/Fizz_buzz) 게임을 시뮬레이션하는 프로그램을 작성하세요. 목표는 1부터 100까지 숫자를 1씩 증가시키며 출력하되, 3으로 나누어떨어지는 숫자는 "fizz"라는 단어로 대체하고, 5로 나누어떨어지는 숫자는 "buzz"라는 단어로 대체하는 것입니다. 3과 5 모두로 나누어떨어지는 숫자는 "fizzbuzz"로 대체해야 합니다.

```kotlin
fun main() {
    // Write your code here
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt,tour/basics/kotlin-tour-control-flow/ControlFlowLoopsExercise2Test.kt" id="kotlin-tour-control-flow-loops-exercise-2"}

> `for` 루프로 숫자를 세고, `when` 표현식으로 각 단계에서 출력할 내용을 결정하세요.
{style="hint"}

> 나눗셈의 나머지를 구할 때는 나머지 연산자(`%`)를 사용하세요. 나머지가 0인지 확인하려면 [동등 연산자(equality operator)](operator-overloading.md#equality-and-inequality-operators) (`==`)를 사용하세요.
{style="hint"}

```kotlin
fun main() {
    for (number in 1..100) {
        println(
            when {
                number % 15 == 0 -> "fizzbuzz"
                number % 3 == 0 -> "fizz"
                number % 5 == 0 -> "buzz"
                else -> "$number"
            }
        )
    }
}
```
{solution="true" id="kotlin-tour-control-flow-loops-solution-2"}

</def>
<def title="특정 문자로 시작하는 단어 출력하기" id="loops-exercise-3">

단어 목록이 주어집니다. `for`와 `if`를 사용하여 문자 `l`로 시작하는 단어만 출력하세요.

```kotlin
fun main() {
    val words = listOf("dinosaur", "limousine", "magazine", "language")
    // Write your code here
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/loops-exercise-3.checks.yaml" id="kotlin-tour-control-flow-loops-exercise-3"}

> `String` 타입에 제공되는 [`.startsWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/starts-with.html) 함수를 사용하세요.
{style="hint"}

```kotlin
fun main() {
    val words = listOf("dinosaur", "limousine", "magazine", "language")
    for (w in words) {
        if (w.startsWith("l"))
            println(w)
    }
}
```
{solution="true" id="kotlin-tour-control-flow-loops-solution-3"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-collections.md" mode="outline" icon="arrow-left" icon-position="left">Previous step</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-functions.md" mode="classic" icon="arrow-right" icon-position="right">Next step</a>
  </li>
</list>