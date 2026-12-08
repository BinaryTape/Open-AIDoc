[//]: # (title: 在 JavaScript 中使用 Kotlin 程式碼)

根據所選的 [JavaScript 模組](js-modules.md)系統，Kotlin/JS 編譯器會產生不同的輸出。
但一般而言，Kotlin 編譯器會產生標準的 JavaScript 類別、函式和屬性，您可以從 JavaScript 程式碼中自由使用它們。不過，有一些細微之處需要牢記。

## 在 plain 模式下將宣告隔離在單獨的 JavaScript 物件中 {id="isolating-declarations-in-a-separate-javascript-object-in-plain-mode"}

如果您已明確將模組種類設定為 `plain`，Kotlin 會建立一個包含目前模組中所有 Kotlin 宣告的物件。這樣做是為了防止污染全域物件。這意味著對於名為 `myModule` 的模組，JavaScript 可以透過 `myModule` 物件存取所有宣告。例如：

```kotlin
fun foo() = "Hello"
```

此函式可以從 JavaScript 中這樣呼叫：

```javascript
alert(myModule.foo());
```

當您將 Kotlin 模組編譯為 JavaScript 模組（例如 [UMD](https://github.com/umdjs/umd)（`browser` 和 `nodejs` 目標的預設設定）、[ESM](https://tc39.es/ecma262/#sec-modules)、[CommonJS](https://nodejs.org/api/modules.html#modules-commonjs-modules) 或 [AMD](https://github.com/amdjs/amdjs-api/wiki/AMD)）時，直接這樣呼叫函式並不適用。
在這些情況下，您的宣告會根據所選的 JavaScript 模組系統公開。
例如，使用 UMD、ESM 或 CommonJS 時，您的呼叫點看起來會像這樣：

```javascript
alert(require('myModule').foo());
```

有關 JavaScript 模組系統的詳細資訊，請參閱 [JavaScript 模組](js-modules.md)。

## 套件結構 {id="package-structure"}

對於大多數模組系統（CommonJS、Plain 和 UMD），Kotlin 會向 JavaScript 公開其套件結構。
除非您在根套件中定義宣告，否則在 JavaScript 中必須使用完全限定名稱。
例如：

```kotlin
package my.qualified.packagename

fun foo() = "Hello"
```

例如，使用 UMD 或 CommonJS 時，您的呼叫點可能如下所示：

```javascript
alert(require('myModule').my.qualified.packagename.foo())
```

使用 `plain` 作為模組系統設定時，呼叫點將為：

```javascript
alert(myModule.my.qualified.packagename.foo());
```

以 ECMAScript 模組 (ESM) 為目標時，不會保留套件資訊，以改善應用程式套件大小並符合 ESM 套件的典型版面配置。
在這種情況下，搭配 ES 模組使用 Kotlin 宣告的方式如下所示：

```javascript
import { foo } from 'myModule';

alert(foo());
```

### `@JsName` 註解 {id="jsname-annotation"}

在某些情況下（例如為了支援多載），Kotlin 編譯器會重整（mangle）JavaScript 程式碼中產生的函式和屬性名稱。若要控制產生的名稱，可以使用 `@JsName` 註解：

```kotlin
// 模組 'kjs'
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

現在您可以透過以下方式從 JavaScript 中使用此類別：

```javascript
// 如有必要，根據所選模組系統匯入 'kjs'
var person = new kjs.Person("Dmitry");   // 參照模組 'kjs'
person.hello();                          // 印出 "Hello Dmitry!"
person.helloWithGreeting("Servus");      // 印出 "Servus Dmitry!"
```

如果我們沒有指定 `@JsName` 註解，相應函式的名稱將包含一個根據函式簽章計算出的後綴，例如 `hello_61zpoe$`。

請注意，在某些情況下 Kotlin 編譯器不會套用名稱重整：
- `external` 宣告不會被重整。
- 繼承自 `external` 類別的非 `external` 類別中，任何覆寫的函式都不會被重整。

`@JsName` 的參數必須是作為有效識別符號的常數字串常值。
若嘗試將非識別符號字串傳遞給 `@JsName`，編譯器將會報錯。
以下範例會產生編譯期錯誤：

```kotlin
@JsName("new C()")   // 此處報錯
external fun newC()
```

### `@JsExport` 註解 {id="jsexport-annotation"}
<primary-label ref="experimental-general"/>

透過將 `@JsExport` 註解套用至頂層宣告（例如類別、介面或函式），您可以讓 JavaScript 或 TypeScript 使用 Kotlin 宣告。該註解會以 Kotlin 中指定的名稱匯出所有巢狀宣告。

例如，以下說明如何匯出帶有巢狀類別和具名伴生物件（companion object）的 Kotlin 介面：

```kotlin
@JsExport
interface Identity {
     class Metadata(val tag: String)

    companion object Registry {
        val defaultTag = "GUEST"
    }
}
```

目前，`@JsExport` 註解是讓您的函式可從 Kotlin 外部被看見的唯一方式。

`@JsExport` 註解也可用於：

* 多平台專案中的通用程式碼。它僅在編譯 JavaScript 目標時生效，並允許您匯出非平台專屬的 Kotlin 宣告。
* 與 [`@JsName` 註解](#jsname-annotation) 一起使用，以指定產生和匯出函式的名稱。這有助於解決匯出時的歧義（例如具有相同名稱的函式多載）。
* 使用 `@file:JsExport` 在檔案層級套用。

#### 匯出數值類別 (value class) {id="export-value-classes"}

您可以將 Kotlin 的[內嵌數值類別](inline-classes.md)匯出為一般的 TypeScript 類別。

若要匯出數值類別，請在 Kotlin 端使用 `@JsExport` 註解標記它：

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

在 TypeScript 端，它看起來就像一個普通的類別：

```typescript
// TypeScript
import { AuthService, Email } from "..."
const auth = new AuthService();

console.log(await auth.login(new Email("jane@example.com"))); 
// "Welcome, jane@example.com!"
console.log(await auth.login(new Email("not-an-email"))); 
// "Invalid email"
```

#### 匯出暫停 Lambda {id="export-suspending-lambdas"}

您可以將 Kotlin 的[暫停 Lambda 運算式](lambdas.md#lambda-expressions-and-anonymous-functions)匯出為 JavaScript 的 [async 函式](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)：

1. 若要啟用此功能，請在 `build.gradle.kts` 檔案中加入以下編譯器選項：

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

2. 使用 `@JsExport` 註解標記相關的 Kotlin 宣告：

    ```kotlin
    // Kotlin
    @JsExport
    class TaskRunner {
        suspend fun runTask(task: suspend () -> String): String {
            return task()
        }
    }
    ```

3. 在 TypeScript 端，`suspend` Lambda 將會對應到一般的 `async` 函式：

    ```typescript
    // TypeScript
    import { TaskRunner } from "..."
    
    const runner = new TaskRunner();
    const result = await runner.runTask(async () => "done");
    console.log(result); // "done"
    ```

#### 匯出型別別名 {id="export-type-aliases"}

如果 Kotlin [型別別名](type-aliases.md)所指向的型別可匯出，您就可以將該型別別名匯出至 TypeScript。
編譯器會產生相對應的 TypeScript 型別別名。

若要匯出型別別名，請在 Kotlin 端使用 `@JsExport` 註解標記它：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

在 TypeScript 端，它會為 `Catalog` 型別別名保留相同的名稱：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

### `@JsNoRuntime` 註解 {id="jsnoruntime-annotation"}

您可以使用 `@JsNoRuntime` 註解將 Kotlin 介面匯出至 JavaScript/TypeScript。
它允許直接對應到一般的 TypeScript 介面。

若要匯出 Kotlin 介面（例如從 Kotlin Multiplatform 專案）：

1. 在通用程式碼中以 `@JsNoRuntime` 標註 Kotlin 介面：

    ```kotlin
    // commonMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    expect interface DataProcessor {
        fun process(data: String): Int 
    }
    ```

2. 在 JS 專屬原始碼中提供帶有 `@JsNoRuntime` 的 actual 實作：

    ```kotlin
    // jsMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    actual interface DataProcessor {
        actual fun process(data: String): Int
    } 
    ```
    
3. 在 TypeScript 端，該介面將對應至一般的 TypeScript 介面：
    
    ```typescript
    // 產生的 .d.ts
    export interface DataProcessor {
        process(data: string): number;
    }
    ```

對於 Kotlin Multiplatform 專案，一般規則如下：

* `expect` 和 `actual` 介面宣告都必須標註 `@JsNoRuntime`。唯一的例外是在 `actual` 端平台專屬程式碼中的 `external` 實作，該實作不需要註解。
* 禁止在 `expect` 端的通用程式碼中使用 `external` 介面宣告。請改用標註有 `@JsNoRuntime` 的一般介面。

使用 `@JsNoRuntime` 匯出 Kotlin 介面有一些限制。該註解不允許用於：

* `external` 介面，因為它們預設的行為就如同已經套用了 `@JsNoRuntime`。新增該註解會導致編譯器發出警告。
* `is` 和 `as` 型別檢查。
* 使用 [`::class` 語法](js-reflection.md)的類別參照。
* 作為[具體化型別引數 (reified type argument)](inline-functions.md#reified-type-parameters) 傳遞的介面。

### `@JsStatic` {id="jsstatic"}
<primary-label ref="experimental-general"/>

`@JsStatic` 註解指示編譯器為目標宣告產生額外的 static 方法。
這有助於您直接在 JavaScript 中使用來自 Kotlin 程式碼的 static 成員。

您可以將 `@JsStatic` 註解套用至具名物件中定義的函式，以及宣告在類別和介面內部的伴生物件函式。如果您使用此註解，編譯器將同時產生該物件的 static 方法以及物件本身的實例方法。例如：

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

現在，`callStatic()` 函式在 JavaScript 中是靜態的，而 `callNonStatic()` 函式則不是：

```javascript
// JavaScript
C.callStatic();              // 有效，存取 static 函式
C.callNonStatic();           // 錯誤，在產生的 JavaScript 中不是 static 函式
C.Companion.callStatic();    // 實例方法仍然保留
C.Companion.callNonStatic(); // 唯一可行的方式
```

也可以將 `@JsStatic` 註解套用至物件或伴生物件的屬性，使其 getter 和 setter 方法成為該物件或包含伴生物件之類別中的 static 成員。

此功能為[實驗性功能](components-stability.md#stability-levels-explained)。歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-18891/JS-provide-a-way-to-declare-static-members-JsStatic) 中分享您的回饋。

### 使用 `BigInt` 型別表示 Kotlin 的 `Long` 型別 {id="use-bigint-type-to-represent-kotlin-s-long-type"}
<primary-label ref="experimental-general"/>

當編譯為現代 JavaScript (ES2020) 時，Kotlin/JS 會使用 JavaScript 內建的 `BigInt` 型別來表示 Kotlin 的 `Long` 值。

若要啟用對 `BigInt` 型別的支援，您需要在 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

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

此功能為[實驗性功能](components-stability.md#stability-levels-explained)。歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-57128/KJS-Use-BigInt-to-represent-Long-values-in-ES6-mode) 中分享您的回饋。

#### 在匯出的宣告中使用 `Long` {id="use-long-in-exported-declarations"}

由於 Kotlin 的 `Long` 型別可以編譯為 JavaScript 的 `BigInt` 型別，因此 Kotlin/JS 支援將 `Long` 值匯出至 JavaScript。

若要啟用此功能：

1. 允許在 Kotlin/JS 中匯出 `Long`。在 `build.gradle(.kts)` 檔案的 `freeCompilerArgs` 屬性中新增以下編譯器選項：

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

2. 啟用 `BigInt` 型別。請參閱[使用 `BigInt` 型別表示 Kotlin 的 `Long` 型別](#use-bigint-type-to-represent-kotlin-s-long-type)了解如何啟用它。

### 使用 `BigInt64Array` 型別表示 Kotlin 的 `LongArray` 型別 {id="use-bigint64array-type-to-represent-kotlin-s-longarray-type"}
<primary-label ref="experimental-general"/>

在編譯為 JavaScript 時，Kotlin/JS 可以使用 JavaScript 內建的 `BigInt64Array` 型別來表示 Kotlin 的 `LongArray` 值。

若要啟用對 `BigInt64Array` 型別的支援，請在 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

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

此功能為[實驗性功能](components-stability.md#stability-levels-explained)。歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-79284/Use-BigInt64Array-for-LongArray) 中分享您的回饋。

## 實作暫停函式介面 {id="implement-suspend-function-interfaces"}

Kotlin/JS 並未完全支援實作暫停函式介面（例如 `suspend () -> Unit`）的類別。
編譯器會針對此類類別發出警告。

直接呼叫該實例可正常運作，但若將其向上轉型（upcast）為暫停函式介面，會使 JavaScript 將該值視為普通函式，導致呼叫在執行時擲出 `TypeError`：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}

suspend fun execute(task: suspend () -> Unit) {
    // 擲出 TypeError: task is not a function
    task()
}

suspend fun main() {
    val task = BackgroundTask()
    task()                     // 正常運作
    execute(BackgroundTask())  // 失敗，向上轉型為 suspend () -> Unit
}
```

