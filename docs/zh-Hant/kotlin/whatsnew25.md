[//]: # (title: Kotlin 2.5.0 的新功能)

<show-structure depth="1"/>

<web-summary>閱讀 Kotlin 2.5.0 版本資訊，涵蓋新語言特性、標準函式庫更新、JVM、Native、Wasm、JS、Gradle、BTA 以及 Kotlin 編譯器的相關變更。</web-summary>

_[發布日期：2026 年 12 月 2 日](releases.md#release-history)_

Kotlin 2.5.0 正式發布，且 [Kotlin/Wasm 達到 Stable 狀態](#kotlin-wasm-is-stable)！以下是主要亮點：

* **語言**：[`only-syntax` 模式下穩定的基於名稱解構、未使用的回傳值檢查器，以及改進的編譯期常數](#stable-language-features)。
* **標準函式庫**：[用於簡化 `if` 運算式常見模式的全新實驗性函式](#new-functions-for-simplifying-common-patterns-with-if-expressions)與[對 Unicode 碼位的實驗性支援](#support-for-unicode-code-points)。
* **Kotlin/JVM**：[支援 Java 28](#kotlin-jvm)。
* **Kotlin/Native**：[Swift export 進入 Beta 階段並提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**：[多平台函式庫的新發佈格式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**：[支援 `es2020` 目標](#kotlin-js)。
* **Kotlin 編譯器**：[`klib` 編譯期間更一致的內嵌函式行為](#consistent-cross-module-function-inlining-during-klib-compilation)。

> 有關 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin 2.5.0 {id="update-to-kotlin-2-5-0"}

最新版本的 Kotlin 已包含在最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 和 [Android Studio](https://developer.android.com/studio) 中。

若要更新至新的 Kotlin 版本，請確保您的 IDE 已更新至最新版本，並在組建指令碼中[將 Kotlin 版本更改](releases.md#update-to-a-new-kotlin-version)為 2.5.0。

## 新功能 {id=new-stable-features}
<primary-label ref="stable"/>

在先前的 Kotlin 版本中，多個新功能以 Experimental（實驗性）狀態引入。以下功能現已在 Kotlin 2.5.0 中晉升為 [Stable（穩定版）](components-stability.md#stability-levels-explained)，因此您不再需要特別啟用即可直接使用：

* [Kotlin/Wasm 達到 Stable 狀態](#kotlin-wasm-is-stable)
* [改進的編譯期常數](properties.md#compile-time-constants)。
* [`@IntroducedAt` 註解](java-to-kotlin-interop.md#overloads-generation)，用於為可選參數產生基於版本的多載。
* [未使用的回傳值檢查器](unused-return-value-checker.md)，現已在 `check` 模式下預設啟用。
* `only-syntax` 模式下的[基於名稱解構](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，現已成為預設行為。
* [全新數學常數 TAU](#new-mathematical-constant-tau)
* [全新 `KCallable.container` 屬性](#retrieving-the-container-of-a-callable-member)
* [全新 `ES2020` 目標](#new-es2020-target)
* [用於宣告 npm 相依性的全新 DSL](#new-dsl-for-declaring-npm-dependencies)
* [適用於 Gradle 的全新 Kotlin settings 外掛程式](#new-kotlin-settings-plugin)

## 新功能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本版本提供以下發布前功能。這包括具有 [Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained) 和 [Experimental](components-stability.md#stability-levels-explained) 狀態的功能：

* [Swift export 進入 Beta 階段並提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM 匯入現已進入 Beta 階段](#swiftpm-import-is-now-in-beta)
* [使用 Swift export 產生 SwiftPM 套件](#generating-swiftpm-packages-with-swift-export)
* [Companion 擴充與區塊](#companion-extensions-and-blocks)
* [完整的 value class](#full-value-classes)
* [針對結構化類別相等性比較的改進檢查](#improved-checks-for-equality-comparisons-on-structural-classes)
* [用於簡化 `if` 運算式常見模式的全新函式](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [支援 Unicode 碼位](#support-for-unicode-code-points)
* [支援無需 webpack 的瀏覽器應用程式](#support-for-browser-applications-without-webpack)
* [適用於 Kotlin/Wasm 瀏覽器測試的全新 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform 的全新編譯配置](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform 函式庫的全新發佈格式](#new-publication-format-for-kotlin-multiplatform-libraries)
* [全新 Node.js 工具鏈佈建](#new-node-js-toolchain-provisioning)
* [用於未使用的回傳值檢查器的全新 DSL 屬性](#new-dsl-properties-for-the-unused-return-value-checker)

## 語言 {id="language"}

Kotlin 2.5.0 穩定了先前版本中引入的多個語言特性。此外還引入了實驗性的 companion 擴充與區塊，以及完整的 value class。

### 穩定的語言特性 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0–2.4.0 以 [Experimental](components-stability.md#stability-levels-explained) 狀態引入了多項語言特性。我們很高興地宣布，以下功能在本次發布中已達到 [Stable](components-stability.md#stability-levels-explained) 狀態：

* [改進的編譯期常數](properties.md#compile-time-constants)。
* [`@IntroducedAt` 註解](java-to-kotlin-interop.md#overloads-generation)，用於為可選參數產生基於版本的多載。
* [未使用的回傳值檢查器](unused-return-value-checker.md)，現已在 `check` 模式下預設啟用。
* `only-syntax` 模式下的[基於名稱解構](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，現已成為預設行為。

  在此模式下，目前的解構語法 `val (x, y)` 保持其基於位置的行為，而新語法 `(val x, val y)` 則執行基於名稱的解構。您可以在此影片中找到該功能的概述：

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### Companion 擴充與區塊 {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 引入了 companion 擴充與 companion 區塊。

過去，若要宣告能透過型別名稱存取的擴充、函式與屬性，該型別必須定義一個 companion object。Companion 擴充與區塊消除了這一限制，允許您：

* 透過在最頂層擴充宣告中新增 `companion` 修飾符來宣告 companion 擴充，即使被擴充的型別並未宣告 companion object。
* 在類別或介面內的 `companion {}` 區塊中宣告函式與屬性，而無需建立物件執行個體。在支援靜態成員的平台上，編譯器會將這些宣告產生為靜態成員。因此，在 JVM 上您無需為其加上 `@JvmStatic` 註解。

以下範例示範如何將 `UnitX` 宣告為 companion 擴充，以及如何在 companion 區塊內宣告 `Zero`：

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

有關該設計的詳細資訊，請參閱該功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)。您也可以在我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)中閱讀相關內容。

Companion 擴充與區塊目前為 [Experimental](components-stability.md#stability-levels-explained)。若要啟用，請在組建檔案中新增以下編譯器選項：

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

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) 中提供您的回饋。

### 完整的 value class {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 若要進一步了解完整的 value class 以及它們如何與 JVM 上的 [Project Valhalla](https://openjdk.org/projects/valhalla) 連結，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/)。
>
{style="note"}

在 Kotlin 2.5.0 之前，[內嵌 value class](inline-classes.md) 僅允許針對單一值建立自訂包裝型別。若型別需要多個屬性，則必須使用一般類別或資料類別 (data class)。然而，對於這些類別，包含相同資料的兩個執行個體仍然可以透過其參照進行區分，即使這種區分對該型別沒有實質意義。這可能會限制執行時期的最佳化，並導致程式碼非必要地依賴物件參照是否保持一致。

Kotlin 2.5.0 引入了對完整 value class 的實驗性支援。這允許您定義各個屬性共同組成值且個別執行個體識別標識並不重要的型別。例如，您可以宣告一個完整的 value class `Complex` 來表示包含實部與虛部屬性的複數：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

與資料類別類似，編譯器會自動為完整的 value class 產生 `equals()`、`hashCode()` 和 `toString()` 函式。然而：

* 不會產生 `componentN()` 函式。相反地，您可以使用[基於名稱解構](destructuring-declarations.md#name-based-destructuring)，該功能不需要額外選擇加入。
* 不會產生 `copy()` 函式。在未來的版本中，您將能使用 `copy vars` 作為替代。詳細資訊請參閱 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)。

有關完整 value class 與資料類別之間差異的更多資訊，請參閱 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes)。

#### 抽象 value class {id="abstract-value-classes"}

完整的 value class 也可以是抽象的。與[介面](interfaces.md)不同，它們可以定義在建構每個子類別執行個體期間執行的初始化邏輯。

例如，`OrderedInterval` value class 接受 `start` 和 `end` 作為建構函式參數。`IntInterval` value class 則將這些值儲存在其 `start` 和 `end` 屬性中。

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

詳細資訊請參閱 KEEP 中關於[繼承](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance)的章節。

#### Value object {id="value-objects"}

您可以宣告沒有屬性的完整 value class。這些稱為 _value object_，適用於表示只有一種可能值且沒有識別標識的型別，例如狀態或權杖。例如：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

詳細資訊請參閱 KEEP 中關於 [value object](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects) 的章節。

#### 如何啟用 {id=how-to-enable-full-value-classes}

此功能為 [Experimental](components-stability.md#stability-levels-explained)。若要啟用，請在組建檔案中新增以下編譯器選項：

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

### 針對結構化類別相等性比較的改進檢查 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 針對涉及資料類別、data object、final value class 和列舉類別（統稱為_結構化類別_）的相等性比較引入了額外分析。

編譯器會對這些類別套用嚴格的相等性檢查，根據運算元的已知型別回報始終傳回 `false`（對於 `==`）或 `true`（對於 `!=`）的比較。這些檢查有助於發現錯誤，例如在向量與點共享相同屬性時將它們互相比較：

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 診斷訊息：此比較始終為 false。
        // Vector 正在與 Point 進行比較。
    }
    // ...
}
```

若要啟用此功能，請在組建檔案中新增以下編譯器選項：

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

詳細資訊請參閱該功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)。

## 標準函式庫 {id="standard-library"}

在此版本中，Kotlin 標準函式庫新增了用於簡化 `if` 運算式的實驗性函式，同時新增了對 Unicode 碼位的實驗性支援。

### 全新數學常數 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.math` 套件中引入了 `TAU` 常數。

`TAU` 是 `Double` 型別的編譯期常數，表示圓周長與半徑的比值。它等於 `2 * PI`，約為 6.28319。由於一個完整圓形是 `TAU` 弧度，因此可以用它來表示圓的任何分數部分。例如，四分之一圈就是 `TAU / 4` 弧度。

`TAU` 可以使某些數學運算式更容易閱讀，且您不必自行宣告 `2 * PI` 常數。

### 用於簡化 `if` 運算式常見模式的全新函式 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 引入了全新標準函式庫函式，允許您在傳回 `Boolean` 值之前先檢查該值，或根據該值產生可為 null 的結果。

過去，這些模式需要使用帶有 `else` 分支的明確 `if` 運算式。現在您可以透過以下函式簡化它們：

* `onTrue()`：若 `Boolean` 為 `true` 則執行指定的程式碼區塊，並傳回原本的 `Boolean` 值。
* `onFalse()`：若 `Boolean` 為 `false` 則執行指定的程式碼區塊，並傳回原本的 `Boolean` 值。
* `ifOrNull()`：若 `Boolean` 為 `true` 則執行指定的程式碼區塊並傳回其結果；若值為 `false` 則在不執行區塊的情況下傳回 `null`。

這些函式目前為 [Experimental](components-stability.md#stability-levels-explained)，需要使用 `@OptIn(ExperimentalStdlibApi::class)` 註解或 `-opt-in=kotlin.ExperimentalStdlibApi` 編譯器選項進行選擇加入。

以下範例示範如何使用這些函式：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // 使用 onTrue() 函式在 add() 傳回 true 時印出訊息
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // 使用 onFalse() 函式在 remove() 傳回 false 時印出訊息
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

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) 中提供您的回饋。

### 支援 Unicode 碼位 {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.text.unicode` 套件中引入了 `CodePoint` 內嵌 value class 及相關 API。這允許您跨平台處理 Unicode 碼位。

在 Kotlin 中，`Char` 代表單一 UTF-16 代碼單元。然而，某些 Unicode 碼位需要兩個 `Char` 值（稱為代理對，surrogate pair）。當程式將字串作為 `Char` 值的序列進行逐一查看時，它會將代理對的每一半作為獨立元素處理。

`CodePoint` value class 代表一個 Unicode 碼位，並使用 `Int` 作為底層型別來儲存其整數值。它提供對各種屬性的存取，例如表示該碼位所需的 UTF-16 代碼單元數量、其 Unicode 類別，以及它是否為字母、數字或空白字元。

全新 API 讓您可以計算和遍歷碼位、轉換它們的大小寫，以及在文字中附加、插入、取代或刪除它們。您還可以比較碼位、執行算術運算、建立範圍，以及雙向遍歷文字。文字 API 仍繼續使用 UTF-16 代碼單元位移量作為位置表示。

這些 API 目前為 [Experimental](components-stability.md#stability-levels-explained)，需要使用 `@OptIn(ExperimentalUnicodeApi::class)` 註解或 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 編譯器選項進行選擇加入。

詳細資訊請參閱該功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 新增了對 Java 28 位元組碼的支援，以及用於擷取可呼叫成員之宣告容器的全新 `container` 屬性。

### 擷取可呼叫成員的容器 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

過去沒有公開 API 可以取得宣告屬性或函式參照的類別。對於一般成員，唯一的選擇是將其轉換為內部類別，例如 `((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin`。對於在 `companion` 區塊中宣告的成員，過去無法取得其容器。

Kotlin 2.5.0 在 [`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) 介面中新增了 `container` 屬性，允許您直接擷取任何 `KProperty` 或 `KFunction` 的宣告容器：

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

對於類別、介面或物件的成員，該屬性會傳回對應的 `KClass`。對於頂層宣告，它傳回檔案類別；而對於區域函式和區域委託屬性，則傳回 `null`。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

在 Kotlin 2.5.0 中，SwiftPM 匯入現已進入 Beta 階段。此版本還為 Kotlin Multiplatform 引入了實驗性編譯配置，並提供了可顯著縮小已發布多平台函式庫大小的新發布格式。

### SwiftPM 匯入現已進入 Beta 階段 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[將 SwiftPM 相依性新增至 Kotlin Multiplatform 專案](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)的機制現已進入 Beta 階段。它允許整合常見的 iOS 原生 SDK（例如 Firebase 或 Google Maps），並發布相依於 Swift 套件的 KMP 函式庫。

接下來將進行穩定化並處理使用者回饋，因此請將發現的問題回報至 [YouTrack](https://kotl.in/issue)，或在[專用 Slack 頻道](https://kotlinlang.slack.com/archives/C09TW68099C)中尋求協助。

### Kotlin Multiplatform 的全新實驗性編譯配置 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 為 Kotlin Multiplatform (KMP) 引入了實驗性編譯配置，使編譯器在處理共用原始碼集時能與 IDE 更加一致。這項變更可防止共用程式碼意外解析為平台專屬宣告，改善多載解析和型別推論的一致性，並使我們能夠針對共用原始碼集實作累加編譯。若要進一步了解 KMP 獨立編譯以及如何試用，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)。

### Kotlin Multiplatform 函式庫的全新發佈格式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 為 Kotlin Multiplatform 函式庫引入了全新的發佈格式，可大幅縮減已發佈函式庫的大小。新格式將平台產物（JVM 和 Android 除外）發佈為單一 `.kar` 封存檔，這是額外使用 XZ 壓縮的 ZIP 封存檔。

此變更解決了 Maven Central 最近引入的[發佈大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)。使用新格式後，新增目標不再會建立新檔案，因此發佈大小不會顯著增加。在某些情況下，整個發佈的體積甚至比以前單一目標的體積還要小。例如，對於 [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 函式庫，整個多模組專案發佈的產物集從 7,539 個檔案、91 MB 減少為 1,036 個檔案、23 MB。

若要針對特定模組啟用新格式，請在該模組的組建指令碼中進行設定：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

或者，若要在專案中的所有模組中啟用，請在 `gradle.properties` 檔案中新增以下屬性：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

雖然以新格式發佈仍處於 [Experimental](components-stability.md#stability-levels-explained) 階段，但所有專案都已支援使用此類產物。此變更僅與函式庫作者相關，不會影響應用程式開發人員。

請在 [YouTrack](https://kotl.in/issue) 中分享您的回饋並回報任何問題。

### JVM 目標共用程式碼的累加編譯 {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 針對同模組內以 JVM 為目標的共用程式碼引入了實驗性的累加編譯。

先前，當您在具有 JVM 或 Android 目標的多平台模組中變更共用程式碼時，Gradle 會以非累加方式重新編譯整個模組。這是必須的，因為在累加編譯期間，`commonMain` 可能會錯誤地看到來自平台原始碼集（例如 `jvmMain`）的宣告，因此累加建置可能會產生與全新建置不同的結果。

現在，編譯器會追蹤每個宣告來自哪個原始碼集。當您變更共用程式碼時，僅會重新編譯受影響的檔案，且共用程式碼仍然無法存取平台專屬宣告。因此，累加建置的行為與全新建置保持一致，同時維持快速建置。

若要試用此功能，請將以下屬性新增至 `gradle.properties` 檔案：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

對於 JVM 和 Android 目標，此功能可以在共用程式碼變更的模組中累加重新編譯受影響的檔案。如果變更同時影響了相依模組，[全新的實驗性編譯配置](#new-experimental-compilation-scheme-for-kotlin-multiplatform)將確保累加重新編譯的正確性。

歡迎在 [YouTrack](https://kotl.in/issue) 中提供您的回饋。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 新增了對 Xcode 27 的支援，並透過全新的 Gradle DSL 和 SwiftPM 套件產生將 Swift export 推進至 Beta 階段。

### 支援 Xcode 27 與原生目標支援的變更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

自 Kotlin 2.5.0 起，Kotlin/Native 編譯器支援 Xcode 27.0（Xcode 的最新穩定主要版本）。

您現在可以更新 Xcode 並存取最新 API，以便繼續開發適用於 Apple 作業系統的 Kotlin 專案。

因此，`watchosArm32` Kotlin/Native 目標的棄用層級已提升為錯誤（error），因為 Apple 在最新 Xcode 版本中不再支援 32 位元 watchOS 目標。

此版本還延續了對基於舊版 Intel 晶片的 Apple 目標（`macosX64`、`tvosX64` 和 `watchosX64`）的棄用週期。現在編譯器在處理這些目標時會發出錯誤。

詳細資訊請參閱 [Kotlin/Native 目標支援](native-target-support.md)。

### Swift export 進入 Beta 階段並提供全新 Gradle DSL {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，Swift export 晉升為 [Beta](components-stability.md#stability-levels-explained)，並獲得了更符合人體工學的 Gradle DSL。全新 DSL 減少了重複並提高了設定的複用性，讓向 Swift 公開 Kotlin 程式碼變得更加容易。

主要變更如下：

| 功能 | 變更前 | 變更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| 入口點 | `swiftExport {}` | `export { swift {} }` |
| 折疊規則屬性 | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 匯出已宣告的相依性 | `export(project(":subproject")) {}` | 自動匯出；不再需要明確的 `export()` |
| 覆寫相依性設定 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 編譯器引數 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 已移除 |

以下是使用全新 Swift export DSL 的完整組建組態：

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 當將 ":subproject" 作為 ":shared" 的相依性匯出時使用此設定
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
                    // 選用：覆寫匯出的模組名稱
                    moduleName = "Utils"
                    // 選用：覆寫匯出相依性的折疊規則
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // 這些相依性會自動
                // 包含在 Swift export 中
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="完整 DSL 範例"}

此外，Swift export 設定現已支援發佈：若函式庫作者提供了選項覆寫，Gradle 會在 Swift export 期間自動使用並套用它們。

若遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 中回報，或[申請邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 頻道。

### 使用 Swift export 產生 SwiftPM 套件 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，您可以設定 Swift export 來產生獨立的 Swift 套件，以供原生 Apple 應用程式（iOS、macOS 等）使用，作為直接整合的替代方案。請注意，您目前還不能在**匯入** Swift 套件的專案中使用此機制。對匯入 Swift 套件專案的支援預計在 Kotlin 2.5.20 中推出。詳細資訊請參閱 [KT-90005](https://youtrack.jetbrains.com/issue/KT-90005)。

若要啟用 Swift 套件產生，請在組建指令碼中使用 `export.swift.swiftPackageIntegration` DSL。詳細資訊請參閱 [Swift export 文件](native-swift-export-setup.md#swift-package-generation)。

## Kotlin/Wasm {id="kotlin-wasm"}

從 Kotlin 2.5.0 開始，Kotlin/Wasm 達到 Stable 狀態。此版本還縮減了 suspend lambda 的二進位大小，支援瀏覽器應用程式的無 webpack 模式，並將全新的瀏覽器測試 DSL 延伸支援至 `wasmJs` 目標。

### Kotlin/Wasm 達到 Stable 狀態 {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

自 Kotlin 2.5.0 起，Kotlin/Wasm 已達到 [Stable（穩定版）](components-stability.md#stability-levels-explained)狀態，可用於生產環境。

與 Beta 相比，穩定版 Kotlin/Wasm 縮減了產生的二進位大小，使 Kotlin/Wasm 應用程式載入速度更快。它還使 Kotlin/Wasm 的語意與其他 Kotlin 目標保持一致，因此相同的程式碼在任何地方執行都有一致的行為。

穩定的 Kotlin/Wasm API 遵循 [Kotlin 相容性規則](kotlin-evolution-principles.md#incompatible-changes)。如果需要進行中斷性變更（breaking changes），我們將提供平滑的移轉路徑，為您預留更新程式碼的時間。本次穩定化不包含[與 JavaScript 的互通性](wasm-js-interop.md)、[WebAssembly Component Model 支援](wasm-overview.md#webassembly-component-model)或用於一般 WebAssembly 互通性的 [`@WasmImport` 和 `@WasmExport` 註解](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)。它們仍在演進中，未來的版本可能會發生變更。

若要開始使用，請[使用 Compose Multiplatform 建置 Web 應用程式](wasm-get-started.md)或[使用 WASI 執行 Kotlin/Wasm 應用程式](wasm-wasi.md)。歡迎在 [#webassembly Slack 頻道](https://kotlinlang.slack.com/archives/CDFP59223)中分享您的回饋，或在 [YouTrack](https://kotl.in/issue) 中回報問題。

### 縮減 suspend lambda 的二進位大小 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 將 [lambda 的類別共用機制](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces)延伸到了 suspend lambda。編譯器不再為每個 suspend lambda 產生獨立類別，而是針對具有相同結構的 lambda 重複使用共用類別。平均而言，這種方法使部署的 Kotlin/Wasm 應用程式二進位大小減少了 3%–4%。

由於此變更引入了更多動態呼叫，可能會影響執行時期效能。如果您遇到任何問題，請在我們的[問題追蹤器](https://youtrack.jetbrains.com/issue/KT-87125)中回報。

### 支援無需 webpack 的瀏覽器應用程式 {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

先前，Kotlin/Wasm 的 `browser {}` 環境使用 webpack 打包應用程式以進行分發，並使用開發伺服器執行應用程式。Webpack 主要用於打包 npm 相依性，但 Kotlin/Wasm 應用程式通常只有少數 npm 相依性。您可能也更傾向於使用其他打包工具或自訂設定。

Kotlin 2.5.0 引入了以 ES 模組和 [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) 為基礎的替代模式。分發任務會將編譯後的檔案和 npm 相依性複製到專用目錄中，並產生 import map。您可以按原樣部署結果，也可以使用任何打包工具進一步處理。若要啟用此模式，請在組建檔案中新增以下內容：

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

基於 webpack 的設定仍為預設值，現有的組建不受影響。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) 中提供您的回饋。

### 適用於瀏覽器測試的全新 DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 引入了[適用於 Kotlin/JS 瀏覽器測試的實驗性 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)，作為已棄用的 Karma 測試執行器的替代品。Kotlin 2.5.0 為 `wasmJs` 目標啟用了相同的 DSL。

先前，您只能透過 Karma 在瀏覽器中執行 Kotlin/Wasm 測試。使用全新 DSL 後，Kotlin Gradle 外掛程式採用 [Playwright](https://playwright.dev/) 作為瀏覽器驅動程式與分發管理器，支援 Chromium、Firefox 和 WebKit (Safari) 瀏覽器引擎。您無需手動安裝瀏覽器。

若要試用全新瀏覽器測試 DSL，請在 `wasmJs {}` 和 `js {}` 目標的 `browser {}` 區塊內新增 `test {}` 區塊，並使用 `@OptIn(ExperimentalJsTestDsl::class)` 註解選擇加入：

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

                // 僅在 CI 中以無頭 (headless) 模式執行瀏覽器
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

您不能在同一個目標中同時使用全新的 `test {}` 區塊與 `testTask { useKarma { } }` 區塊。若要進行移轉，請移除 Karma 設定並改為啟用相符的瀏覽器執行器。詳細資訊請參閱[在瀏覽器中執行 Kotlin/Wasm 程式碼測試](wasm-run-tests.md)。

全新的瀏覽器測試 DSL 正在積極開發中。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) 中提供您的回饋。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 新增了 `es2020` 編譯目標、適用於 npm 相依性的全新 DSL、Node.js 工具鏈改進，以及全新的 TypeScript 產生機制。

### 全新 ES2020 目標 {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 為 Kotlin/JS 編譯器和 Gradle 外掛程式新增了 `es2020` 目標。先前僅提供 `es5` 和 `es2015` 目標，且在針對 ES2015 時，必須個別啟用對較新 JavaScript 特性（如 `BigInt`）的支援。透過將目標設定為 ES2020，您無需額外設定即可使用 ECMAScript 2020 為止所有支援的 JavaScript 特性，包括 `BigInt`。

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

Kotlin 2.5.0 引入了專用 DSL 來直接宣告 npm 相依性，並提供了延遲指定版本和本機套件的選項。

除了改善使用者體驗外，全新 DSL 還讓外掛程式不再依賴已棄用的內部 Gradle API、改善了設定避免（configuration avoidance），並為 Kotlin/JS 與 Kotlin/Wasm 專案支援 [Gradle isolated projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 奠定了基礎。

先前，您需要將 `npm()` 函式建立的相依性與 Maven 相依性一起傳遞至 Gradle 設定，例如 `implementation(npm("cowsay", "^1.0.0"))`。Gradle 設定本是針對發佈至 Maven 存放庫的相依性而設計，因此 Gradle 不知道如何處理 npm 套件。過去支援它們需要內部 Gradle API，且設定類型沒有任何效果：`implementation`、`api`、`compileOnly` 和 `runtimeOnly` 的行為完全相同。有了全新 DSL，解析 npm 相依性不再依賴 Gradle 設定。

全新 DSL 允許您直接在原始碼集的 `dependencies {}` 區塊中宣告 npm 相依性。您呼叫的函式決定了相依性最終出現在產生的 `package.json` 檔案的哪個欄位：

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // 寫入 package.json 中的 dependencies
            npm("lodash", "^4.17.21")
            // 寫入 package.json 中的 devDependencies
            npmDev("webpack-bundle-analyzer", "^4.10.2")
        }
    }
}
```

現在將 npm 相依性新增至 Gradle 設定會觸發棄用警告，且 IDE 會提供快速修正為您移除設定包裝。為了保持一致性，針對其他 `package.json` 欄位的函式已重新命名：

| 已棄用函式 | 新函式 | 說明 |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | 不支援基於檔案的相依性。 |

新函式還接受 `Provider<String>` 型別的版本。對於本機套件，`npm()`、`npmDev()` 和 `npmOptional()` 函式接受 `File` 位置。

例如，您可以針對 npm 相依性版本使用 Gradle 版本目錄 (version catalog)：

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

現在編譯會收集其使用的所有原始碼集（例如 `commonMain`、`webMain` 和 `jsMain`）中的 npm 宣告。由於 `package.json` 欄位中每個套件只能列出一次，外掛程式會按以下規則合併重複的宣告：

* 重複的相同宣告會去重。
* 位置指定符（如 `file:`、`git:` 或 tarball URL）無法合併，因此外掛程式會在單一診斷中回報它們，列出每個衝突及其來源原始碼集。

詳細資訊請參閱 [npm 相依性](js-project-setup.md#npm-dependencies)。

### 全新預設 Node.js 版本 {id="new-default-node-js-version"}
<secondary-label ref="js"/>

對於 Kotlin/JS 專案，Kotlin Gradle 外掛程式會自動在主機上下載並安裝 Node.js 環境。在此之前，預設使用 Node.js 24.16.0。該版本隨附受[憑證安全事件](https://emudhra.com/en/post/certificate-security-incident)影響的 eMudhra 根憑證，導致組建最終信任了受損的憑證。

從 Kotlin 2.5.0 開始，外掛程式預設使用 Node.js 24.22.1，該版本已不再包含受影響的憑證。無需額外更改：更新至 Kotlin 2.5.0 後，您的專案將自動採用新的預設值。

如果您需要其他 Node.js 版本，您仍然可以為子專案或整個專案[明確設定](js-project-setup.md#change-node-js-version)。

### 全新 Node.js 工具鏈佈建 {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了 Node.js 工具鏈，這是 Kotlin Gradle 外掛程式下載與安裝 Node.js 的新方式。該工具鏈在由整個建置共用的 Gradle 建置服務中執行，具有以下特點：

* 直接從 [Node.js 官方網站](https://nodejs.org/dist)下載 Node.js 發行版本，無需設定 Gradle 存放庫。
* 將發行版本安裝在 Kotlin 使用者主目錄中（預設為 `~/.kotlin/toolchains/nodejs`）。每個版本與平台僅下載一次。機器上的所有建置（包括並行執行的建置）都會重複使用相同的發行版本。
* 僅在任務需要 Node.js 可執行檔時才設定安裝。

先前，外掛程式透過根專案設定 Node.js：子專案在組態設定期使用它，且發行版本透過外掛程式即時新增與移除的臨時 Ivy 存放庫作為相依性進行解析。這種設計破壞了 isolated projects，並與集中式存放庫宣告衝突。

#### 啟用 Node.js 工具鏈 {id="enable-the-node-js-toolchain"}

若要啟用 Node.js 工具鏈，請在 `settings.gradle.kts` 檔案中套用 `org.jetbrains.kotlin.ecosystem` settings 外掛程式，並明確註冊工具鏈服務。

由於 Node.js 工具鏈 DSL 處於 [Experimental](components-stability.md#stability-levels-explained) 階段，請使用 `@OptIn(ExperimentalNodeJsToolchainDsl::class)` 選擇加入：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // 啟用預設基於下載的服務
        }
    }
}
```

若要從自訂鏡像站下載 Node.js，請設定 `downloadBaseUrl` 屬性：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

若要使用主機上已安裝的 Node.js 執行個體（例如在離線組建中），請改為選取預先安裝的服務。若未設定明確路徑，外掛程式將使用來自 `PATH` 的 `node`：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

工具鏈設定僅在建置層級可用，因此子專案不能宣告衝突的工具鏈選項。如果您先前為了因應問題而使用 `repositoriesMode = PREFER_SETTINGS` 手動宣告了 Ivy 存放庫，現在可以將其移除。

在啟用工具鏈之前，專案將繼續使用先前的根專案設定。`NodeJsEnvSpec` 設定（例如 `version` 和 `download = false`）將繼續適用於 Kotlin/JS 和 Kotlin/Wasm 目標。

#### 選取 Node.js 版本 {id="select-a-node-js-version"}

Kotlin 2.5.0 新增了 `kotlin.defaultNodeJsVersion` Gradle 屬性，可用於變更 Node.js 工具鏈及先前根專案設定的預設 Node.js 版本：

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

Node.js 工具鏈目前會忽略 `NodeJsEnvSpec.version` 設定（先前的機制仍支援此設定）。在未來的版本中，我們計劃允許按操作選取 Node.js 版本。例如，一個版本用於解析 npm 相依性，另一個版本用於執行測試。

詳細資訊請參閱 [Node.js 工具鏈佈建](js-project-setup.md#node-js-toolchain-provisioning)。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) 中提供您的回饋。

### 實作 suspend 函式介面的全新診斷 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

在 Kotlin/JS 中，類別可以實作 suspend 函式介面：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

此類程式碼能編譯成功，但在 JavaScript 中並未完全支援。如果您將該執行個體向上轉型 (upcast) 為 suspend 函式介面，JavaScript 會將該值視為普通函式，且呼叫在執行時期會擲出 `TypeError`：

```kotlin
suspend fun execute(task: suspend () -> Unit) {
    // 擲出 TypeError: task is not a function
    task()
}

suspend fun main() {
    // 將 BackgroundTask 向上轉型為 suspend () -> Unit
    execute(BackgroundTask())
}
```

為了在編譯時期呈現此限制，Kotlin 2.5.0 引入了一項診斷，對每個實作 suspend 函式介面的 Kotlin/JS 類別回報警告。

然而，直接調用執行個體而不將其轉換為 suspend 函式介面是合法的，並且能按預期運作：

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正常運作
    task()         // 正常運作
}
```

由於編譯器會針對所有類似情況回報診斷，如果您確定您的情況不涉及型別轉換，可以隱藏該警告：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

否則，請改用包含一般方法的普通類別或 suspend lambda。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) 中提供您的回饋。

### 全新 TypeScript 產生架構 {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

在 Kotlin 2.5.0 中，我們重新設計了 TypeScript 的產生機制。它現在使用獨立的 Analysis API，而不是直接從 JS IR 編譯器產生宣告。此變更促成了兩項新功能的引入：

* [將 Kotlin 型別別名匯出至 TypeScript](#export-kotlin-type-aliases-to-typescript)
* [將 KDoc 註解匯出至 TypeScript 宣告檔](#export-of-kdoc-comments-to-typescript-declaration-files)

新的 TypeScript 架構預設啟用。如果遇到任何問題，可以在 `gradle.properties` 檔案中新增以下內容將其停用：

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

如果停用新的 TypeScript 產生架構，KDoc 與型別別名匯出將無法使用。

#### 將 Kotlin 型別別名匯出至 TypeScript {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

現在只要[型別別名 (type alias)](type-aliases.md) 所指向的型別是可匯出的，就可以為其標記 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 註解。編譯器會產生相符的 TypeScript 型別別名，因此您可以在 Kotlin 和 TypeScript 中使用相同的簡短名稱，而不用重複冗長的底層型別：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

產生的宣告檔將保留 `Catalog` 名稱：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

詳細資訊請參閱 [`@JsExport` 註解](js-to-kotlin-interop.md#jsexport-annotation)。

#### 將 KDoc 註解匯出至 TypeScript 宣告檔 {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了一個選項，可將已匯出 Kotlin 宣告中的 [KDoc](kotlin-doc.md) 註解複製到產生的 `.d.ts` 宣告檔中。

過去，在產生宣告檔期間所有文件註解都會遺失，因此匯出的 API 在 TypeScript 中沒有任何說明。啟用新選項後，TypeScript 函式庫使用者可以在其 IDE 中看到與 Kotlin 使用者相同的說明、參數解釋與範例。

若要啟用，請在 `build.gradle.kts` 檔案中新增 `-Xexport-kdoc` 編譯器選項：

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

例如，考慮以下帶有文件的 Kotlin 宣告：

```kotlin
// Kotlin
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
@JsExport
fun totalPrice(products: Array<Product>): Int = products.sumOf { it.price }
```

產生 `.d.ts` 宣告檔時，文件現已完整保留：

```typescript
// TypeScript
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
declare function totalPrice(products: Array<Product>): number;
```

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) 中提供您的回饋。

### 支援轉換為絕對不可為 null 的型別 {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 現已在 Kotlin/JS 中支援轉換為[絕對不可為 null 的型別 (definitely non-nullable types)](generics.md#definitely-non-nullable-types)（例如 `T & Any`），使此行為與 Kotlin/JVM 和 Kotlin/Native 保持一致。

先前，當您在 Kotlin/JS 中將 `null` 轉換為任何不可為 null 的型別時，會擲出 `ClassCastException`，導致共用程式碼在 JS 上的行為可能不同。現在，轉換 `null` 值失敗時會擲出 `NullPointerException`：

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // 擲出 NullPointerException
    castToNonNull<String?>(null)
}
```

新行為預設啟用。這是一項中斷性變更，因此請更新任何針對此類轉型擷取 `ClassCastException` 的程式碼。

### 將型別匯出為 TypeScript `unknown` {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 允許編譯器在 `.d.ts` 宣告檔中針對 `dynamic`、`Any` 以及隱式匯出的型別產生 TypeScript [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型別，進而提升型別安全性。

先前，此類宣告在 TypeScript 端顯示為 `any`，這會停用型別檢查並隱藏不安全的使用情況。使用 `unknown` 型別時，TypeScript 要求使用者在使用前縮小型別範圍，從而使錯誤在編譯時期而非執行時期暴露。

若要啟用，請在 `build.gradle.kts` 檔案中新增 `-Xdts-use-unknown-instead-any` 編譯器選項：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xdts-use-unknown-instead-any")
        }
    }
}
```

例如，考慮以下標記了 `@JsExport` 的 Kotlin 宣告：

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

現在它會產生以下 TypeScript 宣告：

```typescript
// TypeScript
declare function parseConfig(raw: unknown): NonNullable<unknown>;
```

由於這項變更會影響產生的宣告，函式庫使用者可能需要新增明確的型別檢查。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) 中提供您的回饋。

### 整數除以零檢查 {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了對整數除以零的新檢查，使該操作會擲出 `ArithmeticException` 錯誤。這使得行為與 Kotlin/JVM 和 Kotlin/Native 編譯器處理此類情況的方式保持一致。

先前，Kotlin/JS 在除以零時會靜默傳回 `0`，因為 JavaScript 將 `1 / 0` 求值為 `Infinity`，而編譯器使用按位運算截斷了結果。因此，共用程式碼在 JS 上可能產生不同結果，且錯誤不易察覺。

這項新檢查目前為 [Experimental](components-stability.md#stability-levels-explained)。若要啟用，請在 `build.gradle.kts` 檔案中新增 `-Xinteger-division-check` 編譯器選項：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xinteger-division-check")
        }
    }
}
```

此檢查會在每次整數除法中新增一次比較，因此會帶來少許的執行時期開銷。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) 中提供您的回饋。

## Gradle {id="gradle"}

Kotlin 2.5.0 完全相容於 Gradle 8.14 至 9.8.1。您也可以使用最高至最新版本的 Gradle。但請注意，這樣做可能會導致棄用警告，且某些新的 Gradle 功能可能無法正常運作。

### 最低支援的 AGP 版本提升至 8.8.2 {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

自 Kotlin 2.5.0 起，最低支援的 Android Gradle 外掛程式版本提升為 8.8.2。

### 全新 Kotlin settings 外掛程式 {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了適用於 Gradle 的全新 Kotlin settings 外掛程式。該外掛程式簡化了在父 Gradle 專案與子專案之間設定通用設定的流程。

初始版本僅支援實驗性的 [Node.js 工具鏈服務](#new-node-js-toolchain-provisioning)。未來的 Kotlin 版本將新增對更多功能的支援。

若要使用 Kotlin settings 外掛程式，請在 `settings.gradle(.kts)` 檔案中新增以下內容：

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

### 用於未使用的回傳值檢查器的全新 DSL 屬性 {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了 `returnValueCheckerMode` 和 `returnValueCheckerModeForTests` Gradle DSL 屬性，用於設定[未使用的回傳值檢查器](unused-return-value-checker.md)。

`returnValueCheckerMode` 屬性控制檢查器在主要原始碼集中使用的模式。您可以使用 `returnValueCheckerModeForTests` 為非主要原始碼集獨立設定檢查器。例如，在大型專案中採用該功能時，您可以針對測試停用檢查器。

若未設定 `returnValueCheckerModeForTests` 屬性，它將使用 `returnValueCheckerMode` 屬性的值。

若要變更檢查器使用的模式，請在 `build.gradle.kts` 檔案中新增以下內容：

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

在 Kotlin 2.5.0 中，Kotlin Gradle 外掛程式在 Kotlin/JS、Kotlin/Wasm 和 Kotlin 中繼資料目標上預設使用建置工具 API (BTA)。BTA 還會在整個建置工作階段期間保留編譯器快取。

### Kotlin/JS、Kotlin/Wasm、Kotlin 中繼資料預設啟用 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

在 Kotlin 2.4.20 中，BTA [開始支援 Kotlin/JS、Kotlin/Wasm 和 Kotlin 中繼資料](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)。

在 Kotlin 2.5.0 中，Kotlin Gradle 外掛程式中的 Kotlin/JS、Kotlin/Wasm 和 Kotlin 中繼資料目標現已預設使用 BTA。

如果此變更為您帶來任何問題，可以使用以下 Gradle 屬性個別停用每個目標：

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### 編譯器快取在整個建置工作階段期間持續保留 {id="compiler-caches-persist-for-the-entire-build-session"}

自 Kotlin 2.5.0 起，BTA（進而包括 Kotlin Gradle 外掛程式）會在整個建置工作階段期間保留編譯器快取。先前，它會在工作階段內的每個建置操作後將其清除。

這項變更可以加快編譯速度，但會稍微增加建置工作階段期間的記憶體消耗。在我們針對 Ktor 專案的效能基準測試中，透過這項變更，編譯速度提高了 5–10%：平均耗時 20 秒，而先前為 22 秒。此效能基準測試執行了除 Kotlin/Native 之外的所有 `compile*` 任務，因為 Kotlin/Native 不使用 Kotlin daemon。

如果您的專案因此遭遇記憶體壓力，請[增加 Kotlin daemon 的堆積大小](kotlin-daemon.md#memory-management)。

如果遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 中回報。

## Kotlin 編譯器 {id="kotlin-compiler"}

Kotlin 2.5.0 為 `klib` 編譯期間的函式內嵌帶來了更多改進，並提升了型別推論效能。

### klib 編譯期間跨模組函式內嵌保持一致 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0 在 `klib` 編譯期間啟用了 [Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 模組內函式內嵌的一致性](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)。在不同 Kotlin 平台之間保持一致的函式內嵌有助於更輕鬆地維持相容性保證。

Kotlin 2.4.0 還引入了對 `klib` 編譯期間**跨模組**內嵌的支援，確保專案中的所有內嵌函式都能一致地進行內嵌。Kotlin 2.5.0 預設啟用跨模組內嵌。

若遇到有關此功能的非預期問題，可以使用以下命令列編譯器選項將其停用：

```bash
-Xklib-ir-inliner=disabled
```

請在 [YouTrack](https://kotl.in/issue) 中分享您的回饋並回報任何問題。

### 適用於 Gradle 和 Maven 專案的編譯器參照索引 {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

自 Kotlin 2.5.0 起，Kotlin Gradle 和 Maven 外掛程式預設產生編譯器參照索引 (CRI)。該索引使大型存放庫中 IntelliJ IDEA 的搜尋功能更有效率，縮短了最慢搜尋的耗時。

過去，為了尋找宣告的用法，IntelliJ IDEA 會分析專案中包含該宣告名稱的每個檔案。搜尋還包含參照了具有相同名稱但不相關宣告的檔案。現在，Kotlin 編譯器會在建置期間記錄哪些檔案參照了哪些宣告，並將此資料儲存為 CRI。IntelliJ IDEA 使用該索引將不可能包含用法的檔案排除在搜尋之外。這不會影響搜尋結果，但可以顯著加快搜尋速度。根據我們的效能基準測試，搜尋時間最多可減少 78.7%（取決於專案大小）。

Kotlin 僅支援針對 Kotlin/JVM 編譯產生 CRI。除在 CI 上執行的組建外，其餘預設啟用。因此，在多平台專案中，CRI 涵蓋範圍僅限於 JVM 目標。在 Maven 專案中，產生 CRI 還需要[累加編譯](maven-kotlin-compiler.md#enable-incremental-compilation)。

若要明確啟用或停用 CRI 產生，請將 `kotlin.compiler.generateCompilerRefIndex` Gradle 屬性設定為 `true` 或 `false`。

### 提升型別推論效能 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0 透過減少型別推論期間產生的約束數量來改善編譯器效能。先前，複雜的泛型程式碼可能會產生過多的約束，導致編譯或 IDE 分析無回應。這項變更可能會影響某些極端情況下的型別推論，尤其是涉及 builder 推論或具有不常見邊界的複雜平台型別。因此，編譯器可能會推論出不同的型別、選取不同的多載或回報不同的診斷。這些差異皆屬於本次改進的預期結果。

此功能預設啟用。若要還原先前的型別推論行為，請使用 `-XXLanguage:-EliminateSecondKindIncorporation` 編譯器選項。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) 中提供您的回饋。

## Kotlin 編譯器外掛程式 {id="kotlin-compiler-plugins"}

Kotlin 2.5.0 改善了 Lombok 編譯器外掛程式對 Kotlin 類別的支援，並在 kapt 外掛程式中引入了實驗性的直接 Java 虛設常式 (stub) 產生機制。

### Lombok：改善對 Kotlin 類別的支援 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0 擴展了 Lombok 編譯器外掛程式對 Kotlin 類別的支援，使該外掛程式更接近 [Beta](components-stability.md#stability-levels-explained) 穩定狀態：

* **單一 Kotlin 類別上的多個註解**：您現在可以在同一個 Kotlin 類別上組合多個 Lombok 註解。如果多個註解在 companion object 中產生宣告，外掛程式會將它們合併為單一 companion object。
* **在 Kotlin 類別上強制執行存取層級**：`AccessLevel.PROTECTED`（例如在 `@Log` 或 `@NoArgsConstructor` 上）現在會對應到 Kotlin 的 `protected` 可見性，使產生的宣告僅在帶有註解的類別及其子類別中可存取。由於 Kotlin 沒有套件私有 (package-private) 可見性，使用 `AccessLevel.MODULE` 或 `AccessLevel.PACKAGE` 現在會回報編譯器錯誤。
* **與 Java 相容的 `@EqualsAndHashCode` 語意**：
  * **使用 `canEqual()` 達成對稱的階層相等性**：對於 open、abstract 和 sealed 類別，以及超型別不是 Any 的類別，外掛程式會在產生 `equals()` 和 `hashCode()` 的同時產生 `canEqual()` 函式，以確保跨子類別的相等性檢查保持對稱。
  * **獨立的 null 雜湊**：產生的 `hashCode()` 函式會為 null 屬性指派專用常數，防止與零雜湊值（例如 0 或空字串）發生雜湊衝突。
* **支援 `lombok.fieldDefaults.defaultPrivate`**：當 `lombok.config` 設定檔中的 `lombok.fieldDefaults.defaultPrivate` 選項設為 `true` 時，外掛程式會將沒有明確可見性修飾符的 Java 欄位視為 private，因此 Kotlin 程式碼會透過產生的 getter 和 setter 存取它們。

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

這些更新建立在 Kotlin 2.4.20 變更的基礎之上，當時引入了將 Lombok 註解直接套用於 Kotlin 類別的支援，即：

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* 來自 `lombok.extern` 套件的日誌記錄器註解（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2` 和 `@XSlf4j`）

有關詳細資訊與設定選項，請參閱 [Lombok 外掛程式文件](lombok.md)。

### kapt：產生 Java 虛設常式的新配置 {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

為了產生 Java 虛設常式 (stub)，[kapt](kapt.md) 編譯器外掛程式目前使用 JCTree API 作為中介表示。該 API 不保證回溯相容性，且會使產生正確的虛設常式變得複雜，尤其是對於型別而言。

Kotlin 2.5.0 引入了直接寫入 Java 原始碼的全新虛設常式產生架構。若要試用全新直接架構，請設定 `stubGenerationScheme` 選項：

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

新選項為 [Experimental](components-stability.md#stability-levels-explained)，JCTree 配置仍為預設值。在未來的版本中，我們計劃將 `direct` 作為預設配置，並逐步棄用 `JCTree` 相依性。

歡迎在我們的問題追蹤器 [YouTrack](https://kotl.in/issue) 中提供您的回饋。

## 中斷性變更與棄用 {id="breaking-changes-and-deprecations"}

本節重點介紹重要的中斷性變更與棄用項目。如需完整概觀，請參閱我們的[相容性指南](compatibility-guide-25.md)。

* Kotlin 2.5.0 引入了編譯錯誤，作為將執行 Kotlin 編譯器所需的最低 JDK 版本從 JDK 8 提升至 JDK 17 的下一步。我們提高最低 JDK 需求是為了加快開發速度，並讓編譯器能夠存取需要較新 Java 版本的新函式庫。JDK 17 具有較長的支援週期，並有助於我們保持與後續版本 Gradle 和 Maven 的相容性。您可以使用 `-Xallow-pre-17-runtime-jdk` 編譯器選項繞過此錯誤。當 JDK 17 成為強制要求時，此選項將在 Kotlin 2.5.20 中移除。

  若在升級專案時遇到困難，請在 [YouTrack](https://kotl.in/issue) 上分享您的經驗，或直接在 Kotlin Slack 上聯絡開發人員。[申請邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)以加入 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 頻道。
* 從 Kotlin 2.5.0 開始，[GitHub Releases](https://github.com/jetbrains/kotlin/releases) 和 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上的 Kotlin/Native 預先建置封存檔遵循相同的命名慣例：`kotlin-native-prebuilt-<version>-<platform>`。從 Kotlin 2.6.0 開始，Kotlin/Native 將專門使用此命名慣例。請更新直接從 GitHub 下載這些產物的指令碼以使用新的封存檔名稱。
* 從 Kotlin 2.5.0 開始，編譯器[不再支援 `-language-version=2.0` 或 `-language-version=2.1`](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* 從 Kotlin 2.5.0 開始，無條件棄用與 Android Gradle 外掛程式 (AGP) 的直接整合。無論使用何種 AGP 版本（包括 AGP 8.x），您都會看到棄用警告：
  * 如果您使用 `kotlin-android` 外掛程式，請更新至 AGP 9.0 或更高版本，並改用其[內建的 Kotlin 支援](https://developer.android.com/build/migrate-to-built-in-kotlin)。
  * 在 Kotlin Multiplatform 專案中，如果您將 `androidTarget` 區塊與 `com.android.application` 和 `com.android.library` 外掛程式一起使用，請更新至 AGP 9.0 或更高版本。對於函式庫模組，請遷移至 [Google 的 Android 目標外掛程式](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)並將您的 `androidTarget` 區塊重新命名為 `android`。
* 在 Kotlin 2.5.0 中，對於 Kotlin/Wasm 外部介面中的 companion object，編譯器會回報獨立的 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` 錯誤。如果您針對 companion object 隱藏了 `NESTED_CLASS_IN_EXTERNAL_INTERFACE`，請將隱藏項目變更為 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE`。參照此類 companion object 會產生空的 JavaScript 物件。若要保持此行為，請為介面加上 `@JsName("Object")` 註解。
* `watchosArm32` Kotlin/Native 目標的棄用層級已提升為錯誤。
* 編譯器在處理已棄用的 `macosX64`、`tvosX64` 和 `watchosX64` 目標時現在會發出錯誤。
* 從 Kotlin 2.5.0 開始，Android NDK 目標 `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86` 和 `androidNativeX64` 已被[棄用](compatibility-guide-25.md#deprecate-android-ndk-targets)。它們已經有一段時間沒有積極開發，且使用者群體較小。我們計劃逐步棄用所有 Android NDK 目標，並最終在 Kotlin 2.5.0–2.6.0 發布週期期間移除對它們的支援。
* 從 Kotlin 2.5.0 開始，編譯器不再接受由早於 1.6.0 的編譯器版本（ABI 版本 1.5.0 及更早版本）產生的 `klib` 產物。如果您的專案相依於此類產物，請更新該函式庫或使用受支援的編譯器版本重新編譯。

  這項變更不影響相容性保證：基於 klib 的編譯器（Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm）仍保證對編譯器版本 1.9.20 及更高版本的 [`klib` 產物的回溯相容性](kotlin-evolution-principles.md#kotlin-klib-binaries)。

## 安全性漏洞修復 {id="security-vulnerability-fixes"}

> 若要在單一位置追蹤 Kotlin 及其生態系統的安全修復，請訂閱全新的 [Kotlin 安全通訊 (Kotlin Security Newsletter)](https://kotlinlang.org/security-newsletter/)。
> 詳細資訊請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)。
>
{style="note"}

截至 Kotlin 2.5.0：

* 我們已修復了四個安全性問題。詳細資訊請參閱[安全性公告](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)。我們通常會在發布日期幾天後發布安全性公告。
* 我們更新了七個第三方相依項以解決已知漏洞。詳細資訊請參閱 [GitHub 上的發布說明](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)。

## 文件更新 {id="documentation-updates"}

我們在 Kotlin 生態系統中進行了以下文件變更：

* [使用 Kotlin 工具鏈建立並發布 Kotlin Multiplatform 應用程式](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)
  – 遵循全新教學以建置並發布多平台應用程式。
* [將 Jetpack Compose 應用程式遷移至 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)
  – 遵循更新後的教學，使用 AGP 9.1.1 遷移您的 Android 應用程式。
* Compose Multiplatform 更新：
  * [顯示 PDF 檔案](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – 了解如何在 Compose Multiplatform 應用程式中呈現 PDF 文件。
  * [分享內容](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 了解如何使用各個平台原生的分享功能從應用程式中分享內容。
  * [WebGL 互通性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – 探索如何將 WebGL 內容與 Web 版 Compose Multiplatform 結合。
  * [使用 AppCDS 與 AOT 改善啟動時間](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot)
    – 使用 AppCDS 與 Ahead-Of-Time 編譯加快桌面應用程式的啟動速度。
  * 調整 Compose 檢視大小以符合其內容 – 了解在 [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) 或 [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) 中嵌入 Compose 檢視時，如何自動調整其大小。
  * [分頁導覽與鍵盤焦點](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – 了解如何在桌面版 Compose Multiplatform 中管理鍵盤焦點與分頁導覽。
  * [影像與應用程式內圖示](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – 了解如何在桌面版 Compose Multiplatform 中處理影像與圖示。
* [Kotlin 後端開發常見問題](jvm-backend-faq.md) – 尋找使用 Maven 建置、測試與發佈 Kotlin 後端應用程式的常見問題解答。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) 和 [`kotlin-spring`](kotlin-spring-plugin.md) 編譯器外掛程式 – 了解如何為 JPA 和 Spring 設定您的 Kotlin 專案。
* [從 Kotlin 呼叫 Java](java-interop.md) – 透過更新的指引了解如何從 Kotlin 呼叫 Java 程式碼。
* [Kotlin 與 AI](kotlin-with-ai.md) – 探索如何使用 Kotlin 建置 AI 支援的應用程式，以及如何使用 AI 輔助 Kotlin 開發。
* [適用於 Kotlin 開發的 AI 工具](ai-for-development.md) – 探索用於互動式開發、AI 代理程式與大規模代理程式編排的 AI 工具（包括 JetBrains Air）。
* [Kotlin AI 技能](kotlin-ai-skills.md) – 使用可重複使用的指令幫助 AI 代理程式更可靠地執行 Kotlin 專屬任務。
* [使用 Swift export 與 Swift 互通](native-swift-export.md) – 探索最新的 Swift export 功能，並了解如何以符合習慣的方式從 Swift 呼叫 Kotlin 程式碼。
* [設定 Kotlin/JS 專案](js-project-setup.md)與[在 Kotlin/JS 中執行測試](js-running-tests.md) – 了解如何設定瀏覽器並使用全新的瀏覽器測試 DSL。
* [Kotlin/JS 編譯器功能](js-ir-compiler.md) – 了解 Kotlin/JS 編譯器如何在效能、體積和開發速度方面最佳化您的程式碼。
* [反射 (Reflection)](reflection.md) – 了解如何在執行時期檢查程式結構以讀取屬性、呼叫函式與建立執行個體。
* [列舉類別 (Enum classes)](enum-classes.md) – 了解何時以及如何使用 Kotlin 列舉類別。
* [非同步控制流程與掛起函式 (suspending functions)](async-programming.md) – 探索非同步控制流程的不同方法，並了解掛起函式如何讓您以循序風格表達非同步邏輯。
* [協同程式與 flow – 教學](coroutines-and-flows-tutorial.md) – 在學習 Kotlin 協同程式與 flow 基礎知識的同時建立文章載入應用程式。
* [KSP 如何為 Kotlin 程式碼建模](ksp-kotlin-model.md) – 探索 KSP 如何將原始碼表示為符號階層結構以供處理器導覽。
* 序列化格式 – 了解如何建立[自訂序列化格式](https://kotlinlang.org/docs/serialization-custom-formats.html)，並使用 [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) 和 [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) 格式。
* Ktor 更新：
  * [HTTP/3 支援](https://ktor.io/docs/server-http3.html) – 了解如何透過 HTTP/3 提供 Ktor 應用程式服務。
  * [型別安全驗證](https://ktor.io/docs/server-typed-auth.html)與[型別安全工作階段驗證](https://ktor.io/docs/server-typed-session-auth.html) – 了解如何使用型別安全的驗證 API 保護您的路由。
  * [型別安全 OAuth 2.0 流程](https://ktor.io/docs/server-oauth2-flows.html) – 在 Ktor 伺服器中使用型別安全 API 實作 OAuth 2.0 流程。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – 了解如何在 Ktor 中使用 OpenID Connect 驗證使用者。
* Exposed 更新：
  * [從 JDBC DAO 遷移至 R2DBC DAO](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html) – 了解如何將 DAO 程式碼從 JDBC 遷移至 R2DBC。
  * [DAO CRUD 操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – 在 DAO 主題中尋找與 JDBC 並列的 R2DBC 專屬範例。