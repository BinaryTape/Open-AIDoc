[//]: # (title: Kotlin 1.4.20 的新功能)

<web-summary>閱讀 Kotlin 1.4.20 發行說明，涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 的更新，以及對 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發佈於：2020 年 11 月 23 日](releases.md#release-history)_

Kotlin 1.4.20 提供了多項新的實驗性功能，並針對現有功能（包括在 1.4.0 中新增的功能）進行了修正與改善。

您也可以在[這篇部落格文章](https://blog.jetbrains.com/kotlin/2020/11/kotlin-1-4-20-released/)中透過更多範例了解新功能。

> 有關 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin/JVM 的改善旨在與現代 Java 版本的特性保持同步：

- [Java 15 目標](#java-15-target)
- [invokedynamic 字串連接](#invokedynamic-string-concatenation)

### Java 15 目標 {id="java-15-target"}

現在 Java 15 已可作為 Kotlin/JVM 的目標平台。

### invokedynamic 字串連接 {id="invokedynamic-string-concatenation"}

> `invokedynamic` 字串連接處於[實驗性 (Experimental)](components-stability.md) 階段。隨時可能被捨棄或變更。需要明確選擇加入（詳見下文）。僅供評估用途使用。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上向我們回饋您的使用意見。
>
{style="warning"}

Kotlin 1.4.20 可以將字串連接編譯為 JVM 9+ 目標上的[動態調用 (dynamic invocation)](https://docs.oracle.com/javase/7/docs/technotes/guides/vm/multiple-language-support.html#invokedynamic)，從而提升效能。

目前，此功能為實驗性質，涵蓋以下情況：
- 運算子形式 (`a + b`)、明確呼叫形式 (`a.plus(b)`) 以及參照形式 (`(a::plus)(b)`) 的 `String.plus`。
- inline 類別與資料類別上的 `toString`。
- 字串範本，但具有單個非常數引數的情況除外（參見 [KT-42457](https://youtrack.jetbrains.com/issue/KT-42457)）。

若要啟用 `invokedynamic` 字串連接，請新增 `-Xstring-concat` 編譯器選項，並設定以下值之一：
- `indy-with-constants`：使用 [StringConcatFactory.makeConcatWithConstants()](https://docs.oracle.com/javase/9/docs/api/java/lang/invoke/StringConcatFactory.html#makeConcatWithConstants-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-java.lang.String-java.lang.Object...-) 對字串執行 `invokedynamic` 連接。
- `indy`：使用 [StringConcatFactory.makeConcat()](https://docs.oracle.com/javase/9/docs/api/java/lang/invoke/StringConcatFactory.html#makeConcat-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-) 對字串執行 `invokedynamic` 連接。
- `inline`：切換回透過 `StringBuilder.append()` 的傳統連接方式。

## Kotlin/JS {id="kotlin-js"}

Kotlin/JS 持續快速演進，在 1.4.20 中您可以發現許多實驗功能與改善：

- [Gradle DSL 變更](#gradle-dsl-changes)
- [新的精靈範本](#new-wizard-templates)
- [使用 IR 編譯器忽略編譯錯誤](#ignoring-compilation-errors-with-ir-compiler)

### Gradle DSL 變更 {id="gradle-dsl-changes"}

Kotlin/JS 的 Gradle DSL 獲得了多項更新，簡化了專案設定與自訂。這包括 webpack 配置調整、對自動產生的 `package.json` 檔案的修改，以及對傳遞相依性的控制能力改善。

#### webpack 配置的單一集中點 {id="single-point-for-webpack-configuration"}

瀏覽器目標新增了配置區塊 `commonWebpackConfig`。在其中，您可以從單一集中點調整通用設定，而不需要為 `webpackTask`、`runTask` 和 `testTask` 重複進行配置。

若要為這三個任務預設啟用 CSS 支援，請在專案的 `build.gradle(.kts)` 中新增以下程式碼片段：

```groovy
browser {
    commonWebpackConfig {
        cssSupport.enabled = true
    }
    binaries.executable()
}
```

進一步了解[配置 webpack 打包](js-project-setup.md#webpack-bundling)。

#### 透過 Gradle 自訂 package.json {id="package-json-customization-from-gradle"}

為了對 Kotlin/JS 套件管理和發行進行更多控制，您現在可以透過 Gradle DSL 向專案檔案 [`package.json`](https://nodejs.dev/learn/the-package-json-guide) 新增屬性。

若要向 `package.json` 新增自訂欄位，請在編譯的 `packageJson` 區塊中使用 `customField` 函式：

```kotlin
kotlin {
    js(BOTH) {
        compilations["main"].packageJson {
            customField("hello", mapOf("one" to 1, "two" to 2))
        }
    }
}
```

進一步了解 [`package.json` 自訂](js-project-setup.md#package-json-customization)。

#### 選擇性 Yarn 相依性解析 {id="selective-yarn-dependency-resolutions"}

> 對選擇性 Yarn 相依性解析的支援處於[實驗性 (Experimental)](components-stability.md) 階段。隨時可能被捨棄或變更。僅供評估用途使用。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上向我們回饋您的使用意見。
>
{style="warning"}

Kotlin 1.4.20 提供了配置 Yarn [選擇性相依性解析 (selective dependency resolutions)](https://classic.yarnpkg.com/en/docs/selective-version-resolutions/) 的途徑——這是用於覆寫所依賴套件之相依性的機制。

您可以透過 Gradle 中 `YarnPlugin` 內部的 `YarnRootExtension` 來使用它。若要影響專案解析的套件版本，請使用 `resolution` 函式，傳入套件名稱選擇器（依 Yarn 所指定）以及應該解析到的目標版本。

```kotlin
rootProject.plugins.withType<YarnPlugin> {
    rootProject.the<YarnRootExtension>().apply {
        resolution("react", "16.0.0")
        resolution("processor/decamelize", "3.0.0")
    }
}
```

在此範例中，您_所有_需要 `react` 的 npm 相依性都將接收版本 `16.0.0`，而 `processor` 則會接收其版本為 `3.0.0` 的相依性 `decamelize`。

#### 停用細粒度工作區 {id="disabling-granular-workspaces"}

> 停用細粒度工作區 (granular workspaces) 功能處於[實驗性 (Experimental)](components-stability.md) 階段。隨時可能被捨棄或變更。僅供評估用途使用。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上向我們回饋您的使用意見。
>
{style="warning"}

為了加快建置時間，Kotlin/JS Gradle 外掛程式僅會安裝特定 Gradle 任務所需的相依性。例如，`webpack-dev-server` 套件僅在您執行其中一個 `*Run` 任務時才會安裝，而在執行 assemble 任務時不會安裝。當您平行執行多個 Gradle 程序時，這種行為可能會帶來潛在問題。當相依性需求發生衝突時，兩次 npm 套件安裝可能會導致錯誤。

為了排解此問題，Kotlin 1.4.20 包含了一個用於停用這些所謂「細粒度工作區 (_granular workspaces_)」的選項。目前該功能可透過 Gradle 中 `YarnPlugin` 內部的 `YarnRootExtension` 使用。若要使用此功能，請在 `build.gradle.kts` 檔案中新增以下程式碼片段：

```kotlin
rootProject.plugins.withType<YarnPlugin> {
    rootProject.the<YarnRootExtension>().disableGranularWorkspaces()
}
```

### 新的精靈範本 {id="new-wizard-templates"}

為了在建立專案時為您提供更方便的自訂方式，Kotlin 的專案精靈隨附了適用於 Kotlin/JS 應用程式的新範本：
- **Browser Application** - 在瀏覽器中執行的最小化 Kotlin/JS Gradle 專案。
- **React Application** - 使用相應 `kotlin-wrappers` 的 React 應用程式。它提供了啟用樣式表、導覽組件或狀態容器整合的選項。
- **Node.js Application** - 在 Node.js 執行階段中執行的最小化專案。它附帶直接引入實驗性 `kotlinx-nodejs` 套件的選項。

### 使用 IR 編譯器忽略編譯錯誤 {id="ignoring-compilation-errors-with-ir-compiler"}

> _忽略編譯錯誤 (Ignore compilation errors)_ 模式處於[實驗性 (Experimental)](components-stability.md) 階段。隨時可能被捨棄或變更。需要明確選擇加入（詳見下文）。僅供評估用途使用。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上向我們回饋您的使用意見。
>
{style="warning"}

適用於 Kotlin/JS 的 [IR 編譯器](js-ir-compiler.md)帶來了全新的實驗性模式——_帶錯誤編譯 (compilation with errors)_。在此模式下，即使程式碼包含錯誤，您也可以執行它，例如當整個應用程式尚未就緒，但您想嘗試某些部分時。
 
此模式有兩種容錯策略：
- `SEMANTIC`：編譯器將接受語法正確但在語意上不合理的程式碼，例如 `val x: String = 3`。

- `SYNTAX`：編譯器將接受任何程式碼，即使它包含語法錯誤。

若要允許帶錯誤編譯，請新增帶有上述值之一的編譯器選項 `-Xerror-tolerance-policy=`。

[進一步了解 Kotlin/JS IR 編譯器](js-ir-compiler.md)。

## Kotlin/Native {id="kotlin-native"}

Kotlin/Native 在 1.4.20 中的首要任務是效能以及打磨現有功能。以下是顯著的改善：
  
- [逃逸分析](#escape-analysis)
- [效能改善與錯誤修正](#performance-improvements-and-bug-fixes)
- [選擇加入 Objective-C 例外封裝](#opt-in-wrapping-of-objective-c-exceptions)
- [CocoaPods 外掛程式改善](#cocoapods-plugin-improvements)
- [支援 Xcode 12 程式庫](#support-for-xcode-12-libraries)

### 逃逸分析 {id="escape-analysis"}

> 逃逸分析 (escape analysis) 機制處於[實驗性 (Experimental)](components-stability.md) 階段。隨時可能被捨棄或變更。僅供評估用途使用。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上向我們回饋您的使用意見。
>
{style="warning"}

Kotlin/Native 獲得了全新[逃逸分析 (escape analysis)](https://en.wikipedia.org/wiki/Escape_analysis) 機制的原型。它透過將特定物件配置在堆疊而不是堆積上，來提升執行時效能。此機制在我們的效能基準測試中顯示平均提升了 10% 的效能，我們也將繼續改進以使程式執行速度更快。

逃逸分析在發佈組建（帶有 `-opt` 編譯器選項）的獨立編譯階段中執行。

如果您想停用逃逸分析階段，請使用編譯器選項 `-Xdisable-phases=EscapeAnalysis`。

### 效能改善與錯誤修正 {id="performance-improvements-and-bug-fixes"}

Kotlin/Native 在多個組件中獲得了效能改善與錯誤修正，包括 1.4.0 中新增的組件，例如[程式碼共享機制](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#share-code-on-similar-platforms)。

### 選擇加入 Objective-C 例外封裝 {id="opt-in-wrapping-of-objective-c-exceptions"}

> Objective-C 例外封裝機制處於[實驗性 (Experimental)](components-stability.md) 階段。隨時可能被捨棄或變更。需要明確選擇加入（詳見下文）。僅供評估用途使用。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上向我們回饋您的使用意見。
>
{style="warning"}

Kotlin/Native 現在可以在執行時處理 Objective-C 程式碼拋出的例外，以避免程式當機。

您可以選擇加入將 `NSException` 封裝為型別為 `ForeignException` 的 Kotlin 例外。它們會保留對原始 `NSException` 的參照。這使您可以取得有關根本原因的資訊並進行適當處理。

若要啟用 Objective-C 例外的封裝，請在 `cinterop` 呼叫中指定 `-Xforeign-exception-mode objc-wrap` 選項，或將 `foreignExceptionMode = objc-wrap` 屬性新增至 `.def` 檔案。如果您使用 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)，請在相依性的 `pod {}` 建置指令碼區塊中指定該選項，如下所示：

```kotlin
pod("foo") {
    extraOpts = listOf("-Xforeign-exception-mode", "objc-wrap")
}
```

預設行為保持不變：當從 Objective-C 程式碼拋出例外時，程式將會終止。

### CocoaPods 外掛程式改善 {id="cocoapods-plugin-improvements"}

Kotlin 1.4.20 延續了 CocoaPods 整合的一系列改進。具體來說，您可以試用以下新功能：

- [任務執行改善](#improved-task-execution)
- [擴充 DSL](#extended-dsl)
- [更新與 Xcode 的整合](#updated-integration-with-xcode)

#### 任務執行改善 {id="improved-task-execution"}

CocoaPods 外掛程式獲得了改進的任務執行流程。例如，如果您新增了新的 CocoaPods 相依性，現有的相依性不會重新建置。新增額外的目標也不會影響現有目標的相依性重新建置。

#### 擴充 DSL {id="extended-dsl"}

向 Kotlin 專案中新增 [CocoaPods](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) 相依性的 DSL 獲得了新功能。

除了本機 Pod 和來自 CocoaPods 存儲庫的 Pod 之外，您還可以新增以下類型程式庫的相依性：
* 來自自訂 spec 存儲庫的程式庫。
* 來自 Git 存儲庫的遠端程式庫。
* 來自封存檔的程式庫（也可透過任意 HTTP 位址取得）。
* 靜態程式庫。
* 具有自訂 cinterop 選項的程式庫。

進一步了解在 Kotlin 專案中[新增 CocoaPods 相依性](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-libraries.html)。在 [Kotlin 與 CocoaPods 範例](https://github.com/Kotlin/kmm-with-cocoapods-sample)中尋找範例。

#### 更新與 Xcode 的整合 {id="updated-integration-with-xcode"}

為了與 Xcode 正常運作，Kotlin 需要對 Podfile 進行一些變更：

* 如果您的 Kotlin Pod 具有任何 Git、HTTP 或 specRepo Pod 相依性，您也應該在 Podfile 中指定它。
* 當您新增來自自訂 spec 的程式庫時，您還應該在 Podfile 的開頭指定 specs 的[位置](https://guides.cocoapods.org/syntax/podfile.html#source)。

現在，整合錯誤在 IDEA 中會有詳細描述。因此，如果您的 Podfile 發生問題，您將立即知道如何修正。

進一步了解[建立 Kotlin pod](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-xcode.html)。

### 支援 Xcode 12 程式庫 {id="support-for-xcode-12-libraries"}
    
我們新增了對隨 Xcode 12 提供的新程式庫的支援。現在您可以從 Kotlin 程式碼中使用它們。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

### 更新多平台程式庫發行的結構 {id="updated-structure-of-multiplatform-library-publications"}

從 Kotlin 1.4.20 開始，不再有單獨的元資料發行。元資料構件現在包含在代表整個程式庫的_根 (root)_ 發行中，當作為相依性新增至通用原始碼集時，它會自動解析為適當的平台專用構件。

進一步了解[發行多平台程式庫](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html)。

#### 與早期版本的相容性 {id="compatibility-with-earlier-versions"}

此結構變更破壞了具有[階層式專案結構](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#share-code-on-similar-platforms)的專案之間的相容性。如果多平台專案及其依賴的程式庫都具有階層式專案結構，則您需要將它們同時更新至 Kotlin 1.4.20 或更高版本。使用 Kotlin 1.4.20 發行的程式庫無法在早期版本發行的專案中使用。

沒有階層式專案結構的專案和程式庫仍保持相容。

## 標準函式庫 {id="standard-library"}

Kotlin 1.4.20 的標準函式庫提供了用於處理檔案的新擴充功能和更佳的效能。

- [java.nio.file.Path 的擴充功能](#extensions-for-java-nio-file-path)
- [提升 String.replace 函式效能](#improved-string-replace-function-performance)

### java.nio.file.Path 的擴充功能 {id="extensions-for-java-nio-file-path"}

> `java.nio.file.Path` 的擴充功能處於[實驗性 (Experimental)](components-stability.md) 階段。隨時可能被捨棄或變更。需要明確選擇加入（詳見下文）。僅供評估用途使用。歡迎在 [YouTrack](https://youtrack.jetbrains.com/issues/KT) 上向我們回饋您的使用意見。
>
{style="warning"}

現在標準函式庫為 `java.nio.file.Path` 提供了實驗性擴充功能。以慣用的 Kotlin 方式使用現代 JVM 檔案 API，現在類似於使用 `kotlin.io` 套件中的 `java.io.File` 擴充功能。

```kotlin
// 使用 div (/) 運算子建構路徑
val baseDir = Path("/base")
val subDir = baseDir / "subdirectory" 

// 列出目錄中的檔案
val kotlinFiles: List<Path> = Path("/home/user").listDirectoryEntries("*.kt")
```

這些擴充功能在 `kotlin-stdlib-jdk7` 模組的 `kotlin.io.path` 套件中提供。若要使用這些擴充功能，請[選擇加入](opt-in-requirements.md)實驗性註解 `@ExperimentalPathApi`。

### 提升 String.replace 函式效能 {id="improved-string-replace-function-performance"}

`String.replace()` 的新實作加快了函式的執行速度。區分大小寫的變體使用基於 `indexOf` 的手動取代迴圈，而不區分大小寫的變體則使用正規表示式配對。

## Kotlin Android Extensions {id="kotlin-android-extensions"}

在 1.4.20 中，Kotlin Android Extensions 外掛程式已被棄用，`Parcelable` 實作產生器移至獨立的外掛程式。

- [棄用合成檢視 (synthetic views)](#deprecation-of-synthetic-views)
- [用於 Parcelable 實作產生器的新外掛程式](#new-plugin-for-parcelable-implementation-generator)

### 棄用合成檢視 (synthetic views) {id="deprecation-of-synthetic-views"}

_合成檢視 (synthetic views)_ 不久前在 Kotlin Android Extensions 外掛程式中推出，用以簡化與 UI 元素的互動並減少樣板程式碼。現在 Google 提供了完成相同功能的原生機制——Android Jetpack 的 [view bindings](https://developer.android.com/topic/libraries/view-binding)，我們正在棄用合成檢視，改為推薦使用該機制。

我們從 `kotlin-android-extensions` 中擷取了 Parcelable 實作產生器，並為其餘部分（即合成檢視）啟動棄用週期。目前，它們將繼續運作並顯示棄用警告。未來，您需要將專案切換至其他解決方案。這份[指南](https://goo.gle/kotlin-android-extensions-deprecation)將協助您將 Android 專案從 synthetics 遷移至 view bindings。

### 用於 Parcelable 實作產生器的新外掛程式 {id="new-plugin-for-parcelable-implementation-generator"}

`Parcelable` 實作產生器現在可以在新的 `kotlin-parcelize` 外掛程式中使用。請套用此外掛程式而不是 `kotlin-android-extensions`。

>`kotlin-parcelize` 與 `kotlin-android-extensions` 無法在同一個模組中一起套用。
>
{style="note"}

`@Parcelize` 註解已移至 `kotlinx.parcelize` 套件。

在 [Android 文件](https://developer.android.com/kotlin/parcelize)中進一步了解 `Parcelable` 實作產生器。