[//]: # (title: 控制流)

<no-index/>

与其他编程语言一样，Kotlin 能够根据一段代码的求值结果是否为 true 来做出决策。这类代码被称为**条件表达式**。Kotlin 还能够创建循环并进行迭代。

## 条件表达式 {id="conditional-expressions"}

Kotlin 提供了 `if` 和 `when` 来检查条件表达式。 

> 如果你必须在 `if` 和 `when` 之间做出选择，我们建议使用 `when`，因为它：
> 
> * 使你的代码更易于阅读。
> * 使添加另一个分支变得更加容易。
> * 可以减少代码中的错误。
> 
{style="note"}

### If {id="if"}

要使用 `if`，请将条件表达式放在圆括号 `()` 内，并将结果为 true 时要执行的操作放在花括号 `{}` 内：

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

Kotlin 中没有三元运算符 `condition ? then : else`。相反，`if` 可以用作表达式。如果每个操作只有一行代码，则花括号 `{}` 是可选的：

```kotlin
fun main() { 
//sampleStart
    val a = 1
    val b = 2

    println(if (a > b) a else b) // 返回值：2
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-if-expression"}

### When {id="when"}

当你有包含多个分支的条件表达式时，请使用 `when`。

要使用 `when`：

* 将要计算的值放在圆括号 `()` 内。
* 将分支放在花括号 `{}` 内。
* 在每个分支中使用 `->` 将检查条件与检查成功时要执行的操作隔开。

`when` 既可以用作语句，也可以用作表达式。**语句**不返回任何内容，而是执行操作。

以下是将 `when` 用作语句的示例：

```kotlin
fun main() {
//sampleStart
    val obj = "Hello"

    when (obj) {
        // 检查 obj 是否等于 "1"
        "1" -> println("One")
        // 检查 obj 是否等于 "Hello"
        "Hello" -> println("Greeting")
        // 默认语句
        else -> println("Unknown")     
    }
    // Greeting
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-when-statement"}

> 请注意，所有分支条件都按顺序进行检查，直到满足其中一个条件为止。因此只有第一个符合条件的分支会被执行。
>
{style="note"}

**表达式**会返回一个值，该值可在后续代码中使用。

以下是将 `when` 用作表达式的示例。`when` 表达式会立即赋值给一个变量，该变量随后在 `println()` 函数中使用：

```kotlin
fun main() {
//sampleStart    
    val obj = "Hello"    
    
    val result = when (obj) {
        // 如果 obj 等于 "1"，则将 result 设置为 "One"
        "1" -> "One"
        // 如果 obj 等于 "Hello"，则将 result 设置为 "Greeting"
        "Hello" -> "Greeting"
        // 如果前面的条件都不满足，则将 result 设置为 "Unknown"
        else -> "Unknown"
    }
    println(result)
    // Greeting
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-when-expression"}

到目前为止你所看到的 `when` 示例都有一个主体：`obj`。但是 `when` 也可以在没有主体的情况下使用。

此示例使用**不带**主体的 `when` 表达式来检查一系列布尔表达式：

```kotlin
fun main() {
    val trafficLightState = "Red" // 可以是 "Green"、"Yellow" 或 "Red"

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

但是，你也可以编写相同的代码，并将 `trafficLightState` 作为主体：

```kotlin
fun main() {
    val trafficLightState = "Red" // 可以是 "Green"、"Yellow" 或 "Red"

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

使用带有主体的 `when` 可以让代码更易于阅读和维护。在 `when` 表达式中使用主体时，它还可以帮助 Kotlin 检查是否覆盖了所有可能的情况。否则，如果不带主体的 `when` 表达式，则需要提供一个 else 分支。

## 练习：条件表达式 {id="practice-conditional-expressions"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="检查两次掷骰子的结果是否匹配" id="conditional-expressions-exercise-1">

创建一个简单的小游戏：掷两个骰子，如果结果数字相同则获胜。使用 `if`，在骰子点数匹配时打印 `You win :)`，否则打印 `You lose :(`。

> 在此练习中，你将导入一个软件包，以便使用 `Random.nextInt()` 函数来获取一个随机的 `Int`。
> 有关导入软件包的更多信息，请参阅[软件包与导入](packages.md)。
>
{style="tip"}

```kotlin
import kotlin.random.Random

fun main() {
    val firstResult = Random.nextInt(6)
    val secondResult = Random.nextInt(6)
    // 在此处编写你的代码
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/conditional-exercise-1.checks.yaml" id="kotlin-tour-control-flow-conditional-exercise-1"}

> 使用[相等运算符](operator-overloading.md#equality-and-inequality-operators)（`==`）比较骰子结果。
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
<def title="打印游戏机按钮对应的操作" id="conditional-expressions-exercise-2">

使用 `when` 表达式更新以下程序，使其能够打印表格中任意游戏机按钮对应的操作。`button` 的初始值为 `"A"`，但你可以修改它来尝试其他按钮。

| **按钮** | **操作**                 |
|------------|-------------------------|
| A          | Yes                     |
| B          | No                      |
| X          | Menu                    |
| Y          | Nothing                 |
| Other      | There is no such button |

```kotlin
var button = "A"

fun main() {
    println(
        // 在此处编写你的代码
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

## 区间 {id="ranges"}

在讨论循环之前，了解如何构造可供循环迭代的区间很有帮助。

在 Kotlin 中创建区间最常见的方式是使用 `..` 运算符。例如，`1..4` 等同于 `1, 2, 3, 4`。

要声明不包含末尾值的区间，请使用 `..<` 运算符。例如，`1..<4` 等同于 `1, 2, 3`。

要按倒序声明区间，请使用 [`downTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/down-to.html)。例如，`4 downTo 1` 等同于 `4, 3, 2, 1`。

要声明步长不为 1 的递增区间，请使用 [`step`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/step.html) 并指定所需的增量值。
例如，`1..5 step 2` 等同于 `1, 3, 5`。

你也可以对 `Char` 区间执行相同的操作：

* `'a'..'d'` 等同于 `'a', 'b', 'c', 'd'`
* `'z' downTo 's' step 2` 等同于 `'z', 'x', 'v', 't'`

## 循环 {id="loops"}

编程中最常见的两种循环结构是 `for` 和 `while`。使用 `for` 迭代值区间并执行某项操作。使用 `while` 持续执行操作，直到满足特定条件。

### For {id="for"}

运用你刚刚学到的区间知识，你可以创建一个 `for` 循环，迭代数字 1 到 5 并每次打印该数字。

将迭代器和区间放在圆括号 `()` 内，并使用关键字 `in`。将你想要完成的操作放在花括号 `{}` 内：

```kotlin
fun main() {
//sampleStart
    for (number in 1..5) { 
        // number 是迭代器，1..5 是区间
        print(number)
    }
    // 12345
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-for-loop"}

集合也可以通过循环进行迭代：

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

`while` 可以通过两种方式使用：

  * 在条件表达式为 true 时执行代码块。（`while`）
  * 先执行代码块，然后再检查条件表达式。（`do-while`）

在第一种用例中（`while`）：

* 在圆括号 `()` 内声明 while 循环继续执行所需的条件表达式。 
* 在花括号 `{}` 内添加你想要完成的操作。

> 以下示例使用[自增运算符](operator-overloading.md#increments-and-decrements) `++` 来增加 `cakesEaten` 变量的值。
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

在第二种用例中（`do-while`）：

* 在圆括号 `()` 内声明 while 循环继续执行所需的条件表达式。
* 配合关键字 `do` 在花括号 `{}` 内定义你想要完成的操作。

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

有关条件表达式和循环的更多信息与示例，请参阅[条件与循环](control-flow.md)。

现在你已经了解了 Kotlin 控制流的基础知识，是时候学习如何编写自己的[函数](kotlin-tour-functions.md)了。

## 练习：循环 {completion-point="true" id="practice-loops"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="使用 while 和 do-while 循环统计披萨块数" id="loops-exercise-1">

你有一个统计披萨块数的程序，直到凑成整张包含 8 块的披萨。请通过以下两种方式重构该程序：

* 使用 `while` 循环。
* 使用 `do-while` 循环。

```kotlin
fun main() {
    var pizzaSlices = 0
    // 从此处开始重构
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
    // 在此处结束重构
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
<def title="玩 Fizz buzz 游戏" id="loops-exercise-2">

编写一个模拟 [Fizz buzz](https://en.wikipedia.org/wiki/Fizz_buzz) 游戏的程序。你的任务是递增打印 1 到 100 的数字，将任何能被 3 整除的数字替换为单词 "fizz"，将任何能被 5 整除的数字替换为单词 "buzz"。任何同时能被 3 和 5 整除的数字都必须替换为单词 "fizzbuzz"。

```kotlin
fun main() {
    // 在此处编写你的代码
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt,tour/basics/kotlin-tour-control-flow/ControlFlowLoopsExercise2Test.kt" id="kotlin-tour-control-flow-loops-exercise-2"}

> 使用 `for` 循环来计数，并使用 `when` 表达式来决定每一步打印的内容。
{style="hint"}

> 使用取模运算符（`%`）返回除法运算的余数。使用[相等运算符](operator-overloading.md#equality-and-inequality-operators)（`==`）检查余数是否为零。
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
<def title="打印以指定字母开头的单词" id="loops-exercise-3">

你有一个单词列表。使用 `for` 和 `if` 仅打印以字母 `l` 开头的单词。

```kotlin
fun main() {
    val words = listOf("dinosaur", "limousine", "magazine", "language")
    // 在此处编写你的代码
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/loops-exercise-3.checks.yaml" id="kotlin-tour-control-flow-loops-exercise-3"}

> 使用 `String` 类型的 [`.startsWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/starts-with.html) 函数。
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
    <a as="button" href="kotlin-tour-collections.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-functions.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>