[//]: # (title: 帶有接收者的 Lambda 運算式)

<no-index/>

在本章中，你將學習如何將接收者與另一種類型的函式——Lambda 運算式搭配使用，以及它們如何協助你建立領域特定語言。

## 帶有接收者的 Lambda 運算式 {id="lambda-expressions-with-receiver"}

在新手導覽中，你已經學習了如何使用 [Lambda 運算式](kotlin-tour-functions.md#lambda-expressions)。Lambda 運算式也可以擁有接收者。
在這種情況下，Lambda 運算式可以存取接收者的任何成員函數或屬性，而無需每次都明確指定接收者。沒有了這些額外的參照，你的程式碼將更容易閱讀和維護。

> 帶有接收者的 Lambda 運算式也稱為帶有接收者的函式常值。
>
{style="tip"}

定義函式型別時，帶有接收者的 Lambda 運算式的語法會有所不同。首先，寫下你想要擴充的接收者。接著加上一個 `.`，然後完成函式型別定義的其餘部分。例如：

```kotlin
MutableList<Int>.() -> Unit
```

此函式型別包含：

* `MutableList<Int>` 作為接收者。
* 圓括號 `()` 內沒有函式參數。
* 沒有傳回值：`Unit`。

請參考以下在畫布上繪製圖形的範例：

```kotlin
class Canvas {
    fun drawCircle() = println("🟠 Drawing a circle")
    fun drawSquare() = println("🟥 Drawing a square")
}

// 帶有接收者的 Lambda 運算式定義
fun render(block: Canvas.() -> Unit): Canvas {
    val canvas = Canvas()
    // 使用帶有接收者的 Lambda 運算式
    canvas.block()
    return canvas
}

fun main() {
    render {
        drawCircle()
        // 🟠 Drawing a circle
        drawSquare()
        // 🟥 Drawing a square
    }
}
```
{kotlin-runnable="true" id="kotlin-intermediate-tour-lambda-expression-with-receiver"}

在此範例中：

* `Canvas` 類別有兩個模擬繪製圓形或正方形的函式。
* `render()` 函式接收一個 `block` 參數，並傳回 `Canvas` 類別的執行個體。
* `block` 參數是一個帶有接收者的 Lambda 運算式，其中 `Canvas` 類別為接收者。
* `render()` 函式建立了 `Canvas` 類別的執行個體，並在 `canvas` 執行個體上呼叫 `block()` Lambda 運算式，將其作為接收者使用。
* `main()` 函式以一個 Lambda 運算式呼叫 `render()` 函式，該運算式會傳遞給 `block` 參數。
* 在傳遞給 `render()` 函式的 Lambda 內部，程式在 `Canvas` 類別的執行個體上呼叫了 `drawCircle()` 和 `drawSquare()` 函式。

  因為 `drawCircle()` 和 `drawSquare()` 函式是在帶有接收者的 Lambda 運算式中呼叫的，所以可以直接呼叫它們，就如同它們位在 `Canvas` 類別內部一樣。

當你想要建立領域特定語言 (DSL) 時，帶有接收者的 Lambda 運算式非常實用。由於你可以直接存取接收者的成員函數與屬性，而無需明確參照接收者，因此程式碼會變得更加精簡。

為了展示這點，請考慮一個設定選單項目的範例。首先建立一個 `MenuItem` 類別，以及一個包含名為 `item()` 的函式（用於向選單新增項目）和所有選單項目清單 `items` 的 `Menu` 類別：

```kotlin
class MenuItem(val name: String)

class Menu(val name: String) {
    val items = mutableListOf<MenuItem>()

    fun item(name: String) {
        items.add(MenuItem(name))
    }
}
```

接著以建構選單的 `menu()` 函式為起點，將帶有接收者的 Lambda 運算式作為函式參數 (`init`) 傳入：

```kotlin
fun menu(name: String, init: Menu.() -> Unit): Menu {
    // 建立 Menu 類別的執行個體
    val menu = Menu(name)
    // 在類別執行個體上呼叫帶有接收者的 Lambda 運算式 init()
    menu.init()
    return menu
}
```

現在你可以使用此 DSL 來設定選單，並建立一個 `printMenu()` 函式將選單結構輸出至主控台：

```kotlin
class MenuItem(val name: String)

class Menu(val name: String) {
    val items = mutableListOf<MenuItem>()

    fun item(name: String) {
        items.add(MenuItem(name))
    }
}

fun menu(name: String, init: Menu.() -> Unit): Menu {
    val menu = Menu(name)
    menu.init()
    return menu
}

//sampleStart
fun printMenu(menu: Menu) {
    println("Menu: ${menu.name}")
    menu.items.forEach { println("  Item: ${it.name}") }
}

// 使用 DSL
fun main() {
    // 建立選單
    val mainMenu = menu("Main Menu") {
        // 向選單新增項目
        item("Home")
        item("Settings")
        item("Exit")
    }

    // 列印選單
    printMenu(mainMenu)
    // Menu: Main Menu
    //   Item: Home
    //   Item: Settings
    //   Item: Exit
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-intermediate-tour-lambda-expression-with-receiver-dsl"}

如你所見，使用帶有接收者的 Lambda 運算式大幅簡化了建立選單所需的程式碼。Lambda 運算式不僅可用於初始化和建立，也可用於設定。它們常用於為 API、UI 架構和設定建構器建置 DSL，從而產生精簡流暢的程式碼，讓你能夠更輕鬆地專注於底層程式碼結構與邏輯。

Kotlin 的生態系統中有許多此設計模式的範例，例如標準程式庫中的 [`buildList()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-list.html) 和 [`buildString()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/build-string.html) 函式。

> 帶有接收者的 Lambda 運算式可與 Kotlin 中的**型別安全建構器 (type-safe builders)** 結合使用，以打造出在編譯期而非執行階段偵測任何型別問題的 DSL。若要了解更多，請參閱[型別安全建構器](type-safe-builders.md)。
>
{style="tip"}

## 練習 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="使用帶有接收者的 Lambda 運算式處理資料" id="lambda-receivers-exercise-1">

你有一個接受帶有接收者的 Lambda 運算式的 `fetchData()` 函式。請更新該 Lambda 運算式以使用 `append()` 函式，使程式碼的輸出為：`Data received - Processed`。

```kotlin
fun fetchData(callback: StringBuilder.() -> Unit) {
    val builder = StringBuilder("Data received")
    builder.callback()
}

fun main() {
    fetchData {
        // 在此處撰寫你的程式碼
        // Data received - Processed
    }
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-lambdas-receiver/lambda-receivers-exercise-1.checks.yaml" id="kotlin-tour-lambda-receivers-exercise-1"}

```kotlin
fun fetchData(callback: StringBuilder.() -> Unit) {
    val builder = StringBuilder("Data received")
    builder.callback()
}

fun main() {
    fetchData {
        append(" - Processed")
        println(this.toString())
        // Data received - Processed
    }
}
```
{solution="true" id="kotlin-tour-lambda-receivers-solution-1"}

</def>
<def title="處理按兩下事件" id="lambda-receivers-exercise-2">

你有一個 `Button` 類別，以及 `ButtonEvent` 和 `Position` 資料類別。請撰寫一段程式碼以觸發 `Button` 類別的 `onEvent()` 成員函數，來引發按兩下事件。你的程式碼應列印出 `"Double click!"`。

```kotlin
class Button {
    fun onEvent(action: ButtonEvent.() -> Unit) {
        // 模擬按兩下事件（非按按右鍵）
        val event = ButtonEvent(isRightClick = false, amount = 2, position = Position(100, 200))
        event.action() // 觸發事件回呼
    }
}

data class ButtonEvent(
    val isRightClick: Boolean,
    val amount: Int,
    val position: Position
)

data class Position(
    val x: Int,
    val y: Int
)

fun main() {
    val button = Button()

    button.onEvent {
        // 在此處撰寫你的程式碼
        // Double click!
    }
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-lambdas-receiver/lambda-receivers-exercise-2.checks.yaml" id="kotlin-tour-lambda-receivers-exercise-2"}

```kotlin
class Button {
    fun onEvent(action: ButtonEvent.() -> Unit) {
        // 模擬按兩下事件（非按按右鍵）
        val event = ButtonEvent(isRightClick = false, amount = 2, position = Position(100, 200))
        event.action() // 觸發事件回呼
    }
}

data class ButtonEvent(
    val isRightClick: Boolean,
    val amount: Int,
    val position: Position
)

data class Position(
    val x: Int,
    val y: Int
)

fun main() {
    val button = Button()
    
    button.onEvent {
        if (!isRightClick && amount == 2) {
            println("Double click!")
            // Double click!
        }
    }
}
```
{solution="true" id="kotlin-tour-lambda-receivers-solution-2"}

</def>
<def title="建立遞增清單" id="lambda-receivers-exercise-3">

撰寫一個函式，建立一個整數清單的複本，其中每個元素都遞增 1。請使用所提供的函式骨架，以 `incremented` 函式擴充 `List<Int>`。

```kotlin
fun List<Int>.incremented(): List<Int> {
    val originalList = this
    return buildList {
        // 在此處撰寫你的程式碼
    }
}

fun main() {
    val originalList = listOf(1, 2, 3)
    val newList = originalList.incremented()
    println(newList)
    // [2, 3, 4]
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-lambdas-receiver/lambda-receivers-exercise-3.checks.yaml" id="kotlin-tour-lambda-receivers-exercise-3"}

```kotlin
fun List<Int>.incremented(): List<Int> {
    val originalList = this
    return buildList {
        for (n in originalList) add(n + 1)
    }
}

fun main() {
    val originalList = listOf(1, 2, 3)
    val newList = originalList.incremented()
    println(newList)
    // [2, 3, 4]
}
```
{solution="true" id="kotlin-tour-lambda-receivers-solution-3"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-intermediate-scope-functions.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-classes-interfaces.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>