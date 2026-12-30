[//]: # (title: オブジェクト)

<no-index/>

この章では、オブジェクト宣言（object declaration）を学ぶことで、クラスへの理解を深めます。この知識は、プロジェクト全体で振る舞いを効率的に管理するのに役立ちます。

## オブジェクト宣言 (Object declarations) {id="object-declarations"}

Kotlin では、**オブジェクト宣言**を使用して単一のインスタンス（単一のインスタンスを持つクラス）を宣言できます。ある意味では、クラスの宣言と単一インスタンスの生成を*同時に*行います。オブジェクト宣言は、プログラム全体の単一の参照ポイントとして使用するクラスを作成したい場合や、システム全体の振る舞いを調整したい場合に便利です。

> 簡単にアクセスできる単一のインスタンスのみを持つクラスは、**シングルトン (singleton)** と呼ばれます。
>
{style="tip"}

Kotlin のオブジェクトは**遅延 (lazy)** 生成されます。つまり、アクセスされたときに初めて作成されます。また、Kotlin ではすべてのオブジェクトがスレッドセーフに作成されることが保証されているため、これを手動で確認する必要はありません。

オブジェクト宣言を作成するには、`object` キーワードを使用します。

```kotlin
object DoAuth {}
```

`object` の名前に続けて、波括弧 `{}` で定義されたオブジェクト本体の中にプロパティやメンバー関数を追加します。

> オブジェクトはコンストラクタを持つことができないため、クラスのようなヘッダーはありません。
>
{style="note"}

例えば、認証を担当する `DoAuth` というオブジェクトを作成したいとします。

```kotlin
object DoAuth {
    fun takeParams(username: String, password: String) {
        println("input Auth parameters = $username:$password")
    }
}

fun main(){
    // takeParams() 関数が呼び出されたときにオブジェクトが作成されます
    DoAuth.takeParams("coding_ninja", "N1njaC0ding!")
    // input Auth parameters = coding_ninja:N1njaC0ding!
}
```
{kotlin-runnable="true" id="kotlin-tour-object-declarations"}

このオブジェクトには、`username` と `password` の変数を受け取ってコンソールに文字列を出力する `takeParams` というメンバー関数があります。`DoAuth` オブジェクトは、この関数が初めて呼び出されたときにのみ作成されます。

> オブジェクトはクラスやインターフェースを継承できます。例えば：
> 
> ```kotlin
> interface Auth {
>     fun takeParams(username: String, password: String)
> }
>
> object DoAuth : Auth {
>     override fun takeParams(username: String, password: String) {
>         println("input Auth parameters = $username:$password")
>     }
> }
> ```
>
{style="note"}

#### データオブジェクト (Data objects) {id="data-objects"}

オブジェクト宣言の内容を簡単に出力できるようにするために、Kotlin には**データオブジェクト (data object)** が用意されています。初心者向けツアーで学んだデータクラスと同様に、データオブジェクトには `toString()` および `equals()` という追加のメンバー関数が自動的に備わっています。

> データクラスとは異なり、データオブジェクトには `copy()` メンバー関数が自動的には提供されません。これは、コピーできない単一のインスタンスしか存在しないためです。
>
{type ="note"}

データオブジェクトを作成するには、オブジェクト宣言と同じ構文を使用し、先頭に `data` キーワードを付けます。

```kotlin
data object AppConfig {}
```

例：

```kotlin
data object AppConfig {
    var appName: String = "My Application"
    var version: String = "1.0.0"
}

fun main() {
    println(AppConfig)
    // AppConfig
    
    println(AppConfig.appName)
    // My Application
}
```
{kotlin-runnable="true" id="kotlin-tour-data-objects"}

データオブジェクトの詳細については、[](object-declarations.md#data-objects) を参照してください。

#### コンパニオンオブジェクト (Companion objects) {id="companion-objects"}

Kotlin では、クラスの中にオブジェクトを持たせることができます。それが**コンパニオンオブジェクト (companion object)** です。1つのクラスに対して持てるコンパニオンオブジェクトは **1つ** だけです。コンパニオンオブジェクトは、そのクラスが初めて参照されたときに作成されます。

コンパニオンオブジェクト内で宣言されたプロパティや関数は、クラスのすべてのインスタンスで共有されます。

クラス内にコンパニオンオブジェクトを作成するには、オブジェクト宣言と同じ構文を使用し、先頭に `companion` キーワードを付けます。

```kotlin
companion object Bonger {}
```

> コンパニオンオブジェクトに名前を付ける必要はありません。名前を定義しない場合、デフォルトの名前は `Companion` になります。
> 
{style="note"}

コンパニオンオブジェクトのプロパティや関数にアクセスするには、クラス名を参照します。例えば：

```kotlin
class BigBen {
    companion object Bonger {
        fun getBongs(nTimes: Int) {
            repeat(nTimes) { print("BONG ") }
            }
        }
    }

fun main() {
    // コンパニオンオブジェクトはクラスが初めて参照されたときに
    // 作成されます。
    BigBen.getBongs(12)
    // BONG BONG BONG BONG BONG BONG BONG BONG BONG BONG BONG BONG 
}
```
{kotlin-runnable="true" id="kotlin-tour-classes-companion-object"}

この例では、`Bonger` というコンパニオンオブジェクトを含む `BigBen` というクラスを作成しています。コンパニオンオブジェクトには、整数を受け取り、その数値と同じ回数だけ `"BONG"` をコンソールに出力する `getBongs()` というメンバー関数があります。

`main()` 関数では、クラス名を参照して `getBongs()` 関数を呼び出しています。この時点でコンパニオンオブジェクトが作成されます。`getBongs()` 関数は引数 `12` で呼び出されます。

詳細については、[](object-declarations.md#companion-objects) を参照してください。

## 練習問題 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="注文追跡用のデータオブジェクトを実装する" id="objects-exercise-1">

あなたはコーヒーショップを経営しており、顧客の注文を追跡するシステムを持っています。以下のコードを確認し、`main()` 関数内のコードが正常に実行されるように、2つ目のデータオブジェクトの宣言を完成させてください。

```kotlin
interface Order {
    val orderId: String
    val customerName: String
    val orderTotal: Double
}

data object OrderOne: Order {
    override val orderId = "001"
    override val customerName = "Alice"
    override val orderTotal = 15.50
}

data object // ここにコードを書いてください

fun main() {
    // 各データオブジェクトの名前を出力
    println("Order name: $OrderOne")
    // Order name: OrderOne
    println("Order name: $OrderTwo")
    // Order name: OrderTwo

    // 2つの注文が同一かどうかを確認
    println("Are the two orders identical? ${OrderOne == OrderTwo}")
    // Are the two orders identical? false

    if (OrderOne == OrderTwo) {
        println("The orders are identical.")
    } else {
        println("The orders are unique.")
        // The orders are unique.
    }

    println("Do the orders have the same customer name? ${OrderOne.customerName == OrderTwo.customerName}")
    // Do the orders have the same customer name? false
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-objects/objects-exercise-1.checks.yaml" id="kotlin-tour-objects-exercise-1"}

```kotlin
interface Order {
    val orderId: String
    val customerName: String
    val orderTotal: Double
}

data object OrderOne: Order {
    override val orderId = "001"
    override val customerName = "Alice"
    override val orderTotal = 15.50
}

data object OrderTwo: Order {
    override val orderId = "002"
    override val customerName = "Bob"
    override val orderTotal = 12.75
}

fun main() {
    // 各データオブジェクトの名前を出力
    println("Order name: $OrderOne")
    // Order name: OrderOne
    println("Order name: $OrderTwo")
    // Order name: OrderTwo

    // 2つの注文が同一かどうかを確認
    println("Are the two orders identical? ${OrderOne == OrderTwo}")
    // Are the two orders identical? false

    if (OrderOne == OrderTwo) {
        println("The orders are identical.")
    } else {
        println("The orders are unique.")
        // The orders are unique.
    }

    println("Do the orders have the same customer name? ${OrderOne.customerName == OrderTwo.customerName}")
    // Do the orders have the same customer name? false
}
```
{solution="true" id="kotlin-tour-objects-solution-1"}

</def>
<def title="オブジェクト宣言を作成する" id="objects-exercise-2">

`Vehicle` インターフェースを継承するオブジェクト宣言を作成し、独自の乗り物タイプ `FlyingSkateboard` を作成してください。`main()` 関数内のコードが正常に実行されるように、オブジェクト内に `name` プロパティと `move()` 関数を実装してください。

```kotlin
interface Vehicle {
    val name: String
    fun move(): String
}

object // ここにコードを書いてください

fun main() {
    println("${FlyingSkateboard.name}: ${FlyingSkateboard.move()}")
    // Flying Skateboard: Glides through the air with a hover engine
    println("${FlyingSkateboard.name}: ${FlyingSkateboard.fly()}")
    // Flying Skateboard: Woooooooo
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-objects/objects-exercise-2.checks.yaml" id="kotlin-tour-objects-exercise-2"}

```kotlin
interface Vehicle {
    val name: String
    fun move(): String
}

object FlyingSkateboard : Vehicle {
    override val name = "Flying Skateboard"
    override fun move() = "Glides through the air with a hover engine"

   fun fly(): String = "Woooooooo"
}

fun main() {
    println("${FlyingSkateboard.name}: ${FlyingSkateboard.move()}")
    // Flying Skateboard: Glides through the air with a hover engine
    println("${FlyingSkateboard.name}: ${FlyingSkateboard.fly()}")
    // Flying Skateboard: Woooooooo
}
```
{solution="true" id="kotlin-tour-objects-solution-2"}

</def>
<def title="ユーザーを作成する前にメールアドレスを検証する" id="objects-exercise-3">

アプリのユーザー登録モジュールを構築しています。メールアドレスの検証ロジックは `User` クラスに関連付けておきたいですが、メールアドレスが無効な場合に不要な `User` インスタンスを作成したくありません。

この演習では、メールアドレスに `@` と `.` の両方が含まれている場合に有効とみなします。`main()` 関数内のコードが正常に実行されるように、データクラスを完成させてください。

```kotlin
data class User(val name: String, val email: String) {
    // ここにコードを書いてください
}

fun main() {
    val candidates = listOf(
        Pair("Alice", "alice@example.com"),
        Pair("Bob", "bob2example-com")
    )

    for ((name, email) in candidates) {
        if (User.isValidEmail(email)) {
            val user = User(name, email)
            println("Registered: ${user.name}, ${user.email}")
            // Registered: Alice, alice@example.com
        } else {
            println("Error: '${email}' is not valid. The email should contain '@' and '.'")
            // Error: 'bob2example-com' is not valid. The email should contain '@' and '.'
        }
    }
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-objects/objects-exercise-3.checks.yaml" id="kotlin-tour-objects-exercise-3"}

> `User` クラスのコンパニオンオブジェクト内にメール検証関数を追加することで、`User` から直接関数を呼び出せるようにします。
{style="hint"}

```kotlin
data class User(val name: String, val email: String) {
    companion object {
        fun isValidEmail(email: String): Boolean =
            email.contains('@') && email.contains('.')
    }
}

fun main() {
    val candidates = listOf(
        Pair("Alice", "alice@example.com"),
        Pair("Bob", "bob2example-com")
    )

    for ((name, email) in candidates) {
        if (User.isValidEmail(email)) {
            val user = User(name, email)
            println("Registered: ${user.name}, ${user.email}")
            // Registered: Alice, alice@example.com
        } else {
            println("Error: '${email}' is not valid. The email should contain '@' and '.'")
            // Error: 'bob2example-com' is not valid. The email should contain '@' and '.'
        }
    }
}
```
{solution="true" id="kotlin-tour-objects-solution-3"}

> この演習の応用として、クラスのインスタンスを生成するファクトリメソッドとしてコンパニオンオブジェクト内の関数を使用してみてください。このパターンの例と詳細については、[](object-declarations.md#companion-objects) を参照してください。
>
{style="tip"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-intermediate-classes-interfaces.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-open-special-classes.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>