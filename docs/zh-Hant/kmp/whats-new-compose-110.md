[//]: # (title: Compose Multiplatform 1.10.3 的新功能)

以下是本次功能版本的重點特色：

 * [統一的 `@Preview` 註解](#unified-preview-annotation)
 * [支援 Navigation 3](#support-for-navigation-3)
 * [隨附 Compose Hot Reload](#compose-hot-reload-integration)

您可以在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.10.0) 上找到此版本的完整變更清單。
有關特定組建版本的詳細資訊，請參閱[相依性](#dependencies)小節。

## 破壞性變更與棄用 {id="breaking-changes-and-deprecations"}

### 已棄用的相依性別名 {id="deprecated-dependency-aliases"}

Compose Multiplatform Gradle 外掛程式所支援的相依性別名（`compose.ui` 等）自 1.10.0-beta01 版本起已棄用。
我們建議您在版本目錄 (version catalogs) 中新增直接的程式庫參照。
對應的棄用通知中會提供具體的參照建議。

這項變更應該會使 Compose Multiplatform 程式庫的相依性管理更加透明。
未來，我們希望能為 Compose Multiplatform 提供 BOM，以簡化相容版本的設定。

### 已棄用的 `PredictiveBackHandler()` {id="deprecated-predictivebackhandler"}

Compose Multiplatform 先前引進了 `PredictiveBackHandler()` 函式，將原生 Android 返回導覽手勢帶到其他平台。
隨著 Navigation 3 的發佈，舊的實作已被棄用，改為採用新的 [Navigation Event](https://developer.android.com/jetpack/androidx/releases/navigationevent) 程式庫及其 API。
具體來說，您現在應該使用包裝了更通用的 `NavigationEventHandler()` 實作的全新 `NavigationBackHandler()` 函式，而非使用 `PredictiveBackHandler()` 函式。

最簡單的遷移方式如下所示：

<compare type="top-bottom">
    <code-block lang="kotlin" code="         PredictiveBackHandler(enabled = true) { progress -&gt;&#10;            try {&#10;                progress.collect { event -&gt;&#10;                    // Animate the back gesture progress&#10;                }&#10;                // Process the completed back gesture&#10;            } catch(e: Exception) {&#10;                // Process the canceled back gesture&#10;            }&#10;        }"/>
    <code-block lang="kotlin" code="        // Use an empty state as a stub to satisfy the required argument&#10;        val navState = rememberNavigationEventState(NavigationEventInfo.None)&#10;        NavigationBackHandler(&#10;            state = navState,&#10;            isBackEnabled = true,&#10;            onBackCancelled = {&#10;                // Process the canceled back gesture&#10;            },&#10;            onBackCompleted = {&#10;              // Process the completed back gesture&#10;            }&#10;        )&#10;        LaunchedEffect(navState.transitionState) {&#10;            val transitionState = navState.transitionState&#10;            if (transitionState is NavigationEventTransitionState.InProgress) {&#10;                val progress = transitionState.latestEvent.progress&#10;                // Animate the back gesture progress&#10;            }&#10;        }"/>
</compare>

說明：

* `state` 參數是強制的：`NavigationEventInfo` 旨在保存有關 UI 狀態的上下文資訊。如果您目前沒有任何資訊需要儲存，可以使用 `NavigationEventInfo.None` 作為虛設常式。
* `onBack` 參數已拆分為 `onBackCancelled` 和 `onBackCompleted`，因此您不需要單獨追蹤已取消的手勢。
* `NavigationEventState.transitionState` 屬性有助於追蹤實體手勢的進度。

有關實作的詳細資訊，請參閱 [Navigation Event API 參考文件中的 NavigationEventHandler 頁面](https://developer.android.com/reference/kotlin/androidx/navigationevent/NavigationEventHandler)。

### 最低 Kotlin 版本要求提高 {id="minimum-kotlin-version-increased"}

如果您的專案包含原生或 Web 目標，最新功能需要升級至 Kotlin 2.2.20。

## 跨平台 {id="across-platforms"}

### 統一的 `@Preview` 註解 {id="unified-preview-annotation"}

我們統一了跨平台的預覽做法。
您現在可以在 `commonMain` 原始碼集中使用 `androidx.compose.ui.tooling.preview.Preview` 註解。

所有其他註解（例如 `org.jetbrains.compose.ui.tooling.preview.Preview` 以及桌面專屬的 `androidx.compose.desktop.ui.tooling.preview.Preview`）均已棄用。

### 互通檢視的自動調整大小 {id="autosizing-interop-views"}

Compose Multiplatform 現在支援桌面與 iOS 上的原生互通元素自動調整大小。
這些元素現在可以根據其內容自適應版面配置，無需手動計算精確大小或預先指定固定尺寸。

* 在桌面上，`SwingPanel` 會根據內嵌組件的最小、慣用及最大大小自動調整其大小。
* 在 iOS 上，UIKit 互通檢視現在支援根據檢視的適合大小（固有內容大小，intrinsic content size）調整大小。
  這使得包裹 SwiftUI 檢視（透過 `UIHostingController`）以及不依賴 `NSLayoutConstraints` 的基本 `UIView` 子類別能夠正確運作。

### 穩定的 `Popup` 與 `Dialog` 屬性 {id="stable-popup-and-dialog-properties"}

`DialogProperties` 中的以下屬性已提升為穩定版，不再處於實驗階段：
`usePlatformInsets`、`useSoftwareKeyboardInset` 以及 `scrimColor`。

同樣地，`PopupProperties` 中的 `usePlatformDefaultWidth` 與 `usePlatformInsets` 屬性也已提升為穩定版。

沒有 `PopupProperties` 參數的 `Popup` 多載其棄用層級已變更為 `ERROR`，以強制使用更新後的 API。

### Skia 更新至 Milestone 138 {id="skia-updated-to-milestone-138"}

Compose Multiplatform 透過 Skiko 使用的 Skia 版本已更新至 Milestone 138。

先前使用的 Skia 版本為 Milestone 132。
您可以在[版本資訊](https://skia.googlesource.com/skia/+/refs/heads/chrome/m138/RELEASE_NOTES.md)中查看這些版本之間的變更。

### 支援 Navigation 3 {id="support-for-navigation-3"}
<primary-label ref="Experimental"/>

Navigation 3 是專為搭配 Compose 使用而設計的全新導覽程式庫。
有了 Navigation 3，您可以完全控制返回堆疊，往返目的地的導覽就如同在清單中新增或移除項目一樣簡單。
您可以在 [Navigation 3 文件](https://developer.android.com/guide/navigation/navigation-3)以及發佈公告的[部落格文章](https://android-developers.googleblog.com/2025/05/announcing-jetpack-navigation-3-for-compose.html)中了解新的指導原則與決策。

Compose Multiplatform 1.10.0-beta01 為在非 Android 目標上使用新導覽 API 提供了 Alpha 支援。
發佈的多平台構件包括：

* Navigation 3 UI 程式庫，`org.jetbrains.androidx.navigation3:navigation3-ui`
* Navigation 3 的 ViewModel，`org.jetbrains.androidx.lifecycle:lifecycle-viewmodel-navigation3`
* Navigation 3 的 Material 3 自適應版面配置，`org.jetbrains.compose.material3.adaptive:adaptive-navigation3`

您可以在從原始 Android 存儲庫鏡像過來的 [nav3-recipes](https://github.com/terrakok/nav3-recipes) 範例中找到多平台 Navigation 3 實作範例。

部分平台專屬的實作細節：

* 在 iOS 上，您現在可以使用 [EndEdgePanGestureBehavior](https://github.com/JetBrains/compose-multiplatform-core/pull/2519) 選項（預設為 `Disabled`）來管理結束側邊緣（end edge）[平移手勢 (pan gestures)](https://developer.apple.com/documentation/uikit/handling-pan-gestures) 的導覽。
  這裡的「結束側邊緣」在從左到右 (LTR) 介面中是指螢幕右緣，在從右到左 (RTL) 介面中則指螢幕左緣。
  起始側邊緣與結束側邊緣相對，並且一律綁定至返回手勢。
* 在 Web 應用程式中，於桌面瀏覽器中按下 **Esc** 鍵現在會將使用者帶回上一頁畫面（並關閉對話方塊、快顯視窗以及某些小工具，如 Material 3 的 `SearchBar`），就像在桌面應用程式中一樣。
* 對[瀏覽器歷程記錄導覽](compose-navigation-routing.md#support-for-browser-navigation-in-web-apps)及在網址列中使用目的地的支援，將不會在 Compose Multiplatform 1.10 中擴展至 Navigation 3。
  這已推遲至多平台程式庫的後續版本。

## iOS {id="ios"}

### 視窗邊襯區 (Window insets) {id="window-insets"}

Compose Multiplatform 現在支援 `WindowInsetsRulers`，提供根據視窗邊襯區（例如狀態列、導覽列或螢幕鍵盤）定位 UI 元素並調整其大小的功能。

這種管理視窗邊襯區的新方法使用單一實作來擷取平台專屬的視窗邊襯區資料。
這表示 `WindowInsets` 與 `WindowInsetsRulers` 均使用通用機制來保持一致的邊襯區管理。

> 先前，`WindowInsets.Companion.captionBar` 未標記為 `@Composable`。
> 我們新增了 `@Composable` 屬性，使其行為在跨平台間保持一致。
> 
{style="note"}

### 改進的輸入法 (IME) 設定 {id="improved-ime-configuration"}

繼 [1.9.0 中引進](whats-new-compose-190.md#ime-options)的 iOS 專屬輸入法自訂功能之後，此版本新增了用於透過 `PlatformImeOptions` 設定文字輸入檢視的全新 API。

這些新 API 允許在欄位獲得焦點並觸發 IME 時自訂輸入介面：

 * `UIResponder.inputView` 指定自訂輸入檢視以取代預設的系統鍵盤。
 * `UIResponder.inputAccessoryView` 定義在啟用 IME 時附加至系統鍵盤或自訂 `inputView` 的自訂輔助檢視 (accessory view)。

### 互通檢視的覆疊放置 {id="overlay-placement-for-interop-views"}
<primary-label ref="Experimental"/>

您現在可以使用實驗性的 `placedAsOverlay` 旗標將 `UIKitView` 與 `UIKitViewController` 檢視置於 Compose UI 之上。
此旗標允許互通檢視支援透明背景與原生著色器效果。

若要將互通檢視轉譯為覆疊層，請使用 `@OptIn(ExperimentalComposeUiApi::class)` 註解，並在 `UIKitInteropProperties` 中將 `placedAsOverlay` 參數設定為 `true`：

```kotlin
UIKitViewController(
    modifier = modifier,
    update = {},
    factory = { factory.createNativeMap() },
    properties = UIKitInteropProperties(placedAsOverlay = true)
)
```

請記住，此配置會將檢視轉譯在 Compose UI 圖層的最上方；
因此，在視覺上它將遮蓋位於同一區域的任何其他可組合項 (composable)。

## Web {id="web"}

### 資源快取 {id="resource-caching"}
<primary-label ref="Experimental"/>

Compose Multiplatform 現在使用 [Web Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache) 來快取靜態資源與字串資源的成功回應。
這種方法避免了與瀏覽器預設快取相關的延遲，預設快取會透過重複的 HTTP 請求驗證儲存的內容，在低頻寬連線下可能特別緩慢。
每次啟動應用程式或重新整理頁面時，該快取都會被清除，以確保資源與應用程式的目前狀態保持一致。

有關詳細資訊，請參閱[拉取請求 (PR)](https://github.com/JetBrains/compose-multiplatform/pull/5379)與[快取 Web 資源](compose-web-resources.md#caching-web-resources)文件。

## 桌面 {id="desktop"}

### Compose Hot Reload 整合 {id="compose-hot-reload-integration"}

Compose Hot Reload 外掛程式現在已隨附於 Compose Multiplatform Gradle 外掛程式中。
您不再需要單獨設定 Hot Reload 外掛程式，因為以桌面為目標的 Compose Multiplatform 專案已預設啟用該功能。

這對明確宣告 Compose Hot Reload 外掛程式的專案意味著：

 * 您可以安全地移除該宣告，以使用 Compose Multiplatform Gradle 外掛程式所提供的版本。
 * 如果您選擇保留特定版本的宣告，將使用該版本而非隨附的版本。

隨附的 Compose Hot Reload Gradle 外掛程式要求的最低 Kotlin 版本為 2.1.20。
如果偵測到較舊的 Kotlin 版本，熱重載功能將會停用。

## Gradle {id="gradle"}

### 支援 AGP 9.0.0 {id="support-for-agp-9-0-0"}

Compose Multiplatform 推出了對 Android Gradle Plugin (AGP) 9.0.0 版的支援。
為確保與新版 AGP 的相容性，請確保您已升級至 Compose Multiplatform 1.9.3 或 1.10.0。

為了長期來看讓更新過程更加順暢，我們建議變更您的專案結構以使用專用的 Android 應用程式模組。

## 相依性 {id="dependencies"}

| 程式庫 | Maven 座標 | 基於 Jetpack 版本 |
|---|---|---|
| Runtime | `org.jetbrains.compose.runtime:runtime*:1.10.3` | [Runtime 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.10.5) |
| UI | `org.jetbrains.compose.ui:ui*:1.10.3` | [UI 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.10.5) |
| Foundation | `org.jetbrains.compose.foundation:foundation*:1.10.3` | [Foundation 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.10.5) |
| Material | `org.jetbrains.compose.material:material*:1.10.3` | [Material 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-material#1.10.5) |
| Material3 | `org.jetbrains.compose.material3:material3*:1.10.0-alpha05` | [Material3 1.5.0-alpha08](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0-alpha08) |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.3.0-alpha02` | [Material3 Adaptive 1.3.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.3.0-alpha03) |
| Lifecycle | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.10.0` | [Lifecycle 2.10.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.10.0) |
| Navigation | `org.jetbrains.androidx.navigation:navigation-*:2.9.2` | [Navigation 2.9.7](https://developer.android.com/jetpack/androidx/releases/navigation#2.9.7) |
| Navigation3 | `org.jetbrains.androidx.navigation3:navigation3-*:1.0.0-alpha06` | [Navigation3 1.0.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.0.0) |
| Navigation Event | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.0.1` | [Navigation Event 1.0.2](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.0.2) |
| Savedstate | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0` | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0) |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1` | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1) |