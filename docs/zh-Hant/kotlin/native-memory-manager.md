[//]: # (title: Kotlin/Native 記憶體管理)

Kotlin/Native 使用類似於 JVM、Go 和其他主流技術的現代記憶體管理器，包含以下特性：

* 物件儲存在共享堆積中，並可從任何執行緒存取。
* 定期執行追蹤式垃圾收集，以收集無法從「根節點（roots）」（如區域變數和全域變數）到達的物件。

## 垃圾收集器 {id="garbage-collector"}

Kotlin/Native 的垃圾收集器（GC）演算法持續在演進。目前，它的運作方式為並發標記清除（concurrent mark and sweep, CMS）收集器，不會將堆積劃分為不同世代（generations）。

GC 在獨立的執行緒上執行，並根據記憶體壓力啟發式評估或計時器啟動。或者，也可以[手動呼叫](#enable-garbage-collection-manually)。

GC 在多個執行緒上平行處理標記佇列，包括應用程式執行緒、GC 執行緒以及可選的標記執行緒。應用程式執行緒和至少一個 GC 執行緒會參與標記過程。
預設情況下，標記階段會與應用程式執行緒並行執行，以減少 GC 暫停時間。
你可以透過 [GC 記錄](#monitor-gc-performance)來監控 GC 效能。

> 你可以使用 `kotlin.native.binary.gcMarkSingleThreaded=true` 編譯器選項停用標記階段的平行化。
> 但是，這可能會增加在大型堆積上的垃圾收集器暫停時間。
>
{style="tip"}

標記階段完成後，GC 會處理弱參照，並將指向未標記物件的參照點設為 null。
預設情況下，弱參照會並行處理，以減少 GC 暫停時間。

如果你在使用 CMS 時遇到問題，可以切換回平行標記並發清除（parallel mark concurrent sweep, PMCS）設定。
若要這樣做，請在你的 `gradle.properties` 檔案中設定以下[二進制選項](native-binary-options.md)：

```none
kotlin.native.binary.gc=pmcs
```

### 手動啟用垃圾收集 {id="enable-garbage-collection-manually"}

若要強制啟動垃圾收集器，請呼叫 `kotlin.native.internal.GC.collect()`。此方法會觸發新的收集並等待其完成。

### 監控 GC 效能 {id="monitor-gc-performance"}

若要監控 GC 效能，你可以檢視其記錄並診斷問題。若要啟用記錄功能，請在 Gradle 建置指令碼中設定以下編譯器選項：

```none
-Xruntime-logs=gc=info
```

目前，記錄僅輸出至 `stderr`。

在 Apple 平台上，你可以利用 Xcode Instruments 工具組來偵錯 iOS 應用程式效能。
垃圾收集器會透過 Instruments 中可用的 signposts 回報暫停情況。
Signposts 可以在你的應用程式內啟用自訂記錄，讓你能檢查 GC 暫停是否與應用程式凍結相對應。

若要追蹤應用程式中與 GC 相關的暫停：

1. 若要啟用此功能，請在你的 `gradle.properties` 檔案中設定以下編譯器選項：
  
   ```none
   kotlin.native.binary.enableSafepointSignposts=true
   ```

2. 開啟 Xcode，前往 **Product** | **Profile** 或按下 <shortcut>Cmd + I</shortcut>。此操作會編譯你的應用程式並啟動 Instruments。
3. 在範本選擇中，選取 **os_signpost**。
4. 將其設定為以 `org.kotlinlang.native.runtime` 作為 **subsystem**，並以 `safepoint` 作為 **category**。
5. 點擊紅色錄製按鈕以執行你的應用程式並開始記錄 signpost 事件：

   ![將 GC 暫停追蹤為 signposts](native-gc-signposts.png){width=700}

   在此處，最下方圖表上的每個藍色圓點代表一個獨立的 signpost 事件，即一次 GC 暫停。

### 停用垃圾收集 {id="disable-garbage-collection"}

建議保持啟用 GC。但在某些情況下你可以停用它，例如用於測試目的，或者當你遇到問題且程式為短期執行的情況。若要停用，請在你的 `gradle.properties` 檔案中設定以下二進制選項：

```none
kotlin.native.binary.gc=noop
```

> 啟用此選項後，GC 不會收集 Kotlin 物件，因此只要程式持續執行，記憶體使用量就會不斷上升。請小心不要耗盡系統記憶體。
>
{style="warning"}

## 記憶體消耗 {id="memory-consumption"}

Kotlin/Native 使用專屬的[記憶體配置器](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)。
它將系統記憶體劃分為分頁，允許依連續順序進行獨立清除。每次分配都會成為分頁內的一個記憶體區塊，並且分頁會持續追蹤區塊大小。不同的分頁類型針對各種分配大小進行了最佳化。記憶體區塊的連續排列確保能高效率遍歷所有已分配的區塊。

當執行緒分配記憶體時，會根據分配大小尋找合適的分頁。執行緒會為不同的大小類別維護一組分頁。通常情況下，給定大小的當前分頁即可容納該分配。
如果無法容納，執行緒會從共享的分配空間請求另一個分頁。該分頁可能已經可用、需要清除，或是必須先建立。

Kotlin/Native 記憶體配置器具備防止記憶體分配突發高峰的保護機制。它能防止 mutator 開始快速分配大量垃圾，而 GC 執行緒無法跟上步伐，導致記憶體使用量無止境增長的情況。在這種情況下，GC 會強制進入 stop-the-world 階段，直到該次迭代完成。

你可以自行監控記憶體消耗、檢查記憶體洩漏，並調整記憶體消耗量。

### 監控記憶體消耗 {id="monitor-memory-consumption"}

若要偵錯記憶體問題，你可以檢查記憶體管理器指標。此外，也可以在 Apple 平台上追蹤 Kotlin 的記憶體消耗情況。

#### 檢查記憶體洩漏 {id="check-for-memory-leaks"}

若要存取記憶體管理器指標，請呼叫 `kotlin.native.internal.GC.lastGCInfo()`。此方法會傳回垃圾收集器上次執行的統計資料。這些統計資料可用於：

* 偵錯使用全域變數時的記憶體洩漏
* 執行測試時檢查是否有洩漏

```kotlin
import kotlin.native.internal.*
import kotlin.test.*

class Resource

val global = mutableListOf<Resource>()

@OptIn(ExperimentalStdlibApi::class)
fun getUsage(): Long {
    GC.collect()
    return GC.lastGCInfo!!.memoryUsageAfter["heap"]!!.totalObjectsSizeBytes
}

fun run() {
    global.add(Resource())
    // 如果移除下一行，測試將會失敗
    global.clear()
}

@Test
fun test() {
    val before = getUsage()
    // 使用獨立的函式以確保所有暫存物件均已清除
    run()
    val after = getUsage()
    assertEquals(before, after)
}
```

#### 在 Apple 平台上追蹤記憶體消耗 {id="track-memory-consumption-on-apple-platforms"}

在 Apple 平台上偵錯記憶體問題時，你可以查看 Kotlin 程式碼預留了多少記憶體。
Kotlin 的份額會標記有識別符號，並可透過 Xcode Instruments 中的 VM Tracker 等工具進行追蹤。

此功能僅適用於預設的 Kotlin/Native 記憶體配置器，且必須滿足以下**所有**條件：

* **啟用標記（Tagging enabled）**。記憶體應標記有有效的識別符號。Apple 建議使用 240 到 255 之間的數字；預設值為 246。

  如果你設定了 `kotlin.native.binary.mmapTag=0` Gradle 屬性，標記功能將會停用。

* **使用 mmap 進行分配（Allocation with mmap）**。配置器應使用 `mmap` 系統呼叫將檔案對應至記憶體中。

  如果你設定了 `kotlin.native.binary.disableMmap=true` Gradle 屬性，預設配置器將使用 `malloc` 代替 `mmap`。

* **啟用分頁（Paging enabled）**。應啟用分配的分頁機制（緩衝）。

  如果你設定了 [`kotlin.native.binary.pagedAllocator=false`](#disable-allocator-paging) Gradle 屬性，記憶體將改為按個別物件進行預留。

### 調整記憶體消耗 {id="adjust-memory-consumption"}

如果你遇到異常偏高的記憶體消耗，請嘗試以下解決方案：

#### 更新 Kotlin {id="update-kotlin"}

將 Kotlin 更新至最新版本。我們持續在改進記憶體管理器，因此即使只是單純更新編譯器，也可能改善記憶體消耗情況。

#### 停用配置器分頁 {id="disable-allocator-paging"}
<primary-label ref="experimental-opt-in"/>

你可以停用分配的分頁機制（緩衝），讓記憶體配置器按個別物件預留記憶體。
在某些情況下，這有助於滿足嚴格的記憶體限制，或降低應用程式啟動時的記憶體消耗。

若要這樣做，請在你的 `gradle.properties` 檔案中設定以下選項：

```none
kotlin.native.binary.pagedAllocator=false
```

> 停用配置器分頁後，將無法[在 Apple 平台上追蹤記憶體消耗](#track-memory-consumption-on-apple-platforms)。
> 
{style="note"}

#### 啟用 Latin-1 字串支援 {id="enable-support-for-latin-1-strings"}
<primary-label ref="experimental-opt-in"/>

預設情況下，Kotlin 中的字串使用 UTF-16 編碼儲存，每個字元由兩個位元組表示。
在某些情況下，這會導致字串在二進制檔中佔用的空間是原始碼的兩倍，讀取資料時佔用的記憶體也是兩倍。

為了縮減應用程式的二進制檔案大小並調整記憶體消耗，你可以啟用對 Latin-1 編碼字串的支援。
[Latin-1 (ISO 8859-1)](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) 編碼僅需一個位元組即可表示前 256 個 Unicode 字元中的每一個字元。

若要啟用此功能，請在你的 `gradle.properties` 檔案中設定以下選項：

```none
kotlin.native.binary.latin1Strings=true
```

啟用 Latin-1 支援後，只要所有字元都落在其範圍內，字串就會以 Latin-1 編碼儲存。
否則，將使用預設的 UTF-16 編碼。

> 雖然該功能處於實驗階段（Experimental），但 cinterop 擴充函式 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html)、
> [`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 和
> [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 的效率會降低。
> 每次對它們的呼叫都可能觸發自動將字串轉換為 UTF-16。
> 
{style="note"}

如果這些選項都無法解決問題，請在 [YouTrack](https://kotl.in/issue) 中建立問題回報。

## 背景中的單元測試 {id="unit-tests-in-the-background"}

在單元測試中，沒有任何機制會處理主執行緒佇列，因此除非經過模擬（mocked），否則請勿使用 `Dispatchers.Main`。模擬可以透過呼叫 `kotlinx-coroutines-test` 中的 `Dispatchers.setMain` 來完成。

如果你沒有依賴 `kotlinx.coroutines`，或者由於某些原因 `Dispatchers.setMain` 無法正常運作，請嘗試使用以下因應措施來實作測試啟動器：

```kotlin
package testlauncher

import platform.CoreFoundation.*
import kotlin.native.concurrent.*
import kotlin.native.internal.test.*
import kotlin.system.*

@OptIn(ObsoleteWorkersApi::class)
fun mainBackground(args: Array<String>): Unit = withWorker("main-background") {
    executeAfter(0L) {
        @OptIn(kotlin.experimental.ExperimentalNativeApi::class)
        val result = testLauncherEntryPoint(args)
        exitProcess(result)
    }
    CFRunLoopRun()
    error("CFRunLoopRun should never return")
}
```
{initial-collapse-state="collapsed" collapsible="true"}

接著，使用 `-e testlauncher.mainBackground` 編譯器選項編譯測試二進制檔。

## 後續步驟 {id="what-s-next"}

* [從舊版記憶體管理器遷移](native-migration-guide.md)
* [查看與 Swift/Objective-C ARC 整合的詳細資訊](native-arc-integration.md)