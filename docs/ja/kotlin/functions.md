[//]: # (title: 関数)

Kotlinで関数を宣言するには、以下のようにします。
* `fun` キーワードを使用します。
* かっこ `()` の中にパラメータを指定します。
* 必要に応じて[戻り値の型](#return-types)を含めます。

例：

```kotlin
//sampleStart
// 'double' は関数名
// 'x' は Int 型のパラメータ
// 期待される戻り値も Int 型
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

## 関数の使用 {id="function-usage"}

関数は標準的なアプローチで呼び出されます。

```kotlin
val result = double(2)
```

[メンバ関数](classes.md)や[拡張関数](extensions.md#extension-functions)を呼び出すには、ピリオド `.` を使用します。

```kotlin
// Stream クラスのインスタンスを作成し、read() を呼び出す
Stream().read()
```

### パラメータ {id="parameters"}

関数のパラメータは Pascal 記法（`name: Type`）を使用して宣言します。
パラメータはカンマで区切る必要があり、各パラメータには明示的に型を指定しなければなりません。

```kotlin
fun powerOf(number: Int, exponent: Int): Int { /*...*/ }
```

関数にオブジェクトを渡すと、コンパイラはそのオブジェクトへの参照のコピーを渡します。
コピーされた参照は同じオブジェクトを指しているため、関数はそのオブジェクトの変更可能な状態を変更できます。

関数のパラメータは関数本体の内部では読み取り専用（暗黙的に `val` として宣言）であるため、再代入することはできません。

```kotlin
class Counter(var value: Int)

fun reset(counter: Counter) {
    counter.value = 0    // 許可される: オブジェクトを変更
    counter = Counter(0) // エラー: 'val' は再代入不可
}
```

関数パラメータを宣言する際、[末尾のカンマ（trailing comma）](coding-conventions.md#trailing-commas)を使用できます。

```kotlin
fun powerOf(
    number: Int,
    exponent: Int, // 末尾のカンマ
) { /*...*/ }
```

末尾のカンマは、リファクタリングやコードの保守に役立ちます。
どれが最後のパラメータになるかを気にすることなく、宣言内のパラメータを移動できます。

> Kotlin の関数は、他の関数をパラメータとして受け取ったり、引数として渡したりすることができます。
> 詳細については、[](lambdas.md) を参照してください。
> 
{style="note"}

### デフォルト値を持つパラメータ {id="parameters-with-default-values"}

デフォルト値を指定することで、関数パラメータをオプション（省略可能）にすることができます。
そのパラメータに対応する引数を渡さずに関数を呼び出した場合、Kotlin はデフォルト値を使用します。
デフォルト値を持つパラメータは、*オプションパラメータ*とも呼ばれます。

妥当なデフォルト値を持つパラメータをスキップするためだけに異なるバージョンの関数を宣言する必要がなくなるため、オプションパラメータは複数のオーバーロードの必要性を減らします。

パラメータ宣言に `=` を追加することでデフォルト値を設定します。

```kotlin
fun read(
    b: ByteArray,
    // 'off' のデフォルト値は 0
    off: Int = 0,
    // 'len' のデフォルト値は
    // 'b' 配列のサイズとして計算される
    len: Int = b.size,
) { /*...*/ }
```

デフォルト値を持つパラメータを、デフォルト値を持たないパラメータの**前**に宣言した場合、デフォルト値を使用するには[名前付き引数](#named-arguments)を使用する必要があります。

```kotlin
fun greeting(
    userId: Int = 0,
    message: String,
) { /*...*/ }

fun main() {
    // 'userId' のデフォルト値として 0 を使用
    greeting(message = "Hello!")

    // エラー: パラメータ 'message' に対する値が渡されていません
    greeting("Hello!")
}
```
{kotlin-runnable="true" validate="false" id="default-before-ordinary"}

最後のパラメータが渡された関数に対応していなければならないため、[末尾のラムダ（trailing lambdas）](lambdas.md#passing-trailing-lambdas)はこのルールの例外です。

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

// 'userId' にデフォルト値を使用
greeting() { 
    println("Hello!") 
}
// 0
// Hello!
//sampleEnd
}
```
{kotlin-runnable="true" id="default-before-trailing-lambda"}

[メソッドのオーバーライド](inheritance.md#overriding-methods)では、常に基本メソッドのデフォルトパラメータ値が使用されます。
デフォルトパラメータ値を持つメソッドをオーバーライドする場合は、シグネチャからデフォルトパラメータ値を省略する必要があります。

```kotlin
open class Shape {
    open fun draw(width: Int = 10, height: Int = 5) { /*...*/ }
}

class Rectangle : Shape() {
    // ここでデフォルト値を指定することは許可されません
    // ただし、この関数もデフォルトで
    // 'width' に 10、'height' に 5 を使用します
    override fun draw(width: Int, height: Int) { /*...*/ }
}
```

#### デフォルト値としての非定数式 {id="non-constant-expressions-as-default-values"}

定数ではないデフォルト値をパラメータに割り当てることができます。
たとえば、以下の例の `len` パラメータのように、関数の呼び出し結果や他の引数の値を使用した計算をデフォルト値にすることができます。

```kotlin
fun read(
    b: ByteArray,
    off: Int = 0,
    len: Int = b.size,
) { /*...*/ }
```

他のパラメータの値を参照するパラメータは、順番において後ろに宣言する必要があります。
この例では、`len` は `b` の後に宣言されなければなりません。

一般に、任意の式をパラメータのデフォルト値として割り当てることができます。
ただし、デフォルト値は対応するパラメータ**なし**で関数が呼び出され、デフォルト値を割り当てる必要がある場合にのみ評価されます。
たとえば、次の関数は `print` パラメータなしで呼び出された場合にのみ行を出力します。

```kotlin
fun main() {
//sampleStart
    fun read(
        b: Int,
        print: Unit? = println("No argument passed for 'print'")
    ) { println(b) }
    
    // "No argument passed for 'print'" を出力してから、"1" を出力
    read(1)
    // "1" のみを出力
    read(1, null)
//sampleEnd
}
```
{kotlin-runnable="true" id="non-constant-default"}

関数宣言の最後のパラメータが関数型である場合、対応する[ラムダ](lambdas.md#lambda-expression-syntax)引数は名前付き引数として渡すことも、[かっこの外側](lambdas.md#passing-trailing-lambdas)に渡すこともできます。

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
    
    // 'level' に 1 を渡し、'code' にはデフォルト値 1 を使用
    log(1) { println("Connection established") }
    
    // 'level' に 0、'code' に 1 の両方のデフォルト値を使用
    log(action = { println("Connection established") })
    
    // 前の呼び出しと同等、両方のデフォルト値を使用
    log { println("Connection established") }
    //sampleEnd
}
```
{kotlin-runnable="true" id="lambda-outside-parentheses"}

### 名前付き引数 {id="named-arguments"}

関数を呼び出す際、関数の引数の1つ以上に名前を付けることができます。
これは、関数の呼び出しに多くの引数がある場合に便利です。
そのような場合、特に値が `null` や真偽値であると、値と引数の対応関係を把握するのが困難になります。

関数呼び出しで名前付き引数を使用する場合、任意の順序で指定できます。

デフォルト値を持つ4つの引数を持つ `reformat()` 関数を考えてみましょう。

```kotlin
fun reformat(
    str: String,
    normalizeCase: Boolean = true,
    upperCaseFirstLetter: Boolean = true,
    divideByCamelHumps: Boolean = false,
    wordSeparator: Char = ' ',
) { /*...*/ }
```

この関数を呼び出す際、一部の引数に名前を付けることができます。

```kotlin
reformat(
    "String!",
    normalizeCase = false,
    upperCaseFirstLetter = false,
    divideByCamelHumps = true,
    '_'
)
```

デフォルト値を持つすべての引数をスキップすることもできます。

```kotlin
reformat("This is a long String!")
```

デフォルト値を持つ引数をすべて省略するのではなく、*一部*だけをスキップすることもできます。
ただし、最初にスキップした引数の後は、以降のすべての引数に名前を付けなければなりません。

```kotlin
reformat(
    "This is a short String!",
    upperCaseFirstLetter = false,
    wordSeparator = '_'
)
```

対応する引数に名前を付けることで、[可変長引数](#variable-number-of-arguments-varargs)（`vararg`）を渡すことができます。
この例では配列を渡しています。

```kotlin
fun mergeStrings(vararg strings: String) { /*...*/ }

mergeStrings(strings = arrayOf("a", "b", "c"))
```

<!-- Rationale for named arguments interaction with varargs is here https://youtrack.jetbrains.com/issue/KT-52505#focus=Comments-27-6147916.0-0 -->

> JVM 上で Java 関数を呼び出す場合、Java バイトコードが常に関数パラメータの名前を保持しているとは限らないため、名前付き引数の構文は使用できません。
>
{style="note"}

### 戻り値の型 {id="return-types"}

ブロック本体（波かっこ `{}` の中に処理を記述する形式）を持つ関数を宣言する場合、常に明示的に戻り値の型を指定する必要があります。唯一の例外は、関数が `Unit` を返す場合であり、[この場合は戻り値の型の指定は任意です](#unit-returning-functions)。

Kotlin はブロック本体を持つ関数の戻り値の型を推論しません。制御フローが複雑になる可能性があり、コードを読む人にとって、時にはコンパイラにとっても戻り値の型が不明瞭になるためです。ただし、指定しなかった場合でも、Kotlin は[単一式関数](#single-expression-functions)の戻り値の型を推論できます。

Kotlin の関数は単一の値を返しますが、その値に複数のデータを含めることができます。これらの値を表現する方法については、[複数の値を返す](#return-multiple-values)を参照してください。

#### 複数の値を返す {id="return-multiple-values"}

それぞれ異なる意味を持つ複数の関連する値を返す必要がある場合は、その関数でしか使用しない場合であっても、[データクラス](data-classes.md)を宣言してください。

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

データクラスは、異なる意味を持つ複数の値を返す必要がある場合に適しています。返される値が同じ種類のものであり、それらをグループとして扱いたい場合は、代わりにコレクションを返すことを検討してください。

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

固定された個数の値を返す必要がある場合は、標準ライブラリの [`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/) または [`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/) データクラスを使用することもできます。ただし、これらのプロパティには `first`、`second`、`third` といった汎用的な名前が付いているため、結果が何を意味しているのか理解しにくくなる可能性があります。

たとえば、`calculateOrderTotals()` 関数は `Pair` を返しますが、それぞれの `Double` が何を表しているのかが明確ではありません。

```kotlin
fun calculateOrderTotals(prices: List<Double>): Pair<Double, Double> {
    val subtotal = prices.sum()
    val tax = subtotal * 0.2
    return Pair(subtotal, tax)
}

fun main() {
    val totals = calculateOrderTotals(listOf(12.50, 8.00, 4.50))

    // 'first' は何を意味しているのか？
    println(totals.first)
    // 25.0
  
    // 'second' は何を意味しているのか？
    println(totals.second)
    // 5.0
}
```
{kotlin-runnable="true" id="return-multiple-values-pair"}

明確な意味を持つ結果については、[`OrderSummary` データクラスの例](#return-multiple-values)で示したように、わかりやすいプロパティ名を持つデータクラスを使用することをお勧めします。

### 単一式関数 {id="single-expression-functions"}

関数の本体が単一の式で構成されている場合、波かっこを省略して `=` 記号の後に本体を指定することができます。

```kotlin
fun double(x: Int): Int = x * 2
```

ほとんどの場合、[戻り値の型](#return-types)を明示的に宣言する必要はありません。

```kotlin
// コンパイラが関数が Int を返すと推論する
fun double(x: Int) = x * 2
```

単一式から戻り値の型を推論する際、コンパイラが問題に直面することがあります。
そのような場合は、戻り値の型を明示的に追加する必要があります。
たとえば、再帰関数や相互再帰関数（互いを呼び出し合う関数）、および `fun empty() = null` のような型のない式を持つ関数には、常に戻り値の型が必要です。

推論された戻り値の型を使用する場合は、コンパイラが意図したものより実用性の低い型を推論する可能性があるため、実際の結果を必ず確認してください。
上記の例で、`double()` 関数に `Int` ではなく `Number` を返させたい場合は、これを明示的に宣言する必要があります。

式本体の内部で `return` 文を使用する場合は、戻り値の型を明示的に指定する必要があります。

```kotlin
fun getDisplayNameOrDefault(userId: String?): String =
    getDisplayName(userId ?: return "default")
```

### Unitを返す関数 {id="unit-returning-functions"}

関数がブロック本体を持ち、明示的な戻り値の型がない場合、コンパイラはその戻り値の型を `Unit` と推論します。

`Unit` は、同じく `Unit` と呼ばれる1つの値のみを持つ型です。この値は[オブジェクト](object-declarations.md)であるため、`Unit` インスタンスは単一のものしか存在しません。
他のプログラミング言語の `void` とは異なり、`Unit` は実際の型であり、コードで必要な場合はその値を使用できます。
これにより、結果を生成する関数とアクションのみを実行する関数が同じ型モデルに適合します。どちらも値を返し、関数型で表現したり、ジェネリック API で使用したりできます。

関数の宣言で `Unit` を指定したり、その値を明示的に返したりする必要はありません。ただし、`() -> Unit` などの関数型の一部である場合は、`Unit` を指定する必要があります。たとえば、`Unit` を返さずに `printHello()` 関数を宣言してみましょう。

```kotlin
// 関数型パラメータ（'action'）の宣言には、
// 依然として明示的な戻り値の型が必要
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

これは、戻り値の型と値を明示的に指定した、以下のより冗長な宣言と同等です。

```kotlin
//sampleStart
// `() -> Unit` 関数型では `Unit` が必須だが、
// `printHello()` の戻り値の型として `: Unit` を宣言することは任意
fun printHello(name: String?, action: () -> Unit): Unit {
    if (name != null)
        println("Hello $name")
    else
        println("Hi there!")

    action()
    // `Unit` の値を明示的に返すことは任意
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

### 可変長引数（varargs） {id="variable-number-of-arguments-varargs"}

関数に可変個の引数を渡すには、そのパラメータの1つ（通常は最後のパラメータ）に `vararg` 修飾子を付けることができます。
関数内では、型 `T` の `vararg` パラメータを `T` の配列として使用できます。

```kotlin
fun <T> asList(vararg ts: T): List<T> {
    val result = ArrayList<T>()
    for (t in ts) // ts は Array
        result.add(t)
    return result
}
```

これにより、関数に可変個の引数を渡すことができるようになります。

```kotlin
fun <T> asList(vararg ts: T): List<T> {
    val result = ArrayList<T>()
    for (t in ts) // ts は Array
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

`vararg` としてマークできるパラメータは1つだけです。
パラメータリストの最後以外の場所に `vararg` パラメータを宣言した場合は、後続のパラメータに対する値を名前付き引数を使用して渡す必要があります。
パラメータが関数型である場合は、かっこの外側にラムダを配置して値を渡すこともできます。

`vararg` 関数を呼び出すときは、`asList(1, 2, 3)` の例のように引数を個別に渡すことができます。
すでに配列を持っていて、その内容を `vararg` パラメータとして（またはその一部として）関数に渡したい場合は、配列名の前に `*` を付けて[スプレッド演算子](arrays.md#pass-variable-number-of-arguments-to-a-function)を使用します。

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

    // 関数は配列 [-1, 0, 1, 2, 3, 4] を受け取る
    list = asList(-1, 0, *a, 4)

    println(list)
    // [-1, 0, 1, 2, 3, 4]
    //sampleEnd
}
```
{kotlin-runnable="true" validate="false" id="varargs-aslist-with-array"}

[プリミティブ型配列](arrays.md#primitive-type-arrays)を `vararg` として渡したい場合は、[`.toTypedArray()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-typed-array.html) 関数を使用して通常の（型付けされた）配列に変換する必要があります。

```kotlin
// 'a' はプリミティブ型配列である IntArray
val a = intArrayOf(1, 2, 3)
val list = asList(-1, 0, *a.toTypedArray(), 4)
```

### 中置記法（Infix notation） {id="infix-notation"}

`infix` キーワードを使用すると、かっこやピリオドなしで呼び出せる関数を宣言できます。
これにより、コード内の単純な関数呼び出しが読みやすくなります。

```kotlin
infix fun Int.shl(x: Int): Int { /*...*/ }

// 一般的な記法を使用して関数を呼び出す
1.shl(2)

// 中置記法を使用して関数を呼び出す
1 shl 2
```

中置関数（infix function）は、以下の要件を満たす必要があります。

* クラスのメンバ関数または[拡張関数](extensions.md)である必要があります。
* パラメータが1つだけでなければなりません。
* そのパラメータは[可変長引数を受け取ってはいけず](#variable-number-of-arguments-varargs)（`vararg` 不可）、[デフォルト値](#parameters-with-default-values)を持ってもいけません。

> 中置関数の呼び出しは、算術演算子、型キャスト、および `rangeTo` 演算子よりも優先順位が低くなります。
> 以下の式は同等です。
> * `1 shl 2 + 3` は `1 shl (2 + 3)` と同等
> * `0 until n * 2` は `0 until (n * 2)` と同等
> * `xs union ys as Set<*>` は `xs union (ys as Set<*>)` と同等
>
> 一方で、中置関数の呼び出しの優先順位は、ブール演算子 `&&` および `||`、`is` および `in` チェック、その他のいくつかの演算子よりも高くなります。以下の式も同等です。
> * `a && b xor c` は `a && (b xor c)` と同等
> * `a xor b in c` は `(a xor b) in c` と同等
>
{style="note"}

中置関数では、レシーバとパラメータの両方を常に明示的に指定する必要があることに注意してください。
中置記法を使用して現在のレシーバに対してメソッドを呼び出す場合は、明示的に `this` を使用してください。
これにより、あいまいさのない解析が保証されます。

```kotlin
class MyStringCollection {
    val items = mutableListOf<String>()

    infix fun add(s: String) {
        println("Adding: $s")
        items += s
    }

    fun build() {
        add("first")      // 正しい: 通常の関数呼び出し
        this add "second" // 正しい: 明示的なレシーバを持つ中置呼び出し
        // add "third"    // コンパイルエラー: 明示的なレシーバが必要
    }

    fun printAll() = println("Items = $items")
}

fun main() {
    val myStrings = MyStringCollection()
    // リストに "first" と "second" を追加
    myStrings.build()
      
    myStrings.printAll()
    // Adding: first
    // Adding: second
    // Items = [first, second]
}
```
{kotlin-runnable="true" id="infix-notation-example"}

## 関数のスコープ {id="function-scope"}

Kotlin の関数はファイルのトップレベルで宣言できます。つまり、関数を保持するためだけにクラスを作成する必要はありません。
また、関数は*メンバ関数*や*拡張関数*としてローカルに宣言することもできます。

### ローカル関数 {id="local-functions"}

Kotlin は、他の関数の内部で宣言された関数であるローカル関数をサポートしています。
たとえば、次のコードは指定されたグラフに対する深さ優先探索（DFS）アルゴリズムを実装しています。
外側の `dfs()` 関数の内部にあるローカルな `dfs()` 関数により、実装を隠蔽し、再帰呼び出しを処理しています。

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

ローカル関数は、外側の関数のローカル変数（クロージャ）にアクセスできます。
上記の場合、`visited` 関数パラメータをローカル変数にすることができます。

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

### メンバ関数 {id="member-functions"}

メンバ関数とは、クラスまたはオブジェクトの内部で定義された関数です。

```kotlin
class Sample {
    fun foo() { print("Foo") }
}
```

メンバ関数を呼び出すには、インスタンス名またはオブジェクト名を記述し、次に `.` を追加して関数名を記述します。

```kotlin
// Stream クラスのインスタンスを作成し、read() を呼び出す
Stream().read()
```

クラスとメンバのオーバーライドの詳細については、[クラス](classes.md)および[継承](classes.md#inheritance)を参照してください。

## ジェネリック関数 {id="generic-functions"}

関数名の前に山かっこ `<>` を使用して、関数にジェネリックパラメータを指定できます。

```kotlin
fun <T> singletonList(item: T): List<T> { /*...*/ }
```

ジェネリック関数の詳細については、[ジェネリクス](generics.md)を参照してください。

## 末尾再帰関数 {id="tail-recursive-functions"}

Kotlin は、[末尾再帰（tail recursion）](https://en.wikipedia.org/wiki/Tail_call)として知られる関数型プログラミングのスタイルをサポートしています。
通常はループを使用する一部のアルゴリズムにおいて、スタックオーバーフローのリスクなしに代わりに再帰関数を使用できます。
関数が `tailrec` 修飾子でマークされ、必要な形式的条件を満たしている場合、コンパイラは再帰を最適化し、代わりに高速で効率的なループベースのバージョンを残します。

```kotlin
import kotlin.math.cos
import kotlin.math.abs

// 任意の「十分に良い」精度
val eps = 1E-10

tailrec fun findFixPoint(x: Double = 1.0): Double =
    if (abs(x - cos(x)) < eps) x else findFixPoint(cos(x))
```

このコードは、コサインの不動点（数学定数）を計算します。
この関数は、結果が変化しなくなるまで `1.0` から繰り返し `cos()` を呼び出し、指定された `eps` の精度に対して `0.7390851332151611` という結果を算出します。
このコードは、以下のより伝統的なスタイルと同等です。

```kotlin
import kotlin.math.cos
import kotlin.math.abs

// 任意の「十分に良い」精度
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

`tailrec` 修飾子は、関数が最後のアクションとして自身を呼び出す場合にのみ適用できます。
再帰呼び出しの後にさらにコードがある場合、[`try`/`catch`/`finally` ブロック](exceptions.md#handle-exceptions-using-try-catch-blocks)の内部、または関数が [open](inheritance.md) である場合は、末尾再帰を使用することはできません。

**関連項目**:
* [インライン関数](inline-functions.md)
* [拡張関数](extensions.md)
* [高階関数とラムダ](lambdas.md)