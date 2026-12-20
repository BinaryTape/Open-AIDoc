[//]: # (title: 改善編譯時間的技巧)

<show-structure depth="1"/>

Kotlin/Native 編譯器持續獲得效能提升的更新。透過使用最新的 Kotlin/Native 編譯器以及正確配置的建置環境，你可以大幅改善包含 Kotlin/Native 目標的專案編譯時間。

請繼續閱讀我們關於如何加快 Kotlin/Native 編譯程序的技巧。

> 你也可以使用我們[準備好的技能](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-native-build-performance/SKILL.md)，將建置效能分析交由你選擇的 AI 代理處理。
> 請記住，AI 處理結果並非完全可預測。
>
{style="tip"}

## 一般建議 {id="general-recommendations"}

### 使用最新版本的 Kotlin {id="use-the-latest-version-of-kotlin"}

這樣一來，你始終能獲得最新的效能改進。最新的 Kotlin 版本為 %kotlinVersion%。

### 避免建立龐大的類別 {id="avoid-creating-huge-classes"}

盡量避免建立在執行期間需要耗費大量時間編譯與載入的龐大類別。

### 在多次建置之間保留已下載與快取的元件 {id="preserve-downloaded-and-cached-components-between-builds"}

編譯專案時，Kotlin/Native 會下載所需的元件，並將部分工作結果快取到 `$USER_HOME/.konan` 目錄中。編譯器會在後續的編譯中使用此目錄，從而縮短完成時間。

在容器（例如 Docker）或持續整合系統中進行建置時，編譯器可能必須在每次建置時從頭建立 `~/.konan` 目錄。為了避免此步驟，請配置你的環境以在多次建置之間保留 `~/.konan`。例如，使用 `konan.data.dir` Gradle 屬性重新定義其位置。

或者，你也可以透過 `cinterop` 和 `konanc` 工具使用 `-Xkonan-data-dir` 編譯器選項來配置自訂的目錄路徑。

## Gradle 配置 {id="gradle-configuration"}

由於需要下載相依性、建立快取以及執行額外步驟，使用 Gradle 進行的第一次編譯通常會比後續編譯花費更多時間。你應該至少建置專案兩次，以準確讀取實際的編譯時間。

以下是一些配置 Gradle 以獲得更佳編譯效能的建議。

### 增加 Gradle 堆積大小 {id="increase-gradle-heap-size"}

若要增加 [Gradle 堆積大小](https://docs.gradle.org/current/userguide/performance.html#adjust_the_daemons_heap_size)，請在你的 `gradle.properties` 檔案中加入 `org.gradle.jvmargs=-Xmx3g`。

如果你使用[平行建置](https://docs.gradle.org/current/userguide/performance.html#parallel_execution)，可能需要使用 `org.gradle.workers.max` 屬性或 `--max-workers` 命令列選項來選擇適當的工作執行緒數量。預設值為 CPU 處理器的核心數。

### 僅建置必要的二進位檔 {id="build-only-necessary-binaries"}

除非確實需要，否則不要執行會建置整個專案的 Gradle 任務（例如 `build` 或 `assemble`）。這些任務會多次建置相同的程式碼，增加編譯時間。在典型情況下（例如從 IntelliJ IDEA 執行測試或從 Xcode 啟動應用程式），Kotlin 工具會避免執行不必要的任務。

如果你的情況或組建組態非典型，可能需要自行選擇任務：

* `linkDebug*`。在開發期間執行程式碼時，通常只需要一個二進位檔，因此執行相應的 `linkDebug*` 任務就足夠了。
* `embedAndSignAppleFrameworkForXcode`。由於 iOS 模擬器與實體裝置具有不同的處理器架構，因此將 Kotlin/Native 二進位檔發佈為通用（fat）framework 是一種常見的做法。

  然而，在本機開發期間，僅針對你正在使用的平台建置 `.framework` 檔案會更快。若要建置特定於平台的 framework，請使用 [embedAndSignAppleFrameworkForXcode](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html#connect-the-framework-to-your-project) 任務。

### 僅針對必要的目標建置 {id="build-only-for-necessary-targets"}

與上述建議類似，不要一次建置所有原生平台的二進位檔。例如，編譯 [XCFramework](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#build-xcframeworks)（使用 `*XCFramework` 任務）會針對所有目標編譯相同的程式碼，這會比僅針對單一目標建置花費按比例增加的時間。

如果你確實需要為你的設定使用 XCFramework，可以減少目標的數量。例如，如果你不在以 Intel 為基礎的 Mac 上的 iOS 模擬器中執行此專案，就不需要 `iosX64`。

> 適用於不同目標的二進位檔會使用 `linkDebug*$Target` 和 `linkRelease*$Target` Gradle 任務進行建置。
> 你可以在建置日誌中尋找已執行的任務，或是透過執行帶有 `--scan` 選項的 Gradle 建置，在 [Gradle build scan](https://docs.gradle.org/current/userguide/build_scans.html) 中查看。
>
{style="tip"}

### 不要建置不必要的 release 二進位檔 {id="don-t-build-unnecessary-release-binaries"}

Kotlin/Native 支援兩種建置模式：[debug 與 release](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#declare-binaries)。Release 經過高度最佳化，這會耗費大量時間：編譯 release 二進位檔所需的時間比 debug 二進位檔高出一個數量級。

除了實際發佈之外，所有這些最佳化在一般開發週期中可能都是不必要的。如果你在開發過程中使用了名稱中包含 `Release` 的任務，請考慮將其替換為 `Debug`。類似地，你可以改為執行 `assembleSharedDebugXCFramework`，而不是執行 `assembleXCFramework`。

> Release 二進位檔會使用 `linkRelease*` Gradle 任務進行建置。你可以在建置日誌中檢查它們，或是透過執行帶有 `--scan` 選項的 Gradle 建置，在 [Gradle build scan](https://docs.gradle.org/current/userguide/build_scans.html) 中查看。
>
{style="tip"}

### 為 release 二進位檔啟用快取 {id="enable-caches-for-release-binaries"}
<primary-label ref="experimental-opt-in"/>

預設情況下，Kotlin/Native 會在連結時期最佳化（LTO）模式下編譯 release 二進位檔：所有模組都會一起編譯並進行最佳化。這使得 release 二進位檔在執行時更快，但會大幅增加編譯時間。

如果你傾向於優先考慮更快的編譯速度而不是某些編譯器最佳化，可以啟用 release 模式下的快取。若要啟用快取，請在你的 `gradle.properties` 檔案中加入以下兩個選項：

```properties
# 允許編譯器在 release 模式下使用快取
kotlin.native.binary.enableReleaseBinaryCache=true
# 使 Kotlin Gradle 外掛程式以 `-Xauto-cache-from` 及相關選項調用編譯器
kotlin.internal.native.enableReleaseBinaryCache=true
```

> 該功能仍在積極開發中，因此執行階段效能仍有改進空間。
> 效能改進計畫包含在即將發布的 Kotlin 版本中。
> 
{style="warning"}

### 縮小 release 二進位檔的大小 {id="reduce-the-size-of-release-binaries"}
<primary-label ref="experimental-opt-in"/>

若要縮小 release 二進位檔的大小並改善建置時間，請嘗試[啟用二進位檔選項](native-binary-options.md#how-to-enable) `smallBinary`。

它會在 LLVM 編譯階段有效地將 `-Oz` 設定為編譯器的預設最佳化引數。此選項仍處於[實驗性階段](components-stability.md#stability-levels-explained)，在某些情況下可能會影響執行階段效能。

### 不要使用傳遞匯出 {id="don-t-use-transitive-export"}

使用 [`transitiveExport = true`](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries) 在許多情況下會停用無效程式碼消除，導致編譯器必須處理大量未使用的程式碼。這會增加編譯時間。相反地，請明確使用 `export` 方法來匯出所需的專案與相依性。

### 不要過度匯出模組 {id="don-t-export-modules-too-much"}

盡量避免不必要的[模組匯出](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries)。每個匯出的模組都會對編譯時間和二進位檔大小產生負面影響。

### 使用 Gradle 建置快取 {id="use-gradle-build-caching"}

啟用 Gradle [建置快取](https://docs.gradle.org/current/userguide/build_cache.html)功能：

* **本機建置快取**。若要進行本機快取，請在 `gradle.properties` 檔案中加入 `org.gradle.caching=true`，或在命令列中使用 `--build-cache` 選項執行建置。
* **遠端建置快取**。進一步了解如何為持續整合環境[配置遠端建置快取](https://docs.gradle.org/current/userguide/build_cache.html#sec:build_cache_configure_remote)。

### 使用 Gradle 配置快取 {id="use-gradle-configuration-cache"}

Gradle [配置快取](https://docs.gradle.org/current/userguide/configuration_cache.html)透過快取配置階段的結果來提升建置效能。它還允許在單一專案內平行執行獨立的任務，並隱式啟用 `org.gradle.parallel` 屬性，從而允許不同專案之間的任務[平行執行](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)。

若要使用 Gradle 配置快取，請將 `org.gradle.configuration-cache=true` 屬性加入到你的 `gradle.properties` 檔案中。

> 配置快取還允許平行執行 `link*` 任務，這可能會使電腦負載過重，特別是在具有大量 CPU 核心的情況下。此問題將在 [KT-70915](https://youtrack.jetbrains.com/issue/KT-70915) 中修復。
>
{style="note"}

### 啟用先前停用的功能 {id="enable-previously-disabled-features"}

你過去可能停用過某些 Kotlin/Native 功能以解決建置問題。例如：

* `kotlin.native.disableCompilerDaemon=true` 會停用 [Gradle 常駐程式](https://docs.gradle.org/current/userguide/gradle_daemon.html)。
* `disableNativeCache` 會停用[編譯快取](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#binaries)。

原本需要這些因應措施的問題可能已經修復。如果你的 `gradle.properties` 檔案或 Gradle 建置檔案包含這些行，請將其移除並檢查建置是否能順利完成。

### 嘗試 klib 產物的增量編譯 {id="try-incremental-compilation-of-klib-artifacts"}
<primary-label ref="beta"/>

透過增量編譯，如果專案模組產生的 `klib` 產物只有一部分發生變更，則只需將 `klib` 的該部分進一步重新編譯為二進位檔。

此功能目前處於 [Beta](components-stability.md#stability-levels-explained) 階段。若要啟用它，請在你的 `gradle.properties` 檔案中加入以下選項：

```properties
kotlin.incremental.native=true
```

如果遇到任何問題，請在 [YouTrack 中建立問題](https://kotl.in/issue)。

## Windows 配置 {id="windows-configuration"}

Windows 安全性可能會減慢 Kotlin/Native 編譯器的速度。你可以透過將預設位於 `%\USERPROFILE%` 的 `.konan` 目錄新增至 Windows 安全性排除項目來避免此情況。進一步了解如何[將排除項目新增至 Windows 安全性](https://support.microsoft.com/en-us/windows/add-an-exclusion-to-windows-security-811816c0-4dfd-af4a-47e4-c301afe13b26)。

## LLVM 配置 {id="llvm-configuration"}
<primary-label ref="advanced"/>

如果上述技巧無助於改善編譯時間，請考慮[自訂 LLVM 後端](native-llvm-passes.md)。