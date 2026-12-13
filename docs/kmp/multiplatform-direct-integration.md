[//]: # (title: 直接集成)

<web-summary>了解如何通过使用 Xcode 构建脚本进行直接集成，将 Kotlin Multiplatform 框架连接到 iOS 应用。</web-summary>

<tldr>
   这是一种本地集成方法。在以下情况下适用：<br/>

   * 你已在本地计算机上设置了以 iOS 为目标的 Kotlin Multiplatform 项目。
   * 你的 Kotlin Multiplatform 项目没有 CocoaPods 依赖项。<br/>

   [选择最适合你的集成方法](multiplatform-ios-integration-overview.md)
</tldr>

如果你希望通过在 Kotlin Multiplatform 项目与 iOS 项目之间共享代码来同时开发它们，可以使用专用脚本设置直接集成。

该脚本会自动完成在 Xcode 中将 Kotlin 框架连接到 iOS 项目的过程：

![直接集成示意图](direct-integration-scheme.svg){width=700}

该脚本使用专为 Xcode 环境设计的 `embedAndSignAppleFrameworkForXcode` Gradle 任务。在设置过程中，你需要将其添加到 iOS 应用构建的 Run Script 阶段。此后，在运行 iOS 应用构建之前，Kotlin 工件将被构建并包含在派生数据中。

总体而言，该脚本会：

* 将编译后的 Kotlin 框架复制到 iOS 项目结构中的正确目录下。
* 处理嵌入式框架的代码签名过程。
* 确保在 Xcode 中的 iOS 应用中能够反映出 Kotlin 框架的代码更改。

## 如何设置 {id="how-to-set-up"}

如果你当前正在使用 CocoaPods 插件连接 Kotlin 框架，请先进行迁移。如果你的项目没有 CocoaPods 依赖项，请[跳过此步骤](#connect-the-framework-to-your-project)。

### 从 CocoaPods 插件迁移 {id="migrate-from-the-cocoapods-plugin"}

要从 CocoaPods 插件迁移：

1. 在 Xcode 中，通过 **Product** | **Clean Build Folder** 或使用 <shortcut>Cmd + Shift + K</shortcut> 快捷键清理构建目录。
2. 在包含 Podfile 的目录下，运行以下命令：

    ```none
   pod deintegrate
   ```

3. 从 `build.gradle(.kts)` 文件中移除 `cocoapods {}` 块。
4. 删除 `.podspec` 文件和 Podfile。

### 将框架连接到你的项目 {id="connect-the-framework-to-your-project"}

要将从多平台项目生成的 Kotlin 框架连接到你的 Xcode 项目：

1. 仅当声明了 `binaries.framework` 构建配置选项时，才会注册 `embedAndSignAppleFrameworkForXcode` 任务。在你的 Kotlin Multiplatform 项目中，检查 `build.gradle.kts` 文件中的 iOS 目标声明。
2. 在 Xcode 中，通过双击项目名称打开 iOS 项目设置。
3. 在左侧的 **Targets** 部分中，选择你的目标，然后导航到 **Build Phases** 选项卡。
4. 点击 **+** 并选择 **New Run Script Phase**。

   ![添加运行脚本阶段](xcode-run-script-phase-1.png){width=700}

5. 调整以下脚本并将其粘贴到新阶段的脚本文本字段中：

   ```bash
   if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
       echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
       exit 0
   fi
   cd "<Path to the root of the multiplatform project>"
   ./gradlew :<Shared module name>:embedAndSignAppleFrameworkForXcode
   ```

   * 在 `cd` 命令中，指定 Kotlin Multiplatform 项目根目录的路径，例如 `$SRCROOT/..`。
   * 在 `./gradlew` 命令中，指定共享模块的名称，例如 `:shared` 或 `:sharedUI`。

     如果共享代码是作为来自其他仓库的库发布的，则此模块可以是存储在 iOS 应用仓库中的伞形模块（umbrella module）。参见 [iOS 应用的伞形模块放置](multiplatform-ios-umbrella-module-placement.md)。
   
   当你启动 iOS 运行配置时，IntelliJ IDEA 和 Android Studio 会在启动 Xcode 构建之前构建 Kotlin 框架依赖项，并将 `OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED` 环境变量设置为 "YES"。提供的 Shell 脚本会检查该变量，并防止从 Xcode 第二次构建 Kotlin 框架。
     
   > 当你为不支持此功能的项目启动 iOS 运行配置时，IDE 会建议修复以设置构建保护。
   >
   {style="note"}

6. 禁用 **Based on dependency analysis** 选项。

   ![添加脚本](xcode-run-script-phase-2.png){width=700}

   这可确保 Xcode 在每次构建期间都运行该脚本，并且不会每次都警告缺少输出依赖项。

7. 将 **Run Script** 阶段上移，放置在 **Compile Sources** 阶段之前。

   ![拖动 Run Script 阶段](xcode-run-script-phase-3.png){width=700}

8. 在 **Build Settings** 选项卡上，禁用 **Build Options** 下的 **User Script Sandboxing** 选项：

   ![User Script Sandboxing](disable-sandboxing-in-xcode-project-settings.png){width=700}

   > 如果你在未先禁用沙箱的情况下构建了 iOS 项目，则可能需要重启 Gradle 守护进程（daemon）。停止可能已被沙箱化的 Gradle 守护进程：
   > ```shell
   > ./gradlew --stop
   > ```
   >
   {style="tip"}

9. 在 Xcode 中构建项目。如果一切设置正确，项目将成功构建。

> 如果你拥有不同于默认 `Debug` 或 `Release` 的自定义构建配置，请在 **Build Settings** 选项卡上的 **User-Defined** 下添加 `KOTLIN_FRAMEWORK_BUILD_TYPE` 设置，并将其设置为 `Debug` 或 `Release`。
>
{style="note"}

## 下一步 {id="what-s-next"}

在使用 Swift Package Manager 时，你也可以利用本地集成。[了解如何在本地包中添加对 Kotlin 框架的依赖项](multiplatform-spm-local-integration.md)。