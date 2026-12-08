[//]: # (title: 使用 Swift export 与 Swift 进行互操作)

<primary-label ref="beta"/>

Kotlin 通过 Swift export 提供了与 Swift 的互操作性，该功能目前处于 Beta 阶段。Swift export 允许你直接导出 Kotlin 源代码并以符合惯用法的方式从 Swift 中调用 Kotlin 代码，不再需要 Objective-C 头文件。

Swift export 简化了面向 Apple 目标的多平台开发。例如，如果你有一个包含顶层函数、密封层次结构或 `kotlinx.coroutines` flow 的 Gradle 项目，Swift export 将生成符合 Swift 惯用法的 API，并提供整洁、特定于项目的导入，消除了混乱的 Objective-C 下划线和重整名称。

以下是 Swift export 的主要特性：

* **多模块支持**。每个 Gradle 项目都会导出为一个独立的 Swift 模块，从而简化函数调用。
* **密封层次结构**。Swift export 会为每个密封类型生成一个 `sealedType()` 函数，从而在 Swift 中支持穷举式 `switch` 语句。
* **包支持**。在导出期间会显式保留 Kotlin 包，从而避免生成的 Swift 代码中出现命名冲突。
* **SwiftPM 支持**。Swift export 可以生成供 iOS 项目使用的 Swift 软件包。
* **类型别名**。Kotlin 类型别名会被导出并在 Swift 中保留，从而提高可读性。
* **增强的原语类型为 null 性支持**。与需要将诸如 `Int?` 之类的类型装箱到诸如 `KotlinInt` 等包装类中以保留为 null 性的 Objective-C 互操作不同，Swift export 直接转换为 null 性信息。
* **重载**。你可以在 Swift 中无二义性地调用 Kotlin 的重载函数。
* **收起规则**。你可以使用 `rootPackage` 属性从生成的 Swift 代码中移除通用的包前缀。
* **模块名称自定义**。你可以在 Kotlin 项目的 Gradle 配置中自定义生成的 Swift 模块名称。
* **并发支持**。你可以顺畅地从 Swift 中调用挂起的 Kotlin 代码，并开箱即用地将 `kotlinx.coroutines` flow 导出为 Swift 的 `AsyncSequence`。
* **[跨语言继承](native-swift-export-mappings.md#cross-language-inheritance)**。你可以从 Swift 实现 Kotlin 接口并创建 Kotlin 类的子类，从而启用[反向导入](native-lib-import-stability.md#swift-library-import)模式。

## 在 Swift export 与 Objective-C 互操作之间进行选择 {id="choose-between-swift-export-and-objective-c-interop"}

Swift export 编译你的 Kotlin 代码并为导出的模块生成 Swift API。它解析导出图，为该模块及其依赖项生成 Swift 声明，并生成供 Xcode 使用的 Swift 软件包或静态库。每个导出的 Gradle 模块都会成为一个 Swift 模块。与 Objective-C 互操作不同，Swift export 不会通过 Objective-C 框架公开 Kotlin。生成的 API 直接将 Kotlin 声明映射到 Swift，而不是通过 Objective-C 头文件进行中转。

在以下情况下选择 Swift export：

* 你希望为每个导出的 Gradle 模块提供独立的 Swift 模块。
* 你需要原生的 Swift API 而非 Objective-C 框架。
* 你需要直接支持现代 Swift 并发、`AsyncSequence` 以及跨语言继承。
* 你能够满足最低要求，包括 Kotlin 2.5.0 或更高版本、Xcode 16 或更高版本，以及 Apple 部署目标（iOS 和 tvOS 18.0 或更高版本、macOS 15.0 或更高版本，以及 watchOS 11.0 或更高版本）。

在以下情况下保留 Objective-C 互操作：

* 你的项目仍依赖 CocoaPods 或现有的 Objective-C 框架。
* 你的应用必须支持低于 iOS 18.0、macOS 15.0、tvOS 18.0 或 watchOS 11.0 的 Apple 部署目标。
* 你有调用 Kotlin/Native 的 Objective-C 代码。使用 Objective-C 互操作时，生成的 Objective-C 头文件可以同时从 Objective-C 和 Swift 中调用，而 Swift export 只能从 Swift 中调用。
* 你尚未准备好重写迁移所需的所有 Swift 调用站点。

Swift export 与 Objective-C 互操作可以在同一个 Gradle 模块中共存，但请不要将两者同时链接到同一个 Xcode 目标，因为这会嵌入两个 Kotlin 运行时。如果你的项目有多个 Apple 目标，请逐个迁移。

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="2">
    <panel>
        <title>设置</title>
        <p>在你的多平台项目中设置 Swift export。</p>
        <a href="native-swift-export-setup.md" as="button" icon="arrow-right" icon-position="right">设置</a>
    </panel>
    <panel>
        <title>迁移</title>
        <p>从 Objective-C 互操作迁移到 Swift export。</p>
        <a href="native-swift-export-migration-guide.md" as="button" icon="arrow-right" icon-position="right">迁移</a>
    </panel>
</panels>

有关 Kotlin 概念如何映射到 Swift 的更多详细信息，请参阅 [Kotlin 与 Swift 之间的映射](native-swift-export-mappings.md)。查看 [`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) 项目，该项目是展示 Swift export 配置以及 Kotlin 到 Swift 映射的可运行示例。

## 提供反馈 {id="leave-feedback"}

我们计划在未来的 Kotlin 版本中扩展和稳定 Swift export，以改进 Kotlin 与 Swift 之间的互操作性。你可以通过以下方式留下反馈：

* 在 Kotlin Slack 中 – [获取邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)并加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) 频道。
* 在 [YouTrack](https://kotl.in/issue) 中报告问题。

## 下一步 {id="what-s-next"}

* [为你的项目设置 Swift export](native-swift-export-setup.md)
* [了解 Kotlin 声明如何映射到 Swift](native-swift-export-mappings.md)
* [从 Objective-C 互操作迁移到 Swift export](native-swift-export-migration-guide.md)