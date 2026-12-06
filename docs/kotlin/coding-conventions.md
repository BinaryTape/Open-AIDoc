[//]: # (title: 编码规范)

对于任何编程语言来说，为人熟知且易于遵循的编码规范都至关重要。
本文为使用 Kotlin 的项目提供代码样式与代码组织的指导准则。

## 在 IDE 中配置样式 {id="configure-style-in-ide"}

Kotlin 最常用的两款 IDE——[IntelliJ IDEA](https://www.jetbrains.com/idea/) 和 [Android Studio](https://developer.android.com/studio/)——为代码样式设置提供了强大的支持。你可以对其进行配置，使其按照指定的代码样式自动格式化你的代码。
 
### 应用样式指南 {id="apply-the-style-guide"}

1. 转到 **Settings/Preferences | Editor | Code Style | Kotlin**。
2. 点击 **Set from...**。
3. 选择 **Kotlin style guide**。

### 验证代码是否遵循样式指南 {id="verify-that-your-code-follows-the-style-guide"}

1. 转到 **Settings/Preferences | Editor | Inspections | General**。
2. 开启 **Incorrect formatting** 检查。
用于验证样式指南中所述其他问题（例如命名约定）的其他检查默认均已启用。

<!-- Replace with an external link when the guide is moved -->

要了解更多信息，请参阅[使用 IntelliJ IDEA 迁移到 Kotlin 代码样式](code-style-migration-guide.md)指南。

## 源代码组织 {id="source-code-organization"}

### 目录结构 {id="directory-structure"}

在纯 Kotlin 项目中，推荐的目录结构应遵循包结构，并省略通用的根包。例如，如果项目中的所有代码都位于 `org.example.kotlin` 包及其子包中，则包声明为 `org.example.kotlin` 的文件应直接放置在源代码根目录下，而 `org.example.kotlin.network.socket` 中的文件应位于源代码根目录的 `network/socket` 子目录中。

>在 JVM 平台上：在 Kotlin 与 Java 混合使用的项目中，Kotlin 源文件应与 Java 源文件存放在同一源代码根目录下，并遵循相同的目录结构：每个文件都应存储在与其 package 语句相对应的目录中。
>
{style="note"}

### 源文件命名 {id="source-file-names"}

如果一个 Kotlin 文件仅包含单个类或接口（可能附带相关的顶级声明），其文件名应与该类名保持一致，并附带 `.kt` 扩展名。该规则适用于所有类型的类与接口。
如果一个文件包含多个类，或者仅包含顶级声明，请选择一个能够描述该文件所含内容的名称，并相应地为文件命名。
使用[大骆驼拼写法 (upper camel case)](https://en.wikipedia.org/wiki/Camel_case)，即每个单词的首字母都大写。
例如，`ProcessDeclarations.kt`。

文件名应描述文件中代码的作用。因此，应避免在文件名中使用无意义的词汇（如 `Util`）。

#### 多平台项目 {id="multiplatform-projects"}

在多平台项目中，平台特定源集中包含顶级声明的文件应具有与该源集名称关联的后缀。例如：

* **jvm**Main/kotlin/Platform.**jvm**.kt
* **android**Main/kotlin/Platform.**android**.kt
* **ios**Main/kotlin/Platform.**ios**.kt

对于公共源集，包含顶级声明的文件则不应带有后缀。例如 `commonMain/kotlin/Platform.kt`。

##### 技术细节 {initial-collapse-state="collapsed" collapsible="true" id="technical-details"}

我们建议在多平台项目中遵循这种文件命名方案，这是由于 JVM 的限制所致：JVM 不允许顶级成员（函数、属性）存在。

为了解决这个问题，Kotlin JVM 编译器会创建包含顶级成员声明的包装类（即所谓的“文件外观/file facades”）。文件外观具有根据文件名生成的内部名称。

反过来，JVM 不允许多个类具有相同的完全限定名称 (FQN)。这可能导致 Kotlin 项目无法编译到 JVM：

```none
root
|- commonMain/kotlin/myPackage/Platform.kt // 包含 'fun count() { }'
|- jvmMain/kotlin/myPackage/Platform.kt // 包含 'fun multiply() { }'
```

在此示例中，两个 `Platform.kt` 文件位于同一个包中，因此 Kotlin JVM 编译器会生成两个文件外观，二者的 FQN 均为 `myPackage.PlatformKt`。这会导致“Duplicate JVM classes”错误。

避免该错误最简单的方法是按照上述指导准则重命名其中一个文件。这种命名方案有助于在保留代码可读性的同时避免命名冲突。

> 在以下两种场景中，这些建议可能显得有些冗余，但我们仍然建议遵循它们：
> 
> * 非 JVM 平台不存在文件外观重复的问题。然而，这种命名方案有助于保持文件命名的一致性。
> * 在 JVM 平台上，如果源文件中没有顶级声明，就不会生成文件外观，也就不会遇到命名冲突。
> 
>   但是，这种命名方案可以防止未来因简单的重构或添加顶级函数而引发相同的“Duplicate JVM classes”错误。
> 
{style="tip"}

### 源文件组织 {id="source-file-organization"}

只要同一 Kotlin 源文件中的多个声明（类、顶级函数或属性）在语义上紧密相关，且文件大小保持在合理范围内（不超过几百行），我们鼓励将它们放置在同一个文件中。

特别是，当为某个类定义对该类的所有调用方都有意义的扩展函数时，应将它们与该类本身放在同一个文件中。当定义的扩展函数仅对特定调用方有意义时，应将它们放在该调用方的代码旁边。避免仅仅为了存放某个类的所有扩展而专门创建文件。

### 类布局 {id="class-layout"}

类的内容应按以下顺序排列：

1. 属性声明与初始化块
2. 次构造函数
3. 方法声明
4. 伴生对象

请勿按字母顺序或可见性对方法声明进行排序，也不要将普通方法与扩展方法分开。相反，应将相关内容放在一起，以便从上到下阅读类代码的人能够理解正在发生的逻辑。选择一种顺序（自顶向下或自底向上）并保持一致。

将嵌套类放在使用这些类的代码旁边。如果这些类预期在外部使用且在类内部没有被引用，请将它们放在最后，置于伴生对象之后。

### 接口实现布局 {id="interface-implementation-layout"}

在实现接口时，保持实现成员的顺序与接口成员的顺序一致（如有必要，可以在其中穿插用于实现的私有方法）。

### 重载布局 {id="overload-layout"}

在类中，始终将重载放在一起。

## 命名规则 {id="naming-rules"}

Kotlin 中的包和类命名规则非常简单：

* 包名始终为全小写且不使用下划线 (`org.example.project`)。通常不鼓励使用多单词名称，但如果确实需要使用多个单词，可以直接拼接或使用骆驼拼写法 (`org.example.myProject`)。

* 类和对象的名称使用大骆驼拼写法：

```kotlin
open class DeclarationProcessor { /*...*/ }

object EmptyDeclarationProcessor : DeclarationProcessor() { /*...*/ }
```

### 函数名称 {id="function-names"}
 
函数、属性和局部变量的名称以小写字母开头，使用不含下划线的骆驼拼写法：

```kotlin
fun processDeclarations() { /*...*/ }
var declarationCount = 1
```

### 类风格函数的名称 {id="names-for-class-like-functions"}

在以下两种例外情况下，函数名称应遵循类的命名约定。这类函数通常定义在顶级。

* 用于创建类实例的工厂函数可以与抽象返回值类型同名：

   ```kotlin
   interface Foo { /*...*/ }

   class FooImpl : Foo { /*...*/ }

   fun Foo(): Foo { return FooImpl() }
   ```

* 返回 `Unit` 的 `@Composable` 函数：

   ```kotlin
   @Composable fun TabHeader { /*...*/ }
   ```

### 测试方法名称 {id="names-for-test-methods"}

在测试中（且**仅**在测试中），可以使用由反引号包裹、包含空格的方法名称。请注意，这类方法名称仅在 API 级别 30 起的 Android 运行时中受支持。在测试代码中，方法名称中使用下划线也是允许的。

```kotlin
class MyTestCase {
    @Test fun `ensure everything works`() { /*...*/ }

    @Test fun ensureEverythingWorks_onAndroid() { /*...*/ }
}
```

### 属性名称 {id="property-names"}

常量名称（使用 `const` 标记的属性，或持有不可变数据且没有自定义 `get` 函数的顶级或对象 `val` 属性）应遵循[全大写下划线命名法 (screaming snake case)](https://en.wikipedia.org/wiki/Snake_case)约定，使用全大写加下划线分隔的名称：

```kotlin
const val MAX_COUNT = 8
val USER_NAME_FIELD = "UserName"
```

持有包含行为的对象或可变数据的顶级或对象属性名称，应使用骆驼拼写法名称：

```kotlin
val mutableCollection: MutableSet<String> = HashSet()
```

持有单例对象引用的属性名称可以使用与 `object` 声明相同的命名样式：

```kotlin
val PersonComparator: Comparator<Person> = /*...*/
```

对于枚举常量，根据具体用法，可以使用全大写下划线分隔的名称（[screaming snake case](https://en.wikipedia.org/wiki/Snake_case)）（`enum class Color { RED, GREEN }`），也可以使用大骆驼拼写法名称。
   
### 支持属性名称 {id="names-for-backing-properties"}

如果一个类拥有两个表示相同概念的属性，但其中一个属于非私有 API（`public`、`internal` 或 `protected`），另一个属于实现细节，请在私有属性名称前使用下划线前缀：

```kotlin
class C {
    private val _elementList = mutableListOf<Element>()

    val elementList: List<Element>
        get() = _elementList
}
```

### 选择良好的名称 {id="choose-good-names"}

类的名称通常是名词或名词短语，用以解释该类“是”什么：`List`、`PersonReader`。

方法的名称通常是动词或动词短语，用以说明该方法“做”什么：`close`、`readPersons`。名称还应表明该方法是在原地修改对象还是返回一个新对象。例如，`sort` 是对集合进行原地排序，而 `sorted` 则是返回该集合的已排序副本。

名称应清晰表达实体的用途，因此最好避免在名称中使用无意义的词汇（如 `Manager`、`Wrapper`）。

当使用缩写词作为声明名称的一部分时，请遵循以下规则：

* 对于双字母缩写词，两个字母均使用大写。例如 `IOStream`。
* 对于两个字母以上的缩写词，仅首字母大写。例如 `XmlFormatter` 或 `HttpInputStream`。

## 格式设置 {id="formatting"}

### 缩进 {id="indentation"}

使用 4 个空格进行缩进。不要使用制表符（Tab）。

对于花括号，将左花括号放在结构起始行的末尾，而右花括号单独成行，并与结构的起始行水平对齐。

```kotlin
if (elements != null) {
    for (element in elements) {
        // ...
    }
}
```

>在 Kotlin 中，分号是可选的，因此换行具有重要意义。该语言在设计上假定采用 Java 风格的花括号，如果你尝试使用其他格式样式，可能会遇到意想不到的行为。
>
{style="note"}

### 水平空格 {id="horizontal-whitespace"}

* 在二元运算符周围添加空格 (`a + b`)。例外：不要在区间运算符（"range to" 运算符）周围添加空格 (`0..i`)。
* 不要在单元运算符周围添加空格 (`a++`)。
* 在控制流关键字（`if`、`when`、`for` 和 `while`）与其对应的左圆括号之间添加空格。
* 不要在主构造函数声明、方法声明或方法调用中的左圆括号前添加空格。

```kotlin
class A(val x: Int)

fun foo(x: Int) { ... }

fun bar() {
    foo(1)
}
```

* 切勿在 `(`、`[` 之后，或 `]`、`)` 之前添加空格。
* 切勿在 `.` 或 `?.` 周围添加空格：`foo.bar().filter { it > 2 }.joinToString()`、`foo?.bar()`。
* 在 `//` 之后添加空格：`// This is a comment`。
* 不要在用于指定类型形参的尖括号周围添加空格：`class Map<K, V> { ... }`。
* 不要在 `::` 周围添加空格：`Foo::class`、`String::length`。
* 不要在用于标记可空类型的 `?` 之前添加空格：`String?`。

作为一般规则，避免任何形式的水平对齐。将标识符重命名为不同长度的名称，不应影响声明或任何用例的格式排版。

### 冒号 {id="colon"}

在以下情况下，应在 `:` 之前添加空格：

* 用于分隔类型和超类型时。
* 委托给超类构造函数或同一类的不同构造函数时。
* 在 `object` 关键字之后。
    
当 `:` 用于分隔声明及其类型时，不要在其前面添加空格。
 
始终在 `:` 之后添加空格。

```kotlin
abstract class Foo<out T : Any> : IFoo {
    abstract fun foo(a: Int): T
}

class FooImpl : Foo() {
    constructor(x: String) : this(x) { /*...*/ }

    val x = object : IFoo { /*...*/ } 
}
```

### 类头 {id="class-headers"}

具有少量主构造函数形参的类可以写在单行中：

```kotlin
class Person(id: Int, name: String)
```

类头较长的类在格式化时，应使每个主构造函数形参单独成行并缩进。此外，右圆括号应另起一行。如果使用了继承，超类构造函数调用或实现的接口列表应与该圆括号位于同一行：

```kotlin
class Person(
    id: Int,
    name: String,
    surname: String
) : Human(id, name) { /*...*/ }
```

对于多个接口，超类构造函数调用应置于首位，随后每个接口各占一行：

```kotlin
class Person(
    id: Int,
    name: String,
    surname: String
) : Human(id, name),
    KotlinMaker { /*...*/ }
```

对于超类型列表较长的类，在冒号后换行，并将所有超类型名称水平对齐：

```kotlin
class MyFavouriteVeryLongClassHolder :
    MyLongHolder<MyFavouriteVeryLongClass>(),
    SomeOtherInterface,
    AndAnotherOne {

    fun foo() { /*...*/ }
}
```

当类头较长时，为了清晰分隔类头和类体，可以在类头后放置一个空行（如上例所示），或者将左花括号另起一行：

```kotlin
class MyFavouriteVeryLongClassHolder :
    MyLongHolder<MyFavouriteVeryLongClass>(),
    SomeOtherInterface,
    AndAnotherOne 
{
    fun foo() { /*...*/ }
}
```

对构造函数形参使用常规缩进（4 个空格）。这可确保在主构造函数中声明的属性与在类体中声明的属性具有相同的缩进。

### 修饰符顺序 {id="modifiers-order"}

如果声明具有多个修饰符，请始终按以下顺序排列：

```kotlin
public / protected / private / internal
expect / actual
final / open / abstract / sealed / const
external
override
lateinit
tailrec
vararg
suspend
inner
enum / annotation / fun // 在 `fun interface` 中作为修饰符 
companion
inline / value
infix
operator
data
```

将所有注解置于修饰符之前：

```kotlin
@Named("Foo")
private val foo: Foo
```

除非正在开发库，否则请省略冗余的修饰符（例如 `public`）。

### 注解 {id="annotations"}

将注解单独成行放在其修饰的声明之前，并保持相同的缩进：

```kotlin
@Target(AnnotationTarget.PROPERTY)
annotation class JsonExclude
```

无实参的注解可以放在同一行：

```kotlin
@JsonExclude @JvmField
var x: String
```

单个无实参的注解可以与对应的声明放在同一行：

```kotlin
@Test fun foo() { /*...*/ }
```

### 文件注解 {id="file-annotations"}

文件注解放在文件注释（如有）之后、`package` 语句之前，并用空行与 `package` 分隔（以强调它们作用于文件而非包）。

```kotlin
/** License, copyright and whatever */
@file:JvmName("FooBar")

package foo.bar
```

### 函数 {id="functions"}

如果函数签名无法容纳在单行中，请使用以下语法：

```kotlin
fun longMethodName(
    argument: ArgumentType = defaultValue,
    argument2: AnotherArgumentType,
): ReturnType {
    // body
}
```

对函数形参使用常规缩进（4 个空格）。这有助于确保与构造函数形参保持一致。

对于函数体仅由单个表达式构成的函数，优先使用表达式体。

```kotlin
fun foo(): Int {     // 不推荐
    return 1 
}

fun foo() = 1        // 推荐
```

### 表达式体 {id="expression-bodies"}

如果函数的表达式体首行无法与声明放在同一行，请将 `=` 符号放在第一行，并将表达式体缩进 4 个空格。

```kotlin
fun f(x: String, y: String, z: String) =
    veryLongFunctionCallWithManyWords(andLongParametersToo(), x, y, z)
```

### 属性 {id="properties"}

对于非常简单的只读属性，请考虑单行格式：

```kotlin
val isEmpty: Boolean get() = size == 0
```

对于更复杂的属性，请始终将 `get` 和 `set` 关键字单独成行：

```kotlin
val foo: String
    get() { /*...*/ }
```

对于带有初始值设定项的属性，如果初始值设定项较长，请在 `=` 符号后换行，并将初始值设定项缩进 4 个空格：

```kotlin
private val defaultCharset: Charset? =
    EncodingRegistry.getInstance().getDefaultCharsetForPropertiesFiles(file)
```

### 控制流语句 {id="control-flow-statements"}

如果 `if` 或 `when` 语句的条件为多行，请务必在语句体周围使用花括号。
条件的每个后续行相对于语句开头缩进 4 个空格。
将条件的右圆括号与左花括号一起单独成行：

```kotlin
if (!component.isSyncing &&
    !hasAnyKotlinRuntimeInScope(module)
) {
    return createKotlinNotConfiguredPanel(module)
}
```

这有助于使条件与语句体对齐。 

将 `else`、`catch`、`finally` 关键字以及 `do-while` 循环的 `while` 关键字与前面的右花括号放在同一行：

```kotlin
if (condition) {
    // body
} else {
    // else part
}

try {
    // body
} finally {
    // cleanup
}
```

在 `when` 语句中，如果某个分支超过一行，请考虑使用空行将其与相邻的分支块分隔开：

```kotlin
private fun parsePropertyValue(propName: String, token: Token) {
    when (token) {
        is Token.ValueToken ->
            callback.visitValue(propName, token.value)

        Token.LBRACE -> { // ...
        }
    }
}
```

将较短的分支与条件放在同一行，不使用花括号。

```kotlin
when (foo) {
    true -> bar() // 推荐
    false -> { baz() } // 不推荐
}
```

### 方法调用 {id="method-calls"}

在长实参列表中，在左圆括号后换行。实参缩进 4 个空格。
将多个密切相关的实参组合在同一行。

```kotlin
drawSquare(
    x = 10, y = 10,
    width = 100, height = 100,
    fill = true
)
```

在分隔实参名和值的 `=` 符号周围添加空格。

### 链式调用换行 {id="wrap-chained-calls"}

对链式调用进行换行时，将 `.` 字符或 `?.` 运算符放在下一行，并使用单层缩进：

```kotlin
val anchor = owner
    ?.firstChild!!
    .siblings(forward = true)
    .dropWhile { it is PsiComment || it is PsiWhiteSpace }
```

调用链中的第一个调用之前通常应该换行，但如果这样编写能让代码更易理解，也可以省略换行。

### Lambda 表达式 {id="lambdas"}

在 lambda 表达式中，花括号周围以及用于将形参和函数体分隔开的箭头周围应使用空格。如果调用仅接收单个 lambda，只要可行，请尽量将其传递在圆括号外部。

```kotlin
list.filter { it > 10 }
```

如果为 lambda 分配标签，请勿在标签与左花括号之间添加空格：

```kotlin
fun foo() {
    ints.forEach lit@{
        // ...
    }
}
```

在多行 lambda 中声明形参名称时，将名称放在第一行，其后紧跟箭头和换行符：

```kotlin
appendCommaSeparated(properties) { prop ->
    val propertyValue = prop.get(obj)  // ...
}
```

如果形参列表太长而无法放在一行中，请将箭头另起一行：

```kotlin
foo {
    context: Context,
    environment: Env
    ->
    context.configureEnv(environment)
}
```

### 尾随逗号 {id="trailing-commas"}

尾随逗号是指在一系列元素中最后一个项目之后的逗号符号：

```kotlin
class Person(
    val firstName: String,
    val lastName: String,
    val age: Int, // 尾随逗号
)
```

使用尾随逗号有若干好处：

* 它可以使版本控制的差异更加清晰——所有焦点都集中在更改的值上。
* 方便添加和重新排序元素——在操作元素时无需再添加或删除逗号。
* 它简化了代码生成（例如针对对象初始值设定项），最后一个元素也可以包含逗号。

尾随逗号完全是可选的——即使没有它们，代码也依然可以正常工作。Kotlin 样式指南鼓励在声明处使用尾随逗号，而在调用处则由你自行决定。

要在 IntelliJ IDEA 格式化程序中启用尾随逗号，请转到 **Settings/Preferences | Editor | Code Style | Kotlin**，打开 **Other** 选项卡并勾选 **Use trailing comma** 选项。

#### 枚举 {initial-collapse-state="collapsed" collapsible="true" id="enumerations"}

```kotlin
enum class Direction {
    NORTH,
    SOUTH,
    WEST,
    EAST, // 尾随逗号
}
```

#### 值实参 {initial-collapse-state="collapsed" collapsible="true" id="value-arguments"}

```kotlin
fun shift(x: Int, y: Int) { /*...*/ }
shift(
    25,
    20, // 尾随逗号
)
val colors = listOf(
    "red",
    "green",
    "blue", // 尾随逗号
)
```

#### 类属性与形参 {initial-collapse-state="collapsed" collapsible="true" id="class-properties-and-parameters"}

```kotlin
class Customer(
    val name: String,
    val lastName: String, // 尾随逗号
)
class Customer(
    val name: String,
    lastName: String, // 尾随逗号
)
```

#### 函数值形参 {initial-collapse-state="collapsed" collapsible="true" id="function-value-parameters"}

```kotlin
fun powerOf(
    number: Int, 
    exponent: Int, // 尾随逗号
) { /*...*/ }
constructor(
    x: Comparable<Number>,
    y: Iterable<Number>, // 尾随逗号
) {}
fun print(
    vararg quantity: Int,
    description: String, // 尾随逗号
) {}
```

#### 带有可选类型的形参（包括 setter） {initial-collapse-state="collapsed" collapsible="true" id="parameters-with-optional-type-including-setters"}

```kotlin
val sum: (Int, Int, Int) -> Int = fun(
    x,
    y,
    z, // 尾随逗号
): Int {
    return x + y + x
}
println(sum(8, 8, 8))
```

#### 索引后缀 {initial-collapse-state="collapsed" collapsible="true" id="indexing-suffix"}

```kotlin
class Surface {
    operator fun get(x: Int, y: Int) = 2 * x + 4 * y - 10
}
fun getZValue(mySurface: Surface, xValue: Int, yValue: Int) =
    mySurface[
        xValue,
        yValue, // 尾随逗号
    ]
```

#### Lambda 中的形参 {initial-collapse-state="collapsed" collapsible="true" id="parameters-in-lambdas"}

```kotlin
fun main() {
    val x = {
            x: Comparable<Number>,
            y: Iterable<Number>, // 尾随逗号
        ->
        println("1")
    }
    println(x)
}
```

#### when 条目 {initial-collapse-state="collapsed" collapsible="true" id="when-entry"}

```kotlin
fun isReferenceApplicable(myReference: KClass<*>) = when (myReference) {
    Comparable::class,
    Iterable::class,
    String::class, // 尾随逗号
        -> true
    else -> false
}
```

#### 集合字面量（在注解中） {initial-collapse-state="collapsed" collapsible="true" id="collection-literals-in-annotations"}

```kotlin
annotation class ApplicableFor(val services: Array<String>)
@ApplicableFor([
    "serializer",
    "balancer",
    "database",
    "inMemoryCache", // 尾随逗号
])
fun run() {}
```

#### 类型实参 {initial-collapse-state="collapsed" collapsible="true" id="type-arguments"}

```kotlin
fun <T1, T2> foo() {}
fun main() {
    foo<
            Comparable<Number>,
            Iterable<Number>, // 尾随逗号
            >()
}
```

#### 类型形参 {initial-collapse-state="collapsed" collapsible="true" id="type-parameters"}

```kotlin
class MyMap<
        MyKey,
        MyValue, // 尾随逗号
        > {}
```

#### 析构声明 {initial-collapse-state="collapsed" collapsible="true" id="destructuring-declarations"}

```kotlin
data class Car(val manufacturer: String, val model: String, val year: Int)
val myCar = Car("Tesla", "Y", 2019)
val (
    manufacturer,
    model,
    year, // 尾随逗号
) = myCar
val cars = listOf<Car>()
fun printMeanValue() {
    var meanValue: Int = 0
    for ((
        _,
        _,
        year, // 尾随逗号
    ) in cars) {
        meanValue += year
    }
    println(meanValue/cars.size)
}
printMeanValue()
```

## 文档注释 {id="documentation-comments"}

对于较长的文档注释，将起始的 `/**` 单独成行，随后的每一行均以星号开头：

```kotlin
/**
 * This is a documentation comment
 * on multiple lines.
 */
```

简短的注释可以放在单行中：

```kotlin
/** This is a short documentation comment. */
```

通常，避免使用 `@param` 和 `@return` 标记。相反，应将形参和返回值的描述直接融入文档注释中，并在提及形参的任何位置添加指向形参的链接。仅当需要进行无法融入主体文本流程的冗长描述时，才使用 `@param` 和 `@return`。

```kotlin
// 避免这样做：

/**
 * Returns the absolute value of the given number.
 * @param number The number to return the absolute value for.
 * @return The absolute value.
 */
fun abs(number: Int): Int { /*...*/ }

// 推荐这样做：

/**
 * Returns the absolute value of the given [number].
 */
fun abs(number: Int): Int { /*...*/ }
```

## 避免冗余结构 {id="avoid-redundant-constructs"}

通常，如果 Kotlin 中的某种语法结构是可选的，且被 IDE 高亮显示为冗余，则应在代码中将其省略。不要仅“为了清晰起见”在代码中保留不必要的语法元素。

### Unit 返回值类型 {id="unit-return-type"}

如果函数返回 Unit，则应省略返回值类型：

```kotlin
fun foo() { // 此处省略了 ": Unit"

}
```

### 分号 {id="semicolons"}

尽可能省略分号。

### 字符串模板 {id="string-templates"}

在将简单变量插入字符串模板时，请勿使用花括号。仅对较长的表达式使用花括号：

```kotlin
println("$name has ${children.size} children")
```

使用[多美元符号字符串插值](strings.md#multi-dollar-string-interpolation)将美元符号字符 `$` 视为字符串字面量：

```kotlin
val KClass<*>.jsonSchema : String
    get() = $$"""
        {
            "$schema": "https://json-schema.org/draft/2020-12/schema",
            "$id": "https://example.com/product.schema.json",
            "$dynamicAnchor": "meta",
            "title": "$${simpleName ?: qualifiedName ?: "unknown"}",
            "type": "object"
        }
        """
```

## 语言特性的惯用用法 {id="idiomatic-use-of-language-features"}

### 不可变性 {id="immutability"}

优先使用不可变数据而非可变数据。如果局部变量和属性在初始化后不会被修改，请始终将其声明为 `val` 而非 `var`。

始终使用不可变集合接口（`Collection`、`List`、`Set`、`Map`）来声明不会被修改的集合。当使用工厂函数创建集合实例时，在可行的情况下，应始终使用返回不可变集合类型的函数：

```kotlin
// 不推荐：对于不会被修改的值使用了可变集合类型
fun validateValue(actualValue: String, allowedValues: HashSet<String>) { ... }

// 推荐：改为使用不可变集合类型
fun validateValue(actualValue: String, allowedValues: Set<String>) { ... }

// 不推荐：arrayListOf() 返回 ArrayList<T>，这是一个可变集合类型
val allowedValues = arrayListOf("a", "b", "c")

// 推荐：listOf() 返回 List<T>
val allowedValues = listOf("a", "b", "c")
```

### 默认形参值 {id="default-parameter-values"}

优先声明带有默认形参值的函数，而不是声明重载函数。

```kotlin
// 不推荐
fun foo() = foo("a")
fun foo(a: String) { /*...*/ }

// 推荐
fun foo(a: String = "a") { /*...*/ }
```

### 类型别名 {id="type-aliases"}

如果你有一个函数类型，或者在代码库中多次使用了带有类型形参的类型，优先为其定义类型别名：

```kotlin
typealias MouseClickHandler = (Any, MouseEvent) -> Unit
typealias PersonIndex = Map<String, Person>
```
如果你使用 private 或 internal 类型别名来避免名称冲突，优先使用[包与导入](packages.md)中提到的 `import ... as ...`。

### Lambda 形参 {id="lambda-parameters"}

在简短且未嵌套的 lambda 中，建议使用 `it` 约定，而不是显式声明形参。在包含形参的嵌套 lambda 中，应始终显式声明形参。

### Lambda 中的返回语句 {id="returns-in-a-lambda"}

避免在 lambda 中使用多个带标签的 return。考虑重构 lambda，使其具有单一退出点。如果无法做到或不够清晰，请考虑将该 lambda 转换为匿名函数。

请勿在 lambda 的最后一条语句中使用带标签的 return。

### 具名实参 {id="named-arguments"}

当方法接收多个相同原生类型的形参，或者接收 `Boolean` 类型的形参时，使用具名实参语法，除非所有形参的含义从上下文中已经非常明确。

```kotlin
drawSquare(x = 10, y = 10, width = 100, height = 100, fill = true)
```

### 条件语句 {id="conditional-statements"}

优先使用 `try`、`if` 和 `when` 的表达式形式。

```kotlin
return if (x) foo() else bar()
```

```kotlin
return when(x) {
    0 -> "zero"
    else -> "nonzero"
}
```

上述写法优于以下写法：

```kotlin
if (x)
    return foo()
else
    return bar()
```

```kotlin
when(x) {
    0 -> return "zero"
    else -> return "nonzero"
}
```

### if 与 when 的选择 {id="if-versus-when"}

对于二元条件，优先使用 `if` 而不是 `when`。
例如，使用 `if` 的这种语法：

```kotlin
if (x == null) ... else ...
```

而不是使用 `when` 的这种语法：

```kotlin
when (x) {
    null -> // ...
    else -> // ...
}
```

如果有三个或更多选项，优先使用 `when`。

### when 表达式中的保护条件 {id="guard-conditions-in-when-expression"}

在包含[保护条件](control-flow.md#guard-conditions-in-when-expressions)的 `when` 表达式或语句中组合多个布尔表达式时，请使用圆括号：

```kotlin
when (status) {
    is Status.Ok if (status.info.isEmpty() || status.info.id == null) -> "no information"
}
```

而不是：

```kotlin
when (status) {
    is Status.Ok if status.info.isEmpty() || status.info.id == null -> "no information"
}
```

### 条件中的可空布尔值 {id="nullable-boolean-values-in-conditions"}

如果需要在条件语句中使用可空的 `Boolean`，请使用 `if (value == true)` 或 `if (value == false)` 进行检查。

### 循环 {id="loops"}

优先使用高阶函数（`filter`、`map` 等）而不是循环。例外情况：`forEach`（优先使用常规的 `for` 循环，除非 `forEach` 的接收者可空，或者 `forEach` 用作较长调用链的一部分）。

在包含多个高阶函数的复杂表达式与循环之间进行选择时，请理解每种情况下所执行操作的开销，并时刻牢记性能考量。

### 区间循环 {id="loops-on-ranges"}

使用 `..<` 运算符在开区间（不包含上限）上进行循环：

```kotlin
for (i in 0..n - 1) { /*...*/ }  // 不推荐
for (i in 0..<n) { /*...*/ }  // 推荐
```

### 字符串 {id="strings"}

优先使用字符串模板而不是字符串串联。

优先使用多行字符串，而不是在常规字符串字面量中嵌入 `\n` 转义序列。

为了在多行字符串中保持缩进，当生成的字符串不需要任何内部缩进时使用 `trimIndent`；当需要内部缩进时使用 `trimMargin`：

```kotlin
fun main() {
//sampleStart
    println("""
     Not
     trimmed
     text
     """
    )

    println("""
     Trimmed
     text
     """.trimIndent()
    )

    println()

    val a = """Trimmed to margin text:
            |if(a > 1) {
            |    return a
            |}""".trimMargin()

   println(a)
//sampleEnd
}
```
{kotlin-runnable="true"}

详细了解 [Java 与 Kotlin 多行字符串](java-to-kotlin-idioms-strings.md#use-multiline-strings)的区别。

### 函数 vs 属性 {id="functions-vs-properties"}

在某些场景下，无参函数可以与只读属性互换。尽管两者的语义相似，但在何时选用哪一种上存在一些风格约定。

在以下情况下，算法更适合作为属性而不是函数：

* 不会抛出异常。
* 计算开销较低（或在首次运行时已缓存）。
* 如果对象状态未发生改变，多次调用返回相同的结果。

### 扩展函数 {id="extension-functions"}

自由灵活地使用扩展函数。每当你的某个函数主要操作某个对象时，都可以考虑将其编写为以该对象作为接收者的扩展函数。为了尽量减少 API 污染，请在合理范围内尽可能限制扩展函数的可见性。根据需要，使用局部扩展函数、成员扩展函数或具有私有可见性的顶级扩展函数。

### 中缀函数 {id="infix-functions"}

仅当函数作用于扮演类似角色的两个对象时，才将其声明为 `infix`。优秀示例：`and`、`to`、`zip`。反面示例：`add`。

如果方法会修改接收者对象，请勿将其声明为 `infix`。

### 工厂函数 {id="factory-functions"}

如果为某个类声明工厂函数，避免让其与类本身同名。优先使用独特的名称，以阐明该工厂函数的行为为何特殊。仅在确实没有特殊语义时，才可以使用与类相同的名称。

```kotlin
class Point(val x: Double, val y: Double) {
    companion object {
        fun fromPolar(angle: Double, radius: Double) = Point(...)
    }
}
```

如果你有一个包含多个重载构造函数的对象，而这些构造函数既不调用不同的超类构造函数，又无法精简为包含默认值参数的单一构造函数，请优先使用工厂函数替换这些重载构造函数。

### 平台类型 {id="platform-types"}

返回平台类型表达式的公共函数/方法必须显式声明其 Kotlin 类型：

```kotlin
fun apiCall(): String = MyJavaApi.getProperty("name")
```

任何使用平台类型表达式初始化的属性（包级或类级）都必须显式声明其 Kotlin 类型：

```kotlin
class Person {
    val name: String = MyJavaApi.getProperty("name")
}
```

使用平台类型表达式初始化的局部变量可以有类型声明，也可以没有：

```kotlin
fun main() {
    val name = MyJavaApi.getProperty("name")
    println(name)
}
```

### 作用域函数 apply/with/run/also/let {id="scope-functions-apply-with-run-also-let"}

Kotlin 提供了一组用于在给定对象的上下文中执行代码块的函数：`let`、`run`、`with`、`apply` 和 `also`。关于如何根据具体情况选择正确的作用域函数，请参阅[作用域函数](scope-functions.md)。

## 库的编码规范 {id="coding-conventions-for-libraries"}

在编写库时，建议遵循一组额外的规则，以确保 API 的稳定性：

 * 始终显式指定成员可见性（以避免意外将声明暴露为公共 API）。
 * 始终显式指定函数返回值类型和属性类型（以避免在实现发生变化时意外更改返回值类型）。
 * 为所有公共成员提供 [KDoc](kotlin-doc.md) 注释，无需新文档的重写除外（以支持为库生成文档）。

在[库作者指南](api-guidelines-introduction.md)中详细了解编写库 API 时应考虑的最佳做法和理念。