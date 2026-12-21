[//]: # (title: 数据类)

<web-summary>了解如何在 Kotlin 中使用数据类、编译器会生成哪些成员，以及何时选择具名数据类而非 Pair 和 Triple。</web-summary>

_数据类_ 是一种旨在更轻松处理其所持有数据的类。它遵循_面向数据的编程_方法。简单的数据结构将信息保存为纯值，而独立的函数则对这些数据进行操作。可在存储值或在程序不同部分之间传递值时使用数据类，例如：

* 来自数据库或服务器响应的用户配置文件或其他实体。
* 用户界面中的点、尺寸或颜色。
* 系统中命令或事件的描述。
* 包含多个值的返回值，例如除法的商和余数。

数据类与[常规类](classes.md)的区别在于，数据类的实例由其所持有的_数据_决定，而不是由实例的标识决定。这体现在数据类所拥有的[生成函数](#generated-functions)中。打印数据类的实例会显示所有主属性，而相等性比较可确保在所有情况下，持有相同数据的两个实例都被视为相等。

与常规类的实例一样，数据类实例也是对象。数据类类型的变量持有对实例的引用。Kotlin 不对栈或堆分配做任何保证，并且数据类既不是结构体，也不是值类型。如果你需要包装单个值且能让编译器在不创建对象的情况下表示该类型，请改用[内联值类](inline-classes.md)。

## 声明数据类 {id="declare-a-data-class"}

要声明数据类，请在 `class` 之前添加 `data` 关键字，并将类持有的数据声明为主构造函数形参：

```kotlin
data class User(val name: String, val age: Int)
```

为了保持生成函数的行为一致且有意义，数据类必须满足以下要求：

* 主构造函数必须至少有一个形参。
* 所有主构造函数形参都必须标记为 `val` 或 `var`。
* 数据类始终是 `final` 的，因此[无法被继承](#inheritance)。
* 不能提供 `componentN()` 和 `copy()` 函数的自定义实现。但你仍然可以编写自己的 `equals()`、`hashCode()` 以及 `toString()` 函数，它们会替换[自动生成的函数](#generated-functions)。

创建数据类实例的方式与创建任何其他[类](classes.md)的实例相同：可以按照构造函数形参的顺序传递实参，也可以按名称以任意顺序传递实参，例如 `User(age = 35, name = "Jane")`。

与常规类一样，数据类的构造函数形参可以具有默认值，因此你可以在调用站点省略相应的实参。
你还可以添加次构造函数，根据其他输入构建数据并委托给主构造函数：

```kotlin
data class Point(val x: Int = 0, val y: Int = 0) {
    // Creates a point from a pair of values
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

> 在 JVM 上，如果生成的类需要包含无参构造函数，则必须为属性指定默认值：
>
> ```kotlin
> data class User(val name: String = "", val age: Int = 0)
> ```
>
> 要了解更多信息，请参阅[构造函数与初始化代码块](classes.md#constructors-and-initializer-blocks)。
>
{style="note"}

就像在常规类中一样，你可以添加其他类成员（例如函数或计算属性），并在 `init` 代码块中验证数据：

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

[生成的函数](#generated-functions)仅使用主构造函数中声明的[属性](#properties)。

你还可以在其他文件中为数据类声明[扩展函数](extensions.md#extension-functions)，例如 `fun User.canVote(): Boolean = age >= 18`。

## 生成的函数 {id="generated-functions"}

下表列出了编译器为数据类自动生成的所有成员：

| 成员                                                                                     | 描述                                                                                                                                      |
|------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| [`equals()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/equals.html)      | 如果另一个实例属于相同类型且主构造函数的所有属性均相等，则返回 `true`。`==` 运算符正是基于此函数实现的。 |
| [`hashCode()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/hash-code.html) | 返回根据主构造函数的属性计算出的哈希码，以便其实例可用作 Set 中的元素以及 Map 中的键。   |
| [`toString()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/to-string.html) | 返回包含类名和主构造函数属性的字符串，例如 `User(name=John, age=42)`。                           |
| [`copy()`](#copying)                                                                     | 返回一个新实例，该实例拥有相同的属性，但可以通过实参传入需要修改的属性。                                                 |
| [`componentN()`](destructuring-declarations.md)                                          | 返回给定位置的属性值，从而支持基于位置的[析构声明](#destructuring)。                |

以下是生成函数实际运行的简短示例：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val u1 = User("John", 42)
    val u2 = u1.copy(age = 43)

    // Prints the instance with the toString() function
    println(u1)
    // User(name=John, age=42)

    // Compares instances using equals() and destructures the copy with componentN() functions
    println(u1 == User("John", 42))
    // true
    [val name, val age] = u2
    println("$name is $age")
    // John is 43
}
```
{kotlin-runnable="true"}

> 生成的 `equals()`、`hashCode()` 和 `toString()` 函数会以递归方式处理主构造函数的属性。如果实例相互引用，这些函数可能会无限递归，并因 `StackOverflowError` 导致失败。
>
> 对于图、双向链表或带有父级链接的树等循环数据结构，请将链接保持在数据外部（例如使用标识符），或使用包含自定义实现的常规类以避免无限递归。
>
{style="warning"}

### 属性 {id="properties"}

编译器仅将主构造函数内部定义的属性用于自动生成的函数。若要从生成的实现中排除某个属性，请在类体内部声明它：

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}
```

在下面的示例中，编译器仅使用 `name` 属性来生成 `toString()`、`equals()`、`hashCode()` 和 `copy()` 的实现。它也仅生成一个组件函数 `component1()`。`age` 属性在类体内部声明，因此被排除在外。因此，两个具有相同 `name` 但不同 `age` 值的 `Person` 对象被视为相等，因为 `equals()` 仅对主构造函数中的属性求值：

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

> 建议对数据类主构造函数中的属性优先使用 `val` 而非 `var`。不可变的实例更容易管理，且当它们用于 Set 或用作 Map 中的键时，其 `hashCode()` 能够保持稳定。若要更改某个值，可以使用 [`copy()` 函数](#copying)创建一个新实例。
>
{style="tip"}

#### 私有属性 {id="private-properties"}

主构造函数属性可以是 `private`。编译器仍会在生成的函数中使用它：`toString()` 会打印它，`equals()` 和 `hashCode()` 会将其考虑在内，`copy()` 也接受它作为具名实参。只有对应的 `componentN()` 函数会变为私有：

```kotlin
data class Secret(val id: Int, private val token: String)

fun main() {
    val secret = Secret(1, "abc")

    // The private property is part of the generated toString()
    println(secret)
    // Secret(id=1, token=abc)

    // ... and of the generated equals() and hashCode()
    println(secret == Secret(1, "abc"))
    // true

    // copy() is public and takes the private property by name
    println(secret.copy(token = "xyz"))
    // Secret(id=1, token=xyz)
}
```
{kotlin-runnable="true"}

由于 `component2()` 也是私有的，因此只能在声明该实例的类内部对其进行析构。

生成的 `toString()` 也会包含私有主构造函数属性的值。如果某个属性持有敏感数据，请重写 `toString()` 函数：

```kotlin
data class Credentials(val user: String, private val password: String) {
    override fun toString(): String = "Credentials(user=$user, password=***)"
}
```

#### 属性访问器 {id="property-accessors"}

[属性访问器](properties.md#custom-getters-and-setters)在数据类中的工作方式与常规类相同。默认情况下，`val` 属性会生成 getter，而 `var` 属性会生成 getter 和 setter。在 JVM 上，这意味着 `data class User(val name: String, var age: Int)` 会通过 `getName()`、`getAge()` 和 `setAge()` 向 Java 代码暴露其属性。

无法为主构造函数属性编写自定义访问器，因为 `get()` 和 `set()` 仅允许用于在类体中声明的属性。例如，以下代码无法编译：

```kotlin
data class Temperature(val celsius: Double) {
    // Error: expecting member declaration
    // get() = celsius
}
```

若要根据属性计算某个值，请在类体中声明一个带有自定义 getter 的额外属性：

```kotlin
data class Temperature(val celsius: Double) {
    val fahrenheit: Double
        get() = celsius * 9 / 5 + 32
}

fun main() {
    val temperature = Temperature(100.0)

    println(temperature.fahrenheit)
    // 212.0

    // Prints only the primary constructor property
    println(temperature)
    // Temperature(celsius=100.0)
}
```
{kotlin-runnable="true"}

如果类的调用方需要经过转换的值而不是已存储的值，请保持构造函数属性为 `private`，并暴露带有自定义 getter 的属性。生成的函数仍然会使用存储的属性：

```kotlin
data class Name(private val raw: String) {
    val value: String
        get() = raw.trim()
}

fun main() {
    val name = Name("  Jane  ")

    println(name.value)
    // Jane

    // Prints the stored value with toString()
    println(name)
    // Name(raw=  Jane  )
}
```
{kotlin-runnable="true"}

#### 集合与数组 {id="collections-and-arrays"}

数据类属性可以是任何类型，包括集合：

* 任何元素类型的 `List`、`Set` 和 `Map`，包括其他数据类。
* `Array`（尽管生成的 `equals()` 和 `hashCode()` 函数按引用比较数组）。
* 可空集合类型（例如 `List<String>?`），以及空集合或默认集合（例如 `emptyList()`）。

可以像操作其他任何列表一样操作存储在属性中的列表：

```kotlin
data class Article(val title: String, val tags: List<String>)

fun main() {
    val article = Article("Data classes", listOf("kotlin", "classes"))

    // Prints the list content using toString()
    println(article)
    // Article(title=Data classes, tags=[kotlin, classes])

    println(article.tags.size)
    // 2
    println(article.tags.contains("kotlin"))
    // true
}
```
{kotlin-runnable="true"}

也可以为 `Set` 和 `Map` 属性指定默认值，以便调用方可以省略对应的构造函数实参：

```kotlin
data class Config(
    val name: String,
    val features: Set<String> = emptySet(),
    val options: Map<String, String> = emptyMap()
)

fun main() {
    val config = Config("server", setOf("logging", "logging"), mapOf("port" to "8080"))

    // The set keeps only unique elements
    println(config.features)
    // [logging]
    println(config.options["port"])
    // 8080

    // The default values make both collections optional
    println(Config("client"))
    // Config(name=client, features=[], options={})
}
```
{kotlin-runnable="true"}

数据类还可以包含对象列表，这是描述嵌套数据的常见方式：

```kotlin
data class Track(val title: String, val seconds: Int)
data class Album(val name: String, val tracks: List<Track>)

fun main() {
    val album = Album(
        "Kotlin Hits",
        listOf(Track("Data classes", 210), Track("Sealed classes", 185))
    )

    // Reads a property of a nested instance
    println(album.tracks.first().title)
    // Data classes

    // Uses the list with the standard collection functions
    println(album.tracks.map { it.seconds }.sum())
    // 395

    // toString() prints the nested instances as well
    println(album)
    // Album(name=Kotlin Hits, tracks=[Track(title=Data classes, seconds=210), Track(title=Sealed classes, seconds=185)])
}
```
{kotlin-runnable="true"}

> 建议优先使用只读集合类型（如 `List` 和 `Set`），而不是它们的可变对应物。可变集合在实例创建后可能会发生改变，从而导致其 `hashCode()` 发生变化。一个实例及其[副本](#copying)共享同一个集合对象。
>
{style="tip"}

生成的 `equals()` 和 `hashCode()` 函数使用主构造函数中声明的属性值。`List`、`Set` 和 `Map` 会比较其内容，因此持有相等元素的两个实例是相等的。然而，`Array` 是按引用比较的，因此持有包含相同元素的不同数组的两个实例**不**相等：

```kotlin
data class ListTags(val items: List<String>)
data class ArrayTags(val items: Array<String>)

fun main() {
    // The lists have equal content, so the instances are equal
    println(ListTags(listOf("kotlin", "classes")) == ListTags(listOf("kotlin", "classes")))
    // true

    // The arrays are different objects, so the instances are not equal
    println(ArrayTags(arrayOf("kotlin", "classes")) == ArrayTags(arrayOf("kotlin", "classes")))
    // false
}
```
{kotlin-runnable="true"}

出于这个原因，在数据类中优先选择 `List` 而非 `Array`。如果必须存储数组（例如因为外部 API 返回了一个数组），请自行编写 `equals()`、`hashCode()` 和 `toString()` 并显式比较内容：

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

> IntelliJ IDEA 可以为你生成这些函数。将文本光标置于类内部，转到 **Code** | **Generate**（<shortcut>Cmd + N</shortcut>/<shortcut>Alt + Insert</shortcut>），然后选择 `equals()` and `hashCode()` 或 `toString()`。对于数组属性，IDE 会建议比较内容而不是引用。
>
{style="tip"}

### 相等性 {id="equality"}

在数据类中，`==` 运算符使用生成的 `equals()` 函数来比较内容，而 `===` 则比较引用标识。因此，持有相同值的两个实例是相等的，但它们仍然是两个不同的对象：

```kotlin
data class User(val name: String, var age: Int)

fun main() {
    val user1 = User("Jane", 35)
    val user2 = User("Jane", 35)

    // Compares property values using equals()
    println(user1 == user2)
    // true

    // The instances are different objects
    println(user1 === user2)
    // false

    // Both variables refer to the same object,
    // so the change is visible through both of them
    val sameUser = user1
    sameUser.age = 36
    println(user1.age)
    // 36
}
```
{kotlin-runnable="true"}

要详细了解这两种比较方式，请参阅[相等性](equality.md)。

### 复制 {id="copying"}

通过 `copy()` 函数复制对象，可以在更改某些属性的同时保持其余属性不变。对于 `data class User(val name: String, val age: Int)`，生成的实现等同于以下内容：

```kotlin
fun copy(name: String = this.name, age: Int = this.age) = User(name, age)
```

示例如下：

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

`copy()` 函数创建实例的_浅拷贝_（shallow copy）。换句话说，它不会递归复制组件。因此，原始实例与副本引用的是相同的对象。

例如，如果某个属性持有一个可变列表，则通过原始值所做的更改也会在副本中体现，反之亦然：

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

修改 `duplicate.roles` 列表同样会更改 `original.roles` 列表，因为这两个属性共享同一个列表引用。你也可以显式复制嵌套数据，例如使用 `original.copy(roles = original.roles.toMutableList())`。

若要在泛型代码中更新实例，请声明一个包含所需函数的接口，并在每个数据类中使用 `copy()` 实现它们：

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

编译器为每个数据类单独生成 `copy()`，且该函数并非继承自公共超类型。这意味着不能在类型为无约束[类型形参](generics.md)的值上调用它：

```kotlin
// Error: unresolved reference 'copy'
fun <T> duplicate(value: T): T = value.copy()
```

### 析构 {id="destructuring"}

生成的 `componentN()` 函数使得在[基于位置的析构](destructuring-declarations.md#position-based-destructuring)中使用数据类实例成为可能。这样，你就可以在一行中将实例解包到单独的变量中：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jane = User("Jane", 35)
    [val name, val age] = jane
    println("$name, $age years of age")
    // Jane, 35 years of age

    // Destructuring also works in a loop
    val users = listOf(User("Jane", 35), User("John", 42))
    for ([userName, userAge] in users) {
        println("$userName: $userAge")
    }
    // Jane: 35
    // John: 42
}
```
{kotlin-runnable="true"}

> Kotlin 还支持[基于名称的析构](destructuring-declarations.md#name-based-destructuring)，其中变量按名称而非按位置与属性匹配。
>
{style="tip"}

## 继承 {id="inheritance"}

数据类始终是 `final` 的，因此不能从数据类**继承**：

```kotlin
data class User(val name: String, val age: Int)

// Error: this type is final, so it can't be inherited from
// class Admin(name: String, age: Int) : User(name, age)
```

由于数据类是 `final` 的，因此适用以下限制：

* 数据类不能标记为 `open`、`abstract` 或 `sealed`。
* 数据类不能作为另一个类的超类型，即使是另一个数据类也不行。

这保持了生成的 `equals()`、`hashCode()` 和 `copy()` 函数的一致性。因为子类可能会添加这些函数未包含的属性。

数据类可以拥有超类型，但生成的函数仅使用其自身主构造函数的属性。在生成 `toString()`、`equals()`、`hashCode()`、`copy()` 以及 `componentN()` 函数时，编译器会排除从超类或接口继承的其他属性：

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

    // The inherited id property is not part of toString()
    println(note1)
    // Note(text=Buy milk)

    // Compares only text, so the two notes are equal
    println(note1 == note2)
    // true
}
```
{kotlin-runnable="true"}

若要在比较和打印中包含某个属性，请在数据类的主构造函数中声明它，例如通过重写超类型的属性。

若要在数据类之间共享数据或行为，请声明一个公共超类型，或者将共享数据作为属性放入另一个数据类中：

```kotlin
interface Named {
    val name: String
}

// Both data classes share the name property through the interface
data class User(override val name: String, val age: Int) : Named
data class Company(override val name: String, val employees: Int) : Named
```

因此，虽然任何类都不能继承数据类，但数据类本身可以拥有超类型。它可以：

* 实现任意数量的接口，包括[密封接口](sealed-classes.md)。
* 继承 [`open` 或 `abstract` 类](inheritance.md)。
* 继承[密封类](sealed-classes.md)。

当超类型声明了数据类通常会生成的某些函数时，编译器会根据以下规则分别处理每个函数：

* 在数据类体中显式实现 `equals()`、`hashCode()` 或 `toString()` 函数会替换生成的对应函数。其余函数仍会照常生成。例如，如果你仅编写了 `equals()`，编译器仍会生成 `hashCode()` 和 `toString()`。
* 超类中 `equals()`、`hashCode()` 或 `toString()` 的 `final` 实现也会阻止生成该特定函数，数据类将改用继承的实现。
* 超类中的 `open` 实现不会阻止生成。生成的函数会重写超类的实现。
* 如果超类型拥有 `open` 且返回值类型兼容的 `componentN()` 函数，编译器会为该数据类生成对应的函数，并重写超类型的函数。如果由于签名不兼容或超类型函数为 `final` 而导致编译器无法生成有效的重写，则会报错。

以下示例展示了超类中 `open` 实现与 `final` 实现的区别：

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
    // The generated toString() overrides the open implementation
    println(WithOpenBase(1))
    // WithOpenBase(x=1)

    // The final implementation of the superclass is used, so nothing is generated
    println(WithFinalBase(1))
    // FinalBase
}
```
{kotlin-runnable="true"}

### 密封层次结构 {id="sealed-hierarchies"}

[密封类或接口](sealed-classes.md)描述了一组有限的情况，而数据类是用各自所属的数据声明这些情况的自然方式。因为编译器知道密封超类型的所有子类，所以你可以在 [`when` 表达式](control-flow.md#when-expressions-and-statements)中处理它们而无需 `else` 分支。密封层次结构支持穷举性检查，而 `is` 检查则支持智能转换：

```kotlin
sealed class Result

data class Success(val data: String) : Result()
data class Failure(val code: Int, val message: String) : Result()
object Loading : Result()

// The when expression covers all the subclasses, so no else branch is needed
fun describe(result: Result): String = when (result) {
    // Smart casts give access to the properties of each subclass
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

    // Uses the generated toString() and equals() functions
    println(Failure(404, "Not found"))
    // Failure(code=404, message=Not found)
    println(Success("Hello") == Success("Hello"))
    // true
}
```
{kotlin-runnable="true"}

如果某种情况不持有任何数据，请将其声明为 `object` 而不是数据类，就像上例中的 `Loading` 一样。数据类的主构造函数必须至少有一个形参，因此数据类不能为空。为了在这种情况下获得可读的 `toString()`，请使用[数据对象](object-declarations.md#data-objects)。

密封接口的工作方式相同。数据类可以实现密封接口，这允许类拥有多个超类型。接口不能包含构造函数。密封类或密封接口的直接子类必须在相同的软件包与模块中声明。

> 在比较不同数据类的实例时，即使它们持有相同的值并共享同一个超类型，生成的 `equals()` 函数也会返回 `false`，因为生成的 `equals()` 仅接受完全相同类型的实例。
>
{style="note"}

有关 `when` 的更多示例，请参阅[在 when 表达式中使用密封类](sealed-classes.md#use-sealed-classes-with-when-expression)。

## 嵌套数据类 {id="nested-data-classes"}

你可以在另一个类内部声明数据类。如果嵌套数据类仅供其外部封闭类使用，请将其标记为 `private` 以对代码的其余部分隐藏它。典型的用例是内部缓存的键：

```kotlin
class SearchCache {
    // The data class is only visible inside SearchCache
    private data class Key(val query: String, val page: Int)

    private val results = mutableMapOf<Key, List<String>>()

    fun put(query: String, page: Int, value: List<String>) {
        results[Key(query, page)] = value
    }

    // Looks up cached results using the generated equals() and hashCode()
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

你还可以在另一个数据类内部声明数据类。嵌套数据类也可以是 `private`：

```kotlin
data class Request(val url: String) {
    // Only Request works with this type
    private data class CacheKey(val url: String, val etag: String)

    fun cacheKeyFor(etag: String): String = CacheKey(url, etag).toString()
}

fun main() {
    println(Request("https://kotlinlang.org").cacheKeyFor("v1"))
    // CacheKey(url=https://kotlinlang.org, etag=v1)
}
```
{kotlin-runnable="true"}

这种[嵌套类](nested-classes.md)无法隐式访问外部类的成员。数据类也不能标记为 `inner`，因此它永远不能持有对外部类实例的引用。

## `Pair` 与 `Triple` 数据类 {id="pair-and-triple-data-classes"}

标准库提供了两个现成的数据类，用于在不声明新类的情况下组合多个值：持有两个值的 [`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/) 以及持有三个值的 [`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/)。与其他数据类一样，它们提供了 `toString()`、`equals()`、`hashCode()` 和 `copy()` 函数，并支持析构：

```kotlin
fun main() {
    val pair = Pair("Jane", 35)
    // The .to() infix function also creates a Pair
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

缺点是 `Pair` 和 `Triple` 仅描述了它们持有**多少个**值，而没有描述这些值代表**什么**含义。它们的属性分别命名为 `first`、`second` 和 `third`，因此阅读代码的人必须根据上下文推测其含义：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val pair: Pair<String, Int> = Pair("Jane", 35)
    val user = User("Jane", 35)

    // What do first and second stand for?
    println("${pair.first} is ${pair.second} years old")
    // Jane is 35 years old

    // The property names describe the data
    println("${user.name} is ${user.age} years old")
    // Jane is 35 years old
}
```
{kotlin-runnable="true"}

建议将 `Pair` 和 `Triple` 用于生命周期较短且其含义在周围代码中显而易见的值，例如从一个简短的局部函数返回两个值，或使用 `to` 为 Map 创建键值对。在大多数情况下，应优先选择具名数据类。

## 下一步？ {id="what-s-next"}

* 在[析构声明](destructuring-declarations.md)中了解如何将实例解包到变量中。
* 在[类](classes.md)中详细了解如何声明类、构造函数和成员。
* 在[密封类与接口](sealed-classes.md)中了解如何将数据类用作受限层次结构的情况。
* 在[相等性](equality.md)中了解比较内容与比较引用标识之间的区别。
* 在[内联值类](inline-classes.md)中了解在不创建对象的情况下包装单个值的类型。
* 在 [Kotlin 语言规范](https://kotlinlang.org/spec/declarations.html#data-class-declaration)中阅读有关生成函数签名的更多信息。