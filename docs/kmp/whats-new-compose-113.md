[//]: # (title: Compose Multiplatform 1.13.0 最新变化)

以下是此版本的主要亮点：

* [SwiftUI 和 UIKit 中 Compose Multiplatform 视图基于内容调整大小](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [在 iOS 上保存与自动填充密码](#saving-and-autofilling-passwords)
* [WebGL 互操作](#webgl-interop)
* [借助 AppCDS 或 AOT 加快桌面端启动速度](#faster-desktop-startup-with-appcds-or-aot)

您可以在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0-beta01) 上查看此版本的完整变更列表。

有关特定组件版本的详细信息，请参阅[依赖项](#dependencies)部分。
有关此版本中包含的 AndroidX Compose 运行时版本的变更，请参阅 [`androidx.compose.runtime` 发行说明](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)。

## 跨平台 {id="across-platforms"}

### API 升级为稳定版 {id="apis-promoted-to-stable"}

先前 Compose Multiplatform 版本中处于[实验性](supported-platforms.md#general-kotlin-stability-levels)阶段的多项功能现已[稳定](supported-platforms.md#general-kotlin-stability-levels)。
您不再需要显式选择启用即可使用它们：

* 在 iOS 上创建 `ComposeUIView()` 并通过 `ComposeUIViewConfiguration` 对其进行配置。
* [使用 `ComposeViewportConfiguration` 为 Web 端配置 `ComposeViewport()`](compose-css-styles.md)。
* [使用 `preload` API 为 Web 端预加载资源](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

### 缩减 Web 和桌面端的发布包体积 {id="smaller-distribution-sizes-for-web-and-desktop"}

在 1.13.0 版本中，Compose Multiplatform 对发布包体积做出了进一步优化：
* 对于 Web 端，构建使用了体积更小的 `skiko.wasm` 运行时，每个副本的大小从 8.6 MB 缩减至 7.4 MB。
* 对于桌面端：
  * 打包期间会移除针对非目标平台的桌面二进制文件。
    例如，macOS arm64 工件不再捆绑 x86_64 变体。
  * 当使用捆绑了字体的 JRE 进行打包时，这些字体会被剔除。
    您可以在 Gradle 配置的 `compose.desktop.application.nativeDistributions {}` 代码块中将 `stripJreFonts` 设置为 `false` 来停用此优化。

## iOS {id="ios"}

### SwiftUI 和 UIKit 中 Compose Multiplatform 视图基于内容调整大小 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

嵌入在 SwiftUI 或 UIKit 布局中的 Compose Multiplatform 视图现在可以根据可用空间报告首选大小。
原生容器可以使用此大小来适应 Compose 内容，例如在保持视图宽度固定的同时调整其高度，反之亦然。

Compose Multiplatform 视图默认使用 `PreferredSizeReportingStrategy.SizeThatFits`。
在 UIKit 中，无需进行额外的尺寸配置。

在 SwiftUI 中，对于运行 iOS 16 或更高版本的设备，请保留此默认值。
对于更低 iOS 版本上的 SwiftUI，请使用 `PreferredSizeReportingStrategy.IntrinsicContentSize` 并手动提供尺寸方案。

有关设置说明和示例，请参阅：

* [SwiftUI 中基于内容的尺寸调整](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit 中基于内容的尺寸调整](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### 保存与自动填充密码 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 由于一个已知问题，此功能在 Compose Multiplatform 1.13.0 中仅部分可用。
> 完整支持将在 Compose Multiplatform 1.13.1 中提供。
>
{style="note"}

在 iOS 上，Compose Multiplatform 现在可以显示原生提示来保存登录凭据，并自动填充 Compose 文本字段。
请确保用户名和密码字段同时保留在屏幕上，以便 iOS 将该表单识别为登录表单。

例如，以下代码创建了一个支持 iOS 密码保存和自动填充的简单登录表单：

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

有关详情，请参阅 [iOS 专用的文本输入选项](compose-ios-text-input.md#save-and-autofill-login-credentials)。

## Web {id="web"}

### WebGL 互操作 {id="webgl-interop"}
<primary-label ref="Experimental"/>

Compose Multiplatform 现提供了一个实验性 API，用于将 [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) 图形集成到 Web 应用的 Compose UI 中。
使用它可以绘制自定义着色器效果和动画，或集成现有的 JavaScript 渲染器（例如 three.js）以显示 3D 场景。

该 API 引入了 `WebGLRenderTarget`，这是一个用于将 WebGL 图形渲染到 Compose 可显示的纹理中的目标。
您可以使用与 Compose 共享的 WebGL 上下文绘制到该纹理中。
渲染后的图形与 Compose 控件和浮层并排显示，并可以在每个动画帧上进行更新。
Compose 修饰符允许您管理并自定义内容作为 UI 一部分的展示方式。

有关详情，请参阅 [WebGL 互操作性](compose-webgl-interop.md)。

### Web 端支持系统窗口衬距 {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Web 端的 Compose Multiplatform 现在通过标准 `WindowInsets` API 支持系统窗口衬距。
您的 UI 可以在遵循安全区域（包括显示屏缺口和屏幕键盘）的同时实现边到边绘制。

要启用此功能，请在 `ComposeViewport` 配置中将 `enableBrowserWindowInsets` 设置为 `true`。
使用标准衬距修饰符调整布局：

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

您还可以通过 `WindowInsets.safeDrawing` 和 `WindowInsets.ime` 等 API 直接访问这些衬距。

若要实现边到边渲染，请在页面的视口 `meta` 标签中添加 `viewport-fit=cover`：

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> 如果缺少 `viewport-fit=cover`，浏览器会应用安全区域内边距并报告为零的安全区域衬距。
> 如果在未进行此设置的情况下启用了浏览器窗口衬距，Compose Multiplatform 将记录一条警告。

### Web 端可配置的字体回退 {id="configurable-font-fallback-on-web"}

在先前的版本中，我们针对应用程序字体未涵盖的字符引入了[自动字体回退](compose-web-resources.md#automatic-font-fallback)。
此版本允许您选择回退字体的来源，或禁用自动下载。

默认情况下，Compose Multiplatform 会从 [Google Fonts](https://fonts.gstatic.com/s/) 下载回退字体。
要使用其他来源，请在窗口配置中设置 `fontFallbackUrl`：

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

### 借助 AppCDS 或 AOT 加快桌面端启动速度 {id="faster-desktop-startup-with-appcds-or-aot"}

桌面端应用程序现在支持 [Application Class-Data Sharing (AppCDS)](https://openjdk.org/jeps/310) 和
[Ahead-of-Time (AOT) 缓存](https://openjdk.org/jeps/514)。这两种选项都使用归档来缩短启动时间。

在一个小型演示应用的基准测试中，与不使用 AOT 相比，`AotPrebuild` 模式缩短了启动时间：

| 平台                          | 冷启动                         | 热启动（第二次运行）           |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms (快 4.8 倍)   | 936 ms → 437 ms (快 2.1 倍)    |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms (快 2.1 倍)   | 1330 ms → 656 ms (快 2.0 倍)   |

这些测试测量了从启动进程到显示窗口所经历的时间。
实际结果取决于具体的应用程序和运行环境。
对于 AOT 启动优化，我们推荐使用最新的 [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) 版本。

若要启用这些启动选项，请在 `build.gradle.kts` 文件中配置 `aot {}` 代码块：

```kotlin
compose.desktop {
    application {
        aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

有关可用模式、JDK 要求以及训练运行的信息，请参阅
[利用 AppCDS 和 AOT 改善启动时间](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)。

### macOS 和 Windows 上更平滑的窗口大小调整 {id="smoother-window-resizing-on-macos-and-windows"}

在 macOS 上使用 Metal 或在 Windows 上使用 DirectX 时，Compose Multiplatform 现在支持更平滑的交互式窗口大小调整。
渲染过程与窗口大小调整保持同步，从而减少卡顿并防止窗口边缘出现白边。

若要启用此行为，请在显示任何窗口之前将对应渲染器的系统属性设置为 `true`。
可以通过 `System.setProperty()` 或 JVM `-D` 标记来进行设置：

* macOS 搭配 Metal：`skiko.rendering.macos.metalSynchronousLiveResize`
* Windows 搭配 DirectX：`skiko.rendering.windows.direct3DSynchronousLiveResize`

该功能要求 Compose 内容填满整个窗口。

## 依赖项 {id="dependencies"}

| 库                 | Maven 坐标                                                             | 基于 Jetpack 版本                                                                                                                    |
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