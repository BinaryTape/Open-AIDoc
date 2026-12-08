[//]: # (title: Kotlin/Wasm 與 JavaScript 的互通性)

<web-summary>從 Kotlin/Wasm 呼叫 JavaScript，並將 Kotlin 函式匯出至 JavaScript。了解型別如何對應，以及例外如何跨越語言邊界。</web-summary>

Kotlin/Wasm 允許你在 Kotlin 中使用 JavaScript 程式碼，以及在 JavaScript 中使用 Kotlin 程式碼。

與 [Kotlin/JS](js-overview.md) 一樣，Kotlin/Wasm 編譯器也具備與 JavaScript 的互通性。如果你熟悉 Kotlin/JS 的互通性，你會發現 Kotlin/Wasm 的互通性與其相似。然而，仍有一些關鍵差異需要考量。

> Kotlin/Wasm 已達[穩定 (Stable)](components-stability.md)階段，但其 JavaScript 互通性的設計仍在持續演進，並可能在未來的版本中變更。若需要進行變更，我們將提供平滑的遷移路徑，讓你有時間在變更影響相容性之前更新程式碼。
>
{style="warning"} 

## 在 Kotlin 中使用 JavaScript 程式碼 {id="use-javascript-code-in-kotlin"}

了解如何透過 `external` 宣告、包含 JavaScript 程式碼片段的函式，以及 `@JsModule` 註解在 Kotlin 中使用 JavaScript 程式碼。

### External 宣告 {id="external-declarations"}

預設情況下，外部 JavaScript 程式碼在 Kotlin 中是不可見的。
若要在 Kotlin 中使用 JavaScript 程式碼，你可以使用 `external` 宣告來描述其 API。

#### JavaScript 函式 {id="javascript-functions"}

考慮以下 JavaScript 函式：

```javascript
function greet (name) {
    console.log("Hello, " + name + "!");
}
```

你可以在 Kotlin 中將其宣告為 `external` 函式：

```kotlin
external fun greet(name: String)
```

External 函式沒有主體，你可以像呼叫一般 Kotlin 函式一樣呼叫它：

```kotlin
fun main() {
    greet("Alice")
}
```

#### JavaScript 屬性 {id="javascript-properties"}

考慮以下全域 JavaScript 變數：

```javascript
let globalCounter = 0;
```

你可以在 Kotlin 中使用 external `var` 或 `val` 屬性來宣告它：

```kotlin
external var globalCounter: Int
```

這些屬性是在外部初始化的。屬性在 Kotlin 程式碼中不能有 `= value` 初始化運算式。

#### JavaScript 類別 {id="javascript-classes"}

考慮以下 JavaScript 類別：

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

你可以在 Kotlin 中將其作為 external 類別使用：

```kotlin
external class Rectangle(height: Double, width: Double) : JsAny {
    val height: Double
    val width: Double
    fun area(): Double
}
```

位於 `external` 類別內的所有宣告都會隱式視為 external。

#### External 介面 {id="external-interfaces"}

你可以在 Kotlin 中描述 JavaScript 物件的形狀 (shape)。考慮以下 JavaScript 函式及其傳回值：

```javascript
function createUser (name, age) {
    return { name: name, age: age };
}
```

看看如何使用 `external interface User` 型別在 Kotlin 中描述其形狀：

```kotlin
external interface User : JsAny {
    val name: String
    val age: Int
}

external fun createUser(name: String, age: Int): User
```

External 介面沒有執行階段型別資訊，純粹是編譯期的概念。
因此，與一般介面相比，external 介面有一些限制：
* 你不能在 `is` 檢查的右側使用它們。
* 你不能在類別常值運算式（例如 `User::class`）中使用它們。
* 你不能將它們作為具現化型別引數傳遞。
* 使用 `as` 轉換為 external 介面一律會成功。

#### External 物件 {id="external-objects"}

考慮以下保存物件的 JavaScript 變數：

```javascript
let Counter = {
    value: 0,
    step: 1,
    increment () {
        this.value += this.step;
    }
};
```

你可以在 Kotlin 中將其作為 external 物件使用：

```kotlin
external object Counter : JsAny {
    fun increment()
    val value: Int
    var step: Int
}
```

#### External 型別階層結構 {id="external-type-hierarchy"}

與一般類別和介面類似，你可以宣告 external 宣告以繼承其他 external 類別並實作 external 介面。
但是，你不能在同一個型別階層結構中混合使用 external 和非 external 宣告。

#### 使用 `@nativeInvoke` 的可呼叫 JavaScript 物件 {id="callable-javascript-objects-with-nativeinvoke"}
<primary-label ref="experimental-opt-in"/>

你可以在 `external` 宣告（類別或介面）的 Kotlin 成員函式上使用 `@nativeInvoke` 註解，使其能夠像 JavaScript 函式一樣被呼叫。

透過此註解，在 Kotlin 中對該函式的每次呼叫都會轉譯為對 JavaScript 物件的直接呼叫：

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

> 在出現穩定互通性的設計之前，`@nativeInvoke` 註解只是一個暫時性解決方案。
> 目前，當你使用 `@nativeInvoke` 時，編譯器會回報警告。
>
> {style="note"}

### 包含 JavaScript 程式碼的 Kotlin 函式 {id="kotlin-functions-with-javascript-code"}

你可以透過定義帶有 `= js("code")` 主體的函式，將 JavaScript 程式碼片段新增至 Kotlin/Wasm 程式碼中：

```kotlin
fun getCurrentURL(): String =
    js("window.location.href")
```

如果你想要執行一段 JavaScript 陳述式區塊，請使用花括號 `{}` 包裹字串內的程式碼：

```kotlin
fun setLocalSettings(value: String): Unit = js(
    """{
        localStorage.setItem('settings', value);
}"""
)
```

如果你想要傳回一個物件，請使用圓括號 `()` 包裹花括號 `{}`：

```kotlin
fun createJsUser(name: String, age: Int): JsAny =
    js("({ name: name, age: age })")
```

Kotlin/Wasm 以特殊方式處理對 `js()` 函式的呼叫，且其實作有一些限制：
* 呼叫 `js()` 函式時必須提供字串常值引數。
* 對 `js()` 函式的呼叫必須是函式主體中的唯一運算式。
* `js()` 函式僅允許從套件層級函式中呼叫。
* 必須明確提供函式的傳回型別。
* [型別](#type-correspondence)受到限制，類似於 `external fun`。

Kotlin 編譯器會將該程式碼字串放入產生的 JavaScript 檔案中的函式內，並將其匯入為 WebAssembly 格式。
Kotlin 編譯器不會驗證這些 JavaScript 程式碼片段。
如果有 JavaScript 語法錯誤，會在執行 JavaScript 程式碼時回報。

> `@JsFun` 註解具有類似功能，且很可能會被棄用。
>
{style="note"}

### JavaScript 模組 {id="javascript-modules"}

預設情況下，external 宣告對應於 JavaScript 全域作用域。如果你使用 [`@JsModule` 註解](js-modules.md#jsmodule-annotation)標記 Kotlin 檔案，則其中的所有 external 宣告都將從指定的模組匯入。

考慮以下 JavaScript 程式碼範例：

```javascript
// users.mjs
export let maxUsers = 10;

export class User {
    constructor (username) {
        this.username = username;
    }
}
```

透過 `@JsModule` 註解在 Kotlin 中使用此 JavaScript 程式碼：

```kotlin
// Kotlin
@file:JsModule("./users.mjs")

external val maxUsers: Int

external class User : JsAny {
    constructor(username: String)

    val username: String
}
```

### 陣列互通性 {id="array-interoperability"}

你可以將 JavaScript 的 `JsArray<T>` 複製到 Kotlin 的原生 `Array` 或 `List` 型別中；同樣地，你也可以將這些 Kotlin 型別複製到 `JsArray<T>`。

若要將 `JsArray<T>` 轉換為 `Array<T>` 或反向轉換，請使用可用的[配接器函式](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)之一。

以下是泛型型別之間轉換的範例：

```kotlin
val list: List<JsString> =
    listOf("Kotlin", "Wasm").map { it.toJsString() }

// 使用 .toJsArray() 將 List 或 Array 轉換為 JsArray
val jsArray: JsArray<JsString> = list.toJsArray()

// 使用 .toArray() 與 .toList() 將其轉換回 Kotlin 型別 
val kotlinArray: Array<JsString> = jsArray.toArray()
val kotlinList: List<JsString> = jsArray.toList()
```

類似的配接器函式也可用於將具型別陣列轉換為其對應的 Kotlin 型別（例如 `IntArray` 與 `Int32Array`）。如需詳細資訊與實作，請參閱 [`kotlinx-browser` 存儲庫](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)。

以下是具型別陣列之間轉換的範例：

```kotlin
import org.khronos.webgl.*

    // ...

    val intArray: IntArray = intArrayOf(1, 2, 3)
    
    // 使用 .toInt32Array() 將 Kotlin IntArray 轉換為 JavaScript Int32Array
    val jsInt32Array: Int32Array = intArray.toInt32Array()
    
    // 使用 toIntArray() 將 JavaScript Int32Array 轉換回 Kotlin IntArray
    val kotlinIntArray: IntArray = jsInt32Array.toIntArray()
```

## 在 JavaScript 中使用 Kotlin 程式碼 {id="use-kotlin-code-in-javascript"}

了解如何透過 `@JsExport` 註解在 JavaScript 中使用你的 Kotlin 程式碼。

### 帶有 @JsExport 註解的函式 {id="functions-with-the-jsexport-annotation"}

若要讓 JavaScript 程式碼可以使用 Kotlin/Wasm 函式，請使用 `@JsExport` 註解：

```kotlin
// Kotlin/Wasm

@JsExport
fun addOne(x: Int): Int = x + 1
```

標記有 `@JsExport` 註解的 Kotlin/Wasm 函式會以屬性形式呈現在產生的 `.mjs` 模組之 `default` 匯出中。
接著你就可以在 JavaScript 中使用此函式：

```javascript
// JavaScript

import exports from "./module.mjs"

exports.addOne(10)
```

Kotlin/Wasm 編譯器能夠根據 Kotlin 程式碼中的任何 `@JsExport` 宣告產生 TypeScript 定義。IDEs 和 JavaScript 工具可以使用這些定義來提供程式碼自動補全、協助型別檢查，並讓從 JavaScript 和 TypeScript 取用 Kotlin 程式碼變得更加容易。

Kotlin/Wasm 編譯器會收集標記有 `@JsExport` 註解的任何頂層函式，並在 `.d.ts` 檔案中自動產生 TypeScript 定義。

若要產生 TypeScript 定義，請在 `build.gradle.kts` 檔案的 `wasmJs{}` 區塊中加入 `generateTypeScriptDefinitions()` 函式：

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

> 在 Kotlin/Wasm 中產生 TypeScript 宣告檔案為[實驗性功能](components-stability.md#stability-levels-explained)。它可能隨時被移除或變更。
>
{style="warning"}

## 型別對應 {id="type-correspondence"}

Kotlin/Wasm 僅允許在 JavaScript 互通宣告的簽章中使用特定型別。這些限制統一適用於帶有 `external`、`= js("code")` 或 `@JsExport` 的宣告。

看看 Kotlin 型別如何對應至 JavaScript 型別：

| Kotlin                                                     | JavaScript                        |
|------------------------------------------------------------|-----------------------------------|
| `Byte`, `Short`, `Int`, `Char`, `UByte`, `UShort`, `UInt`, | `Number`                          |
| `Float`, `Double`,                                         | `Number`                          |
| `Long`, `ULong`,                                           | `BigInt`                          |
| `Boolean`,                                                 | `Boolean`                         |
| `String`,                                                  | `String`                          |
| 位於傳回位置的 `Unit`                                      | `undefined`                       |
| 函式型別，例如 `(String) -> Int`                           | Function                          |
| `JsAny` 及其子型別                                         | 任意 JavaScript 值                |
| `JsReference`                                              | 指向 Kotlin 物件的不透明參照      |
| 其他型別                                                   | 不支援                            |

你也可以使用這些型別的可為 null 版本。

### JsAny 型別 {id="jsany-type"}

在 Kotlin 中，JavaScript 值是以 `JsAny` 型別及其子型別來表示。

Kotlin/Wasm 標準程式庫提供了其中部分型別的表示：
* 套件 `kotlin.js`：
    * `JsAny`
    * `JsBoolean`, `JsNumber`, `JsString`
    * `JsArray`
    * `Promise`

你也可以透過宣告 `external` 介面或類別來建立自訂的 `JsAny` 子型別。

### JsReference 型別 {id="jsreference-type"}

Kotlin 值可以透過 `JsReference` 型別作為不透明參照傳遞給 JavaScript。

例如，如果你想將這個 Kotlin 類別 `User` 公開給 JavaScript：

```kotlin
class User(var name: String)
```

你可以使用 `toJsReference()` 函式建立 `JsReference<User>` 並將其傳回給 JavaScript：

```kotlin
@JsExport
fun createUser(name: String): JsReference<User> {
    return User(name).toJsReference()
}
```

這些參照在 JavaScript 中無法直接使用，其行為類似於空的凍結 JavaScript 物件。
若要對這些物件進行操作，你需要使用 `get()` 方法解包參照值，將更多函式匯出給 JavaScript：

```kotlin
@JsExport
fun setUserName(user: JsReference<User>, name: String) {
    user.get().name = name
}
```

你可以從 JavaScript 建立一個類別並變更其名稱：

```javascript
import UserLib from "./userlib.mjs"

let user = UserLib.createUser("Bob");
UserLib.setUserName(user, "Alice");
```

### 型別參數 {id="type-parameters"}

如果型別參數具有 `JsAny` 或其子型別的上界，則 JavaScript 互通宣告可以擁有型別參數。例如：

```kotlin
external fun <T : JsAny> processData(data: JsArray<T>): T
```

## 例外處理 {id="exception-handling"}

你可以在 Kotlin/Wasm 程式碼中使用 Kotlin `try-catch` 運算式來擷取 JavaScript 例外。例外處理的運作方式如下：

* 從 JavaScript 拋出的例外：在 Kotlin 端可以取得詳細資訊。如果該例外傳播回 JavaScript，它將不再被包裝進 WebAssembly 中。

* 從 Kotlin 拋出的例外：可以在 JavaScript 端像一般的 JS 錯誤一樣被擷取。

以下範例示範在 Kotlin 端擷取 JavaScript 例外：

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

        // 印出完整的 JavaScript 堆疊追蹤 
        e.printStackTrace()
    }
}
```

此例外處理會在支援 [`WebAssembly.JSTag`](https://webassembly.github.io/exception-handling/js-api/#dom-webassembly-jstag) 功能的現代瀏覽器中自動運作：

* Chrome 115+
* Firefox 129+
* Safari 18.4+

## Kotlin/Wasm 與 Kotlin/JS 互通性差異 {id="kotlin-wasm-and-kotlin-js-interoperability-differences"}

雖然 Kotlin/Wasm 互通性與 Kotlin/JS 互通性有許多相似之處，但仍有一些關鍵差異需要考量：

|                         | **Kotlin/Wasm**                                                                                                                                                                                                     | **Kotlin/JS**                                                                                                                                       |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| **External 列舉**       | 不支援 external 列舉類別。                                                                                                                                                                                          | 支援 external 列舉類別。                                                                                                                            |
| **型別擴充**            | 不支援非 external 型別繼承 external 型別。                                                                                                                                                                          | 支援非 external 型別。                                                                                                                              |
| **`JsName` 註解**       | 僅在標記 external 宣告時有效。                                                                                                                                                                                      | 可用於變更一般非 external 宣告的名稱。                                                                                                              |
| **`js()` 函式**         | `js("code")` 函式呼叫僅允許作為套件層級函式的單一運算式主體。                                                                                                                                                       | `js("code")` 函式可以在任何情境中呼叫，並傳回 `dynamic` 值。                                                                                        |
| **模組系統**            | 僅支援 ES 模組。沒有類似 `@JsNonModule` 的註解。將其匯出作為 `default` 物件的屬性提供。僅允許匯出套件層級函式。                                                                                                    | 支援 ES 模組與舊版模組系統。提供具名 ESM 匯出。允許匯出類別與物件。                                                                                 |
| **型別**                | 對所有互通宣告 `external`、`= js("code")` 與 `@JsExport` 統一套用更嚴格的型別限制。僅允許特定的[內建 Kotlin 型別與 `JsAny` 子型別](#type-correspondence)。                                                         | 允許在 `external` 宣告中使用所有型別。限制[可用於 `@JsExport` 的型別](js-to-kotlin-interop.md#kotlin-types-in-javascript)。                         |
| **Long**                | 型別對應至 JavaScript 的 `BigInt`。                                                                                                                                                                                 | 在 JavaScript 中顯示為自訂類別。                                                                                                                     |
| **陣列**                | 目前尚未直接在互通性中支援。你可以改用新的 `JsArray` 型別。                                                                                                                                                          | 實作為 JavaScript 陣列。                                                                                                                            |
| **其他型別**            | 需要 `JsReference<>` 才能將 Kotlin 物件傳遞給 JavaScript。                                                                                                                                                          | 允許在 external 宣告中使用非 external Kotlin 類別型別。                                                                                              |
| **例外處理**            | 你可以使用 `JsException` 與 `Throwable` 型別擷取任何 JavaScript 例外。                                                                                                                                             | 可以使用 `Throwable` 型別擷取 JavaScript `Error`。可以使用 `dynamic` 型別擷取任何 JavaScript 例外。                                                 |
| **動態型別**            | 不支援 `dynamic` 型別。請改用 `JsAny`（見下方範例程式碼）。                                                                                                                                                         | 支援 `dynamic` 型別。                                                                                                                               |

> Kotlin/Wasm 不支援用於與無型別或弱型別物件進行互通的 Kotlin/JS [動態型別](dynamic-type.md)。你可以使用 `JsAny` 型別來取代 `dynamic` 型別：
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

## Web 相關的瀏覽器 API {id="web-related-browser-apis"}

[`kotlinx-browser` 程式庫](https://github.com/kotlin/kotlinx-browser)是一個獨立程式庫，提供 JavaScript 瀏覽器 API，包括：
* 套件 `org.khronos.webgl`：
  * 具型別陣列，例如 `Int8Array`。
  * WebGL 型別。
* 套件 `org.w3c.dom.*`：
  * DOM（文件物件模型）API 型別。
* 套件 `kotlinx.browser`：
  * DOM（文件物件模型）API 全域物件，例如 `window` 和 `document`。

若要使用 `kotlinx-browser` 程式庫中的宣告，請在專案的組建組態檔案中將其新增為相依性：

```kotlin
val wasmJsMain by getting {
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-browser:%kotlinxBrowserVersion%")
    }
}
```