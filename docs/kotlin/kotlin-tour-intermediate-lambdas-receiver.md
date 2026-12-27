[//]: # (title: 带接收者的 lambda 表达式)

<no-index/>

在本章中，你将学习如何在另一种类型的函数——lambda 表达式中使用接收者，以及它们如何帮助你创建领域专用语言。

## 带接收者的 lambda 表达式 {id="lambda-expressions-with-receiver"}

在初级教程中，你已经学习了如何使用 [lambda 表达式](kotlin-tour-functions.md#lambda-expressions)。Lambda 表达式也可以拥有接收者。
在这种情况下，lambda 表达式可以访问接收者的任何成员函数或属性，而无需每次都显式指定接收者。没有了这些额外的引用，你的代码将更易于阅读和维护。

> 带接收者的 lambda 表达式也被称为带接收者的函数字面值。
>
{style="tip"}

定义函数类型时，带接收者的 lambda 表达式语法会有所不同。首先，编写你想要扩展的接收者。接着，输入一个 `.`，然后完成函数类型定义的其余部分。例如：

```kotlin
MutableList<Int>.() -> Unit
```

该函数类型包含：

* 作为接收者的 `MutableList<Int>`。
* 圆括号 `()` 内无函数形参。
* 无返回值：`Unit`。

参考以下在画布上绘制形状的示例：

```kotlin
class Canvas {
    fun drawCircle() = println("🟠 Drawing a circle")
    fun drawSquare() = println("🟥 Drawing a square")
}

// 带接收者的 lambda 表达式定义
fun render(block: Canvas.() -> Unit): Canvas {
    val canvas = Canvas()
    // 使用带接收者的 lambda 表达式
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

在此示例中：

* `Canvas` 类有两个用于模拟绘制圆形或正方形的函数。
* `render()` 函数接受一个 `block` 形参，并返回 `Canvas` 类的实例。
* `block` 形参是一个带接收者的 lambda 表达式，其中 `Canvas` 类是接收者。
* `render()` 函数创建 `Canvas` 类的一个实例，并在 `canvas` 实例上调用 `block()` lambda 表达式，将其作为接收者使用。
* `main()` 函数使用一个 lambda 表达式调用 `render()` 函数，该表达式被传递给 `block` 形参。
* 在传递给 `render()` 函数的 lambda 内部，程序在 `Canvas` 类的实例上调用了 `drawCircle()` 和 `drawSquare()` 函数。

  由于 `drawCircle()` 和 `drawSquare()` 函数是在带接收者的 lambda 表达式中调用的，因此可以直接调用它们，就像在 `Canvas` 类内部一样。

当你想要创建领域专用语言 (DSL) 时，带接收者的 lambda 表达式非常有用。因为你可以访问接收者的成员函数和属性而无需显式引用接收者，这使你的代码更加精炼。

为了演示这一点，来看一个配置菜单项的示例。首先定义一个 `MenuItem` 类，以及一个包含添加菜单项函数 `item()` 和所有菜单项列表 `items` 的 `Menu` 类：

```kotlin
class MenuItem(val name: String)

class Menu(val name: String) {
    val items = mutableListOf<MenuItem>()

    fun item(name: String) {
        items.add(MenuItem(name))
    }
}
```

接下来，我们将带接收者的 lambda 表达式作为函数形参 (`init`) 传递给用于构建菜单的 `menu()` 函数作为起点：

```kotlin
fun menu(name: String, init: Menu.() -> Unit): Menu {
    // 创建 Menu 类的实例
    val menu = Menu(name)
    // 在类实例上调用带接收者的 lambda 表达式 init()
    menu.init()
    return menu
}
```

现在你可以使用该 DSL 来配置菜单，并创建一个 `printMenu()` 函数将菜单结构打印到控制台：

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
    // 创建菜单
    val mainMenu = menu("Main Menu") {
        // 向菜单添加项
        item("Home")
        item("Settings")
        item("Exit")
    }

    // 打印菜单
    printMenu(mainMenu)
    // Menu: Main Menu
    //   Item: Home
    //   Item: Settings
    //   Item: Exit
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-intermediate-tour-lambda-expression-with-receiver-dsl"}

正如你所见，使用带接收者的 lambda 表达式极大地简化了创建菜单所需的代码。Lambda 表达式不仅适用于初始化和创建，还适用于配置。它们通常用于为 API、UI 框架和配置构建器构建 DSL，以生成精简的代码，让你能够更轻松地专注于底层代码结构和逻辑。

Kotlin 生态系统中有许多此设计模式的示例，例如标准库中的 [`buildList()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-list.html) 和 [`buildString()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/build-string.html) 函数。

> 在 Kotlin 中，带接收者的 lambda 表达式可以与**类型安全构建器**结合使用，以创建在编译时而非运行时检测类型问题的 DSL。要了解更多信息，请参阅[类型安全构建器](type-safe-builders.md)。
>
{style="tip"}

## 练习 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="使用带接收者的 lambda 表达式处理数据" id="lambda-receivers-exercise-1">

你有一个接受带接收者的 lambda 表达式的 `fetchData()` 函数。请更新该 lambda 表达式以使用 `append()` 函数，使你的代码输出为：`Data received - Processed`。

```kotlin
fun fetchData(callback: StringBuilder.() -> Unit) {
    val builder = StringBuilder("Data received")
    builder.callback()
}

fun main() {
    fetchData {
        // 在此处编写你的代码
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
<def title="处理双击事件" id="lambda-receivers-exercise-2">

你有一个 `Button` 类以及 `ButtonEvent` 和 `Position` 数据类。编写代码调用 `Button` 类的 `onEvent()` 成员函数以触发双击事件。你的代码应打印 `"Double click!"`。

```kotlin
class Button {
    fun onEvent(action: ButtonEvent.() -> Unit) {
        // 模拟双击事件（非右键点击）
        val event = ButtonEvent(isRightClick = false, amount = 2, position = Position(100, 200))
        event.action() // 触发事件回调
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
        // 在此处编写你的代码
        // Double click!
    }
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-lambdas-receiver/lambda-receivers-exercise-2.checks.yaml" id="kotlin-tour-lambda-receivers-exercise-2"}

```kotlin
class Button {
    fun onEvent(action: ButtonEvent.() -> Unit) {
        // 模拟双击事件（非右键点击）
        val event = ButtonEvent(isRightClick = false, amount = 2, position = Position(100, 200))
        event.action() // 触发事件回调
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
<def title="创建递增列表" id="lambda-receivers-exercise-3">

编写一个函数，创建整数列表的副本，其中每个元素都递增 1。请使用提供的函数骨架，通过 `incremented` 函数扩展 `List<Int>`。

```kotlin
fun List<Int>.incremented(): List<Int> {
    val originalList = this
    return buildList {
        // 在此处编写你的代码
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