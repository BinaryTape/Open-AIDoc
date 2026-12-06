[//]: # (title: Kotlin 與 Swift 之間的對應)
<primary-label ref="beta"/>

<show-structure depth="1"/>

Swift 匯出（Swift export）會將 Kotlin 宣告與型別對應至相應的 Swift 等價項目。
下表展示了 Kotlin 概念如何對應至 Swift。

| Kotlin                                                            | Swift                          |
|-------------------------------------------------------------------|-------------------------------------------------------------|
| [`class`](#classes)                                               | `class`                        |
| [`object`](#objects)                                              | 具有 `shared` 屬性的 `class`  |
| [`enum class`](#enums)                                            | `enum`                         |
| [`sealed` 階層結構](#sealed-classes-and-interfaces)               | 在每個 sealed 型別上透過 `sealedType()` 方法建立的 `enum`  |
| [`typealias`](#type-aliases)                                      | `typealias`                    |
| [`interface`](#interfaces)                                        | `protocol`                     |
| [函式](#functions)                                                | Function                       |
| [`vararg`](#functions)                                            | 可變參數 (Variadic parameter)  |
| [值類別 (Value class)](#functions)                                | 包裝類別 (Wrapper class)       |
| [擴充](#extensions)                                               | Swift 擴充套件或 static func   |
| [`suspend fun`](#suspending-functions)                            | `async`                        |
| [`kotlinx.coroutines` flows](#flows)                              | `AsyncSequence`                |
| [`Throwable`](#error-handling)                                    | `Swift.Error`                  |
| [屬性](#properties)                                               | 屬性                           |
| [建構函式](#constructors)                                        | 初始設定式 (Initializer)       |
| [套件](#packages)                                                 | 巢狀 enum                      |
| [`String`](#primitive-types-and-strings)                           | `String`                       |
| [`List`, `Set`, `Map`](#collections)                              | `[T]`, `Set<T>`, `[K: V]`       |
| [`T?`](#nullability)                                              | `T?`                           |
| [註解](#annotations)                                              | Swift 屬性 (attributes) 與 DocC |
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
| KDoc                                                              | DocC `///` 註解                |

請查看我們的 [`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) 專案，這是一個可執行的 Kotlin Multiplatform 範例，示範了本頁所介紹的各項對應。以下各小節均附有 Kotlin 宣告以及使用這些宣告的 Swift 程式碼連結。

## 宣告 {id="declarations"}

### 類別 {id="classes"}

直接繼承自 `Any` 的 final Kotlin 類別（例如 `class Foo()`）會轉換為繼承自特殊 `KotlinBase` 類別的 Swift 類別：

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

作為 Objective-C 類別之子類別的 Kotlin 類別不會被匯出。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| Kotlin 類別 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 介面 {id="interfaces"}

Kotlin 介面會匯出為 Swift protocol。當你需要一個具體型別可能變更的值時，請使用存在型別 (existential)，例如 `any Repository`。若要在 Swift 中實作已匯出的 Kotlin 介面，請繼承 `KotlinBase` 並符合該 protocol。Swift struct 與 enum 無法符合 Kotlin 介面。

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

Kotlin 的 `fun interface` 宣告也會變成 protocol。Swift 匯出提供了一個小寫開頭的工廠方法，可接受閉包來建立實作：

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| Kotlin 介面 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Interfaces.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InterfacesView.swift) |
| 在 Swift 中實作的 Kotlin 介面 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

有關端到端模式，請參閱[跨語言繼承](#cross-language-inheritance)。

### open 與 abstract 類別 {id="open-and-abstract-classes"}

Kotlin 的 `open` 與 `abstract` 類別會匯出為 open Swift 類別。你可以從 Swift 建立它們的子類別，而對 Kotlin `open` 成員的覆寫會分派回 Swift 的實作。Swift 不強制要求你覆寫 abstract Kotlin 成員：子類別可順利編譯，但在執行階段呼叫未實作的成員將會失敗。覆寫非 `open` 的 Kotlin 成員可能在執行階段失敗，且 Kotlin 的 `protected` 成員無法從 Swift 存取。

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| Kotlin open 與 abstract 類別 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

有關端到端模式，請參閱[跨語言繼承](#cross-language-inheritance)。

### 資料類別 {id="data-classes"}

Kotlin 資料類別會匯出為 Swift 類別。其 `toString()`、`equals()` 與 `hashCode()` 成員分別對應至 `description`、`isEqual(_:)`（以及 Swift 相等性）和 `hash`。產生的 `copy` 方法需要傳入每個建構函式引數；它不會為省略的引數提供 Kotlin 的預設值。Kotlin 的 `componentN()` 函式不會被匯出。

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 資料類別 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 物件 {id="objects"}

物件會轉換為帶有 private `init` 與 static `shared` 存取子的 Swift 類別：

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 物件 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 伴生物件 {id="companion-objects"}

Kotlin 伴生物件（companion object）會匯出為單例物件，可透過伴生型別的 `shared` 屬性存取：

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

具名伴生物件會使用其宣告的名稱。`object` 也可以作為 sealed 階層結構中的子型別。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 伴生物件 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 型別別名 {id="type-aliases"}

Kotlin 型別別名會依原樣匯出：

```kotlin
// Kotlin
typealias MyInt = Int
```

```swift
// Swift
public typealias MyInt = Swift.Int32
```

### 列舉 {id="enums"}

Kotlin `enum class` 宣告會匯出為一般的原生 Swift `enum` 型別：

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 列舉類別 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Enums.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/EnumsView.swift) |

### Sealed 類別與介面 {id="sealed-classes-and-interfaces"}

Kotlin 中定義的 sealed 階層結構會對應至 Swift enum，從而支援窮舉式 `switch` 陳述式。

Swift 匯出會在每個 sealed 型別上產生一個 `sealedType()` 方法。該方法會傳回一個 Swift enum，其 case 與 sealed 階層結構的直接子類別相符。你可以巢狀呼叫這些方法來比對階層結構中更深層的層級。

例如，在 Kotlin 中宣告帶有類別階層結構的 sealed 介面：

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

在 Swift 側，你可以使用無需 `default` case 的窮舉式 `switch`：

```swift
// Swift
let shape = createCircle()

let name = switch shape.sealedType() {
    case let .circle(type): "It's a \(type.value)"
    case let .rectangle(type): "It's a \(type.value)"
}
// name == "It's a Circle"
```

由於 `switch` 是窮舉式的，因此如果 sealed 階層結構中新增了新的子類別，編譯器便會發出警告，讓你能立即處理它，而不需要依賴 `switch` 的 `default` case。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| Sealed 類別與介面 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SealedTypes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SealedTypesView.swift) |

### 內部類別與巢狀類別 {id="inner-and-nested-classes"}

Kotlin 巢狀類別可透過外層 Swift 型別存取，例如 `Outer.Nested()`。Kotlin `inner` 類別還需要其外部類別的執行個體；Swift 匯出會將其公開為 `outer__` 初始設定式引數。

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 內部類別與巢狀類別 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 函式 {id="functions"}

Swift 匯出會保留 Kotlin 函式名稱，並將 Kotlin 參數名稱用作 Swift 引數標籤。Kotlin 型別會對應至其相對應的 Swift 型別：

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

對於在根套件之外宣告的擴充函式，接收者（receiver）會成為第一個 Swift 引數。有關根套件的對應方式，請參閱[擴充](#extensions)。

Swift 匯出不會在 Swift 側套用 Kotlin 的預設引數值。你必須傳入每個引數，包括具有預設值的引數：省略此類引數的程式碼將無法編譯。若要以較少的引數呼叫函式，請提供 Kotlin 多載。多載會保留其 Kotlin 名稱與標籤，因此你可能需要使用 Swift 型別轉換來消除數值常值的歧義：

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

Kotlin 值類別（value class）會匯出為包裝類別，而非被抹除為其底層值。例如，給定以下 Kotlin 宣告，Swift 程式碼以 `String` 呼叫工廠方法並接收一個 `Email` 包裝類別：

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

當 Kotlin 函式預期接收 `Email` 時，請從 Swift 傳入 `Email` 包裝類別，而非原始 `String`。

Kotlin Lambda 運算式參數會匯出為 `@escaping` Swift 閉包。你可以內嵌傳入閉包或使用尾隨閉包語法；傳回函式型別的函式會傳回 Swift 閉包。帶接收者的 Lambda 會將其 Kotlin 接收者作為第一個閉包參數接收：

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

Kotlin [`vararg`](functions.md#variable-number-of-arguments-varargs) 參數會對應至 Swift 可變參數：

```kotlin
// Kotlin
fun log(vararg messages: String)
```

```swift
// Swift
log(messages: "one", "two")
```

在支援的情況下，Kotlin 運算子會對應至 Swift 運算子。例如，`plus` 可作為 `a + b` 使用，`get` 可作為 `a[index]` 使用，而 `invoke` 則可作為 `a()` 使用。有關 Kotlin 宣告規則的詳細資訊，請參閱[運算子多載](operator-overloading.md)。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 頂層函式、多載、`vararg` 與預設引數 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 函式型別與 Lambda | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/FunctionTypes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/FunctionTypesView.swift) |
| 帶接收者的 Lambda | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ReceiverLambdas.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ReceiverLambdasView.swift) |
| 內嵌函式與 `crossinline` Lambda | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| 運算子函式 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Operators.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/OperatorsView.swift) |
| 上下文參數 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ContextParameters.kt) | — |

### 屬性 {id="properties"}

Kotlin 屬性會轉換為 Swift 屬性：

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

帶有 `private set` 的 Kotlin 屬性從 Swift 存取時為唯讀。頂層屬性與頂層函式類似，可透過其套件命名空間存取。

> 名為 `description`、`debugDescription`、`hash` 或 `hashValue` 的成員屬性會被省略，以避免與繼承自 `NSObject` 的成員衝突。請注意，Swift 匯出不會發出警告，存取這些名稱的 Swift 程式碼仍可編譯，但會呼叫繼承自 `NSObject` 的成員。若要解決此問題，請重新命名 Kotlin 屬性，或使用 `@ObjCName(swiftName = "...")` 將其匯出為不同的 Swift 名稱。
>
{style="note"}

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 頂層屬性 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 成員屬性（包含 `private set` 與 `lateinit`） | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 建構函式 {id="constructors"}

建構函式會轉換為 Swift 初始設定式：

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

當 Swift 呼叫初始設定式時，不會套用 Kotlin 的預設引數值，必須傳入每個引數。標記有 `@Throws` 的建構函式會匯出為會拋出例外的初始設定式（throwing initializer），你必須使用 `try` 呼叫它。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 主建構函式、次建構函式與值類別建構函式 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |
| 會拋出例外的建構函式 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

### 擴充 {id="extensions"}

在根套件中（或在由 `rootPackage` 選取的套件中）宣告的擴充會成為 Swift 擴充套件。在其他 Kotlin 套件中宣告的擴充，會匯出為該套件命名空間中的靜態函式，並以接收者作為其第一個引數。這適用於擴充函式與屬性，包括對一般 Kotlin 類別、平台類別（如 `String`）以及伴生物件的擴充。在根套件之外，你必須透過套件命名空間將它們作為靜態函式或 getter 進行呼叫。

```kotlin
// Kotlin，位於 rootPackage 中
fun String.shout(): String = uppercase()
```

```kotlin
// Kotlin，位於 com.example.extensions 套件中
package com.example.extensions

fun String.whisper(): String = lowercase()
```

```swift
// Swift，"com.example" 根套件
let loud = "hello".shout()
let quiet = extensions.whisper("HELLO")
```

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 擴充 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Extensions.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExtensionsView.swift) |

### 註解 {id="annotations"}

| Kotlin 註解 | Swift 匯出 |
| ----------------------------| --------------------------------------------------------------------------------------------------------------------------------|
| `@ObjCName(name, swiftName)` | 重新命名已匯出的宣告；`swiftName` 優先權較高。 |
| `@HiddenFromObjC` | 對 Swift 匯出隱藏宣告；對它們的參照可能會變成無法使用的虛設常式 (stubs)。 |
| `@ShouldRefineInSwift` | 忽略；宣告會以其正常名稱匯出，且不會在 Swift 中進行精化 (refined)。 |
| `@Deprecated` | `WARNING` 會新增棄用屬性，`ERROR` 會使宣告無法使用，而 `HIDDEN` 則會予以省略。 |
| `@RequiresOptIn` | 以 `@_spi(Marker)` 匯出公開的 opt-in API；使用 `@_spi(Marker) import Shared` 匯入。非公開的標記不會被匯出。 |
| `@Throws` | 新增 Swift `throws` 以用於[錯誤處理](#error-handling)。 |

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 註解與 KDoc | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Annotations.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/AnnotationsView.swift) |

### 可見性 {id="visibility"}

只有 public 宣告屬於已匯出 Swift API 的一部分。Kotlin 的 `internal` 與 `private` 宣告在 Swift 中不可用。Kotlin 的 `protected` 成員也無法從 Swift 看到，包括從 Swift 子類別中。

## 型別 {id="types"}

### 基本型別與字串 {id="primitive-types-and-strings"}

Kotlin 基本型別會對應至其 Swift 對應型別。Kotlin `Int` 對應至 `Int32`，而非 Swift 的 `Int`。從 Swift 呼叫 Kotlin 函式時，請在傳遞前將 Swift `Int` 值轉換為 `Int32`。Kotlin `Char` 對應至 `Unicode.UTF16.CodeUnit`，而非 Swift 的 `Character`。無正負號的 Kotlin 型別會保留其無正負號的 Swift 對應項目。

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

Swift 與 Kotlin 字串在跨邊界傳遞時會進行複製。請勿依賴它們之間的物件同一性 (object identity)。
Kotlin `Any` 對應至 `any _KotlinBridgeable`，這是基本型別、字串、集合以及 Kotlin 物件值所支援的橋接 protocol。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 基本型別、字串與 `Any` | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 可 null 性 {id="nullability"}

Kotlin 可為 null 的型別會直接對應至 Swift optional。Swift 匯出不會將可為 null 的基本型別裝箱到包裝型別中：`Int?` 表示為 Swift optional `Int32?`，而可為 null 的 protocol 值可以寫作 `(any Repo)?`：

```kotlin
// Kotlin
fun accept(value: Int?): String? = value?.toString()
```

```swift
// Swift
let result: String? = accept(value: Optional<Int32>.some(42))
```

在此範例中，明確的 `Optional<Int32>.some(42)` 語法展示了跨越邊界的確切值；在一般的 Swift 程式碼中，只要可推論出 optional 型別，便可直接使用 `42`。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 可 null 性 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 集合 {id="collections"}

Kotlin 唯讀集合型別會對應至原生 Swift 集合。Swift 匯出會在跨越邊界時複製集合值：

| Kotlin | Swift |
| -----------------------| ------------------------------------------|
| `List<T>` | `[T]` |
| `Set<T>` | `Set<T>` |
| `Map<K, V>` | `[K: V]` |
| `IntRange`, `LongRange` | `ClosedRange<Int32>`, `ClosedRange<Int64>` |
| `OpenEndRange<Int>` | `Range<Int32>` |

例如，`List<Int>` 會變成 `[Int32]`。`Map<Any, V>` 會使用 `AnyHashable` 鍵。Kotlin `Array<T>` 與基本型別陣列會對應至不透明的 `ExportedKotlinPackages.kotlin.Array` 型別，你無法從 Swift 建構這些型別。

> 目前不支援 `MutableList`、`MutableSet` 和 `MutableMap`。繼承自 `List`、`Set` 或 `Map` 的型別在匯出期間會被忽略（[KT-80416](https://youtrack.jetbrains.com/issue/KT-80416)），且無法在 Swift 側具現化（[KT-80417](https://youtrack.jetbrains.com/issue/KT-80417)）。
>
{style="warning"}

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 集合、範圍與陣列 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Collections.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CollectionsView.swift) |

### 泛型 {id="generics"}

Swift 匯出會抹除 Kotlin 泛型型別參數。產生的 Swift API 不會保留 Kotlin 型別引數，你必須將泛型結果轉換回其預期的 Swift 型別。無界的 `T` 以 `(any _KotlinBridgeable)?` 表示；有界的型別參數則以其界限表示。例如，由 `Shape` 有界限定的參數接受 `Shape` 實作，但 Swift 會拒絕不相關的型別。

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

Kotlin 星號投影（star projections）與型變（variance）不會新增 Swift 泛型型別引數。Swift 會使用抹除後的型別，且在型變形式之間進行轉換不會改變這一點。

某些泛型宣告完全不會被匯出：

* 具體化（reified）函式。
* F-bounded 以及具有多個上限的泛型宣告。
* 其參數型別是以具體型別具現化的泛型類別（例如 `Box<String>`）的函式。以這類型別作為參數的集合也可能導致建置失敗。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 泛型類別與函式 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Generics.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericsView.swift) |
| 具體化函式與具體型別包裝器 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| 泛型型別的非泛型包裝函式 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/GenericWrappers.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericWrappersView.swift) |

### kotlin.Nothing {id="kotlin-nothing"}

Kotlin `Nothing` 型別會轉換為 `Never` 型別。`Unit` 值會對應至 Swift 的空元組 `()`，且你無法建構 `Nothing`/`Never` 的值：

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| `kotlin.Nothing` | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 平台與 cinterop 型別 {id="platform-and-cinterop-types"}

Foundation 與 UIKit 型別會保留其 Swift 名稱（例如 `NSDate` 和 `UIViewController`），且產生的模組會匯入相對應的架構。Objective-C protocol 會保留其 Objective-C/Swift 名稱，例如 `any NSCopying`。

C struct、C enum、平台型別別名（如 `NSTimeInterval`）以及 POSIX 或 Darwin 型別無法透過 Swift 匯出使用。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 平台專屬的 `expect` 宣告 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Platform.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/PlatformView.swift) |

## 套件 {id="packages"}

Kotlin 套件會轉換為巢狀 Swift enum，以避免名稱衝突：

```kotlin
// Kotlin
// foo.bar 套件中的 bar.kt 檔案
fun callMeMaybe() {}
```

```kotlin
// Kotlin
// foo.baz 套件中的 baz.kt 檔案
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

頂層函式與屬性是其套件 enum 的靜態成員。Swift 匯出不會產生 `FileNameKt` 類別。`ExportedKotlinPackages` 提供了套件命名空間；它通常會被重新匯出，因此你可以撰寫 `foo.bar.callMeMaybe()`。當套件名稱與 Swift 型別、模組或區域變數發生衝突時，請使用完全限定的 `ExportedKotlinPackages` 名稱。

當你設定 `rootPackage = "com.example"` 時，該指定套件中的宣告也可以在模組層級直接存取。其子套件則可作為命名空間使用，例如 `feature.Foo`。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 使用 `rootPackage` 的頂層宣告 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 從多個 Gradle 模組匯出的宣告 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Modules.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ModulesView.swift) |

## 並行 {id="concurrency"}

### 暫停函式 {id="suspending-functions"}

你可以從 Swift 呼叫 Kotlin 的暫停程式碼。Kotlin [暫停函式](coroutines-basics.md#suspending-functions)（suspending functions）和暫停函式型別會匯出為 Swift 的 `async` 對應項目：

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

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 暫停函式 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### Flow {id="flows"}

你可以將 `kotlinx.coroutines` flow 匯出為 Swift 的 [`AsyncSequence`](https://developer.apple.com/documentation/Swift/AsyncSequence)：

```kotlin
// Kotlin
// 匯出 Flow 時保留 String 型別
fun flowOfStrings(): Flow<String> = flowOf("hello", "any", "world")
```

```swift
// Swift
var actual: [String] = []

// 從 Kotlin 推論 String 型別
for try await element in flowOfStrings().asAsyncSequence() {
    actual.append(element)
}
```

針對 `Flow<T>`，Swift 匯出還提供了一個具型別的 `any KotlinTypedFlow<T>` 包裝器。此外也提供更低階的 API：以其 `emit` 方法為 `async throws` 的 Swift `FlowCollector` 實作來呼叫 `collect(collector:)`。

`StateFlow<T>` 公開為具有型別化 `.value` 的 `KotlinTypedStateFlow<T>`。`SharedFlow` 透過具有型別化 `replayCache` 的 `KotlinTypedSharedFlow` 包裝器公開。`MutableStateFlow<T>` 公開可讀寫的 `.value` 與 `compareAndSet`；`MutableSharedFlow` 則公開 `emit(value:)` 與 `tryEmit(value:)`。Swift 無法直接建立 Kotlin flow。你可以公開一個能建立並傳回 flow 的 Kotlin 建構器；例如傳回 `MutableStateFlow<String>` 並從 Swift 設定其 `.value`。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| Flow（包含 `StateFlow` 與 `SharedFlow`） | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |
| 在 Swift 中實作的 Kotlin flow | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

### 取消 {id="cancellation"}

取消呼叫暫停函式或收集 flow 的 Swift `Task` 會一併取消 Kotlin 協同程式。Kotlin 暫停函式匯出為 `async throws`，因此請使用 `try await` 呼叫它們；取消操作會以 `CancellationError` 回報給 Swift。

使用 `asAsyncSequence()` 收集 flow 會啟動一個執行 `Flow.collect` 的 Kotlin `Job`。取消外層的 Swift `Task` 也會取消該收集操作。Swift 匯出在取消後不會等待 Kotlin `Job`，因此 Kotlin `finally` 中的清理邏輯可能會並行執行，並在 Swift `Task` 完成後繼續執行：

```swift
// Swift
let task = Task {
    for try await tick in ticks().asAsyncSequence() {
        print("tick \(tick)")
    }
}

task.cancel()
_ = await task.result
// Swift Task 已完成，但 Kotlin 清理可能仍在執行。
```

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 取消暫停函式與 flow | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### 協同程式發送器 {id="coroutine-dispatchers"}

預設情況下，當你從 Swift 呼叫 Kotlin 暫停函式或使用 `asAsyncSequence` 函式時，Kotlin 會建立一個使用 [`Dispatchers.Default`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-default.html) 發送器的協同程式上下文，並在該處執行匯出的程式碼。

若要在[不同的發送器](coroutines-basics.md#coroutine-dispatchers)上執行匯出的程式碼，請使用 `withContext()` 函式在 Kotlin 中切換協同程式上下文。例如：

```kotlin
suspend fun runOnMain(): Int = withContext(Dispatchers.Main) {
    delay(10L)
    42
}
```

## 錯誤處理 {id="error-handling"}

帶有 `@Throws` 註解的函式與建構函式會匯出為 Swift 的 `throws` 宣告。請在 `do` 區塊中使用 `try` 呼叫它們。`kotlin.Throwable` 符合 `Swift.Error`，因此你可以依具體型別捕捉匯出的 Kotlin 例外：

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

請記住：

* 如果拋出的 Kotlin 例外型別未被匯出，Swift 會將其接收為 `KotlinRuntimeSupport.KotlinError`。
* 若非暫停函式拋出例外但未帶有 `@Throws` 註解，則呼叫時不需要 `try`。任何未捕捉的例外都會終止處理程序，因此請盡量為所有預期的例外加上 `@Throws` 註解。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| 例外與 `@Throws` | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

## 跨語言繼承 {id="cross-language-inheritance"}

Swift 匯出支援跨語言繼承。此功能的一個常見使用案例是[反向匯入](native-lib-import-stability.md#swift-library-import)模式：在 Kotlin 中定義約定（contract），並在 Swift 側提供平台專屬的實作。當你需要使用無法直接匯入至 Kotlin 的純 Swift 程式庫時，這項功能特別有用。

若要實作此模式，請先宣告一個 Kotlin 介面以及一個接受該介面的函式。在 Swift 側，建立一個直接繼承自 Kotlin 執行階段 `KotlinBase` 類別並符合匯出 protocol 的類別。使用純 Swift 程式庫實作該介面，並將物件傳回給 Kotlin。例如，對於 CryptoKit 程式庫：

1. 在 Kotlin 側宣告介面與接受它的函式：

    ```kotlin
    // Kotlin
    interface CryptoProvider {
        fun hashMD5(input: String): String
    }

    fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)
    ```

2. 在 Swift 側繼承 `KotlinBase`，使用純 Swift 程式庫實作該介面，並將物件傳回 Kotlin：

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

    // 呼叫 Kotlin 函式，該函式會反過來呼叫 Swift 中的 hashMD5()
    print(processHash(provider: provider, input: "Hello, world!"))
    ```

當 Kotlin 收到 Swift 物件時，會將其視為一般 Kotlin 介面的實作，直接呼叫 Swift 程式碼。

請參閱 Swift 匯出範例中的示範：

| 範例 | Kotlin 側 | Swift 側 |
|---|---|---|
| Kotlin 約定 | [Kotlin 側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

## 後續步驟 {id="what-s-next"}

* [為您的專案設定 Swift 匯出](native-swift-export-setup.md)
* [從 Objective-C interop 遷移至 Swift 匯出](native-swift-export-migration-guide.md)