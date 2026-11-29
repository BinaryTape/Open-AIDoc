[//]: # (title: 将 Swift package 作为依赖项添加到 KMP 模块)
<primary-label ref="alpha"/>

<tldr>
   <p>Swift Package Manager (SwiftPM) 发挥着与 CocoaPods 相同的作用：
   它可以让你透明地编排 iOS 应用程序的原生 iOS 依赖项。</p>
   <p>在这里，你可以了解如何在 KMP 项目中设置 SwiftPM 依赖项，
   以及在必要时如何将 KMP 配置从 CocoaPods 迁移到 SwiftPM。</p>
</tldr>

> 此功能处于 [Alpha](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 阶段。
> 如有任何问题或反馈，请在专门的 Kotlin Slack 频道中分享：[#kmp-swift-package-manager](https://kotlinlang.slack.com/archives/C09TW68099C)
>
{style="note"}

集成了 SwiftPM 导入的 Kotlin Gradle 插件允许你使用为 Apple 目标声明的 SwiftPM 依赖项，从 Objective-C 和 Swift 代码中导入 Objective-C API。

对于传递依赖项（依赖于那些使用 SwiftPM 导入的项目的项目），Kotlin Gradle 插件会自动提供来自 SwiftPM 依赖项所需的机器码。
例如，在运行 Kotlin/Native 测试或链接框架时，你无需进行任何额外配置。

> 尚不支持将使用 SwiftPM 导入的 KMP 模块本身[导出](multiplatform-spm-export.md)为 Swift package，该操作可能无法正常工作。
> 详情请参阅此 [YouTrack 问题](https://youtrack.jetbrains.com/issue/KT-84420)，并告诉我们你的用例。
>
{style="note"}

要配置你的项目：

1. [设置开发环境](#set-the-kotlin-multiplatform-gradle-plugin-version)
2. [在 KMP 模块中添加并使用 SwiftPM 依赖项](#add-and-use-swiftpm-dependencies)

## 设置 Kotlin Multiplatform Gradle 插件版本 {id="set-the-kotlin-multiplatform-gradle-plugin-version"}

要试用 SwiftPM 导入功能，请确保使用的是 Kotlin Multiplatform Gradle 插件的 **%kotlinEapVersion%** 版本。
`gradle/libs.versions.toml` 文件示例：

```toml
[versions]
kotlin = "%kotlinEapVersion%"

[plugins]
kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
```

## 添加并使用 SwiftPM 依赖项 {id="add-and-use-swiftpm-dependencies"}

> 有关实际工作示例，请参阅我们的示例项目：
> 
> * [SwiftUI 和 Firebase 示例应用](https://github.com/Kotlin/kmp-with-swiftpm-firebase-sample)，`master` 分支使用 SwiftPM，`cocoapods` 分支使用 CocoaPods。
> * [Compose Multiplatform iOS 示例应用](https://github.com/Kotlin/kmp-with-cocoapods-compose-sample/tree/spm_import), `master` 分支使用 CocoaPods，`spm_import` 分支使用 SwiftPM。
>
{type="tip"}

### 配置构建 {id="configure-the-build"}

可以在声明 Apple 目标的 `build.gradle.kts` 文件的 `swiftPMDependencies {}` 块中添加具体的 SwiftPM 依赖项。
例如，针对 Firebase：

```kotlin
kotlin {
    iosArm64()
    iosSimulatorArm64()

    swiftPMDependencies {
        // 将 FirebaseAnalytics 导入到 Kotlin 代码中
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.5.0"),
            products = listOf(product("FirebaseAnalytics")),
        )
        // swift-protobuf 是 Firebase 的传递依赖项，
        // 因此只有在想要使用特定版本时
        // 才需要包含它
        swiftPackage(
            url = url("https://github.com/apple/swift-protobuf.git"),
            version = exact("1.32.0"),
            products = listOf(),
        )
    }
}
```

SwiftPM 集成基于 Clang 模块导入。
默认情况下，导入机制会自动发现指定 Swift package 中的 Clang 模块，并使所有可用模块对 Kotlin 代码可访问——这与 Swift 和 Objective-C 中的 API 可见性工作原理类似。
<!-- TODO link to where it is explained? -->

要禁用默认行为和自动模块发现，请将 `discoverClangModulesImplicitly` 设置为 `false`。
禁用模块发现后，SwiftPM 导入会使用 product 名称作为 Clang 模块名称。

若要导入名称与 product 名称不同的 Clang 模块，请使用 `importedClangModules` 参数，例如：

```kotlin
kotlin {
    swiftPMDependencies {
        // 如果将 'discoverClangModulesImplicitly' 设置为 'true'，
        // 则下面的 'importedClangModules' 形参将被忽略
        discoverClangModulesImplicitly = false

        // 导入的 package、它们的 product 以及 Clang 模块
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.5.0"),
            products = listOf(
                product("FirebaseAnalytics"),
                product("FirebaseFirestore")
            ),
            importedClangModules = listOf(
                "FirebaseAnalytics", 
                // FirebaseFirestore 的 Objective-C API 位于
                // 'FirebaseFirestoreInternal' Clang 模块中
                "FirebaseFirestoreInternal"
            ),
        )
    }
}
```

### 设置平台约束 {id="set-platform-constraints"}

某些 SwiftPM 依赖项可能无法为构建脚本中的所有目标编译或提供有效的 API。
例如，Google Maps SDK 目前仅支持 iOS 目标。

如果你的项目仅以 iOS 为目标，则无需显式声明平台。
但只要添加了另一个目标（例如 macOS），就需要为每个依赖项指定平台约束。

为了确保依赖项仅应用于相关的编译，请在 `product` 规范的 `platforms` 参数中指定正确的目标：

```kotlin
kotlin {
    iosArm64()
    iosSimulatorArm64()
    macosArm64()

    swiftPMDependencies {
        swiftPackage(
            url = url("https://github.com/googlemaps/ios-maps-sdk.git"),
            version = exact("10.3.0"),
            products = listOf(
                product(
                    "GoogleMaps", 
                    platforms = setOf(
                        // `GoogleMaps` package 将仅对
                        // iOS 编译可见
                        iOS()
                    )
                )
            )
        ) 
    }
}
```

### 运行 SwiftPM 集成任务 {id="run-the-swiftpm-integration-task"}

SwiftPM 导入工具会生成一个中间 package，用于跟踪当前 SwiftPM 依赖项的列表。
首次将 SwiftPM 依赖项添加到项目中时，你需要将 Xcode 项目与生成的 package 进行链接。

为此，请在项目目录中使用以下命令运行专用的 Gradle 任务：

```shell
XCODEPROJ_PATH='/path/to/project/iosApp/iosApp.xcodeproj' ./gradlew :kotlin-library:integrateLinkagePackage
```

该命令将生成 SwiftPM package 并在 Xcode 项目中执行必要的更改。
请务必将生成的 package 以及更新后的 Xcode 项目提交到你的仓库中。

完成初始集成后，每次更改 SwiftPM 依赖项集或其版本时，合成 package 都会自动更新。

### 使用导入的 API {id="use-imported-apis"}

导入的 Objective-C API 包含在以 `swiftPMImport` 前缀开头并以项目及其分组的 Gradle 名称结尾的命名空间中。

例如，Kotlin 构建脚本指定分组名称如下：

```kotlin
// subproject/build.gradle.kts
group = "groupName"
```

在此处，`groupName` 是项目的 Gradle 分组名，而 `subproject` 是项目名称。
现在，你可以在该模块的 `iosMain` 源集中导入 Firebase API，例如：

```kotlin
// subproject/src/iosMain/kotlin/useFirebaseAnalytics.kt
import swiftPMImport.groupName.subproject.FIRAnalytics
import swiftPMImport.groupName.subproject.FIRApp
```

## 生成的 `Package.resolved` 文件 {id="generated-package-resolved-files"}

为了使依赖 Swift package 的构建更加稳定，SwiftPM 导入工具引入了使用 `Package.resolved` 文件的锁定机制。它们会在初始 package 解析期间为每个子项目生成。

默认情况下，这些文件会合并为一个单独的 `Package.resolved` 文件，放置在 `.swiftpm-locks/default/swiftImport` 目录下的合成 package 内。
然后，这个共享的锁定文件将用于构建项目，以确保所有子项目使用相同版本的 Swift package。
你可以通过[对子项目进行分组或将其排除在同步之外](#customize-aggregation-of-swift-package-versions)来自定义锁定文件合并行为。

你应该将锁定文件提交到仓库中，以确保所有构建都使用相同的依赖项。
为了简化文件管理，你可以将整个 `.swiftpm-locks` 目录提交到仓库。
尽管只有 `Package.resolved` 文件对依赖项同步至关重要，但保留整个目录可以加快首次构建期间的解析速度。 

当你在构建脚本中更改 SwiftPM 依赖项集或版本时，锁定文件会自动更新。
你也可以[手动强制更新锁定文件](#force-an-update-of-the-lock-file)。

### 自定义 Swift package 版本的聚合 {id="customize-aggregation-of-swift-package-versions"}

除了为所有子项目使用 `default` 分组之外，你还可以定义自定义分组，以便为每个分组生成单独的 `Package.resolved` 锁定文件。

合并行为由 `swiftDependencies {}` 块中的 `packageResolvedSynchronization` 选项控制：

```kotlin
kotlin {
    swiftDependencies {
        // 当未为 `packageResolvedSynchronization` 设置值时，
        // 子项目会被分配一个默认分组标识符，
        // 就如同这样设置一样：
        // packageResolvedSynchronization = identifier("default")
    }
}
```

要自定义合并行为，请为每个子项目分配一个非默认的分组标识符。
在以下示例中，子项目 `one` 和 `two` 使用相同的 `custom` package 版本集，而子项目 `three` 使用默认版本集：

<Tabs>
<TabItem title="子项目 &quot;one&quot;">

```kotlin
// one/build.gradle.kts

kotlin {
    swiftDependencies {
        packageResolvedSynchronization = identifier("custom"),
        ...
    }
}
```
</TabItem>

<TabItem title="子项目 &quot;two&quot;">

```kotlin
// two/build.gradle.kts

kotlin {
    swiftDependencies {
        packageResolvedSynchronization = identifier("custom"),
        ...
    }
}
```

</TabItem>

<TabItem title="子项目 &quot;three&quot;">

```kotlin
// three/build.gradle.kts

kotlin {
    swiftDependencies {
        // 使用默认标识符，如同设置了以下内容：
        // packageResolvedSynchronization = identifier("default")
        ...
    }
}
```

</TabItem>

</Tabs>

如果你想完全禁用某个子项目的同步机制，请使用 `noSynchronization()` 调用代替 `identifier()`：

```kotlin
kotlin {
    swiftDependencies { 
        // 此子项目的 Package.resolved 文件
        // 不会与任何其他文件合并
        packageResolvedSynchronization = noSynchronization()
    }
}
```

禁用同步的子项目将拥有自己的 `Package.resolved` 锁定文件，该文件位于子项目目录中，与 `build.gradle.kts` 文件相邻。

与默认同步一样，自定义子项目的所有 `Package.resolved` 文件都应提交到你的仓库中。

### 强制更新锁定文件 {id="force-an-update-of-the-lock-file"}

如果要手动强制更新锁定文件：

1. 删除每个需要更新锁定文件的子项目的 `build` 目录。
2. 移除现有的 `Package.resolved` 文件：
   * 对于没有特定同步配置的子项目，删除 `.swiftpm-locks/default/` 目录。
   * 对于具有[自定义同步分组](#customize-aggregation-of-swift-package-versions)的子项目，查找并删除 `.swiftpm-locks/<group-name>/` 目录。
   * 对于设置了 `noSynchronization()` 的子项目，查找并删除子项目目录中的 `Package.resolved` 文件。
3. 重新运行依赖项解析任务：`./gradlew :yourModuleName:fetchSyntheticImportProjectPackages`。

## 其他导入选项 {id="additional-import-options"}

### 导入本地 Swift package {id="importing-local-swift-packages"}

SwiftPM 导入机制还允许从本地文件系统导入 Swift package。

我们来看一个位于 `/path/to/ExamplePackage` 目录中且包含以下清单文件的 Swift package：

```swift
// /path/to/ExamplePackage/Package.swift
let package = Package(
  name: "ExamplePackage",
  platforms: [.iOS("15.0")],
  products: [
    .library(name: "ExamplePackage", targets: ["ExamplePackage"]),
  ],
  dependencies: [
    .package(url: "https://github.com/grpc/grpc-swift.git", exact: "1.27.0",),
  ],
  targets: [
    // 该 target 可以使用带有 @objc API 的 Swift 实现，也可以使用 Objective-C 实现
    .target(name: "ExamplePackage", dependencies: [.product(name: "GRPC", package: "grpc-swift")]),
  ]
)
```
{collapsible="true" collapsed-title-line-number="3"}

要在 Kotlin 构建脚本中导入它，请使用 `localSwiftPackage` API：

```kotlin
// <projectDir>/shared/build.gradle.kts
kotlin {
    swiftPMDependencies {
        localSwiftPackage(
            directory = project.layout.projectDirectory.dir("/path/to/ExamplePackage/"),
            products = listOf("ExamplePackage")
        )
    }
}
```

同步 Gradle 文件以执行 SwiftPM 导入，然后在你的 Kotlin 代码中使用导入的 API：

```kotlin
// /path/to/shared/src/appleMain/kotlin/useExamplePackage.kt

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
fun useExamplePackage() {
    // 如果 Swift package 导入成功，
    // IDE 将为该类提示正确的导入语句
    HelloFromExamplePackage().hello()
}
```

### 指定部署版本 {id="specific-deployment-versions"}

如果你的依赖项需要更高的[部署版本](https://developer.apple.com/documentation/packagedescription/supportedplatform)，请在 `*MinimumDeploymentTarget` 参数中指定。例如，针对 iOS：

```kotlin
kotlin {
    swiftPMDependencies {
        iosMinimumDeploymentTarget.set("16.0")
    }
}
```

### Swift package 的位置与版本 {id="location-and-version-of-swift-packages"}

与 `Package.swift` 清单文件类似，你可以在 `swiftPackage()` 调用中指定 Swift package 的位置和版本。两者都包含一些互斥的选项。 

要设置位置，可以使用 URL 或 [SwiftPM 注册表 ID](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/usingswiftpackageregistry)：

```kotlin
swiftPackage(
    // 选项 1，URL 字符串
    // 指向 package 的 Git 仓库
    url = url("https://github.com/firebase/firebase-ios-sdk.git")

    // 选项 2，Swift Package 注册表 ID
    // 参见上面链接中有关使用 package 注册表的 Apple 文档
    repository = id("...")
)
```

要指定版本，请使用以下 Gradle 和 Git 风格的版本规范：

```kotlin
swiftPackage(
    // 类似于 Gradle 的 'require' 版本约束，
    // 从指定版本开始
    version = from("1.0")

    // 类似于 Gradle 的 'strict' 版本约束，
    // 精确匹配指定版本
    version = exact("2.0")

    // Git 特定的版本规范，
    // 匹配指定的分支或修订
    version = branch("master")
    // 或
    version = revision("e74b07278b926c9ec6f9643455ea00d1ce04a021")
)
```

## 动态 Kotlin/Native 框架的已知限制 {id="known-limitations-with-dynamic-kotlin-native-frameworks"}

目前，SwiftPM 导入集成并不支持在生成动态 Kotlin/Native 框架时可能出现的所有边缘情况。你可能会在 Xcode 构建过程中遇到问题或在运行时看到警告，例如：

* `Undefined symbols for architecture ...: "...", referenced from: ld: symbol(s) not found ...`
* `dyld: Symbol not found: ...`
* `objc[...]: Class _Foo is implemented in both /path/to/Shared and /path/to/Bar. This may cause spurious casting failures and mysterious crashes. One of the duplicates must be removed or renamed.`

这些问题的常规修复方法是通过将 `isStatic` 属性设置为 `true` 来更改框架的链接模式：

```kotlin
// shared/build.gradle.kts
kotlin {
    listOf(
        iosArm64(),
        iosSimulatorArm64()
    ).forEach { iosTarget ->
        iosTarget.binaries.framework {
            baseName = "Shared"

            // 将此属性设置为 "true"
            isStatic = true
        }
    }
}
```

如果你遇到了这些问题中的任何一个、需要保持 `isStatic=false`、或者更改此属性未能解决构建失败问题，请在我们的 Slack 频道中告诉我们。获取[邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)并加入 [#kmp-swift-package-manager](https://kotlinlang.slack.com/archives/C09TW68099C)。

## 下一步 {id="what-s-next"}

详细了解[在 KMP 项目中将依赖项从 CocoaPods 切换为 SwiftPM](multiplatform-cocoapods-spm-migration.md)。