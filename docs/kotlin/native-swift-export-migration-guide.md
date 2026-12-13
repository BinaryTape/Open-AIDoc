[//]: # (title: 从 Objective-C 互操作迁移到 Swift export)
<primary-label ref="beta"/>

此前，Kotlin 代码只能通过 [Objective-C 框架](native-objc-interop.md)间接提供给 Swift 使用。
而 [Swift export](native-swift-export.md) 则直接从你的 Kotlin 源代码生成真正的 Swift API，因此中间不再有 Objective-C 层。

本指南比较了这两种方法，并介绍了如何将现有的 Kotlin Multiplatform 项目从 Objective-C 框架迁移到 Swift export：

1. [将 Gradle 构建](#update-the-gradle-configuration)从 `binaries.framework {}` 切换到 `export { swift {} }` 代码块。
2. [将 Xcode 项目](#update-the-xcode-project)切换为直接集成（direct integration）或 Swift package 集成。
3. [准备导出的 Kotlin API](#prepare-the-kotlin-api)，以控制 Swift export 暴露哪些公共声明与依赖项。
4. [重写 Swift 代码](#update-the-swift-code)，因为在 Swift 中几乎每个 Kotlin 声明的表现形式都会有所不同。

> 浏览已配置 Swift export 的[公开示例项目](https://github.com/Kotlin/swift-export-sample)。
>
> 你也可以使用我们[准备好的技能 (skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-native-swift-export-migration/SKILL.md)，将迁移工作交给自选的 AI Agent。
> 请记住，AI 处理的结果并非完全可预测。
>
{style="tip"}

## 检查环境要求 {id="check-the-requirements"}

Swift export 处于 [Beta](components-stability.md#stability-levels-explained) 阶段，且相比通过 Objective-C 的互操作性具有更严格的要求。在开始迁移之前，请检查所有要求：

| 要求 | 详情 |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin | 2.5.0 或更高版本。编译器插件和 KSP 处理器必须具有与该 Kotlin 版本兼容的版本。较早的版本包含已弃用的 `swiftExport {}` DSL。 |
| 构建工具 | Gradle 8.14 或更高版本；如果你的项目包含 Android 目标，则需要 Android Gradle 插件 8.8.2 或更高版本。 |
| 部署目标 | iOS 18.0、macOS 15.0、tvOS 18.0 或 watchOS 11.0 及更高版本。生成的并发支持依赖较新的 Apple 运行时 API，如果部署目标版本较低，构建将会失败。 |
| Xcode | Xcode 16 或更高版本，且 `ENABLE_USER_SCRIPT_SANDBOXING` 设置为 `NO`。 |
| Xcode 集成类型 | 不支持 [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)。在迁移之前，请先将项目迁移到 [Swift package 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)或[直接集成](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)。 |

如果你的项目目前尚无法满足其中某项要求（例如应用程序必须支持较早的 iOS 版本），请暂缓迁移，而不是仅部分应用它。

> Swift export 和 Objective-C 互操作可以在同一个 Gradle 模块中共存，但不要将两者同时链接到同一个 Xcode target 中，因为这会嵌入两个 Kotlin 运行时。如果你的项目有多个 Apple target，请逐个进行迁移。
>
{style="note"}

## 审查当前设置 {id="review-your-current-setup"}

在进行任何更改之前，请收集有关项目的以下信息：

* Apple 应用程序所使用的总括（umbrella）Kotlin 模块、框架的 `baseName` 以及在 `export()` 中列出的依赖项。
* 链接该框架的 Xcode 项目与 target，连同它们的构建阶段（build phases）和构建设置，以及它们所使用的集成类型：直接集成、CocoaPods，或由自定义 XCFramework 设置生成的 Swift package。
* 参与 Objective-C 导出的 Kotlin 依赖项与编译器插件，特别是 [SKIE](https://skie.touchlab.co/) 和 KMP-NativeCoroutines。
* 专用于 Objective-C 互操作的 Kotlin 注解：`@ObjCName`、`@HiddenFromObjC`、`@ShouldRefineInSwift` 和 `@Throws`，以及诸如 `@NativeCoroutines` 之类的 KMP-NativeCoroutines 注解。
* Swift 代码中使用的 Objective-C 惯用法：`FooKt.` 文件外观（file facade）、`KotlinInt` 及其他装箱类型、`companion`、`doCopy()`、completion handler，以及 SKIE 帮助程序（如 `onEnum(of:)`）。

在开始之前先构建一次项目，以便后续发生的任何构建失败都能明确归因于迁移操作。

## 更新 Gradle 配置 {id="update-the-gradle-configuration"}

将总括模块中的框架声明替换为 `kotlin {}` 扩展的 `export {}` 代码块：

<compare first-title="迁移前" second-title="迁移后">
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
                    // 为该模块保留旧的框架名称；导出的依赖项具有各自的 Swift 模块名称
                    moduleName = "Shared"
                    // 从生成的 Swift 代码中移除包名前缀
                    rootPackage = "com.example.shared"
                    // 为该模块启用 Xcode 集成
                    xcodeIntegration {
                        // 可选：重写已导出依赖项的选项
                        configure(project(":models")) {
                            moduleName = "Models"
                            rootPackage = "com.example.models"
                        }
                    }
                }
            }
            sourceSets {
                commonMain.dependencies {
                    // 直接 api 依赖项会被完整导出
                    api(project(":models"))
                }
            }
        }
    </code-block>
</compare>

每个导出的 Gradle 项目都会获得各自独立的 Swift 模块。保留旧的框架名称仅能保留来自该模块声明的导入。在多模块应用程序中，还需要将来自已导出依赖项的声明导入更新为其新的模块名称。

在重写构建文件时，请注意以下差异：

* Swift export 会构建自己的静态库，因此不再需要 `binaries.framework {}` 代码块。除非还有其他使用者依赖 Objective-C 框架，否则请将其移除。`baseName`、`isStatic`、`export()`、`transitiveExport` 以及 `linkerOpts` 选项对 Swift export 没有效果。
* 不再有 `export()` 列表。直接 `api` 依赖项会被完全导出，而 `implementation` 和传递依赖项仅在可从导出的公共 API 可达时才会被导出。使用 `xcodeIntegration {}` 或 `swiftPackageIntegration {}` 代码块内的 `configure()` 函数可以重写依赖项的选项，或使用 `SwiftExportVisibility.HIDDEN` 排除它。
* 总括模块必须声明其使用的集成方式。`xcodeIntegration()` 会为直接集成注册 `embedSwiftExportForXcode` 任务，而 `swiftPackageIntegration()` 会为 Swift package 集成注册 `export<BuildType>SwiftPackage` 任务。若两者均未声明，则不会注册任何集成任务。如果不同的使用者需要不同的输出，可以同时声明这两者。
* 绝不要将 `export { swift {} }` 代码块与已弃用的 `swiftExport {}` 代码块混用，这会导致构建错误。`rootPackage` 对应于旧 DSL 中使用的 `flattenPackage`。
* 编译器参数属于常规的 `compilerOptions {}` 代码块。不再需要 `-Xexport-kdoc` 参数，因为 KDoc 注释默认会被导出。

### 移除与 Objective-C 相关的工具 {id="remove-the-tooling-related-to-objective-c"}

大多数用于变通解决 Objective-C 互操作限制的工具在 Swift export 中都有对应的替代方案：

<deflist type="medium">
    <def title="CocoaPods 插件">
        <p>移除 <code>kotlin("native.cocoapods")</code> 插件和 <code>cocoapods {}</code> 代码块，并从 <code>Podfile</code> 中移除相应的 pod。Swift export 不支持 CocoaPods，因此在迁移之前先作为独立步骤将项目迁移到本地 Swift package，然后再使用 Swift package 集成。</p>
    </def>
    <def title="SKIE">
        <p>移除该插件和 <code>skie {}</code> 代码块。Swift export 原生涵盖了 SKIE 的主要功能：密封层次结构（sealed hierarchies）通过 <code>sealedType()</code> 函数转为 Swift <code>enum</code> 类型，挂起函数转为 <code>async</code> 函数，flow 转为 <code>AsyncSequence</code>。</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>在迁移期间，将 Gradle 插件、KSP 处理器及其注解保留在其 Swift export 兼容模式下。这样可以使现有的 Swift 调用站点继续工作，并产生更小的 diff。稍后当调用站点直接使用生成的 Swift export API 时，你可以再对它们进行清理。</p>
    </def>
    <def title="XCFramework 与 Swift package 分发">
        <p>将自定义 XCFramework 发布、KMMBridge 或 <code>multiplatform-swiftpackage</code> 插件替换为 <code>swift {}</code> 代码块中的 <code>swiftPackageIntegration()</code> 函数，即内置的 Swift package 集成。</p>
    </def>
    <def title="残留的 Gradle 属性">
        <p>移除诸如 <code>kotlin.native.cocoapods.&#42;</code> 和特定于 SKIE 的属性。</p>
    </def>
</deflist>

当依赖图中包含 `kotlinx.coroutines` 时，Swift export 中的协程支持会自动启用。

## 更新 Xcode 项目 {id="update-the-xcode-project"}

Swift export 支持两种集成类型，Xcode 的更改取决于你选择的类型：

* [直接集成](#migrate-to-the-direct-integration)保留一个在每次构建时调用 Gradle 的 **Run Script** 构建阶段。
* [Swift package 集成](#migrate-to-the-swift-package-integration)生成一个本地 Swift package，Xcode 项目将其作为软件包依赖项使用。

根据你的 Xcode 项目当前使用 Kotlin 代码的方式来选择 Swift export 集成类型：

<deflist type="medium">
    <def title="直接集成">
        <p>继续使用直接集成。这是与你当前配置最接近的对等方案，因此迁移仅影响运行脚本阶段和构建设置。</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPods 已弃用且 Swift export 不支持。首先，将项目从 CocoaPods 迁移到本地 Swift package，然后再迁移到 Swift export。不要同时进行这两项操作：每一步更改的都是项目的不同部分。</p>
        <p>迁移后从 <code>Podfile</code> 中移除该 pod。</p>
    </def>
    <def title="XCFramework">
        <p>首先，将你的 XCFramework 包装在 Swift package 中以建立远程集成，然后再切换到 Swift export。你也可以同时完成这两步，因为 Swift export 内置的 Swift package 生成功能可以替代你的自定义打包。</p>
        <p>迁移后从 Xcode 项目中移除自定义 XCFramework 依赖项。</p>
    </def>
</deflist>

### 迁移到直接集成 {id="migrate-to-the-direct-integration"}

对于链接了 Kotlin 框架的每个应用程序或扩展 target：

1. 在 **Build Phases** 选项卡上，将 **Run Script** 阶段中的 `embedAndSignAppleFrameworkForXcode` 任务替换为 `embedSwiftExportForXcode` 任务：

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   该阶段仍必须在 **Compile Sources** 阶段之前运行。
2. 更新 `Debug` 和 `Release` 配置中的构建设置：

   | 设置 | 值 |
   |---------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0` 或更高版本。对于其他平台，请使用相应的设置：macOS 为 `15.0`，tvOS 为 `18.0`，watchOS 为 `11.0`。同时升级本地 `Package.swift` 文件中的 `platforms` 选项。 |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | 移除 `-framework <baseName>` 标志。生成的库会自动链接。仅在链接失败时添加系统库，例如 `-lsqlite3`。 |
   | `FRAMEWORK_SEARCH_PATHS` | 移除指向 Kotlin 模块的 `build/xcode-frameworks` 目录的路径。 |

3. 一旦项目中没有任何内容使用 SKIE Swift package，便将其移除。当项目使用 KMP-NativeCoroutines 的 Swift export 兼容模式时，你可以保留该软件包，并在完成相应清理后再将其移除。

构建输出位于 `BUILT_PRODUCTS_DIR` 目录中：`lib<Module>.a` 静态库、每个导出模块对应的一个 `.swiftmodule` 文件，以及 `KotlinRuntime`、`KotlinRuntimeSupport` 和 `KotlinCoroutineSupport` 模块。

> 对于直接集成，只有在 Xcode 环境变量可用时才会注册 Swift export 任务。请通过 Xcode 或 `xcodebuild` 构建项目，而不是直接调用 Gradle。
>
{style="note"}

### 迁移到 Swift package 集成 {id="migrate-to-the-swift-package-integration"}

Swift export 可以生成本地 Swift package，而无需依赖构建阶段。
在 `swift {}` 代码块中添加 `swiftPackageIntegration()` 调用：

```kotlin
export {
    swift {
        moduleName = "Shared"

        swiftPackageIntegration {
            // 可选：默认为该模块的 SwiftPackage 目录
            outputDirectory = layout.projectDirectory.dir("SwiftPackage")
        }
    }
}
```

随后更新 Xcode 项目：

1. 使用所需构建类型的导出任务生成软件包：

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   与直接集成不同，此任务不需要 Xcode 环境，因此你可以从命令行或 CI 中运行它。在 Kotlin 代码每次发生更改后重新运行它。
2. 在 Xcode 中，移除 **Run Script** 阶段以及 pod 或 XCFramework 依赖项，然后选择 **File** | **Add Package Dependencies** | **Add Local**，并选择输出目录的构建类型子目录，例如 `SwiftPackage/Debug`。将 `<Module>Library` 产品链接到应用程序 target。

   如果应用程序已有 `Package.swift` 清单，请改为在其中声明依赖项：

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. 按照[直接集成](#migrate-to-the-direct-integration)中的说明更新部署目标和 `OTHER_LDFLAGS` 构建设置。
4. 一旦项目中没有任何内容使用 SKIE Swift package，便将其移除。当项目使用 KMP-NativeCoroutines 的 Swift export 兼容模式时，你可以保留该软件包，并在完成相应清理后再将其移除。

这两种集成是独立配置的，因此如果同时保留两者，请在 `swiftPackageIntegration {}` 代码块中同样重复针对每个依赖项的 `configure()` 重写配置。

> 将依赖项指向构建类型子目录，而不是输出目录本身。导出任务会删除该子目录中的未知文件，因此请勿在其中存放属于你自己的任何内容，并将其从版本控制中排除。所有 Apple target 必须导出相同的模块集。
>
{style="warning"}

## 准备 Kotlin API {id="prepare-the-kotlin-api"}

每个导出的 Gradle 项目都可以在 Gradle 构建文件中定义自己的 `export.swift {}` 代码块来设置 `moduleName` 和 `rootPackage`。请使用它们来命名导出的模块；否则 Swift export 会根据 Gradle 坐标推导出一个很长的模块名称。

Swift export 会导出已导出模块的每个 public 声明，以及依赖项中可从这些声明访问到的部分。直接 `api` 依赖项会被完整导出。对于常见库（如 `kotlinx.coroutines`、SQLDelight、Koin 和 `kotlinx.serialization`），完整导出往往会导致构建失败或构建速度非常慢，因此不要将它们设为供 Swift 使用的模块的直接 `api` 依赖项。建议从一个精简的总括模块开始，仅暴露面向应用程序的 API，并避免将库类型暴露在其公共签名中。

与 Objective-C 互操作类似，Swift export 不会裁剪 Swift 从未引用的声明。庞大的公共 API 暴露面会导致构建缓慢、生成大量代码以及令人困惑的 Swift API，因此缩小其范围是非常有必要的：

* 将 Swift 从未调用的代码设为 `internal`：依赖注入模块、HTTP 客户端、仓库实现、映射器以及实用工具扩展。
* 考虑在导出的模块中启用 `explicitApi()`，以确保每个公共声明都是深思熟虑的选择，并且具有显式的返回值类型。
* 考虑避免在公共签名中暴露第三方库类型。暴露带有顶层工厂函数的接口并将实现保持为 `internal`，使用 `internal` 构造函数，并从面向 Swift 的入口点返回 `Unit` 或你自己的类型。
* 保持总括模块精简：对常见库优先使用 `implementation`，并暴露你自己的接口、工厂函数、数据类型以及 `StateFlow` 或 `Flow` 属性，而不是库类型。如果应用程序需要依赖项的类型，请在 Swift 中显式导入该生成的依赖项模块。
* 将仅在内部使用的依赖项标记为 `implementation`，而非 `api`。如果它们的类型仍然泄漏到导出的公共 API 中，可以使用 `xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }` 隐藏该依赖项。隐藏模块会被转换为浅层声明，因此它们既不会破坏构建，也不会污染 Swift API。

> 在导出的 Kotlin 模块中更改可见性会影响使用该模块的每个平台。更改可见性后，除了 Apple target 之外，还请重新构建其他 Kotlin Multiplatform target（例如 Android 或 JVM）。
>
{style="note"}

### 从 Swift 中使用 Kotlin 类 {id="use-kotlin-classes-from-swift"}

final Kotlin 类会生成为 final Swift 类；同时也支持 `open` 和 `abstract` 类：它们会生成为 Swift `open` 类，并且可以在 Swift 中被子类化。实现 Kotlin 接口或子类化 Kotlin 类的 Swift 类必须直接或通过生成的 Kotlin 类继承自 `KotlinBase`。由于生成的 `<Module>.swift` 文件在导入 `KotlinRuntime` 时未带有 `@_exported`，因此对于直接指明 `KotlinBase` 的每个 Swift 文件，都请添加显式的 `import KotlinRuntime`。

重写 Swift 需要自定义的每个 `open` Kotlin 成员。特别是，遗漏对 abstract 成员的重写可能会成功编译，但在运行时会失败，因此在验证过程中请对每个 Swift 子类进行充分测试。

### 调整不受支持的结构 {id="adjust-unsupported-constructs"}

某些 Kotlin 结构无法很好地转换，使用它们的声明要么在生成的 Swift 代码中缺失，要么会破坏构建。请更新你的 Kotlin 代码：

| Kotlin 模式 | 问题 | 处理方案 |
|---------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|-------------------------------------------------------------------|
| `MutableList`、`MutableSet` 和 `MutableMap` 形参 | 不支持可变集合类型 | 使用只读的 `List`、`Set` 和 `Map` 形参 |
| 继承自 `List`、`Set` 或 `Map` 的自定义类型 | 生成的桥接可以编译，但 Swift 无法实例化该类型 | 暴露包装器类型或使用只读集合超类型 |
| 使用带具体类型实参的泛型类作为类型的形参（如 `Box<String>`） | 该函数不会被导出 | 采用上界或星号投影（star projection），或者引入非泛型包装器类型 |
| 面向 Swift 的 API 中的泛型类、接口和密封层次结构 | 类型实参被擦除，导致 Swift 代码中充斥着类型转换 | 暴露在 Kotlin 中映射的非泛型包装器，例如密封的 `ProfileState` 层次结构或 `ProfileRepository` 接口 |
| 默认实参值 | 不会被导出 | 为 Swift 的调用形式添加显式重载或次构造函数 |
| 带有 `reified` 类型形参的 `inline fun` | 不会被导出 | 添加带有 `KClass` 形参的变体 |
| `protected` 成员 | 在 Swift 中不可见（包括 Swift 子类） | 将其设为 public 或添加 public 访问器 |
| 名称与 [NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class) 成员相同（如 `hash` 或 `description`）的声明 | 在导出时被丢弃，因为 Swift 会将它们解析为继承自 `NSObject` 的成员（[KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)） | 在 Kotlin 中重命名它们，或使用 `@ObjCName(swiftName = "...")` |
| 名称与 Swift 和 SwiftUI 类型相同（如 `Shape`、`Color` 或 `Result`）的声明 | 在同样导入了 SwiftUI 或 Foundation 的 Swift 文件中存在歧义 | 在 Kotlin 中重命名它们，或在 Swift 中使用模块名称限定该名称 |
| 从非挂起函数抛出的异常 | 传递到 Swift 时会终止应用程序 | 为函数添加 `@Throws` 注解 |

你还可以舍弃仅因 Objective-C 互操作而存在的变通方案：
* 仅为了将某种类型强制包含到生成头文件中而使用的 `@Throws` 函数。
* 仅用于修复 Objective-C 名称重整（name mangling）的 `@ObjCName` 注解。
* 仅为了规避 `doInit` 前缀所做的重命名。

`@HiddenFromObjC` 依然可以向 Swift export 隐藏声明，而 `@ObjCName(swiftName = "...")` 依然可以对其重命名。

## 更新 Swift 代码 {id="update-the-swift-code"}

构建项目，然后逐个文件解决编译器错误。
先应用机械性的更改（例如导入、文件外观和装箱类型），然后再处理语义层面的更改（例如协程和密封层次结构）。

### 名称和命名空间 {id="names-and-namespaces"}

| Objective-C 互操作 | Swift export |
|-----------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `import shared` | 对于总括模块的声明使用 `import Shared`。每个导出的 Gradle 模块都有自己的 Swift 模块名称，因此请导入包含你所使用声明的模块。向使用 `KotlinBase` 的文件添加 `import KotlinRuntime`。运行时模块会被生成的模块导入，但不会被重新导出（re-export）到你的 Swift 文件中 |
| 任何包中的 `Item` | 仅 `rootPackage` 中的声明为 `Item`；否则为 `packageName.Declaration` 或 `ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | 根包中为 `platformName()`，否则为 `packageName.platformName()` |
| `UiStateSuccess` | `UiState.Success`，因为嵌套类型保持嵌套 |
| `doInit()`, `doCopy()`, `doSomething()` | 原始的 Kotlin 名称：`init()`、`copy()`、`something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 类型与函数 {id="types-and-functions"}

| Objective-C 互操作 | Swift export |
|----------------------------------------------------------------|-------------------------------------------------------------------------|
| `KotlinInt(value: 1)`, `[KotlinInt]`, `KotlinBoolean(bool: b)` | `Int32(1)`、`[Int32]`、`b`。可选值按原样传递，例如 `Int32?` |
| `KotlinUnit()`, `KotlinNothing` | `()`、`Never` |
| `NSString`, `NSNumber`, `NSArray`, and `NSDictionary` wrappers | 原生 Swift 值 |
| `MyEnum.entryOne`, `.name`, `.ordinal`, `values()` | 使用与 Kotlin 完全一致的名称 `MyEnum.ENTRY_ONE`，`.description`、`.rawValue`、`allCases` |
| `Box<NSString>(value:)`, `Repository<User>` | 生成的 `Box(value:)` 和 `Repository` 类型是非泛型的，在读取被擦除的值时需要使用 `as!` 转换 |
| 重载函数的 `f(param_: 2.0)` | 使用真实形参标签的 `f(param: 2.0 as Float)` |
| `a.plus(other: b)`, `a.get(index: i)` | `a + b`、`a[i]` |
| 任意包中的 `receiver.extensionFunction()` | 根包扩展为 `receiver.extensionFunction()`，否则为 `pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `catch let error as MyKotlinException`，因为 `kotlin.Throwable` 符合 `Swift.Error` |

### 协程 {id="coroutines"}

挂起函数不再具有 completion handler 变体。生成的 Swift export API 直接支持它们，无需第三方增强工具。如果将 KMP-NativeCoroutines 保留在其 Swift export 兼容模式下，现有的 KMP-NativeCoroutines 调用站点在迁移期间可以继续工作。你可以逐步将它们迁移到直接形式：

```swift
// 之前，使用 Objective-C completion handler
repository.loadItem(id: 1) { item, error in /* ... */ }

// 之前，使用 KMP-NativeCoroutines
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 之后
Task {
    do {
        let item = try await repository.loadItem(id: 1)
    } catch is CancellationError {
        // Swift 任务已被取消，这也会取消协程
    } catch {
        print(error)
    }
}
```

Flow 会转换为带有具体元素类型的 `AsyncSequence` 实例，并且 `StateFlow` 的当前值可以通过 `value` 属性获取。与挂起函数一样，可以逐步将 KMP-NativeCoroutines 的 flow 调用站点迁移到这些直接形式：

```swift
// 之前，使用 Objective-C collector
try await repository.numbers().collect(collector: NumberCollector())

// 之前，使用 SKIE
for await value in repository.numbers() { print(value) }

// 之后
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### 密封层次结构 {id="sealed-hierarchies"}

将 `as?` 转换链和 SKIE `onEnum(of:)` 函数替换为 `sealedType()` 函数，该函数返回 Swift `enum`，并支持穷尽的 `switch` 语句：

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

泛型密封接口没有 `sealedType()` 函数。要么保留针对嵌套 Swift 名称的转换，要么从 Kotlin 暴露非泛型层次结构。

## 验证迁移 {id="verify-the-migration"}

完成迁移步骤后，请检查所有内容是否按预期工作。有些问题仅在运行时可见，因此仅成功编译项目是不够的。若要验证迁移：

1. 通过 Xcode 或 `xcodebuild` 构建项目，并查看有关始终失败或没有效果的转换的警告，因为它们通常预示着运行时崩溃。对于 Swift package 集成，请先重新运行 `export<BuildType>SwiftPackage` 任务，以便软件包能反映当前的 Kotlin 代码。
2. 在模拟器中运行应用程序，并浏览触及 Kotlin 代码的每个屏幕。排查遗漏重写的 abstract 成员、失败的 `as!` 转换以及未声明的 Kotlin 异常。
3. 构建使用该框架的其他 Apple target，以及 Android 和 JVM target。Kotlin 代码中的可见性更改同样会影响它们。

### 故障排除 {id="troubleshooting"}

| 问题 | 解决方案 |
|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Task 'embedSwiftExportForXcode' not found` | 在模块的 `export { swift {} }` 代码块中添加 `xcodeIntegration()`。 |
| 因 `swiftExport {}` 和 `export { swift {} }` 代码块冲突导致构建失败 | 移除已弃用的 `swiftExport {}` 代码块。 |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | 提高 Xcode target 的部署目标。 |
| 两个导出的模块解析为相同的 Swift 模块名称 | 使用 `configure(dependency) { moduleName = "..." }` 重命名其中一个模块。 |
| 自有模块中生成的 Kotlin 桥接编译失败 | 某声明使用了不受支持的结构。请调整 Kotlin 签名或隐藏该声明。欢迎向 [YouTrack](https://kotl.in/issue) 报告这些情况以帮助我们进行修复。 |
| 依赖项生成代码内部构建失败 | 使用 `configure(dependency, SwiftExportVisibility.HIDDEN)` 隐藏该依赖项，并从自有模块中仅暴露 Swift 代码所需的包装器。 |
| 生成的 Swift 代码中缺少某项声明或将其标记为不可用 | 对照[限制说明](native-swift-export-setup.md#current-limitations)检查 Kotlin 签名并进行调整。 |
| 模块中的某个函数在运行时发生严重错误（fatal error）失败 | 声明中提及了来自隐藏依赖项的类型。请将其替换为不暴露该类型的包装器。 |
| Swift export 工作线程内存不足 | 缩小导出的 API 暴露面，或使用 `kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g` Gradle 属性提高内存限制。工作线程的默认堆大小为 `-Xmx1g`。 |
| 因 Apple target 导出了不同的模块集导致 Swift package 导出失败 | 在所有 Apple target 之间对齐导出的模块，因为 Swift package 只能具有单个模块集。 |

## 后续步骤 {id="what-s-next"}

* [为你的项目设置 Swift export](native-swift-export-setup.md)
* [了解 Kotlin 声明如何映射到 Swift](native-swift-export-mappings.md)
* [与 Objective-C 互操作映射进行比较](native-objc-interop.md#mappings)
* [详细了解 Swift package 导出设置](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [探索已配置 Swift export 的示例项目](https://github.com/Kotlin/swift-export-sample)