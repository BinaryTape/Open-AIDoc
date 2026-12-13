[//]: # (title: 资源概览)
<web-summary>了解如何在 Compose Multiplatform 中使用资源。</web-summary>

Compose Multiplatform 提供了一个专门的资源库（`org.jetbrains.compose.components:components-resources`）以及 Gradle 插件支持，用于在所有受支持平台上的通用代码中访问资源。
资源是指可以在应用程序中使用的静态内容，例如图像、字体和字符串。

在 Compose Multiplatform 中使用资源时，请考虑当前的实际情况：

* 几乎所有资源都是在调用线程中同步读取的。
  唯一的例外是原始文件以及异步读取的 [Web 资源](compose-web-resources.md)。
* 缺失资源会导致在所有平台上报错，但以下情况除外：
  * 在 Web 端，如果资源加载失败，`painterResource()` 和 `stringResource()` 等可组合项会显示一个空占位符。
  * 在 iOS 和 Web 端，[`Res.getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries) 不会检查资源是否存在。
* 目前尚不支持以流的形式读取大型原始文件（例如长视频）。
  请使用 [`getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries) 函数将独立文件传递给系统 API，例如 [kotlinx-io](https://github.com/Kotlin/kotlinx-io) 库。

要了解如何在 Compose Multiplatform 中使用资源，请参阅以下关键章节：

* [多平台资源的设置与配置](compose-multiplatform-resources-setup.md)

  添加 `resources` 库依赖项，并设置应用应当能够访问的所有资源。

* [在应用中使用多平台资源](compose-multiplatform-resources-usage.md)

  了解如何使用自动生成的访问器在 UI 代码中直接访问资源。

* [本地资源环境](compose-resource-environment.md)
  
  管理应用的资源环境，例如应用内的主题和语言。