[//]: # (title: 内联值类)

有时，将一个值包装在类中以创建更具领域专一性的类型是很有用的。然而，由于额外的堆分配，这会引入运行时开销。此外，如果被包装的类型是原生类型（基本类型），性能受到的影响尤为显著，因为原生类型通常经过运行时的深度优化，而它们的包装器则不会得到任何特殊对待。

为了解决此类问题，Kotlin 引入了一种特殊的类，称为*内联类 (inline class)*。内联类是[基于值的类 (value-based classes)](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md) 的子集。它们没有标识（identity），并且只能持有值。

要声明一个内联类，请在类名之前使用 `value` 修饰符：

```kotlin
value class Password(private val s: String)
```

要为 JVM 后端声明内联类，请在类声明之前将 `value` 修饰符与 `@JvmInline` 注解一起使用：

```kotlin
// 针对 JVM 后端
@JvmInline
value class Password(private val s: String)
```

内联类必须在主构造函数中初始化单一属性。在运行时，内联类的实例将使用该单一属性来表示（有关运行时表示形式的详细信息，请参阅[下文](#representation)）：

```kotlin
// 并未实际发生 'Password' 类的实例化
// 在运行时，'securePassword' 仅包含 'String'
val securePassword = Password("Don't try this in production") 
```

这是内联类的主要特性，也是*内联 (inline)* 这个名称的由来：类的数据被*内联*到其使用处（类似于[内联函数](inline-functions.md)的内容被内联到调用站点的方式）。

## 成员 {id="members"}

内联类支持常规类的某些功能。特别是，它们允许声明属性和函数、包含 `init` 代码块以及[次构造函数](classes.md#secondary-constructors)：

```kotlin
@JvmInline
value class Person(private val fullName: String) {
    init {
        require(fullName.isNotEmpty()) {
            "Full name shouldn't be empty"
        }
    }

    constructor(firstName: String, lastName: String) : this("$firstName $lastName") {
        require(lastName.isNotBlank()) {
            "Last name shouldn't be empty"
        }
    }

    val length: Int
        get() = fullName.length

    fun greet() {
        println("Hello, $fullName")
    }
}

fun main() {
    val name1 = Person("Kotlin", "Mascot")
    val name2 = Person("Kodee")
    name1.greet() // `greet()` 函数作为 static 方法调用
    println(name2.length) // 属性 getter 作为 static 方法调用
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.9"}

内联类的属性不能具有[支持字段](properties.md#backing-fields)。它们只能具有简单的计算属性（不能有 `lateinit`/委托属性）。

## 继承 {id="inheritance"}

内联类允许继承自接口：

```kotlin
interface Printable {
    fun prettyPrint(): String
}

@JvmInline
value class Name(val s: String) : Printable {
    override fun prettyPrint(): String = "Let's $s!"
}

fun main() {
    val name = Name("Kotlin")
    println(name.prettyPrint()) // 仍作为 static 方法调用
}
```

禁止内联类参与类层次结构。这意味着内联类不能继承其他类，且始终为 `final`。

## 表示形式 {id="representation"}

在生成的代码中，Kotlin 编译器为每个内联类保留一个*包装器*。内联类实例在运行时既可以表示为包装器，也可以表示为底层类型。这类似于 `Int` 既可以[表示](numbers.md#boxing-and-caching-numbers-on-the-jvm)为原生类型 `int`，也可以表示为包装器 `Integer`。

Kotlin 编译器会优先使用底层类型而不是包装器，以生成性能最高且最优化的代码。然而，有时必须保留包装器。根据经验法则，只要内联类被用作另一种类型，它们就会被装箱。

```kotlin
interface I

@JvmInline
value class Foo(val i: Int) : I

fun asInline(f: Foo) {}
fun <T> asGeneric(x: T) {}
fun asInterface(i: I) {}
fun asNullable(i: Foo?) {}

fun <T> id(x: T): T = x

fun main() {
    val f = Foo(42) 
    
    asInline(f)    // 未装箱：用作 Foo 本身
    asGeneric(f)   // 装箱：用作泛型类型 T
    asInterface(f) // 装箱：用作类型 I
    asNullable(f)  // 装箱：用作 Foo?，这与 Foo 不同
    
    // 下面，'f' 首先被装箱（传递给 'id' 时），然后被拆箱（从 'id' 返回时）
    // 最终，'c' 包含未装箱的表示形式（即 '42'），与 'f' 相同
    val c = id(f)  
}
```

由于内联类既可以表示为底层值，也可以表示为包装器，因此[引用相等性](equality.md#referential-equality)对它们来说没有意义，因而被禁止。

内联类还可以将泛型类型形参作为底层类型。在这种情况下，编译器会将其映射为 `Any?`，或者通常映射为该类型形参的上界。

```kotlin
@JvmInline
value class UserId<T>(val value: T)

fun compute(s: UserId<String>) {} // 编译器生成 fun compute-<hashcode>(s: Any?)
```

### 名字修饰 {id="mangling"}

由于内联类会被编译为其底层类型，这可能会导致各种难以察觉的错误，例如意外的平台签名冲突：

```kotlin
@JvmInline
value class UInt(val x: Int)

// 在 JVM 上表示为 'public final void compute(int x)'
fun compute(x: Int) { }

// 在 JVM 上同样表示为 'public final void compute(int x)'！
fun compute(x: UInt) { }
```

为了缓解此类问题，使用内联类的函数会被*重整（mangle，即名字修饰）*，即在函数名称中添加一些稳定的哈希码。因此，`fun compute(x: UInt)` 将表示为 `public final void compute-<hashcode>(int x)`，从而解决了冲突问题。

### 从 Java 代码中调用 {id="calling-from-java-code"}

你可以从 Java 代码中调用接受内联类的函数。为此，你应该手动禁用名字修饰：在函数声明前添加 `@JvmName` 注解：

```kotlin
@JvmInline
value class UInt(val x: Int)

fun compute(x: Int) { }

@JvmName("computeUInt")
fun compute(x: UInt) { }
```

默认情况下，Kotlin 使用**未装箱的表示形式**编译内联类，这使得它们难以从 Java 中访问。要了解如何将内联类编译为可从 Java 访问的**装箱表示形式**，请参阅[从 Java 中调用 Kotlin](java-to-kotlin-interop.md#inline-value-classes) 指南。

## 内联类与类型别名 {id="inline-classes-vs-type-aliases"}

乍一看，内联类与[类型别名](type-aliases.md)非常相似。确实，两者似乎都引入了一个新类型，并且在运行时都会表示为底层类型。

然而，关键的区别在于类型别名与其底层类型（以及具有相同底层类型的其他类型别名）是*赋值兼容的*，而内联类则不是。

换言之，内联类引入了一个真正*全新*的类型，而类型别名仅为现有类型引入了一个替代名称（别名）：

```kotlin
typealias NameTypeAlias = String

@JvmInline
value class NameInlineClass(val s: String)

fun acceptString(s: String) {}
fun acceptNameTypeAlias(n: NameTypeAlias) {}
fun acceptNameInlineClass(p: NameInlineClass) {}

fun main() {
    val nameAlias: NameTypeAlias = ""
    val nameInlineClass: NameInlineClass = NameInlineClass("")
    val string: String = ""

    acceptString(nameAlias) // 正确：传递别名而不是底层类型
    acceptString(nameInlineClass) // 错误：无法传递内联类来替代底层类型

    // 反之亦然：
    acceptNameTypeAlias(string) // 正确：传递底层类型而不是别名
    acceptNameInlineClass(string) // 错误：无法传递底层类型来替代内联类
}
```

## 内联类与委托 {id="inline-classes-and-delegation"}

允许通过委托给内联类的内联值来实现接口：

```kotlin
interface MyInterface {
    fun bar()
    fun foo() = "foo"
}

@JvmInline
value class MyInterfaceWrapper(val myInterface: MyInterface) : MyInterface by myInterface

fun main() {
    val my = MyInterfaceWrapper(object : MyInterface {
        override fun bar() {
            // 函数体
        }
    })
    println(my.foo()) // 输出 "foo"
}
```