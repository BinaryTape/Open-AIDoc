[//]: # (title: Kotlin 2.1.0 的新功能)

<web-summary>閱讀 Kotlin 2.1.0 版本資訊，涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發佈日期：2024 年 11 月 27 日](releases.md#release-history)_

Kotlin 2.1.0 正式發佈！以下是本次發佈的主要亮點：

* **預覽版新語言特性**：[帶有主體的 `when` 中的 Guard 條件](#guard-conditions-in-when-with-a-subject)、[非區域 `break` 與 `continue`](#non-local-break-and-continue)，以及[多 `$` 字串插值](#multi-dollar-string-interpolation)。
* **K2 編譯器更新**：[更具彈性的編譯器檢查](#extra-compiler-checks)以及 [kapt 實作的改進](#improved-k2-kapt-implementation)。
* **Kotlin Multiplatform**：引入[對 Swift 匯出的基本支援](#basic-support-for-swift-export)、[用於編譯器選項的穩定版 Gradle DSL](#new-gradle-dsl-for-compiler-options-in-multiplatform-projects-promoted-to-stable) 等。
* **Kotlin/Native**：[改進對 `iosArm64` 的支援](#iosarm64-promoted-to-tier-1)及其他更新。
* **Kotlin/Wasm**：多項更新，包含[支援累加編譯](#support-for-incremental-compilation)。
* **Gradle 支援**：[改進與新版 Gradle 及 Android Gradle 外掛程式的相容性](#gradle-improvements)，以及 [Kotlin Gradle 外掛程式 API 的更新](#new-api-for-kotlin-gradle-plugin-extensions)。
* **文件**：[對 Kotlin 文件進行了重大改進](#documentation-updates)。

> 有關 Kotlin 發佈週期的詳細資訊，請參閱 [Kotlin 發佈流程](releases.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 2.1.0 的 Kotlin 外掛程式已隨附於最新版的 IntelliJ IDEA 和 Android Studio 中。
您不需要在 IDE 中更新 Kotlin 外掛程式。
您只需在建置指令碼中將 Kotlin 版本變更為 2.1.0 即可。

詳情請參閱[更新至新的 Kotlin 版本](releases.md#update-to-a-new-kotlin-version)。

## 語言 {id="language"}

在發佈包含 K2 編譯器的 Kotlin 2.0.0 之後，JetBrains 團隊正專注於透過新功能改進語言本身。
在本次發佈中，我們很高興地宣佈了幾項新的語言設計改進。

這些特性目前提供預覽，我們鼓勵您嘗試並分享您的回饋：

* [帶有主體的 `when` 中的 Guard 條件](#guard-conditions-in-when-with-a-subject)
* [非區域 `break` 與 `continue`](#non-local-break-and-continue)
* [多 `$` 插值：改進字串常值中 `$` 的處理](#multi-dollar-string-interpolation)

> 在啟用了 K2 模式的最新 2024.3 版本 IntelliJ IDEA 中，所有特性皆已獲得 IDE 支援。
>
> 若要了解更多資訊，請參閱 [IntelliJ IDEA 2024.3 部落格文章](https://blog.jetbrains.com/idea/2024/11/intellij-idea-2024-3/)。
>
{style="tip"}

[查看 Kotlin 語言設計特性與提案的完整清單](kotlin-language-features-and-proposals.md)。

本次發佈還帶來了以下語言更新：

* [](#support-for-requiring-opt-in-to-extend-apis)
* [](#improved-overload-resolution-for-functions-with-generic-types)
* [](#improved-exhaustiveness-checks-for-when-expressions-with-sealed-classes)

### 帶有主體的 when 中的 Guard 條件 {id="guard-conditions-in-when-with-a-subject"}

> 此功能目前處於[預覽階段](kotlin-evolution-principles.md#pre-stable-features)，
> 且需要明確選擇加入 (opt-in)（詳情請見下文）。
> 
> 歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-71140) 中提供您的寶貴回饋。
>
{style="warning"}

從 2.1.0 開始，您可以在帶有主體 (subject) 的 `when` 運算式或陳述式中使用 Guard 條件。

Guard 條件允許您為 `when` 運算式的各個分支加入多個條件，
使複雜的控制流程更加明確簡潔，同時扁平化程式碼結構。

若要在分支中加入 Guard 條件，請將其放置在主要條件之後，並以 `if` 分隔：

```kotlin
sealed interface Animal {
    data class Cat(val mouseHunter: Boolean) : Animal {
        fun feedCat() {}
    }

    data class Dog(val breed: String) : Animal {
        fun feedDog() {}
    }
}

fun feedAnimal(animal: Animal) {
    when (animal) {
        // 僅包含主要條件的分支。當 `animal` 為 `Dog` 時呼叫 `feedDog()`
        is Animal.Dog -> animal.feedDog()
        // 同時包含主要條件與 Guard 條件的分支。當 `animal` 為 `Cat` 且非 `mouseHunter` 時呼叫 `feedCat()`
        is Animal.Cat if !animal.mouseHunter -> animal.feedCat()
        // 如果以上條件皆不符合，則印出 "Unknown animal"
        else -> println("Unknown animal")
    }
}
```

在單個 `when` 運算式中，您可以混合使用帶有與不帶有 Guard 條件的分支。
帶有 Guard 條件的分支中的程式碼僅在主要條件和 Guard 條件皆為 `true` 時才會執行。
若主要條件不符合，則不會評估 Guard 條件。
此外，Guard 條件也支援 `else if`。

若要在專案中啟用 Guard 條件，請在命令列中使用以下編譯器選項：

```bash
kotlinc -Xwhen-guards main.kt
```

或者將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwhen-guards")
    }
}
```

### 非區域 break 與 continue {id="non-local-break-and-continue"}

> 此功能目前處於[預覽階段](kotlin-evolution-principles.md#pre-stable-features)，
> 且需要明確選擇加入（詳情請見下文）。
> 
> 歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-1436) 中提供您的寶貴回饋。
>
{style="warning"}

Kotlin 2.1.0 新增了另一項眾所期待功能的預覽：使用非區域 `break` 與 `continue` 的能力。
此功能擴展了您可以在 inline 函式作用域中使用的工具集，並減少專案中的樣板程式碼。

以往您只能使用非區域 return。
現在，Kotlin 也支援非區域的 `break` 和 `continue` [跳轉運算式](returns.md)。
這表示您可以在作為引數傳遞給包圍迴圈的 inline 函式的 Lambda 中套用它們：

```kotlin
fun processList(elements: List<Int>): Boolean {
    for (element in elements) {
        val variable = element.nullableMethod() ?: run {
            log.warning("Element is null or invalid, continuing...")
            continue
        }
        if (variable == 0) return true // 若變數為零，則傳回 true
    }
    return false
}
```

若要在專案中試用此功能，請在命令列中使用 `-Xnon-local-break-continue` 編譯器選項：

```bash
kotlinc -Xnon-local-break-continue main.kt
```

或者將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xnon-local-break-continue")
    }
}
```

我們計劃在未來的 Kotlin 版本中使此功能達到穩定版 (Stable)。
如果您在使用非區域 `break` 和 `continue` 時遇到任何問題，
請回報至我們的[問題追蹤器](https://youtrack.jetbrains.com/issue/KT-1436)。

### 多 $ 字串插值 {id="multi-dollar-string-interpolation"}

> 此功能目前處於[預覽階段](kotlin-evolution-principles.md#pre-stable-features)，
> 且需要明確選擇加入（詳情請見下文）。
> 
> 歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-2425) 中提供您的寶貴回饋。
>
{style="warning"}

Kotlin 2.1.0 引入了對多 `$` 字串插值的支援，
改進了字串常值中美元符號 (`$`) 的處理方式。
此功能在需要大量美元符號的情境中特別實用，
例如範本引擎、JSON 結構描述 (JSON schema) 或其他資料格式。

Kotlin 中的字串插值預設使用單個美元符號。
然而，在字串中使用常值美元符號（這在金融資料和範本系統中很常見）需要使用像是 `${'$'}` 這樣的變通方法。
啟用多 `$` 插值功能後，您可以設定觸發插值所需的美元符號數量，
低於該數量的美元符號將被視為一般字串常值。

以下是使用 `$` 產生帶有預留位置的 JSON 結構描述多行字串的範例：

```kotlin
val KClass<*>.jsonSchema : String
    get() = $$"""
    {
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "$id": "https://example.com/product.schema.json",
      "$dynamicAnchor": "meta"
      "title": "$${simpleName ?: qualifiedName ?: "unknown"}",
      "type": "object"
    }
    """
```

在此範例中，開頭的 `$$` 表示需要**兩個美元符號** (`$$`) 才能觸發插值。
這可防止 `$schema`、`$id` 和 `$dynamicAnchor` 被直譯為插值標記。

這種方法在處理使用美元符號作為預留位置語法的系統時特別有幫助。

若要啟用此功能，請在命令列中使用以下編譯器選項：

```bash
kotlinc -Xmulti-dollar-interpolation main.kt
```

或者更新 Gradle 建置檔案中的 `compilerOptions {}` 區塊：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xmulti-dollar-interpolation")
    }
}
```

如果您的程式碼已經在使用單個美元符號的標準字串插值，則無需進行任何變更。
每當字串中需要常值美元符號時，您都可以使用 `$$`。

### 支援要求選擇加入以擴充 API {id="support-for-requiring-opt-in-to-extend-apis"}

Kotlin 2.1.0 引入了 [`@SubclassOptInRequired`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-subclass-opt-in-required/) 註解，
允許程式庫作者在使用者實作實驗性介面或繼承實驗性類別之前，要求明確選擇加入 (opt-in)。

當程式庫 API 已經穩定可用，但未來可能會擴充新的抽象函式，
導致繼承方面不穩定時，此功能非常有用。

若要為 API 元素新增選擇加入要求，請使用 `@SubclassOptInRequired` 註解並參照註解類別：

```kotlin
@RequiresOptIn(
level = RequiresOptIn.Level.WARNING,
message = "Interfaces in this library are experimental"
)
annotation class UnstableApi()

@SubclassOptInRequired(UnstableApi::class)
interface CoreLibraryApi
```

在此範例中，`CoreLibraryApi` 介面要求使用者在實作之前必須選擇加入。
使用者可以這樣選擇加入：

```kotlin
@OptIn(UnstableApi::class)
interface MyImplementation: CoreLibraryApi
```

> 當您使用 `@SubclassOptInRequired` 註解來要求選擇加入時，
> 該要求不會傳播到任何[內部類別或巢狀類別](nested-classes.md)。
>
{style="note"}

如需了解如何在您的 API 中使用 `@SubclassOptInRequired` 註解的實際範例，
請查看 `kotlinx.coroutines` 程式庫中的 [`SharedFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/) 介面。

### 改進具有泛型型別的函式的多載解析 {id="improved-overload-resolution-for-functions-with-generic-types"}

以往，如果一個函式有多個多載，其中某些多載的值參數為泛型型別，
而其他多載在相同位置為函式型別，解析行為有時可能會不一致。

這會導致行為因多載是成員函數還是擴充方法而有所不同。
例如：

```kotlin
class KeyValueStore<K, V> {
    fun store(key: K, value: V) {} // 1
    fun store(key: K, lazyValue: () -> V) {} // 2
}

fun <K, V> KeyValueStore<K, V>.storeExtension(key: K, value: V) {} // 1 
fun <K, V> KeyValueStore<K, V>.storeExtension(key: K, lazyValue: () -> V) {} // 2

fun test(kvs: KeyValueStore<String, Int>) {
    // 成員函數
    kvs.store("", 1)    // 解析為 1
    kvs.store("") { 1 } // 解析為 2

    // 擴充方法
    kvs.storeExtension("", 1)    // 解析為 1
    kvs.storeExtension("") { 1 } // 無法解析
}
```

在此範例中，`KeyValueStore` 類別對 `store()` 函式有兩個多載：
其中一個多載的函式參數具有泛型型別 `K` 和 `V`，
另一個多載則包含一個傳回泛型型別 `V` 的 Lambda 函式。
同樣地，擴充方法 `storeExtension()` 也有兩個多載。

當呼叫 `store()` 函式（無論是否帶有 Lambda 函式）時，
編譯器都能成功解析到正確的多載。
然而，當使用 Lambda 函式呼叫擴充方法 `storeExtension()` 時，
編譯器卻無法解析出正確的多載，因為它錯誤地認為兩個多載皆適用。

為了解決這個問題，我們引入了一種新的啟發式規則，使得當具有泛型型別的函式參數根據來自其他引數的資訊無法接受 Lambda 函式時，
編譯器可以捨棄該候選多載。
這項變更使成員函數和擴充方法的行為保持一致，
並且在 Kotlin 2.1.0 中預設啟用。

### 改進帶有 sealed 類別的 when 運算式的完整性檢查 {id="improved-exhaustiveness-checks-for-when-expressions-with-sealed-classes"}

在先前的 Kotlin 版本中，當型別參數具有 sealed 上界時，
即使涵蓋了 `sealed class` 階層結構中的所有情況，編譯器仍然要求在 `when` 運算式中加入 `else` 分支。
這種行為在 Kotlin 2.1.0 中得到了改善，
使完整性檢查更加強大，並允許您移除冗餘的 `else` 分支，
讓 `when` 運算式更簡潔直觀。

以下範例展示了這項變更：

```kotlin
sealed class Result
object Error: Result()
class Success(val value: String): Result()

fun <T : Result> render(result: T) = when (result) {
    Error -> "Error!"
    is Success -> result.value
    // 不需要 else 分支
}
```

## Kotlin K2 編譯器 {id="kotlin-k2-compiler"}

在 Kotlin 2.1.0 中，K2 編譯器現在在處理[編譯器檢查](#extra-compiler-checks)和[警告](#global-warning-suppression)時提供了[更高的彈性](#extra-compiler-checks)，
並[改進了對 kapt 外掛程式的支援](#improved-k2-kapt-implementation)。

### 額外編譯器檢查 {id="extra-compiler-checks"}

在 Kotlin 2.1.0 中，您現在可以在 K2 編譯器中啟用額外檢查。
這些是額外的宣告、運算式和型別檢查，通常對於編譯並非至關重要，
但如果您想要驗證以下情況，它們仍非常實用：

| 檢查類型 | 說明 |
|---|---|
| `REDUNDANT_NULLABLE` | 使用了 `Boolean??` 而非 `Boolean?` |
| `PLATFORM_CLASS_MAPPED_TO_KOTLIN` | 使用了 `java.lang.String` 而非 `kotlin.String` |
| `ARRAY_EQUALITY_OPERATOR_CAN_BE_REPLACED_WITH_EQUALS` | 使用了 `arrayOf("") == arrayOf("")` 而非 `arrayOf("").contentEquals(arrayOf(""))` |
| `REDUNDANT_CALL_OF_CONVERSION_METHOD` | 使用了 `42.toInt()` 而非 `42` |
| `USELESS_CALL_ON_NOT_NULL` | 使用了 `"".orEmpty()` 而非 `""` |
| `REDUNDANT_SINGLE_EXPRESSION_STRING_TEMPLATE` | 使用了 `"$string"` 而非 `string` |
| `UNUSED_ANONYMOUS_PARAMETER` | 在 Lambda 運算式中傳遞了參數但從未使用 |
| `REDUNDANT_VISIBILITY_MODIFIER` | 使用了 `public class Klass` 而非 `class Klass` |
| `REDUNDANT_MODALITY_MODIFIER` | 使用了 `final class Klass` 而非 `class Klass` |
| `REDUNDANT_SETTER_PARAMETER_TYPE` | 使用了 `set(value: Int)` 而非 `set(value)` |
| `CAN_BE_VAL` | 定義了 `var local = 0` 但從未重新賦值，可改為 `val local = 42` |
| `ASSIGNED_VALUE_IS_NEVER_READ` | 定義了 `val local = 42` 但在後續程式碼中從未讀取 |
| `UNUSED_VARIABLE` | 定義了 `val local = 0` 但在程式碼中從未使用 |
| `REDUNDANT_RETURN_UNIT_TYPE` | 使用了 `fun foo(): Unit {}` 而非 `fun foo() {}` |
| `UNREACHABLE_CODE` | 程式碼陳述式存在但永遠無法被執行 |

如果符合檢查條件，您將收到一則編譯器警告，並附帶如何修正該問題的建議。

額外檢查預設為停用。
若要啟用它們，請在命令列中使用 `-Wextra` 編譯器選項，
或在 Gradle 建置檔案的 `compilerOptions {}` 區塊中指定 `extraWarnings`：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        extraWarnings.set(true)
    }
}
```

有關如何定義與使用編譯器選項的更多資訊，
請參閱 [Kotlin Gradle 外掛程式中的編譯器選項](gradle-compiler-options.md)。

### 全域警告隱藏 {id="global-warning-suppression"}

在 2.1.0 中，Kotlin 編譯器迎來了一項呼聲極高的功能——全域隱藏警告的能力。

您現在可以在命令列中使用 `-Xsuppress-warning=WARNING_NAME` 語法，
或在建置檔案的 `compilerOptions {}` 區塊中使用 `freeCompilerArgs` 屬性，在整個專案中隱藏特定警告。

例如，如果您在專案中啟用了[額外編譯器檢查](#extra-compiler-checks)，但希望隱藏其中一項，可以使用：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        extraWarnings.set(true)
        freeCompilerArgs.add("-Xsuppress-warning=CAN_BE_VAL")
    }
}
```

如果您想隱藏某個警告但不知道其名稱，請選取該元素並點擊燈泡圖示（或使用 <shortcut>Cmd + Enter</shortcut>/<shortcut>Alt + Enter</shortcut> 鍵）：

![警告名稱意圖操作](warning-name-intention.png){width=500}

這項新的編譯器選項目前處於[實驗性](components-stability.md#stability-levels-explained)階段。
以下細節也值得注意：

* 不允許隱藏錯誤 (Error)。
* 如果傳入了未知的警告名稱，編譯將導致錯誤。
* 您可以一次指定多個警告：
  
   <tabs>
   <tab title="命令列">

   ```bash
   kotlinc -Xsuppress-warning=NOTHING_TO_INLINE -Xsuppress-warning=NO_TAIL_CALLS_FOUND main.kt
   ```

   </tab>
   <tab title="建置檔案">

   ```kotlin
   // build.gradle.kts
   kotlin {
       compilerOptions {
           freeCompilerArgs.addAll(
               listOf(
                   "-Xsuppress-warning=NOTHING_TO_INLINE",
                   "-Xsuppress-warning=NO_TAIL_CALLS_FOUND"
               )
           )
       }
   }
   ```

   </tab>
   </tabs>

### 改進 K2 kapt 實作 {id="improved-k2-kapt-implementation"}

> 用於 K2 編譯器的 kapt 外掛程式 (K2 kapt) 目前處於 [Alpha](components-stability.md#stability-levels-explained) 階段。
> 它可能隨時變更。
> 
> 歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-71439/K2-kapt-feedback) 中提供您的寶貴回饋。
>
{style="warning"}

目前，使用 [kapt](kapt.md) 外掛程式的專案預設使用 K1 編譯器運作，
支援最高到 1.9 的 Kotlin 版本。

在 Kotlin 1.9.20 中，我們推出了結合 K2 編譯器的 kapt 外掛程式實驗性實作 (K2 kapt)。
現在，我們改進了 K2 kapt 的內部實作，以減少技術與效能問題。

雖然新的 K2 kapt 實作並未引入新功能，
但與先前的 K2 kapt 實作相比，其效能已有顯著提升。
此外，K2 kapt 外掛程式的行為現在更接近 K1 kapt。

若要使用新的 K2 kapt 外掛程式實作，請像之前啟用 K2 kapt 外掛程式一樣啟用它即可。
在專案的 `gradle.properties` 檔案中新增以下選項：

```kotlin
kapt.use.k2=true
```

在未來的發佈版本中，K2 kapt 實作將取代 K1 kapt 成為預設選項，
屆時您將不再需要手動啟用。

我們非常期待在該新實作穩定之前收到您的[回饋](https://youtrack.jetbrains.com/issue/KT-71439/K2-kapt-feedback)。

### 無正負號型別與非基本型別之間多載衝突的解析 {id="resolution-for-overload-conflicts-between-unsigned-and-non-primitive-types"}

本次發佈解決了在先前版本中，當函式針對無正負號型別與非基本型別進行多載時可能發生的多載衝突解析問題，
如下列範例所示：

#### 多載擴充方法 {id="overloaded-extension-functions"}

```kotlin
fun Any.doStuff() = "Any"
fun UByte.doStuff() = "UByte"

fun main() {
    val uByte: UByte = UByte.MIN_VALUE
    uByte.doStuff() // 在 Kotlin 2.1.0 之前會產生多載解析模稜兩可錯誤
}
```

在早期版本中，呼叫 `uByte.doStuff()` 會導致模稜兩可，因為 `Any` 和 `UByte` 擴充方法都適用。

#### 多載頂層函式 {id="overloaded-top-level-functions"}

```kotlin
fun doStuff(value: Any) = "Any"
fun doStuff(value: UByte) = "UByte"

fun main() {
    val uByte: UByte = UByte.MIN_VALUE
    doStuff(uByte) // 在 Kotlin 2.1.0 之前會產生多載解析模稜兩可錯誤
}
```

同樣地，呼叫 `doStuff(uByte)` 也會產生模稜兩可，因為編譯器無法決定該使用 `Any` 還是 `UByte` 版本。
在 2.1.0 中，編譯器現在能正確處理這些情況，透過優先選擇更具體的型別（在此案例中為 `UByte`）來解決模稜兩可的問題。

## Kotlin/JVM {id="kotlin-jvm"}

從 2.1.0 版開始，編譯器可以產生包含 Java 23 位元組碼的類別。

### 將 JSpecify 可 null 性不相符診斷的嚴重等級變更為嚴格 (strict) {id="change-of-jspecify-nullability-mismatch-diagnostics-severity-to-strict"}

Kotlin 2.1.0 強制嚴格處理來自 `org.jspecify.annotations` 的可 null 性註解，
從而提高了與 Java 互通時的型別安全性。

以下可 null 性註解受到影響：

* `org.jspecify.annotations.Nullable`
* `org.jspecify.annotations.NonNull`
* `org.jspecify.annotations.NullMarked`
* `org.jspecify.nullness` 中的舊版註解（JSpecify 0.2 及更早版本）

從 Kotlin 2.1.0 開始，可 null 性不相符的診斷層級預設從警告提升為錯誤。
這確保了像 `@NonNull` 和 `@Nullable` 這樣的註解在型別檢查期間被強制執行，
防止在執行期出現非預期的可 null 性問題。

`@NullMarked` 註解也會影響其作用域內所有成員的可 null 性，
使您在處理帶有註解的 Java 程式碼時行為更加可預測。

以下範例展示了新的預設行為：

```java
// Java
import org.jspecify.annotations.*;
public class SomeJavaClass {
    @NonNull
    public String foo() { //...
    }

    @Nullable
    public String bar() { //...
    }
}
```

```kotlin
// Kotlin
fun test(sjc: SomeJavaClass) {
    // 存取非 null 結果，這是允許的
    sjc.foo().length

    // 在預設的 strict 模式下會引發錯誤，因為結果為可 null
    // 若要避免錯誤，請改用 ?.length
    sjc.bar().length
}
```

您可以手動控制這些註解診斷的嚴重等級。
若要這樣做，請使用 `-Xnullability-annotations` 編譯器選項來選擇模式：

* `ignore`：忽略可 null 性不相符。
* `warning`：針對可 null 性不相符回報警告。
* `strict`：針對可 null 性不相符回報錯誤（預設模式）。

有關更多資訊，請參閱[可 null 性註解](java-interop.md#nullability-annotations)。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.1.0 引入了[對 Swift 匯出的基本支援](#basic-support-for-swift-export)，並使[從任何主機發佈 Kotlin 程式庫變得更容易](#ability-to-publish-kotlin-libraries-from-any-host)。
它還專注於圍繞 Gradle 的改進，使[用於設定編譯器選項的新 DSL 達到穩定版](#new-gradle-dsl-for-compiler-options-in-multiplatform-projects-promoted-to-stable)，
並帶來了 [Isolated Projects 功能的預覽](#preview-gradle-s-isolated-projects-in-kotlin-multiplatform)。

### 用於多平台專案中編譯器選項的新 Gradle DSL 提升為穩定版 (Stable) {id="new-gradle-dsl-for-compiler-options-in-multiplatform-projects-promoted-to-stable"}

在 Kotlin 2.0.0 中，[我們引入了新的實驗性 Gradle DSL](whatsnew20.md#new-gradle-dsl-for-compiler-options-in-multiplatform-projects)，
以簡化多平台專案中編譯器選項的設定。
在 Kotlin 2.1.0 中，此 DSL 已提升為穩定版。

整體專案設定現在分為三個層次：最高層是擴充套件層級 (extension level)，
其次是目標層級 (target level)，最低層則是編譯單元（通常是編譯任務）：

![Kotlin 編譯器選項層級](compiler-options-levels.svg){width=700}

若要進一步了解不同層級以及如何在它們之間設定編譯器選項，
請參閱[編譯器選項](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#compiler-options)。

### 在 Kotlin Multiplatform 中預覽 Gradle 的 Isolated Projects {id="preview-gradle-s-isolated-projects-in-kotlin-multiplatform"}

> 此功能目前處於[實驗性](components-stability.md#stability-levels-explained)階段，在 Gradle 中處於 pre-Alpha 狀態。
> 請僅在 Gradle 8.10 版本中使用它，且僅供評估用途。該功能可能隨時被捨棄或修改。
> 
> 歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-57279/Support-Gradle-Project-Isolation-Feature-for-Kotlin-Multiplatform) 中提供回饋。
> 此功能需要明確選擇加入（詳情請見下文）。
>
{style="warning"}

在 Kotlin 2.1.0 中，
您可以在多平台專案中預覽 Gradle 的 [Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 功能。

Gradle 中的 Isolated Projects 功能透過將各個 Gradle 專案的設定互相「隔離」，從而提高建置效能。
每個專案的建置邏輯都受到限制，無法直接存取其他專案的可變狀態，
使它們能夠安全地平行執行。
為了支援此功能，我們對 Kotlin Gradle 外掛程式的模型進行了一些變更，
並期待在預覽階段聽取您的使用體驗。

啟用 Kotlin Gradle 外掛程式新模型的方式有兩種：

* 選項 1：**在不啟用 Isolated Projects 的情況下測試相容性** –
  若要在不啟用 Isolated Projects 功能的情況下檢查與 Kotlin Gradle 外掛程式新模型的相容性，
  請在專案的 `gradle.properties` 檔案中新增以下 Gradle 屬性：

  ```none
  # gradle.properties
  kotlin.kmp.isolated-projects.support=enable
  ```

* 選項 2：**在啟用 Isolated Projects 的情況下進行測試** –
  在 Gradle 中啟用 Isolated Projects 功能會自動設定 Kotlin Gradle 外掛程式使用新模型。
  若要啟用 Isolated Projects 功能，請[設定系統屬性](https://docs.gradle.org/current/userguide/isolated_projects.html#how_do_i_use_it)。
  在這種情況下，您無需在專案中新增 Kotlin Gradle 外掛程式的 Gradle 屬性。

### 對 Swift 匯出的基本支援 {id="basic-support-for-swift-export"}

> 此功能目前處於早期開發階段，可能隨時被捨棄或修改。
> 需要明確選擇加入（詳情請見下文），且僅應用於評估目的。
> 歡迎在 [YouTrack](https://kotl.in/issue) 中向我們提供回饋。
> 
{style="warning"}

2.1.0 版本邁出了支援 Kotlin Swift 匯出的第一步，
允許您直接將 Kotlin 原始碼匯出到 Swift 介面，而無需使用 Objective-C 標頭檔。
這將使針對 Apple 目標平台的多平台開發變得更加容易。

目前的基本支援包括：

* 將多個 Gradle 模組從 Kotlin 直接匯出到 Swift。
* 使用 `moduleName` 屬性自訂 Swift 模組名稱。
* 使用 `flattenPackage` 屬性設定套件結構的折疊規則。

您可以使用專案中的以下建置檔案作為設定 Swift 匯出的起點：

```kotlin
// build.gradle.kts 
kotlin {

    iosX64()
    iosArm64()
    iosSimulatorArm64()

    @OptIn(ExperimentalSwiftExportDsl::class)
    swiftExport {
        // 根模組名稱
        moduleName = "Shared"

        // 折疊規則
        // 從產生的 Swift 程式碼中移除套件前綴
        flattenPackage = "com.example.sandbox"

        // 匯出外部模組
        export(project(":subproject")) {
            // 匯出的模組名稱
            moduleName = "Subproject"
            // 折疊匯出的相依性規則
            flattenPackage = "com.subproject.library"
        }
    }
}
```

您也可以複製我們已設定好 Swift 匯出的[公開範例專案](https://github.com/Kotlin/swift-export-sample)。

編譯器會自動產生所有必要的檔案（包括 `swiftmodule` 檔案、靜態 `a` 程式庫，以及標頭檔與 `modulemap` 檔案），並將它們複製到應用程式的建置目錄中，
您可以從 Xcode 存取這些檔案。

#### 如何啟用 Swift 匯出 {id="how-to-enable-swift-export"}

請記住，該功能目前僅處於早期開發階段。

Swift 匯出目前適用於使用[直接整合](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)將 iOS 架構連接到 Xcode 專案的專案中。
這是透過 Android Studio 或[網頁精靈](https://kmp.jetbrains.com/)建立的 Kotlin Multiplatform 專案的標準設定。

若要在專案中試用 Swift 匯出：

1. 在您的 `gradle.properties` 檔案中新增以下 Gradle 選項：

   ```none
   # gradle.properties
   kotlin.experimental.swift-export.enabled=true
   ```

2. 在 Xcode 中開啟專案設定。
3. 在 **Build Phases** 標籤頁上，找到帶有 `embedAndSignAppleFrameworkForXcode` 任務的 **Run Script** 階段。
4. 修改指令碼，在 run script 階段中改為使用 `embedSwiftExportForXcode` 任務：

   ```bash
   ./gradlew :<Shared module name>:embedSwiftExportForXcode
   ```

   ![新增 Swift 匯出指令碼](xcode-swift-export-run-script-phase.png){width=700}

#### 針對 Swift 匯出留下回饋 {id="leave-feedback-on-swift-export"}

我們計劃在未來的 Kotlin 版本中擴充並穩定 Swift 匯出支援。
請在[此 YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-64572)中留下您的回饋。

### 能夠從任何主機發佈 Kotlin 程式庫 {id="ability-to-publish-kotlin-libraries-from-any-host"}

> 此功能目前處於[實驗性](components-stability.md#stability-levels-explained)階段。
> 需要明確選擇加入（詳情請見下文），且僅應用於評估目的。
> 歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-71290) 中向我們提供回饋。
>
{style="warning"}

Kotlin 編譯器會產出用於發佈 Kotlin 程式庫的 `.klib` 產物。
以往，您可以從任何主機取得所需的構件，但需要 Mac 電腦的 Apple 平台目標除外。
這對以 iOS、macOS、tvOS 和 watchOS 為目標的 Kotlin Multiplatform 專案造成了特別的限制。

Kotlin 2.1.0 解除了這項限制，新增了對交叉編譯的支援。
現在您可以使用任何[受支援的主機](native-target-support.md#hosts)來產出 `.klib` 產物，
這將大幅簡化 Kotlin 與 Kotlin Multiplatform 程式庫的發佈流程。

#### 如何啟用從任何主機發佈程式庫 {id="how-to-enable-publishing-libraries-from-any-host"}

若要在專案中試用交叉編譯，請在 `gradle.properties` 檔案中新增以下二進位選項：

```none
# gradle.properties
kotlin.native.enableKlibsCrossCompilation=true
```

此功能目前為實驗性，存在一些限制。在以下情況下，您仍然需要使用 Mac 電腦：

* 您的程式庫具有 [cinterop 相依性](native-c-interop.md)。
* 您的專案設定了 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)。
* 您需要為 Apple 目標平台建置或測試[最終二進位檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。

#### 針對從任何主機發佈程式庫留下回饋 {id="leave-feedback-on-publishing-libraries-from-any-host"}

我們計劃在未來的 Kotlin 版本中穩定此功能並進一步改進程式庫發佈流程。
請在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-71290) 中留下您的回饋。

有關更多資訊，請參閱[發佈多平台程式庫](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html)。

### 支援非打包 (non-packed) klib {id="support-for-non-packed-klibs"}

Kotlin 2.1.0 支援產生非打包的 `.klib` 檔案構件。
這讓您可以直接設定對 klib 的相依性，而無需先將其解包。

這項變更還可以提高效能，
減少 Kotlin/Wasm、Kotlin/JS 和 Kotlin/Native 專案中的編譯和連結時間。

例如，
我們的效能基準測試顯示，在包含 1 個連結任務和 10 個編譯任務的專案中（該專案建置了一個相依於 9 個簡化專案的單一原生可執行二進位檔），總建置時間大約縮短了 3%。
然而，對建置時間的實際影響取決於子專案的數量及其各自的大小。

#### 如何設定您的專案 {id="how-to-set-up-your-project"}

預設情況下，Kotlin 編譯和連結任務現在已設定為使用新的非打包構件。

如果您已設定了用於解析 klib 的自訂建置邏輯並希望使用新的非打包構件，
您需要在 Gradle 建置檔案中明確指定偏好的 klib 套件解析變體：

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.plugin.attributes.KlibPackaging
// ...
val resolvableConfiguration = configurations.resolvable("resolvable") {

    // 針對新的非打包設定：
    attributes.attribute(KlibPackaging.ATTRIBUTE, project.objects.named(KlibPackaging.NON_PACKED))

    // 針對先前的打包設定：
    attributes.attribute(KlibPackaging.ATTRIBUTE, project.objects.named(KlibPackaging.PACKED))
}
```

非打包的 `.klib` 檔案會在專案建置目錄中與先前打包檔案相同的路徑下產生。
相應地，打包的 klib 現在位於 `build/libs` 目錄中。

如果未指定任何屬性，則會使用打包變體。
您可以使用以下主控台指令檢查可用屬性和變體的清單：

```shell
./gradlew outgoingVariants
```

歡迎在 [YouTrack](https://kotl.in/issue) 中提供對此功能的回饋。

### 進一步棄用舊的 `android` 目標 {id="further-deprecation-of-old-android-target"}

在 Kotlin 2.1.0 中，舊 `android` 目標名稱的棄用警告已提升為錯誤。

目前，我們建議在針對 Android 的 Kotlin Multiplatform 專案中使用 `androidTarget` 選項。
這是一項臨時解決方案，旨在為 Google 即將推出的 Android/KMP 外掛程式讓出 `android` 名稱。

當新外掛程式可用時，我們將提供進一步的遷移指示。
Google 的新 DSL 將成為 Kotlin Multiplatform 中支援 Android 目標的首選方案。

有關更多資訊，
請參閱 [Kotlin Multiplatform 相容性指南](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#rename-of-android-target-to-androidtarget)。

### 放棄對宣告多個相同型別目標的支援 {id="dropped-support-for-declaring-multiple-targets-of-the-same-type"}

在 Kotlin 2.1.0 之前，您可以在多平台專案中宣告多個相同型別的目標。
然而，這使得區分目標以及有效支援共用原始碼集變得具有挑戰性。
在大多數情況下，更簡單的設定（例如使用個別的 Gradle 專案）效果更好。
有關詳細指導和遷移範例，
請參閱 Kotlin Multiplatform 相容性指南中的[宣告多個類似目標](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#declaring-several-similar-targets)。

如果您在多平台專案中宣告了多個相同型別的目標，Kotlin 1.9.20 會觸發棄用警告。
在 Kotlin 2.1.0 中，除 Kotlin/JS 目標之外的所有目標，此棄用警告現在都已變為錯誤。
若要深入了解為何 Kotlin/JS 目標獲得豁免，
請參閱 [YouTrack](https://youtrack.jetbrains.com/issue/KT-47038/KJS-MPP-Split-JS-target-into-JsBrowser-and-JsNode) 中的此問題。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.1.0 包含了[對 `iosArm64` 目標支援的升級](#iosarm64-promoted-to-tier-1)、[改進的 cinterop 快取流程](#changes-to-caching-in-cinterop)及其他更新。

### iosArm64 提升為 Tier 1 {id="iosarm64-promoted-to-tier-1"}

對於 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 開發至關重要的 `iosArm64` 目標已提升為 Tier 1。這是 Kotlin/Native 編譯器中的最高支援層級。

這意味著該目標會在 CI 管線上定期測試，以確保其能夠正常編譯和執行。
我們還在該目標的各個編譯器版本之間提供原始碼和二進位檔相容性。

有關目標層級的更多資訊，請參閱 [Kotlin/Native 目標支援](native-target-support.md)。

### LLVM 從 11.1.0 更新至 16.0.0 {id="llvm-update-from-11-1-0-to-16-0-0"}

在 Kotlin 2.1.0 中，我們將 LLVM 從 11.1.0 版更新至 16.0.0 版。
新版本包含錯誤修正和安全性更新。
在某些情況下，它還能提供編譯器最佳化與更快的編譯速度。

如果您的專案包含 Linux 目標，
請注意 Kotlin/Native 編譯器現在預設對所有 Linux 目標使用 `lld` 連結器。

此更新不應影響您的程式碼，但如果您遇到任何問題，請回報至我們的[問題追蹤器](http://kotl.in/issue)。

### cinterop 快取的變更 {id="changes-to-caching-in-cinterop"}

在 Kotlin 2.1.0 中，我們對 cinterop 快取流程進行了修改。它不再具有 [`CacheableTask`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/CacheableTask.html) 註解型別。
新的建議方法是使用 [`cacheIf`](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.tasks/-task-outputs/cache-if.html) 輸出型別來快取任務的結果。

這應該可以解決 `UP-TO-DATE` 檢查無法偵測到[定義檔](native-definition-file.md)中指定的標頭檔變更，進而導致建構系統未重新編譯程式碼的問題。

### 棄用 mimalloc 記憶體配置器 {id="deprecation-of-the-mimalloc-memory-allocator"}

回顧 Kotlin 1.9.0，我們引入了新的記憶體配置器，隨後在 Kotlin 1.9.20 中將其設為預設值。
新配置器旨在提高垃圾收集效率，
並改善 Kotlin/Native 記憶體管理器的執行期效能。

新的記憶體配置器取代了先前的預設配置器 [mimalloc](https://github.com/microsoft/mimalloc)。
現在是在 Kotlin/Native 編譯器中棄用 mimalloc 的時候了。

您現在可以從建置指令碼中移除 `-Xallocator=mimalloc` 編譯器選項。
如果您遇到任何問題，請回報至我們的[問題追蹤器](http://kotl.in/issue)。

有關 Kotlin 中記憶體配置器和垃圾收集的更多資訊，
請參閱 [Kotlin/Native 記憶體管理](native-memory-manager.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin/Wasm 獲得了多項更新，並[支援累加編譯](#support-for-incremental-compilation)。

### 支援累加編譯 {id="support-for-incremental-compilation"}

先前，當您變更 Kotlin 程式碼中的內容時，Kotlin/Wasm 工具鏈必須重新編譯整個程式碼庫。

從 2.1.0 開始，Wasm 目標支援累加編譯。
在開發任務中，編譯器現在僅重新編譯與上次編譯後變更相關的檔案，
顯著縮短了編譯時間。

這項變更目前使編譯速度提升了一倍，並且計劃在未來的版本中進一步改進。

在目前的設定中，Wasm 目標的累加編譯預設處於停用狀態。
若要啟用累加編譯，請在專案的 `local.properties` 或 `gradle.properties` 檔案中新增以下這一行：

```none
# gradle.properties
kotlin.incremental.wasm=true
```

歡迎試用 Kotlin/Wasm 累加編譯
並[分享您的回饋](https://youtrack.jetbrains.com/issue/KT-72158/Kotlin-Wasm-incremental-compilation-feedback)。
您的見解將有助於讓這項功能更快達到穩定版並預設啟用。

### 瀏覽器 API 移至 kotlinx-browser 獨立程式庫 {id="browser-apis-moved-to-the-kotlinx-browser-stand-alone-library"}

先前，Web API 的宣告和相關目標公用程式屬於 Kotlin/Wasm 標準程式庫的一部分。

在此版本中，`org.w3c.*` 宣告已從 Kotlin/Wasm 標準程式庫移至新的 [kotlinx-browser 程式庫](https://github.com/kotlin/kotlinx-browser)。
該程式庫還包含其他 Web 相關套件，例如 `org.khronos.webgl`、`kotlin.dom` 和 `kotlinx.browser`。

這種分離提供了模組化特性，使 Web 相關 API 能夠在 Kotlin 的發佈週期之外進行獨立更新。
此外，Kotlin/Wasm 標準程式庫現在僅包含在任何 JavaScript 環境中皆可用的宣告。

若要使用來自遷移套件的宣告，
您需要在專案的組建組態檔中新增 `kotlinx-browser` 相依性：

```kotlin
// build.gradle.kts
val wasmJsMain by getting {
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-browser:0.3")
    }
}
```

### 改進 Kotlin/Wasm 的偵錯體驗 {id="improved-debugging-experience-for-kotlin-wasm"}

先前在網頁瀏覽器中偵錯 Kotlin/Wasm 程式碼時，您可能會在偵錯介面中遇到變數值的低階表示法。
這通常使得追蹤應用程式的目前狀態變得相當困難。

![Kotlin/Wasm 舊版偵錯工具](wasm-old-debugger.png){width=700}

為了改善此體驗，變數檢視中新增了自訂格式化程序。
該實作使用了 Firefox 和 Chromium 系列等主流瀏覽器皆支援的[自訂格式化程序 API](https://firefox-source-docs.mozilla.org/devtools-user/custom_formatters/index.html)。

透過這項變更，您現在可以用更友善且易於理解的方式顯示並尋找變數值。

![Kotlin/Wasm 改進後的偵錯工具](wasm-debugger-improved.png){width=700}

若要試用新的偵錯體驗：

1. 在 `wasmJs {}` 編譯器選項中新增以下編譯器選項：

   ```kotlin
   // build.gradle.kts
   kotlin {
       wasmJs {
           // ...
   
           compilerOptions {
               freeCompilerArgs.add("-Xwasm-debugger-custom-formatters")
           }
       }
   }
   ```

2. 在瀏覽器中啟用自訂格式化程序：

   * 在 Chrome DevTools 中，可透過 **Settings | Preferences | Console** 啟用：

     ![在 Chrome 中啟用自訂格式化程序](wasm-custom-formatters-chrome.png){width=700}

   * 在 Firefox DevTools 中，可透過 **Settings | Advanced settings** 啟用：

     ![在 Firefox 中啟用自訂格式化程序](wasm-custom-formatters-firefox.png){width=700}

### 縮減 Kotlin/Wasm 二進位檔大小 {id="reduced-size-of-kotlin-wasm-binaries"}

由正式環境組建產生的 Wasm 二進位檔大小將縮減高達 30%，
而且您可能會看到一些效能提升。
這是因為 `--closed-world`、`--type-ssa` 和 `--type-merging` 等 Binaryen 選項現在被認為對所有 Kotlin/Wasm 專案都是安全的，並且已預設啟用。

### 改進 Kotlin/Wasm 中的 JavaScript 陣列互通性 {id="improved-javascript-array-interoperability-in-kotlin-wasm"}

雖然 Kotlin/Wasm 的標準程式庫為 JavaScript 陣列提供了 `JsArray<T>` 型別，
但過去並沒有直接的方法將 `JsArray<T>` 轉換為 Kotlin 原生的 `Array` 或 `List` 型別。

這項不足導致必須編寫用於陣列轉換的自訂函式，使 Kotlin 與 JavaScript 程式碼之間的互通變得複雜。

本次發佈引入了一個轉接器函式，可以自動在 `JsArray<T>` 與 `Array<T>` 之間相互轉換，
進而簡化陣列操作。

以下是泛型型別之間的轉換範例：將 Kotlin `List<T>` 和 `Array<T>` 轉換為 JavaScript `JsArray<T>`。

```kotlin
val list: List<JsString> =
    listOf("Kotlin", "Wasm").map { it.toJsString() }

// 使用 .toJsArray() 將 List 或 Array 轉換為 JsArray
val jsArray: JsArray<JsString> = list.toJsArray()

// 使用 .toArray() 和 .toList() 將其轉回 Kotlin 型別 
val kotlinArray: Array<JsString> = jsArray.toArray()
val kotlinList: List<JsString> = jsArray.toList()
```

型別化陣列與其 Kotlin 對應型別之間也提供了類似的轉換方法
（例如 `IntArray` 與 `Int32Array`）。如需詳細資訊與實作，
請參閱 [`kotlinx-browser` 存儲庫](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)。

以下是型別化陣列之間的轉換範例：將 Kotlin `IntArray` 轉換為 JavaScript `Int32Array`。

```kotlin
import org.khronos.webgl.*

    // ...

    val intArray: IntArray = intArrayOf(1, 2, 3)
    
    // 使用 .toInt32Array() 將 Kotlin IntArray 轉換為 JavaScript Int32Array
    val jsInt32Array: Int32Array = intArray.toInt32Array()
    
    // 使用 toIntArray() 將 JavaScript Int32Array 轉回 Kotlin IntArray
    val kotlinIntArray: IntArray = jsInt32Array.toIntArray()
```

### 支援在 Kotlin/Wasm 中存取 JavaScript 例外詳細資訊 {id="support-for-accessing-javascript-exception-details-in-kotlin-wasm"}

先前，當 Kotlin/Wasm 中發生 JavaScript 例外時，
`JsException` 型別僅提供一般訊息，而沒有原始 JavaScript 錯誤的詳細資訊。

從 Kotlin 2.1.0 開始，您可以透過啟用特定編譯器選項，將 `JsException` 設定為包含原始錯誤訊息和堆疊追蹤。
這提供了更多上下文資訊，有助於診斷源自 JavaScript 的問題。

此行為取決於 `WebAssembly.JSTag` API，該 API 僅在特定瀏覽器中可用：

* **Chrome**：從版本 115 開始支援
* **Firefox**：從版本 129 開始支援
* **Safari**：尚未支援

若要啟用此功能（預設為停用），
請在您的 `build.gradle.kts` 檔案中新增以下編譯器選項：

```kotlin
// build.gradle.kts
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-attach-js-exception")
        }
    }
}
```

以下範例展示了新行為：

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

啟用 `-Xwasm-attach-js-exception` 選項後，`JsException` 會提供來自 JavaScript 錯誤的特定詳細資訊。
若未啟用該選項，`JsException` 僅包含一則通用訊息，說明在執行 JavaScript 程式碼時擲回了例外。

### 棄用預設匯出 (default exports) {id="deprecation-of-default-exports"}

作為遷移至具名匯出 (named exports) 的一部分，
先前在 JavaScript 中對 Kotlin/Wasm 匯出項目使用預設匯入時，會在主控台印出錯誤。

在 2.1.0 中，預設匯入已被完全移除，以全面支援具名匯出。

在為 Kotlin/Wasm 目標編寫 JavaScript 程式碼時，您現在需要使用相應的具名匯入，而不是預設匯入。

這項變更標誌著遷移至具名匯出的棄用週期進入最後階段：

**在 2.0.0 版本中：** 主控台會印出警告訊息，說明透過預設匯出實體已被棄用。

**在 2.0.20 版本中：** 會發生錯誤，要求使用相應的具名匯入。

**在 2.1.0 版本中：** 預設匯入的使用已被完全移除。

### 子專案專屬的 Node.js 設定 {id="subproject-specific-node-js-settings"}

您可以透過為 `rootProject` 定義 `NodeJsRootPlugin` 類別的屬性來為專案設定 Node.js 設定。
在 2.1.0 中，您可以使用新類別 `NodeJsPlugin` 為每個子專案個別設定這些項目。
以下範例展示了如何為子專案設定特定的 Node.js 版本：

```kotlin
// build.gradle.kts
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "22.0.0"
}
```

若要為整個專案使用新類別，請在 `allprojects {}` 區塊中新增相同的程式碼：

```kotlin
// build.gradle.kts
allprojects {
    project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
        project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "your Node.js version"
    }
}
```

您也可以使用 Gradle 慣例外掛程式將這些設定套用至特定的一組子專案。

## Kotlin/JS {id="kotlin-js"}

### 支援屬性中使用非識別符號字元 {id="support-for-non-identifier-characters-in-properties"}

Kotlin/JS 先前不允許使用反引號包圍包含空格的[測試方法名稱](coding-conventions.md#names-for-test-methods)。

同樣地，過去也無法存取包含 Kotlin 識別符號不允許的字元（例如連字號或空格）的 JavaScript 物件屬性：

```kotlin
external interface Headers {
    var accept: String?

    // 由於包含連字號，為無效的 Kotlin 識別符號
    var `content-length`: String?
}

val headers: Headers = TODO("value provided by a JS library")
val accept = headers.accept
// 由於屬性名稱中的連字號而導致錯誤
val length = headers.`content-length`
```

這種行為與 JavaScript 和 TypeScript 不同，後者允許使用非識別符號字元存取此類屬性。

從 Kotlin 2.1.0 開始，此功能預設啟用。
Kotlin/JS 現在允許您使用反引號 (``) 和 `@JsName` 註解來與包含非識別符號字元的 JavaScript 屬性進行互動，並在測試方法名稱中使用它們。

此外，
您可以使用 `@JsName` 和 `@JsQualifier` 註解將 Kotlin 屬性名稱對應至 JavaScript 的對應項目：

```kotlin
object Bar {
    val `property example`: String = "bar"
}

@JsQualifier("fooNamespace")
external object Foo {
    val `property example`: String
}

@JsExport
object Baz {
    val `property example`: String = "bar"
}

fun main() {
    // 在 JavaScript 中，這會編譯成 Bar.property_example_HASH
    println(Bar.`property example`)
    // 在 JavaScript 中，這會編譯成 fooNamespace["property example"]
    println(Foo.`property example`)
    // 在 JavaScript 中，這會編譯成 Baz["property example"]
    println(Baz.`property example`)
}
```

### 支援產生 ES2015 箭頭函式 {id="support-for-generating-es2015-arrow-functions"}

在 Kotlin 2.1.0 中，Kotlin/JS 引入了對產生 ES2015 箭頭函式（例如 `(a, b) => expression`）的支援，以取代匿名函式。

使用箭頭函式可以縮減專案的 bundle 大小，
尤其是在使用實驗性的 `-Xir-generate-inline-anonymous-functions` 模式時更是如此。
這也使產生的程式碼更符合現代 JavaScript 的風格。

當以 ES2015 為目標時，此功能預設啟用。
或者，您也可以透過使用 `-Xes-arrow-functions` 命令列引數來啟用它。

在[官方文件中進一步了解 ES2015 (ECMAScript 2015, ES6)](https://262.ecma-international.org/6.0/)。

## Gradle 改進 {id="gradle-improvements"}

Kotlin 2.1.0 完全相容於 Gradle 7.6.3 至 8.6。
Gradle 8.7 至 8.10 版本也受支援，僅有一個例外：
如果您使用 Kotlin Multiplatform Gradle 外掛程式，
在多平台專案中於 JVM 目標呼叫 `withJava()` 函式時可能會看到棄用警告。
我們計劃盡快修正此問題。

有關更多資訊，
請參閱 [YouTrack](https://youtrack.jetbrains.com/issue/KT-66542) 中的相關問題。

您也可以使用最高到最新發佈的 Gradle 版本，
但如果這樣做，請注意您可能會遇到棄用警告，或者某些新的 Gradle 功能可能無法正常運作。

### 最低支援的 AGP 版本提升至 7.3.1 {id="minimum-supported-agp-version-bumped-to-7-3-1"}

從 Kotlin 2.1.0 開始，最低支援的 Android Gradle 外掛程式版本為 7.3.1。

### 最低支援的 Gradle 版本提升至 7.6.3 {id="minimum-supported-gradle-version-bumped-to-7-6-3"}

從 Kotlin 2.1.0 開始，最低支援的 Gradle 版本為 7.6.3。

### 用於 Kotlin Gradle 外掛程式擴充套件的新 API {id="new-api-for-kotlin-gradle-plugin-extensions"}

Kotlin 2.1.0 引入了新的 API，使您可以更輕鬆地建立自訂外掛程式來設定 Kotlin Gradle 外掛程式。
這項變更棄用了 `KotlinTopLevelExtension` 和 `KotlinTopLevelExtensionConfig` 介面，
並為外掛程式作者引入了以下介面：

| 名稱 | 說明 |
|---|---|
| `KotlinBaseExtension` | 一種外掛程式 DSL 擴充型別，用於為整個專案設定通用的 Kotlin JVM、Android 和 Multiplatform 外掛程式選項：<list><li>`org.jetbrains.kotlin.jvm`</li><li>`org.jetbrains.kotlin.android`</li><li>`org.jetbrains.kotlin.multiplatform`</li></list> |
| `KotlinJvmExtension` | 一種外掛程式 DSL 擴充型別，用於為整個專案設定 Kotlin **JVM** 外掛程式選項。 |
| `KotlinAndroidExtension` | 一種外掛程式 DSL 擴充型別，用於為整個專案設定 Kotlin **Android** 外掛程式選項。 |

例如，如果您想同時為 JVM 和 Android 專案設定編譯器選項，請使用 `KotlinBaseExtension`：

```kotlin
configure<KotlinBaseExtension> {
    if (this is HasConfigurableKotlinCompilerOptions<*>) {
        with(compilerOptions) {
            if (this is KotlinJvmCompilerOptions) {
                jvmTarget.set(JvmTarget.JVM_17)
            }
        }
    }
}
```

這會將 JVM 和 Android 專案的 JVM 目標版本皆設定為 17。

若要專門為 JVM 專案設定編譯器選項，請使用 `KotlinJvmExtension`：

```kotlin
configure<KotlinJvmExtension> {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
    }

    target.mavenPublication {
        groupId = "com.example"
        artifactId = "example-project"
        version = "1.0-SNAPSHOT"
    }
}
```

此範例同樣將 JVM 專案的 JVM 目標版本設定為 17。
它還為專案設定了 Maven 發佈，以便將其輸出發佈至 Maven 存儲庫。

您可以完全以相同的方式使用 `KotlinAndroidExtension`。

### 從 Kotlin Gradle 外掛程式 API 隱藏編譯器符號 {id="compiler-symbols-hidden-from-the-kotlin-gradle-plugin-api"}

先前，KGP 在其執行期相依性中包含了 `org.jetbrains.kotlin:kotlin-compiler-embeddable`，
使得內部編譯器符號在建置指令碼類別路徑 (classpath) 中可被直接存取。
然而這些符號原本僅供內部使用。

從 Kotlin 2.1.0 開始，KGP 在其 JAR 檔案中打包了 `org.jetbrains.kotlin:kotlin-compiler-embeddable` 類別檔案的子集，並逐步移除它們。
這項變更旨在防止相容性問題並簡化 KGP 的維護工作。

如果建置邏輯的其他部分（例如像 `kotlinter` 這樣的外掛程式）相依於與 KGP 隨附版本不同的 `org.jetbrains.kotlin:kotlin-compiler-embeddable` 版本，
可能會導致衝突和執行期例外。

為了防止此類問題，如果 `org.jetbrains.kotlin:kotlin-compiler-embeddable` 與 KGP 同時出現在建置類別路徑中，KGP 現在會顯示警告。

作為長期解決方案，如果您是使用 `org.jetbrains.kotlin:kotlin-compiler-embeddable` 類別的外掛程式作者，我們建議在隔離的類別載入器 (classloader) 中執行它們。
例如，您可以利用帶有類別載入器或處理程序隔離的 [Gradle Workers API](https://docs.gradle.org/current/userguide/worker_api.html) 來達成此目的。

#### 使用 Gradle Workers API {id="using-the-gradle-workers-api"}

此範例展示了如何在產出 Gradle 外掛程式的專案中安全地使用 Kotlin 編譯器。
首先，在建置指令碼中新增一個 compile-only 相依性。
這使得該符號僅在編譯期可用：

```kotlin
// build.gradle.kts
dependencies {
    compileOnly("org.jetbrains.kotlin:kotlin-compiler-embeddable:%kotlinVersion%")
}
```

接著，定義一個 Gradle 工作操作 (work action) 來印出 Kotlin 編譯器版本：

```kotlin
import org.gradle.workers.WorkAction
import org.gradle.workers.WorkParameters
import org.jetbrains.kotlin.config.KotlinCompilerVersion
abstract class ActionUsingKotlinCompiler : WorkAction<WorkParameters.None> {
    override fun execute() {
        println("Kotlin compiler version: ${KotlinCompilerVersion.getVersion()}")
    }
}
```

現在建立一個任務，使用類別載入器隔離將此操作提交給 worker 執行程式：

```kotlin
import org.gradle.api.DefaultTask
import org.gradle.api.file.ConfigurableFileCollection
import org.gradle.api.tasks.Classpath
import org.gradle.api.tasks.TaskAction
import org.gradle.workers.WorkerExecutor
import javax.inject.Inject
abstract class TaskUsingKotlinCompiler: DefaultTask() {
    @get:Inject
    abstract val executor: WorkerExecutor

    @get:Classpath
    abstract val kotlinCompiler: ConfigurableFileCollection

    @TaskAction
    fun compile() {
        val workQueue = executor.classLoaderIsolation {
            classpath.from(kotlinCompiler)
        }
        workQueue.submit(ActionUsingKotlinCompiler::class.java) {}
    }
}
```

最後，在您的 Gradle 外掛程式中設定 Kotlin 編譯器類別路徑：

```kotlin
import org.gradle.api.Plugin
import org.gradle.api.Project
abstract class MyPlugin: Plugin<Project> {
    override fun apply(target: Project) {
        val myDependencyScope = target.configurations.create("myDependencyScope")
        target.dependencies.add(myDependencyScope.name, "$KOTLIN_COMPILER_EMBEDDABLE:$KOTLIN_COMPILER_VERSION")
        val myResolvableConfiguration = target.configurations.create("myResolvable") {
            extendsFrom(myDependencyScope)
        }
        target.tasks.register("myTask", TaskUsingKotlinCompiler::class.java) {
            kotlinCompiler.from(myResolvableConfiguration)
        }
    }

    companion object {
        const val KOTLIN_COMPILER_EMBEDDABLE = "org.jetbrains.kotlin:kotlin-compiler-embeddable"
        const val KOTLIN_COMPILER_VERSION = "%kotlinVersion%"
    }
}
```

## Compose 編譯器更新 {id="compose-compiler-updates"}

### 支援多個穩定性組態檔 {id="support-for-multiple-stability-configuration-files"}

Compose 編譯器能夠解讀多個穩定性組態檔，
但先前 Compose 編譯器 Gradle 外掛程式的 `stabilityConfigurationFile` 選項僅允許指定單一檔案。
在 Kotlin 2.1.0 中，此功能經過重新設計，允許你為單一模組使用多個穩定性組態檔：

* `stabilityConfigurationFile` 選項已棄用。
* 新增了一個選項 `stabilityConfigurationFiles`，其型別為 `ListProperty<RegularFile>`。

以下示範如何使用新選項將多個檔案傳遞給 Compose 編譯器：

```kotlin
// build.gradle.kt
composeCompiler {
    stabilityConfigurationFiles.addAll(
        project.layout.projectDirectory.file("configuration-file1.conf"),
        project.layout.projectDirectory.file("configuration-file2.conf"),
    )
}
```

### 可暫停的組合 (Pausable composition) {id="pausable-composition"}

可暫停的組合是一項新的實驗功能，它改變了編譯器產生可略過函式的方式。
啟用此功能後，組合過程可以在執行階段於跳過點暫停，
讓耗時較長的組合程序能夠分散至多個影格中執行。
可暫停的組合用於延遲清單和其他效能密集型組件中，以預先擷取以阻塞方式執行時可能會導致掉格的內容。

若要試用可暫停的組合，請在 Compose 編譯器的 Gradle 組態中新增以下功能旗標：

```kotlin
// build.gradle.kts
composeCompiler {
    featureFlags = setOf(
        ComposeFeatureFlag.PausableComposition
    )
}
```

> 此功能的執行階段支援是在 `androidx.compose.runtime` 的 1.8.0-alpha02 版本中新增的。
> 當與較舊的執行階段版本搭配使用時，該功能旗標不會產生任何作用。
>
{style="note"}

### open 與 overridden @Composable 函式的變更 {id="changes-to-open-and-overridden-composable-functions"}

虛擬（open、abstract 和 overridden）`@Composable` 函式不再支援可重新啟動（restartable）。
為可重新啟動群組產生的程式碼呼叫在繼承情境下[無法正常運作](https://issuetracker.google.com/329477544)，從而導致執行階段當機。

這表示虛擬函式將無法被重新啟動或略過：
每當其狀態失效時，執行階段將改為重新組合其父層 composable。
如果你的程式碼對重新組合較為敏感，可能會注意到執行階段行為的變化。

### 效能改善 {id="performance-improvements"}

Compose 編譯器過去會建立模組 IR 的完整複本，以轉換 `@Composable` 型別。
除了在複製與 Compose 無關的元素時會增加記憶體消耗之外，
此行為還會在[某些邊緣情況](https://issuetracker.google.com/365066530)下導致下游編譯器外掛程式損壞。

現在該複製操作已被移除，進而帶來可能更快的編譯速度。

## 標準程式庫 {id="standard-library"}

### 標準程式庫 API 的棄用嚴重級別變更 {id="changes-to-the-deprecation-severity-of-standard-library-apis"}

在 Kotlin 2.1.0 中，我們將多個標準程式庫 API 的棄用嚴重級別從警告提升為錯誤。
如果你的程式碼依賴這些 API，則需要進行更新以確保相容性。
最顯著的變更包括：

* **棄用受地區設定影響的 `Char` 和 `String` 大小寫轉換函式：**
  諸如 `Char.toLowerCase()`、`Char.toUpperCase()`、`String.toUpperCase()` 以及 `String.toLowerCase()` 等函式現已棄用，使用它們將會導致錯誤。
  請將它們替換為與地區設定無關的替代函式或其他大小寫轉換機制。
  如果你希望繼續使用預設的地區設定，請明確指定地區設定，將諸如 `String.toLowerCase()` 的呼叫替換為 `String.lowercase(Locale.getDefault())`。
  若要進行與地區設定無關的轉換，請將它們替換為 `String.lowercase()`，該函式預設使用固定地區設定 (invariant locale)。

* **Kotlin/Native 的凍結 (freezing) API 已棄用：**
  使用先前標記有 `@FreezingIsDeprecated` 註解的凍結相關宣告現在會導致錯誤。
  這項變更反映了從 Kotlin/Native 舊版記憶體管理器的過渡，該管理器過去需要透過凍結物件才能在執行緒之間共享它們。
  若要了解如何在新的記憶體模型中遷移凍結相關 API，請參閱 [Kotlin/Native 遷移指南](native-migration-guide.md#update-your-code)。
  如需更多資訊，請參閱[關於凍結功能棄用的公告](whatsnew1720.md#freezing)。

* **棄用 `appendln()`，改用 `appendLine()`：**
  `StringBuilder.appendln()` 和 `Appendable.appendln()` 函式現已棄用，使用它們會產生錯誤。
  請改用 `StringBuilder.appendLine()` 或 `Appendable.appendLine()` 函式作為替代。
  `appendln()` 函式之所以被棄用，是因為在 Kotlin/JVM 上，它使用的是 `line.separator` 系統屬性，而該屬性在不同作業系統上的預設值有所不同。在 Kotlin/JVM 上，此屬性在 Windows 上預設為 `\r\n` (CR LF)，在其他系統上則為 `\n` (LF)。
  另一方面，`appendLine()` 函式則一律使用 `\n` (LF) 作為行分隔符，確保跨平台行為的一致性。

如需本版本受影響 API 的完整清單，請參閱 [KT-71628](https://youtrack.jetbrains.com/issue/KT-71628) YouTrack 問題。

### 適用於 java.nio.file.Path 的穩定版檔案樹遍歷擴充 {id="stable-file-tree-traversal-extensions-for-java-nio-file-path"}

Kotlin 1.7.20 為 `java.nio.file.Path` 類別引進了實驗性的[擴充函式](extensions.md#extension-functions)，允許你遍歷檔案樹。
在 Kotlin 2.1.0 中，以下檔案樹遍歷擴充已達到[穩定 (Stable)](components-stability.md#stability-levels-explained) 狀態：

* `walk()` 會以延遲載入方式遍歷以指定路徑為根節點的檔案樹。
* `fileVisitor()` 使得單獨建立 `FileVisitor` 成為可能。
  `FileVisitor` 指定了在遍歷期間對目錄和檔案執行的操作。
* `visitFileTree(fileVisitor: FileVisitor, ...)` 會遍歷檔案樹，對遇到的每個項目叫用指定的 `FileVisitor`，且其底層使用 `java.nio.file.Files.walkFileTree()` 函式。
* `visitFileTree(..., builderAction: FileVisitorBuilder.() -> Unit)` 會使用提供的 `builderAction` 建立 `FileVisitor` 並呼叫 `visitFileTree(fileVisitor, ...)` 函式。
* `sealed interface FileVisitorBuilder` 允許你定義自訂的 `FileVisitor` 實作。
* `enum class PathWalkOption` 為 `Path.walk()` 函式提供遍歷選項。

以下範例示範如何使用這些檔案遍歷 API 來建立自訂的 `FileVisitor` 行為，讓你能夠定義造訪檔案和目錄時的具體操作。

例如，你可以明確建立一個 `FileVisitor` 並於稍後使用：

```kotlin
val cleanVisitor = fileVisitor {
    onPreVisitDirectory { directory, attributes ->
        // 占位符號：新增造訪目錄時的邏輯
        FileVisitResult.CONTINUE
    }

    onVisitFile { file, attributes ->
        // 占位符號：新增造訪檔案時的邏輯
        FileVisitResult.CONTINUE
    }
}

// 占位符號：在此新增遍歷前的一般設定邏輯
projectDirectory.visitFileTree(cleanVisitor)
```

你也可以使用 `builderAction` 建立 `FileVisitor`，並立即將其用於遍歷：

```kotlin
projectDirectory.visitFileTree {
    // 定義 builderAction：
    onPreVisitDirectory { directory, attributes ->
        // 造訪目錄時的一些邏輯
        FileVisitResult.CONTINUE
    }

    onVisitFile { file, attributes ->
        // 造訪檔案時的一些邏輯
        FileVisitResult.CONTINUE
    }
}
```

此外，你還可以使用 `walk()` 函式遍歷以指定路徑為根節點的檔案樹：

```kotlin
fun traverseFileTree() {
    val cleanVisitor = fileVisitor {
        onPreVisitDirectory { directory, _ ->
            if (directory.name == "build") {
                directory.toFile().deleteRecursively()
                FileVisitResult.SKIP_SUBTREE
            } else {
                FileVisitResult.CONTINUE
            }
        }

        // 刪除副檔名為 .class 的檔案
        onVisitFile { file, _ ->
            if (file.extension == "class") {
                file.deleteExisting()
            }
            FileVisitResult.CONTINUE
        }
    }

    // 設定根目錄與檔案
    val rootDirectory = createTempDirectory("Project")

    // 建立包含 A.kt 與 A.class 檔案的 src 目錄
    rootDirectory.resolve("src").let { srcDirectory ->
        srcDirectory.createDirectory()
        srcDirectory.resolve("A.kt").createFile()
        srcDirectory.resolve("A.class").createFile()
    }

    // 建立包含 Project.jar 檔案的 build 目錄
    rootDirectory.resolve("build").let { buildDirectory ->
        buildDirectory.createDirectory()
        buildDirectory.resolve("Project.jar").createFile()
    }

    // 使用 walk() 函式：
    val directoryStructure = rootDirectory.walk(PathWalkOption.INCLUDE_DIRECTORIES)
        .map { it.relativeTo(rootDirectory).toString() }
        .toList().sorted()
    println(directoryStructure)
    // "[, build, build/Project.jar, src, src/A.class, src/A.kt]"
  
    // 使用 cleanVisitor 遍歷檔案樹，套用 rootDirectory.visitFileTree(cleanVisitor) 清理規則
    val directoryStructureAfterClean = rootDirectory.walk(PathWalkOption.INCLUDE_DIRECTORIES)
        .map { it.relativeTo(rootDirectory).toString() }
        .toList().sorted()
    println(directoryStructureAfterClean)
    // "[, src, src/A.kt]"
}
```

## 文件更新 {id="documentation-updates"}

Kotlin 說明文件進行了一些值得注意的變更：

### 語言概念 {id="language-concepts"}

* 改進了 [Null 安全性](null-safety.md)頁面 – 了解如何在程式碼中安全地處理 `null` 值。
* 改進了[物件宣告與運算式](object-declarations.md)頁面 – 了解如何透過單一步驟定義類別並建立執行個體。
* 改進了 [When 運算式與陳述式](control-flow.md#when-expressions-and-statements)章節 – 了解 `when` 條件式及其使用方式。
* 更新了 [Kotlin 藍圖](roadmap.md)、[Kotlin 演進原則](kotlin-evolution-principles.md)以及 [Kotlin 語言特性與提案](kotlin-language-features-and-proposals.md)頁面 – 了解 Kotlin 的規劃、進行中的開發項目與指導原則。

### Compose 編譯器 {id="compose-compiler"}

* [Compose 編譯器文件](compose-compiler-migration-guide.md)現已歸入「編譯器與外掛程式」部分 – 了解 Compose 編譯器、編譯器選項以及遷移步驟。

### API 參考 {id="api-references"}

* 新增 [Kotlin Gradle 外掛程式 API 參考](https://kotlinlang.org/api/kotlin-gradle-plugin) – 探索 Kotlin Gradle 外掛程式和 Compose 編譯器 Gradle 外掛程式的 API 參考。

### 多平台開發 {id="multiplatform-development"}

* 新增[為多平台建置 Kotlin 程式庫](https://kotlinlang.org/docs/api-guidelines-build-for-multiplatform.html)頁面 – 了解如何為 Kotlin Multiplatform 設計你的 Kotlin 程式庫。
* 新增 [Kotlin Multiplatform 簡介](https://kotlinlang.org/docs/multiplatform/get-started.html)頁面 – 了解 Kotlin Multiplatform 的核心概念、相依性、程式庫等內容。
* 新增 [iOS 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-ios-integration-overview.html)章節 – 了解如何將 Kotlin Multiplatform 共享模組整合至你的 iOS 應用程式中。
* 新增 [Kotlin/Native 的定義檔](native-definition-file.md)頁面 – 了解如何建立定義檔來使用 C 和 Objective-C 程式庫。
* [WASI 入門](wasm-wasi.md) – 了解如何在各種 WebAssembly 虛擬機中使用 WASI 執行簡易的 Kotlin/Wasm 應用程式。

### 工具 {id="tooling"}

* [全新的 Dokka 遷移指南](dokka-migration.md) – 了解如何遷移至 Dokka Gradle 外掛程式 v2。

## Kotlin 2.1.0 相容性指南 {id="compatibility-guide-for-kotlin-2-1-0"}

Kotlin 2.1.0 是一個特性版本（feature release），因此可能會引入與為舊版語言編寫的程式碼不相容的變更。
請在 [Kotlin 2.1.0 相容性指南](compatibility-guide-21.md)中尋找這些變更的詳細清單。

## 安裝 Kotlin 2.1.0 {id="install-kotlin-2-1-0"}

自 IntelliJ IDEA 2023.3 和 Android Studio Iguana (2023.2.1) Canary 15 起，Kotlin 外掛程式已作為內建外掛程式隨附於 IDE 中發佈。這表示你無法再從 JetBrains Marketplace 安裝該外掛程式。

若要更新至新的 Kotlin 版本，請在你的建置指令碼中[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 2.1.0。