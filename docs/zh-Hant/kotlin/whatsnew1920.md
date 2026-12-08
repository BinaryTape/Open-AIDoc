[//]: # (title: Kotlin 1.9.20 的新功能)

<web-summary>閱讀 Kotlin 1.9.20 發行說明，內容涵蓋新的語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及對 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發布日期：2023 年 11 月 1 日](releases.md#release-history)_

Kotlin 1.9.20 現已發布，[適用於所有目標的 K2 編譯器現已進入 Beta 階段](#new-kotlin-k2-compiler-updates)，且 [Kotlin Multiplatform 現已達到穩定階段 (Stable)](#kotlin-multiplatform-is-stable)。此外，以下是一些主要亮點：

* [用於設定多平台專案的全新預設階層範本](#template-for-configuring-multiplatform-projects)
* [Kotlin Multiplatform 完整支援 Gradle 設定快取](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [Kotlin/Native 預設啟用自訂記憶體分配器](#custom-memory-allocator-enabled-by-default)
* [Kotlin/Native 垃圾收集器的效能改進](#performance-improvements-for-the-garbage-collector)
* [Kotlin/Wasm 中的新增與重新命名目標](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [Kotlin/Wasm 標準函式庫對 WASI API 的支援](#support-for-the-wasi-api-in-the-standard-library)

你也可以在此影片中觀看這些更新的簡要概述：

<video src="https://www.youtube.com/v/Ol_96CHKqg8" title="Kotlin 1.9.20 的新功能"/>

> 有關 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 1.9.20 的 Kotlin 外掛程式適用於：

| IDE            | 支援的版本                              |
|----------------|----------------------------------------|
| IntelliJ IDEA  | 2023.1.x, 2023.2.x, 2023.x             |
| Android Studio | Hedgehog (2023.1.1), Iguana (2023.2.1) |

> 從 IntelliJ IDEA 2023.3.x 和 Android Studio Iguana (2023.2.1) Canary 15 開始，Kotlin 外掛程式會自動內建並更新。你只需更新專案中的 Kotlin 版本即可。
>
{style="note"}

## 新的 Kotlin K2 編譯器更新 {id="new-kotlin-k2-compiler-updates"}

JetBrains 的 Kotlin 團隊持續致力於讓新的 K2 編譯器更加穩定。K2 將帶來顯著的效能提升、加速新語言特性的開發、統一 Kotlin 支援的所有平台，並為多平台專案提供更好的架構。

K2 目前針對所有目標都處於 **Beta** 階段。[在發布部落格文章中閱讀更多資訊](https://blog.jetbrains.com/kotlin/2023/11/kotlin-1-9-20-released/)。

### 支援 Kotlin/Wasm {id="support-for-kotlin-wasm"}

從此版本開始，Kotlin/Wasm 開始支援新的 K2 編譯器。
[了解如何在你的專案中啟用它](#how-to-enable-the-kotlin-k2-compiler)。

### 預覽搭配 K2 的 kapt 編譯器外掛程式 {id="preview-kapt-compiler-plugin-with-k2"}

> 在 kapt 編譯器外掛程式中對 K2 的支援屬於[實驗性功能](components-stability.md)。
> 需要明確選擇加入（請參閱下方詳細資訊），且應僅用於評估目的。
>
{style="warning"}

在 1.9.20 中，你可以嘗試將 [kapt 編譯器外掛程式](kapt.md) 與 K2 編譯器搭配使用。
若要在專案中使用 K2 編譯器，請將以下選項新增至你的 `gradle.properties` 檔案：

```text
kotlin.experimental.tryK2=true
kapt.use.k2=true
```

或者，你也可以透過完成以下步驟來為 kapt 啟用 K2：
1. 在你的 `build.gradle.kts` 檔案中，[將語言版本設定](gradle-compiler-options.md#example-of-setting-languageversion)為 `2.0`。
2. 在你的 `gradle.properties` 檔案中，新增 `kapt.use.k2=true`。

如果在搭配 K2 編譯器使用 kapt 時遇到任何問題，請回報至我們的[問題追蹤器](http://kotl.in/issue)。

### 如何啟用 Kotlin K2 編譯器 {id="how-to-enable-the-kotlin-k2-compiler"}

#### 在 Gradle 中啟用 K2 {id="enable-k2-in-gradle"}

若要啟用並測試 Kotlin K2 編譯器，請透過以下編譯器選項使用新的語言版本：

```bash
-language-version 2.0
```

你可以在 `build.gradle.kts` 檔案中進行指定：

```kotlin
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = "2.0"
        }
    }
}
```

#### 在 Maven 中啟用 K2 {id="enable-k2-in-maven"}

若要啟用並測試 Kotlin K2 編譯器，請更新 `pom.xml` 檔案的 `<project/>` 區段：

```xml
<properties>
    <kotlin.compiler.languageVersion>2.0</kotlin.compiler.languageVersion>
</properties>
```

#### 在 IntelliJ IDEA 中啟用 K2 {id="enable-k2-in-intellij-idea"}

若要在 IntelliJ IDEA 中啟用並測試 Kotlin K2 編譯器，請前往 **Settings** | **Build, Execution, Deployment** |
**Compiler** | **Kotlin Compiler**，並將 **Language Version** 欄位更新為 `2.0 (experimental)`。

### 留下你對新 K2 編譯器的回饋 {id="leave-your-feedback-on-the-new-k2-compiler"}

我們非常感謝你的任何回饋！

* 在 Kotlin Slack 上直接向 K2 開發人員提供回饋 – [取得邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)並加入 [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) 頻道。
* 在[我們的問題追蹤器](https://kotl.in/issue)上回報你在使用新 K2 編譯器時遇到的任何問題。
* [啟用 Send usage statistics 選項](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，允許 JetBrains 收集有關 K2 使用情況的匿名資料。

## Kotlin/JVM {id="kotlin-jvm"}

從 1.9.20 版本開始，編譯器可以產生包含 Java 21 位元組碼的類別。

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.9.20 包含一個進入穩定階段 (Stable) 的記憶體管理器，該管理器預設啟用全新的記憶體分配器，並對垃圾收集器進行了效能改進以及其他更新：

* [預設啟用自訂記憶體分配器](#custom-memory-allocator-enabled-by-default)
* [垃圾收集器的效能改進](#performance-improvements-for-the-garbage-collector)
* [`klib` 建置產物的增量編譯](#incremental-compilation-of-klib-artifacts)
* [管理程式庫連結問題](#managing-library-linkage-issues)
* [在類別建構函式呼叫時初始化 companion object](#companion-object-initialization-on-class-constructor-calls)
* [所有 cinterop 宣告的選擇加入需求](#opt-in-requirement-for-all-cinterop-declarations)
* [連結器錯誤的自訂訊息](#custom-message-for-linker-errors)
* [移除舊版記憶體管理器](#removal-of-the-legacy-memory-manager)
* [變更目標層級原則](#change-to-our-target-tiers-policy)

### 預設啟用自訂記憶體分配器 {id="custom-memory-allocator-enabled-by-default"}

Kotlin 1.9.20 預設啟用了新的記憶體分配器。它旨在取代先前預設的分配器 `mimalloc`，使垃圾收集更有效率，並提升 [Kotlin/Native 記憶體管理器](native-memory-manager.md)的執行階段效能。

新的自訂分配器將系統記憶體劃分為分頁 (pages)，允許按連續順序進行獨立清除 (sweeping)。
每次分配都會成為分頁內的記憶體區塊，分頁會記錄這些區塊的大小。
不同的分頁類型針對各種分配大小進行了最佳化。
記憶體區塊的連續排列確保了能夠高效遍歷所有已分配的區塊。

當執行緒分配記憶體時，它會根據分配大小尋找合適的分頁。
執行緒針對不同的大小類別維護一組分頁。
通常，給定大小的目前分頁就可以容納該分配。
如果不行，該執行緒會向共享分配空間請求不同的分頁。
此分頁可能已存在、需要清除，或者必須先建立。

新的分配器允許多個獨立的分配空間同時存在，
這將使 Kotlin 團隊能夠嘗試不同的分頁配置，以進一步提升效能。

#### 如何啟用自訂記憶體分配器 {id="how-to-enable-the-custom-memory-allocator"}

從 Kotlin 1.9.20 開始，新的記憶體分配器已成為預設值。無需進行額外設定。

如果你遇到記憶體消耗過高的情況，可以在 Gradle 建置指令碼中透過 `-Xallocator=mimalloc` 或 `-Xallocator=std` 切換回 `mimalloc` 或系統分配器。請在 [YouTrack](https://kotl.in/issue) 中回報此類問題，以協助我們改進新的記憶體分配器。

有關新分配器設計的技術細節，請參閱這篇 [README](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)。

### 垃圾收集器的效能改進 {id="performance-improvements-for-the-garbage-collector"}

Kotlin 團隊持續改進新 Kotlin/Native 記憶體管理器的效能與穩定性。
此版本對垃圾收集器 (GC) 進行了許多重大變更，包含以下 1.9.20 亮點：

* [](#full-parallel-mark-to-reduce-the-pause-time-for-the-gc)
* [](#tracking-memory-in-big-chunks-to-improve-the-allocation-performance)

#### 完整平行標記以減少 GC 暫停時間 {id="full-parallel-mark-to-reduce-the-pause-time-for-the-gc"}

先前，預設的垃圾收集器僅執行部分平行標記。當 mutator 執行緒暫停時，
它會從自己的根（例如執行緒區域變數和呼叫堆疊）開始標記 GC。
在此期間，一個獨立的 GC 執行緒負責從全域根以及所有正在積極執行原生程式碼（因此未暫停）的 mutator 的根開始標記。

這種方法在全域物件數量有限，且 mutator 執行緒花費大量時間處於執行 Kotlin 程式碼的可執行狀態時效果良好。然而，一般的 iOS 應用程式並非如此。

現在，GC 使用完整平行標記，結合了暫停的 mutator、GC 執行緒以及選用的標記執行緒來處理標記佇列。預設情況下，標記程序由以下部分執行：

* 暫停的 mutator。它們不會在處理完自己的根之後且未積極執行程式碼時處於閒置狀態，而是參與整個標記過程。
* GC 執行緒。這確保了至少有一個執行緒會執行標記。

這種新方法使標記過程更加高效，減少了 GC 的暫停時間。

#### 以大區塊追蹤記憶體以提升分配效能 {id="tracking-memory-in-big-chunks-to-improve-the-allocation-performance"}

先前，GC 排程器會單獨追蹤每個物件的分配。然而，無論是新的預設自訂分配器還是 `mimalloc` 記憶體分配器，都不會為每個物件分配獨立的儲存空間；它們會一次為多個物件分配較大的區域。

在 Kotlin 1.9.20 中，GC 追蹤區域而非個別物件。這透過減少每次分配時執行的任務數量來加速小物件的分配，因此有助於將垃圾收集器的記憶體使用量降至最低。

### klib 建置產物的增量編譯 {id="incremental-compilation-of-klib-artifacts"}

> 此功能處於[實驗階段](components-stability.md#stability-levels-explained)。
> 它可能隨時被取消或變更。需要明確選擇加入（請參閱下方詳細資訊）。
> 請僅用於評估目的。我們非常感謝你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

Kotlin 1.9.20 為 Kotlin/Native 引入了一種新的編譯時間最佳化。
將 `klib` 建置產物編譯為原生程式碼的過程現在支援部分增量編譯。

在偵錯模式下將 Kotlin 原始碼編譯為原生二進位檔案時，編譯會經過兩個階段：

1. 原始碼被編譯為 `klib` 建置產物。
2. `klib` 建置產物與相依性一起被編譯為二進位檔案。

為了最佳化第二階段的編譯時間，團隊已經實作了相依性的編譯器快取。
它們只會被編譯為原生程式碼一次，並且每次編譯二進位檔案時都會重複使用該結果。
但是，從專案原始碼建置的 `klib` 建置產物在每次專案變更時都會完全重新編譯為原生程式碼。

透過新的增量編譯，如果專案模組的變更僅導致原始碼部分重新編譯為 `klib` 建置產物，則只有該 `klib` 的一部分會進一步重新編譯為二進位檔案。

若要啟用增量編譯，請將以下選項新增至你的 `gradle.properties` 檔案：

```none
kotlin.incremental.native=true
```

如果遇到任何問題，請將此類情況回報至 [YouTrack](https://kotl.in/issue)。

### 管理程式庫連結問題 {id="managing-library-linkage-issues"}

此版本改進了 Kotlin/Native 編譯器處理 Kotlin 程式庫中連結問題的方式。錯誤訊息現在包含更具可讀性的宣告，因為它們使用簽章名稱而非雜湊值，有助於你更輕鬆地找到並修復問題。範例如下：

```text
No function found for symbol 'org.samples/MyClass.removedFunction|removedFunction(kotlin.Int;kotlin.String){}[0]'
```
Kotlin/Native 編譯器會偵測第三方 Kotlin 程式庫之間的連結問題，並在執行時期回報錯誤。
當某個第三方 Kotlin 程式庫的作者在另一個第三方 Kotlin 程式庫所使用的實驗性 API 中進行了不相容的變更時，你就可能會遇到此類問題。

從 Kotlin 1.9.20 開始，編譯器預設在靜默模式下偵測連結問題。你可以在專案中調整此設定：

* 如果你想要在編譯日誌中記錄這些問題，請使用 `-Xpartial-linkage-loglevel=WARNING` 編譯器選項啟用警告。
* 也可以使用 `-Xpartial-linkage-loglevel=ERROR` 將回報的警告嚴重等級提升為編譯錯誤。
在此情況下，編譯會失敗，你可以在編譯日誌中取得所有錯誤。使用此選項可以更深入地檢查連結問題。

```kotlin
// 在 Gradle 建置檔案中傳遞編譯器選項的範例：
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                // 將連結問題回報為警告：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=WARNING")

                // 將連結警告提升為錯誤：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")
            }
        }
    }
}
```

如果你在此功能上遇到非預期的問題，隨時可以使用 `-Xpartial-linkage=disable` 編譯器選項停用它。歡迎隨時將此類情況回報至[我們的問題追蹤器](https://kotl.in/issue)。

### 在類別建構函式呼叫時初始化 companion object {id="companion-object-initialization-on-class-constructor-calls"}

從 Kotlin 1.9.20 開始，Kotlin/Native 後端會在類別建構函式中呼叫 companion object 的靜態初始設定式：

```kotlin
class Greeting {
    companion object {
        init {
            print("Hello, Kotlin!") 
        }
    }
}

fun main() {
    val start = Greeting() // 印出 "Hello, Kotlin!"
}
```

該行為現已與 Kotlin/JVM 統一，在 Kotlin/JVM 中，companion object 會在載入（解析）符合 Java 靜態初始設定式語意對應類別時進行初始化。

由於該功能在平台之間的實作更加一致，因此在 Kotlin Multiplatform 專案中共用程式碼變得更加容易。

### 所有 cinterop 宣告的選擇加入需求 {id="opt-in-requirement-for-all-cinterop-declarations"}

從 Kotlin 1.9.20 開始，由 `cinterop` 工具從 C 和 Objective-C 程式庫（例如 libcurl 和 libxml）產生的所有 Kotlin 宣告都會被標記為 `@ExperimentalForeignApi`。如果缺少選擇加入註解，程式碼將無法編譯。

此項需求反映了匯入 C 和 Objective-C 程式庫處於[實驗性](components-stability.md#stability-levels-explained)狀態。我們建議你將其使用限制在專案的特定區域內。這將使你在我們開始穩定該匯入功能時更容易進行遷移。

> 至於 Kotlin/Native 隨附的原生平台程式庫（例如 Foundation、UIKit 和 POSIX），只有其中的部分 API 需要使用 `@ExperimentalForeignApi` 進行選擇加入。在這種情況下，你會收到帶有選擇加入需求的警告。
>
{style="note"}

### 連結器錯誤的自訂訊息 {id="custom-message-for-linker-errors"}

如果你是程式庫作者，現在可以使用自訂訊息協助使用者解決連結器錯誤。

如果你的 Kotlin 程式庫依賴於 C 或 Objective-C 程式庫（例如使用 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)），
其使用者必須在本機電腦上擁有這些依賴程式庫，或在專案建置指令碼中明確設定它們。
如果不是這種情況，使用者過去會收到令人困惑的「Framework not found」訊息。

你現在可以在編譯失敗訊息中提供特定說明或連結。若要執行此操作，請將 `-Xuser-setup-hint` 編譯器選項傳遞給 `cinterop`，或在 `.def` 檔案中新增 `userSetupHint=message` 屬性。

### 移除舊版記憶體管理器 {id="removal-of-the-legacy-memory-manager"}

[新的記憶體管理器](native-memory-manager.md)是在 Kotlin 1.6.20 中引入的，並在 1.7.20 中成為預設值。
從那時起，它持續獲得更新與效能改進，並且已經達到穩定階段 (Stable)。

現在是完成棄用週期並移除舊版記憶體管理器的時候了。如果你仍在使用它，請從 `gradle.properties` 中移除 `kotlin.native.binary.memoryModel=strict` 選項，並遵循我們的[遷移指南](native-migration-guide.md)進行必要的變更。

### 變更目標層級原則 {id="change-to-our-target-tiers-policy"}

我們決定提高 [Tier 1 支援](native-target-support.md#tier-1)的要求。Kotlin 團隊現在致力於在符合 Tier 1 資格的目標編譯器版本之間提供原始碼和二進位檔相容性。它們還必須定期使用 CI 工具進行測試，以確保能夠編譯和執行。目前，Tier 1 包含以下適用於 macOS 主機的目標：

* `macosX64`
* `macosArm64`
* `iosSimulatorArm64`
* `iosX64`

在 Kotlin 1.9.20 中，我們還移除了一些先前已棄用的目標，即：

* `iosArm32`
* `watchosX86`
* `wasm32`
* `mingwX86`
* `linuxMips32`
* `linuxMipsel32`

請參閱目前[支援目標](native-target-support.md)的完整清單。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.9.20 專注於 Kotlin Multiplatform 的穩定化，並透過新的專案精靈和其他值得注意的功能，在改善開發者體驗方面邁出了新的一步：

* [Kotlin Multiplatform 達到穩定階段 (Stable)](#kotlin-multiplatform-is-stable)
* [用於設定多平台專案的範本](#template-for-configuring-multiplatform-projects)
* [新增專案精靈](#new-project-wizard)
* [完整支援 Gradle 設定快取](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [在 Gradle 中更輕鬆地設定新標準函式庫版本](#easier-configuration-of-new-standard-library-versions-in-gradle)
* [預設支援第三方 cinterop 程式庫](#default-support-for-third-party-cinterop-libraries)
* [Compose Multiplatform 專案支援 Kotlin/Native 編譯快取](#support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects)
* [相容性指引](#compatibility-guidelines)

### Kotlin Multiplatform 達到穩定階段 (Stable) {id="kotlin-multiplatform-is-stable"}

1.9.20 版本的發布標誌著 Kotlin 演進過程中的一個重要里程碑：[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 終於達到了穩定階段 (Stable)。這意味著該技術可以安全地在你的專案中使用，並且 100% 可以投入生產環境。這也意味著 Kotlin Multiplatform 的進一步開發將遵循我們嚴格的[回溯相容性規則](https://kotlinfoundation.org/language-committee-guidelines/)。

請注意，Kotlin Multiplatform 的某些進階功能仍在持續演進。使用它們時，你將收到描述所使用功能目前穩定狀態的警告。在 IntelliJ IDEA 中使用任何實驗性功能之前，你需要前往 **Settings** | **Advanced Settings** | **Kotlin** | **Experimental Multiplatform** 明確啟用它。

* 請造訪 [Kotlin 部落格](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)以了解有關 Kotlin Multiplatform 穩定化和未來計畫的更多資訊。
* 請查閱[多平台相容性指南](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)，以了解在邁向穩定階段的過程中所做的重大變更。
* 閱讀關於 [expected 和 actual 宣告機制](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)的資訊，這是 Kotlin Multiplatform 的重要組成部分，在此版本中也實現了部分穩定化。

### 用於設定多平台專案的範本 {id="template-for-configuring-multiplatform-projects"}

從 Kotlin 1.9.20 開始，Kotlin Gradle 外掛程式會自動為常見的多平台情境建立共用原始碼集。
如果你的專案設定屬於其中之一，則無需手動設定原始碼集階層結構。
只需明確指定專案所需的目標即可。

得益於預設階層範本（Kotlin Gradle 外掛程式的一項新功能），現在設定更加容易。
它是內建於外掛程式中的原始碼集階層預定義範本。
它包含 Kotlin 為你宣告的目標自動建立的中間原始碼集。
[查看完整範本](#see-the-full-hierarchy-template)。

#### 更輕鬆地建立你的專案 {id="create-your-project-easier"}

考慮一個同時以 Android 和 iPhone 裝置為目標、並在 Apple 晶片 MacBook 上開發的多平台專案。
比較此專案在不同 Kotlin 版本之間的設定方式：

<table>
   <tr>
       <td>Kotlin 1.9.0 及更早版本（標準設定）</td>
       <td>Kotlin 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        val commonMain by getting

        val iosMain by creating {
            dependsOn(commonMain)
        }

        val iosArm64Main by getting {
            dependsOn(iosMain)
        }

        val iosSimulatorArm64Main by getting {
            dependsOn(iosMain)
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    // 自動建立 iosMain 原始碼集
}
```

</td>
</tr>
</table>

請注意，使用預設階層範本如何大幅減少設定專案所需的樣板程式碼數量。

當你在程式碼中宣告 `androidTarget`、`iosArm64` 和 `iosSimulatorArm64` 目標時，Kotlin Gradle 外掛程式會從範本中尋找合適的共用原始碼集並為你建立它們。產生的階層結構如下所示：

![使用預設目標階層的範例](default-hierarchy-example.svg){thumbnail="true" width="350" thumbnail-same-file="true"}

綠色的原始碼集會實際建立並包含在專案中，而預設範本中的灰色原始碼集則會被忽略。

#### 對原始碼集使用程式碼補全 {id="use-completion-for-source-sets"}

為了更輕鬆地處理已建立的專案結構，IntelliJ IDEA 現在為使用預設階層範本建立的原始碼集提供補全功能：

<img src="multiplatform-hierarchy-completion.animated.gif" alt="原始碼集名稱的 IDE 補全" width="350" preview-src="multiplatform-hierarchy-completion.png"/>

如果你嘗試存取因未宣告相應目標而根本不存在的原始碼集，Kotlin 也會向你發出警告。
在以下範例中，沒有 JVM 目標（只有 `androidTarget`，這並不相同）。但讓我們嘗試使用 `jvmMain` 原始碼集並查看會發生什麼情況：

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        jvmMain {
        }
    }
}
```

在這種情況下，Kotlin 會在建置日誌中回報警告：

```none
w: Accessed 'source set jvmMain' without registering the jvm target:
  kotlin {
      jvm() /* <- register the 'jvm' target */

      sourceSets.jvmMain.dependencies {

      }
  }
```

#### 設定目標階層 {id="set-up-the-target-hierarchy"}

從 Kotlin 1.9.20 開始，預設階層範本會自動啟用。在大多數情況下，無需額外設定。

但是，如果你正在遷移 1.9.20 之前建立的現有專案，且先前曾透過 `dependsOn()` 呼叫手動引入了中間原始碼集，則可能會遇到警告。若要解決此問題，請執行以下操作：

* 如果你的中間原始碼集目前已包含在預設階層範本中，請移除所有手動的 `dependsOn()` 呼叫以及使用 `by creating` 語法建立的原始碼集。

  若要查看所有預設原始碼集的清單，請參閱[完整階層範本](#see-the-full-hierarchy-template)。

* 如果你想要擁有預設階層範本未提供的其他原始碼集（例如在 macOS 和 JVM 目標之間共用程式碼的原始碼集），請透過使用 `applyDefaultHierarchyTemplate()` 明確重新套用範本來調整階層結構，並像往常一樣使用 `dependsOn()` 手動設定其他原始碼集：

  ```kotlin
  kotlin {
      jvm()
      macosArm64()
      iosArm64()
      iosSimulatorArm64()

      // 明確套用預設階層。這將建立例如 iosMain 原始碼集：
      applyDefaultHierarchyTemplate()

      sourceSets {
          // 建立額外的 jvmAndMacos 原始碼集
          val jvmAndMacos by creating {
              dependsOn(commonMain.get())
          }

          macosArm64Main.get().dependsOn(jvmAndMacos)
          jvmMain.get().dependsOn(jvmAndMacos)
      }
  }
  ```

* 如果專案中已經存在與範本產生的原始碼集同名、但在不同目標集合之間共用的原始碼集，目前無法修改範本原始碼集之間預設的 `dependsOn` 關係。

  在這種情況下，你的一種選擇是在預設階層範本中尋找符合目的的不同原始碼集，或手動建立原始碼集。另一種選擇是完全停用範本。

  若要停用，請將 `kotlin.mpp.applyDefaultHierarchyTemplate=false` 新增至你的 `gradle.properties`，並手動設定所有其他原始碼集。

  我們目前正在開發用於建立自訂階層範本的 API，以簡化此類情況下的設定程序。

#### 查看完整的階層範本 {initial-collapse-state="collapsed" collapsible="true" id="see-the-full-hierarchy-template"}

當你宣告專案編譯的目標時，外掛程式會相應地從範本中選取共用原始碼集並在你的專案中建立它們。

![預設階層範本](full-template-hierarchy.svg)

> 此範例僅展示專案的生產程式碼部分，省略了 `Main` 後綴（例如，使用 `common` 代替 `commonMain`）。然而，`*Test` 原始碼的情況也是相同的。
>
{style="tip"}

### 新增專案精靈 {id="new-project-wizard"}

JetBrains 團隊推出了一種建立跨平台專案的新方式——[Kotlin Multiplatform 網頁精靈](https://kmp.jetbrains.com)。

這個新 Kotlin Multiplatform 精靈的第一個實作涵蓋了最受歡迎的 Kotlin Multiplatform 使用案例。它整合了關於先前專案範本的所有回饋，並使架構盡可能健壯和可靠。

新精靈採用分散式架構，使我們能夠擁有統一的後端和不同的前端，網頁版是第一步。我們正在考慮在未來實作 IDE 版本並建立命令列工具。在網頁上，你始終可以取得最新版本的精靈，而在 IDE 中，你需要等待下一個版本發布。

使用新精靈，專案設定變得前所未有地容易。你可以透過為行動裝置、伺服器端和桌面開發選擇目標平台，依需求量身打造專案。我們還計劃在未來的版本中新增 Web 開發支援。

<img src="multiplatform-web-wizard.png" alt="Multiplatform 網頁精靈" width="400"/>

新的專案精靈現在是使用 Kotlin 建立跨平台專案的首選方式。自 1.9.20 起，Kotlin 外掛程式不再在 IntelliJ IDEA 中提供 **Kotlin Multiplatform** 專案精靈。

新精靈將引導你輕鬆完成初始設定，使新手入門過程更加順暢。如果你遇到任何問題，請將其回報至 [YouTrack](https://kotl.in/issue)，以協助我們改善精靈的使用體驗。

<a href="https://kmp.jetbrains.com">
   <img src="multiplatform-create-project-button.png" alt="建立專案" style="block"/>
</a>

### Kotlin Multiplatform 完整支援 Gradle 設定快取 {id="full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform"}

先前，我們推出了 Gradle 設定快取的[預覽版](whatsnew19.md#preview-of-the-gradle-configuration-cache)，該預覽版適用於 Kotlin 多平台程式庫。在 1.9.20 中，Kotlin Multiplatform 外掛程式更進一步。

它現在在 [Kotlin CocoaPods Gradle 外掛程式](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html) 以及 Xcode 建置所需的整合任務（例如 `embedAndSignAppleFrameworkForXcode`）中支援 Gradle 設定快取。

現在所有多平台專案都可以受益於建置時間的改善。Gradle 設定快取透過重複使用後續建置的設定階段結果來加快建置過程。如需詳細資訊和設定說明，請參閱 [Gradle 文件](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)。

### 在 Gradle 中更輕鬆地設定新標準函式庫版本 {id="easier-configuration-of-new-standard-library-versions-in-gradle"}

當你建立多平台專案時，標準函式庫 (`stdlib`) 的相依性會自動新增到每個原始碼集。這是開始多平台專案的最簡單方法。

先前，如果你想手動設定標準函式庫的相依性，需要為每個原始碼集單獨進行設定。從 `kotlin-stdlib:1.9.20` 開始，你只需在 `commonMain` 根原始碼集中設定**一次**相依性：

<table>
   <tr>
       <td>標準函式庫版本 1.9.10 及更早版本</td>
       <td>標準函式庫版本 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    sourceSets {
        // 針對 common 原始碼集
        val commonMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-common:1.9.10")
            }
        }

        // 針對 JVM 原始碼集
        val jvmMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.10")
            }
        }

        // 針對 JS 原始碼集
        val jsMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-js:1.9.10")
            }
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    sourceSets {
        commonMain {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.20")
            }
        }
    }
}
```

</td>
</tr>
</table>

這項變更的實現得益於在標準函式庫的 Gradle 元資料中包含了新資訊。這使得 Gradle 能夠自動為其他原始碼集解析正確的標準函式庫建置產物。

### 預設支援第三方 cinterop 程式庫 {id="default-support-for-third-party-cinterop-libraries"}

Kotlin 1.9.20 在套用了 [Kotlin CocoaPods Gradle](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) 外掛程式的專案中，為所有 cinterop 相依性新增了預設支援（而非透過選擇加入支援）。

這意味著你現在可以共用更多原生程式碼，而不受特定平台相依性的限制。例如，你可以將[對 Pod 程式庫的相依性](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-libraries.html)新增到 `iosMain` 共用原始碼集。

先前，這僅適用於 Kotlin/Native 發行版隨附的[特定平台程式庫](native-platform-libs.md)（如 Foundation、UIKit 和 POSIX）。現在所有第三方 Pod 程式庫預設都可以在共用原始碼集中使用。你不再需要指定單獨的 Gradle 屬性來支援它們。

### Compose Multiplatform 專案支援 Kotlin/Native 編譯快取 {id="support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects"}

此版本解決了 Compose Multiplatform 編譯器外掛程式的相容性問題，該問題主要影響 iOS 的 Compose Multiplatform 專案。

為了解決這個問題，你過去必須透過使用 `kotlin.native.cacheKind=none` Gradle 屬性來停用快取。但是，這種因應措施帶來了效能代價：由於快取無法在 Kotlin/Native 編譯器中運作，因此編譯時間變慢了。

現在該問題已修復，你可以從 `gradle.properties` 檔案中移除 `kotlin.native.cacheKind=none`，並在你的 Compose Multiplatform 專案中享受提升後的編譯速度。

有關改善編譯時間的更多技巧，請參閱 [Kotlin/Native 文件](native-improving-compilation-time.md)。

### 相容性指引 {id="compatibility-guidelines"}

在設定專案時，請檢查 Kotlin Multiplatform Gradle 外掛程式與可用 Gradle、Xcode 和 Android Gradle 外掛程式 (AGP) 版本的相容性：

| Kotlin Multiplatform Gradle 外掛程式 | Gradle | Android Gradle 外掛程式 | Xcode |
|---------------------------|------|----|----|
| 1.9.20        | 7.5 及更新版本 | 7.4.2–8.2 | 15.0。請參閱下方詳細資訊 |

自此版本起，推薦的 Xcode 版本為 15.0。隨 Xcode 15.0 提供的程式庫已獲得完整支援，你可以在 Kotlin 程式碼中的任何位置存取它們。

然而，Xcode 14.3 在大多數情況下仍應可正常運作。請記住，如果你在本機電腦上使用 14.3 版本，隨 Xcode 15 提供的程式庫將可見但無法存取。

## Kotlin/Wasm {id="kotlin-wasm"}

在 1.9.20 中，Kotlin Wasm 達到了 [Alpha 層級](components-stability.md)的穩定度。

* [與 Wasm GC 第 4 階段及最終 opcode 相容](#compatibility-with-wasm-gc-phase-4-and-final-opcodes)
* [新增 `wasm-wasi` 目標，並將 `wasm` 目標重新命名為 `wasm-js`](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [標準函式庫支援 WASI API](#support-for-the-wasi-api-in-the-standard-library)
* [Kotlin/Wasm API 改進](#kotlin-wasm-api-improvements)

> Kotlin Wasm 處於 [Alpha 階段](components-stability.md)。
> 它隨時可能發生變更。請僅用於評估目的。
>
> 我們非常感謝你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="note"}

### 與 Wasm GC 第 4 階段及最終 opcode 相容 {id="compatibility-with-wasm-gc-phase-4-and-final-opcodes"}

Wasm GC 進入了最後階段，這需要更新 opcode（在二進位表示法中使用的常數數字）。
Kotlin 1.9.20 支援最新的 opcode，因此我們強烈建議你將 Wasm 專案更新到最新版本的 Kotlin。
我們還建議在 Wasm 環境中使用最新版本的瀏覽器：
* Chrome 和基於 Chromium 的瀏覽器請使用版本 119 或更新版本。
* Firefox 請使用版本 119 或更新版本。請注意，在 Firefox 119 中，你需要[手動開啟 Wasm GC](wasm-faq.md)。

### 新增 wasm-wasi 目標，並將 wasm 目標重新命名為 wasm-js {id="new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js"}

在此版本中，我們為 Kotlin/Wasm 引入了一個新目標：`wasm-wasi`。我們還將 `wasm` 目標重新命名為 `wasm-js`。
在 Gradle DSL 中，這些目標分別以 `wasmWasi {}` 和 `wasmJs {}` 的形式提供。

若要在專案中使用這些目標，請更新 `build.gradle.kts` 檔案：

```kotlin
kotlin {
    wasmWasi {
        // ...
    }
    wasmJs {
        // ...
    }
}
```

先前引入的 `wasm {}` 區塊已被棄用，改用 `wasmJs {}`。

若要遷移現有的 Kotlin/Wasm 專案，請執行以下操作：
* 在 `build.gradle.kts` 檔案中，將 `wasm {}` 區塊重新命名為 `wasmJs {}`。
* 在專案結構中，將 `wasmMain` 目錄重新命名為 `wasmJsMain`。

### 標準函式庫支援 WASI API {id="support-for-the-wasi-api-in-the-standard-library"}

在此版本中，我們加入了對 [WASI](https://github.com/WebAssembly/WASI)（Wasm 平台的系統介面）的支援。
WASI 支援透過提供用於存取系統資源的標準化 API 集合，使你更容易在瀏覽器之外使用 Kotlin/Wasm（例如在伺服器端應用程式中）。此外，WASI 還提供了基於能力的安全性——存取外部資源時的另一層安全防護。

若要執行 Kotlin/Wasm 應用程式，你需要支援 Wasm 垃圾收集 (GC) 的虛擬機，例如 Node.js 或 Deno。
Wasmtime、WasmEdge 等仍致力於實現對 Wasm GC 的完整支援。

若要匯入 WASI 函式，請使用 `@WasmImport` 註解：

```kotlin
import kotlin.wasm.WasmImport

@WasmImport("wasi_snapshot_preview1", "clock_time_get")
private external fun wasiRawClockTimeGet(clockId: Int, precision: Long, resultPtr: Int): Int
```

[你可以在我們的 GitHub 存儲庫中找到完整範例](https://github.com/Kotlin/kotlin-wasm-examples/tree/main/wasi-example)。

> 以 `wasmWasi` 為目標時，無法使用[與 JavaScript 的互通性](wasm-js-interop.md)。
>
{style="note"}

### Kotlin/Wasm API 改進 {id="kotlin-wasm-api-improvements"}

此版本對 Kotlin/Wasm API 帶來了多項使用體驗改進。
例如，DOM 事件監聽器不再強制要求傳回值：

<table>
   <tr>
       <td>1.9.20 之前</td>
       <td>在 1.9.20 中</td>
   </tr>
   <tr>
<td>

```kotlin
fun main() {
    window.onload = {
        document.body?.sayHello()
        null
    }
}
```

</td>
<td>

```kotlin
fun main() {
    window.onload = { document.body?.sayHello() }
}
```

</td>
</tr>
</table>

## Gradle {id="gradle"}

Kotlin 1.9.20 與 Gradle 6.8.3 到 8.1 完全相容。你也可以使用直到最新 Gradle 發行版的版本，但若如此做，請記住你可能會遇到棄用警告，或者某些新的 Gradle 功能可能無法正常運作。

此版本帶來了以下變更：
* [支援 test fixtures 存取 internal 宣告](#support-for-test-fixtures-to-access-internal-declarations)
* [用於設定 Konan 目錄路徑的新屬性](#new-property-to-configure-paths-to-konan-directories)
* [Kotlin/Native 任務的新建置報告指標](#new-build-report-metrics-for-kotlin-native-tasks)

### 支援 test fixtures 存取 internal 宣告 {id="support-for-test-fixtures-to-access-internal-declarations"}

在 Kotlin 1.9.20 中，如果你使用 Gradle 的 `java-test-fixtures` 外掛程式，你的 [test fixtures](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures) 現在可以存取主要原始碼集類別中的 `internal` 宣告。此外，任何測試原始碼也可以看到 test fixtures 類別中的任何 `internal` 宣告。

### 用於設定 Konan 目錄路徑的新屬性 {id="new-property-to-configure-paths-to-konan-directories"}

在 Kotlin 1.9.20 中，提供了 `konan.data.dir` Gradle 屬性來自訂你的 `~/.konan` 目錄路徑，這樣你就不必透過環境變數 `KONAN_DATA_DIR` 來進行設定。

或者，你也可以使用 `-Xkonan-data-dir` 編譯器選項，透過 `cinterop` 和 `konanc` 工具自訂指向 `~/.konan` 目錄的路徑。

### Kotlin/Native 任務的新建置報告指標 {id="new-build-report-metrics-for-kotlin-native-tasks"}

在 Kotlin 1.9.20 中，Gradle 建置報告現在包含 Kotlin/Native 任務的指標。以下是包含這些指標的建置報告範例：

```none
Total time for Kotlin tasks: 20.81 s (93.1 % of all tasks time)
Time   |% of Kotlin time|Task                            
15.24 s|73.2 %          |:compileCommonMainKotlinMetadata
5.57 s |26.8 %          |:compileNativeMainKotlinMetadata

Task ':compileCommonMainKotlinMetadata' finished in 15.24 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 15.24 s
  Spent time before task action: 0.16 s
  Task action before worker execution: 0.21 s
  Run native in process: 2.70 s
    Run entry point: 2.64 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:17

Task ':compileNativeMainKotlinMetadata' finished in 5.57 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 5.57 s
  Spent time before task action: 0.04 s
  Task action before worker execution: 0.02 s
  Run native in process: 1.48 s
    Run entry point: 1.47 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:32
```

此外，`kotlin.experimental.tryK2` 建置報告現在包含所有已編譯的 Kotlin/Native 任務，並列出所使用的語言版本：

```none
##### 'kotlin.experimental.tryK2' results #####
:lib:compileCommonMainKotlinMetadata: 2.0 language version
:lib:compileKotlinJvm: 2.0 language version
:lib:compileKotlinIosArm64: 2.0 language version
:lib:compileKotlinIosSimulatorArm64: 2.0 language version
:lib:compileKotlinLinuxX64: 2.0 language version
:lib:compileTestKotlinJvm: 2.0 language version
:lib:compileTestKotlinIosSimulatorArm64: 2.0 language version
:lib:compileTestKotlinLinuxX64: 2.0 language version
##### 100% (8/8) tasks have been compiled with Kotlin 2.0 #####
```

> 如果你使用 Gradle 8.0，建置報告可能會遇到一些問題，特別是在啟用 Gradle 設定快取時。這是一個已知問題，已在 Gradle 8.1 及更新版本中修復。
>
{style="note"}

## 標準函式庫 {id="standard-library"}

在 Kotlin 1.9.20 中，[Kotlin/Native 標準函式庫達到了穩定階段 (Stable)](#the-kotlin-native-standard-library-becomes-stable)，並且有一些新功能：
* [替換 Enum 類別 values 泛型函式](#replacement-of-the-enum-class-values-generic-function)
* [提升 Kotlin/JS 中 HashMap 操作的效能](#improved-performance-of-hashmap-operations-in-kotlin-js)

### 替換 Enum 類別 values 泛型函式 {id="replacement-of-the-enum-class-values-generic-function"}

> 此功能處於[實驗階段](components-stability.md#stability-levels-explained)。它可能隨時被取消或變更。
> 需要明確選擇加入（請參閱下方詳細資訊）。請僅用於評估目的。我們非常感謝你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

在 Kotlin 1.9.0 中，enum 類別的 `entries` 屬性達到了穩定階段 (Stable)。`entries` 屬性是合成 `values()` 函式的現代且高效能的替代品。作為 Kotlin 1.9.20 的一部分，提供了泛型 `enumValues<T>()` 函式的替代項：`enumEntries<T>()`。

> `enumValues<T>()` 函式仍然受支援，但我們建議你改用 `enumEntries<T>()` 函式，因為它對效能的影響較小。每次呼叫 `enumValues<T>()` 時都會建立一個新陣列，而每次呼叫 `enumEntries<T>()` 時都會傳回相同的清單，這要高效得多。
>
{style="tip"}

例如：

```kotlin
enum class RGB { RED, GREEN, BLUE }

@OptIn(ExperimentalStdlibApi::class)
inline fun <reified T : Enum<T>> printAllValues() {
    print(enumEntries<T>().joinToString { it.name })
}

printAllValues<RGB>()
// RED, GREEN, BLUE
```

#### 如何啟用 enumEntries 函式 {id="how-to-enable-the-enumentries-function"}

若要嘗試此功能，請使用 `@OptIn(ExperimentalStdlibApi)` 進行選擇加入，並使用 1.9 或更新版本的語言版本。如果你使用最新版本的 Kotlin Gradle 外掛程式，則無需指定語言版本即可測試該功能。

### Kotlin/Native 標準函式庫達到穩定階段 (Stable) {id="the-kotlin-native-standard-library-becomes-stable"}

在 Kotlin 1.9.0 中，我們[說明了](whatsnew19.md#the-kotlin-native-standard-library-s-journey-towards-stabilization)為推動 Kotlin/Native 標準函式庫邁向穩定目標所採取的行動。在 Kotlin 1.9.20 中，我們終於完成了這項工作，讓 Kotlin/Native 標準函式庫達到穩定階段 (Stable)。以下是此版本的一些重點：

* [`Vector128`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/-vector128/) 類別已從 `kotlin.native` 套件移動至 `kotlinx.cinterop` 套件。
* 作為 Kotlin 1.9.0 一部分引入的 `ExperimentalNativeApi` 和 `NativeRuntimeApi` 註解，其選擇加入需求層級已從 `WARNING` 提高到 `ERROR`。
* Kotlin/Native 集合現在可以偵測並行修改，例如在 [`ArrayList`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-array-list/) 和 [`HashMap`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-hash-map/) 集合中。
* 來自 `Throwable` 類別的 [`printStackTrace()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-throwable/print-stack-trace.html) 函式現在會輸出至 `STDERR` 而非 `STDOUT`。
  > `printStackTrace()` 的輸出格式並非穩定版本，隨時可能發生變更。
  >
  {style="warning"}

#### Atomics API 的改進 {id="improvements-to-the-atomics-api"}

在 Kotlin 1.9.0 中，我們提到當 Kotlin/Native 標準函式庫達到穩定階段時，Atomics API 也將準備好進入穩定階段。Kotlin 1.9.20 包含以下額外變更：

* 引入了實驗性的 `AtomicIntArray`、`AtomicLongArray` 和 `AtomicArray<T>` 類別。這些新類別專門設計為與 Java 的 atomic 陣列保持一致，以便將來可以將它們包含在共用標準函式庫中。
  > `AtomicIntArray`、`AtomicLongArray` 和 `AtomicArray<T>` 類別處於[實驗階段](components-stability.md#stability-levels-explained)。它們可能隨時被取消或變更。若要嘗試它們，請使用 `@OptIn(ExperimentalStdlibApi)` 選擇加入。請僅用於評估目的。我們非常感謝你在 [YouTrack](https://kotl.in/issue) 上提供回饋。
  >
  {style="warning"}
* 在 `kotlin.native.concurrent` 套件中，在 Kotlin 1.9.0 中棄用層級為 `WARNING` 的 Atomics API，其棄用層級已提高至 `ERROR`。
* 在 `kotlin.concurrent` 套件中，[`AtomicInt`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-int/index.html) 和 [`AtomicLong`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-long/index.html) 類別中棄用層級為 `ERROR` 的成員函式已被移除。
* `AtomicReference` 類別的所有[成員函式](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-reference/#functions)現在都使用 atomic intrinsic 函式。

有關 Kotlin 1.9.20 中所有變更的詳細資訊，請參閱我們的 [YouTrack 票證](https://youtrack.jetbrains.com/issue/KT-61028/Behavioural-changes-to-the-Native-stdlib-API)。

### 提升 Kotlin/JS 中 HashMap 操作的效能 {id="improved-performance-of-hashmap-operations-in-kotlin-js"}

Kotlin 1.9.20 提高了 `HashMap` 操作的效能，並減少了它們在 Kotlin/JS 中的記憶體佔用。在內部，Kotlin/JS 已將其內部實作改為開放定址法 (open addressing)。這意味著在執行以下操作時，你應該會看到效能改善：
* 將新元素插入 `HashMap`。
* 在 `HashMap` 中搜尋現有元素。
* 遍歷 `HashMap` 中的鍵或值。

## 文件更新 {id="documentation-updates"}

Kotlin 文件進行了一些值得注意的變更：
* [JVM Metadata](https://kotlinlang.org/api/kotlinx-metadata-jvm/) API 參考 – 探索如何使用 Kotlin/JVM 解析元資料。
* [時間測量指南](time-measurement.md) – 了解如何在 Kotlin 中計算與測量時間。
* [Kotlin 導覽](kotlin-tour-welcome.md)中改進的 Collections 章節 – 透過結合技術理論與實務練習的章節學習 Kotlin 程式設計語言的基礎知識。
* [絕對不可為空的型別 (Definitely non-nullable types)](generics.md#definitely-non-nullable-types) – 了解絕對不可為空的泛型型別。
* 改進的[陣列頁面](arrays.md) – 了解陣列以及何時使用它們。
* [Kotlin Multiplatform 中的 expected 和 actual 宣告](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) – 了解 Kotlin Multiplatform 中 expected 和 actual 宣告的機制。

## 安裝 Kotlin 1.9.20 {id="install-kotlin-1-9-20"}

### 檢查 IDE 版本 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2023.1.x 和 2023.2.x 會自動建議將 Kotlin 外掛程式更新至 1.9.20 版本。IntelliJ IDEA 2023.3 將內建 Kotlin 1.9.20 外掛程式。

Android Studio Hedgehog (231) 和 Iguana (232) 將在即將發布的版本中支援 Kotlin 1.9.20。

新的命令列編譯器可在 [GitHub 發布頁面](https://github.com/JetBrains/kotlin/releases/tag/v1.9.20)下載。

### 設定 Gradle 設定 {id="configure-gradle-settings"}

若要下載 Kotlin 建置產物和相依性，請更新你的 `settings.gradle(.kts)` 檔案以使用 Maven Central 存儲庫：

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```
{validate="false"}

如果未指定存儲庫，Gradle 將使用已停止維護的 JCenter 存儲庫，這可能會導致 Kotlin 建置產物出現問題。