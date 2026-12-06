[//]: # (title: 在项目中设置 Swift 导出)
<primary-label ref="beta"/>

要设置 Swift 导出，请在构建文件中使用 `export { swift {} }` DSL。它描述了模块如何导出到 Swift，例如 Swift 模块名称和收起规则。请使用 `@OptIn(ExperimentalSwiftExportDsl::class)` 启用该 DSL。

你可以通过两种方式将 Swift 导出产物接入 Xcode：

* 通过 [Xcode 直接集成](#direct-integration)，Gradle 作为 Xcode 构建的一个构建阶段运行，并将生成的 Swift 模块放入应用的构建目录中。
* 通过 [Swift package 生成](#swift-package-generation)，Gradle 会生成一个自包含的 Swift package，你可以将其作为依赖项添加到 Xcode 项目或其他 Swift package 中，而无需在 Xcode 中设置单独的构建阶段。

> 你也可以克隆我们已配置好 Swift 导出的[公开示例](https://github.com/Kotlin/swift-export-sample)。
> 其中包含配置示例、正常工作的 package 消费方以及已知限制。
>
{style="tip"}

## 直接集成 {id="direct-integration"}

将 iOS 框架连接到 Xcode 项目的[直接集成方式](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)是在 IntelliJ IDEA 中使用 Kotlin Multiplatform 插件或通过 [Web 向导](https://kmp.jetbrains.com/)创建的 Kotlin Multiplatform 项目的标准配置。

### 配置 Kotlin 项目 {id="configure-kotlin-project"}

对于与 Xcode 的直接集成，请配置共享模块的 `build.gradle.kts` 文件。其中必须包含 `xcodeIntegration()` 调用，以启用 Xcode 作为 Swift 导出的消费方，并通过以下方式建立集成：

* 注册 Xcode 在 **Run Script** 构建阶段中运行的 [`embedSwiftExportForXcode` 任务](#configure-xcode-project)。
* 添加 Gradle 配置与任务，用以解析导出图、为模块及其依赖项生成 Swift 代码，并针对 Xcode 进行编译。

已导出模块声明的依赖项会自动导出：

* 直接的 `api` 依赖项会被完全导出，这意味着其全部公共 API 均可在 Swift 中使用。
* 直接的 `implementation` 依赖项和传递依赖项会以传递方式导出，这意味着只有暴露在已导出模块公共 API 中的那部分 API 才可在 Swift 中使用。

你可以使用项目中以下构建文件作为设置 Swift 导出的起点：

```kotlin
// subproject/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 将 ":subproject" 作为 ":shared" 的依赖项导出时使用此配置
    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // 设置根模块名称
            moduleName = "Subproject"

            // 设置收起规则
            // 从生成的 Swift 代码中移除包前缀
            rootPackage = "com.subproject.library"
        }
    }
}
```

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // 设置根模块名称
            moduleName = "Shared"

            // 设置收起规则
            // 从生成的 Swift 代码中移除包前缀
            rootPackage = "com.example.sandbox"

            // 为此模块启用 Xcode 集成
            xcodeIntegration {
                // 配置外部模块导出
                configure(libs.utils) {
                    // 可选：覆盖导出的模块名称
                    moduleName = "Utils"
                    // 可选：覆盖已导出依赖项的收起规则
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // 这些依赖项会自动
                // 包含在 Swift 导出中
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```

直接集成会自动生成所有必要的文件，包括 `swiftmodule` 文件、静态 `.a` 库、头文件以及 `modulemap` 文件，并将它们复制到 Xcode 的构建目录中。

你可以通过两种方式覆盖已导出依赖项的默认 `moduleName` 和 `rootPackage` 值：

* 在依赖项自身的构建文件的 `export { swift {} }` 块中。
* 在使用该依赖项的模块的构建文件中，通过 `xcodeIntegration {}` 块内的 `configure()` 函数进行覆盖。该函数接受项目依赖项、外部依赖项以及版本目录访问器。

如果存在多个值，Swift 导出将按以下顺序应用第一个可用值：

1. 使用方模块在 `xcodeIntegration {}` 块中设置的值。
2. 依赖项在自身构建文件中声明的值。
3. 从依赖项坐标派生的默认值。

由依赖项声明的配置是可发布的：如果库作者为该库提供了选项覆盖，Gradle 会在 Swift 导出期间自动获取并应用它们。而在 `xcodeIntegration {}` 块中声明的覆盖仅适用于本地构建，绝不会被发布。

> 如果你对不属于导出图的依赖项调用了 `configure()`，或者两个导出的依赖项具有相同的 Swift 模块名称，则构建会失败。
>
{style="warning"}

### 配置 Xcode 项目 {id="configure-xcode-project"}

要配置 Xcode 以将 Swift 导出集成到你的项目中：

1. 在 Xcode 中，打开项目设置。
2. 在 **Build Phases** 选项卡上，找到包含 `embedAndSignAppleFrameworkForXcode` 任务的 **Run Script** 阶段。
3. 在 Run Script 阶段中将脚本替换为 `embedSwiftExportForXcode` 任务。以上述[示例](#configure-kotlin-project)为例：

   ```bash
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   ![添加 Swift 导出脚本](xcode-swift-export-run-script-phase.png){width=700}

4. 构建项目。

构建会在输出目录中生成 Swift 模块。

## Swift package 生成 {id="swift-package-generation"}

作为直接集成的替代方案，Swift 导出可以生成一个包含 Swift API 源代码、桥接和运行时头文件以及带有已编译 Kotlin 库的 XCFramework 的 Swift package。

在这种情况下，你只需在 Xcode 项目中使用该 Swift package 即可。Xcode 会编译 Swift 源代码，不需要单独的 Gradle 构建阶段。请在安装了 Xcode 的 macOS 上生成该 package，并将 iOS 应用的部署目标设置为 **iOS 18.0** 或更高版本。

在共享模块中，启用 `swiftPackageIntegration` 代替用于[直接集成](#configure-kotlin-project)的 `xcodeIntegration`。如果是从直接集成切换过来的，还需要从 Xcode 中移除 `embedSwiftExportForXcode` 运行脚本：

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {
    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            moduleName = "Shared"
            rootPackage = "com.example.sandbox"

            swiftPackageIntegration {
                // 可选：指定 package 输出目录 
                outputDirectory.set(
                    layout.projectDirectory.dir("SwiftPackage")
                )
            }
        }
    }
}
```

`outputDirectory` 是可选的，默认值为模块构建脚本旁的 `SwiftPackage` 目录。该 package 包含已配置的 Apple 目标（在此示例中为 iOS 设备和模拟器）。要自定义依赖项导出，请像直接集成示例中一样，将 `configure()` 调用放置在 `swiftPackageIntegration` 内。

示例流程如下：

1. 在 `shared/src/commonMain/kotlin/Greeting.kt` 中声明一个函数：

    ```kotlin
    package com.example.sandbox
    
    fun greeting(): String = "Hello from Kotlin"
    ```

2. 运行所需的 Kotlin 二进制构建配置对应的导出任务：

    ```bash
    # 生成 shared/SwiftPackage/Debug
    ./gradlew :shared:exportDebugSwiftPackage
    
    # 生成 shared/SwiftPackage/Release
    ./gradlew :shared:exportReleaseSwiftPackage
    ```

3. 在 Xcode 中，选择 **File | Add Package Dependencies | Add Local**，并选择 `shared/SwiftPackage/Debug` 或 `shared/SwiftPackage/Release`（而不是它们的父目录）。

4. 将 **SharedLibrary** 产品添加到你的应用 target 中。其名称为已配置的 `moduleName` 加上 `Library`。Swift 中的 `import` 则只需单独使用 `Shared`。

5. 在 Swift 中导入该模块并调用导出的函数。包名已在 `rootPackage` 中指定，因此你可以直接调用 `greeting()`：

    ```swift
    import Shared
    
    print(greeting())
    ```

更改 Kotlin 代码或导出配置后，请重新运行导出任务，然后重新构建应用。切换 Xcode 的构建配置不会切换 package 目录：依赖 `Debug` 的项目仍会使用 Debug 版 Kotlin 二进制文件。当你需要 release 版二进制文件时，请选择 `Release` package。

Swift package 生成的已知问题：

* 目前不支持通过 `swiftPMDependencies` 导入的依赖项。
* 如果 SwiftUI 预览在使用生成的 package 时崩溃，请尝试 **Editor | Canvas | Use Legacy Previews Execution** 或将 package 产品设为动态（参见 [KT-91412](https://youtrack.jetbrains.com/issue/KT-91412)）。

## 当前限制 {id="current-limitations"}

Swift 导出的常规已知问题：

* Swift 导出 DSL 没有用于传递编译器实参（包括链接任务的实参）的 API。请改在 `compilerOptions {}` 块的*模块级别*设置所需选项。如果你的项目需要通过 Swift 导出 DSL 传递编译器实参，请在 [YouTrack](https://kotl.in/issue) 中描述你的用例。
* 当使用需要显式选择加入（opt-in）的声明时，请在导出模块的 Gradle 构建文件中添加显式的 `optIn` 编译器选项。例如，对于 `kotlinx.datetime` 库：

  ```kotlin
  export {
      swift {
          moduleName = "Shared"

          xcodeIntegration {
              configure("org.jetbrains.kotlinx:kotlinx-datetime:%dateTimeVersion%") {
                  moduleName = "KotlinDateTime"
                  rootPackage = "kotlinx.datetime"
              }
          }
      }
  }

  // 在模块级别添加单独的 opt-in 块
  compilerOptions {
      optIn.add("kotlin.time.ExperimentalTime")
  }
  ```

## 下一步 {id="what-s-next"}

* [查看 Kotlin 声明如何映射到 Swift](native-swift-export-mappings.md)
* [从 Objective-C 互操作迁移到 Swift 导出](native-swift-export-migration-guide.md)
* [详细了解 iOS 集成方式](https://kotlinlang.org/docs/multiplatform/multiplatform-ios-integration-overview.html)