[//]: # (title: 属性)

在 Kotlin 中，属性允许你存储和管理数据，而无需编写专门用于访问或修改数据的函数。
你可以在[类](classes.md)、[接口](interfaces.md)、[对象](object-declarations.md)、[伴生对象](object-declarations.md#companion-objects)中使用属性，甚至可以在这些结构之外将它们用作顶层属性。

每个属性都有一个名称、一个类型和一个名为 getter 的自动生成 `get()` 函数。你可以使用 getter 来读取属性的值。如果属性是可变的，它还会有一个名为 setter 的 `set()` 函数，允许你更改属性的值。

> Getter 和 setter 被统称为*访问器*。
> 
{style="tip"}

## 声明属性 {id="declaring-properties"}

属性可以是可变的（`var`）或只读的（`val`）。
你可以在 `.kt` 文件中将它们声明为顶层属性。可以将顶层属性视为属于某个包的全局变量：

```kotlin
// File: Constants.kt
package my.app

val pi = 3.14159
var counter = 0
```

你也可以在类、接口或对象内部声明属性：

```kotlin
// 带有属性的类
class Address {
    var name: String = "Holmes, Sherlock"
    var street: String = "Baker"
    var city: String = "London"
}

// 带有属性的接口
interface ContactInfo {
    val email: String
}

// 带有属性的对象
object Company {
    var name: String = "Detective Inc."
    val country: String = "UK"
}

// 实现该接口的类
class PersonContact : ContactInfo {
    override val email: String = "sherlock@example.com"
}
```

要使用属性，直接通过其名称引用即可：

```kotlin
class Address {
    var name: String = "Holmes, Sherlock"
    var street: String = "Baker"
    var city: String = "London"
}

interface ContactInfo {
    val email: String
}

object Company {
    var name: String = "Detective Inc."
    val country: String = "UK"
}

class PersonContact : ContactInfo {
    override val email: String = "sherlock@example.com"
}

//sampleStart
fun copyAddress(address: Address): Address {
    val result = Address()
    // 访问 result 实例中的属性
    result.name = address.name
    result.street = address.street
    result.city = address.city
    return result
}

fun main() {
    val sherlockAddress = Address()
    val copy = copyAddress(sherlockAddress)
    // 访问 copy 实例中的属性
    println("Copied address: ${copy.name}, ${copy.street}, ${copy.city}")
    // Copied address: Holmes, Sherlock, Baker, London

    // 访问 Company 对象中的属性
    println("Company: ${Company.name} in ${Company.country}")
    // Company: Detective Inc. in UK
    
    val contact = PersonContact()
    // 访问 contact 实例中的属性
    println("Email: ${contact.email}")
    // Email: sherlock@email.com
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-access-properties"}

在 Kotlin 中，我们建议在声明属性时对其进行初始化，以保证代码的安全性和易读性。不过，在特殊情况下，你也可以[稍后对其进行初始化](#late-initialized-properties-and-variables)。

如果编译器可以从初始值设定项或 getter 的返回值类型推断出属性类型，则属性类型声明是可选的：

```kotlin
var initialized = 1 // 推断类型为 Int
var allByDefault    // 错误：属性必须初始化。
```
{validate="false"}

## 自定义 getter 与 setter {id="custom-getters-and-setters"}

默认情况下，Kotlin 会自动生成 getter 和 setter。当你需要额外逻辑（例如验证、格式化或基于其他属性进行计算）时，可以定义自己的自定义访问器。

每当访问属性时，自定义 getter 都会运行：

```kotlin
//sampleStart
class Rectangle(val width: Int, val height: Int) {
    val area: Int
        get() = this.width * this.height
}
//sampleEnd
fun main() {
    val rectangle = Rectangle(3, 4)
    println("Width=${rectangle.width}, height=${rectangle.height}, area=${rectangle.area}")
}
```
{kotlin-runnable="true" id="kotlin-custom-getter"}

如果编译器可以从 getter 推断出类型，则可以省略类型：

```kotlin
val area get() = this.width * this.height
```

除了初始化期间之外，每当你为属性赋值时，自定义 setter 都会运行。
按照约定，setter 形参的名称为 `value`，但你也可以选择其他名称：

```kotlin
class Point(var x: Int, var y: Int) {
    var coordinates: String
        get() = "$x,$y"
        set(value) {
            val parts = value.split(",")
            x = parts[0].toInt()
            y = parts[1].toInt()
        }
}

fun main() {
    val location = Point(1, 2)
    println(location.coordinates) 
    // 1,2

    location.coordinates = "10,20"
    println("${location.x}, ${location.y}") 
    // 10, 20
}
```
{kotlin-runnable="true" id="kotlin-custom-setter"}

### 更改可见性或添加注解 {id="changing-visibility-or-adding-annotations"}

在 Kotlin 中，你可以在不替换默认实现的情况下更改访问器的可见性或添加[注解](annotations.md)。你无需在主体 `{}` 内进行这些更改。

要更改访问器的可见性，请在 `get` 或 `set` 关键字前使用修饰符：

```kotlin
class BankAccount(initialBalance: Int) {
    var balance: Int = initialBalance
        // 只有该类可以修改 balance
        private set 

    fun deposit(amount: Int) {
        if (amount > 0) balance += amount
    }

    fun withdraw(amount: Int) {
        if (amount > 0 && amount <= balance) balance -= amount
    }
}

fun main() {
    val account = BankAccount(100)
    println("Initial balance: ${account.balance}") 
    // 100

    account.deposit(50)
    println("After deposit: ${account.balance}") 
    // 150

    account.withdraw(70)
    println("After withdrawal: ${account.balance}") 
    // 80

    // account.balance = 1000  
    // 错误：由于 setter 是 private 的，因此无法赋值
}
```
{kotlin-runnable="true" id="kotlin-private-setter"}

要为访问器添加注解，请在 `get` 或 `set` 关键字前使用注解：

```kotlin
// 定义可应用于 getter 的注解
@Target(AnnotationTarget.PROPERTY_GETTER)
annotation class Inject

class Service {
    var dependency: String = "Default Service"
        // 为 getter 添加注解
        @Inject get 
}

fun main() {
    val service = Service()
    println(service.dependency)
    // Default service
    println(service::dependency.getter.annotations)
    // [@Inject()]
    println(service::dependency.setter.annotations)
    // []
}
```
{validate="false"}

此示例使用[反射](reflection.md)来展示 getter 和 setter 上存在哪些注解。

## 支持字段 {id="backing-fields"}

当需要在内存中存储值时，编译器会自动为属性生成支持字段。

例如，当你使用默认的 `get()` 和 `set()` 函数时，编译器会创建一个支持字段，因为它们会读取和写入存储的值：

```kotlin
var count = 0
```

你可以在[自定义 `get()` 或 `set()` 函数](#custom-getters-and-setters)中使用 `field` 关键字来访问支持字段。例如，你可以向 getter 或 setter 添加额外逻辑，或者在属性发生更改时触发附加操作。

在此示例中，`score` 属性在 `set()` 函数内部使用了支持字段，因此更新该值还会触发日志记录事件：

```kotlin
class Scoreboard {
    var score: Int = 0
        set(value) {
            field = value
            // 更新值时添加日志记录
            println("Score updated to $field")
        }
}

fun main() {
    val board = Scoreboard()
    board.score = 10  
    // Score updated to 10
    board.score = 20  
    // Score updated to 20
}
```
{kotlin-runnable="true" id="kotlin-backing-field"}

并非所有属性在默认情况下都会创建支持字段，因为它们可能不需要。例如，`isEmpty` 属性就没有支持字段，因为每次访问该属性时，它的值都是从 `size` 属性计算得出的：

```kotlin
val isEmpty: Boolean
    get() = this.size == 0
```

### 显式支持字段 {id="explicit-backing-fields"}

有时你可能需要更高的灵活性。例如，如果你的 API 希望能在内部修改属性，但不允许外部修改。在这种情况下，你可以使用*显式支持字段*。

在以下示例中，`ShoppingCart` 类具有一个代表购物车中所有物品的 `items` 属性。该类将 `items` 属性作为字符串只读列表公开，但在内部使用带有显式支持字段的可变列表来存储数据：

```kotlin
class ShoppingCart {
    // 带有显式支持字段的公共只读视图
    val items: List<String>
        field = mutableListOf()
    
    fun addItem(item: String) {
        items.add(item)
    }

    fun removeItem(item: String) {
        items.remove(item)
    }
}

fun main() {
    val cart = ShoppingCart()
    cart.addItem("Apple")
    cart.addItem("Banana")

    println(cart.items) 
    // [Apple, Banana]
    
    cart.removeItem("Apple")
    println(cart.items) 
    // [Banana]
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4" id="kotlin-explicit-backing-field"}

在此示例中，编译器从 `mutableListOf()` 调用推断出支持字段的类型：`MutableList<String>`。你也可以显式声明支持字段的类型：

```kotlin
val items: List<String>
    // 带有显式类型的显式支持字段
    field: MutableList<String> = mutableListOf()
```
{validate="false"}

在 `ShoppingCart` 类的示例中，编译器将 `items` 属性智能转换为 `MutableList<String>` 类型，因此该类可以通过 `add()` 和 `remove()` 函数向购物车添加或从中移除商品。在类外部，编译器使用公共属性类型 `List<String>`，因此 API 用户只能读取 `items` 列表中的内容。

#### 限制 {id="limitations"}

要使用显式支持字段，属性及其支持字段本身必须遵循某些规则。属性只有在满足以下条件时才能具有显式支持字段：

* 没有自定义 getter。
* 是只读的（`val`）。
* 非 `open`。
* 不是[委托属性](delegated-properties.md)。
* 不是[编译时常量](#compile-time-constants)。

此外，支持字段的类型必须是属性类型的子类型，并且具有 [`private` 可见性](visibility-modifiers.md)。

你可以改用支持属性来绕过这些限制。

### 支持属性 {id="backing-properties"}

如果显式支持字段不适合你的用例，你可以尝试使用一种称为*支持属性*的编码模式。

例如，如果你的属性需要自定义 getter：

```kotlin
class UserDirectory {
    private val _users = mutableListOf(
        "sarah",
        "mike",
        "emma"
    )

    val users: List<String>
        get() = _users.sorted()

    fun addUser(username: String) {
        _users.add(username)
    }
}

fun main() {
    val directory = UserDirectory()

    directory.addUser("alex")
    println(directory.users)
    // [alex, emma, mike, sarah]
}
```
{kotlin-runnable="true" id="kotlin-backing-property-custom-getter"}

> 命名支持属性时请使用前导下划线，以遵循 Kotlin [编码规范](coding-conventions.md#names-for-backing-properties)。
>
{style="tip"}

在此示例中，`UserDirectory` 类具有一个只读的 `users` 属性，用于列出目录中的每个用户。`_users` 变量是包含实际列表的私有支持属性。公共 `users` 属性的 getter 会在返回条目之前对其进行排序。

## 编译时常量 {id="compile-time-constants"}

如果只读属性的值在编译时已知，可以使用 `const` 修饰符将其标记为*编译时常量*。编译器在编译时对属性的初始值设定项进行求值，并在引用该属性的任何位置内联其值，而无需调用 getter：

```kotlin
// File: AppConfig.kt
package com.example

// 编译时常量
const val MAX_LOGIN_ATTEMPTS = 3
```

编译时常量必须满足以下要求：

* 必须是顶层属性，或者是 [`object` 声明](object-declarations.md#object-declarations-overview)或[伴生对象](object-declarations.md#companion-objects)的成员。
* 其类型必须是 `String`、[原生类型](types-overview.md)或[无符号整数类型](unsigned-integer-types.md)。
* 其初始值设定项必须是编译器可以在编译时求值的表达式。
* 不能具有自定义 getter。

你可以使用受支持的操作来初始化编译时常量，例如算术、比较、按位操作和字符串串联。

编译器还可以对一些标准库函数求值，包括 `.trim()`、`.trimIndent()`、`.lowercase()` 和 `.uppercase()` 等字符串函数。你还可以在编译时常量初始值设定项中使用[枚举常量的 `name` 属性](enum-classes.md#access-enum-constants-and-their-properties)以及[可调用引用](lambdas.md#callable-reference)。例如：

```kotlin
const val SECONDS_PER_DAY = 60u * 60u * 24u

const val APP_NAME = "  Kotlin App  ".trim()

fun main() {
    println(SECONDS_PER_DAY)
    // 86400
    println(APP_NAME) 
    // Kotlin App
}
```
{kotlin-runnable="true" id="kotlin-compile-time-constants" validate="false"}

并非所有表达式都支持编译时求值。例如，不能在编译时常量初始值设定项中调用用户定义的函数，也不能使用如 `if` 等控制流表达式。

编译时常量仍然具有支持字段，因此你可以使用[反射](reflection.md)与它们交互。

你还可以在注解中使用这些属性：

```kotlin
const val SUBSYSTEM_DEPRECATED: String = "This subsystem is deprecated"

@Deprecated(SUBSYSTEM_DEPRECATED) fun processLegacyOrders() { ... }
```

## 延迟初始化属性与变量 {id="late-initialized-properties-and-variables"}

通常，你必须在构造函数中初始化属性。但这并不总是很方便。例如，你可能需要通过依赖注入或在单元测试的 setup 方法中初始化属性。

为了处理这些情况，可以使用 `lateinit` 修饰符标记该属性：

```kotlin
public class OrderServiceTest {
    lateinit var orderService: OrderService

    @SetUp fun setup() {
        orderService = OrderService()
    }

    @Test fun processesOrderSuccessfully() {
        // 直接调用 orderService，无需检查 null
        // 或初始化状态
        orderService.processOrder()  
    }
}
```

你可以在声明为以下形式的 `var` 属性上使用 `lateinit` 修饰符：

* 顶层属性。
* 局部变量。
* 类主体内部的属性。

对于类属性：

* 不能在主构造函数中声明它们。
* 它们不能具有自定义 getter 或 setter。

在所有情况下，属性或变量都必须是不可为 null 的，且不能是[原生类型](types-overview.md)。

如果你在初始化之前访问 `lateinit` 属性，Kotlin 会抛出一个特定的异常，指明正在访问未初始化的属性：

```kotlin
class ReportGenerator {
    lateinit var report: String

    fun printReport() {
        // 由于在初始化之前访问，因此会抛出异常
        println(report)
    }
}

fun main() {
    val generator = ReportGenerator()
    generator.printReport()
    // Exception in thread "main" kotlin.UninitializedPropertyAccessException: lateinit property report has not been initialized
}
```
{kotlin-runnable="true" id="kotlin-lateinit-property" validate="false"}

要检查 `lateinit var` 是否已初始化，请在该[属性的引用](lambdas.md#property-references)上使用 [`isInitialized`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/is-initialized.html) 属性：

```kotlin
class WeatherStation {
    lateinit var latestReading: String

    fun printReading() {
        // 检查属性是否已初始化
        if (this::latestReading.isInitialized) {
            println("Latest reading: $latestReading")
        } else {
            println("No reading available")
        }
    }
}

fun main() {
    val station = WeatherStation()

    station.printReading()
    // No reading available
    station.latestReading = "22°C, sunny"
    station.printReading()
    // Latest reading: 22°C, sunny
}
```
{kotlin-runnable="true" id="kotlin-lateinit-property-check-initialization"}

仅当在代码中已经能够访问某个属性时，才能在该属性上使用 `isInitialized`。该属性必须声明在同一个类中、外部类中，或者作为同一个文件中的顶层属性。

## 重写属性 {id="overriding-properties"}

请参阅[重写属性](inheritance.md#overriding-properties)。

## 委托属性 {id="delegated-properties"}

为了复用逻辑并减少代码重复，你可以将获取和设置属性的职责委托给一个独立的对象。

委托访问器行为可以集中管理属性的访问器逻辑，使其更易于复用。在实现以下行为时，这种方法非常有用：

* 惰性计算值。
* 按给定键从映射（map）中读取。
* 访问数据库。
* 在访问属性时通知侦听器。

你可以在库中自行实现这些常见行为，也可以使用外部库提供的现有委托。有关更多信息，请参阅[委托属性](delegated-properties.md)。