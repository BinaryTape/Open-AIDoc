[//]: # (title: Hello world)

<no-index/>

這是一個印出 "Hello, world!" 的簡單程式：

```kotlin
fun main() {
    println("Hello, world!")
    // Hello, world!
}
```
{kotlin-runnable="true" id="hello-world-kotlin"}

在 Kotlin 中：

* `fun` 用於宣告函式
* `main()` 函式是程式開始執行的進入點
* 函式的主體寫在花括號 `{}` 內
* [`println()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/println.html) 與 [`print()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/print.html) 函式會將其引數印出至標準輸出

函式是一組執行特定任務的指令。建立函式後，每當需要執行該任務時都可以使用它，而無需重新撰寫所有指令。後續章節將更詳細地討論函式。在此之前，所有範例都會使用 `main()` 函式。

## 變數 {id="variables"}

所有程式都需要儲存資料，而變數正是用來達成此目的。在 Kotlin 中，你可以宣告：

* 使用 `val` 宣告唯讀變數
* 使用 `var` 宣告可變變數

> 唯讀變數一旦賦值後就無法再更改。
>
{style="note"}

若要指派值，請使用指派運算子 `=`。

例如：

```kotlin
fun main() { 
//sampleStart
    val popcorn = 5    // 有 5 盒爆米花
    val hotdog = 7     // 有 7 份熱狗
    var customers = 10 // 隊伍中有 10 位顧客
    
    // 部分顧客離開了隊伍
    customers = 8
    println(customers)
    // 8
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-variables"}

> 變數可以在程式開頭宣告於 `main()` 函式之外。以這種方式宣告的變數稱為在**頂層**宣告。
> 
{style="tip"}

由於 `customers` 是一個可變變數，因此其值在宣告後可以被重新指派。

> 我們建議預設將所有變數宣告為唯讀 (`val`)。僅在確實需要時才使用可變變數 (`var`)。這樣做可以降低意外修改不應變更內容的風險。
> 
{style="note"}

## 字串範本 {id="string-templates"}

了解如何將變數的內容印出到標準輸出非常實用。你可以透過**字串範本**來達成。
你可以使用範本運算式來存取儲存在變數及其他物件中的資料，並將其轉換為字串。
字串值是用雙引號 `"` 包裹的一連串字元。範本運算式一律以錢字號 `$` 開頭。

若要在範本運算式中對一段程式碼求值，請將程式碼置於錢字號 `$` 後方的花括號 `{}` 內。

例如：

```kotlin
fun main() { 
//sampleStart
    val customers = 10
    println("There are $customers customers")
    // There are 10 customers
    
    println("There are ${customers + 1} customers")
    // There are 11 customers
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-string-templates"}

若要了解更多資訊，請參閱[字串範本](strings.md#string-templates)。

你會注意到變數沒有宣告任何型別。Kotlin 自行推論出了該型別：`Int`。本導覽將在[下一章](kotlin-tour-basic-types.md)中說明 Kotlin 的各種基本型別以及如何宣告它們。

## 練習 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true">
<def title="使用字串範本印出陳述式" id="hello-world-exercise-1">

使用字串插值完成程式碼，使程式將 `"Mary is 20 years old"` 印出到標準輸出：

```kotlin
fun main() {
    val name = "Mary"
    val age = 20
    // 在此撰寫你的程式碼
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-hello-world/exercise.checks.yaml" id="kotlin-tour-hello-world-exercise"}

```kotlin
fun main() {
    val name = "Mary"
    val age = 20
    println("$name is $age years old")
}
```
{solution="true" id="kotlin-tour-hello-world-solution"}

</def>
</deflist>

<seealso></seealso>

<list id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-basic-types.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>