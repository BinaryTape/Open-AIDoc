[//]: # (title: 不同平台上的默认 UI 行为)

Compose Multiplatform 旨在帮助您构建在不同平台上行为尽可能一致的应用。
在本文中，您可以了解在使用 Compose Multiplatform 为不同平台编写共享 UI 代码时，需要预期的一些不可避免的差异或临时取舍。

## 项目结构 {id="project-structure"}

无论您面向的目标平台是什么，每个平台都需要一个专门的入口点：

* 对于 Android，入口点是 `Activity`，其职责是显示来自公共代码的主 composable。
* 对于 iOS 应用，入口点是用于初始化应用的 `@main` 类或结构体。
* 对于 JVM 应用，入口点是启动应用程序并运行主公共 composable 的 `main()` 函数。
* 对于 Kotlin/JS 或 Kotlin/Wasm 应用，入口点是将公共代码的主 composable 附加到网页的 `main()` 函数。

应用所需的某些平台特定 API 可能没有多平台支持，您必须在特定于平台的源集中实现对这些 API 的调用。
在此之前，请先查看 [klibs.io](https://klibs.io/)，这是 JetBrains 发起的一个项目，旨在全面收录所有可用的 Kotlin Multiplatform 库。
目前已有适用于网络代码、数据库、协程等诸多方面的库可供使用。

## 输入方式 {id="input-methods"}

### 软键盘 {id="software-keyboards"}

各个平台处理软键盘的方式可能略有不同，包括当文本字段变为活动状态时键盘弹出的方式。

Compose Multiplatform 采用了 [Compose 窗口 insets 处理方式](https://developer.android.com/develop/ui/compose/system/insets)，并在 iOS 上进行了模拟，以兼顾[安全区域](https://developer.apple.com/documentation/UIKit/positioning-content-relative-to-the-safe-area)。
根据您的具体实现，软键盘在 iOS 上的放置位置可能会略有不同。
请务必检查键盘在两个平台上都不会遮挡重要的 UI 元素。

### 触摸与鼠标支持 {id="touch-and-mouse-support"}

当前的桌面端实现会将所有指针操作解析为鼠标手势，因此不支持多点触控手势。
例如，常见的双指缩放手势无法在桌面端 Compose Multiplatform 中实现，因为它需要同时处理两个触摸点。

## UI 行为与外观 {id="ui-behavior-and-appearance"}

### 平台特定功能 {id="platform-specific-functionality"}

某些常见的 UI 元素未涵盖在 Compose Multiplatform 中，并且无法使用该框架进行自定义。
因此，在不同的平台上，它们的外观预期会有所不同。

原生弹出视图就是其中一例：
当您在 Compose Multiplatform 文本字段中选择文本时，默认的建议操作（如 **Copy** 或 **Translate**）取决于运行该应用的具体平台。

### 滚动物理效果 {id="scroll-physics"}

对于 Android 和 iOS，滚动手感与各自平台保持一致。
对于桌面端，滚动支持仅限于鼠标滚轮（如[触摸与鼠标支持](#touch-and-mouse-support)中所述）。

### 互操作视图 {id="interop-views"}

如果您希望在公共 composable 中嵌入原生视图，或反之，则需要熟悉 Compose Multiplatform 所支持的平台特定机制。

对于 iOS，有关于与 [SwiftUI](compose-swiftui-integration.md) 和 [UIKit](compose-uikit-integration.md) 互操作代码的单独指南。

对于桌面端，Compose Multiplatform 支持 [Swing 互操作性](compose-desktop-swing-interoperability.md)。

对于 Web 端，Compose Multiplatform 支持 [HTML 元素嵌入](whats-new-compose-190.md#new-api-for-embedding-html-content)以及 [WebGL 互操作性](compose-webgl-interop.md)。

### 返回手势 {id="back-gesture"}

Android 设备默认支持返回手势，并且每个屏幕都会以某种方式响应 **Back** 按钮。

在 iOS 上，默认情况下没有返回手势，尽管通常鼓励开发者实现类似的功能以符合用户体验预期。
Compose Multiplatform for iOS 默认支持返回手势，以模拟 Android 的功能。

在桌面端，Compose Multiplatform 使用 **Esc** 键作为默认的返回触发键。

详情请参阅[返回手势](compose-navigation.md#back-gesture)部分。

### 文本 {id="text"}

在文本方面，Compose Multiplatform 无法保证不同平台之间达到像素级的完全一致：

* 如果未显式设置字体，各个系统会为您的文本分配不同的默认字体。
* 即使是相同的字体，各平台特定的字符抗锯齿机制也可能导致明显的差异。

这对用户体验没有重大影响。相反，默认字体在每个平台上都能如预期呈现。
但是，像素差异可能会对屏幕截图测试等产生干扰。

<!-- this should be covered in benchmarking, not as a baseline Compose Multiplatform limitation 
### Initial performance {id="initial-performance"}

On iOS, you may notice a delay in the initial performance of individual screens compared to Android.
This can happen because Compose Multiplatform compiles UI shaders on demand.
So, if a particular shader is not cached yet, compiling it may delay rendering of a scene.

This issue affects only the first launch of each screen.
Once all necessary shaders are cached, subsequent launches are not delayed by compilation.
-->

## 开发者体验 {id="developer-experience"}

### 预览 {id="previews"}

_预览_（Previews）是用 `@Preview` 注解修饰的 composable 的布局呈现，可以在 IntelliJ IDEA 和 Android Studio 中与共享 UI 代码并行渲染。

预览需要特定的项目配置和显式依赖项。
请参阅 [Compose UI 预览](compose-previews.md)了解如何在项目中启用预览。

### 热重载 {id="hot-reload"}

_热重载_（Hot reload）是指应用无需额外的输入即可实时反映代码更改。
在 Compose Multiplatform 中，热重载功能仅适用于 JVM（桌面端）目标。
不过，您可以在切换到目标平台进行微调之前，利用它来快速排查问题。

要了解更多信息，请参阅我们的 [Compose 热重载](compose-hot-reload.md)文章。

## 后续步骤 {id="what-s-next"}

详细了解以下组件在 Compose Multiplatform 中的实现：
  * [资源](compose-multiplatform-resources.md)
  * [生命周期](compose-lifecycle.md)
  * [多平台 ViewModel](compose-viewmodel.md)
  * [导航与路由](compose-navigation-routing.md)