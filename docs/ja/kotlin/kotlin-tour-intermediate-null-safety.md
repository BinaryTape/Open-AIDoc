[//]: # (title: Null安全)

<no-index/>

初心者向けツアーでは、コード内で `null` 値を扱う方法を学びました。本章では、Null安全機能の一般的なユースケースと、それらを最大限に活用する方法について解説します。

## スマートキャストと安全なキャスト {id="smart-casts-and-safe-casts"}

Kotlin は、明示的な宣言がなくても型を推論できる場合があります。変数やオブジェクトを特定の型に属しているかのように扱うよう Kotlin に指示する処理を、**キャスト（casting）**と呼びます。型推論時などのように、型が自動的にキャストされる処理は**スマートキャスト（smart casting）**と呼ばれます。

### is および !is 演算子 {id="is-and-is-operators"}

キャストの仕組みを詳しく見る前に、オブジェクトが特定の型であるかどうかを確認する方法を見てみましょう。これには、`when` や `if` 条件式で `is` および `!is` 演算子を使用できます。

* `is` は、オブジェクトがその型であるかどうかをチェックし、Boolean 値を返します。
* `!is` は、オブジェクトがその型で**ない**かどうかをチェックし、Boolean 値を返します。

例：

```kotlin
fun printObjectType(obj: Any) {
    when (obj) {
        is Int -> println("It's an Integer with value $obj")
        !is Double -> println("It's NOT a Double")
        else -> println("Unknown type")
    }
}

fun main() {
    val myInt = 42
    val myDouble = 3.14
    val myList = listOf(1, 2, 3)
  
    // 型は Int
    printObjectType(myInt)
    // It's an Integer with value 42

    // 型は List なので、Double ではない
    printObjectType(myList)
    // It's NOT a Double

    // 型は Double なので、else 分岐が実行される
    printObjectType(myDouble)
    // Unknown type
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-casts"}

> [オープンなクラスとその他の特別なクラス](kotlin-tour-intermediate-open-special-classes.md#sealed-classes)の章で、`is` および `!is` 演算子を使った `when` 条件式の使用例をすでに見ました。
> 
{style="tip"}

### as および as? 演算子 {id="as-and-as-operators"}

オブジェクトを明示的に他の型へ*キャスト*するには、`as` 演算子を使用します。これには、nullable（null許容）型からその非 null 対応型へのキャストも含まれます。キャストが不可能な場合、プログラムは**実行時（at runtime）**にクラッシュします。そのため、これは**アンセーフ（unsafe）**キャスト演算子と呼ばれます。

```kotlin
fun main() {
//sampleStart
    val a: String? = null
    val b = a as String

    // 実行時にエラーが発生する
    print(b)
//sampleEnd
}
```
{kotlin-runnable="true" validate="false" id="kotlin-tour-null-safety-as-operator"}

オブジェクトを非 null 型に明示的にキャストしつつ、失敗時にエラーをスローする代わりに `null` を返したい場合は、`as?` 演算子を使用します。`as?` 演算子は失敗してもエラーを発生させないため、**セーフ（safe）**キャスト演算子と呼ばれます。

```kotlin
fun main() {
//sampleStart
    val a: String? = null
    val b = a as? String

    // null 値を返す
    print(b)
    // null
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-safe-operator"}

`as?` 演算子とエルビス演算子 `?:` を組み合わせることで、複数行のコードを1行にまとめることができます。たとえば、次の `calculateTotalStringLength()` 関数は、混在したリストに含まれるすべての文字列の長さの合計を計算します。

```kotlin
fun calculateTotalStringLength(items: List<Any>): Int {
    var totalLength = 0

    for (item in items) {
        totalLength += if (item is String) {
            item.length
        } else {
            0  // String 以外のアイテムには 0 を加算
        }
    }

    return totalLength
}
```

この例では：

* カウンターとして `totalLength` 変数を使用します。
* `for` ループを使用して、リスト内のすべてのアイテムを反復処理します。
* `if` と `is` 演算子を使用して、現在のアイテムが文字列であるかどうかをチェックします：
  * 文字列である場合、文字列の長さがカウンターに加算されます。
  * 文字列でない場合、カウンターはインクリメントされません。
* `totalLength` 変数の最終的な値を返します。

このコードは次のように短縮できます。

```kotlin
fun calculateTotalStringLength(items: List<Any>): Int {
    return items.sumOf { (it as? String)?.length ?: 0 }
}
```

この例では、[`.sumOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/sum-of.html) 拡張関数を使用し、以下を行うラムダ式を渡しています：

* リスト内の各アイテムについて、`as?` を使用して `String` への安全なキャストを実行します。
* 呼び出し結果が `null` 値でない場合に、安全呼び出し `?.` を使用して `length` プロパティにアクセスします。
* 安全呼び出しが `null` 値を返した場合に、エルビス演算子 `?:` を使用して `0` を返します。

## Null 値とコレクション {id="null-values-and-collections"}

Kotlin でコレクションを扱う際、`null` 値の処理や不要な要素のフィルタリングが頻繁に必要になります。Kotlin には、リスト、セット、マップ、その他のコレクション型を扱う際に、クリーンで効率的、かつ Null 安全なコードを書くための便利な関数が用意されています。

リストから `null` 値をフィルタリングするには、[`filterNotNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/filter-not-null.html) 関数を使用します：

```kotlin
fun main() {
//sampleStart
    val emails: List<String?> = listOf("alice@example.com", null, "bob@example.com", null, "carol@example.com")

    val validEmails = emails.filterNotNull()

    println(validEmails)
    // [alice@example.com, bob@example.com, carol@example.com]
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-filternotnull"}

リストを作成する際に `null` 値のフィルタリングを直接行いたい場合は、[`listOfNotNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/list-of-not-null.html) 関数を使用します：

```kotlin
fun main() {
//sampleStart
    val serverConfig = mapOf(
        "appConfig.json" to "App Configuration",
        "dbConfig.json" to "Database Configuration"
    )

    val requestedFile = "appConfig.json"
    val configFiles = listOfNotNull(serverConfig[requestedFile])

    println(configFiles)
    // [App Configuration]
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-listofnotnull"}

これら両方の例において、すべてのアイテムが `null` 値の場合は空のリストが返されます。

Kotlin には、コレクション内の値を検索するための関数も用意されています。値が見つからない場合、これらはエラーを発生させる代わりに `null` 値を返します：

* [`maxOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/max-or-null.html) は最大値を検索します。存在しない場合は `null` 値を返します。
* [`minOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/min-or-null.html) は最小値を検索します。存在しない場合は `null` 値を返します。

例：

```kotlin
fun main() {
//sampleStart
    // 1週間に記録された気温
    val temperatures = listOf(15, 18, 21, 21, 19, 17, 16)
  
    // その週の最高気温を検索
    val maxTemperature = temperatures.maxOrNull()
    println("Highest temperature recorded: ${maxTemperature ?: "No data"}")
    // Highest temperature recorded: 21

    // その週の最低気温を検索
    val minTemperature = temperatures.minOrNull()
    println("Lowest temperature recorded: ${minTemperature ?: "No data"}")
    // Lowest temperature recorded: 15
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-collections"}

この例では、関数が `null` 値を返した場合に出力する文字列を指定するために、エルビス演算子 `?:` を使用しています。

> `maxOrNull()` および `minOrNull()` 関数は、`null` 値を含ま**ない**コレクションで使用するように設計されています。そうでない場合、関数が目的の値を見つけられなかったのか、それとも `null` 値を見つけたのかを判別できなくなります。
>
{style="note"}

条件に一致する単一のアイテムを検索するには、ラムダ式を指定した [`singleOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/single-or-null.html) 関数を使用できます。一致するアイテムが存在しないか、複数存在する場合、この関数は `null` 値を返します：

```kotlin
fun main() {
//sampleStart
    // 1週間に記録された気温
    val temperatures = listOf(15, 18, 21, 21, 19, 17, 16)

    // ちょうど30度の日が1日だけあったかチェック
    val singleHotDay = temperatures.singleOrNull{ it == 30 }
    println("Single hot day with 30 degrees: ${singleHotDay ?: "None"}")
    // Single hot day with 30 degrees: None
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-singleornull"}

> `singleOrNull()` 関数は、`null` 値を含ま**ない**コレクションで使用するように設計されています。
>
{style="note"}

ラムダ式を使用してコレクションを変換し、目的を達成できない場合に `null` 値を返す関数もあります。

ラムダ式でコレクションを変換し、`null` でない最初の値を返すには、[`firstNotNullOfOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first-not-null-of-or-null.html) 関数を使用します。そのような値が存在しない場合、関数は `null` 値を返します：

```kotlin
fun main() {
//sampleStart
    data class User(val name: String?, val age: Int?)

    val users = listOf(
        User(null, 25),
        User("Alice", null),
        User("Bob", 30)
    )

    val firstNonNullName = users.firstNotNullOfOrNull { it.name }
    println(firstNonNullName)
    // Alice
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-firstnotnullofornull"}

ラムダ式を使用して各コレクションアイテムを順番に処理し、累積値を作成する（またはコレクションが空の場合は `null` 値を返す）には、[`reduceOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/reduce-or-null.html) 関数を使用します：

```kotlin
fun main() {
//sampleStart
    // ショッピングカート内の商品の価格
    val itemPrices = listOf(20, 35, 15, 40, 10)

    // reduceOrNull() 関数を使用して合計金額を計算
    val totalPrice = itemPrices.reduceOrNull { runningTotal, price -> runningTotal + price }
    println("Total price of items in the cart: ${totalPrice ?: "No items"}")
    // Total price of items in the cart: 120

    val emptyCart = listOf<Int>()
    val emptyTotalPrice = emptyCart.reduceOrNull { runningTotal, price -> runningTotal + price }
    println("Total price of items in the empty cart: ${emptyTotalPrice ?: "No items"}")
    // Total price of items in the empty cart: No items
//sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-reduceornull"}

この例でも、関数が `null` 値を返した場合に出力する文字列を指定するために、エルビス演算子 `?:` を使用しています。

> `reduceOrNull()` 関数は、`null` 値を含ま**ない**コレクションで使用するように設計されています。
>
{style="note"}

Kotlin の[標準ライブラリ](https://kotlinlang.org/api/core/kotlin-stdlib/)を探索して、コードをより安全にするために使用できる関数をさらに見つけてみてください。

## 早期リターンとエルビス演算子 {id="early-returns-and-the-elvis-operator"}

初心者向けツアーでは、特定のポイント以降の処理を停止させるための[早期リターン](kotlin-tour-functions.md#early-returns-in-functions)の使い方を学びました。関数内で前提条件をチェックするために、エルビス演算子 `?:` を早期リターンと組み合わせて使用できます。このアプローチではネストしたチェックを使用する必要がないため、コードを簡潔に保つのに最適です。コードの複雑さが軽減されるため、メンテナンスも容易になります。たとえば：

```kotlin
data class User(
    val id: Int,
    val name: String,
    // 友人のユーザーIDリスト
    val friends: List<Int>
)

// ユーザーの友人数を取得する関数
fun getNumberOfFriends(users: Map<Int, User>, userId: Int): Int {
    // ユーザーを取得、見つからない場合は -1 を返す
    val user = users[userId] ?: return -1
    // 友人数を返す
    return user.friends.size
}

fun main() {
    // サンプルユーザーを作成
    val user1 = User(1, "Alice", listOf(2, 3))
    val user2 = User(2, "Bob", listOf(1))
    val user3 = User(3, "Charlie", listOf(1))

    // ユーザーのマップを作成
    val users = mapOf(1 to user1, 2 to user2, 3 to user3)

    println(getNumberOfFriends(users, 1))
    // 2
    println(getNumberOfFriends(users, 2))
    // 1
    println(getNumberOfFriends(users, 4))
    // -1
}
```
{kotlin-runnable="true" id="kotlin-tour-null-safety-early-return"}

この例では：

* ユーザーの `id`、`name`、および友人のリストをプロパティに持つ `User` データクラスがあります。
* `getNumberOfFriends()` 関数は：
  * `User` インスタンスのマップと、整数としてのユーザー ID を受け取ります。
  * 指定されたユーザー ID を使用して、`User` インスタンスのマップの値にアクセスします。
  * マップの値が `null` 値の場合、エルビス演算子を使用して値 `-1` で関数を早期リターンします。
  * マップから見つかった値を `user` 変数に代入します。
  * `size` プロパティを使用して、ユーザーの友人リスト内の友人数を返します。
* `main()` 関数は：
  * 3つの `User` インスタンスを作成します。 
  * これらの `User` インスタンスのマップを作成し、`users` 変数に代入します。 
  * 値 `1` および `2` を指定して `users` 変数に対して `getNumberOfFriends()` 関数を呼び出し、`"Alice"` には2人の友人を、`"Bob"` には1人の友人を返します。
  * 値 `4` を指定して `users` 変数に対して `getNumberOfFriends()` 関数を呼び出し、早期リターンがトリガーされて値 `-1` が返されます。

早期リターンを使わなくてもコードをより簡潔に書けることに気づくかもしれません。しかし、そのアプローチでは `users[userId]` が `null` 値を返す可能性があるため、複数の安全呼び出しが必要となり、コードがやや読みにくくなります：

```kotlin
fun getNumberOfFriends(users: Map<Int, User>, userId: Int): Int {
    // ユーザーを取得、見つからない場合は -1 を返す
    return users[userId]?.friends?.size ?: -1
}
```
{validate="false"}

この例ではエルビス演算子で1つの条件のみをチェックしていますが、クリティカルなエラーパスを網羅するために複数のチェックを追加できます。エルビス演算子を伴う早期リターンは、プログラムが無駄な処理を行うのを防ぎ、`null` 値や無効なケースが検出された時点で即座に停止することで、コードをより安全にします。

コード内での `return` の使い方の詳細については、[リターンとジャンプ](returns.md)を参照してください。

## 演習 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="安全なキャストとエルビス演算子によるユーザーデータの検証" id="null-safety-exercise-1">

ユーザーがさまざまな種類の通知を有効化または無効化できるアプリの通知システムを開発しています。`getNotificationPreferences()` 関数を完成させ、以下を満たすようにしてください：

1. `validUser` 変数は `as?` 演算子を使用して `user` が `User` クラスのインスタンスであるかどうかをチェックします。そうでない場合は、空のリストを返します。
2. `userName` 変数はエルビス `?:` 演算子を使用して、ユーザーの名前が `null` の場合にデフォルトで `"Guest"` になるようにします。
3. 最後の return 文は `.takeIf()` 関数を使用して、有効になっている場合のみメールおよび SMS の通知設定を含めるようにします。
4. `main()` 関数が正常に実行され、期待通りの出力が得られます。

> [`takeIf()` 関数](scope-functions.md#takeif-and-takeunless)は、指定された条件が true の場合は元の値を返し、それ以外の場合は `null` を返します。たとえば：
>
> ```kotlin
> fun main() {
>     // ユーザーがログインしている
>     val userIsLoggedIn = true
>     // ユーザーにアクティブなセッションがある
>     val hasSession = true
> 
>     // ユーザーがログインしており、アクティブなセッションがある場合にダッシュボードへのアクセスを許可する
>     val canAccessDashboard = userIsLoggedIn.takeIf { hasSession }
> 
>     println(canAccessDashboard ?: "Access denied")
>     // true
> }
> ```
>
{style = "tip"}

```kotlin
data class User(val name: String?)

fun getNotificationPreferences(user: Any, emailEnabled: Boolean, smsEnabled: Boolean): List<String> {
    val validUser = // Write your code here
    val userName = // Write your code here

    return listOfNotNull( /* Write your code here */)
}

fun main() {
    val user1 = User("Alice")
    val user2 = User(null)
    val invalidUser = "NotAUser"

    println(getNotificationPreferences(user1, emailEnabled = true, smsEnabled = false))
    // [Email Notifications enabled for Alice]
    println(getNotificationPreferences(user2, emailEnabled = false, smsEnabled = true))
    // [SMS Notifications enabled for Guest]
    println(getNotificationPreferences(invalidUser, emailEnabled = true, smsEnabled = true))
    // []
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-null-safety/null-safety-exercise-1.checks.yaml" id="kotlin-tour-null-safety-exercise-1"}

```kotlin
data class User(val name: String?)

fun getNotificationPreferences(user: Any, emailEnabled: Boolean, smsEnabled: Boolean): List<String> {
    val validUser = user as? User ?: return emptyList()
    val userName = validUser.name ?: "Guest"

    return listOfNotNull(
        "Email Notifications enabled for $userName".takeIf { emailEnabled },
        "SMS Notifications enabled for $userName".takeIf { smsEnabled }
    )
}

fun main() {
    val user1 = User("Alice")
    val user2 = User(null)
    val invalidUser = "NotAUser"

    println(getNotificationPreferences(user1, emailEnabled = true, smsEnabled = false))
    // [Email Notifications enabled for Alice]
    println(getNotificationPreferences(user2, emailEnabled = false, smsEnabled = true))
    // [SMS Notifications enabled for Guest]
    println(getNotificationPreferences(invalidUser, emailEnabled = true, smsEnabled = true))
    // []
}
```
{solution="true" id="kotlin-tour-null-safety-solution-1"}

</def>
<def title="singleOrNull() を使用して単一のアクティブなサブスクリプションを検索する" id="null-safety-exercise-2">

ユーザーが複数のサブスクリプションを保持できるものの、**同時にアクティブにできるのは1つだけ**というサブスクリプション制ストリーミングサービスを担当しています。`getActiveSubscription()` 関数を完成させ、述語（predicate）を伴う `singleOrNull()` 関数を使用して、アクティブなサブスクリプションが複数ある場合に `null` 値を返すようにしてください：

```kotlin
data class Subscription(val name: String, val isActive: Boolean)

fun getActiveSubscription(subscriptions: List<Subscription>): Subscription? = TODO("Replace the TODO() function")

fun main() {
    val userWithPremiumPlan = listOf(
        Subscription("Basic Plan", false),
        Subscription("Premium Plan", true)
    )

    val userWithConflictingPlans = listOf(
        Subscription("Basic Plan", true),
        Subscription("Premium Plan", true)
    )

    println(getActiveSubscription(userWithPremiumPlan))
    // Subscription(name=Premium Plan, isActive=true)

    println(getActiveSubscription(userWithConflictingPlans))
    // null
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-null-safety/null-safety-exercise-2.checks.yaml" id="kotlin-tour-null-safety-exercise-2"}

```kotlin
data class Subscription(val name: String, val isActive: Boolean)

fun getActiveSubscription(subscriptions: List<Subscription>): Subscription? {
    return subscriptions.singleOrNull { subscription -> subscription.isActive }
}

fun main() {
    val userWithPremiumPlan = listOf(
        Subscription("Basic Plan", false),
        Subscription("Premium Plan", true)
    )

    val userWithConflictingPlans = listOf(
        Subscription("Basic Plan", true),
        Subscription("Premium Plan", true)
    )

    println(getActiveSubscription(userWithPremiumPlan))
    // Subscription(name=Premium Plan, isActive=true)

    println(getActiveSubscription(userWithConflictingPlans))
    // null
}
```
{solution="true" id="kotlin-tour-null-safety-solution-2-1"}

```kotlin
data class Subscription(val name: String, val isActive: Boolean)

fun getActiveSubscription(subscriptions: List<Subscription>): Subscription? =
    subscriptions.singleOrNull { it.isActive }

fun main() {
    val userWithPremiumPlan = listOf(
        Subscription("Basic Plan", false),
        Subscription("Premium Plan", true)
    )

    val userWithConflictingPlans = listOf(
        Subscription("Basic Plan", true),
        Subscription("Premium Plan", true)
    )

    println(getActiveSubscription(userWithPremiumPlan))
    // Subscription(name=Premium Plan, isActive=true)

    println(getActiveSubscription(userWithConflictingPlans))
    // null
}
```
{solution="true" id="kotlin-tour-null-safety-solution-2-2"}

</def>
<def title="mapNotNull() を使用してアクティブなユーザー名をフィルタリングする" id="null-safety-exercise-3">

ユーザー名とアカウントステータスを持つユーザーが存在するソーシャルメディアプラットフォームを担当しています。現在アクティブなユーザー名のリストを確認したいと考えています。`getActiveUsernames()` 関数を完成させ、[`mapNotNull()` 関数](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/map-not-null.html)に、アクティブな場合はユーザー名を返し、そうでない場合は `null` 値を返す述語を設定してください：

> 演習1と同様に、ユーザーがアクティブかどうかをチェックする際に [`takeIf()` 関数](scope-functions.md#takeif-and-takeunless)を使用できます。
>
{style="tip"}

```kotlin
data class User(val username: String, val isActive: Boolean)

fun getActiveUsernames(users: List<User>): List<String> {
    return users.mapNotNull { /* Write your code here */ }
}

fun main() {
    val allUsers = listOf(
        User("alice123", true),
        User("bob_the_builder", false),
        User("charlie99", true)
    )

    println(getActiveUsernames(allUsers))
    // [alice123, charlie99]
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-null-safety/null-safety-exercise-3.checks.yaml" id="kotlin-tour-null-safety-exercise-3"}

```kotlin
data class User(val username: String, val isActive: Boolean)

fun getActiveUsernames(users: List<User>): List<String> {
    return users.mapNotNull { user ->
        if (user.isActive) user.username else null
    }
}

fun main() {
    val allUsers = listOf(
        User("alice123", true),
        User("bob_the_builder", false),
        User("charlie99", true)
    )

    println(getActiveUsernames(allUsers))
    // [alice123, charlie99]
}
```
{solution="true" id="kotlin-tour-null-safety-solution-3-1"}

```kotlin
data class User(val username: String, val isActive: Boolean)

fun getActiveUsernames(users: List<User>): List<String> =
    users.mapNotNull { user -> user.username.takeIf { user.isActive } }

fun main() {
    val allUsers = listOf(
        User("alice123", true),
        User("bob_the_builder", false),
        User("charlie99", true)
    )

    println(getActiveUsernames(allUsers))
    // [alice123, charlie99]
}
```
{solution="true" id="kotlin-tour-null-safety-solution-3-2"}

</def>
<def title="早期リターンとエルビス演算子による在庫の検証" id="null-safety-exercise-4">

Eコマースプラットフォームの在庫管理システムを担当しています。販売を処理する前に、利用可能な在庫に基づいて製品のリクエスト数量が有効かどうかを確認する必要があります。

`validateStock()` 関数を完成させ、早期リターンとエルビス演算子（適用可能な場合）を使用して以下をチェックするようにしてください：

* `requested` 変数が `null` である。
* `available` 変数が `null` である。
* `requested` 変数が負の値である。
* `requested` 変数の数量が `available` 変数の数量より大きい。

上記すべてのケースにおいて、関数は値 `-1` で早期リターンしなければなりません。

```kotlin
fun validateStock(requested: Int?, available: Int?): Int {
    // Write your code here
}

fun main() {
    println(validateStock(5,10))
    // 5
    println(validateStock(null,10))
    // -1
    println(validateStock(-2,10))
    // -1
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-null-safety/null-safety-exercise-4.checks.yaml" id="kotlin-tour-null-safety-exercise-4"}

```kotlin
fun validateStock(requested: Int?, available: Int?): Int {
    val validRequested = requested ?: return -1
    val validAvailable = available ?: return -1

    if (validRequested < 0) return -1
    if (validRequested > validAvailable) return -1

    return validRequested
}

fun main() {
    println(validateStock(5,10))
    // 5
    println(validateStock(null,10))
    // -1
    println(validateStock(-2,10))
    // -1
}
```
{solution="true" id="kotlin-tour-null-safety-solution-4"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-intermediate-properties.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-libraries-and-apis.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>