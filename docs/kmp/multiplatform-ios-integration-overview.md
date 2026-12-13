[//]: # (title: iOS 集成方法)

<web-summary>比较将 Kotlin Multiplatform 框架集成到 iOS 应用中的本地和远程方式，并选择适合您团队的工作流。</web-summary>

您可以将 Kotlin Multiplatform 共享模块集成到您的 iOS 应用中。为此，您需要从共享模块生成 [iOS 框架](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)，然后将其作为依赖项添加到 iOS 项目中：

![iOS integration scheme](ios-integration-scheme.svg)

可以将此框架作为本地或远程依赖项使用。如果您希望完全掌控整个代码库，并在公共代码更改时让最终应用立即获得更新，请选择本地集成。

如果您希望将最终应用的代码库与公共代码库明确分开，请设置远程集成。在这种情况下，共享代码将像常规的第三方依赖项一样集成到最终应用中。

有关各工作流对整个团队的权衡取舍，请参阅[代码共享工作流](multiplatform-project-code-sharing-workflow.md)。

## 本地和远程集成对 iOS 开发者意味着什么 {id="what-local-and-remote-integration-mean-for-ios-developers"}

本地和远程集成对 iOS 开发者有以下不同特点。

### 采用本地集成 {id="with-local-integration"}

在本地分发方案中，iOS 应用构建会触发 iOS 框架的生成。这意味着 iOS 开发者可以立即观察到他们对 Kotlin Multiplatform 代码所做的更改：

![Local source distribution](local-source-distribution.svg){width=700}

iOS 开发者需要安装 IntelliJ IDEA 或 Android Studio，并具备 Kotlin 和 Gradle 的基础知识。

### 采用远程集成 {id="with-remote-integration"}

远程集成不会显著改变 iOS 开发者的工作流和构建流程。

<table>
  
<tr>
<th>优点</th>
     <th>缺点</th>
</tr>

  
<tr>
<td>不参与共享代码编写的 iOS 团队成员无需编写 Kotlin 代码，也无需学习如何使用 IntelliJ IDEA/Android Studio 或 Gradle 等工具。这显著降低了团队的准入门槛。</td>
<td>
  <list>
   <li>在 iOS 上调试共享的 Kotlin 代码较为困难。</li>
   <li>iOS 团队成员向共享代码贡献的可能性显著降低。</li>
   <li>当多个模块作为单个预构建 umbrella 框架发布时，对任何模块的每次更改都需要发布新的 umbrella 版本。如果发布是批量的，iOS 开发者必须一次性接纳来自多个模块的更改。</li>
  </list>
</td>
</tr>

</table>

作为开始，您可能需要使用 [KMMBridge](https://touchlab.co/trykmmbridge)，这是 TouchLab 推出的一款简化远程分发工作流的第三方工具。

或者，您也可以自行设置类似的工作流：

![Remote artifact distribution](remote-artifact-distribution.svg){width=700}

## 本地集成 {id="local-integration"}

在本地设置中，主要有两种集成选项。您可以通过特殊脚本使用直接集成，这将使 Kotlin 构建成为 iOS 构建的一部分。如果您的 Kotlin Multiplatform 项目中包含 Pod 依赖项，请采用 CocoaPods 集成方式。

### 直接集成 {id="direct-integration"}

您可以通过在 Xcode 项目中添加特殊脚本，直接连接来自 Kotlin Multiplatform 项目的 iOS 框架。该脚本集成在项目的构建设置（build settings）的构建阶段（build phase）中。

如果您的 Kotlin Multiplatform 项目中**没有**导入 CocoaPods 依赖项，则此集成方法适合您。

如果您使用 [Kotlin Multiplatform IDE 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)，默认会应用直接集成。

有关更多信息，请参阅[直接集成](multiplatform-direct-integration.md)。

### 使用本地软件包的 SwiftPM 集成 {id="swiftpm-integration-with-a-local-package"}

您的 KMP iOS 框架可以通过 [Swift Package Manager](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/) 依赖本地 Swift 软件包。

如果满足以下条件，此集成方法适合您：

* 您的单仓库设置中包含使用 Swift 软件包的 iOS 项目。
* 您的 Kotlin Multiplatform 项目中没有不可替代的 CocoaPods 依赖项。

要了解如何向项目中添加本地 Swift 软件包依赖项，请参阅[将 Swift 软件包作为依赖项添加](multiplatform-spm-import.md#importing-local-swift-packages)。

### 使用本地 podspec 的 CocoaPods 集成 {id="cocoapods-integration-with-a-local-podspec"}

您可以通过 [CocoaPods](https://cocoapods.org/)（一款用于 Swift 和 Objective-C 项目的常用依赖管理器）连接来自 Kotlin Multiplatform 项目的 iOS 框架。

如果满足以下条件，此集成方法适合您：

* 您的单仓库设置中包含使用 CocoaPods 的 iOS 项目。
* 您在 Kotlin Multiplatform 项目中导入了 CocoaPods 依赖项。

要了解如何设置具有本地 CocoaPods 依赖项的工作流，请参阅 [CocoaPods 概览与设置](multiplatform-cocoapods-overview.md)。

## 远程集成 {id="remote-integration"}

对于远程集成，您的项目可以使用 Swift Package Manager (SwiftPM) 或 CocoaPods 依赖管理器来连接来自 Kotlin Multiplatform 项目的 iOS 框架。

### 结合 XCFramework 的 SwiftPM {id="swiftpm-with-xcframeworks"}

您既可以从 Kotlin Multiplatform 项目中导出 XCFramework，也可以将远程 Swift 软件包作为依赖项导入到 KMP 项目中：
* 有关如何根据 XCFramework 制作和分发 Swift 软件包的说明，请参阅 [Swift 软件包导出设置](multiplatform-spm-export.md)。
* 要了解如何将 Swift 软件包作为依赖项添加，请参阅 [SwiftPM 导入文档](multiplatform-spm-import.md)。

### 结合 XCFramework 的 CocoaPods 集成 {id="cocoapods-integration-with-xcframeworks"}

您可以使用 Kotlin CocoaPods Gradle 插件构建 XCFramework，然后通过 CocoaPods 将项目的共享部分独立于移动应用进行分发。

有关更多信息，请参阅[构建最终原生二进制文件](multiplatform-build-native-binaries.md#build-xcframeworks)。

## 本地开发使用直接依赖，发布使用远程依赖 {id="direct-dependency-for-local-development-remote-for-publishing"}

许多团队在采用 Kotlin Multiplatform 技术时选择远程集成工作流，以保持 iOS 开发者的开发流程不变。但是，这会使 Kotlin Multiplatform 代码的开发变得更加繁琐。一种解决方案是为本地开发设置一个额外的工作流，让 iOS 直接依赖从 Kotlin Multiplatform 模块生成的框架。

本地工作流允许您在重新构建公共 Kotlin 代码后立即在 iOS 上观察到更改。当功能开发完成时，开发者可以切回远程工作流并发布其更改：首先是共享模块，然后是带有更新依赖项的应用。

对于远程集成，请使用 Swift Package Manager。对于本地集成，请直接集成框架。

<!-- This tutorial [TODO] describes how to switch workflows by choosing the corresponding scheme in Xcode:
[TODO screenshot] -->

## Umbrella 框架：存在多个共享模块时 {id="umbrella-frameworks-when-there-are-several-shared-modules"}

当存在多个共享库时（例如由不同团队贡献），umbrella 框架方案可以简化集成。

在这种方法中，Kotlin Multiplatform 库作为常规 Kotlin 工件进行远程发布。umbrella iOS 框架在 iOS 应用仓库中构建：它依赖于所有 Kotlin 工件，并将它们合并为供 iOS 应用使用的单个框架。在这种配置下，iOS 开发者不需要编辑 Kotlin 代码，但 iOS 构建会运行 Gradle 任务来生成 umbrella 框架。

要详细了解此设置，请参阅 [iOS 应用的 Umbrella 模块放置](multiplatform-ios-umbrella-module-placement.md)。