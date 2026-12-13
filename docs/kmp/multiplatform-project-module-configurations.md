[//]: # (title: 模块配置)

<web-summary>对比单个共享 Kotlin Multiplatform 模块与多个功能模块，并了解 umbrella 模块如何支持 iOS。</web-summary>

本页面介绍了将共享代码组织到 Kotlin Multiplatform 模块中的两种方式：将其全部保留在单个模块中，或分散到多个共享模块中。

## 单个共享模块 {id="single-shared-module"}

最简单的模块配置是在项目中仅包含单个共享 Kotlin Multiplatform 模块：

![单个共享模块](single-shared-module.svg){width=700}

Android 应用可以像普通 Kotlin 模块一样依赖 Kotlin Multiplatform 共享模块。但是，iOS 无法直接使用 Kotlin，因此 iOS 应用必须依赖由 Kotlin Multiplatform 模块生成的 iOS 框架。要了解如何将该框架连接到 iOS 应用，请参阅 [iOS 集成方法](multiplatform-ios-integration-overview.md)。

<table>
  
<tr>
<th>优点</th>
     <th>缺点</th>
</tr>

  
<tr>
<td>
    <list>
       <li>仅包含单个模块的简单设计可减轻认知负担。你无需考虑将功能放在何处，也不必思考如何在逻辑上将其拆分为多个部分。</li>
       <li>非常适合作为起步方案。</li>
</list>
</td>
<td>
<list>
  <li>随着共享模块的增长，编译时间也会增加。</li>
  <li>这种设计不允许拆分出独立的功能，也无法做到仅依赖应用程序所需的功能。</li>
</list>
</td>
</tr>

</table>

## 多个共享模块 {id="several-shared-modules"}

随着共享模块的增长，将其拆分为功能模块是一个不错的做法。这有助于避免单个模块带来的可扩展性问题。

Android 应用可以直接依赖所有功能模块，或者在必要时仅依赖其中的一部分。

iOS 应用可以依赖由 Kotlin Multiplatform 模块生成的一个框架。当使用多个模块时，你需要添加一个依赖于所使用的所有模块的额外模块，称为 _umbrella 模块_，然后需要配置一个包含所有这些模块的框架，称为 _umbrella 框架_。具体原因在[下方详细说明](#why-do-you-need-an-umbrella-framework)。

Umbrella 框架 bundle 包含项目的所有共享模块，并导入到 iOS 应用中。

<table>
  
<tr>
<th>优点</th>
     <th>缺点</th>
</tr>

  
<tr>
<td>
    <list>
       <li>共享代码的关注点分离。</li>
       <li>更好的可扩展性。</li>
       </list>
</td>
<td>
<list>
  <li>配置更复杂，包括 umbrella 框架的配置。</li>
 <li>跨模块的依赖项管理更加繁琐。</li>
</list>
</td>
</tr>

</table>

要设置 umbrella 模块，请添加一个依赖于所有功能模块的独立模块，并基于该模块生成框架：

![Umbrella 框架](umbrella-framework.svg){width=700}

为了保持一致性，Android 应用既可以依赖 umbrella 模块，也可以依赖独立的功能模块。Umbrella 模块通常包含实用的工具函数和依赖注入配置代码。

你可以仅将部分模块导出到 umbrella 框架中，这在框架工件作为远程依赖项被使用时很常见。这样做的主要原因是通过确保排除自动生成的代码，来控制最终工件的大小。

Umbrella 框架方案的一个已知限制是 iOS 应用无法仅使用部分功能模块——它会自动引入所有功能模块。如果多个 iOS 应用需要功能模块的不同子集，请为每个应用创建一个独立的 umbrella 模块。关于此功能可能的改进，请在 [KT-42247](https://youtrack.jetbrains.com/issue/KT-42247) 和 [KT-42250](https://youtrack.jetbrains.com/issue/KT-42250) 中描述你的使用场景。

> 在[仓库配置](multiplatform-project-repository-configurations.md)页面的示例中，如果看到 iOS 应用依赖于某个 umbrella 模块，这意味着它依赖于从该模块生成的 umbrella 框架。
>
{style="tip"}

Umbrella 模块不必与功能模块位于同一个仓库中。当功能模块由不同团队开发并作为独立的库发布时，你可以将 umbrella 模块放置在 iOS 应用的仓库中。有关更多详细信息，请参阅 [iOS 应用的 umbrella 模块放置](multiplatform-ios-umbrella-module-placement.md)。

### 为什么需要 umbrella 框架？ {initial-collapse-state="collapsed" collapsible="true" id="why-do-you-need-an-umbrella-framework"}

尽管可以在 iOS 应用中包含由不同 Kotlin Multiplatform 共享模块生成的多个框架，但我们不推荐这种方法。当 Kotlin Multiplatform 模块被编译为框架时，生成的框架会包含其所有依赖项。每当两个或更多模块使用相同的依赖项并作为独立框架公开给 iOS 时，Kotlin/Native 编译器就会复制这些依赖项。

这种重复会导致许多问题。首先，iOS 应用的体积会被不必要地增大。其次，某个依赖项的代码结构与重复依赖项的代码结构不兼容。在 iOS 应用程序中尝试集成具有相同依赖项的两个模块时，这会引发问题。例如，不同模块通过同一依赖项传递的任何状态都不会互通。这可能会导致非预期行为和错误。有关具体限制的更多详细信息，请参阅 [TouchLab 文档](https://touchlab.co/multiple-kotlin-frameworks-in-application/)。

Kotlin 不会生成通用的框架依赖项，否则会导致重复，而且添加到应用程序中的任何 Kotlin 二进制文件都需要尽可能小。包含整个 Kotlin 运行时以及来自所有依赖项的全部代码是一种浪费。Kotlin 编译器能够将二进制文件裁剪为特定构建所确切需要的内容。然而，它无法得知其他构建可能需要什么，因此尝试共享依赖项是不可行的。我们正在探索各种方案，以最大程度地减少该问题的影响。

该问题的解决方案是使用 umbrella 框架。它可以防止 iOS 应用因重复依赖项而膨胀，有助于优化生成的工件，并消除因依赖项不兼容而带来的困扰。

## 另请参阅 {id="see-also"}

* [所有项目配置方面概览](multiplatform-project-configuration.md)
* [了解仓库配置](multiplatform-project-repository-configurations.md)
* [了解代码共享工作流](multiplatform-project-code-sharing-workflow.md)
* [选择放置 umbrella 模块的位置](multiplatform-ios-umbrella-module-placement.md)