請改用具有標準方法的普通類別或暫停 Lambda。如果您的程式碼絕不會向上轉型該實例，可以隱藏該警告：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

## JavaScript 中的 Kotlin 型別 {id="kotlin-types-in-javascript"}

了解 Kotlin 型別如何對應到 JavaScript 型別：

| Kotlin                                                           | JavaScript                | 說明                                                                                                           |
|------------------------------------------------------------------|---------------------------|----------------------------------------------------------------------------------------------------------------|
| `Byte`, `Short`, `Int`, `Float`, `Double`                        | `Number`                  |                                                                                                                |
| `Char`                                                           | `Number`                  | 該數值代表字元的字元碼。                                                                                       |
| `Long`                                                           | `BigInt`                  | 設定 [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target) 或設定 [`-Xes-long-as-bigint` 編譯器選項](compiler-reference.md#xes-long-as-bigint)。          |
| `Boolean`                                                        | `Boolean`                 |                                                                                                                |
| `String`                                                         | `String`                  |                                                                                                                |
| `Array`                                                          | `Array`                   |                                                                                                                |
| `ByteArray`                                                      | `Int8Array`               |                                                                                                                |
| `ShortArray`                                                     | `Int16Array`              |                                                                                                                |
| `IntArray`                                                       | `Int32Array`              |                                                                                                                |
| `CharArray`                                                      | `UInt16Array`             | 帶有屬性 `$type$ == "CharArray"`。                                                                             |
| `FloatArray`                                                     | `Float32Array`            |                                                                                                                |
| `DoubleArray`                                                    | `Float64Array`            |                                                                                                                |
| `LongArray`                                                      | `BigInt64Array`           | 設定 [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target) 或設定 [`-Xes-long-as-bigint` 編譯器選項](compiler-reference.md#xes-long-as-bigint)。          |
| `BooleanArray`                                                   | `Int8Array`               | 帶有屬性 `$type$ == "BooleanArray"`。                                                                          |
| `List`, `MutableList`                                            | `KtList`, `KtMutableList` | 透過 `KtList.asJsReadonlyArrayView` 或 `KtMutableList.asJsArrayView` 公開 `Array`。                            |
| `Map`, `MutableMap`                                              | `KtMap`, `KtMutableMap`   | 透過 `KtMap.asJsReadonlyMapView` 或 `KtMutableMap.asJsMapView` 公開 ES2015 `Map`。                             |
| `Set`, `MutableSet`                                              | `KtSet`, `KtMutableSet`   | 透過 `KtSet.asJsReadonlySetView` 或 `KtMutableSet.asJsSetView` 公開 ES2015 `Set`。                             |
| `Unit`                                                           | `undefined`               | 作為傳回型別使用時可匯出，但作為參數型別使用時不可匯出。                                                      |
| `Any`                                                            | `Object`                  |                                                                                                                |
| `Throwable`                                                      | `Error`                   |                                                                                                                |
| `enum class Type`                                                | `Type`                    | 列舉項目公開為 static 類別屬性 (`Type.ENTRY`)。                                                                |
| 可為 null 的 `Type?`                                             | `Type`、`null` 或 `undefined` |                                                                                                                |
| 所有其他 Kotlin 型別（標記有 `@JsExport` 的除外）                | 不支援                    | 包含 Kotlin 的[無正負號整數型別](unsigned-integer-types.md)。                                                 |

此外，請務必了解：

* Kotlin 保留了 `kotlin.Int`、`kotlin.Byte`、`kotlin.Short`、`kotlin.Char` 和 `kotlin.Long` 的溢位語意。
* Kotlin 在執行時無法區分數值型別（`kotlin.Long` 除外），因此以下程式碼可以正常執行：
  
  ```kotlin
  fun f() {
      val x: Int = 23
      val y: Any = x
      println(y as Float)
  }
  ```

* Kotlin 在 JavaScript 中保留了物件的延遲載入（lazy object initialization）。