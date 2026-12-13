[//]: # (title: 为 Kotlin Multiplatform 项目选择配置)

<web-summary>了解如何为 Kotlin Multiplatform 项目选择模块、仓库、依赖项以及 iOS 集成配置。</web-summary>

将 Kotlin Multiplatform 添加到现有项目或启动新项目时，有多种方式来组织代码结构。通常，你会创建一个或多个 Kotlin Multiplatform 共享模块，并在 Android 和 iOS 应用中使用它们。

要针对你的具体情况选择最佳方案，请考虑以下问题：

* [iOS 应用如何使用由 Kotlin Multiplatform 模块生成的 iOS 框架？](#connect-a-kotlin-multiplatform-module-to-an-ios-app)
  是直接集成、通过 CocoaPods 集成，还是使用 Swift Package Manager (SwiftPM)？
* [你拥有一个还是多个 Kotlin Multiplatform 共享模块？](#module-configurations)
  针对多个共享模块，应将什么作为伞形模块（umbrella module）？
* [你是将所有代码存储在一个单仓库中，还是分散存储在不同的仓库中？](#repository-configurations)
* [你是将 Kotlin Multiplatform 模块框架作为本地依赖项还是远程依赖项使用？](#code-sharing-workflow)
* [如果有多个团队协作编写 iOS 应用使用的共享代码，伞形模块应该放置在哪里？](#umbrella-module-placement)

回答这些问题将帮助你为项目选择最适合的配置。

## 将 Kotlin Multiplatform 模块连接到 iOS 应用 {id="connect-a-kotlin-multiplatform-module-to-an-ios-app"}

要在 iOS 应用中使用 Kotlin Multiplatform 共享模块，首先需要从该共享模块生成一个 [iOS 框架](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)。然后，应将其作为依赖项添加到 iOS 项目中。

通常有两种实现方式各不相同的选项：

* 本地依赖项。Kotlin 构建直接与 iOS 构建进行交互。
* 远程依赖项。Kotlin 构建生成一个 iOS 框架，然后你使用软件包管理器将其连接到 iOS 项目中。

要查看适用于 iOS 集成的所有可用选项，请参阅 [iOS 集成方法](multiplatform-ios-integration-overview.md)。

## 模块配置 {id="module-configurations"}

你可以将所有共享代码保存在单个 Kotlin Multiplatform 模块中，也可以将其拆分为多个功能模块。

单个模块是最简单的设计，非常适合作为起点。随着共享代码的增长，通过将其拆分为多个功能模块，可以使项目结构更清晰且更具可扩展性。

在使用多个模块时，iOS 应用仍然只使用单个框架：你可以创建一个依赖于所有功能模块的 _伞形模块_，并从中生成一个 _伞形框架_。在同一个 iOS 应用中引入多个 Kotlin 框架是低效的，因为这会导致 Kotlin 运行时以及各框架之间共享的依赖项发生重复。

有关各选项的优缺点以及伞形框架的详细信息，请参阅[模块配置](multiplatform-project-module-configurations.md)。

## 仓库配置 {id="repository-configurations"}

你可以将应用和共享代码存储在单个仓库中，也可以分散在多个仓库中：

* **单仓库**。Android 应用、iOS 应用和共享模块位于同一个仓库中。
* **两个仓库**。Android 应用和共享模块位于一个仓库中，iOS 应用位于另一个仓库中。
* **三个仓库**。Android 应用、iOS 应用和共享模块分别位于独立的仓库中。
* **多个仓库**。共享代码被拆分为多个独立进行版本控制的库仓库，并由各个应用引入使用。

有关每种配置的详细信息，请参阅[仓库配置](multiplatform-project-repository-configurations.md)。

## 代码共享工作流 {id="code-sharing-workflow"}

应用可以将 Kotlin Multiplatform 共享模块的代码作为 _本地_ 依赖项引入（在应用构建过程中直接从源码进行构建），也可以作为 _远程_ 依赖项引入（像任何其他第三方软件包一样发布和使用）。

本地分发让整个团队协作开发共享代码变得更加容易。远程分发保持了应用团队的工作流不变，但会导致共享代码的变更需要更长时间才能同步到应用中。许多团队会将两者结合使用：默认使用远程依赖项，而在开发期间切换到本地依赖项。

有关每种工作流的优缺点以及如何结合使用它们，请参阅[代码共享工作流](multiplatform-project-code-sharing-workflow.md)。

## 伞形模块放置位置 {id="umbrella-module-placement"}

当共享代码被拆分为由多个团队维护且独立进行版本控制的库时，伞形模块放置的位置决定了每次协调更新所需付出的精力。

例如，从一个独立的仓库发布预构建的伞形框架会强制所有库的更新都通过单个构建工件进行。对于多团队协作架构，更好的方案可能是将伞形模块放置在各个 iOS 应用的仓库中：库更新将分别同步到各个应用，且各个应用可以自主选择其库组合及版本。

有关各选项的对比以及推荐配置，请参阅 [iOS 应用的伞形模块放置](multiplatform-ios-umbrella-module-placement.md)。