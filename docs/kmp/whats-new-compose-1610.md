[//]: # (title: Compose Multiplatform 1.6.10 最新变化)

以下是此功能版本的主要亮点：

* [重大变更：全新的 Compose 编译器 Gradle 插件](#breaking-change-new-compose-compiler-gradle-plugin)
* [支持包含 Compose Multiplatform 资源的多模块项目](#support-for-multimodule-projects-with-compose-multiplatform-resources)
* [实验性导航库](#experimental-navigation-library)
* [包含实验性通用 ViewModel 的生命周期库](#lifecycle-library)
* [已知问题：MissingResourceException](#known-issue-missingresourceexception)

在 [GitHub](https://github.com/JetBrains/compose-multiplatform/blob/master/CHANGELOG.md#1610-may-2024) 上查看此版本的完整变更列表。 

## 依赖项 {id="dependencies"}

* Gradle 插件 `org.jetbrains.compose`，版本 1.6.10。基于以下 Jetpack Compose 库：
  * [Compiler 1.5.14](https://developer.android.com/jetpack/androidx/releases/compose-compiler#1.5.14)
  * [Runtime 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.6.7)
  * [UI 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.6.7)
  * [Foundation 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.6.7)
  * [Material 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-material#1.6.7)
  * [Material3 1.2.1](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.2.1)
* 生命周期库 `org.jetbrains.androidx.lifecycle:lifecycle-*:2.8.0`。基于 [Jetpack Lifecycle 2.8.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.8.0)。
* 导航库 `org.jetbrains.androidx.navigation:navigation-*:2.7.0-alpha07`。基于 [Jetpack Navigation 2.7.7](https://developer.android.com/jetpack/androidx/releases/navigation#2.7.7)。

## 重大变更：全新的 Compose 编译器 Gradle 插件 {id="breaking-change-new-compose-compiler-gradle-plugin"}

从 Kotlin 2.0.0 开始，Compose Multiplatform 需要使用全新的 Compose 编译器 Gradle 插件（[`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose)）。

## 跨平台 {id="across-platforms"}

### 资源 {id="resources"}

#### 稳定的资源库 {id="stable-resource-library"}

[资源库 API](compose-multiplatform-resources.md) 的绝大部分现已被视为稳定。

#### 支持包含 Compose Multiplatform 资源的多模块项目 {id="support-for-multimodule-projects-with-compose-multiplatform-resources"}

从 Compose Multiplatform 1.6.10 开始，你可以将资源存储在任何 Gradle 模块和任何源集中，还可以发布包含资源的项目和库。

要启用多模块支持，请将项目更新至 Kotlin 2.0.0 或更高版本，以及 Gradle 7.6 或更高版本。

#### 多平台资源的配置 DSL {id="configuration-dsl-for-multiplatform-resources"}

你现在可以在项目中微调 `Res` 类的生成：更改该类的修饰符（modality）与分配的软件包，以及选择生成它的条件：始终生成、从不生成，或仅在显式依赖资源库时生成。

详细信息请参阅[文档小节](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)。

#### 用于生成资源 URI 的公开函数 {id="public-function-for-generating-resource-uri"}

全新的 `getUri()` 函数允许你将资源的平台相关 URI 传递给外部库，以便它们可以直接访问该文件。详情请参阅[文档](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries)。

#### 字符串资源的复数形式 {id="plurals-for-string-resources"}

你现在可以与其他多平台字符串资源一起定义复数（数量字符串）。详情请参阅[文档](compose-multiplatform-resources-usage.md#plurals)。

#### 支持三字母语言区域 {id="support-three-letter-locales"}

[语言限定符](compose-multiplatform-resources-setup.md#language-and-regional-qualifiers)现在支持语言区域的 alpha-3 (ISO 639-2) 代码。

#### 用于图像和字体的实验性字节数组函数 {id="experimental-byte-array-functions-for-images-and-fonts"}

你可以试用两个允许以字节数组形式获取字体和图像的函数：`getDrawableResourceBytes()` 与 `getFontResourceBytes()`。这些函数旨在帮助从第三方库访问多平台资源。

详情请参阅[拉取请求](https://github.com/JetBrains/compose-multiplatform/pull/4651)。

### 实验性导航库 {id="experimental-navigation-library"}

基于 Jetpack Compose 的通用导航库现已推出。详情请参阅[文档](compose-navigation-routing.md)。

此版本的主要限制：
* 尚不支持[深层链接](https://developer.android.com/guide/navigation/design/deep-link)（处理或跳转到深层链接）。
* [BackHandler](https://developer.android.com/develop/ui/compose/libraries#handling_the_system_back_button) 函数和[预测性返回手势](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)仅在 Android 上受支持。

### 生命周期库 {id="lifecycle-library"}

基于 Jetpack Lifecycle 的通用生命周期库现已推出，详情请参阅[文档](compose-lifecycle.md)。

该库最初引入是为了支持通用导航功能，但它还提供了实验性的跨平台 `ViewModel` 实现，并包含一个可为你自己的项目实现的通用 `LifecycleOwner` 接口。

Compose Multiplatform 还提供了一个通用的 `ViewModelStoreOwner` 实现。

### 支持 Kotlin 2.0.0 {id="support-for-kotlin-2-0-0"}

Kotlin 2.0.0 随 Compose 编译器的新 Gradle 插件一同发布。要在最新的编译器版本中使用 Compose Multiplatform，请将 [`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose) 插件应用到你项目中的各个模块。

## Desktop {id="desktop"}

### 对 BasicTextField2 的基础支持 {id="basic-support-of-basictextfield2"}

Compose 组件 `BasicTextField2` 现已在桌面目标上获得基础级别的支持。如果你的项目确实需要它，或者想进行测试，可以使用它，但请记住可能存在未覆盖的边缘情况。例如，`BasicTextField2` 目前不支持 IME 事件，因此你将无法使用中文、日文或韩文虚拟键盘。

计划在 Compose Multiplatform 1.7.0 版本中全面支持该组件并支持其他平台。

### DialogWindow 的 alwaysOnTop 标志 {id="alwaysontop-flag-for-dialogwindow"}

为了避免对话框窗口被遮挡覆盖，你现在可以为 `DialogWindow` 可组合项使用 `alwaysOnTop` 标志。

详情请参阅[拉取请求](https://github.com/JetBrains/compose-multiplatform-core/pull/1120)。

## iOS {id="ios"}

### 无障碍功能支持改进 {id="accessibility-support-improvements"}

在此版本中：

* 对话框和弹出窗口已与无障碍功能正确集成，
* 使用 `UIKitView` 和 `UIKitViewController` 创建的互操作视图现在可被无障碍服务访问，
* 无障碍 API 已支持 `LiveRegion` 语义，
* 支持[无障碍滚动](https://github.com/JetBrains/compose-multiplatform-core/pull/1169)，
* 支持 `HapticFeedback`。

### 适用于 iOS 17 及更高版本的选择容器放大镜 {id="selection-container-magnifier-for-ios-17-and-higher"}

iOS 上的 Compose Multiplatform 选择容器现在可以模拟原生放大镜工具。

![文本放大镜处于激活状态的 iPhone 聊天应用屏幕截图](compose-1610-ios-magnifier.png){width=390}

### 用于 Dialog 居中的软键盘 Inset {id="software-keyboard-inset-for-dialog-centering"}

`Dialog` 可组合项的行为现在与 Android 保持一致：当软键盘出现在屏幕上时，对话框居中时会考虑应用程序窗口的有效高度。可以通过 `DialogProperties.useSoftwareKeyboardInset` 属性来选择禁用此行为。

## Web {id="web"}

### Kotlin/Wasm 支持进入 Alpha 阶段 {id="kotlin-wasm-support-in-alpha"}

实验性的 Compose Multiplatform for Web 现已进入 Alpha 阶段：

* 大部分 Web 功能与 Compose Multiplatform for Desktop 保持一致。
* 团队致力于推动 Web 平台的正式发布。
* 下一步是对大多数组件进行全面的浏览器适配。

请遵循[首个应用教程](quickstart.md)，了解如何设置并运行带有共享 UI 代码的 Web 应用。

### 基础 IME 键盘支持 {id="basic-ime-keyboard-support"}

Compose Multiplatform 的 Web 目标现在提供了对虚拟 (IME) 键盘的基础支持。

## Gradle 插件 {id="gradle-plugin"}

### 支持修改 macOS 最低版本 {id="possibility-to-modify-the-macos-minimum-version"}

在先前的版本中，如果不包含 Intel 版本，就无法将 macOS 应用上传到 App Store。现在，你可以在特定平台的 Compose Multiplatform 选项中为应用设置最低 macOS 版本：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                minimumSystemVersion = "12.0"
            }
        }
    }
}
```

详情请参阅[拉取请求](https://github.com/JetBrains/compose-multiplatform/pull/4271)。

### 支持通过 ProGuard 创建 Uber JAR {id="option-to-create-uber-jars-with-proguard-support"}

你现在可以使用 ProGuard Gradle 任务来创建 uber JAR（包含应用程序及所有依赖项 JAR 的复合包）。

详情请参阅[缩减与混淆](compose-native-distribution.md#minification-and-obfuscation)指南。

### 已知问题：MissingResourceException {id="known-issue-missingresourceexception"}

从 Kotlin 1.9.x 切换到 2.0.0（或反向切换）后，你可能会遇到 `org.jetbrains.compose.resources.MissingResourceException: Missing resource with path: ...` 错误。要解决此问题，请删除项目中的所有 `build` 目录。这包括位于项目根目录和各模块目录下的目录。