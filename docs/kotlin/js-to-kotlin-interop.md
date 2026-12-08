[//]: # (title: 在 JavaScript 中使用 Kotlin 代码)

根据所选的 [JavaScript 模块](js-modules.md)系统，Kotlin/JS 编译器会生成不同的输出。
但总体而言，Kotlin 编译器会生成常规的 JavaScript 类、函数和属性，你可以自由地在 JavaScript 代码中使用它们。不过，有一些细节需要注意。

## 在 plain 模式下将声明隔离到单独的 JavaScript 对象中 {id="isolating-declarations-in-a-separate-javascript-object-in-plain-mode"}

如果你显式将模块类型设置为 `plain`，Kotlin 会创建一个包含当前模块中所有 Kotlin 声明的对象。这样做是为了防止污染全局对象。这意味着对于模块 `myModule`，所有声明都可以通过 `myModule` 对象供 JavaScript 使用。例如：

```kotlin
fun foo() = "Hello"
```

可以像这样在 JavaScript 中调用该函数：

```javascript
alert(myModule.foo());
```

当你将 Kotlin 模块编译为 [UMD](https://github.com/umdjs/umd)（`browser` 和 `nodejs` 目标的默认设置）、[ESM](https://tc39.es/ecma262/#sec-modules)、[CommonJS](https://nodejs.org/api/modules.html#modules-commonjs-modules) 或 [AMD](https://github.com/amdjs/amdjs-api/wiki/AMD) 等 JavaScript 模块时，这种直接调用函数的方式不再适用。
在这些情况下，你的声明将根据所选的 JavaScript 模块系统进行公开。
例如，使用 UMD、ESM 或 CommonJS 时，调用站点如下所示：

```javascript
alert(require('myModule').foo());
```

要详细了解 JavaScript 模块系统，请参阅 [JavaScript 模块](js-modules.md)。

## 包结构 {id="package-structure"}

对于大多数模块系统（CommonJS、Plain 和 UMD），Kotlin 会将其包结构公开给 JavaScript。
除非你在根包中定义声明，否则必须在 JavaScript 中使用完全限定名称。
例如：

```kotlin
package my.qualified.packagename

fun foo() = "Hello"
```

例如，使用 UMD 或 CommonJS 时，调用站点可能如下所示：

```javascript
alert(require('myModule').my.qualified.packagename.foo())
```

当使用 `plain` 作为模块系统设置时，调用站点为：

```javascript
alert(myModule.my.qualified.packagename.foo());
```

当以 ECMAScript 模块（ESM）为目标时，包信息不会被保留，以缩减应用程序捆绑包大小并符合 ESM 包的常规布局。
在这种情况下，通过 ES 模块使用 Kotlin 声明的方式如下所示：

```javascript
import { foo } from 'myModule';

alert(foo());
```

### `@JsName` 注解 {id="jsname-annotation"}

在某些情况下（例如支持重载），Kotlin 编译器会重整（mangle）JavaScript 代码中生成的函数和属性的名称。要控制生成的名称，可以使用 `@JsName` 注解：

```kotlin
// Module 'kjs'
class Person(val name: String) {
    fun hello() {
        println("Hello $name!")
    }

    @JsName("helloWithGreeting")
    fun hello(greeting: String) {
        println("$greeting $name!")
    }
}
```

现在你可以通过以下方式在 JavaScript 中使用该类：

```javascript
// If necessary, import 'kjs' according to chosen module system
var person = new kjs.Person("Dmitry");   // refers to module 'kjs'
person.hello();                          // prints "Hello Dmitry!"
person.helloWithGreeting("Servus");      // prints "Servus Dmitry!"
```

如果我们没有指定 `@JsName` 注解，对应函数的名称将包含一个根据函数签名计算得出的后缀，例如 `hello_61zpoe$`。

请注意，在某些情况下 Kotlin 编译器不会应用重整：
- `external` 声明不会被重整。
- 继承自 `external` 类的非 `external` 类中的任何被重写函数均不会被重整。

`@JsName` 的形参必须是作为有效标识符的常量字符串文字。
任何尝试向 `@JsName` 传递非标识符字符串的操作，编译器都会报告错误。
以下示例会产生编译时错误：

```kotlin
@JsName("new C()")   // error here
external fun newC()
```

### `@JsExport` 注解 {id="jsexport-annotation"}
<primary-label ref="experimental-general"/>

通过将 `@JsExport` 注解应用于顶层声明（例如类、接口或函数），你可以让 Kotlin 声明在 JavaScript 或 TypeScript 中可用。该注解会导出所有嵌套声明，并使用在 Kotlin 中指定的名称。

例如，以下是导出带有嵌套类和已命名伴生对象的 Kotlin 接口的方法：

```kotlin
@JsExport
interface Identity {
     class Metadata(val tag: String)

    companion object Registry {
        val defaultTag = "GUEST"
    }
}
```

目前，`@JsExport` 注解是让你的函数从 Kotlin 可见的唯一方式。

`@JsExport` 注解还可用于：

* 多平台项目的通用代码中。它仅在针对 JavaScript 目标进行编译时有效，并允许你导出非平台特定的 Kotlin 声明。
* 与 [`@JsName` 注解](#jsname-annotation)配合使用，以指定生成和导出的函数名称。这有助于消除导出中的歧义（例如同名函数的重载）。
* 使用 `@file:JsExport` 在文件级生效。

#### 导出值类 {id="export-value-classes"}

你可以将 Kotlin 的[内联值类](inline-classes.md)导出为常规的 TypeScript 类。

要导出值类，请在 Kotlin 端使用 `@JsExport` 注解对其进行标记：

```kotlin
// Kotlin
@JsExport
@JvmInline
value class Email(val address: String) {
    init { require(address.contains("@")) { "Invalid email" } }
}

@JsExport
class AuthService {
    suspend fun login(email: Email): String = ...
}
```

在 TypeScript 端，它看起来就像一个常规类：

```typescript
// TypeScript
import { AuthService, Email } from "..."
const auth = new AuthService();

console.log(await auth.login(new Email("jane@example.com"))); 
// "Welcome, jane@example.com!"
console.log(await auth.login(new Email("not-an-email"))); 
// "Invalid email"
```

#### 导出挂起 lambda {id="export-suspending-lambdas"}

你可以将 Kotlin 的[挂起 lambda 表达式](lambdas.md#lambda-expressions-and-anonymous-functions)导出为 JavaScript 的 [async 函数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)：

1. 要启用此功能，请将以下编译器选项添加到你的 `build.gradle.kts` 文件中：

    ```kotlin
    kotlin {
        js {
            compilations.all {
                compileTaskProvider.configure {
                    compilerOptions {
                        freeCompilerArgs.add("-Xsuspend-lambda-exporting")
                    }
                }
            }
        }
    }
    ```

2. 使用 `@JsExport` 注解标记相关的 Kotlin 声明：

    ```kotlin
    // Kotlin
    @JsExport
    class TaskRunner {
        suspend fun runTask(task: suspend () -> String): String {
            return task()
        }
    }
    ```

3. 在 TypeScript 端，`suspend` lambda 将映射为常规的 `async` 函数：

    ```typescript
    // TypeScript
    import { TaskRunner } from "..."
    
    const runner = new TaskRunner();
    const result = await runner.runTask(async () => "done");
    console.log(result); // "done"
    ```

#### 导出类型别名 {id="export-type-aliases"}

如果 Kotlin [类型别名](type-aliases.md)所指向的类型是可导出的，你就可以将其导出到 TypeScript。编译器会生成匹配的 TypeScript 类型别名。

要导出类型别名，请在 Kotlin 端使用 `@JsExport` 注解对其进行标记：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

在 TypeScript 端，它为 `Catalog` 类型别名保留相同的名称：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

### `@JsNoRuntime` 注解 {id="jsnoruntime-annotation"}

你可以使用 `@JsNoRuntime` 注解将 Kotlin 接口导出到 JavaScript/TypeScript。它允许直接映射到常规的 TypeScript 接口。

要导出 Kotlin 接口（例如来自 Kotlin Multiplatform 项目）：

1. 在通用代码中使用 `@JsNoRuntime` 注解 Kotlin 接口：

    ```kotlin
    // commonMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    expect interface DataProcessor {
        fun process(data: String): Int 
    }
    ```

2. 在特定于 JS 的源代码中提供带有 `@JsNoRuntime` 的 actual 实现：

    ```kotlin
    // jsMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    actual interface DataProcessor {
        actual fun process(data: String): Int
    } 
    ```
    
3. 在 TypeScript 端，该接口将映射为常规的 TypeScript 接口：
    
    ```typescript
    // Generated .d.ts
    export interface DataProcessor {
        process(data: string): number;
    }
    ```

对于 Kotlin Multiplatform 项目，通用规则如下：

* `expect` 和 `actual` 接口声明都必须使用 `@JsNoRuntime` 进行注解。唯一的例外是 `actual` 端平台特定代码中的 `external` 实现，它们不需要注解。
* 禁止在 `expect` 端的通用代码中使用 `external` 接口声明。应改用带有 `@JsNoRuntime` 注解的常规接口。

使用 `@JsNoRuntime` 导出 Kotlin 接口存在一些限制。该注解不允许用于：

* `external` 接口，因为它们默认的行为就已经如同添加了 `@JsNoRuntime`。添加它会导致编译器警告。
* `is` 和 `as` 类型检查。
* 使用 [`::class` 语法](js-reflection.md)的类引用。
* 作为[具体化类型实参](inline-functions.md#reified-type-parameters)传递的接口。

### `@JsStatic` {id="jsstatic"}
<primary-label ref="experimental-general"/>

`@JsStatic` 注解指示编译器为目标声明生成额外的 static 方法。这有助于你直接在 JavaScript 中使用 Kotlin 代码中的 static 成员。

你可以将 `@JsStatic` 注解应用于在已命名对象以及在类和接口内部声明的伴生对象中定义的函数。如果使用此注解，编译器将同时生成该对象的 static 方法以及对象本身的实例方法。例如：

```kotlin
// Kotlin
class C {
    companion object {
        @JsStatic
        fun callStatic() {}
        fun callNonStatic() {}
    }
}
```

现在，`callStatic()` 函数在 JavaScript 中是 static 的，而 `callNonStatic()` 函数则不是：

```javascript
// JavaScript
C.callStatic();              // Works, accessing the static function
C.callNonStatic();           // Error, not a static function in the generated JavaScript
C.Companion.callStatic();    // Instance method remains
C.Companion.callNonStatic(); // The only way it works
```

还可以将 `@JsStatic` 注解应用于对象或伴生对象的属性，使其 getter 和 setter 方法成为该对象或包含伴生对象的类中的 static 成员。

此功能处于[实验性阶段](components-stability.md#stability-levels-explained)。欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-18891/JS-provide-a-way-to-declare-static-members-JsStatic) 中分享你的反馈。

### 使用 `BigInt` 类型表示 Kotlin 的 `Long` 类型 {id="use-bigint-type-to-represent-kotlin-s-long-type"}
<primary-label ref="experimental-general"/>

在编译为现代 JavaScript (ES2020) 时，Kotlin/JS 使用 JavaScript 内置的 `BigInt` 类型来表示 Kotlin 的 `Long` 值。

要启用对 `BigInt` 类型的支持，你需要在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
// build.gradle.kts
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

此功能处于[实验性阶段](components-stability.md#stability-levels-explained)。欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-57128/KJS-Use-BigInt-to-represent-Long-values-in-ES6-mode) 中分享你的反馈。

#### 在导出的声明中使用 `Long` {id="use-long-in-exported-declarations"}

由于 Kotlin 的 `Long` 类型可以编译为 JavaScript 的 `BigInt` 类型，因此 Kotlin/JS 支持将 `Long` 值导出到 JavaScript。

要启用此功能：

1. 允许在 Kotlin/JS 中导出 `Long`。在你的 `build.gradle(.kts)` 文件中将以下编译器选项添加到 `freeCompilerArgs` 特性中：

     ```kotlin
    // build.gradle.kts
    kotlin {
        js {
            ...
            compilerOptions { 
                freeCompilerArgs.add("-XXLanguage:+JsAllowLongInExportedDeclarations")
            }
        }
    }
    ```

2. 启用 `BigInt` 类型。请参阅[使用 `BigInt` 类型表示 Kotlin 的 `Long` 类型](#use-bigint-type-to-represent-kotlin-s-long-type)了解如何启用。

### 使用 `BigInt64Array` 类型表示 Kotlin 的 `LongArray` 类型 {id="use-bigint64array-type-to-represent-kotlin-s-longarray-type"}
<primary-label ref="experimental-general"/>

在编译为 JavaScript 时，Kotlin/JS 可以使用 JavaScript 内置的 `BigInt64Array` 类型来表示 Kotlin 的 `LongArray` 值。

要启用对 `BigInt64Array` 类型的支持，请在你的 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
// build.gradle.kts
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

此功能处于[实验性阶段](components-stability.md#stability-levels-explained)。欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-79284/Use-BigInt64Array-for-LongArray) 中分享你的反馈。

## 实现挂起函数接口 {id="implement-suspend-function-interfaces"}

Kotlin/JS 不完全支持实现挂起函数接口（例如 `suspend () -> Unit`）的类。编译器会对这些类报告警告。

直接调用实例可以按预期工作，但将其向上转型为挂起函数接口会导致 JavaScript 将该值视为普通函数，并且调用在运行时会抛出 `TypeError`：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}

suspend fun execute(task: suspend () -> Unit) {
    // Throws TypeError: task is not a function
    task()
}

suspend fun main() {
    val task = BackgroundTask()
    task()                     // Works correctly
    execute(BackgroundTask())  // Fails, upcasts to suspend () -> Unit
}
```

请改用具有常规方法或挂起 lambda 的普通类。如果你的代码从不对实例进行向上转型，可以消除该警告：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

## JavaScript 中的 Kotlin 类型 {id="kotlin-types-in-javascript"}

查看 Kotlin 类型如何映射到 JavaScript 类型：

| Kotlin                                                           | JavaScript                | 说明                                                                                                           |
|------------------------------------------------------------------|---------------------------|----------------------------------------------------------------------------------------------------------------|
| `Byte`、`Short`、`Int`、`Float`、`Double`                        | `Number`                  |                                                                                                                |
| `Char`                                                           | `Number`                  | 该数字表示字符的代码。                                                                                          |
| `Long`                                                           | `BigInt`                  | 设置 [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target) 或配置 [`-Xes-long-as-bigint` 编译器选项](compiler-reference.md#xes-long-as-bigint)。          |
| `Boolean`                                                        | `Boolean`                 |                                                                                                                |
| `String`                                                         | `String`                  |                                                                                                                |
| `Array`                                                          | `Array`                   |                                                                                                                |
| `ByteArray`                                                      | `Int8Array`               |                                                                                                                |
| `ShortArray`                                                     | `Int16Array`              |                                                                                                                |
| `IntArray`                                                       | `Int32Array`              |                                                                                                                |
| `CharArray`                                                      | `UInt16Array`             | 带有属性 `$type$ == "CharArray"`。                                                                             |
| `FloatArray`                                                     | `Float32Array`            |                                                                                                                |
| `DoubleArray`                                                    | `Float64Array`            |                                                                                                                |
| `LongArray`                                                      | `BigInt64Array`           | 设置 [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target) 或配置 [`-Xes-long-as-bigint` 编译器选项](compiler-reference.md#xes-long-as-bigint)。          |
| `BooleanArray`                                                   | `Int8Array`               | 带有属性 `$type$ == "BooleanArray"`。                                                                          |
| `List`、`MutableList`                                            | `KtList`、`KtMutableList` | 通过 `KtList.asJsReadonlyArrayView` 或 `KtMutableList.asJsArrayView` 公开 `Array`。                            |
| `Map`、`MutableMap`                                              | `KtMap`、`KtMutableMap`   | 通过 `KtMap.asJsReadonlyMapView` 或 `KtMutableMap.asJsMapView` 公开 ES2015 `Map`。                             |
| `Set`、`MutableSet`                                              | `KtSet`、`KtMutableSet`   | 通过 `KtSet.asJsReadonlySetView` 或 `KtMutableSet.asJsSetView` 公开 ES2015 `Set`。                             |
| `Unit`                                                           | `undefined`                 | 用作返回值类型时可导出，但用作形参类型时不可导出。                                                              |
| `Any`                                                            | `Object`                  |                                                                                                                |
| `Throwable`                                                      | `Error`                   |                                                                                                                |
| `enum class Type`                                                | `Type`                    | 枚举条目作为类的 static 属性公开（`Type.ENTRY`）。                                                             |
| 可空 `Type?`                                                     | `Type`、` null` 或 `undefined` |                                                                                                                |
| 除标有 `@JsExport` 的类型外，所有其他 Kotlin 类型                | 不受支持                  | 包括 Kotlin 的[无符号整数类型](unsigned-integer-types.md)。                                                     |

此外，务必注意以下几点：

* Kotlin 为 `kotlin.Int`、`kotlin.Byte`、`kotlin.Short`、`kotlin.Char` 和 `kotlin.Long` 保留溢出语义。
* Kotlin 在运行时无法区分数值类型（`kotlin.Long` 除外），因此以下代码可以正常工作：
  
  ```kotlin
  fun f() {
      val x: Int = 23
      val y: Any = x
      println(y as Float)
  }
  ```

* Kotlin 在 JavaScript 中保留对象的延迟加载初始化。