[//]: # (title: 制御フロー)

<no-index/>

他のプログラミング言語と同様に、Kotlin でもコードの一部分が true（真）と評価されるかどうかに基づいて決定を下すことができます。このようなコードのまとまりを**条件式**（conditional expression）と呼びます。また、Kotlin ではループを作成して反復処理を行うこともできます。

## 条件式 {id="conditional-expressions"}

Kotlin では、条件式をチェックするために `if` と `when` が用意されています。 

> `if` と `when` のどちらを選ぶか迷った場合は、以下の理由から `when` の使用をお勧めします。
> 
> * コードが読みやすくなる。
> * 分岐（ブランチ）の追加が容易になる。
> * コードのミスを減らすことができる。
> 
{style="note"}

### If {id="if"}

`if` を使用するには、丸括弧 `()` 内に条件式を記述し、その結果が true の場合に実行する処理を中括弧 `{}` 内に記述します。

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

Kotlin には三項演算子 `condition ? then : else` は存在しません。その代わりに、`if` を式（expression）として使用できます。実行する処理が1行だけの場合、中括弧 `{}` は省略可能です。

```kotlin
fun main() { 
//sampleStart
    val a = 1
    val b = 2

    println(if (a > b) a else b) // 値を返す: 2
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-if-expression"}

### When {id="when"}

複数の分岐を持つ条件式がある場合は、`when` を使用します。

`when` の使い方：

* 評価したい値を丸括弧 `()` 内に配置します。
* 各分岐を中括弧 `{}` 内に配置します。
* 各分岐で `->` を使用して、条件チェックとそれが合致した場合に実行するアクションを区切ります。

`when` は文（statement）としても式（expression）としても使用できます。**文**（statement）は何も返さず、代わりにアクションを実行します。

以下は、`when` を文として使用する例です。

```kotlin
fun main() {
//sampleStart
    val obj = "Hello"

    when (obj) {
        // obj が "1" と等しいかをチェック
        "1" -> println("One")
        // obj が "Hello" と等しいかをチェック
        "Hello" -> println("Greeting")
        // デフォルトの文
        else -> println("Unknown")     
    }
    // Greeting
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-when-statement"}

> すべての分岐条件は、そのうちの1つが満たされるまで順番にチェックされます。したがって、最初に合致した分岐のみが実行されます。
>
{style="note"}

**式**（expression）は、後でコード内で使用できる値を返します。

以下は、`when` を式として使用する例です。`when` 式の結果はすぐに変数へ代入され、その変数は後で `println()` 関数で使用されます。

```kotlin
fun main() {
//sampleStart    
    val obj = "Hello"    
    
    val result = when (obj) {
        // obj が "1" と等しい場合、result を "One" に設定
        "1" -> "One"
        // obj が "Hello" と等しい場合、result を "Greeting" に設定
        "Hello" -> "Greeting"
        // それ以前の条件が満たされない場合、result を "Unknown" に設定
        else -> "Unknown"
    }
    println(result)
    // Greeting
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-when-expression"}

ここまでに見てきた `when` の例には、どちらも主語（subject）として `obj` がありました。しかし、`when` は主語なしでも使用できます。

次の例では、主語**なし**の `when` 式を使用して、一連の Boolean 式をチェックしています。

```kotlin
fun main() {
    val trafficLightState = "Red" // "Green"、"Yellow"、または "Red" になり得ます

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

ただし、同じコードを `trafficLightState` を主語にして書くこともできます。

```kotlin
fun main() {
    val trafficLightState = "Red" // "Green"、"Yellow"、または "Red" になり得ます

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

主語を持つ `when` を使用すると、コードが読みやすく、保守しやすくなります。また、`when` 式で主語を使用すると、Kotlin が考えられるすべてのケースをカバーしているかどうかをチェックするのにも役立ちます。主語を持たない `when` 式を使用する場合は、else 分岐を提供する必要があります。

## 練習問題: 条件式 {id="practice-conditional-expressions"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="2つのサイコロの出目が一致するかどうかをチェックする" id="conditional-expressions-exercise-1">

2つのサイコロを振って同じ目が出たら勝ちになる簡単なゲームを作成してください。出目が一致した場合は `You win :)` を、そうでない場合は `You lose :(` を `if` を使って出力してください。

> この演習では、ランダムな `Int` を取得するために `Random.nextInt()` 関数を使用できるようにパッケージをインポートします。
> パッケージのインポートに関する詳細は、[パッケージとインポート](packages.md)を参照してください。
>
{style="tip"}

```kotlin
import kotlin.random.Random

fun main() {
    val firstResult = Random.nextInt(6)
    val secondResult = Random.nextInt(6)
    // ここにコードを書いてください
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/conditional-exercise-1.checks.yaml" id="kotlin-tour-control-flow-conditional-exercise-1"}

> サイコロの結果を比較するには、[等価演算子](operator-overloading.md#equality-and-inequality-operators)（`==`）を使用します。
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
<def title="ゲーム機のボタンに対応するアクションを出力する" id="conditional-expressions-exercise-2">

`when` 式を使用して、表にある任意のゲーム機ボタンに対応するアクションを出力するように次のプログラムを更新してください。`button` の初期値は `"A"` ですが、他のボタンを試すために変更してもかまいません。

| **ボタン** | **アクション**          |
|------------|-------------------------|
| A          | Yes                     |
| B          | No                      |
| X          | Menu                    |
| Y          | Nothing                 |
| その他     | There is no such button |

```kotlin
var button = "A"

fun main() {
    println(
        // ここにコードを書いてください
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

## 範囲（レンジ） {id="ranges"}

ループについて説明する前に、ループが反復処理を行うための範囲（レンジ）を構築する方法を知っておくと便利です。

Kotlin で範囲を作成する最も一般的な方法は、`..` 演算子を使用することです。例えば、`1..4` は `1, 2, 3, 4` と同等です。

末尾の値を含まない範囲を宣言するには、`..<` 演算子を使用します。例えば、`1..<4` は `1, 2, 3` と同等です。

逆順の範囲を宣言するには、[`downTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/down-to.html) を使用します。例えば、`4 downTo 1` は `4, 3, 2, 1` と同等です。

1 以外のステップで増加する範囲を宣言するには、[`step`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.ranges/step.html) と任意の増分値を使用します。
例えば、`1..5 step 2` は `1, 3, 5` と同等です。

`Char` の範囲でも同様のことができます。

* `'a'..'d'` は `'a', 'b', 'c', 'd'` と同等
* `'z' downTo 's' step 2` は `'z', 'x', 'v', 't'` と同等

## ループ {id="loops"}

プログラミングにおける最も一般的な2つのループ構造は、`for` と `while` です。値の範囲を反復処理してアクションを実行するには `for` を使用します。特定の条件が満たされるまでアクションを継続するには `while` を使用します。

### For {id="for"}

範囲について学んだ知識を活用して、1 から 5 までの数値を反復処理し、その都度数値を出力する `for` ループを作成できます。

丸括弧 `()` 内にキーワード `in` とともにイテレータと範囲を配置します。実行したいアクションを中括弧 `{}` 内に追加します。

```kotlin
fun main() {
//sampleStart
    for (number in 1..5) { 
        // number はイテレータ、1..5 は範囲
        print(number)
    }
    // 12345
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-for-loop"}

コレクションもループで反復処理できます。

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

`while` は2通りの方法で使用できます。

  * 条件式が true の間、コードブロックを実行する。（`while`）
  * 先にコードブロックを実行してから、条件式をチェックする。（`do-while`）

1つ目の使用例（`while`）：

* while ループを継続するための条件式を丸括弧 `()` 内で宣言します。
* 完了したいアクションを中括弧 `{}` 内に追加します。

> 以下の例では、[インクリメント演算子](operator-overloading.md#increments-and-decrements) `++` を使用して、変数 `cakesEaten` の値を増やしています。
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

2つ目の使用例（`do-while`）：

* while ループを継続するための条件式を丸括弧 `()` 内で宣言します。
* キーワード `do` とともに、完了したいアクションを中括弧 `{}` 内に定義します。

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

条件式とループの詳細およびサンプルについては、[条件とループ](control-flow.md)を参照してください。

これで Kotlin の制御フローの基本がわかりました。次は独自の[関数](kotlin-tour-functions.md)を作成する方法を学びましょう。

## 練習問題: ループ {completion-point="true" id="practice-loops"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="while ループと do-while ループを使用してピザのスライスを数える" id="loops-exercise-1">

ピザが1枚分（8スライス）になるまでピザのスライスを数えるプログラムがあります。このプログラムを以下の2つの方法でリファクタリングしてください。

* `while` ループを使用する。
* `do-while` ループを使用する。

```kotlin
fun main() {
    var pizzaSlices = 0
    // ここからリファクタリングを開始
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
    // ここでリファクタリングを終了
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
<def title="Fizz buzz ゲームをプレイする" id="loops-exercise-2">

[Fizz buzz](https://en.wikipedia.org/wiki/Fizz_buzz) ゲームをシミュレートするプログラムを作成してください。1 から 100 までの数値を順番に出力し、3 で割り切れる数は "fizz" という単語に、5 で割り切れる数は "buzz" という単語に置き換えます。3 と 5 の両方で割り切れる数は "fizzbuzz" に置き換える必要があります。

```kotlin
fun main() {
    // ここにコードを書いてください
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt,tour/basics/kotlin-tour-control-flow/ControlFlowLoopsExercise2Test.kt" id="kotlin-tour-control-flow-loops-exercise-2"}

> 数値をカウントするには `for` ループを使用し、各ステップで何を出力するかを決定するには `when` 式を使用してください。
{style="hint"}

> ある数を別の数で割った余りを取得するには剰余演算子（`%`）を使用します。余りが 0 と等しいかどうかをチェックするには[等価演算子](operator-overloading.md#equality-and-inequality-operators)（`==`）を使用します。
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
<def title="特定の文字で始まる単語を出力する" id="loops-exercise-3">

単語のリストがあります。`for` と `if` を使用して、文字 `l` で始まる単語のみを出力してください。

```kotlin
fun main() {
    val words = listOf("dinosaur", "limousine", "magazine", "language")
    // ここにコードを書いてください
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-control-flow/loops-exercise-3.checks.yaml" id="kotlin-tour-control-flow-loops-exercise-3"}

> `String` 型の [`.startsWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/starts-with.html) 関数を使用してください。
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
    <a as="button" href="kotlin-tour-collections.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-functions.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>