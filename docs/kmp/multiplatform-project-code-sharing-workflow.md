[//]: # (title: 代码共享工作流)

<web-summary>比较应用使用 Kotlin Multiplatform 共享代码的本地与远程方式，并了解如何在开发过程中切换工作流。</web-summary>

本文介绍了应用在开发过程中如何使用共享代码。
要全面了解项目配置的各个方面，请参阅[为您的 Kotlin Multiplatform 项目选择配置](multiplatform-project-configuration.md)。
有关将框架连接到 Xcode 项目的可用方法，请参阅 [iOS 集成方法](multiplatform-ios-integration-overview.md)。

应用可以将 Kotlin Multiplatform 共享模块的代码作为*本地*或*远程*依赖项使用。您可以通过在应用构建过程中从源代码构建共享代码来使用本地依赖项。在这种情况下，您无需发布共享代码。或者，您可以将包含共享代码的构件发布到某处，并让应用像使用任何其他第三方依赖项一样将其作为远程依赖项使用。

每种工作流的成本取决于平台。
例如，Android 和桌面 JVM 应用通过 Kotlin 构建直接使用共享代码，并且发布的构件通常包含源代码，因此浏览和调试远程依赖项非常简单。
iOS 应用将共享代码作为二进制框架使用，这使得工作流更为复杂。
有关 iOS 集成的详细信息，请参阅 [iOS 集成方法](multiplatform-ios-integration-overview.md)。

## 本地：源码分发 {id="local-source-distribution"}

本地分发是指应用无需发布即可使用 Kotlin Multiplatform 模块的代码。
例如，当 Android 和 iOS 团队成员都希望编辑共享的 Kotlin Multiplatform 代码时，就会使用此工作流。

本地分发可在单仓库项目配置中用作默认工作流（无需发布构件），也可以在远程工作流之外用于本地开发。
详情请参阅[通过切换到本地依赖项加速本地开发](#speed-up-local-development-by-switching-to-a-local-dependency)。

当所有团队成员都准备好编辑整个项目的代码时，此工作流最为有效。在对公共部分进行更改后，这包括 Android 和 iOS 两部分。理想情况下，每个团队成员都安装了 IntelliJ IDEA/Android Studio 和 Xcode，以便在更改通用代码后能够打开并运行 Android 和 iOS 应用。

<table>
  
<tr>
<th>优点</th>
     <th>缺点</th>
</tr>

  
<tr>
<td>
    <list>
       <li>Android 和 iOS 团队成员都可以轻松编辑 Kotlin Multiplatform 代码，确保创建和维护共享代码成为共同的责任。这有助于避免团队孤岛并促进协作。</li>
       <li>这种方法不需要对共享代码进行单独的版本控制和发布。</li>
       <li>开发工作流更快，因为 iOS 团队成员无需等待创建和发布构件。</li>
   </list>
</td>
<td>
  <list>
    <li>团队成员需要在各自的计算机上搭建完整的开发环境。</li>
    <li>随着共享代码的增多和团队的壮大，变更管理会变得更加困难。</li>
  </list>
</td>
</tr>

</table>

## 远程：构件分发 {id="remote-artifact-distribution"}

远程分发意味着将共享代码作为构件发布（例如发布到 Maven 仓库），并由应用像其他任何依赖项一样使用。不同的应用可以使用不同的工作流：例如，Android 应用可以本地使用共享代码，而 iOS 应用则远程使用。

远程分发通常用于将该技术逐步引入现有项目中。
拥有两个或更多仓库的团队主要使用远程分发来存储项目代码。

<table>
  
<tr>
<th>优点</th>
     <th>缺点</th>
</tr>

  
<tr>
<td>应用团队无需构建或编辑共享代码，每个应用都可以停留在某个版本上，直到准备好更新。</td>
<td>
  <list>
    <li>应用开发者的工作流较慢，因为编辑和构建共享代码的过程涉及发布和版本控制。</li>
   <li>共享代码的维护完全落在参与的团队成员身上。</li>
   <li>库团队需要跨库保持共享依赖项和 Kotlin 的版本兼容。请参阅 <a href="#keeping-track-of-versions-of-consumed-libraries">跟踪所用库的版本</a>。</li>
  </list>
</td>
</tr>

</table>

### 跟踪所用库的版本 {id="keeping-track-of-versions-of-consumed-libraries"}

当应用使用多个单独发布的 Kotlin Multiplatform 库时，应用的构建会为它们共享的每个依赖项解析出单一版本，例如通用平台模块、`kotlinx.coroutines` 或 Ktor。
默认情况下，Gradle 会选择所请求的最高版本，因此更新一个库也可能会更新其他库所使用的依赖项。
为避免意外变更，各个库团队应就公共依赖项的版本达成一致，例如通过发布所有库项目共用的共享版本目录（version catalog）。

用于构建每个库的 Kotlin 版本也同样重要。
Kotlin 编译器可以使用由相同或较早 Kotlin 版本生成的 klib 构件，但无法保证能读取由较新版本生成的 klib，并且由 cinterop 生成的 klib 在不同 Kotlin 版本之间没有兼容性保证。
请使用与任意库相同或更新的 Kotlin 版本来构建消费端项目（例如生成 iOS 框架的模块），并首先在消费端项目中更新 Kotlin。有关详细信息，请参阅 [Kotlin klib 二进制文件](https://kotlinlang.org/docs/kotlin-evolution-principles.html#kotlin-klib-binaries)。

## 通过切换到本地依赖项加速本地开发 {id="speed-up-local-development-by-switching-to-a-local-dependency"}

当应用以远程方式使用共享代码时，您在开发变更期间仍可切换为本地依赖项，并在该变更发布后切换回已发布的版本。

对于使用 Gradle 构建的应用（例如 Android 和桌面 JVM 应用），可以使用 `includeBuild()` 将包含共享代码的项目作为[复合构建](https://docs.gradle.org/current/userguide/composite_builds.html)包含进来。
如果包含的项目具有与已发布构件相同的 group 和 name，Gradle 将直接从源码构建它，而不是下载已发布的版本。

对于 iOS 应用，请参阅[为本地开发设置本地依赖项](multiplatform-ios-integration-overview.md#direct-dependency-for-local-development-remote-for-publishing)。

## 后续步骤 {id="what-s-next"}

* [了解模块配置](multiplatform-project-module-configurations.md)
* [了解仓库配置](multiplatform-project-repository-configurations.md)
* [选择 iOS 集成方法](multiplatform-ios-integration-overview.md)