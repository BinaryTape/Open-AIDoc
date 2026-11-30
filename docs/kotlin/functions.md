[//]: # (title: 函数)

在 Kotlin 中声明函数：
* 使用 `fun` 关键字。
* 在圆括号 `()` 中指定形参。
* 必要时包含[返回值类型](#return-types)。

例如：

```kotlin
//sampleStart
// 'double' 是函数名称
// 'x' 是 Int 类型的形参
// 预期的返回值也是 Int 类型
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

## 函数用法 {id="function-usage"}

调用函数采用标准方式：

```kotlin
val result = double(2)
```

要调用[成员函数](classes.md)或[扩展函数](extensions.md#extension-functions)，请使用点号 `.`：

```kotlin
// 创建 Stream 类的实例并调用 read()
Stream().read()
```

### 形参 {id="parameters"}

使用 Pascal 表示法声明函数形参：`name: Type`。
形参之间必须使用逗号分隔，并显式为每个形参指定类型：

```kotlin
fun powerOf(number: Int, exponent: Int): Int { /*...*/ }
```

向函数传递对象时，编译器会传递该对象引用的副本。
复制的引用指向同一个对象，因此函数可以修改该对象的可变状态。

函数形参在函数体内是只读的（隐式声明为 `val`），因此无法对其重新赋值：

```kotlin
class Counter(var value: Int)

fun reset(counter: Counter) {
    counter.value = 0    // 允许：修改了该对象
    counter = Counter(0) // 错误：无法对 'val' 重新赋值
}
```

声明函数形参时，可以使用[尾随逗号](coding-conventions.md#trailing-commas)：

```kotlin
fun powerOf(
    number: Int,
    exponent: Int, // 尾随逗号
) { /*...*/ }
```

尾随逗号有助于重构操作和代码维护：
你可以在声明中移动形参，而无需担心哪一个是最后一个。

> Kotlin 函数可以接收其他函数作为形参——并且也可以作为实参传递。
> 详细了解，请参阅 [](lambdas.md)。
> 
{style="note"}

### 带有默认值的形参 {id="parameters-with-default-values"}

你可以通过为函数形参指定默认值来使其变为可选。
当调用函数时未提供对应于该形参的实参，Kotlin 会使用默认值。带有默认值的形参也称为*可选形参*。

可选形参减少了对多次重载的需求，因为你不必仅仅为了允许跳过具有合理默认值的形参而声明函数的不同版本。

通过在形参声明后附加 `=` 来设置默认值：

```kotlin
fun read(
    b: ByteArray,
    // 'off' 的默认值为 0
    off: Int = 0,
    // 'len' 的默认值通过
    // 'b' 数组的大小计算得出
    len: Int = b.size,
) { /*...*/ }
```

如果在**没有**默认值的形参之前声明了**带有**默认值的形参，
则只能通过[具名实参](#named-arguments)来使用默认值：

```kotlin
fun greeting(
    userId: Int = 0,
    message: String,
) { /*...*/ }

fun main() {
    // 使用 0 作为 'userId' 的默认值
    greeting(message = "Hello!")

    // 错误：未为形参 'message' 传递值
    greeting("Hello!")
}
```
{kotlin-runnable="true" validate="false" id="default-before-ordinary"}

[尾随 Lambda](lambdas.md#passing-trailing-lambdas) 是该规则的一个例外，
因为最后一个形参必须对应所传递的函数：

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

// 使用 'userId' 的默认值
greeting() { 
    println("Hello!") 
}
// 0
// Hello!
//sampleEnd
}
```
{kotlin-runnable="true" id="default-before-trailing-lambda"}

[重写方法](inheritance.md#overriding-methods)始终使用基方法的默认形参值。
重写带有默认形参值的方法时，必须从签名中省略默认形参值：

```kotlin
open class Shape {
    open fun draw(width: Int = 10, height: Int = 5) { /*...*/ }
}

class Rectangle : Shape() {
    // 此处不允许指定默认值
    // 但该函数默认也会为 'width' 使用 10、
    // 为 'height' 使用 5。
    override fun draw(width: Int, height: Int) { /*...*/ }
}
```

#### 非常量表达式作为默认值 {id="non-constant-expressions-as-default-values"}

你可以为形参指定非常量的默认值。
例如，默认值可以是函数调用的结果，也可以是使用其他实参的值进行计算得出的结果，
就像此示例中的 `len` 形参一样：

```kotlin
fun read(
    b: ByteArray,
    off: Int = 0,
    len: Int = b.size,
) { /*...*/ }
```

引用其他形参值的形参必须在顺序上声明在后。
在此示例中，`len` 必须声明在 `b` 之后。

通常，你可以将任意表达式指定为形参的默认值。
但是，默认值仅在调用函数时**没有传递**对应的形参且需要赋予默认值时才会被求值。
例如，仅在调用此函数时未传入 `print` 形参时，它才会打印一行输出：

```kotlin
fun main() {
//sampleStart
    fun read(
        b: Int,
        print: Unit? = println("No argument passed for 'print'")
    ) { println(b) }
    
    // 打印 "No argument passed for 'print'"，然后打印 "1"
    read(1)
    // 仅打印 "1"
    read(1, null)
//sampleEnd
}
```
{kotlin-runnable="true" id="non-constant-default"}

如果函数声明中的最后一个形参具有函数类型，
则可以将对应的 [Lambda](lambdas.md#lambda-expression-syntax) 实参作为具名实参传递，或者放在[圆括号外部](lambdas.md#passing-trailing-lambdas)传递：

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
    
    // 为 'level' 传递 1，并为 'code' 使用默认值 1
    log(1) { println("Connection established") }
    
    // 使用全部两个默认值，'level' 为 0，'code' 为 1
    log(action = { println("Connection established") })
    
    // 等同于上一次调用，使用全部两个默认值
    log { println("Connection established") }
    //sampleEnd
}
```
{kotlin-runnable="true" id="lambda-outside-parentheses"}

### 具名实参 {id="named-arguments"}

在调用函数时，可以指定一个或多个实参的名称。
当函数调用包含多个实参时，这会非常有用。
在这些情况下，很难将值与实参对应起来，尤其是当值为 `null` 或布尔值时。

在函数调用中使用具名实参时，可以按任意顺序列出它们。

以 `reformat()` 函数为例，它具有 4 个带有默认值的形参：

```kotlin
fun reformat(
    str: String,
    normalizeCase: Boolean = true,
    upperCaseFirstLetter: Boolean = true,
    divideByCamelHumps: Boolean = false,
    wordSeparator: Char = ' ',
) { /*...*/ }
```

调用此函数时，可以为部分实参命名：

```kotlin
reformat(
    "String!",
    normalizeCase = false,
    upperCaseFirstLetter = false,
    divideByCamelHumps = true,
    '_'
)
```

你可以跳过所有带有默认值的实参：

```kotlin
reformat("This is a long String!")
```

你也可以跳过*部分*带有默认值的实参，而不是全部省略。
但是，在跳过第一个实参之后，必须对所有后续实参进行命名：

```kotlin
reformat(
    "This is a short String!",
    upperCaseFirstLetter = false,
    wordSeparator = '_'
)
```

你可以通过命名对应的实参来传递[可变实参数量](#variable-number-of-arguments-varargs)（`vararg`）。
在此示例中，它是一个数组：

```kotlin
fun mergeStrings(vararg strings: String) { /*...*/ }

mergeStrings(strings = arrayOf("a", "b", "c"))
```

<!-- Rationale for named arguments interaction with varargs is here https://youtrack.jetbrains.com/issue/KT-52505#focus=Comments-27-6147916.0-0 -->

> 在 JVM 上调用 Java 函数时不能使用具名实参语法，因为 Java 字节码并不总是保留函数形参的名称。
>
{style="note"}

### 返回值类型 {id="return-types"}

声明具有代码块主体的函数（通过将指令放入花括号 `{}` 中）时，必须始终显式指定返回值类型。唯一的例外是当函数返回 `Unit` 时，[在这种情况下指定返回值类型是可选的](#unit-returning-functions)。

Kotlin 不会为具有代码块主体的函数推断返回值类型。这些函数的控制流可能非常复杂，这会使返回值类型对读者甚至对编译器来说都不够清晰。然而，如果未指定返回值类型，Kotlin 可以为[单表达式函数](#single-expression-functions)推断返回值类型。

Kotlin 函数返回单个值，但该值可以包含多个数据项。有关表示这些值的方法，请参阅[返回多个值](#return-multiple-values)。

#### 返回多个值 {id="return-multiple-values"}

当需要返回多个含义不同的相关值时，请声明一个[数据类](data-classes.md)，即使仅在单个函数中使用它也是如此：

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

当需要返回多个含义不同的值时，数据类非常有效。如果返回的值属于同一类型，并且希望将它们作为一个组进行处理，请考虑改为返回集合：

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

如果需要返回固定数量的值，也可以使用标准库中的 [`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/) 或 [`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/) 数据类。然而，它们的属性具有通用的名称，例如 `first`、`second` 和 `third`，这可能会导致结果难以理解。

例如，尽管 `calculateOrderTotals()` 函数返回 `Pair`，但并不清楚每个 `Double` 代表什么：

```kotlin
fun calculateOrderTotals(prices: List<Double>): Pair<Double, Double> {
    val subtotal = prices.sum()
    val tax = subtotal * 0.2
    return Pair(subtotal, tax)
}

fun main() {
    val totals = calculateOrderTotals(listOf(12.50, 8.00, 4.50))

    // 'first' 代表什么？
    println(totals.first)
    // 25.0
  
    // 'second' 代表什么？
    println(totals.second)
    // 5.0
}
```
{kotlin-runnable="true" id="return-multiple-values-pair"}

对于具有明确含义的结果，推荐使用带有描述性属性名称的数据类，如 [`OrderSummary` 数据类示例](#return-multiple-values)中所示。

### 单表达式函数 {id="single-expression-functions"}

当函数体由单个表达式组成时，可以省略花括号并在 `=` 符号后指定函数体：

```kotlin
fun double(x: Int): Int = x * 2
```

大多数情况下，无需显式声明[返回值类型](#return-types)：

```kotlin
// 编译器推断该函数返回 Int
fun double(x: Int) = x * 2
```

编译器在从单表达式推断返回值类型时有时可能会遇到问题。
在这些情况下，应显式添加返回值类型。
例如，递归或互相递归（相互调用）的函数，以及带有无类型表达式的函数（如 `fun empty() = null`），始终需要返回值类型。

在使用推断的返回值类型时，请务必检查实际结果，因为编译器推断出的类型可能不如预期实用。
在上面的示例中，如果希望 `double()` 函数返回 `Number` 而不是 `Int`，则必须显式声明。

如果要在表达式体中使用 `return` 语句，则必须显式指定返回值类型：

```kotlin
fun getDisplayNameOrDefault(userId: String?): String =
    getDisplayName(userId ?: return "default")
```

### 返回 Unit 的函数 {id="unit-returning-functions"}

如果函数具有代码块主体且没有显式返回值类型，则编译器会将其返回值类型推断为 `Unit`。

`Unit` 是一种仅有一个值的类型，该值也称为 `Unit`。该值是一个[对象](object-declarations.md)，因此仅存在一个 `Unit` 实例。
与其他编程语言中的 `void` 不同，`Unit` 是一个真正的类型，如果代码需要，你可以使用它的值。
这样一来，产生结果的函数与仅执行操作的函数符合相同的类型模型：它们都返回值，并且都可以用函数类型表示或与泛型 API 一起使用。

你不需要在函数声明中指定 `Unit`，也不需要显式返回其值。但是，当 `Unit` 是函数类型的一部分（例如 `() -> Unit`）时，必须指定它。例如，让我们在不显式返回 `Unit` 的情况下声明 `printHello()` 函数：

```kotlin
// 函数类型形参（'action'）的声明
// 仍然需要显式的返回值类型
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

这等同于以下更为详尽的声明，显式指定了返回值类型和值：

```kotlin
//sampleStart
// `() -> Unit` 函数类型中需要 `Unit`，
// 但在 `printHello()` 中将 `: Unit` 声明为返回值类型是可选的
fun printHello(name: String?, action: () -> Unit): Unit {
    if (name != null)
        println("Hello $name")
    else
        println("Hi there!")

    action()
    // 显式返回 `Unit` 值是可选的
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

### 可变实参数量（vararg） {id="variable-number-of-arguments-varargs"}

要向函数传递可变数量的实参，可以使用 `vararg` 修饰符标记其形参之一（通常是最后一个）。
在函数内部，可以将类型为 `T` 的 `vararg` 形参当作 `T` 的数组使用：

```kotlin
fun <T> asList(vararg ts: T): List<T> {
    val result = ArrayList<T>()
    for (t in ts) // ts 是一个 Array
        result.add(t)
    return result
}
```

随后便可以向函数传递可变数量的实参：

```kotlin
fun <T> asList(vararg ts: T): List<T> {
    val result = ArrayList<T>()
    for (t in ts) // ts 是一个 Array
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

只有一个形参可以被标记为 `vararg`。
如果将 `vararg` 形参声明在形参列表除末尾之外的其他位置，则必须使用具名实参为后面的形参传递值。
如果形参具有函数类型，也可以通过将 Lambda 放在圆括号外部来传递其值。

调用 `vararg` 函数时，可以逐个传递实参，例如 `asList(1, 2, 3)`。
如果已经有一个数组并希望将其内容作为 `vararg` 形参或其一部分传递给函数，请使用[扩展运算符](arrays.md#pass-variable-number-of-arguments-to-a-function)，在数组名称前加上 `*`：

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

    // 该函数接收数组 [-1, 0, 1, 2, 3, 4]
    list = asList(-1, 0, *a, 4)

    println(list)
    // [-1, 0, 1, 2, 3, 4]
    //sampleEnd
}
```
{kotlin-runnable="true" validate="false" id="varargs-aslist-with-array"}

如果要将[基本类型数组](arrays.md#primitive-type-arrays)作为 `vararg` 传递，需要使用 [`.toTypedArray()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-typed-array.html) 函数将其转换为普通（类型化）数组：

```kotlin
// 'a' 是 IntArray，属于基本类型数组
val a = intArrayOf(1, 2, 3)
val list = asList(-1, 0, *a.toTypedArray(), 4)
```

### 中缀表示法 {id="infix-notation"}

通过使用 `infix` 关键字，可以声明无需圆括号或点号即可调用的函数。
这有助于提高代码中简单函数调用的可读性。

```kotlin
infix fun Int.shl(x: Int): Int { /*...*/ }

// 使用普通表示法调用函数 
1.shl(2)

// 使用中缀表示法调用函数
1 shl 2
```

中缀函数必须满足以下要求：

* 它们必须是类的成员函数或[扩展函数](extensions.md)。
* 它们必须具有单个形参。
* 形参不能[接受可变实参数量](#variable-number-of-arguments-varargs)（`vararg`），且不能有[默认值](#parameters-with-default-values)。

> 中缀函数调用的优先级低于算术运算符、类型转换和 `rangeTo` 运算符。
> 以下表达式是等价的：
> * `1 shl 2 + 3` 等价于 `1 shl (2 + 3)`
> * `0 until n * 2` 等价于 `0 until (n * 2)`
> * `xs union ys as Set<*>` 等价于 `xs union (ys as Set<*>)`
>
> 另一方面，中缀函数调用的优先级高于布尔运算符 `&&` 和 `||`、`is` 与 `in` 检查以及某些其他运算符。这些表达式也是等价的：
> * `a && b xor c` 等价于 `a && (b xor c)`
> * `a xor b in c` 等价于 `(a xor b) in c`
>
{style="note"}

请注意，中缀函数始终要求同时指定接收者和形参。
当使用中缀表示法在当前接收者上调用方法时，请显式使用 `this`。
这样可以确保解析时不会产生歧义。

```kotlin
class MyStringCollection {
    val items = mutableListOf<String>()

    infix fun add(s: String) {
        println("Adding: $s")
        items += s
    }

    fun build() {
        add("first")      // 正确：普通函数调用
        this add "second" // 正确：带有显式接收者的中缀调用
        // add "third"    // 编译器错误：需要显式接收者
    }

    fun printAll() = println("Items = $items")
}

fun main() {
    val myStrings = MyStringCollection()
    // 向列表中添加 "first" 与 "second"
    myStrings.build()
      
    myStrings.printAll()
    // Adding: first
    // Adding: second
    // Items = [first, second]
}
```
{kotlin-runnable="true" id="infix-notation-example"}

## 函数作用域 {id="function-scope"}

可以在文件的顶层声明 Kotlin 函数，这意味着无需创建类来容纳函数。
函数也可以在局部声明为*成员函数*或*扩展函数*。

### 局部函数 {id="local-functions"}

Kotlin 支持局部函数，即在其他函数内部声明的函数。
例如，以下代码实现了针对给定图的深度优先搜索算法。
外部 `dfs()` 函数内部的局部 `dfs()` 函数用于隐藏实现并处理递归调用：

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

局部函数可以访问外部函数的局部变量（闭包）。
在上述示例中，`visited` 函数形参可以作为局部变量：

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

### 成员函数 {id="member-functions"}

成员函数是在类或对象内部定义的函数：

```kotlin
class Sample {
    fun foo() { print("Foo") }
}
```

调用成员函数时，请写出实例或对象的名称，然后添加 `.` 并写出函数名称：

```kotlin
// 创建 Stream 类的实例并调用 read()
Stream().read()
```

有关类和重写成员的详细信息，请参阅[类](classes.md)和[继承](classes.md#inheritance)。

## 泛型函数 {id="generic-functions"}

可以通过在函数名称前使用尖括号 `<>` 为函数指定泛型形参：

```kotlin
fun <T> singletonList(item: T): List<T> { /*...*/ }
```

有关泛型函数的详细信息，请参阅[泛型](generics.md)。

## 尾递归函数 {id="tail-recursive-functions"}

Kotlin 支持一种称为[尾递归](https://en.wikipedia.org/wiki/Tail_call)的函数式编程风格。
对于通常使用循环的某些算法，可以使用递归函数替代，而不会带来堆栈溢出的风险。
当函数使用 `tailrec` 修饰符标记并满足所需的形式条件时，编译器会优化掉递归，留下一个快速且高效的基于循环的版本：

```kotlin
import kotlin.math.cos
import kotlin.math.abs

// 任意“足够好”的精度
val eps = 1E-10

tailrec fun findFixPoint(x: Double = 1.0): Double =
    if (abs(x - cos(x)) < eps) x else findFixPoint(cos(x))
```

该代码计算余弦的不动点（一个数学常数）。
该函数从 `1.0` 开始重复调用 `cos()`，直到结果不再改变，对于指定的 `eps` 精度，生成的结果为 `0.7390851332151611`。
该代码等同于这种更传统的风格：

```kotlin
import kotlin.math.cos
import kotlin.math.abs

// 任意“足够好”的精度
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

仅当函数将自身作为其最终操作进行调用时，才能对该函数应用 `tailrec` 修饰符。
如果在递归调用之后还有更多代码、在 [`try`/`catch`/`finally` 代码块](exceptions.md#handle-exceptions-using-try-catch-blocks)内部，或者当函数为 [open](inheritance.md) 时，不能使用尾递归。

**另请参阅**：
* [内联函数](inline-functions.md)
* [扩展函数](extensions.md)
* [高阶函数与 Lambda](lambdas.md)