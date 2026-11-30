[//]: # (title: Kotlin 2.4.0 新功能)

<show-structure depth="1"/>

<web-summary>閱讀 Kotlin 2.4.0 版本資訊，涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及對 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發布日期：2026 年 7 月 14 日](releases.md#release-history)_

<tldr>
    <p>關於錯誤修正版本 2.4.10 的詳細資訊，請參閱<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.10">變更記錄</a></p>
</tldr>

Kotlin 2.4.0 正式發布！以下是主要亮點：

* **語言：** [穩定版上下文參數、明確支援欄位，以及註解使用處目標的多項功能](#stable-features)
* **標準函式庫：** [穩定支援 UUID API](#stable-uuid-api-in-the-common-kotlin-standard-library) 與[檢查排序順序的支援](#support-for-checking-sorted-order)
* **Kotlin/JVM：** [支援 Java 26](#support-for-java-26) 與[中繼資料中的註解預設啟用](#annotations-in-metadata-enabled-by-default)
* **Kotlin/Native：** [支援 Swift 套件作為相依性、Swift 匯出更新，以及預設啟用 CMS GC](#kotlin-native)
* **Kotlin/Wasm：** [預設啟用增量編譯，並支援 WebAssembly Component Model](#kotlin-wasm)
* **Kotlin/JS**：[支援值類別 (value class) 匯出，以及在 JS 程式碼內嵌中支援 ES2015 特性](#kotlin-js)
* **Gradle：** [相容於 Gradle 9.5.0](#gradle)
* **Maven：** [自動對齊 Java 與 JVM 目標版本](#maven)
* **Kotlin 編譯器：** [在 `.klib` 編譯期間提供更一致的內嵌函式行為](#consistent-intra-module-function-inlining-during-klib-compilation)

您也可以觀看這部影片來快速了解更新內容：

<video src="https://www.youtube.com/v/RI4J0C2_FR8" title="What's New in Kotlin 2.4"/>

> 關於 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin 2.4.0 {id="update-to-kotlin-2-4-0"}

最新版本的 Kotlin 已包含在最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)
與 [Android Studio](https://developer.android.com/studio) 中。

若要更新至新的 Kotlin 版本，請確保您的 IDE 已更新至最新版本，並在建置指令碼中[將 Kotlin 版本更改](releases.md#update-to-a-new-kotlin-version)為 2.4.0。

## 新功能 {id=new-stable-features}
<primary-label ref="stable"/>

在先前的 Kotlin 版本中，有幾項新功能以實驗性（Experimental）形式推出。
以下功能現已在 Kotlin 2.4.0 中晉升為[穩定版 (Stable)](components-stability.md#stability-levels-explained)，因此您不再需要宣告 opt-in 即可使用它們：

* [上下文參數](context-parameters.md)，除了[上下文引數](#explicit-context-arguments-for-context-parameters)與[可呼叫參照](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md#callable-references)之外
* [屬性的 `@all` 中繼目標](annotations.md#all-meta-target)
* [註解使用處目標的新預設規則](annotations.md#defaults-when-no-use-site-targets-are-specified)
* [明確支援欄位](properties.md#explicit-backing-fields)
* [通用 Kotlin 標準函式庫中的穩定版 UUID API](#stable-uuid-api-in-the-common-kotlin-standard-library)
* [在 JVM 上將無正負號整數轉換為 `BigInteger` 的新 API](#new-api-for-converting-unsigned-integers-to-biginteger-on-the-jvm)
* [支援檢查排序順序](#support-for-checking-sorted-order)
* [支援將值類別匯出至 JavaScript/TypeScript](#support-for-value-class-export-to-javascript-typescript)
* [內嵌 JS 程式碼時支援 ES2015 特性](#support-for-es2015-features-when-inlining-js-code)
* [Maven：自動對齊 Java 與 JVM 目標版本](#automatic-alignment-between-java-and-jvm-target-versions)
* [支援 Maven Toolchains](#support-for-maven-toolchains)

## 新功能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

* [上下文參數的明確上下文引數](#explicit-context-arguments-for-context-parameters)
* [支援集合常值](#support-for-collection-literals)
* [改進的編譯期常數](#improved-compile-time-constants)
* [改進高階函式的未使用結果檢查](#improved-unused-result-checks-for-higher-order-functions) 
* [新增 `@IntroducedAt` 註解以針對選用參數產生基於版本的多載](#new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters)
* [新增 Map 備援函式以區分 `null` 值與不存在的鍵](#new-map-fallback-functions-to-distinguish-null-values-and-missing-keys)
* [Swift 套件匯入](#swift-package-import)
* [Swift 匯出進入 Alpha 階段，具備更完善的並行支援](#swift-export-goes-alpha-with-improved-concurrency-support)
* [支援 WebAssembly Component Model](#support-for-the-webassembly-component-model)

## 語言 {id="language"}

Kotlin 2.4.0 將上下文參數、明確支援欄位與註解使用處目標等特性晉升為[穩定版 (Stable)](components-stability.md#stability-levels-explained)。
此版本還引入了[上下文參數的明確上下文引數](#explicit-context-arguments-for-context-parameters)。

### 穩定版功能 {id="stable-features"}
<secondary-label ref="language"/>

Kotlin 2.2.0 和 2.3.0 引入了幾項[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 語言特性。我們很高興地宣布，以下語言特性在此版本中已晉升為[穩定版 (Stable)](components-stability.md#stability-levels-explained)：

* [上下文參數](whatsnew22.md#preview-of-context-parameters)，除了[上下文引數](#explicit-context-arguments-for-context-parameters)與[可呼叫參照](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md#callable-references)之外
* [屬性的 `@all` 中繼目標](annotations.md#all-meta-target)
* [註解使用處目標的新預設規則](annotations.md#defaults-when-no-use-site-targets-are-specified)
* [明確支援欄位](properties.md#explicit-backing-fields)

[請參閱 Kotlin 語言設計特性與提案的完整清單](kotlin-language-features-and-proposals.md)。

### 匯入語句最後一節不再出現棄用警告 {id="no-more-deprecation-warnings-on-the-last-segments-of-imports"}
<secondary-label ref="language"/>

在之前的 Kotlin 版本中，當匯入已棄用的類別時，呼叫點以及匯入指示詞本身都會回報棄用錯誤。由於無法隱藏匯入上的棄用錯誤，您可能透過隱藏整個檔案的棄用回報或使用萬用字元匯入（star import）來因應此問題。

由於在大多數情況下，對被呼叫符號的匯入回報棄用並沒有實質幫助，因此 Kotlin 2.4.0 在匯入指示詞的最後一節參照到已棄用符號時，將不會發出警告。

如需更多資訊，請參閱 [KT-30155](https://youtrack.jetbrains.com/issue/KT-30155)。

### 上下文參數的明確上下文引數 {id="explicit-context-arguments-for-context-parameters"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 為[上下文參數](context-parameters.md)引入了明確上下文引數。

Kotlin 2.3.20 [變更了上下文參數的多載解析方式](whatsnew2320.md#changes-to-overload-resolution-for-context-parameters)。
這導致僅因上下文參數不同而區分的多載呼叫可能會產生模糊不清的情況。

現在，您可以透過在呼叫點傳遞明確上下文引數來解決此模糊問題。

以下為範例：

```kotlin
class EmailSender
class SmsSender

context(emailSender: EmailSender)
fun sendNotification() {
    println("Sent email notification")
}

context(smsSender: SmsSender)
fun sendNotification() {
    println("Sent SMS notification")
}

context(defaultEmailSender: EmailSender, defaultSmsSender: SmsSender)
fun notifyUser() {
    
    // 選擇帶有 EmailSender 上下文參數的多載
    sendNotification(emailSender = defaultEmailSender)

    // 選擇帶有 SmsSender 上下文參數的多載
    sendNotification(smsSender = defaultSmsSender)
}
```

您也可以使用明確上下文引數來取代 `context()` 函式，以減少巢狀結構並使某些呼叫更容易閱讀。
如果您需要在多次呼叫中使用相同的上下文引數，請改用 `context()` 函式。

此功能目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。若要 opt-in，請將以下編譯器選項新增至您的建置檔案中：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xexplicit-context-arguments")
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
                    <arg>-Xexplicit-context-arguments</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0448-explicit-context-arguments.md)。

### 支援集合常值 {id="support-for-collection-literals"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 引入了對集合常值的實驗性支援。現在您可以使用方括號 `[]` 以更簡潔直觀的方式建立集合。

例如：

```kotlin
fun main() {
    // 帶有顯式類型宣告的可變清單
    // val shapes: MutableList<String> = mutableListOf("triangle", "square", "circle")

    // 使用方括號語法的可變清單
    val shapes: MutableList<String> = ["triangle", "square", "circle"]
    println(shapes)
    // [triangle, square, circle]
}
```
{validate="false"}

> 目前集合常值無法用於建構在 Java 中定義的集合。如需更多資訊，請參閱 [KT-80494](https://youtrack.jetbrains.com/issue/KT-80494)。
>
{style="note"}

如果編譯器沒有足夠的資訊來推論集合型別，它會預設為 `List` 型別：

```kotlin
fun main() {
    val fruit = ["apple", "banana", "cherry"]
    
    println(fruit)
    // [apple, banana, cherry]
}
```
{validate="false"}

您也可以宣告自訂的 `operator fun of` 函式，以便在自己的型別上使用方括號語法。例如，若您有以下的 `DoubleMatrix` 類別：

```kotlin
class DoubleMatrix(vararg val rows: Row) {
    companion object {
        operator fun of(vararg rows: Row) = DoubleMatrix(*rows)
    }
    class Row(vararg val elements: Double) {
        companion object {
            operator fun of(vararg elements: Double) = Row(*elements)
        }
    }
}
```
{validate="false"}

您可以像這樣建立一個 `identityMatrix` 類別執行個體：

```kotlin
fun main() {
    val identityMatrix: DoubleMatrix = [
        [1.0, 0.0, 0.0],
        [0.0, 1.0, 0.0],
        [0.0, 0.0, 1.0],
    ]
}
```
{validate="false"}

在此範例中，編譯器會將巢狀的集合常值轉換為呼叫對應的 `operator fun of` 函式。編譯器會遞迴解析這些呼叫，並使用預期的型別來選擇正確的多載。

此功能目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。若要 opt-in，請將以下編譯器選項新增至您的建置檔案中：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcollection-literals")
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
                    <arg>-Xcollection-literals</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)。

### 改進的編譯期常數 {id="improved-compile-time-constants"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 針對[編譯期常數](properties.md#compile-time-constants)帶來了實驗性改進，使數值和字串型別的支援更加一致且易於使用。這些改進包括支援：

* 無正負號型別的運算。
* 字串的標準函式庫函式，例如 `.lowercase()`、`.uppercase()` 與 `.trim()` 函式。
* 求值[列舉常數](enum-classes.md#working-with-enum-constants)及 [`KCallable` 介面](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/)的 `.name` 屬性。

為了清楚標明哪些函式是在編譯期求值，Kotlin 2.4.0 引入了 `IntrinsicConstEvaluation` 註解。
有些函式已在編譯期求值，但尚未加上該註解。後續版本將會為其餘函式補上註解。如需受支援函式的清單，請參閱 KEEP 的[附錄](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md#appendix)。

此功能目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。若要 opt-in，請將以下編譯器選項新增至您的建置檔案中：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xintrinsic-const-evaluation")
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
                    <arg>-Xintrinsic-const-evaluation</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)。

### 改進高階函式的未使用結果檢查 {id="improved-unused-result-checks-for-higher-order-functions"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 引入了新的實驗性 `returnsResultOf()` 協定 (contract)，以改進[未使用的傳回值檢查器](unused-return-value-checker.md)。

此協定讓檢查器能夠區分可以被忽略的未使用結果，以及傳回 Lambda 結果的高階函式（例如 `let` 作用域函式）所產生的具意義未使用結果。

> Kotlin 協定目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。若要 opt-in，請在宣告帶有協定的函式時加上
> `@OptIn(ExperimentalContracts::class)` 註解。
>
{style="warning"}

若要使用此功能，請在函式的協定中加入 `returnsResultOf()`：

```kotlin
import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
inline fun <T, R> T.customLet(block: (T) -> R): R {
    contract {
        returnsResultOf(block)
    }
    return block(this)
}
```

以下是針對可 null 值使用自訂 `.customLet()` 函式的範例：

```kotlin
fun handleNullablePackageName(packageName: String?, builder: StringBuilder) {
    // 檢查器不會回報警告，
    // 因為 append() 函式的傳回值可以被忽略
    packageName?.customLet { builder.append(it) }

    // 檢查器會回報警告，因為傳回的字串未被使用
    packageName?.customLet { "kotlin.$it" }
}
```

未使用的傳回值檢查器目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)，且必須啟用才會回報未使用的傳回值。
如需啟用與設定檢查器的更多資訊，請參閱[未使用的傳回值檢查器](unused-return-value-checker.md#configure-the-unused-return-value-checker)。

#### 如何啟用 {id=how-to-enable-unused-return-value-checker}

`returnsResultOf()` 協定為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。請注意，使用它會產生早期 Kotlin 編譯器版本無法讀取的預發行二進位檔。若要 opt-in，請將以下編譯器選項新增至您的建置檔案中：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-returns-result-of")
    }
}
```

</tab> <tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xallow-returns-result-of</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```
</tab> 
</tabs>

### 新增 `@IntroducedAt` 註解以針對選用參數產生基於版本的多載 {id="new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 引入了 `@IntroducedAt` 註解，以便在向已發布的 API 新增選用參數時保持二進位相容性。

以往，在函式中新增選用參數通常需要使用 `@JvmOverloads`，這可能會產生超出需求的多載。
或者，為了保持二進位相容性，您必須將舊版簽章保留為隱藏的已棄用多載。

透過 `@IntroducedAt` 註解，您可以在新增的選用參數上標註引入該參數的版本。
編譯器會利用這些資訊自動產生對應的隱藏多載。

此註解目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。若要 opt-in，請使用 `@OptIn(ExperimentalVersionOverloading::class)` 註解。

以下為範例：

```kotlin
@OptIn(ExperimentalVersionOverloading::class)
fun Button(
    label: String = "",
    color: Color = DefaultColor,
    @IntroducedAt("1.1") borderColor: Color = DefaultBorderColor,
    @IntroducedAt("1.2") borderStyle: Style = DefaultBorderStyle,
    @IntroducedAt("1.2") borderWidth: Int = 1,
    onClick: () -> Unit
) {
    // 函式主體
}
```

在此範例中，編譯器會為舊版的 `Button()` 函式產生隱藏多載。

由於 `@IntroducedAt` 和 `@JvmOverloads` 都會產生多載，同時使用兩者可能會導致多載衝突。
如果您同時使用了這兩個註解，編譯器將會回報警告。如果您忽略該警告，編譯器會優先使用從 `@IntroducedAt` 註解產生的多載。

## 標準函式庫 {id="standard-library"}

Kotlin 2.4.0 穩定了通用 Kotlin 標準函式庫對 UUID 的支援。它還新增了在 JVM 上將無正負號整數轉換為 `BigInteger` 的新擴充函式，並支援檢查排序順序。

### 通用 Kotlin 標準函式庫中的穩定版 UUID API {id="stable-uuid-api-in-the-common-kotlin-standard-library"}
<secondary-label ref="standard-library"/>

Kotlin 2.0.20 引入了[用於產生 UUID 的類別](whatsnew2020.md#support-for-uuids-in-the-common-kotlin-standard-library)（通用唯一識別碼），並支援在 Kotlin 與 Java UUID 之間互相轉換。後續版本逐漸改進此實驗性功能，加入了以下支援：

* [使用 `<` 和 `>` 運算子比較 UUID](whatsnew2120.md#changes-in-uuid-parsing-formatting-and-comparability)
* [從十六進位連字號格式和純文字格式剖析 UUID](uuids.md#parse-uuids)
* [在剖析無效的 UUID 時傳回 `null`](whatsnew23.md#support-for-returning-null-when-parsing-invalid-uuids)。

在 Kotlin 2.4.0 中，[`kotlin.uuid.Uuid` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.uuid/-uuid/) 晉升為[穩定版 (Stable)](components-stability.md#stability-levels-explained)。
唯一的例外是[用於產生 V4 和 V7 UUID 的函式](whatsnew23.md#support-for-generating-v7-uuids-for-specific-timestamps)，它們仍為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)且仍需 opt-in。

如需更多有關如何操作 UUID 的資訊，請參閱 [UUID](uuids.md)。

### 支援檢查排序順序 {id="support-for-checking-sorted-order"}
<secondary-label ref="standard-library"/>

Kotlin 2.4.0 為可迭代物件 (iterables)、陣列和序列新增了用於檢查排序順序的新擴充函式。

包括以下擴充函式：

* `.isSorted()`
* `.isSortedDescending()`
* `.isSortedWith(comparator)`
* `.isSortedBy(selector)`
* `.isSortedByDescending(selector)`

您可以使用這些擴充函式來檢查元素是否已排序，無需重新對其進行排序或自行編寫輔助函式。
如果元素按指定順序排列，或者元素少於兩個，則它們傳回 `true`，否則傳回 `false`。
這些函式一旦遇到未按順序排列的成對元素就會立即停止，因此對大量資料輸入非常高效。

以下是使用 `.isSorted()` 和 `.isSortedBy()` 函式檢查排序順序的範例：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val numbers = listOf(1, 2, 3, 4)
    println(numbers.isSorted())
    // true

    val users = listOf(
        User("Alice", 24),
        User("Bob", 31),
        User("Charlie", 29),
    )
    println(users.isSortedBy(User::age))
    // false
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0-Beta2" id="kotlin-2-4-0-check-sorted-order"}

### 在 JVM 上將無正負號整數轉換為 `BigInteger` 的新 API {id="new-api-for-converting-unsigned-integers-to-biginteger-on-the-jvm"}
<secondary-label ref="standard-library"/>

Kotlin 2.4.0 在 JVM 上引入了 `UInt.toBigInteger()` 和 `ULong.toBigInteger()` 擴充函式。

以往，將 `UInt` 和 `ULong` 值轉換為 `BigInteger` 需要透過字串轉換的通融作法或自訂轉換邏輯。
從 Kotlin 2.4.0 開始，您現在可以使用 `.toBigInteger()` 直接將無正負號整數值轉換為 `BigInteger`。

以下為範例：

```kotlin
fun main() {
    //sampleStart
    val unsignedLong = Long.MAX_VALUE.toULong() + 1uL
    val unsignedInt = UInt.MAX_VALUE

    println(unsignedLong.toBigInteger())
    // 9223372036854775808

    println(unsignedInt.toBigInteger())
    // 4294967295
   //sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0-Beta2" id="kotlin-2-4-0-convert-unsigned-int"}

### 新增 Map 備援函式以區分 `null` 值與不存在的鍵 {id="new-map-fallback-functions-to-distinguish-null-values-and-missing-keys"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="standard-library"/>

Kotlin 2.4.0 為包含可 null 值的 Map 新增了現有 [`.getOrElse()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/get-or-else.html)
和 [`.getOrPut()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/get-or-put.html) [Map 擴充函式](map-operations.md)的新變體。這些函式會擷取某個鍵的值，或使用預設值作為備援。
對於包含可 null 值的 Map，新變體讓您可以選擇儲存的 `null` 值是要表現得像是不存在的鍵還是已存在的值，並且在函式名稱中清楚表明了該選擇。

新的擴充函式包含：

* `.getOrElseIfNull(key, defaultValue)` 與 `.getOrPutIfNull(key, defaultValue)`：如果鍵不存在或其值為 `null`，則傳回預設值，類似於現有的 `.getOrElse()` 與 `.getOrPut()` 函式。
* `.getOrElseIfMissing(key, defaultValue)` 與 `.getOrPutIfMissing(key, defaultValue)`：僅在 Map 不包含指定的鍵時才傳回預設值。

這些 API 目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)，需要透過 `@OptIn(ExperimentalStdlibApi::class)` 註解進行 opt-in。

以下範例展示了當鍵存在但值為 `null` 時，`.getOrPutIfNull()` 與 `.getOrPutIfMissing()` 之間的差異：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val mapForNull = mutableMapOf<String, String?>("user" to null)
    val mapForMissing = mutableMapOf<String, String?>("user" to null)

    // 若 "user" 的值為 null 則取代該值
    mapForNull.getOrPutIfNull("user") { "default_user" }

    println(mapForNull)
    // {user=default_user}

    // 保留 null 值，因為 "user" 存在於 Map 中
    mapForMissing.getOrPutIfMissing("user") { "default_user" }

    println(mapForMissing)
    // {user=null}
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0" id="kotlin-2-4-0-getorput-diff"}

您也可以將 `.getOrElseIfMissing()` 和 `.getOrPutIfMissing()` 函式用於儲存可 null 值的快取。
如果 `defaultValue` 傳回 `null`，Map 會將其儲存，且不會再針對相同的鍵呼叫 `defaultValue`。

以下為範例：

```kotlin
data class Response(val body: String)

class Service {
    var queryCount = 0

    fun query(key: String): Response? {
        queryCount += 1
        return null
    }
}

//sampleStart
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val service = Service()
    val cache = mutableMapOf<String, Response?>()

    fun getCachedResponseOrQuery(key: String): Response? =
        cache.getOrPutIfMissing(key) { service.query(key) }

    // 由於快取中不包含 "user"，因此儲存 null
    getCachedResponseOrQuery("user")

    println(cache)
    // {user=null}

    // 使用快取的 null，不再查詢服務
    getCachedResponseOrQuery("user")

    println(service.queryCount)
    // 1
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0" id="kotlin-2-4-0-getorif-missing"}

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-67337) 提供您的寶貴意見。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 2.4.0 支援新的 Java 版本，並預設啟用了中繼資料中的註解。

### 支援 Java 26 {id="support-for-java-26"}
<secondary-label ref="jvm"/>

從 Kotlin 2.4.0 開始，編譯器能夠產生包含 Java 26 位元組碼的類別。

### 中繼資料中的註解預設啟用 {id="annotations-in-metadata-enabled-by-default"}
<secondary-label ref="jvm"/>

Kotlin 2.2.0 中的 Kotlin Metadata JVM 函式庫[引入了讀取儲存在 Kotlin 中繼資料中之註解的支援](whatsnew22.md#support-for-reading-and-writing-annotations-in-kotlin-metadata)。透過這項支援，Kotlin 編譯器會將註解與 JVM 位元組碼一同寫入中繼資料中，讓 Kotlin Metadata JVM 函式庫可以存取它們。因此，註解處理器和其他工具可以在中繼資料層級理解並操作這些註解，而無需使用反射或修改原始碼。

在 Kotlin 2.4.0 中，此支援已預設啟用。

## Kotlin/Native {id="kotlin-native"}

從 Kotlin 2.4.0 開始，[Swift 匯出晉升為 Alpha 階段](#swift-export-goes-alpha-with-improved-concurrency-support)。
此版本還帶來了對 [Swift 套件匯入](#swift-package-import)、Xcode 26.4 的支援，以及記憶體佔用與垃圾收集的改進。

### 記憶體垃圾收集器中預設啟用並行標記 {id="default-concurrent-marking-in-garbage-collector"}
<secondary-label ref="native"/>

在 Kotlin 2.0.20 中，Kotlin 團隊[引入了對並行標記清除垃圾收集器 (CMS GC) 的實驗性支援](whatsnew2020.md#concurrent-marking-in-garbage-collector)。在處理了使用者回饋並修復衰退問題後，我們已準備好從 Kotlin 2.4.0 開始預設啟用 CMS。

先前垃圾收集器中預設的平行標記並行清除 (PMCS) 設定，在 GC 標記堆積中的物件時必須暫停應用程式執行緒。相比之下，CMS 允許標記階段與應用程式執行緒並行執行。

這顯著改善了 GC 暫停時間和應用程式回應性，這對於延遲敏感型應用程式的效能至關重要。CMS 在使用 [Compose Multiplatform](https://blog.jetbrains.com/kotlin/2024/10/compose-multiplatform-1-7-0-released/#performance-improvements-on-ios) 建置的 UI 應用程式效能基準測試中已展現其成效。

如果您遇到問題，可以切換回 PMCS。若要還原，請在 `gradle.properties` 檔案中設定以下[二進位選項](native-binary-options.md)：

```none
kotlin.native.binary.gc=pmcs
```

如需更多有關 Kotlin/Native 垃圾收集器的資訊，請參閱我們的[文件](native-memory-manager.md#garbage-collector)。

### 降低去虛擬化分析期間的記憶體佔用 {id="reduced-memory-consumption-during-devirtualization-analysis"}
<secondary-label ref="native"/>

以往，去虛擬化分析是 Kotlin/Native 編譯器中消耗最多記憶體的階段之一。具體來說，連結發布（link release）工作消耗了過多記憶體，特別是在大型專案中。

Kotlin 2.4.0 引入了有助於降低連結發布工作期間尖峰記憶體佔用的改進。

根據我們一位 EAP 使用者的效能基準測試，改進後的去虛擬化分析將連結發布工作的記憶體消耗減少了一半，節省了至少 13 GB。

### 支援 Xcode 26.4 {id="support-for-xcode-26-4"}
<secondary-label ref="native"/>

從 Kotlin 2.4.0 開始，Kotlin/Native 編譯器支援 Xcode 26.4——Xcode 最新的穩定版本之一。

您現在可以更新 Xcode 並取得最新 API，繼續針對 Apple 作業系統進行 Kotlin 專案的開發。

### LLVM 更新至版本 21 {id="llvm-update-to-version-21"}
<secondary-label ref="native"/>

在 Kotlin 2.4.0 中，我們將 LLVM 從版本 19 更新至 21。新版本包含了效能改進，並有助於維持 Kotlin/Native 編譯器的最新狀態。

此更新不應影響您的程式碼，但如果您遇到任何問題，請回報至我們的[問題追蹤器](http://kotl.in/issue)。

### Apple 目標支援的變更 {id="changes-to-apple-target-support"}
<secondary-label ref="native"/>

Kotlin 2.4.0 提高了 Apple 目標預設支援的最低版本：

* 對於 iOS 和 tvOS，從 14.0 提高至 15.0。
* 對於 macOS，從 11.0 提高至 12.0。
* 對於 watchOS，從 7.0 提高至 8.0。

如果您的專案需要支援比預設版本更舊的版本，請在建置檔案中使用 `freeCompilerArgs` 選項：

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### Swift 匯出進入 Alpha 階段，具備更完善的並行支援 {id="swift-export-goes-alpha-with-improved-concurrency-support"}
<primary-label ref="alpha"/>

<secondary-label ref="native"/>

從 Kotlin 2.4.0 開始，Kotlin 透過 Swift 匯出與 Swift 的互通性正式進入 Alpha 階段！
此版本為並行支援帶來了重大改進，在 Swift 匯出中加入了原生且直接的結構化並行，並具備將 `kotlinx.coroutines` flow 匯出至 Swift 的能力。

#### 支援結構化並行 {id="support-for-structured-concurrency"}
您現在可以順暢地從 Swift 呼叫掛起的 Kotlin 程式碼。Kotlin [`suspend` 函式](composing-suspending-functions.md)與掛起函式型別會匯出為 Swift 慣用的 `async` 對等項目：

```kotlin
// Kotlin
suspend fun hello(): String {
    delay(1000)
    return "Hello Swift! This is Kotlin."
}
```

```swift
// Swift
let msg = try await hello()
```
#### 將 flow 型別匯出至 Swift {id="export-of-flow-types-to-swift"}

此更新還增加了將 `kotlinx.coroutines` flow 匯出至 Swift 的支援。`kotlinx.coroutines` 中的 flow 代表可以並行發出和取用的非同步資料流。它們常用於響應式程式設計模式，例如監聽資料庫更新、網路請求或 UI 事件。

以往，將 [`kotlinx.coroutines.flow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/) 中的 `Flow` 介面公開給 Swift 的唯一方式是透過第三方解決方案。現在您可以開箱即用地將 flow 匯出為 Swift 的慣用對等項目：[`AsyncSequence`](https://developer.apple.com/documentation/Swift/AsyncSequence)。

此功能已預設啟用。您可以將任何包含 `Flow` 型別的公開 API 匯出至 Swift，同時保留型別資訊。
例如：

```kotlin
// Kotlin
// 匯出 Flow 時會保留 String 型別
fun flowOfStrings(): Flow<String> = flowOf("hello", "any", "world")
```

```Swift
// Swift
var actual: [String] = []

// 從 Kotlin 正確推論出 String 型別
for try await element in flowOfStrings().asAsyncSequence() {
    actual.append(element)
}
```

如需更多關於 Swift 匯出的資訊，請參閱我們的[文件](native-swift-export.md)。

### Swift 套件匯入 {id="swift-package-import"}
<primary-label ref="experimental-general"/>

<secondary-label ref="native"/>

Kotlin Multiplatform 專案現在可以在其 Gradle 設定中宣告 [Swift 套件](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/)作為 iOS 應用程式的相依性：

```kotlin
// build.gradle.kts
kotlin {
    swiftPMDependencies {
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.11.0"),
            products = listOf(
                product("FirebaseAI"),
                product("FirebaseAnalytics"),
                // ...
            )
        )
    }
}
```
{validate="false"}

如需實用範例和更詳細的資訊，請參閱 [SwiftPM 匯入](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)。

如果您的專案依賴 CocoaPods 相依項，您可以將目前的設定移轉為使用 Swift 套件。KMP 工具已考量到此使用情境，並可協助您自動重新設定專案。如需詳細資訊，請參閱我們的 [CocoaPods 移轉指南](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration.html)。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.4.0 預設為 Kotlin/Wasm 啟用了增量編譯，並引入了對 WebAssembly Component Model 的支援。

### 增量編譯預設啟用 {id="incremental-compilation-enabled-by-default"}
<secondary-label ref="wasm"/>

Kotlin/Wasm 在 Kotlin 2.1.0 中引入了增量編譯。從 Kotlin 2.4.0 開始，它已成為[穩定版 (Stable)](components-stability.md#stability-levels-explained)並預設啟用。
透過此功能，編譯器僅會重新建置受最近變更影響的檔案，從而顯著縮短建置時間。

若要停用增量編譯，請將以下內容新增至專案的 `local.properties` 或 `gradle.properties` 檔案中：

```none
# gradle.properties
kotlin.incremental.wasm=false
```

如果您遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 回報。

### 改進 Chrome DevTools 中內部變數的顯示 {id="improved-display-of-internal-variables-in-chrome-devtools"}
<secondary-label ref="wasm"/>

Kotlin 2.4.0 改進了 Chrome DevTools 中 Kotlin/Wasm 的偵錯體驗，使暫存變數、合成變數（synthetic variable）和內部變數更容易與使用者定義的變數區分開來。

Kotlin 編譯器和編譯器外掛程式（例如 Compose）會產生這些變數。它們現在預設使用 `~` 前綴，因此會被歸類在一起並移動到變數清單的末尾（Chrome DevTools 依名稱排序變數）。

### 支援 WebAssembly Component Model {id="support-for-the-webassembly-component-model"}
<primary-label ref="experimental-general"/>

<secondary-label ref="wasm"/>

Kotlin/Wasm 在 Kotlin 2.4.0 中更進一步，引入了對 [WebAssembly Component Model](https://component-model.bytecodealliance.org/) 的實驗性支援。
該提案定義了一種透過標準化介面和型別從 Wasm 模組建構元件的方法。這種方式有助於 Wasm 從低階二進位指令格式演進為一個用於組合可重複使用、跨語言元件的系統。
它使 Kotlin/Wasm 能夠走出瀏覽器。例如，Kotlin 和 WebAssembly 非常適合用於函式即服務（Function-as-a-Service，亦稱 FaaS 或無伺服器架構）應用程式。

若要體驗此功能，請查看[使用 `wasi:http` 建置的簡易伺服器](https://github.com/Kotlin/sample-wasi-http-kotlin/)。

<img src="kotlin-wasm-wasi-http.gif" alt="使用 WebAssembly Component Model 的 Kotlin/Wasm" width="600"/>

請在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-64569/Kotlin-Wasm-Support-Component-Model) 分享您的回饋。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.4.0 進一步改進了匯出至 JavaScript/TypeScript 的功能，包括支援匯出值類別、介面和型別型變（type variance），以及在內嵌 JS 程式碼時支援 ES2015 特性。

### 支援將值類別匯出至 JavaScript/TypeScript {id="support-for-value-class-export-to-javascript-typescript"}
<secondary-label ref="js"/>

以往只有一般的 Kotlin 類別可以匯出至 JavaScript/TypeScript。
Kotlin 2.4.0 解除了這項限制。您現在可以將 Kotlin 的[內嵌值類別](inline-classes.md)匯出為一般 TypeScript 類別。

若要匯出值類別，請在 Kotlin 端使用 `@JsExport` 註解標記它：

```Kotlin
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

從 TypeScript 端來看，它就像一個一般類別：

```TypeScript
// TypeScript
import { AuthService, Email } from "..."
const auth = new AuthService();

console.log(await auth.login(new Email("jane@example.com"))); 
// "Welcome, jane@example.com!"
console.log(await auth.login(new Email("not-an-email"))); 
// "Invalid email"
```

如需更多資訊，請參閱 [`@JsExport` 註解](js-to-kotlin-interop.md#jsexport-annotation)。

### 內嵌 JS 程式碼時支援 ES2015 特性 {id="support-for-es2015-features-when-inlining-js-code"}
<secondary-label ref="js"/>

從 Kotlin 2.4.0 開始，JavaScript 程式碼內嵌完全支援 [ES2015 特性](js-project-setup.md#set-an-ecmascript-target)。

這對於與第三方函式庫的互通性，以及直接控制自動產生的應用程式程式碼都非常有用。

現在您可以在 [`js()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.js/js.html) 呼叫中使用現代 JS 特性，包括：

* `const` 和 `let` 變數宣告
* ES 類別
* 產生器 (Generators)
* Lambda（[箭頭函式](whatsnew21.md#support-for-generating-es2015-arrow-functions)）
* 展開運算子與其餘運算子 (Spread and rest operators)
* 範本字串

請注意，`js()` 函式的參數應該是字串常數，因為它在編譯期進行剖析並「按原樣」轉換為 JavaScript 程式碼。
例如，若要內嵌展開運算子，請使用：

```kotlin
fun spreadExample(): dynamic = js("""
    const add = (a, b, c) => a + b + c;

    const nums = [1, 2, 3];
    const sum = add(...nums);

    const a = [1, 2, 3];
    const b = [...a, 4, 5, 6];

    return { sum, b: b };
""")
```

如需有關內嵌 JavaScript 程式碼的更多資訊，請參閱[我們的手冊](js-interop.md#inline-javascript)。

### 匯出至 TypeScript 時保留型別型變 {id="preserve-type-variance-when-exporting-to-typescript"}
<secondary-label ref="js"/>

先前，在將型別匯出至 TypeScript 時，泛型位置中的 Kotlin [型變](generics.md#variance)資訊會遺失。

在 Kotlin 2.4.0 中，型變註解會在匯出過程中保留下來，並對應至 TypeScript 的[型變註解](https://www.typescriptlang.org/docs/handbook/2/generics.html#variance-annotations)。

在您的 Kotlin 程式碼中定義泛型型別參數的型變：

```Kotlin
// Kotlin
// 'out' 表示共變（介面只產生 T）
interface Producer<out T> {
    fun produce(): T
}

// 'in' 表示逆變（介面只取用 T）
interface Consumer<in T> {
    fun consume(item: T)
}
```

在 Kotlin 2.4.0 中，產生的 TypeScript 輸出中會保留 `in` 和 `out` 關鍵字：

```TypeScript
// Generated .d.ts
export interface Producer<out T> {
    produce(): T;
}

export interface Consumer<in T> {
    consume(item: T): void;
}
```

### 改進將介面匯出至 JavaScript/TypeScript {id="improved-interface-export-to-javascript-typescript"}
<secondary-label ref="js"/>

Kotlin 2.4.0 讓將 Kotlin 介面匯出至 JavaScript/TypeScript 變得更加便利。

新的 `@JsNoRuntime` 註解移除了先前實作 Kotlin 介面時所需的元資料，允許直接對應至一般的 TypeScript 介面，類似於外部介面（external interface）預設的運作方式。

若要匯出 Kotlin 介面（例如在您的 Kotlin Multiplatform 專案中），請在通用程式碼中以 `@JsNoRuntime` 標註它：

```kotlin
// commonMain
import kotlin.js.JsNoRuntime

@JsNoRuntime
expect interface DataProcessor {
    fun process(data: String): Int 
}
```

然後在特定於 JS 的原始碼中提供實際實作：

```kotlin
// jsMain
@JsNoRuntime
actual interface DataProcessor {
    actual fun process(data: String)
} 
```

由於移除了實作 Kotlin 介面所需的元資料，該介面會直接對應至一般 TypeScript 介面：

```TypeScript
// Generated .d.ts
export interface DataProcessor {
    process(data: string): void;
}
```

`@JsNoRuntime` 註解僅允許用於標準介面，以便 TypeScript 可以將 Kotlin 介面視為一般 TypeScript 介面。因此，以下操作將被禁止：

* `is` 和 `as` 型別檢查。
* 使用 [`::class` 語法](js-reflection.md)進行類別參照。
* 將介面作為具實體化型別引數 (reified type argument) 傳遞。

> 請避免在外部介面上標註 `@JsNoRuntime`，因為這會導致編譯器發出警告。
>
{type="note"}

### 解除匯出介面的限制 {id="lifting-restrictions-on-exporting-interfaces"}
<primary-label ref="experimental-general"/>

<secondary-label ref="js"/>

Kotlin 2.4.0 朝著 `@JsExport` 的穩定化又邁出了一步，改進了 Kotlin 介面的匯出方式。

現在您可以匯出包含巢狀類別和具名伴隨物件的 Kotlin 介面：

```kotlin
@JsExport
interface Identity {
    class Metadata(val tag: String)

    companion object Registry {
        val defaultTag = "GUEST"
    }
}
```

如需更多資訊，請參閱 [`@JsExport` 註解](js-to-kotlin-interop.md#jsexport-annotation)。

## Gradle {id="gradle"}

Kotlin 2.4.0 完全相容於 Gradle 7.6.3 至 9.5.0。您也可以使用最高至最新發布版本的 Gradle。但請注意，這樣做可能會導致棄用警告，且某些新的 Gradle 功能可能無法正常運作。
Kotlin 2.4.0 還帶來了諸多改進，例如跨平台一致的預設模組名稱，以及將編譯器訊息寫入 Kotlin/JVM 的 Problems API。

### 最低支援的 AGP 版本提升至 8.5.2 {id="minimum-supported-agp-version-bumped-to-8-5-2"}
<secondary-label ref="gradle"/>

從 Kotlin 2.4.0 開始，最低支援的 Android Gradle 外掛程式版本為 8.5.2。

### 跨平台一致的模組名稱 {id="consistent-module-names-across-platforms"}
<secondary-label ref="gradle"/>

在 Kotlin 2.4.0 之前，各平台的預設模組名稱並不相同。這種不一致可能導致命名衝突與解析問題。Kotlin 2.4.0 在所有平台上將預設名稱標準化為 `{group}:{project_name}`。

如果您需要將 JVM 模組名稱還原為先前的版本，請在 Kotlin/JVM 專案的 `build.gradle.kts` 檔案中新增以下內容：

```kotlin
kotlin {
    compilerOptions.moduleName(project.name)
}
```

對於多平台專案：

```kotlin
kotlin {
    jvm {
        compilerOptions.moduleName(project.name)
    }
}
```

### 將 Kotlin/JVM 編譯器訊息寫入 Problems API {id="compiler-messages-written-to-problems-api-for-kotlin-jvm"}
<secondary-label ref="gradle"/>

在 Kotlin 2.2.0 中，Kotlin Gradle 外掛程式 (KGP) 開始向 [Gradle 的 Problems API](https://docs.gradle.org/current/userguide/reporting_problems.html) 回報診斷資訊，以在 Gradle CLI 和 IntelliJ IDEA 中提供一致的體驗。

在 Kotlin 2.4.0 中，該外掛程式還會將 Kotlin/JVM 的編譯器訊息寫入 Problems API，使該 API 更接近成為所有記錄與訊息的單一來源。

## Maven {id="maven"}

Kotlin 2.4.0 透過支援 Maven Toolchains 以及自動對齊 Java 與 JVM 目標版本，使專案設定變得更加簡單。

### 自動對齊 Java 與 JVM 目標版本 {id="automatic-alignment-between-java-and-jvm-target-versions"}
<secondary-label ref="maven"/>

為了簡化專案設定並防止相容性問題，Kotlin Maven 外掛程式現在會自動將 JVM 目標版本與專案中設定的 Java 編譯器版本對齊。

這可確保 Kotlin 和 Maven 編譯器以相同的位元組碼版本為目標，避免 Kotlin 產生的位元組碼與專案其餘部分或預期的部署環境不相容的問題。

啟用 `<extensions>` 選項後，您無需設定 `kotlin.compiler.jvmTarget` 或 `kotlin.compiler.jdkRelease` 選項。
如果兩者皆未定義，Kotlin Maven 外掛程式會依以下順序自動解析 JVM 目標版本：

1. 作為在專案屬性或 `maven-compiler-plugin` 設定中定義的 `maven.compiler.release` 版本。

   在這種情況下，Kotlin 編譯器會同時設定 `jvmTarget` 和 `jdkRelease` 編譯器選項，將 API 限制在特定 JDK 版本。

2. 在未設定 Maven release 版本的情況下，作為 `maven.compiler.target` 版本。編譯器目標可以定義在專案屬性中，也可以定義在 `maven-compiler-plugin` 設定中。

   在此情況下，僅設定 Kotlin 的 `jvmTarget`，API 不受限於特定 JDK 版本。

這極大地簡化了您的 Kotlin 專案設定，因此您的 `pom.xml` 檔案可以如下所示：

```xml
<properties>
    <maven.compiler.release>17</maven.compiler.release>
    <kotlin.version>%kotlinVersion%</kotlin.version>
</properties>

<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <version>${kotlin.version}</version>
            <extensions>true</extensions>
        </plugin>
    </plugins>
</build>
```

在建置期間，外掛程式會輸出類似的訊息：

```none
[INFO] Using jvmTarget=17 (derived from maven.compiler.release=17)
```

> `<extensions>` 選項僅檢查專案層級的屬性以及全域的 `maven-compiler-plugin` 設定。
> 它不會檢查外掛程式 `<executions>` 區段中所定義的設定。
>
{style="note"}

如需更多關於專案自動設定的資訊，請參閱[我們的手冊](maven-configure-project.md#jvm-target-version)。

### 支援 Maven Toolchains {id="support-for-maven-toolchains"}
<secondary-label ref="maven"/>

Kotlin 2.4.0 為 Kotlin Maven 外掛程式引入了對 [Maven Toolchains](https://maven.apache.org/guides/mini/guide-using-toolchains.html) 的支援。

該功能有助於管理建置中的 JDK 版本。透過 Maven Toolchains，您可以指定用於 Kotlin 編譯的 JDK 版本，且獨立於執行 Maven 的 JVM 版本（於 `JAVA_HOME` 中設定）。在建置中設定了 `maven-toolchains-plugin` 時，Kotlin Maven 外掛程式會自動採用所選取的 JDK 工具鏈，就像 Maven 編譯器外掛程式和其他 Maven 外掛程式一樣。這讓您可以設定單一工具鏈來控制建置中所有外掛程式所使用的 JDK，包括 Kotlin 編譯：

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-toolchains-plugin</artifactId>
    <version>3.2.0</version>
    <executions>
        <execution>
            <goals>
                <goal>toolchain</goal>
            </goals>
        </execution>
    </executions>
    <configuration>
        <toolchains>
            <jdk>
                <version>21</version>
            </jdk>
        </toolchains>
    </configuration>
</plugin>
```
請記住設定 JDK 版本的不同方式之間的優先順序：

1. `kotlin-maven-plugin` 設定中的 `jdkHome`。顯式設定的 `jdkHome` 選項一律優先於工具鏈版本。 
2. `maven-toolchains-plugin` 中的 JDK 版本。透過 Maven Toolchains 設定的 JDK 版本會覆蓋在 `JAVA_HOME` 路徑中設定的 JDK 版本。
3. `JAVA_HOME` 路徑。

您也可以使用外掛程式專屬的 `<jdkToolchain>` 選項，直接在 `kotlin-maven-plugin` 的工具鏈中設定 JDK 版本。
相較於使用 `maven-toolchains-plugin`，此參數僅影響 Kotlin 編譯，對建置中的其他外掛程式沒有影響。

> 目前，將 `maven-toolchains-plugin` 設定為使用特定 JDK 版本不會影響 `kotlin-maven-plugin` 的 `kapt` 和 `test-kapt` 
> 目標。為了解決此問題，請在 `JAVA_HOME` 路徑中設定所需版本。如需更多詳細資訊，
> 請參閱 [KT-79897](https://youtrack.jetbrains.com/issue/KT-79897)。
>
{style="note"}

如需設定 Kotlin Maven 專案的更多資訊，請參閱我們的[文件](maven-configure-project.md)。

## 建置工具 API {id="build-tools-api"}
<secondary-label ref="bta"/>

Kotlin 2.4.0 為建置工具 API (BTA) 帶來了許多改進。BTA：

* 為大多數 JVM 和通用編譯器選項引入了新型別安全抽象概念。BTA 現在代替用戶端處理其格式，從而降低錯誤風險並提供額外的一層輔助。這項變更在執行期具有向下相容性，但可能會破壞原始碼相容性。
* 現在可以在增量編譯中追蹤非原始碼變更，例如設定不同的 Kotlin 版本或變更編譯器選項。建置系統可以透過 `BaseIncrementalCompilationConfiguration.TRACK_CONFIGURATION_INPUTS` 選項控制此行為。
* 透過 `AbiValidationToolchain` 支援[二進位相容性驗證](gradle-binary-compatibility-validation.md)，使其他建置系統更容易加入此功能。
* 引入了一項新功能，讓建置系統可以透過 [`CompilerMessageRenderer`](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/CompilerMessageRenderer.kt) 介面和 [`JvmCompilationOperation` 建構器](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/jvm/operations/JvmCompilationOperation.kt#L59)自訂編譯器訊息的顯示方式。
* 引入了用於設定 [Kotlin 常駐程式 (daemon)](kotlin-daemon.md) 記錄的新選項：
  * `LOGS_PATH` — 常駐程式記錄檔的目錄。
  * `LOGS_FILE_SIZE_LIMIT` — 最大記錄檔大小（位元組）。
  * `LOGS_FILE_COUNT_LIMIT` — 保留記錄檔的最大數量。

  預設情況下，限制會設定為特定於 Kotlin 編譯器版本的值。若要不設限制，建置工具必須將選項設定為 `null`。

  建置系統可以在設定[執行策略 (execution policy)](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/ExecutionPolicy.kt) 時設定該選項：

  ```kotlin
  val executionPolicy = kotlinToolchains.daemonExecutionPolicy {
      set(ExecutionPolicy.WithDaemon.LOGS_PATH, Paths("/var/log/kotlin-daemon"))
      set(ExecutionPolicy.WithDaemon.LOGS_FILE_SIZE_LIMIT, 10_485_760L)
      set(ExecutionPolicy.WithDaemon.LOGS_FILE_COUNT_LIMIT, 10)
  }
  ```

## Kotlin 編譯器 {id="kotlin-compiler"}

Kotlin 2.4.0 包含了在 `.klib` 編譯期間對同模組內宣告之內嵌函式更一致的行為。

### klib 編譯期間一致的模組內函式內嵌 {id="consistent-intra-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

先前，[函式內嵌](inline-functions.md)在不同 Kotlin 平台上的行為並不一致。JetBrains 團隊正努力將其在所有支援的平台上統一，以確保相同的相容性保證。

在 Kotlin/JVM 上，函式內嵌發生在編譯期。因此，當使用 Kotlin/JVM 編譯器編譯 Kotlin 原始碼時，產生的 class 檔案在位元組碼中沒有內嵌函式呼叫，因為內嵌函式的主體已被內嵌到其呼叫點中，所以它們的行為在編譯期間就已固定。

相反地，在 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 上，函式內嵌在 source-to-klib 編譯期間並未發生，僅在產生二進位檔期間發生。因此，內嵌函式的行為在 `.klib` 編譯期間並未固定，且 `.klib` 程式庫無法為內嵌函式提供與 Kotlin/JVM 相同的相容性保證。

Kotlin 2.4.0 跨出了統一內嵌函式行為的第一步，在產生 `.klib` 產物時啟用了模組內內嵌：

```kotlin
// 現有的 logging.klib 程式庫
inline fun logDebug(message: String) {
    println("[DEBUG] $message")
}
```

```kotlin
// 目前編譯的 App 模組
inline fun greetUser(name: String) {
    println("Hello, $name!")
}

fun main() {
    logDebug("App started") // 未內嵌：宣告於另一個模組
    greetUser("Alice")      // 已內嵌：宣告於同一個模組
}
```

當編譯為 `.klib` 時，程式碼看起來類似：

```kotlin
// 虛擬碼
fun main() {
    logDebug("App started")  // 未內嵌，宣告於另一個模組
    val tmp0 = "Alice"
    println("Hello, $tmp0!") // 從 greetUser() 內嵌
}
```

這意味著在 `.klib` 編譯期間，僅有宣告在同一個模組中的內嵌函式會被內嵌。在此情況下，其他函式將在產生平台特定二進位檔期間進行內嵌。

#### 如何啟用 {id=how-to-enable-intra-module-inlining}

從 2.4.0 開始，Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 預設啟用了模組內內嵌。

如果您在使用此功能時遇到非預期的問題，可以在命令列中使用以下編譯器選項將其停用：

```bash
-Xklib-ir-inliner=disabled
```

下一步是啟用跨模組內嵌，以確保專案中的所有內嵌函式都能一致地進行內嵌。這項變更計劃在未來的 Kotlin 版本中推出，但您現在就可以在命令列中使用以下編譯器選項進行體驗：

```bash
-Xklib-ir-inliner=full
```

歡迎在 [YouTrack](https://kotl.in/issue) 分享您的意見並回報任何問題。

### 跨 Kotlin 編譯器的一致部分程式庫連結 {id="consistent-partial-library-linkage-across-kotlin-compilers"}
<secondary-label ref="compiler"/>

在 Kotlin 1.9.0 中，Kotlin/Native 和 Kotlin/JS 編譯器已預設啟用部分程式庫連結，Kotlin/Wasm 也在 Kotlin 2.0.0 中跟進。此功能有效讓編譯器能夠以與 Kotlin/JVM 一致的方式處理 Kotlin 程式庫中的連結問題。

從那時起，我們沒有收到負面回饋，也沒有發現使用者在他們的專案中停用部分連結。
這就是為什麼從 Kotlin 2.4.0 開始，部分連結始終處於啟用狀態，且 `-Xpartial-linkage` 編譯器選項現在已棄用。

所有 Kotlin 編譯器的預設記錄層級為 `SILENT`。在編譯期間不會回報連結問題。若要在您的專案中變更此行為，請在建置檔案中設定 `-Xpartial-linkage-loglevel` 編譯器選項：

```kotlin
// build.gradle.kts
kotlin {
    macosX64("native") {
        binaries.executable()
        
        compilations.configureEach {
            compilerOptions.configure {
                // 以 “info” 記錄層級回報連結問題：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=INFO")

                // 將問題回報為錯誤：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")
            }
        }
    }
}
```
{validate="false"}

* `INFO`：以 "info" 記錄層級回報連結問題。
* `WARNING`：在編譯期回報警告並將其記錄在編譯記錄中。
* `ERROR`：在發生連結問題時讓編譯失敗，並在編譯記錄中回報錯誤。使用此選項可更仔細地檢查連結問題。

如果您遇到此功能的問題，請在我們的[問題追蹤器](https://kotl.in/issue)中回報。

## Kotlin 編譯器外掛程式 {id="kotlin-compiler-plugins"}

在 Kotlin 2.4.0 中，Kotlin 的編譯器外掛程式也獲得了值得關注的更新。kapt 外掛程式現在可以從編譯類別路徑中排除不必要的註解處理器，而 Power-assert 外掛程式則透過新的執行期函式庫提供了更簡化的設定。

### kapt：從編譯類別路徑排除註解處理器 {id="kapt-exclude-annotation-processors-from-compile-classpath"}

Kotlin 2.4.0 為註解處理器探索加入了對 `includeCompileClasspath` 設定選項的支援，類似於 Kotlin Gradle 外掛程式。這個新選項可讓您從編譯類別路徑中排除不必要的註解處理器。

若要在建置檔案中進行設定，請在 kapt 外掛程式的 `<execution>` 區段中將 `includeCompileClasspath` 選項設定為 `false`：

```xml
<execution>
    <id>kapt</id>
        <goals><goal>kapt</goal></goals>
        <configuration>
            <!-- 新增選項 -->
            <includeCompileClasspath>false</includeCompileClasspath> 
            <sourceDirs>...</sourceDirs>
            <annotationProcessorPaths>...</annotationProcessorPaths>
        </configuration>
</execution>
```

或者，您也可以在 `<properties>` 區段中使用 `kapt.include.compile.classpath` 達到相同目的：

```xml
<properties>
    <kapt.include.compile.classpath>false</kapt.include.compile.classpath>
</properties>
```

將該選項設定為 `false` 後，未包含在 kapt 設定之 `<annotationProcessorPaths>` 區段中的註解處理器將從 kapt 處理中排除。

如果未設定 `includeCompileClasspath`，且 kapt 在編譯類別路徑中偵測到未在 `<annotationProcessorPaths>` 區段中顯式定義的註解處理器，您將看到以下棄用警告：

```text
[WARNING] Annotation processors discovery from compile classpath is deprecated. Set 'kapt.include.compile.classpath=false' to disable discovery.
```

如需更多關於 kapt 設定的資訊，請參閱我們的[文件](kapt.md)。

### Power-assert：全新執行期函式庫 {id="power-assert-new-runtime-library"}

Kotlin 2.4.0 透過新的執行期函式庫，使支援 Power-assert 的函式更容易被探索且更容易設定。

以往，導入 Power-assert 需要複雜的建置組態和函式參數慣例。從此版本開始，支援 Power-assert 的函式可以使用新的執行期函式庫直接與編譯器外掛程式轉換進行整合。

這為外掛程式使用者和函式庫作者帶來了重大改進：

* 全新的 `CallExplanation` 資料結構提供了關於呼叫點的詳細資訊。這使得斷言失敗時的圖表呈現更加動態，並改善了與外部工具的整合。
* 全新的 `@PowerAssert` 註解使斷言函式能立即被編譯器外掛程式探索。這樣一來，您現在可以為自己的函式庫新增開箱即用的 Power-assert 支援。

> 使用我們的[範例集合](https://github.com/bnorm/power-assert-examples#power-assert-examples)作為試驗新特性的練習場。
>
{style="tip"}

如需更多資訊，請參閱我們的[文件](power-assert.md#use-the-power-assert-plugin)。

## Compose 編譯器 {id="compose-compiler"}

在 Kotlin 2.4.0 中，Compose 編譯器提供了更一致的增量編譯，並推動了數個特性旗標的棄用週期。

### 內部宣告的一致增量編譯 {id="consistent-incremental-compilation-for-internal-declarations"}
<secondary-label ref="compose-compiler"/>

從 Kotlin 2.4.0 開始，Compose 編譯器提供了更一致的增量編譯。跨不同檔案的內部型別穩定性現在會在執行期進行推論。這使得 Compose 即使在類別用法未重新編譯的情況下，也能更新推論出的穩定性數值。

作為附帶影響，每當 `@Composable` 函式使用來自不同檔案的 `internal` 類別作為參數時，建置產物的大小可能會增加。這是因為穩定性必須在執行期決定，導致編譯器對穩定與不穩定的情況都進行了執行路徑編碼。這種執行期穩定性帶來的開銷，可以透過執行全應用程式最佳化的精簡工具（例如 R8）來消除，因為它們能夠推論出不必要的執行路徑並將其清除。

此更新不會變更最終的穩定性數值，因此 `@Composable` 函式的行為維持不變。

### 特性旗標棄用 {id="feature-flag-deprecations"}
<secondary-label ref="compose-compiler"/>

Kotlin 2.4.0 推進了已晉升為穩定版並已預設啟用的實驗性特性旗標的棄用週期：

* `StrongSkipping`、`IntrinsicRemember` 及其關聯的 DSL 屬性已推進至 `DeprecationLevel.ERROR`。它們將在 Kotlin 2.5.0 中被移除。
* `OptimizeNonSkippingGroups` 和 `PausableComposition` 現已棄用。它們預計在 Kotlin 2.6.0 中被移除。

## 重大變更與棄用 {id="breaking-changes-and-deprecations"}

本節列出重要的重大變更與棄用。如需完整的概覽，請參閱我們的[相容性指南](compatibility-guide-24.md)。

* 從 Kotlin 2.4.0 開始，編譯器不再支援 `-language-version=1.9`。因此，K1 編譯器已不再受支援。
* Kotlin 2.4.0 精簡了 Kotlin Gradle 外掛程式中二進位相容性驗證的 DSL，並棄用了部分內容。如需最新的 DSL，請參閱 [Kotlin Gradle 外掛程式中的二進位相容性驗證](gradle-binary-compatibility-validation.md)。
* [已移除透過 `KotlinScriptMojo` Maven 外掛程式執行 Kotlin 指令碼的支援](compatibility-guide-22.md#deprecations-to-kotlin-scripting)。

## 文件更新 {id="documentation-updates"}
我們在 Kotlin 生態系統中進行了以下文件變更：

* [在 Compose Multiplatform 應用程式中使用 Liquid Glass](https://kotlinlang.org/docs/multiplatform/ios-liquid-glass.html) – 將 iOS 應用程式從完全由 Compose 驅動的導覽移轉至採用 iOS 26 Liquid Glass 樣式的原生 SwiftUI 導覽。
* [將 Swift 套件新增為 KMP 模組的相依項](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html) – 了解如何在您的 KMP 專案中設定 SwiftPM 相依項。
* 手動將 [Kotlin Multiplatform 專案從 CocoaPods 切換為 SwiftPM 相依項](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration.html)，或[使用 Junie](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration-ai.html) – 了解如何使用 Junie 和 Kotlin AI skills 讓移轉更加輕鬆。
* [為 KMP 應用程式設定 TeamCity](https://kotlinlang.org/docs/multiplatform/configure-teamcity-for-kmp.html) – 使用 TeamCity 建置、測試和部署您的 KMP 應用程式。
* [Navigation 3 的建議序列化方法](https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html#recommended-serialization-approaches) – 在您的 CMP 應用程式中尋找將序列化與 Navigation 3 搭配使用的最佳方式。
* [多平台 ViewModel](https://kotlinlang.org/docs/multiplatform/compose-viewmodel.html) – 了解如何在多平台專案中設定及使用 ViewModel。
* [使用 Kotlin 進行後端開發](server-overview.md) – 探索可用於後端開發的各種框架。
* [使用 Spring Boot 和 Claude 建立任務管理應用程式](spring-boot-claude.md) – 了解 Claude 如何協助您從頭開始使用 Spring Boot 建立應用程式。
* [設定 Maven 專案](maven-configure-project.md) – 在您現有的 Java Maven 專案或新的 Kotlin Maven 專案中設定 Kotlin 編譯。
* [使用 Maven 測試 Kotlin 專案](jvm-test-maven.md) – 了解如何使用 JUnit 建立測試，並使用 Maven 外掛程式執行單元測試與整合測試。
* [在 Kotlin 專案中使用註解處理器](jvm-annotation-processors.md) – 在後端專案中選擇使用 kapt 或 KSP 來處理註解。
* [Kotlin AI skills](kotlin-ai-skills.md) – 使用 Agent skills 協助您執行特定於 Kotlin 的任務。
* [Kotlin Language Server](kotlin-lsp.md) – 閱讀 JetBrains 針對 Kotlin 官方實作的語言伺服器協定 (LSP)。
* [數字](numbers.md) – 探索 Kotlin 的數字型別以及如何操作它們。
* [KSP 入門](ksp-quickstart.md) – 了解如何在專案中加入基於 KSP 的處理器，或建立自己的處理器。
* [從 kapt 移轉至 KSP](ksp-kapt-migration.md) – 移轉您的註解處理器以充分發揮 Kotlin 的特性。
* [Lincheck 概覽](lincheck-guide.md) – 了解 Lincheck 在幕後如何運作以測試 JVM 上的並行程式碼。
* [Lincheck 入門](lincheck-getting-started.md) – 建立專案並使用 Lincheck 執行測試。
* [使用 Lincheck 測試任意程式碼](lincheck-testing-arbitrary-code.md) – 了解如何使用 Lincheck 測試並行程式碼。
* [如何使用 Lincheck 測試資料結構](lincheck-how-to-test-data-structures.md) – 深入探討 Lincheck 的資料結構測試流程。
* [Lincheck 測試策略](lincheck-testing-strategies.md) – 了解 Lincheck 的測試策略：模型檢查與壓力測試。
* [使用 Lincheck 設定測試策略](lincheck-testing-strategies-options.md) – 探索 Lincheck 測試策略的各種不同選項。
* [使用 Dokku 部署 Ktor 應用程式](https://ktor.io/docs/dokku.html) – 了解使用 Dokku 的部署工作流程。