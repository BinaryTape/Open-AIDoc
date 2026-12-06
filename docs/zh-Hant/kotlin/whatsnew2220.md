[//]: # (title: Kotlin 2.2.20 新功能)

<web-summary>閱讀 Kotlin 2.2.20 發行說明，內容涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及對 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發布日期：2025 年 9 月 10 日](releases.md#release-history)_

<tldr>
    <p>有關錯誤修正版本 2.2.21 的詳細資訊，請參閱<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.21">變更記錄</a></p>
</tldr>

Kotlin 2.2.20 現已發布，為 Web 開發帶來了重要變更。[Kotlin/Wasm 現已進入 Beta 階段](#kotlin-wasm)，
並改進了 [JavaScript 互通性中的例外處理](#improved-exception-handling-in-kotlin-wasm-and-javascript-interop)、
[npm 相依性管理](#separated-npm-dependencies)、[內建瀏覽器偵錯支援](#support-for-debugging-in-browsers-without-configuration)，
以及適用於 `js` 和 `wasmJs` 目標的全新 [共用原始碼集](#shared-source-set-for-js-and-wasmjs-targets)。

此外，以下是本次發布的一些主要重點：

* **Kotlin Multiplatform**：[Swift 匯出預設可用](#swift-export-available-by-default)、[Kotlin 程式庫穩定的跨平台編譯](#stable-cross-platform-compilation-for-kotlin-libraries)，以及宣告通用相依性的[全新方法](#new-approach-for-declaring-common-dependencies)。
* **語言**：[改進將 Lambda 傳遞給具有 suspend 函式型別的多載時的多載解析](#improved-overload-resolution-for-lambdas-with-suspend-function-types)。
* **Kotlin/Native**：[支援 Xcode 26、堆疊金絲雀（stack canaries），以及減小 Release 可執行檔的大小](#kotlin-native)。
* **Kotlin/JS**：[`Long` 數值會編譯為 JavaScript `BigInt`](#usage-of-the-bigint-type-to-represent-kotlin-s-long-type)。

> Web 版 Compose Multiplatform 進入 Beta 階段。若要了解更多，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2025/09/compose-multiplatform-1-9-0-compose-for-web-beta/)。
>
{style="note"}

你也可以在此影片中觀看這些更新的簡要概述：

<video src="https://www.youtube.com/v/QWpp5-LlTqA" title="Kotlin 2.2.21 新功能"/>

> 有關 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 Kotlin 2.2.20 的 Kotlin 外掛程式已隨附於最新版本的 IntelliJ IDEA 和 Android Studio 中。
若要更新，你只需在建置指令碼中將 Kotlin 版本變更為 2.2.20 即可。

詳情請參閱[更新至新版本](releases.md#update-to-a-new-kotlin-version)。

## 語言 {id="language"}

在 Kotlin 2.2.20 中，你可以試用計畫於 Kotlin 2.3.0 推出的後續語言特性，包括
[改進將 Lambda 傳遞給具有 `suspend` 函式型別的多載時的多載解析](#improved-overload-resolution-for-lambdas-with-suspend-function-types)
以及[支援在具有明確傳回型別的運算式主體中使用 `return` 陳述式](#support-for-return-statements-in-expression-bodies-with-explicit-return-types)。此版本還包含對
[`when` 運算式窮舉性檢查](#data-flow-based-exhaustiveness-checks-for-when-expressions)、
[具體化 `Throwable` catch 子句](#support-for-reified-types-in-catch-clauses) 以及 [Kotlin 契約](#improved-kotlin-contracts) 的改進。

### 改進具有 `suspend` 函式型別的 Lambda 的多載解析 {id="improved-overload-resolution-for-lambdas-with-suspend-function-types"}

以前，同時使用一般函式型別和 `suspend` 函式型別來多載函式時，在傳入 Lambda 時會導致模稜兩可（ambiguity）的錯誤。
你可以透過明確的型別轉換來解決此錯誤，但編譯器會錯誤地回報 `No cast needed` 警告：

```kotlin
// 定義兩個多載
fun transform(block: () -> Int) {}
fun transform(block: suspend () -> Int) {}

fun test() {
    // 因多載解析模稜兩可而失敗
    transform({ 42 })

    // 使用明確轉換，但編譯器會錯誤回報
    // "No cast needed" 警告
    transform({ 42 } as () -> Int)
}
```

透過此變更，當你同時定義了一般函式型別與 `suspend` 函式型別的多載時，未經轉型的 Lambda 將解析為一般多載。
使用 `suspend` 關鍵字可明確解析為 suspend 多載：

```kotlin
// 解析為 transform(() -> Int)
transform({ 42 })

// 解析為 transform(suspend () -> Int)
transform(suspend { 42 })
```

此行為將在 Kotlin 2.3.0 中預設啟用。若要現在測試，請使用以下編譯器選項將語言版本設定為 `2.3`：

```kotlin
-language-version 2.3
```

或者在你的 `build.gradle(.kts)` 檔案中進行配置：

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_3)
    }
}
```

歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-23610) 中提供回饋。

### 支援在具有明確傳回型別的運算式主體中使用 `return` 陳述式 {id="support-for-return-statements-in-expression-bodies-with-explicit-return-types"}

以前，在運算式主體中使用 `return` 會導致編譯器錯誤，因為這可能導致該函式的傳回型別被推論為 `Nothing`。

```kotlin
fun example() = return 42
// 錯誤：具有運算式主體的函式禁止使用 return
```

透過這項變更，只要明確寫出傳回型別，你現在就可以在運算式主體中使用 `return`：

```kotlin
// 明確指定傳回型別
fun getDisplayNameOrDefault(userId: String?): String = getDisplayName(userId ?: return "default")

// 失敗，因為未明確指定傳回型別
fun getDisplayNameOrDefault(userId: String?) = getDisplayName(userId ?: return "default")
```

同樣地，以往在具有運算式主體的函式中，位於 Lambda 和巢狀運算式內部的 `return` 陳述式有時會無意中成功編譯。
Kotlin 現在支援這些情況，前提是必須明確指定傳回型別。未明確指定傳回型別的情況將在 Kotlin 2.3.0 中棄用：

```kotlin
// 未明確指定傳回型別，且 return 陳述式位於 Lambda 內部，
// 這將被棄用
fun returnInsideLambda() = run { return 42 }

// 未明確指定傳回型別，且 return 陳述式位於區域變數的初始設定式中，
// 這將被棄用
fun returnInsideIf() = when {
    else -> {
        val result = if (someCondition()) return "" else "value"
        result
    }
}
```

此行為將在 Kotlin 2.3.0 中預設啟用。若要現在進行測試，請使用以下編譯器選項將語言版本設定為 `2.3`：

```kotlin
-language-version 2.3
```

或者在你的 `build.gradle(.kts)` 檔案中進行配置：

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_3)
    }
}
```

歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76926) 中提供回饋。

### 基於資料流的 `when` 運算式窮舉性檢查 {id="data-flow-based-exhaustiveness-checks-for-when-expressions"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 為 `when` 運算式引入了**基於資料流**的窮舉性檢查。
此前，編譯器的檢查僅限於 `when` 運算式本身，常常迫使你加入多餘的 `else` 分支。
透過此更新，編譯器現在會追蹤先前的條件檢查與提前回傳，因此你可以移除冗餘的 `else` 分支。

例如，編譯器現在能夠辨識當 `if` 條件滿足時函式會回傳，因此 `when` 運算式只需要處理剩餘的情況：

```kotlin
enum class UserRole { ADMIN, MEMBER, GUEST }

fun getPermissionLevel(role: UserRole): Int {
    // 在 when 運算式之外處理 Admin 情況
    if (role == UserRole.ADMIN) return 99

    return when (role) {
        UserRole.MEMBER -> 10
        UserRole.GUEST -> 1
        // 你不再需要包含此 else 分支 
        // else -> throw IllegalStateException()
    }
}
```

此功能屬於[實驗性功能](components-stability.md#stability-levels-explained)。
若要啟用，請在你的 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xdata-flow-based-exhaustiveness")
    }
}
```

### 支援在 `catch` 子句中使用具體化型別 {id="support-for-reified-types-in-catch-clauses"}
<primary-label ref="experimental-opt-in"/>

在 Kotlin 2.2.20 中，編譯器現在允許在 `inline` 函式的 `catch` 子句中使用[具體化泛型型別參數](inline-functions.md#reified-type-parameters)。

以下是一個範例：

```kotlin
inline fun <reified ExceptionType : Throwable> handleException(block: () -> Unit) {
    try {
        block()
        // 變更後現在允許這樣做
    } catch (e: ExceptionType) {
        println("Caught specific exception: ${e::class.simpleName}")
    }
}

fun main() {
    // 嘗試執行可能擲出 IOException 的操作
    handleException<java.io.IOException> {
        throw java.io.IOException("File not found")
    }
    // Caught specific exception: IOException
}
```

此前，嘗試在 `inline` 函式中攔截具體化 `Throwable` 型別會導致錯誤。

此行為將在 Kotlin 2.4.0 中預設啟用。
若要立即使用，請在你的 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-reified-type-in-catch")
    }
}
```

Kotlin 團隊感謝外部貢獻者 [Iven Krall](https://github.com/kralliv) 的貢獻。

### 改進的 Kotlin 契約 {id="improved-kotlin-contracts"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 對 [Kotlin 契約 (contracts)](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/contract.html) 進行了多項改進，包括：

* [支援契約型別斷言中的泛型](#support-for-generics-in-contract-type-assertions)。
* [支援在屬性存取子和特定運算子函式中使用契約](#support-for-contracts-inside-property-accessors-and-specific-operator-functions)。
* [支援契約中的 `returnsNotNull()` 函式](#support-for-the-returnsnotnull-function-in-contracts)，作為滿足條件時確保非 null 傳回值的一種方式。
* [全新 `holdsIn` 關鍵字](#new-holdsin-keyword)，允許你假設在傳入 Lambda 內部時條件為 true。

這些改進屬於[實驗性功能](components-stability.md#stability-levels-explained)。若要加入使用，在宣告契約時仍需使用 `@OptIn(ExperimentalContracts::class)` 註解。`holdsIn` 關鍵字和 `returnsNotNull()` 函式還需要 `@OptIn(ExperimentalExtendedContracts::class)` 註解。

若要使用這些改進，你還需要加入以下各節中說明的編譯器選項。

歡迎在我們的[問題追蹤器](https://kotl.in/issue)中提供回饋。

#### 支援契約型別斷言中的泛型 {id="support-for-generics-in-contract-type-assertions"}

你現在可以編寫對泛型型別執行型別斷言的契約：

```kotlin
import kotlin.contracts.*

sealed class Failure {
    class HttpError(val code: Int) : Failure()
    // 在此插入其他失敗型別
}

sealed class Result<out T, out F : Failure> {
    class Success<T>(val data: T) : Result<T, Nothing>()
    class Failed<F : Failure>(val failure: F) : Result<Nothing, F>()
}

@OptIn(ExperimentalContracts::class)
// 使用契約斷言泛型型別
fun <T, F : Failure> Result<T, F>.isHttpError(): Boolean {
    contract {
        returns(true) implies (this@isHttpError is Result.Failed<Failure.HttpError>)
    }
    return this is Result.Failed && this.failure is Failure.HttpError
}
```

在此範例中，契約對 `Result` 物件執行型別斷言，允許編譯器安全地對其進行[智慧轉型](typecasts.md#smart-casts)為斷言的泛型型別。

此功能屬於[實驗性功能](components-stability.md#stability-levels-explained)。若要啟用，請在你的 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-contracts-on-more-functions")
    }
}
```

#### 支援在屬性存取子和特定運算子函式中使用契約 {id="support-for-contracts-inside-property-accessors-and-specific-operator-functions"}

你現在可以在屬性存取子與特定運算子函式中定義契約。
這讓你可以將契約用於更多種類的宣告中，使其更加靈活。

例如，你可以在 getter 內使用契約來對接收者物件啟用智慧轉型：

```kotlin
import kotlin.contracts.*

val Any.isHelloString: Boolean
    get() {
        @OptIn(ExperimentalContracts::class)
        // 當 getter 傳回 true 時，啟用將接收者智慧轉型為 String
        contract { returns(true) implies (this@isHelloString is String) }
        return "hello" == this
    }

fun printIfHelloString(x: Any) {
    if (x.isHelloString) {
        // 在接收者智慧轉型為 String 後列印其長度
        println(x.length)
        // 5
    }
}
```

此外，你可以在以下運算子函式中使用契約：

* `invoke`
* `contains`
* `rangeTo`、`rangeUntil`
* `componentN`
* `iterator`
* `unaryPlus`、`unaryMinus`、`not`
* `inc`、`dec`

以下是在運算子函式中使用契約以確保 Lambda 內部變數初始化的範例：

```kotlin
import kotlin.contracts.*

class Runner {
    @OptIn(ExperimentalContracts::class)
    // 啟用在 Lambda 內部指派的變數的初始化
    operator fun invoke(block: () -> Unit) {
        contract {
            callsInPlace(block, InvocationKind.EXACTLY_ONCE)
        }
        block()
    }
}

fun testOperator(runner: Runner) {
    val number: Int
    runner {
        number = 1
    }
    // 在契約保證確定初始化後列印該值
    println(number)
    // 1
}
```

此功能屬於[實驗性功能](components-stability.md#stability-levels-explained)。若要啟用，請在你的 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-contracts-on-more-functions")
    }
}
```

#### 支援契約中的 `returnsNotNull()` 函式 {id="support-for-the-returnsnotnull-function-in-contracts"}

Kotlin 2.2.20 為契約引入了 [`returnsNotNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/returns-not-null.html) 函式。
你可以使用此函式來確保當符合特定條件時，函式會傳回非 null 值。
這簡化了你的程式碼，用單一簡潔的函式取代了分開的可為 null 與不可為 null 函式多載：

```kotlin
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class, ExperimentalExtendedContracts::class)
fun decode(encoded: String?): String? {
    contract {
        // 當輸入為非 null 時，保證傳回非 null 值
        (encoded != null) implies (returnsNotNull())
    }
    if (encoded == null) return null
    return java.net.URLDecoder.decode(encoded, "UTF-8")
}

fun useDecodedValue(s: String?) {
    // 由於傳回值可能為 null，因此使用安全呼叫
    decode(s)?.length
    if (s != null) {
        // 智慧轉型後將傳回值視為非 null
        decode(s).length
    }
}
```

在此範例中，`decode()` 函式中的契約允許編譯器在輸入非 null 時對其傳回值進行智慧轉型，省去了額外的 null 檢查或多個多載的需求。

此功能屬於[實驗性功能](components-stability.md#stability-levels-explained)。若要啟用，請在你的 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-condition-implies-returns-contracts")
    }
}
```

#### 全新 `holdsIn` 關鍵字 {id="new-holdsin-keyword"}

Kotlin 2.2.20 為契約引入了全新 [`holdsIn`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/holds-in.html) 關鍵字。
你可以使用它來確保在特定 Lambda 內部將某個布林條件假定為 `true`。這讓你可以使用契約建構具有條件智慧轉型的 DSL。

以下是一個範例：

```kotlin
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class, ExperimentalExtendedContracts::class)
fun <T> T.alsoIf(condition: Boolean, block: (T) -> Unit): T {
    contract {
        // 宣告 Lambda 最多執行一次
        callsInPlace(block, InvocationKind.AT_MOST_ONCE)
        // 宣告在 Lambda 內部該條件被假定為 true
        condition holdsIn block
    }
    if (condition) block(this)
    return this
}

fun useApplyIf(input: Any) {
    val result = listOf(1, 2, 3)
        .first()
        .alsoIf(input is Int) {
            // 在 Lambda 內部 input 參數被智慧轉型為 Int
            // 列印 input 與清單第一個元素的總和
            println(input + it)
            // 2
        }
        .toString()
}
```

此功能屬於[實驗性功能](components-stability.md#stability-levels-explained)。若要啟用，請在你的 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-holdsin-contract")
    }
}
```

## Kotlin/JVM：支援在 `when` 運算式中使用 `invokedynamic` {id="kotlin-jvm-support-invokedynamic-with-when-expressions"}
<primary-label ref="experimental-opt-in"/> 

在 Kotlin 2.2.20 中，你現在可以使用 `invokedynamic` 來編譯 `when` 運算式。此前，具有多個型別檢查的 `when` 運算式在位元組碼中會編譯為一長串的 `instanceof` 檢查鏈。

現在，當滿足以下條件時，你可以在 `when` 運算式中使用 `invokedynamic` 來產生更小的位元組碼，類似於 Java `switch` 陳述式產生的位元組碼：

* 除了 `else` 之外的所有條件都是 `is` 或 `null` 檢查。
* 該運算式不包含[保護條件 (`if`)](control-flow.md#guard-conditions-in-when-expressions)。
* 條件中不包含無法直接進行型別檢查的型別，例如可變 Kotlin 集合（`MutableList`）或函式型別（`kotlin.Function1`、`kotlin.Function2` 等）。
* 除了 `else` 之外至少有兩個條件。
* 所有分支檢查的都是 `when` 運算式的同一個主體。

例如：

```kotlin
open class Example

class A : Example()
class B : Example()
class C : Example()

fun test(e: Example) = when (e) {
    // 配合 SwitchBootstraps.typeSwitch 使用 invokedynamic
    is A -> 1
    is B -> 2
    is C -> 3
    else -> 0
}
```

啟用新功能後，此範例中的 `when` 運算式會編譯為單一 `invokedynamic` 型別切換（type switch），而不是多個 `instanceof` 檢查。

若要啟用此功能，請使用 JVM 目標 21 或更高版本編譯你的 Kotlin 程式碼，並加入以下編譯器選項：

```bash
-Xwhen-expressions=indy
```

或者將其加入到你的 `build.gradle(.kts)` 檔案的 `compilerOptions {}` 區塊中：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwhen-expressions=indy")
    }
}
```

此功能屬於[實驗性功能](components-stability.md#stability-levels-explained)。歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-65688) 中提供回饋。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.2.20 為 Kotlin Multiplatform 帶來了重大變更：Swift 匯出預設可用、新增了共用原始碼集，並且你可以嘗試管理通用相依性的全新方法。

### Swift 匯出預設可用 {id="swift-export-available-by-default"}
<primary-label ref="experimental-general"/> 

Kotlin 2.2.20 引入了對 Swift 匯出的實驗性支援。它允許你直接匯出 Kotlin 原始碼，並以符合慣用法（idiomatic）的方式從 Swift 呼叫 Kotlin 程式碼，無需使用 Objective-C 標頭檔。

這將顯著改善 Apple 目標的跨平台開發體驗。例如，如果你的 Kotlin 模組中包含頂層函式，Swift 匯出可實現乾淨且針對模組的匯入，省去了令人困惑的 Objective-C 底線和混淆名稱。

主要特點包括：

* **多模組支援**。每個 Kotlin 模組都匯出為獨立的 Swift 模組，簡化函式呼叫。
* **套件支援**。在匯出過程中明確保留 Kotlin 套件，避免產生的 Swift 程式碼中出現命名衝突。
* **型別別名**。Kotlin 型別別名會在 Swift 中匯出並保留，從而提升可讀性。
* **增強基元型別的可 null 性**。與 Objective-C 互通性需要將 `Int?` 等型別裝箱到 `KotlinInt` 等包裝類別中以保留可 null 性不同，Swift 匯出可直接轉換可 null 性資訊。
* **多載**。你可以在 Swift 中無歧義地呼叫 Kotlin 的多載函式。
* **扁平化套件結構**。你可以將 Kotlin 套件轉換為 Swift 列舉，從產生的 Swift 程式碼中移除套件前綴。
* **模組名稱自訂**。你可以在 Kotlin 專案的 Gradle 配置中自訂產生的 Swift 模組名稱。

#### 如何啟用 Swift 匯出 {id="how-to-enable-swift-export"}

該功能目前屬於[實驗性功能](components-stability.md#stability-levels-explained)，且僅適用於使用[直接整合](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)將 iOS 框架連接到 Xcode 專案的專案中。這是使用 IntelliJ IDEA 中的 Kotlin Multiplatform 外掛程式或透過 [Web 精靈](https://kmp.jetbrains.com/)建立的跨平台專案的標準配置。

若要試用 Swift 匯出，請配置你的 Xcode 專案：

1. 在 Xcode 中，開啟專案設定。
2. 在 **Build Phases** 索引標籤上，找到包含 `embedAndSignAppleFrameworkForXcode` 任務的 **Run Script** 階段。
3. 調整指令碼，改在 run script 階段中執行 `embedSwiftExportForXcode` 任務：

   ```bash
   ./gradlew :<共用模組名稱>:embedSwiftExportForXcode
   ```

   ![加入 Swift 匯出指令碼](xcode-swift-export-run-script-phase.png){width=700}

4. 建置專案。Swift 模組會在組建輸出目錄中產生。

此功能預設可用。如果你在舊版本中已經啟用它，現在可以從 `gradle.properties` 檔案中移除 `kotlin.experimental.swift-export.enabled`。

> 為了節省時間，你可以複製我們已設定好 Swift 匯出的[公開範例](https://github.com/Kotlin/swift-export-sample)。
>
{style="tip"}

有關 Swift 匯出的更多資訊，請參閱我們的[說明文件](native-swift-export.md)。

#### 提供回饋 {id="leave-feedback"}

我們計劃在未來的 Kotlin 版本中逐步擴展並穩定 Swift 匯出支援。在 Kotlin 2.2.20 之後，我們將專注於改進 Kotlin 與 Swift 之間的互通性，特別是圍繞協同程式與 Flow。

對 Swift 匯出的支援是 Kotlin Multiplatform 的一項重大變更。我們非常期待你的回饋：

* 在 Kotlin Slack 中直接聯絡開發團隊 – [獲取邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)並加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) 頻道。
* 在 [YouTrack](https://kotl.in/issue) 中回報你在 Swift 匯出過程中遇到的任何問題。

### `js` 和 `wasmJs` 目標的共用原始碼集 {id="shared-source-set-for-js-and-wasmjs-targets"}

此前，Kotlin Multiplatform 預設不包含 JavaScript (`js`) 和 WebAssembly (`wasmJs`) Web 目標的共用原始碼集。
若要在 `js` 和 `wasmJs` 之間共用程式碼，你必須手動配置自訂原始碼集，或在兩個地方編寫程式碼：一份給 `js`，另一份給 `wasmJs`。例如：

```kotlin
// commonMain
expect suspend fun readCopiedText(): String

// jsMain
external interface Navigator { val clipboard: Clipboard }
// JS 和 Wasm 中不同的互通方式
external interface Clipboard { fun readText(): Promise<String> }
external val navigator: Navigator

suspend fun readCopiedText(): String {
    // JS 和 Wasm 中不同的互通方式
    return navigator.clipboard.readText().await()
}

// wasmJsMain
external interface Navigator { val clipboard: Clipboard }
external interface Clipboard { fun readText(): Promise<JsString> }
external val navigator: Navigator

suspend fun readCopiedText(): String {
    return navigator.clipboard.readText().await().toString()
}
```

從此版本開始，當你使用[預設階層範本](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)時，Kotlin Gradle 外掛程式會加入一個新的 Web 共用原始碼集（包含 `webMain` 和 `webTest`）。

透過這項變更，`web` 原始碼集將成為 `js` 和 `wasmJs` 原始碼集的父層。更新後的原始碼集階層如下所示：

![在 Web 中使用預設階層範本的範例](default-hierarchy-example-with-web.svg)

新的原始碼集允許你同時為 `js` 和 `wasmJs` 目標編寫一份程式碼。
你可以將共用程式碼放在 `webMain` 中，它將自動適用於兩者：

```kotlin
// commonMain
expect suspend fun readCopiedText(): String

// webMain
@OptIn(ExperimentalWasmJsInterop::class)
private suspend fun <R : JsAny?> Promise<R>.await(): R = suspendCancellableCoroutine { continuation ->
    this.then(
        onFulfilled = { continuation.resumeWith(Result.success(it)); null },
        onRejected = { continuation.resumeWithException(it.asJsException()); null }
    )
}

external interface Navigator { val clipboard: Clipboard }
external interface Clipboard { fun readText(): Promise<JsString> }
external val navigator: Navigator

actual suspend fun readCopiedText(): String {
    return navigator.clipboard.readText().await().toString()
}
```

此更新簡化了 `js` 與 `wasmJs` 目標之間的程式碼共用。這在兩種情況下特別有用：

* 如果你是程式庫作者，並且希望同時支援 `js` 和 `wasmJs` 目標，而無需重複程式碼。
* 如果你正在開發以 Web 為目標的 Compose Multiplatform 應用程式，並為 `js` 和 `wasmJs` 目標啟用交叉編譯以獲得更廣泛的瀏覽器相容性。有了這種備援模式，當你建立網站時，它即可開箱即用地在所有瀏覽器上運作，因為現代瀏覽器使用 `wasmJs`，而較舊的瀏覽器則使用 `js`。

若要試用此功能，請在 `build.gradle(.kts)` 檔案的 `kotlin {}` 區塊中使用[預設階層範本](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)：

```kotlin
kotlin {
    js()
    wasmJs()

    // 啟用預設原始碼集階層，包括 webMain 和 webTest
    applyDefaultHierarchyTemplate()
}
```

在使用預設階層之前，如果你的專案包含自訂共用原始碼集，或者你重新命名了 `js("web")` 目標，請仔細考量潛在的衝突。若要解決這些衝突，請重新命名有衝突的原始碼集或目標，或者不要使用預設階層。

### 穩定 Kotlin 程式庫的跨平台編譯 {id="stable-cross-platform-compilation-for-kotlin-libraries"}

Kotlin 2.2.20 完成了一個重要的[路線圖項目](https://youtrack.jetbrains.com/issue/KT-71290)，穩定了 Kotlin 程式庫的跨平台編譯。

你現在可以使用任何[受支援的主機](native-target-support.md#hosts)來產出用於發布 Kotlin 程式庫的 `.klib` 構件。這大幅簡化了發布流程，特別是對於先前需要 Mac 電腦的 Apple 目標。

該功能預設可用。如果你之前已透過 `kotlin.native.enableKlibsCrossCompilation=true` 啟用了交叉編譯，現在可以將其從 `gradle.properties` 檔案中移除。

遺憾的是，目前仍存在一些限制。在以下情況下，你仍然需要使用 Mac 電腦：

* 你的程式庫或任何相依模組包含 [cinterop 相依性](native-c-interop.md)。
* 你的專案中設定了 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)。
* 你需要建置或測試 Apple 目標的[最終可執行檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。

有關發布跨平台程式庫的更多資訊，請參閱我們的[說明文件](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html)。

### 宣告通用相依性的新方法 {id="new-approach-for-declaring-common-dependencies"}
<primary-label ref="experimental-opt-in"/>

為了簡化使用 Gradle 設定多平台專案，當你的專案使用 Gradle 8.8 或更高版本時，Kotlin 2.2.20 現在允許你在 `kotlin {}` 區塊中使用頂層 `dependencies {}` 區塊來宣告通用相依性。
這些相依性的行為就像宣告在 `commonMain` 原始碼集中一樣。此功能類似於你在僅限 Kotlin/JVM 和 Android 專案中使用的相依性區塊，目前在 Kotlin Multiplatform 中處於[實驗性階段](components-stability.md#stability-levels-explained)。

在專案層級宣告通用相依性可減少跨原始碼集的重複配置，並有助於簡化你的建置設定。你仍然可以視需要在各個原始碼集中加入平台特定的相依性。

若要試用此功能，請在頂層 `dependencies {}` 區塊前加入 `@OptIn(ExperimentalKotlinGradlePluginApi::class)` 註解以加入試用。例如：

```kotlin
kotlin {
    @OptIn(ExperimentalKotlinGradlePluginApi::class)
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
    }
}
```

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76446) 上提供你對此功能的回饋。

### 相依性中目標支援的新診斷 {id="new-diagnostic-for-target-support-in-dependencies"}

在 Kotlin 2.2.20 之前，如果建置指令碼中的某個相依性不支援該原始碼集所需的所有目標，Gradle 產生的錯誤訊息很難讓人理解問題所在。

Kotlin 2.2.20 引入了一種新的診斷機制，能夠清楚指出每個相依性支援哪些目標、不支援哪些目標。

此診斷功能預設啟用。如果出於某種原因需要停用它，請在此 [YouTrack 問題](https://kotl.in/kmp-dependencies-diagnostic-issue) 的留言中告訴我們。
你可以在 `gradle.properties` 檔案中使用以下 Gradle 屬性來停用診斷：

| 屬性                                                     | 說明                                                    |
|----------------------------------------------------------|----------------------------------------------------------------|
| `kotlin.kmp.eagerUnresolvedDependenciesDiagnostic=false` | 僅對元資料編譯和匯入執行診斷 |
| `kotlin.kmp.unresolvedDependenciesDiagnostic=false`      | 完全停用診斷                             |

## Kotlin/Native {id="kotlin-native"}

此版本帶來了對 Xcode 26 的支援、對 Objective-C/Swift 互通性的改進、偵錯功能以及新的二進位選項。

### 支援 Xcode 26 {id="support-for-xcode-26"}

從 Kotlin 2.2.2**1** 開始，Kotlin/Native 編譯器支援 Xcode 26 —— Xcode 的最新穩定版本。
你現在可以更新你的 Xcode 並存取最新的 API，以繼續在適用於 Apple 作業系統的 Kotlin 專案上進行開發。

### 可執行檔支援堆疊金絲雀（stack canaries） {id="support-for-stack-canaries-in-binaries"}

從 Kotlin 2.2.20 開始，Kotlin 在產生的 Kotlin/Native 可執行檔中加入了對堆疊金絲雀的支援。作為堆疊保護的一部分，此安全性功能可防範堆疊粉碎（stack smashing），緩解一些常見的應用程式弱點。
此功能先前已在 Swift 和 Objective-C 中提供，現在 Kotlin 也支援它。

Kotlin/Native 中堆疊保護的實作遵循了 [Clang](https://clang.llvm.org/docs/ClangCommandLineReference.html#cmdoption-clang-fstack-protector) 中堆疊保護器的行為。

若要啟用堆疊金絲雀，請在你的 `gradle.properties` 檔案中加入以下[二進位選項](native-binary-options.md)：

```none
kotlin.native.binary.stackProtector=yes
```

該屬性會為所有容易受到堆疊粉碎攻擊的 Kotlin 函式啟用此功能。其他替代模式包括：

* `kotlin.native.binary.stackProtector=strong`：對易受堆疊粉碎攻擊的函式使用更嚴格的啟發式判斷。
* `kotlin.native.binary.stackProtector=all`：為所有函式啟用堆疊保護器。

請注意，在某些情況下，堆疊保護可能會帶來效能開銷。

### 減小 Release 可執行檔的大小 {id="smaller-binary-size-for-release-binaries"}
<primary-label ref="experimental-opt-in"/> 

Kotlin 2.2.20 引入了 `smallBinary` 選項，有助於縮減 Release 可執行檔的大小。
該新選項實際上會在 LLVM 編譯階段將 `-Oz` 設定為編譯器的預設最佳化引數。

啟用 `smallBinary` 選項後，你可以減小 Release 可執行檔的大小並縮短組建時間。但是，在某些情況下它可能會影響執行期效能。

這項新功能目前處於[實驗性階段](components-stability.md#stability-levels-explained)。若要在你的專案中試用，請在 `gradle.properties` 檔案中加入以下[二進位選項](native-binary-options.md)：

```none
kotlin.native.binary.smallBinary=true
```

Kotlin 團隊感謝 [Troels Lund](https://github.com/troelsbjerre) 協助實作此功能。

### 改進偵錯工具物件摘要 {id="improved-debugger-object-summaries"}

Kotlin/Native 現在為 LLDB 和 GDB 等偵錯工具產生更清晰的物件摘要。這提高了產生的偵錯資訊的可讀性，並簡化了你的偵錯體驗。

例如，考慮以下物件：

```kotlin
class Point(val x: Int, val y: Int)
val point = Point(1, 2)
```

以前，檢查只會顯示有限的資訊，包括指向物件記憶體位址的指標：

```none
(lldb) v point
(ObjHeader *) point = [x: ..., y: ...]
(lldb) v point->x
(int32_t *) x = 0x0000000100274048
```

在 Kotlin 2.2.20 中，偵錯工具現在會顯示更豐富的詳細資訊，包括實際的值：

```none
(lldb) v point
(ObjHeader *) point = Point(x=1, y=2)
(lldb) v point->x
(int32_t) point->x = 1
```

Kotlin 團隊感謝 [Nikita Nazarov](https://github.com/nikita-nazarov) 協助實作此功能。

有關在 Kotlin/Native 中進行偵錯的更多資訊，請參閱[說明文件](native-debugging.md)。

### Objective-C 標頭檔區塊型別中的明確名稱 {id="explicit-names-in-block-types-for-objective-c-headers"}

Kotlin 2.2.20 引入了一個選項，可為從 Kotlin/Native 專案匯出的 Objective-C 標頭檔中的 Kotlin 函式型別加入明確的參數名稱。參數名稱可改善 Xcode 中的自動補全建議，並有助於避免 Clang 警告。

以前，產生的 Objective-C 標頭檔中會省略區塊（block）型別中的參數名稱。在這種情況下，Xcode 的自動補全會建議在 Objective-C 區塊中不帶參數名稱呼叫此類函式，產生的區塊會觸發 Clang 警告。

例如，對於以下 Kotlin 程式碼：

```kotlin
// Kotlin:
fun greetUser(block: (name: String) -> Unit) = block("John")
```

產生的 Objective-C 標頭檔沒有參數名稱：

```objc
// Objective-C:
+ (void)greetUserBlock:(void (^)(NSString *))block __attribute__((swift_name("greetUser(block:)")));
```

因此在 Xcode 中從 Objective-C 呼叫 `greetUserBlock()` 函式時，IDE 建議為：

```objc
// Objective-C:
greetUserBlock:^(NSString *) {
    // ...
};
```

建議中缺少的參數名稱 `(NSString *)` 會導致 Clang 警告。

使用新選項後，Kotlin 會將參數名稱從 Kotlin 函式型別轉發到 Objective-C 區塊型別，以便 Xcode 在建議中使用它們：

```objc
// Objective-C:
greetUserBlock:^(NSString *name) {
    // ...
};
```

若要啟用明確參數名稱，請在你的 `gradle.properties` 檔案中加入以下[二進位選項](native-binary-options.md)：

```none
kotlin.native.binary.objcExportBlockExplicitParameterNames=true
```

Kotlin 團隊感謝 [Yijie Jiang](https://github.com/edisongz) 實作此功能。

### 縮減 Kotlin/Native 發行套件的大小 {id="reduced-size-of-kotlin-native-distribution"}

Kotlin/Native 發行套件過去包含兩個含有編譯器程式碼的 JAR 檔案：

* `konan/lib/kotlin-native.jar`
* `konan/lib/kotlin-native-compiler-embeddable.jar`。

從 Kotlin 2.2.20 開始，不再發布 `kotlin-native.jar`。

移除的 JAR 檔案是嵌入式編譯器的舊版本，已不再需要。這項變更顯著減小了發行套件的大小。

因此，下列選項現已棄用並移除：

* `kotlin.native.useEmbeddableCompilerJar=false` Gradle 屬性。取而代之的是，Kotlin/Native 專案一律使用嵌入式編譯器 JAR 檔案。
* `KotlinCompilerPluginSupportPlugin.getPluginArtifactForNative()` 函式。取而代之的是，一律使用 [`getPluginArtifact()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compiler-plugin-support-plugin/get-plugin-artifact.html) 函式。

有關更多資訊，請參閱 [YouTrack 問題](https://kotl.in/KT-51301)。

### 預設匯出 KDoc 至 Objective-C 標頭檔 {id="exporting-kdocs-to-objective-c-headers-by-default"}

在編譯 Kotlin/Native 最終二進位檔期間產生 Objective-C 標頭檔時，[KDoc](kotlin-doc.md) 註解現在預設會被匯出。

以前，你必須手動在組建檔案中加入 `-Xexport-kdoc` 選項。現在，它會自動傳遞給編譯任務。

此選項會將 KDoc 註解嵌入到 klib 中，並在產出 Apple 框架時從 klib 中擷取註解。因此，在類別和方法上的註解會出現在自動補全中（例如在 Xcode 中）。

你可以在 `build.gradle(.kts)` 檔案的 `binaries {}` 區塊中，停用將 KDoc 註解從 klib 匯出到產出的 Apple 框架的功能：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

kotlin {
    iosArm64 {
        binaries {
            framework { 
                baseName = "sdk"
                @OptIn(ExperimentalKotlinGradlePluginApi::class)
                exportKdoc.set(false)
            }
        }
    }
}
```

有關更多資訊，請參閱[我們的說明文件](native-objc-interop.md#provide-documentation-with-kdoc-comments)。

### 棄用 `x86_64` Apple 目標 {id="deprecation-of-x86-64-apple-targets"}

Apple 幾年前就停止生產搭載 Intel 晶片的裝置，並且[最近宣布](https://www.youtube.com/live/51iONeETSng?t=3288s) macOS Tahoe 26 將是最後一個支援 Intel 架構的作業系統版本。

這使得我們在建置代理上正確測試這些目標變得越來越困難，特別是在未來的 Kotlin 版本中，我們將更新為隨附於 macOS 26 的受支援 Xcode 版本。

從 Kotlin 2.2.20 開始，`macosX64` 和 `iosX64` 目標降級為第 2 級支援（tier 2）。這意味著該目標會在 CI 上定期進行測試以確保其可以編譯，但可能不會自動測試以確保其可以執行。

我們計劃逐步棄用所有 `x86_64` Apple 目標，並最終在 Kotlin 2.2.20–2.4.0 發布週期內移除對它們的支援。這包括以下目標：

* `macosX64`
* `iosX64`
* `tvosX64`
* `watchosX64`

有關支援等級的更多資訊，請參閱 [Kotlin/Native 目標支援](native-target-support.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin/Wasm 現已進入 Beta 階段，提供更高的穩定性，並帶來獨立的 npm 相依性、
[更完善的 JavaScript 互通例外處理](#improved-exception-handling-in-kotlin-wasm-and-javascript-interop)、
[內建瀏覽器偵錯支援](#support-for-debugging-in-browsers-without-configuration) 等改進。

### 獨立的 npm 相依性 {id="separated-npm-dependencies"}

此前，在你的 Kotlin/Wasm 專案中，所有的 [npm](https://www.npmjs.com/) 相依性都是一起安裝在你的專案資料夾中，
其中既包含 Kotlin 工具鏈相依性，也包含你自己的相依性。它們也會一同記錄在專案的鎖定檔案中（`package-lock.json` 或 `yarn.lock`）。

因此，每當 Kotlin 工具相依性更新時，即使你沒有加入或變更任何內容，也必須更新鎖定檔案。

從 Kotlin 2.2.20 開始，Kotlin 工具鏈 npm 相依性會安裝在你的專案外部。現在，工具鏈與你的（使用者）相依性具有獨立的目錄：

* **工具鏈相依性目錄：**

  `<kotlin-user-home>/kotlin-npm-tooling/<yarn|npm>/hash/node_modules`

* **使用者相依性目錄：**

  `build/wasm/node_modules`

此外，專案目錄內的鎖定檔案僅包含使用者定義的相依性。

這項改進使你的鎖定檔案僅專注於你自己的相依性，有助於維持更乾淨的專案，並減少對檔案的不必要變更。

此變更預設針對 `wasm-js` 目標啟用。該變更尚未針對 `js` 目標實作。雖然計劃在未來版本中實作，但在 Kotlin 2.2.20 中，`js` 目標的 npm 相依性行為仍與之前相同。

### 改進 Kotlin/Wasm 和 JavaScript 互通中的例外處理 {id="improved-exception-handling-in-kotlin-wasm-and-javascript-interop"}

以前，Kotlin 很難理解在 JavaScript (JS) 中擲出並傳遞到 Kotlin/Wasm 程式碼中的例外（錯誤）。

在某些情況下，反方向也會出現問題：當例外被擲出或透過 Wasm 程式碼傳遞到 JS 時，它會被包裝進 `WebAssembly.Exception` 而不帶有任何詳細資訊。這些 Kotlin 例外處理問題使得偵錯變得困難。

從 Kotlin 2.2.20 開始，在兩個方向上的例外處理開發者體驗都得到了改進：

* 當從 JS 擲出例外時，你可以在 Kotlin 端看到更多資訊。當此類例外透過 Kotlin 傳回 JS 時，它不再被包裝到 WebAssembly 中。
* 當從 Kotlin 擲出例外時，現在可以在 JS 端將其作為 JS 錯誤攔截。

在支援 [`WebAssembly.JSTag`](https://webassembly.github.io/exception-handling/js-api/#dom-webassembly-jstag) 特性的現代瀏覽器中，新的例外處理會自動運作：

* Chrome 115+
* Firefox 129+
* Safari 18.4+

在舊版瀏覽器中，例外處理行為保持不變。

### 支援無須設定即可在瀏覽器中進行偵錯 {id="support-for-debugging-in-browsers-without-configuration"}

以前，瀏覽器無法自動存取偵錯所需的 Kotlin/Wasm 專案原始碼。
若要在瀏覽器中偵錯 Kotlin/Wasm 應用程式，你必須在 `build.gradle(.kts)` 檔案中加入以下程式碼片段，手動配置組建以提供這些原始碼：

```kotlin
devServer = (devServer ?: KotlinWebpackConfig.DevServer()).apply {
    static = (static ?: mutableListOf()).apply {
        add(project.rootDir.path)
    }
}
```

從 Kotlin 2.2.20 開始，在[現代瀏覽器](wasm-faq.md#which-browsers-support-kotlin-wasm)中偵錯應用程式已可開箱即用。
當你執行 Gradle 開發任務（`*DevRun`）時，Kotlin 會自動將原始碼檔案提供給瀏覽器，讓你能夠設定中斷點、檢查變數並單步執行 Kotlin 程式碼，而無需額外設定。

這項變更移除了手動配置的需求，簡化了偵錯工作。所需的設定現已包含在 Kotlin Gradle 外掛程式中。如果你之前在 `build.gradle(.kts)` 檔案中加入了此設定，應將其移除以避免衝突。

瀏覽器偵錯預設針對所有 Gradle `*DevRun` 任務啟用。這些任務不僅提供應用程式本身，還提供其原始碼檔案，因此請僅將它們用於本機開發，避免在原始碼會公開暴露的雲端或正式作業環境中執行。

#### 處理偵錯過程中的重複重新載入 {id="handle-repeated-reloads-during-debugging"}

預設提供原始碼可能會導致[在 Kotlin 編譯和打包完成之前，應用程式在瀏覽器中重複重新載入](https://youtrack.jetbrains.com/issue/KT-80582/Multiple-reloads-when-using-webpack-dev-server-after-2.2.20-Beta2#focus=Comments-27-12596427.0-0)。
作為暫時解決方案，你可以調整 webpack 配置以忽略 Kotlin 原始檔，並停用對提供的靜態檔案的監視。
在專案根目錄的 `webpack.config.d` 目錄中加入具有以下內容的 `.js` 檔案：

```kotlin
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
}

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
        return { directory: file,
                 watch: false,
        }
    } else {
        return file
    }
    })
}
```

### 消除空的 `yarn.lock` 檔案 {id="elimination-of-empty-yarn-lock-files"}

以前，Kotlin Gradle 外掛程式 (KGP) 會自動產生一個 `yarn.lock` 檔案，其中包含 Kotlin 工具鏈所需的 npm 套件資訊，以及專案或所使用程式庫中任何現有的 [npm](https://www.npmjs.com/) 相依性。

現在，KGP 會分開管理工具鏈相依性，除非專案具有 npm 相依性，否則不再產生專案層級的 `yarn.lock` 檔案。

KGP 會在加入 npm 相依性時自動建立 `yarn.lock` 檔案，並在移除 npm 相依性時刪除 `yarn.lock` 檔案。

這項變更清理了專案結構，並使得追蹤何時引入了實際的 npm 相依性變得更加容易。

不需要額外的步驟來配置此行為。從 Kotlin 2.2.20 開始，它預設套用於 Kotlin/Wasm 專案。

### 完整限定類名中的新編譯器錯誤 {id="new-compiler-error-in-fully-qualified-class-names"}

在 Kotlin/Wasm 上，編譯器預設不會在產生的二進位檔中儲存類別的完全限定名稱（FQN）。
此方法可避免增加應用程式的大小。

因此，在先前的 Kotlin 版本中，呼叫 `KClass::qualifiedName` 屬性會傳回空字串，而不是類別的限定名稱。

從 Kotlin 2.2.20 開始，除非你明確啟用完整限定名稱功能，否則當你在 Kotlin/Wasm 專案中使用 `KClass::qualifiedName` 屬性時，編譯器會回報錯誤。

這項變更避免了在呼叫 `qualifiedName` 屬性時出現非預期的空字串，並透過在編譯期擷取問題來改善開發者體驗。

此診斷功能預設啟用，錯誤會自動回報。若要停用診斷並允許在 Kotlin/Wasm 中儲存 FQN，請透過在 `build.gradle(.kts)` 檔案中加入以下選項，指示編譯器為所有類別儲存完整限定名稱：

```kotlin
kotlin {
    wasmJs {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-kclass-fqn")
        }
    }
}
```

> 請記住，啟用此選項會增加應用程式的大小。
>
{style="note"}

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.2.20 支援使用 `BigInt` 型別來表示 Kotlin 的 `Long` 型別，從而允許在匯出的宣告中使用 `Long`。此外，此版本加入了一個 DSL 函式來清理 Node.js 引數。

### 使用 `BigInt` 型別表示 Kotlin 的 `Long` 型別 {id="usage-of-the-bigint-type-to-represent-kotlin-s-long-type"}
<primary-label ref="experimental-opt-in"/>

在 ES2020 標準之前，JavaScript (JS) 不支援大於 53 位元的精確整數基元型別。

因此，Kotlin/JS 過去將 `Long` 數值（64 位元寬）表示為包含兩個 `number` 屬性的 JavaScript 物件。這種自訂實作使得 Kotlin 與 JavaScript 之間的互通性更加複雜。

從 Kotlin 2.2.20 開始，當編譯為現代 JavaScript (ES2020) 時，Kotlin/JS 現在使用 JavaScript 內建的 `BigInt` 型別來表示 Kotlin 的 `Long` 數值。

此變更實現了[將 `Long` 型別匯出到 JavaScript](#usage-of-long-in-exported-declarations)（這也是 Kotlin 2.2.20 中引入的功能）。因此，這項變更簡化了 Kotlin 和 JavaScript 之間的互通性。

若要啟用它，你需要在 `build.gradle(.kts)` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

此功能屬於[實驗性功能](components-stability.md#stability-levels-explained)。歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-57128) 中提供回饋。

#### 在匯出宣告中使用 `Long` {id="usage-of-long-in-exported-declarations"}

由於 Kotlin/JS 先前使用自訂的 `Long` 表示法，因此很難提供直接從 JavaScript 與 Kotlin 的 `Long` 互動的方式。結果是，你無法將使用 `Long` 型別的 Kotlin 程式碼匯出到 JavaScript。
這個問題影響了任何使用 `Long` 的程式碼，例如函式參數、類別屬性或建構函式。

現在 Kotlin 的 `Long` 型別可以編譯為 JavaScript 的 `BigInt` 型別，Kotlin/JS 支援將 `Long` 數值匯出到 JavaScript，從而簡化了 Kotlin 與 JavaScript 程式碼之間的互通性。

若要啟用此功能：

1. 透過在 `build.gradle(.kts)` 檔案中的 `freeCompilerArgs` 屬性加入以下編譯器選項，允許在 Kotlin/JS 中匯出 `Long`：

    ```kotlin
    kotlin {
        js {
            ...
            compilerOptions {                   
                freeCompilerArgs.add("-XXLanguage:+JsAllowLongInExportedDeclarations")
            }
        }
    }
    ```

2. 啟用 `BigInt` 型別。請參閱[使用 `BigInt` 型別表示 Kotlin 的 `Long` 型別](#usage-of-the-bigint-type-to-represent-kotlin-s-long-type)中的啟用方法。

### 用於更乾淨引數的新 DSL 函式 {id="new-dsl-function-for-cleaner-arguments"}

使用 Node.js 執行 Kotlin/JS 應用程式時，傳遞給程式的引數（`args`）以往包含：

* 可執行檔 `Node` 的路徑。
* 指令碼的路徑。
* 你提供的實際命令列引數。

然而，`args` 預期的行為應該僅包含命令列引數。為了實現這一點，你必須在 `build.gradle(.kts)` 檔案或 Kotlin 程式碼中使用 `drop()` 函式手動略過前兩個引數：

```kotlin
fun main(args: Array<String>) {
    println(args.drop(2).joinToString(", "))
}
```

這種暫時解決方案繁瑣、容易出錯，並且在跨平台共用程式碼時效果不佳。

為了解決這個問題，Kotlin 2.2.20 引入了一個名為 `passCliArgumentsToMainFunction()` 的新 DSL 函式。

使用此函式後，只會包含命令列引數，而 `Node` 和指令碼路徑會被排除：

```kotlin
fun main(args: Array<String>) {
    // 不需要 drop()，並且僅包含你的自訂引數 
    println(args.joinToString(", "))
}
```

這項變更減少了樣板程式碼，避免了手動丟棄引數所導致的錯誤，並改善了跨平台相容性。

若要啟用此功能，請在 `build.gradle(.kts)` 檔案內加入以下 DSL 函式：

```kotlin
kotlin {
    js {
        nodejs {
            passCliArgumentsToMainFunction()
        }
    }
}
```

## Gradle {id="gradle"}

Kotlin 2.2.20 在 Gradle 建置報告中為 Kotlin/Native 任務加入了新的編譯器效能指標，並在累加編譯方面帶來了便利性改進。

### 建置報告中針對 Kotlin/Native 任務的新編譯器效能指標 {id="new-compiler-performance-metrics-in-build-reports-for-kotlin-native-tasks"}

在 Kotlin 1.7.0 中，我們引入了[建置報告](gradle-compilation-and-caches.md#build-reports)以協助追蹤編譯器效能。從那時起，我們加入了更多指標，使這些報告更加詳細，在調查效能問題時更加實用。

在 Kotlin 2.2.20 中，建置報告現在包含了 Kotlin/Native 任務的編譯器效能指標。

若要深入了解建置報告以及如何配置它們，請參閱[啟用建置報告](gradle-compilation-and-caches.md#enabling-build-reports)。

### 預覽改進的 Kotlin/JVM 累加編譯 {id="preview-improved-incremental-compilation-for-kotlin-jvm"}
<primary-label ref="experimental-general"/>

Kotlin 2.0.0 引入了具有最佳化前端的新 K2 編譯器。Kotlin 2.2.20 在此基礎上，利用新前端改善了 Kotlin/JVM 在某些複雜累加編譯情境下的效能。

在我們致力於穩定此行為的同時，這些改進預設為停用。若要啟用它們，請在你的 `gradle.properties` 檔案中加入以下屬性：

```none
kotlin.incremental.jvm.fir=true
```

目前，[`kapt` 編譯器外掛程式](kapt.md)與此新行為不相容。我們正努力在未來的 Kotlin 版本中加入支援。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-72822) 上提供對此功能的回饋。

### 累加編譯可偵測 inline 函式中 Lambda 的變更 {id="incremental-compilation-detects-changes-in-lambdas-of-inline-functions"}

在 Kotlin 2.2.20 之前，如果你啟用了累加編譯並變更了 inline 函式中 Lambda 內部的邏輯，編譯器不會重新編譯其他模組中該 inline 函式的呼叫點。因此，那些呼叫點會繼續使用舊版本的 Lambda，這可能會導致非預期的行為。

在 Kotlin 2.2.20 中，編譯器現在能夠偵測 inline 函式中 Lambda 的變更，並自動重新編譯其呼叫點。

### 程式庫發布的改進 {id="improvements-for-library-publication"}

Kotlin 2.2.20 加入了新的 Gradle 任務，使程式庫發布變得更容易。這些任務可協助你產生金鑰組、上傳公開金鑰，並在將程式庫上傳到 Maven Central 存儲庫之前執行本機檢查以確保驗證程序成功。

有關如何在發布流程中使用這些任務的更多資訊，請參閱[將程式庫發布到 Maven Central](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-libraries.html)。

#### 用於產生和上傳 PGP 金鑰的新 Gradle 任務 {id="new-gradle-tasks-for-generating-and-uploading-pgp-keys"}

在 Kotlin 2.2.20 之前，如果你想將多平台程式庫發布到 Maven Central 存儲庫，必須安裝第三方程式（如 `gpg`）來產生用於簽署發布內容的金鑰組。現在，Kotlin Gradle 外掛程式隨附了可供產生金鑰組並上傳公開金鑰的 Gradle 任務，因此你無需安裝其他程式。

##### 產生金鑰組 {id="generate-a-key-pair"}

`generatePgpKeys` 任務可產生金鑰組。執行它時，你必須為私密金鑰庫提供密碼，並依以下格式提供你的姓名：

```bash
./gradlew -Psigning.password=example-password generatePgpKeys --name "John Smith <john@example.com>"
```

該任務會將金鑰組儲存在 `build/pgp` 目錄中。

> 請將金鑰組移至安全位置，以防止意外刪除或未經授權的存取。
> 
{style="warning"}

##### 上傳公開金鑰 {id="upload-the-public-key"}

`uploadPublicPgpKey` 任務可將公開金鑰上傳到 Ubuntu 的金鑰伺服器：`keyserver.ubuntu.com`。執行它時，請提供 `.asc` 格式的公開金鑰路徑：

```bash
./gradlew uploadPublicPgpKey --keyring /path_to/build/pgp/public_KEY_ID.asc
```

#### 本機測試驗證的新 Gradle 任務 {id="new-gradle-tasks-to-test-verification-locally"}

Kotlin 2.2.20 還加入了在將程式庫上傳到 Maven Central 存儲庫之前，於本機測試驗證的 Gradle 任務。

如果你將 Kotlin Gradle 外掛程式與 Gradle 的 [Signing Plugin](https://docs.gradle.org/current/userguide/signing_plugin.html) 和 [Maven Publish Plugin](https://docs.gradle.org/current/userguide/publishing_maven.html) 一起使用，你可以執行 `checkSigningConfiguration` 和 `checkPomFileFor<PUBLICATION_NAME>Publication` 任務來驗證設定是否符合 Maven Central 的要求。將 `<PUBLICATION_NAME>` 替換為你的發布名稱。

這些任務不會作為 `build` 或 `check` Gradle 任務的一部分自動執行，因此你需要手動執行它們。
例如，如果你有一個 `KotlinMultiplatform` 發布：

```bash
./gradlew checkSigningConfiguration checkPomFileForKotlinMultiplatformPublication
```

`checkSigningConfiguration` 任務會檢查：

* Signing Plugin 是否已配置金鑰。
* 配置的公開金鑰是否已上傳到 `keyserver.ubuntu.com` 或 `keys.openpgp.org` 金鑰伺服器。
* 所有發布項目是否都啟用了簽署。

如果其中任何一項檢查失敗，任務將傳回錯誤，並附帶如何修復該問題的資訊。

`checkPomFileFor<PUBLICATION_NAME>Publication` 任務會檢查 `pom.xml` 檔案是否符合 Maven Central 的[要求](https://central.sonatype.org/publish/requirements/#required-pom-metadata)。
如果不符合，任務將傳回錯誤，並詳細列出 `pom.xml` 檔案中不合規的部分。

## Maven：在 `kotlin-maven-plugin` 中支援 Kotlin 常駐程式（daemon） {id="maven-support-for-the-kotlin-daemon-in-the-kotlin-maven-plugin"}

Kotlin 2.2.20 將 [Kotlin 2.2.0 中引入的建置工具 API](whatsnew22.md#new-experimental-build-tools-api) 更進一步，在 `kotlin-maven-plugin` 中加入了對 [Kotlin daemon](kotlin-daemon.md) 的支援。使用 Kotlin daemon 時，Kotlin 編譯器會在單獨的獨立處理程序中執行，從而防止其他 Maven 外掛程式覆寫系統屬性。你可以查看此 [YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-43894/Maven-Windows-error-RuntimeException-Could-not-find-installation-home-path)中的範例。

從 Kotlin 2.2.20 開始，預設使用 Kotlin daemon。如果你希望還原為以前的行為，可以在 `pom.xml` 檔案中將以下屬性設定為 `false` 來選擇停用：

```xml
<properties>
    <kotlin.compiler.daemon>false</kotlin.compiler.daemon>
</properties>
```

Kotlin 2.2.20 還引入了新的 `jvmArgs` 屬性，可用於自訂 Kotlin daemon 的預設 JVM 引數。例如，若要覆寫 `-Xmx` 和 `-Xms` 選項，請將以下內容加入到你的 `pom.xml` 檔案中：

```xml
<properties>
    <kotlin.compiler.daemon.jvmArgs>Xmx1500m,Xms500m</kotlin.compiler.daemon.jvmArgs>
</properties>
```

## Kotlin 編譯器選項的新通用結構描述（Schema） {id="new-common-schema-for-kotlin-compiler-options"}

Kotlin 2.2.20 為發布在 [`org.jetbrains.kotlin:kotlin-compiler-arguments-description`](https://central.sonatype.com/artifact/org.jetbrains.kotlin/kotlin-compiler-arguments-description) 底下的所有編譯器選項引入了通用結構描述。
該產物包含所有編譯器選項的程式碼表示形式及其 JSON 等效形式（供非 JVM 使用者使用）、它們的說明，以及諸如引入或穩定各選項的版本等元資料。你可以使用此結構描述來產生選項的自訂檢視，或視需要對其進行分析。

## 標準函式庫 {id="standard-library"}

此版本在標準函式庫中引入了新的實驗性功能：在 Kotlin/JS 中透過反射識別介面型別的支援、通用不可分割（atomic）型別的更新函式，以及用於調整陣列大小的 `copyOf()` 多載。

### 支援在 Kotlin/JS 中透過反射識別介面型別 {id="support-for-identifying-interface-types-through-reflection-in-kotlin-js"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 在 Kotlin/JS 標準函式庫中加入了[實驗性](components-stability.md#stability-levels-explained) [`KClass.isInterface`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-class/is-interface.html) 屬性。

透過此屬性，你現在可以檢查類別參照是否代表 Kotlin 介面。這使 Kotlin/JS 更接近與 Kotlin/JVM 的對等性，在 Kotlin/JVM 中，你可以使用 `KClass.java.isInterface` 來檢查類別是否代表介面。

若要加入使用，請使用 `@OptIn(ExperimentalStdlibApi::class)` 註解：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun inspect(klass: KClass<*>) {
    // 對於介面列印 true
    println(klass.isInterface)
}
```

歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-78581) 中提供回饋。

### 通用不可分割（atomic）型別的新更新函式 {id="new-update-functions-for-common-atomic-types"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 引入了用於更新通用不可分割型別及其對應陣列元素的新實驗性函式。
每個函式使用這些更新函式之一不可分割地（atomically）計算新值並替換目前值，傳回值取決於你使用的函式：

* [`update()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update.html) 和 [`updateAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-at.html) 設定新值而不傳回結果。
* [`fetchAndUpdate()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/fetch-and-update.html) 和 [`fetchAndUpdateAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/fetch-and-update-at.html) 設定新值並傳回變更前的值。
* [`updateAndFetch()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-and-fetch.html) 和 [`updateAndFetchAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-and-fetch-at.html) 設定新值並傳回變更後的更新值。

你可以使用這些函式來實作非現成支援的不可分割轉換，例如乘法或按位元運算。
在進行這項變更之前，遞增通用不可分割型別並讀取先前的值需要配合 [`compareAndSet()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent/-atomic-int/compare-and-set.html) 函式撰寫迴圈。

與通用不可分割型別的所有 API 一樣，這些函式均屬於[實驗性功能](components-stability.md#stability-levels-explained)。
若要加入使用，請使用 `@OptIn(ExperimentalAtomicApi::class)` 註解。

以下程式碼範例展示了執行不同種類的更新並傳回先前值或更新值：

```kotlin
import kotlin.concurrent.atomics.*
import kotlin.random.Random

@OptIn(ExperimentalAtomicApi::class)
fun main() {
    val counter = AtomicLong(Random.nextLong())
    val minSetBitsThreshold = 20

    // 設定新值而不使用結果
    counter.update { if (it < 0xDECAF) 0xCACA0 else 0xC0FFEE }

    // 擷取目前值，然後對其進行更新
    val previousValue = counter.fetchAndUpdate { 0x1CEDL.shl(Long.SIZE_BITS - it.countLeadingZeroBits()) or it }

    // 更新數值，然後擷取結果
    val current = counter.updateAndFetch {
        if (it.countOneBits() < minSetBitsThreshold) it.shl(20) or 0x15BADL else it
    }

    val hexFormat = HexFormat {
        upperCase = true
        number {
            removeLeadingZeros = true
        }
    }
    println("Previous value: ${previousValue.toHexString(hexFormat)}")
    println("Current value: ${current.toHexString(hexFormat)}")
    println("Expected status flag set: ${current and 0xBAD != 0xBADL}")
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.2.20"}

歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76389) 中提供回饋。

### 支援陣列的 `copyOf()` 多載 {id="support-for-copyof-overloads-for-arrays"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 為 [`copyOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/copy-of.html) 函式引入了一個實驗性多載。
它適用於泛型型別陣列 `Array<T>` 和所有基本型別陣列。

你可以使用此函式擴大陣列大小，並使用初始設定式 Lambda 中的值來填入新元素。
這可以協助你減少自訂的樣板程式碼，並修復了調整泛型 `Array<T>` 大小會產生可為 null 結果 (`Array<T?>`) 的常見痛點。

以下是一個範例：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val row1: Array<String> = arrayOf("one", "two")
    // 調整陣列大小並使用 Lambda 填入新元素
    val row2: Array<String> = row1.copyOf(4) { "default" }
    println(row2.contentToString())
    // [one, two, default, default]
}
```

此 API 屬於[實驗性功能](components-stability.md#stability-levels-explained)。若要加入使用，請使用 `@OptIn(ExperimentalStdlibApi::class)` 註解。

歡迎在我們的[問題追蹤器](https://youtrack.jetbrains.com/issue/KT-70984)中提供回饋。

## Compose 編譯器 {id="compose-compiler"}

在此版本中，Compose 編譯器帶來了便利性改進：加入了新的警告，並改進了組建指標的輸出，使其更容易閱讀。

### 預設參數的語言版本限制 {id="language-version-restrictions-for-default-parameters"}

在此版本中，如果為編譯指定的語言版本低於支援抽象或 open 可組合函式（composable functions）中預設參數所需的版本，Compose 編譯器會回報錯誤。

從 Kotlin 2.1.0 開始支援抽象函式，從 Kotlin 2.2.0 開始支援 open 函式，Compose 編譯器已支援預設參數。當使用較新版本的 Compose 編譯器但以較舊的 Kotlin 語言版本為目標時，程式庫開發者應該注意，抽象或 open 函式中的預設參數可能仍會出現在公用 API 中，即使該語言版本並不支援它們。

### K2 編譯器的可組合目標警告 {id="composable-target-warnings-for-the-k2-compiler"}

此版本加入了在使用 K2 編譯器時關於 [`@ComposableTarget`](https://developer.android.com/reference/kotlin/androidx/compose/runtime/ComposableTarget) 不相符的警告。

例如：

```text
@Composable fun App() {
  Box { // <-- `Box` 是 `@UiComposable`
    Path(...) // <-- `Path` 是 `@VectorComposable`
    ^^^^^^^^^
    warning: Calling a Vector composable function where a UI composable was expected
  }
}
```
### 組建指標中的完整限定名稱 {id="fully-qualified-names-in-build-metrics"}

在組建指標中回報的類別和函式名稱現在都是完整限定名稱，這使得區分不同套件中同名的宣告變得更加容易。

此外，組建指標不再包含預設參數中複雜運算式的傾印，使其更容易閱讀。

## 重大變更與棄用 {id="breaking-changes-and-deprecations"}

本節重點介紹值得注意的重要重大變更與棄用項目：

* [kapt](kapt.md) 編譯器外掛程式現在預設使用 K2 編譯器。因此，控制該外掛程式是否使用 K2 編譯器的 `kapt.use.k2` 屬性已棄用。如果你將此屬性設定為 `false` 以停用 K2 編譯器，Gradle 將顯示警告。

## 說明文件更新 {id="documentation-updates"}

Kotlin 說明文件進行了一些值得注意的變更：

* [Kotlin 路線圖](roadmap.md) – 查看有關語言和生態系統發展的 Kotlin 優先事項最新清單。
* [屬性](properties.md) – 了解在 Kotlin 中使用屬性的多種方式。
* [條件與迴圈](control-flow.md) – 了解條件與迴圈在 Kotlin 中的運作方式。
* [Kotlin/JavaScript](js-overview.md) – 探索 Kotlin/JS 的使用案例。
* [以 Web 為目標](gradle-configure-project.md#targeting-the-web) – 了解 Gradle 為 Web 開發提供的不同目標。
* [Kotlin 常駐程式 (daemon)](kotlin-daemon.md) – 了解 Kotlin daemon 及其如何與建置系統和 Kotlin 編譯器協同運作。
* [協同程式概述頁面](coroutines-overview.md) – 了解協同程式概念並開始你的學習之旅。
* [Kotlin/Native 二進位選項](native-binary-options.md) – 了解 Kotlin/Native 的二進位選項以及如何進行設定。
* [偵錯 Kotlin/Native](native-debugging.md) – 探索使用 Kotlin/Native 進行偵錯的不同方式。
* [自訂 LLVM 後端的提示](native-llvm-passes.md) – 了解 Kotlin/Native 如何使用 LLVM 並調整最佳化 pass。
* [Exposed 的 DAO API 入門](https://www.jetbrains.com/help/exposed/get-started-with-exposed-dao.html) – 了解如何使用 Exposed 的資料存取物件 (DAO) API 在關聯式資料庫中儲存和擷取資料。
* Exposed 說明文件中關於 R2DBC 的新頁面：
  * [使用資料庫](https://www.jetbrains.com/help/exposed/working-with-database.html)
  * [使用 ConnectionFactory](https://www.jetbrains.com/help/exposed/working-with-connectionfactory.html)
  * [自訂型別對應](https://www.jetbrains.com/help/exposed/custom-type-mapping.html)
* [HTMX 整合](https://ktor.io/docs/htmx-integration.html) – 了解 Ktor 如何為 HTMX 提供實驗性的第一級支援。

## 如何更新至 Kotlin 2.2.20 {id="how-to-update-to-kotlin-2-2-20"}

Kotlin 外掛程式作為隨附外掛程式散布在 IntelliJ IDEA 和 Android Studio 中。

若要更新至新的 Kotlin 版本，請在你的建置指令碼中[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 2.2.20。