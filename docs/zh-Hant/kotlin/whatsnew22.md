[//]: # (title: Kotlin 2.2.0 的新功能)

<web-summary>閱讀 Kotlin 2.2.0 版本資訊，涵蓋全新語言特性、Kotlin Multiplatform、JVM、Native、JS 與 Wasm 的更新，以及 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發布日期：2025 年 6 月 23 日](releases.md#release-history)_

Kotlin 2.2.0 正式發布！以下是本次發布的主要亮點：

* **語言**：處於預覽階段的新語言特性，包含[上下文參數](#preview-of-context-parameters)。
  數個[先前處於實驗階段的特性現已達到穩定 (Stable)](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)，
  例如防護條件 (guard conditions)、非區域 break 與 continue，以及多美元符號插值 (multi-dollar interpolation)。
* **Kotlin 編譯器**：[統一管理編譯器警告](#kotlin-compiler-unified-management-of-compiler-warnings)。
* **Kotlin/JVM**：[介面函式的預設方法產生變更](#changes-to-default-method-generation-for-interface-functions)。
* **Kotlin/Native**：[LLVM 19 以及用於追蹤和調整記憶體使用量的新功能](#kotlin-native)。
* **Kotlin/Wasm**：[獨立的 Wasm 目標平台](#build-infrastructure-for-wasm-target-separated-from-javascript-target)以及[按專案設定 Binaryen](#per-project-binaryen-configuration) 的能力。
* **Kotlin/JS**：[修正為 `@JsPlainObject` 介面產生的 `copy()` 方法](#fix-for-copy-in-jsplainobject-interfaces)。
* **Gradle**：[Kotlin Gradle 外掛程式中包含二進制相容性驗證](#binary-compatibility-validation-included-in-kotlin-gradle-plugin)。
* **標準函式庫**：[穩定的 Base64 與 HexFormat API](#stable-base64-encoding-and-decoding)。
* **文件**：[對 Kotlin 文件進行了重大改進](#documentation-updates)。

你也可以觀看 Kotlin 語言演進團隊討論新特性並回答問題的影片：

<video src="https://www.youtube.com/watch?v=jne3923lWtw" title="What's new in Kotlin 2.2.0"/>

> 有關 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 2.2.0 的 Kotlin 外掛程式已隨附於最新版本的 IntelliJ IDEA 和 Android Studio 中。
你無需在 IDE 中手動更新 Kotlin 外掛程式。
你只需在建置指令碼中將 [Kotlin 版本變更](configure-build-for-eap.md#adjust-the-kotlin-version)為 2.2.0 即可。

詳情請參閱[更新至新版本](releases.md#update-to-a-new-kotlin-version)。

## 語言 {id="language"}

此版本將防護條件、非區域 `break` 與 `continue`，以及多美元符號插值[提升](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)為[穩定 (Stable)](components-stability.md#stability-levels-explained)。
此外，數個新特性如[上下文參數](#preview-of-context-parameters)和[上下文相關解析](#preview-of-context-sensitive-resolution)則以預覽形式推出。

### 上下文參數預覽 {id="preview-of-context-parameters"}
<primary-label ref="experimental-general"/> 

上下文參數允許函式與屬性宣告在其周圍環境中隱式可用的相依性。

有了上下文參數，你就不需要在函式呼叫鏈中手動傳遞那些共享且極少變動的值（例如服務或相依性）。

上下文參數取代了舊的實驗性功能——上下文接收者 (context receivers)。要從上下文接收者遷移到上下文參數，可以使用 IntelliJ IDEA 中的輔助支援，如[部落格文章](https://blog.jetbrains.com/kotlin/2025/04/update-on-context-parameters/)中所述。

主要差異在於上下文參數不會作為函式主體中的接收者引入。因此，你必須使用上下文參數的名稱來存取其成員，而不像上下文接收者那樣上下文是隱式可用的。

Kotlin 中的上下文參數透過簡化相依注入、改進 DSL 設計以及作用域操作，顯著提升了相依性管理的能力。如需更多資訊，請參閱該特性的 [KEEP](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)。

#### 如何宣告上下文參數 {id="how-to-declare-context-parameters"}

你可以使用 `context` 關鍵字後接參數清單（形式均為 `name: Type`）來為屬性和函式宣告上下文參數。以下是一個依賴 `UserService` 介面的範例：

```kotlin
// UserService 定義了上下文中所需的相依性
interface UserService {
    fun log(message: String)
    fun findUserById(id: Int): String
}

// 宣告帶有上下文參數的函式
context(users: UserService)
fun outputMessage(message: String) {
    // 使用來自上下文的 log
    users.log("Log: $message")
}

// 宣告帶有上下文參數的屬性
context(users: UserService)
val firstUser: String
    // 使用來自上下文的 findUserById    
    get() = users.findUserById(1)
```

你可以使用 `_` 作為上下文參數名稱。在這種情況下，參數的值可用於解析，但在區塊內部無法透過名稱存取：

```kotlin
// 使用 "_" 作為上下文參數名稱
context(_: UserService)
fun logWelcome() {
    // 從 UserService 尋找適當的 log 函式
    outputMessage("Welcome!")
}
```

#### 如何啟用上下文參數 {id="how-to-enable-context-parameters"}

要在專案中啟用上下文參數，請在命令列中使用以下編譯器選項：

```Bash
-Xcontext-parameters
```

或者將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-parameters")
    }
}
```

> 同時指定 `-Xcontext-receivers` 與 `-Xcontext-parameters` 編譯器選項將會導致錯誤。
>
{style="warning"}

#### 提供你的回饋 {id="leave-your-feedback"}

我們計劃在未來的 Kotlin 版本中穩定並改進此特性。
歡迎在我們的問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-10468/Context-Parameters-expanding-extension-receivers-to-work-with-scopes) 上提供你的回饋。

### 上下文相關解析預覽 {id="preview-of-context-sensitive-resolution"}
<primary-label ref="experimental-general"/> 

Kotlin 2.2.0 推出了上下文相關解析 (context-sensitive resolution) 的預覽實作。

你可以在此影片中找到該特性的概述：

<video src="https://www.youtube.com/v/aF8RYQrJI8Q" title="Context-sensitive resolution in Kotlin 2.2.0"/>

以前，即使型別可以從上下文中推斷出來，你也必須寫出列舉項目或密封類別成員的完整名稱。
例如：

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

fun message(problem: Problem): String = when (problem) {
    Problem.CONNECTION -> "connection"
    Problem.AUTHENTICATION -> "authentication"
    Problem.DATABASE -> "database"
    Problem.UNKNOWN -> "unknown"
}
```

現在，透過上下文相關解析，在已知預期型別的上下文中可以省略型別名稱：

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

// 根據已知的 problem 型別解析列舉項目
fun message(problem: Problem): String = when (problem) {
    CONNECTION -> "connection"
    AUTHENTICATION -> "authentication"
    DATABASE -> "database"
    UNKNOWN -> "unknown"
}
```

編譯器利用這些上下文型別資訊來解析出正確的成員。這些資訊包括但不限於：

* `when` 運算式的主體 (subject)
* 明確的傳回型別
* 宣告的變數型別
* 型別檢查 (`is`) 與型別轉換 (`as`)
* 密封類別階層的已知型別
* 參數的宣告型別

> 上下文相關解析不適用於函式、帶有參數的屬性，或帶有接收者的擴充屬性。
>
{style="note"}

若要在專案中試用上下文相關解析，請在命令列中使用以下編譯器選項：

```bash
-Xcontext-sensitive-resolution
```

或者將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-sensitive-resolution")
    }
}
```

我們計劃在未來的 Kotlin 版本中穩定並改進此功能，非常期待收到你在問題追蹤器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-16768/Context-sensitive-resolution) 上的回饋。

### 註解使用處目標特性預覽 {id="preview-of-features-for-annotation-use-site-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了幾項特性，使處理註解[使用處目標 (use-site targets)](annotations.md#annotation-use-site-targets) 變得更加方便。

#### 屬性的 `@all` 詮釋目標 {id="all-meta-target-for-properties"}
<primary-label ref="experimental-general"/>

Kotlin 允許你將註解套用至宣告的特定部分，稱為[使用處目標](annotations.md#annotation-use-site-targets)。
然而，單獨標註每個目標既複雜又容易出錯：

```kotlin
data class User(
    val username: String,

    @param:Email      // 建構函式參數
    @field:Email      // 支援欄位
    @get:Email        // Getter 方法
    @property:Email   // Kotlin 屬性參照
    val email: String,
) {
    @field:Email
    @get:Email
    @property:Email
    val secondaryEmail: String? = null
}
```

為了簡化這一過程，Kotlin 為屬性引入了全新的 `@all` 詮釋目標 (meta-target)。
此特性指示編譯器將註解套用至該屬性的所有相關部分。使用時，`@all` 會嘗試將註解套用至：

* **`param`**：主建構函數中宣告的建構函式參數。

* **`property`**：Kotlin 屬性本身。

* **`field`**：支援欄位（如果存在）。

* **`get`**：getter 方法。

* **`setparam`**：setter 方法的參數（如果屬性定義為 `var`）。

* **`RECORD_COMPONENT`**：若該類別為 `@JvmRecord`，則註解會套用至 [Java record 元件](#improved-support-for-annotating-jvm-records)。此行為模擬了 Java 處理 record 元件上註解的方式。

編譯器僅會將註解套用至給定屬性所適用的目標。

在以下範例中，`@Email` 註解會套用至每個屬性的所有相關目標：

```kotlin
data class User(
    val username: String,

    // 套用 @Email 至 param、property、field、
    // get 以及 setparam（若為 var）
    @all:Email val email: String,
) {
    // 套用 @Email 至 property、field 與 get
    // （由於不在建構函式中，因此沒有 param）
    @all:Email val secondaryEmail: String? = null
}
```

你可以在主建構函數內部及外部的任何屬性上使用 `@all` 詮釋目標。但是，你不能將 `@all` 詮釋目標與[多個註解](https://kotlinlang.org/spec/syntax-and-grammar.html#grammar-rule-annotation)一起使用。

這項新特性簡化了語法、確保了一致性，並改進了與 Java record 的互通性。

若要在專案中啟用 `@all` 詮釋目標，請在命令列中使用以下編譯器選項：

```Bash
-Xannotation-target-all
```

或者將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-target-all")
    }
}
```

此特性目前處於預覽階段。若遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。
有關 `@all` 詮釋目標的更多資訊，請閱讀此 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) 提案。

#### 使用處註解目標的新預設規則 {id="new-defaulting-rules-for-use-site-annotation-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了將註解傳播至參數、欄位和屬性的新預設規則。
以前，註解預設僅會套用至 `param`、`property` 或 `field` 其中之一，現在的預設行為更加符合人們對註解的預期。

若有多個適用的目標，將按以下方式選擇一個或多個：

* 若建構函式參數目標 (`param`) 適用，則使用它。
* 若屬性目標 (`property`) 適用，則使用它。
* 若欄位目標 (`field`) 適用而 `property` 不適用，則使用 `field`。

若有多個目標，且 `param`、`property` 或 `field` 均不適用，該註解將會報錯。

若要啟用此特性，請將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-default-target=param-property")
    }
}
```

或使用編譯器的命令列引數：

```Bash
-Xannotation-default-target=param-property
```

若你想要恢復舊有的行為，可以：

* 在特定情況下，明確定義所需的目標，例如使用 `@param:Annotation` 取代 `@Annotation`。
* 針對整個專案，在 Gradle 建置檔案中使用此旗標：

    ```kotlin
    // build.gradle.kts
    kotlin {
        compilerOptions {
            freeCompilerArgs.add("-Xannotation-default-target=first-only")
        }
    }
    ```

此特性目前處於預覽階段。若遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。
有關使用處註解目標新預設規則的更多資訊，請閱讀此 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) 提案。

### 支援巢狀型別別名 {id="support-for-nested-type-aliases"}
<primary-label ref="beta"/>

Kotlin 2.2.0 新增了在其他宣告內部定義型別別名的支援。

你可以在此影片中找到該特性的概述：

<video src="https://www.youtube.com/v/1W6d45IOwWk" title="Nested type aliases in Kotlin 2.2.0"/>

以前，你只能在 Kotlin 檔案的最頂層宣告[型別別名](type-aliases.md)。這意味著即使是內部或領域專屬的型別別名，也必須宣告在它們所屬的類別之外。

從 2.2.0 開始，只要巢狀型別別名不擷取外層類別的型別參數，就可以在其他宣告內部定義：

```kotlin
class Dijkstra {
    typealias VisitedNodes = Set<Node>

    private fun step(visited: VisitedNodes, ...) = ...
}
```

巢狀型別別名有一些額外的限制，例如不能提及型別參數。請參閱[文件](type-aliases.md#nested-type-aliases)以了解完整規則。

巢狀型別別名藉由提升封裝性、減少套件層級的雜亂，以及簡化內部實作，讓程式碼更加整潔且易於維護。

#### 如何啟用巢狀型別別名 {id="how-to-enable-nested-type-aliases"}

要在專案中啟用巢狀型別別名，請在命令列中使用以下編譯器選項：

```bash
-Xnested-type-aliases
```

或者將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xnested-type-aliases")
    }
}
```

#### 分享你的回饋 {id="share-your-feedback"}

巢狀型別別名目前處於 [Beta](components-stability.md#stability-levels-explained) 階段。若遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。如需關於此特性的更多資訊，請參閱此 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md) 提案。

### 穩定特性：防護條件、非區域 `break` 與 `continue`，以及多美元符號插值 {id="stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation"}

在 Kotlin 2.1.0 中，有數項新的語言特性以預覽形式推出。
我們很高興地宣布，以下語言特性在此版本中已達到[穩定 (Stable)](components-stability.md#stability-levels-explained)：

* [帶有主體的 `when` 中的防護條件 (Guard conditions)](control-flow.md#guard-conditions-in-when-expressions)
* [非區域 `break` 與 `continue`](inline-functions.md#break-and-continue)
* [多美元符號插值：改進字串常值中 `$` 的處理](strings.md#multi-dollar-string-interpolation)

[查看 Kotlin 語言設計特性與提案的完整清單](kotlin-language-features-and-proposals.md)。

## Kotlin 編譯器：統一管理編譯器警告 {id="kotlin-compiler-unified-management-of-compiler-warnings"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了新的編譯器選項 `-Xwarning-level`。旨在提供一種在 Kotlin 專案中統一管理編譯器警告的方式。

以前，你只能套用整個模組通用的規則，例如透過 `-nowarn` 停用所有警告、透過 `-Werror` 將所有警告轉換為編譯錯誤，或者透過 `-Wextra` 啟用額外的編譯器檢查。針對特定警告進行調整的唯一方式是 `-Xsuppress-warning` 選項。

有了這個新解決方案，你可以用一致的方式覆寫通用規則並排除特定的診斷訊息。

### 如何套用 {id="how-to-apply"}

新編譯器選項的語法如下：

```bash
-Xwarning-level=DIAGNOSTIC_NAME:(error|warning|disabled)
```

* `error`：將指定的警告提升為錯誤。
* `warning`：發出警告，此為預設行為。
* `disabled`：在整個模組中完全隱藏指定的警告。

請注意，你只能使用這個新的編譯器選項來設定*警告*的嚴重層級。

### 使用案例 {id="use-cases"}

透過新方案，你可以結合通用規則與特定規則，更好地微調專案中的警告回報機制。
選擇適合你的使用案例：

#### 隱藏警告 {id="suppress-warnings"}

| 指令 | 說明 |
|---|---|
| [`-nowarn`](compiler-reference.md#nowarn) | 隱藏編譯期間的所有警告。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:disabled` | 僅隱藏指定的警告。 |
| `-nowarn -Xwarning-level=DIAGNOSTIC_NAME:warning` | 隱藏除指定警告之外的所有警告。 |

#### 將警告提升為錯誤 {id="raise-warnings-to-errors"}

| 指令 | 說明 |
|---|---|
| [`-Werror`](compiler-reference.md#werror) | 將所有警告提升為編譯錯誤。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:error` | 僅將指定的警告提升為錯誤。 |
| `-Werror -Xwarning-level=DIAGNOSTIC_NAME:warning` | 將除指定警告之外的所有警告提升為錯誤。 |

#### 啟用額外的編譯器警告 {id="enable-additional-compiler-warnings"}

| 指令 | 說明 |
|---|---|
| [`-Wextra`](compiler-reference.md#wextra) | 啟用所有額外的宣告、運算式和型別編譯器檢查（若符合條件則發出警告）。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:warning` | 僅啟用指定的額外編譯器檢查。 |
| `-Wextra -Xwarning-level=DIAGNOSTIC_NAME:disabled` | 啟用除指定檢查之外的所有額外檢查。 |

#### 警告清單 {id="warning-lists"}

如果你有許多想要排除在通用規則之外的警告，可以透過 [`@argfile`](compiler-reference.md#argfile) 將它們列在單獨的檔案中。

### 提供回饋 {id="leave-feedback"}

新的編譯器選項仍處於[實驗階段 (Experimental)](components-stability.md#stability-levels-explained)。若遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 2.2.0 為 JVM 帶來了許多更新。編譯器現在支援 Java 24 位元組碼，並引入了介面函式預設方法產生的變更。此版本還簡化了在 Kotlin 元資料中處理註解的操作、改進了內嵌值類別與 Java 的互通性，並對 JVM record 註解提供了更好的支援。

### 介面函式的預設方法產生變更 {id="changes-to-default-method-generation-for-interface-functions"}

從 Kotlin 2.2.0 開始，除非另有設定，否則介面中宣告的函式都將編譯為 JVM 預設方法 (default methods)。
此變更會影響 Kotlin 帶有實作的介面函式編譯為位元組碼的方式。

此行為由新的穩定編譯器選項 `-jvm-default` 控制，該選項取代了已棄用的 `-Xjvm-default` 選項。

你可以使用以下值來控制 `-jvm-default` 選項的行為：

* `enable`（預設）：在介面中產生預設實作，並在子類別和 `DefaultImpls` 類別中包含橋接函式 (bridge functions)。使用此模式可保持與舊版 Kotlin 的二進制相容性。
* `no-compatibility`：僅在介面中產生預設實作。此模式會跳過相容性橋接函式和 `DefaultImpls` 類別，適合新撰寫的程式碼。
* `disable`：停用介面中的預設實作。僅產生橋接函式和 `DefaultImpls` 類別，符合 Kotlin 2.2.0 之前的行為。

若要設定 `-jvm-default` 編譯器選項，請在 Gradle Kotlin DSL 中設定 `jvmDefault` 屬性：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        jvmDefault = JvmDefaultMode.NO_COMPATIBILITY
    }
}
```

### 支援在 Kotlin 元資料中讀寫註解 {id="support-for-reading-and-writing-annotations-in-kotlin-metadata"}
<primary-label ref="experimental-general"/>

以前，你必須使用反射或位元組碼分析從已編譯的 JVM 類別檔案中讀取註解，並根據簽章手動將它們與元資料項目進行配對。
這個過程非常容易出錯，尤其是對於多載函式而言。

現在，在 Kotlin 2.2.0 中，[](metadata-jvm.md) 引入了對讀取儲存在 Kotlin 元資料中註解的支援。

若要讓編譯檔案的元資料中包含註解，請新增以下編譯器選項：

```kotlin
-Xannotations-in-metadata
```

或者，將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotations-in-metadata")
    }
}
```

啟用此選項後，Kotlin 編譯器會將註解與 JVM 位元組碼一同寫入元資料中，使 `kotlin-metadata-jvm` 程式庫能夠存取它們。

該程式庫提供了以下用於存取註解的 API：

* `KmClass.annotations`
* `KmFunction.annotations`
* `KmProperty.annotations`
* `KmConstructor.annotations`
* `KmPropertyAccessorAttributes.annotations`
* `KmValueParameter.annotations`
* `KmFunction.extensionReceiverAnnotations`
* `KmProperty.extensionReceiverAnnotations`
* `KmProperty.backingFieldAnnotations`
* `KmProperty.delegateFieldAnnotations`
* `KmEnumEntry.annotations`

這些 API 處於[實驗階段 (Experimental)](components-stability.md#stability-levels-explained)。
若要選擇加入 (opt in)，請使用 `@OptIn(ExperimentalAnnotationsInMetadata::class)` 註解。

以下是從 Kotlin 元資料讀取註解的範例：

```kotlin
@file:OptIn(ExperimentalAnnotationsInMetadata::class)

import kotlin.metadata.ExperimentalAnnotationsInMetadata
import kotlin.metadata.jvm.KotlinClassMetadata

annotation class Label(val value: String)

@Label("Message class")
class Message

fun main() {
    val metadata = Message::class.java.getAnnotation(Metadata::class.java)
    val kmClass = (KotlinClassMetadata.readStrict(metadata) as KotlinClassMetadata.Class).kmClass
    println(kmClass.annotations)
    // [@Label(value = StringValue("Message class"))]
}
```

> 如果你在專案中使用 `kotlin-metadata-jvm` 程式庫，建議測試並更新你的程式碼以支援註解。
> 否則，當元資料中的註解在未來的 Kotlin 版本中[預設啟用](https://youtrack.jetbrains.com/issue/KT-75736)時，你的專案可能會產生無效或不完整的元資料。
>
> 如果你遇到任何問題，請回報至我們的[問題追蹤器](https://youtrack.jetbrains.com/issue/KT-31857)。
>
{style="warning"}

### 改進內嵌值類別與 Java 的互通性 {id="improved-java-interop-with-inline-value-classes"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了一個新的實驗性註解：[`@JvmExposeBoxed`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-expose-boxed/)。這個註解讓從 Java 呼叫[內嵌值類別 (inline value classes)](inline-classes.md) 變得更加容易。

你可以在此影片中找到該特性的概述：

<video src="https://www.youtube.com/v/KSvq7jHr1lo" title="Exposed inline value classes for Java in Kotlin 2.2.0"/>

預設情況下，Kotlin 會將內嵌值類別編譯為使用**未裝箱表示 (unboxed representations)**，這樣效能更高，但通常很難甚至不可能從 Java 中呼叫。例如：

```kotlin
@JvmInline value class PositiveInt(val number: Int) {
    init { require(number >= 0) }
}
```

在這種情況下，因為該類別未裝箱，所以沒有可供 Java 呼叫的建構函式。Java 也無法觸發 `init` 區塊來確保 `number` 為正數。

當你使用 `@JvmExposeBoxed` 標註該類別時，Kotlin 會產生一個 Java 可以直接呼叫的 public 建構函式，同時確保 `init` 區塊也能執行。

你可以將 `@JvmExposeBoxed` 註解套用在類別、建構函式或函式層級，以精細控制向 Java 公開的內容。

例如，在以下程式碼中，擴充函式 `.timesTwoBoxed()` **無法**從 Java 存取：

```kotlin
@JvmInline
value class MyInt(val value: Int)

fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

為了能夠從 Java 程式碼建立 `MyInt` 類別的執行個體並呼叫 `.timesTwoBoxed()` 函式，請在類別和函式上同時新增 `@JvmExposeBoxed` 註解：

```kotlin
@JvmExposeBoxed
@JvmInline
value class MyInt(val value: Int)

@JvmExposeBoxed
fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

有了這些註解，Kotlin 編譯器會為 `MyInt` 類別產生一個可供 Java 存取的建構函式。它還會為使用裝箱形式值類別的擴充函式產生一個多載。因此，以下 Java 程式碼即可成功執行：

```java
MyInt input = new MyInt(5);
MyInt output = ExampleKt.timesTwoBoxed(input);
```

如果你不想對想要公開的內嵌值類別的每個部分都進行標註，也可以將該註解套用至整個模組。若要將此行為套用至模組，請使用 `-Xjvm-expose-boxed` 選項進行編譯。
使用此選項進行編譯的效果與模組中的每個宣告都帶有 `@JvmExposeBoxed` 註解相同。

這個新註解不會改變 Kotlin 在內部編譯或使用值類別的方式，所有現有的已編譯程式碼仍然有效。它只是增加了新功能來提升 Java 互通性。使用值類別的 Kotlin 程式碼效能不會受到影響。

對於想要公開成員函式的裝箱變體並接收裝箱傳回型別的程式庫作者來說，`@JvmExposeBoxed` 註解非常有用。它消除了在「內嵌值類別（高效但僅限 Kotlin）」與「資料類別（與 Java 相容但始終裝箱）」之間進行抉擇的困擾。

有關 `@JvmExposeBoxed` 註解如何運作及其解決問題的更詳細說明，請參閱此 [KEEP](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md) 提案。

### 改進 JVM records 註解的支援 {id="improved-support-for-annotating-jvm-records"}

Kotlin 自 1.5.0 起就已支援 [JVM records](jvm-records.md)。現在，Kotlin 2.2.0 改進了 Kotlin 處理 record 元件上註解的方式，特別是與 Java 的 [`RECORD_COMPONENT`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/annotation/ElementType.html#RECORD_COMPONENT) 目標相關的部分。

首先，如果你想要使用 `RECORD_COMPONENT` 作為註解目標，需要手動為 Kotlin (`@Target`) 和 Java 新增註解。這是因為 Kotlin 的 `@Target` 註解不支援 `RECORD_COMPONENT`。例如：

```kotlin
@Target(AnnotationTarget.CLASS, AnnotationTarget.PROPERTY)
@java.lang.annotation.Target(ElementType.CLASS, ElementType.RECORD_COMPONENT)
annotation class exampleClass
```

手動維護這兩個清單容易出錯，因此 Kotlin 2.2.0 在 Kotlin 與 Java 目標不相符時會發出編譯器警告。例如，如果你在 Java 目標清單中省略了 `ElementType.CLASS`，編譯器會回報：

```
Incompatible annotation targets: Java target 'CLASS' missing, corresponding to Kotlin targets 'CLASS'.
```

其次，在 record 中傳播註解時，Kotlin 的行為與 Java 不同。在 Java 中，record 元件上的註解會自動套用至支援欄位、getter 和建構函式參數。
Kotlin 預設不會這樣做，但你現在可以使用 [`@all:` 使用處目標](#all-meta-target-for-properties)來重現該行為。

例如：

```kotlin
@JvmRecord
data class Person(val name: String, @all:Positive val age: Int)
```

當你將 `@JvmRecord` 與 `@all:` 結合使用時，Kotlin 現在會：

* 將註解傳播至屬性、支援欄位、建構函式參數和 getter。
* 若該註解支援 Java 的 `RECORD_COMPONENT`，也會將註解套用至 record 元件。

## Kotlin/Native {id="kotlin-native"}

從 2.2.0 開始，Kotlin/Native 使用 LLVM 19。此版本還帶來了幾項實驗性功能，旨在追蹤與調整記憶體使用量。

### 按物件分配記憶體 {id="per-object-memory-allocation"}
<primary-label ref="experimental-opt-in"/>

Kotlin/Native 的[記憶體配置器](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)現在可以按物件保留記憶體。在某些情況下，這可以幫助你滿足嚴格的記憶體限制，或減少應用程式啟動時的記憶體使用量。

這項新特性旨在取代 `-Xallocator=std` 編譯器選項，該選項過去是用來啟用系統記憶體配置器而非預設配置器。現在，你可以在不切換記憶體配置器的情況下停用緩衝（配置分頁）。

該特性目前處於[實驗階段 (Experimental)](components-stability.md#stability-levels-explained)。
若要啟用它，請在 `gradle.properties` 檔案中設定以下選項：

```none
kotlin.native.binary.pagedAllocator=false
```

若遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。

### 執行時支援 Latin-1 編碼字串 {id="support-for-latin-1-encoded-strings-at-runtime"}
<primary-label ref="experimental-opt-in"/>

Kotlin 現在支援 Latin-1 編碼的字串，類似於 [JVM](https://openjdk.org/jeps/254)。這有助於縮小應用程式的二進制檔案大小並調整記憶體使用量。

預設情況下，Kotlin 中的字串使用 UTF-16 編碼儲存，每個字元佔用兩個位元組。
在某些情況下，這會導致字串在二進制檔案中佔用的空間是原始碼的兩倍，並且從簡單的 ASCII 檔案讀取資料所消耗的記憶體可能是磁碟上檔案大小的兩倍。

相對地，[Latin-1 (ISO 8859-1)](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) 編碼僅用一個位元組表示前 256 個 Unicode 字元中的每一個。啟用 Latin-1 支援後，只要字串中的所有字元都落在其範圍內，就會以 Latin-1 編碼儲存。否則，將使用預設的 UTF-16 編碼。

#### 如何啟用 Latin-1 支援 {id="how-to-enable-latin-1-support"}

該特性目前處於[實驗階段 (Experimental)](components-stability.md#stability-levels-explained)。
若要啟用它，請在 `gradle.properties` 檔案中設定以下選項：

```none
kotlin.native.binary.latin1Strings=true
```
#### 已知問題 {id="known-issues"}

在此特性處於實驗階段期間，cinterop 擴充函式 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html)、[`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 和 [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 的效率會降低。每次對它們的呼叫都可能觸發字串自動轉換為 UTF-16。

Kotlin 團隊非常感謝 Google 的同仁，特別是 [Sonya Valchuk](https://github.com/pyos) 實作了這項特性。

有關 Kotlin 記憶體使用量的更多資訊，請參閱[文件](native-memory-manager.md#memory-consumption)。

### 改進 Apple 平台上的記憶體使用量追蹤 {id="improved-tracking-of-memory-consumption-on-apple-platforms"}

從 Kotlin 2.2.0 開始，Kotlin 程式碼分配的記憶體現在會加上標記。這可以幫助你在 Apple 平台上偵錯記憶體問題。

在檢查應用程式的高記憶體使用量時，你現在可以識別有多少記憶體是由 Kotlin 程式碼保留的。
Kotlin 所佔的份額會以識別碼進行標記，並可透過 Xcode Instruments 中的 VM Tracker 等工具進行追蹤。

此特性預設啟用，但僅在*同時滿足*以下所有條件時才可在 Kotlin/Native 預設記憶體配置器中使用：

* **已啟用標記**。記憶體應標記有有效的識別碼。Apple 建議使用介於 240 到 255 之間的數字；預設值為 246。

  如果你設定了 `kotlin.native.binary.mmapTag=0` Gradle 屬性，標記功能將會停用。

* **使用 mmap 進行分配**。配置器應使用 `mmap` 系統呼叫將檔案對應至記憶體中。

  如果你設定了 `kotlin.native.binary.disableMmap=true` Gradle 屬性，預設配置器將使用 `malloc` 而非 `mmap`。

* **已啟用分頁**。應啟用配置分頁（緩衝機制）。

  如果你設定了 [`kotlin.native.binary.pagedAllocator=false`](#per-object-memory-allocation) Gradle 屬性，記憶體將改為按物件進行保留。

有關 Kotlin 記憶體使用量的更多資訊，請參閱[文件](native-memory-manager.md#memory-consumption)。

### LLVM 從 16 升級至 19 {id="llvm-update-from-16-to-19"}

在 Kotlin 2.2.0 中，我們將 LLVM 從版本 16 更新至 19。
新版本包含了效能改進、錯誤修正和安全性更新。

這次更新不應影響你的程式碼，但如果遇到任何問題，請回報至我們的[問題追蹤器](http://kotl.in/issue)。

### Windows 7 目標平台已棄用 {id="windows-7-target-deprecated"}

從 Kotlin 2.2.0 開始，支援的最低 Windows 版本已從 Windows 7 提高到 Windows 10。由於微軟已於 2025 年 1 月結束對 Windows 7 的支援，我們也決定棄用這個舊版目標平台。

如需更多資訊，請參閱 [](native-target-support.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

在此版本中，[Wasm 目標平台的建置基礎結構已與 JavaScript 目標平台分離](#build-infrastructure-for-wasm-target-separated-from-javascript-target)。此外，你現在可以[按專案或模組設定 Binaryen 工具](#per-project-binaryen-configuration)。

### Wasm 目標平台的建置基礎結構已與 JavaScript 目標平台分離 {id="build-infrastructure-for-wasm-target-separated-from-javascript-target"}

以前，`wasmJs` 目標平台與 `js` 目標平台共用相同的基礎結構。因此，這兩個目標平台都託管在同一個目錄 (`build/js`) 中，並使用相同的 NPM 任務與設定。

現在，`wasmJs` 目標平台擁有獨立於 `js` 目標平台的基礎結構。這使得 Wasm 任務與型別能與 JavaScript 的區分開來，實現獨立設定。

此外，與 Wasm 相關的專案檔案和 NPM 相依性現在儲存在單獨的 `build/wasm` 目錄中。

已為 Wasm 引入了新的 NPM 相關任務，而現有的 JavaScript 任務現在僅專門用於 JavaScript：

| **Wasm 任務** | **JavaScript 任務** |
|---|---|
| `kotlinWasmNpmInstall` | `kotlinNpmInstall` |
| `wasmRootPackageJson` | `rootPackageJson` |

同樣地，也新增了 Wasm 專屬的新宣告：

| **Wasm 宣告** | **JavaScript 宣告** |
|---|---|
| `WasmNodeJsRootPlugin` | `NodeJsRootPlugin` |
| `WasmNodeJsPlugin` | `NodeJsPlugin` |
| `WasmYarnPlugin` | `YarnPlugin` |
| `WasmNodeJsRootExtension` | `NodeJsRootExtension` |
| `WasmNodeJsEnvSpec` | `NodeJsEnvSpec` |
| `WasmYarnRootEnvSpec` | `YarnRootEnvSpec` |

你現在可以獨立於 JavaScript 目標平台來處理 Wasm 目標平台，這簡化了設定流程。

此變更預設啟用，不需要進行額外設定。

### 按專案設定 Binaryen {id="per-project-binaryen-configuration"}

在 Kotlin/Wasm 中用於[最佳化生產組建](whatsnew20.md#optimized-production-builds-by-default-using-binaryen)的 Binaryen 工具，先前是在根專案中統一設定一次。

現在，你可以按專案或模組設定 Binaryen 工具。這項變更符合 Gradle 的最佳實務，並確保更好地支援[專案隔離 (project isolation)](https://docs.gradle.org/current/userguide/isolated_projects.html) 等特性，進而提高複雜組建的建置效能與可靠性。

此外，如有需要，你現在可以為不同的模組設定不同版本的 Binaryen。

此功能預設啟用。但是，如果你有自訂的 Binaryen 設定，現在需要按專案進行套用，而不是僅在根專案中套用。

## Kotlin/JS {id="kotlin-js"}

此版本改進了 [`@JsPlainObject` 介面中的 `copy()` 函式](#fix-for-copy-in-jsplainobject-interfaces)、[帶有 `@JsModule` 註解檔案中的型別別名](#support-for-type-aliases-in-files-with-jsmodule-annotation)，以及其他 Kotlin/JS 特性。

### 修正 `@JsPlainObject` 介面中的 `copy()` {id="fix-for-copy-in-jsplainobject-interfaces"}

Kotlin/JS 擁有一個名為 `js-plain-objects` 的實驗性外掛程式，該外掛程式為帶有 `@JsPlainObject` 註解的介面引入了 `copy()` 函式。
你可以使用 `copy()` 函式來操作物件。

然而，`copy()` 的最初實作與繼承不相容，這在 `@JsPlainObject` 介面擴充其他介面時引發了問題。

為了避免對純物件產生限制，`copy()` 函式已從物件本身移至其伴隨物件：

```kotlin
@JsPlainObject
external interface User {
    val name: String
    val age: Int
}

fun main() {
    val user = User(name = "SomeUser", age = 21)
    // 此語法已不再有效
    val copy = user.copy(age = 35)      
    // 這是正確的語法
    val copy = User.copy(user, age = 35)
}
```

這項變更解決了繼承階層架構中的衝突並消除了歧義。
從 Kotlin 2.2.0 開始預設啟用。

### 支援在帶有 `@JsModule` 註解的檔案中使用型別別名 {id="support-for-type-aliases-in-files-with-jsmodule-annotation"}

以前，帶有 `@JsModule` 註解以從 JavaScript 模組匯入宣告的檔案，僅限於外部宣告 (external declarations)。這意味著你無法在此類檔案中宣告 `typealias`。

從 Kotlin 2.2.0 開始，你可以在標註有 `@JsModule` 的檔案內部宣告型別別名：

```kotlin
@file:JsModule("somepackage")
package somepackage
typealias SomeClass = Any
```

這項變更減少了 Kotlin/JS 互通性限制的一個層面，未來版本計劃推出更多改進。

在帶有 `@JsModule` 的檔案中支援型別別名預設啟用。

### 多平台 `expect` 宣告支援 `@JsExport` {id="support-for-jsexport-in-multiplatform-expect-declarations"}

在 Kotlin 多平台專案中使用 [`expect/actual` 機制](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)時，過去無法在通用程式碼中的 `expect` 宣告上使用 `@JsExport` 註解。

從此版本開始，你可以直接將 `@JsExport` 套用至 `expect` 宣告：

```kotlin
// commonMain

// 以前會報錯，但現在可以正常運作 
@JsExport
expect class WindowManager {
    fun close()
}

@JsExport
fun acceptWindowManager(manager: WindowManager) {
    ...
}

// jsMain

@JsExport
actual class WindowManager {
    fun close() {
        window.close()
    }
}
```

你還必須在 JavaScript 原始碼集中的相應 `actual` 實作上標註 `@JsExport`，且它只能使用可匯出的型別。

這項修復允許在 `commonMain` 中定義的共用程式碼正確匯出至 JavaScript。你現在可以將多平台程式碼公開給 JavaScript 使用者，而無需使用手動變通方案。

此變更預設啟用。

### 能夠在 `Promise<Unit>` 型別上使用 `@JsExport` {id="ability-to-use-jsexport-with-the-promise-unit-type"}

以前，當你嘗試使用 `@JsExport` 註解匯出傳回 `Promise<Unit>` 型別的函式時，Kotlin 編譯器會產生錯誤。

雖然像 `Promise<Int>` 這樣的傳回型別可以正常運作，但使用 `Promise<Unit>` 卻會觸發「不可匯出型別」警告，即使它在 TypeScript 中正確對應至 `Promise<void>`。

這項限制現已被移除。現在，以下程式碼可以編譯且不會報錯：

```kotlin
// 以前就能正常運作
@JsExport
fun fooInt(): Promise<Int> = GlobalScope.promise {
    delay(100)
    return@promise 42
}

// 以前會報錯，但現在可以正常運作
@JsExport
fun fooUnit(): Promise<Unit> = GlobalScope.promise {
    delay(100)
}
```

這項變更移除了 Kotlin/JS 互通模型中不必要的限制。此修復預設啟用。

## Gradle {id="gradle"}

Kotlin 2.2.0 完全相容於 Gradle 7.6.3 至 8.14。你也可以使用最新發布的 Gradle 版本。但是請注意，這樣做可能會導致棄用警告，而且某些 Gradle 新特性可能無法運作。

在此版本中，Kotlin Gradle 外掛程式的診斷功能帶來了數項改進。
它還引入了[二進制相容性驗證](#binary-compatibility-validation-included-in-kotlin-gradle-plugin)的實驗性整合，使得程式庫開發變得更加輕鬆。

### Kotlin Gradle 外掛程式中包含二進制相容性驗證 {id="binary-compatibility-validation-included-in-kotlin-gradle-plugin"}
<primary-label ref="experimental-general"/>

為了更輕鬆地檢查程式庫版本之間的二進制相容性，我們正在嘗試將[二進制相容性驗證器 (binary compatibility validator)](https://github.com/Kotlin/binary-compatibility-validator) 的功能移至 Kotlin Gradle 外掛程式 (KGP) 中。
你可以在玩具專案中進行試用，但我們目前還不建議在生產環境中使用它。

在此實驗階段中，原有的[二進制相容性驗證器](https://github.com/Kotlin/binary-compatibility-validator)仍將繼續維護。

Kotlin 程式庫可以使用兩種二進制格式之一：JVM 類別檔案或 `klib`。由於這些格式不相容，KGP 會分別處理它們。

若要啟用二進制相容性驗證特性集，請在 `build.gradle.kts` 檔案中的 `kotlin{}` 區塊新增以下內容：

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        // 使用 set() 函式確保與舊版 Gradle 的相容性
        enabled.set(true)
    }
}
```

如果你的專案有多個需要檢查二進制相容性的模組，請在每個模組中單獨設定該功能。每個模組都可以擁有自己的自訂組態。

啟用後，執行 `checkLegacyAbi` Gradle 任務即可檢查二進制相容性問題。你可以在 IntelliJ IDEA 中或從專案目錄的命令列執行該任務：

```kotlin
./gradlew checkLegacyAbi
```

此任務會將目前程式碼的應用程式二進制介面 (ABI) 傾印產生成 UTF-8 文字檔案。
然後，該任務會將新的傾印與前一個版本的傾印進行比對。如果任務發現任何差異，將會以錯誤形式回報。檢視錯誤後，如果你確定變更是可以接受的，可以透過執行 `updateLegacyAbi` Gradle 任務來更新基準 ABI 傾印檔案。

#### 篩選類別 {id="filter-classes"}

該功能允許你篩選 ABI 傾印中的類別。你可以按完整名稱或部分名稱明確包含或排除類別，也可以按標記類別的註解（或部分註解名稱）進行篩選。

例如，此範例排除了 `com.company` 套件中的所有類別：

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        filters.excluded.byNames.add("com.company.**")
    }
}
```

探索 [KGP API 參考](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl.abi/)以了解更多關於設定二進制相容性驗證器的資訊。

#### 多平台限制 {id="multiplatform-limitations"}

在多平台專案中，如果你的主機不支援針對所有目標平台進行跨平台編譯，KGP 會嘗試透過檢查其他目標平台的 ABI 傾印來推斷不受支援目標平台的 ABI 變更。這種方法有助於避免日後切換到**能夠**編譯所有目標平台的主機時發生誤判的驗證失敗。

你可以變更此預設行為，讓 KGP 不推斷不支援目標平台的 ABI 變更，方法是在 `build.gradle.kts` 檔案中新增以下內容：

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        klib {
            keepUnsupportedTargets = false
        }
    }
}
```

然而，如果你的專案中包含不受支援的目標平台，執行 `checkLegacyAbi` 任務將會失敗，因為該任務無法建立 ABI 傾印。如果比起因從其他目標平台推斷 ABI 變更而遺漏不相容的變更，讓檢查直接失敗對你而言更重要，那麼這種行為可能是符合預期的。

### Kotlin Gradle 外掛程式支援主控台豐富格式輸出 {id="support-for-rich-output-in-console-for-kotlin-gradle-plugin"}

在 Kotlin 2.2.0 中，我們在 Gradle 建置過程中支援了主控台的彩色與其他豐富格式輸出，使得回報的診斷訊息更容易閱讀與理解。

在適用於 Linux 和 macOS 的受支援終端機模擬器中提供豐富格式輸出，我們也正在努力增加對 Windows 的支援。

![Gradle 主控台](gradle-console-rich-output.png){width=600}

此特性預設啟用，但如果你想覆寫它，請在 `gradle.properties` 檔案中新增以下 Gradle 屬性：

```
org.gradle.console=plain
```

有關此屬性及其選項的更多資訊，請參閱 Gradle 關於[自訂日誌格式](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_customizing_log_format)的文件。

### KGP 診斷整合 Problems API {id="integration-of-problems-api-within-kgp-diagnostics"}

以前，Kotlin Gradle 外掛程式 (KGP) 只能將警告和錯誤等診斷訊息作為純文字輸出至主控台或日誌中。

從 2.2.0 開始，KGP 引入了一種額外的回報機制：它現在使用 [Gradle 的 Problems API](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.problems/index.html)，這是一種在建置過程中回報豐富且結構化問題資訊的標準化方式。

KGP 診斷訊息現在更容易閱讀，並且在不同的介面（例如 Gradle CLI 和 IntelliJ IDEA）之間顯示得更加一致。

從 Gradle 8.6 或更高版本開始，此整合預設啟用。
由於該 API 仍在持續演進，請使用最新的 Gradle 版本以享受最新改進。

### KGP 與 `--warning-mode` 的相容性 {id="kgp-compatibility-with-warning-mode"}

Kotlin Gradle 外掛程式 (KGP) 診斷過去使用固定的嚴重等級回報問題，這意味著 Gradle 的 [`--warning-mode` 命令列選項](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_warnings)對 KGP 如何顯示錯誤沒有影響。

現在，KGP 診斷與 `--warning-mode` 選項相容，提供了更大的靈活性。例如，你可以將所有警告轉換為錯誤，或完全停用警告。

有了這項變更，KGP 診斷會根據選取的警告模式調整輸出：

* 當你設定 `--warning-mode=fail` 時，嚴重等級為 `Severity.Warning` 的診斷現在會提升為 `Severity.Error`。
* 當你設定 `--warning-mode=none` 時，嚴重等級為 `Severity.Warning` 的診斷將不會記錄。

從 2.2.0 開始，此行為預設啟用。

若要忽略 `--warning-mode` 選項，請在 `gradle.properties` 檔案中設定以下 Gradle 屬性：

```
kotlin.internal.diagnostics.ignoreWarningMode=true
```

## 全新實驗性建置工具 API {id="new-experimental-build-tools-api"}
<primary-label ref="experimental-general"/>

你可以搭配各種建置系統使用 Kotlin，例如 Gradle、Maven、Amper 等等。然而，將 Kotlin 整合到每個系統中以支援完整功能集（例如累加編譯，以及與 Kotlin 編譯器外掛程式、常駐程式和 Kotlin Multiplatform 的相容性），需要付出巨大的努力。

為了簡化此過程，Kotlin 2.2.0 引入了全新的實驗性建置工具 API (BTA)。BTA 是一個通用 API，在建置系統與 Kotlin 編譯器生態系統之間扮演著抽象層的角色。採用這種方式，每個建置系統只需支援單一的 BTA 入口點。

目前，BTA 僅支援 Kotlin/JVM。JetBrains 的 Kotlin 團隊已經在 Kotlin Gradle 外掛程式 (KGP) 和 `kotlin-maven-plugin` 中使用了它。你可以透過這些外掛程式試用 BTA，但該 API 本身尚未準備好廣泛用於你自己的建置工具整合中。如果你對 BTA 提案感到好奇或想分享你的回饋，請參閱此 [KEEP](https://github.com/Kotlin/KEEP/issues/421) 提案。

若要試用 BTA：

* 在 KGP 中，請在 `gradle.properties` 檔案中新增以下屬性：

```kotlin
kotlin.compiler.runViaBuildToolsApi=true
```   

* 在 Maven 中，你無需做任何事。它預設啟用。

BTA 目前對 Maven 外掛程式沒有直接的好處，但它為更快交付新功能奠定了堅實的基礎，例如[支援 Kotlin 常駐程式](https://youtrack.jetbrains.com/issue/KT-77587/Maven-Introduce-Kotlin-daemon-support-and-make-it-enabled-by-default)以及[穩定 Maven 中的累加編譯](https://youtrack.jetbrains.com/issue/KT-77086/Stabilize-incremental-compilation-in-Maven)。

對於 KGP 而言，使用 BTA 已經帶來了以下好處：

* [改進的「進程內 (in process)」編譯器執行策略](#improved-in-process-compiler-execution-strategy)
* [從 Kotlin 設定不同編譯器版本的更大彈性](#flexibility-to-configure-different-compiler-versions-from-kotlin)

### 改進的「進程內」編譯器執行策略 {id="improved-in-process-compiler-execution-strategy"}

KGP 支援三種 [Kotlin 編譯器執行策略](compiler-execution-strategy.md)。
「進程內」策略會在 Gradle 常駐程式程序中執行編譯器，以前它不支援累加編譯。

現在，使用 BTA，「進程內」策略**已經**支援累加編譯。若要使用它，請在 `gradle.properties` 檔案中新增以下屬性：

```kotlin
kotlin.compiler.execution.strategy=in-process
```

### 從 Kotlin 設定不同編譯器版本的彈性 {id="flexibility-to-configure-different-compiler-versions-from-kotlin"}

有時你可能想在程式碼中使用較新的 Kotlin 編譯器版本，同時讓 KGP 保持在較舊的版本——例如，在處理建置指令碼棄用問題的同時嘗試新的語言特性。或者你可能想更新 KGP 的版本，但保留較舊的 Kotlin 編譯器版本。

BTA 使這一切成為可能。以下是你在 `build.gradle.kts` 檔案中進行設定的方式：

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins { 
    kotlin("jvm") version "2.2.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories { 
    mavenCentral()
}

kotlin { 
    jvmToolchain(8)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class) 
    compilerVersion.set("2.1.21") // 與 2.2.0 不同的版本
}

```

BTA 支援將 KGP 與 Kotlin 編譯器版本設定為前三個主要版本和後一個主要版本。因此在 KGP 2.2.0 中，支援 Kotlin 編譯器版本 2.1.x、2.0.x 和 1.9.25。
KGP 2.2.0 也與未來的 Kotlin 編譯器版本 2.2.x 和 2.3.x 相容。

但是請記住，將不同的編譯器版本與編譯器外掛程式一起使用可能會導致 Kotlin 編譯器例外狀況。Kotlin 團隊計劃在未來的版本中解決這類問題。

透過這些外掛程式試用 BTA，並在 [KGP](https://youtrack.jetbrains.com/issue/KT-56574) 和 [Maven 外掛程式](https://youtrack.jetbrains.com/issue/KT-73012)的專屬 YouTrack 工單中向我們發送回饋。

## 標準函式庫 {id="standard-library"}

在 Kotlin 2.2.0 中，[`Base64` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/) 和 [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/) 現已達到[穩定 (Stable)](components-stability.md#stability-levels-explained)。

### 穩定的 Base64 編碼與解碼 {id="stable-base64-encoding-and-decoding"}

Kotlin 1.8.20 引入了[對 Base64 編碼和解碼的實驗性支援](whatsnew1820.md#support-for-base64-encoding)。
在 Kotlin 2.2.0 中，[Base64 API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/) 現已達到[穩定 (Stable)](components-stability.md#stability-levels-explained)，並包含四種編碼配置，本次發布新增了全新的 `Base64.Pem`：

* [`Base64.Default`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/) 使用標準 [Base64 編碼配置](https://www.rfc-editor.org/rfc/rfc4648#section-4)。

  > `Base64.Default` 是 `Base64` 類別的伴隨物件。
  > 因此，你可以使用 `Base64.encode()` 和 `Base64.decode()` 呼叫其函式，而不必使用 `Base64.Default.encode()` 和 `Base64.Default.decode()`。
  >
  {style="tip"}

* [`Base64.UrlSafe`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-url-safe.html) 使用[「網址與檔名安全 (URL and Filename safe)」](https://www.rfc-editor.org/rfc/rfc4648#section-5)編碼配置。
* [`Base64.Mime`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-mime.html) 使用 [MIME](https://www.rfc-editor.org/rfc/rfc2045#section-6.8) 編碼配置，在編碼期間每 76 個字元插入一個換行分隔符號，並在解碼期間跳過非法字元。
* `Base64.Pem` 像 `Base64.Mime` 一樣對資料進行編碼，但將行長度限制為 64 個字元。

你可以使用 Base64 API 將二進制資料編碼為 Base64 字串，並將其解碼回位元組。

範例如下：

```kotlin
val foBytes = "fo".map { it.code.toByte() }.toByteArray()
Base64.Default.encode(foBytes) // "Zm8="
// 或者：
// Base64.encode(foBytes)

val foobarBytes = "foobar".map { it.code.toByte() }.toByteArray()
Base64.UrlSafe.encode(foobarBytes) // "Zm9vYmFy"

Base64.Default.decode("Zm8=") // foBytes
// 或者：
// Base64.decode("Zm8=")

Base64.UrlSafe.decode("Zm9vYmFy") // foobarBytes
```

在 JVM 上，使用 `.encodingWith()` 和 `.decodingWith()` 擴充函式配合輸入與輸出串流進行 Base64 編碼和解碼：

```kotlin
import kotlin.io.encoding.*
import java.io.ByteArrayOutputStream

fun main() {
    val output = ByteArrayOutputStream()
    val base64Output = output.encodingWith(Base64.Default)

    base64Output.use { stream ->
        stream.write("Hello World!!".encodeToByteArray()) 
    }

    println(output.toString())
    // SGVsbG8gV29ybGQhIQ==
}
```

### 使用 `HexFormat` API 進行穩定的十六進制剖析與格式化 {id="stable-hexadecimal-parsing-and-formatting-with-the-hexformat-api"}

在 [Kotlin 1.9.0](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals) 中引入的 [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/) 現已達到[穩定 (Stable)](components-stability.md#stability-levels-explained)。
你可以使用它在數值與十六進制字串之間進行轉換。

例如：

```kotlin
fun main() {
    //sampleStart
    println(93.toHexString())
    //sampleEnd
}
```
{kotlin-runnable="true"}

如需更多資訊，請參閱[用於格式化與剖析十六進制數的新 HexFormat 類別](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals)。

## Compose 編譯器 {id="compose-compiler"}

在此版本中，Compose 編譯器引入了對可組合函式參照的支援，並變更了數個特性旗標的預設值。

### 支援 `@Composable` 函式參照 {id="support-for-composable-function-references"}

從 Kotlin 2.2.0 版本開始，Compose 編譯器支援可組合函式參照的宣告與使用：

```kotlin
val content: @Composable (String) -> Unit = ::Text

@Composable fun App() {
    content("My App")
}
```

可組合函式參照在執行時期的行為與可組合 Lambda 物件略有不同。特別是，可組合 Lambda 透過擴充 `ComposableLambda` 類別，允許對略過 (skipping) 進行更精細的控制。而函式參照預期實作 `KCallable` 介面，因此無法對其套用相同的最佳化。

### `PausableComposition` 特性旗標預設啟用 {id="pausablecomposition-feature-flag-enabled-by-default"}

從 Kotlin 2.2.0 開始，`PausableComposition` 特性旗標預設啟用。該旗標調整了可重新啟動函式的 Compose 編譯器輸出，允許執行時期強制執行略過行為，從而藉由略過每個函式來有效暫停組合。這使得繁重的組合能夠在畫面格之間分割，未來版本中的預先擷取 (prefetching) 將會利用這項機制。

若要停用此特性旗標，請在 Gradle 設定中新增以下內容：

```kotlin
// build.gradle.kts
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.PausableComposition.disabled())
}
```

### `OptimizeNonSkippingGroups` 特性旗標預設啟用 {id="optimizenonskippinggroups-feature-flag-enabled-by-default"}

從 Kotlin 2.2.0 開始，`OptimizeNonSkippingGroups` 特性旗標預設啟用。這項最佳化藉由移除為不可略過的可組合函式產生的群組呼叫，來提升執行時期效能。
它不應導致執行時期出現任何可觀察到的行為變化。

如果你遇到任何問題，可以透過停用該特性旗標來驗證是否由此變更所引起。
請將任何問題回報至 [Jetpack Compose 問題追蹤器](https://issuetracker.google.com/issues/new?component=610764&template=1424126)。

若要停用 `OptimizeNonSkippingGroups` 旗標，請在 Gradle 設定中新增以下內容：

```kotlin
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups.disabled())
}
```

### 已棄用的特性旗標 {id="deprecated-feature-flags"}

`StrongSkipping` 和 `IntrinsicRemember` 特性旗標現已棄用，並將在未來版本中移除。
如果你遇到迫使你停用這些特性旗標的問題，請回報至 [Jetpack Compose 問題追蹤器](https://issuetracker.google.com/issues/new?component=610764&template=1424126)。

## 破壞性變更與棄用 {id="breaking-changes-and-deprecations"}

本節重點列出值得注意的重要破壞性變更與棄用。請參閱我們的[相容性指南](compatibility-guide-22.md)，以全面了解此版本中的所有破壞性變更與棄用。

* 從 Kotlin 2.2.0 開始，編譯器[不再支援 `-language-version=1.6` 或 `-language-version=1.7`](compatibility-guide-22.md#drop-support-in-language-version-for-1-6-and-1-7)。
  不再支援早於 1.8 的語言特性集，但語言本身仍與 Kotlin 1.0 完全向下相容。
* 對 Ant 建置系統的支援已棄用。Kotlin 對 Ant 的支援長期以來未進行積極開發，且由於其使用者群體相對較小，因此沒有進一步維護的計劃。
  我們計劃在 2.3.0 中移除 Ant 支援。
* Kotlin 2.2.0 將 [Gradle 中的 `kotlinOptions{}` 區塊棄用層級提升為錯誤](compatibility-guide-22.md#deprecate-kotlinoptions-dsl)。
  請改用 `compilerOptions{}` 區塊。有關更新建置指令碼的指引，請參閱[從 `kotlinOptions{}` 遷移至 `compilerOptions{}`](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)。
* Kotlin 指令碼編寫仍是 Kotlin 生態系統的重要組成部分，但我們正專注於特定使用案例（例如自訂指令碼編寫，以及 `gradle.kts` 和 `main.kts` 指令碼），以提供更好的體驗。
  若要了解更多資訊，請參閱我們更新的[部落格文章](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/)。因此，Kotlin 2.2.0 棄用了對以下項目的支援：
  * REPL
  * JSR-223：由於此 [JSR](https://jcp.org/en/jsr/detail?id=223) 處於**已撤回 (Withdrawn)** 狀態，JSR-223 實作將繼續在語言版本 1.9 下運作，但未來不會遷移至使用 K2 編譯器。
  * `KotlinScriptMojo` Maven 外掛程式：我們發現該外掛程式的使用率不足。如果你繼續使用它，將會看到編譯器警告。
* 
* 在 Kotlin 2.2.0 中，[`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#) 中的 [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 函式現在[會取代已設定的原始碼，而非將其新增](compatibility-guide-22.md#correct-setsource-function-in-kotlincompiletool-to-replace-sources)。
  如果你想在不取代現有原始碼的情況下新增原始碼，請使用 [`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 函式。
* `BaseKapt` 中 [`annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) 的型別已[從 `MutableList<Any>` 變更為 `MutableList<CommandLineArgumentProvider>`](compatibility-guide-22.md#deprecate-basekapt-annotationprocessoroptionproviders-property)。如果你的程式碼目前將清單作為單一元素新增，請使用 `addAll()` 函式取代 `add()` 函式。
* 繼舊版 Kotlin/JS 後端中使用的無效程式碼消除 (DCE) 工具被棄用之後，與 DCE 相關的其餘 DSL 現已從 Kotlin Gradle 外掛程式中移除：
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDce` 介面
  * `org.jetbrains.kotlin.gradle.targets.js.dsl.KotlinJsBrowserDsl.dceTask(body: Action<KotlinJsDce>)` 函式
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceCompilerToolOptions` 介面
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceOptions` 介面

  目前的 [JS IR 編譯器](js-ir-compiler.md)開箱即用支援 DCE，而 [`@JsExport`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/-js-export/) 註解允許指定在 DCE 期間保留哪些 Kotlin 函式與類別。

* 已棄用的 `kotlin-android-extensions` 外掛程式在 [Kotlin 2.2.0 中已被移除](compatibility-guide-22.md#deprecate-kotlin-android-extensions-plugin)。
  請使用 `kotlin-parcelize` 外掛程式作為 `Parcelable` 實作產生器，並使用 Android Jetpack 的[檢視繫結 (view bindings)](https://developer.android.com/topic/libraries/view-binding) 取代合成檢視 (synthetic views)。
* 實驗性的 `kotlinArtifacts` API 在 [Kotlin 2.2.0 中已棄用](compatibility-guide-22.md#deprecate-kotlinartifacts-api)。
  請使用 Kotlin Gradle 外掛程式中現有的 DSL 來[建置最終原生二進制檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。如果這不足以支援遷移，請在[此 YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-74953)中留下評論。
* 在 Kotlin 1.9.0 中棄用的 `KotlinCompilation.source`，現已[從 Kotlin Gradle 外掛程式中移除](compatibility-guide-22.md#deprecate-kotlincompilation-source-api)。
* 實驗性通用化 (commonization) 模式的參數在 [Kotlin 2.2.0 中已棄用](compatibility-guide-22.md#deprecate-commonization-parameters)。
  請清除通用化快取以刪除無效的編譯產物。
* 已棄用的 `konanVersion` 屬性現已[從 `CInteropProcess` 任務中移除](compatibility-guide-22.md#deprecate-konanversion-in-cinteropprocess)。
  請改用 `CInteropProcess.kotlinNativeVersion`。
* 使用已棄用的 `destinationDir` 屬性現在[將會導致錯誤](compatibility-guide-22.md#deprecate-destinationdir-in-cinteropprocess)。
  請改用 `CInteropProcess.destinationDirectory.set()`。

## 文件更新 {id="documentation-updates"}

此版本帶來了顯著的文件變更，包含將 Kotlin Multiplatform 文件遷移至 [KMP 入口網站](https://kotlinlang.org/docs/multiplatform/get-started.html)。

此外，我們建立了新的頁面與教學，並對現有內容進行了翻新。

### 全新與翻新的教學 {id="new-and-revamped-tutorials"}

* [Kotlin 中階導覽](kotlin-tour-welcome.md) – 將你對 Kotlin 的理解提升到全新層次。了解何時使用擴充函式、介面、類別等。
* [建置使用 Spring AI 的 Kotlin 應用程式](spring-ai-guide.md) – 學習如何建立一個使用 OpenAI 和向量資料庫來回答問題的 Kotlin 應用程式。
* [](jvm-create-project-with-spring-boot.md) – 學習如何使用 IntelliJ IDEA 的**新專案**精靈，透過 Gradle 建立 Spring Boot 專案。
* [Kotlin 與 C 對應系列教學](mapping-primitive-data-types-from-c.md) – 學習 Kotlin 與 C 之間不同型別與建構的對應方式。
* [使用 C 互通與 libcurl 建立應用程式](native-app-with-c-and-libcurl.md) – 建立一個可以使用 libcurl C 函式庫以原生方式執行的簡單 HTTP 用戶端。
* [建立你的 Kotlin Multiplatform 程式庫](https://kotlinlang.org/docs/multiplatform/create-kotlin-multiplatform-library.html) – 學習如何使用 IntelliJ IDEA 建立並發布多平台程式庫。
* [使用 Ktor 與 Kotlin Multiplatform 建置全端應用程式](https://ktor.io/docs/full-stack-development-with-kotlin-multiplatform.html) – 本教學現在改用 IntelliJ IDEA 而非 Fleet，並搭配 Material 3 以及最新版本的 Ktor 和 Kotlin。
* [在 Compose Multiplatform 應用程式中管理本機資源環境](https://kotlinlang.org/docs/multiplatform/compose-resource-environment.html) – 學習如何管理應用程式的資源環境，例如應用程式內佈景主題與語言。

### 全新與翻新的頁面 {id="new-and-revamped-pages"}

* [Kotlin for AI 概覽](kotlin-ai-apps-development-overview.md) – 探索 Kotlin 在建置 AI 驅動應用程式方面的強大能力。
* [Dokka 遷移指南](https://kotlinlang.org/docs/dokka-migration.html) – 學習如何遷移至 Dokka Gradle 外掛程式第 2 版。
* [](metadata-jvm.md) – 探索關於為編譯至 JVM 的 Kotlin 類別讀取、修改和產生元資料的指導。
* [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) – 透過教學與範例專案，學習如何設定環境、新增 Pod 相依性，或將 Kotlin 專案作為 CocoaPod 相依項使用。
* 支援 iOS 穩定版本的新 Compose Multiplatform 頁面：
    * 特別是[導航 (Navigation)](https://kotlinlang.org/docs/multiplatform/compose-navigation.html) 與[深層連結 (Deep linking)](https://kotlinlang.org/docs/multiplatform/compose-navigation-deep-links.html)。
    * [在 Compose 中實作版面配置 (Implementing layouts in Compose)](https://kotlinlang.org/docs/multiplatform/compose-layout.html)。
    * [字串在地化 (Localizing strings)](https://kotlinlang.org/docs/multiplatform/compose-localize-strings.html) 以及其他國際化 (i18n) 頁面（例如對由右至左書寫 RTL 語言的支援）。
* [Compose 熱重載 (Hot Reload)](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html) – 學習如何在桌面目標平台中使用 Compose 熱重載，以及如何將其新增至現有專案中。
* [Exposed 遷移](https://www.jetbrains.com/help/exposed/migrations.html) – 了解 Exposed 為管理資料庫架構變更所提供的工具。

## 如何更新至 Kotlin 2.2.0 {id="how-to-update-to-kotlin-2-2-0"}

Kotlin 外掛程式已作為隨附外掛程式散布於 IntelliJ IDEA 和 Android Studio 中。

若要更新至新的 Kotlin 版本，請在你的建置指令碼中將 [Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 2.2.0。