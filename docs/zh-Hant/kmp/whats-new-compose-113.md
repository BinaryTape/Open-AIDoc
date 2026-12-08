[//]: # (title: Compose Multiplatform 1.13.0 的新功能)

以下是此版本的重點功能：

* [在 SwiftUI 與 UIKit 中針對 Compose Multiplatform 檢視採用基於內容的尺寸調整](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [在 iOS 上儲存並自動填入密碼](#saving-and-autofilling-passwords)
* [WebGL 互通性](#webgl-interop)
* [透過 AppCDS 與 AOT 加快桌面端啟動速度](#faster-desktop-startup-with-appcds-or-aot)

您可以在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0-beta01) 上找到此版本的完整變更清單。

有關特定組件版本的詳細資訊，請參閱[相依性](#dependencies)小節。
有關此版本包含的 AndroidX Compose runtime 版本的變更，請參閱 [`androidx.compose.runtime` 版本資訊](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)。

## 跨平台 {id="across-platforms"}

### API 晉升至穩定版 {id="apis-promoted-to-stable"}

先前 Compose Multiplatform 版本中處於[實驗性 (Experimental)](supported-platforms.md#general-kotlin-stability-levels) 的多項功能現在已進入[穩定版 (Stable)](supported-platforms.md#general-kotlin-stability-levels)。
您不再需要明確啟用即可使用它們：

* 在 iOS 上建立 `ComposeUIView()` 並使用 `ComposeUIViewConfiguration` 進行設定。
* [使用 `ComposeViewportConfiguration` 為 Web 設定 `ComposeViewport()`](compose-css-styles.md)。
* [使用 `preload` API 為 Web 預先載入資源](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

### 縮小 Web 與桌面端的發行版本大小 {id="smaller-distribution-sizes-for-web-and-desktop"}

在 1.13.0 版本中，Compose Multiplatform 進一步最佳化了發行版本大小：
* 在 Web 端，組建使用了較小的 `skiko.wasm` runtime，每個複本從 8.6 MB 縮小至 7.4 MB。
* 在桌面端：
  * 打包期間會移除未指定之目標平台的二進位檔。
    例如，macOS arm64 建置產物不再捆綁 x86_64 變體。
  * 當使用包含內建字型的 JRE 進行打包時，這些字型會被移除。
    您可以透過在 Gradle 配置的 `compose.desktop.application.nativeDistributions {}` 區塊中將 `stripJreFonts` 設為 `false` 來停用此行為。

## iOS {id="ios"}

### 在 SwiftUI 與 UIKit 中針對 Compose Multiplatform 檢視採用基於內容的尺寸調整 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

嵌入在 SwiftUI 或 UIKit 版面配置中的 Compose Multiplatform 檢視現在可以根據可用空間回報偏好尺寸。
原生容器可以使用此尺寸來適應 Compose 內容，例如在保持寬度固定的同時調整檢視的高度，反之亦然。

Compose Multiplatform 檢視預設使用 `PreferredSizeReportingStrategy.SizeThatFits`。
在 UIKit 中，您不需要額外的尺寸配置。

在 SwiftUI 中，於執行 iOS 16 或更新版本的裝置上請保留此預設設定。
對於執行較早 iOS 版本的 SwiftUI，請使用 `PreferredSizeReportingStrategy.IntrinsicContentSize` 並手動提供尺寸建議 (sizing proposals)。

如需設定說明與範例，請參閱：

* [SwiftUI 中基於內容的尺寸調整](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit 中基於內容的尺寸調整](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### 儲存並自動填入密碼 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 由於已知問題，此功能在 Compose Multiplatform 1.13.0 中僅提供部分支援。
> 完整支援將在 Compose Multiplatform 1.13.1 中推出。
>
{style="note"}

在 iOS 上，Compose Multiplatform 現在可以顯示原生提示以儲存登入憑據，並自動填入 Compose 文字欄位。
請確保使用者名稱與密碼欄位同時保留在螢幕上，以便 iOS 能將該表單識別為登入表單。

例如，以下程式碼建立了一個啟用 iOS 密碼儲存與自動填入的簡易登入表單：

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
您可以使用它繪製自訂著色器 (shader) 效果與動畫，或整合既有的 JavaScript 算繪器 (例如 three.js) 來顯示 3D 場景。

該 API 引入了 `WebGLRenderTarget`，這是一個將 WebGL 圖形算繪到 Compose 可顯示之紋理 (texture) 中的目標。 
您可以使用與 Compose 共用的 WebGL 上下文繪製到此紋理中。
算繪的圖形會與 Compose 控制項和浮層 (overlays) 一起顯示，並且可以在每個動畫影格上進行更新。
Compose 修飾符 (modifiers) 讓您能夠管理與自訂內容如何作為 UI 的一部分來顯示。

詳細資訊請參閱 [WebGL 互通性](compose-webgl-interop.md)。

### Web 上的系統視窗 insets {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Compose Multiplatform for Web 現在透過標準 `WindowInsets` API 支援系統視窗 insets。
您的 UI 可以進行滿版 (edge-to-edge) 繪製，同時遵循包含螢幕挖孔 (display cutouts) 和螢幕虛擬鍵盤在內的安全區域。

若要啟用此功能，請在 `ComposeViewport` 配置中將 `enableBrowserWindowInsets` 設為 `true`。
使用標準的 inset 修飾符來調整版面配置：

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

您也可以直接透過 `WindowInsets.safeDrawing` 和 `WindowInsets.ime` 等 API 存取 insets。

如需滿版 (edge-to-edge) 算繪，請在頁面的 viewport `meta` 標籤中新增 `viewport-fit=cover`：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> 若沒有 `viewport-fit=cover`，瀏覽器會套用安全區域內距並回報為零的安全區域 insets。
> 如果在未進行此設定的情況下啟用了瀏覽器視窗 insets，Compose Multiplatform 將會記錄一則警告。

### Web 上可自訂的字型備援 {id="configurable-font-fallback-on-web"}

在上一個版本中，我們針對應用程式字型未涵蓋的字元推出了[自動字型備援](compose-web-resources.md#automatic-font-fallback)。
此版本可讓您選擇備援字型的來源，或是停用自動下載。

預設情況下，Compose Multiplatform 會從 [Google Fonts](https://fonts.gstatic.com/s/) 下載備援字型。
若要使用不同的來源，請在視窗配置中設定 `fontFallbackUrl`：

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

### 透過 AppCDS 或 AOT 加快桌面端啟動速度 {id="faster-desktop-startup-with-appcds-or-aot"}

Compose Multiplatform 桌面端應用程式現在支援[應用程式類別資料共享 (AppCDS)](https://openjdk.org/jeps/310) 和[預先編譯 (AOT) 快取](https://openjdk.org/jeps/514)。這兩種選項均使用封存檔 (archive) 來縮短啟動時間。

在小型示範應用程式的效能基準測試中，與未使用 AOT 相比，`AotPrebuild` 模式縮短了啟動時間：

| 平台                          | 冷啟動                         | 溫啟動 (第二次執行)            |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms (快 4.8 倍)   | 936 ms → 437 ms (快 2.1 倍)    |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms (快 2.1 倍)   | 1330 ms → 656 ms (快 2.0 倍)   |

這些評測涵蓋了從啟動處理程序到顯示視窗的時間。
結果會因應用程式和環境而異。
對於 AOT 啟動最佳化，我們建議使用最新的 [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) 版本。

若要啟用啟動選項，請在 `build.gradle.kts` 檔案中配置 `aot {}` 區塊：

```kotlin
compose.desktop {
    application {
        aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

有關可用模式、JDK 需求和訓練執行 (training runs) 的詳細資訊，請參閱[利用 AppCDS 和 AOT 縮短啟動時間](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)。

### 在 macOS 和 Windows 上實現更流暢的視窗大小調整 {id="smoother-window-resizing-on-macos-and-windows"}

在 macOS 上使用 Metal 或在 Windows 上使用 DirectX 時，Compose Multiplatform 現在支援更流暢的互動式視窗大小調整。
算繪與視窗大小調整保持同步，從而減少畫面卡頓並防止視窗邊緣出現白邊。

若要啟用此行為，請在顯示任何視窗之前，將您所用算繪器的系統屬性設為 `true`。
可以透過 `System.setProperty()` 或 JVM `-D` 旗標來進行設定：

* 使用 Metal 的 macOS：`skiko.rendering.macos.metalSynchronousLiveResize`
* 使用 DirectX 的 Windows：`skiko.rendering.windows.direct3DSynchronousLiveResize`

此功能要求 Compose 內容必須填滿整個視窗。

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