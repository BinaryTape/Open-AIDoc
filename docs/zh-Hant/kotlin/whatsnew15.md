[//]: # (title: Kotlin 1.5.0 的新功能)

<web-summary>閱讀 Kotlin 1.5.0 版本資訊，涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 的更新，以及 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發布日期：2021 年 5 月 5 日](releases.md#release-history)_

Kotlin 1.5.0 導入了新的語言特性、穩定的基於 IR 的 JVM 編譯器後端、效能改善，以及漸進式的變更，例如穩定實驗功能並棄用過時功能。

您也可以在[發布部落格文章](https://blog.jetbrains.com/kotlin/2021/05/kotlin-1-5-0-released/)中找到變更的概述。

> 如需了解 Kotlin 發布週期的相關資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## 語言特性 {id="language-features"}

Kotlin 1.5.0 帶來了在 [1.4.30 預覽版](whatsnew1430.md#language-features)中呈現的新語言特性的穩定版本：
* [JVM records 支援](#jvm-records-support)
* [密封介面 (Sealed interfaces)](#sealed-interfaces) 與[密封類別改善](#package-wide-sealed-class-hierarchies)
* [內嵌類別 (Inline classes)](#inline-classes)

關於這些特性的詳細說明可在[這篇部落格文章](https://blog.jetbrains.com/kotlin/2021/02/new-language-features-preview-in-kotlin-1-4-30/)以及 Kotlin 文件的相應頁面中取得。

### JVM records 支援 {id="jvm-records-support"}

Java 正在迅速發展，為了確保 Kotlin 能持續與其互通，我們導入了對其最新特性之一——[record classes](https://openjdk.java.net/jeps/395) 的支援。

Kotlin 對 JVM records 的支援包括雙向互通性：
* 在 Kotlin 程式碼中，您可以像使用具有屬性的典型類別一樣使用 Java record 類別。
* 若要在 Java 程式碼中將 Kotlin 類別當作 record 使用，請將其宣告為 `data` 類別並標註 `@JvmRecord` 註解。

```kotlin
@JvmRecord
data class User(val name: String, val age: Int)
```

[進一步了解在 Kotlin 中使用 JVM records](jvm-records.md)。

<video src="https://www.youtube.com/v/iyEWXyuuseU" title="Support for JVM Records in Kotlin 1.5.0"/>

### 密封介面 {id="sealed-interfaces"}

Kotlin 介面現在可以使用 `sealed` 修飾詞，其在介面上的運作方式與在類別上相同：密封介面的所有實作在編譯期都是已知的。

```kotlin
sealed interface Polygon
```

舉例來說，您可以依據這項特性來編寫窮舉的 `when` 運算式。

```kotlin
fun draw(polygon: Polygon) = when (polygon) {
   is Rectangle -> // ...
   is Triangle -> // ...
   // 不再需要 else - 所有可能的實作都已涵蓋
}

```

此外，密封介面支援更靈活的受限類別階層結構，因為一個類別可以直接繼承多個密封介面。

```kotlin
class FilledRectangle: Polygon, Fillable
```

[進一步了解密封介面](sealed-classes.md)。

<video src="https://www.youtube.com/v/d_Mor21W_60" title="Sealed Interfaces and Sealed Classes Improvements"/>

### 套件範圍的密封類別階層結構 {id="package-wide-sealed-class-hierarchies"}

密封類別現在可以在同一個編譯單元且同一個套件的所有檔案中擁有子類別。在此之前，所有子類別都必須出現在同一個檔案中。

直接子類別可以是頂層的，也可以巢狀於任意數量的其他具名類別、具名介面或具名物件內部。

密封類別的子類別必須具有合格名稱——它們不能是區域物件或匿名物件。

[進一步了解密封類別階層結構](sealed-classes.md#inheritance)。

### 內嵌類別 {id="inline-classes"}

內嵌類別是[基於值 (value-based)](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md) 類別的子集，僅用於保存值。您可以將它們用作特定型別的值的包裝函式，而不會產生記憶體分配所帶來的額外開銷。

內嵌類別可以在類別名稱前使用 `value` 修飾詞進行宣告：

```kotlin
value class Password(val s: String)
```

JVM 後端還需要特殊的 `@JvmInline` 註解：

```kotlin
@JvmInline
value class Password(val s: String)
```

`inline` 修飾詞現在已被棄用並會產生警告。

[進一步了解內嵌類別](inline-classes.md)。

<video src="https://www.youtube.com/v/LpqvtgibbsQ" title="From Inline to Value Classes"/>

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin/JVM 獲得了許多內部和面向使用者的改善。以下是其中最值得注意的項目：

* [穩定的 JVM IR 後端](#stable-jvm-ir-backend)
* [新的預設 JVM 目標版本：1.8](#new-default-jvm-target-1-8)
* [透過 invokedynamic 實現 SAM 配接器](#sam-adapters-via-invokedynamic)
* [透過 invokedynamic 實現 Lambda](#lambdas-via-invokedynamic)
* [棄用 @JvmDefault 與舊的 Xjvm-default 模式](#deprecation-of-jvmdefault-and-old-xjvm-default-modes)
* [改進可 null 性註解的處理](#improvements-to-handling-nullability-annotations)

### 穩定的 JVM IR 後端 {id="stable-jvm-ir-backend"}

Kotlin/JVM 編譯器的[基於 IR 的後端](whatsnew14.md#new-jvm-ir-backend)現已[穩定 (Stable)](components-stability.md)並預設啟用。

從 [Kotlin 1.4.0](whatsnew14.md) 開始，基於 IR 的後端早期版本已提供預覽，現在它已成為語言版本 `1.5` 的預設後端。較早的語言版本預設仍使用舊後端。

您可以在[這篇部落格文章](https://blog.jetbrains.com/kotlin/2021/02/the-jvm-backend-is-in-beta-let-s-make-it-stable-together/)中找到有關 IR 後端的優勢及其未來發展的更多詳細資訊。

如果您需要在 Kotlin 1.5.0 中使用舊後端，可以在專案的設定檔中新增以下內容：

* 在 Gradle 中：

 <tabs group="build-script">
 <tab title="Kotlin" group-key="kotlin">

 ```kotlin
 tasks.withType<org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile> {
   kotlinOptions.useOldBackend = true
 }
 ```

 </tab>
 <tab title="Groovy" group-key="groovy">

 ```groovy
 tasks.withType(org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile) {
  kotlinOptions.useOldBackend = true
 }
 ```

 </tab>
 </tabs>

* 在 Maven 中：

 ```xml
 <configuration>
     <args>
         <arg>-Xuse-old-backend</arg>
     </args>
 </configuration>
 ```

### 新的預設 JVM 目標版本：1.8 {id="new-default-jvm-target-1-8"}

Kotlin/JVM 編譯的預設目標版本現在是 `1.8`。`1.6` 目標版本已被棄用。

如果您需要為 JVM 1.6 進行組建，仍可以切換至此目標版本。了解如何操作：

* [在 Gradle 中](gradle-compiler-options.md#attributes-specific-to-jvm)
* [在 Maven 中](maven-kotlin-compiler.md#attributes-specific-to-jvm)
* [在命令列編譯器中](compiler-reference.md#jvm-target-version)

### 透過 invokedynamic 實現 SAM 配接器 {id="sam-adapters-via-invokedynamic"}

Kotlin 1.5.0 現在使用動態叫用 (`invokedynamic`) 來編譯 SAM (單一抽象方法) 轉換：
* 若 SAM 型別是 [Java 介面](java-interop.md#sam-conversions)，則適用於任何運算式
* 若 SAM 型別是 [Kotlin 函式介面](fun-interfaces.md#sam-conversions)，則適用於 Lambda

新的實作使用了 [`LambdaMetafactory.metafactory()`](https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/LambdaMetafactory.html#metafactory-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-java.lang.invoke.MethodType-java.lang.invoke.MethodHandle-java.lang.invoke.MethodType-)，編譯期間不再產生輔助包裝函式類別。這減少了應用程式 JAR 的大小，進而提升 JVM 啟動效能。

若要回復到基於匿名類別產生的舊實作機制，請新增編譯器選項 `-Xsam-conversions=class`。

了解如何在 [Gradle](gradle-compiler-options.md)、[Maven](maven-kotlin-compiler.md#specify-compiler-options) 和[命令列編譯器](compiler-reference.md#compiler-options)中新增編譯器選項。

### 透過 invokedynamic 實現 Lambda {id="lambdas-via-invokedynamic"}

> 將純 Kotlin Lambda 編譯為 invokedynamic 是[實驗性的 (Experimental)](components-stability.md)。它可能隨時被移除或更改。
> 需要主動選擇加入 (詳情請見下文)，並且應僅用於評估目的。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-45375) 上提供您的回饋。
>
{style="warning"}

Kotlin 1.5.0 導入了將純 Kotlin Lambda (未轉換為函式介面執行個體) 編譯為動態叫用 (`invokedynamic`) 的實驗性支援。該實作藉由使用 [`LambdaMetafactory.metafactory()`](https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/LambdaMetafactory.html#metafactory-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-java.lang.invoke.MethodType-java.lang.invoke.MethodHandle-java.lang.invoke.MethodType-) 產生更輕量的二進位檔案，該方法能有效地在執行時產生必要的類別。目前與普通 Lambda 編譯相比，它有三個限制：

* 編譯為 invokedynamic 的 Lambda 不可序列化。
* 對此類 Lambda 呼叫 `toString()` 產生的字串表示法可讀性較低。
* 實驗性的 [`reflect`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect.jvm/reflect.html) API 不支援使用 `LambdaMetafactory` 建立的 Lambda。

若要試用此特性，請新增 `-Xlambdas=indy` 編譯器選項。如果您能使用此 [YouTrack 問題回報單](https://youtrack.jetbrains.com/issue/KT-45375)分享您的回饋，我們將不勝感激。

了解如何在 [Gradle](gradle-compiler-options.md)、[Maven](maven-kotlin-compiler.md#specify-compiler-options) 和[命令列編譯器](compiler-reference.md#compiler-options)中新增編譯器選項。

### 棄用 @JvmDefault 與舊的 Xjvm-default 模式 {id="deprecation-of-jvmdefault-and-old-xjvm-default-modes"}

在 Kotlin 1.4.0 之前，存在 `@JvmDefault` 註解以及 `-Xjvm-default=enable` 和 `-Xjvm-default=compatibility` 模式。它們的作用是為 Kotlin 介面中的任何特定非抽象成員建立 JVM 預設方法。

在 Kotlin 1.4.0 中，我們[導入了新的 `Xjvm-default` 模式](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/)，可為整個專案開啟預設方法產生。

在 Kotlin 1.5.0 中，我們將棄用 `@JvmDefault` 以及舊的 Xjvm-default 模式：`-Xjvm-default=enable` 與 `-Xjvm-default=compatibility`。

[進一步了解 Java 互通性中的預設方法](java-to-kotlin-interop.md#default-methods-in-interfaces)。

### 改進可 null 性註解的處理 {id="improvements-to-handling-nullability-annotations"}

Kotlin 支援透過[可 null 性註解](java-interop.md#nullability-annotations)處理來自 Java 的型別可 null 性資訊。Kotlin 1.5.0 為此特性導入了許多改善：

* 它會讀取用作相依性的已編譯 Java 程式庫中型別引數上的可 null 性註解。
* 它支援具有 `TYPE_USE` 目標的可 null 性註解，適用於：
  * 陣列
  * 可變參數 (Varargs)
  * 欄位
  * 型別參數及其邊界
  * 基底類別和介面的型別引數
* 如果可 null 性註解有多個適用於型別的目標，且其中一個目標是 `TYPE_USE`，則優先使用 `TYPE_USE`。例如，若 `@Nullable` 同時支援 `TYPE_USE` 和 `METHOD` 作為目標，則方法簽章 `@Nullable String[] f()` 會變成 `fun f(): Array<String?>!`。

對於這些新支援的情況，從 Kotlin 呼叫 Java 時若使用錯誤的型別可 null 性將產生警告。使用 `-Xtype-enhancement-improvements-strict-mode` 編譯器選項可為這些情況啟用嚴格模式 (並回報錯誤)。

[進一步了解 null 安全與平台型別](java-interop.md#null-safety-and-platform-types)。

## Kotlin/Native {id="kotlin-native"}

Kotlin/Native 現在具備更高的效能與穩定性。值得注意的變更包括：
* [效能改善](#performance-improvements)
* [停用記憶體洩漏檢查器](#deactivation-of-the-memory-leak-checker)

### 效能改善 {id="performance-improvements"}

在 1.5.0 中，Kotlin/Native 獲得了一系列效能改善，加快了編譯和執行的速度。

在偵錯模式下，`linuxX64` (僅限 Linux 主機) 和 `iosArm64` 目標現已支援[編譯器快取](https://blog.jetbrains.com/kotlin/2020/03/kotlin-1-3-70-released/#kotlin-native)。啟用編譯器快取後，除了第一次編譯之外，大多數偵錯編譯完成的速度都要快得多。評測顯示在我們的測試專案上速度約提升了 200%。

若要在新目標上使用編譯器快取，請透過在專案的 `gradle.properties` 中新增以下內容來選擇啟用：
* 對於 `linuxX64`：`kotlin.native.cacheKind.linuxX64=static`
* 對於 `iosArm64`：`kotlin.native.cacheKind.iosArm64=static`

如果您在啟用編譯器快取後遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。

其他改善加快了 Kotlin/Native 程式碼的執行速度：
* 簡單的屬性存取子會被內嵌。
* 字串常值上的 `trimIndent()` 會在編譯期間進行求值。

### 停用記憶體洩漏檢查器 {id="deactivation-of-the-memory-leak-checker"}

Kotlin/Native 內建的記憶體洩漏檢查器已預設停用。

它最初是為內部使用而設計的，且只能在有限的情況下發現洩漏，並非涵蓋所有情況。此外，後來發現它存在可能導致應用程式當機的問題。因此我們決定關閉記憶體洩漏檢查器。

記憶體洩漏檢查器在某些情況下仍然有用，例如單元測試。對於這些情況，您可以透過新增以下程式碼行來啟用它：

```kotlin
Platform.isMemoryLeakCheckerActive = true
```

請注意，不建議在應用程式執行時啟用此檢查器。

## Kotlin/JS {id="kotlin-js"}

Kotlin/JS 在 1.5.0 中迎來了漸進式變更。我們將繼續致力於使 [JS IR 編譯器後端](js-ir-compiler.md)邁向穩定，並發布其他更新：

* [升級 webpack 至版本 5](#upgrade-to-webpack-5)
* [適用於 IR 編譯器的架構與程式庫](#frameworks-and-libraries-for-the-ir-compiler)

### 升級至 webpack 5 {id="upgrade-to-webpack-5"}

Kotlin/JS Gradle 外掛程式現在針對瀏覽器目標使用 webpack 5，而非 webpack 4。這是一次重大 webpack 升級，帶來了不相容的變更。如果您使用的是自訂 webpack 設定，請務必查看 [webpack 5 版本資訊](https://webpack.js.org/blog/2020-10-10-webpack-5-release/)。

[進一步了解使用 webpack 打包 Kotlin/JS 專案](js-project-setup.md#webpack-bundling)。

### 適用於 IR 編譯器的架構與程式庫 {id="frameworks-and-libraries-for-the-ir-compiler"}

> Kotlin/JS IR 編譯器處於 [Alpha](components-stability.md) 階段。它未來可能會發生不相容的變更，並需要手動遷移。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上提供您的回饋。
>
{style="warning"}

在致力於 Kotlin/JS 編譯器的 IR 後端的同時，我們鼓勵並協助程式庫作者以 `both` 模式建置他們的專案。這代表他們能夠為兩種 Kotlin/JS 編譯器產生構件，進而壯大新編譯器的生態系統。

許多知名的架構和程式庫已可用於 IR 後端：[KVision](https://kvision.io/)、[fritz2](https://www.fritz2.dev/)、[doodle](https://github.com/nacular/doodle) 等。如果您在專案中使用它們，現在就可以使用 IR 後端進行組建，並體驗它帶來的優勢。

如果您正在撰寫自己的程式庫，請在 `both` 模式下進行編譯，以便您的使用者也能在新編譯器中使用它。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

在 Kotlin 1.5.0 中，[為各平台選擇測試相依性已簡化](#simplified-test-dependencies-usage-in-multiplatform-projects)，現在由 Gradle 外掛程式自動完成。

多平台專案現在提供[用於取得字元類別的新 API](#new-api-for-getting-a-char-category-now-available-in-multiplatform-code)。

## 標準函式庫 {id="standard-library"}

標準函式庫獲得了一系列的變更與改善，從穩定實驗性部分到新增特性：

* [穩定的不帶正負號的整數型別](#stable-unsigned-integer-types)
* [穩定的與文化無關的大寫/小寫文字 API](#stable-locale-agnostic-api-for-upper-lowercasing-text)
* [穩定的 Char 轉整數轉換 API](#stable-char-to-integer-conversion-api)
* [穩定的 Path API](#stable-path-api)
* [向下取整除法與 mod 運算子](#floored-division-and-the-mod-operator)
* [Duration API 變更](#duration-api-changes)
* [用於取得字元類別的新 API 現已可用於多平台程式碼](#new-api-for-getting-a-char-category-now-available-in-multiplatform-code)
* [新的集合函式 firstNotNullOf()](#new-collections-function-firstnotnullof)
* [嚴格版本的 String?.toBoolean()](#strict-version-of-string-toboolean)

您可以在[這篇部落格文章](https://blog.jetbrains.com/kotlin/2021/04/kotlin-1-5-0-rc-released)中進一步了解標準函式庫的變更。

<video src="https://www.youtube.com/v/MyTkiT2I6-8" title="New Standard Library Features"/>

### 穩定的不帶正負號的整數型別 {id="stable-unsigned-integer-types"}

`UInt`、`ULong`、`UByte`、`UShort` 等不帶正負號的整數型別現已[穩定 (Stable)](components-stability.md)。這些型別的操作、範圍 (ranges) 和級數 (progressions) 亦同。不帶正負號的陣列及其操作仍處於 Beta 階段。

[進一步了解不帶正負號的整數型別](unsigned-integer-types.md)。

### 穩定的與文化無關的大寫/小寫文字 API {id="stable-locale-agnostic-api-for-upper-lowercasing-text"}

此版本帶來了用於大寫/小寫文字轉換的新 locale-agnostic（與文化無關）API。它提供了 `toLowerCase()`、`toUpperCase()`、`capitalize()` 和 `decapitalize()` 等受地區文化設定影響 (locale-sensitive) 的 API 函式的替代方案。新 API 有助於避免因不同地區文化設定而產生的錯誤。

Kotlin 1.5.0 提供了以下完全[穩定 (Stable)](components-stability.md) 的替代方案：

* 針對 `String` 函式：

  |**早期版本**|**1.5.0 替代方案**|
  | --- | --- |
  |`String.toUpperCase()`|`String.uppercase()`|
  |`String.toLowerCase()`|`String.lowercase()`|
  |`String.capitalize()`|`String.replaceFirstChar { it.uppercase() }`|
  |`String.decapitalize()`|`String.replaceFirstChar { it.lowercase() }`|

* 針對 `Char` 函式：

  |**早期版本**|**1.5.0 替代方案**|
  | --- | --- |
  |`Char.toUpperCase()`|`Char.uppercaseChar(): Char`<br/>`Char.uppercase(): String`|
  |`Char.toLowerCase()`|`Char.lowercaseChar(): Char`<br/>`Char.lowercase(): String`|
  |`Char.toTitleCase()`|`Char.titlecaseChar(): Char`<br/>`Char.titlecase(): String`|

> 對於 Kotlin/JVM，還有帶有明確 `Locale` 參數的多載 `uppercase()`、`lowercase()` 和 `titlecase()` 函式。
>
{style="note"}

舊的 API 函式已被標記為棄用，並將在未來的版本中移除。

請參閱 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/locale-agnostic-case-conversions.md) 以查看文字處理函式的完整變更清單。

### 穩定的 Char 轉整數轉換 API {id="stable-char-to-integer-conversion-api"}

從 Kotlin 1.5.0 開始，新的字元轉字碼 (char-to-code) 及字元轉數字 (char-to-digit) 轉換函式現已[穩定 (Stable)](components-stability.md)。這些函式取代了現有的 API 函式，後者過去經常與類似的字串轉 Int 轉換混淆。

新 API 消除了這種命名混淆，使程式碼行為更加透明且明確。

此版本導入的 `Char` 轉換分為以下幾組命名明確的函式：

* 用於取得 `Char` 的整數位元組碼以及從給定字碼建構 `Char` 的函式：

 ```kotlin
 fun Char(code: Int): Char
 fun Char(code: UShort): Char
 val Char.code: Int
 ```

* 用於將 `Char` 轉換為其所代表數字的數值的函式：

 ```kotlin
 fun Char.digitToInt(radix: Int): Int
 fun Char.digitToIntOrNull(radix: Int): Int?
 ```

* `Int` 的擴充函式，用於將其所代表的非負單一數字轉換為相應的 `Char` 表示：

 ```kotlin
 fun Int.digitToChar(radix: Int): Char
 ```

舊的轉換 API（包括 `Number.toChar()` 及其各種實作，除 `Int.toChar()` 外）以及用於轉換為數值型別的 `Char` 擴充函式（如 `Char.toInt()`）現已棄用。

[在 KEEP 中進一步了解 Char 轉整數轉換 API](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/char-int-conversions.md)。

### 穩定的 Path API {id="stable-path-api"}

帶有 `java.nio.file.Path` 擴充的[實驗性 Path API](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io.path/java.nio.file.-path/) 現已[穩定 (Stable)](components-stability.md)。

```kotlin
// 使用 div (/) 運算子建構路徑
val baseDir = Path("/base")
val subDir = baseDir / "subdirectory"

// 列出目錄中的檔案
val kotlinFiles: List<Path> = Path("/home/user").listDirectoryEntries("*.kt")
```

[進一步了解 Path API](whatsnew1420.md#extensions-for-java-nio-file-path)。

### 向下取整除法與 mod 運算子 {id="floored-division-and-the-mod-operator"}

標準函式庫中新增了模數運算操作：
* `floorDiv()` 傳回[向下取整除法 (floored division)](https://en.wikipedia.org/wiki/Floor_and_ceiling_functions) 的結果。它適用於整數型別。
* `mod()` 傳回向下取整除法的餘數 (_模數_)。它適用於所有數值型別。

這些運算看起來與現有的[整數除法](numbers.md#integer-division)和 [rem()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-int/rem.html) 函式（或 `%` 運算子）非常相似，但它們在負數上的運作方式不同：
* `a.floorDiv(b)` 與一般的 `/` 不同之處在於 `floorDiv` 會將結果向下取整（朝向較小的整數），而 `/` 會將結果截斷為更接近 0 的整數。
* `a.mod(b)` 是 `a` 與 `a.floorDiv(b) * b` 之間的差值。它要麼為零，要麼與 `b` 具有相同的符號，而 `a % b` 則可能具有不同的符號。

```kotlin
fun main() {
//sampleStart
    println("Floored division -5/3: ${(-5).floorDiv(3)}")
    println( "Modulus: ${(-5).mod(3)}")
    
    println("Truncated division -5/3: ${-5 / 3}")
    println( "Remainder: ${-5 % 3}")
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

### Duration API 變更 {id="duration-api-changes"}

> Duration API 是[實驗性的 (Experimental)](components-stability.md)。它可能隨時被移除或變更。
> 請僅用於評估目的。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上提供您的回饋。
>
{style="warning"}

有一個實驗性的 [Duration](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) 類別，用於表示不同時間單位的持續時間大小。在 1.5.0 中，Duration API 獲得了以下變更：

* 內部值表示法現在使用 `Long` 代替 `Double`，以提供更好的精確度。
* 提供了轉換為 `Long` 特定時間單位的新 API。它取代了以 `Double` 數值運作的舊 API（現已棄用）。例如，[`Duration.inWholeMinutes`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/in-whole-minutes.html) 傳回以 `Long` 表示的持續時間值，並取代了 `Duration.inMinutes`。
* 提供了從數字建構 `Duration` 的新伴隨函式。例如，[`Duration.seconds(Int)`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/seconds.html) 會建立一個代表整數秒數的 `Duration` 物件。舊的擴充屬性（如 `Int.seconds`）現已棄用。

```kotlin
import kotlin.time.Duration
import kotlin.time.ExperimentalTime

@ExperimentalTime
fun main() {
//sampleStart
    val duration = Duration.milliseconds(120000)
    println("There are ${duration.inWholeSeconds} seconds in ${duration.inWholeMinutes} minutes")
//sampleEnd
}
```
{validate="false"}

### 用於取得字元類別的新 API 現已可用於多平台程式碼 {id="new-api-for-getting-a-char-category-now-available-in-multiplatform-code"}

Kotlin 1.5.0 在多平台專案中導入了根據 Unicode 取得字元類別的新 API。現在有多個函式可在所有平台和通用程式碼中使用。

用於檢查字元是字母還是數字的函式：
* [`Char.isDigit()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-digit.html)
* [`Char.isLetter()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-letter.html)
* [`Char.isLetterOrDigit()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-letter-or-digit.html)

```kotlin
fun main() {
//sampleStart
    val chars = listOf('a', '1', '+')
    val (letterOrDigitList, notLetterOrDigitList) = chars.partition { it.isLetterOrDigit() }
    println(letterOrDigitList) // [a, 1]
    println(notLetterOrDigitList) // [+]
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

用於檢查字元大小寫的函式：
* [`Char.isLowerCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-lower-case.html)
* [`Char.isUpperCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-upper-case.html)
* [`Char.isTitleCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-title-case.html)

```kotlin
fun main() {
//sampleStart
    val chars = listOf('ǅ', 'ǈ', 'ǋ', 'ǲ', '1', 'A', 'a', '+')
    val (titleCases, notTitleCases) = chars.partition { it.isTitleCase() }
    println(titleCases) // [ǅ, ǈ, ǋ, ǲ]
    println(notTitleCases) // [1, A, a, +]
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

其他一些函式：
* [`Char.isDefined()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-defined.html)
* [`Char.isISOControl()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-i-s-o-control.html)

屬性 [`Char.category`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/category.html) 及其傳回型別列舉類別 [`CharCategory`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-char-category/)（表示根據 Unicode 的字元通用類別）現在也可用於多平台專案。

[進一步了解字元](characters.md)。

### 新的集合函式 firstNotNullOf() {id="new-collections-function-firstnotnullof"}

新的 [`firstNotNullOf()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-not-null-of.html) 和 [`firstNotNullOfOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-not-null-of-or-null.html) 函式結合了 [`mapNotNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/map-not-null.html) 與 [`first()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first.html) 或 [`firstOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-or-null.html)。它們使用自訂選擇器函式對原始集合進行映射，並傳回第一個非 null 值。如果沒有此類值，`firstNotNullOf()` 會擲出例外，而 `firstNotNullOfOrNull()` 則傳回 null。

```kotlin
fun main() {
//sampleStart
    val data = listOf("Kotlin", "1.5")
    println(data.firstNotNullOf(String::toDoubleOrNull))
    println(data.firstNotNullOfOrNull(String::toIntOrNull))
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

### 嚴格版本的 String?.toBoolean() {id="strict-version-of-string-toboolean"}

兩個新函式為現有的 [String?.toBoolean()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean.html) 導入了區分大小寫的嚴格版本：
* [`String.toBooleanStrict()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean-strict.html) 會對除了常值 `true` 和 `false` 之外的所有輸入擲出例外。
* [`String.toBooleanStrictOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean-strict-or-null.html) 對除了常值 `true` 和 `false` 之外的所有輸入傳回 null。

```kotlin
fun main() {
//sampleStart
    println("true".toBooleanStrict())
    println("1".toBooleanStrictOrNull())
    // println("1".toBooleanStrict()) // Exception
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

## kotlin-test 程式庫 {id="kotlin-test-library"}
[kotlin-test](https://kotlinlang.org/api/latest/kotlin.test/) 程式庫導入了一些新特性：
* [簡化多平台專案中的測試相依性使用](#simplified-test-dependencies-usage-in-multiplatform-projects)
* [自動為 Kotlin/JVM 原始碼集選擇測試架構](#automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets)
* [判斷提示 (Assertion) 函式更新](#assertion-function-updates)

### 簡化多平台專案中的測試相依性使用 {id="simplified-test-dependencies-usage-in-multiplatform-projects"}

現在您可以使用 `kotlin-test` 相依性在 `commonTest` 原始碼集中新增測試相依性，Gradle 外掛程式將為每個測試原始碼集推斷對應的平台相依性：
* JVM 原始碼集使用 `kotlin-test-junit`，請參閱[自動為 Kotlin/JVM 原始碼集選擇測試架構](#automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets)
* Kotlin/JS 原始碼集使用 `kotlin-test-js`
* 通用原始碼集使用 `kotlin-test-common` 和 `kotlin-test-annotations-common`
* Kotlin/Native 原始碼集無需額外的構件

此外，您可以在任何共用或平台專屬的原始碼集中使用 `kotlin-test` 相依性。

現有的具明確相依性的 kotlin-test 設定將繼續在 Gradle 和 Maven 中運作。

進一步了解[設定測試程式庫的相依性](gradle-configure-project.md#set-dependencies-on-test-libraries)。

### 自動為 Kotlin/JVM 原始碼集選擇測試架構 {id="automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets"}

Gradle 外掛程式現在會自動選擇並新增測試架構的相依性。您只需在通用原始碼集中新增相依性 `kotlin-test` 即可。

Gradle 預設使用 JUnit 4。因此，`kotlin("test")` 相依性會解析為 JUnit 4 的變體，即 `kotlin-test-junit`：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        val commonTest by getting {
            dependencies {
                implementation(kotlin("test")) // 這會傳遞性地引入
                                               // 對 JUnit 4 的相依性
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // 這會傳遞性地引入
                                              // 對 JUnit 4 的相依性
            }
        }
    }
}
```

</tab>
</tabs>

您可以透過在測試任務中呼叫 [`useJUnitPlatform()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useJUnitPlatform) 或 [`useTestNG()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useTestNG) 來選擇 JUnit 5 或 TestNG：

```groovy
tasks {
    test {
        // 啟用 TestNG 支援
        useTestNG()
        // 或
        // 啟用 JUnit Platform (即 JUnit 5) 支援
        useJUnitPlatform()
    }
}
```

您可以透過在專案的 `gradle.properties` 中新增程式碼行 `kotlin.test.infer.jvm.variant=false` 來停用測試架構自動選擇。

進一步了解[設定測試程式庫的相依性](gradle-configure-project.md#set-dependencies-on-test-libraries)。

### 判斷提示函式更新 {id="assertion-function-updates"}

此版本帶來了新的判斷提示函式，並改進了現有函式。

`kotlin-test` 程式庫現在具備以下特性：

* **檢查值的型別**

  您可以使用新的 `assertIs<T>` 和 `assertIsNot<T>` 來檢查值的型別：

  ```kotlin
  @Test
  fun testFunction() {
      val s: Any = "test"
      assertIs<String>(s)  // 如果判斷提示失敗，會擲出 AssertionError 並提及 s 的實際型別
      // 由於 assertIs 中的契約，現在可以列印 s.length
      println("${s.length}")
  }
  ```

  由於型別抹除，在以下範例中，此判斷提示函式僅檢查 `value` 是否為 `List` 型別，而不檢查它是否為特定 `String` 元素型別的清單：`assertIs<List<String>>(value)`。

* **比較陣列、序列和任意可反覆運算容器的內容**

  提供了一組新的多載 `assertContentEquals()` 函式，用於比較未實作[結構相等性](equality.md#structural-equality)的不同集合的內容：

  ```kotlin
  @Test
  fun test() {
      val expectedArray = arrayOf(1, 2, 3)
      val actualArray = Array(3) { it + 1 }
      assertContentEquals(expectedArray, actualArray)
  }
  ```

* **針對 `Double` 和 `Float` 數字的新 `assertEquals()` 和 `assertNotEquals()` 多載**

  `assertEquals()` 函式提供了新的多載，可讓您以絕對精確度比較兩個 `Double` 或 `Float` 數字。精確度數值指定為該函式的第三個參數：

  ```kotlin
   @Test
  fun test() {
      val x = sin(PI)

      // 精確度參數
      val tolerance = 0.000001

      assertEquals(0.0, x, tolerance)
  }
  ```

* **用於檢查集合與元素內容的新函式**

  您現在可以使用 `assertContains()` 函式來檢查集合或元素是否包含某個項目。您可以將其與具有 `contains()` 運算子的 Kotlin 集合和元素一起使用，例如 `IntRange`、`String` 等：

  ```kotlin
  @Test
  fun test() {
      val sampleList = listOf<String>("sample", "sample2")
      val sampleString = "sample"
      assertContains(sampleList, sampleString)  // 集合中的元素
      assertContains(sampleString, "amp")       // 字串中的子字串
  }
  ```

* **`assertTrue()`、`assertFalse()`、`expect()` 函式現在為 inline**

  從現在開始，您可以將這些函式作為內嵌函式使用，因此可以在 Lambda 運算式內部呼叫[掛起函式 (suspend functions)](composing-suspending-functions.md)：

  ```kotlin
  @Test
  fun test() = runBlocking<Unit> {
      val deferred = async { "Kotlin is nice" }
      assertTrue("Kotlin substring should be present") {
          deferred.await() .contains("Kotlin")
      }
  }
  ```

## kotlinx 程式庫 {id="kotlinx-libraries"}

伴隨 Kotlin 1.5.0，我們發布了新版本的 kotlinx 程式庫：
* `kotlinx.coroutines` [1.5.0-RC](#coroutines-1-5-0-rc)
* `kotlinx.serialization` [1.2.1](#serialization-1-2-1)
* `kotlinx-datetime` [0.2.0](#datetime-0-2-0)

### Coroutines 1.5.0-RC {id="coroutines-1-5-0-rc"}

`kotlinx.coroutines` [1.5.0-RC](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.5.0-RC) 發布，帶來了：
* [新的通道 (Channels) API](channels.md)
* 穩定的響應式整合
* 以及更多內容

從 Kotlin 1.5.0 開始，[實驗性協同程式](whatsnew14.md#exclusion-of-the-deprecated-experimental-coroutines)已被停用，不再支援 `-Xcoroutines=experimental` 旗標。

請在[變更日誌](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.5.0-RC)和 [`kotlinx.coroutines` 1.5.0 發布部落格文章](https://blog.jetbrains.com/kotlin/2021/05/kotlin-coroutines-1-5-0-released/)中了解更多資訊。

<video src="https://www.youtube.com/v/EVLnWOcR0is" title="kotlinx.coroutines 1.5.0"/>

### Serialization 1.2.1 {id="serialization-1-2-1"}

`kotlinx.serialization` [1.2.1](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.2.1) 發布，帶來了：
* JSON 序列化效能改善
* 支援 JSON 序列化中的多個名稱
* 從 `@Serializable` 類別產生實驗性的 .proto 架構 (schema)
* 以及更多內容

請在[變更日誌](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.2.1)和 [`kotlinx.serialization` 1.2.1 發布部落格文章](https://blog.jetbrains.com/kotlin/2021/05/kotlinx-serialization-1-2-released/)中了解更多資訊。

<video src="https://www.youtube.com/v/698I_AH8h6s" title="kotlinx.serialization 1.2.1"/>

### dateTime 0.2.0 {id="datetime-0-2-0"}

`kotlinx-datetime` [0.2.0](https://github.com/Kotlin/kotlinx-datetime/releases/tag/v0.2.0) 發布，帶來了：
* 可序列化 (`@Serializable`) 的 Datetime 物件
* `DateTimePeriod` 和 `DatePeriod` 的正規化 API
* 以及更多內容

請在[變更日誌](https://github.com/Kotlin/kotlinx-datetime/releases/tag/v0.2.0)和 [`kotlinx-datetime` 0.2.0 發布部落格文章](https://blog.jetbrains.com/kotlin/2021/05/kotlinx-datetime-0-2-0-is-out/)中了解更多資訊。

## 遷移至 Kotlin 1.5.0 {id="migrating-to-kotlin-1-5-0"}

IntelliJ IDEA 和 Android Studio 將在 Kotlin 外掛程式 1.5.0 可用時建議進行更新。

若要將現有專案遷移至 Kotlin 1.5.0，只需將 Kotlin 版本變更為 `1.5.0` 並重新匯入您的 Gradle 或 Maven 專案即可。[了解如何更新至 Kotlin 1.5.0](releases.md#update-to-a-new-kotlin-version)。

若要使用 Kotlin 1.5.0 建立新專案，請更新 Kotlin 外掛程式，然後從 **File** | **New** | **Project** 執行專案精靈。

新的命令列編譯器可於 [GitHub 發布頁面](https://github.com/JetBrains/kotlin/releases/tag/v1.5.0)下載。

Kotlin 1.5.0 是一個特性版本，因此可能會給語言帶來不相容的變更。請在 [Kotlin 1.5 相容性指南](compatibility-guide-15.md)中找到此類變更的詳細清單。