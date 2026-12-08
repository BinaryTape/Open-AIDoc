[//]: # (title: Kotlin/Wasm 与 JavaScript 的互操作性)

<web-summary>从 Kotlin/Wasm 调用 JavaScript 并将 Kotlin 函数导出到 JavaScript。了解类型如何映射以及异常如何跨越语言边界。</web-summary>

Kotlin/Wasm 允许你在 Kotlin 中使用 JavaScript 代码，以及在 JavaScript 中使用 Kotlin 代码。

与 [Kotlin/JS](js-overview.md) 一样，Kotlin/Wasm 编译器也具备与 JavaScript 的互操作性。如果你熟悉 Kotlin/JS 的互操作性，你会发现 Kotlin/Wasm 的互操作性与之类似。不过，还有一些关键差异需要注意。

> Kotlin/Wasm 已处于[稳定（Stable）阶段](components-stability.md)，但其 JavaScript 互操作性的设计仍在不断演进，并可能在未来版本中发生变化。如果需要变更，我们将提供平滑的迁移路径，让你有时间在更改影响兼容性之前更新代码。
>
{style="warning"} 

## 在 Kotlin 中使用 JavaScript 代码 {id="use-javascript-code-in-kotlin"}

了解如何通过使用 `external` 声明、带有 JavaScript 代码段的函数以及 `@JsModule` 注解在 Kotlin 中使用 JavaScript 代码。

### External 声明 {id="external-declarations"}

外部 JavaScript 代码默认在 Kotlin 中不可见。
要在 Kotlin 中使用 JavaScript 代码，可以使用 `external` 声明来描述其 API。

#### JavaScript 函数 {id="javascript-functions"}

假设有以下 JavaScript 函数： 

```javascript
function greet (name) {
    console.log("Hello, " + name + "!");
}
```

你可以在 Kotlin 中将其声明为 `external` 函数：

```kotlin
external fun greet(name: String)
```

External 函数没有函数体，你可以像调用普通 Kotlin 函数一样调用它：

```kotlin
fun main() {
    greet("Alice")
}
```

#### JavaScript 属性 {id="javascript-properties"}

假设有以下全局 JavaScript 变量：

```javascript
let globalCounter = 0;
```

你可以在 Kotlin 中使用 external `var` 或 `val` 属性对其进行声明：

```kotlin
external var globalCounter: Int
```

这些属性由外部进行初始化。在 Kotlin 代码中，这些属性不能包含 `= value` 初始值设定项。

#### JavaScript 类 {id="javascript-classes"}

假设有以下 JavaScript 类：

```javascript
class Rectangle {
    constructor (height, width) {
        this.height = height;
        this.width = width;
    }

    area () {
        return this.height * this.width;
    }
}
```

你可以在 Kotlin 中将其作为 external 类使用：

```kotlin
external class Rectangle(height: Double, width: Double) : JsAny {
    val height: Double
    val width: Double
    fun area(): Double
}
```

`external` 类内部的所有声明均被隐式视为 external。

#### External 接口 {id="external-interfaces"}

你可以在 Kotlin 中描述 JavaScript 对象的结构（shape）。假设有以下 JavaScript 函数及其返回值：

```javascript
function createUser (name, age) {
    return { name: name, age: age };
}
```

看看如何在 Kotlin 中使用 `external interface User` 类型描述其结构：

```kotlin
external interface User : JsAny {
    val name: String
    val age: Int
}

external fun createUser(name: String, age: Int): User
```

External 接口没有运行时类型信息，仅是编译时概念。
因此，与常规接口相比，external 接口有一些限制：
* 不能在 `is` 检查的右侧使用它们。
* 不能在类文字表达式中使用它们（例如 `User::class`）。
* 不能将它们作为具体化类型实参（reified type argument）传递。
* 使用 `as` 向 external 接口进行类型转换总是会成功。

#### External 对象 {id="external-objects"}

假设有以下持有对象的 JavaScript 变量：

```javascript
let Counter = {
    value: 0,
    step: 1,
    increment () {
        this.value += this.step;
    }
};
```

你可以在 Kotlin 中将其作为 external 对象使用：

```kotlin
external object Counter : JsAny {
    fun increment()
    val value: Int
    var step: Int
}
```

#### External 类型层次结构 {id="external-type-hierarchy"}

与常规类和接口类似，你可以声明 external 声明来继承其他 external 类并实现 external 接口。
但是，不能在同一个类型层次结构中混用 external 和非 external 声明。

#### 带有 `@nativeInvoke` 的可调用 JavaScript 对象 {id="callable-javascript-objects-with-nativeinvoke"}
<primary-label ref="experimental-opt-in"/>

你可以在 `external` 声明（类或接口）的 Kotlin 成员函数上使用 `@nativeInvoke` 注解，使其可以像 JavaScript 函数一样被调用。

使用此注解后，在 Kotlin 中对该函数的每次调用都会转换为对 JavaScript 对象的直接调用：

```kotlin
import kotlin.js.nativeInvoke

@OptIn(ExperimentalWasmJsInterop::class)
external class JsAction {
    @nativeInvoke
    operator fun invoke(data: String)
}

fun main() {
    val action = JsAction() 
    action("Run task")
}
```

> `@nativeInvoke` 注解是在设计出稳定的互操作性方案之前的临时解决方案。
> 目前，当你使用 `@nativeInvoke` 时，编译器会报告警告。
>
> {style="note"}

### 带有 JavaScript 代码的 Kotlin 函数 {id="kotlin-functions-with-javascript-code"}

你可以通过定义具有 `= js("code")` 函数体的函数，向 Kotlin/Wasm 代码中添加 JavaScript 代码片段：

```kotlin
fun getCurrentURL(): String =
    js("window.location.href")
```

如果你想运行一段 JavaScript 语句块，请在字符串内使用花括号 `{}` 包裹代码：

```kotlin
fun setLocalSettings(value: String): Unit = js(
    """{
        localStorage.setItem('settings', value);
}"""
)
```

如果你想返回一个对象，请用圆括号 `()` 包裹花括号 `{}`：

```kotlin
fun createJsUser(name: String, age: Int): JsAny =
    js("({ name: name, age: age })")
```

Kotlin/Wasm 以特殊方式处理对 `js()` 函数的调用，其实现具有一些限制：
* `js()` 函数调用必须提供字符串文字实参。
* `js()` 函数调用必须是函数体中唯一的表达式。
* 仅允许从包级函数中调用 `js()` 函数。
* 必须显式提供函数返回值类型。
* [类型](#type-correspondence)受到限制，类似于 `external fun`。

Kotlin 编译器会将代码字符串放入生成的 JavaScript 文件中的函数内，并将其导入为 WebAssembly 格式。
Kotlin 编译器不会验证这些 JavaScript 代码片段。
如果存在 JavaScript 语法错误，将在运行 JavaScript 代码时报告。

> `@JsFun` 注解具有类似功能，未来可能会被弃用。
>
{style="note"}

### JavaScript 模块 {id="javascript-modules"}

默认情况下，external 声明对应于 JavaScript 全局作用域。如果你使用
[`@JsModule` 注解](js-modules.md#jsmodule-annotation)注解 Kotlin 文件，则其中的所有 external 声明都将从指定模块导入。

假设有以下 JavaScript 代码示例：

```javascript
// users.mjs
export let maxUsers = 10;

export class User {
    constructor (username) {
        this.username = username;
    }
}
```

使用 `@JsModule` 注解在 Kotlin 中使用该 JavaScript 代码：

```kotlin
// Kotlin
@file:JsModule("./users.mjs")

external val maxUsers: Int

external class User : JsAny {
    constructor(username: String)

    val username: String
}
```

### 数组互操作性 {id="array-interoperability"}

你可以将 JavaScript 的 `JsArray<T>` 复制到 Kotlin 原生的 `Array` 或 `List` 类型中；同样，
你也可以将这些 Kotlin 类型复制到 `JsArray<T>`。

要将 `JsArray<T>` 转换为 `Array<T>` 或反向转换，请使用可用的[适配器函数](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)之一。

以下是在泛型类型之间转换的示例：

```kotlin
val list: List<JsString> =
    listOf("Kotlin", "Wasm").map { it.toJsString() }

// 使用 .toJsArray() 将 List 或 Array 转换为 JsArray
val jsArray: JsArray<JsString> = list.toJsArray()

// 使用 .toArray() 和 .toList() 将其转回 Kotlin 类型 
val kotlinArray: Array<JsString> = jsArray.toArray()
val kotlinList: List<JsString> = jsArray.toList()
```

类似的适配器函数也适用于将类型化数组转换为对应的 Kotlin 类型
（例如 `IntArray` 和 `Int32Array`）。如需详细信息和具体实现，
请参阅 [`kotlinx-browser` 仓库](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)。

以下是在类型化数组之间转换的示例：

```kotlin
import org.khronos.webgl.*

    // ...

    val intArray: IntArray = intArrayOf(1, 2, 3)
    
    // 使用 .toInt32Array() 将 Kotlin IntArray 转换为 JavaScript Int32Array
    val jsInt32Array: Int32Array = intArray.toInt32Array()
    
    // 使用 toIntArray() 将 JavaScript Int32Array 转回 Kotlin IntArray
    val kotlinIntArray: IntArray = jsInt32Array.toIntArray()
```

## 在 JavaScript 中使用 Kotlin 代码 {id="use-kotlin-code-in-javascript"}

了解如何通过使用 `@JsExport` 注解在 JavaScript 中使用 Kotlin 代码。

### 带有 @JsExport 注解的函数 {id="functions-with-the-jsexport-annotation"}

要使 Kotlin/Wasm 函数对 JavaScript 代码可用，请使用 `@JsExport` 注解：

```kotlin
// Kotlin/Wasm

@JsExport
fun addOne(x: Int): Int = x + 1
```

标记有 `@JsExport` 注解的 Kotlin/Wasm 函数在生成的 `.mjs` 模块的 `default` 导出上作为属性可见。
随后你可以在 JavaScript 中使用此函数：

```javascript
// JavaScript

import exports from "./module.mjs"

exports.addOne(10)
```

Kotlin/Wasm 编译器能够根据 Kotlin 代码中的任何 `@JsExport` 声明生成 TypeScript 定义。
IDE 和 JavaScript 工具可以使用这些定义来提供代码自动补全、协助类型检查，并使在 JavaScript 和 TypeScript 中使用 Kotlin 代码变得更加容易。

Kotlin/Wasm 编译器会收集带有 `@JsExport` 注解标记的任何顶层函数，并在 `.d.ts` 文件中自动生成 TypeScript 定义。

要生成 TypeScript 定义，请在 `build.gradle.kts` 文件的 `wasmJs{}` 块中添加 `generateTypeScriptDefinitions()` 函数：

```kotlin
kotlin {
    wasmJs {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

> 在 Kotlin/Wasm 中生成 TypeScript 声明文件处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能随时被放弃或更改。
>
{style="warning"}

## 类型对应关系 {id="type-correspondence"}

Kotlin/Wasm 在 JavaScript 互操作声明的签名中仅允许特定类型。
这些限制统一适用于带有 `external`、`= js("code")` 或 `@JsExport` 的声明。

Kotlin 类型与 JavaScript 类型的对应关系如下：

| Kotlin                                                     | JavaScript                        |
|------------------------------------------------------------|-----------------------------------|
| `Byte`, `Short`, `Int`, `Char`, `UByte`, `UShort`, `UInt`, | `Number`                          |
| `Float`, `Double`,                                         | `Number`                          |
| `Long`, `ULong`,                                           | `BigInt`                          |
| `Boolean`,                                                 | `Boolean`                         |
| `String`,                                                  | `String`                          |
| 返回值位置上的 `Unit`                                      | `undefined`                       |
| 函数类型，例如 `(String) -> Int`                           | Function                          |
| `JsAny` 及其子类型                                         | 任意 JavaScript 值                |
| `JsReference`                                              | 对 Kotlin 对象的非透明引用        |
| 其他类型                                                   | 不支持                            |

你也可以使用这些类型的可空版本。

### JsAny 类型 {id="jsany-type"}

在 Kotlin 中，JavaScript 值使用 `JsAny` 类型及其子类型表示。

Kotlin/Wasm 标准库为其中一些类型提供了表示：
* `kotlin.js` 包：
    * `JsAny`
    * `JsBoolean`, `JsNumber`, `JsString`
    * `JsArray`
    * `Promise`

你还可以通过声明 `external` 接口或类来创建自定义的 `JsAny` 子类型。

### JsReference 类型 {id="jsreference-type"}

可以使用 `JsReference` 类型将 Kotlin 值作为非透明引用传递给 JavaScript。

例如，如果你想将此 Kotlin 类 `User` 暴露给 JavaScript：

```kotlin
class User(var name: String)
```

你可以使用 `toJsReference()` 函数创建 `JsReference<User>` 并将其返回给 JavaScript：

```kotlin
@JsExport
fun createUser(name: String): JsReference<User> {
    return User(name).toJsReference()
}
```

这些引用在 JavaScript 中无法直接访问，其表现类似于空的已冻结 JavaScript 对象。
若要对这些对象进行操作，你需要向 JavaScript 导出更多函数，并在其中使用 `get()` 方法解包引用值：

```kotlin
@JsExport
fun setUserName(user: JsReference<User>, name: String) {
    user.get().name = name
}
```

你可以从 JavaScript 创建类并更改其名称：

```javascript
import UserLib from "./userlib.mjs"

let user = UserLib.createUser("Bob");
UserLib.setUserName(user, "Alice");
```

### 类型形参 {id="type-parameters"}

如果类型形参具有 `JsAny` 或其子类型的上限，则 JavaScript 互操作声明可以包含类型形参。例如：

```kotlin
external fun <T : JsAny> processData(data: JsArray<T>): T
```

## 异常处理 {id="exception-handling"}

你可以在 Kotlin/Wasm 代码中使用 Kotlin `try-catch` 表达式捕获 JavaScript 异常。
异常处理的工作机制如下：

* 从 JavaScript 抛出的异常：Kotlin 端可以获取详细信息。
  如果此类异常传播回 JavaScript，它不再会被包装到 WebAssembly 中。

* 从 Kotlin 抛出的异常：可以在 JavaScript 端作为普通 JS 错误捕获。

以下示例演示了在 Kotlin 端捕获 JavaScript 异常：

```kotlin
external object JSON {
    fun <T: JsAny> parse(json: String): T
}

fun main() {
    try {
        JSON.parse("an invalid JSON")
    } catch (e: JsException) {
        println("Thrown value is: ${e.thrownValue}")
        // SyntaxError: Unexpected token 'a', "an invalid JSON" is not valid JSON

        println("Message: ${e.message}")
        // Message: Unexpected token 'a', "an invalid JSON" is not valid JSON

        println("Stacktrace:")
        // Stacktrace:

        // 打印完整的 JavaScript 堆栈跟踪 
        e.printStackTrace()
    }
}
```

这种异常处理在支持 [`WebAssembly.JSTag`](https://webassembly.github.io/exception-handling/js-api/#dom-webassembly-jstag)
功能的现代浏览器中自动生效：

* Chrome 115+
* Firefox 129+
* Safari 18.4+

## Kotlin/Wasm 与 Kotlin/JS 的互操作性差异 {id="kotlin-wasm-and-kotlin-js-interoperability-differences"}

虽然 Kotlin/Wasm 互操作性与 Kotlin/JS 互操作性有相似之处，但有几个关键差异需要注意：

|                         | **Kotlin/Wasm**                                                                                                                                                                                                     | **Kotlin/JS**                                                                                                                                       |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| **External 枚举**       | 不支持 external 枚举类。                                                                                                                                                                                            | 支持 external 枚举类。                                                                                                                              |
| **类型扩展**            | 不支持非 external 类型继承 external 类型。                                                                                                                                                                          | 支持非 external 类型继承 external 类型。                                                                                                            |
| **`JsName` 注解**       | 仅在注解 external 声明时生效。                                                                                                                                                                                      | 可用于更改常规非 external 声明的名称。                                                                                                              |
| **`js()` 函数**         | `js("code")` 函数调用仅允许作为包级函数的单表达式函数体。                                                                                                                                                           | `js("code")` 函数可在任何上下文中调用并返回 `dynamic` 值。                                                                                          |
| **模块系统**            | 仅支持 ES 模块。没有对应于 `@JsNonModule` 的注解。将其导出作为 `default` 对象上的属性提供。仅允许导出包级函数。                                                                                                    | 支持 ES 模块和传统模块系统。提供命名 ESM 导出。允许导出类和对象。                                                                                    |
| **类型**                | 对所有互操作声明（`external`、`= js("code")` 和 `@JsExport`）统一应用更严格的类型限制。仅允许选定数量的[内置 Kotlin 类型和 `JsAny` 子类型](#type-correspondence)。                                                 | 在 `external` 声明中允许所有类型。限制[可在 `@JsExport` 中使用的类型](js-to-kotlin-interop.md#kotlin-types-in-javascript)。                         |
| **Long**                | 类型对应于 JavaScript `BigInt`。                                                                                                                                                                                    | 在 JavaScript 中表现为自定义类。                                                                                                                    |
| **数组**                | 尚未在互操作中直接支持。你可以改用新的 `JsArray` 类型。                                                                                                                                                             | 实现为 JavaScript 数组。                                                                                                                            |
| **其他类型**            | 需要 `JsReference<>` 才能将 Kotlin 对象传递给 JavaScript。                                                                                                                                                          | 允许在 external 声明中使用非 external Kotlin 类类型。                                                                                               |
| **异常处理**            | 可以使用 `JsException` 和 `Throwable` 类型捕获任何 JavaScript 异常。                                                                                                                                               | 可以使用 `Throwable` 类型捕获 JavaScript `Error`。可以使用 `dynamic` 类型捕获任何 JavaScript 异常。                                                  |
| **动态类型**            | 不支持 `dynamic` 类型。请改用 `JsAny`（参见下方示例代码）。                                                                                                                                                         | 支持 `dynamic` 类型。                                                                                                                               |

> Kotlin/Wasm 不支持用于与无类型或弱类型对象进行互操作的 Kotlin/JS [dynamic 类型](dynamic-type.md)。
> 你可以使用 `JsAny` 类型来代替 `dynamic` 类型：
>
> ```kotlin
> // Kotlin/JS
> fun processUser(user: dynamic, age: Int) {
>     // ...
>     user.profile.updateAge(age)
>     // ...
> }
>
> // Kotlin/Wasm
> private fun updateUserAge(user: JsAny, age: Int): Unit =
>     js("{ user.profile.updateAge(age); }")
>
> fun processUser(user: JsAny, age: Int) {
>     // ...
>     updateUserAge(user, age)
>     // ...
> }
> ```
>
{style="note"}

## Web 相关的浏览器 API {id="web-related-browser-apis"}

[`kotlinx-browser` 库](https://github.com/kotlin/kotlinx-browser)是一个独立的库，提供 JavaScript 浏览器 API，包括：
* `org.khronos.webgl` 包：
  * 类型化数组，如 `Int8Array`。
  * WebGL 类型。
* `org.w3c.dom.*` 包：
  * DOM API 类型。
* `kotlinx.browser` 包：
  * DOM API 全局对象，如 `window` 和 `document`。

要使用 `kotlinx-browser` 库中的声明，请在项目的构建配置文件中将其添加为依赖项：

```kotlin
val wasmJsMain by getting {
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-browser:%kotlinxBrowserVersion%")
    }
}
```