[//]: # (title: KotlinとSwift間のマッピング)
<primary-label ref="beta"/>

<show-structure depth="1"/>

Swift export は、Kotlinの宣言と型を対応するSwiftのものへとマッピングします。
以下の表は、Kotlinの概念がSwiftにどのようにマッピングされるかを示しています。

| Kotlin                                                            | Swift                          |
|-------------------------------------------------------------------|-------------------------------------------------------------|
| [`class`](#classes)                                               | `class`                        |
| [`object`](#objects)                                              | `shared` プロパティを持つ `class` |
| [`enum class`](#enums)                                            | `enum`                         |
| [`sealed` 階層](#sealed-classes-and-interfaces)                    | 各sealed型の `sealedType()` メソッドで構築された `enum` |
| [`typealias`](#type-aliases)                                      | `typealias`                    |
| [`interface`](#interfaces)                                        | `protocol`                     |
| [関数](#functions)                                                | 関数                           |
| [`vararg`](#functions)                                            | 可変長引数                     |
| [Value クラス](#functions)                                        | ラッパークラス                 |
| [拡張](#extensions)                                               | Swiftの拡張（extension）または静的関数 |
| [`suspend fun`](#suspending-functions)                            | `async`                        |
| [`kotlinx.coroutines` flows](#flows)                              | `AsyncSequence`                |
| [`Throwable`](#error-handling)                                    | `Swift.Error`                  |
| [プロパティ](#properties)                                         | プロパティ                     |
| [コンストラクタ](#constructors)                                   | イニシャライザ                 |
| [パッケージ](#packages)                                           | ネストされたenum               |
| [`String`](#primitive-types-and-strings)                           | `String`                       |
| [`List`, `Set`, `Map`](#collections)                              | `[T]`, `Set<T>`, `[K: V]`       |
| [`T?`](#nullability)                                              | `T?`                           |
| [アノテーション](#annotations)                                     | Swift属性およびDocC            |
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
| KDoc | DocCの `///` コメント |

このページで説明されているマッピングを備えた実行可能なKotlin Multiplatformのサンプルプロジェクトである、[`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) もぜひご確認ください。以下の各セクションには、Kotlinの宣言とそれらを使用するSwiftコードへのリンクが記載されています。

## 宣言 {id="declarations"}

### クラス {id="classes"}

`class Foo()` のように `Any` を直接継承するfinalなKotlinクラスは、特別な `KotlinBase` クラスを継承するSwiftクラスへと変換されます：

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

Objective-Cクラスをサブクラス化しているKotlinクラスはエクスポートされません。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| Kotlinクラス | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### インターフェース {id="interfaces"}

KotlinのインターフェースはSwiftプロトコルとしてエクスポートされます。具体的な型が変化する可能性のある値が必要な場合は、`any Repository` のようなイグジステンシャル型（existential）を使用します。エクスポートされたKotlinインターフェースをSwiftで実装するには、`KotlinBase` を継承してプロトコルに準拠します。なお、Swiftの構造体（struct）や列挙型（enum）はKotlinインターフェースに準拠できません。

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

Kotlinの `fun interface` 宣言もプロトコルになります。Swift export は、実装を作成するためにクロージャを受け取る小文字のファクトリ関数を提供します：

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| Kotlinインターフェース | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Interfaces.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InterfacesView.swift) |
| Swiftで実装されたKotlinインターフェース | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

エンドツーエンドのパターンについては、[言語間の継承](#cross-language-inheritance) を参照してください。

### Openクラスと抽象クラス {id="open-and-abstract-classes"}

Kotlinの `open` クラスおよび `abstract` クラスは、openなSwiftクラスとしてエクスポートされます。これらはSwiftからサブクラス化でき、Kotlinの `open` メンバーをオーバーライドするとSwiftの実装にディスパッチされます。SwiftではKotlinの抽象メンバーのオーバーライドは必須とされていません。サブクラスはコンパイルされますが、未実装のメンバーを呼び出すと実行時に失敗します。また、`open` ではないKotlinメンバーをオーバーライドすると実行時に失敗する可能性があり、Kotlinの `protected` メンバーにはSwiftからアクセスできません。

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| Kotlinのopenクラスと抽象クラス | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

エンドツーエンドのパターンについては、[言語間の継承](#cross-language-inheritance) を参照してください。

### データクラス {id="data-classes"}

KotlinのデータクラスはSwiftクラスとしてエクスポートされます。それらの `toString()`、`equals()`、`hashCode()` メンバーは、それぞれ `description`、`isEqual(_:)`（およびSwiftの等価性）、`hash` にマッピングされます。生成された `copy` メソッドはすべてのコンストラクタ引数を必要とし、省略された引数に対してKotlinのデフォルト値を提供することはありません。Kotlinの `componentN()` 関数はエクスポートされません。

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| データクラス | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### オブジェクト {id="objects"}

オブジェクトは、プライベートな `init` と静的な `shared` アクセサを持つSwiftクラスに変換されます：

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| オブジェクト | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### コンパニオンオブジェクト {id="companion-objects"}

Kotlinのコンパニオンオブジェクトは、コンパニオン型の `shared` プロパティを介してアクセス可能なシングルトンオブジェクトとしてエクスポートされます：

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

名前付きコンパニオンは、宣言された名前を使用します。また、`object` はsealed階層のサブタイプになることもできます。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| コンパニオンオブジェクト | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 型エイリアス {id="type-aliases"}

Kotlinの型エイリアスはそのままエクスポートされます：

```kotlin
// Kotlin
typealias MyInt = Int
```

```swift
// Swift
public typealias MyInt = Swift.Int32
```

### Enum {id="enums"}

Kotlinの `enum class` 宣言は、ネイティブなSwiftの通常の `enum` 型としてエクスポートされます：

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| Enumクラス | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Enums.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/EnumsView.swift) |

### Sealedクラスおよびインターフェース {id="sealed-classes-and-interfaces"}

Kotlinで定義されたsealed階層はSwiftのenumにマッピングされ、網羅的な（exhaustive）`switch` 文を使用できるようになります。

Swift export は、各sealed型に `sealedType()` メソッドを生成します。このメソッドは、sealed階層の直接のサブクラスに対応するケースを持つSwiftのenumを返します。これらの呼び出しをネストすることで、より深いレベルの階層とマッチングさせることも可能です。

例えば、Kotlinでクラス階層を持つsealedインターフェースを宣言します：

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

Swift側では、`default` ケースなしで網羅的な `switch` を使用できます：

```swift
// Swift
let shape = createCircle()

let name = switch shape.sealedType() {
    case let .circle(type): "It's a \(type.value)"
    case let .rectangle(type): "It's a \(type.value)"
}
// name == "It's a Circle"
```

この `switch` は網羅的であるため、sealed階層に新しいサブクラスが追加された場合にコンパイラが警告を出します。これにより、`switch` の `default` ケースに頼ることなく、即座に対応できます。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| Sealedクラスおよびインターフェース | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SealedTypes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SealedTypesView.swift) |

### インナークラスとネストされたクラス {id="inner-and-nested-classes"}

Kotlinのネストされたクラスは、それを囲むSwift型を介して利用できます（例: `Outer.Nested()`）。Kotlinの `inner` クラスには、それを囲むクラスのインスタンスも必要です。Swift export はこれを `outer__` イニシャライザ引数として公開します。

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| インナークラスとネストされたクラス | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### 関数 {id="functions"}

Swift export はKotlinの関数名を保持し、Kotlinのパラメータ名をSwiftの引数ラベルとして使用します。Kotlinの型は対応するSwiftの型にマッピングされます：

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

ルートパッケージ外で宣言された拡張関数の場合、レシーバが最初のSwift引数になります。ルートパッケージのマッピングについては、[拡張機能](#extensions) を参照してください。

Swift export は、Swift側でKotlinのデフォルト引数値を適用しません。デフォルト値を持つ引数も含め、すべての引数を渡す必要があります。そのような引数を省略したコードはコンパイルされません。より少ない引数で関数を呼び出すには、Kotlin側でオーバーロードを提供してください。オーバーロードはKotlinの名前とラベルを維持するため、数値リテラルのあいまいさを解消するためにSwiftの型キャストが必要になる場合があります：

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

Kotlinのvalueクラスは、基底の値にインライン化（消去）されるのではなく、ラッパークラスとしてエクスポートされます。例えば、以下のKotlin宣言がある場合、Swiftコードは `String` を渡してファクトリを呼び出し、`Email` ラッパーを受け取ります：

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

Kotlin関数が `Email` を期待している場合は、生の `String` ではなくSwiftから `Email` ラッパーを渡してください。

Kotlinのラムダパラメータは、`@escaping` Swiftクロージャとしてエクスポートされます。クロージャをインラインで渡すことも、末尾クロージャ構文（trailing-closure syntax）を使用することもできます。関数型を返す関数はSwiftクロージャを返します。レシーバ付きラムダは、Kotlinのレシーバをクロージャの最初のパラメータとして受け取ります：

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

Kotlinの [`vararg`](functions.md#variable-number-of-arguments-varargs) パラメータはSwiftの可変長引数にマッピングされます：

```kotlin
// Kotlin
fun log(vararg messages: String)
```

```swift
// Swift
log(messages: "one", "two")
```

Kotlinの演算子は、サポートされている場所ではSwiftの演算子にマッピングされます。例えば、`plus` は `a + b` として、`get` は `a[index]` として、`invoke` は `a()` として利用できます。Kotlinの宣言ルールの詳細については、[演算子オーバーロード](operator-overloading.md) を参照してください。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| トップレベル関数、オーバーロード、`vararg`、デフォルト引数 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 関数型とラムダ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/FunctionTypes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/FunctionTypesView.swift) |
| レシーバ付きラムダ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ReceiverLambdas.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ReceiverLambdasView.swift) |
| インライン関数と `crossinline` ラムダ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| 演算子関数 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Operators.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/OperatorsView.swift) |
| コンテキストパラメータ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/ContextParameters.kt) | — |

### プロパティ {id="properties"}

KotlinのプロパティはSwiftのプロパティへと変換されます：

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

`private set` を持つKotlinプロパティは、Swiftからは読み取り専用になります。トップレベルプロパティは、トップレベル関数と同様にパッケージの名前空間を介して利用できます。

> `NSObject` から継承されるメンバーとの競合を避けるため、`description`、`debugDescription`、`hash`、`hashValue` という名前のメンバープロパティは除外されます。Swift export は警告を発せず、これらの名前にアクセスするSwiftコードはコンパイルされますが、継承された `NSObject` メンバーが呼び出されることに注意してください。これを回避するには、Kotlinプロパティの名前を変更するか、`@ObjCName(swiftName = "...")` を使用して別のSwift名でエクスポートしてください。
>
{style="note"}

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| トップレベルプロパティ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| `private set` や `lateinit` を含むメンバープロパティ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |

### コンストラクタ {id="constructors"}

コンストラクタはSwiftのイニシャライザに変換されます：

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

Swiftがイニシャライザを呼び出す際、Kotlinのデフォルト引数値は適用されません。すべての引数を渡してください。`@Throws` が付けられたコンストラクタはthrowsイニシャライザとしてエクスポートされ、`try` を使用して呼び出します。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| プライマリ、セカンダリ、およびvalueクラスのコンストラクタ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Classes.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ClassesView.swift) |
| 例外をスローするコンストラクタ | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

### 拡張機能 {id="extensions"}

ルートパッケージ、または `rootPackage` で選択されたパッケージで宣言された拡張機能は、Swiftの拡張（extension）になります。他のKotlinパッケージで宣言された拡張機能は、そのパッケージの名前空間内の静的関数としてエクスポートされ、レシーバが最初の引数になります。これは、通常のKotlinクラス、`String` などのプラットフォームクラス、およびコンパニオンオブジェクトに対する拡張関数とプロパティに適用されます。ルートパッケージ外では、これらすべてをパッケージの名前空間を通じて静的関数またはゲッターとして呼び出します。

```kotlin
// Kotlin, rootPackage 内
fun String.shout(): String = uppercase()
```

```kotlin
// Kotlin, com.example.extensions パッケージ内
package com.example.extensions

fun String.whisper(): String = lowercase()
```

```swift
// Swift, "com.example" が rootPackage の場合
let loud = "hello".shout()
let quiet = extensions.whisper("HELLO")
```

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| 拡張機能 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Extensions.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExtensionsView.swift) |

### アノテーション {id="annotations"}

| Kotlinアノテーション | Swift export の動作 |
| ----------------------------| --------------------------------------------------------------------------------------------------------------------------------|
| `@ObjCName(name, swiftName)` | エクスポートされる宣言の名前を変更します。`swiftName` が優先されます。 |
| `@HiddenFromObjC` | Swift export から宣言を非表示にします。それらへの参照は利用できないスタブになる可能性があります。 |
| `@ShouldRefineInSwift` | 無視されます。宣言は通常の名前にエクスポートされ、Swiftでリファイン（洗練）されません。 |
| `@Deprecated` | `WARNING` は非推奨属性を追加し、`ERROR` は宣言を利用不可にし、`HIDDEN` は宣言を除外します。 |
| `@RequiresOptIn` | パブリックなオプトインAPIを `@_spi(Marker)` を付けてエクスポートします。`@_spi(Marker) import Shared` でインポートします。パブリックでないマーカーはエクスポートされません。 |
| `@Throws` | [エラーハンドリング](#error-handling) のためにSwiftの `throws` を追加します。 |

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| アノテーションとKDoc | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Annotations.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/AnnotationsView.swift) |

### 可視性 {id="visibility"}

エクスポートされるSwift APIに含まれるのは、publicな宣言のみです。Kotlinの `internal` および `private` 宣言はSwiftからは利用できません。また、Kotlinの `protected` メンバーも、Swiftのサブクラスを含め、Swiftからは見えません。

## 型 {id="types"}

### プリミティブ型と文字列 {id="primitive-types-and-strings"}

Kotlinのプリミティブ型は、対応するSwiftの型にマッピングされます。Kotlinの `Int` はSwiftの `Int` ではなく `Int32` にマッピングされます。Swiftから呼び出すKotlin関数に値を渡す前に、Swiftの `Int` 値を `Int32` に変換してください。Kotlinの `Char` はSwiftの `Character` ではなく `Unicode.UTF16.CodeUnit` にマッピングされます。Kotlinの符号なし型は、符号なしのSwiftの対応型を維持します。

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

SwiftとKotlinの文字列は、言語境界をまたぐ際にコピーされます。両者の間のオブジェクト同一性には依存しないでください。
Kotlinの `Any` は、プリミティブ型、文字列、コレクション、およびKotlinオブジェクト値によってサポートされるブリッジプロトコルである `any _KotlinBridgeable` にマッピングされます。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| プリミティブ型、文字列、`Any` | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### Null許容性 {id="nullability"}

Kotlinのnull許容型はSwiftのオプショナル型に直接マッピングされます。Swift export はnull許容のプリミティブをラッパー型にボックス化しません。`Int?` はSwiftのオプショナル型 `Int32?` として表現され、null許容のプロトコル値は `(any Repo)?` と記述できます：

```kotlin
// Kotlin
fun accept(value: Int?): String? = value?.toString()
```

```swift
// Swift
let result: String? = accept(value: Optional<Int32>.some(42))
```

この例では、境界をまたぐ正確な値を示すために明示的な `Optional<Int32>.some(42)` 構文を使用していますが、通常のSwiftコードではオプショナル型が推論される場所であれば単に `42` を使用できます。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| Null許容性 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### コレクション {id="collections"}

Kotlinの読み取り専用コレクション型はネイティブなSwiftコレクションにマッピングされます。Swift export は境界を越えてコレクションの値をコピーします：

| Kotlin | Swift |
| -----------------------| ------------------------------------------|
| `List<T>` | `[T]` |
| `Set<T>` | `Set<T>` |
| `Map<K, V>` | `[K: V]` |
| `IntRange`, `LongRange` | `ClosedRange<Int32>`, `ClosedRange<Int64>` |
| `OpenEndRange<Int>` | `Range<Int32>` |

例えば、`List<Int>` は `[Int32]` になります。`Map<Any, V>` は `AnyHashable` のキーを使用します。Kotlinの `Array<T>` およびプリミティブ配列は、Swiftから構築できない不透明な（opaque）`ExportedKotlinPackages.kotlin.Array` 型にマッピングされます。

> `MutableList`、`MutableSet`、および `MutableMap` はサポートされていません。`List`、`Set`、または `Map` を継承する型はエクスポート中に無視され（[KT-80416](https://youtrack.jetbrains.com/issue/KT-80416)）、Swift側でインスタンス化することはできません（[KT-80417](https://youtrack.jetbrains.com/issue/KT-80417)）。
>
{style="warning"}

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| コレクション、範囲、配列 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Collections.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CollectionsView.swift) |

### ジェネリクス {id="generics"}

Swift export はKotlinのジェネリック型パラメータを型消去（erase）します。生成されたSwift APIはKotlinの型引数を保持しないため、ジェネリックな結果を期待されるSwiftの型にキャストして戻します。境界のない `T` は `(any _KotlinBridgeable)?` で表現され、境界のある型パラメータはその上限境界で表現されます。例えば、`Shape` で境界付けられたパラメータは `Shape` の実装を受け入れますが、Swiftは無関係な型を拒否します。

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

Kotlinのスター投影や変異性（variance）によってSwiftのジェネリック型引数が追加されることはありません。Swiftは消去された型を使用し、変異性の形式間でのキャストによってそれが変わることはありません。

一部のジェネリック宣言はまったくエクスポートされません：

* 具象化された型パラメータを持つ関数（reified functions）。
* F境界（F-bounded）および複数の上限境界を持つジェネリック宣言。
* `Box<String>` のように具体的な型でインスタンス化されたジェネリッククラスを型とするパラメータを持つ関数。そのような型をパラメータとするコレクションもビルドに失敗する可能性があります。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| ジェネリッククラスと関数 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Generics.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericsView.swift) |
| 具象化された関数と具象型ラッパー | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/InlineFunctions.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/InlineFunctionsView.swift) |
| ジェネリック型用の非ジェネリックラッパー | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/GenericWrappers.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/GenericWrappersView.swift) |

### kotlin.Nothing {id="kotlin-nothing"}

Kotlinの `Nothing` 型は `Never` 型に変換されます。`Unit` の値はSwiftの空のタプル `()` にマッピングされ、`Nothing`/`Never` の値を構築することはできません：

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| `kotlin.Nothing` | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |

### プラットフォーム型とcinterop型 {id="platform-and-cinterop-types"}

`NSDate` や `UIViewController` などのFoundationおよびUIKitの型はSwiftでの名前を維持し、生成されたモジュールは対応するフレームワークをインポートします。Objective-Cのプロトコルも、例えば `any NSCopying` のようにObjective-C/Swiftでの名前を維持します。

C構造体、C列挙型、`NSTimeInterval` などのプラットフォーム型エイリアス、およびPOSIX型やDarwin型は、Swift export を介して利用することはできません。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| プラットフォーム固有の `expect` 宣言 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Platform.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/PlatformView.swift) |

## パッケージ {id="packages"}

名前の衝突を避けるため、KotlinのパッケージはネストされたSwiftのenumに変換されます：

```kotlin
// Kotlin
// foo.bar パッケージ内の bar.kt ファイル
fun callMeMaybe() {}
```

```kotlin
// Kotlin
// foo.baz パッケージ内の baz.kt ファイル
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

トップレベル関数とプロパティは、そのパッケージenumの静的メンバーになります。Swift export は `FileNameKt` クラスを生成しません。`ExportedKotlinPackages` がパッケージの名前空間を提供します。これは通常再エクスポートされるため、`foo.bar.callMeMaybe()` のように記述できます。パッケージ名がSwiftの型、モジュール、またはローカル変数と競合する場合は、完全修飾された `ExportedKotlinPackages` 名を使用してください。

`rootPackage = "com.example"` を設定すると、その指定したパッケージ内の宣言はモジュールレベルでも利用できるようになります。そのサブパッケージは名前空間として利用可能になります（例: `feature.Foo`）。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| `rootPackage` を使用したトップレベル宣言 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Basics.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/BasicsView.swift) |
| 複数のGradleモジュールからエクスポートされた宣言 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Modules.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ModulesView.swift) |

## 並行処理 {id="concurrency"}

### 中断関数 {id="suspending-functions"}

SwiftからKotlinの中断（suspending）コードを呼び出すことができます。Kotlinの [中断関数](coroutines-basics.md#suspending-functions)（suspending functions）およびサスペンド関数型は、Swiftの対応する `async` としてエクスポートされます：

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

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| 中断関数 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### Flow {id="flows"}

`kotlinx.coroutines` のflowは、Swiftの [`AsyncSequence`](https://developer.apple.com/documentation/Swift/AsyncSequence) としてエクスポートできます：

```kotlin
// Kotlin
// Flowをエクスポートする際にString型を保持
fun flowOfStrings(): Flow<String> = flowOf("hello", "any", "world")
```

```swift
// Swift
var actual: [String] = []

// KotlinからString型を推論
for try await element in flowOfStrings().asAsyncSequence() {
    actual.append(element)
}
```

`Flow<T>` に対して、Swift export は型付けされた `any KotlinTypedFlow<T>` ラッパーも提供します。より低レベルなAPIも利用可能で、`emit` メソッドが `async throws` であるSwiftの `FlowCollector` 実装を渡して `collect(collector:)` を呼び出すことができます。

`StateFlow<T>` は、型付けされた `.value` を持つ `KotlinTypedStateFlow<T>` として公開されます。`SharedFlow` は、型付けされた `replayCache` を持つ `KotlinTypedSharedFlow` ラッパーを介して公開されます。`MutableStateFlow<T>` は、読み書き可能な `.value` と `compareAndSet` を公開し、`MutableSharedFlow` は `emit(value:)` と `tryEmit(value:)` を公開します。SwiftからKotlinのflowを直接作成することはできません。flowを作成して返すKotlinのビルダーを公開してください（例えば、`MutableStateFlow<String>` を返し、Swiftからその `.value` を設定するなど）。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| `StateFlow` や `SharedFlow` を含むFlow | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |
| Swiftで実装されたKotlinのflow | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

### キャンセル処理 {id="cancellation"}

中断関数を呼び出したりflowをcollectしているSwiftの `Task` をキャンセルすると、Kotlinのコルーチンがキャンセルされます。Kotlinの中断関数は `async throws` としてエクスポートされるため、`try await` で呼び出します。キャンセルはSwiftに `CancellationError` として報告されます。

`asAsyncSequence()` を使用してflowをcollectすると、`Flow.collect` を実行するKotlinの `Job` が開始されます。それを囲むSwiftの `Task` をキャンセルすると、その収集処理もキャンセルされます。Swift export はキャンセル後にKotlinの `Job` を待機（await）しないため、Kotlinの `finally` ブロックでのクリーンアップ処理は並行して実行され、Swiftの `Task` が終了した後も継続する可能性があります：

```swift
// Swift
let task = Task {
    for try await tick in ticks().asAsyncSequence() {
        print("tick \(tick)")
    }
}

task.cancel()
_ = await task.result
// SwiftのTaskは終了しましたが、Kotlinのクリーンアップ処理はまだ実行中である可能性があります。
```

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| 中断関数とflowのキャンセル処理 | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Coroutines.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/CoroutinesView.swift) |

### コルーチンディスパッチャ {id="coroutine-dispatchers"}

デフォルトでは、SwiftからKotlinの中断関数を呼び出すか `asAsyncSequence` 関数を使用すると、Kotlinは [`Dispatchers.Default`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-dispatchers/-default.html) ディスパッチャを使用するコルーチンコンテキストを作成し、エクスポートされたコードをそこで実行します。

エクスポートされたコードを [別のディスパッチャ](coroutines-basics.md#coroutine-dispatchers) で実行するには、Kotlin側で `withContext()` 関数を使用してコルーチンコンテキストを切り替えます。例えば：

```kotlin
suspend fun runOnMain(): Int = withContext(Dispatchers.Main) {
    delay(10L)
    42
}
```

## エラーハンドリング {id="error-handling"}

`@Throws` でアノテーションされた関数およびコンストラクタは、Swiftの `throws` 宣言としてエクスポートされます。`do` ブロック内で `try` を使用して呼び出してください。`kotlin.Throwable` は `Swift.Error` に準拠しているため、エクスポートされたKotlinの例外をその具体的な型でキャッチできます：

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

以下の点に留意してください：

* スローされたKotlinの例外型がエクスポートされていない場合、Swiftはそれを `KotlinRuntimeSupport.KotlinError` として受け取ります。
* 非中断関数が例外をスローする場合でも、`@Throws` アノテーションが付いていなければ `try` 呼び出しは不要です。ただし、キャッチされない例外はプロセスを終了させるため、発生が予想される例外にはすべて `@Throws` を付与するようにしてください。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| 例外と `@Throws` | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/Exceptions.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/ExceptionsView.swift) |

## 言語間の継承 {id="cross-language-inheritance"}

Swift export は言語間の継承（Cross-language inheritance）をサポートしています。この機能の一般的なユースケースは、Kotlinで契約（インターフェース）を定義し、Swift側でプラットフォーム固有の実装を提供する [リバースインポート](native-lib-import-stability.md#swift-library-import) パターンです。これは、Kotlinに直接インポートできない純粋なSwiftライブラリを使用する必要がある場合に特に有用です。

このパターンを実装するには、まずKotlinのインターフェースとそれを受け取る関数を宣言します。Swift側では、Kotlinランタイムの `KotlinBase` クラスから直接継承し、エクスポートされたプロトコルに準拠するクラスを作成します。純粋なSwiftライブラリを使用してインターフェースを実装し、そのオブジェクトをKotlinに渡します。例えば、CryptoKitライブラリの場合は以下のようになります：

1. Kotlin側で、インターフェースとそれを受け取る関数を宣言します：

    ```kotlin
    // Kotlin
    interface CryptoProvider {
        fun hashMD5(input: String): String
    }

    fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)
    ```

2. Swift側で `KotlinBase` を継承し、純粋なSwiftライブラリを使用してインターフェースを実装し、オブジェクトをKotlinへ渡します：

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

    // Kotlin関数を呼び出し、Kotlin側からSwiftのhashMD5()がコールバックされる
    print(processHash(provider: provider, input: "Hello, world!"))
    ```

KotlinがSwiftオブジェクトを受け取ると、通常のKotlinインターフェースの実装であるかのように処理し、Swiftコードを直接呼び出します。

Swift export サンプルの例を参照してください：

| 例 | Kotlin側 | Swift側 |
|---|---|---|
| Kotlinの契約（インターフェース） | [Kotlin側](https://github.com/Kotlin/swift-export-sample/blob/master/shared/src/commonMain/kotlin/com/github/jetbrains/swiftexport/SwiftImplementation.kt) | [Swift側](https://github.com/Kotlin/swift-export-sample/blob/master/appleApp/appleApp/Features/SwiftImplementationView.swift) |

## 次のステップ {id="what-s-next"}

* [プロジェクトへのSwift exportのセットアップ](native-swift-export-setup.md)
* [Objective-C相互運用からSwift exportへの移行](native-swift-export-migration-guide.md)