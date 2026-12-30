[//]: # (title: 控制流程)

<no-index/>

與其他程式語言一樣，Kotlin 能夠根據某段程式碼的求值結果是否為 true 來做出決策。這類程式碼稱為**條件運算式**。Kotlin 也能建立並執行迴圈。

## 條件運算式 {id="conditional-expressions"}

Kotlin 提供 `if` 與 `when` 來檢查條件運算式。 

> 如果你必須在 `if` 與 `when` 之間做出選擇，我們建議使用 `when`，因為它：
> 
> * 讓你的程式碼更易於閱讀。
> * 讓新增其他分支更加容易。
> * 能減少程式碼中的錯誤。
> 
{style="note"}

### If {id="if"}

要使用 `if`，請將條件運算式放在圓括號 `()` 內，並將結果為 true 時要執行的操作放在花括號 `{}` 內：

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

Kotlin 中沒有三元運算子 `condition ? then : else`。相反地，`if` 可以作為運算式使用。如果每個操作只有一行程式碼，花括號 `{}` 是可選的：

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

當你有包含多個分支的條件運算式時，請使用 `when`。

要使用 `when`：

* 將要評估的值放在圓括號 `()` 內。
* 將分支放在花括號 `{}` 內。
* 在每個分支中使用 `->`，將各項檢查與檢查符合時要執行的操作分隔開來。

`when` 既可以作為陳述式使用，也可以作為運算式使用。**陳述式**不傳回任何內容，而是執行操作。

以下是將 `when` 作為陳述式使用的範例：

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

> 請注意，所有分支條件都會依序檢查，直到其中一個條件滿足為止。因此只有第一個符合的分支會被執行。
>
{style="note"}

**運算式**會傳回一個值，供稍後在程式碼中使用。

以下是將 `when` 作為運算式使用的範例。`when` 運算式會立即指派給一個變數，稍後再於 `println()` 函式中使用：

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

到目前為止你看到的 `when` 範例都有一個主體：`obj`。但 `when` 也可以在沒有主體的情況下使用。

此範例使用**不帶**主體的 `when` 運算式來檢查一系列布林運算式：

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

不過，你也可以將同樣的程式碼改為以 `trafficLightState` 作為主體：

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

帶有主體使用 `when` 可以讓你的程式碼更易於閱讀與維護。當你在 `when` 運算式中使用主體時，它還能協助 Kotlin 檢查是否涵蓋了所有可能的情況。否則，如果你在 `when` 運算式中未使用主體，則需要提供一個 else 分支。

## 練習：條件運算式 {id="practice-conditional-expressions"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="檢查兩次擲骰子點數是否相符" id="conditional-expressions-exercise-1">

建立一個簡單的遊戲：如果擲出兩顆骰子的點數相同就算獲勝。使用 `if`，在骰子點數相符時印出 `You win :)`，否則印出 `You lose :(`。

> 在此練習中，你需要匯入套件以便使用 `Random.nextInt()` 函式來產生隨機的 `Int`。
> 如需匯入套件的詳細資訊，請參閱[套件與匯入](packages.md)。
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

> 使用[相等運算子](operator-overloading.md#equality-and-inequality-operators) (`==`) 來比較骰子結果。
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
<def title="印出遊戲主機按鈕對應的操作" id="conditional-expressions-exercise-2">

使用 `when` 運算式更新以下程式，使其印出表格中任何遊戲主機按鈕對應的操作。`button` 的初始值為 `"A"`，但你可以修改它來嘗試其他按鈕。

| **按鈕** | **操作**              |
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

## 範圍 {id="ranges"}

在討論迴圈之前，了解如何建構供迴圈逐一迭代的範圍會很有幫助。

在 Kotlin 中建立範圍最常見的方式是使用 `..` 運算子。例如，`1..4` 等同於 `1, 2, 3, 4`。

若要宣告不包含結束值的範圍，請使用 `..<` 運算子。例如，`1..<4` 等同於 `1, 2, 3`。

若要以遞減順序宣告範圍，請使用 [`downTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/down-to.html)。例如，`4 downTo 1` 等同於 `4, 3, 2, 1`。

若要宣告步進值不為 1 的範圍，請使用 [`step`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/step.html) 以及你期望的遞增值。
例如，`1..5 step 2` 等同於 `1, 3, 5`。

你也可以對 `Char` 範圍執行相同的操作：

* `'a'..'d'` 等同於 `'a', 'b', 'c', 'd'`
* `'z' downTo 's' step 2` 等同於 `'z', 'x', 'v', 't'`

## 迴圈 {id="loops"}

程式設計中最常見的兩種迴圈結構是 `for` 與 `while`。使用 `for` 可以在數值範圍上進行迭代並執行操作。使用 `while` 可以在特定條件滿足之前持續執行操作。

### For {id="for"}

運用你剛學到的範圍知識，可以建立一個 `for` 迴圈來逐一迭代數字 1 到 5，並在每次迭代時印出該數字。

將迭代變數與範圍放在帶有關鍵字 `in` 的圓括號 `()` 內。將你想要完成的操作放在花括號 `{}` 內：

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

集合也可以透過迴圈進行迭代：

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

`while` 有兩種使用方式：

  * 當條件運算式為 true 時執行程式碼區塊。(`while`)
  * 先執行程式碼區塊，然後再檢查條件運算式。(`do-while`)

在第一種使用案例 (`while`) 中：

* 在圓括號 `()` 內宣告讓 while 迴圈繼續執行的條件運算式。
* 在花括號 `{}` 內加入你想要完成的操作。

> 以下範例使用[遞增運算子](operator-overloading.md#increments-and-decrements) `++` 來遞增 `cakesEaten` 變數的值。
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

在第二種使用案例 (`do-while`) 中：

* 在圓括號 `()` 內宣告讓 while 迴圈繼續執行的條件運算式。
* 使用關鍵字 `do` 並在花括號 `{}` 內定義你想要完成的操作。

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

如需條件運算式與迴圈的詳細資訊和範例，請參閱[條件式與迴圈](control-flow.md)。

現在你已經了解 Kotlin 控制流程的基本概念，接著是學習如何撰寫自己的[函式](kotlin-tour-functions.md)了。

## 練習：迴圈 {completion-point="true" id="practice-loops"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="使用 while 與 do-while 迴圈計算披薩切片數量" id="loops-exercise-1">

你有一個計算披薩切片數量的程式，直到湊滿一整顆具有 8 片的披薩為止。請用兩種方式重構此程式：

* 使用 `while` 迴圈。
* 使用 `do-while` 迴圈。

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
<def title="進行 Fizz buzz 遊戲" id="loops-exercise-2">

編寫一個模擬 [Fizz buzz](https://en.wikipedia.org/wiki/Fizz_buzz) 遊戲的程式。你的任務是遞增印出 1 到 100 的數字，將任何可被 3 整除的數字替換為單字 "fizz"，將任何可被 5 整除的數字替換為單字 "buzz"。任何同時可被 3 與 5 整除的數字都必須替換為單字 "fizzbuzz"。

```kotlin
fun main() {
    // Write your code here
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt,tour/basics/kotlin-tour-control-flow/ControlFlowLoopsExercise2Test.kt" id="kotlin-tour-control-flow-loops-exercise-2"}

> 使用 `for` 迴圈計數，並使用 `when` 運算式決定每一步要印出什麼內容。
{style="hint"}

> 使用模數運算子 (`%`) 取得數字相除後的餘數。使用[相等運算子](operator-overloading.md#equality-and-inequality-operators) (`==`) 檢查餘數是否等於零。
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
<def title="印出以指定字母開頭的單字" id="loops-exercise-3">

你有一份單字清單。使用 `for` 與 `if` 僅印出以字母 `l` 開頭的單字。

```kotlin
fun main() {
    val words = listOf("dinosaur", "limousine", "magazine", "language")
    // Write your code here
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/loops-exercise-3.checks.yaml" id="kotlin-tour-control-flow-loops-exercise-3"}

> 對於 `String` 型別，請使用 [`.startsWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/starts-with.html) 函式。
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