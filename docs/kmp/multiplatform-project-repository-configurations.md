[//]: # (title: 仓库配置)

<web-summary>对比 Kotlin Multiplatform 应用和共享模块的单仓库、双仓库、三仓库以及多仓库配置。</web-summary>

本页面介绍了在仓库之间分发应用和共享模块代码的各种方式，以及每种方式的用例。

## 单仓库：所有内容置于一个仓库中 {id="monorepo-everything-in-one-repository"}

一种常见的仓库配置称为单仓库（monorepo）配置。Kotlin Multiplatform 示例和教程中采用的就是这种方式。在此情况下，仓库中同时包含 Android 和 iOS 应用，以及一个共享模块或多个模块（包括 umbrella 模块）：

![单仓库配置](monorepo-configuration-1.svg){width=700}

![单仓库配置](monorepo-configuration-2.svg){width=700}

通常，iOS 应用通过直接集成或 CocoaPods 集成，将 Kotlin Multiplatform 共享模块作为常规框架进行使用。有关更多详细信息和教程链接，请参阅 [iOS 集成方法](multiplatform-ios-integration-overview.md)。

如果仓库处于版本控制之下，则各应用和共享模块具有相同的版本。

<table>
  
<tr>
<th>优点</th>
     <th>缺点</th>
</tr>

  
<tr>
<td>
    <list>
       <li>借助向导即可轻松完成设置。</li>
       <li>iOS 开发者可以轻松处理 Kotlin Multiplatform 代码，因为所有代码都位于同一个仓库中。</li>
</list>
</td>
<td>
<list>
  <li>iOS 开发者需要设置和配置不熟悉的工具。</li>
<li>对于已存储在不同仓库中的现有应用，此方法通常不适用。</li>
</list>
</td>
</tr>

</table>

当现有的 Android 和 iOS 应用已经存储在不同的仓库中时，你可以将 Kotlin Multiplatform 部分添加到 Android 仓库或单独的仓库中，而不是将它们合并。

## 双仓库：Android + 共享模块 | iOS {id="two-repositories-android-shared-ios"}

另一种项目配置是使用两个仓库。在此情况下，Kotlin Multiplatform 仓库同时包含 Android 应用和共享模块（包括 umbrella 模块），而 Xcode 项目则包含 iOS 应用：

![双仓库配置](two-repositories.svg){width=700}

Android 和 iOS 应用可以单独进行版本管理，而共享模块则与 Android 应用一起进行版本管理。

## 三仓库：Android | iOS | 共享模块 {id="three-repositories-android-ios-shared"}

还有一种选择是为 Kotlin Multiplatform 模块使用单独的仓库。在此情况下，Android 和 iOS 应用分别存储在各自独立的仓库中，而项目的共享代码可以包含多个功能模块以及面向 iOS 的 umbrella 模块：

![三仓库配置](three-repositories.svg){width=700}

每个项目都可以单独进行版本管理。Kotlin Multiplatform 模块也必须单独管理版本，并针对 Android 或 JVM 平台进行发布。你可以独立发布功能模块，也可以仅发布 umbrella 模块并让 Android 应用依赖于它。

与 Kotlin Multiplatform 模块属于 Android 项目一部分的项目方案相比，单独发布 Android 工件可能会给 Android 开发者带来额外的复杂性。

当 Android 和 iOS 团队使用相同的带版本工件时，他们处于版本对等状态。从团队角度来看，这可以避免产生共享的 Kotlin Multiplatform 代码归 Android 开发者“所有”的印象。对于已经发布内部版本化 Kotlin 和 Swift 软件包用于功能开发的大型项目，发布共享的 Kotlin 工件将成为现有工作流程的一部分。

## 多仓库：Android | iOS | 多个库 {id="many-repositories-android-ios-multiple-libraries"}

当功能需要在多个平台上的多个应用之间共享时，你可能更倾向于使用包含 Kotlin Multiplatform 代码的多个仓库。例如，你可以将整个产品通用的日志库存储在具有独立版本控制的单独仓库中。

在此情况下，你拥有多个 Kotlin Multiplatform 库仓库，并且每个库都单独进行版本管理和发布，包括 iOS（.klib）工件。如果多个 iOS 应用使用这些库的不同子集，则每个应用都需要自己的 umbrella 模块，该模块依赖于应用所使用的库。

推荐的方法是将此 umbrella 模块放置在 iOS 应用仓库中。该 umbrella 模块不包含任何功能代码：它仅列出库及其版本，并在本地作为 iOS 构建的一部分构建 iOS 框架。这样，每个库都可以在 iOS 应用中单独更新；如果存在多个 iOS 应用，每个应用都可以获取自己所需的一组库：

![展示每个 iOS 应用仓库带有自己的 umbrella 模块的示意图，该模块解析所选已发布共享库的子集并构建单独的 iOS 框架。](umbrella-module-ios-repo.svg)

或者，每个应用也可以拥有一个包含 umbrella 模块的附加仓库，该仓库为应用发布预构建的 umbrella 框架：

![多仓库配置](many-repositories.svg){width=700}

单独的 umbrella 仓库是可行的，但每次库更新都需要在两个仓库中进行更改，这往往会导致批量更新并增加团队之间的协调成本。有关详细对比和推荐设置，请参阅 [iOS 应用的 Umbrella 模块放置方案](multiplatform-ios-umbrella-module-placement.md)。

每个库也必须单独管理版本并针对 Android 或 JVM 平台进行发布。应用和每个库均可单独进行版本管理。

## 相关内容 {id="see-also"}

* [所有项目配置维度的概述](multiplatform-project-configuration.md)
* [了解代码共享工作流程](multiplatform-project-code-sharing-workflow.md)
* [选择 umbrella 模块的放置位置](multiplatform-ios-umbrella-module-placement.md)