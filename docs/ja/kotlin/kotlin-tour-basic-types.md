[//]: # (title: 基本型)

<no-index/>

Kotlinのすべての変数とデータ構造には型があります。型は、その変数やデータ構造に対してどのような操作が許可されているか、つまりどのような関数やプロパティを持っているかをコンパイラに伝えるため重要です。

前の章の例では、Kotlinは `customers` が [`Int`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-int/) 型であることを判別できました。このようにKotlinが型を**推論**する機能を**型推論**（type inference）と呼びます。`customers` には整数値が代入されています。ここから、Kotlinは `customers` が数値型である `Int` を持っていると推論します。その結果、コンパイラは `customers` に対して算術演算を実行できることを認識します。

```kotlin
fun main() {
//sampleStart
    var customers = 10

    // 何人かの客が列を離れる
    customers = 8

    customers = customers + 3 // 加算の例: 11
    customers += 7            // 加算の例: 18
    customers -= 3            // 減算の例: 15
    customers *= 2            // 乗算の例: 30
    customers /= 3            // 除算の例: 10

    println(customers) // 10
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-basic-types-arithmetic"}

> `+=`、`-=`、`*=`、`/=`、`%=` は複合代入演算子（augmented assignment operators）です。詳細については、[複合代入](operator-overloading.md#augmented-assignments)を参照してください。
> 
{style="tip"}

Kotlinには、全体として以下の基本型があります。

| **カテゴリ**                                              | **基本型**                         | **コード例**                                                       |
|-----------------------------------------------------------|------------------------------------|-------------------------------------------------------------------|
| [整数](numbers.md#integer-types)                          | `Byte`, `Short`, `Int`, `Long`     | `val year: Int = 2020`<br/> `val amount: Long = 350_000_000`      |
| [符号なし整数](unsigned-integer-types.md)                 | `UByte`, `UShort`, `UInt`, `ULong` | `val score: UInt = 100u`                                          |
| [浮動小数点数](numbers.md#floating-point-types)           | `Float`, `Double`                  | `val currentTemp: Float = 24.5f`<br/> `val price: Double = 19.99` |
| [ブール値](booleans.md)                                   | `Boolean`                          | `val isEnabled: Boolean = true`                                   |
| [文字](characters.md)                                     | `Char`                             | `val separator: Char = ','`                                       |
| [文字列](strings.md)                                     | `String`                           | `val message: String = "Hello, world!"`                           |

基本型とそのプロパティの詳細については、[型の概要](types-overview.md)を参照してください。

この知識があれば、変数を宣言して後から初期化することができます。変数が最初に読み取られる前に初期化されていれば、Kotlinはこれを問題なく処理できます。

変数を初期化せずに宣言するには、`:` を使ってその型を指定します。例えば：

```kotlin
fun main() {
//sampleStart
    // 初期化せずに宣言された変数
    val d: Int
    // 変数を初期化
    d = 3

    // 明示的に型が指定され、初期化された変数
    val e: String = "hello"

    // 初期化されているため、変数を読み取ることができる
    println(d) // 3
    println(e) // hello
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-basic-types-initialization"}

変数を読み取る前に初期化しない場合、エラーが発生します。

```kotlin
fun main() {
//sampleStart
    // 初期化せずに宣言された変数
    val d: Int
    
    // エラーを引き起こす
    println(d)
    // Variable 'd' must be initialized
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-basic-types-no-initialization" validate="false"}

基本型の宣言方法を理解できたら、次は[コレクション](kotlin-tour-collections.md)について学びましょう。

## 練習問題 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true">
<def title="変数に明示的な型を宣言する" id="basic-types-exercise-1">

各変数に対して正しい型を明示的に宣言してください：

```kotlin
fun main() {
    val a: Int = 1000 
    val b = "log message"
    val c = 3.14
    val d = 100_000_000_000_000
    val e = false
    val f = '\n'
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/basics/kotlin-tour-basic-types/exercise.checks.yaml" id="kotlin-tour-basic-types-exercise"}

```kotlin
fun main() {
    val a: Int = 1000
    val b: String = "log message"
    val c: Double = 3.14
    val d: Long = 100_000_000_000_000
    val e: Boolean = false
    val f: Char = '\n'
}
```
{solution="true" id="kotlin-tour-basic-types-solution"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-hello-world.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-collections.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>