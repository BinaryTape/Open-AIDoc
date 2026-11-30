[//]: # (title: 原生应用程序入口点)

虽然 Compose Multiplatform UI 可以完全在通用代码中实现，
但实际的应用程序是从原生入口点启动的。
在这些入口点中，你可以改变应用程序在特定平台上的行为。

例如，在 [KMP IDE 向导生成的基础项目](quickstart.md)中，
UI 的基础是通用代码中的 `App()` 函数。
随后该函数会在各个平台上被调用：

* 在 Android 上，调用由 activity 管理。
* 在 iOS 上，由 view controller 管理。
* 在桌面端上，由窗口管理。
* 在 Web 端上，由容器管理。

> 在这些示例中，`App()` 函数不接受任何形参。
> 在规模更大的应用程序中，通常会向特定平台的依赖项传递形参。
> 这些依赖项可以手动提供，也可以使用依赖注入库传递。
>
{style="tip"}

## 在 Android 上 {id="on-android"}

在 Android 上，该调用是在名为 `MainActivity` 的 [Android activity](https://developer.android.com/guide/components/activities/intro-activities) 中的 `setContent()` lambda 内发起的：

```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        setContent {
            // 调用通用的 App() 可组合项
            App()
        }
    }
}
```

Compose Multiplatform 提供了对所有 Jetpack Compose API 的访问支持，
但[其中一部分仅适用于 Android 应用](compose-android-only-components.md)。

## 在 iOS 上 {id="on-ios"}

在 iOS 上，通用的 `App()` 可组合项是在一个 [view controller](https://developer.apple.com/documentation/uikit/view_controllers) 中调用的，
它扮演着与 Android 上 activity 相同的角色：

```kotlin
fun MainViewController() = ComposeUIViewController { App() }
```

iOS 的 view controller 和 Android 的 activity 都是简单地从通用代码中调用 `App()` 可组合项。

关于 Compose Multiplatform 与 iOS UI 框架集成的更多信息，
请参阅[与 SwiftUI 框架集成](compose-swiftui-integration.md)和[与 UIKit 框架集成](compose-uikit-integration.md)。

## 在桌面端上 {id="on-desktop"}

在桌面端上，Compose Multiplatform 被构建为一个 JVM 应用。
对通用 `App()` 可组合项的调用是在 `main()` 函数中进行的，
包裹在 `application()`（或 `singleWindowApplication()`）调用中：

```kotlin
fun main() = application {
    Window(
        onCloseRequest = ::exitApplication,
        title = "ComposeDemo"
    ) {
        App()
    }
}
```

通常，在 `application()` 函数内，你可以创建一个 `Window`，指定其属性，
并通过 `onCloseRequest` 回调定义窗口关闭时执行的操作。
在默认项目中，整个应用程序会关闭退出（`::exitApplication`）。

与 Android 和 iOS 一样，`App()` 可组合项负责整个 UI 布局。

详细了解[特定于桌面端的 Compose Multiplatform 组件](compose-desktop-components.md)
和 [Swing 互操作性](compose-desktop-swing-interoperability.md)。

## 在 Web 端上 {id="on-web"}

Web 应用程序的代码位于默认项目的 `webApp` 模块中，
它从 `main.kt` 文件中的 `main()` 函数调用通用的 `App()` 可组合项：

```kotlin
// Web API 属于实验性功能，需要显式选择启用 (opt-in)
@OptIn(ExperimentalComposeUiApi::class)
fun main() {
    // 为 Web 应用设置 Compose 环境
    ComposeViewport {
        // 生成 UI 布局
        App()
    }
}
```

有关 Web 入口点的更多信息，请参阅[设置视口](compose-css-styles.md)。

## 获取帮助 {id="get-help"}

* **Kotlin Slack**：获取帮助并参与有关 KMP 和 Compose Multiplatform 的讨论。
  申请[邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)并加入
[#multiplatform](https://kotlinlang.slack.com/archives/C3PQML5NU)
  和 [#compose](https://kotlinlang.slack.com/archives/CJLTWPH7S) 频道。
* **Kotlin 问题跟踪器**：[报告新问题](https://youtrack.jetbrains.com/newIssue?project=KT)。