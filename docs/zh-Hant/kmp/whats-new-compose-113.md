[//]: # (title: Compose Multiplatform %org.jetbrains.compose-eap% 的新功能)

以下是本次 EAP 版本的重要亮點：

* [在 SwiftUI 與 UIKit 中基於內容大小調整 Compose Multiplatform 檢視](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [在 iOS 上儲存與自動填入密碼](#saving-and-autofilling-passwords)
* [WebGL 互通性](#webgl-interop)
* [透過 AppCDS 與 AOT 選項實現更快的桌面應用程式啟動](#faster-desktop-startup-with-appcds-or-aot)

您可以在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0-beta01) 上找到此版本的完整變更清單。

有關特定組件版本的詳細資訊，請參閱[相依性](#dependencies)小節。
關於此版本中包含的 AndroidX Compose runtime 版本變更，請參閱 [`androidx.compose.runtime` 版本資訊](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)。

## 跨平台 {id="across-platforms"}

先前 Compose Multiplatform 版本中處於[實驗性 (Experimental)](supported-platforms.md#general-kotlin-stability-levels) 的多個功能現已進入[穩定 (Stable)](supported-platforms.md#general-kotlin-stability-levels) 階段。
您不再需要明確選擇啟用即可使用它們：

* 在 iOS 上建立 `ComposeUIView()` 並使用 `ComposeUIViewportConfiguration` 進行設定。
* [使用 `ComposeViewportConfiguration` 為 Web 端設定 `ComposeViewport()`](compose-css-styles.md)。
* [使用 `preload` API 為 Web 端預先載入資源](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

## iOS {id="ios"}

### 在 SwiftUI 與 UIKit 中基於內容大小調整 Compose Multiplatform 檢視 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

嵌入在 SwiftUI 或 UIKit 版面配置中的 Compose Multiplatform 檢視，現在可以根據可用空間回報偏好大小。
原生容器可以使用此大小來適應 Compose 內容，例如：
在保持寬度固定的同時調整檢視的高度，反之亦然。

Compose Multiplatform 檢視預設使用 `PreferredSizeReportingStrategy.SizeThatFits`。
在 UIKit 中，您不需要進行額外的大小設定。

在 SwiftUI 中，於執行 iOS 16 或更新版本的裝置上請保留此預設值。
若是較早 iOS 版本上的 SwiftUI，請使用 `PreferredSizeReportingStrategy.IntrinsicContentSize` 並手動提供建議尺寸。

有關設定說明和範例，請參閱：

* [SwiftUI 中基於內容的大小調整](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit 中基於內容的大小調整](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### 儲存與自動填入密碼 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 由於已知問題，此功能在 Compose Multiplatform 1.13.0 中僅提供部分支援。
> 完整支援將於 Compose Multiplatform 1.13.1 中推出。
>
{style="note"}

在 iOS 上，Compose Multiplatform 現在可以顯示原生提示來儲存登入憑據並自動填入 Compose 文字欄位。
請確保使用者名稱和密碼欄位同時保留在螢幕上，以便 iOS 能將該表單辨識為登入表單。

例如，以下程式碼建立了一個啟用 iOS 密碼儲存與自動填入的簡單登入表單：

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

詳細資訊請參閱 [iOS 專屬文字輸入選項](compose-ios-text-input.md#save-and-autofill-login-credentials)。

## Web {id="web"}

### WebGL 互通性 {id="webgl-interop"}
<primary-label ref="Experimental"/>

Compose Multiplatform 現在提供了一個實驗性 API，用於將 [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) 圖形整合到 Web 應用程式的 Compose UI 中。
您可以使用它來繪製自訂著色器效果與動畫，或整合現有的 JavaScript 轉譯器（如 three.js）來顯示 3D 場景。

該 API 引進了 `WebGLRenderTarget`，這是一個將 WebGL 圖形轉譯為 Compose 可顯示之紋理的目標。
您可以使用與 Compose 共用的 WebGL 上下文繪製到此紋理中。
轉譯後的圖形會與 Compose 控制項和疊加層一同顯示，並可在每個動畫影格更新。
Compose 修飾符可讓您管理和自訂該內容如何作為 UI 的一部分進行顯示。

詳細資訊請參閱 [WebGL 互通性](compose-webgl-interop.md)。

### Web 上的系統視窗邊襯區 (Window Insets) {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Web 版 Compose Multiplatform 現在透過標準 `WindowInsets` API 支援系統視窗邊襯區。
您的 UI 可以實現滿版延伸 (edge-to-edge) 繪製，同時遵循安全區域（包括螢幕凹口和螢幕鍵盤）。

若要啟用此功能，請在 `ComposeViewport` 設定中將 `enableBrowserWindowInsets` 設為 `true`。
使用標準邊襯區修飾符來調整版面配置：

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

您也可以直接透過 `WindowInsets.safeDrawing` 和 `WindowInsets.ime` 等 API 存取邊襯區。

如需進行滿版延伸轉譯，請在頁面的 viewport `meta` 標籤中新增 `viewport-fit=cover`：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> 若沒有 `viewport-fit=cover`，瀏覽器會套用安全區域邊距並回報為零安全區域邊襯區。
> 如果在未進行此設定的情況下啟用了瀏覽器視窗邊襯區，Compose Multiplatform 將會記錄一則警告。

### Web 上的可設定字型備援 {id="configurable-font-fallback-on-web"}

在先前的版本中，我們針對應用程式字型未涵蓋的字元引進了[自動字型備援](compose-web-resources.md#automatic-font-fallback)。
此版本允許您選擇備援字型的來源或停用自動下載。

預設情況下，Compose Multiplatform 會從 [Google Fonts](https://fonts.gstatic.com/s/) 下載備援字型。
若要使用不同的來源，請在視窗設定中設定 `fontFallbackUrl`：

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = "https://custom.fonts.com" }
) {
    BasicText("გამარჯობა")
}
```

若要停用自動字型備援，請將 `fontFallbackUrl` 設為 `null`：

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = null }
) {
    BasicText("გამარჯობა")
}
```

## 桌面端 {id="desktop"}

### 透過 AppCDS 或 AOT 實現更快速的桌面應用程式啟動 {id="faster-desktop-startup-with-appcds-or-aot"}

Compose Multiplatform 現在支援桌面應用程式的[應用程式類別資料共用 (AppCDS)](https://openjdk.org/jeps/310) 與[預先 (AOT) 快取](https://openjdk.org/jeps/514)。這兩種選項均使用封存來縮短啟動時間。

在小型示範應用程式的效能基準測試中，與未採用 AOT 相比，`AotPrebuild` 模式縮短了啟動時間：

| 平台                          | 冷啟動                         | 溫啟動（第二次執行）            |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms（提升 4.8 倍） | 936 ms → 437 ms（提升 2.1 倍）  |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms（提升 2.1 倍） | 1330 ms → 656 ms（提升 2.0 倍） |

這些測量數據涵蓋了從啟動處理程序到顯示視窗的時間。
結果取決於具體應用程式與環境。
對於 AOT 啟動最佳化，我們建議使用最新的 [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) 版本。

若要啟用這些啟動選項，請在 `build.gradle.kts` 檔案中設定 `aot {}` 區塊：

```kotlin
compose.desktop {
    application {
        aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

有關可用模式、JDK 需求和訓練執行的詳細資訊，請參閱[使用 AppCDS 和 AOT 縮短啟動時間](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)。

### 在 macOS 與 Windows 上提供更流暢的視窗大小調整 {id="smoother-window-resizing-on-macos-and-windows"}

Compose Multiplatform 現在支援在 macOS 上使用 Metal 或在 Windows 上使用 DirectX 時，實現更流暢的互動式視窗大小調整。
轉譯過程與視窗大小調整保持同步，可減少畫面卡頓並防止視窗邊緣出現白色條紋。

若要啟用此行為，請在顯示任何視窗之前將轉譯器的系統屬性設為 `true`。
可以使用 `System.setProperty()` 或 JVM `-D` 旗標進行設定：

* 使用 Metal 的 macOS：`skiko.rendering.macos.metalSynchronousLiveResize`
* 使用 DirectX 的 Windows：`skiko.rendering.windows.direct3DSynchronousLiveResize`

此功能要求 Compose 內容填滿整個視窗。

## 相依性 {id="dependencies"}

| 程式庫             | Maven 座標                                                             | 基於 Jetpack 版本                                                                                                                     |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.13.0-rc01`                   | [Runtime 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.13.0-rc01)                           |
| UI                 | `org.jetbrains.compose.ui:ui*:1.13.0-rc01`                             | [UI 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.13.0-rc01)                                     |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.13.0-rc01`             | [Foundation 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.13.0-rc01)                     |
| Material           | `org.jetbrains.compose.material:material*:1.13.0-rc01`                 | [Material 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-material#1.13.0-rc01)                         |
| Material3          | `org.jetbrains.compose.material3:material3*:1.13.0-rc01`               | [Material3 1.5.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0-rc01)                         |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.4.0-alpha01`     | [Material3 Adaptive 1.4.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.4.0-alpha03) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0`                  | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0)                                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.10.0`                | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0)                                       |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0`               | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0)                                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)                              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                                          |