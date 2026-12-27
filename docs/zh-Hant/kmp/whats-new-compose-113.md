[//]: # (title: Compose Multiplatform 1.13.0 的新功能)

以下是此版本的重要更新：

* [在 SwiftUI 與 UIKit 中依內容調整 Compose Multiplatform 視圖大小](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [在 iOS 上儲存與自動填入密碼](#saving-and-autofilling-passwords)
* [WebGL 互通性](#webgl-interop)
* [使用 AppCDS 和 AOT 實現更快的桌面端啟動速度](#faster-desktop-startup-with-appcds-or-aot)

您可以在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0) 上找到此版本的完整變更清單。

有關特定組件版本的詳細資訊，請參閱[相依性](#dependencies)小節。
有關此版本包含的 AndroidX Compose 執行階段版本的變更，請參閱 [`androidx.compose.runtime` 版本資訊](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)。

## 破壞性變更與遷移注意事項 {id="breaking-changes-and-migration-notes"}

### 移除 `compose.web.targets(...)` {id="removed-compose-web-targets"}

已從 Compose Multiplatform Gradle 外掛程式中移除已棄用的 `compose.web.targets(...)` API。

### 棄用 `compose.desktop.currentOs` {id="deprecated-compose-desktop-currentos"}

`compose.desktop.currentOs` 相依性別名已棄用。
請直接宣告程式碼所使用的各個 Compose 模組。例如，若要使用 Compose UI，請新增以下相依性：

```kotlin
implementation("org.jetbrains.compose.ui:ui:1.13.0")
```

若您的程式碼也直接使用 Foundation 或 Material，請分別新增 `org.jetbrains.compose.foundation:foundation:1.13.0`
或 `org.jetbrains.compose.material:material:1.13.0`。

Compose 建置產物包含所有受支援桌面端作業系統的二進位檔案，而在打包時會移除未針對目標作業系統的二進位檔案。

### 其他遷移變更 {id="other-migration-changes"}

* Skottie 不再與 Compose Multiplatform 隨附打包。若要使用它，請將 `org.jetbrains.skiko:skiko-skottie`
  新增至 `commonMain`；對於桌面端目標，請將
  `org.jetbrains.skiko:skiko-skottie-awt-runtime-all` 新增至 `desktopMain`。
* `AlignedToScreen` 已重新命名為 `AlignedToScreenAvailableBounds`，`CenteredOnScreen` 已重新命名為
  `CenteredInScreenBounds`。新的置中行為會忽略系統 insets。
  若要保留先前的放置方式，請使用 `WindowPositionProvider.AlignedToScreenAvailableBounds(Alignment.Center)`。
* 若您的程式庫使用了實驗性的 `DragAndDropTransferAction` API，請根據 Compose Multiplatform
  1.13.0 重新編譯，因為該 API 包含二進位不相容的變更。
* 最低 Android SDK 版本現為 24，且 Android 專案需要 `compileSdk` 37.1。
* 預設情況下，JRE 字型已從桌面端發行套件中移除。設定 `stripJreFonts = false` 可保留它們。
* Kotlin 相容性需求已變更：Kotlin/Native 請使用 Kotlin 2.4.0 或更高版本；Kotlin/JS 和 Kotlin/Wasm 請使用 Kotlin 2.4.20
  或更高版本。

## 跨平台 {id="across-platforms"}

### API 提升至穩定版 (Stable) {id="apis-promoted-to-stable"}

先前 Compose Multiplatform 版本中處於[實驗性 (Experimental)](supported-platforms.md#general-kotlin-stability-levels) 的幾項功能現已成為[穩定版 (Stable)](supported-platforms.md#general-kotlin-stability-levels)。
您不再需要選擇加入 (opt in) 即可使用它們：

* 在 iOS 上建立 `ComposeUIView()` 並透過 `ComposeUIViewConfiguration` 進行配置。
* [使用 `ComposeViewportConfiguration` 為 Web 配置 `ComposeViewport()`](compose-css-styles.md)。
* [使用 `preload` API 預先載入 Web 資源](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

### 縮小 Web 與桌面端的發行套件大小 {id="smaller-distribution-sizes-for-web-and-desktop"}

在 1.13.0 版本中，Compose Multiplatform 進一步最佳化了發行套件的大小：
* 對於 Web，組建使用了更小的 `skiko.wasm` 執行階段，每個複本從 8.6 MB 縮減至 7.4 MB。
* 對於桌面端：
  * 在打包過程中會移除未針對目標的桌面端二進位檔案。
    例如，macOS arm64 建置產物不再隨附打包 x86_64 變形。
  * 當使用隨附字型的 JRE 進行打包時，這些字型會被移除。
    您可以透過在 Gradle 配置的 `compose.desktop.application.nativeDistributions {}` 區塊中將 `stripJreFonts` 設定為 `false`
    來停用此最佳化。

## iOS {id="ios"}

### 在 SwiftUI 與 UIKit 中依內容調整 Compose Multiplatform 視圖大小 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

嵌入在 SwiftUI 或 UIKit 版面配置中的 Compose Multiplatform 視圖現在可以根據可用空間回報偏好大小。
原生容器可以使用此大小來容納 Compose 內容，例如
在保持寬度固定的同時調整視圖的高度，反之亦然。

Compose Multiplatform 視圖預設使用 `PreferredSizeReportingStrategy.SizeThatFits`。
在 UIKit 中，您不需要額外的大小配置。

在 SwiftUI 中，於執行 iOS 16 或更新版本的裝置上可保留此預設值。
對於在較舊 iOS 版本上運行的 SwiftUI，請使用 `PreferredSizeReportingStrategy.IntrinsicContentSize`
並手動提供尺寸建議 (sizing proposals)。

有關設定說明與範例，請參閱：

* [SwiftUI 中依內容調整大小](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit 中依內容調整大小](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### 儲存與自動填入密碼 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 由於已知問題，此功能在 Compose Multiplatform 1.13.0 中僅提供部分支援。
> 完整支援將於 Compose Multiplatform 1.13.1 中推出。
>
{style="note"}

在 iOS 上，Compose Multiplatform 現在可以顯示原生提示以儲存登入憑據，並自動填入 Compose 文字欄位。
請確保使用者名稱和密碼欄位都保留在螢幕上，以便 iOS 能將該表單辨識為登入表單。

例如，以下程式碼建立了一個支援 iOS 密碼儲存與自動填入的簡單登入表單：

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

有關詳細資訊，請參閱 [iOS 專屬的文字輸入選項](compose-ios-text-input.md#save-and-autofill-login-credentials)。

## Web {id="web"}

### WebGL 互通性 {id="webgl-interop"}
<primary-label ref="Experimental"/>

Compose Multiplatform 現在提供了一個實驗性 API，用於將 [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
圖形整合到 Web 應用程式的 Compose UI 中。
使用它可繪製自訂著色器效果與動畫，或整合現有的 JavaScript 算繪器（例如 three.js）
來顯示 3D 場景。

該 API 引進了 `WebGLRenderTarget`，用於將 WebGL 圖形算繪為 Compose 可以顯示的紋理 (texture)。
您可以使用與 Compose 共用的 WebGL 上下文在此紋理中進行繪製。
算繪出的圖形會與 Compose 控制項及重疊層 (overlays) 一起顯示，並且可以在每個動畫影格上更新。
Compose 修飾符 (modifiers) 讓您能夠管理和自訂內容在 UI 中的呈現方式。

有關詳細資訊，請參閱 [WebGL 互通性](compose-webgl-interop.md)。

### Web 上的系統視窗 insets {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Web 版 Compose Multiplatform 現在透過標準的 `WindowInsets` API 支援系統視窗 insets。
您的 UI 可以實作滿版 (edge-to-edge) 算繪，同時兼顧包含螢幕挖孔與螢幕鍵盤在內的安全區域。

若要啟用此功能，請在 `ComposeViewport` 配置中將 `enableBrowserWindowInsets` 設定為 `true`。
使用標準的 inset 修飾符來調整版面配置：

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

您也可以直接透過 `WindowInsets.safeDrawing` 和 `WindowInsets.ime` 等 API 存取 insets。

若要進行滿版算繪，請在頁面的 viewport `meta` 標籤中新增 `viewport-fit=cover`：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> 若沒有 `viewport-fit=cover`，瀏覽器會套用安全區域間距 (padding) 並回報為零安全區域 insets。
> 如果在沒有此設定的情況下啟用了瀏覽器視窗 insets，Compose Multiplatform 將記錄一則警告日誌。

### Web 上可設定的字型備援 {id="configurable-font-fallback-on-web"}

在先前的版本中，我們針對應用程式字型未涵蓋的字元引進了[自動字型備援 (automatic font fallback)](compose-web-resources.md#automatic-font-fallback)。
此版本可讓您選擇備援字型的來源或停用自動下載。

預設情況下，Compose Multiplatform 會從 [Google Fonts](https://fonts.gstatic.com/s/) 下載備援字型。
若要使用其他來源，請在視窗配置中設定 `fontFallbackUrl`：

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = "https://custom.fonts.com" }
) {
    BasicText("გამარჯობა")
}
```

若要停用自動字型備援，請將 `fontFallbackUrl` 設定為 `null`：

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = null }
) {
    BasicText("გამარჯობა")
}
```

## 桌面端 {id="desktop"}

### 使用 AppCDS 或 AOT 實現更快的桌面端啟動速度 {id="faster-desktop-startup-with-appcds-or-aot"}

Compose Multiplatform 現在針對桌面端應用程式支援 [Application Class-Data Sharing (AppCDS)](https://openjdk.org/jeps/310) 以及
[提前 (AOT) 快取](https://openjdk.org/jeps/514)。
兩種選項均使用封存檔 (archive) 來減少啟動時間。

在小型示範應用程式的效能基準測試中，`AotPrebuild` 模式相較於未使用 AOT 減少了啟動時間：

| 平台                          | 冷啟動                         | 暖啟動（第二次執行）           |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms（提升 4.8 倍）| 936 ms → 437 ms（提升 2.1 倍） |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms（提升 2.1 倍）| 1330 ms → 656 ms（提升 2.0 倍）|

這些度量涵蓋從啟動處理程序到顯示視窗的時間。
結果取決於具體應用程式與環境。
對於 AOT 啟動最佳化，我們建議使用最新的 [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) 版本。

若要啟用啟動選項，請在 `build.gradle.kts` 檔案中設定 `aot {}` 區塊：

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        buildTypes.release.aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

有關可用模式、JDK 需求以及訓練執行 (training runs)，請參閱
[使用 AppCDS 和 AOT 縮短啟動時間](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)。

### macOS 與 Windows 上更流暢的視窗大小調整 {id="smoother-window-resizing-on-macos-and-windows"}

在 macOS 上使用 Metal 或在 Windows 上使用 DirectX 時，Compose Multiplatform 現在支援更流暢的互動式視窗大小調整。
算繪與視窗大小調整保持同步，從而減少卡頓並避免視窗邊緣出現白條。

若要啟用此行為，請在顯示任何視窗之前將算繪器的系統屬性設定為 `true`。
可以使用 `System.setProperty()` 或 JVM `-D` 旗標來進行設定：

* 使用 Metal 的 macOS：`skiko.rendering.macos.metalSynchronousLiveResize`
* 使用 DirectX 的 Windows：`skiko.rendering.windows.direct3DSynchronousLiveResize`

此功能需要 Compose 內容填滿整個視窗。

## 相依性 {id="dependencies"}

| 程式庫             | Maven 座標                                                             | 基於 Jetpack 版本                                                                                                                    |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.13.0`                        | [Runtime 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.13.0)                                     |
| UI                 | `org.jetbrains.compose.ui:ui*:1.13.0`                                  | [UI 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.13.0)                                               |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.13.0`                  | [Foundation 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.13.0)                               |
| Material           | `org.jetbrains.compose.material:material*:1.13.0`                      | [Material 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-material#1.13.0)                                   |
| Material3          | `org.jetbrains.compose.material3:material3*:1.13.0`                    | [Material3 1.5.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0)                                   |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.4.0-alpha01`     | [Material3 Adaptive 1.4.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.4.0-alpha03) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0`                  | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0)                                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.10.0`                | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0)                                       |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0`               | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0)                                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)                              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                                          |