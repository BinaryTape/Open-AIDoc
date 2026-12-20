[//]: # (title: データクラス)

<web-summary>Kotlinにおけるデータクラスの使い方、コンパイラが生成するメンバー、そしてPairやTripleではなく名前付きデータクラスを選択すべきケースについて学びます。</web-summary>

_データクラス（data class）_ は、保持するデータを扱いやすくするために設計されたクラスです。これは _データ指向プログラミング（data-oriented programming）_ のアプローチに従っています。単純なデータ構造がプレーンな値として情報を保持し、独立した関数がそのデータを操作します。プログラムの異なる部分間で保存または受け渡しを行う値には、データクラスを使用します。例えば：

* データベースやサーバーのレスポンスからのユーザープロファイルやその他のエンティティ。
* ユーザーインターフェース内の点、サイズ、または色。
* システム内のコマンドやイベントの記述。
* 割り算の商と余りのような、複数の値を持つ結果。

データクラスと[通常のクラス](classes.md)の違いは、データクラスのインスタンスがインスタンスの同一性（identity）ではなく、それが保持する _データ_ によって決定される点です。これはデータクラスが持つ[生成された関数](#generated-functions)にも表れています。データクラスのインスタンスを出力するとすべてのプライマリプロパティが表示され、等値性（equality）によって同じデータを保持する2つのインスタンスはあらゆる目的において等価であるとみなされます。

通常のクラスのインスタンスと同様に、データクラスのインスタンスもオブジェクトです。データクラス型の変数はインスタンスへの参照を保持します。Kotlinはスタックまたはヒープの割り当てについて何の保証もしておらず、データクラスは構造体（struct）でも値型（value type）でもありません。オブジェクトを作成することなくコンパイラが表現できる単一の値をラップする型が必要な場合は、代わりに[インラインバリュークラス](inline-classes.md)を使用してください。

## データクラスの宣言 {id="declare-a-data-class"}

データクラスを宣言するには、`class` の前に `data` キーワードを追加し、クラスが保持するデータをプライマリコンストラクタのパラメータとして宣言します：

```kotlin
data class User(val name: String, val age: Int)
```

生成される関数の整合性と有用性を保つため、データクラスは以下の要件を満たす必要があります：

* プライマリコンストラクタには少なくとも1つのパラメータが必要です。
* プライマリコンストラクタのすべてのパラメータは、`val` または `var` としてマークされている必要があります。
* データクラスは常に `final` であるため、[継承することはできません](#inheritance)。
* `componentN()` 関数と `copy()` 関数の独自のカスタム実装を提供することはできません。ただし、独自の `equals()`、`hashCode()`、`toString()` 関数を記述することは可能で、これらは[生成されたもの](#generated-functions)を置き換えます。

他の任意の[クラス](classes.md)のインスタンスと同様の方法で、データクラスのインスタンスを作成できます。コンストラクタパラメータの順序で引数を渡すか、`User(age = 35, name = "Jane")` のように名前付き引数として任意の順序で渡します。

通常のクラスと同様に、データクラスはデフォルト値を持つコンストラクタパラメータを持つことができるため、呼び出し側で対応する引数を省略できます。
また、他の入力からデータを構築してプライマリコンストラクタに委譲するセカンダリコンストラクタを追加することもできます：

```kotlin
data class Point(val x: Int = 0, val y: Int = 0) {
    // 2つの値のペアからPointを作成
    constructor(pair: Pair<Int, Int>) : this(pair.first, pair.second)
}

fun main() {
    println(Point())
    // Point(x=0, y=0)
    println(Point(y = 5))
    // Point(x=0, y=5)
}
```
{kotlin-runnable="true"}

> JVM上では、生成されたクラスにパラメータなしのコンストラクタが必要な場合、プロパティのデフォルト値を指定する必要があります：
>
> ```kotlin
> data class User(val name: String = "", val age: Int = 0)
> ```
>
> 詳細については、[コンストラクタと初期化ブロック](classes.md#constructors-and-initializer-blocks)を参照してください。
>
{style="note"}

通常のクラスと同様に、関数や計算プロパティなどの他のクラスメンバーを追加したり、`init` ブロックでデータを検証したりできます：

```kotlin
data class User(val name: String, val age: Int) {
    init {
        require(age >= 0) { "Age must not be negative" }
    }

    val isAdult: Boolean
        get() = age >= 18

    fun greet() = "Hello, $name!"
}
```

[生成された関数](#generated-functions)は、プライマリコンストラクタで宣言された[プロパティ](#properties)のみを使用します。

別のファイルでデータクラスの[拡張関数](extensions.md#extension-functions)を宣言することもできます（例: `fun User.canVote(): Boolean = age >= 18`）。

## 生成される関数 {id="generated-functions"}

以下の表は、コンパイラがデータクラスに対して自動的に生成するすべてのメンバーを一覧にしたものです：

| メンバー | 説明 |
|------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`equals()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/equals.html)      | もう一方のインスタンスが同じ型であり、プライマリコンストラクタのすべてのプロパティが等しい場合に `true` を返します。`==` 演算子はこの関数に基づいています。 |
| [`hashCode()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/hash-code.html) | プライマリコンストラクタのプロパティから計算されたハッシュコードを返します。これにより、インスタンスがセット（Set）の要素やマップ（Map）のキーとして機能するようになります。 |
| [`toString()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/to-string.html) | クラス名とプライマリコンストラクタのプロパティを含む文字列（例: `User(name=John, age=42)`）を返します。 |
| [`copy()`](#copying)                                                                     | 引数として渡されたものを除き、同じプロパティを持つ新しいインスタンスを返します。 |
| [`componentN()`](destructuring-declarations.md)                                          | 指定された位置にあるプロパティの値を返します。これにより、位置ベースの[分解宣言](#destructuring)が可能になります。 |

生成される関数の動作に関する簡単な例を以下に示します：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val u1 = User("John", 42)
    val u2 = u1.copy(age = 43)

    // toString() 関数でインスタンスを出力
    println(u1)
    // User(name=John, age=42)

    // equals() を使ってインスタンスを比較し、componentN() 関数でコピーを分解
    println(u1 == User("John", 42))
    // true
    [val name, val age] = u2
    println("$name is $age")
    // John is 43
}
```
{kotlin-runnable="true"}

> 生成された `equals()`、`hashCode()`、`toString()` 関数は、プライマリコンストラクタのプロパティを再帰的に処理します。インスタンスが互いを参照している場合、これらの関数は無限に再帰し、`StackOverflowError` で失敗する可能性があります。
>
> グラフ、双方向連結リスト、親へのリンクを持つ木構造のような循環データ構造の場合は、リンクをデータの外側に保持するか（例えば識別子を使用するなど）、無限再帰を回避するカスタム実装を持つ通常のクラスを使用してください。
>
{style="warning"}

### プロパティ {id="properties"}

コンパイラは、自動生成される関数に対してプライマリコンストラクタ内で定義されたプロパティのみを使用します。生成される実装からプロパティを除外するには、クラス本体内で宣言します：

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}
```

以下の例では、コンパイラは `name` プロパティのみを使用して `toString()`、`equals()`、`hashCode()`、および `copy()` の実装を生成します。また、コンポーネント関数も `component1()` の1つだけ生成します。
`age` プロパティはクラス本体内で宣言されているため除外されます。
そのため、`equals()` はプライマリコンストラクタのプロパティのみを評価するため、同じ `name` を持ち `age` の値が異なる2つの `Person` オブジェクトは等価とみなされます：

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}

fun main() {
    val person1 = Person("John")
    val person2 = Person("John")
    person1.age = 10
    person2.age = 20

    println("person1 == person2: ${person1 == person2}")
    // person1 == person2: true

    println("person1 with age ${person1.age}: ${person1}")
    // person1 with age 10: Person(name=John)

    println("person2 with age ${person2.age}: ${person2}")
    // person2 with age 20: Person(name=John)
}
```
{kotlin-runnable="true"}

> データクラスのプライマリコンストラクタのプロパティには、`var` よりも `val` を推奨します。
> 変更されないインスタンスの方が管理しやすく、セット内やマップのキーとして使用されている間もその `hashCode()` が安定します。値を変更するには、[`copy()` 関数](#copying)で新しいインスタンスを作成してください。
>
{style="tip"}

#### プライベートプロパティ {id="private-properties"}

プライマリコンストラクタのプロパティは `private` にすることができます。コンパイラは引き続き生成される関数でそれを使用します：`toString()` はそれを出力し、`equals()` と `hashCode()` はそれを考慮に入れ、`copy()` は名前付き引数としてそれを受け入れます。対応する `componentN()` 関数のみが private になります：

```kotlin
data class Secret(val id: Int, private val token: String)

fun main() {
    val secret = Secret(1, "abc")

    // private プロパティは生成された toString() に含まれる
    println(secret)
    // Secret(id=1, token=abc)

    // ... そして生成された equals() と hashCode() にも含まれる
    println(secret == Secret(1, "abc"))
    // true

    // copy() は public であり、private プロパティを名前付きで受け取る
    println(secret.copy(token = "xyz"))
    // Secret(id=1, token=xyz)
}
```
{kotlin-runnable="true"}

`component2()` も private であるため、このようなインスタンスの分解は、それを宣言しているクラスの内部でのみ行うことができます。

生成された `toString()` には、private なプライマリコンストラクタプロパティの値も含まれます。
プロパティが機密データを保持している場合は、`toString()` 関数をオーバーライドしてください：

```kotlin
data class Credentials(val user: String, private val password: String) {
    override fun toString(): String = "Credentials(user=$user, password=***)"
}
```

#### プロパティアクセサ {id="property-accessors"}

[プロパティアクセサ](properties.md#custom-getters-and-setters)は、通常のクラスと同様にデータクラスでも機能します。
デフォルトでは、`val` プロパティにはゲッターが生成され、`var` プロパティにはゲッターとセッターが生成されます。
JVM上では、これは `data class User(val name: String, var age: Int)` がそのプロパティを `getName()`、`getAge()`、`setAge()` を介してJavaコードに公開することを意味します。

プライマリコンストラクタのプロパティに対してカスタムアクセサを記述することはできません。`get()` と `set()` はクラス本体で宣言されたプロパティにのみ許可されているためです。例えば、以下のコードはコンパイルできません：

```kotlin
data class Temperature(val celsius: Double) {
    // Error: expecting member declaration
    // get() = celsius
}
```

プロパティから値を計算するには、クラス本体でカスタムゲッターを持つ追加のプロパティを宣言します：

```kotlin
data class Temperature(val celsius: Double) {
    val fahrenheit: Double
        get() = celsius * 9 / 5 + 32
}

fun main() {
    val temperature = Temperature(100.0)

    println(temperature.fahrenheit)
    // 212.0

    // プライマリコンストラクタのプロパティのみを出力
    println(temperature)
    // Temperature(celsius=100.0)
}
```
{kotlin-runnable="true"}

クラスの呼び出し元が保持されている値ではなく変換された値を必要とする場合は、コンストラクタプロパティを `private` に保ち、カスタムゲッターを持つプロパティを公開します。生成された関数は引き続き保存されているプロパティを使用します：

```kotlin
data class Name(private val raw: String) {
    val value: String
        get() = raw.trim()
}

fun main() {
    val name = Name("  Jane  ")

    println(name.value)
    // Jane

    // 保存されている値を toString() で出力
    println(name)
    // Name(raw=  Jane  )
}
```
{kotlin-runnable="true"}

#### コレクションと配列 {id="collections-and-arrays"}

データクラスのプロパティは、コレクションを含む任意の型を持つことができます：

* 他のデータクラスを含む、任意の要素型の `List`、`Set`、および `Map`。
* `Array`（ただし、生成された `equals()` および `hashCode()` 関数は配列を参照で比較します）。
* `List<String>?` のような null 許容コレクション型や、`emptyList()` のような空またはデフォルトのコレクション。

プロパティに格納されたリストは、他のリストと同様に操作できます：

```kotlin
data class Article(val title: String, val tags: List<String>)

fun main() {
    val article = Article("Data classes", listOf("kotlin", "classes"))

    // toString() を使ってリストの内容を出力
    println(article)
    // Article(title=Data classes, tags=[kotlin, classes])

    println(article.tags.size)
    // 2
    println(article.tags.contains("kotlin"))
    // true
}
```
{kotlin-runnable="true"}

呼び出し元が対応するコンストラクタ引数を省略できるように、`Set` および `Map` プロパティにデフォルト値を設定することもできます：

```kotlin
data class Config(
    val name: String,
    val features: Set<String> = emptySet(),
    val options: Map<String, String> = emptyMap()
)

fun main() {
    val config = Config("server", setOf("logging", "logging"), mapOf("port" to "8080"))

    // セットは一意の要素のみを保持する
    println(config.features)
    // [logging]
    println(config.options["port"])
    // 8080

    // デフォルト値により、両方のコレクションが省略可能になる
    println(Config("client"))
    // Config(name=client, features=[], options={})
}
```
{kotlin-runnable="true"}

データクラスにはオブジェクトのリストを含めることもできます。これはネストされたデータを記述する一般的な方法です：

```kotlin
data class Track(val title: String, val seconds: Int)
data class Album(val name: String, val tracks: List<Track>)

fun main() {
    val album = Album(
        "Kotlin Hits",
        listOf(Track("Data classes", 210), Track("Sealed classes", 185))
    )

    // ネストされたインスタンスのプロパティを読み取る
    println(album.tracks.first().title)
    // Data classes

    // 標準のコレクション関数でリストを使用する
    println(album.tracks.map { it.seconds }.sum())
    // 395

    // toString() はネストされたインスタンスも出力する
    println(album)
    // Album(name=Kotlin Hits, tracks=[Track(title=Data classes, seconds=210), Track(title=Sealed classes, seconds=185)])
}
```
{kotlin-runnable="true"}

> 可変（mutable）コレクションよりも、`List` や `Set` などの読み取り専用コレクション型を推奨します。可変コレクションはインスタンス作成後に変更される可能性があり、それによって `hashCode()` も変化します。インスタンスとその[コピー](#copying)は同じコレクションオブジェクトを共有します。
>
{style="tip"}

生成された `equals()` および `hashCode()` 関数は、プライマリコンストラクタで宣言されたプロパティの値を使用します。`List`、`Set`、および `Map` はその内容を比較するため、等しい要素を保持する2つのインスタンスは等価になります。しかし、`Array` は参照によって比較されるため、同じ要素を持つ異なる配列を保持する2つのインスタンスは等価とは**なりません**：

```kotlin
data class ListTags(val items: List<String>)
data class ArrayTags(val items: Array<String>)

fun main() {
    // リストは同じ内容を持つため、インスタンスは等価
    println(ListTags(listOf("kotlin", "classes")) == ListTags(listOf("kotlin", "classes")))
    // true

    // 配列は異なるオブジェクトであるため、インスタンスは等価ではない
    println(ArrayTags(arrayOf("kotlin", "classes")) == ArrayTags(arrayOf("kotlin", "classes")))
    // false
}
```
{kotlin-runnable="true"}

このため、データクラスでは `Array` よりも `List` を推奨します。外部APIが配列を返すなどの理由で配列を格納する必要がある場合は、`equals()`、`hashCode()`、`toString()` を独自に実装し、内容を明示的に比較してください：

```kotlin
data class ArrayTags(val items: Array<String>) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other == null || this::class != other::class) return false
        other as ArrayTags
        return items.contentEquals(other.items)
    }

    override fun hashCode(): Int = items.contentHashCode()

    override fun toString(): String = "ArrayTags(items=${items.contentToString()})"
}

fun main() {
    val tags = ArrayTags(arrayOf("kotlin", "classes"))

    println(tags)
    // ArrayTags(items=[kotlin, classes])
    println(tags == ArrayTags(arrayOf("kotlin", "classes")))
    // true
}
```
{kotlin-runnable="true"}

> IntelliJ IDEA はこれらの関数を自動生成できます。クラス内にキャレットを置き、**Code** | **Generate**（<shortcut>Cmd + N</shortcut>/<shortcut>Alt + Insert</shortcut>）に移動して、`equals()` and `hashCode()` または `toString()` を選択します。配列プロパティの場合、IDEは参照ではなく内容を比較することを提案します。
>
{style="tip"}

### 等値性（Equality） {id="equality"}

データクラスでは、`==` 演算子は生成された `equals()` 関数を使用して内容を比較し、`===` は同一性（identity）を比較します。したがって、同じ値を保持する2つのインスタンスは等価（equal）ですが、2つの異なるオブジェクトのままです：

```kotlin
data class User(val name: String, var age: Int)

fun main() {
    val user1 = User("Jane", 35)
    val user2 = User("Jane", 35)

    // equals() を使ってプロパティの値を比較
    println(user1 == user2)
    // true

    // インスタンスは異なるオブジェクト
    println(user1 === user2)
    // false

    // 両方の変数は同じオブジェクトを参照しているため、
    // 変更は両方を通して確認できる
    val sameUser = user1
    sameUser.age = 36
    println(user1.age)
    // 36
}
```
{kotlin-runnable="true"}

2種類の比較の詳細については、[等値性（Equality）](equality.md)を参照してください。

### コピー {id="copying"}

`copy()` 関数はオブジェクトをコピーし、一部のプロパティを変更しながら残りのプロパティを変更せずに維持できるようにします。`data class User(val name: String, val age: Int)` の場合、生成される実装は以下と同等です：

```kotlin
fun copy(name: String = this.name, age: Int = this.age) = User(name, age)
```

以下に例を示します：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jack = User(name = "Jack", age = 1)
    val olderJack = jack.copy(age = 2)

    println(jack)
    // User(name=Jack, age=1)
    println(olderJack)
    // User(name=Jack, age=2)
}
```
{kotlin-runnable="true"}

`copy()` 関数はインスタンスの浅いコピー（_shallow_ copy）を作成します。言い換えると、コンポーネントを再帰的にコピーすることはありません。その結果、オリジナルとコピーは同じオブジェクトを参照します。

例えば、プロパティが可変リストを保持している場合、元の値を通じて行われた変更はコピーを通しても確認でき、コピーを通じて行われた変更は元の値を通しても確認できます：

```kotlin
data class Employee(val name: String, val roles: MutableList<String>)

fun main() {
    val original = Employee("Jamie", mutableListOf("developer"))
    val duplicate = original.copy()

    duplicate.roles.add("team lead")

    println(original) 
    // Employee(name=Jamie, roles=[developer, team lead])
    println(duplicate) 
    // Employee(name=Jamie, roles=[developer, team lead])
}
```
{kotlin-runnable="true"}

両方のプロパティが同じリスト参照を共有しているため、`duplicate.roles` リストを変更すると `original.roles` リストも変更されます。ネストされたデータを明示的にコピーすることも可能です（例: `original.copy(roles = original.roles.toMutableList())`）。

ジェネリックコード内でインスタンスを更新するには、必要な関数を持つインターフェースを宣言し、各データクラスで `copy()` を使ってそれらを実装します：

```kotlin
interface Identified<T> {
    fun withId(id: Int): T
}

data class Task(val id: Int, val title: String) : Identified<Task> {
    override fun withId(id: Int): Task = copy(id = id)
}

fun <T : Identified<T>> reset(item: T): T = item.withId(0)

fun main() {
    println(reset(Task(7, "Write docs")))
    // Task(id=0, title=Write docs)
}
```
{kotlin-runnable="true"}

コンパイラはデータクラスごとに個別に `copy()` を生成し、この関数は共通のスーパータイプから継承されたものではありません。これは、制約のない[型パラメータ](generics.md)の型の値に対して `copy()` を呼び出すことはできないことを意味します：

```kotlin
// Error: unresolved reference 'copy'
fun <T> duplicate(value: T): T = value.copy()
```

### 分解宣言 {id="destructuring"}

生成された `componentN()` 関数により、データクラスのインスタンスを[位置ベースの分解宣言](destructuring-declarations.md#position-based-destructuring)で使用できるようになります。これにより、1行でインスタンスを個別の変数に展開できます：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jane = User("Jane", 35)
    [val name, val age] = jane
    println("$name, $age years of age")
    // Jane, 35 years of age

    // 分解はループ内でも機能する
    val users = listOf(User("Jane", 35), User("John", 42))
    for ([userName, userAge] in users) {
        println("$userName: $userAge")
    }
    // Jane: 35
    // John: 42
}
```
{kotlin-runnable="true"}

> Kotlinは、位置ではなく名前で変数がプロパティと一致する[名前ベースの分解宣言](destructuring-declarations.md#name-based-destructuring)もサポートしています。
>
{style="tip"}

## 継承 {id="inheritance"}

データクラスは常に `final` であるため、データクラス**から**継承することはできません：

```kotlin
data class User(val name: String, val age: Int)

// Error: this type is final, so it can't be inherited from
// class Admin(name: String, age: Int) : User(name, age)
```

データクラスは `final` であるため、以下の制限が適用されます：

* データクラスを `open`、`abstract`、または `sealed` としてマークすることはできません。
* データクラスは、別のクラス（別のデータクラスであっても）のスーパータイプになることはできません。

これにより、生成された `equals()`、`hashCode()`、`copy()` 関数の整合性が保たれます。サブクラスによって、これらの関数に含まれないプロパティが追加される可能性があるためです。

データクラスはスーパータイプを持つことができますが、生成される関数はそのデータクラス自身のプライマリコンストラクタのプロパティのみを使用します。コンパイラは、`toString()`、`equals()`、`hashCode()`、`copy()`、および `componentN()` 関数を生成する際、スーパークラスまたはインターフェースから継承された他のプロパティを除外します：

```kotlin
open class Entity {
    var id: Int = 0
}

data class Note(val text: String) : Entity()

fun main() {
    val note1 = Note("Buy milk")
    val note2 = Note("Buy milk")
    note1.id = 1
    note2.id = 2

    // 継承された id プロパティは toString() に含まれない
    println(note1)
    // Note(text=Buy milk)

    // text のみを比較するため、2つの note は等価
    println(note1 == note2)
    // true
}
```
{kotlin-runnable="true"}

比較や出力にプロパティを含めるには、スーパータイプのプロパティをオーバーライドするなどして、データクラスのプライマリコンストラクタで宣言します。

データクラス間でデータや振る舞いを共有するには、共通のスーパータイプを宣言するか、共有データを別のデータクラス内にプロパティとして配置します：

```kotlin
interface Named {
    val name: String
}

// 両方のデータクラスがインターフェースを介して name プロパティを共有
data class User(override val name: String, val age: Int) : Named
data class Company(override val name: String, val employees: Int) : Named
```

したがって、データクラスを継承することはできませんが、データクラス自体がスーパータイプを持つことは可能です。以下が可能です：

* [シールドインターフェース](sealed-classes.md)を含む、任意の数のインターフェースの実装。
* [`open` または `abstract` クラス](inheritance.md)の継承。
* [シールドクラス](sealed-classes.md)の継承。

スーパータイプがデータクラスで通常生成される関数のいくつかを宣言している場合、コンパイラは以下のルールに従って各関数を個別に処理します：

* データクラスの本体で `equals()`、`hashCode()`、または `toString()` 関数を明示的に実装すると、生成される実装が置き換えられます。残りの関数は引き続き生成されます。例えば、`equals()` のみを記述した場合、コンパイラは引き続き `hashCode()` と `toString()` を生成します。
* スーパークラスでの `equals()`、`hashCode()`、または `toString()` の `final` な実装もその特定の関数の生成を阻止し、データクラスは代わりに継承された実装を使用します。
* スーパークラスでの `open` な実装は生成を阻止しません。生成された関数はスーパークラスの実装をオーバーライドします。
* スーパータイプに `open` で互換性のある型を返す `componentN()` 関数がある場合、コンパイラはデータクラスに対応する関数を生成し、スーパータイプの関数をオーバーライドします。シグネチャの互換性がないか、スーパータイプの関数が `final` であるために有効なオーバーライドを生成できない場合、コンパイラはエラーを報告します。

以下の例は、スーパークラスにおける `open` な実装と `final` な実装の違いを示しています：

```kotlin
open class OpenBase {
    override fun toString(): String = "OpenBase"
}

open class FinalBase {
    final override fun toString(): String = "FinalBase"
}

data class WithOpenBase(val x: Int) : OpenBase()
data class WithFinalBase(val x: Int) : FinalBase()

fun main() {
    // 生成された toString() が open な実装をオーバーライドする
    println(WithOpenBase(1))
    // WithOpenBase(x=1)

    // スーパークラスの final な実装が使用されるため、何も生成されない
    println(WithFinalBase(1))
    // FinalBase
}
```
{kotlin-runnable="true"}

### シールド階層 {id="sealed-hierarchies"}

[シールドクラスまたはインターフェース](sealed-classes.md)は制限されたケースのセットを記述し、データクラスはそれぞれのケースに属するデータとともにそれらのケースを宣言する自然な方法です。コンパイラはシールドスーパータイプのすべてのサブクラスを把握しているため、`else` ブランチなしで [`when` 式](control-flow.md#when-expressions-and-statements)でそれらを処理できます。シールド階層により網羅性チェック（exhaustiveness checking）が可能になり、`is` チェックによりスマートキャストが有効になります：

```kotlin
sealed class Result

data class Success(val data: String) : Result()
data class Failure(val code: Int, val message: String) : Result()
object Loading : Result()

// when 式がすべてのサブクラスをカバーしているため、else ブランチは不要
fun describe(result: Result): String = when (result) {
    // スマートキャストにより各サブクラスのプロパティへのアクセスが可能になる
    is Success -> "Data: ${result.data}"
    is Failure -> "Error ${result.code}: ${result.message}"
    Loading -> "Loading..."
}

fun main() {
    println(describe(Success("Hello")))
    // Data: Hello
    println(describe(Failure(404, "Not found")))
    // Error 404: Not found
    println(describe(Loading))
    // Loading...

    // 生成された toString() および equals() 関数を使用
    println(Failure(404, "Not found"))
    // Failure(code=404, message=Not found)
    println(Success("Hello") == Success("Hello"))
    // true
}
```
{kotlin-runnable="true"}

上の例の `Loading` のように、データを保持しないケースがある場合は、データクラスの代わりに `object` として宣言します。データクラスのプライマリコンストラクタには少なくとも1つのパラメータが必要なため、データクラスを空にすることはできません。そのような場合に可読性の高い `toString()` を得るには、[データオブジェクト](object-declarations.md#data-objects)を使用してください。

シールドインターフェースも同様に動作します。データクラスはシールドインターフェースを実装できるため、1つのクラスが複数のスーパータイプを持つことができます。インターフェースはコンストラクタを持つことができません。シールドクラスまたはシールドインターフェースの直接のサブクラスは、同じパッケージおよびモジュール内で宣言する必要があります。

> 生成された `equals()` 関数は、異なるデータクラスのインスタンスを比較する際、それらが同じ値を保持しスーパータイプを共有していたとしても `false` を返します。生成された `equals()` はまったく同じ型のインスタンスのみを受け入れるためです。
>
{style="note"}

`when` を使用したその他の例については、[when式でのシールドクラスの使用](sealed-classes.md#use-sealed-classes-with-when-expression)を参照してください。

## ネストされたデータクラス {id="nested-data-classes"}

別のクラスの内部にデータクラスを宣言できます。ネストされたデータクラスがそれを取り囲むクラスでのみ使用される場合は、`private` にしてコードの他の部分から隠蔽します。典型的なユースケースは、内部キャッシュのキーです：

```kotlin
class SearchCache {
    // このデータクラスは SearchCache の内部でのみ参照可能
    private data class Key(val query: String, val page: Int)

    private val results = mutableMapOf<Key, List<String>>()

    fun put(query: String, page: Int, value: List<String>) {
        results[Key(query, page)] = value
    }

    // 生成された equals() と hashCode() を使ってキャッシュされた結果を検索
    fun get(query: String, page: Int): List<String>? = results[Key(query, page)]
}

fun main() {
    val cache = SearchCache()
    cache.put("kotlin", 1, listOf("Data classes"))

    println(cache.get("kotlin", 1))
    // [Data classes]
    println(cache.get("kotlin", 2))
    // null
}
```
{kotlin-runnable="true"}

別のデータクラスの内部にデータクラスを宣言することもできます。ネストされたデータクラスを `private` にすることも可能です：

```kotlin
data class Request(val url: String) {
    // この型を扱うのは Request のみ
    private data class CacheKey(val url: String, val etag: String)

    fun cacheKeyFor(etag: String): String = CacheKey(url, etag).toString()
}

fun main() {
    println(Request("https://kotlinlang.org").cacheKeyFor("v1"))
    // CacheKey(url=https://kotlinlang.org, etag=v1)
}
```
{kotlin-runnable="true"}

このような[ネストされたクラス](nested-classes.md)は、外部クラスのメンバーへの暗黙的なアクセス権を持ちません。また、データクラスを `inner` にすることもできないため、外部クラスのインスタンスへの参照を保持することは決してありません。

## `Pair` および `Triple` データクラス {id="pair-and-triple-data-classes"}

標準ライブラリには、クラスを宣言せずに値をグループ化するための既成のデータクラスが2つ用意されています。2つの値を保持する [`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/) と、3つの値を保持する [`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/) です。他のデータクラスと同様に、これらは `toString()`、`equals()`、`hashCode()`、`copy()` 関数を提供し、分解宣言もサポートしています：

```kotlin
fun main() {
    val pair = Pair("Jane", 35)
    // 中置関数 .to() も Pair を作成する
    val samePair = "Jane" to 35
    val triple = Triple("Jane", 35, "Berlin")

    println(pair)
    // (Jane, 35)
    println(pair == samePair)
    // true
    println(triple.third)
    // Berlin
}
```
{kotlin-runnable="true"}

欠点は、`Pair` と `Triple` が保持する値の**個数**のみを表し、それらの値が**何を意味するか**を表さないことです。プロパティ名は `first`、`second`、`third` であるため、コードを読む人は文脈からその意味を推測する必要があります：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val pair: Pair<String, Int> = Pair("Jane", 35)
    val user = User("Jane", 35)

    // first と second は何を表しているのか？
    println("${pair.first} is ${pair.second} years old")
    // Jane is 35 years old

    // プロパティ名がデータを説明している
    println("${user.name} is ${user.age} years old")
    // Jane is 35 years old
}
```
{kotlin-runnable="true"}

周囲のコードから意味が明確にわかる短命な値（例えば、小さなローカル関数から2つの値を返す場合や、`to` を使ってマップのキーと値のペアを作成する場合など）には `Pair` や `Triple` を使用してください。ほとんどの場合は、代わりに名前付きのデータクラスを使用することを推奨します。

## 次のステップ {id="what-s-next"}

* [分解宣言](destructuring-declarations.md)でインスタンスを変数に展開する方法を学ぶ
* [クラス](classes.md)でクラス、コンストラクタ、メンバーの宣言について詳しく学ぶ
* [シールドクラスとインターフェース](sealed-classes.md)で制限された階層のケースとしてデータクラスを使用する方法を学ぶ
* [等値性（Equality）](equality.md)で内容の比較と同一性の比較の違いを学ぶ
* [インラインバリュークラス](inline-classes.md)でオブジェクトを作成せずに単一の値をラップする型について学ぶ
* [Kotlin言語仕様](https://kotlinlang.org/spec/declarations.html#data-class-declaration)で生成される関数のシグネチャについてさらに読む