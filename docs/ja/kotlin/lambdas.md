[//]: # (title: 高階関数とラムダ)

Kotlinの関数は[第一級（first-class）](https://en.wikipedia.org/wiki/First-class_function)です。つまり、変数やデータ構造に関数を格納でき、他の[高階関数](#higher-order-functions)への引数として渡したり、そこから関数を戻り値として返したりすることができます。関数以外の値に対して可能なあらゆる操作を、関数に対しても実行できます。

これを容易にするため、静的型付けプログラミング言語であるKotlinは、関数を表現するために一連の[関数型](#function-types)を使用し、[ラムダ式](#lambda-expressions-and-anonymous-functions)のような特殊な言語構造を提供しています。

## 高階関数 {id="higher-order-functions"}

高階関数（higher-order function）とは、関数をパラメータとして受け取るか、関数を返す関数のことです。

高階関数の好例として、コレクションに対する[関数型プログラミングのイディオムである `fold`](https://en.wikipedia.org/wiki/Fold_(higher-order_function)) があります。これはアキュムレータの初期値と結合関数を受け取り、現在のアキュムレータの値と各コレクション要素を順次結合して、その都度アキュムレータの値を置き換えることで戻り値を構築します。

```kotlin
fun <T, R> Collection<T>.fold(
    initial: R, 
    combine: (acc: R, nextElement: T) -> R
): R {
    var accumulator: R = initial
    for (element: T in this) {
        accumulator = combine(accumulator, element)
    }
    return accumulator
}
```

上記のコードにおいて、`combine` パラメータは[関数型](#function-types) `(R, T) -> R` を持っているため、`R` 型と `T` 型の2つの引数を受け取り、`R` 型の値を返す関数を受け入れます。
これは `for` ループの内部で[呼び出され](#invoking-a-function-type-instance)、その戻り値が `accumulator` に代入されます。

`fold` を呼び出すには、[関数型のインスタンス](#instantiating-a-function-type)を引数として渡す必要があります。高階関数の呼び出し側では、この目的のためにラムダ式（[後ほど詳しく説明します](#lambda-expressions-and-anonymous-functions)）が広く使用されます。

```kotlin
fun main() {
    //sampleStart
    val items = listOf(1, 2, 3, 4, 5)
    
    // ラムダは波括弧で囲まれたコードブロックです。
    items.fold(0, { 
        // ラムダにパラメータがある場合、最初にパラメータを記述し、その後に '->' が続きます
        acc: Int, i: Int -> 
        print("acc = $acc, i = $i, ") 
        val result = acc + i
        println("result = $result")
        // ラムダ内の最後の式が戻り値とみなされます:
        result
    })
    
    // 推論可能な場合、ラムダのパラメータ型は省略可能です:
    val joinedToString = items.fold("Elements:", { acc, i -> acc + " " + i })
    
    // 高階関数の呼び出しには関数参照も使用できます:
    val product = items.fold(1, Int::times)
    //sampleEnd
    println("joinedToString = $joinedToString")
    println("product = $product")
}
```
{kotlin-runnable="true"}

## 関数型 {id="function-types"}

Kotlinは、`val onClick: () -> Unit = ...` のように、関数を扱う宣言のために関数型（`(Int) -> String` など）を使用します。

これらの型には、関数のシグネチャ（パラメータと戻り値）に対応する特別な表記法があります。

* すべての関数型は、括弧で囲まれたパラメータ型のリストと戻り値の型を持ちます。`(A, B) -> C` は、`A` と `B` の2つの引数を受け取り、型 `C` の値を返す関数を表す型を表します。パラメータ型のリストは、`() -> A` のように空にすることもできます。[`Unit` 戻り値の型](functions.md#unit-returning-functions)は省略できません。

* 関数型には、オプションで追加の*レシーバー（receiver）*型を持たせることができます。これは表記法においてドットの前に指定されます。型 `A.(B) -> C` は、レシーバーオブジェクト `A` 上でパラメータ `B` を渡して呼び出し、値 `C` を返すことができる関数を表します。[レシーバー付き関数リテラル](#function-literals-with-receiver)は、多くの場合これらの型とともに使用されます。

* [サスペンド関数（Suspending functions）](coroutines-basics.md)は、`suspend () -> Unit` や `suspend A.(B) -> C` のように、表記法に *suspend* 修飾子が付いた特別な種類の関数型に属します。

関数型の表記には、オプションで関数パラメータの名前を含めることができます：`(x: Int, y: Int) -> Point`。
これらの名前は、パラメータの意味を文書化するために使用できます。

関数型が[null許容（nullable）](null-safety.md#nullable-types-and-non-nullable-types)であることを指定するには、次のように括弧を使用します：`((Int, Int) -> Int)?`。

関数型は括弧を使用して組み合わせることもできます：`(Int) -> ((Int) -> Unit)`。

> 矢印の表記は右結合です。`(Int) -> (Int) -> Unit` は上記の例と同等ですが、`((Int) -> (Int)) -> Unit` とは異なります。
>
{style="note"}

[型エイリアス（type alias）](type-aliases.md)を使用して、関数型に別名をつけることもできます：

```kotlin
typealias ClickHandler = (Button, ClickEvent) -> Unit
```

### 関数型のインスタンス化 {id="instantiating-a-function-type"}

関数型のインスタンスを取得する方法はいくつかあります：

* 関数リテラル内のコードブロックを使用する（以下のいずれかの形式）：
    * [ラムダ式](#lambda-expressions-and-anonymous-functions): `{ a, b -> a + b }`
    * [無名関数](#anonymous-functions): `fun(s: String): Int { return s.toIntOrNull() ?: 0 }`

  [レシーバー付き関数リテラル](#function-literals-with-receiver)は、レシーバー付き関数型の値として使用できます。

* 既存の宣言への呼び出し可能参照（callable reference）を使用する：
    * トップレベル、ローカル、メンバー、または拡張[関数](#function-references): `::isOdd`, `String::toInt`
    * トップレベル、メンバー、または拡張[プロパティ](#property-references): `List<Int>::size`
    * [コンストラクタ](#constructor-references): `::Regex`

  これらには、特定のインスタンスのメンバーを指す[バインドされた呼び出し可能参照](#bound-and-unbound-references)も含まれます：`foo::toString`。

* 関数型をインターフェースとして実装するカスタムクラスのインスタンスを使用する：

```kotlin
class IntTransformer: (Int) -> Int {
    override operator fun invoke(x: Int): Int = TODO()
}

val intFunction: (Int) -> Int = IntTransformer()
```

十分な情報があれば、コンパイラは変数の関数型を推論できます：

```kotlin
val a = { i: Int -> i + 1 } // 推論される型は (Int) -> Int です
```

レシーバー付きとレシーバーなしの関数型の*非リテラル*値は互換性があるため、レシーバーが第1パラメータの代わりを務めたり、その逆を行ったりすることができます。例えば、`(A, B) -> C` 型の値は `A.(B) -> C` 型の値が期待される場所に渡したり代入したりすることができ、その逆も同様です：

```kotlin
fun main() {
    //sampleStart
    val repeatFun: String.(Int) -> String = { times -> this.repeat(times) }
    val twoParameters: (String, Int) -> String = repeatFun // OK
    
    fun runTransformation(f: (String, Int) -> String): String {
        return f("hello", 3)
    }
    val result = runTransformation(repeatFun) // OK
    //sampleEnd
    println("result = $result")
}
```
{kotlin-runnable="true"}

> 変数が拡張関数への参照で初期化されている場合でも、デフォルトではレシーバーなしの関数型が推論されます。
> これを変更するには、変数の型を明示的に指定してください。
>
{style="note"}

### 関数型インスタンスの呼び出し {id="invoking-a-function-type-instance"}

関数型の値は、その [`invoke(...)` 演算子](operator-overloading.md#invoke-operator)を使用して呼び出すことができます：`f.invoke(x)` または単に `f(x)`。

値がレシーバー型を持つ場合、レシーバーオブジェクトは第1引数として渡す必要があります。
レシーバー付き関数型の値を呼び出すもう1つの方法は、その値がまるで[拡張関数](extensions.md)であるかのように、レシーバーオブジェクトを先頭に付けることです：`1.foo(2)`。

例：

```kotlin
fun main() {
    //sampleStart
    val stringPlus: (String, String) -> String = String::plus
    val intPlus: Int.(Int) -> Int = Int::plus
    
    println(stringPlus.invoke("<-", "->"))
    println(stringPlus("Hello, ", "world!"))
    
    println(intPlus.invoke(1, 1))
    println(intPlus(1, 2))
    println(2.intPlus(3)) // 拡張関数の形式での呼び出し
    //sampleEnd
}
```
{kotlin-runnable="true"}

### インライン関数 {id="inline-functions"}

高階関数において、柔軟な制御フローを提供する[インライン関数（inline functions）](inline-functions.md)を使用することが有益な場合があります。

## 呼び出し可能参照 (Callable reference) {id="callable-reference"}

呼び出し可能参照を使用すると、関数、プロパティ、またはコンストラクタを即座に呼び出したりアクセスしたりすることなく参照できます。
参照を変数に格納したり、別の関数に渡したり、後で呼び出したりすることができます。

呼び出し可能参照を作成するには、`::` 演算子を使用します：

```kotlin
fun isOdd(number: Int) = number % 2 != 0

fun main() {
    val numbers = listOf(1, 2, 3, 4, 5)

    // isOdd() への参照を渡す
    println(numbers.filter(::isOdd))
    // [1, 3, 5]
}
```
{kotlin-runnable="true"}

呼び出し可能参照のオブジェクトは、`KFunction` や `KProperty` などの[リフレクション](reflection.md)インターフェースを実装しています。

### 関数参照 {id="function-references"}

既存の関数を値として渡したり格納したりするには、関数参照を使用します。トップレベルまたはローカルの名前付き関数を参照するには、`::functionName` を使用します：

```kotlin
fun calculateLength(text: String) = text.length

fun main() {
    val length: (String) -> Int = ::calculateLength

    println(length("Kotlin"))
    // 6
    println(::calculateLength.name)
    // calculateLength
}
```
{kotlin-runnable="true"}

関数参照は、パラメータの数に応じて [`KFunction<out R>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-function/) サブタイプのいずれかに属します。
例えば、`KFunction3<T1, T2, T3, R>` などです。

複数の関数が同じ名前を持つ場合、コンパイラは期待される関数型を使用して、一致するオーバーロードを選択します：

```kotlin
fun parse(value: String) = "String: $value"
fun parse(value: Int) = "Int: $value"

fun main() {
    val parseString: (String) -> String = ::parse
    val parseInt: (Int) -> String = ::parse

    println(parseString("Kotlin"))
    // String: Kotlin
    println(parseInt(22))
    // Int: 22
}
```
{kotlin-runnable="true"}

### プロパティ参照 {id="property-references"}

静的にチェックされたプロパティアクセサを渡す必要がある場合は、プロパティ参照を使用します。例えば、別の関数がその参照を使用して、読み取るか更新する値を選択できます。

プロパティ参照を作成するには、`::` 演算子を使用します。参照を関数として呼び出すか、`get()` 関数を使用することでプロパティを読み取ることができます。可変プロパティ参照は `set()` も提供します：

```kotlin
var greeting = "Hello"

class User(var name: String)

fun main() {
    // トップレベルプロパティの参照
    // レシーバーは不要
    println(::greeting.get())
    // Hello

    ::greeting.set("Hi")
    println(greeting)
    // Hi

    val user = User("Jane")

    // 非バインドなメンバプロパティ参照
    // User レシーバーを明示的に渡す
    val unboundName = User::name
    println(unboundName.get(user))
    // Jane

    unboundName.set(user, "Jane Doe")
    println(user.name)
    // Jane Doe

    // バインドされたメンバプロパティ参照
    // user レシーバーをキャプチャする
    val boundName = user::name

    println(boundName.get())
    // Jane Doe

    boundName.set("Jane Smith")
    println(user.name)
    // Jane Smith
}
```
{kotlin-runnable="true"}

プロパティ参照の型は、いくつのレシーバーが必要かを示します：

* [`KProperty0<V>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-property0/) はレシーバーを必要としません。これには、トップレベルプロパティやオブジェクトにバインドされたプロパティが含まれます。
* [`KProperty1<T, V>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-property1/) は1つのレシーバーを必要とします。
* [`KProperty2<D, E, V>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-property2/) は2つのレシーバーを必要とし、メンバー拡張プロパティを表します。1つはそれを含むクラスのレシーバー、もう1つは拡張される型のレシーバーです。

可変プロパティには、対応する [`KMutableProperty0`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-mutable-property0/)、[`KMutableProperty1`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-mutable-property1/)、および [`KMutableProperty2`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-mutable-property2/) 型があります。
通常、コンパイラが参照からそれらを推論するため、これらの型を明示的に記述する必要はありません。

> 実行時にプロパティを検出するには、[Kotlin リフレクション](reflection.md)を使用してください。
>
{style="tip"}

### コンストラクタ参照 {id="constructor-references"}

APIがファクトリを必要としており、既存のコンストラクタが必要なパラメータと戻り値の型をすでに備えている場合は、コンストラクタ参照を使用します。コンストラクタ参照を使用すると、APIは関数の値を通じて新しいインスタンスを作成できます。

コンストラクタへの参照を作成するには、`::ClassName` を使用します：

```kotlin
data class User(val name: String, val age: Int)

fun createUser(factory: (String, Int) -> User): User =
    factory("Jane Doe", 22)

fun main() {
    val user = createUser(::User)
    println(user)
    // User(name=Jane Doe, age=22)
}
```
{kotlin-runnable="true"}

コンストラクタへの呼び出し可能参照は、パラメータの数に応じて [`KFunction<out R>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-function/) サブタイプのいずれかとして型付けされます。

### バインドされた参照とバインドされていない参照 {id="bound-and-unbound-references"}

メンバーへの参照は、*バインド（bound）*されている場合と*バインドされていない（unbound）*場合があります：

* バインドされた参照（Bound reference）は、特定のインスタンスをキャプチャし、関数の宣言された引数のみを必要とします。すべての呼び出しで同じオブジェクトを使用する必要がある場合に使用します。
* バインドされていない参照（Unbound reference）はインスタンスに関連付けられていないため、その関数型にはレシーバーが含まれます。呼び出し元がオブジェクトを提供する必要がある場合に使用します。

```kotlin
class User(val name: String) {
    fun hasName(prefix: String) = name.startsWith(prefix)
}

fun main() {
    // 非バインド参照の最初のパラメータは User レシーバーになります
    val unbound: (User, String) -> Boolean = User::hasName
    println(unbound(User("Jane"), "Ja"))
    // true

    val jane = User("Jane")

    // 参照はレシーバーとして jane をキャプチャします
    val bound: (String) -> Boolean = jane::hasName
    println(bound("Doe"))
    // false
}
```
{kotlin-runnable="true"}

拡張関数も同じ規則に従います。例えば、`String::isBlank` はバインドされておらず、`String` レシーバーを必要とします。`"Kotlin"::isBlank` はバインドされており、パラメータを取りません。

## ラムダ式と無名関数 {id="lambda-expressions-and-anonymous-functions"}

ラムダ式と無名関数は*関数リテラル（function literals）*です。関数リテラルとは、宣言されずに式として直接渡される関数のことです。次の例を考えてみましょう：

```kotlin
max(strings, { a, b -> a.length < b.length })
```

関数 `max` は、第2引数として関数の値を受け取るため、高階関数です。この第2引数はそれ自体が関数である式であり、関数リテラルと呼ばれます。これは以下の名前付き関数と同等です：

```kotlin
fun compare(a: String, b: String): Boolean = a.length < b.length
```

`suspend` キーワードを使用して*サスペンディングラムダ式*を作成することもできます。
サスペンディングラムダは `suspend () -> Unit` という関数型を持ち、他のサスペンド関数を呼び出すことができます：

```kotlin
val suspendingTask = suspend { doSuspendingWork() }
```

### ラムダ式の構文 {id="lambda-expression-syntax"}

ラムダ式の完全な構文形式は以下のとおりです：

```kotlin
val sum: (Int, Int) -> Int = { x: Int, y: Int -> x + y }
```

* ラムダ式は常に波括弧（`{}`）で囲まれます。
* 完全な構文形式におけるパラメータ宣言は波括弧の内側に配置され、オプションで型注釈を付けることができます。
* 本文は `->` の後に続きます。
* ラムダの推論された戻り値の型が `Unit` でない場合、ラムダ本文内の最後の（場合によっては単一の）式が戻り値として扱われます。

すべての省略可能な注釈を除くと、残りは次のようになります：

```kotlin
val sum = { x: Int, y: Int -> x + y }
```

### 末尾のラムダの受け渡し {id="passing-trailing-lambdas"}

Kotlinの慣例に従い、関数の最後のパラメータが関数である場合、対応する引数として渡されるラムダ式を括弧の外側に配置できます：

```kotlin
val product = items.fold(1) { acc, e -> acc * e }
```

このような構文は*末尾のラムダ（trailing lambda）*としても知られています。

その呼び出しにおいてラムダが唯一の引数である場合、括弧を完全に省略できます：

```kotlin
run { println("...") }
```

### it: 単一パラメータの暗黙的な名前 {id="it-implicit-name-of-a-single-parameter"}

ラムダ式がパラメータを1つしか持たないことは非常に一般的です。

コンパイラがパラメータなしでシグネチャを解析できる場合、パラメータを宣言する必要はなく、`->` も省略できます。パラメータは `it` という名前で暗黙的に宣言されます：

```kotlin
ints.filter { it > 0 } // このリテラルの型は '(it: Int) -> Boolean' です
```

### ラムダ式からの値の返却 {id="returning-a-value-from-a-lambda-expression"}

[修飾付きリターン（qualified return）](returns.md#return-to-labels)構文を使用することで、ラムダから明示的に値を返すことができます。
そうでない場合、最後の式の値が暗黙的に返されます。

したがって、以下の2つのスニペットは同等です：

```kotlin
ints.filter {
    val shouldFilter = it > 0
    shouldFilter
}

ints.filter {
    val shouldFilter = it > 0
    return@filter shouldFilter
}
```

この規則は、[括弧の外側へのラムダ式の受け渡し](#passing-trailing-lambdas)と合わせて、[LINQスタイル](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/concepts/linq/)のコードを可能にします：

```kotlin
strings.filter { it.length == 5 }.sortedBy { it }.map { it.uppercase() }
```

### 未使用変数に対するアンダースコア {id="underscore-for-unused-variables"}

ラムダパラメータが使用されていない場合は、その名前の代わりにアンダースコアを配置できます：

```kotlin
map.forEach { (_, value) -> println("$value!") }
```

### ラムダでの分解宣言 {id="destructuring-in-lambdas"}

ラムダでの分解については、[分解宣言（destructuring declarations）](destructuring-declarations.md#destructuring-declarations-in-lambdas)の一部として説明されています。

### 無名関数 {id="anonymous-functions"}

上記のラムダ式の構文には、関数の戻り値の型を指定する機能が欠けています。多くの場合、戻り値の型は自動的に推論できるため、これは不要です。しかし、明示的に指定する必要がある場合は、代替の構文である*無名関数（anonymous function）*を使用できます。

```kotlin
fun(x: Int, y: Int): Int = x + y
```

無名関数は、名前が省略されている点を除けば、通常の関数宣言と非常によく似ています。その本文は、（上記のように）式にすることもブロックにすることもできます：

```kotlin
fun(x: Int, y: Int): Int {
    return x + y
}
```

パラメータと戻り値の型は通常の関数と同じ方法で指定されますが、コンテキストから推論できる場合はパラメータ型を省略できます：

```kotlin
ints.filter(fun(item) = item > 0)
```

無名関数の戻り値の型の推論は、通常の関数とまったく同様に機能します。式本体を持つ無名関数の戻り値の型は自動的に推論されますが、ブロック本体を持つ無名関数の場合は明示的に指定する必要があります（または `Unit` であるとみなされます）。

> 無名関数をパラメータとして渡す場合は、括弧の内側に配置してください。関数を括弧の外側に残すことができる省略構文は、ラムダ式でのみ機能します。
>
{style="note"}

ラムダ式と無名関数のもう1つの違いは、[非ローカルリターン（non-local returns）](inline-functions.md#returns)の動作です。ラベルのない `return` 文は、常に `fun` キーワードで宣言された関数からリターンします。つまり、ラムダ式の内側の `return` はそれを囲む外側の関数からリターンしますが、無名関数の内側の `return` は無名関数自体からリターンします。

### クロージャ {id="closures"}

ラムダ式または無名関数（ならびに[ローカル関数](functions.md#local-functions)や[オブジェクト式](object-declarations.md#object-expressions)）は、外側のスコープで宣言された変数を含むその*クロージャ（closure）*にアクセスできます。クロージャにキャプチャされた変数は、ラムダ内で変更することができます：

```kotlin
var sum = 0
ints.filter { it > 0 }.forEach {
    sum += it
}
print(sum)
```

### レシーバー付き関数リテラル {id="function-literals-with-receiver"}

`A.(B) -> C` などのレシーバー付き[関数型](#function-types)は、特殊な形式の関数リテラルである「レシーバー付き関数リテラル」を使用してインスタンス化できます。

上述のとおり、Kotlinには*レシーバーオブジェクト*を提供しながら、レシーバー付き関数型の[インスタンスを呼び出す](#invoking-a-function-type-instance)機能があります。

関数リテラルの本文内では、呼び出しに渡されたレシーバーオブジェクトが*暗黙的な* `this` になるため、追加の修飾子なしでそのレシーバーオブジェクトのメンバーにアクセスしたり、[`this` 式](this-expressions.md)を使用してレシーバーオブジェクトにアクセスしたりできます。

この動作は[拡張関数](extensions.md)に似ており、関数本体の内部でレシーバーオブジェクトのメンバーにアクセスすることもできます。

以下は、レシーバー付き関数リテラルとその型の例であり、レシーバーオブジェクトに対して `plus` が呼び出されています：

```kotlin
val sum: Int.(Int) -> Int = { other -> plus(other) }
```

無名関数構文を使用すると、関数リテラルのレシーバー型を直接指定できます。これは、レシーバー付き関数型の変数を宣言し、後で使用する必要がある場合に便利です。

```kotlin
val sum = fun Int.(other: Int): Int = this + other
```

コンテキストからレシーバー型を推論できる場合、ラムダ式をレシーバー付き関数リテラルとして使用できます。その使用法の中で最も重要な例の1つが、[型安全ビルダー（type-safe builders）](type-safe-builders.md)です：

```kotlin
class HTML {
    fun body() { ... }
}

fun html(init: HTML.() -> Unit): HTML {
    val html = HTML()  // レシーバーオブジェクトを作成
    html.init()        // レシーバーオブジェクトをラムダに渡す
    return html
}

html {       // ここからレシーバー付きラムダが始まります
    body()   // レシーバーオブジェクトのメソッドを呼び出す
}
```