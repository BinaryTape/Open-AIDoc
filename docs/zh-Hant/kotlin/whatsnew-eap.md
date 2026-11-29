[//]: # (title: Kotlin %kotlinEapVersion% 的新功能)

<primary-label ref="eap"/>

<show-structure depth="1"/>

<web-summary>閱讀 Kotlin 早期存取預覽 (EAP) 版本資訊，並在官方正式發佈前搶先試用最新的 Kotlin 實驗性功能。</web-summary>

_[發佈日期：%kotlinEapReleaseDate%](eap.md#build-details)_

> 本文件並未涵蓋早期存取預覽 (EAP) 版本的所有功能，
> 而是重點介紹一些重大改進。
>
> 請在 [GitHub 變更記錄](https://github.com/JetBrains/kotlin/releases/tag/v%kotlinEapVersion%) 中查看完整的變更清單。
>
{style="note"}

Kotlin %kotlinEapVersion% 現已發佈！以下是此 EAP 版本的一些詳細資訊：

* **語言**：[`only-syntax` 模式下的穩定基於名稱的解構、未使用的回傳值檢查器，以及改進的編譯期常數](#stable-language-features)。
* **標準庫**：[用於簡化 `if` 運算式常見模式的新實驗性函式](#new-functions-for-simplifying-common-patterns-with-if-expressions)，以及[對 Unicode 碼位的實驗性支援](#support-for-unicode-code-points)。
* **Kotlin/JVM**：[支援 Java 28](#kotlin-jvm)。
* **Kotlin/Native**：[Swift 匯出進入 Beta 版並提供全新的 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**：[適用於 Kotlin Multiplatform 的全新實驗性編譯機制](#new-experimental-compilation-scheme-for-kotlin-multiplatform)，以及[多平台程式庫的全新發佈格式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**：[支援 `es2020` 目標](#kotlin-js)。
* **Kotlin 編譯器**：[`klib` 編譯期間更一致的 inline 函式行為](#consistent-cross-module-function-inlining-during-klib-compilation)。

> 有關 Kotlin 發佈週期的資訊，請參閱 [Kotlin 發佈流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin %kotlinEapVersion% {id="update-to-kotlin-kotlineapversion"}

最新版本的 Kotlin 已包含在最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)
與 [Android Studio](https://developer.android.com/studio) 中。

若要更新至新的 Kotlin 版本，請確保您的 IDE 已更新至最新版本，並在建置指令碼中[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 %kotlinEapVersion%。

## 語言 {id="language"}

Kotlin %kotlinEapVersion% 穩定了先前版本中導入的多項語言特性。它還引入了實驗性的 companion 擴充與 companion 區塊，以及完整的值類別 (full value classes)。

### 穩定的語言特性 {id="stable-language-features"}

<secondary-label ref="language"/>

Kotlin 2.3.0−2.4.0 引入了一些作為[實驗性](components-stability.md#stability-levels-explained)的語言特性。
我們很高興在此版本中宣布以下語言特性已達[穩定](components-stability.md#stability-levels-explained)狀態：

* [改進的編譯期常數](whatsnew24.md#improved-compile-time-constants)。

* 用於為選用參數產生基於版本的多載之 [`@IntroducedAt` 註解](whatsnew24.md#new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters)。

* [未使用的回傳值檢查器](whatsnew23.md#unused-return-value-checker)，現在已預設啟用。

* `only-syntax` 模式下的[基於名稱的解構](destructuring-declarations.md#name-based-destructuring)，現在為預設模式。

  在此模式下，「舊」的解構語法 `val (x, y)` 保持其基於位置的行為，而「新」語法 `(val x, val y)` 則執行基於名稱的解構。您可以在這部影片中找到該功能的概覽：

  <video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### Companion 擴充與區塊 {id="companion-extensions-and-blocks"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion% 引入了 companion 擴充與 companion 區塊。

以往，若要宣告可透過型別名稱存取的擴充、函式與屬性，該型別必須具有 companion object。Companion 擴充與區塊消除了這一限制，讓您可以：

* 透過在頂層擴充中新增 `companion` 修飾詞來宣告 companion 擴充，即使其擴充的型別沒有 companion object。
* 在類別或介面內的 `companion {}` 區塊中宣告函式與屬性，而無需建立物件執行個體。在支援靜態成員的平台上，編譯器會將這些宣告產生為靜態成員。因此，在 JVM 上您不需要為它們加上 `@JvmStatic` 註解。

以下範例將 `UnitX` 宣告為 companion 擴充，並在 companion 區塊中宣告 `Zero`：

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

如需有關設計的更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)。您也可以在我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)中閱讀有關該特性的內容。

Companion 擴充與區塊目前為[實驗性](components-stability.md#stability-levels-explained)。若要啟用，請在您的建置檔案中新增以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")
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
                    <arg>-Xcompanion-blocks-and-extensions</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

我們非常歡迎您在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) 中提供回饋。

### 完整的值類別 (Full value classes) {id="full-value-classes"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

在 Kotlin %kotlinEapVersion% 之前，[inline 值類別](inline-classes.md)可讓您圍繞單個值建立自訂的包裝型別。如果您的型別需要多個屬性，則必須使用一般的類別或資料類別。但對於這些類別，包含相同資料的兩個執行個體仍然可以透過其參照進行區分，即使這種區分對該型別沒有任何意義。這可能會限制執行階段的最佳化，並導致程式碼非必要地相依於是否保留了相同的物件參照。

Kotlin %kotlinEapVersion% 引入了實驗性的完整值類別，讓您可以定義由多個屬性共同組成值且個別執行個體識別標識並不重要的型別。例如，您可以宣告一個完整值類別 `Complex` 來表示具有實部與虛部屬性的複數：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

編譯器會自動為完整值類別產生 `equals()`、`hashCode()` 與 `toString()` 函式，類似於資料類別。但是：

* 沒有 `componentN()` 函式。相反地，您可以使用[基於名稱的解構](destructuring-declarations.md#name-based-destructuring)。您不需要額外 opt-in 啟用。
* 沒有 `copy()` 函式。未來您可以使用 `copy vars` 來代替。如需更多資訊，請參閱 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)。

如需與資料類別比較的更多差異資訊，請參閱 KEEP 中關於[繼承](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance)的章節。

#### 抽象值類別 {id="abstract-value-classes"}

完整值類別可以是抽象的。與[介面](interfaces.md)不同，它們可以定義每個子類別在建構期間都會執行的初始化邏輯。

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

完整值類別可以不包含任何屬性。這些被稱為「值物件 (value objects)」，適用於表示僅有單一可能值且不具備識別標識的型別，例如狀態或語彙基元 (tokens)。例如：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

如需更多資訊，請參閱 KEEP 中關於[值物件](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects)的章節。

#### 如何啟用 {id="how-to-enable"}

此特性目前為[實驗性](components-stability.md#stability-levels-explained)。若要啟用，請在您的建置檔案中新增以下編譯器選項：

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

### 改進結構性類別的相等性比較檢查 {id="improved-checks-for-equality-comparisons-on-structural-classes"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion% 引入了對涉及資料類別、資料物件、final 值類別和列舉類別（統稱為「結構性類別 (structural classes)」）的相等性比較的額外分析。

編譯器針對這些類別採用嚴格的相等性檢查，根據運算元的已知型別回報使用 `==` 時總是傳回 `false` 或使用 `!=` 時總是傳回 `true` 的比較。這些檢查有助於捕獲錯誤，例如將向量與點進行比較，即使這兩個類別具有相同的屬性：

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 診斷：此比較結果永遠為 false。
        // Vector 正在與 Point 進行比較。
    }
    // ...
}
```

若要啟用此特性，請在您的建置檔案中新增以下編譯器選項：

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

在此版本中，Kotlin 標準庫新增了用於簡化 `if` 運算式的實驗性函式，以及對 Unicode 碼位的實驗性支援。

### 用於簡化 `if` 運算式常見模式的新函式 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin %kotlinEapVersion% 引入了新的標準庫函式，讓您可以在傳回 `Boolean` 值之前先檢查它，或根據該值傳回可為 null 的結果。

先前，這些模式需要帶有 `else` 分支的明確 `if` 運算式。您現在可以使用以下函式來簡化它們：

* `onTrue()`：當 `Boolean` 值為 `true` 時執行指定的程式碼區塊，並傳回原始的 Boolean 值。
* `onFalse()`：當 `Boolean` 值為 `false` 時執行指定的程式碼區塊，並傳回原始的 Boolean 值。
* `ifOrNull()`：如果 `Boolean` 值為 `true`，則執行指定的程式碼區塊並傳回其結果。如果值為 `false`，該函式將傳回 `null` 而不執行該區塊。

這些函式為[實驗性](components-stability.md#stability-levels-explained)，需要透過 `@OptIn(ExperimentalStdlibApi::class)` 註解或 `-opt-in=kotlin.ExperimentalStdlibApi` 編譯器選項來啟用。

以下是範例：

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

    // 使用 ifOrNull() 函式在 "wasm" 存在於 tags 中時傳回訊息
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0-Beta1" validate="false"}

我們非常歡迎您在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) 中提供回饋。

### 支援 Unicode 碼位 {id="support-for-unicode-code-points"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin %kotlinEapVersion% 引入了 `CodePoint` inline 值類別以及 `kotlin.text.unicode` 套件中的相關 API。這可讓您跨平台處理 Unicode 碼位 (Unicode code points)。

一個 `Char` 代表一個 UTF-16 程式碼單元 (code unit)。但是，某些 Unicode 碼位需要兩個 `Char` 值，即所謂的代理組 (surrogate pair)。當程式將字串作為 `Char` 值反覆運算時，它會將代理組的每個半部作為單獨的元素處理。

`CodePoint` 值類別代表一個 Unicode 碼位，並使用 `Int` 作為其底層型別來儲存其整數值。它提供對各種屬性的存取，例如表示它所需的 UTF-16 程式碼單元數量、其 Unicode 類別，以及它是否為字母、數字或空白字元。

新 API 允許您計數並反覆運算碼位、轉換它們的大小寫，以及在文字中附加、插入、取代或刪除它們。您還可以比較碼位、執行算術運算、建立範圍，並雙向遍歷文字。文字 API 仍繼續使用 UTF-16 程式碼單元偏移量作為位置。

這些 API 目前為[實驗性](components-stability.md#stability-levels-explained)，需要透過 `@OptIn(ExperimentalUnicodeApi::class)` 註解或 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 編譯器選項來啟用。

如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

從 Kotlin %kotlinEapVersion% 開始，編譯器可以產生包含 Java 28 位元組碼的類別。

## Kotlin/Native {id="kotlin-native"}

Kotlin %kotlinEapVersion% 透過新的 Gradle DSL 將 Swift 匯出提升至 Beta 版。

### Swift 匯出進入 Beta 版並提供全新的 Gradle DSL {id="swift-export-goes-beta-with-a-new-gradle-dsl"}

<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin %kotlinEapVersion% 中，Swift 匯出已提升至 [Beta](components-stability.md#stability-levels-explained)，並獲得了更符合人體工學的 Gradle DSL。新的 DSL 減少了重複並提高了設定重複使用率，讓您更輕鬆地將 Kotlin 程式碼暴露給 Swift。

主要變更如下：

| 功能 | 變更前 | 變更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| 入口點 | `swiftExport {}` | `export { swift {} }` |
| 折疊規則屬性 | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 匯出已宣告的相依性 | `export(project(":subproject")) {}` | 自動匯出；不再需要明確的 `export()` |
| 覆寫相依性設定 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 編譯器引數 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 已移除 |

以下是使用新 Swift 匯出 DSL 的完整組建組態：

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 將 ":subproject" 作為 ":shared" 的相依項匯出時，
    // 會使用此設定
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
                    // 選用：覆寫匯出相依項的折疊規則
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
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="完整的 DSL 範例"}

此外，Swift 匯出設定現在支援發佈：如果程式庫作者提供了選項覆寫，Gradle 會在 Swift 匯出期間自動取用並套用這些覆寫。

如果您遇到任何問題，請在 [YouTrack](https://kotl.in/issue) 中回報，或[獲取邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)並加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 頻道。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin %kotlinEapVersion% 引入了適用於 Kotlin Multiplatform 的全新實驗性編譯機制，以及一種顯著減少已發佈多平台程式庫大小的新發佈格式。

### 適用於 Kotlin Multiplatform 的全新實驗性編譯機制 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin %kotlinEapVersion% 為 Kotlin Multiplatform (KMP) 引入了一種新的實驗性編譯機制，使編譯器在處理共用原始碼集時能與 IDE 更加一致。這項變更可防止共用程式碼意外解析為特定平台的宣告，提升多載解析與型別推論的一致性，並使我們能夠為共用原始碼集實作增量編譯。在我們的[部落格文章](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)中了解更多關於 KMP 分離編譯以及如何試用它的資訊。

### Kotlin Multiplatform 程式庫的全新發佈格式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin %kotlinEapVersion% 引入了一種適用於 Kotlin Multiplatform 程式庫的全新發佈格式，可大幅縮小發佈程式庫的大小。新格式將平台構件（JVM 和 Android 除外）作為單一 `.kar` 封存檔發佈，這是一個額外使用 XZ 壓縮的 ZIP 封存檔。

此變更解決了 Maven Central 最近引入的[發佈大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)問題。使用新格式後，新增目標不再需要建立新檔案，因此發佈大小不會顯著增加。在某些情況下，整體的發佈大小甚至比先前單一目標的發佈還要小。例如，對於 [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 程式庫，整個多模組專案的發佈構件集從 7539 個檔案、91 MB 縮減至 1036 個檔案、23 MB。

若要為特定模組啟用新格式，請在模組的建置指令碼中進行設定：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

或者，若要為專案中的所有模組啟用該格式，請將以下屬性新增至 `gradle.properties` 檔案中：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

雖然以新格式發佈仍處於[實驗性](components-stability.md#stability-levels-explained)階段，但所有專案都已能取用此類構件。此變更僅與程式庫作者相關，不影響最終應用程式的開發人員。

請在 [YouTrack](https://kotl.in/issue) 中分享您的回饋並回報任何問題。

## Kotlin/JS {id="kotlin-js"}
<secondary-label ref="js"/>

Kotlin %kotlinEapVersion% 為 Kotlin/JS 編譯器與 Gradle 外掛程式新增了 `es2020` 目標。以前僅提供 `es5` 與 `es2015` 目標，且對較新 JavaScript 特性（例如 `BigInt`）的支援必須在以 ES2015 為目標時另外啟用。透過以 ES2020 為目標，您可以在無需額外設定的情況下，使用最高至 ECMAScript 2020 的所有受支援 JavaScript 特性（包括 `BigInt`）。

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

## Kotlin 編譯器 {id="kotlin-compiler"}

Kotlin %kotlinEapVersion% 進一步改進了 `klib` 編譯期間的函式內嵌 (function inlining)，並提升了型別推論效能。

### klib 編譯期間一致的跨模組函式內嵌 {id="consistent-cross-module-function-inlining-during-klib-compilation"}

<secondary-label ref="compiler"/>

Kotlin 2.4.0 在 `klib` 編譯期間啟用了 [Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 上一致的模組內函式內嵌](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)。跨不同 Kotlin 平台之函式內嵌的一致性，使得提供相容性保證變得更加容易。

Kotlin 2.4.0 還引入了在 `klib` 編譯期間啟用**跨模組**內嵌的可能性，確保專案中的所有 inline 函式都能一致地被內嵌。Kotlin %kotlinEapVersion% 已預設啟用跨模組內嵌。

如果您在使用此特性時遇到非預期的問題，可以使用以下命令列編譯器選項將其停用：

```bash
-Xklib-ir-inliner=disabled
```

請在 [YouTrack](https://kotl.in/issue) 中分享您的回饋並回報任何問題。

### 提升型別推論效能 {id="improved-type-inference-performance"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Kotlin %kotlinEapVersion% 透過減少型別推論期間產生的約束數量來提升編譯器效能。先前，複雜的泛型程式碼可能會產生過多的約束，導致編譯或 IDE 分析停止回應。這項變更可能會影響某些邊緣情況下的型別推論，特別是涉及 builder 推論或具有異常邊界的複雜平台型別的情況。因此，編譯器可能會推論出不同的型別、選擇不同的多載，或回報不同的診斷資訊。這些差異可能是此項改進的預期結果。

該功能已預設啟用。若要還原先前的型別推論行為，請使用 `-XXLanguage:-EliminateSecondKindIncorporation` 選項。

我們非常歡迎您在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) 中提供回饋。

## 破壞性變更與棄用 {id="breaking-changes-and-deprecations"}

Kotlin %kotlinEapVersion% 引入了一項錯誤回報，作為將執行 Kotlin 編譯器所需的最低 JDK 版本從 JDK 8 調高至 JDK 17 的下一步。我們調高最低 JDK 需求是為了加快開發速度，並讓編譯器能夠使用需要較新 Java 版本的新程式庫。JDK 17 具有較長的支援週期，並有助於我們保持與較新版本 Gradle 和 Maven 的相容性。您可以使用 `-Xallow-pre-17-runtime-jdk` 編譯器選項來選擇忽略該錯誤。此選項將在 Kotlin 2.5.20 或 2.6.0 當 JDK 17 成為強制要求時被移除。

如果您在升級專案時遇到困難，請在 [YouTrack](https://kotl.in/issue) 上分享您的經驗，或直接在 Kotlin Slack 上聯絡開發人員。[獲取邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)並加入 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 頻道。