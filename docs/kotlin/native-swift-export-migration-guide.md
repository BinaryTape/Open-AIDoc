[//]: # (title: 从 Objective-C 互操作迁移到 Swift export)
<primary-label ref="beta"/>

此前，Kotlin 代码只能通过 [Objective-C 框架](native-objc-interop.md)间接供 Swift 使用。
而 [Swift export](native-swift-export.md) 则直接从你的 Kotlin 源代码生成真正的 Swift API，因此中间不再存在 Objective-C 层。

本指南对比了这两种方法，并介绍了如何将现有的 Kotlin Multiplatform 项目从 Objective-C 框架迁移到 Swift export：

1. 将 Gradle 构建[切换](#update-the-gradle-configuration)，从 `binaries.framework {}` 改为 `export { swift {} }` 块。
2. 将 Xcode 项目[切换](#update-the-xcode-project)为直接集成或 Swift package 集成。
3. [准备导出的 Kotlin API](#prepare-the-kotlin-api)，以控制 Swift export 暴露哪些公共声明与依赖项。
4. [重写 Swift 代码](#update-the-swift-code)，因为几乎所有 Kotlin 声明在 Swift 中的表现都有所不同。

> 查看已配置好 Swift export 的[公开示例项目](https://github.com/Kotlin/swift-export-sample)。
>
{style="tip"}

## 检查要求 {id="check-the-requirements"}

Swift export 处于 [Beta](components-stability.md#stability-levels-explained) 阶段，并且比通过 Objective-C 的互操作性有更严格的要求。在开始迁移之前，请先检查所有要求：

| 要求 | 详情 |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin | 2.5.0 或更高版本。编译器插件和 KSP 处理程序必须具有与该 Kotlin 版本兼容的版本。较早版本使用的是已弃用的 `swiftExport {}` DSL。 |
| 构建工具 | Gradle 8.14 或更高版本；如果你的项目包含 Android 目标，则需要 Android Gradle 插件 8.8.2 或更高版本。 |
| 部署目标 | iOS 18.0、macOS 15.0、tvOS 18.0 或 watchOS 11.0 及更高版本。生成的并发支持依赖于较新的 Apple 运行时 API，较低的部署目标会导致构建失败。 |
| Xcode | Xcode 16 或更高版本，且 `ENABLE_USER_SCRIPT_SANDBOXING` 设置为 `NO`。 |
| Xcode 集成类型 | 不支持 [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)。在迁移前，请先将项目转为 [Swift package 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)或[直接集成](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)。 |

如果你的项目目前无法满足其中某项要求（例如应用程序必须支持较早的 iOS 版本），请推迟迁移，而不要仅部分应用。

> Swift export 和 Objective-C 互操作可以共存于同一个 Gradle 模块中，但切勿将两者链接到同一个 Xcode 目标中，因为这会嵌入两个 Kotlin 运行时。如果你的项目包含多个 Apple 目标，请逐个进行迁移。
>
{style="note"}

## 检查当前设置 {id="review-your-current-setup"}

在进行任何更改之前，请收集有关项目的以下信息：

* Apple 应用所使用的 Kotlin 伞模块 (umbrella module)、框架的 `baseName` 以及 `export()` 中列出的依赖项。
* 链接该框架的 Xcode 项目和目标，连同它们的构建阶段与构建设置，以及它们所使用的集成类型：直接集成、CocoaPods，或由自定义 XCFramework 设置生成的 Swift package。
* 参与 Objective-C 导出的 Kotlin 依赖项和编译器插件，尤其是 [SKIE](https://skie.touchlab.co/) 和 KMP-NativeCoroutines。
* 特定于 Objective-C 互操作的 Kotlin 注解：`@ObjCName`、`@HiddenFromObjC`、`@ShouldRefineInSwift` 和 `@Throws`，以及 KMP-NativeCoroutines 注解（如 `@NativeCoroutines`）。
* Swift 代码中使用的 Objective-C 惯用法：`FooKt.` 文件外观、`KotlinInt` 及其他装箱类型、`companion`、`doCopy()`、完成处理程序 (completion handler)，以及诸如 `onEnum(of:)` 等 SKIE 帮助程序。

在开始前先构建一次项目，以确保后续出现的任何失败都可以归因于迁移。

## 更新 Gradle 配置 {id="update-the-gradle-configuration"}

将伞模块中的框架声明替换为 `kotlin {}` 扩展的 `export {}` 块：

<compare first-title="Before" second-title="After">
    <code-block lang="kotlin">
        kotlin {
            listOf(iosArm64(), iosSimulatorArm64()).forEach {
                it.binaries.framework {
                    baseName = "Shared"
                    isStatic = true
                    export(project(":models"))
                }
            }
        }
    </code-block>
    <code-block lang="kotlin">
        kotlin {
            iosArm64()
            iosSimulatorArm64()
            export {
                swift {
                    // 保留该模块的原框架名称；导出的依赖项具有各自的 Swift 模块名称
                    moduleName = "Shared"
                    // 从生成的 Swift 代码中移除包名前缀
                    rootPackage = "com.example.shared"
                    // 为该模块启用 Xcode 集成
                    xcodeIntegration {
                        // 可选：覆盖已导出依赖项的选项
                        configure(project(":models")) {
                            moduleName = "Models"
                            rootPackage = "com.example.models"
                        }
                    }
                }
            }
            sourceSets {
                commonMain.dependencies {
                    // 直接 api 依赖项将被完全导出
                    api(project(":models"))
                }
            }
        }
    </code-block>
</compare>

每个导出的 Gradle 项目都会获得各自独立的 Swift 模块。保留旧框架名称仅能为来自该模块的声明保留导入语句。在多模块应用中，还需要将导出依赖项中声明的导入更新为其新的模块名称。

在重写构建文件时，请牢记以下差异：

* Swift export 会构建自己的静态库，因此不再需要 `binaries.framework {}` 块。除非仍有其他使用者依赖于 Objective-C 框架，否则请将其移除。`baseName`、`isStatic`、`export()`、`transitiveExport` 和 `linkerOpts` 选项对 Swift export 无效。
* 不再存在 `export()` 列表。直接 `api` 依赖项会被完全导出，而 `implementation` 和传递依赖项仅在可从导出的公共 API 访问时才会被导出。使用 `xcodeIntegration {}` 或 `swiftPackageIntegration {}` 块内的 `configure()` 函数来覆盖依赖项的选项，或使用 `SwiftExportVisibility.HIDDEN` 将其排除。
* 伞模块必须声明其使用的集成。`xcodeIntegration()` 会为直接集成注册 `embedSwiftExportForXcode` 任务，而 `swiftPackageIntegration()` 则为 Swift package 集成注册 `export<BuildType>SwiftPackage` 任务。若没有声明其中之一，则不会注册任何集成任务。如果不同的使用者需要不同的输出，你可以同时声明两者。
* 切勿将 `export { swift {} }` 块与已弃用的 `swiftExport {}` 块结合使用，否则会导致构建错误。`rootPackage` 对应于旧 DSL 中使用的 `flattenPackage`。
* 编译器参数属于常规的 `compilerOptions {}` 块。不需要 `-Xexport-kdoc` 参数，因为 KDoc 注释默认会被导出。

### 移除与 Objective-C 相关的工具 {id="remove-the-tooling-related-to-objective-c"}

用于绕过 Objective-C 互操作限制的大多数工具在 Swift export 中都有对等物：

<deflist type="medium">
    <def title="CocoaPods 插件">
        <p>移除 <code>kotlin("native.cocoapods")</code> 插件和 <code>cocoapods {}</code> 块，并从 <code>Podfile</code> 中移除对应的 pod。Swift export 不支持 CocoaPods，因此在迁移之前请作为一个单独的步骤将项目转为本地 Swift package，然后使用 Swift package 集成。</p>
    </def>
    <def title="SKIE">
        <p>移除该插件和 <code>skie {}</code> 块。Swift export 原生支持 SKIE 的主要功能：密封层次结构会通过 <code>sealedType()</code> 函数变为 Swift <code>enum</code> 类型，挂起函数变为 <code>async</code> 函数，flow 则变为 <code>AsyncSequence</code>。</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>在迁移过程中，保留 Gradle 插件、KSP 处理程序及其处于 Swift export 兼容模式下的注解。这能让现有的 Swift 调用站点继续工作，并产生小得多的差异 (diff)。稍后当调用站点直接使用生成的 Swift export API 时，你可以再将它们清理掉。</p>
    </def>
    <def title="XCFramework 和 Swift package 分发">
        <p>将自定义的 XCFramework 发布、KMMBridge 或 <code>multiplatform-swiftpackage</code> 插件替换为 <code>swift {}</code> 块中的 <code>swiftPackageIntegration()</code> 函数，此为内置的 Swift package 集成。</p>
    </def>
    <def title="遗留的 Gradle 属性">
        <p>移除类似 <code>kotlin.native.cocoapods.&#42;</code> 的属性以及 SKIE 专用的属性。</p>
    </def>
</deflist>

当依赖图中包含 `kotlinx.coroutines` 时，Swift export 中的协程支持会自动启用。

## 更新 Xcode 项目 {id="update-the-xcode-project"}

Swift export 支持两种集成类型，Xcode 的更改取决于你选择的类型：

* [直接集成](#migrate-to-the-direct-integration)保留一个 **Run Script** 构建阶段，该阶段在每次构建时调用 Gradle。
* [Swift package 集成](#migrate-to-the-swift-package-integration)生成一个本地 Swift package，Xcode 项目将其作为包依赖项引入。

请根据 Xcode 项目当前引入 Kotlin 代码的方式来选择 Swift export 集成类型：

<deflist type="medium">
    <def title="直接集成">
        <p>继续使用直接集成。这是你当前设置的最直接对等物，因此迁移仅会影响运行脚本阶段和构建设置。</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPods 已弃用且不受 Swift export 支持。首先，将项目从 CocoaPods 转到本地 Swift package，然后再迁移到 Swift export。不要同时进行这两项操作：每个步骤修改的项目部分各不相同。</p>
        <p>迁移完成后，从 <code>Podfile</code> 中移除该 pod。</p>
    </def>
    <def title="XCFramework">
        <p>首先，将你的 XCFramework 包装在 Swift package 中以建立远程集成，然后切换到 Swift export。你也可以同时完成这两项操作，因为 Swift export 内置的 Swift package 生成功能可以替代你的自定义打包逻辑。</p>
        <p>迁移完成后，从 Xcode 项目中移除自定义的 XCFramework 依赖项。</p>
    </def>
</deflist>

### 迁移到直接集成 {id="migrate-to-the-direct-integration"}

对于链接了 Kotlin 框架的每个应用程序或扩展目标：

1. 在 **Build Phases** 选项卡上，将 **Run Script** 阶段中的 `embedAndSignAppleFrameworkForXcode` 任务替换为 `embedSwiftExportForXcode` 任务：

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   该阶段仍必须在 **Compile Sources** 阶段之前运行。
2. 在 `Debug` 和 `Release` 配置中更新构建设置：

   | 设置 | 值 |
   |---------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0` 或更高版本。对于其他平台，请使用对应的设置：macOS 为 `15.0`，tvOS 为 `18.0`，watchOS 为 `11.0`。同时升级本地 `Package.swift` 文件中的 `platforms` 选项。 |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | 移除 `-framework <baseName>` 标志。生成的库会自动链接。仅在链接失败时才添加系统库，例如 `-lsqlite3`。 |
   | `FRAMEWORK_SEARCH_PATHS` | 移除指向 Kotlin 模块的 `build/xcode-frameworks` 目录的路径。 |

3. 当项目中不再使用 SKIE Swift package 时将其移除。在项目使用 KMP-NativeCoroutines 的 Swift export 兼容模式期间可以保留该包，并在完成相应清理后再将其移除。

构建输出将生成在 `BUILT_PRODUCTS_DIR` 目录中：`lib<Module>.a` 静态库、每个导出模块对应的一个 `.swiftmodule` 文件，以及 `KotlinRuntime`、`KotlinRuntimeSupport` 和 `KotlinCoroutineSupport` 模块。

> 采用直接集成时，Swift export 任务仅在 Xcode 环境变量可用时才会注册。请通过 Xcode 或 `xcodebuild` 构建项目，而不是直接调用 Gradle。
>
{style="note"}

### 迁移到 Swift package 集成 {id="migrate-to-the-swift-package-integration"}

Swift export 可以生成本地 Swift package，而无需依赖构建阶段。
将 `swiftPackageIntegration()` 调用添加到 `swift {}` 块中：

```kotlin
export {
    swift {
        moduleName = "Shared"

        swiftPackageIntegration {
            // 可选：默认为模块的 SwiftPackage 目录
            outputDirectory = layout.projectDirectory.dir("SwiftPackage")
        }
    }
}
```

然后更新 Xcode 项目：

1. 针对你所需的构建类型，使用导出任务生成 package：

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   与直接集成不同，此任务不需要 Xcode 环境，因此你可以从命令行或 CI 运行它。每次更改 Kotlin 代码后请重新运行它。
2. 在 Xcode 中，移除 **Run Script** 阶段以及 pod 或 XCFramework 依赖项，然后选择 **File** | **Add Package Dependencies** | **Add Local** 并选择输出目录中对应构建类型的子目录，例如 `SwiftPackage/Debug`。将 `<Module>Library` 产品链接到应用程序目标。

   如果应用已有 `Package.swift` 清单，请改为在其中声明依赖项：

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. 按照[直接集成](#migrate-to-the-direct-integration)中所述，更新部署目标和 `OTHER_LDFLAGS` 构建设置。
4. 当项目中不再使用 SKIE Swift package 时将其移除。在项目使用 KMP-NativeCoroutines 的 Swift export 兼容模式期间可以保留该包，并在完成相应清理后再将其移除。

这两种集成是独立配置的，因此如果同时保留两者，请在 `swiftPackageIntegration {}` 块中也重复针对每个依赖项的 `configure()` 覆盖配置。

> 请将依赖项指向构建类型的子目录，而不是输出目录本身。导出任务会删除该子目录中的未知文件，因此请勿在其中保留你自己的任何内容，并将其从版本控制中排除。所有 Apple 目标必须导出相同的模块集。
>
{style="warning"}

## 准备 Kotlin API {id="prepare-the-kotlin-api"}

每个导出的 Gradle 项目都可以在 Gradle 构建文件中定义自己的 `export.swift {}` 块，以设置 `moduleName` 和 `rootPackage`。使用它们来命名导出的模块；否则 Swift export 将根据 Gradle 坐标派生出冗长的模块名称。

Swift export 会导出导出模块的每个公共声明，以及依赖项中可从这些声明访问的部分。直接 `api` 依赖项将被完全导出。对于常见的库（如 `kotlinx.coroutines`、SQLDelight、Koin 和 `kotlinx.serialization`），完全导出通常会导致构建失败或非常缓慢，因此请勿将它们设为 Swift 所使用的模块的直接 `api` 依赖项。建议先从一个精简的伞模块入手，仅暴露面向应用的 API，并避免在公共签名中出现库类型。

与 Objective-C 互操作一样，Swift export 不会裁剪 Swift 从未引用的声明。庞大的公共 API 界面会导致构建缓慢、产生大量生成代码，以及令人困惑的 Swift API，因此值得对其进行精简：

* 将 Swift 从不调用的代码设为 `internal`：依赖注入模块、HTTP 客户端、仓库实现、映射器以及工具扩展。
* 考虑在导出的模块中启用 `explicitApi()`，以确保每个公共声明都是经过深思熟虑的选择，并具有显式的返回值类型。
* 考虑避免在公共签名中包含第三方库类型。暴露带有顶层工厂函数的接口并将实现保持为 `internal`、使用 `internal` 构造函数，并在面向 Swift 的入口点返回 `Unit` 或你自己的类型。
* 保持伞模块的精简：对通用库优先使用 `implementation`，并暴露自己的接口、工厂函数、数据类型以及 `StateFlow` 或 `Flow` 属性，而不是直接暴露库类型。如果应用需要依赖项类型，请在 Swift 中显式导入该生成的依赖项模块。
* 将仅在内部使用的依赖项标记为 `implementation` 而非 `api`。如果它们的类型仍然泄漏到了导出的公共 API 中，请使用 `xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }` 隐藏该依赖项。被隐藏的模块会被转换为浅层声明，因此它们既不会破坏构建，也不会污染 Swift API。

> 导出 Kotlin 模块中的可见性更改会影响使用该模块的每个平台。更改可见性后，请重新构建其他 Kotlin Multiplatform 目标（如 Android 或 JVM）以及 Apple 目标。
>
{style="note"}

### 从 Swift 使用 Kotlin 类 {id="use-kotlin-classes-from-swift"}

final Kotlin 类将生成为 final Swift 类；`open` 和 `abstract` 类也受支持：它们会生成为 Swift `open` 类，并且可以在 Swift 中被子类化。实现 Kotlin 接口或继承 Kotlin 类的 Swift 类必须直接或通过生成的 Kotlin 类继承自 `KotlinBase`。由于生成的 `<Module>.swift` 文件在导入 `KotlinRuntime` 时未使用 `@_exported`，因此对于直接引用 `KotlinBase` 的每个 Swift 文件，请添加显式的 `import KotlinRuntime`。

重写 Swift 应自定义的每个 `open` Kotlin 成员。特别是，缺少抽象成员的重写可能会成功编译，但在运行时失败，因此在验证期间请充分测试每个 Swift 子类。

### 调整不受支持的结构 {id="adjust-unsupported-constructs"}

某些 Kotlin 结构无法很好地转换，使用它们的声明要么在生成的 Swift 代码中缺失，要么会破坏构建。请更新你的 Kotlin 代码：

| Kotlin 模式 | 问题 | 处理方法 |
|-----------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| `MutableList`、`MutableSet` 和 `MutableMap` 形参 | 不支持可变集合类型 | 使用只读的 `List`、`Set` 和 `Map` 形参 |
| 继承自 `List`、`Set` 或 `Map` 的自定义类型 | 生成的桥接可以编译，但 Swift 无法实例化该类型 | 暴露包装类型或使用只读集合超类型 |
| 具有具体类型实参的泛型类形参，如 `Box<String>` | 该函数不会被导出 | 采用上界或星投影，或者引入非泛型包装类型 |
| 面向 Swift 的 API 中的泛型类、接口和密封层次结构 | 类型实参被擦除，导致 Swift 代码充斥着类型转换 | 暴露在 Kotlin 中映射的非泛型包装器，例如密封的 `ProfileState` 层次结构或 `ProfileRepository` 接口 |
| 默认实参值 | 不导出 | 为 Swift 的调用形式添加显式重载或次构造函数 |
| 带 `reified` 类型形参的 `inline fun` | 不导出 | 添加带有 `KClass` 形参的变体 |
| `protected` 成员 | 在 Swift（包括 Swift 子类）中不可见 | 将它们设为 public 或添加 public 访问器 |
| 命名与 [NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class) 成员相同的声明，例如 `hash` 或 `description` | 会从导出中被丢弃，因为 Swift 会将其解析为继承的 `NSObject` 成员 ([KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)) | 在 Kotlin 中重命名它们，或使用 `@ObjCName(swiftName = "...")` |
| 命名与 Swift 及 SwiftUI 类型相同的声明，例如 `Shape`、`Color` 或 `Result` | 在同时导入了 SwiftUI 或 Foundation 的 Swift 文件中会产生歧义 | 在 Kotlin 中重命名它们，或者在 Swift 中使用模块名称限定其名称 |
| 从非挂起函数抛出的异常 | 到达 Swift 时会导致应用终止 | 使用 `@Throws` 注解该函数 |

你还可以去除仅因 Objective-C 互操作而存在的变通方案：
* 强制将类型引入生成头文件中的 `@Throws` 函数。
* 仅用于修正 Objective-C 名称重整 (name mangling) 的 `@ObjCName` 注解。
* 为避免 `doInit` 前缀而进行的重命名。

`@HiddenFromObjC` 依然可以在 Swift export 中隐藏声明，`@ObjCName(swiftName = "...")` 依然可以对其重命名。

## 更新 Swift 代码 {id="update-the-swift-code"}

构建项目，然后逐个文件解决编译器错误。
优先处理机械性更改（如导入、文件外观和装箱类型），然后再处理语义性更改（如协程和密封层次结构）。

### 名称与命名空间 {id="names-and-namespaces"}

| Objective-C 互操作 | Swift export |
|-----------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `import shared` | 对于来自伞模块的声明使用 `import Shared`。每个导出的 Gradle 模块都有其自己的 Swift 模块名称，因此请导入包含你所用声明的模块。在使用了 `KotlinBase` 的文件中添加 `import KotlinRuntime`。运行时模块会被生成的模块导入，但不会重新导出到你的 Swift 文件中 |
| 针对任意包的 `Item` | 仅针对 `rootPackage` 中的声明使用 `Item`；否则使用 `packageName.Declaration` 或 `ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | 根包中使用 `platformName()`，否则使用 `packageName.platformName()` |
| `UiStateSuccess` | `UiState.Success`，因为嵌套类型保持嵌套 |
| `doInit()`、`doCopy()`、`doSomething()` | 原始的 Kotlin 名称：`init()`、`copy()`、`something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 类型与函数 {id="types-and-functions"}

| Objective-C 互操作 | Swift export |
|----------------------------------------------------------------|---------------------------------------------------------------------------------------------------------|
| `KotlinInt(value: 1)`、`[KotlinInt]`、`KotlinBoolean(bool: b)` | `Int32(1)`、`[Int32]`、`b`。可选值按原样传递，例如 `Int32?` |
| `KotlinUnit()`、`KotlinNothing` | `()`、`Never` |
| `NSString`、`NSNumber`、`NSArray` 和 `NSDictionary` 包装器 | 普通 Swift 值 |
| `MyEnum.entryOne`、`.name`、`.ordinal`、`values()` | 使用与 Kotlin 完全一致名称的 `MyEnum.ENTRY_ONE`、`.description`、`.rawValue`、`allCases` |
| `Box<NSString>(value:)`、`Repository<User>` | 生成的 `Box(value:)` 和 `Repository` 类型是非泛型的，在读取被擦除的值时需要使用 `as!` 转换 |
| 重载函数使用 `f(param_: 2.0)` | 使用真实形参标签的 `f(param: 2.0 as Float)` |
| `a.plus(other: b)`、`a.get(index: i)` | `a + b`、`a[i]` |
| 针对任意包的 `receiver.extensionFunction()` | 根包扩展使用 `receiver.extensionFunction()`，否则使用 `pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `catch let error as MyKotlinException`，因为 `kotlin.Throwable` 遵循 `Swift.Error` |

### 协程 {id="coroutines"}

挂起函数不再具有完成处理程序 (completion handler) 变体。生成的 Swift export API 直接支持它们，无需第三方增强工具。如果将 KMP-NativeCoroutines 保留在其 Swift export 兼容模式下，现有的 KMP-NativeCoroutines 调用站点在迁移过程中可以继续工作。你可以逐步将它们迁移到直接形式：

```swift
// 之前，使用 Objective-C 完成处理程序
repository.loadItem(id: 1) { item, error in /* ... */ }

// 之前，使用 KMP-NativeCoroutines
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 之后
Task {
    do {
        let item = try await repository.loadItem(id: 1)
    } catch is CancellationError {
        // Swift 任务被取消，这也将取消协程
    } catch {
        print(error)
    }
}
```

Flow 会变为带有类型化元素的 `AsyncSequence` 实例，并且 `StateFlow` 的当前值可以通过 `value` 属性获取。与挂起函数一样，可以逐步将 KMP-NativeCoroutines 的 flow 调用站点迁移到这些直接形式：

```swift
// 之前，使用 Objective-C 收集器
try await repository.numbers().collect(collector: NumberCollector())

// 之前，使用 SKIE
for await value in repository.numbers() { print(value) }

// 之后
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### 密封层次结构 {id="sealed-hierarchies"}

使用 `sealedType()` 函数替换 `as?` 转换链和 SKIE 的 `onEnum(of:)` 函数，该函数返回一个 Swift `enum` 并支持详尽的 `switch` 语句：

```swift
// 之前
if let success = state as? UiStateSuccess {
    // ...
} else if let error = state as? UiStateError {
    // ...
}

// 之后
switch state.sealedType() {
    case .success(let success): print(success.value.items)
    case .error(let error): print(error.value.message)
    case .loading: break
}
```

请注意 `value` 属性：每个 enum case 都包装了对应的 Kotlin 实例。

泛型密封接口不具备 `sealedType()` 函数。要么保留针对嵌套 Swift 名称的转换，要么从 Kotlin 中暴露非泛型层次结构。

## 验证迁移 {id="verify-the-migration"}

完成迁移步骤后，请检查所有内容是否按预期工作。有些问题只有在运行时才会显现，因此仅仅编译项目是不够的。若要验证迁移：

1. 通过 Xcode 或 `xcodebuild` 构建项目，并检查关于总是失败或无效转换的警告，因为它们通常预示着运行时崩溃。如果使用的是 Swift package 集成，请先重新运行 `export<BuildType>SwiftPackage` 任务，以使该 package 反映最新的 Kotlin 代码。
2. 在模拟器中运行应用程序，并浏览触及 Kotlin 代码的每个屏幕。排查抽象成员的缺失重写、失败的 `as!` 转换以及未声明的 Kotlin 异常。
3. 构建使用了该框架的其他 Apple 目标，以及 Android 和 JVM 目标。Kotlin 代码中的可见性更改同样会影响它们。

### 故障排除 {id="troubleshooting"}

| 问题 | 解决方案 |
|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Task 'embedSwiftExportForXcode' not found` | 将 `xcodeIntegration()` 添加到模块的 `export { swift {} }` 块中。 |
| 构建失败，因为 `swiftExport {}` 和 `export { swift {} }` 块冲突 | 移除已弃用的 `swiftExport {}` 块。 |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | 提高 Xcode 目标的部署目标版本。 |
| 两个导出的模块解析为相同的 Swift 模块名称 | 使用 `configure(dependency) { moduleName = "..." }` 重命名其中一个。 |
| 自己模块中生成的 Kotlin 桥接编译失败 | 某个声明使用了不受支持的结构。请调整 Kotlin 签名或隐藏该声明。请通过向 [YouTrack](https://kotl.in/issue) 报告来帮助我们修复此类情况。 |
| 在依赖项的生成代码中构建失败 | 使用 `configure(dependency, SwiftExportVisibility.HIDDEN)` 隐藏该依赖项，并从你自己的模块中仅暴露 Swift 代码所需的包装器。 |
| 生成的 Swift 代码中缺少某个声明或该声明被标记为不可用 | 对照[限制](native-swift-export-setup.md#current-limitations)检查 Kotlin 签名并进行调整。 |
| 模块中的某个函数在运行时因致命错误而失败 | 该声明引用了来自被隐藏依赖项的类型。请将其替换为不暴露该类型的包装器。 |
| Swift export 工作程序内存不足 | 缩小导出的 API 表面，或通过 `kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g` Gradle 属性提高内存限制。默认的工作程序堆为 `-Xmx1g`。 |
| Swift package 导出失败，因为 Apple 目标导出了不同的模块集 | 对齐所有 Apple 目标的导出模块，因为 Swift package 只能拥有单一的模块集。 |

## 后续步骤 {id="what-s-next"}

* [为你的项目设置 Swift export](native-swift-export-setup.md)
* [了解 Kotlin 声明如何映射到 Swift](native-swift-export-mappings.md)
* [与 Objective-C 互操作映射进行对比](native-objc-interop.md#mappings)
* [详细了解 Swift package 导出设置](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [查看已配置好 Swift export 的示例项目](https://github.com/Kotlin/swift-export-sample)