[//]: # (title: Kotlin 2.5.0 新功能)

<show-structure depth="1"/>

<web-summary>閱讀 Kotlin 2.5.0 版本資訊，涵蓋新語言特性、標準庫更新、JVM、Native、Wasm、JS、Gradle、BTA 以及 Kotlin 編譯器。</web-summary>

_[發布日期：2026 年 12 月 2 日](releases.md#release-history)_

Kotlin 2.5.0 現已正式發布，且 [Kotlin/Wasm 已達到穩定版 (Stable)](#kotlin-wasm-is-stable)！以下為主要亮點：

* **語言**：[在 `only-syntax` 模式下穩定的基於名稱解構、未使用的傳回值檢查器，以及改進的編譯期常數](#stable-language-features)。
* **標準庫**：[用於簡化 `if` 運算式常見模式的全新實驗性函式](#new-functions-for-simplifying-common-patterns-with-if-expressions)，
  以及[對 Unicode 碼位的實驗性支援](#support-for-unicode-code-points)。
* **Kotlin/JVM**：[支援 Java 28](#kotlin-jvm)。
* **Kotlin/Native**：[Swift 匯出進入 Beta 版並提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**：
  [多平台庫的全新發布格式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**：[支援 `es2020` 目標](#kotlin-js)。
* **Kotlin 編譯器**：[`klib` 編譯期間更一致的內嵌函式行為](#consistent-cross-module-function-inlining-during-klib-compilation)。

您也可以觀看此影片以概覽各項更新：

<video src="https://www.youtube.com/v/MWxndFk6wtI" title="What's New in Kotlin 2.5.0"/>

> 有關 Kotlin 發布週期的詳細資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin 2.5.0 {id="update-to-kotlin-2-5-0"}

最新版本的 Kotlin 已包含在最新版本的
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 與 [Android Studio](https://developer.android.com/studio) 中。

若要更新至新的 Kotlin 版本，請確認您的 IDE 已更新至最新版本，並在建置指令碼中
[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version) 為 2.5.0。

## 新特性 {id=new-stable-features}
<primary-label ref="stable"/>

在先前的 Kotlin 版本中，有數個新特性以實驗性 (Experimental) 形式推出。以下特性在 Kotlin 2.5.0 中已晉升為
[穩定版 (Stable)](components-stability.md#stability-levels-explained)，因此您不再需要宣告 opt-in 即可使用：

* [Kotlin/Wasm 已穩定](#kotlin-wasm-is-stable)
* [改進的編譯期常數](properties.md#compile-time-constants)。
* [`@IntroducedAt` 註解](java-to-kotlin-interop.md#overloads-generation)，
  用於為可選參數產生基於版本的多載。
* [未使用的傳回值檢查器](unused-return-value-checker.md)，現已預設在
  `check` 模式下啟用。
* `only-syntax` 模式下的[基於名稱解構](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，目前已成為預設行為。
* [全新數學常數 TAU](#new-mathematical-constant-tau)
* [全新 `KCallable.container` 屬性](#retrieving-the-container-of-a-callable-member)
* [全新 `ES2020` 目標](#new-es2020-target)
* [用於宣告 npm 相依性的全新 DSL](#new-dsl-for-declaring-npm-dependencies)
* [適用於 Gradle 的全新 Kotlin settings 外掛程式](#new-kotlin-settings-plugin)

## 新特性 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本版本提供以下發布前特性。這包含處於
[Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained)
以及 [Experimental](components-stability.md#stability-levels-explained) 狀態的特性：

* [Swift 匯出進入 Beta 版並提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM 匯入現已進入 Beta 版](#swiftpm-import-is-now-in-beta)
* [透過 Swift 匯出產生 SwiftPM 套件](#generating-swiftpm-packages-with-swift-export)
* [伴生擴充與伴生區塊](#companion-extensions-and-blocks)
* [完整值類別 (Full value classes)](#full-value-classes)
* [針對結構化類別改善相等性比較的檢查](#improved-checks-for-equality-comparisons-on-structural-classes)
* [用於簡化 `if` 運算式常見模式的全新函式](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [支援 Unicode 碼位](#support-for-unicode-code-points)
* [支援無需 webpack 的瀏覽器應用程式](#support-for-browser-applications-without-webpack)
* [適用於 Kotlin/Wasm 瀏覽器測試的全新 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform 的全新編譯方案](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform 程式庫的全新發布格式](#new-publication-format-for-kotlin-multiplatform-libraries)
* [全新 Node.js 工具鏈佈建](#new-node-js-toolchain-provisioning)
* [未使用的傳回值檢查器的全新 DSL 屬性](#new-dsl-properties-for-the-unused-return-value-checker)

## 語言 {id="language"}

Kotlin 2.5.0 穩定了先前版本中導入的多個語言特性。它還引入了實驗性的伴生擴充與伴生區塊，以及完整值類別。

### 穩定的語言特性 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0–2.4.0 以
[Experimental](components-stability.md#stability-levels-explained) 形式推出了數個語言特性。我們很高興地宣布，以下特性在此版本中已達到
[Stable](components-stability.md#stability-levels-explained)：

* [改進的編譯期常數](properties.md#compile-time-constants)。
* [`@IntroducedAt` 註解](java-to-kotlin-interop.md#overloads-generation)，
  用於為可選參數產生基於版本的多載。
* [未使用的傳回值檢查器](unused-return-value-checker.md)，現已預設在
  `check` 模式下啟用。
* `only-syntax` 模式下的[基於名稱解構](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，目前已成為預設行為。

  在此模式下，現有的解構語法 `val (x, y)` 保持其基於位置的行為，而新語法
  `(val x, val y)` 則執行基於名稱的解構。您可以在此影片中了解該特性的概覽：

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### 伴生擴充與伴生區塊 {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 引入了伴生擴充 (companion extensions) 與伴生區塊 (companion blocks)。

以往，若要宣告能透過型別名稱直接存取的擴充、函式與屬性，該型別必須定義一個伴生物件 (companion object)。伴生擴充與伴生區塊移除了這項限制，允許您：

* 藉由在頂層擴充宣告加上 `companion` 修飾詞來宣告伴生擴充，即使被擴充的型別並未宣告伴生物件也是如此。
* 在類別或介面內的 `companion {}` 區塊中宣告函式與屬性，而無需建立物件執行個體。在支援 static 成員的平台上，編譯器會將這些宣告產生為 static 成員。因此，在 JVM 上您不需要為它們加上 `@JvmStatic` 註解。

以下範例示範如何將 `UnitX` 宣告為伴生擴充，並在伴生區塊中宣告 `Zero`：

```kotlin
// 將 UnitX 宣告為伴生擴充
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // 在伴生區塊中宣告 Zero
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

有關設計的更多資訊，請參閱該特性的
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)。您也可以在我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)中閱讀此特性的相關內容。

伴生擴充與區塊處於 [Experimental](components-stability.md#stability-levels-explained) 階段。若要啟用，請在組建檔案中新增以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        // 啟用伴生區塊與擴充
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")

        // 僅啟用伴生區塊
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
                    <!-- 啟用伴生區塊與擴充 -->
                    <arg>-Xcompanion-blocks-and-extensions</arg>

                    <!-- 僅啟用伴生區塊 -->
                    <!-- <arg>-Xcompanion-blocks</arg> -->
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) 提供您的回饋。

### 完整值類別 {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 若要深入了解完整值類別 (full value classes) 以及它們與 JVM 上的
> [Project Valhalla](https://openjdk.org/projects/valhalla) 如何關聯，請參閱我們的
> [部落格文章](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/)。
>
{style="note"}

在 Kotlin 2.5.0 之前，[內嵌值類別 (inline value classes)](inline-classes.md) 僅允許針對單一值建立自訂包裝型別。如果某個型別需要多個屬性，您必須使用一般類別或資料類別 (data class)。然而，對於這些類別，即使兩者所包含的資料完全相同，仍可透過其參照來區分不同執行個體，即使這種區分對該型別毫無意義。這可能會限制執行時期的最佳化，並導致程式碼非必要地依賴物件參照是否維持同一性。

Kotlin 2.5.0 引入了對完整值類別的實驗性支援。這允許您定義各個屬性共同構成該值且個別執行個體的識別性並不重要的型別。例如，您可以宣告一個完整值類別 `Complex` 來表示包含實部與虛部屬性的複數：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

與資料類別類似，編譯器會自動為完整值類別產生 `equals()`、`hashCode()` 與 `toString()` 函式。然而：

* 不會產生 `componentN()` 函式。相反地，您可以使用無需 opt-in 的
  [基於名稱解構](destructuring-declarations.md#name-based-destructuring)。
* 不會產生 `copy()` 函式。在未來的版本中，您將能夠改用 `copy vars`。如需更多資訊，請參閱 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)。

有關完整值類別與資料類別之間差異的更多資訊，請參閱 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes)。

#### 抽象值類別 {id="abstract-value-classes"}

完整值類別也可以是抽象的。與[介面](interfaces.md)不同，它們可以定義在建構每個子類別執行個體時都會執行的初始化邏輯。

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

#### 值物件 {id="value-objects"}

您可以宣告不含屬性的完整值類別。這些被稱為*值物件 (value objects)*，適用於表示僅有一種可能值且無識別性的型別，例如狀態或權杖。例如：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

如需更多資訊，請參閱 KEEP 中關於[值物件](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects)的章節。

#### 如何啟用 {id=how-to-enable-full-value-classes}

此特性為 [Experimental](components-stability.md#stability-levels-explained)。若要啟用，請在組建檔案中新增以下編譯器選項：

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

### 針對結構化類別改善相等性比較的檢查 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 針對涉及資料類別、資料物件、final 值類別與列舉類別（統稱為*結構化類別*）的相等性比較引入了額外的分析。

編譯器會對這些類別套用嚴格的相等性檢查，根據運算元的已知型別回報始終傳回 `false`（針對 `==`）或始終傳回 `true`（針對 `!=`）的比較。這些檢查有助於發現諸如將向量與點進行比較的錯誤，即使這兩個類別具有相同的屬性：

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
        // Vector 正與 Point 進行比較。
    }
    // ...
}
```

若要啟用此特性，請在組建檔案中新增以下編譯器選項：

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

如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)。

## 標準庫 {id="standard-library"}

在此版本中，Kotlin 標準庫新增了用於簡化 `if` 運算式的實驗性函式，同時新增對 Unicode 碼位的實驗性支援。

### 全新數學常數 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.math` 套件中引入了 `TAU` 常數。

`TAU` 是一個型別為 `Double` 的編譯期常數，表示圓周長與半徑的比值。它等於 `2 * PI`，約為 6.28319。由於一個完整的圓是 `TAU` 弧度，您可以使用它來表示圓的任何分數部分。例如，四分之一圈就是 `TAU / 4` 弧度。

`TAU` 能使某些數學運算式更易閱讀，且您不必自行宣告 `2 * PI` 常數。

### 用於簡化 `if` 運算式常見模式的全新函式 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 引入了新的標準庫函式，允許您在傳回 `Boolean` 值之前對其進行檢查，或根據該值產生可為 null 的結果。

先前，這些模式需要撰寫包含 `else` 分支的明確 `if` 運算式。現在您可以透過以下函式加以簡化：

* `onTrue()`：當 `Boolean` 為 `true` 時執行指定的程式碼區塊，並傳回原始的 `Boolean` 值。
* `onFalse()`：當 `Boolean` 為 `false` 時執行指定的程式碼區塊，並傳回原始的 `Boolean` 值。
* `ifOrNull()`：當 `Boolean` 為 `true` 時執行指定的程式碼區塊並傳回其結果；若值為 `false` 則不執行該區塊並傳回 `null`。

這些函式處於 [Experimental](components-stability.md#stability-levels-explained) 階段，需要使用 `@OptIn(ExperimentalStdlibApi::class)` 註解或 `-opt-in=kotlin.ExperimentalStdlibApi` 編譯器選項進行 opt-in。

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

    // 使用 ifOrNull() 函式在 tags 包含 "wasm" 時傳回訊息
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0" validate="false"}

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) 提供您的回饋。

### 支援 Unicode 碼位 {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.text.unicode` 套件中引入了 `CodePoint` 內嵌值類別及相關 API。這讓您能夠跨平台處理 Unicode 碼位 (Unicode code points)。

在 Kotlin 中，`Char` 表示單一 UTF-16 代碼單元 (code unit)。然而，某些 Unicode 碼位需要兩個 `Char` 值（稱為代理對，surrogate pair）。當程式將字串作為 `Char` 值的序列進行反覆運算時，會將代理對的每一半作為獨立元素處理。

`CodePoint` 值類別表示一個 Unicode 碼位，並以 `Int` 作為其底層型別來儲存其整數值。它提供存取各種屬性的途徑，例如表示該碼位所需的 UTF-16 代碼單元數量、其 Unicode 類別，以及它是否為字母、數字或空白字元。

新 API 允許您計算和遍歷碼位、轉換大小寫，以及在文字中附加、插入、替換或刪除碼位。您還可以比較碼位、執行算術運算、建立範圍，並雙向遍歷文字。文字 API 仍繼續使用 UTF-16 代碼單元偏移量作為位置。

這些 API 處於 [Experimental](components-stability.md#stability-levels-explained) 階段，需要使用 `@OptIn(ExperimentalUnicodeApi::class)` 註解或 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 編譯器選項進行 opt-in。

如需更多資訊，請參閱該特性的
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 新增了對 Java 28 位元組碼的支援，以及用於擷取可呼叫成員之宣告容器的新 `container` 屬性。

### 擷取可呼叫成員的容器 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

先前沒有公開 API 可以取得宣告屬性或函式參照的類別。對於一般成員，唯一的選擇是將其轉換為內部類別，例如
`((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin`。對於在 `companion` 區塊中宣告的成員，根本無法取得其容器。

Kotlin 2.5.0 在
[`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) 介面中新增了 `container` 屬性，可讓您直接擷取任何 `KProperty` 或 `KFunction` 的宣告容器：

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

對於類別、介面或物件的成員，該屬性會傳回對應的 `KClass`。對於頂層宣告，它會傳回檔案類別；而對於區域函式與區域委託屬性，它會傳回 `null`。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

在 Kotlin 2.5.0 中，SwiftPM 匯入現已進入 Beta 版。本版本還引入了適用於 Kotlin Multiplatform 的實驗性編譯方案，以及可大幅縮減已發布多平台程式庫大小的全新發布格式。

### SwiftPM 匯入現已進入 Beta 版 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[將 SwiftPM 相依性新增至 Kotlin Multiplatform 專案](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)的機制現已進入 Beta 版。它允許整合常見的 iOS 原生 SDK（例如 Firebase 或 Google Maps），並支援發布依賴 Swift 套件的 KMP 程式庫。

接下來將進行穩定化並處理使用者回饋，因此請將發現的問題回報至
[YouTrack](https://kotl.in/issue)，或在[專用 Slack 頻道](https://kotlinlang.slack.com/archives/C09TW68099C)中尋求協助。

### Kotlin Multiplatform 的全新實驗性編譯方案 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 針對 Kotlin Multiplatform (KMP) 引入了一種實驗性編譯方案，使編譯器處理通用原始碼集 (common source sets) 的方式與 IDE 更加一致。這項變更可防止通用程式碼意外解析為平台特有的宣告、提高多載解析與型別推論的一致性，並讓我們能夠為通用原始碼集實作累加編譯。若要進一步了解 KMP 分離編譯以及如何試用，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)。

### Kotlin Multiplatform 程式庫的全新發布格式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 為 Kotlin Multiplatform 程式庫引入了一種全新的發布格式，可大幅縮減已發布程式庫的大小。新格式將平台產物（JVM 與 Android 除外）發布為單一 `.kar` 封存檔，這是一個另外經過 XZ 壓縮的 ZIP 封存檔。

這項變更解決了 Maven Central 近期推出的
[發布大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)問題。使用新格式後，新增目標不再會建立新檔案，因此發布大小不會大幅增加。在某些情況下，整體的發布體積甚至比先前單一目標的體積還要小。例如，對於 [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 程式庫，整個多模組專案的發布產物集從 7,539 個檔案、91 MB 減少至 1,036 個檔案、23 MB。

若要為特定模組啟用新格式，請在該模組的組建指令碼中進行設定：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

或者，若要在專案的所有模組中啟用它，請在 `gradle.properties` 檔案中新增以下屬性：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

雖然以新格式發布仍處於 [Experimental](components-stability.md#stability-levels-explained) 階段，但所有專案都已經支援使用此類產物。這項變更僅與程式庫作者相關，不影響應用程式開發人員。

請在 [YouTrack](https://kotl.in/issue) 分享您的回饋並回報任何問題。

### JVM 目標的通用程式碼累加編譯 {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 為同模組內以 JVM 為目標的通用程式碼引入了實驗性的累加編譯。

先前，當您在包含 JVM 或 Android 目標的多平台模組中修改通用程式碼時，Gradle 會以非累加方式重新編譯整個模組。這是必要的，因為在累加編譯期間，`commonMain` 可能會錯誤地看見來自平台原始碼集（如 `jvmMain`）的宣告，導致累加組建產生與全新組建 (clean build) 不同的結果。

現在，編譯器會持續追蹤每個宣告來自哪個原始碼集。當您修改通用程式碼時，只有受影響的檔案會被重新編譯，且通用程式碼仍然無法存取平台特有的宣告。因此，累加組建的行為與全新組建完全相同，同時保持快速。

若要試用，請在 `gradle.properties` 檔案中新增以下屬性：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

對於 JVM 和 Android 目標，此特性啟用了在通用程式碼發生變更的模組中對受影響檔案的累加重新編譯。如果變更也影響到了相依模組，[全新的實驗性編譯方案](#new-experimental-compilation-scheme-for-kotlin-multiplatform)可確保累加重新編譯的正確性。

歡迎在 [YouTrack](https://kotl.in/issue) 提供您的回饋。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 新增了對 Xcode 27 的支援，並透過全新的 Gradle DSL 和 SwiftPM 套件產生將 Swift 匯出晉升為 Beta 版。

### 支援 Xcode 27 與原生目標支援變更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

從 Kotlin 2.5.0 開始，Kotlin/Native 編譯器支援 Xcode 27.0——Xcode 的最新穩定主要版本。

您現在可以更新您的 Xcode 並存取最新的 API，以繼續在 Apple 作業系統上開發您的 Kotlin 專案。

因此，`watchosArm32` Kotlin/Native 目標的棄用層級已提升為錯誤 (error)，因為 Apple 在最新的 Xcode 版本中已不再支援 32 位元的 watchOS 目標。

本版本還延續了對基於舊款 Intel 晶片的 Apple 目標（`macosX64`、`tvosX64` 與 `watchosX64`）的棄用週期。現在，編譯器在處理這些目標時會發出錯誤。

此外，Intel 晶片上的 macOS (x86_64) 不再是 Kotlin/Native 編譯器支援的主機環境。若要為 Apple 目標建置，請使用 Apple 晶片 (ARM64) 上的 macOS 主機。如果您尚無法切換主機，請留在先前的 Kotlin 版本。

如需更多資訊，請參閱 [Kotlin/Native 目標支援](native-target-support.md)。

### Swift 匯出進入 Beta 版並提供全新 Gradle DSL {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，Swift 匯出晉升至 [Beta](components-stability.md#stability-levels-explained)，並獲得了更符合人體工學的 Gradle DSL。新的 DSL 減少了重複並提高了組態的重複使用性，使您可以更輕鬆地將 Kotlin 程式碼暴露給 Swift。

主要變更如下：

| 特性 | 變更前 | 變更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| 入口點 | `swiftExport {}` | `export { swift {} }` |
| 收合規則屬性 | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 匯出宣告的相依性 | `export(project(":subproject")) {}` | 自動匯出；無需明確寫出 `export()` |
| 覆寫相依性組態 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 編譯器引數 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 已移除 |

以下是使用新 Swift 匯出 DSL 的完整組建組態：

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 當將 ":subproject" 作為 ":shared" 的相依性匯出時，
    // 會使用此設定
    export {
        swift {
            // 設定根模組名稱
            moduleName = "Subproject"

            // 設定收合規則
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

            // 設定收合規則
            // 從產生的 Swift 程式碼中移除套件前綴
            rootPackage = "com.example.sandbox"

            // 為此模組啟用 Xcode 整合
            xcodeIntegration {
                // 設定外部模組匯出
                configure(libs.utils) {
                    // 可選：覆寫匯出的模組名稱
                    moduleName = "Utils"
                    // 可選：覆寫匯出相依性的收合規則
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

此外，Swift 匯出組態現在支援發布：如果程式庫作者提供了選項覆寫，Gradle 會在 Swift 匯出期間自動取用並套用它們。

若遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 中回報，或[申請邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)以加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 頻道。

### 透過 Swift 匯出產生 SwiftPM 套件 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，您可以設定 Swift 匯出以產生自包含的 Swift 套件，作為直接整合的替代方案供原生 Apple 應用程式（iOS、macOS 等）使用。請注意，您目前尚無法在**匯入** Swift 套件的專案中使用此機制。對匯入 Swift 套件專案的支援計畫於 Kotlin 2.5.20 中推出。如需更多資訊，請參閱 [KT-90005](https://youtrack.jetbrains.com/issue/KT-90005)。

若要啟用 Swift 套件產生，請在組建指令碼中使用 `export.swift.swiftPackageIntegration` DSL。詳情請參閱 [Swift 匯出文件](native-swift-export-setup.md#swift-package-generation)。

## Kotlin/Wasm {id="kotlin-wasm"}

從 Kotlin 2.5.0 開始，Kotlin/Wasm 達到穩定版 (Stable)。本版本還縮減了 suspend lambda 的二進位檔大小、支援瀏覽器應用程式的無 webpack 模式，並將全新的瀏覽器測試 DSL 延伸到 `wasmJs` 目標。

### Kotlin/Wasm 已穩定 {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

從 Kotlin 2.5.0 開始，Kotlin/Wasm 已達到 [Stable](components-stability.md#stability-levels-explained)，可供正式環境使用。

與 Beta 版相比，穩定版 Kotlin/Wasm 縮減了產生的二進位檔大小，使 Kotlin/Wasm 應用程式載入速度更快。它還使 Kotlin/Wasm 的語意與其他 Kotlin 目標保持一致，因此相同的程式碼無論在何處執行，都能表現出一致的行為。

穩定的 Kotlin/Wasm API 遵循 [Kotlin 相容性規則](kotlin-evolution-principles.md#incompatible-changes)。如果需要進行破壞性變更，我們將提供平滑的遷移途徑，讓您有時間更新程式碼。穩定化範圍不包括[與 JavaScript 的互通性](wasm-js-interop.md)、[WebAssembly 元件模型支援](wasm-overview.md#webassembly-component-model)，或用於常規 WebAssembly 互通性的 [`@WasmImport` 和 `@WasmExport` 註解](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)。它們仍在演進中，可能會在未來版本中發生變更。

若要開始使用，請[使用 Compose Multiplatform 建構 Web 應用程式](wasm-get-started.md)或[搭配 WASI 執行 Kotlin/Wasm 應用程式](wasm-wasi.md)。歡迎在 [#webassembly Slack 頻道](https://kotlinlang.slack.com/archives/CDFP59223)中分享您的回饋，或在 [YouTrack](https://kotl.in/issue) 中回報問題。

### 縮減 suspend lambda 的二進位檔大小 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 將[適用於 lambda 的類別共享機制](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces)延伸到了 suspend lambda。編譯器現在會針對相同形狀的 lambda 重複使用共享類別，而不是為每個 suspend lambda 產生獨立類別。這種做法使已部署的 Kotlin/Wasm 應用程式二進位檔大小平均減少 3%–4%。

由於此變更引入了更多動態呼叫，可能會影響執行階段效能。如果您遇到任何問題，請在我們的[問題追蹤器](https://youtrack.jetbrains.com/issue/KT-87125)中回報。

### 支援無需 webpack 的瀏覽器應用程式 {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

先前，Kotlin/Wasm 的 `browser {}` 環境使用 webpack 將應用程式打包以供分發，並使用開發伺服器來執行它。Webpack 主要用於打包 npm 相依性，但 Kotlin/Wasm 應用程式通常只有少數相依性。您可能也更偏好其他打包工具或自訂設定。

Kotlin 2.5.0 引入了一種基於 ES 模組與 [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) 的替代模式。分發任務會將編譯後的檔案與 npm 相依性複製到專用目錄中，並產生一個 import map。您可以按原樣部署結果，或使用任何打包工具進一步處理。若要啟用此模式，請在組建檔案中新增以下內容：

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

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) 提供您的回饋。

### 用於瀏覽器測試的全新 DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 引入了[適用於 Kotlin/JS 瀏覽器測試的實驗性 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)，以取代已棄用的 Karma 測試執行器。Kotlin 2.5.0 為 `wasmJs` 目標啟用了相同的 DSL。

先前，您只能透過 Karma 在瀏覽器中執行 Kotlin/Wasm 測試。使用新 DSL 後，Kotlin Gradle 外掛程式會使用 [Playwright](https://playwright.dev/) 作為瀏覽器驅動程式與分發管理器，支援 Chromium、Firefox 及 WebKit (Safari) 瀏覽器引擎。您無需手動安裝瀏覽器。

若要試用用於瀏覽器測試的新 DSL，請在 `wasmJs {}` 與 `js {}` 目標的 `browser {}` 區塊內新增 `test {}` 區塊，並使用 `@OptIn(ExperimentalJsTestDsl::class)` 註解進行 opt-in：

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

                // 僅在 CI 中以無外觀 (headless) 模式執行瀏覽器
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

您無法在同一個目標中同時使用新的 `test {}` 區塊與 `testTask { useKarma { } }` 區塊。若要遷移，請移除 Karma 組態並改為啟用相應的瀏覽器執行器。如需更多資訊，請參閱[在瀏覽器中執行 Kotlin/Wasm 程式碼測試](wasm-run-tests.md)。

用於瀏覽器測試的新 DSL 正在積極開發中。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) 提供您的回饋。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 新增了 `es2020` 編譯目標、用於 npm 相依性的全新 DSL、Node.js 工具鏈改進，以及全新的 TypeScript 產生架構。

### 全新 ES2020 目標 {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 在 Kotlin/JS 編譯器與 Gradle 外掛程式中新增了 `es2020` 目標。先前僅提供 `es5` 和 `es2015` 目標，且在以 ES2015 為目標時，必須個別啟用對諸如 `BigInt` 等較新 JavaScript 特性的支援。透過以 ES2020 為目標，您無需額外設定即可使用直到 ECMAScript 2020 為止所有受支援的 JavaScript 特性（包括 `BigInt`）。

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

Kotlin 2.5.0 引入了用於直接宣告 npm 相依性的專用 DSL，並提供延遲指定版本和本機套件的選項。

除了改善使用者體驗外，新 DSL 還避免了外掛程式依賴已棄用的 Gradle 內部 API、改進了設定免除 (configuration avoidance)，並為 Kotlin/JS 與 Kotlin/Wasm 專案中的 [Gradle 隔離專案 (isolated projects)](https://docs.gradle.org/current/userguide/isolated_projects.html) 支援奠定了基礎。

先前，您需要將 `npm()` 函式建立的相依性與 Maven 相依性一同傳遞至 Gradle 組態，例如 `implementation(npm("cowsay", "^1.0.0"))`。Gradle 組態本是為發布至 Maven 存放庫的相依性而設計的，因此 Gradle 並不知道如何處理 npm 套件。先前支援它們需要使用 Gradle 內部 API，且組態型別毫無作用：`implementation`、`api`、`compileOnly` 與 `runtimeOnly` 的行為完全相同。有了新 DSL，npm 相依性的解析不再依賴 Gradle 組態。

新 DSL 允許您直接在原始碼集的 `dependencies {}` 區塊中宣告 npm 相依性。您呼叫的函式決定了該相依性最終進入所產生 `package.json` 檔案的哪一個欄位：

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // 進入 package.json 的 dependencies
            npm("lodash", "^4.17.21")
            // 進入 package.json 的 devDependencies
            npmDev("webpack-bundle-analyzer", "^4.10.2")
        }
    }
}
```

現在將 npm 相依性新增至 Gradle 組態會觸發棄用警告，且 IDE 會提供快速修正為您移除該組態包裝函式。其他 `package.json` 欄位的函式已重新命名以保持一致：

| 已棄用的函式 | 新函式 | 說明 |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | 不支援基於檔案的相依性。 |

新函式也接受 `Provider<String>` 版本。對於本機套件，`npm()`、`npmDev()` 和 `npmOptional()` 函式接受 `File` 位置。

例如，您可以將 Gradle 版本目錄 (version catalog) 用於 npm 相依性版本：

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

編譯作業現在會收集其所使用的所有原始碼集（例如 `commonMain`、`webMain` 和 `jsMain`）中的 npm 宣告。因為 `package.json` 欄位中每個套件只能列出一次，外掛程式會按以下方式合併重複的宣告：

* 相同的宣告會被去重。
* 位置指定符（如 `file:`、`git:` 或 tarball URL）無法合併，因此外掛程式會在單一診斷中回報它們，列出每個衝突及其來源原始碼集。

如需更多資訊，請參閱 [npm 相依性](js-project-setup.md#npm-dependencies)。

### 全新預設 Node.js 版本 {id="new-default-node-js-version"}
<secondary-label ref="js"/>

對於 Kotlin/JS 專案，Kotlin Gradle 外掛程式會自動在主機上下載並安裝 Node.js 環境。在此之前，它預設使用 Node.js 24.16.0。該版本隨附了受[憑證安全事件](https://emudhra.com/en/post/certificate-security-incident)影響的 eMudhra 根憑證，導致組建最終信任了遭到入侵的憑證。

從 Kotlin 2.5.0 開始，外掛程式預設使用 Node.js 24.22.1，該版本已不再包含受影響的憑證。無需額外變更：在您更新至 Kotlin 2.5.0 後，您的專案會自動採用新的預設版本。

如果您需要其他 Node.js 版本，您仍然可以針對子專案或整個專案[明確設定它](js-project-setup.md#change-node-js-version)。

### 全新 Node.js 工具鏈佈建 {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了 Node.js 工具鏈，這是 Kotlin Gradle 外掛程式下載與安裝 Node.js 的全新方式。該工具鏈在由整個組建共享的 Gradle build service 中執行，它具備以下特點：

* 直接從 [Node.js 官方網站](https://nodejs.org/dist)下載 Node.js 發行版本，無需設定 Gradle 存放庫。
* 預設將發行版本安裝在 Kotlin 使用者主目錄中（`~/.kotlin/toolchains/nodejs`）。每個版本與平台的發行版僅下載一次。電腦上的所有組建（包含平行執行的組建）均共用同一個發行版本。
* 僅在任務需要 Node.js 可執行檔時才進行安裝設定。

先前，外掛程式透過根專案設定 Node.js：子專案在設定階段 (configuration time) 使用它，且發行版本是透過外掛程式即時新增與移除的臨時 Ivy 存放庫解析為相依性。這種設計破壞了隔離專案，並與集中式存放庫宣告發生衝突。

#### 啟用 Node.js 工具鏈 {id="enable-the-node-js-toolchain"}

若要啟用 Node.js 工具鏈，請在 `settings.gradle.kts` 檔案中套用 `org.jetbrains.kotlin.ecosystem` settings 外掛程式，並明確註冊工具鏈服務。

由於 Node.js 工具鏈 DSL 處於 [Experimental](components-stability.md#stability-levels-explained) 階段，請使用 `@OptIn(ExperimentalNodeJsToolchainDsl::class)` 進行 opt-in：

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

若要使用主機上已安裝的 Node.js 執行個體（例如在離線建置環境中），請改選預安裝服務。如果您沒有設定明確路徑，外掛程式會使用 `PATH` 中的 `node`：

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

工具鏈組態僅在組建層級可用，因此子專案無法宣告衝突的工具鏈選項。如果您先前曾手動使用 `repositoriesMode = PREFER_SETTINGS` 宣告 Ivy 存放庫作為因應措施，現在可以將其移除。

在您啟用工具鏈之前，專案將繼續使用先前的根專案設定。`NodeJsEnvSpec` 設定（如 `version` 和 `download = false`）仍可繼續適用於 Kotlin/JS 和 Kotlin/Wasm 目標。

#### 選擇 Node.js 版本 {id="select-a-node-js-version"}

Kotlin 2.5.0 新增了 `kotlin.defaultNodeJsVersion` Gradle 屬性，此屬性會變更 Node.js 工具鏈以及先前根專案設定的預設 Node.js 版本：

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

Node.js 工具鏈目前會忽略 `NodeJsEnvSpec.version` 設定（先前的機制仍支援該設定）。在未來版本中，我們計畫允許按操作選擇 Node.js 版本。例如，一個版本用於解析 npm 相依性，另一個版本用於執行測試。

如需更多資訊，請參閱 [Node.js 工具鏈佈建](js-project-setup.md#node-js-toolchain-provisioning)。
歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) 提供您的回饋。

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

此類程式碼可以編譯成功，但在 JavaScript 中並未完全支援。如果您將該執行個體向上轉型 (upcast) 為 suspend 函式介面，JavaScript 會將該值視為普通函式，導致該呼叫在執行時期擲出 `TypeError`：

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

為了使這項限制在編譯期可見，Kotlin 2.5.0 引入了一項診斷，會在每個實作 suspend 函式介面的 Kotlin/JS 類別上回報警告。

然而，直接叫用該執行個體而不將其轉換為 suspend 函式介面是合法的用法，且能如預期運作：

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正常運作
    task()         // 正常運作
}
```

由於編譯器會對所有類似情況回報診斷，如果您確定您的使用情境不涉及型別轉換，可以隱藏該警告：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

否則，請改用包含常規方法的一般類別或 suspend lambda。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) 提供您的回饋。

### 全新 TypeScript 產生架構 {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

在 Kotlin 2.5.0 中，我們重構了 TypeScript 產生機制。現在改用獨立的 Analysis API，而不是直接從 JS IR 編譯器產生宣告。這項變更讓我們能夠引入兩項新特性：

* [將 Kotlin 型別別名匯出至 TypeScript](#export-kotlin-type-aliases-to-typescript)
* [將 KDoc 註解匯出至 TypeScript 宣告檔案](#export-of-kdoc-comments-to-typescript-declaration-files)

新的 TypeScript 架構已預設啟用。如果您遇到任何問題，可以在 `gradle.properties` 檔案中新增以下內容將其停用：

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

如果停用新的 TypeScript 產生架構，KDoc 與型別別名匯出功能將無法使用。

#### 將 Kotlin 型別別名匯出至 TypeScript {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

只要[型別別名](type-aliases.md)所指向的型別是可匯出的，您現在可以使用 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 註解來標記該型別別名。編譯器會產生相符的 TypeScript 型別別名，因此您可以在 Kotlin 與 TypeScript 中使用相同的簡短名稱，而不必重複冗長的底層型別：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

產生的宣告檔案會保留 `Catalog` 名稱：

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

先前，在產生宣告檔案期間所有說明文件註解都會遺失，導致匯出的 API 在 TypeScript 中缺乏說明。啟用新選項後，TypeScript 程式庫使用者在 IDE 中將能看到與 Kotlin 使用者相同的說明、參數解釋與範例。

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

產生 `.d.ts` 宣告檔案時，說明文件現在得以保留：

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

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) 提供您的回饋。

### 支援向絕對非空型別進行型別轉換 {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 現在支援在 Kotlin/JS 中轉換為[絕對非空型別 (definitely non-nullable types)](generics.md#definitely-non-nullable-types)（例如 `T & Any`），使此行為與 Kotlin/JVM 及 Kotlin/Native 保持一致。

先前，當您在 Kotlin/JS 中將 `null` 轉換為任何非空型別時會擲出 `ClassCastException`，因此通用程式碼在 JS 上的行為可能會有所不同。現在，轉換 `null` 值失敗時會擲出 `NullPointerException`：

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // 擲出 NullPointerException
    castToNonNull<String?>(null)
}
```

新行為已預設啟用。這是一項破壞性變更，因此請更新所有針對此類轉換擷取 `ClassCastException` 的程式碼。

### 將型別匯出為 TypeScript `unknown` {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 允許編譯器在 `.d.ts` 宣告檔案中為 `dynamic`、`Any` 以及隱式匯出的型別產生 TypeScript
[`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型別，以提高型別安全性。

先前，此類宣告在 TypeScript 端會顯示為 `any`，這會停用型別檢查並掩蓋不安全的使用方式。使用 `unknown` 型別後，TypeScript 要求使用者在使用該值之前先進行型別縮窄 (narrowing)，因此錯誤會在編譯期而非執行時期顯現。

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

例如，考慮以下標有 `@JsExport` 的 Kotlin 宣告：

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

它現在會產生以下 TypeScript 宣告：

```typescript
// TypeScript
declare function parseConfig(raw: unknown): NonNullable<unknown>;
```

由於這項變更會影響產生的宣告，程式庫使用者可能需要新增明確的型別檢查。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) 提供您的回饋。

### 整數除以零檢查 {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了針對整數除以零的新檢查，使該操作會擲出 `ArithmeticException` 錯誤。這使該行為與 Kotlin/JVM 和 Kotlin/Native 編譯器處理此類情況的方式保持一致。

先前，Kotlin/JS 在除以零時會靜默傳回 `0`，因為 JavaScript 會將 `1 / 0` 求值為 `Infinity`，編譯器隨後透過按位操作截斷該結果。因此，通用程式碼在 JS 上可能會產生不同的結果，且錯誤並不明顯。

這項新檢查處於 [Experimental](components-stability.md#stability-levels-explained) 階段。若要啟用，請在 `build.gradle.kts` 檔案中新增 `-Xinteger-division-check` 編譯器選項：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xinteger-division-check")
        }
    }
}
```

此檢查會在每次整數除法運算中新增比較，因此會帶來些許執行時期額外負擔。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) 提供您的回饋。

## Gradle {id="gradle"}

Kotlin 2.5.0 與 Gradle 8.14 至 9.8.1 完全相容。您也可以使用直到最新 Gradle 發行版本的 Gradle 版本。但是請注意，這樣做可能會導致棄用警告，且某些新的 Gradle 特性可能無法運作。

### 支援的最低 AGP 版本提升至 8.8.2 {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

從 Kotlin 2.5.0 開始，支援的最低 Android Gradle 外掛程式版本為 8.8.2。

### 全新 Kotlin settings 外掛程式 {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了適用於 Gradle 的全新 Kotlin settings 外掛程式。該外掛程式簡化了在父 Gradle 專案與子專案之間設定共用設定的流程。

初始版本僅支援實驗性的 [Node.js 工具鏈服務](#new-node-js-toolchain-provisioning)。未來的 Kotlin 版本將新增對更多特性的支援。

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

### 未使用的傳回值檢查器的全新 DSL 屬性 {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了 `returnValueCheckerMode` 與 `returnValueCheckerModeForTests` Gradle DSL 屬性，用於設定[未使用的傳回值檢查器](unused-return-value-checker.md)。

`returnValueCheckerMode` 屬性控制檢查器在主要原始碼集上使用的模式。您可以使用 `returnValueCheckerModeForTests` 針對非主要原始碼集單獨設定檢查器。例如，在大型專案中導入檢查器時，您可以暫時對測試停用該檢查器。

如果您未設定 `returnValueCheckerModeForTests` 屬性，它會使用 `returnValueCheckerMode` 屬性的值。

若要變更檢查器使用的模式，請在 `build.gradle.kts` 檔案中新增以下內容：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 針對主要原始碼集使用完整模式
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // 針對非主要原始碼集停用檢查器
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## 建置工具 API (Build tools API) {id="build-tools-api"}

在 Kotlin 2.5.0 中，Kotlin Gradle 外掛程式預設針對 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元資料目標使用建置工具 API (BTA)。BTA 還會在整個組建工作階段期間保留編譯器快取。

### Kotlin/JS、Kotlin/Wasm、Kotlin 元資料預設啟用 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

在 Kotlin 2.4.20 中，BTA [開始支援 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元資料](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)。

在 Kotlin 2.5.0 中，Kotlin Gradle 外掛程式中的 Kotlin/JS、Kotlin/Wasm 與 Kotlin 元資料目標現在預設使用 BTA。

如果您在採用此變更時遇到任何問題，可以使用以下 Gradle 屬性停用個別目標：

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### 編譯器快取在整個組建工作階段中持續保留 {id="compiler-caches-persist-for-the-entire-build-session"}

從 Kotlin 2.5.0 開始，BTA（以及 Kotlin Gradle 外掛程式）會在整個組建工作階段中保留編譯器快取。先前，它會在工作階段內的每個組建操作後將其清除。

這項變更可以加快編譯速度，但在組建工作階段期間會略微增加記憶體消耗。在我們針對 Ktor 專案進行的效能基準測試中，此變更使編譯速度加快了 5–10%：平均耗時 20 秒，而先前為 22 秒。該基準測試執行了除 Kotlin/Native 任務之外的所有 `compile*` 任務，因為 Kotlin/Native 不使用 Kotlin daemon。

如果您的專案因此面臨記憶體壓力，請[增加 Kotlin daemon 的堆積大小](kotlin-daemon.md#memory-management)。

若遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 中回報。

## Kotlin 編譯器 {id="kotlin-compiler"}

Kotlin 2.5.0 在 `klib` 編譯期間為函式內嵌帶來了更多改進，並提升了型別推論的效能。

### 在 klib 編譯期間實現一致的跨模組函式內嵌 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0 在 `klib` 編譯期間啟用了[跨 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 的一致模組內函式內嵌](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)。在不同的 Kotlin 平台之間保持一致的函式內嵌，使得維持相容性保證變得更加容易。

Kotlin 2.4.0 還引入了在 `klib` 編譯期間對**跨模組**內嵌的支援，確保專案中的所有 inline 函式都能一致地被內嵌。Kotlin 2.5.0 預設啟用跨模組內嵌。

如果在此功能中遇到未預期的問題，你可以使用以下命令列編譯器選項將其停用：

```bash
-Xklib-ir-inliner=disabled
```

請在 [YouTrack](https://kotl.in/issue) 中分享你的回饋並回報任何問題。

### 適用於 Gradle 和 Maven 專案的編譯器參照索引 {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

從 Kotlin 2.5.0 開始，Kotlin Gradle 和 Maven 外掛程式預設產生編譯器參照索引（Compiler Reference Index, CRI）。該索引使得 IntelliJ IDEA 在較大型存儲庫中的搜尋功能更有效率，並減少了最慢搜尋作業的耗時。

過去，為了尋找宣告的用法（find usages），IntelliJ IDEA 會分析專案中包含該宣告名稱的每個檔案。搜尋範圍也包括參照具有相同名稱但無關宣告的檔案。現在，Kotlin 編譯器會在組建過程中記錄哪些檔案參照了哪些宣告，並將此資料儲存為 CRI。IntelliJ IDEA 使用該索引從搜尋中排除不可能包含用法的檔案。這不會影響搜尋結果，但可以大幅加快搜尋速度。根據我們的效能基準測試，搜尋時間最多可減少 78.7%，具體取決於專案大小。

Kotlin 僅針對 Kotlin/JVM 編譯支援 CRI 產生。除了在 CI 上執行的建置之外，該功能預設皆為啟用。因此，在多平台專案中，CRI 的涵蓋範圍僅限於 JVM 目標。在 Maven 專案中，CRI 產生還需要[增量編譯](maven-kotlin-compiler.md#enable-incremental-compilation)。

若要明確啟用或停用 CRI 產生，請將 `kotlin.compiler.generateCompilerRefIndex` Gradle 屬性設定為 `true` 或 `false`。

### 改進型別推論效能 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0 透過減少型別推論期間產生的約束數量來提高編譯器效能。以往，複雜的泛型程式碼可能會產生過多的約束，導致編譯或 IDE 分析掛起（卡死）。此變更可能會影響某些邊緣情況下的型別推論，特別是涉及 builder 推論或具有不尋常界限之複雜平台型別的情況。因此，編譯器可能會推論出不同的型別、選擇不同的多載，或回報不同的診斷資訊。這些差異皆屬於本項改進的預期結果。

此功能預設啟用。若要恢復先前的型別推論行為，請使用 `-XXLanguage:-EliminateSecondKindIncorporation` 編譯器選項。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) 中向我們提供回饋。

## Kotlin 編譯器外掛程式 {id="kotlin-compiler-plugins"}

Kotlin 2.5.0 改進了 Lombok 編譯器外掛程式對 Kotlin 類別的支援，並在 kapt 外掛程式中引入了實驗性的直接 Java 虛設常式產生方案。

### Lombok：改進對 Kotlin 類別的支援 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0 擴充了 Lombok 編譯器外掛程式對 Kotlin 類別的支援，使該外掛程式更接近 [Beta](components-stability.md#stability-levels-explained) 穩定狀態，包含：

* **單一 Kotlin 類別上的多個註解**：你現在可以在同一個 Kotlin 類別上組合多個 Lombok 註解。如果多個註解在伴隨物件（companion object）中產生宣告，外掛程式會將它們合併為單一伴隨物件。
* **在 Kotlin 類別上強制執行存取層級**：`AccessLevel.PROTECTED`（例如在 `@Log` 或 `@NoArgsConstructor` 上）現在會對應到 Kotlin 的 `protected` 可見性，使產生的宣告僅在帶有註解的類別及其子類別中可存取。因為 Kotlin 沒有 package-private 可見性，所以現在使用 `AccessLevel.MODULE` 或 `AccessLevel.PACKAGE` 會回報編譯器錯誤。
* **與 Java 相容的 `@EqualsAndHashCode` 語意**：
  * **使用 `canEqual()` 的對稱階層相等性**：對於 open、abstract 和 sealed 類別，以及超型別不是 Any 的類別，外掛程式會在產生 `equals()` 和 `hashCode()` 的同時產生 `canEqual()` 函式，以確保子類別之間的相等性檢查維持對稱。
  * **獨立的 null 雜湊**：產生的 `hashCode()` 函式會為 null 屬性指派專用的常數，防止與零雜湊值（例如 0 或空字串）發生雜湊衝突。
* **支援 `lombok.fieldDefaults.defaultPrivate`**：當 `lombok.config` 設定檔中的 `lombok.fieldDefaults.defaultPrivate` 選項設定為 `true` 時，外掛程式會將沒有明確可見性修飾詞的 Java 欄位視為 private，讓 Kotlin 程式碼透過產生的 getter 和 setter 存取它們。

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

這些更新建立在 Kotlin 2.4.20 的變更之上，該版本引入了直接將 Lombok 註解套用至 Kotlin 類別的支援，包括：

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* 來自 `lombok.extern` 套件的記錄器註解（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2` 以及 `@XSlf4j`）

如需更多詳細資訊與設定選項，請參閱 [Lombok 外掛程式文件](lombok.md)。

### kapt：產生 Java 虛設常式的新方案 {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

為了產生 Java 虛設常式，[kapt](kapt.md) 編譯器外掛程式目前使用 JCTree API 作為中介表示法。此 API 無法保證回溯相容性，並增加了產生正確虛設常式的複雜度，尤其是針對型別。

Kotlin 2.5.0 引入了一種新的虛設常式產生方案，可以直接寫入 Java 原始碼。若要試用新的 direct 方案，請設定 `stubGenerationScheme` 選項：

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

這個新選項處於[實驗性（Experimental）](components-stability.md#stability-levels-explained)階段，JCTree 方案仍為預設值。在未來的版本中，我們計劃將 `direct` 改為預設方案，並逐步棄用 `JCTree` 相依性。

歡迎在我們的問題追蹤器 [YouTrack](https://kotl.in/issue) 中提供回饋。

## 重大變更與棄用 {id="breaking-changes-and-deprecations"}

本節重點介紹重要的重大變更與棄用。如需完整的總覽，請參閱我們的[相容性指南](compatibility-guide-25.md)。

* Kotlin 2.5.0 引入了一項編譯錯誤，作為將執行 Kotlin 編譯器所需的最低 JDK 版本從 JDK 8 提升至 JDK 17 的下一步。我們提升最低要求的 JDK 版本，是為了加快開發速度，並讓編譯器能夠使用需要較新 Java 版本的新程式庫。JDK 17 具有較長的支援週期，有助於我們保持與較新版本 Gradle 和 Maven 的相容性。你可以使用 `-Xallow-pre-17-runtime-jdk` 編譯器選項來繞過此錯誤。該選項將在 Kotlin 2.5.20 中移除，屆時 JDK 17 將成為強制要求。

  如果在升級專案時遇到困難，請在 [YouTrack](https://kotl.in/issue) 上分享你的經驗，或直接在 Kotlin Slack 上聯絡開發人員。[申請邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)以加入 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 頻道。
* 從 Kotlin 2.5.0 開始，[GitHub Releases](https://github.com/jetbrains/kotlin/releases) 和 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上的 Kotlin/Native 預先建置封存檔遵循相同的命名慣例：`kotlin-native-prebuilt-<version>-<platform>`。從 Kotlin 2.6.0 開始，Kotlin/Native 將專門使用此命名慣例。請更新直接從 GitHub 下載這些構件的任何指令碼，以使用新的封存檔名稱。
* 從 Kotlin 2.5.0 開始，編譯器[不再支援 `-language-version=2.0` 或 `-language-version=2.1`](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* 從 Kotlin 2.5.0 開始，與 Android Gradle 外掛程式（AGP）的直接整合已無條件棄用。無論使用哪種 AGP 版本（包括 AGP 8.x），你都會看到棄用警告：
  * 如果你使用 `kotlin-android` 外掛程式，請更新至 AGP 9.0 或更高版本，並改用其[內建的 Kotlin 支援](https://developer.android.com/build/migrate-to-built-in-kotlin)。
  * 在 Kotlin Multiplatform 專案中，如果你搭配 `com.android.application` 和 `com.android.library` 外掛程式使用 `androidTarget` 區塊，請更新至 AGP 9.0 或更高版本。對於程式庫模組，請遷移至 [Google 的 Android 目標外掛程式](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)，並將你的 `androidTarget` 區塊重新命名為 `android`。
* 在 Kotlin 2.5.0 中，對於 Kotlin/Wasm 外部介面中的伴隨物件，編譯器會回報單獨的 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` 錯誤。如果你針對伴隨物件隱藏（suppress）了 `NESTED_CLASS_IN_EXTERNAL_INTERFACE`，請將隱藏設定變更為 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE`。參照此類伴隨物件會產生一個空的 JavaScript 物件。若要保留此行為，請使用 `@JsName("Object")` 為介面加上註解。
* `watchosArm32` Kotlin/Native 目標的棄用層級已提升為錯誤。
* 編譯器在處理已棄用的 `macosX64`、`tvosX64` 和 `watchosX64` 目標時，現在會發出錯誤。
* 從 Kotlin 2.5.0 開始，Kotlin/Native 編譯器不再支援 Intel 晶片（x86_64）上的 macOS 作為主機。若要針對 Apple 目標進行建置，請在 Apple 晶片（ARM64）上使用 macOS 主機，或保留在較早的 Kotlin 版本。
* 從 Kotlin 2.5.0 開始，Android NDK 目標 `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86` 和 `androidNativeX64` 已[被棄用](compatibility-guide-25.md#deprecate-android-ndk-targets)。它們已經有一段時間沒有積極開發，且使用者群較小。我們計劃逐步棄用所有 Android NDK 目標，並最終在 Kotlin 2.5.0–2.6.0 發行週期中移除對它們的支援。
* 從 Kotlin 2.5.0 開始，編譯器不再取用由早於 1.6.0 的編譯器版本（ABI 版本 1.5.0 及更早版本）所產生的 `klib` 構件。如果你的專案相依於此類構件，請更新程式庫或使用支援的編譯器版本重新編譯。

  這項變更不影響相容性保證：基於 klib 的編譯器（Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm）仍舊保證對編譯器版本 1.9.20 及更新版本的 [`klib` 構件提供回溯相容性](kotlin-evolution-principles.md#kotlin-klib-binaries)。

## 安全漏洞修正 {id="security-vulnerability-fixes"}

> 若要在單一位置追蹤 Kotlin 及其生態系統的安全修正，請訂閱全新的 [Kotlin 安全電子報](https://kotlinlang.org/security-newsletter/)。
> 如需更多資訊，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)。
>
{style="note"}

截至 Kotlin 2.5.0：

* 我們已修復四個安全問題。如需更多資訊，請參閱[安全公告](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)。我們通常會在發布日期幾天後發布安全公告。
* 我們更新了七個第三方相依項以解決已知漏洞。如需更多資訊，請參閱 [GitHub 上的發布說明](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)。

## 文件更新 {id="documentation-updates"}

我們在 Kotlin 生態系統中進行了以下文件變更：

* [使用 Kotlin Toolchain 建立並發布 Kotlin Multiplatform 應用程式](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html) – 按照新的教學建置並發布多平台應用程式。
* [將 Jetpack Compose 應用程式遷移至 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html) – 按照更新後的教學，搭配 AGP 9.1.1 遷移你的 Android 應用程式。
* Compose Multiplatform 更新：
  * [顯示 PDF 檔案](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – 了解如何在 Compose Multiplatform 應用程式中轉譯 PDF 文件。
  * [分享內容](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 了解如何使用各平台的原生分享功能從應用程式中分享內容。
  * [WebGL 互通性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – 探索如何將 WebGL 內容與適用於網頁的 Compose Multiplatform 結合。
  * [透過 AppCDS 和 AOT 縮短啟動時間](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot) – 使用 AppCDS 和 Ahead-Of-Time（AOT）編譯加快桌面應用程式的啟動速度。
  * 調整 Compose 檢視大小以符合其內容 – 了解當你將 Compose 檢視嵌入至 [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) 或 [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) 時，如何自動調整其大小。
  * [標籤導覽與鍵盤焦點](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – 了解如何在桌面版 Compose Multiplatform 中管理鍵盤焦點與標籤頁導覽。
  * [影像與應用程式內圖示](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – 了解如何在桌面版 Compose Multiplatform 中處理影像與圖示。
* [Kotlin 後端開發常見問題](jvm-backend-faq.md) – 尋找有關使用 Maven 建置、測試和交付 Kotlin 後端應用程式的常見問題解答。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) 與 [`kotlin-spring`](kotlin-spring-plugin.md) 編譯器外掛程式 – 了解如何為 JPA 和 Spring 設定你的 Kotlin 專案。
* [從 Kotlin 呼叫 Java](java-interop.md) – 透過更新的指引了解如何從 Kotlin 呼叫 Java 程式碼。
* [Kotlin 與 AI](kotlin-with-ai.md) – 探索如何使用 Kotlin 打造 AI 驅動的應用程式，以及如何利用 AI 輔助 Kotlin 開發。
* [適用於 Kotlin 開發的 AI 工具](ai-for-development.md) – 探索用於互動式開發、AI 代理以及大規模代理編排的 AI 工具，包括 JetBrains Air。
* [Kotlin AI 技能](kotlin-ai-skills.md) – 使用可重複使用的指令幫助 AI 代理更可靠地執行 Kotlin 專屬任務。
* [使用 Swift export 與 Swift 互通](native-swift-export.md) – 探索最新的 Swift export 功能，並了解如何以符合慣用法的方式從 Swift 呼叫 Kotlin 程式碼。
* [設定 Kotlin/JS 專案](js-project-setup.md) 與 [在 Kotlin/JS 中執行測試](js-running-tests.md) – 了解如何設定瀏覽器並使用新的 DSL 進行瀏覽器測試。
* [Kotlin/JS 編譯器特性](js-ir-compiler.md) – 了解 Kotlin/JS 編譯器如何針對效能、大小和開發速度最佳化程式碼。
* [反射](reflection.md) – 了解如何在執行期檢查程式結構，以讀取屬性、呼叫函式並建立執行個體。
* [列舉類別](enum-classes.md) – 了解何時以及如何使用 Kotlin 列舉類別。
* [非同步控制流程與掛起函式](async-programming.md) – 探索非同步控制流程的不同方法，並了解掛起函式（suspending functions）如何讓你以循序風格表達非同步邏輯。
* [協同程式與流程 – 教學](coroutines-and-flows-tutorial.md) – 在學習 Kotlin 協同程式與流程（Flow）基礎知識的同時，建立一個文章載入應用程式。
* [KSP 如何為 Kotlin 程式碼建模](ksp-kotlin-model.md) – 探索 KSP 如何將原始碼表示為符號階層結構，供你的處理器進行導覽。
* 序列化格式 – 了解如何建立[自訂序列化格式](https://kotlinlang.org/docs/serialization-custom-formats.html)，並使用 [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) 和 [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) 格式。
* Ktor 更新：
  * [HTTP/3 支援](https://ktor.io/docs/server-http3.html) – 了解如何透過 HTTP/3 提供 Ktor 應用程式服務。
  * [型別安全驗證](https://ktor.io/docs/server-typed-auth.html) 與 [型別安全工作階段驗證](https://ktor.io/docs/server-typed-session-auth.html) – 了解如何使用型別安全驗證 API 保護路由安全。
  * [型別安全 OAuth 2.0 流程](https://ktor.io/docs/server-oauth2-flows.html) – 在 Ktor 伺服器中使用型別安全 API 實作 OAuth 2.0 流程。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – 了解如何在 Ktor 中使用 OpenID Connect 驗證使用者身分。
* Exposed 更新：
  * [從 JDBC DAO 遷移至 R2DBC DAO](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html) – 了解如何將你的 DAO 程式碼從 JDBC 遷移至 R2DBC。
  * [DAO CRUD 操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – 在 DAO 主題中尋找與 JDBC 並列的 R2DBC 專屬範例。