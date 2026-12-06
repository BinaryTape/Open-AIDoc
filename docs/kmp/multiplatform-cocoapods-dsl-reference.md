[//]: # (title: CocoaPods Gradle 插件 DSL 参考)

<tldr>

* 在添加 Pod 依赖项之前，请先[完成初始配置](multiplatform-cocoapods-overview.md#set-up-an-environment-to-work-with-cocoapods)。
* 查看在 [Kotlin 项目中设置了不同 Pod 依赖项](https://github.com/Kotlin/kmp-with-cocoapods-multitarget-xcode-sample)的示例项目。
* 查看[拥有多个目标的 Xcode 项目依赖于 Kotlin 库](https://github.com/Kotlin/kmp-with-cocoapods-multitarget-xcode-sample)的示例项目。

</tldr>
<show-structure for="chapter,procedure" depth="2"/>

Kotlin CocoaPods Gradle 插件是用于创建 Podspec 文件的工具。将 Kotlin 项目与 [CocoaPods 依赖管理器](https://cocoapods.org/)集成时需要这些文件。

本 DSL 参考列出了 Kotlin CocoaPods Gradle 插件的主要块、函数与属性，可供在设置 CocoaPods 集成时使用。

## 启用插件 {id="enable-the-plugin"}

要应用 CocoaPods 插件，请将以下代码行添加到 `build.gradle(.kts)` 文件中：

```kotlin
plugins {
   kotlin("multiplatform") version "%kotlinVersion%"
   kotlin("native.cocoapods") version "%kotlinVersion%"
}
```

插件版本与 [Kotlin 发布版本](https://kotlinlang.org/docs/releases.html)一致。最新稳定版本为 %kotlinVersion%。

## `cocoapods {}` 块 {id="cocoapods-block"}

`cocoapods {}` 块是 CocoaPods 配置的顶级块。它包含有关 Pod 的常规信息，包括 Pod 版本、摘要以及主页等必需信息，同时还包含可选功能。

您可以在其内部使用以下块、函数和属性：

| **名称**                               | **描述**                                                                                                                                                                                                                         | 
|---------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `version`                             | Pod 的版本。如果未指定，则使用 Gradle 项目版本。如果这些属性均未配置，将会收到错误。                                                                                                                                             |
| `summary`                             | 从该项目构建的 Pod 的必需描述。                                                                                                                                                                                                  |
| `homepage`                            | 从该项目构建的 Pod 主页的必需链接。                                                                                                                                                                                             |
| `authors`                             | 指定从该项目构建的 Pod 的作者。                                                                                                                                                                                                 |
| `podfile`                             | 配置现有的 Podfile。                                                                                                                                                                                                             |
| `noPodspec()`                         | 设置插件不为 `cocoapods` 部分生成 Podspec 文件。                                                                                                                                                                                 |
| `name`                                | 从该项目构建的 Pod 的名称。如果未提供，则使用项目名称。                                                                                                                                                                         |
| `license`                             | 从该项目构建的 Pod 的许可证、其类型及文本。                                                                                                                                                                                     |
| `framework`                           | framework 块用于配置插件生成的框架。                                                                                                                                                                                            |
| `source`                              | 从该项目构建的 Pod 的位置。                                                                                                                                                                                                      |
| `extraSpecAttributes`                 | 配置其他 Podspec 属性，例如 `libraries` 或 `vendored_frameworks`。                                                                                                                                                               |
| `xcodeConfigurationToNativeBuildType` | 将自定义 Xcode 配置映射到 NativeBuildType："Debug" 映射到 `NativeBuildType.DEBUG`，"Release" 映射到 `NativeBuildType.RELEASE`。                                                                                                 |
| `publishDir`                          | 配置 Pod 发布的输出目录。                                                                                                                                                                                                        |
| `pods`                                | 返回 Pod 依赖项列表。                                                                                                                                                                                                           |
| `pod()`                               | 为从该项目构建的 Pod 添加 CocoaPods 依赖项。                                                                                                                                                                                     |
| `specRepos`                           | 使用 `url()` 添加规范仓库。当使用私有 Pod 作为依赖项时，此项是必需的。详细信息请参阅 [CocoaPods 文档](https://guides.cocoapods.org/making/private-cocoapods.html)。                                                           |

### 目标 {id="targets"}

| iOS                 | macOS        | tvOS                 | watchOS                 |
|---------------------|--------------|----------------------|-------------------------|
| `iosArm64`          | `macosArm64` | `tvosArm64`          | `watchosArm64`          |
| `iosSimulatorArm64` |              | `tvosSimulatorArm64` | `watchosSimulatorArm64` |
|                     |              |                      | `watchosDeviceArm64`    |

对于每个目标，使用 `deploymentTarget` 属性指定 Pod 库的最低目标版本。

应用后，CocoaPods 会将 `debug` 和 `release` 框架同时作为所有目标的输出二进制文件添加。

```kotlin
kotlin {
    iosArm64()
   
    cocoapods {
        version = "2.0"
        name = "MyCocoaPod"
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"
        
        extraSpecAttributes["vendored_frameworks"] = 'CustomFramework.xcframework'
        license = "{ :type => 'MIT', :text => 'License text'}"
        source = "{ :git => 'git@github.com:vkormushkin/kmmpodlibrary.git', :tag => '$version' }"
        authors = "Kotlin Dev"
        
        specRepos {
            url("https://github.com/Kotlin/kotlin-cocoapods-spec.git")
        }
        pod("example")
        
        xcodeConfigurationToNativeBuildType["CUSTOM_RELEASE"] = NativeBuildType.RELEASE
   }
}
```

### `framework {}` 块 {id="framework-block"}

`framework {}` 块嵌套在 `cocoapods` 内部，用于配置从项目构建的 Pod 的框架属性。

> 请注意，`baseName` 为必填字段。
>
{style="note"}

| **名称**           | **描述**                                                                                | 
|--------------------|-----------------------------------------------------------------------------------------|
| `baseName`         | 必需的框架名称。请使用此属性代替已弃用的 `frameworkName`。                              |
| `isStatic`         | 定义框架链接类型。默认情况下为动态链接。                                                |
| `transitiveExport` | 启用依赖项导出。                                                                        |                                                      

```kotlin
kotlin {
    cocoapods {
        version = "2.0"
        framework {
            baseName = "MyFramework"
            isStatic = false
            export(project(":anotherKMMModule"))
            transitiveExport = true
        }
    }
}
```

## `pod()` 函数 {id="pod-function"}

`pod()` 函数调用会为从该项目构建的 Pod 添加 CocoaPods 依赖项。每个依赖项都需要单独的函数调用。

您可以在函数形参中指定 Pod 库的名称，并在其配置块中指定其他形参值，例如库的 `version` 和 `source`：

| **名称**                     | **描述**                                                                                                                                                                                                                                                                                           | 
|------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `version`                    | 库版本。要使用库的最新版本，请省略该形参。                                                                                                                                                                                                                                                         |
| `source`                     | 通过以下方式配置 Pod：<list><li>使用 `git()` 从 Git 仓库配置。在 `git()` 后的块中，您可以指定 `commit` 使用特定提交，指定 `tag` 使用特定标记，以及指定 `branch` 使用仓库中的特定分支</li><li>使用 `path()` 从本地仓库配置</li></list>                                                         |
| `packageName`                | 指定软件包名称。                                                                                                                                                                                                                                                                                   |
| `extraOpts`                  | 指定 Pod 库的选项列表。例如，特定标志：<code-block lang="Kotlin" code="extraOpts = listOf(&quot;-compiler-option&quot;)"/>                                                                                                                                                                       |
| `linkOnly`                   | 指示 CocoaPods 插件将 Pod 依赖项与动态框架配合使用，而不生成 cinterop 绑定。若与静态框架配合使用，该选项将完全移除 Pod 依赖项。                                                                                                                                                                    |
| `interopBindingDependencies` | 包含对其他 Pod 的依赖项列表。在为新 Pod 构建 Kotlin 绑定时会使用此列表。                                                                                                                                                                                                                          |
| `useInteropBindingFrom()`    | 指定用作依赖项的现有 Pod 的名称。该 Pod 应在函数执行之前声明。该函数指示 CocoaPods 插件在为新 Pod 构建绑定时，使用现有 Pod 的 Kotlin 绑定。                                                                                                                                                      |

```kotlin
kotlin {
    iosArm64()
    
    cocoapods {
        version = "2.0"
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"
        ios.deploymentTarget = "16.0"
      
        pod("pod_dependency") {
            version = "1.0"
            extraOpts += listOf("-compiler-option")
            linkOnly = true
            source = path(project.file("../pod_dependency"))
        }
    }
}
```

## 后续步骤 {id="what-s-next"}

* [在 Kotlin Gradle 插件仓库中查看 Kotlin DSL 的完整语法](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/targets/native/cocoapods/CocoapodsExtension.kt)
* [在您的 Kotlin 项目中添加对 Pod 库的依赖项](multiplatform-cocoapods-libraries.md)
* [设置 Kotlin 项目与 Xcode 项目之间的依赖项](multiplatform-cocoapods-xcode.md)