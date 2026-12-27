[//]: # (title: Compose Multiplatform 1.13.0 最新变化)

本版本的主要亮点如下：

* [SwiftUI 和 UIKit 中 Compose Multiplatform 视图基于内容的大小调整](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [在 iOS 上保存和自动填充密码](#saving-and-autofilling-passwords)
* [WebGL 互操作](#webgl-interop)
* [利用 AppCDS 和 AOT 实现更快的桌面端启动](#faster-desktop-startup-with-appcds-or-aot)

您可以在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0) 上查看本版本的完整变更列表。

有关特定组件版本的详细信息，请参阅[依赖项](#dependencies)部分。
关于本版本包含的 AndroidX Compose 运行时版本的变更，请参阅 [`androidx.compose.runtime` 发布说明](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)。

## 破坏性变更与迁移说明 {id="breaking-changes-and-migration-notes"}

### 移除了 `compose.web.targets(...)` {id="removed-compose-web-targets"}

已弃用的 `compose.web.targets(...)` API 已从 Compose Multiplatform Gradle 插件中移除。

### 弃用了 `compose.desktop.currentOs` {id="deprecated-compose-desktop-currentos"}

`compose.desktop.currentOs` 依赖项别名已被弃用。
请直接声明代码中使用的每个 Compose 模块。例如，要使用 Compose UI，请添加以下依赖项：

```kotlin
implementation("org.jetbrains.compose.ui:ui:1.13.0")
```

如果您的代码还直接使用了 Foundation 或 Material，请分别添加 `org.jetbrains.compose.foundation:foundation:1.13.0` 或 `org.jetbrains.compose.material:material:1.13.0`。

Compose 构建工件包含所有受支持的桌面操作系统的二进制文件，打包时会移除针对非目标操作系统的二进制文件。

### 其他迁移变更 {id="other-migration-changes"}

* Skottie 不再与 Compose Multiplatform 捆绑提供。要使用它，请将 `org.jetbrains.skiko:skiko-skottie` 添加到 `commonMain` 中，并针对桌面目标平台将 `org.jetbrains.skiko:skiko-skottie-awt-runtime-all` 添加到 `desktopMain` 中。
* `AlignedToScreen` 已重命名为 `AlignedToScreenAvailableBounds`，`CenteredOnScreen` 已重命名为 `CenteredInScreenBounds`。新的居中行为会忽略系统 insets。如需保留先前的放置效果，请使用 `WindowPositionProvider.AlignedToScreenAvailableBounds(Alignment.Center)`。
* 如果您的库使用了实验性 `DragAndDropTransferAction` API，请基于 Compose Multiplatform 1.13.0 重新编译，因为该 API 包含二进制不兼容的变更。
* 最低 Android SDK 版本现已提高至 24，Android 项目要求 `compileSdk` 为 37.1。
* 默认情况下，桌面可分发文件中会剔除 JRE 字体。设置 `stripJreFonts = false` 可保留它们。
* Kotlin 兼容性要求已发生变化：针对 Kotlin/Native 请使用 Kotlin 2.4.0 或更高版本，针对 Kotlin/JS 与 Kotlin/Wasm 请使用 Kotlin 2.4.20 或更高版本。

## 跨平台 {id="across-platforms"}

### API 晋升为稳定版 {id="apis-promoted-to-stable"}

在之前的 Compose Multiplatform 版本中属于[实验性](supported-platforms.md#general-kotlin-stability-levels)的多项功能现已转为[稳定版](supported-platforms.md#general-kotlin-stability-levels)。您无需再通过 opt-in 即可直接使用：

* 在 iOS 上创建 `ComposeUIView()` 并使用 `ComposeUIViewConfiguration` 进行配置。
* [在 Web 端使用 `ComposeViewportConfiguration` 配置 `ComposeViewport()`](compose-css-styles.md)。
* [在 Web 端使用 `preload` API 预加载资源](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

### Web 和桌面端更小的分发体积 {id="smaller-distribution-sizes-for-web-and-desktop"}

在 1.13.0 版本中，Compose Multiplatform 对分发体积进行了进一步优化：
* 在 Web 端，构建使用更小的 `skiko.wasm` 运行时，单个副本从 8.6 MB 缩减至 7.4 MB。
* 在桌面端：
  * 打包时会移除针对非目标操作系统的桌面二进制文件。例如，macOS arm64 工件中不再捆绑 x86_64 变体。
  * 打包时如果使用的是捆绑字体的 JRE，这些字体将被剔除。您可以通过在 Gradle 配置的 `compose.desktop.application.nativeDistributions {}` 代码块中将 `stripJreFonts` 设置为 `false` 来选择退出此优化。

## iOS {id="ios"}

### SwiftUI 和 UIKit 中 Compose Multiplatform 视图基于内容的大小调整 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

嵌入在 SwiftUI 或 UIKit 布局中的 Compose Multiplatform 视图现在可以根据可用空间上报首选尺寸（preferred size）。原生容器可以使用该尺寸来适配 Compose 内容，例如在保持宽度固定的同时调整视图的高度，反之亦然。

Compose Multiplatform 视图默认使用 `PreferredSizeReportingStrategy.SizeThatFits`。在 UIKit 中，您无需进行额外的尺寸配置。

在 SwiftUI 中，在运行 iOS 16 或更高版本的设备上请保留此默认设置。对于较早 iOS 版本上的 SwiftUI，请使用 `PreferredSizeReportingStrategy.IntrinsicContentSize` 并手动提供尺寸建议（sizing proposals）。

有关设置说明和示例，请参阅：

* [SwiftUI 中基于内容的大小调整](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit 中基于内容的大小调整](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### 保存和自动填充密码 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 由于已知问题，该功能在 Compose Multiplatform 1.13.0 中仅部分可用。
> 完整支持将在 Compose Multiplatform 1.13.1 中提供。
>
{style="note"}

在 iOS 上，Compose Multiplatform 现在可以显示原生提示以保存登录凭据并自动填充 Compose 文本字段。请确保用户名和密码字段同时显示在屏幕上，以便 iOS 将该表单识别为登录表单。

例如，以下代码创建了一个支持 iOS 密码保存与自动填充的简单登录表单：

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

详细信息请参阅 [iOS 专用文本输入选项](compose-ios-text-input.md#save-and-autofill-login-credentials)。

## Web {id="web"}

### WebGL 互操作 {id="webgl-interop"}
<primary-label ref="Experimental"/>

Compose Multiplatform 现在提供了一个实验性 API，用于将 [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) 图形集成到 Web 应用的 Compose UI 中。您可以使用它绘制自定义着色器效果和动画，或者集成现有的 JavaScript 渲染器（如 three.js）以显示 3D 场景。

该 API 引入了 `WebGLRenderTarget`，这是一个将 WebGL 图形渲染到 Compose 可显示的纹理中的渲染目标。您可以使用与 Compose 共享的 WebGL 上下文在该纹理中进行绘制。渲染出的图形会与 Compose 控件和覆盖层一同显示，并可在每个动画帧上进行更新。Compose 修饰符允许您管理和自定义内容作为 UI 一部分时的显示方式。

详细信息请参阅 [WebGL 互操作性](compose-webgl-interop.md)。

### Web 上的系统窗口 insets {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Web 端 Compose Multiplatform 现已通过标准 `WindowInsets` API 支持系统窗口 insets。您的 UI 可以在遵循安全区域（包括屏幕缺口和屏幕键盘）的同时实现边到边（edge-to-edge）绘制。

要启用此功能，请在 `ComposeViewport` 配置中将 `enableBrowserWindowInsets` 设置为 `true`。使用标准 inset 修饰符来调整布局：

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

您还可以直接通过诸如 `WindowInsets.safeDrawing` 和 `WindowInsets.ime` 等 API 访问 insets。

若要进行边到边渲染，请在页面的视口 `meta` 标签中添加 `viewport-fit=cover`：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> 如果没有 `viewport-fit=cover`，浏览器会应用安全区域内边距并报告为零的安全区域 insets。如果在未添加该设置的情况下启用了浏览器窗口 insets，Compose Multiplatform 将记录一条警告日志。

### Web 上的可配置字体回退 {id="configurable-font-fallback-on-web"}

在之前的版本中，我们针对应用程序字体未覆盖的字符引入了[自动字体回退](compose-web-resources.md#automatic-font-fallback)。此版本允许您选择回退字体的来源，或禁用自动下载。

默认情况下，Compose Multiplatform 会从 [Google Fonts](https://fonts.gstatic.com/s/) 下载回退字体。要使用其他源，请在窗口配置中设置 `fontFallbackUrl`：

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = "https://custom.fonts.com" }
) {
    BasicText("გამარჯობა")
}
```

若要禁用自动字体回退，请将 `fontFallbackUrl` 设置为 `null`：

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = null }
) {
    BasicText("გამარჯობა")
}
```

## 桌面端 {id="desktop"}

### 利用 AppCDS 或 AOT 加快桌面端启动 {id="faster-desktop-startup-with-appcds-or-aot"}

桌面应用程序的 Compose Multiplatform 现已支持[应用程序类数据共享 (AppCDS)](https://openjdk.org/jeps/310) 和[提前 (AOT) 缓存](https://openjdk.org/jeps/514)。这两种方案均使用归档文件来缩短启动时间。

在小型演示应用程序的基准测试中，与未开启 AOT 相比，`AotPrebuild` 模式缩减了启动时间：

| 平台                          | 冷启动                         | 热启动（第二次运行）            |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms（快 4.8 倍）  | 936 ms → 437 ms（快 2.1 倍）   |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms（快 2.1 倍）  | 1330 ms → 656 ms（快 2.0 倍）  |

这些测量数据涵盖了从启动进程到显示窗口的时间。结果取决于应用程序本身和运行环境。对于 AOT 启动优化，我们推荐使用最新的 [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) 版本。

若要启用启动优化选项，请在 `build.gradle.kts` 文件中配置 `aot {}` 代码块：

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

有关可用模式、JDK 要求和训练运行，请参阅[使用 AppCDS 和 AOT 提高启动时间](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)。

### 在 macOS 和 Windows 上更平滑地调整窗口大小 {id="smoother-window-resizing-on-macos-and-windows"}

在 macOS 上使用 Metal 或在 Windows 上使用 DirectX 时，Compose Multiplatform 现已支持更平滑的交互式窗口大小调整。渲染与窗口大小调整保持同步，从而减少卡顿并防止窗口边缘出现白边。

若要启用此行为，请在显示任何窗口之前将对应渲染器的系统属性设置为 `true`。可以通过 `System.setProperty()` 或 JVM `-D` 标记来进行设置：

* 使用 Metal 的 macOS：`skiko.rendering.macos.metalSynchronousLiveResize`
* 使用 DirectX 的 Windows：`skiko.rendering.windows.direct3DSynchronousLiveResize`

该功能要求 Compose 内容填满整个窗口。

## 依赖项 {id="dependencies"}

| 库                 | Maven 坐标                                                             | 基于 Jetpack 版本                                                                                                                     |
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