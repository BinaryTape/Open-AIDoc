[//]: # (title: Kotlin 1.9.0 新功能)

<web-summary>閱讀 Kotlin 1.9.0 版本說明，涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及對 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發佈日期：2023 年 7 月 6 日](releases.md#release-history)_

Kotlin 1.9.0 版本已正式發佈，適用於 JVM 的 K2 編譯器現已進入 **Beta** 階段。此外，以下是一些主要亮點：

* [全新的 Kotlin K2 編譯器更新](#new-kotlin-k2-compiler-updates)
* [enum 類別 values 函式的穩定替代方案](#stable-replacement-of-the-enum-class-values-function)
* [適用於開放式範圍的穩定 `..<` 運算子](#stable-operator-for-open-ended-ranges)
* [透過名稱取得正規表示式捕獲群組的全新通用函式](#new-common-function-to-get-regex-capture-group-by-name)
* [用於建立父目錄的全新路徑公用程式](#new-path-utility-to-create-parent-directories)
* [Kotlin Multiplatform 中 Gradle 配置快取的預覽](#preview-of-the-gradle-configuration-cache)
* [Kotlin Multiplatform 中 Android 目標支援的變更](#changes-to-android-target-support)
* [Kotlin/Native 中自訂記憶體分配器的預覽](#preview-of-custom-memory-allocator)
* [Kotlin/Native 中的程式庫連結](#library-linkage-in-kotlin-native)
* [Kotlin/Wasm 中與大小相關的最佳化](#size-related-optimizations)

你也可以在此影片中觀看這些更新的簡要概述：

<video src="https://www.youtube.com/v/fvwTZc-dxsM" title="What's new in Kotlin 1.9.0"/>

> 有關 Kotlin 發佈週期的資訊，請參閱 [Kotlin 發佈流程](releases.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 1.9.0 的 Kotlin 外掛程式適用於：

| IDE | 支援的版本 |
|--|--|
| IntelliJ IDEA | 2022.3.x, 2023.1.x |
| Android Studio | Giraffe (223), Hedgehog (231)* |

*Kotlin 1.9.0 外掛程式將包含在即將發佈的 Android Studio Giraffe (223) 和 Hedgehog (231) 中。

Kotlin 1.9.0 外掛程式將包含在即將發佈的 IntelliJ IDEA 2023.2 中。

> 若要下載 Kotlin 構件與相依性，請[設定您的 Gradle 設定](#configure-gradle-settings)以使用 Maven Central 存儲庫。
>
{style="warning"}

## 全新的 Kotlin K2 編譯器更新 {id="new-kotlin-k2-compiler-updates"}

JetBrains 的 Kotlin 團隊持續致力於使 K2 編譯器更加穩定，1.9.0 版本帶來了進一步的進展。
適用於 JVM 的 K2 編譯器現已進入 **Beta** 階段。

現在也提供了對 Kotlin/Native 和多平台專案的基本支援。

### kapt 編譯器外掛程式與 K2 編譯器的相容性 {id="compatibility-of-the-kapt-compiler-plugin-with-the-k2-compiler"}

你可以在專案中將 [kapt 外掛程式](kapt.md)與 K2 編譯器一起使用，但有一些限制。
儘管將 `languageVersion` 設定為 `2.0`，kapt 編譯器外掛程式仍會使用舊編譯器。

如果你在 `languageVersion` 設定為 `2.0` 的專案中執行 kapt 編譯器外掛程式，kapt 將自動切換至 `1.9` 並停用特定的版本相容性檢查。此行為等同於包含以下指令引數：
* `-Xskip-metadata-version-check`
* `-Xskip-prerelease-check`
* `-Xallow-unstable-dependencies`

這些檢查僅針對 kapt 任務停用。所有其他編譯任務將繼續使用新的 K2 編譯器。

如果在將 kapt 與 K2 編譯器搭配使用時遇到任何問題，請回報至我們的[問題追蹤器](http://kotl.in/issue)。

### 在你的專案中試用 K2 編譯器 {id="try-the-k2-compiler-in-your-project"}

從 1.9.0 開始直到 Kotlin 2.0 發佈為止，你可以透過在 `gradle.properties` 檔案中新增 `kotlin.experimental.tryK2=true` Gradle 屬性來輕鬆測試 K2 編譯器。你也可以執行以下指令：

```shell
./gradlew assemble -Pkotlin.experimental.tryK2=true
```

此 Gradle 屬性會自動將語言版本設定為 2.0，並在建置報告中更新使用 K2 編譯器編譯的 Kotlin 任務數量（相較於目前編譯器）：

```none
##### 'kotlin.experimental.tryK2' results (Kotlin/Native not checked) #####
:lib:compileKotlin: 2.0 language version
:app:compileKotlin: 2.0 language version
##### 100% (2/2) tasks have been compiled with Kotlin 2.0 #####
```

### Gradle 建置報告 {id="gradle-build-reports"}

[Gradle 建置報告](gradle-compilation-and-caches.md#build-reports)現在會顯示是使用目前編譯器還是 K2 編譯器來編譯程式碼。在 Kotlin 1.9.0 中，你可以在 [Gradle 建置掃描 (build scans)](https://scans.gradle.com/) 中看到此資訊：

![Gradle build scan - K1](gradle-build-scan-k1.png){width=700}

![Gradle build scan - K2](gradle-build-scan-k2.png){width=700}

你也可以直接在建置報告中找到專案所使用的 Kotlin 版本：

```none
Task info:
  Kotlin language version: 1.9
```

> 如果你使用 Gradle 8.0，在建置報告方面可能會遇到一些問題，尤其是在啟用 Gradle 配置快取時。這是一個已知問題，已在 Gradle 8.1 及更新版本中修復。
>
{style="note"}

### 目前 K2 編譯器的限制 {id="current-k2-compiler-limitations"}

在 Gradle 專案中啟用 K2 會帶來某些限制，在以下情況下可能會影響使用低於 8.3 版 Gradle 的專案：

* 編譯來自 `buildSrc` 的原始碼。
* 在包含的組建 (included builds) 中編譯 Gradle 外掛程式。
* 編譯其他 Gradle 外掛程式（如果它們用於 Gradle 版本低於 8.3 的專案中）。
* 建置 Gradle 外掛程式相依性。

如果你遇到上述任何問題，可以採取以下步驟來解決：

* 為 `buildSrc`、任何 Gradle 外掛程式及其相依性設定語言版本：

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
        apiVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
    }
}
```

* 當專案可用的 Gradle 8.3 版本發佈時，將專案中的 Gradle 版本更新至 8.3。

### 留下你對新 K2 編譯器的回饋 {id="leave-your-feedback-on-the-new-k2-compiler"}

我們非常感謝你的任何回饋！

* 在 Kotlin 的 Slack 上直接向 K2 開發者提供回饋 – [獲取邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)並加入 [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) 頻道。
* 在[我們的問題追蹤器](https://kotl.in/issue)上回報你使用新 K2 編譯器時遇到的任何問題。
* [啟用 **傳送使用情況統計資料** 選項](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，允許 JetBrains 收集有關 K2 使用情況的匿名資料。

## 語言 {id="language"}

在 Kotlin 1.9.0 中，我們正在穩定先前引入的一些新語言特性：
* [enum 類別 values 函式的替代方案](#stable-replacement-of-the-enum-class-values-function)
* [與資料類別對稱的資料物件](#stable-data-objects-for-symmetry-with-data-classes)
* [支援內嵌值類別中帶有主體的次建構函式](#support-for-secondary-constructors-with-bodies-in-inline-value-classes)

### enum 類別 values 函式的穩定替代方案 {id="stable-replacement-of-the-enum-class-values-function"}

在 1.8.20 中，enum 類別的 `entries` 屬性作為實驗性功能引入。`entries` 屬性是合成 `values()` 函式現代且高效能的替代方案。在 1.9.0 中，`entries` 屬性已穩定。

> 仍然支援 `values()` 函式，但我們建議你改用 `entries` 屬性。
>
{style="tip"}

```kotlin
enum class Color(val colorName: String, val rgb: String) {
    RED("Red", "#FF0000"),
    ORANGE("Orange", "#FF7F00"),
    YELLOW("Yellow", "#FFFF00")
}

fun findByRgb(rgb: String): Color? = Color.entries.find { it.rgb == rgb }
```
{validate="false"}

有關 enum 類別 `entries` 屬性的更多資訊，請參閱 [Kotlin 1.8.20 新功能](whatsnew1820.md#a-modern-and-performant-replacement-of-the-enum-class-values-function)。

### 為了與資料類別對稱的穩定資料物件 {id="stable-data-objects-for-symmetry-with-data-classes"}

在 [Kotlin 1.8.20](whatsnew1820.md#preview-of-data-objects-for-symmetry-with-data-classes) 中引入的資料物件 (data object) 宣告現已穩定。這包括為與資料類別對稱而新增的函式：`toString()`、`equals()` 和 `hashCode()`。

此功能在 `sealed` 階層結構（例如 `sealed class` 或 `sealed interface` 階層結構）中特別有用，因為 `data object` 宣告可以方便地與 `data class` 宣告並存使用。在此範例中，將 `EndOfFile` 宣告為 `data object` 而不是普通 `object`，意味著它會自動具有 `toString()` 函式，而無需手動覆寫它。這保持了與隨附資料類別定義的對稱性。

```kotlin
sealed interface ReadResult
data class Number(val number: Int) : ReadResult
data class Text(val text: String) : ReadResult
data object EndOfFile : ReadResult

fun main() {
    println(Number(7)) // Number(number=7)
    println(EndOfFile) // EndOfFile
}
```
{validate="false"}

欲了解更多資訊，請參閱 [Kotlin 1.8.20 新功能](whatsnew1820.md#preview-of-data-objects-for-symmetry-with-data-classes)。

### 支援內嵌值類別中帶有主體的次建構函式 {id="support-for-secondary-constructors-with-bodies-in-inline-value-classes"}

從 Kotlin 1.9.0 開始，在[內嵌值類別](inline-classes.md)中使用帶有主體的次建構函式已預設可用：

```kotlin
@JvmInline
value class Person(private val fullName: String) {
    // 自 Kotlin 1.4.30 起允許：
    init {
        check(fullName.isNotBlank()) {
            "Full name shouldn't be empty"
        }
    }
    // 自 Kotlin 1.9.0 起預設允許：
    constructor(name: String, lastName: String) : this("$name $lastName") {
        check(lastName.isNotBlank()) {
            "Last name shouldn't be empty"
        }
    }
}
```
{validate="false"}

以前，Kotlin 只允許在內嵌類別中使用公開的主建構函式。因此，無法封裝底層值，也無法建立代表某些受限值的內嵌類別。

隨著 Kotlin 的發展，這些問題得到了修復。Kotlin 1.4.30 解除了對 `init` 區塊的限制，隨後 Kotlin 1.8.20 預覽了帶有主體的次建構函式。它們現在預設可用。若要深入了解 Kotlin 內嵌類別的發展，請參閱[此 KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-classes.md)。

## Kotlin/JVM {id="kotlin-jvm"}

從 1.9.0 版開始，編譯器可以產生對應於 JVM 20 位元組碼版本的類別。此外，持續推進 `JvmDefault` 註解和舊版 `-Xjvm-default` 模式的棄用。

### 棄用 JvmDefault 註解與舊版 -Xjvm-default 模式 {id="deprecation-of-jvmdefault-annotation-and-legacy-xjvm-default-modes"}

從 Kotlin 1.5 開始，`JvmDefault` 註解的使用已被棄用，改用較新的 `-Xjvm-default` 模式：`all` 和 `all-compatibility`。隨著 Kotlin 1.4 中引入 `JvmDefaultWithoutCompatibility` 以及 Kotlin 1.6 中引入 `JvmDefaultWithCompatibility`，這些模式為 `DefaultImpls` 類別的產生提供了全面的控制，確保與舊版 Kotlin 程式碼的無縫相容性。

因此，在 Kotlin 1.9.0 中，`JvmDefault` 註解不再具有任何意義，並已被標記為已棄用，會導致錯誤。它最終將從 Kotlin 中移除。

## Kotlin/Native {id="kotlin-native"}

除了其他改進之外，此版本還為 [Kotlin/Native 記憶體管理器](native-memory-manager.md)帶來了進一步的改進，應能提升其穩健性與效能：

* [自訂記憶體分配器預覽](#preview-of-custom-memory-allocator)
* [主執行緒上的 Objective-C 或 Swift 物件釋放掛鉤](#objective-c-or-swift-object-deallocation-hook-on-the-main-thread)
* [在 Kotlin/Native 中存取常數值時無需初始化物件](#no-object-initialization-when-accessing-constant-values-in-kotlin-native)
* [能夠為 iOS 模擬器測試設定獨立模式](#ability-to-configure-standalone-mode-for-ios-simulator-tests-in-kotlin-native)
* [Kotlin/Native 中的程式庫連結](#library-linkage-in-kotlin-native)

### 自訂記憶體分配器預覽 {id="preview-of-custom-memory-allocator"}

Kotlin 1.9.0 引入了自訂記憶體分配器的預覽。其分配系統改善了 [Kotlin/Native 記憶體管理器](native-memory-manager.md)的執行時期效能。

Kotlin/Native 目前的物件分配系統使用的是通用分配器，缺乏用於高效垃圾收集的功能。為了進行補償，它會在垃圾收集器 (GC) 將所有已分配物件合併為單一清單（可在清除階段進行迭代）之前，維護這些物件的執行緒區域連結串列。這種方法會帶來一些效能缺點：

* 清除順序缺乏記憶體局部性，通常會導致分散的記憶體存取模式，進而引發潛在的效能問題。
* 連結串列需要為每個物件佔用額外的記憶體，從而增加了記憶體使用量，尤其是在處理許多小型物件時。
* 已分配物件的單一清單使得平行化清除變得具有挑戰性，當 mutator 執行緒分配物件的速度快於 GC 執行緒收集物件的速度時，可能會導致記憶體使用問題。

為了解決這些問題，Kotlin 1.9.0 引入了自訂分配器的預覽。它將系統記憶體劃分為頁面，允許按連續順序獨立清除。每次分配都成為頁面內的一個記憶體區塊，並且頁面會追蹤區塊大小。不同的頁面類型針對各種分配大小進行了最佳化。記憶體區塊的連續排列確保了對所有已分配區塊的高效迭代。

當執行緒分配記憶體時，它會根據分配大小搜尋合適的頁面。執行緒會針對不同的大小類別維護一組頁面。通常，給定大小的目前頁面可以容納該分配。如果不能，執行緒會從共享的分配空間請求另一個頁面。此頁面可能已經可用、需要清除，或者應該先建立。

新的分配器允許同時擁有處於多個獨立的分配空間，這將使 Kotlin 團隊能夠嘗試不同的頁面配置，以進一步提升效能。

有關新分配器設計的更多資訊，請參閱此 [README](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)。

#### 如何啟用 {id="how-to-enable"}

新增 `-Xallocator=custom` 編譯器選項：

```kotlin
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                freeCompilerArgs.add("-Xallocator=custom")
            }
        }
    }
}
```
{validate="false"}

#### 提供回饋 {id="leave-feedback"}

我們歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-55364/Implement-custom-allocator-for-Kotlin-Native) 中提供回饋，以改進自訂分配器。

### 主執行緒上的 Objective-C 或 Swift 物件釋放掛鉤 {id="objective-c-or-swift-object-deallocation-hook-on-the-main-thread"}

從 Kotlin 1.9.0 開始，如果 Objective-C 或 Swift 物件是在主執行緒上傳遞給 Kotlin 的，則會在主執行緒上呼叫該物件的釋放掛鉤。[Kotlin/Native 記憶體管理器](native-memory-manager.md)先前處理 Objective-C 物件參照的方式可能會導致記憶體洩漏。我們相信新的行為應該會提高記憶體管理器的穩健性。

考慮一個在 Kotlin 程式碼中被參照的 Objective-C 物件，例如作為引數傳遞、由函式回傳或從集合中擷取。在這種情況下，Kotlin 會建立自己的物件來保存對 Objective-C 物件的參照。當 Kotlin 物件被釋放時，Kotlin/Native 執行階段會呼叫 `objc_release` 函式來釋放該 Objective-C 參照。

以前，Kotlin/Native 記憶體管理器是在特殊的 GC 執行緒上執行 `objc_release`。如果是最後一個物件參照，該物件就會被釋放。當 Objective-C 物件具有自訂釋放掛鉤時（例如 Objective-C 中的 `dealloc` 方法或 Swift 中的 `deinit` 區塊），並且這些掛鉤預期在特定執行緒上被呼叫時，可能會出現問題。

由於主執行緒上物件的掛鉤通常預期在該處被呼叫，因此 Kotlin/Native 執行階段現在也會在主執行緒上呼叫 `objc_release`。這應該涵蓋了 Objective-C 物件在主執行緒上傳遞給 Kotlin 並在該處建立 Kotlin 對等物件的情況。這僅在主分派佇列 (main dispatch queue) 處於處理狀態時有效，這對於常規 UI 應用程式來說是常見情況。當它不是主佇列或物件是在非主執行緒上傳遞給 Kotlin 時，`objc_release` 會像以前一樣在特殊的 GC 執行緒上被呼叫。

#### 如何選擇退出 {id="how-to-opt-out"}

如果你遇到問題，可以在 `gradle.properties` 檔案中使用以下選項停用此行為：

```none
kotlin.native.binary.objcDisposeOnMain=false
```

如有遇到此類情況，請隨時回報至[我們的問題追蹤器](https://kotl.in/issue)。

### 在 Kotlin/Native 中存取常數值時無需初始化物件 {id="no-object-initialization-when-accessing-constant-values-in-kotlin-native"}

從 Kotlin 1.9.0 開始，Kotlin/Native 後端在存取 `const val` 欄位時不會初始化物件：

```kotlin
object MyObject {
    init {
        println("side effect!")
    }

    const val y = 1
}

fun main() {
    println(MyObject.y) // 最初不進行初始化
    val x = MyObject    // 發生初始化
    println(x.y)
}
```
{validate="false"}

該行為現在已與 Kotlin/JVM 統一，後者的實作與 Java 一致，在此情況下永遠不會初始化物件。得益於此變更，你也可以期待 Kotlin/Native 專案效能有所提升。

### 能夠為 iOS 模擬器測試設定獨立模式 {id="ability-to-configure-standalone-mode-for-ios-simulator-tests-in-kotlin-native"}

預設情況下，為 Kotlin/Native 執行 iOS 模擬器測試時，會使用 `--standalone` 旗標以避免手動開機和關閉模擬器。在 1.9.0 中，你現在可以透過 `standalone` 屬性設定是否在 Gradle 任務中使用此旗標。預設情況下會使用 `--standalone` 旗標，因此獨立模式已啟用。

以下是在 `build.gradle.kts` 檔案中停用獨立模式的範例：

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.targets.native.tasks.KotlinNativeSimulatorTest>().configureEach {
    standalone.set(false)
}
```
{validate="false"}

> 如果停用獨立模式，則必須手動開機模擬器。若要從命令列介面開機模擬器，可以使用以下指令：
>
> ```shell
> /usr/bin/xcrun simctl boot <DeviceId>
>```
>
{style="warning"}

### Kotlin/Native 中的程式庫連結 {id="library-linkage-in-kotlin-native"}

從 Kotlin 1.9.0 開始，Kotlin/Native 編譯器處理 Kotlin 程式庫中的連結問題的方式與 Kotlin/JVM 相同。如果一個第三方 Kotlin 程式庫的作者在另一個第三方 Kotlin 程式庫所使用的實驗性 API 中進行了不相容的變更，你可能會遇到此類問題。

現在，如果第三方 Kotlin 程式庫之間出現連結問題，建置不會在編譯期間失敗。相反地，你只會在執行階段遇到這些錯誤，就像在 JVM 上一樣。

Kotlin/Native 編譯器每次偵測到程式庫連結問題時都會回報警告。你可以在編譯記錄中找到此類警告，例如：

```text
No function found for symbol 'org.samples/MyRemovedClass.doSomething|3657632771909858561[0]'

Can not get instance of singleton 'MyEnumClass.REMOVED_ENTRY': No enum entry found for symbol 'org.samples/MyEnumClass.REMOVED_ENTRY|null[0]'

Function 'getMyRemovedClass' can not be called: Function uses unlinked class symbol 'org.samples/MyRemovedClass|null[0]'
```

你可以進一步設定甚至在專案中停用此行為：

* 如果你不想在編譯記錄中看到這些警告，請使用 `-Xpartial-linkage-loglevel=INFO` 編譯器選項來隱藏它們。
* 也可以使用 `-Xpartial-linkage-loglevel=ERROR` 將回報的警告嚴重等級提升為編譯錯誤。在這種情況下，編譯會失敗，你將在編譯記錄中看到所有錯誤。使用此選項可以更仔細地檢查連結問題。
* 如果你在使用此功能時遇到非預期的問題，隨時可以使用 `-Xpartial-linkage=disable` 編譯器選項選擇退出。如有此類情況，請隨時回報至[我們的問題追蹤器](https://kotl.in/issue)。

```kotlin
// 透過 Gradle 建置檔案傳遞編譯器選項的範例。
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                // 隱藏連結警告：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=INFO")

                // 將連結警告提升為錯誤：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")

                // 完全停用該功能：
                freeCompilerArgs.add("-Xpartial-linkage=disable")
            }
        }
    }
}
```
{validate="false"}

### 用於 C 互通隱式整數轉換的編譯器選項 {id="compiler-option-for-c-interop-implicit-integer-conversions"}

我們為 C 互通引入了一個編譯器選項，允許你使用隱式整數轉換。經過深思熟慮後，我們引入了此編譯器選項以防止無意中使用，因為該功能仍有改進空間，而我們的目標是提供最高品質的 API。

在此程式碼範例中，隱式整數轉換允許 `options = 0`，即使 [`options`](https://developer.apple.com/documentation/foundation/nscalendar/options) 具有無正負號型別 `UInt` 且 `0` 是帶正負號的。

```kotlin
val today = NSDate()
val tomorrow = NSCalendar.currentCalendar.dateByAddingUnit(
    unit = NSCalendarUnitDay,
    value = 1,
    toDate = today,
    options = 0
)
```
{validate="false"}

若要在原生互通程式庫中使用隱式轉換，請使用 `-XXLanguage:+ImplicitSignedToUnsignedIntegerConversion` 編譯器選項。

你可以在 Gradle `build.gradle.kts` 檔案中進行此設定：
```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile>().configureEach {
    compilerOptions.freeCompilerArgs.addAll(
        "-XXLanguage:+ImplicitSignedToUnsignedIntegerConversion"
    )
}
```
{validate="false"}

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin Multiplatform 在 1.9.0 中獲得了一些值得注意的更新，旨在改善你的開發者體驗：

* [Android 目標支援的變更](#changes-to-android-target-support)
* [預設啟用新的 Android 原始碼集配置](#new-android-source-set-layout-enabled-by-default)
* [多平台專案中 Gradle 配置快取的預覽](#preview-of-the-gradle-configuration-cache)

### Android 目標支援的變更 {id="changes-to-android-target-support"}

我們持續致力於穩定 Kotlin Multiplatform。其中重要的一步是為 Android 目標提供第一級支援。我們很高興地宣布，未來 Google 的 Android 團隊將提供自己的 Gradle 外掛程式來支援 Kotlin Multiplatform 中的 Android。

為了給 Google 的這個新解決方案鋪路，我們在 1.9.0 中重新命名了目前 Kotlin DSL 中的 `android` 區塊。請將建置指令碼中出現的所有 `android` 區塊更改為 `androidTarget`。這是一項暫時性的變更，必須為 Google 即將推出的 DSL 讓出 `android` 名稱。

Google 外掛程式將成為在多平台專案中使用 Android 的首選方式。準備就緒後，我們將提供必要的遷移說明，以便你能像以前一樣使用簡短的 `android` 名稱。

### 預設啟用新的 Android 原始碼集配置 {id="new-android-source-set-layout-enabled-by-default"}

從 Kotlin 1.9.0 開始，新的 Android 原始碼集配置已成為預設設定。它取代了以前的目錄命名架構，該架構在多個方面容易引起混淆。新配置具有許多優點：

* 簡化的型別語意 – 新的 Android 原始碼配置提供了清晰一致的命名慣例，有助於區分不同類型的原始碼集。
* 改進的原始碼目錄配置 – 採用新配置後，`SourceDirectories` 排列變得更加連貫，使組織程式碼和尋找原始檔變得更容易。
* Gradle 配置的清晰命名架構 – 該架構現在在 `KotlinSourceSets` 和 `AndroidSourceSets` 中更加一致且可預測。

新配置需要 Android Gradle 外掛程式 7.0 或更高版本，並且在 Android Studio 2022.3 及更新版本中受支援。請參閱我們的[遷移指南](https://kotlinlang.org/docs/multiplatform/multiplatform-android-layout.html)，以在 `build.gradle(.kts)` 檔案中進行必要的變更。

### Gradle 配置快取預覽 {id="preview-of-the-gradle-configuration-cache"}

<p id="preview-of-gradle-configuration-cache">Kotlin 1.9.0 支援在多平台程式庫中使用 <a href="https://docs.gradle.org/current/userguide/configuration_cache.html">Gradle 配置快取</a>。如果你是程式庫作者，現在就可以從改進的建置效能中受益。</p>

Gradle 配置快取透過為後續建置重用配置階段的結果來加快建置流程。該功能自 Gradle 8.1 起已成為穩定版。若要啟用它，請按照 [Gradle 說明文件](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)中的指示進行操作。

> Kotlin Multiplatform 外掛程式仍不支援在 Xcode 整合任務或 [Kotlin CocoaPods Gradle 外掛程式](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html)中使用 Gradle 配置快取。我們預計在未來的 Kotlin 版本中新增此功能。
>
{style="note"}

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 團隊持續對新的 Kotlin/Wasm 目標進行實驗。此版本引入了幾項效能與[與大小相關的最佳化](#size-related-optimizations)，以及 [JavaScript 互通性的更新](#updates-in-javascript-interop)。

### 與大小相關的最佳化 {id="size-related-optimizations"}

Kotlin 1.9.0 為 WebAssembly (Wasm) 專案帶來了顯著的大小縮減。比較兩個「Hello World」專案，Kotlin 1.9.0 中 Wasm 的程式碼佔用空間比 Kotlin 1.8.20 小了 10 倍以上。

![Kotlin/Wasm size-related optimizations](wasm-1-9-0-size-improvements.png){width=700}

當使用 Kotlin 程式碼針對 Wasm 平台時，這些大小最佳化可實現更高效的資源利用並提高效能。

### JavaScript 互通性更新 {id="updates-in-javascript-interop"}

此 Kotlin 更新引入了 Kotlin/Wasm 的 Kotlin 與 JavaScript 互通性變更。由於 Kotlin/Wasm 是一項[實驗性](components-stability.md#stability-levels-explained)功能，其互通性受到某些限制。

#### 動態型別的限制 {id="restriction-of-dynamic-types"}

從 1.9.0 版開始，Kotlin 不再支援在 Kotlin/Wasm 中使用 `Dynamic` 型別。現在已棄用此型別，改用新的通用 `JsAny` 型別，以促進 JavaScript 互通性。

有關詳細資訊，請參閱 [Kotlin/Wasm 與 JavaScript 互通性](wasm-js-interop.md)說明文件。

#### 非外部型別的限制 {id="restriction-of-non-external-types"}

Kotlin/Wasm 支援在與 JavaScript 來回傳遞值時轉換特定的 Kotlin 靜態型別。這些支援的型別包括：

* 原生型別，例如帶正負號的數字、`Boolean` 和 `Char`。
* `String`。
* 函式型別。

其他型別在傳遞時未進行轉換，而是作為不透明參照傳遞，導致 JavaScript 和 Kotlin 子類型化之間出現不一致。

為了解決這個問題，Kotlin 將 JavaScript 互通限制在一組受良好支援的型別上。從 Kotlin 1.9.0 開始，Kotlin/Wasm JavaScript 互通僅支援外部型別、原生型別、字串和函式型別。此外，還引入了一個名為 `JsReference` 的獨立明確型別，用來表示可用於 JavaScript 互通的 Kotlin/Wasm 物件控制代碼。

有關詳細資訊，請參閱 [Kotlin/Wasm 與 JavaScript 互通性](wasm-js-interop.md)說明文件。

### Kotlin Playground 中的 Kotlin/Wasm {id="kotlin-wasm-in-kotlin-playground"}

Kotlin Playground 支援 Kotlin/Wasm 目標。
你可以撰寫、執行和分享針對 Kotlin/Wasm 的 Kotlin 程式碼。[快來試試看吧！](https://pl.kotl.in/HDFAvimga)

> 使用 Kotlin/Wasm 需要在瀏覽器中啟用實驗性功能。
>
> [進一步了解如何啟用這些功能](wasm-faq.md)。
>
{style="note"}

```kotlin
import kotlin.time.*
import kotlin.time.measureTime

fun main() {
    println("Hello from Kotlin/Wasm!")
    computeAck(3, 10)
}

tailrec fun ack(m: Int, n: Int): Int = when {
    m == 0 -> n + 1
    n == 0 -> ack(m - 1, 1)
    else -> ack(m - 1, ack(m, n - 1))
}

fun computeAck(m: Int, n: Int) {
    var res = 0
    val t = measureTime {
        res = ack(m, n)
    }
    println()
    println("ack($m, $n) = ${res}")
    println("duration: ${t.inWholeNanoseconds / 1e6} ms")
}
```
{kotlin-runnable="true" id="kotlin-whats-new-1-9-0-kotlin-wasm-playground"}

## Kotlin/JS {id="kotlin-js"}

此版本引入了 Kotlin/JS 的更新，包括移除舊的 Kotlin/JS 編譯器、棄用 Kotlin/JS Gradle 外掛程式以及對 ES2015 的實驗性支援：

* [移除舊的 Kotlin/JS 編譯器](#removal-of-the-old-kotlin-js-compiler)
* [棄用 Kotlin/JS Gradle 外掛程式](#deprecation-of-the-kotlin-js-gradle-plugin)
* [棄用外部 enum](#deprecation-of-external-enum)
* [對 ES2015 類別和模組的實驗性支援](#experimental-support-for-es2015-classes-and-modules)
* [更改了 JS 生產發行套件的預設目標路徑](#changed-default-destination-of-js-production-distribution)
* [從 stdlib-js 中擷取 org.w3c 宣告](#extract-org-w3c-declarations-from-stdlib-js)

> 從 1.9.0 版本開始，Kotlin/JS 也啟用了[部分程式庫連結](#library-linkage-in-kotlin-native)。
>
{style="note"}

### 移除舊的 Kotlin/JS 編譯器 {id="removal-of-the-old-kotlin-js-compiler"}

在 Kotlin 1.8.0 中，我們[宣布](whatsnew18.md#stable-js-ir-compiler-backend)基於 IR 的後端已變為[穩定版](components-stability.md)。從那時起，未指定編譯器將成為錯誤，而使用舊編譯器會導致警告。

在 Kotlin 1.9.0 中，使用舊後端會導致錯誤。請遷移至 IR 編譯器。

### 棄用 Kotlin/JS Gradle 外掛程式 {id="deprecation-of-the-kotlin-js-gradle-plugin"}

從 Kotlin 1.9.0 開始，`kotlin-js` Gradle 外掛程式已棄用。我們建議改用帶有 `js()` 目標的 `kotlin-multiplatform` Gradle 外掛程式。

Kotlin/JS Gradle 外掛程式的功能本質上與 `kotlin-multiplatform` 外掛程式重複，並且在底層共享相同的實作。這種重疊造成了混淆，並增加了 Kotlin 團隊的維護負擔。

請參閱我們的 [Kotlin Multiplatform 相容性指南](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migration-from-kotlin-js-gradle-plugin-to-kotlin-multiplatform-gradle-plugin)以取得遷移說明。如果發現本指南未涵蓋的任何問題，請回報至我們的[問題追蹤器](http://kotl.in/issue)。

### 棄用外部 enum {id="deprecation-of-external-enum"}

在 Kotlin 1.9.0 中，由於靜態 enum 成員（如 `entries`，不能存在於 Kotlin 之外）的問題，將棄用外部 enum 的使用。我們建議改用帶有 object 子類別的 external sealed class：

```kotlin
// 修改前
external enum class ExternalEnum { A, B }

// 修改後
external sealed class ExternalEnum {
    object A: ExternalEnum
    object B: ExternalEnum
}
```
{validate="false"}

透過切換至帶有 object 子類別的 external sealed class，你可以在避免預設方法相關問題的同時，實現類似於外部 enum 的功能。

從 Kotlin 1.9.0 開始，使用外部 enum 將被標記為已棄用。我們建議你更新程式碼以採用建議的 external sealed class 實作，以確保相容性和未來的可維護性。

### 對 ES2015 類別和模組的實驗性支援 {id="experimental-support-for-es2015-classes-and-modules"}

此版本引入了對 ES2015 模組和產生 ES2015 類別的[實驗性](components-stability.md#stability-levels-explained)支援：
* 模組提供了一種簡化程式碼庫並提高可維護性的方法。
* 類別可讓你融入物件導向程式設計 (OOP) 原則，從而產生更乾淨、更直覺的程式碼。

若要啟用這些功能，請相應地更新你的 `build.gradle.kts` 檔案：

```kotlin
// build.gradle.kts
kotlin {
    js(IR) {
        useEsModules() // 啟用 ES2015 模組
        browser()
    }
}

// 啟用產生 ES2015 類別
tasks.withType<KotlinJsCompile>().configureEach {
    kotlinOptions {
        useEsClasses = true
    }
}
```
{validate="false"}

[在官方說明文件中進一步了解 ES2015（ECMAScript 2015, ES6）](https://262.ecma-international.org/6.0/)。

### 更改了 JS 生產發行套件的預設目標路徑 {id="changed-default-destination-of-js-production-distribution"}

在 Kotlin 1.9.0 之前，發行套件目標目錄為 `build/distributions`。但是，這是 Gradle 封存檔案的通用目錄。為了解決這個問題，我們在 Kotlin 1.9.0 中將預設發行套件目標目錄更改為：`build/dist/<targetName>/<binaryName>`。

例如，`productionExecutable` 以前位於 `build/distributions`。在 Kotlin 1.9.0 中，它位於 `build/dist/js/productionExecutable`。

> 如果你的管線使用了這些建置的產物，請確保更新目錄路徑。
>
{style="warning"}

### 從 stdlib-js 中擷取 org.w3c 宣告 {id="extract-org-w3c-declarations-from-stdlib-js"}

自 Kotlin 1.9.0 起，`stdlib-js` 不再包含 `org.w3c` 宣告。相反地，這些宣告已被移至獨立的 Gradle 相依性中。當你在 `build.gradle.kts` 檔案中新增 Kotlin Multiplatform Gradle 外掛程式時，這些宣告將自動包含在你的專案中，類似於標準庫。

無需進行任何手動操作或遷移。必要的調整將自動處理。

## Gradle {id="gradle"}

Kotlin 1.9.0 帶來了新的 Gradle 編譯器選項以及更多內容：

* [移除 classpath 屬性](#removed-classpath-property)
* [新增 Gradle 編譯器選項](#new-compiler-options)
* [Kotlin/JVM 的專案層級編譯器選項](#project-level-compiler-options-for-kotlin-jvm)
* [Kotlin/Native 模組名稱的編譯器選項](#compiler-option-for-kotlin-native-module-name)
* [官方 Kotlin 庫的獨立編譯器外掛程式](#separate-compiler-plugins-for-official-kotlin-libraries)
* [提高最低支援版本](#incremented-minimum-supported-version)
* [kapt 不會導致即時任務建立](#kapt-doesn-t-cause-eager-task-creation-in-gradle)
* [程式化設定 JVM 目標驗證模式](#programmatic-configuration-of-the-jvm-target-validation-mode)

### 移除 classpath 屬性 {id="removed-classpath-property"}

在 Kotlin 1.7.0 中，我們宣布了 `KotlinCompile` 任務屬性 `classpath` 的棄用週期。在 Kotlin 1.8.0 中，棄用等級已提高至 `ERROR`。在此版本中，我們終於移除了 `classpath` 屬性。所有編譯任務現在應使用 `libraries` 輸入來獲取編譯所需的庫清單。

### 新增編譯器選項 {id="new-compiler-options"}

Kotlin Gradle 外掛程式現在為選擇加入 (opt-in) 和編譯器的漸進模式 (progressive mode) 提供了新屬性。

* 若要選擇加入新 API，現在可以使用 `optIn` 屬性並傳遞字串清單，例如：`optIn.set(listOf(a, b, c))`。
* 若要啟用漸進模式，請使用 `progressiveMode.set(true)`。

### Kotlin/JVM 的專案層級編譯器選項 {id="project-level-compiler-options-for-kotlin-jvm"}

從 Kotlin 1.9.0 開始，`kotlin` 配置區塊內提供了新的 `compilerOptions` 區塊：

```kotlin
kotlin {
    compilerOptions {
        jvmTarget.set(JVM.Target_11)
    }
}
```
{validate="false"}

這使得設定編譯器選項變得更加容易。但是，請注意以下重要細節：

* 此設定僅在專案層級有效。
* 對於 Android 外掛程式，此區塊設定的物件與以下內容相同：

```kotlin
android {
    kotlinOptions {}
}
```
{validate="false"}

* `android.kotlinOptions` 和 `kotlin.compilerOptions` 配置區塊會互相覆寫。建置檔案中最後（最底部）的區塊一律生效。
* 如果在專案層級設定了 `moduleName`，則傳遞給編譯器時其值可能會更改。這不適用於 `main` 編譯，但對於其他類型（例如測試原始碼），Kotlin Gradle 外掛程式將新增 `_test` 後綴。
* `tasks.withType<KotlinJvmCompile>().configureEach {}`（或 `tasks.named<KotlinJvmCompile>("compileKotlin") { }`）內部的設定會覆寫 `kotlin.compilerOptions` 和 `android.kotlinOptions`。

### Kotlin/Native 模組名稱的編譯器選項 {id="compiler-option-for-kotlin-native-module-name"}

Kotlin/Native [`module-name`](compiler-reference.md#module-name-name-native) 編譯器選項現在可在 Kotlin Gradle 外掛程式中輕鬆使用。

此選項指定編譯模組的名稱，也可用於為匯出到 Objective-C 的宣告新增名稱前綴。

你現在可以直接在 Gradle 建置檔案的 `compilerOptions` 區塊中設定模組名稱：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.named<org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile>("compileKotlinLinuxX64") {
    compilerOptions {
        moduleName.set("my-module-name")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.named("compileKotlinLinuxX64", org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile.class) {
    compilerOptions {
        moduleName = "my-module-name"
    }
}
```

</tab>
</tabs>

### 官方 Kotlin 庫的獨立編譯器外掛程式 {id="separate-compiler-plugins-for-official-kotlin-libraries"}

Kotlin 1.9.0 為其官方庫引入了獨立的編譯器外掛程式。以前，編譯器外掛程式內嵌在其對應的 Gradle 外掛程式中。如果編譯器外掛程式是針對高於 Gradle 建置的 Kotlin 執行階段版本的 Kotlin 版本進行編譯的，則可能會導致相容性問題。

現在，編譯器外掛程式作為獨立相依性新增，因此你將不再面臨與舊版 Gradle 的相容性問題。新方法的另一個主要優點是，新的編譯器外掛程式可以與其他建置系統（如 [Bazel](https://bazel.build/)）一起使用。

以下是我們現在發佈到 Maven Central 的新編譯器外掛程式清單：

* kotlin-atomicfu-compiler-plugin
* kotlin-allopen-compiler-plugin
* kotlin-lombok-compiler-plugin
* kotlin-noarg-compiler-plugin
* kotlin-sam-with-receiver-compiler-plugin
* kotlinx-serialization-compiler-plugin

每個外掛程式都有其 `-embeddable` 對應版本，例如，`kotlin-allopen-compiler-plugin-embeddable` 旨在與 `kotlin-compiler-embeddable` 構件一起使用，這是腳本構件的預設選項。

Gradle 會將這些外掛程式作為編譯器引數新增。你不需要對現有專案進行任何更改。

### 提高最低支援版本 {id="incremented-minimum-supported-version"}

從 Kotlin 1.9.0 開始，最低支援的 Android Gradle 外掛程式版本為 4.2.2。

請參閱[我們說明文件中 Kotlin Gradle 外掛程式與可用 Gradle 版本的相容性](gradle-configure-project.md#apply-the-plugin)。

### kapt 不會在 Gradle 中導致即時任務建立 {id="kapt-doesn-t-cause-eager-task-creation-in-gradle"}

在 1.9.0 之前，[kapt 編譯器外掛程式](kapt.md)會透過請求 Kotlin 編譯任務的已設定執行個體來導致即時 (eager) 任務建立。此行為已在 Kotlin 1.9.0 中修復。如果你對 `build.gradle.kts` 檔案使用預設設定，則你的設定不受此變更影響。

> 如果你使用自訂設定，你的設定將受到負面影響。
> 例如，如果你使用 Gradle 的任務 API 修改了 `KotlinJvmCompile` 任務，則必須在建置指令碼中類似地修改 `KaptGenerateStubs` 任務。
>
> 例如，如果你的指令碼對 `KotlinJvmCompile` 任務有以下設定：
> ```kotlin
> tasks.named<KotlinJvmCompile>("compileKotlin") { // 你的自訂設定 }
> ```
> {validate="false"}
>
> 在這種情況下，你需要確保將相同的修改包含在 `KaptGenerateStubs` 任務中：
> ```kotlin
> tasks.named<KaptGenerateStubs>("kaptGenerateStubs") { // 你的自訂設定 }
>```
> {validate="false"}
> 
{style="warning"}

有關更多資訊，請參閱我們的 [YouTrack 票證](https://youtrack.jetbrains.com/issue/KT-54468/KAPT-Gradle-plugin-causes-eager-task-creation)。

### 程式化設定 JVM 目標驗證模式 {id="programmatic-configuration-of-the-jvm-target-validation-mode"}

在 Kotlin 1.9.0 之前，只有一種方法可以調整 Kotlin 和 Java 之間 JVM 目標不相容性的偵測。你必須在整個專案的 `gradle.properties` 中設定 `kotlin.jvm.target.validation.mode=ERROR`。

現在，你也可以在 `build.gradle.kts` 檔案中的任務層級進行設定：

```kotlin
tasks.named<org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile>("compileKotlin") {
    jvmTargetValidationMode.set(org.jetbrains.kotlin.gradle.dsl.jvm.JvmTargetValidationMode.WARNING)
}
```
{validate="false"}

## 標準庫 {id="standard-library"}

Kotlin 1.9.0 對標準庫進行了一些重大改進：
* [`..<` 運算子](#stable-operator-for-open-ended-ranges) 和 [時間 API](#stable-time-api) 已穩定。
* [Kotlin/Native 標準庫經過了徹底的審查與更新](#the-kotlin-native-standard-library-s-journey-towards-stabilization)
* [`@Volatile` 註解可在更多平台上使用](#stable-volatile-annotation)
* [提供了一個**通用**函式，可透過名稱取得正規表示式捕獲群組](#new-common-function-to-get-regex-capture-group-by-name)
* [引入了 `HexFormat` 類別以格式化和剖析十六進位數](#new-hexformat-class-to-format-and-parse-hexadecimals)

### 適用於開放式範圍的穩定 ..< 運算子 {id="stable-operator-for-open-ended-ranges"}

在 [Kotlin 1.7.20](whatsnew1720.md#preview-of-the-operator-for-creating-open-ended-ranges) 中引入並在 1.8.0 中成為穩定的開放式範圍全新 `..<` 運算子，在 1.9.0 中，用於處理開放式範圍的標準庫 API 也已穩定。

我們的研究表明，新的 `..<` 運算子更容易理解何時宣告了開放式範圍。如果你使用 [`until`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.ranges/until.html) 中綴函式，很容易誤以為包含上限。

以下是使用 `until` 函式的範例：

```kotlin
fun main() {
    for (number in 2 until 10) {
        if (number % 2 == 0) {
            print("$number ")
        }
    }
    // 2 4 6 8
}
```
{validate="false"}

以下是使用全新 `..<` 運算子的範例：

```kotlin
fun main() {
    for (number in 2..<10) {
        if (number % 2 == 0) {
            print("$number ")
        }
    }
    // 2 4 6 8
}
```
{validate="false"}

> 從 IntelliJ IDEA 2023.1.1 版本開始，提供了一項新的程式碼檢查，可在可以使用 `..<` 運算子時醒目提示。
>
{style="note"}

有關使用此運算子可以執行的操作的更多資訊，請參閱 [Kotlin 1.7.20 新功能](whatsnew1720.md#preview-of-the-operator-for-creating-open-ended-ranges)。

### 穩定的時間 API {id="stable-time-api"}

自 1.3.50 以來，我們預覽了新的時間測量 API。API 的時間長度 (duration) 部分在 1.6.0 中已穩定。在 1.9.0 中，其餘的時間測量 API 均已穩定。

舊的時間 API 提供了 `measureTimeMillis` 和 `measureNanoTime` 函式，使用起來不夠直覺。儘管很清楚兩者以不同的單位測量時間，但並不清楚 `measureTimeMillis` 使用[掛鐘時間 (wall clock)](https://en.wikipedia.org/wiki/Elapsed_real_time)來測量時間，而 `measureNanoTime` 使用單調時間來源。新的時間 API 解決了這個問題和其他問題，使 API 更加易於使用。

使用新的時間 API，你可以輕鬆地：
* 使用單調時間來源以所需的時間單位測量執行某些程式碼所需的時間。
* 標記時間點。
* 比較並找出兩個時間點之間的差異。
* 檢查自特定時間點以來經過了多少時間。
* 檢查目前時間是否已超過特定時間點。

#### 測量程式碼執行時間 {id="measure-code-execution-time"}

若要測量執行一段程式碼所需的時間，請使用 [`measureTime`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/measure-time.html) 內嵌函式。

若要測量執行一段程式碼所需的時間**並**傳回該程式碼區塊的結果，請使用 [`measureTimedValue`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/measure-timed-value.html) 內嵌函式。

預設情況下，這兩個函式都使用單調時間來源。但是，如果你想使用真實流逝時間來源，也可以這樣做。
例如，在 Android 上，預設時間來源 `System.nanoTime()` 僅在裝置處於活動狀態時計算時間。當裝置進入深度睡眠時，它會失去對時間的追蹤。為了在裝置處於深度睡眠時保持對時間的追蹤，你可以改為建立使用 [`SystemClock.elapsedRealtimeNanos()`](https://developer.android.com/reference/android/os/SystemClock#elapsedRealtimeNanos()) 的時間來源：

```kotlin
object RealtimeMonotonicTimeSource : AbstractLongTimeSource(DurationUnit.NANOSECONDS) {
    override fun read(): Long = SystemClock.elapsedRealtimeNanos()
}
```
{validate="false"}

#### 標記並測量時間差異 {id="mark-and-measure-differences-in-time"}

若要標記特定時間點，請使用 [`TimeSource`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-source/) 介面和 [`markNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-source/mark-now.html) 函式來建立 [`TimeMark`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/)。若要測量來自同一時間來源的 `TimeMark` 之間的差異，請使用減法運算子 (`-`)：

```kotlin
import kotlin.time.*

fun main() {
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    Thread.sleep(500) // 睡眠 0.5 秒。
    val mark2 = timeSource.markNow()

    repeat(4) { n ->
        val mark3 = timeSource.markNow()
        val elapsed1 = mark3 - mark1
        val elapsed2 = mark3 - mark2

        println("Measurement 1.${n + 1}: elapsed1=$elapsed1, elapsed2=$elapsed2, diff=${elapsed1 - elapsed2}")
    }
    // 也可以互相比較時間標記。
    println(mark2 > mark1) // 這是 true，因為 mark2 的捕獲時間晚於 mark1。
}
```
{kotlin-runnable="true" id="kotlin-whats-new-time-elapsed"}

若要檢查截止時間是否已過或是否已達到逾時，請使用 [`hasPassedNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/has-passed-now.html) 和 [`hasNotPassedNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/has-not-passed-now.html) 擴充函式：

```kotlin
import kotlin.time.*
import kotlin.time.Duration.Companion.seconds

fun main() {
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    val fiveSeconds: Duration = 5.seconds
    val mark2 = mark1 + fiveSeconds

    // 還不到 5 秒
    println(mark2.hasPassedNow())
    // false

    // 等待六秒
    Thread.sleep(6000)
    println(mark2.hasPassedNow())
    // true
}
```
{kotlin-runnable="true" id="kotlin-whats-new-time-passednow"}

### Kotlin/Native 標準庫走向穩定之途 {id="the-kotlin-native-standard-library-s-journey-towards-stabilization"}

隨著我們的 Kotlin/Native 標準庫不斷擴展，我們認為是時候進行一次完整的審查，以確保它符合我們的高標準。作為其中的一部分，我們仔細審查了**每一個**現有的公開簽章。對於每個簽章，我們考量了它是否：

* 具有獨特的目的。
* 與其他 Kotlin API 保持一致。
* 具有與其 JVM 對應項目相似的行為。
* 具備前瞻性。

根據這些考量，我們做出了以下決定之一：
* 使其穩定。
* 使其成為實驗性。
* 標記為 `private`。
* 修改其行為。
* 將其移動到不同的位置。
* 將其棄用。
* 標記為過時 (obsolete)。

> 如果現有簽章已被：
> * 移至另一個套件，則該簽章仍存在於原始套件中，但現在已被棄用，棄用等級為：`WARNING`。IntelliJ IDEA 將在程式碼檢查時自動建議替代方案。
> * 棄用，則已被棄用，棄用等級為：`WARNING`。
> * 標記為過時，則你可以繼續使用它，但將來會被替換。
>
{style="note"}

我們不會在此處列出審查的所有結果，但以下是一些重點：
* 我們穩定了 Atomics API。
* 我們將 [`kotlinx.cinterop`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/) 設為實驗性，現在需要不同的選擇加入才能使用該套件。欲了解更多資訊，請參閱[明確的 C 互通性穩定性保證](#explicit-c-interoperability-stability-guarantees)。
* 我們將 [`Worker`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-worker/) 類別及其相關 API 標記為過時。
* 我們將 [`BitSet`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-bit-set/) 類別標記為過時。
* 我們將 `kotlin.native.internal` 套件中的所有 `public` API 標記為 `private` 或將其移至其他套件。

#### 明確的 C 互通性穩定性保證 {id="explicit-c-interoperability-stability-guarantees"}

為了維持我們 API 的高品質，我們決定將 [`kotlinx.cinterop`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/) 設為實驗性。儘管 `kotlinx.cinterop` 已經過充分的嘗試和測試，但在我們滿意並將其設為穩定之前，仍有改進的空間。我們建議你將此 API 用於互通性，但盡量將其使用限制在專案的特定區域內。一旦我們開始演進此 API 以使其穩定，這將使你的遷移更加容易。

如果你想使用指標等類 C 的外部 API，則必須使用 `@OptIn(ExperimentalForeignApi)` 選擇加入，否則程式碼將無法編譯。

若要使用 `kotlinx.cinterop` 的其餘部分（涵蓋 Objective-C/Swift 互通性），必須使用 `@OptIn(BetaInteropApi)` 選擇加入。如果你嘗試在未選擇加入的情況下使用此 API，程式碼仍可編譯，但編譯器會發出警告，明確解釋你可以預期的行為。

有關這些註解的更多資訊，請參閱我們的 [`Annotations.kt`](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/Interop/Runtime/src/main/kotlin/kotlinx/cinterop/Annotations.kt) 原始碼。

有關作為此次審查一部分的**所有**變更的詳細資訊，請參閱我們的 [YouTrack 票證](https://youtrack.jetbrains.com/issue/KT-55765)。

我們非常感謝你的任何回饋！你可以直接在該[票證](https://youtrack.jetbrains.com/issue/KT-57728)上留言發表回饋。

### 穩定的 @Volatile 註解 {id="stable-volatile-annotation"}

如果使用 `@Volatile` 註解 `var` 屬性，則支援欄位會被標記，以使對此欄位的任何讀取或寫入都是不可部分完成的 (atomic)，並且寫入始終對其他執行緒可見。

在 1.8.20 之前，通用標準庫中提供了 [`kotlin.jvm.Volatile` 註解](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-volatile/)。但是，此註解僅在 JVM 上有效。如果在其他平台上使用它，它會被忽略，進而導致錯誤。

在 1.8.20 中，我們引入了一個實驗性的通用註解 `kotlin.concurrent.Volatile`，你可以在 JVM 和 Kotlin/Native 中對其進行預覽。

在 1.9.0 中，`kotlin.concurrent.Volatile` 已穩定。如果你在多平台專案中使用 `kotlin.jvm.Volatile`，我們建議你遷移至 `kotlin.concurrent.Volatile`。

### 透過名稱取得正規表示式捕獲群組的全新通用函式 {id="new-common-function-to-get-regex-capture-group-by-name"}

在 1.9.0 之前，每個平台都有自己的擴充功能，用來從正規表示式配對結果中透過名稱取得正規表示式捕獲群組。但是沒有通用函式。在 Kotlin 1.8.0 之前不可能有通用函式，因為標準庫仍支援 JVM 目標 1.6 和 1.7。

從 Kotlin 1.8.0 開始，標準庫使用 JVM 目標 1.8 進行編譯。因此在 1.9.0 中，現在有一個**通用**的 [`groups`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-match-result/groups.html) 函式，可用於在正規表示式配對時透過群組名稱檢索其內容。當你想存取屬於特定捕獲群組的正規表示式配對結果時，這非常有用。

以下是一個包含三個捕獲群組的正規表示式範例：`city`、`state` 和 `areaCode`。你可以使用這些群組名稱來存取配對的值：

```kotlin
fun main() {
    val regex = """\b(?<city>[A-Za-z\s]+),\s(?<state>[A-Z]{2}):\s(?<areaCode>[0-9]{3})\b""".toRegex()
    val input = "Coordinates: Austin, TX: 123"
    
    val match = regex.find(input)!!
    println(match.groups["city"]?.value)
    // Austin
    println(match.groups["state"]?.value)
    // TX
    println(match.groups["areaCode"]?.value)
    // 123
}
```
{validate="false"}

### 用於建立父目錄的全新路徑公用程式 {id="new-path-utility-to-create-parent-directories"}

在 1.9.0 中，新增了一個 `createParentDirectories()` 擴充函式，可用於建立包含所有必要父目錄的新檔案。當你為 `createParentDirectories()` 提供檔案路徑時，它會檢查父目錄是否已存在。如果存在，則不執行任何操作。但是，如果不存在，它會為你建立它們。

`createParentDirectories()` 在複製檔案時特別有用。例如，你可以將其與 `copyToRecursively()` 函式結合使用：

 ```kotlin
sourcePath.copyToRecursively(
    destinationPath.createParentDirectories(), 
    followLinks = false
 )
 ```
{validate="false"}

### 用於格式化和剖析十六進位數的全新 HexFormat 類別 {id="new-hexformat-class-to-format-and-parse-hexadecimals"}

> 全新的 `HexFormat` 類別及其相關的擴充函式均為[實驗性](components-stability.md#stability-levels-explained)，若要使用它們，可以使用 `@OptIn(ExperimentalStdlibApi::class)` 或編譯器引數 `-opt-in=kotlin.ExperimentalStdlibApi` 進行選擇加入。
>
{style="warning"}

在 1.9.0 中，提供了 [`HexFormat`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-hex-format/) 類別及其相關擴充函式作為實驗性功能，允許你在數值與十六進位字串之間進行轉換。具體來說，你可以使用擴充函式在十六進位字串與 `ByteArrays` 或其他數字型別 (`Int`, `Short`, `Long`) 之間進行轉換。

例如：

```kotlin
println(93.toHexString()) // "0000005d"
```
{validate="false"}

`HexFormat` 類別包含可以使用 `HexFormat{}` 建置器進行設定的格式化選項。

如果使用 `ByteArrays`，你可以使用以下可透過屬性設定的選項：

| 選項 | 說明 |
|--|--|
| `upperCase` | 十六進位數字為大寫還是小寫。預設採用小寫。`upperCase = false`。 |
| `bytes.bytesPerLine` | 每行最大位元組數。 |
| `bytes.bytesPerGroup` | 每個群組最大位元組數。 |
| `bytes.bytesSeparator` | 位元組之間的分隔符號。預設為無。 |
| `bytes.bytesPrefix` | 緊接在每個位元組的兩位數十六進位表示形式前面的字串，預設為無。 |
| `bytes.bytesSuffix` | 緊接在每個位元組的兩位數十六進位表示形式後面的字串，預設為無。 |

例如：

```kotlin
val macAddress = "001b638445e6".hexToByteArray()

// 使用 HexFormat{} 建置器以冒號分隔十六進位字串
println(macAddress.toHexString(HexFormat { bytes.byteSeparator = ":" }))
// "00:1b:63:84:45:e6"

// 使用 HexFormat{} 建置器進行以下設定：
// * 將十六進位字串設為大寫
// * 將位元組按成對分組
// * 以句點分隔
val threeGroupFormat = HexFormat { upperCase = true; bytes.bytesPerGroup = 2; bytes.groupSeparator = "." }

println(macAddress.toHexString(threeGroupFormat))
// "001B.6384.45E6"
```
{validate="false"}

如果使用數字型別，你可以使用以下可透過屬性設定的選項：

| 選項 | 說明 |
|--|--|
| `number.prefix` | 十六進位字串的前綴，預設為無。 |
| `number.suffix` | 十六進位字串的後綴，預設為無。 |
| `number.removeLeadingZeros` | 是否移除十六進位字串中的前導零。預設情況下不移除前導零。`number.removeLeadingZeros = false` |

例如：

```kotlin
// 使用 HexFormat{} 建置器剖析帶有前綴 "0x" 的十六進位數。
println("0x3a".hexToInt(HexFormat { number.prefix = "0x" })) // "58"
```
{validate="false"}

## 說明文件更新 {id="documentation-updates"}

Kotlin 說明文件進行了一些值得注意的變更：
* [Kotlin 之旅](kotlin-tour-welcome.md) – 透過包含理論與實作的章節學習 Kotlin 程式設計語言的基礎知識。
* [Android 原始碼集配置](https://kotlinlang.org/docs/multiplatform/multiplatform-android-layout.html) – 了解新的 Android 原始碼集配置。
* [Kotlin Multiplatform 相容性指南](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html) – 了解使用 Kotlin Multiplatform 開發專案時可能遇到的不相容變更。
* [Kotlin Wasm](wasm-overview.md) – 了解 Kotlin/Wasm 以及如何在 Kotlin Multiplatform 專案中使用它。

## 安裝 Kotlin 1.9.0 {id="install-kotlin-1-9-0"}

### 檢查 IDE 版本 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2022.3.3 和 2023.1.1 會自動建議將 Kotlin 外掛程式更新至 1.9.0 版本。IntelliJ IDEA 2023.2 將內建 Kotlin 1.9.0 外掛程式。

Android Studio Giraffe (223) 和 Hedgehog (231) 將在即將發佈的版本中支援 Kotlin 1.9.0。

新的命令列編譯器可在 [GitHub 發佈頁面](https://github.com/JetBrains/kotlin/releases/tag/v1.9.0)上下載。

### 設定 Gradle 設定 {id="configure-gradle-settings"}

若要下載 Kotlin 構件與相依性，請更新你的 `settings.gradle(.kts)` 檔案以使用 Maven Central 存儲庫：

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```
{validate="false"}

如果未指定存儲庫，Gradle 會使用已停用的 JCenter 存儲庫，這可能會導致 Kotlin 構件出現問題。

## Kotlin 1.9.0 相容性指南 {id="compatibility-guide-for-kotlin-1-9-0"}

Kotlin 1.9.0 是一個特性版本，因此可能會帶來與針對該語言早期版本編寫的程式碼不相容的變更。在 [Kotlin 1.9.0 相容性指南](compatibility-guide-19.md)中尋找這些變更的詳細清單。