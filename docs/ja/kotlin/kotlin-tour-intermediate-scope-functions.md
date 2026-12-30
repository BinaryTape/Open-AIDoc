[//]: # (title: スコープ関数)

<no-index/>

この章では、拡張関数についての理解を深めた上で、より慣用的な（idiomaticな）コードを書くためのスコープ関数の使い方を学びます。

## スコープ関数 {id="scope-functions"}

プログラミングにおいて、スコープとは変数やオブジェクトが認識される（有効な）範囲のことです。最も一般的に言及されるスコープは、グローバルスコープとローカルスコープです。

* **グローバルスコープ** – プログラム内のどこからでもアクセスできる変数またはオブジェクト。
* **ローカルスコープ** – それが定義されているブロックまたは関数内からのみアクセスできる変数またはオブジェクト。

Kotlinには、オブジェクトを中心とした一時的なスコープを作成し、コードを実行できるようにするスコープ関数もあります。

スコープ関数を使うと、一時的なスコープ内でオブジェクトの名前を繰り返し参照する必要がなくなるため、コードがより簡潔になります。スコープ関数によって、キーワード `this` を介してオブジェクトを参照するか、キーワード `it` を介して引数として使用することでオブジェクトにアクセスできます。

Kotlinには、`let`、`apply`、`run`、`also`、`with` の計5つのスコープ関数があります。

各スコープ関数はラムダ式を受け取り、オブジェクトそのもの、またはラムダ式の結果のいずれかを返します。このツアーでは、各スコープ関数とその使い方について説明します。

> KotlinデベロッパーアドボケイトのSebastian Aignerによるスコープ関数の講演、[Back to the Stdlib: Making the Most of Kotlin's Standard Library](https://youtu.be/DdvgvSHrN9g?feature=shared&t=1511) もご覧いただけます。
> 
{style="tip"}

### Let {id="let"}

コード内でnullチェックを行い、その後返されたオブジェクトに対してさらなるアクションを実行したい場合は、`let` スコープ関数を使用します。

次の例を考えてみましょう：

```kotlin
fun sendNotification(recipientAddress: String): String {
    println("Yo $recipientAddress!")
    return "Notification sent!"
}

fun getNextAddress(): String {
    return "sebastian@jetbrains.com"
}

fun main() {
    val address: String? = getNextAddress()
    sendNotification(address)
}
```
{validate = "false"}

この例には2つの関数があります：
* `sendNotification()`: 関数パラメータ `recipientAddress` を持ち、文字列を返します。
* `getNextAddress()`: 関数パラメータを持たず、文字列を返します。

この例では、null許容の `String` 型を持つ変数 `address` を作成しています。しかし、`sendNotification()` 関数は `address` が `null` 値になる可能性を想定していないため、この関数を呼び出すときに問題が生じます。その結果、コンパイラはエラーを報告します：

```text
Argument type mismatch: actual type is 'String?', but 'String' was expected.
```

初級ツアーで学んだように、if条件によるnullチェックを実行するか、[Elvis演算子 `?:`](kotlin-tour-null-safety.md#use-elvis-operator) を使用できます。しかし、返されたオブジェクトを後でコード内で使用したい場合はどうでしょうか？これは、if条件**および**else分岐を使って実現できます：

```kotlin
fun sendNotification(recipientAddress: String): String {
    println("Yo $recipientAddress!")
    return "Notification sent!"
}

fun getNextAddress(): String {
    return "sebastian@jetbrains.com"
}

fun main() { 
    //sampleStart
    val address: String? = getNextAddress()
    val confirm = if(address != null) {
        sendNotification(address)
    } else { null }
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-let-non-null-if"}

しかし、より簡潔なアプローチは `let` スコープ関数を使用することです：

```kotlin
fun sendNotification(recipientAddress: String): String {
    println("Yo $recipientAddress!")
    return "Notification sent!"
}

fun getNextAddress(): String {
    return "sebastian@jetbrains.com"
}

fun main() {
    //sampleStart
    val address: String? = getNextAddress()
    val confirm = address?.let {
        sendNotification(it)
    }
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-let-non-null"}

この例では：
* `address` と `confirm` という変数を作成します。
* `address` 変数に対して `let` スコープ関数の安全呼び出し（safe call）を使用します。
* `let` スコープ関数内に一時的なスコープを作成します。
* `let` スコープ関数にラムダ式として `sendNotification()` 関数を渡します。
* 一時的なスコープを使用して、`it` 経由で `address` 変数を参照します。
* 結果を `confirm` 変数に代入します。

このアプローチにより、コードは `address` 変数が `null` 値になる可能性を処理でき、後でコード内で `confirm` 変数を使用できるようになります。

### Apply {id="apply"}

クラスインスタンスなどのオブジェクトを、コードの後の方ではなく作成時に初期化するには、`apply` スコープ関数を使用します。このアプローチにより、コードが読みやすく管理しやすくなります。

次の例を考えてみましょう：

```kotlin
class Client() {
    var token: String? = null
    fun connect() = println("connected!")
    fun authenticate() = println("authenticated!")
    fun getData() : String {
        println("getting data!")
        return "Mock data"
    }
}

val client = Client()

fun main() {
    client.token = "asdf"
    client.connect()
    // connected!
    client.authenticate()
    // authenticated!
    client.getData()
    // getting data!
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-apply-before"}

この例には、`token` という1つのプロパティと、`connect()`、`authenticate()`、`getData()` という3つのメンバ関数を含む `Client` クラスがあります。

この例では、`main()` 関数内で `token` プロパティを初期化し、メンバ関数を呼び出す前に、`Client` クラスのインスタンスとして `client` を作成しています。

この例はコンパクトですが、実際の現場では、クラスインスタンスを作成してから設定して（そのメンバ関数を）使用するまでに間が空いてしまうことがあります。しかし、`apply` スコープ関数を使用すれば、クラスインスタンスの作成、設定、メンバ関数の呼び出しをすべてコードの同じ場所で行うことができます：

```kotlin
class Client() {
    var token: String? = null
    fun connect() = println("connected!")
    fun authenticate() = println("authenticated!")
    fun getData() : String {
        println("getting data!")
        return "Mock data"
    }
}
//sampleStart
val client = Client().apply {
    token = "asdf"
    connect()
    // connected!
    authenticate()
    // authenticated!
}

fun main() {
    client.getData()
    // getting data!
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-apply-after"}

この例では：

* `Client` クラスのインスタンスとして `client` を作成します。
* `client` インスタンスに対して `apply` スコープ関数を使用します。
* `apply` スコープ関数内に一時的なスコープを作成することで、プロパティや関数にアクセスする際に明示的に `client` インスタンスを参照する必要がなくなります。
* `apply` スコープ関数にラムダ式を渡し、`token` プロパティを更新して `connect()` および `authenticate()` 関数を呼び出します。
* `main()` 関数内で `client` インスタンスの `getData()` メンバ関数を呼び出します。

ご覧のとおり、この方法は大規模なコードを扱う際に便利です。

### Run {id="run"}

`apply` と同様に、`run` スコープ関数を使用してオブジェクトを初期化できますが、`run` はコード内の特定のタイミングでオブジェクトを初期化し、**かつ**直ちに結果を計算する場合に使用するのが適しています。

`apply` 関数の前述の例を続けますが、今回はリクエストごとに呼び出されるように `connect()` と `authenticate()` 関数をグループ化したいとします。

たとえば：

```kotlin
class Client() {
    var token: String? = null
    fun connect() = println("connected!")
    fun authenticate() = println("authenticated!")
    fun getData() : String {
        println("getting data!")
        return "Mock data"
    }
}

//sampleStart
val client: Client = Client().apply {
    token = "asdf"
}

fun main() {
    val result: String = client.run {
        connect()
        // connected!
        authenticate()
        // authenticated!
        getData()
        // getting data!
    }
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-run"}

この例では：

* `Client` クラスのインスタンスとして `client` を作成します。
* `client` インスタンスに対して `apply` スコープ関数を使用します。
* `apply` スコープ関数内に一時的なスコープを作成することで、プロパティや関数にアクセスする際に明示的に `client` インスタンスを参照する必要がなくなります。
* `apply` スコープ関数にラムダ式を渡し、`token` プロパティを更新します。

`main()` 関数では：

* `String` 型の `result` 変数を作成します。
* `client` インスタンスに対して `run` スコープ関数を使用します。
* `run` スコープ関数内に一時的なスコープを作成することで、プロパティや関数にアクセスする際に明示的に `client` インスタンスを参照する必要がなくなります。
* `run` スコープ関数にラムダ式を渡し、`connect()`、`authenticate()`、および `getData()` 関数を呼び出します。
* 結果を `result` 変数に代入します。

これで、返された結果をコードの以降の処理で使用できます。

### Also {id="also"}

ログの出力など、オブジェクトに対して追加のアクションを実行した後にそのオブジェクトを返し、コード内で引き続き使用したい場合は、`also` スコープ関数を使用します。

次の例を考えてみましょう：

```kotlin
fun main() {
    val medals: List<String> = listOf("Gold", "Silver", "Bronze")
    val reversedLongUppercaseMedals: List<String> =
        medals
            .map { it.uppercase() }
            .filter { it.length > 4 }
            .reversed()
    println(reversedLongUppercaseMedals)
    // [BRONZE, SILVER]
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-also-before"}

この例では：

* 文字列のリストを含む `medals` 変数を作成します。
* `List<String>` 型の `reversedLongUppercaseMedals` 変数を作成します。
* `medals` 変数に対して `.map()` 拡張関数を使用します。
* `.map()` 関数にラムダ式を渡し、`it` キーワード経由で `medals` 内の各項目を参照して `.uppercase()` 拡張関数を呼び出します。
* `medals` 変数に対して `.filter()` 拡張関数を使用します。
* `.filter()` 関数に述語（predicate）としてラムダ式を渡し、`it` キーワード経由で `medals` 内の各項目を参照してリストの項目が4文字を超えているかどうかをチェックします。
* `medals` 変数に対して `.reversed()` 拡張関数を使用します。
* 結果を `reversedLongUppercaseMedals` 変数に代入します。
* `reversedLongUppercaseMedals` 変数に含まれるリストを出力します。

`medals` 変数に何が起きているかを確認するために、関数呼び出しの合間にロギングを追加できると便利です。`also` 関数はそれに役立ちます：

```kotlin
fun main() {
    val medals: List<String> = listOf("Gold", "Silver", "Bronze")
    val reversedLongUppercaseMedals: List<String> =
        medals
            .map { it.uppercase() }
            .also { println(it) }
            // [GOLD, SILVER, BRONZE]
            .filter { it.length > 4 }
            .also { println(it) }
            // [SILVER, BRONZE]
            .reversed()
    println(reversedLongUppercaseMedals)
    // [BRONZE, SILVER]
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-also-after"}

今回の例では：

* `medals` 変数に対して `also` スコープ関数を使用します。
* `also` スコープ関数内に一時的なスコープを作成することで、関数パラメータとして使用する際に明示的に `medals` 変数を参照する必要がなくなります。
* `also` スコープ関数にラムダ式を渡し、`it` キーワード経由で `medals` 変数を関数パラメータとして使用して `println()` 関数を呼び出します。

`also` 関数はオブジェクトそのものを返すため、ロギングだけでなく、デバッグ、複数の操作のチェーン、コードのメインフローに影響を与えないその他の副作用操作を実行するのにも役立ちます。

### With {id="with"}

他のスコープ関数とは異なり、`with` は拡張関数ではないため、構文が異なります。レシーバオブジェクトを引数として `with` に渡します。

1つのオブジェクトに対して複数の関数を呼び出したい場合は、`with` スコープ関数を使用します。

この例を考えてみましょう：

```kotlin
class Canvas {
    fun rect(x: Int, y: Int, w: Int, h: Int): Unit = println("$x, $y, $w, $h")
    fun circ(x: Int, y: Int, rad: Int): Unit = println("$x, $y, $rad")
    fun text(x: Int, y: Int, str: String): Unit = println("$x, $y, $str")
}

fun main() {
    val mainMonitorPrimaryBufferBackedCanvas = Canvas()

    mainMonitorPrimaryBufferBackedCanvas.text(10, 10, "Foo")
    mainMonitorPrimaryBufferBackedCanvas.rect(20, 30, 100, 50)
    mainMonitorPrimaryBufferBackedCanvas.circ(40, 60, 25)
    mainMonitorPrimaryBufferBackedCanvas.text(15, 45, "Hello")
    mainMonitorPrimaryBufferBackedCanvas.rect(70, 80, 150, 100)
    mainMonitorPrimaryBufferBackedCanvas.circ(90, 110, 40)
    mainMonitorPrimaryBufferBackedCanvas.text(35, 55, "World")
    mainMonitorPrimaryBufferBackedCanvas.rect(120, 140, 200, 75)
    mainMonitorPrimaryBufferBackedCanvas.circ(160, 180, 55)
    mainMonitorPrimaryBufferBackedCanvas.text(50, 70, "Kotlin")
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-with-before"}

この例では、`rect()`、`circ()`、`text()` という3つのメンバ関数を持つ `Canvas` クラスを作成します。これらのメンバ関数はそれぞれ、渡された関数パラメータから構築された文を出力します。

この例では、`Canvas` クラスのインスタンスとして `mainMonitorPrimaryBufferBackedCanvas` を作成した上で、異なる関数パラメータを指定してインスタンスの一連のメンバ関数を呼び出しています。

このコードは読みにくいことがわかります。`with` 関数を使用すると、コードがすっきりと整理されます：

```kotlin
class Canvas {
    fun rect(x: Int, y: Int, w: Int, h: Int): Unit = println("$x, $y, $w, $h")
    fun circ(x: Int, y: Int, rad: Int): Unit = println("$x, $y, $rad")
    fun text(x: Int, y: Int, str: String): Unit = println("$x, $y, $str")
}

fun main() {
    //sampleStart
    val mainMonitorSecondaryBufferBackedCanvas = Canvas()
    with(mainMonitorSecondaryBufferBackedCanvas) {
        text(10, 10, "Foo")
        rect(20, 30, 100, 50)
        circ(40, 60, 25)
        text(15, 45, "Hello")
        rect(70, 80, 150, 100)
        circ(90, 110, 40)
        text(35, 55, "World")
        rect(120, 140, 200, 75)
        circ(160, 180, 55)
        text(50, 70, "Kotlin")
    }
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-scope-function-with-after"}

この例では：
* `mainMonitorSecondaryBufferBackedCanvas` インスタンスをレシーバとして `with` スコープ関数を使用します。
* `with` スコープ関数内に一時的なスコープを作成することで、メンバ関数を呼び出す際に明示的に `mainMonitorSecondaryBufferBackedCanvas` インスタンスを参照する必要がなくなります。
* `with` スコープ関数にラムダ式を渡し、異なる関数パラメータを持つ一連のメンバ関数を呼び出します。

これでコードがはるかに読みやすくなり、ミスをする可能性も低くなります。

## ユースケースの概要 {id="use-case-overview"}

このセクションでは、Kotlinで利用可能なさまざまなスコープ関数と、コードをより慣用的にするための主なユースケースについて説明しました。この表をクイックリファレンスとして使用できます。これらの関数をコードで使用するために、その仕組みを完全に理解している必要はない点に留意することが重要です。

| 関数 | `x` へのアクセス方法 | 戻り値 | ユースケース |
|---|---|---|---|
| `let` | `it` | ラムダ式の結果 | コード内でnullチェックを行い、後で返されたオブジェクトに対してさらなるアクションを実行する。 |
| `apply` | `this` | `x` | 作成時にオブジェクトを初期化する。 |
| `run` | `this` | ラムダ式の結果 | 作成時にオブジェクトを初期化し、**かつ**結果を計算する。 |
| `also` | `it` | `x` | オブジェクトを返す前に追加のアクションを完了する。 |
| `with` | `this` | ラムダ式の結果 | 1つのオブジェクトに対して複数の関数を呼び出す。 |

スコープ関数の詳細については、[スコープ関数](scope-functions.md)を参照してください。

## 練習問題 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="安全呼び出しとletを使用して関数を書き直す" id="scope-functions-exercise-1">

`.getPriceInEuros()` 関数を、安全呼び出し演算子 `?.` と `let` スコープ関数を使用する単一式関数として書き直してください。

```kotlin
data class ProductInfo(val priceInDollars: Double?)

class Product {
    fun getProductInfo(): ProductInfo? {
        return ProductInfo(100.0)
    }
}

// この関数を書き直してください
fun Product.getPriceInEuros(): Double? {
    val info = getProductInfo()
    if (info == null) return null
    val price = info.priceInDollars
    if (price == null) return null
    return convertToEuros(price)
}

fun convertToEuros(dollars: Double): Double {
    return dollars * 0.85
}

fun main() {
    val product = Product()
    val priceInEuros = product.getPriceInEuros()

    if (priceInEuros != null) {
        println("Price in Euros: €$priceInEuros")
        // Price in Euros: €85.0
    } else {
        println("Price information is not available.")
    }
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-scope-functions/scope-functions-exercise-1.checks.yaml" id="kotlin-tour-scope-functions-exercise-1"}

> 安全呼び出し演算子 `?.` を使用して、`getProductInfo()` 関数から `priceInDollars` プロパティに安全にアクセスします。次に、`let` スコープ関数を使用して `priceInDollars` の値をユーロに変換します。
{style="hint"}

```kotlin
data class ProductInfo(val priceInDollars: Double?)

class Product {
    fun getProductInfo(): ProductInfo? {
        return ProductInfo(100.0)
    }
}

fun Product.getPriceInEuros() = getProductInfo()?.priceInDollars?.let { convertToEuros(it) }

fun convertToEuros(dollars: Double): Double {
    return dollars * 0.85
}

fun main() {
    val product = Product()
    val priceInEuros = product.getPriceInEuros()

    if (priceInEuros != null) {
        println("Price in Euros: €$priceInEuros")
        // Price in Euros: €85.0
    } else {
        println("Price information is not available.")
    }
}
```
{solution="true" id="kotlin-tour-scope-functions-solution-1"}

</def>
<def title="applyとalsoをチェーンする" id="scope-functions-exercise-2">

ユーザーのメールアドレスを更新する `updateEmail()` 関数があります。`apply` スコープ関数を使用してメールアドレスを更新し、次に `also` スコープ関数を使用してログメッセージ `Updating email for user with ID: ${it.id}` を出力してください。

```kotlin
data class User(val id: Int, var email: String)

fun updateEmail(user: User, newEmail: String): User = TODO("Replace the TODO() function")

fun main() {
    val user = User(1, "old_email@example.com")
    val updatedUser = updateEmail(user, "new_email@example.com")
    // Updating email for user with ID: 1

    println("Updated User: $updatedUser")
    // Updated User: User(id=1, email=new_email@example.com)
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-scope-functions/scope-functions-exercise-2.checks.yaml" id="kotlin-tour-scope-functions-exercise-2"}

```kotlin
data class User(val id: Int, var email: String)

fun updateEmail(user: User, newEmail: String): User = user.apply {
    this.email = newEmail
}.also { println("Updating email for user with ID: ${it.id}") }

fun main() {
    val user = User(1, "old_email@example.com")
    val updatedUser = updateEmail(user, "new_email@example.com")
    // Updating email for user with ID: 1

    println("Updated User: $updatedUser")
    // Updated User: User(id=1, email=new_email@example.com)
}
```
{solution="true" id="kotlin-tour-scope-functions-solution-2"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-intermediate-extension-functions.md" mode="outline" icon="arrow-left" icon-position="left">Previous step</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-lambdas-receiver.md" mode="classic" icon="arrow-right" icon-position="right">Next step</a>
  </li>
</list>