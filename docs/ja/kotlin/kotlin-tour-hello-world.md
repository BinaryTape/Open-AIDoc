[//]: # (title: Hello world)

<no-index/>

以下は、"Hello, world!" を出力するシンプルなプログラムです：

```kotlin
fun main() {
    println("Hello, world!")
    // Hello, world!
}
```
{kotlin-runnable="true" id="hello-world-kotlin"}

Kotlinでは:

* `fun` は関数を宣言するために使用します
* `main()` 関数はプログラムの開始地点（エントリポイント）です
* 関数の本体は波括弧 `{}` の中に記述します
* [`println()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/println.html) および [`print()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/print.html) 関数は、引数を標準出力に出力します

関数とは、特定のタスクを実行する一連の命令の集まりです。一度関数を作成すれば、命令を最初から書き直すことなく、そのタスクを実行する必要があるときにいつでも利用できます。関数についての詳細は、この後の章で詳しく説明します。それまでは、すべてのサンプルで `main()` 関数を使用します。

## 変数 {id="variables"}

すべてのプログラムはデータを保持できる必要があり、変数はまさにそのために役立ちます。Kotlinでは、以下を宣言できます：

* `val` による読み取り専用変数
* `var` による可変変数

> 読み取り専用変数は、一度値を代入すると変更できません。
>
{style="note"}

値を代入するには、代入演算子 `=` を使用します。

例：

```kotlin
fun main() { 
//sampleStart
    val popcorn = 5    // ポップコーンが5箱あります
    val hotdog = 7     // ホットドッグが7個あります
    var customers = 10 // 列に10人の顧客が並んでいます
    
    // 何人かの顧客が列を離れます
    customers = 8
    println(customers)
    // 8
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-variables"}

> 変数は、プログラムの先頭にある `main()` 関数の外側でも宣言できます。このように宣言された変数は、**トップレベル**で宣言されたと言います。
> 
{style="tip"}

`customers` は可変変数であるため、宣言後でも値を再代入できます。

> デフォルトでは、すべての変数を読み取り専用（`val`）として宣言することをおすすめします。可変変数（`var`）は、本当に必要な場合にのみ使用してください。そうすることで、変更すべきでないものを誤って変更してしまうリスクを減らすことができます。
> 
{style="note"}

## 文字列テンプレート {id="string-templates"}

変数の内容を標準出力に出力する方法を知っておくと便利です。これは**文字列テンプレート**（string templates）を使って行うことができます。
テンプレート式を使用すると、変数やその他のオブジェクトに格納されているデータにアクセスし、それらを文字列に変換できます。
文字列の値は、二重引用符 `"` で囲まれた一連の文字です。テンプレート式は常にドル記号 `$` で始まります。

テンプレート式内でコードを評価するには、ドル記号 `$` の直後にコードを波括弧 `{}` で囲んで配置します。

例：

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

詳細については、[文字列テンプレート](strings.md#string-templates)を参照してください。

変数に型が宣言されていないことにお気づきかもしれません。これはKotlinが自身で型を推論したためです（ここでは `Int`）。このツアーの[次の章](kotlin-tour-basic-types.md)では、Kotlinのさまざまな基本型とその宣言方法について解説します。

## 練習問題 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true">
<def title="文字列テンプレートを使用して文を出力する" id="hello-world-exercise-1">

文字列補完を使用して、プログラムが標準出力に `"Mary is 20 years old"` と出力するようにコードを完成させてください：

```kotlin
fun main() {
    val name = "Mary"
    val age = 20
    // ここにコードを記述してください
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
    <a as="button" href="kotlin-tour-basic-types.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>