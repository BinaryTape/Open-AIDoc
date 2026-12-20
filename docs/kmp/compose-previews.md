[//]: # (title: Compose UI 预览)

你可以使用 `@Preview` 为 composable 添加注解，无需运行模拟器即可在 IDE（IntelliJ IDEA 和 Android Studio）中查看渲染的 UI：

![在 IDE 中预览 composable](compose-preview-split.png){width=700 style="block"}

[核心 Jetpack Compose `@Preview` 注解](https://developer.android.com/develop/ui/compose/tooling/previews)允许你在各种配置下使用测试数据将单个组件可视化。
此外，你还可以使用 [Compose Hot Reload](compose-hot-reload.md) 即时查看桌面 JVM 目标上运行的实时应用程序中的代码更改。

> 要在 Kotlin Multiplatform 项目的公共代码中启用 Compose 预览，
> 你需要一个 Android 目标，因为预览依赖于 Android 库。
> 
{style="note"}

从 Compose Multiplatform 1.10.0 开始，原生的 AndroidX `@Preview` 注解已支持多平台。
它取代了早期版本中[受限的实现](#deprecated-annotation)。

在本页中，你可以了解：

* [如何在不同项目配置的公共代码中启用预览](#preview-setup)，
* [如何使用其他形参来使用和自定义预览](#use-previews)，
* [Compose Multiplatform、AGP 与注解所支持组合的概览](#alternative-configurations)。

## 预览设置 {id="preview-setup"}

### 新项目 {id="new-project"}

如果你从零开始，可以使用 IDE 向导创建一个新项目，该向导已预配置了预览支持：

1. 安装适用于 IntelliJ IDEA 和 Android Studio 的 [Kotlin Multiplatform IDE 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)。
2. 按照 Kotlin Multiplatform 快速入门指南中的[创建项目部分](quickstart.md#create-a-project)进行操作。

使用向导创建的新项目包含一个带有 `@Preview` 注解的 `App()` 函数：

![在 IDE 中预览 composable](compose-preview-split-wizard.png){width=700 style="block"}

### 现有项目 {id="existing-project"}

要在现有项目中启用预览支持：

> 此设置假设你的项目配置了：
> * Compose Multiplatform 1.10 或更高版本。
> * 配置了 AGP 9.0 或更高版本的 Android。
> 
> 备选配置在[专属章节](#alternative-configurations)中说明。
>
{style="quote"}

1. 将必要的依赖项添加到包含共享 UI 的 KMP 模块的 `build.gradle.kts` 文件中：
   * `commonMain` 源集的注解依赖项：

     ```kotlin
     kotlin {
         sourceSets {
             commonMain.dependencies {
                 implementation("org.jetbrains.compose.ui:ui-tooling-preview:%org.jetbrains.compose%")
             }
         }
     }
     ```

   * Android 运行时类路径上的 tooling 依赖项。在顶级 `dependencies {}` 块中声明该依赖项：

     ```kotlin
     dependencies {
         androidRuntimeClasspath("org.jetbrains.compose.ui:ui-tooling:%org.jetbrains.compose%")
     }
     ```

2. 为 composable 添加 `@Preview` 注解：

   ```kotlin
   import androidx.compose.foundation.layout.Box
   import androidx.compose.material3.Text
   import androidx.compose.runtime.Composable
   import androidx.compose.ui.tooling.preview.Preview
   
   @Preview(widthDp = 50, heightDp = 50)
   @Composable
   fun SquareComposablePreview() {
       Box {
           Text("Hello World")
       }
   }
   ```

要查看预览，请将编辑器切换到 **Split** 或 **Design** 模式：

![在 IDE 中预览 composable](compose-preview-split-existing-project.png){width=700 style="block"}

如果预览为空，请构建项目或将其与 Gradle 文件同步。

## 使用预览 {id="use-previews"}

Compose Multiplatform 支持 Android tooling 提供的完整预览功能。
你可以使预览具有交互性、将预览复制为图像，或者使用不同的形参显示同一 `@Preview` composable 的多个版本。

有关可用功能的更多详情，请查看 [关于预览的 Android 指南](https://developer.android.com/develop/ui/compose/tooling/previews)。

<video src="compose_preview_interactive_mode.mp4" alt="Interactive mode" width="350" preview-src="compose_preview_interactive_mode.png"/>

通过配置其他形参，你可以控制 `@Composable` 函数在设计时预览中的呈现方式。
`androidx.compose.ui.tooling.preview.Preview` 注解在公共代码中支持与在 Android 上相同的形参，例如：

* `name`：预览的显示名称。
* `group`：预览的组名称，用于对相关预览进行逻辑组织和选择性显示。
* `widthDp`：最大宽度，单位为 [dp](https://developer.android.com/reference/kotlin/androidx/compose/ui/unit/Dp)。
* `heightDp`：最大高度，单位为 dp。
* `locale`：应用程序的当前语言区域。
* `fontScale`：字体的缩放比例，相对于基础密度缩放。
* `showBackground`：一个标记，用于确定是否对预览应用默认背景色。

> 可用形参的完整列表在 [Android 文档](https://developer.android.com/develop/ui/compose/tooling/previews#preview-parameters) 中进行了说明。
> 
{style="tip"}

`androidx.compose.ui.tooling.preview` 软件包还在公共代码中提供了其他预览工具：
* 多预览 (Multipreview) 注解：`@PreviewLightDark`、`@PreviewScreenSizes`、`@PreviewFontScale`。
* 带有 `PreviewParameterProvider` 的 `@PreviewParameter` 注解，用于向预览传递示例数据。

## 备选配置 {id="alternative-configurations"}

也可以在较旧版本的 Compose Multiplatform 和 Android Gradle Plugin 中启用预览：

* Compose Multiplatform 1.10 或更高版本，配合[已弃用的 `@Preview` 注解](#deprecated-annotation)，且 Android 配置为 AGP 9.0 或更高版本。
* Compose Multiplatform 1.10 或更高版本，配合新注解或[已弃用的 `@Preview` 注解](#deprecated-annotation)，且 Android 配置为 AGP 8.x。
* Compose Multiplatform 1.9，配合[已弃用的 `@Preview` 注解](#deprecated-annotation)，且 Android 配置为 AGP 8.x。

如果你使用的是 AGP 8.x，请使用 `debugImplementation` 代替 `androidRuntimeClasspath` [声明 tooling 依赖项](#existing-project)。

### 已弃用的注解（适用于低于 1.10.0 的 Compose Multiplatform 版本） {id="deprecated-annotation"}

`org.jetbrains.compose.ui.tooling.preview.Preview` 是 `@Preview` 注解的第一个多平台实现，模拟了仅限 Android 的体验。
它支持有限数量的形参，但提供了基本的预览功能。
要在你的共享代码中使用它，请[将运行时依赖项添加到你的 `commonMain` 源集](#existing-project)：

```kotlin
kotlin {
    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.compose.components:components-ui-tooling-preview:<your-CMP-version>")
        }
    }
}
```

自 Compose Multiplatform 1.10 起，此注解已被弃用。编译器会对每次使用报告警告。

## 后续步骤 {id="what-s-next"}

* 通过 [Compose Hot Reload](compose-hot-reload.md) 查看正在运行的桌面应用程序中的代码更改。
* 了解如何[测试 Compose Multiplatform UI](compose-test.md)。
* 了解 [Compose Multiplatform 与 Jetpack Compose 之间的关系](compose-multiplatform-and-jetpack-compose.md)。
* 了解如何[将你的项目迁移到 AGP 9.0](multiplatform-project-agp-9-migration.md)。
* 探索 [关于预览的 Android 指南](https://developer.android.com/develop/ui/compose/tooling/previews)。