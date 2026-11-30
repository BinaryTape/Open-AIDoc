[//]: # (title: 在 Kotlin 中使用 JavaScript 程式碼)

Kotlin 最初設計時就考慮到與 Java 平台的輕鬆互通：它將 Java 類別視為 Kotlin 類別，而 Java 也將 Kotlin 類別視為 Java 類別。

然而，JavaScript 是一種動態型別語言，這意味著它不會在編譯期檢查型別。你可以透過 [dynamic](dynamic-type.md) 型別在 Kotlin 中自由地與 JavaScript 互動。如果你想充分發揮 Kotlin 型別系統的強大威力，可以為 JavaScript 程式庫建立 external 宣告，這些宣告將能被 Kotlin 編譯器及其周邊工具所理解。

## 內嵌 JavaScript {id="inline-javascript"}

你可以使用 [`js()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/js.html) 函式將 JavaScript 程式碼內嵌到你的 Kotlin 程式碼中：

```kotlin
fun jsTypeOf(o: Any): String {
    return js("typeof o")
}
```

JavaScript 程式碼內嵌完全支援 [ES2015 特性](js-project-setup.md#set-an-ecmascript-target)，包括：

* `const` 和 `let` 變數宣告
* ES 類別
* 產生器 (Generators)
* Lambda（[箭頭函式](whatsnew21.md#support-for-generating-es2015-arrow-functions)）
* 展開運算子與其餘運算子 (Spread and rest operators)
* 樣板字串 (Template strings)

由於 `js` 的參數會在編譯期進行剖析並「原樣」轉換為 JavaScript 程式碼，因此它必須是字串常數。所以，以下程式碼是不正確的：

```kotlin
fun jsTypeOf(o: Any): String {
    return js(getTypeof() + " o") // 錯誤：引數必須是字串常數
    // 編譯器無法對字串連接進行求值
}

fun getTypeof() = "typeof"
```

相反地，例如要內嵌其餘運算子，請使用字串常數：

```kotlin
fun runSumExample() {
    val sum = js("(...nums) => nums.reduce((a, b) => a + b, 0)")
    println(sum(1, 2, 3, 4))
}
```

> 呼叫 `js()` 會回傳 [`dynamic`](dynamic-type.md) 型別的結果，該型別在編譯期不提供型別安全保障。
>
{style="note"}

## `external` 修飾詞 {id="external-modifier"}

為了告訴 Kotlin 某個宣告是用純 JavaScript 編寫的，你應該使用 `external` 修飾詞對其進行標記。
當編譯器看到這樣的宣告時，它會假定對應類別、函式或屬性的實作是由外部提供的（由開發人員提供或透過 [npm 相依項](js-project-setup.md#npm-dependencies)提供），因此不會嘗試從該宣告產生任何 JavaScript 程式碼。這也是為什麼 `external` 宣告不能有主體的原因。例如：

```kotlin
external fun alert(message: Any?): Unit

external class Node {
    val firstChild: Node

    fun append(child: Node): Node

    fun removeChild(child: Node): Node

    // 等等
}

external val window: Window
```

請注意，`external` 修飾詞會被巢狀宣告繼承。這就是為什麼在範例的 `Node` 類別中，成員函式和屬性之前沒有 `external` 修飾詞的原因。

`external` 修飾詞僅允許用於套件層級的宣告。你不能在非 `external` 類別中宣告 `external` 成員。

### 宣告類別的 (static) 成員 {id="declare-static-members-of-a-class"}

在 JavaScript 中，你可以在原型 (prototype) 或類別本身上定義成員：

``` javascript
function MyClass() { ... }
MyClass.sharedMember = function() { /* implementation */ };
MyClass.prototype.ownMember = function() { /* implementation */ };
```

Kotlin 中沒有這樣的語法。但是，在 Kotlin 中我們有[`伴隨物件 (companion objects)`](object-declarations.md#companion-objects)。Kotlin 以一種特殊的方式處理 `external` 類別的伴隨物件：它不會期待一個物件，而是將伴隨物件的成員視為該類別本身的成員。上述範例中的 `MyClass` 可以描述如下：

```kotlin
external class MyClass {
    companion object {
        fun sharedMember()
    }

    fun ownMember()
}
```

### 宣告帶有預設值的參數 {id="declare-parameters-with-default-values"}

如果你正在為帶有預設值參數的 JavaScript 函式編寫 external 宣告，請使用 `definedExternally`。
這會將預設值的產生委派給 JavaScript 函式本身：

```kotlin
external fun myFunWithOptionalArgs(
    x: Int,
    y: String = definedExternally,
    z: String = definedExternally
)
```

有了這個 external 宣告，你在呼叫 `myFunWithOptionalArgs` 時可以使用一個必要引數和兩個選用引數，其中預設值會由 `myFunWithOptionalArgs` 的 JavaScript 實作來計算。

### 繼承 JavaScript 類別 {id="extend-javascript-classes"}

你可以輕鬆地繼承 JavaScript 類別，就像它們是 Kotlin 類別一樣。只需定義一個 `external open` 類別，並用非 `external` 類別繼承它即可。例如：

```kotlin
open external class Foo {
    open fun run()
    fun stop()
}

class Bar : Foo() {
    override fun run() {
        window.alert("Running!")
    }

    fun restart() {
        window.alert("Restarting")
    }
}
```

這存在一些限制：

- 當 external 基底類別的函式被依簽章多載時，你無法在衍生類別中覆寫它。
- 你無法覆寫包含帶有預設值參數的函式。
- 非 external 類別無法被 external 類別繼承。

### external 介面 {id="external-interfaces"}

JavaScript 沒有介面的概念。當一個函式要求其參數支援 `foo` 和 `bar` 這兩個方法時，你只需傳入一個實際具有這些方法的物件即可。

你可以在靜態型別的 Kotlin 中使用介面來表達這個概念：

```kotlin
external interface HasFooAndBar {
    fun foo()

    fun bar()
}

external fun myFunction(p: HasFooAndBar)
```

external 介面的典型使用案例是用於描述設定物件。例如：

```kotlin
external interface JQueryAjaxSettings {
    var async: Boolean

    var cache: Boolean

    var complete: (JQueryXHR, String) -> Unit

    // 等等
}

fun JQueryAjaxSettings(): JQueryAjaxSettings = js("{}")

external class JQuery {
    companion object {
        fun get(settings: JQueryAjaxSettings): JQueryXHR
    }
}

fun sendQuery() {
    JQuery.get(JQueryAjaxSettings().apply {
        complete = { (xhr, data) ->
            window.alert("Request complete")
        }
    })
}
```

external 介面有一些限制：

- 它們不能用於 `is` 檢查的右側。
- 它們不能作為具體化型別引數 (reified type arguments) 傳遞。
- 它們不能用於類別常值運算式（例如 `I::class`）。
- 轉型為 external 介面的 `as` 轉換一律會成功。
    轉型為 external 介面會產生「Unchecked cast to external interface」編譯期警告。該警告可以使用 `@Suppress("UNCHECKED_CAST_TO_EXTERNAL_INTERFACE")` 註解來隱藏。

    IntelliJ IDEA 也可以自動產生 `@Suppress` 註解。透過燈泡圖示或 Alt-Enter 開啟意圖操作選單，然後點擊「Unchecked cast to external interface」檢查旁邊的小箭頭。在此處，你可以選擇隱藏範圍，你的 IDE 將會相應地將註解新增到你的檔案中。

### 轉換 (Casts) {id="casts"}

除了在無法轉型時會擲出 `ClassCastException` 的[「不安全」轉型運算子](typecasts.md#unsafe-cast-operator) `as` 之外，Kotlin/JS 還提供了 [`unsafeCast<T>()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/unsafe-cast.html)。使用 `unsafeCast` 時，在執行時期_完全不進行型別檢查_。例如，考慮以下兩個方法：

```kotlin
fun usingUnsafeCast(s: Any) = s.unsafeCast<String>()
fun usingAsOperator(s: Any) = s as String
```

它們將相應地被編譯為：

```javascript
function usingUnsafeCast(s) {
    return s;
}

function usingAsOperator(s) {
    var tmp$;
    return typeof (tmp$ = s) === 'string' ? tmp$ : throwCCE();
}
```

## 相等性 {id="equality"}

與其他平台相比，Kotlin/JS 對於相等性檢查具有特殊的語意。

在 Kotlin/JS 中，Kotlin 的[參照相等性](equality.md#referential-equality)運算子（`===`）一律會轉換為 JavaScript 的[嚴格相等](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality)運算子（`===`）。

JavaScript 的 `===` 運算子不僅檢查兩個值是否相等，還會檢查這兩個值的型別是否相等：

```kotlin
fun main() {
    val name = "kotlin"
    val value1 = name.substring(0, 1)
    val value2 = name.substring(0, 1)

    println(value1 === value2)
    // 在 Kotlin/JS 上輸出 'true'
    // 在其他平台上輸出 'false'
}
```

此外，在 Kotlin/JS 中，[`Byte`、`Short`、`Int`、`Float` 和 `Double`](js-to-kotlin-interop.md#kotlin-types-in-javascript) 數值型別在執行時期全部表示為 JavaScript 的 `Number` 型別。因此，這五種型別的值是無法區分的：

```kotlin
fun main() {
    println(1.0 as Any === 1 as Any)
    // 在 Kotlin/JS 上輸出 'true'
    // 在其他平台上輸出 'false'
}
```

> 如需了解更多關於 Kotlin 中相等性的資訊，請參閱[相等性](equality.md)文件。
> 
{style="tip"}