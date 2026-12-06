[//]: # (title: Kotlin 2.3.0 的新功能)

<web-summary>閱讀 Kotlin 2.3.0 版本資訊，涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發佈日期：2025 年 12 月 16 日](releases.md#release-history)_

<tldr>
    <p>有關錯誤修復版本 2.3.10 的詳細資訊，請參閱<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.10">變更記錄</a></p>
</tldr>

Kotlin 2.3.0 正式發佈！以下是主要亮點：

* **語言**：[更多穩定且預設啟用的功能、未使用的傳回值檢查器、明確支援欄位以及上下文相關解析的變更](#language)。
* **Kotlin/JVM**：[支援 Java 25](#kotlin-jvm-support-for-java-25)。
* **Kotlin/Native**：[透過 Swift export 改善互通性、加快 release 任務的建置時間、C 和 Objective-C 程式庫匯入進入 Beta 階段](#kotlin-native)。
* **Kotlin/Wasm**：[完全限定名稱與新的例外狀況處理提案預設啟用，以及針對 Latin-1 字元的新緊湊儲存機制](#kotlin-wasm)。
* **Kotlin/JS**：[全新實驗性 suspend 函式匯出、`LongArray` 表示法、統一伴生物件存取等](#kotlin-js)。
* **Gradle**：[相容於 Gradle 9.0，以及用於註冊產生的原始碼之新 API](#gradle)。
* **Compose 編譯器**：[適用於縮小化 (minified) Android 應用程式的堆疊追蹤](#compose-compiler-stack-traces-for-minified-android-applications)。
* **標準函式庫**：[穩定的時間追蹤功能，以及改善的 UUID 產生與剖析](#standard-library)。

您也可以觀看此影片以概覽各項更新：

<video src="https://www.youtube.com/v/_6PSSkqwbp8" title="Hands-on with Kotlin 2.3"/>

> 有關 Kotlin 發佈週期的詳細資訊，請參閱 [Kotlin 發佈流程](releases.md)。
> 
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 2.3.0 的 Kotlin 外掛程式已隨附於最新版本的 IntelliJ IDEA 和 Android Studio 中。
您不需要更新 IDE 中的 Kotlin 外掛程式。
您只需在建置指令碼中[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 2.3.0 即可。

詳情請參閱[更新至新版本](releases.md#update-to-a-new-kotlin-version)。

## 語言 {id="language"}

Kotlin 2.3.0 專注於功能的穩定化、引入了用於偵測未使用傳回值的新機制，並改善了上下文相關解析。

### 穩定功能 {id="stable-features"}

在先前的 Kotlin 版本中，有數個新語言特性作為實驗性 (Experimental) 和 Beta 推出。
以下功能現已在 Kotlin 2.3.0 中晉升為[穩定 (Stable)](components-stability.md#stability-levels-explained)：

* [支援巢狀型別別名](whatsnew22.md#support-for-nested-type-aliases)
* [針對 `when` 運算式基於資料流的窮舉性檢查](whatsnew2220.md#data-flow-based-exhaustiveness-checks-for-when-expressions)

### 預設啟用的功能 {id="features-enabled-by-default"}

在 Kotlin 2.3.0 中，對[具有明確傳回型別的運算式主體中的 `return` 陳述式](whatsnew2220.md#support-for-return-statements-in-expression-bodies-with-explicit-return-types)支援現已預設啟用。

[查看 Kotlin 語言特性和提案的完整清單](kotlin-language-features-and-proposals.md)。

### 未使用的傳回值檢查器 {id="unused-return-value-checker"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0 引入了未使用的傳回值檢查器，以協助防止忽略執行結果的情況。
每當運算式傳回非 `Unit` 或 `Nothing` 的值，且未傳遞給函式、未在條件中檢查或未以其他方式使用時，它就會發出警告。

該檢查器有助於捕捉因函式呼叫產生了有意義的結果卻被靜默丟棄而導致的錯誤，這種情況可能會引發非預期的行為或難以追蹤的問題。

> 檢查器會忽略自增和自減運算（例如 `++` 和 `--`）所傳回的值。
>
{style="note"}

請考慮以下範例：

```kotlin
fun formatGreeting(name: String): String {
    if (name.isBlank()) return "Hello, anonymous user!"
    if (!name.contains(' ')) {
        // 檢查器回報警告，指出此結果被忽略
        "Hello, " + name.replaceFirstChar(Char::titlecase) + "!"
    }
    val (first, last) = name.split(' ')
    return "Hello, $first! Or should I call you Dr. $last?"
}
```

在此範例中，建立了一個字串但從未使用，因此檢查器會將其回報為被忽略的結果。

此功能目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。
若要選擇加入 (opt-in)，請在您的建置檔案中加入以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xreturn-value-checker=check")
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
                    <arg>-Xreturn-value-checker=check</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

使用此選項時，檢查器只會針對標記過的運算式回報被忽略的結果，例如 Kotlin 標準函式庫中的大部分函式。

若要標記您的函式，請使用 `@MustUseReturnValues` 註解來標記您希望檢查器回報未使用傳回值的作用域。

例如，您可以標記整個檔案：

```kotlin
// 標記此檔案中的所有函式與類別，讓檢查器回報未使用的傳回值
@file:MustUseReturnValues

package my.project

fun someFunction(): String
```

或者，您也可以標記特定類別：

```kotlin
// 標記此類別中的所有函式，讓檢查器回報未使用的傳回值
@MustUseReturnValues
class Greeter {
    fun greet(name: String): String = "Hello, $name"
}

fun someFunction(): Int = ...
```
{validate="false"}

您也可以透過在建置檔案中加入以下編譯器選項來標記整個專案：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xreturn-value-checker=full")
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
                    <arg>-Xreturn-value-checker=full</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

透過此設定，Kotlin 會自動將編譯後的檔案視為帶有 `@MustUseReturnValues` 註解，並且檢查器會為專案中函式的所有傳回值進行回報。

您可以透過使用 `@IgnorableReturnValue` 註解標記特定函式來隱藏警告。
對於忽略傳回值是常見且預期的函式（例如 `MutableList.add`），可以加上此註解：

```kotlin
@IgnorableReturnValue
fun <T> MutableList<T>.addAndIgnoreResult(element: T): Boolean {
    return add(element)
}
```

您也可以在不將函式本身標記為可忽略的情況下隱藏警告。
為此，請使用底線 (`_`) 將結果指派給特殊的未命名變數：

```kotlin
// 不可忽略的函式
fun computeValue(): Int = 42

fun main() {
    // 回報警告：結果被忽略
    computeValue()

    // 透過特殊的未使用變數，僅在此呼叫點隱藏警告
    val _ = computeValue()
}
```

如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0412-unused-return-value-checker.md)。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-12719) 中提供您的意見回饋。

### 明確支援欄位 {id="explicit-backing-fields"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.3.0 引入了明確支援欄位 (explicit backing fields) – 這是一種明確宣告保存屬性值之底層欄位的新語法，有別於現有的隱式支援欄位。

您可以在此影片中概覽這項功能：

<video src="https://www.youtube.com/v/PU-VdH8HhVA" title="Explicit Backing Fields are experimental in Kotlin 2.3"/>

這種新的明確語法簡化了常見的支援屬性 (backing property) 模式，即屬性的內部型別與公開的 API 型別不同。例如，您可能會使用 `ArrayList`，但將其公開為唯讀的 `List` 或 `MutableList`。在先前，這需要一個額外的私有屬性。

透過明確支援欄位，`field` 的實作型別會直接在該屬性的作用域內定義。這消除了對單獨私有屬性的需求，並允許編譯器在相同的私有作用域內自動對支援欄位的型別執行智慧轉型。

之前：

```kotlin
private val _city = MutableStateFlow<String>("")
val city: StateFlow<String> get() = _city

fun updateCity(newCity: String) {
    _city.value = newCity
}
```

之後：

```kotlin
val city: StateFlow<String>
    field = MutableStateFlow("")

fun updateCity(newCity: String) {
    // 自動進行智慧轉型
    city.value = newCity
}
```

此功能目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。
若要選擇加入，請在您的建置檔案中加入以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xexplicit-backing-fields")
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
                    <arg>-Xexplicit-backing-fields</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md)。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-14663) 中提供您的意見回饋。

### 上下文相關解析的變更 {id="changes-to-context-sensitive-resolution"}
<primary-label ref="experimental-general"/>

上下文相關解析 (Context-sensitive resolution) 仍處於[實驗性 (Experimental)](components-stability.md#stability-levels-explained)階段，但我們正根據使用者回饋持續改善此功能：

* 目前型別的密封 (sealed) 超型別與封閉 (enclosing) 超型別現在被視為搜尋上下文作用域的一部分。不再考慮其他超型別作用域。相關動機與範例請參閱 [KT-77823](https://youtrack.jetbrains.com/issue/KT-77823) YouTrack 問題。
* 當涉及型別運算子和相等性時，如果使用上下文相關解析導致解析產生模稜兩可的情況，編譯器現在會回報警告。例如，當匯入了發生衝突的類別宣告時，就可能發生此情況。相關動機與範例請參閱 [KT-77821](https://youtrack.jetbrains.com/issue/KT-77821) YouTrack 問題。

請參閱 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0379-context-sensitive-resolution.md) 中的完整提案內容。

## Kotlin/JVM：支援 Java 25 {id="kotlin-jvm-support-for-java-25"}

從 Kotlin 2.3.0 開始，編譯器可以產生包含 Java 25 位元組碼的類別。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.3.0 改善了 Swift export 支援以及 C 和 Objective-C 程式庫的匯入，同時提升了 release 任務的建置時間。

### 透過 Swift export 改善互通性 {id="improved-interop-through-swift-export"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0 透過 Swift export 進一步改善了 Kotlin 與 Swift 的互通性，加入了對原生列舉類別和可變參數函式參數的支援。

過去，Kotlin 列舉會匯出為普通的 Swift 類別。現在對應是直接的，您可以使用一般的原生 Swift 列舉。例如：

```kotlin
// Kotlin
enum class Color(val rgb: Int) {
    RED(0xFF0000),
    GREEN(0x00FF00),
    BLUE(0x0000FF)
}

val color = Color.RED
```

```Swift
// Swift
public enum Color: Swift.CaseIterable, Swift.LosslessStringConvertible, Swift.RawRepresentable {
    case RED, GREEN, BLUE

    var rgb: Int { get }
}
```

此外，Kotlin 的 [`vararg`](functions.md#variable-number-of-arguments-varargs) 函式現在可直接對應至 Swift 的可變參數函式參數 (variadic function parameters)。

此類函式允許您傳入可變數量的引數。當您事先不知道引數數量，或者想在不指定集合型別的情況下建立或傳遞集合時，這非常實用。例如：

```kotlin
// Kotlin
fun log(vararg messages: String)
```

```Swift
// Swift
public func log(messages: Swift.String...)
```

> 可變參數函式參數中尚不支援泛型型別。
>
{style="note"}

### C 和 Objective-C 程式庫匯入進入 Beta {id="c-and-objective-c-library-import-is-in-beta"}
<primary-label ref="beta"/>

對向 Kotlin/Native 專案[匯入 C](native-c-interop.md) 和 [Objective-C](native-objc-interop.md) 程式庫的支援已進入 [Beta](components-stability.md#stability-levels-explained) 階段。

雖然仍無法完全保證與不同版本的 Kotlin、相依性及 Xcode 的完全相容性，但編譯器現在會在發生二進位相容性問題時發出更好的診斷訊息。

該匯入功能尚未達到穩定階段，因此在專案中使用 C 和 Objective-C 程式庫時，針對某些與 C 和 Objective-C 互通性相關的事項，仍需要加上 `@ExperimentalForeignApi` 選擇加入註解，包括：

* `kotlinx.cinterop.*` 套件中的部分 API，在處理原生程式庫或記憶體時需要使用。
* 原生程式庫中的所有宣告，但[平台程式庫](native-platform-libs.md)除外。

為了確保相容性並避免您必須修改原始碼，此項新的穩定性狀態並未反映在註解名稱中。

如需更多資訊，請參閱 [C 與 Objective-C 程式庫匯入的穩定性](native-lib-import-stability.md)。

### Objective-C 標頭中區塊型別的預設明確名稱 {id="default-explicit-names-in-block-types-for-objective-c-headers"}

在 Kotlin 的函式型別中明確指定參數名稱（[於 Kotlin 2.2.20 引入](whatsnew2220.md#explicit-names-in-block-types-for-objective-c-headers)），現在已成為從 Kotlin/Native 專案匯出的 Objective-C 標頭的預設行為。這些參數名稱改善了 Xcode 中的自動補全建議，並有助於避免 Clang 警告。

請考慮以下 Kotlin 程式碼：

```kotlin
// Kotlin:
fun greetUser(block: (name: String) -> Unit) = block("John")
```

Kotlin 會將參數名稱從 Kotlin 函式型別轉發至 Objective-C 區塊型別，讓 Xcode 能夠在建議中使用它們：

```ObjC
// Objective-C:
greetUserBlock:^(NSString *name) {
    // ...
};
```

如果遇到問題，您可以停用明確參數名稱。
為此，請在 `gradle.properties` 檔案中加入以下[二進位選項](native-binary-options.md)：

```none
kotlin.native.binary.objcExportBlockExplicitParameterNames=false
```

如有任何問題，請至 [YouTrack](https://kotl.in/issue) 回報。

### 加快 release 任務的建置時間 {id="faster-build-time-for-release-tasks"}

Kotlin/Native 在 2.3.0 中獲得了多項效能改善。這些改善縮短了諸如 `linkRelease*`（例如 `linkReleaseFrameworkIosArm64`）等 release 任務的建置時間。

根據我們的效能基準測試，根據專案大小的不同，release 組建的速度最高可提升 40%。這些改善在以 iOS 為目標的 Kotlin Multiplatform 專案中最為顯著。

如需更多改善專案編譯時間的提示，請參閱[文件](native-improving-compilation-time.md)。

### Apple 目標支援的變更 {id="changes-to-apple-target-support"}

Kotlin 2.3.0 提高了 Apple 目標的最低支援版本：

* 對於 iOS 和 tvOS，從 12.0 提高至 14.0。
* 對於 watchOS，從 5.0 提高至 7.0。

根據公開資料，舊版本的使用率已經非常有限。這項變更簡化了我們維護 Apple 目標的整體負擔，並為在 Kotlin/Native 中支援 [Mac Catalyst](https://developer.apple.com/documentation/uikit/mac-catalyst) 提供了契機。

如果您必須在專案中保留舊版本支援，請在建置檔案中加入以下內容：

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=12.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=12.0"
        }
    }
}
```

請注意，無法保證此類設定能夠順利編譯，且可能會在建置期間或執行時期導致應用程式中斷。

此版本也進入了[基於 Intel 晶片的 Apple 目標棄用週期](whatsnew2220.md#deprecation-of-x86-64-apple-targets)的下一個階段。

從 Kotlin 2.3.0 開始，`macosX64`、`iosX64`、`tvosX64` 和 `watchosX64` 目標降級為第 3 支援層級 (support-tier 3)。
這表示它們無法保證在 CI 上進行測試，且不同編譯器版本之間可能不提供原始碼和二進位相容性。我們計劃最終在 Kotlin 2.4.0 中移除對 `x86_64` Apple 目標的支援。

如需更多資訊，請參閱 [Kotlin/Native 目標支援](native-target-support.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.3.0 為 Kotlin/Wasm 目標預設啟用了完全限定名稱，為 `wasmWasi` 目標預設啟用了新的例外狀況處理提案，並引入了針對 Latin-1 字元的緊湊儲存機制。

### 完全限定名稱預設啟用 {id="fully-qualified-names-enabled-by-default"}

在 Kotlin/Wasm 目標上，完全限定名稱 (FQNs) 在執行時期預設未啟用。
您必須手動啟用對 `KClass.qualifiedName` 屬性的支援才能使用 FQNs。

過去只能存取類別名稱（不包含套件），這會對從 JVM 移植到 Wasm 目標的程式碼或在執行時期需要完全限定名稱的程式庫造成問題。

在 Kotlin 2.3.0 中，Kotlin/Wasm 目標已預設啟用 `KClass.qualifiedName` 屬性。
這表示 FQNs 在執行時期無需任何額外設定即可使用。

預設啟用 FQNs 提升了程式碼的可攜性，並藉由顯示完全限定名稱使執行時期錯誤更具資訊性。

由於編譯器最佳化透過針對 Latin-1 字串常值使用緊湊儲存減少了元資料，因此這項變更不會增加編譯後的 Wasm 二進位檔案大小。

### Latin-1 字元的緊湊儲存 {id="compact-storage-for-latin-1-characters"}

以往 Kotlin/Wasm 是原樣儲存字串常值資料，這意味著每個字元都以 UTF-16 編碼。對於僅包含或主要包含 Latin-1 字元的文字而言，這並非最佳選擇。

從 Kotlin 2.3.0 開始，Kotlin/Wasm 編譯器會以 UTF-8 格式儲存僅包含 Latin-1 字元的字串常值。

正如 JetBrains 的 [KotlinConf 應用程式](https://github.com/JetBrains/kotlinconf-app) 實驗所顯示，此最佳化大幅減少了元資料。它帶來了以下效益：

* 與未進行最佳化的組建相比，Wasm 二進位檔案最高可縮小 13%。
* 即使啟用了完全限定名稱，相較於先前不儲存完全限定名稱的版本，Wasm 二進位檔案最高仍可縮小 8%。

這種緊湊儲存對於下載與啟動時間至關重要的 Web 環境非常重要。此外，這項最佳化消除了先前阻礙儲存[類別完全限定名稱並預設啟用 `KClass.qualifiedName`](#fully-qualified-names-enabled-by-default) 的檔案大小阻礙。

此變更已預設啟用，無需採取進一步操作。

### `wasmWasi` 預設啟用新的例外狀況處理提案 {id="new-exception-handling-proposal-enabled-by-default-for-wasmwasi"}

過去，Kotlin/Wasm 在所有目標（包括 [`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi)）上均使用[舊版例外狀況處理提案](https://github.com/WebAssembly/exception-handling/blob/master/proposals/exception-handling/legacy/Exceptions.md)。然而，大多數獨立的 WebAssembly 虛擬機 (VM) 目前都朝著[新版例外狀況處理提案](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)看齊。

從 Kotlin 2.3.0 開始，`wasmWasi` 目標已預設啟用新的 WebAssembly 例外狀況處理提案，以確保與現代 WebAssembly 執行環境具有更好的相容性。

對於 `wasmWasi` 目標而言，提早引入這項變更是安全的，因為以其為目標的應用程式通常在較單純的執行環境中運作（通常在單一特定的虛擬機上執行），該環境通常由使用者控制，從而降低了相容性問題的風險。

對於 [`wasmJs` 目標](wasm-overview.md#compose-multiplatform)，新的例外狀況處理提案仍維持預設關閉。
您可以透過使用 `-Xwasm-use-new-exception-proposal` 編譯器選項手動啟用它。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.3.0 帶來了將 suspend 函式匯出至 JavaScript 的實驗性支援，以及使用 `BigInt64Array` 型別來表示 Kotlin 的 `LongArray` 型別。

在此版本中，您現在可以透過統一的方式存取介面內部的伴生物件、在具有伴生物件的介面中使用 `@JsStatic` 註解、在個別函式和類別中使用 `@JsQualifier` 註解，並透過新的註解 `@JsExport.Default` 支援預設匯出。

### 透過 `JsExport` 匯出 suspend 函式的新功能 {id="new-export-of-suspend-function-with-jsexport"}
<primary-label ref="experimental-opt-in"/>

以前，`@JsExport` 註解不允許將 suspend 函式（或包含此類函式的類別與介面）匯出至 JavaScript。您必須手動包裝每個 suspend 函式，這既繁瑣又容易出錯。

從 Kotlin 2.3.0 開始，可以使用 `@JsExport` 註解將 suspend 函式直接匯出至 JavaScript。

啟用 suspend 函式匯出減少了樣板程式碼，並改善了 Kotlin/JS 與 JavaScript/TypeScript (JS/TS) 之間的互通性。Kotlin 的非同步函式現在可以直接從 JS/TS 呼叫，無需額外程式碼。

若要啟用此功能，請在 `build.gradle.kts` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xenable-suspend-function-exporting")
    }
}
```

啟用後，標記有 `@JsExport` 註解的類別和函式即可包含 suspend 函式，無需額外的包裝函式。

它們可以作為一般的 JavaScript async 函式使用，也可以被覆寫為 async 函式：

```kotlin
@JsExport
open class Foo {
    suspend fun foo() = "Foo"
}
```

```typescript
class Bar extends Foo {
    override async foo(): Promise<string> {
        return "Bar"
    }
}
```

此功能目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56281/KJS-Cant-export-suspend-functions) 中提供意見回饋。

### 使用 `BigInt64Array` 型別來表示 Kotlin 的 `LongArray` 型別 {id="usage-of-the-bigint64array-type-to-represent-kotlin-s-longarray-type"}
<primary-label ref="experimental-opt-in"/>

過去，Kotlin/JS 將其 `LongArray` 表示為 JavaScript 的 `Array<bigint>`。這種方式可行，但對於需要型別化陣列 (typed array) 的 JavaScript API 互通性而言並不理想。

從此版本開始，Kotlin/JS 在編譯為 JavaScript 時，現在使用 JavaScript 內建的 `BigInt64Array` 型別來表示 Kotlin 的 `LongArray` 值。

使用 `BigInt64Array` 簡化了與使用型別化陣列之 JavaScript API 的互通性。它還允許接收或傳回 `LongArray` 的 API 更自然地從 Kotlin 匯出至 JavaScript。

若要啟用此功能，請在 `build.gradle.kts` 檔案中加入以下編譯器選項：

```kotlin
kotlin {
    js {
        // ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

此功能目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-79284/Use-BigInt64Array-for-LongArray) 中提供意見回饋。

### 跨 JS 模組系統的統一伴生物件存取 {id="unified-companion-object-access-across-js-module-systems"}

以前，當您使用 `@JsExport` 註解將帶有伴生物件的 Kotlin 介面匯出至 JavaScript/TypeScript 時，在 TypeScript 端取用該介面的方式在 ES 模組與其他模組系統之間存在差異。

因此，您必須根據所使用的模組系統，調整 TypeScript 端對輸出的取用方式。

請考慮以下 Kotlin 程式碼：

```kotlin
@JsExport
interface Foo {
    companion object {
        fun bar() = "OK"
    }
}
```

您必須根據模組系統以不同的方式進行呼叫：

```kotlin
// 適用於 CommonJS、AMD、UMD 和無模組
Foo.bar()

// 適用於 ES 模組
Foo.getInstance().bar() 
```

在此版本中，Kotlin 統一了所有 JavaScript 模組系統中的伴生物件匯出。

現在，對於每一種模組系統（ES 模組、CommonJS、AMD、UMD、無模組），介面內部的伴生物件存取方式始終相同（就像類別中的伴生物件一樣）：

```kotlin
// 適用於所有模組系統
Foo.Companion.bar()
```

此改進也修正了集合互通性問題。在此之前，集合工廠函式的存取方式必須依模組系統而定：

```kotlin
// 適用於 CommonJS、AMD、UMD 和無模組
KtList.fromJsArray([1, 2, 3])

// 適用於 ES 模組
KtList.getInstance().fromJsArray([1, 2, 3])
```

現在，跨所有模組系統存取集合工廠函式的方式都相同：

```kotlin
// 適用於所有模組系統
KtList.fromJsArray([1, 2, 3])
```

此變更減少了模組系統之間的不一致行為，並避免了錯誤和互通性問題。

此功能預設已啟用。

### 支援在具有伴生物件的介面中使用 `@JsStatic` 註解 {id="support-for-jsstatic-annotations-in-interfaces-with-companion-objects"}

以前，在匯出的具有伴生物件的介面中不允許使用 `@JsStatic` 註解。

例如，以下程式碼會產生錯誤，因為只有類別伴生物件的成員才能加上 `@JsStatic` 註解：

```kotlin
@JsExport
interface Foo {
    companion object {
        @JsStatic // 錯誤
        fun bar() = "OK"
    }
}
```

在這種情況下，您必須移除 `@JsStatic` 註解，並透過以下方式從 JavaScript (JS) 存取伴生物件：

```kotlin
// 適用於所有模組系統
Foo.Companion.bar()
```

現在，具有伴生物件的介面中已支援 `@JsStatic` 註解。
您可以在此類伴生物件上使用此註解，並直接從 JS 呼叫該函式，就像對類別一樣：

```kotlin
// 適用於所有模組系統
Foo.bar()
```

這項變更簡化了在 JS 中的 API 取用，允許在介面上定義靜態工廠方法，並消除了類別與介面之間的不一致。

此功能預設已啟用。

### 允許在個別函式與類別中使用 `@JsQualifier` 註解 {id="jsqualifier-annotation-allowed-in-individual-functions-and-classes"}

以前，您只能在檔案層級套用 `@JsQualifier` 註解，這要求所有外部 JavaScript (JS) 宣告都必須放在單獨的檔案中。

從 Kotlin 2.3.0 開始，您可以將 `@JsQualifier` 註解直接套用至個別函式和類別，就像 `@JsModule` 和 `@JsNonModule` 註解一樣。

例如，您現在可以在同一檔案中將以下外部函式程式碼與一般 Kotlin 宣告並列撰寫：

```kotlin
@JsQualifier("jsPackage")
private external fun jsFun()
```

這項變更簡化了 Kotlin/JS 互通性，使專案結構更乾淨，並讓 Kotlin/JS 與其他平台處理外部宣告的方式保持一致。

此功能預設已啟用。

### 支援 JavaScript 預設匯出 {id="support-for-javascript-default-exports"}

以前，Kotlin/JS 無法從 Kotlin 程式碼產生 JavaScript 的預設匯出 (default exports)。Kotlin/JS 只能產生具名匯出 (named exports)，例如：

```javascript
export { SomeDeclaration };
```

如果您需要預設匯出，則必須使用編譯器內部的因應措施，例如將 `@JsName` 註解帶入引數 `default` 加一個空格：

```kotlin
@JsExport
@JsName("default ")
class SomeDeclaration
```

Kotlin/JS 現在透過一個新註解直接支援預設匯出：

```kotlin
@JsExport.Default
```

當您將此註解套用至 Kotlin 宣告（類別、物件、函式或屬性）時，產生的 JavaScript 會自動針對 ES 模組包含 `export default` 陳述式：

```javascript
export default HelloWorker;
```

> 對於 ES 模組以外的模組系統，新的 `@JsExport.Default` 註解運作方式與一般的 `@JsExport` 註解類似。
>
{style="note"}

這項變更使 Kotlin 程式碼能夠遵循 JavaScript 慣例，對於像 Cloudflare Workers 這樣的平台或像 `React.lazy` 這樣的框架而言尤其重要。

此功能預設已啟用。您只需要使用 `@JsExport.Default` 註解即可。

## Gradle {id="gradle"}

Kotlin 2.3.0 完全相容於 Gradle 7.6.3 至 9.0.0。您也可以使用最高至最新發行版的 Gradle 版本。但請注意，這樣做可能會導致棄用警告，且某些 Gradle 新功能可能無法運作。

此外，現在支援的最低 Android Gradle 外掛程式版本為 8.2.2，最高支援版本為 8.13.0。

Kotlin 2.3.0 還引入了在 Gradle 專案中註冊產生的原始碼的新 API。

### 用於在 Gradle 專案中註冊產生的原始碼的新 API {id="new-api-for-registering-generated-sources-in-gradle-projects"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0 在 [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) 介面中引入了一個新的[實驗性 (Experimental)](components-stability.md#stability-levels-explained) API，您可以用它在 Gradle 專案中註冊產生的原始碼。

這項新 API 是一項使用體驗改進，有助於 IDE 區分產生的程式碼與一般的原始檔。該 API 允許 IDE 在 UI 中以不同方式醒目提示產生的程式碼，並在匯入專案時觸發產生任務。我們目前正在致力於在 IntelliJ IDEA 中加入這項支援。該 API 對於產生程式碼的第三方外掛程式或工具（例如 [KSP](ksp-overview.md) (Kotlin Symbol Processing)）也特別有用。

如需更多資訊，請參閱[註冊產生的原始碼](gradle-configure-project.md#register-generated-sources)。

## 標準函式庫 {id="standard-library"}

Kotlin 2.3.0 穩定了新的時間追蹤功能 [`kotlin.time.Clock` 和 `kotlin.time.Instant`](whatsnew2120.md#new-time-tracking-functionality)，並對實驗性 UUID API 進行了多項改善。

### 改善 UUID 產生與剖析 {id="improved-uuid-generation-and-parsing"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.3.0 為 UUID API 引入了多項改進，包括：

* [支援在剖析無效 UUID 時傳回 `null`](#support-for-returning-null-when-parsing-invalid-uuids)
* [用於產生 v4 和 v7 UUID 的新函式](#new-functions-to-generate-v4-and-v7-uuids)
* [支援為特定時間戳記產生 v7 UUID](#support-for-generating-v7-uuids-for-specific-timestamps)

標準函式庫中的 UUID 支援目前為[實驗性 (Experimental)](components-stability.md#stability-levels-explained)，但[計劃在未來穩定化](https://youtrack.jetbrains.com/issue/KT-81395)。
若要選擇加入，請使用 `@OptIn(ExperimentalUuidApi::class)` 註解或在您的建置檔案中加入以下編譯器選項：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-opt-in=kotlin.uuid.ExperimentalUuidApi")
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
                    <arg>-opt-in=kotlin.uuid.ExperimentalUuidApi</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-81395) 或[相關 Slack 頻道](https://slack-chats.kotlinlang.org/c/uuid)中提供您的意見回饋。

#### 支援在剖析無效 UUID 時傳回 `null` {id="support-for-returning-null-when-parsing-invalid-uuids"}

Kotlin 2.3.0 引入了從字串建立 `Uuid` 執行個體的新函式，如果字串不是有效的 UUID，這些函式會傳回 `null` 而不是擲回例外狀況。

這些函式包括：

* `Uuid.parseOrNull()` – 剖析十六進位加破折號或純十六進位格式的 UUID。
* `Uuid.parseHexDashOrNull()` – 僅剖析十六進位加破折號格式的 UUID，否則傳回 `null`。
* `Uuid.parseHexOrNull()` – 僅剖析純十六進位格式的 UUID，否則傳回 `null`。

範例如下：

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun main() {
    val valid = Uuid.parseOrNull("550e8400-e29b-41d4-a716-446655440000")
    println(valid)
    // 550e8400-e29b-41d4-a716-446655440000

    val invalid = Uuid.parseOrNull("not-a-uuid")
    println(invalid)
    // null

    val hexDashValid = Uuid.parseHexDashOrNull("550e8400-e29b-41d4-a716-446655440000")
    println(hexDashValid)
    // 550e8400-e29b-41d4-a716-446655440000

    val hexDashInvalid = Uuid.parseHexDashOrNull("550e8400e29b41d4a716446655440000")
    println(hexDashInvalid)
    // null
}
```
{kotlin-runnable="true"}

#### 用於產生 v4 和 v7 UUID 的新函式 {id="new-functions-to-generate-v4-and-v7-uuids"}

Kotlin 2.3.0 引入了兩個用於產生 UUID 的新函式：`Uuid.generateV4()` 和 `Uuid.generateV7()`。

使用 `Uuid.generateV4()` 函式產生第 4 版 UUID，或使用 `Uuid.generateV7()` 函式產生第 7 版 UUID。

> `Uuid.random()` 函式保持不變，仍然會產生第 4 版 UUID，就像 `Uuid.generateV4()` 一樣。
>
{style="note"}

範例如下：

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun main() {
    // 產生 v4 UUID
    val v4 = Uuid.generateV4()
    println(v4)

    // 產生 v7 UUID
    val v7 = Uuid.generateV7()
    println(v7)

    // 產生 v4 UUID
    val random = Uuid.random()
    println(random)
}
```
{kotlin-runnable="true"}

#### 支援為特定時間戳記產生 v7 UUID {id="support-for-generating-v7-uuids-for-specific-timestamps"}

Kotlin 2.3.0 引入了新的 `Uuid.generateV7NonMonotonicAt()` 函式，您可以使用它來為特定的時間點產生第 7 版 UUID。

> 與 `Uuid.generateV7()` 不同，`Uuid.generateV7NonMonotonicAt()` 不保證單調順序 (monotonic ordering)，因此為相同時間戳記建立的多個 UUID 可能不是循序的。
>
{style="note"}

當您需要綁定至已知時間戳記的識別碼時（例如重建事件識別碼或產生反映事情最初發生時間的資料庫項目），請使用此函式。

例如，若要為特定時間點建立第 7 版 UUID，請使用以下程式碼：

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid
import kotlin.time.ExperimentalTime
import kotlin.time.Instant

@OptIn(ExperimentalUuidApi::class, ExperimentalTime::class)
fun main() {
    val timestamp = Instant.fromEpochMilliseconds(1577836800000) // 2020-01-01T00:00:00Z

    // 為指定的時間戳記產生 v7 UUID（不保證單調性）
    val v7AtTimestamp = Uuid.generateV7NonMonotonicAt(timestamp)
    println(v7AtTimestamp)
}
```
{kotlin-runnable="true"}

## Compose 編譯器：縮小化 Android 應用程式的堆疊追蹤 {id="compose-compiler-stack-traces-for-minified-android-applications"}

從 Kotlin 2.3.0 開始，當應用程式經過 R8 縮小化 (minified) 時，編譯器會輸出適用於 Compose 堆疊追蹤的 ProGuard 對應檔。這擴展了先前僅在可偵錯變體中可用的實驗性堆疊追蹤功能。

release 變體的堆疊追蹤包含群組金鑰 (group keys)，可用於在縮小化應用程式中識別可組合函式 (composable functions)，而無需在執行時期記錄來源資訊的額外負擔。群組金鑰堆疊追蹤需要您的應用程式使用 Compose runtime 1.10 或更新版本進行組建。

若要啟用群組金鑰堆疊追蹤，請在初始化任何 `@Composable` 內容之前加入以下這行程式碼：

```kotlin
Composer.setDiagnosticStackTraceMode(ComposeStackTraceMode.GroupKeys)
```

啟用這些堆疊追蹤後，即使應用程式經過縮小化，Compose 執行環境在 composition、measure 或 draw 階段擷取到當機時，也會附加其自身的堆疊追蹤：

```text
java.lang.IllegalStateException: <message>
        at <original trace>
    Suppressed: androidx.compose.runtime.DiagnosticComposeException: Composition stack when thrown:
        at $$compose.m$123(SourceFile:1)
        at $$compose.m$234(SourceFile:1)
        ...
```

Jetpack Compose 1.10 在此模式下產生的堆疊追蹤僅包含仍需進行反混淆 (deobfuscate) 的群組金鑰。Kotlin 2.3.0 版本透過 Compose 編譯器 Gradle 外掛程式解決了此問題，該外掛程式現在會將群組金鑰項目附加至 R8 產生的 ProGuard 對應檔案中。如果看到編譯器無法為某些函式建立對應時出現的新警告，請向 [Google IssueTracker](https://issuetracker.google.com/issues/new?component=610764&template=1424126) 回報。

> 由於相依於 R8 對應檔案，Compose 編譯器 Gradle 外掛程式僅在組建啟用了 R8 時才會為群組金鑰堆疊追蹤建立反混淆對應。
>
{style="note"}

預設情況下，無論您是否啟用追蹤，對應檔案 Gradle 任務都會執行。如果它們對您的組建造成問題，您可以完全停用此功能。請在 Gradle 配置的 `composeCompiler {}` 區塊中加入以下屬性：

```kotlin
composeCompiler {
    includeComposeMappingFile.set(false)
}
```

> 已知問題：由 Android Gradle 外掛程式提供的專案檔案，某些程式碼可能不會顯示在堆疊追蹤中：[KT-83099](https://youtrack.jetbrains.com/issue/KT-83099)。
>
{style="warning"}

遇到任何問題請向 [Google IssueTracker](https://issuetracker.google.com/issues/new?component=610764&template=1424126) 回報。

## 重大變更與棄用 {id="breaking-changes-and-deprecations"}

本節列出了重要的重大變更與棄用。
如需完整概覽，請參閱我們的[相容性指南](compatibility-guide-23.md)。

* 從 Kotlin 2.3.0 開始，編譯器[不再支援 `-language-version=1.8`](compatibility-guide-23.md#drop-support-in-language-version-for-1-8-and-1-9)。非 JVM 平台也不再支援 `-language-version=1.9`。
* 不支援早於 2.0 的語言特性集（JVM 平台的 1.9 除外），但語言本身仍與 Kotlin 1.0 完全向後相容。

  如果您在 Gradle 專案中同時使用 `kotlin-dsl` **和** `kotlin("jvm")` 外掛程式，可能會看到關於不支援的 Kotlin 外掛程式版本的 Gradle 警告。有關移轉步驟的指引，請參閱我們的[相容性指南](compatibility-guide-23.md#unsupported-kgp-version-warning-when-using-kotlin-dsl-and-kotlin-jvm-plugins)。

* 在 Kotlin Multiplatform 中，現在透過 Google 的 [`com.android.kotlin.multiplatform.library` 外掛程式](https://developer.android.com/kotlin/multiplatform/plugin)提供對 Android 目標的支援。請將具有 Android 目標的專案移轉至新外掛程式，並將您的 `androidTarget` 區塊重新命名為 `android`。

* 如果您在搭配 Android Gradle 外掛程式 (AGP) 9.0.0 或更新版本時繼續使用 Kotlin Multiplatform Gradle 外掛程式來處理 Android 目標，在使用 `androidTarget` 區塊時會看到配置錯誤，並附有提供移轉指引的診斷訊息。您可以透過使用 AGP 8.x 並更新至 Kotlin 2.3.10 來避免此錯誤，或透過移轉至 [Google 適用於 Android 目標的外掛程式](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)來解決。

* AGP 9.0.0 包含了[對 Kotlin 的內建支援](https://developer.android.com/build/releases/agp-preview#android-gradle-plugin-built-in-kotlin)。從 Kotlin 2.3.0 開始，[如果您將此版本的 AGP 與 `kotlin-android` 外掛程式搭配使用，將會看到配置錯誤](compatibility-guide-23.md#deprecate-kotlin-android-plugin)，因為該外掛程式已不再需要。有新的診斷訊息可協助您進行移轉。如果您使用較舊的 AGP 版本，將會看到棄用警告。

* 不再支援 Ant 建構系統。

## 文件更新 {id="documentation-updates"}

Kotlin Multiplatform 文件已移至 kotlinlang.org。現在您可以在同一個地方在 Kotlin 與 KMP 文件之間切換。
我們還更新了語言指南的目錄，並引入了新的導覽結構。

自上次 Kotlin 發佈以來的其他重要變更：

* [KMP 概覽](https://kotlinlang.org/docs/multiplatform/kmp-overview.html) – 在單一頁面上探索 Kotlin Multiplatform 生態系統。
* [Kotlin Multiplatform 快速入門](https://kotlinlang.org/docs/multiplatform/quickstart.html) – 了解如何使用 KMP IDE 外掛程式設定環境。
* [Compose Multiplatform 1.9.3 的新功能](https://kotlinlang.org/docs/multiplatform/whats-new-compose-190.html) – 了解最新版本的重點。
* [開始使用 Kotlin/JS](js-get-started.md) – 使用 Kotlin/JavaScript 為瀏覽器建立 Web 應用程式。
* [類別](classes.md) – 學習在 Kotlin 中使用類別的基礎知識與最佳實務。
* [擴充功能](extensions.md) – 學習如何在 Kotlin 中擴充類別與介面。
* [協同程式基礎](coroutines-basics.md) – 探索核心協同程式概念並學習如何建立您的第一個協同程式。
* [取消與逾時](coroutines-cancellation.md) – 了解協同程式取消的運作方式以及如何使協同程式回應取消。
* [Kotlin/Native 程式庫](native-libraries.md) – 了解如何產出 `klib` 程式庫產物。
* Kotlin Notebook 概覽 – 使用 Kotlin Notebook 外掛程式建立互動式筆記本文件。
* [將 Kotlin 加入 Java 專案](mixing-java-kotlin-intellij.md) – 配置 Java 專案以同時使用 Kotlin 和 Java。
* [使用 Kotlin 測試 Java 程式碼](jvm-test-using-junit.md) – 使用 JUnit 測試 Java 與 Kotlin 混合的專案。
* [新案例研究頁面](https://kotlinlang.org/case-studies/) – 了解不同公司如何應用 Kotlin。

## 如何更新至 Kotlin 2.3.0 {id="how-to-update-to-kotlin-2-3-0"}

Kotlin 外掛程式作為隨附外掛程式散佈於 IntelliJ IDEA 和 Android Studio 中。

若要更新至新的 Kotlin 版本，請在建置指令碼中[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 2.3.0。