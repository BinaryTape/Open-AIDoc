[//]: # (title: Compose Multiplatform 1.9.3 的最新变化)

以下是此功能版本的重点更新：

* [`@Preview` 注解的形参](#parameters-for-the-preview-annotation)
* [可自定义的阴影](#customizable-shadows)
* [全新上下文菜单 API](#new-context-menu-api)
* [Material 3 Expressive 主题](#material-3-expressive-theme)
* [iOS 上的帧率配置](#frame-rate-configuration)
* [Compose Multiplatform for Web 进入 Beta 阶段](#compose-multiplatform-for-web-in-beta)
* [Web 目标平台上的无障碍支持](#accessibility-support)
* [Kotlin/JS 不再需要 skiko.js](#skiko-js-is-no-longer-needed)
* [用于嵌入 HTML 内容的全新 API](#new-api-for-embedding-html-content)

请在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.9.0) 上查看此版本的完整变更列表。

## 依赖项 {id="dependencies"}

* Gradle 插件 `org.jetbrains.compose`，版本 1.9.3。基于 Jetpack Compose 库：
   * [Runtime 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.9.4)
   * [UI 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.9.4)
   * [Foundation 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.9.4)
   * [Material 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-material#1.9.4)
   * [Material3 1.4.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0)

* Compose Material3 库 `org.jetbrains.compose.material3:1.9.0`。基于 [Jetpack Material3 1.4.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0)。
  得益于 Compose Multiplatform 和 Material3 的[解耦版本控制](#decoupled-material3-versioning)，你可以为项目选择更新的预发布版本。
* Compose Material3 Adaptive 库 `org.jetbrains.compose.material3.adaptive:adaptive*:1.2.0`。基于 [Jetpack Material3 Adaptive 1.2.0](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.2.0)
* Lifecycle 库 `org.jetbrains.androidx.lifecycle:lifecycle-*:2.9.6`。基于 [Jetpack Lifecycle 2.9.4](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.9.4)
* Navigation 库 `org.jetbrains.androidx.navigation:navigation-*:2.9.1`。基于 [Jetpack Navigation 2.9.4](https://developer.android.com/jetpack/androidx/releases/navigation#2.9.4)
* Savedstate 库 `org.jetbrains.androidx.savedstate:savedstate:1.3.6`。基于 [Jetpack Savedstate 1.3.3](https://developer.android.com/jetpack/androidx/releases/savedstate#1.3.3)
* WindowManager Core 库 `org.jetbrains.androidx.window:window-core:1.4.0`。基于 [Jetpack WindowManager 1.4.0](https://developer.android.com/jetpack/androidx/releases/window#1.4.0)

## 跨平台 {id="across-platforms"}

### `@Preview` 注解的形参 {id="parameters-for-the-preview-annotation"}

Compose Multiplatform 中的 `@Preview` 注解现已包含附加形参，用于配置 `@Composable` 函数在设计时预览中的呈现方式：

* `name`：预览的显示名称。
* `group`：预览的组名，可实现相关预览的逻辑组织与选择性显示。
* `widthDp`：最大宽度（以 dp 为单位）。
* `heightDp`：最大高度（以 dp 为单位）。
* `locale`：应用程序的当前区域设置。
* `showBackground`：用于为预览应用默认背景色的标志。
* `backgroundColor`：定义预览背景颜色的 32 位 ARGB 颜色整数。

这些新的预览形参在 IntelliJ IDEA 和 Android Studio 中均受识别并能正常工作。

### 可自定义的阴影 {id="customizable-shadows"}

在 Compose Multiplatform 1.9.0 中，我们引入了可自定义的阴影，采用了 Jetpack Compose 全新的阴影基元与 API。除了之前支持的 `shadow` 修饰符之外，你现在还可以使用新 API 来创建更高级、更灵活的阴影效果。

提供了两个用于创建不同类型阴影的新基元：
`DropShadowPainter()` 和 `InnerShadowPainter()`。

若要将这些新阴影应用于 UI 组件，请使用 `dropShadow` 或 `innerShadow` 修饰符配置阴影效果：

<list columns="2">
   <li><code-block lang="kotlin" code="        Box(&#10;            Modifier.size(120.dp)&#10;                .dropShadow(&#10;                    RectangleShape,&#10;                    DropShadow(12.dp)&#10;                )&#10;                .background(Color.White)&#10;        )&#10;        Box(&#10;            Modifier.size(120.dp)&#10;                .innerShadow(&#10;                    RectangleShape,&#10;                    InnerShadow(12.dp)&#10;                )&#10;        )"/></li>
   <li><img src="compose-advanced-shadows.png" type="inline" alt="Customizable shadows" width="200"/></li>
</list>

你可以绘制任意形状和颜色的阴影，甚至可以将阴影几何图形用作蒙版来创建渐变填充的内阴影：

<img src="compose-expressive-shadows.png" alt="Expressive shadows" width="244"/>

有关详细信息，请参阅[阴影 API 参考](https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/shadow/package-summary.html)。

### 全新上下文菜单 API {id="new-context-menu-api"}

我们在 `SelectionContainer` 和 `BasicTextField` 中采用了 Jetpack Compose 的新 API 来实现自定义上下文菜单。针对 iOS 和 Web 的实现已经完成，而桌面端已获得初步支持。

<list columns="2">
   <li><img src="compose_basic_text_field.png" type="inline" alt="Context menu for BasicTextField" width="420"/></li>
   <li><img src="compose_selection_container.png" type="inline" alt="Context menu for SelectionContainer" width="440"/></li>
</list>

若要启用此新 API，请在应用程序入口点使用以下设置：

```kotlin
ComposeFoundationFlags.isNewContextMenuEnabled = true
```

有关详细信息，请参阅[上下文菜单 API 参考](https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/contextmenu/data/package-summary)。

### Material 3 Expressive 主题 {id="material-3-expressive-theme"}
<primary-label ref="Experimental"/>

Compose Multiplatform 现已支持 Material 3 库中实验性的 [`MaterialExpressiveTheme`](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary?hl=en#MaterialExpressiveTheme(androidx.compose.material3.ColorScheme,androidx.compose.material3.MotionScheme,androidx.compose.material3.Shapes,androidx.compose.material3.Typography,kotlin.Function0))。Expressive 主题化允许你自定义 Material Design 应用程序，以获得更加个性化的体验。

>为与 Jetpack Material3 [1.4.0-beta01 版本](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0-beta01)保持一致，所有标记有 `ExperimentalMaterial3ExpressiveApi` 和 `ExperimentalMaterial3ComponentOverrideApi` 的公共 API 均已被移除。
>
>如果你想使用这些实验性功能，需要显式引入 Alpha 版本的 Material3。
{style="note"}

若要使用 Expressive 主题：

1. 引入 Material 3 的实验版本：

    ```kotlin
    implementation("org.jetbrains.compose.material3:material3:1.9.0-alpha04")
    ```

2. 使用 `MaterialExpressiveTheme()` 函数配置 UI 元素的整体主题。此函数需要加入 `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` 注解，并允许你指定 `colorScheme`、`motionScheme`、`shapes` 和 `typography`。

随后，Material 组件（例如 [`Button()`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-button.html) 和 [`Checkbox()`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-checkbox.html)）将自动使用你提供的值。

<img src="compose_expressive_theme.animated.gif" alt="Material 3 Expressive" width="250" preview-src="compose_expressive_theme.png"/>

### `androidx.compose.runtime:runtime` 中的多平台目标 {id="multiplatform-targets-in-androidx-compose-runtime-runtime"}

为了提高 Compose Multiplatform 与 Jetpack Compose 的一致性，我们已直接在 `androidx.compose.runtime:runtime` 构件中添加了对所有目标平台的支持。

`org.jetbrains.compose.runtime:runtime` 构件仍保持完全兼容，目前用作别名。

### 带有 `suspend` lambda 的 `runComposeUiTest()` {id="runcomposeuitest-with-suspend-lambda"}

`runComposeUiTest()` 函数现已接受 `suspend` lambda表达式，允许你使用挂起函数（如 `awaitIdle()`）。

新 API 保证在所有受支持的平台上都能正确执行测试，包括针对 Web 环境的妥善异步处理：

* 对于 JVM 和 Native 目标平台，`runComposeUiTest()` 的功能类似于 `runBlocking()`，但会跳过延迟。
* 对于 Web 目标平台（Wasm 和 JS），它返回一个 `Promise` 并在跳过延迟的情况下执行测试体。

## iOS {id="ios"}

### 帧率配置 {id="frame-rate-configuration"}

Compose Multiplatform for iOS 现已支持配置渲染可组合项时的首选帧率。如果动画出现卡顿，你可能希望提高帧率。另一方面，如果动画较慢或处于静态，你可能更倾向于以较低的帧率运行它，以降低功耗。

你可以按如下方式设置首选帧率类别：

```kotlin
Modifier.preferredFrameRate(FrameRateCategory.High)
```

或者，如果需要为可组合项设置特定帧率，可以使用非负数以每秒帧数（FPS）为单位来定义首选帧率：

```kotlin
Modifier.preferredFrameRate(30f)
```

如果你在同一个 `@Composable` 树中多次应用 `preferredFrameRate`，则将应用所指定的最高值。但是，设备的硬件可能会对受支持的帧率施加限制，通常最高为 120 Hz。

### IME 选项 {id="ime-options"}

Compose Multiplatform 1.9.0 引入了针对文本输入组件的 iOS 专属 IME 自定义支持。你现在可以使用 `PlatformImeOptions` 直接在文本字段组件中配置原生 UIKit 文本输入特征，例如键盘类型、自动更正和回车键行为：

```kotlin
BasicTextField(
    value = "",
    onValueChange = {},
    keyboardOptions = KeyboardOptions(
        platformImeOptions = PlatformImeOptions {
            keyboardType(UIKeyboardTypeEmailAddress)
        }
    )
)
```

## Web {id="web"}

### Compose Multiplatform for Web 进入 Beta 阶段 {id="compose-multiplatform-for-web-in-beta"}

Compose Multiplatform for Web 现已进入 Beta 阶段，正是上手体验的绝佳时机。欢迎阅读[我们的博文](https://blog.jetbrains.com/kotlin/2025/09/compose-multiplatform-1-9-0-compose-for-web-beta/)，详细了解达到这一里程碑所取得的进展。

在迈向稳定版的进程中，我们的路线图包括：

* 在移动浏览器中实现对拖放功能的支持。
* 改进无障碍支持。
* 解决与 `TextField` 组件相关的问题。

### 无障碍支持 {id="accessibility-support"}

Compose Multiplatform 现在为 Web 目标平台提供了初步的无障碍支持。此版本允许屏幕阅读器访问描述标签，并允许用户在无障碍导航模式下导航和点击按钮。

在此版本中，以下功能暂不支持：

* 带有滚动条和滑块的互操作与容器视图的无障碍功能。
* 遍历索引。

你可以定义组件的[语义属性](compose-accessibility.md#semantic-properties)，向无障碍服务提供各种详细信息，例如组件的文本描述、功能类型、当前状态或唯一标识符。

例如，通过在可组合项上设置 `Modifier.semantics { heading() }`，你可以告知无障碍服务该元素充当标题，类似于文档中的章节或子章节标题。屏幕阅读器随后可以使用此信息进行内容导航，允许用户直接在各级标题之间跳转。

```kotlin
Text(
    text = "This is heading", 
    modifier = Modifier.semantics { heading() }
)
```

无障碍支持现在默认启用，但你可以随时通过调整 `isA11YEnabled` 来禁用它：

```kotlin
ComposeViewport(
    viewportContainer = document.body!!,
    configure = { isA11YEnabled = false }
) {
    Text("Hello, Compose Multiplatform for web")
}
```

### 不再需要 skiko.js {id="skiko-js-is-no-longer-needed"}

自 Compose Multiplatform 1.7.0 起，`skiko.js` 对于 Kotlin/Wasm 应用程序来说就已经是冗余的了。从本版本开始，Kotlin/JS 也是如此：Skiko 的 Web 运行时现以 ES 模块形式提供，并直接打包到应用程序编译后的 JavaScript 中，因此对于这两个 Web 目标平台，都不再需要单独的 `skiko.js` 脚本。

你可以从 `index.html` 文件中移除 `<script src="skiko.js">` 标记。

### 用于嵌入 HTML 内容的全新 API {id="new-api-for-embedding-html-content"}

> 在 Compose Multiplatform 1.11.0 中，`WebElementView()` 已重命名为 `HtmlElementView()`。
> 详情请参阅[弃用声明](whats-new-compose-111.md#deprecations)。
>
{style="note"}

借助全新的 `WebElementView()` 可组合函数，你可以将 HTML 元素无缝集成到 Web 应用程序中。

嵌入的 HTML 元素会根据 Compose 代码中定义的大小覆盖画布区域。它会拦截该区域内的输入事件，防止这些事件被 Compose Multiplatform 接收。

以下是一个使用 `WebElementView()` 创建并嵌入 HTML 元素的示例，该元素在 Compose 应用程序中显示交互式地图视图：

```kotlin
private val ttOSM =
    "https://www.openstreetmap.org/export/embed.html?bbox=4.890965223312379%2C52.33722052818563%2C4.893990755081177%2C52.33860862450587&amp;layer=mapnik"

@Composable
fun Map() {
    Box(
        modifier = Modifier.fillMaxWidth().fillMaxHeight()
    ) {
        WebElementView(
            factory = {
                (document.createElement("iframe")
                        as HTMLIFrameElement)
                    .apply { src = ttOSM }
            },
            modifier = Modifier.fillMaxSize(),
            update = { iframe -> iframe.src = iframe.src }
        )
    }
}
```

请注意，由于 `CanvasBasedWindow` 已弃用，此函数只能与 `ComposeViewport` 入口点结合使用。

### 用于绑定到导航图的简化 API {id="simplified-api-for-binding-to-the-navigation-graph"}

Compose Multiplatform 引入了一个新 API，用于将浏览器的导航状态绑定到 `NavController`：

```kotlin
suspend fun NavController.bindToBrowserNavigation()
```

新函数消除了与 `window` API 直接交互的需要，简化了 Kotlin/Wasm 和 Kotlin/JS 源集。

此前使用的 `Window.bindToNavigation()` 函数已被弃用，取而代之的是新的 `NavController.bindToBrowserNavigation()` 函数。

变更前：

```kotlin
LaunchedEffect(Unit) {
    // Directly interacts with the window object
    window.bindToNavigation(navController)
}
```

变更后：

```kotlin
LaunchedEffect(Unit) {
    // Implicitly accesses the window object
    navController.bindToBrowserNavigation()
}
```

## 桌面端 {id="desktop"}

### 在显示窗口前进行配置 {id="configuring-windows-before-display"}

Compose Multiplatform 现已包含新的 `SwingFrame()` 和 `SwingDialog()` 可组合项。它们与现有的 `Window()` 和 `DialogWindow()` 函数类似，但包含一个 `init` 代码块。

此前，你无法设置某些必须在显示之前配置的窗口属性。新的 `init` 代码块会在窗口或对话框出现在屏幕上之前执行，允许你配置诸如 `java.awt.Window.setType` 之类的属性，或者添加需要提前就绪的事件侦听器。

我们建议仅针对窗口或对话框可见后无法更改的属性使用 `init` 代码块。对于所有其他配置，请继续使用 `LaunchedEffect(window)` 模式，以确保你的代码保持兼容性并在未来的更新中正常工作。

## Gradle 插件 {id="gradle-plugin"}

### Material3 版本控制解耦 {id="decoupled-material3-versioning"}

Material3 库与 Compose Multiplatform Gradle 插件的版本和稳定性级别不再需要保持一致。`compose.material3` DSL 别名引用来自 Jetpack Compose 稳定版本的 Material3 1.9.0，但你可以为项目选择预发布版本。

如果你想使用支持 Expressive 设计的 Material3 版本，请将 `build.gradle.kts` 中的 Material 3 依赖项替换为以下内容：

```kotlin
implementation("org.jetbrains.compose.material3:material3:1.9.0-alpha04")
```

### 统一的 Web 分发包 {id="unified-web-distribution"}

新的 `composeCompatibilityBrowserDistribution` Gradle 任务将 Kotlin/JS 和 Kotlin/Wasm 分发包合并为一个软件包。这允许当浏览器不支持现代 Wasm 功能时，Wasm 应用程序可以回退到 JS 目标平台。

### 支持 AGP 9.0.0 {id="support-for-agp-9-0-0"}

Compose Multiplatform 引入了对 Android Gradle 插件 (AGP) 9.0.0 版本的支持。为了与新 AGP 版本兼容，请确保升级到 Compose Multiplatform 1.9.3 或 1.10.0。

为了从长远来看使更新过程更加顺畅，我们建议更改项目结构以使用专门的 Android 应用程序模块。