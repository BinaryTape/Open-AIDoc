[//]: # (title: Kotlin 与 Swift 之间的映射)
<primary-label ref="beta"/>

<show-structure depth="1"/>

Swift export 将 Kotlin 声明与类型映射为其 Swift 等价项。
下表展示了 Kotlin 概念如何映射到 Swift。

| Kotlin                                                            | Swift                          |
|-------------------------------------------------------------------|-------------------------------------------------------------|
| [`class`](#classes)                                               | `class`                        |
| [`object`](#objects)                                              | 带有 `shared` 属性的 `class` |
| [`enum class`](#enums)                                            | `enum`                         |
| [`sealed` 层次结构](#sealed-classes-and-interfaces) | 通过在每个密封类型上的 `sealedType()` 方法构建的 `enum` |
| [`typealias`](#type-aliases)                                      | `typealias`                    |
| [`interface`](#interfaces)                                        | `protocol`                     |
| [函数](#functions)                                            | 函数                       |
| [`vararg`](#functions)                                            | 可变参数             |
| [值类](#functions)                                         | 包装类                  |
| [扩展](#extensions)                                          | Swift 扩展或 static func |
| [`suspend fun`](#suspending-functions)                            | `async`                        |
| [`kotlinx.coroutines` flows](#flows)                              | `AsyncSequence`                |
| [`Throwable`](#error-handling)                                    | `Swift.Error`                  |
| [属性](#properties)                                           | 属性                       |
| [构造函数](#constructors)                                      | 初始化器                    |
| [包](#packages)                                              | 嵌套 enum                    |
| [`String`](#primitive-types-and-strings)                           | `String`                       |
| [`List`, `Set`, `Map`](#collections)                              | `[T]`, `Set<T>`, `[K: V]`       |
| [`T?`](#nullability)                                              | `T?`                           |
| [注解](#annotations)                                        | Swift 特性与 DocC      |
| `Boolean`                                                         | `Bool`                         |
| `Char`                                                            | `Unicode.UTF16.CodeUnit`       |
| `Byte`                                                            | `Int8`                         |
| `Short`                                                           | `Int16`                        |
| `Int`                                                             | `Int32`                        |
| `Long`                                                            | `Int64`                        |
| `UByte`                                                           | `UInt8`                        |
| `UShort`                                                          | `UInt16`                       |
| `UInt`                                                            | `UInt32`                       |
| `ULong`                                                           | `UInt64`                       |
| `Float`                                                           | `Float`                        |
| `Double`                                                          | `Double`                       |
| `Any`                                                             | `any _KotlinBridgeable`        |
| `Unit`                                                            | `Void`                         |
| [`Nothing`](#kotlin-nothing)                                      | `Never`                        |
| KDoc | DocC `///` 注释|

欢迎查看我们的 [`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) 项目，这是一个可运行的 Kotlin Multiplatform 示例，展示了本页面中介绍的各种映射。下方各小节均链接到对应的 Kotlin 声明以及使用它们的 Swift 代码。

## 声明 {id="declarations"}

### 类 {id="classes"}

直接继承自 `Any` 的 final Kotlin 类（例如 `class Foo()`）会被转换为继承自特殊 `KotlinBase` 类的 Swift 类：

```kotlin
// Kotlin
class MyClass {
    val property: Int = 0

    fun method() {}
}
```

```swift
// Swift
public class MyClass : KotlinRuntime.KotlinBase {
    public var property: Swift.Int32 {
        get {
            // ...
        }
    }
    public override init() {
        // ...
    }
    public func method() -> Swift.Void {
        // ...
    }
}
```

继承自 Objective-C 类的 Kotlin 类不会被导出。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| Kotlin 类 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 接口 {id="interfaces"}

Kotlin 接口会被导出为 Swift 协议（protocol）。当你需要一个具体类型可能变化的变量时，请使用存在类型（existential），例如 `any Repository`。若要在 Swift 中实现已导出的 Kotlin 接口，请继承 `KotlinBase` 并遵循该协议。Swift 的结构体（struct）与枚举（enum）无法遵循 Kotlin 接口。

```kotlin
// Kotlin
interface Repository {
    fun load(id: String): String
}
```

```swift
// Swift
let repository: any Repository

final class SwiftRepository: KotlinBase, Repository {
    func load(id: String) -> String { "loaded \(id)" }
}
```

Kotlin 的 `fun interface` 声明也会变为协议。Swift export 提供了一个接受闭包的小写工厂方法来创建实现：

```kotlin
// Kotlin
fun interface StringHandler {
    fun handle(value: String): String
}
```

```swift
// Swift
let handler = stringHandler { value in value.uppercased() }
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| Kotlin 接口 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Interfaces.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InterfacesView.swift) |
| 在 Swift 中实现的 Kotlin 接口 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

有关完整的端到端模式，请参阅[跨语言继承](#cross-language-inheritance)。

### open 类和抽象类 {id="open-and-abstract-classes"}

Kotlin 的 `open` 和 `abstract` 类会被导出为 open Swift 类。你可以在 Swift 中继承它们，且对 Kotlin `open` 成员的重写会派发回 Swift 实现。Swift 不要求你必须重写抽象的 Kotlin 成员：子类能够编译通过，但调用未实现的成员会在运行时失败。重写非 `open` 的 Kotlin 成员可能会在运行时失败，且 Kotlin 的 `protected` 成员无法从 Swift 访问。

```kotlin
// Kotlin
open class Base {
    fun fixed(): String = "fixed"
    open fun overridable(): String = "Kotlin"
    protected val hidden: String = "protected"
}

abstract class AbstractBase {
    abstract fun required(): String
}
```

```swift
// Swift
class SwiftBase: Base {
    override func overridable() -> String { "Swift" }
}

class SwiftAbstractBase: AbstractBase {}
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| Kotlin open 类和抽象类 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

有关完整的端到端模式，请参阅[跨语言继承](#cross-language-inheritance)。

### 数据类 {id="data-classes"}

Kotlin 数据类会被导出为 Swift 类。它们的 `toString()`、`equals()` 和 `hashCode()` 成员分别映射为 `description`、`isEqual(_:)`（以及 Swift 相等性比较）和 `hash`。生成的 `copy` 方法要求传入每个构造函数实参；它不会为省略的实参提供 Kotlin 的默认实参值。Kotlin 的 `componentN()` 函数不会被导出。

```kotlin
// Kotlin
data class Person(val name: String, val age: Int)
```

```swift
// Swift
let updated = person.copy(name: "Ada", age: 37)
print(updated.description)
print(updated.isEqual(person))
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 数据类 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 对象 {id="objects"}

对象会被转换为带有私有 `init` 和静态 `shared` 访问器的 Swift 类：

```kotlin
// Kotlin
object O
```

```swift
// Swift
public class O : KotlinRuntime.KotlinBase {
    public static var shared: O {
        get {
            // ...
        }
    }
    private override init() {
        // ...
    }
}
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 对象 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 伴生对象 {id="companion-objects"}

Kotlin 伴生对象会被导出为单例对象，可通过伴生类型的 `shared` 属性进行访问：

```kotlin
// Kotlin
class CompanionObjectClass {
    companion object {
        const val CONST_VAL_EXAMPLE = "123"
    }
}
```

```swift
// Swift
let value = classesandinterfaces.CompanionObjectClass.Companion.shared.CONST_VAL_EXAMPLE
```

具名伴生对象使用其声明的名称。`object` 也可以是密封层次结构中的子类型。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 伴生对象 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 类型别名 {id="type-aliases"}

Kotlin 类型别名保持原样导出：

```kotlin
// Kotlin
typealias MyInt = Int
```

```swift
// Swift
public typealias MyInt = Swift.Int32
```

### 枚举 {id="enums"}

Kotlin 的 `enum class` 声明会被导出为常规的原生 Swift `enum` 类型：

```kotlin
// Kotlin
enum class Color(val rgb: Int) {
    RED(0xFF0000),
    GREEN(0x00FF00),
    BLUE(0x0000FF)
}

val color = Color.RED
```

```swift
// Swift
public enum Color: Swift.CaseIterable, Swift.LosslessStringConvertible, Swift.RawRepresentable {
    case RED, GREEN, BLUE

    public var rgb: Swift.Int32 { get }
}
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 枚举类 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Enums.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/EnumsView.swift) |

### 密封类与密封接口 {id="sealed-classes-and-interfaces"}

在 Kotlin 中定义的密封层次结构会映射到 Swift 枚举，从而支持穷尽的 `switch` 语句。

Swift export 会在每个密封类型上生成一个 `sealedType()` 方法。该方法返回一个 Swift 枚举，其枚举成员与密封层次结构的直接子类相对应。你可以嵌套这些调用以匹配层次结构中更深层级的类型。

例如，在 Kotlin 中声明一个包含类层次结构的密封接口：

```kotlin
// Kotlin
sealed interface Shape

class Circle : Shape {
    override fun toString(): String = "Circle"
}

class Rectangle : Shape {
    override fun toString(): String = "Rectangle"
}

fun createCircle(): Shape = Circle()
```

在 Swift 端，你可以使用无需 `default` 分支的穷尽 `switch`：

```swift
// Swift
let shape = createCircle()

let name = switch shape.sealedType() {
    case let .circle(type): "It's a \(type.value)"
    case let .rectangle(type): "It's a \(type.value)"
}
// name == "It's a Circle"
```

由于该 `switch` 是穷尽的，因此当向密封层次结构添加新的子类时，编译器会发出警告，使你可以立即处理新增情况，而无需依赖 `switch` 的 `default` 分支。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 密封类与密封接口 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SealedTypes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SealedTypesView.swift) |

### 内部类与嵌套类 {id="inner-and-nested-classes"}

Kotlin 嵌套类可通过外围的 Swift 类型直接访问，例如 `Outer.Nested()`。Kotlin `inner` 类还需要外围类的实例；Swift export 将其公开为 `outer__` 初始化器形参。

```kotlin
// Kotlin
class Outer(val value: String) {
    class Nested
    inner class Inner
}
```

```swift
// Swift
let nested = Outer.Nested()
let inner = Outer.Inner(outer__: Outer(value: "example"))
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 内部类与嵌套类 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 函数 {id="functions"}

Swift export 会保留 Kotlin 函数名，并将 Kotlin 形参名用作 Swift 实参标签。Kotlin 类型会映射为其对应的 Swift 类型：

```kotlin
// Kotlin
fun foo(a: Short, b: Bar) {}

fun baz(): Long = 0
```

```swift
// Swift
public func foo(a: Swift.Int16, b: Bar) -> Swift.Void {
    // ...
}

public func baz() -> Swift.Int64 {
    // ...
}
```

对于在根包外声明的扩展函数，接收者会成为第一个 Swift 实参。根包的映射方式请参阅[扩展](#extensions)。

Swift export 不会在 Swift 端应用 Kotlin 的默认实参值。你必须传入每个实参，包括具有默认值的实参：省略此类实参的代码将无法通过编译。若要使用更少的实参调用函数，请在 Kotlin 端提供重载。重载会保留其 Kotlin 名称和标签，因此你可能需要使用 Swift 类型转换来消除数字字面量的二义性：

```kotlin
// Kotlin
fun greet(name: String, times: Int = 1) {}
fun choose(value: Int) {}
fun choose(value: String) {}
```

```swift
// Swift
greet(name: "Kotlin", times: 1)
choose(value: 2 as Int32)
choose(value: "Kotlin")
```

Kotlin 值类会被导出为包装类，而不是被擦除为其底层值。例如，给定以下 Kotlin 声明，Swift 代码使用 `String` 调用工厂方法，并接收一个 `Email` 包装器：

```kotlin
// Kotlin
value class Email(val value: String) {
    val domain: String get() = value.substringAfter('@')
}

fun email(value: String): Email = Email(value)
```

```swift
// Swift
let address = email(value: "kotlin@jetbrains.com")
print(address.domain)
```

当 Kotlin 函数期望 `Email` 时，请从 Swift 传入 `Email` 包装器，而不是原始的 `String`。

Kotlin lambda 形参会被导出为 `@escaping` Swift 闭包。你可以内联传递闭包或使用尾随闭包语法；返回函数类型的函数会返回 Swift 闭包。带接收者的 lambda 会将其 Kotlin 接收者作为第一个闭包形参接收：

```kotlin
// Kotlin
fun transform(action: (String) -> String): String = action("Kotlin")
fun configure(block: StringBuilder.() -> Unit) {}
```

```swift
// Swift
let result = transform { value in "Hello, \(value)" }
configure { builder in builder.append("Swift") }
```

Kotlin [`vararg`](functions.md#variable-number-of-arguments-varargs) 形参会映射为 Swift 可变参数：

```kotlin
// Kotlin
fun log(vararg messages: String)
```

```swift
// Swift
log(messages: "one", "two")
```

在支持的情况下，Kotlin 运算符会映射为 Swift 运算符。例如，`plus` 可作为 `a + b` 使用，`get` 可作为 `a[index]` 使用，而 `invoke` 可作为 `a()` 使用。有关 Kotlin 声明规则的更多详细信息，请参阅[运算符重载](operator-overloading.md)。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 顶层函数、重载、`vararg` 以及默认实参 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 函数类型与 lambda | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/FunctionTypes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/FunctionTypesView.swift) |
| 带接收者的 lambda | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ReceiverLambdas.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ReceiverLambdasView.swift) |
| 内联函数与 `crossinline` lambda | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| 运算符函数 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Operators.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/OperatorsView.swift) |
| 上下文形参 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ContextParameters.kt) | — |

### 属性 {id="properties"}

Kotlin 属性会被转换为 Swift 属性：

```kotlin
// Kotlin
val a: Int = 0

var b: Short = 15

const val c: Int = 0
```

```swift
// Swift
public var a: Swift.Int32 {
    get {
        // ...
    }
}
public var b: Swift.Int16 {
    get {
        // ...
    }
    set {
        // ...
    }
}
public var c: Swift.Int32 {
    get {
        // ...
    }
}
```

带有 `private set` 的 Kotlin 属性在 Swift 中是只读的。顶层属性与顶层函数一样，可以通过其包命名空间进行访问。

> 命名为 `description`、`debugDescription`、`hash` 或 `hashValue` 的成员属性会被省略，以避免与从 `NSObject` 继承的成员发生冲突。请注意，Swift export 不会发出警告，访问这些名称的 Swift 代码仍能通过编译，但会调用继承自 `NSObject` 的成员。若要解决此问题，请重命名 Kotlin 属性，或使用 `@ObjCName(swiftName = "...")` 将其导出为其他 Swift 名称。
>
{style="note"}

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 顶层属性 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 成员属性，包括 `private set` 和 `lateinit` | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 构造函数 {id="constructors"}

构造函数会被转换为 Swift 初始化器：

```kotlin
// Kotlin
class Foo(val prop: Int)
```

```swift
// Swift
public class Foo : KotlinRuntime.KotlinBase {
    public init(
        prop: Swift.Int32
    ) {
        // ...
    }
}
```

Swift 调用初始化器时，不会应用 Kotlin 的默认实参值，必须传入每一个实参。标有 `@Throws` 的构造函数会被导出为抛出异常的初始化器（throwing initializer），你需要使用 `try` 来调用它。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 主构造函数、次构造函数以及值类构造函数 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |
| 抛出异常的构造函数 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

### 扩展 {id="extensions"}

在根包中声明的扩展，或者在通过 `rootPackage` 指定的包中声明的扩展，会成为 Swift 扩展。在其他 Kotlin 包中声明的扩展会被导出为该包命名空间下的静态函数，并将接收者作为其第一个实参。这适用于扩展函数和属性，包括对常规 Kotlin 类的扩展、对平台类（如 `String`）的扩展以及伴生对象上的扩展。在根包之外，你都可以通过包命名空间将它们作为静态函数或 getter 来调用。

```kotlin
// Kotlin，位于 rootPackage 中
fun String.shout(): String = uppercase()
```

```kotlin
// Kotlin，位于 com.example.extensions 包中
package com.example.extensions

fun String.whisper(): String = lowercase()
```

```swift
// Swift，"com.example" 为 rootPackage
let loud = "hello".shout()
let quiet = extensions.whisper("HELLO")
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 扩展 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Extensions.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExtensionsView.swift) |

### 注解 {id="annotations"}

| Kotlin 注解 | Swift export |
| ----------------------------| --------------------------------------------------------------------------------------------------------------------------------|
| `@ObjCName(name, swiftName)` | 重命名导出的声明；`swiftName` 具有更高优先级。 |
| `@HiddenFromObjC` | 对 Swift export 隐藏声明；对它们的引用可能会变成不可用的存根。 |
| `@ShouldRefineInSwift` | 被忽略；该声明按其正常名称导出，并且不会在 Swift 中进行精化（refine）。 |
| `@Deprecated` | `WARNING` 会添加 deprecation 特性，`ERROR` 会使声明不可用，而 `HIDDEN` 会直接省略该声明。 |
| `@RequiresOptIn` | 将公开的选择加入（opt-in）API 导出为 `@_spi(Marker)`；通过 `@_spi(Marker) import Shared` 导入。非公开标记不会被导出。 |
| `@Throws` | 为[错误处理](#error-handling)添加 Swift `throws`。 |

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 注解与 KDoc | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Annotations.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/AnnotationsView.swift) |

### 可见性 {id="visibility"}

仅公开（public）声明属于导出的 Swift API。Kotlin 的 `internal` 和 `private` 声明对 Swift 不可用。Kotlin 的 `protected` 成员在 Swift 中同样不可见，包括在 Swift 子类中。

## 类型 {id="types"}

### 基本类型与字符串 {id="primitive-types-and-strings"}

Kotlin 基本类型映射为其对应的 Swift 类型。Kotlin `Int` 映射为 `Int32`，而不是 Swift `Int`。从 Swift 调用 Kotlin 函数时，需先将 Swift `Int` 值转换为 `Int32` 再传入。Kotlin `Char` 映射为 `Unicode.UTF16.CodeUnit`，而不是 Swift `Character`。无符号 Kotlin 类型保留其对应的无符号 Swift 类型。

| Kotlin | Swift |
|---|---|
| `Boolean` | `Bool` |
| `Byte`, `Short`, `Int`, `Long` | `Int8`, `Int16`, `Int32`, `Int64` |
| `UByte`, `UShort`, `UInt`, `ULong` | `UInt8`, `UInt16`, `UInt32`, `UInt64` |
| `Float`, `Double` | `Float`, `Double` |
| `Char` | `Unicode.UTF16.CodeUnit` |
| `String` | `String` |

```kotlin
// Kotlin
fun acceptInt(value: Int) {}
fun acceptChar(value: Char) {}
```

```swift
// Swift
acceptInt(value: Int32(42))
acceptChar(value: ("A" as NSString).character(at: 0))
```

跨边界传递时，Swift 和 Kotlin 字符串会被复制。切勿依赖它们之间的对象同一性。
Kotlin `Any` 映射为 `any _KotlinBridgeable`，这是由基本类型、字符串、集合以及 Kotlin 对象值共同支持的桥接协议。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 基本类型、字符串与 `Any` | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 为 null 性 {id="nullability"}

Kotlin 可空类型直接映射为 Swift 可选型（optional）。Swift export 不会将可空基本类型装箱到包装类型中：`Int?` 表示为 Swift 可选型 `Int32?`，可空协议值可以写作 `(any Repo)?`：

```kotlin
// Kotlin
fun accept(value: Int?): String? = value?.toString()
```

```swift
// Swift
let result: String? = accept(value: Optional<Int32>.some(42))
```

在此示例中，显式的 `Optional<Int32>.some(42)` 语法展示了跨越边界传递的实际值；在日常 Swift 代码中，只要可以推断出可选类型，就可以直接使用 `42`。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 为 null 性 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 集合 {id="collections"}

Kotlin 只读集合类型映射为原生 Swift 集合。Swift export 会跨边界复制集合值：

| Kotlin | Swift |
| -----------------------| ------------------------------------------|
| `List<T>` | `[T]` |
| `Set<T>` | `Set<T>` |
| `Map<K, V>` | `[K: V]` |
| `IntRange`, `LongRange` | `ClosedRange<Int32>`, `ClosedRange<Int64>` |
| `OpenEndRange<Int>` | `Range<Int32>` |

例如，`List<Int>` 变为 `[Int32]`。`Map<Any, V>` 使用 `AnyHashable` 键。Kotlin `Array<T>` 和基本类型数组映射为不透明的 `ExportedKotlinPackages.kotlin.Array` 类型，你无法从 Swift 构造它们。

> 不支持 `MutableList`、`MutableSet` 和 `MutableMap`。继承自 `List`、`Set` 或 `Map` 的类型在导出期间会被忽略（[KT-80416](https://youtrack.jetbrains.com/issue/KT-80416)），且无法在 Swift 端进行实例化（[KT-80417](https://youtrack.jetbrains.com/issue/KT-80417)）。
>
{style="warning"}

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 集合、区间与数组 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Collections.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CollectionsView.swift) |

### 泛型 {id="generics"}

Swift export 会擦除 Kotlin 泛型类型形参。生成的 Swift API 不会保留 Kotlin 类型实参，你需要将泛型结果转换回其预期的 Swift 类型。无界 `T` 表示为 `(any _KotlinBridgeable)?`；有界类型形参则由其上界表示。例如，由 `Shape` 约束的形参接受 `Shape` 实现，但 Swift 会拒绝不相关的类型。

```kotlin
// Kotlin
class Box<T>(val value: T)
fun <T> convert(value: T): T = value
class Bounded<T : Shape>(val value: T)
```

```swift
// Swift
let box = Box(value: "text")
let value = box.value as! String
let converted = convert(value: 12) as! Int
```

Kotlin 星号投影与型变不会增加 Swift 泛型类型实参。Swift 会使用擦除后的类型，且不同型变形式之间的类型转换不会改变它。

某些泛型声明完全不会被导出：

* 具体化函数（reified functions）。
* F-bounded 以及具有多个上界的泛型声明。
* 形参类型为使用具体类型实例化的泛型类（例如 `Box<String>`）的函数。将此类类型作为形参的集合也可能导致构建失败。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 泛型类与函数 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Generics.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericsView.swift) |
| 具体化函数与具体类型包装器 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| 泛型类型的非泛型包装器 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/GenericWrappers.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericWrappersView.swift) |

### kotlin.Nothing {id="kotlin-nothing"}

Kotlin 的 `Nothing` 类型会被转换为 `Never` 类型。`Unit` 值映射为 Swift 的空元组 `()`，并且你无法构造 `Nothing`/`Never` 的值：

```kotlin
// Kotlin
fun foo(): Nothing = TODO()

fun baz(input: Nothing) {}
```

```swift
// Swift
public func foo() -> Swift.Never {
    // ...
}

public func baz(input: Swift.Never) -> Void {
    // ...
}
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| `kotlin.Nothing` | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 平台与 cinterop 类型 {id="platform-and-cinterop-types"}

Foundation 与 UIKit 类型会保留其 Swift 名称（例如 `NSDate` 和 `UIViewController`），且生成的模块会导入相应的框架。Objective-C 协议会保留其 Objective-C/Swift 名称，例如 `any NSCopying`。

C 结构体、C 枚举、平台类型别名（例如 `NSTimeInterval`）以及 POSIX 或 Darwin 类型均无法通过 Swift export 使用。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 平台相关的 `expect` 声明 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Platform.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/PlatformView.swift) |

## 包 {id="packages"}

Kotlin 包会被转换为嵌套的 Swift enum，以避免命名冲突：

```kotlin
// Kotlin
// foo.bar 包中的 bar.kt 文件
fun callMeMaybe() {}
```

```kotlin
// Kotlin
// foo.baz 包中的 baz.kt 文件
fun callMeMaybe() {}
```

```swift
// Swift
public extension foo.bar {
    public static func callMeMaybe() {}
}

public extension foo.baz {
    public static func callMeMaybe() {}
}

public enum foo {
    public enum bar {}

    public enum baz {}
}
```

顶层函数和属性是其包 enum 的静态成员。Swift export 不会生成 `FileNameKt` 类。`ExportedKotlinPackages` 提供了包命名空间；它通常会被重新导出，因此你可以编写 `foo.bar.callMeMaybe()`。当包名与 Swift 类型、模块或局部变量发生冲突时，请使用完全限定的 `ExportedKotlinPackages` 名称。

当设置 `rootPackage = "com.example"` 时，该特定包中的声明也可以在模块级直接使用。其子包可作为命名空间访问，例如 `feature.Foo`。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 带有 `rootPackage` 的顶层声明 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 从多个 Gradle 模块导出的声明 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Modules.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ModulesView.swift) |

## 并发 {id="concurrency"}

### 挂起函数 {id="suspending-functions"}

你可以从 Swift 中调用挂起的 Kotlin 代码。Kotlin [挂起函数](coroutines-basics.md#suspending-functions)和挂起函数类型会被导出为 Swift 的 `async` 等价项：

```kotlin
// Kotlin
suspend fun hello(): String {
    delay(1000)
    return "Hello Swift! This is Kotlin."
}
```

```swift
// Swift
let msg = try await hello()
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 挂起函数 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### Flow {id="flows"}

你可以将 `kotlinx.coroutines` 的 Flow 导出为 Swift 的 [`AsyncSequence`](https://developer.apple.com/documentation/Swift/AsyncSequence)：

```kotlin
// Kotlin
// 在导出 Flow 时保留 String 类型
fun flowOfStrings(): Flow<String> = flowOf("hello", "any", "world")
```

```swift
// Swift
var actual: [String] = []

// 从 Kotlin 推断 String 类型
for try await element in flowOfStrings().asAsyncSequence() {
    actual.append(element)
}
```

针对 `Flow<T>`，Swift export 还提供了带类型的 `any KotlinTypedFlow<T>` 包装器。此外还提供了较低级别的 API：调用 `collect(collector:)` 并传入一个其 `emit` 方法为 `async throws` 的 Swift `FlowCollector` 实现。

`StateFlow<T>` 会公开为具有带类型 `.value` 的 `KotlinTypedStateFlow<T>`。`SharedFlow` 会通过带有强类型 `replayCache` 的 `KotlinTypedSharedFlow` 包装器公开。`MutableStateFlow<T>` 公开可读写的 `.value` 以及 `compareAndSet`；`MutableSharedFlow` 则公开 `emit(value:)` 和 `tryEmit(value:)`。Swift 无法直接创建 Kotlin flow。应公开一个创建并返回 flow 的 Kotlin 构建器；例如，返回一个 `MutableStateFlow<String>`，并在 Swift 中设置其 `.value`。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| Flow，包括 `StateFlow` 和 `SharedFlow` | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |
| 在 Swift 中实现的 Kotlin flow | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

### 取消 {id="cancellation"}

取消调用挂起函数或收集 flow 的 Swift `Task`，会同时取消 Kotlin 协程。Kotlin 挂起函数会被导出为 `async throws`，因此请使用 `try await` 调用它们；取消操作会作为 `CancellationError` 报告给 Swift。

使用 `asAsyncSequence()` 收集 flow 会启动一个运行 `Flow.collect` 的 Kotlin `Job`。取消外围的 Swift `Task` 也会取消该收集操作。Swift export 在取消后不会 await 等待 Kotlin `Job`，因此 Kotlin `finally` 中的清理操作可能会并发运行，并在 Swift `Task` 完成之后继续执行：

```swift
// Swift
let task = Task {
    for try await tick in ticks().asAsyncSequence() {
        print("tick \(tick)")
    }
}

task.cancel()
_ = await task.result
// Swift Task 已经完成，但 Kotlin 清理逻辑可能仍在运行。
```

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 挂起函数与 flow 的取消 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### 协程调度器 {id="coroutine-dispatchers"}

默认情况下，当你从 Swift 调用 Kotlin 挂起函数或使用 `asAsyncSequence` 函数时，Kotlin 会创建一个使用 [`Dispatchers.Default`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-default.html) 调度器的协程上下文，并在该调度器上执行导出的代码。

若要在[不同的调度器](coroutines-basics.md#coroutine-dispatchers)上运行导出的代码，请在 Kotlin 中使用 `withContext()` 函数来切换协程上下文。例如：

```kotlin
suspend fun runOnMain(): Int = withContext(Dispatchers.Main) {
    delay(10L)
    42
}
```

## 错误处理 {id="error-handling"}

带有 `@Throws` 注解的函数和构造函数会被导出为 Swift 的 `throws` 声明。可以在 `do` 块中使用 `try` 来调用它们。`kotlin.Throwable` 遵循 `Swift.Error` 协议，因此你可以按具体的导出类型捕获 Kotlin 异常：

```kotlin
// Kotlin
@Throws(MyException::class)
fun save() {
    throw MyException()
}
```

```swift
// Swift
do {
    try save()
} catch let error as MyException {
    print(error.message)
} catch {
    print(error)
}
```

请注意：

* 如果抛出的 Kotlin 异常类型未被导出，Swift 会将其接收为 `KotlinRuntimeSupport.KotlinError`。
* 如果非挂起函数抛出异常但没有 `@Throws` 注解，则调用时不需要使用 `try`。任何未捕获的异常都会导致进程终止，因此请尽量为所有预期的异常添加 `@Throws` 注解。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| 异常与 `@Throws` | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

## 跨语言继承 {id="cross-language-inheritance"}

Swift export 支持跨语言继承。该功能的一个常见用例是[反向导入](native-lib-import-stability.md#swift-library-import)模式，即在 Kotlin 中定义契约，并在 Swift 端提供平台特定的实现。当你需要使用无法直接导入 Kotlin 的纯 Swift 库时，这种方式尤其有用。

要实现该模式，请声明一个 Kotlin 接口以及一个接受该接口的函数。在 Swift 端，创建一个直接继承自 Kotlin 运行时的 `KotlinBase` 类并遵循导出协议的类。使用纯 Swift 库实现该接口，并将对象传回 Kotlin。例如，对于 CryptoKit 库：

1. 在 Kotlin 端，声明一个接口以及一个接受该接口的函数：

    ```kotlin
    // Kotlin
    interface CryptoProvider {
        fun hashMD5(input: String): String
    }

    fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)
    ```

2. 在 Swift 端，继承 `KotlinBase`，使用纯 Swift 库实现该接口，并将对象传回 Kotlin：

    ```swift
    // Swift
    import CryptoKit
    import Shared
    import KotlinRuntime

    final class IosCryptoProvider: KotlinBase, CryptoProvider {
        func hashMD5(input: String) -> String {
            guard let data = input.data(using: .utf8) else { return "failed" }
            return Insecure.MD5.hash(data: data).description
        }
    }

    let provider = IosCryptoProvider()

    // 调用 Kotlin 函数，该函数会反向调用 Swift 中的 hashMD5()
    print(processHash(provider: provider, input: "Hello, world!"))
    ```

当 Kotlin 接收到该 Swift 对象时，会将其视为常规 Kotlin 接口的实现，直接调用 Swift 代码。

在 Swift export 示例中查看相关用例：

| 示例 | Kotlin 端 | Swift 端 |
|---|---|---|
| Kotlin 契约 | [Kotlin 端](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 端](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

## 下一步 {id="what-s-next"}

* [为你的项目配置 Swift export](native-swift-export-setup.md)
* [从 Objective-C 互操作迁移到 Swift export](native-swift-export-migration-guide.md)