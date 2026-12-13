[//]: # (title: Swift package 导出设置)

<web-summary>了解如何构建并将 XCFramework 作为适用于 iOS 应用的 Swift Package Manager 依赖项进行发布。</web-summary>

<tldr>
   这是一种远程集成方法。在以下情况下适用：<br/>

   * 你希望将最终应用程序的代码库与通用代码库分离开来。
   * 你已在本地计算机上设置了针对 iOS 目标的 Kotlin Multiplatform 项目。
   * 你使用 Swift Package Manager 来处理 iOS 项目中的依赖项。<br/>

   [选择最适合你的集成方法](multiplatform-ios-integration-overview.md)
</tldr>

你可以配置针对 Apple 目标的 Kotlin/Native 输出，以便将其作为 Swift Package Manager (SwiftPM) 依赖项使用。

假设有一个带有 iOS 目标的 Kotlin Multiplatform 项目。你可能希望将该 iOS 二进制文件作为依赖项提供给开发原生 Swift 项目的 iOS 开发者。使用 Kotlin Multiplatform 工具，你可以提供一个能够无缝集成到其 Xcode 项目中的工件。

本教程将展示如何通过使用 Kotlin Gradle 插件构建 [XCFramework](multiplatform-build-native-binaries.md#build-xcframeworks) 来实现此操作。

## 设置远程集成 {id="set-up-remote-integration"}

为了使你的框架可供使用，你需要上传两个文件：

* 包含 XCFramework 的 ZIP 归档文件。你需要将其上传到具有直接访问权限的便捷文件存储中（例如，创建附带该归档文件的 GitHub release，或使用 Amazon S3 或 Maven）。请选择最容易集成到你的工作流程中的选项。
* 描述该 package 的 `Package.swift` 文件。你需要将其推送到一个单独的 Git 仓库。

#### 项目配置选项 {initial-collapse-state="collapsed" collapsible="true" id="project-configuration-options"}

在本教程中，你将把 XCFramework 作为二进制文件存储在首选的文件存储中，并将 `Package.swift` 文件存储在单独的 Git 仓库中。

不过，你也可以采用不同的方式配置项目。请考虑以下组织 Git 仓库的选项：

* 将 `Package.swift` 文件与应打包到 XCFramework 中的代码存储在不同的 Git 仓库中。这样可以使 Swift 清单文件的版本控制独立于该文件所描述的项目。这是推荐的做法：它支持扩展，且通常更易于维护。
* 将 `Package.swift` 文件与 Kotlin Multiplatform 代码放在一起。这种方式更为直接，但请注意，在这种情况下，Swift package 和代码将使用相同的版本控制。SwiftPM 使用 Git 标签对 package 进行版本控制，这可能会与项目中使用的标签发生冲突。
* 将 `Package.swift` 文件存储在使用方项目的仓库中。这有助于避免版本控制和维护问题。但是，这种方法可能会在使用方项目的多仓库 SwiftPM 配置以及后续自动化方面引发问题：

  * 在多 package 项目中，只有一个使用方 package 可以依赖外部模块（以避免项目内部的依赖冲突）。因此，所有依赖于你的 Kotlin Multiplatform 模块的逻辑都应封装在特定的使用方 package 中。
  * 如果你使用自动化 CI 流程发布 Kotlin Multiplatform 项目，则该流程需要包括将更新后的 `Package.swift` 文件发布到使用方仓库。这可能会导致使用方仓库发生冲突更新，因此 CI 中的该阶段可能会难以维护。

> 如果一个 iOS 应用使用了由不同团队维护的多个库，则需要使用 umbrella 模块。
> 请参阅 [iOS 应用的 Umbrella 模块放置](multiplatform-ios-umbrella-module-placement.md)。
>
{style="tip"}

### 配置你的多平台项目 {id="configure-your-multiplatform-project"}

在以下示例中，Kotlin Multiplatform 项目的共享代码本地存储在 `shared` 模块中。如果你的项目结构不同，请将代码和路径示例中的 "shared" 替换为你的模块名称。

要设置 XCFramework 的发布：

1. 更新 `shared/build.gradle.kts` 配置文件，在 iOS 目标列表中调用 `XCFramework`：

   ```kotlin
   import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework
   
   kotlin {
       // 其他 Kotlin Multiplatform 目标
       // ...
       // 要导入到使用方项目中的模块名称
       val xcframeworkName = "Shared"
       val xcf = XCFramework(xcframeworkName)
   
       listOf(
           iosArm64(),
           iosSimulatorArm64(),
       ).forEach { 
           it.binaries.framework {
               baseName = xcframeworkName
               
               // 指定 CFBundleIdentifier 以唯一标识该框架
               binaryOption("bundleId", "org.example.${xcframeworkName}")
               xcf.add(this)
               isStatic = true
           }
       }
       //...
   }
   ```
   
2. 运行 Gradle 任务以创建框架：
   
   ```shell
   ./gradlew :shared:assembleSharedXCFramework
   ```
  
   生成的框架将在项目目录下的 `shared/build/XCFrameworks/release/Shared.xcframework` 文件夹中创建。

   > 如果你的项目使用了 SwiftPM 依赖项，从 Kotlin %kotlinEapVersion% 开始，该任务还会在 XCFramework 旁边生成一组与 SwiftPM 相关的文件。
   > 如[下文](#prepare-the-xcframework-and-the-swift-package-manifest)所述，你可以将生成的 `Package.swift` 与框架一起分发，而无需从头编写清单。
   >
   {style="note"} 

3. 如果你有多个包含共享代码且希望导出的模块（例如共享逻辑模块和共享 UI 模块），请[将它们合并到一个新的单一模块中](#exporting-multiple-modules-as-an-xcframework)，并分发这个 umbrella 模块。

### 准备 XCFramework 和 Swift package 清单 {id="prepare-the-xcframework-and-the-swift-package-manifest"}

1. 将 `Shared.xcframework` 文件夹压缩为 ZIP 文件，并计算生成归档文件的校验和，例如：
   
   `swift package compute-checksum Shared.xcframework.zip`

2. 将 ZIP 文件上传到你选择的文件存储中。该文件应可以通过直接链接访问。例如，以下是如何使用 GitHub 中的 release 来完成此操作：
   
   <deflist collapsible="true">
       <def title="上传到 GitHub release">
           <list type="decimal">
               <li>前往 <a href="https://github.com">GitHub</a> 并登录你的账号。</li>
               <li>导航到要在其中创建 release 的仓库。</li>
               <li>在右侧的 <b>Releases</b> 部分中，点击 <b>Create a new release</b> 链接。</li>
               <li>填写发布信息，添加或创建新标签，指定发布标题并编写描述。</li>
               <li>
                   <p>通过底部的 <b>Attach binaries by dropping them here or selecting them</b> 字段上传包含 XCFramework 的 ZIP 文件：</p>
                   <img src="github-release-description.png" alt="填写发布信息" width="700"/>
               </li>
               <li>点击 <b>Publish release</b>。</li>
               <li>
                   <p>在 release 的 <b>Assets</b> 部分下，右键点击 ZIP 文件并在浏览器中选择<b>复制链接地址</b>（Copy link address）或类似选项：</p>
                   <img src="github-release-link.png" alt="复制上传文件的链接" width="500"/>
               </li>
         </list>
       </def>
   </deflist>

3. [推荐] 检查链接是否有效以及文件是否可以下载。在终端中运行以下命令：

    ```none
    curl <downloadable link to the uploaded XCFramework ZIP file>
    ```

4. 如果你的项目使用了 SwiftPM 依赖项，从 Kotlin %kotlinEapVersion% 开始，`assembleSharedXCFramework` Gradle 任务会在 XCFramework 旁边生成一个 `Package.swift` 文件。

   如果不是这种情况，你可以按照以下模板手动创建 `Package.swift` 文件：

   ```Swift
   // swift-tools-version:5.3
   import PackageDescription
    
   let package = Package(
      name: "Shared",
      platforms: [
        .iOS(.v14),
      ],
      products: [
         .library(name: "Shared", targets: ["Shared"])
      ],
      targets: [
         .binaryTarget(
            name: "Shared",
            url: "<link to the uploaded XCFramework ZIP file>",
            checksum:"<checksum calculated for the ZIP file>")
      ]
   )
   ```
   
5. 指定缺失的字段：
   * 在 `url` 字段中，指定包含 XCFramework 的 ZIP 归档文件的链接。
   * 在 `checksum` 字段中，指定之前为 ZIP 文件计算的校验和。

6. [推荐] 要验证生成的清单，可以在包含 `Package.swift` 文件的目录下运行以下 shell 命令：

    ```shell
    swift package reset && swift package show-dependencies --format json
    ```
    
    输出将描述发现的任何错误，或者在清单正确时显示成功下载和解析的结果。

7. 将 `Package.swift` 文件推送到你的远程仓库。请确保创建并推送带有该 package 语义化版本的 Git 标签。

### 添加 package 依赖项 {id="add-the-package-dependency"}

现在这两个文件都可以访问了，你可以将创建的 package 依赖项添加到现有的客户端 iOS 项目中，或创建一个新项目。要添加 package 依赖项：

1. 在 Xcode 中，选择 **File | Add Package Dependencies**。
2. 在搜索栏中，输入包含 `Package.swift` 文件的 Git 仓库的 URL：

   ![指定包含 package 文件的仓库](multiplatform-spm-url.png)

3. 点击 **Add package** 按钮，然后为该 package 选择产品（product）及对应的目标。

   > 如果你正在制作 Swift package，该对话框会有所不同。在这种情况下，点击 **Copy package** 按钮。这会将一行 `.package` 放入剪贴板。将此行粘贴到你自己的 `Package.swift` 文件的 [Package.Dependency](https://developer.apple.com/documentation/packagedescription/package/dependency) 代码块中，并将所需的产品添加到相应的 `Target.Dependency` 代码块中。
   >
   {style="tip"}

### 检查你的设置 {id="check-your-setup"}

要检查所有内容是否设置正确，请在 Xcode 中测试导入：

1. 在项目中，导航到你的 UI 视图文件，例如 `ContentView.swift`。
2. 将代码替换为以下代码片段：
   
    ```Swift
    import SwiftUI
    import Shared
    
    struct ContentView: View {
        var body: some View {
            VStack {
                Image(systemName: "globe")
                    .imageScale(.large)
                    .foregroundStyle(.tint)
                Text("Hello, world! \(Shared.Platform_iosKt.getPlatform().name)")
            }
            .padding()
        }
    }
    
    #Preview {
        ContentView()
    }
    ```
   
    在这里，你导入 `Shared` XCFramework，然后在 `Text` 字段中使用它来获取平台名称。

3. 确保预览已更新为新文本。

## 将多个模块导出为 XCFramework {id="exporting-multiple-modules-as-an-xcframework"}

要使来自多个 Kotlin Multiplatform 模块的代码作为 iOS 二进制文件可用，请将这些模块合并到一个单一的 umbrella 模块中。然后，构建并导出该 umbrella 模块的 XCFramework。

例如，你有一个 `network` 模块和一个 `database` 模块，并将它们合并到一个 `together` 模块中：

1. 在 `together/build.gradle.kts` 文件中，指定依赖项和框架配置：

    ```kotlin
    kotlin {
        val frameworkName = "together"
        val xcf = XCFramework(frameworkName)
    
        listOf(
            iosArm64(),
            iosSimulatorArm64()
        ).forEach { iosTarget ->
            // 与上述示例相同，
            // 并添加了对依赖项的 export 调用
            iosTarget.binaries.framework {
                export(projects.network)
                export(projects.database)
    
                baseName = frameworkName
                xcf.add(this)
            }
        }
    
        // 将依赖项设置为 "api"（而不是 "implementation"）以导出底层模块
        sourceSets {
            commonMain.dependencies {
                api(projects.network)
                api(projects.database)
            }
        }
    }
    ```

2. 包含的每个模块都应配置其 iOS 目标，例如：

    ```kotlin
    kotlin {
        android {
            //...
        }
        
        iosArm64()
        iosSimulatorArm64()
        
        //...
    }
    ```

3. 在 `together` 文件夹中创建一个空的 Kotlin 文件，例如 `together/src/commonMain/kotlin/Together.kt`。这是一个变通方案，因为如果导出的模块不包含任何源代码，Gradle 脚本目前无法组装框架。

4. 运行组装框架的 Gradle 任务：

    ```shell
    ./gradlew :together:assembleTogetherReleaseXCFramework
    ```

5. 按照[上一节](#prepare-the-xcframework-and-the-swift-package-manifest)中的步骤准备 `together.xcframework`：对其进行归档、计算校验和、将归档的 XCFramework 上传到文件存储，以及创建并推送 `Package.swift` 文件。

现在，你可以将依赖项导入到 Xcode 项目中。添加 `import together` 指令后，`network` 和 `database` 模块中的类都将可以在 Swift 代码中导入使用。

> 当导出的模块独立开发和发布时，单个模块的每次更新都需要重新发布 umbrella XCFramework。
> 要了解在 iOS 应用仓库中构建 umbrella 框架的替代方案，请参阅 [iOS 应用的 Umbrella 模块放置](multiplatform-ios-umbrella-module-placement.md)。
>
{style="note"}