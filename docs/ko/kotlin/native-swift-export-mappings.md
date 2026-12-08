[//]: # (title: Kotlin과 Swift 간의 매핑)
<primary-label ref="beta"/>

<show-structure depth="1"/>

Swift export는 Kotlin 선언과 타입을 이에 해당하는 Swift 요소로 매핑합니다.
아래 표는 Kotlin 개념이 Swift로 어떻게 매핑되는지 보여줍니다.

| Kotlin                                                            | Swift                          |
|-------------------------------------------------------------------|-------------------------------------------------------------|
| [`class`](#classes)                                               | `class`                        |
| [`object`](#objects)                                              | `shared` 프로퍼티를 가진 `class` |
| [`enum class`](#enums)                                            | `enum`                         |
| [`sealed` 계층 구조](#sealed-classes-and-interfaces) | 각 봉인된(sealed) 타입의 `sealedType()` 메서드로 빌드된 `enum` |
| [`typealias`](#type-aliases)                                      | `typealias`                    |
| [`interface`](#interfaces)                                        | `protocol`                     |
| [함수](#functions)                                            | 함수                       |
| [`vararg`](#functions)                                            | 가변 매개변수(Variadic parameter)             |
| [값 클래스(Value class)](#functions)                                         | 래퍼 클래스(Wrapper class)                  |
| [확장](#extensions)                                          | Swift 확장 또는 정적 함수(static func) |
| [`suspend fun`](#suspending-functions)                            | `async`                        |
| [`kotlinx.coroutines` flows](#flows)                              | `AsyncSequence`                |
| [`Throwable`](#error-handling)                                    | `Swift.Error`                  |
| [프로퍼티](#properties)                                           | 프로퍼티                       |
| [생성자](#constructors)                                      | 이니셜라이저(Initializer)                    |
| [패키지](#packages)                                              | 중첩 enum(Nested enum)                    |
| [`String`](#primitive-types-and-strings)                           | `String`                       |
| [`List`, `Set`, `Map`](#collections)                              | `[T]`, `Set<T>`, `[K: V]`       |
| [`T?`](#nullability)                                              | `T?`                           |
| [어노테이션](#annotations)                                        | Swift 속성(attribute) 및 DocC      |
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
| KDoc | DocC `///` 주석|

이 페이지에서 설명하는 매핑이 포함된 실행 가능한 Kotlin Multiplatform 샘플인 [`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) 프로젝트를 확인해 보세요. 아래의 각 섹션에는 Kotlin 선언과 이를 사용하는 Swift 코드로 연결되는 링크가 포함되어 있습니다.

## 선언 {id="declarations"}

### 클래스 {id="classes"}

`class Foo()`와 같이 `Any`를 직접 상속하는 final Kotlin 클래스는 특수한 `KotlinBase` 클래스를 상속하는 Swift 클래스로 변환됩니다.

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

Objective-C 클래스를 상속하는 Kotlin 클래스는 export되지 않습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| Kotlin 클래스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 인터페이스 {id="interfaces"}

Kotlin 인터페이스는 Swift 프로토콜로 export됩니다. 구체적인 타입이 달라질 수 있는 값이 필요한 경우 `any Repository`와 같은 existential 타입을 사용하세요. Export된 Kotlin 인터페이스를 Swift에서 구현하려면 `KotlinBase`를 상속하고 해당 프로토콜을 준수(conform)해야 합니다. Swift 구조체(struct)와 열거형(enum)은 Kotlin 인터페이스를 준수할 수 없습니다.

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

Kotlin의 `fun interface` 선언 역시 프로토콜이 됩니다. Swift export는 구현체를 생성할 수 있도록 클로저를 받는 소문자 팩토리 함수를 제공합니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| Kotlin 인터페이스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Interfaces.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InterfacesView.swift) |
| Swift에서 구현된 Kotlin 인터페이스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

엔드투엔드(end-to-end) 패턴은 [언어 간 상속](#cross-language-inheritance)을 참조하세요.

### open 및 abstract 클래스 {id="open-and-abstract-classes"}

Kotlin의 `open` 및 `abstract` 클래스는 open Swift 클래스로 export됩니다. Swift에서 이를 서브클래싱할 수 있으며, Kotlin `open` 멤버를 오버라이드하면 Swift 구현으로 다시 디스패치됩니다. Swift는 추상(abstract) Kotlin 멤버를 반드시 오버라이드하도록 요구하지 않습니다. 서브클래스는 컴파일되지만 구현되지 않은 멤버를 호출하면 런타임에 실패합니다. `open`이 아닌 Kotlin 멤버를 오버라이드하면 런타임에 실패할 수 있으며, Kotlin `protected` 멤버는 Swift에서 접근할 수 없습니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| Kotlin open 및 abstract 클래스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

엔드투엔드 패턴은 [언어 간 상속](#cross-language-inheritance)을 참조하세요.

### 데이터 클래스 {id="data-classes"}

Kotlin 데이터 클래스는 Swift 클래스로 export됩니다. `toString()`, `equals()`, `hashCode()` 멤버는 각각 `description`, `isEqual(_:)`(및 Swift 동등성 연산), `hash`에 매핑됩니다. 생성된 `copy` 메서드는 모든 생성자 인자를 필요로 하며, 생략된 인자에 대해 Kotlin의 기본값을 제공하지 않습니다. Kotlin의 `componentN()` 함수는 export되지 않습니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 데이터 클래스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 객체 {id="objects"}

객체(Object)는 private `init`과 static `shared` 접근자를 가진 Swift 클래스로 변환됩니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 객체 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 동반 객체 {id="companion-objects"}

Kotlin 동반 객체(Companion object)는 컴패니언 타입의 `shared` 프로퍼티를 통해 접근할 수 있는 싱글톤 객체로 export됩니다.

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

이름이 지정된 동반 객체는 선언된 이름을 사용합니다. `object`는 봉인된(sealed) 계층 구조 내의 하위 타입이 될 수도 있습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 동반 객체 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 타입 별칭 {id="type-aliases"}

Kotlin 타입 별칭(Type alias)은 그대로 export됩니다.

```kotlin
// Kotlin
typealias MyInt = Int
```

```swift
// Swift
public typealias MyInt = Swift.Int32
```

### 열거형 {id="enums"}

Kotlin `enum class` 선언은 일반적인 네이티브 Swift `enum` 타입으로 export됩니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 열거형 클래스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Enums.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/EnumsView.swift) |

### 봉인된 클래스 및 인터페이스 {id="sealed-classes-and-interfaces"}

Kotlin에서 정의된 봉인된(sealed) 계층 구조는 Swift 열거형에 매핑되어 철저한(exhaustive) `switch` 문을 사용할 수 있게 해줍니다.

Swift export는 각 봉인된 타입에 `sealedType()` 메서드를 생성합니다. 이 메서드는 봉인된 계층 구조의 직계 하위 클래스와 일치하는 케이스들을 갖는 Swift enum을 반환합니다. 더 깊은 계층 구조와 매칭하기 위해 이러한 호출을 중첩할 수 있습니다.

예를 들어, Kotlin에서 클래스 계층 구조를 갖는 봉인된 인터페이스를 선언합니다.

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

Swift 측에서는 `default` 케이스 없이 철저한 `switch`를 사용할 수 있습니다.

```swift
// Swift
let shape = createCircle()

let name = switch shape.sealedType() {
    case let .circle(type): "It's a \(type.value)"
    case let .rectangle(type): "It's a \(type.value)"
}
// name == "It's a Circle"
```

`switch`가 철저하기 때문에 봉인된 계층 구조에 새로운 하위 클래스가 추가되면 컴파일러가 경고를 표시하므로, `switch`에서 `default` 케이스에 의존하는 대신 즉시 해당 변경 사항을 처리할 수 있습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 봉인된 클래스 및 인터페이스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SealedTypes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SealedTypesView.swift) |

### 내부 및 중첩 클래스 {id="inner-and-nested-classes"}

Kotlin 중첩 클래스는 `Outer.Nested()`와 같이 감싸고 있는 Swift 타입을 통해 접근할 수 있습니다. Kotlin `inner` 클래스는 외부 클래스의 인스턴스도 필요로 하므로, Swift export는 이를 `outer__` 초기화 인자로 노출합니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 내부 및 중첩 클래스 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 함수 {id="functions"}

Swift export는 Kotlin 함수 이름을 보존하며, Kotlin 매개변수 이름을 Swift 인자 레이블(argument label)로 사용합니다. Kotlin 타입은 이에 해당하는 Swift 타입으로 매핑됩니다.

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

루트 패키지 외부에서 선언된 확장 함수의 경우 수신 객체(receiver)가 첫 번째 Swift 인자가 됩니다. 루트 패키지 매핑에 대해서는 [확장](#extensions)을 참조하세요.

Swift export는 Swift 측에서 Kotlin의 기본 인자 값(default argument value)을 적용하지 않습니다. 기본값이 있는 인자를 포함하여 모든 인자를 반드시 전달해야 하며, 해당 인자를 생략한 코드는 컴파일되지 않습니다. 더 적은 인자로 함수를 호출하려면 Kotlin 오버로드를 제공해야 합니다. 오버로드는 Kotlin 이름과 레이블을 유지하므로 Swift 타입 캐스트를 사용하여 숫자 리터럴의 모호성을 해결해야 할 수 있습니다.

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

Kotlin 값 클래스(Value class)는 기본 값으로 소거(erase)되는 대신 래퍼 클래스로 export됩니다. 예를 들어 다음과 같은 Kotlin 선언이 있을 때, Swift 코드는 `String`을 사용하여 팩토리를 호출하고 `Email` 래퍼를 반환받습니다.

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

Kotlin 함수가 `Email`을 필요로 하는 경우 원시 `String`이 아니라 Swift에서 `Email` 래퍼를 전달해야 합니다.

Kotlin 람다 매개변수는 `@escaping` Swift 클로저로 export됩니다. 클로저를 인라인으로 전달하거나 후행 클로저(trailing closure) 구문을 사용할 수 있습니다. 함수 타입을 반환하는 함수는 Swift 클로저를 반환합니다. 수신 객체가 있는 람다(Receiver lambda)는 Kotlin 수신 객체를 첫 번째 클로저 매개변수로 받습니다.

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

Kotlin [`vararg`](functions.md#variable-number-of-arguments-varargs) 매개변수는 Swift 가변 매개변수(variadic parameter)로 매핑됩니다.

```kotlin
// Kotlin
fun log(vararg messages: String)
```

```swift
// Swift
log(messages: "one", "two")
```

Kotlin 연산자는 지원되는 경우 Swift 연산자로 매핑됩니다. 예를 들어 `plus`는 `a + b`, `get`은 `a[index]`, `invoke`는 `a()`로 사용할 수 있습니다. Kotlin 선언 규칙에 대한 자세한 내용은 [연산자 오버로딩](operator-overloading.md)을 참조하세요.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 최상위 함수, 오버로드, `vararg` 및 기본 인자 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 함수 타입 및 람다 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/FunctionTypes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/FunctionTypesView.swift) |
| 수신 객체가 있는 람다 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ReceiverLambdas.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ReceiverLambdasView.swift) |
| 인라인 함수 및 `crossinline` 람다 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| 연산자 함수 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Operators.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/OperatorsView.swift) |
| 컨텍스트 매개변수 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ContextParameters.kt) | — |

### 프로퍼티 {id="properties"}

Kotlin 프로퍼티는 Swift 프로퍼티로 변환됩니다.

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

`private set`을 가진 Kotlin 프로퍼티는 Swift에서 읽기 전용(read-only)이 됩니다. 최상위 프로퍼티는 최상위 함수와 마찬가지로 해당 패키지 네임스페이스를 통해 사용할 수 있습니다.

> `NSObject`에서 상속된 멤버와의 충돌을 피하기 위해 `description`, `debugDescription`, `hash` 또는 `hashValue`라는 이름의 멤버 프로퍼티는 제외됩니다. Swift export는 경고를 표시하지 않으며 이러한 이름에 접근하는 Swift 코드는 계속 컴파일되지만 상속된 `NSObject` 멤버를 호출합니다. 이를 해결하려면 Kotlin 프로퍼티의 이름을 바꾸거나 `@ObjCName(swiftName = "...")`을 사용하여 다른 Swift 이름으로 export하세요.
>
{style="note"}

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 최상위 프로퍼티 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| `private set` 및 `lateinit`을 포함한 멤버 프로퍼티 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 생성자 {id="constructors"}

생성자는 Swift 이니셜라이저로 변환됩니다.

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

Swift가 이니셜라이저를 호출할 때 Kotlin 기본 인자 값은 적용되지 않습니다. 모든 인자를 전달해야 합니다. `@Throws`로 표시된 생성자는 throwing 이니셜라이저로 export되며 `try`를 사용하여 호출합니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 기본 생성자, 보조 생성자 및 값 클래스 생성자 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |
| 예외를 던지는(Throwing) 생성자 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

### 확장 {id="extensions"}

루트 패키지 또는 `rootPackage`로 선택된 패키지에 선언된 확장은 Swift 확장이 됩니다. 다른 Kotlin 패키지에 선언된 확장은 수신 객체를 첫 번째 인자로 받는 해당 패키지 네임스페이스의 정적 함수로 export됩니다. 이는 일반 Kotlin 클래스, `String`과 같은 플랫폼 클래스, 동반 객체에 대한 확장을 포함하여 확장 함수와 확장 프로퍼티 모두에 적용됩니다. 루트 패키지 외부에서는 이들 모두를 패키지 네임스페이스를 통해 정적 함수나 getter로 호출합니다.

```kotlin
// Kotlin, rootPackage 내에서 선언됨
fun String.shout(): String = uppercase()
```

```kotlin
// Kotlin, com.example.extensions 패키지 내에서 선언됨
package com.example.extensions

fun String.whisper(): String = lowercase()
```

```swift
// Swift, "com.example"이 rootPackage인 경우
let loud = "hello".shout()
let quiet = extensions.whisper("HELLO")
```

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 확장 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Extensions.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExtensionsView.swift) |

### 어노테이션 {id="annotations"}

| Kotlin 어노테이션 | Swift export 동작 |
| ----------------------------| --------------------------------------------------------------------------------------------------------------------------------|
| `@ObjCName(name, swiftName)` | export된 선언의 이름을 변경합니다. `swiftName`이 우선 적용됩니다. |
| `@HiddenFromObjC` | 선언을 Swift export에서 숨깁니다. 해당 선언에 대한 참조는 사용할 수 없는 스텁(stub)이 될 수 있습니다. |
| `@ShouldRefineInSwift` | 무시됩니다. 선언은 일반적인 이름으로 export되며 Swift에서 정제(refine)되지 않습니다. |
| `@Deprecated` | `WARNING`은 지원 중단(deprecation) 속성을 추가하고, `ERROR`는 선언을 사용할 수 없게 만들며, `HIDDEN`은 선언을 생략합니다. |
| `@RequiresOptIn` | 공개 opt-in API를 `@_spi(Marker)`로 export합니다. `@_spi(Marker) import Shared` 형태로 임포트합니다. 비공개 마커는 export되지 않습니다. |
| `@Throws` | [오류 처리](#error-handling)를 위한 Swift `throws`를 추가합니다. |

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 어노테이션 및 KDoc | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Annotations.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/AnnotationsView.swift) |

### 가시성 {id="visibility"}

공개(public) 선언만 export되는 Swift API의 일부가 됩니다. Kotlin `internal` 및 `private` 선언은 Swift에서 사용할 수 없습니다. Kotlin `protected` 멤버 또한 Swift 하위 클래스를 포함하여 Swift에서 볼 수 없습니다.

## 타입 {id="types"}

### 기본 타입 및 문자열 {id="primitive-types-and-strings"}

Kotlin 기본 타입은 이에 해당하는 Swift 타입으로 매핑됩니다. Kotlin `Int`는 Swift `Int`가 아니라 `Int32`로 매핑됩니다. Swift에서 호출하는 Kotlin 함수에 전달하기 전에 Swift `Int` 값을 `Int32`로 변환해야 합니다. Kotlin `Char`는 Swift `Character`가 아니라 `Unicode.UTF16.CodeUnit`으로 매핑됩니다. 부호 없는(Unsigned) Kotlin 타입은 부호 없는 Swift 대응 타입을 유지합니다.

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

Swift 및 Kotlin 문자열은 경계를 넘어갈 때 복사됩니다. 두 언어 간의 객체 동일성에 의존하지 마세요. Kotlin `Any`는 기본 타입, 문자열, 컬렉션 및 Kotlin 객체 값이 지원하는 브리지 프로토콜인 `any _KotlinBridgeable`에 매핑됩니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 기본 타입, 문자열 및 `Any` | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 널 가능성 {id="nullability"}

Kotlin의 널 가능(nullable) 타입은 Swift 옵셔널로 직접 매핑됩니다. Swift export는 널 가능한 기본 타입을 래퍼 타입으로 박싱하지 않습니다. `Int?`는 Swift 옵셔널인 `Int32?`로 표현되며, 널 가능한 프로토콜 값은 `(any Repo)?`로 작성할 수 있습니다.

```kotlin
// Kotlin
fun accept(value: Int?): String? = value?.toString()
```

```swift
// Swift
let result: String? = accept(value: Optional<Int32>.some(42))
```

이 예제에서 명시적인 `Optional<Int32>.some(42)` 구문은 경계를 넘는 정확한 값을 보여줍니다. 일반적인 Swift 코드에서는 옵셔널 타입이 추론되는 위치에 `42`를 직접 사용할 수 있습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 널 가능성 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 컬렉션 {id="collections"}

Kotlin의 읽기 전용 컬렉션 타입은 네이티브 Swift 컬렉션에 매핑됩니다. Swift export는 경계를 넘어갈 때 컬렉션 값을 복사합니다.

| Kotlin | Swift |
| -----------------------| ------------------------------------------|
| `List<T>` | `[T]` |
| `Set<T>` | `Set<T>` |
| `Map<K, V>` | `[K: V]` |
| `IntRange`, `LongRange` | `ClosedRange<Int32>`, `ClosedRange<Int64>` |
| `OpenEndRange<Int>` | `Range<Int32>` |

예를 들어 `List<Int>`는 `[Int32]`가 됩니다. `Map<Any, V>`는 `AnyHashable` 키를 사용합니다. Kotlin `Array<T>` 및 기본 타입 배열은 Swift에서 생성할 수 없는 불투명한(opaque) `ExportedKotlinPackages.kotlin.Array` 타입으로 매핑됩니다.

> `MutableList`, `MutableSet`, `MutableMap`은 지원되지 않습니다. `List`, `Set` 또는 `Map`을 상속하는 타입은 export 중에 무시되며([KT-80416](https://youtrack.jetbrains.com/issue/KT-80416)), Swift 측에서 인스턴스화할 수 없습니다([KT-80417](https://youtrack.jetbrains.com/issue/KT-80417)).
>
{style="warning"}

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 컬렉션, 범위 및 배열 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Collections.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CollectionsView.swift) |

### 제네릭 {id="generics"}

Swift export는 Kotlin 제네릭 타입 매개변수를 소거(erase)합니다. 생성된 Swift API는 Kotlin 타입 인자를 유지하지 않으므로 제네릭 결과를 예상되는 Swift 타입으로 다시 캐스팅해야 합니다. 바운드가 없는 `T`는 `(any _KotlinBridgeable)?`로 표현되며, 상한(bound)이 있는 타입 매개변수는 해당 상한으로 표현됩니다. 예를 들어 `Shape`로 바운드된 매개변수는 `Shape` 구현체를 허용하지만 Swift는 관련 없는 타입을 거부합니다.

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

Kotlin 스타 프로젝션(star projection)과 변성(variance)은 Swift 제네릭 타입 인자를 추가하지 않습니다. Swift는 소거된 타입을 사용하며, 변성 형태 간의 캐스트로도 소거된 타입은 변경되지 않습니다.

일부 제네릭 선언은 전혀 export되지 않습니다.

* 실체화된(reified) 함수.
* F-bounded 및 다중 상한(multiple upper bound) 제네릭 선언.
* `Box<String>`과 같이 구체적인 타입으로 인스턴스화된 제네릭 클래스를 매개변수 타입으로 갖는 함수. 이러한 타입을 컬렉션의 요소로 사용하는 매개변수 역시 빌드에 실패할 수 있습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 제네릭 클래스 및 함수 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Generics.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericsView.swift) |
| 실체화된 함수 및 구체적 타입 래퍼 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| 제네릭 타입을 위한 비제네릭 래퍼 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/GenericWrappers.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericWrappersView.swift) |

### kotlin.Nothing {id="kotlin-nothing"}

Kotlin `Nothing` 타입은 `Never` 타입으로 변환됩니다. `Unit` 값은 Swift의 빈 튜플 `()`에 매핑되며, `Nothing`/`Never`의 값은 생성할 수 없습니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| `kotlin.Nothing` | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### 플랫폼 및 cinterop 타입 {id="platform-and-cinterop-types"}

Foundation 및 UIKit 타입은 `NSDate` 및 `UIViewController`와 같이 Swift 이름을 유지하며, 생성된 모듈은 해당 프레임워크를 임포트합니다. Objective-C 프로토콜은 `any NSCopying`과 같이 Objective-C/Swift 이름을 유지합니다.

C 구조체, C 열거형, `NSTimeInterval`과 같은 플랫폼 타입 별칭, POSIX 또는 Darwin 타입은 Swift export를 통해 사용할 수 없습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 플랫폼별 `expect` 선언 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Platform.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/PlatformView.swift) |

## 패키지 {id="packages"}

Kotlin 패키지는 이름 충돌을 방지하기 위해 중첩된 Swift 열거형(enum)으로 변환됩니다.

```kotlin
// Kotlin
// foo.bar 패키지의 bar.kt 파일
fun callMeMaybe() {}
```

```kotlin
// Kotlin
// foo.baz 패키지의 baz.kt 파일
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

최상위 함수와 프로퍼티는 해당 패키지 enum의 정적 멤버가 됩니다. Swift export는 `FileNameKt` 클래스를 생성하지 않습니다. `ExportedKotlinPackages`는 패키지 네임스페이스를 제공하며 일반적으로 다시 export되므로 `foo.bar.callMeMaybe()`와 같이 작성할 수 있습니다. 패키지 이름이 Swift 타입, 모듈 또는 로컬 변수와 충돌하는 경우 정규화된(fully qualified) `ExportedKotlinPackages` 이름을 사용하세요.

`rootPackage = "com.example"`을 설정하면 해당 정확한 패키지에 있는 선언도 모듈 레벨에서 사용할 수 있습니다. 하위 패키지는 `feature.Foo`와 같이 네임스페이스 형태로 사용할 수 있습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| `rootPackage`를 사용한 최상위 선언 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 여러 Gradle 모듈에서 export된 선언 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Modules.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ModulesView.swift) |

## 동시성 {id="concurrency"}

### 일시 중단 함수 {id="suspending-functions"}

Swift에서 일시 중단(suspending) Kotlin 코드를 호출할 수 있습니다. Kotlin [일시 중단 함수](coroutines-basics.md#suspending-functions) 및 일시 중단 함수 타입은 Swift의 `async` 대응물로 export됩니다.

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

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 일시 중단 함수 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### Flow {id="flows"}

`kotlinx.coroutines`의 flow를 Swift의 [`AsyncSequence`](https://developer.apple.com/documentation/Swift/AsyncSequence)로 export할 수 있습니다.

```kotlin
// Kotlin
// Flow를 export할 때 String 타입을 유지함
fun flowOfStrings(): Flow<String> = flowOf("hello", "any", "world")
```

```swift
// Swift
var actual: [String] = []

// Kotlin으로부터 String 타입을 추론함
for try await element in flowOfStrings().asAsyncSequence() {
    actual.append(element)
}
```

`Flow<T>`의 경우 Swift export는 타입이 지정된 `any KotlinTypedFlow<T>` 래퍼도 제공합니다. 더 낮은 수준의 API도 사용할 수 있습니다. `emit` 메서드가 `async throws`인 Swift `FlowCollector` 구현체를 사용하여 `collect(collector:)`를 호출할 수 있습니다.

`StateFlow<T>`는 타입이 지정된 `.value`를 갖는 `KotlinTypedStateFlow<T>`로 노출됩니다. `SharedFlow`는 타입이 지정된 `replayCache`를 갖는 `KotlinTypedSharedFlow` 래퍼를 통해 노출됩니다. `MutableStateFlow<T>`는 읽기 및 쓰기가 가능한 `.value`와 `compareAndSet`을 노출하며, `MutableSharedFlow`는 `emit(value:)` 및 `tryEmit(value:)`를 노출합니다. Swift는 Kotlin flow를 직접 생성할 수 없습니다. Flow를 생성하여 반환하는 Kotlin 빌더를 노출해야 합니다. 예를 들어 `MutableStateFlow<String>`을 반환하고 Swift에서 해당 `.value`를 설정할 수 있습니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| `StateFlow` 및 `SharedFlow`를 포함한 Flow | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |
| Swift에서 구현된 Kotlin flow | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

### 취소 {id="cancellation"}

일시 중단 함수를 호출하거나 flow를 collect하는 Swift `Task`를 취소하면 Kotlin 코루틴도 취소됩니다. Kotlin 일시 중단 함수는 `async throws`로 export되므로 `try await`로 호출해야 하며, 취소는 Swift에 `CancellationError`로 보고됩니다.

`asAsyncSequence()`를 사용하여 flow를 collect하면 `Flow.collect`를 실행하는 Kotlin `Job`이 시작됩니다. 이를 감싸고 있는 Swift `Task`를 취소하면 해당 collection도 취소됩니다. Swift export는 취소 후 Kotlin `Job`을 await하지 않으므로 Kotlin `finally`의 정리(cleanup) 작업이 동시에 실행되어 Swift `Task`가 완료된 후에도 계속될 수 있습니다.

```swift
// Swift
let task = Task {
    for try await tick in ticks().asAsyncSequence() {
        print("tick \(tick)")
    }
}

task.cancel()
_ = await task.result
// Swift Task는 종료되었지만 Kotlin의 정리 작업은 여전히 실행 중일 수 있습니다.
```

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 일시 중단 함수 및 flow의 취소 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### 코루틴 디스패처 {id="coroutine-dispatchers"}

기본적으로 Swift에서 Kotlin 일시 중단 함수를 호출하거나 `asAsyncSequence` 함수를 사용할 때, Kotlin은 [`Dispatchers.Default`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-default.html) 디스패처를 사용하는 코루틴 컨텍스트를 생성하고 export된 코드를 그곳에서 실행합니다.

export된 코드를 [다른 디스패처](coroutines-basics.md#coroutine-dispatchers)에서 실행하려면 `withContext()` 함수를 사용하여 Kotlin에서 코루틴 컨텍스트를 전환하세요. 예를 들면 다음과 같습니다.

```kotlin
suspend fun runOnMain(): Int = withContext(Dispatchers.Main) {
    delay(10L)
    42
}
```

## 오류 처리 {id="error-handling"}

`@Throws`로 어노테이션이 지정된 함수와 생성자는 Swift `throws` 선언으로 export됩니다. `do` 블록 내에서 `try`를 사용하여 호출하세요. `kotlin.Throwable`은 `Swift.Error`를 준수하므로 구체적인 타입으로 export된 Kotlin 예외를 catch할 수 있습니다.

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

다음 사항에 유의하세요.

* 발생한 Kotlin 예외 타입이 export되지 않은 경우 Swift는 이를 `KotlinRuntimeSupport.KotlinError`로 수신합니다.
* 일시 중단 함수가 아닌 함수가 예외를 던지더라도 `@Throws` 어노테이션이 없다면 `try` 호출이 필요하지 않습니다. 처리되지 않은(uncaught) 예외는 프로세스를 종료하므로 예상되는 모든 예외에는 `@Throws` 어노테이션을 지정하도록 하세요.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| 예외 및 `@Throws` | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

## 언어 간 상속 {id="cross-language-inheritance"}

Swift export는 언어 간 상속을 지원합니다. 이 기능의 일반적인 사용 사례는 Kotlin에서 계약(contract)을 정의하고 Swift 측에서 플랫폼별 구현을 제공하는 [역방향 임포트(reverse import)](native-lib-import-stability.md#swift-library-import) 패턴입니다. 이는 Kotlin으로 직접 가져올 수 없는 순수 Swift 라이브러리를 사용해야 할 때 특히 유용합니다.

이 패턴을 구현하려면 Kotlin 인터페이스와 이를 허용하는 함수를 선언합니다. Swift 측에서는 Kotlin 런타임의 `KotlinBase` 클래스를 직접 상속하고 export된 프로토콜을 준수하는 클래스를 생성합니다. 순수 Swift 라이브러리를 사용하여 인터페이스를 구현하고 해당 객체를 Kotlin으로 다시 전달합니다. 예를 들어 CryptoKit 라이브러리의 경우 다음과 같이 작성합니다.

1. Kotlin 측에서 인터페이스와 이를 받는 함수를 선언합니다.

    ```kotlin
    // Kotlin
    interface CryptoProvider {
        fun hashMD5(input: String): String
    }

    fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)
    ```

2. Swift 측에서는 `KotlinBase`를 상속하고, 순수 Swift 라이브러리를 사용하여 인터페이스를 구현한 후 객체를 Kotlin으로 다시 전달합니다.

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

    // Kotlin 함수를 호출하면 Swift의 hashMD5()가 다시 호출됩니다.
    print(processHash(provider: provider, input: "Hello, world!"))
    ```

Kotlin이 Swift 객체를 전달받으면 일반적인 Kotlin 인터페이스 구현체처럼 취급하여 Swift 코드를 직접 호출합니다.

Swift export 샘플에서 예제를 확인하세요.

| 예제 | Kotlin 측 | Swift 측 |
|---|---|---|
| Kotlin 계약 | [Kotlin 측](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift 측](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

## 다음 단계 {id="what-s-next"}

* [프로젝트에 Swift export 설정하기](native-swift-export-setup.md)
* [Objective-C interop에서 Swift export로 마이그레이션하기](native-swift-export-migration-guide.md)