[//]: # (title: Kotlin 2.5.0 的新功能)

<show-structure depth="1"/>

<web-summary>閱讀 Kotlin 2.5.0 發行說明，內容涵蓋新語言特性、標準庫更新、JVM、Native、Wasm、JS、Gradle、BTA 以及 Kotlin 編譯器。</web-summary>

_[發布時間：2026 年 12 月 2 日](releases.md#release-history)_

Kotlin 2.5.0 正式發布，且 [Kotlin/Wasm 達到穩定版 (Stable)](#kotlin-wasm-is-stable)！以下是主要亮點：

* **語言**：[`only-syntax` 模式下穩定的基於名稱的解構、未使用的傳回值檢查器，以及改進的編譯期常數](#stable-language-features)。
* **標準庫**：[用於簡化 `if` 運算式常見模式的全新實驗性函式](#new-functions-for-simplifying-common-patterns-with-if-expressions)，以及[對 Unicode 字碼點 (code points) 的實驗性支援](#support-for-unicode-code-points)。
* **Kotlin/JVM**：[支援 Java 28](#kotlin-jvm)。
* **Kotlin/Native**：[Swift 匯出進入 Beta 階段並提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**：
  [多平台程式庫的全新發布格式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**：[支援 `es2020` 目標](#kotlin-js)。
* **Kotlin 編譯器**：[`klib` 編譯期間更一致的內嵌函式行為](#consistent-cross-module-function-inlining-during-klib-compilation)。

> 有關 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin 2.5.0 {id="update-to-kotlin-2-5-0"}

最新版本的 Kotlin 已包含在最新版本的
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 與 [Android Studio](https://developer.android.com/studio) 中。

若要更新至新的 Kotlin 版本，請確保你的 IDE 已更新至最新版本，並在建置指令碼中
[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 2.5.0。

## 新功能 {id=new-stable-features}
<primary-label ref="stable"/>

在先前的 Kotlin 版本中，有幾項新功能以實驗性 (Experimental) 形式引入。以下功能在 Kotlin 2.5.0 中已晉升為[穩定版 (Stable)](components-stability.md#stability-levels-explained)，因此你不再需要選擇加入 (opt-in) 即可使用：

* [Kotlin/Wasm 達到穩定版 (Stable)](#kotlin-wasm-is-stable)
* [改進的編譯期常數](properties.md#compile-time-constants)。
* [`@IntroducedAt` 註解](java-to-kotlin-interop.md#overloads-generation)，為可選參數產生基於版本的多載。
* [未使用的傳回值檢查器](unused-return-value-checker.md)，現已預設在 `check` 模式下啟用。
* `only-syntax` 模式下的[基於名稱的解構](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，現已成為預設行為。
* [全新數學常數 TAU](#new-mathematical-constant-tau)
* [全新的 `KCallable.container` 屬性](#retrieving-the-container-of-a-callable-member)
* [全新 `ES2020` 目標](#new-es2020-target)
* [用於宣告 npm 相依性的全新 DSL](#new-dsl-for-declaring-npm-dependencies)
* [適用於 Gradle 的全新 Kotlin settings 外掛程式](#new-kotlin-settings-plugin)

## 新功能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

此版本提供了以下尚未達到穩定狀態的功能。這包括處於 [Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained) 和 [Experimental](components-stability.md#stability-levels-explained) 狀態的功能：

* [Swift 匯出進入 Beta 階段並提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM 匯入現已進入 Beta 階段](#swiftpm-import-is-now-in-beta)
* [使用 Swift 匯出產生 SwiftPM 套件](#generating-swiftpm-packages-with-swift-export)
* [Companion 擴充與區塊](#companion-extensions-and-blocks)
* [完整值類別 (Full value classes)](#full-value-classes)
* [改進結構類別 (structural classes) 相等性比較的檢查](#improved-checks-for-equality-comparisons-on-structural-classes)
* [用於簡化 `if` 運算式常見模式的全新函式](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [支援 Unicode 字碼點 (code points)](#support-for-unicode-code-points)
* [支援無需 webpack 的瀏覽器應用程式](#support-for-browser-applications-without-webpack)
* [適用於 Kotlin/Wasm 瀏覽器測試的全新 DSL](#new-dsl-for-browser-testing)
* [適用於 Kotlin Multiplatform 的全新編譯配置](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [適用於 Kotlin Multiplatform 程式庫的全新發布格式](#new-publication-format-for-kotlin-multiplatform-libraries)
* [全新的 Node.js 工具鏈佈建](#new-node-js-toolchain-provisioning)
* [適用於未使用的傳回值檢查器的全新 DSL 屬性](#new-dsl-properties-for-the-unused-return-value-checker)

## 語言 {id="language"}

Kotlin 2.5.0 穩定了早期版本中引入的多個語言特性。它還引入了實驗性的 companion 擴充與區塊，以及完整值類別 (full value classes)。

### 穩定語言特性 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0–2.4.0 引入了數個作為[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 的語言特性。我們很高興地宣布，以下功能在此版本中已達到[穩定版 (Stable)](components-stability.md#stability-levels-explained)：

* [改進的編譯期常數](properties.md#compile-time-constants)。
* [`@IntroducedAt` 註解](java-to-kotlin-interop.md#overloads-generation)，為可選參數產生基於版本的多載。
* [未使用的傳回值檢查器](unused-return-value-checker.md)，現已預設在 `check` 模式下啟用。
* `only-syntax` 模式下的[基於名稱的解構](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，現已成為預設行為。

  在此模式下，目前的解構語法 `val (x, y)` 保持其基於位置的行為，而新語法 `(val x, val y)` 則執行基於名稱的解構。你可以在此影片中查看該功能的概覽：

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### Companion 擴充與區塊 {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 引入了 companion 擴充與 companion 區塊。

以前，若要宣告可透過型別名稱存取的擴充、函式與屬性，該型別必須定義一個 companion object。Companion 擴充與區塊移除了這項限制，允許你：

* 透過在頂層擴充宣告中加入 `companion` 修飾詞來宣告 companion 擴充，即使被擴充的型別並未宣告 companion object。
* 在類別或介面內的 `companion {}` 區塊中宣告函式與屬性，而無需建立物件執行個體。在支援靜態成員的平台上，編譯器會將這些宣告產生為靜態成員。因此，在 JVM 上你不需要為它們標註 `@JvmStatic`。

以下範例示範如何宣告 `UnitX` 作為 companion 擴充，以及在 companion 區塊中宣告 `Zero`：

```kotlin
// 將 UnitX 宣告為 companion 擴充
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // 在 companion 區塊中宣告 Zero
        val Zero: Vector get() = Vector(0.0, 0.0)
    }
}

fun main() {
    println(Vector.UnitX)
    // Vector(x=1.0, y=0.0)

    println(Vector.Zero)
    // Vector(x=0.0, y=0.0)
}
```

如需有關設計的更多資訊，請參閱該功能的
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)。你也可以在我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)中閱讀相關內容。

Companion 擴充與區塊屬於[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。若要選擇加入，請在你的建置檔案中加入以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        // 啟用 companion 區塊與擴充
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")

        // 僅啟用 companion 區塊
        // freeCompilerArgs.add("-Xcompanion-blocks")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <!-- 啟用 companion 區塊與擴充 -->
                    <arg>-Xcompanion-blocks-and-extensions</arg>

                    <!-- 僅啟用 companion 區塊 -->
                    <!-- <arg>-Xcompanion-blocks</arg> -->
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) 中提供回饋。

### 完整值類別 (Full value classes) {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 若要進一步了解完整值類別以及它們如何與 JVM 上的 [Project Valhalla](https://openjdk.org/projects/valhalla) 連繫，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/)。
>
{style="note"}

在 Kotlin 2.5.0 之前，[內嵌值類別 (inline value classes)](inline-classes.md) 僅允許你圍繞單一值建立自訂包裝型別。如果一個型別需要多個屬性，你必須使用一般的 class 或 data class。然而，對於這些類別，即使兩者所包含的資料完全相同，仍然可以透過其參照進行區分，即便這種區分對該型別毫無意義。這可能會限制執行階段的最佳化，並導致程式碼非必要地依賴是否保留了相同的物件參照。

Kotlin 2.5.0 引入了對完整值類別 (full value classes) 的實驗性支援。這允許你定義由屬性共同構成其值、且個別執行個體的身分識別無關緊要的型別。例如，你可以宣告一個完整值類別 `Complex` 來表示具有實部與虛部屬性的複數：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

與 data class 類似，編譯器會自動為完整值類別產生 `equals()`、`hashCode()` 與 `toString()` 函式。然而：

* 不會產生 `componentN()` 函式。相反地，你可以使用無需選擇加入的[基於名稱的解構](destructuring-declarations.md#name-based-destructuring)。
* 不會產生 `copy()` 函式。在未來的版本中，你將能夠使用 `copy vars` 作為替代。如需更多資訊，請參閱 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)。

如需有關完整值類別與 data class 之間差異的更多資訊，請參閱 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes)。

#### 抽象值類別 (Abstract value classes) {id="abstract-value-classes"}

完整值類別也可以是抽象的。與[介面](interfaces.md)不同，它們可以定義在建構每個子類別執行個體期間執行的初始化邏輯。

例如，`OrderedInterval` 值類別接受 `start` 與 `end` 作為建構函式參數。`IntInterval` 值類別則將這些值儲存在其 `start` 與 `end` 屬性中。

```kotlin
sealed value class OrderedInterval<T : Comparable<T>> protected constructor(
    start: T,
    end: T,
) {
    init {
        require(start <= end)
    }
}

value class IntInterval(
    val start: Int,
    val end: Int
) : OrderedInterval<Int>(start, end)
```

如需更多資訊，請參閱 KEEP 中關於[繼承](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance)的章節。

#### 值物件 (Value objects) {id="value-objects"}

你可以宣告不包含任何屬性的完整值類別。這些被稱為「值物件 (value objects)」，適用於表示只有一個可能值且沒有身分識別的型別，例如狀態或語彙基元 (token)。例如：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

如需更多資訊，請參閱 KEEP 中關於[值物件](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects)的章節。

#### 如何啟用 {id=how-to-enable-full-value-classes}

此功能處於[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 階段。若要選擇加入，請在你的建置檔案中加入以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xfull-value-classes")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xfull-value-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

### 改進結構類別相等性比較的檢查 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 對涉及 data class、data object、final value class 和 enum class 的相等性比較引入了額外分析，這些類別統稱為「結構類別 (structural classes)」。

編譯器會對這些類別套用嚴格的相等性檢查，根據運算元的已知型別回報始終傳回 `false`（針對 `==`）或 `true`（針對 `!=`）的比較。這些檢查有助於發現諸如將向量與點進行比較的錯誤，即使這兩個類別共用相同的屬性：

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 診斷：此比較始終為 false。
        // 正嘗試將 Vector 與 Point 進行比較。
    }
    // ...
}
```

若要啟用此功能，請在你的建置檔案中加入以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xstrict-equality-for-structural-classes")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xstrict-equality-for-structural-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

如需更多資訊，請參閱該功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)。

## 標準庫 {id="standard-library"}

在此版本中，Kotlin 標準庫新增了用於簡化 `if` 運算式的實驗性函式，同時提供了對 Unicode 字碼點的實驗性支援。

### 全新數學常數 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.math` 套件中引入了 `TAU` 常數。

`TAU` 是一個 `Double` 型別的編譯期常數，表示圓周長與其半徑之比。它等於 `2 * PI`，約為 6.28319。由於一個完整的圓是 `TAU` 弧度，你可以用它來表示圓的任何分數部分。例如，四分之一圈是 `TAU / 4` 弧度。

`TAU` 可以使某些數學運算式更易於閱讀，且你不再需要自行宣告 `2 * PI` 常數。

### 用於簡化 `if` 運算式常見模式的全新函式 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 引入了新的標準庫函式，允許你在傳回 `Boolean` 值之前檢查該值，或根據該值產生可為 null 的結果。

以前，這些模式需要帶有 `else` 分支的明確 `if` 運算式。現在你可以使用以下函式來簡化它們：

* `onTrue()`：若 `Boolean` 為 `true`，則執行指定的程式碼區塊，並傳回原始的 `Boolean` 值。
* `onFalse()`：若 `Boolean` 為 `false`，則執行指定的程式碼區塊，並傳回原始的 `Boolean` 值。
* `ifOrNull()`：若 `Boolean` 為 `true`，則執行指定的程式碼區塊並傳回其結果；若值為 `false`，則不執行該區塊並直接傳回 `null`。

這些函式屬於[實驗性 (Experimental)](components-stability.md#stability-levels-explained)，需要透過 `@OptIn(ExperimentalStdlibApi::class)` 註解或 `-opt-in=kotlin.ExperimentalStdlibApi` 編譯器選項選擇加入。

以下範例示範如何使用這些函式：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // 當 add() 傳回 true 時，使用 onTrue() 函式輸出訊息
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // 當 remove() 傳回 false 時，使用 onFalse() 函式輸出訊息
    val removed = tags.remove("native").onFalse {
        println("Tag not found")
    }
    println(removed)
    // Tag not found
    // false

    // 當 tags 中包含 "wasm" 時，使用 ifOrNull() 函式傳回訊息
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0" validate="false"}

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) 中提供回饋。

### 支援 Unicode 字碼點 (Unicode code points) {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.text.unicode` 套件中引入了 `CodePoint` 內嵌值類別及相關 API。這允許你在跨平台專案中處理 Unicode 字碼點。

在 Kotlin 中，`Char` 代表單一 UTF-16 代碼單元 (code unit)。然而，某些 Unicode 字碼點需要兩個 `Char` 值（稱為代理組，surrogate pair）。當程式將字串作為 `Char` 序列進行反覆運算時，會將代理組的每一半處理為獨立的元素。

`CodePoint` 值類別代表一個 Unicode 字碼點，並使用 `Int` 作為其底層型別來儲存其整數值。它提供對各項屬性的存取，例如表示該字碼點所需的 UTF-16 代碼單元數量、其 Unicode 類別，以及它是否為字母、數字或空白字元。

全新的 API 讓你可以計算和遍歷字碼點、轉換其大小寫，並在文字中附加、插入、取代或刪除它們。你還可以比較字碼點、執行算術運算、建立範圍，以及雙向遍歷文字。文字 API 仍繼續使用 UTF-16 代碼單元偏移量作為位置依據。

這些 API 屬於[實驗性 (Experimental)](components-stability.md#stability-levels-explained)，需要透過 `@OptIn(ExperimentalUnicodeApi::class)` 註解或 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 編譯器選項選擇加入。

如需更多資訊，請參閱該功能的
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 新增了對 Java 28 位元組碼的支援，以及用於擷取可呼叫成員宣告容器的全新 `container` 屬性。

### 擷取可呼叫成員的容器 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

先前，沒有公開的 API 可以取得宣告屬性或函式參照的類別。對於一般成員，唯一的選擇是將其轉換為內部類別，例如
`((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin`。對於在 `companion` 區塊中宣告的成員，則無法取得其容器。

Kotlin 2.5.0 在 [`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) 介面中新增了 `container` 屬性，讓你可以直接擷取任何 `KProperty` 或 `KFunction` 的宣告容器：

```kotlin
import kotlin.reflect.*

class Person(val name: String)

fun main() {
    val person = Person("John")
    inspect(person::name) // "Person's name is John"
}

fun inspect(p: KProperty0<*>) {
    val container = (p.container as? KClass<*>)?.simpleName?.let { "$it's " }
    println("${container ?: ""}${p.name} is ${p.get()}")
}
```

對於類別、介面或物件的成員，該屬性會傳回對應的 `KClass`。對於頂層宣告，它會傳回檔案類別；而對於區域函式與區域委託屬性，則傳回 `null`。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

在 Kotlin 2.5.0 中，SwiftPM 匯入現已進入 Beta 階段。此版本還為 Kotlin Multiplatform 引入了一種實驗性編譯配置，以及可大幅縮小多平台程式庫發布體積的全新發布格式。

### SwiftPM 匯入現已進入 Beta 階段 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[將 SwiftPM 相依性新增至 Kotlin Multiplatform 專案](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)的機制現已進入 Beta 階段。它允許整合常見的 iOS 原生 SDK（如 Firebase 或 Google Maps），並發布相依於 Swift 套件的 KMP 程式庫。

接下來是穩定化與處理使用者回饋階段，請向 [YouTrack](https://kotl.in/issue) 回報發現的問題，或在[專屬 Slack 頻道](https://kotlinlang.slack.com/archives/C09TW68099C)中尋求協助。

### 適用於 Kotlin Multiplatform 的全新實驗性編譯配置 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 為 Kotlin Multiplatform (KMP) 引入了一種實驗性編譯配置，使編譯器處理通用原始碼集 (common source sets) 的方式與 IDE 更具一致性。此項變更可防止通用程式碼意外解析為平台特定宣告，提升了多載解析與型別推論的一致性，並使我們能夠為通用原始碼集實作增量編譯。若要進一步了解 KMP 獨立編譯以及如何試用，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)。

### 適用於 Kotlin Multiplatform 程式庫的全新發布格式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 為 Kotlin Multiplatform 程式庫引入了一種全新的發布格式，可大幅縮小已發布程式庫的體積。新格式將平台成品（JVM 與 Android 除外）作為單一 `.kar` 封存檔發布，該封存檔本質上是經過 XZ 額外壓縮的 ZIP 封存檔。

這項變更解決了 Maven Central 最近引入的[發布大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)問題。使用新格式後，新增目標不再會產生大量新檔案，因此發布體積不會顯著增加。在某些情況下，整體的發布體積甚至小於以往單一目標的體積。例如，對於 [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 程式庫，整個多模組專案發布的成品組從 7,539 個檔案、91 MB 減少到 1,036 個檔案、23 MB。

若要為特定模組啟用新格式，請在該模組的建置指令碼中進行設定：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

或者，若要在專案的所有模組中啟用它，請將以下屬性新增至 `gradle.properties` 檔案：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

雖然以新格式發布仍處於[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 階段，但所有專案皆已支援取用此類成品。此變更僅與程式庫作者相關，不影響應用程式開發人員。

請在 [YouTrack](https://kotl.in/issue) 中分享你的回饋並回報任何問題。

### 通用程式碼針對 JVM 目標的增量編譯 {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 在相同模組內為以 JVM 為目標的通用程式碼引入了實驗性增量編譯。

先前，當你在具有 JVM 或 Android 目標的多平台模組中變更通用程式碼時，Gradle 會以非增量方式重新編譯整個模組。這是必要的，因為在增量編譯期間，`commonMain` 可能會錯誤地看到來自平台原始碼集（如 `jvmMain`）的宣告，導致增量建置產生的結果可能與全新建置 (clean build) 不同。

現在，編譯器會追蹤每個宣告來自哪個原始碼集。當你變更通用程式碼時，僅會重新編譯受影響的檔案，且通用程式碼仍然無法存取平台特定宣告。因此，增量建置在保持高速的同時，行為也與全新建置完全一致。

若要試用此功能，請將以下屬性新增至 `gradle.properties` 檔案：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

對於 JVM 和 Android 目標，此功能可對通用程式碼發生變更的模組中受影響的檔案啟用增量重新編譯。如果該變更也影響了相依模組，[全新的實驗性編譯配置](#new-experimental-compilation-scheme-for-kotlin-multiplatform)將確保增量重新編譯的正確性。

我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 中提供回饋。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 新增了對 Xcode 27 的支援，並透過全新 Gradle DSL 和 SwiftPM 套件產生將 Swift 匯出推向 Beta 階段。

### 支援 Xcode 27 與原生目標支援的變更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

從 Kotlin 2.5.0 開始，Kotlin/Native 編譯器支援 Xcode 27.0（Xcode 的最新穩定主要版本）。

你現在可以更新你的 Xcode 並取得最新 API，以繼續在 Apple 作業系統上開發你的 Kotlin 專案。

因此，`watchosArm32` Kotlin/Native 目標的棄用級別已提升為錯誤 (error)，因為 Apple 在最新的 Xcode 版本中不再支援 32 位元 watchOS 目標。

此版本還延續了對基於舊 Intel 晶片的 Apple 目標（`macosX64`、`tvosX64` 和 `watchosX64`）的棄用週期。現在，編譯器在處理這些目標時會發出錯誤。

如需更多資訊，請參閱 [Kotlin/Native 目標支援](native-target-support.md)。

### Swift 匯出進入 Beta 階段並提供全新 Gradle DSL {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，Swift 匯出晉升為 [Beta](components-stability.md#stability-levels-explained)，並獲得了更符合人體工程學的 Gradle DSL。新的 DSL 減少了重複並提高了設定的重複使用率，使將 Kotlin 程式碼暴露給 Swift 變得更加容易。

主要變更如下：

| 功能 | 變更前 | 變更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| 入口點 | `swiftExport {}` | `export { swift {} }` |
| 折疊規則屬性 | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 匯出已宣告的相依性 | `export(project(":subproject")) {}` | 自動匯出；不再需要明確的 `export()` |
| 覆寫相依性設定 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 編譯器引數 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 已移除 |

以下是使用全新 Swift 匯出 DSL 的完整組建組態：

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 將 ":subproject" 作為 ":shared" 的相依項匯出時
    // 使用此設定
    export {
        swift {
            // 設定根模組名稱
            moduleName = "Subproject"

            // 設定折疊規則
            // 從產生的 Swift 程式碼中移除套件前綴
            rootPackage = "com.subproject.library"
        }
    }
}

// shared/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        swift {
            // 設定根模組名稱
            moduleName = "Shared"

            // 設定折疊規則
            // 從產生的 Swift 程式碼中移除套件前綴
            rootPackage = "com.example.sandbox"

            // 為此模組啟用 Xcode 整合
            xcodeIntegration {
                // 設定外部模組匯出
                configure(libs.utils) {
                    // 選填：覆寫匯出的模組名稱
                    moduleName = "Utils"
                    // 選填：覆寫匯出相依項的折疊規則
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // 這些相依性會自動
                // 包含在 Swift 匯出中
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="完整 DSL 範例"}

此外，Swift 匯出設定現在支援發布：如果程式庫作者提供了選項覆寫，Gradle 會在 Swift 匯出期間自動取用並套用它們。

如果你遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 中回報，或[申請邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 頻道。

### 使用 Swift 匯出產生 SwiftPM 套件 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，你可以設定 Swift 匯出以產生獨立的 Swift 套件，供原生 Apple 應用程式（iOS、macOS 等）取用，作為直接整合的替代方案。請注意，你目前還不能在**匯入** Swift 套件的專案中使用此機制。對匯入 Swift 套件之專案的支援計畫於 Kotlin 2.5.20 中推出。如需更多資訊，請參閱 [KT-90005](https://youtrack.jetbrains.com/issue/KT-90005)。

若要啟用 Swift 套件產生，請在建置指令碼中使用 `export.swift.swiftPackageIntegration` DSL。詳細資訊請參閱 [Swift 匯出文件](native-swift-export.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

從 Kotlin 2.5.0 開始，Kotlin/Wasm 達到穩定版 (Stable)。此版本還縮小了掛起 Lambda (suspend lambdas) 的二進位檔案大小，支援瀏覽器應用程式的無 webpack 模式，並將全新的瀏覽器測試 DSL 延伸到了 `wasmJs` 目標。

### Kotlin/Wasm 達到穩定版 (Stable) {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

從 Kotlin 2.5.0 開始，Kotlin/Wasm 達到[穩定版 (Stable)](components-stability.md#stability-levels-explained)，可供生產環境使用。

相較於 Beta 階段，穩定版的 Kotlin/Wasm 縮小了產生的二進位檔案大小，使 Kotlin/Wasm 應用程式載入更快。它還使 Kotlin/Wasm 的語意與其他 Kotlin 目標保持一致，從而確保相同的程式碼無論在哪裡執行都能表現出一致的行為。

穩定版的 Kotlin/Wasm API 遵循 [Kotlin 相容性規則](kotlin-evolution-principles.md#incompatible-changes)。如果需要進行破壞性變更 (breaking changes)，我們將提供平滑的移轉路徑，為你留出更新程式碼的時間。本次穩定化不涵蓋[與 JavaScript 的互通性](wasm-js-interop.md)、[WebAssembly 元件模型支援](wasm-overview.md#webassembly-component-model)，以及用於一般 WebAssembly 互通性的 [`@WasmImport` 與 `@WasmExport` 註解](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)。它們仍在演進中，可能會在未來版本中變更。

若要開始使用，你可以[使用 Compose Multiplatform 建置 Web 應用程式](wasm-get-started.md)，或[使用 WASI 執行 Kotlin/Wasm 應用程式](wasm-wasi.md)。歡迎在 [#webassembly Slack 頻道](https://kotlinlang.slack.com/archives/CDFP59223)中分享你的回饋，或在 [YouTrack](https://kotl.in/issue) 中回報問題。

### 縮小掛起 Lambda 的二進位檔案大小 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 將 [Lambda 類別共用](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces) 機制延伸到了掛起 Lambda (suspend lambdas)。編譯器不再為每個掛起 Lambda 產生單獨的類別，而是對具有相同簽章的 Lambda 重複使用共用類別。這種方法平均可使部署的 Kotlin/Wasm 應用程式的二進位檔案大小縮小 3%–4%。

由於此變更引入了更多的動態呼叫，可能會影響執行階段效能。如果你遇到任何問題，請在我們的[問題追蹤器](https://youtrack.jetbrains.com/issue/KT-87125)中回報。

### 支援無需 webpack 的瀏覽器應用程式 {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

先前，Kotlin/Wasm 的 `browser {}` 環境使用 webpack 打包應用程式以進行分發，並使用開發伺服器來執行它。Webpack 主要用於打包 npm 相依性，但 Kotlin/Wasm 應用程式通常只有少數此類相依性。你可能也更傾向於使用其他打包工具或自訂設定。

Kotlin 2.5.0 引入了一種基於 ES 模組與 [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) 的替代模式。分發任務會將編譯後的檔案與 npm 相依性複製到專用目錄中，並產生 import map。你可以按原樣部署結果，也可以使用任何打包工具進一步處理。若要啟用此模式，請在你的建置檔案中加入以下內容：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
import org.jetbrains.kotlin.gradle.dsl.KotlinBrowserBundler

kotlin {
    @OptIn(ExperimentalWasmDsl::class)
    wasmJs {
        browser(bundler = KotlinBrowserBundler.NONE)
    }
}
```

基於 webpack 的設定仍為預設值，現有建置不受影響。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) 中提供回饋。

### 適用於瀏覽器測試的全新 DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 引入了[適用於 Kotlin/JS 瀏覽器測試的實驗性 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)，以取代已棄用的 Karma 測試執行器。Kotlin 2.5.0 為 `wasmJs` 目標啟用了相同的 DSL。

先前，你只能使用 Karma 在瀏覽器中執行 Kotlin/Wasm 測試。使用全新的 DSL，Kotlin Gradle 外掛程式採用 [Playwright](https://playwright.dev/) 作為瀏覽器驅動程式與分發管理器，支援 Chromium、Firefox 和 WebKit (Safari) 瀏覽器引擎。你無需手動安裝瀏覽器。

若要試用全新的瀏覽器測試 DSL，請在 `wasmJs {}` 與 `js {}` 目標的 `browser {}` 區塊內新增 `test {}` 區塊，並使用 `@OptIn(ExperimentalJsTestDsl::class)` 註解選擇加入：

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 設定所有瀏覽器執行器的逾時時間
                timeout = 30.seconds

                // 僅在 CI 中以無外顯介面 (headless) 模式執行瀏覽器
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                // 啟用瀏覽器執行器
                chromium()
                firefox()
                webkit()
            }
        }
    }
}
```

你不能在同一個目標中同時使用全新的 `test {}` 區塊與 `testTask { useKarma { } }` 區塊。若要移轉，請移除 Karma 設定並改為啟用相應的瀏覽器執行器。如需更多資訊，請參閱[在瀏覽器中執行 Kotlin/Wasm 程式碼測試](wasm-run-tests.md)。

全新的瀏覽器測試 DSL 正在積極開發中。我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) 中提供回饋。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 新增了 `es2020` 編譯目標、用於宣告 npm 相依性的全新 DSL、Node.js 工具鏈改進，以及全新的 TypeScript 產生結構。

### 全新 ES2020 目標 {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 在 Kotlin/JS 編譯器與 Gradle 外掛程式中新增了 `es2020` 目標。先前僅提供 `es5` 與 `es2015` 目標，且以 ES2015 為目標時，必須單獨啟用對較新 JavaScript 特性（如 `BigInt`）的支援。透過將目標設定為 ES2020，你可以直接使用 ECMAScript 2020 為止所有受支援的 JavaScript 特性（包括 `BigInt`），而無需額外設定。

若要啟用新目標，請在 `compilerOptions {}` 區塊中將 `target` 設定為 `es2020`：

```kotlin
kotlin {
    js {
        compilerOptions {
            target.set("es2020")
        }
    }
}
```

### 用於宣告 npm 相依性的全新 DSL {id="new-dsl-for-declaring-npm-dependencies"}
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了專用的 DSL 來直接宣告 npm 相依性，並可選擇延遲載入指定版本與本機套件。

除了改進的使用者體驗外，全新的 DSL 還消除了外掛程式對已棄用之內部 Gradle API 的依賴，改進了設定迴避 (configuration avoidance)，並為 Kotlin/JS 和 Kotlin/Wasm 專案支援 [Gradle 隔離專案 (isolated projects)](https://docs.gradle.org/current/userguide/isolated_projects.html) 奠定了基礎。

先前，你會將 `npm()` 函式建立的相依性與 Maven 相依性一起傳遞給 Gradle 組態，例如 `implementation(npm("cowsay", "^1.0.0"))`。Gradle 組態是為發布到 Maven 儲存庫的相依性設計的，因此 Gradle 並不知道如何處理 npm 套件。過去支援它們需要依賴內部 Gradle API，且組態型別毫無作用：`implementation`、`api`、`compileOnly` 和 `runtimeOnly` 的行為完全相同。使用全新的 DSL，npm 相依性的解析不再依賴 Gradle 組態。

新 DSL 允許你在原始碼集的 `dependencies {}` 區塊中直接宣告 npm 相依性。呼叫的函式決定了相依性最終進入所產生的 `package.json` 檔案的哪一個欄位：

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                // 進入 package.json 的 dependencies
                npm("lodash", "^4.17.21")
                // 進入 package.json 的 devDependencies
                npmDev("webpack-bundle-analyzer", "^4.10.2")
            }
        }
    }
}
```

現在將 npm 相依性新增至 Gradle 組態會觸發棄用警告，且 IDE 會提供快速修正為你移除組態包裝函式。其他 `package.json` 欄位對應的函式也為了保持一致性而進行了重新命名：

| 已棄用函式 | 新函式 | 說明 |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | 不支援基於檔案的相依性。 |

新函式還接受 `Provider<String>` 型別的版本，以及用於本機套件的 `File` 和 `Provider<Directory>` 位置，因此外掛程式作者和建置指令碼可以延遲解析它們：

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                npm("my-design-system", file("local-packages/my-design-system"))
                npmDev("webpack-bundle-analyzer", providers.gradleProperty("bundleAnalyzerVersion"))
            }
        }
    }
}
```

編譯現在會從其使用的所有原始碼集（例如 `commonMain`、`webMain` 和 `jsMain`）收集 npm 宣告。由於 `package.json` 欄位中每個套件只能列出一次，外掛程式會按以下方式合併重複的宣告：

* 相同的宣告會被去重。
* 同一套件的不同版本範圍會組合成 npm 交集範圍，例如 `"^1.0.0 >=1.1.0"`。
* 像 `file:`、`git:` 或 tarball URL 這類位置指定符無法合併，因此外掛程式會在單一診斷中回報它們，列出每個衝突及其所屬的原始碼集。

如需更多資訊，請參閱 [npm 相依性](js-project-setup.md#npm-dependencies)。

### 全新預設 Node.js 版本 {id="new-default-node-js-version"}
<secondary-label ref="js"/>

對於 Kotlin/JS 專案，Kotlin Gradle 外掛程式會自動在主機上下載並安裝 Node.js 環境。在此之前，它預設使用 Node.js 24.16.0。該版本包含了受[憑證安全性事件](https://emudhra.com/en/post/certificate-security-incident)影響的 eMudhra 根憑證，導致建置作業最終信任了受損憑證。

從 Kotlin 2.5.0 開始，外掛程式預設使用 Node.js 24.22.1，該版本不再包含受影響的憑證。無需額外變更：更新至 Kotlin 2.5.0 後，你的專案將自動採用新的預設值。

如果你需要其他 Node.js 版本，仍然可以為子專案或整個專案[明確設定](js-project-setup.md#change-node-js-version)。

### 全新的 Node.js 工具鏈佈建 {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了 Node.js 工具鏈，這是 Kotlin Gradle 外掛程式下載和安裝 Node.js 的一種全新方式，模仿了 [Gradle 的 JVM 工具鏈](https://docs.gradle.org/current/userguide/toolchains.html)。該工具鏈在整個建置共用的建置服務中執行，具有以下特點：

* 直接透過 HTTPS 從 Node.js 官方網站下載發行版，無需透過 Gradle 組態或 Ivy 儲存庫。
* 將發行版安裝至機器層級的 `~/.kotlin/toolchains/nodejs` 目錄，因此每個版本和平台只需下載一次，即可由機器上的所有建置重複使用（即使它們平行執行）。
* 僅在任務確實需要 Node.js 可執行檔時，才會按需設定安裝。

此前，外掛程式透過根專案設定 Node.js：子專案在設定階段使用它，且發行版是透過外掛程式即時新增和移除的臨時 Ivy 儲存庫作為相依性進行解析的。這種設計破壞了隔離專案原則，並與集中式儲存庫宣告發生衝突。

#### 啟用 Node.js 工具鏈 {id="enable-the-node-js-toolchain"}

Node.js 工具鏈處於[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 階段。若要試用，請在你的 `gradle.properties` 檔案中選擇加入並設定工具鏈模式：

```properties
# 下載並快取 Node.js 發行版
kotlin.js.nodeJsToolchainMode=download
```

或者，也可以在 `settings.gradle.kts` 檔案中使用 `org.jetbrains.kotlin.ecosystem` settings 外掛程式，在專案建置層級進行啟用與設定。例如，若要從自訂鏡像下載 Node.js：

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}

kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

若要使用主機上已安裝的 Node.js 執行個體（例如在離線建置環境中），請選擇預安裝服務。如果你未設定明確路徑，外掛程式會使用 `PATH` 中的 `node`：

```kotlin
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

相同的組態也可以透過 `gradle.properties` 設定：

```properties
kotlin.js.nodeJsToolchainMode=preinstalled
kotlin.js.nodeJsToolchainPreinstalledExecutable=/usr/local/bin/node
kotlin.js.nodeJsToolchainInstallationDir=/path/to/installations
kotlin.js.nodeJsToolchainDownloadBaseUrl=https://my.mirror.example.com/nodejs/dist
```

組態僅在專案建置層級可用，因此子專案不能宣告衝突的工具鏈選項。如果你之前手動宣告 Ivy 儲存庫並使用 `repositoriesMode = PREFER_SETTINGS` 作為變通方案，現在可以將其移除。

現有專案仍保留先前的機制。`NodeJsEnvSpec` 設定（如 `version` 和 `download = false`）將繼續適用於 Kotlin/JS 和 Kotlin/Wasm 目標。

#### 選取 Node.js 版本 {id="select-a-node-js-version"}

Kotlin 2.5.0 新增了 `kotlin.defaultNodeJsVersion` Gradle 屬性，可變更全新工具鏈與先前根專案機制的預設 Node.js 版本：

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

工具鏈目前會忽略 `NodeJsEnvSpec.version` 設定（先前的機制仍支援該設定）。如果你需要更多控制權，可以實作自己的 `NodeJsToolchainService`。在未來的版本中，我們計劃允許針對每個操作選取 Node.js 版本，例如一個版本用於解析 npm 相依性，另一個版本用於執行測試。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) 中提供回饋。

### 實作掛起函式介面的全新診斷 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

在 Kotlin/JS 中，類別可以實作掛起函式介面：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

此類程式碼可以編譯成功，但在 JavaScript 中並未獲得完全支援。如果你將該執行個體向上轉型為掛起函式介面，JavaScript 會將該值視為普通函式，並在執行時期呼叫時拋出 `TypeError`：

```kotlin
suspend fun execute(task: suspend () -> Unit) {
    // 拋出 TypeError: task is not a function
    task()
}

suspend fun main() {
    // 將 BackgroundTask 向上轉型為 suspend () -> Unit
    execute(BackgroundTask())
}
```

為了在編譯期暴露此限制，Kotlin 2.5.0 引入了一項診斷功能，針對實作掛起函式介面的每個 Kotlin/JS 類別回報警告。

然而，直接叫用該執行個體而不將其轉換為掛起函式介面是合法的，並且能如預期運作：

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正常運作
    task()         // 正常運作
}
```

由於編譯器會針對所有類似情況回報診斷訊息，如果你確定你的使用案例不涉及轉型，可以隱藏該警告：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

否則，請改用具有一般方法的普通類別或掛起 Lambda。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) 中提供回饋。

### 全新 TypeScript 產生架構 {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

在 Kotlin 2.5.0 中，我們重新調整了 TypeScript 的產生機制。現在它使用獨立的 Analysis API，而不是直接從 JS IR 編譯器產生宣告。這項變更實現了兩項新功能：

* [將 Kotlin 型別別名匯出至 TypeScript](#export-kotlin-type-aliases-to-typescript)
* [將 KDoc 註解匯出至 TypeScript 宣告檔案](#export-of-kdoc-comments-to-typescript-declaration-files)

全新 TypeScript 架構預設為啟用。如果遇到任何問題，可以在 `gradle.properties` 檔案中加入以下內容將其停用：

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

如果停用全新的 TypeScript 產生架構，KDoc 與型別別名的匯出功能將無法使用。

#### 將 Kotlin 型別別名匯出至 TypeScript {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

現在只要[型別別名](type-aliases.md)所指向的型別是可匯出的，你就可以為其標記 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 註解。編譯器會產生相符的 TypeScript 型別別名，因此你可以在 Kotlin 和 TypeScript 中使用相同的簡短名稱，而無需重複冗長的底層型別：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

產生的宣告檔案將保留 `Catalog` 名稱：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

如需更多資訊，請參閱 [`@JsExport` 註解](js-to-kotlin-interop.md#jsexport-annotation)。

#### 將 KDoc 註解匯出至 TypeScript 宣告檔案 {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了一個選項，可將 [KDoc](kotlin-doc.md) 註解從匯出的 Kotlin 宣告複製到產生的 `.d.ts` 宣告檔案中。

先前，所有文件註解在產生宣告檔案時都會遺失，因此匯出的 API 在 TypeScript 中沒有任何說明。啟用新選項後，TypeScript 程式庫使用者在 IDE 中將看到與 Kotlin 使用者相同的描述、參數說明和範例。

若要選擇加入，請在 `build.gradle.kts` 檔案中新增 `-Xexport-kdoc` 編譯器選項：

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xexport-kdoc")
                }
            }
        }
    }
}
```

例如，考慮以下具有文件的 Kotlin 宣告：

```kotlin
// Kotlin
/**
* 計算給定產品的總價格。
*
* @param products 要加總的產品。
* @return 以分為單位的總價格。
*/
@JsExport
fun totalPrice(products: Array<Product>): Int = products.sumOf { it.price }
```

產生 `.d.ts` 宣告檔案時，文件現在將被保留：

```typescript
// TypeScript
/**
* 計算給定產品的總價格。
*
* @param products 要加總的產品。
* @return 以分為單位的總價格。
*/
declare function totalPrice(products: Array<Product>): number;
```

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) 中提供回饋。

### 支援轉換為絕對非 null 型別 (definitely non-nullable types) {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 現已在 Kotlin/JS 中支援轉換為[絕對非 null 型別](generics.md#definitely-non-nullable-types)（例如 `T & Any`），使該行為與 Kotlin/JVM 和 Kotlin/Native 保持一致。

先前，當你將 `null` 轉換為任何不可為 null 的型別時，Kotlin/JS 會拋出 `ClassCastException`，因此通用程式碼在 JS 上的行為可能會有所不同。現在，轉換 `null` 值失敗時將拋出 `NullPointerException`：

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // 拋出 NullPointerException
    castToNonNull<String?>(null)
}
```

新行為預設啟用。這是一項破壞性變更，因此請更新所有針對此類轉換擷取 `ClassCastException` 的程式碼。

### 將型別匯出為 TypeScript `unknown` {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 允許編譯器在 `.d.ts` 宣告檔案中針對 `dynamic`、`Any` 和隱式匯出的型別產生 TypeScript 的 [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型別，以提高型別安全性。

先前，此類宣告在 TypeScript 端顯示為 `any`，這會停用型別檢查並掩蓋不安全的使用方式。使用 `unknown` 型別後，TypeScript 要求使用者在使用前縮小型別範圍，從而使錯誤在編譯期而非執行階段暴露。

若要選擇加入，請在 `build.gradle.kts` 檔案中新增 `-Xdts-use-unknown-instead-of-any` 編譯器選項：

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xdts-use-unknown-instead-of-any")
                }
            }
        }
    }
}
```

例如，考慮以下標註有 `@JsExport` 的 Kotlin 宣告：

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

它現在會產生以下 TypeScript 宣告：

```typescript
// TypeScript
declare function parseConfig(raw: unknown): unknown;
```

由於這項變更會影響產生的宣告，程式庫使用者可能需要新增明確的型別檢查。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) 中提供回饋。

### 整數除以零檢查 {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了針對整數除以零的全新檢查，該運算現在會拋出 `ArithmeticException` 錯誤。這使得行為與 Kotlin/JVM 和 Kotlin/Native 編譯器處理此類情況的方式保持一致。

先前，Kotlin/JS 在除以零時會靜默傳回 `0`，因為 JavaScript 將 `1 / 0` 求值為 `Infinity`，而編譯器使用位元運算截斷了結果。這導致通用程式碼在 JS 上可能產生不同的結果，且錯誤無法顯現。

這項全新檢查處於[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 階段。若要選擇加入，請在 `build.gradle.kts` 檔案中新增 `-Xinteger-division-check` 編譯器選項：

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xinteger-division-check")
                }
            }
        }
    }
}
```

此檢查會為每個整數除法新增一次比較，因此會帶來輕微的執行階段額外開銷。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) 中提供回饋。

## Gradle {id="gradle"}

Kotlin 2.5.0 完全相容於 Gradle 8.14 至 9.8.1。你也可以使用最高至最新版本的 Gradle。但請注意，這樣做可能會導致棄用警告，且某些新的 Gradle 功能可能無法正常運作。

### 最低支援的 AGP 版本提升至 8.8.2 {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

從 Kotlin 2.5.0 開始，最低支援的 Android Gradle 外掛程式版本為 8.8.2。

### 全新 Kotlin settings 外掛程式 {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了適用於 Gradle 的全新 Kotlin settings 外掛程式。該外掛程式簡化了在父 Gradle 專案與子專案之間設定共用設定的操作。

初始版本僅支援實驗性的 [NodeJS 工具鏈服務](#new-node-js-toolchain-provisioning)。未來的 Kotlin 版本將新增對更多功能的支援。

若要使用 Kotlin settings 外掛程式，請將以下內容新增至你的 `settings.gradle(.kts)` 檔案：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id('org.jetbrains.kotlin.ecosystem') version '2.5.0'
}
```

</tab>
</tabs>

### 適用於未使用的傳回值檢查器的全新 DSL 屬性 {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了 `returnValueCheckerMode` 與 `returnValueCheckerModeForTests` Gradle DSL 屬性，用於設定[未使用的傳回值檢查器](unused-return-value-checker.md)。

`returnValueCheckerMode` 屬性控制檢查器在主要原始碼集中使用的模式。你可以使用 `returnValueCheckerModeForTests` 單獨為非主要原始碼集設定檢查器。例如，在大型專案中引入該檢查器時，你可以針對測試停用它。

如果你未設定 `returnValueCheckerModeForTests` 屬性，它將採用 `returnValueCheckerMode` 屬性的值。

若要變更檢查器使用的模式，請在 `build.gradle.kts` 檔案中加入以下內容：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 主要原始碼集使用 full 模式
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // 非主要原始碼集停用檢查器
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## 建置工具 API (Build Tools API) {id="build-tools-api"}

在 Kotlin 2.5.0 中，Kotlin Gradle 外掛程式預設針對 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元資料目標使用建置工具 API (BTA)。BTA 還會在整個建置工作階段期間保留編譯器快取。

### Kotlin/JS、Kotlin/Wasm、Kotlin 元資料預設啟用 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

在 Kotlin 2.4.20 中，BTA [開始支援 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元資料](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)。

在 Kotlin 2.5.0 中，Kotlin Gradle 外掛程式中的 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元資料目標現在預設使用 BTA。

如果此項變更帶來任何問題，你可以使用以下 Gradle 屬性停用個別目標：

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### 編譯器快取在整個建置工作階段期間保留 {id="compiler-caches-persist-for-the-entire-build-session"}

從 Kotlin 2.5.0 開始，BTA（以及 Kotlin Gradle 外掛程式）會在整個建置工作階段期間保留編譯器快取。先前，它會在工作階段內的每次建置操作後將其清除。

這項變更可以加快編譯速度，但會在建置工作階段期間略微增加記憶體消耗。在我們針對 Ktor 專案進行的效能基準測試中，此變更使編譯速度加快了 5–10%：平均耗時 20 秒，相較之下先前為 22 秒。此效能基準測試執行了除 Kotlin/Native 任務之外的所有 `compile*` 任務，因為 Kotlin/Native 不使用 Kotlin 常駐程式 (daemon)。

如果你的專案因此面臨記憶體壓力，請[增加 Kotlin 常駐程式的堆積大小](kotlin-daemon.md#memory-management)。

如果你遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 中回報。

## Kotlin 編譯器 {id="kotlin-compiler"}

Kotlin 2.5.0 進一步改進了 `klib` 編譯期間的函式內嵌，並提升了型別推論效能。

### klib 編譯期間一致的跨模組函式內嵌 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0 在 `klib` 編譯期間啟用了[跨 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 一致的模組內函式內嵌](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)。不同 Kotlin 平台之間一致的函式內嵌使得維持相容性保證變得更加容易。

Kotlin 2.4.0 還引入了在 `klib` 編譯期間對**跨模組**內嵌的支援，確保專案中的所有內嵌函式都能一致地進行內嵌。Kotlin 2.5.0 預設啟用跨模組內嵌。

如果遇到此功能的非預期問題，你可以使用以下命令列編譯器選項將其停用：

```bash
-Xklib-ir-inliner=disabled
```

請在 [YouTrack](https://kotl.in/issue) 中分享你的回饋並回報任何問題。

### 適用於 Gradle 與 Maven 專案的編譯器參照索引 {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

從 Kotlin 2.5.0 開始，Kotlin Gradle 與 Maven 外掛程式預設產生編譯器參照索引 (Compiler Reference Index, CRI)。該索引可讓 IntelliJ IDEA 在較大的儲存庫中的搜尋功能更有效率，從而縮短最慢搜尋的持續時間。

先前，為了尋找宣告的用法，IntelliJ IDEA 會分析專案中包含該宣告名稱的每個檔案。搜尋還包含參照了具有相同名稱之無關宣告的檔案。現在，Kotlin 編譯器會在建置期間記錄哪些檔案參照了哪些宣告，並將此資料儲存為 CRI。IntelliJ IDEA 使用該索引將不可能包含用法的檔案從搜尋中排除。這不會影響搜尋結果，但可以大幅提升搜尋速度。根據我們的效能基準測試，搜尋時間最多可減少 78.7%（取決於專案大小）。

Kotlin 僅支援在 Kotlin/JVM 編譯中產生 CRI。除 CI 上執行的建置外，此功能預設啟用。因此在多平台專案中，CRI 涵蓋範圍僅限於 JVM 目標。在 Maven 專案中，產生 CRI 還需要[增量編譯](maven-kotlin-compiler.md#enable-incremental-compilation)。

若要明確啟用或停用 CRI 產生，請將 `kotlin.compiler.generateCompilerRefIndex` Gradle 屬性設定為 `true` 或 `false`。

### 提升型別推論效能 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0 透過減少型別推論期間產生的約束數量來提升編譯器效能。先前，複雜的泛型程式碼可能會產生過多的約束，導致編譯或 IDE 分析掛起。這項變更可能會影響某些邊緣情況下的型別推論，特別是涉及建構器推論 (builder inference) 或具有特殊界限的複雜平台型別的情況。因此，編譯器可能會推斷出不同的型別、選取不同的多載，或回報不同的診斷資訊。這些差異皆屬於本次改進的預期結果。

此功能預設為啟用。若要還原先前的型別推論行為，請使用 `-XXLanguage:-EliminateSecondKindIncorporation` 編譯器選項。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) 中提供回饋。

## Kotlin 編譯器外掛程式 {id="kotlin-compiler-plugins"}

Kotlin 2.5.0 改進了 Lombok 編譯器外掛程式對 Kotlin 類別的支援，並在 kapt 外掛程式中引入了一種實驗性的直接 Java 虛設常式 (stub) 產生架構。

### Lombok：改進對 Kotlin 類別的支援 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0 擴展了 Lombok 編譯器外掛程式對 Kotlin 類別的支援，使該外掛程式更接近 [Beta](components-stability.md#stability-levels-explained) 穩定狀態：

* **單一 Kotlin 類別上的多個註解**：現在可以在同一個 Kotlin 類別上組合多個 Lombok 註解。如果多個註解都在 companion object 中產生宣告，外掛程式會將它們合併為單一 companion object。
* **在 Kotlin 類別上強制執行存取層級**：`AccessLevel.PROTECTED`（例如在 `@Log` 或 `@NoArgsConstructor` 上）現在會對應到 Kotlin 的 `protected` 可見性，確保產生的宣告僅在標註的類別及其子類別中可存取。由於 Kotlin 沒有套件私有 (package-private) 可見性，現在使用 `AccessLevel.MODULE` 或 `AccessLevel.PACKAGE` 會回報編譯器錯誤。
* **與 Java 相容的 `@EqualsAndHashCode` 語意**：
  * **使用 `canEqual()` 的對稱階層相等性**：對於 open、abstract 和 sealed 類別，以及超型別不是 Any 的類別，外掛程式會在產生 `equals()` 和 `hashCode()` 的同時產生 `canEqual()` 函式，使子類別之間的相等性檢查保持對稱。
  * **獨立的 null 雜湊**：產生的 `hashCode()` 函式會為 null 屬性指派專用常數，以防止與 0 或空字串等零雜湊值發生雜湊衝突。
* **支援 `lombok.fieldDefaults.defaultPrivate`**：在 `lombok.config` 組態檔案中將 `lombok.fieldDefaults.defaultPrivate` 選項設定為 `true` 時，外掛程式會將沒有明確可見性修飾詞的 Java 欄位視為 private，因此 Kotlin 程式碼會透過產生的 getter 和 setter 來存取它們。

```kotlin
import lombok.AccessLevel
import lombok.EqualsAndHashCode
import lombok.NoArgsConstructor
import lombok.extern.slf4j.Slf4j

@Slf4j(access = AccessLevel.PROTECTED)
@NoArgsConstructor(staticName = "empty", force = true)
@EqualsAndHashCode
open class Message(val id: Int?, val text: String) {
    fun logCreation() {
        log.info("Message $id: $text")
    }
}
```

這些更新建立在 Kotlin 2.4.20 變更的基礎之上，當時引入了直接將 Lombok 註解套用至 Kotlin 類別的支援，包括：

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* 來自 `lombok.extern` 套件的記錄器註解（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2` 和 `@XSlf4j`）

如需詳細資訊與設定選項，請參閱 [Lombok 外掛程式文件](lombok.md)。

### kapt：產生 Java 虛設常式 (stubs) 的全新架構 {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

為了產生 Java 虛設常式，[kapt](kapt.md) 編譯器外掛程式目前使用 JCTree API 作為中繼表示法。該 API 不保證回溯相容性，並使產生正確的虛設常式變得複雜（特別是對於型別）。

Kotlin 2.5.0 引入了一種全新的虛設常式產生架構，可直接寫入 Java 原始檔。若要試用全新的直接架構，請設定 `stubGenerationScheme` 選項：

<tabs group="build-script">
<tab title="Gradle" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.dsl.KaptStubGenerationScheme

kapt {
    stubGenerationScheme = KaptStubGenerationScheme.DIRECT
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<configuration>
    <stubGenerationScheme>direct</stubGenerationScheme>
</configuration>
```

</tab>
<tab title="CLI" group-key="command-line">

```bash
-Kapt-stub-generation-scheme=direct
```

</tab>
</tabs>

新選項處於[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 階段，JCTree 架構仍為預設值。在未來的版本中，我們計劃將 `direct` 設為預設架構，並逐步棄用 `JCTree` 相依項。

我們非常歡迎你在我們的問題追蹤器 [YouTrack](https://kotl.in/issue) 中提供回饋。

## 破壞性變更與棄用 {id="breaking-changes-and-deprecations"}

本節重點介紹重要的破壞性變更與棄用。如需完整概覽，請參閱我們的[相容性指南](compatibility-guide-25.md)。

* Kotlin 2.5.0 引入了編譯錯誤，作為將執行 Kotlin 編譯器所需的最低 JDK 版本從 JDK 8 提升至 JDK 17 的下一步。我們調高最低 JDK 需求是為了加快開發速度，並讓編譯器能夠使用需要較新 Java 版本的新程式庫。JDK 17 具有較長的支援週期，有助於我們保持與後續 Gradle 和 Maven 版本的相容性。你可以使用 `-Xallow-pre-17-runtime-jdk` 編譯器選項繞過此錯誤。該選項將在 JDK 17 成為強制需求的 Kotlin 2.5.20 中移除。

  如果你在升級專案時遇到困難，請在 [YouTrack](https://kotl.in/issue) 上分享你的經驗，或直接在 Kotlin Slack 上聯絡開發人員。[申請邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)以加入 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 頻道。
* 從 Kotlin 2.5.0 開始，[GitHub Releases](https://github.com/jetbrains/kotlin/releases) 和 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上的 Kotlin/Native 預建封存檔遵循相同的命名慣例：`kotlin-native-prebuilt-<version>-<platform>`。從 Kotlin 2.6.0 開始，Kotlin/Native 將專門使用此命名慣例。請更新直接從 GitHub 下載這些成品的指令碼以使用新的封存檔名稱。
* 從 Kotlin 2.5.0 開始，編譯器[不再支援 `-language-version=2.0` 或 `-language-version=2.1`](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* 從 Kotlin 2.5.0 開始，與 Android Gradle 外掛程式 (AGP) 的直接整合已被無條件棄用。無論你使用哪種 AGP 版本（包括 AGP 8.x），都會看到棄用警告：
  * 如果你使用 `kotlin-android` 外掛程式，請更新至 AGP 9.0 或更高版本，並改用其[內建的 Kotlin 支援](https://developer.android.com/build/migrate-to-built-in-kotlin)。
  * 在 Kotlin Multiplatform 專案中，如果你將 `androidTarget` 區塊與 `com.android.application` 和 `com.android.library` 外掛程式一起使用，請更新至 AGP 9.0 或更高版本。對於程式庫模組，請移轉至 [Google 適用於 Android 目標的外掛程式](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)，並將你的 `androidTarget` 區塊重新命名為 `android`。
* 在 Kotlin 2.5.0 中，對於 Kotlin/Wasm 外部介面中的 companion object，編譯器會回報獨立的 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` 錯誤。如果你針對 companion object 隱藏了 `NESTED_CLASS_IN_EXTERNAL_INTERFACE`，請將其變更為隱藏 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE`。參照此類 companion object 會產生空的 JavaScript 物件。若要保留此行為，請為該介面標註 `@JsName("Object")`。
* `watchosArm32` Kotlin/Native 目標的棄用層級已提升為錯誤。
* 編譯器在處理已棄用的 `macosX64`、`tvosX64` 和 `watchosX64` 目標時現在會發出錯誤。
* 從 Kotlin 2.5.0 開始，Android NDK 目標 `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86` 和 `androidNativeX64` 已被棄用。它們已有一段時間沒有積極開發，使用者群較小。我們計劃在 Kotlin 2.5.0–2.6.0 發布週期內逐步棄用所有 Android NDK 目標，並最終移除對它們的支援。
* 從 Kotlin 2.5.0 開始，編譯器不再取用由低於 1.6.0 的編譯器版本（ABI 版本 1.5.0 及更早版本）產生的 `klib` 成品。如果你的專案相依於此類成品，請更新該程式庫或使用受支援的編譯器版本重新編譯。

  此變更不影響相容性保證：基於 klib 的編譯器（Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm）仍保證回溯至編譯器版本 1.9.20 及更新版本的 [`klib` 成品的回溯相容性](kotlin-evolution-principles.md#kotlin-klib-binaries)。

## 安全性弱點修正 {id="security-vulnerability-fixes"}

> 若要在一處集中追蹤 Kotlin 及其生態系統中的安全性修正，請訂閱全新的 [Kotlin 安全通訊 (Kotlin Security Newsletter)](https://kotlinlang.org/security-newsletter/)。
> 如需更多資訊，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)。
>
{style="note"}

截至 Kotlin 2.5.0：

* 我們已修復了四個安全性問題。如需更多資訊，請參閱[安全公告 (Security Bulletin)](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)。我們通常會在發布日期幾天後發布安全公告。
* 我們更新了七個第三方相依項以解決已知的安全性弱點。如需更多資訊，請參閱 [GitHub 上的發布資訊](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)。

## 文件更新 {id="documentation-updates"}

我們對 Kotlin 生態系統的文件進行了以下更新：

* [使用 Kotlin Toolchain 建立並發布 Kotlin Multiplatform 應用程式](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html) – 遵循全新的教學來建置和發布多平台應用程式。
* [將 Jetpack Compose 應用程式移轉至 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html) – 遵循更新後的教學，使用 AGP 9.1.1 移轉你的 Android 應用程式。
* Compose Multiplatform 更新：
  * [顯示 PDF 檔案](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – 了解如何在 Compose Multiplatform 應用程式中呈現 PDF 文件。
  * [分享內容](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 了解如何使用各平台的原生分享功能從應用程式中分享內容。
  * [WebGL 互通性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – 探索如何將 WebGL 內容與 Web 版 Compose Multiplatform 結合。
  * [使用 AppCDS 和 AOT 縮短啟動時間](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot) – 透過 AppCDS 和 Ahead-Of-Time (AOT) 編譯加速桌面應用程式的啟動。
  * 調整 Compose 檢視大小以符合其內容 – 了解將 Compose 檢視嵌入 [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) 或 [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) 時，如何自動調整其大小。
  * [Tab 導覽與鍵盤焦點](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – 了解如何在桌面版 Compose Multiplatform 中管理鍵盤焦點與 Tab 鍵導覽。
  * [影像與應用程式內圖示](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – 了解如何在桌面版 Compose Multiplatform 中處理影像與圖示。
* [Kotlin 後端開發常見問題](jvm-backend-faq.md) – 尋找有關使用 Maven 建置、測試和交付 Kotlin 後端應用程式的常見問題解答。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) 與 [`kotlin-spring`](kotlin-spring-plugin.md) 編譯器外掛程式 – 了解如何為 JPA 和 Spring 設定你的 Kotlin 專案。
* [從 Kotlin 呼叫 Java](java-interop.md) – 透過更新的指引了解如何從 Kotlin 呼叫 Java 程式碼。
* [Kotlin 與 AI](kotlin-with-ai.md) – 探索如何使用 Kotlin 建置 AI 支援的應用程式，以及如何利用 AI 輔助 Kotlin 開發。
* [適用於 Kotlin 開發的 AI 工具](ai-for-development.md) – 探索用於互動式開發、AI 代理程式以及大規模代理協調的 AI 工具（包括 JetBrains Air）。
* [Kotlin AI 技能](kotlin-ai-skills.md) – 使用可重複使用的指令協助 AI 代理程式更可靠地執行 Kotlin 專屬任務。
* [使用 Swift 匯出與 Swift 互通](native-swift-export.md) – 探索最新的 Swift 匯出功能，並了解如何以符合習慣的方式從 Swift 呼叫 Kotlin 程式碼。
* [設定 Kotlin/JS 專案](js-project-setup.md) 與 [在 Kotlin/JS 中執行測試](js-running-tests.md) – 了解如何設定瀏覽器並使用全新的瀏覽器測試 DSL。
* [Kotlin/JS 編譯器功能](js-ir-compiler.md) – 了解 Kotlin/JS 編譯器如何針對效能、體積和開發速度最佳化你的程式碼。
* [反射 (Reflection)](reflection.md) – 了解如何在執行階段檢查程式結構以讀取屬性、呼叫函式與建立執行個體。
* [Enum 類別](enum-classes.md) – 了解何時以及如何使用 Kotlin enum class。
* [非同步控制流程與掛起函式](async-programming.md) – 探索非同步控制流程的不同方式，並了解掛起函式如何讓你能以循序風格來表達非同步操作。
* [協同程式與 Flow – 教學](coroutines-and-flows-tutorial.md) – 建立文章載入應用程式，同時學習 Kotlin 協同程式 (coroutines) 和 Flow 的基礎知識。
* [KSP 如何為 Kotlin 程式碼建模](ksp-kotlin-model.md) – 探索 KSP 如何將原始碼表示為符號階層結構供處理常式遍歷。
* 序列化格式 – 了解如何建立[自訂序列化格式](https://kotlinlang.org/docs/serialization-custom-formats.html)，以及如何使用 [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) 和 [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) 格式。
* Ktor 更新：
  * [HTTP/3 支援](https://ktor.io/docs/server-http3.html) – 了解如何透過 HTTP/3 提供 Ktor 應用程式服務。
  * [型別安全身分驗證](https://ktor.io/docs/server-typed-auth.html) 與 [型別安全工作階段身分驗證](https://ktor.io/docs/server-typed-session-auth.html) – 了解如何使用型別安全的身分驗證 API 保護你的路由。
  * [型別安全 OAuth 2.0 流程](https://ktor.io/docs/server-oauth2-flows.html) – 在 Ktor 伺服器中使用型別安全 API 實作 OAuth 2.0 流程。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – 了解如何在 Ktor 中使用 OpenID Connect 驗證使用者身分。
* Exposed 更新：
  * [從 JDBC DAO 移轉至 R2DBC DAO](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html) – 了解如何將你的 DAO 程式碼從 JDBC 移轉至 R2DBC。
  * [DAO CRUD 操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – 在 DAO 主題中尋找與 JDBC 並列的 R2DBC 專屬範例。