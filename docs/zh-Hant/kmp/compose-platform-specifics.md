[//]: # (title: 不同平台上的預設 UI 行為)

Compose Multiplatform 旨在協助你建構在不同平台上行為盡可能一致的應用程式。
在本頁中，你可以了解使用 Compose Multiplatform 為不同平台編寫共享 UI 程式碼時，應預期會遇到的不可避免的差異或暫時性妥協。

## 專案結構 {id="project-structure"}

無論你的目標平台為何，每個平台都需要一個專屬的入口點：

* 對於 Android，即 `Activity`，其職責是顯示來自通用程式碼的主 composable。
* 對於 iOS 應用程式，即用於初始化應用程式的 `@main` 類別或結構。
* 對於 JVM 應用程式，即啟動應用程式並執行主要通用 composable 的 `main()` 函式。
* 對於 Kotlin/JS 或 Kotlin/Wasm 應用程式，即將主要通用程式碼 composable 附加到網頁的 `main()` 函式。

應用程式所需的某些平台專屬 API 可能不具備多平台支援，你必須在平台專屬的原始碼集中實作對這些 API 的呼叫。
在進行實作之前，不妨查看 [klibs.io](https://klibs.io/)，這是一個 JetBrains 專案，旨在全面收錄所有可用的 Kotlin Multiplatform 程式庫。
目前已有多個可用於網路程式碼、資料庫、協同程式等領域的程式庫。

## 輸入法 {id="input-methods"}

### 軟體鍵盤 {id="software-keyboards"}

各平台處理軟體鍵盤的方式可能略有不同，包括當文字欄位處於作用中時鍵盤出現的方式。

Compose Multiplatform 採用了 [Compose 視窗 insets 處理方式](https://developer.android.com/develop/ui/compose/system/insets)，並在 iOS 上對其進行模擬以配合[安全區域 (safe areas)](https://developer.apple.com/documentation/UIKit/positioning-content-relative-to-the-safe-area)。
取決於你的實作方式，軟體鍵盤在 iOS 上的定位可能會有些許不同。
請務必在兩個平台上確認鍵盤不會遮擋到重要的 UI 元素。

### 觸控與滑鼠支援 {id="touch-and-mouse-support"}

目前的桌面端實作將所有指標操作均解讀為滑鼠手勢，因此不支援多點觸控手勢。
例如，在適用於桌面的 Compose Multiplatform 中無法實作常見的雙指捏合縮放手勢，因為它需要同時處理兩點觸控。

## UI 行為與外觀 {id="ui-behavior-and-appearance"}

### 平台專屬功能 {id="platform-specific-functionality"}

某些常見的 UI 元素未被 Compose Multiplatform 涵蓋，無法使用該架構進行自訂。
因此，你應預期它們在不同平台上的外觀會有所不同。

原生彈出檢視 (pop-up views) 就是一個例子：
當你在 Compose Multiplatform 文字欄位中選取文字時，預設建議的操作（例如 **Copy** 或 **Translate**）會取決於應用程式執行的平台。

### 捲動物理特性 {id="scroll-physics"}

對於 Android 和 iOS，捲動手感與平台保持一致。
對於桌面端，捲動支援僅限於滑鼠滾輪（如[觸控與滑鼠支援](#touch-and-mouse-support)中所述）。

### Interop 檢視 {id="interop-views"}

如果你想在通用 composable 中嵌入原生檢視，反之亦然，你需要熟悉 Compose Multiplatform 所支援的平台專屬機制。

對於 iOS，有分別針對 [SwiftUI](compose-swiftui-integration.md) 和 [UIKit](compose-uikit-integration.md) 互通程式碼的獨立指南。

對於桌面端，Compose Multiplatform 支援 [Swing 互通性](compose-desktop-swing-interoperability.md)。

對於 Web，Compose Multiplatform 支援 [HTML 元素嵌入](whats-new-compose-190.md#new-api-for-embedding-html-content)與 [WebGL 互通性](compose-webgl-interop.md)。

### 返回手勢 {id="back-gesture"}

Android 裝置預設支援返回手勢，每個畫面都會以某種方式回應 **Back** 按鈕。

在 iOS 上，預設沒有返回手勢，儘管鼓勵開發人員實作類似功能以滿足使用者體驗的預期。
適用於 iOS 的 Compose Multiplatform 預設支援返回手勢，以模擬 Android 功能。

在桌面端，Compose Multiplatform 使用 **Esc** 鍵作為預設的返回觸發鍵。

詳細資訊請參閱[返回手勢](compose-navigation.md#back-gesture)章節。

### 文字 {id="text"}

在文字方面，Compose Multiplatform 不保證不同平台之間能夠達到像素級（pixel-perfect）的完全一致：

* 如果你沒有明確設定字型，各個系統會為你的文字指派不同的預設字型。
* 即使使用相同的字型，各平台特有的字元消除鋸齒機制也可能導致明顯的差異。

這對使用者體驗不會產生顯著影響。相反地，預設字型在各個平台上都能如預期呈現。
然而，像素差異可能會干擾例如螢幕截圖測試等作業。

<!-- this should be covered in benchmarking, not as a baseline Compose Multiplatform limitation 
### 初始效能 {id="initial-performance"}

在 iOS 上，與 Android 相比，你可能會注意到個別畫面的初始效能有所延遲。
這可能是因為 Compose Multiplatform 會按需編譯 UI 著色器。
因此，如果特定著色器尚未快取，編譯它可能會延遲場景的轉譯。

此問題僅影響每個畫面的首次啟動。
一旦所有必要的著色器都已快取，後續的啟動將不會因編譯而延遲。
-->

## 開發人員體驗 {id="developer-experience"}

### 預覽 {id="previews"}

_預覽 (Previews)_ 是帶有 `@Preview` 註解的 composable 的版面配置呈現，可在 IntelliJ IDEA 和 Android Studio 中與共享 UI 程式碼並排呈現。

預覽需要具備明確相依性的特定專案配置。
請參閱 [Compose UI 預覽](compose-previews.md)以了解如何在專案中啟用預覽。

### 熱重載 {id="hot-reload"}

_熱重載 (Hot reload)_ 是指應用程式無需額外輸入即可即時反映程式碼變更。
在 Compose Multiplatform 中，熱重載功能僅適用於 JVM（桌面）目標。
不過，你可以在切換到目標平台進行微調之前，使用它來快速疑難排解問題。

若要了解更多，請參閱我們的 [Compose 熱重載](compose-hot-reload.md)文章。

## 後續內容 {id="what-s-next"}

閱讀更多關於以下組建的 Compose Multiplatform 實作：
  * [資源](compose-multiplatform-resources.md)
  * [生命週期](compose-lifecycle.md)
  * [多平台 ViewModel](compose-viewmodel.md)
  * [導覽與路由](compose-navigation-routing.md)