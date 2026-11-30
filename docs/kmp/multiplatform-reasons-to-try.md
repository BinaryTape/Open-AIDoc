[//]: # (title: 采用 Kotlin Multiplatform 为项目提效赋能的十大理由)

<web-summary>了解在项目中采用 Kotlin Multiplatform 的十大理由。查看来自各企业的实际案例，并在多平台开发中开始运用这项技术。</web-summary>

在如今多样化的技术格局中，开发者面临着构建可在各类平台上顺畅运行的应用程序的挑战，同时还要优化开发时间并提高用户生产力。Kotlin Multiplatform (KMP) 提供了一种解决方案，允许你为多个平台创建应用，在各平台间促进代码复用，同时保留原生编程的优势。

在本文中，我们将探讨开发者应考虑在现有或新项目中采用 Kotlin Multiplatform 的十大理由，以及 KMP 为何能持续获得广泛关注与青睐。

**采用率稳步上升：** 根据最近两次的[开发者生态系统调查](https://devecosystem-2025.jetbrains.com/)，Kotlin Multiplatform 的使用率在短短一年内翻了一倍多——从 2024 年的 7% 增长到 2025 年的 18%。这一迅猛增长凸显了该技术日益增强的发展势头以及开发者对其寄予的信心。

![在最近两次开发者生态系统调查的受访者中，KMP 使用率从 2024 年的 7% 增长至 2025 年的 18%](kmp-growth-deveco.svg){width=700}

## 为什么应该在项目中尝试 Kotlin Multiplatform {id="why-you-should-try-kotlin-multiplatform-in-your-projects"}

无论你是希望提高开发效率，还是探索新技术，本文都将对你有所帮助。本文阐述了 Kotlin Multiplatform 的诸多实际优势，例如简化开发流程、支持多种平台以及提供强大的工具生态系统。你还将在此找到真实的企业案例研究。

1. [Kotlin Multiplatform 有助于避免代码重复](#1-kotlin-multiplatform-helps-you-avoid-code-duplication)
2. [Kotlin Multiplatform 支持广泛的平台](#2-kotlin-multiplatform-supports-an-extensive-list-of-platforms)
3. [Kotlin 提供简化的代码共享机制](#3-kotlin-provides-simplified-code-sharing-mechanisms)
4. [Kotlin Multiplatform 支持灵活的多平台开发](#4-kotlin-multiplatform-allows-for-flexible-multiplatform-development)
5. [借助 Kotlin Multiplatform 解决方案，你可以共享 UI 代码](#5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code)
6. [你可以在现有和新项目中使用 Kotlin Multiplatform](#6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects)
7. [借助 Kotlin Multiplatform，你可以逐步开始共享代码](#7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually)
8. [Kotlin Multiplatform 提供强大的工具支持](#9-kotlin-multiplatform-provides-powerful-tooling-support)
9.  [Kotlin Multiplatform 拥有庞大且热情的支持社区](#10-kotlin-multiplatform-boasts-a-large-and-supportive-community)
10. [Kotlin Multiplatform 提供强大的工具支持](#9-kotlin-multiplatform-provides-powerful-tooling-support)

### 1. Kotlin Multiplatform 有助于避免代码重复 {id="1-kotlin-multiplatform-helps-you-avoid-code-duplication"}

中文最大的搜索引擎[百度](https://kotlinlang.org/case-studies/baidu/)推出了面向年轻受众的应用——_Wonder App_。以下是他们在传统应用开发过程中遇到的一些问题：

* 应用体验不一致：Android 应用的运行逻辑与 iOS 应用存在差异。
* 验证业务逻辑的成本高昂：iOS 和 Android 开发者使用相同业务逻辑编写的代码需要分别独立检查，导致成本居高不下。
* 升级和维护成本高：重复编写业务逻辑既复杂又耗时，从而增加了应用的升级与维护成本。

百度团队决定尝试 Kotlin Multiplatform，首先从统一数据层入手：包括数据模型、RESTful API 请求、JSON 数据解析以及缓存逻辑。

随后，他们决定采用 Model-View-Intent (MVI) 用户界面模式，借助 Kotlin Multiplatform 统一界面逻辑。他们还共享了底层数据、处理逻辑以及 UI 处理逻辑。

这项尝试取得了巨大成功，带来了以下成效：

* 在 Android 和 iOS 应用之间实现了统一一致的体验。
* 降低了维护和测试成本。
* 团队内部的生产力显著提升。

Booking.com 也[面临类似的挑战](https://kotlinlang.org/case-studies/#booking)，并决定使用 KMP 将其 Android 和 iOS 的 A/B 测试逻辑统一到单个共享代码库中。正如首席 Android 开发者 Diego Gómez Olvera 所说：“KMP 在 iOS 上的表现非常出色，证明了它对我们团队而言是一个切实可行的长期解决方案。”

[![探索真实的 Kotlin Multiplatform 用例](kmp-use-cases-1.svg){width="500"}](https://kotlinlang.org/case-studies/)

### 2. Kotlin Multiplatform 支持广泛的平台 {id="2-kotlin-multiplatform-supports-an-extensive-list-of-platforms"}

Kotlin Multiplatform 的核心优势之一在于其跨多个平台的广泛支持，使其成为开发者的全能之选。这些平台包括 Android、iOS、桌面端、Web（JavaScript 与 WebAssembly）以及服务端（Java 虚拟机）。

_Quizlet_ 是一款通过测验辅助学习和练习的热门教育平台，也是彰显 Kotlin Multiplatform 优势的[另一个案例](https://kotlinlang.org/case-studies/#quizlet)。该平台每月约有 5000 万活跃用户，其中 1000 万来自 Android 平台。该应用在 Apple App Store 的教育类排行榜中常年位居前 10 名。

Quizlet 团队曾尝试过 JavaScript、React Native、C++、Rust 和 Go 等技术，但在性能、稳定性和跨平台实现差异等方面遇到了各种挑战。最终，他们选择在 Android、iOS 和 Web 端采用 Kotlin Multiplatform。以下是使用 KMP 为 Quizlet 团队带来的收益：

* 在编组（marshal）对象时提供了更高类型安全性的 API。
* iOS 上的评分算法比 JavaScript 方案快了 25%。
* Android 应用体积从 18 MB 缩减至 10 MB。
* 改善了开发者体验。
* 激发了团队成员（包括 Android、iOS、后端和 Web 开发者）编写共享代码的兴趣。

[![开始使用 Kotlin Multiplatform](get-started-with-kmp.svg){width="500"}](get-started.topic)

### 3. Kotlin 提供简化的代码共享机制 {id="3-kotlin-provides-simplified-code-sharing-mechanisms"}

在编程语言领域，Kotlin 以其实用主义风格脱颖而出，这意味着它优先考虑以下特性：

* **可读性优于简短性**。虽然简短的代码富有吸引力，但 Kotlin 认为清晰度至关重要。目标不仅是缩减代码，更在于消除不必要的模板代码，从而提升可读性和可维护性。

* **代码复用优于单纯的表现力**。不仅仅是解决众多问题，更在于识别模式并创建可复用的库。通过利用现有解决方案并提取共性，Kotlin 使开发者能够最大化其代码的效率。

* **互操作性优于标新立异**。Kotlin 没有另起炉灶重复造轮子，而是积极拥抱与 Java 等成熟语言的兼容性。这种[互操作性](https://kotlinlang.org/docs/java-interop.html)不仅实现了与庞大 Java 生态系统的无缝集成，还有助于采用经过验证的最佳实践和既往经验教训。

* **安全性与工具支持优于形式完备性**。Kotlin 使开发者能够尽早发现错误，确保程序不会陷入无效状态。通过在编译期间或在 IDE 中编写代码时检测问题，Kotlin 增强了软件的可靠性，将运行时错误的风险降至最低。

最关键的要点在于：Kotlin 对可读性、复用性、互操作性和安全性的重视，使其成为开发者的强力之选，并有效提升了他们的生产力。

### 4. Kotlin Multiplatform 支持灵活的多平台开发 {id="4-kotlin-multiplatform-allows-for-flexible-multiplatform-development"}

借助 Kotlin Multiplatform，开发者无需在原生开发与跨平台开发之间非此即彼。他们可以自主选择哪些内容进行共享，哪些内容采用原生方式编写。

在 Kotlin Multiplatform 问世之前，开发者必须以原生方式编写所有代码。

![在 Kotlin Multiplatform 之前：全部代码均需以原生方式编写](kmp-before-new.svg){width=700}

Kotlin Multiplatform 允许你选择适合自身项目的代码共享程度。

1) [同时共享逻辑与 UI](compose-multiplatform-new-project.md)：为了实现最大程度的复用并加快交付速度，你可以将 Kotlin Multiplatform 与 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/) 结合使用，不仅共享业务与展示逻辑，还能共享用户界面代码。这使得在 Android、iOS、桌面端和 Web 端维护统一的代码库成为可能，同时在需要时仍能与平台专用 API 进行集成。这种方法有助于简化开发流程，并确保跨平台行为的一致性。

2) [共享逻辑同时保留原生 UI](multiplatform-upgrade-app.md)：如果保持平台专用的视觉行为或 UX 保真度是首要考量，你可以选择仅共享数据和业务逻辑。在这种架构下，每个平台保留各自的原生 UI 层，同时受益于通用、一致的逻辑实现。这种方法非常适合希望减少重复代码而无需改变现有 UI 工作流的团队。

3) [共享一小部分逻辑](multiplatform-ktor-sqldelight.md)：Kotlin Multiplatform 也可以循序渐进地引入，即仅共享特定的一部分逻辑，例如校验规则、领域计算或身份验证流程。当你想在不做大规模架构调整的前提下提升跨平台一致性与稳定性时，该方案非常理想。

![借助 Kotlin Multiplatform 与 Compose Multiplatform：开发者可以共享业务逻辑、表现层逻辑，乃至 UI 逻辑](kmp-after-new.svg){width=700}

现在，除平台特有代码外，你几乎可以共享一切内容。

### 5. 借助 Kotlin Multiplatform 解决方案，你可以共享 UI 代码 {id="5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code"}

JetBrains 提供了 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)，这是一个基于 Kotlin 和 Jetpack Compose 的声明式框架，用于在多个平台间共享用户界面，包括 Android（通过 Jetpack Compose）、iOS、桌面端和 Web（Beta）。适用于 iOS 的 Compose Multiplatform 已于 2025 年 5 月达到 Stable（稳定）状态，这意味着所有主要 API 均已正式达到生产就绪标准。

索尼[使用 Compose Multiplatform](https://kotlinlang.org/case-studies/#sony) 共享了其 LinkBuds 配套应用 Sony Sound Connect 在 Android 和 iOS 上的 UI。从 React Native 切换后，94% 的代码库已迁移至 Kotlin，仅由六名工程师负责管理这两个平台的持续发布。该应用面向全球数百万用户发布，并[荣获 2026 年 iF 设计奖](https://ifdesign.com/en/winner-ranking/project/sony-sound-connect/758473)。

Compose Multiplatform 提供了一个名为 [ImageViewer App](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer) 的官方示例，它可在 Android、iOS、桌面端和 Web 上运行，并集成了地图和相机等原生组件。此外还有一个社区示例，即 [New York Times App](https://github.com/xxfast/NYTimes-KMP) 克隆版，它甚至能在智能手表操作系统 Wear OS 上运行。查看此 [Kotlin Multiplatform 与 Compose Multiplatform 示例列表](multiplatform-samples.md)可了解更多案例。

[![探索 Compose Multiplatform](explore-compose.svg){width="500"}](https://www.jetbrains.com/compose-multiplatform/)

### 6. 你可以在现有和新项目中使用 Kotlin Multiplatform {id="6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects"}

让我们来看以下两种场景：

* **在现有项目中使用 KMP**

  百度 Wonder App 就是一个现成的例子。该团队此前已拥有 Android 和 iOS 应用，他们所做的只是统一其逻辑。他们开始逐步统一更多的库和更多的逻辑，最终实现了跨平台共享的统一代码库。

* **在新项目中使用 KMP**

  线上平台与社交媒体网站 _9GAG_ 曾尝试过 Flutter 和 React Native 等不同技术，但最终[选择了 Kotlin Multiplatform](https://kotlinlang.org/case-studies/#9gag)，这使他们能够统一应用在两个平台上的行为表现。他们首先创建了 Android 应用，随后将 Kotlin Multiplatform 项目作为依赖项供 iOS 端使用。

### 7. 借助 Kotlin Multiplatform，你可以逐步开始共享代码 {id="7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually"}

你可以循序渐进地开始，从常量等简单元素起步，逐步迁移电子邮件格式校验等通用工具类。你还可以编写或迁移业务逻辑，例如交易流程或用户身份验证等。

> 我们与 Google 团队合作，以 Jetcaster 为例制作了一份实用的迁移指南，其中包含一个每个提交都代表可用状态的仓库。
> [了解如何逐步从 Android 迁移到 Kotlin Multiplatform](migrate-from-android.md)。
{style="note"}

### 8. 全球众多企业已在使用 Kotlin Multiplatform {id="8-kotlin-multiplatform-is-already-used-by-global-companies"}

KMP 已被全球众多大型企业广泛采用，包括 Duolingo、Booking.com、Sony、Google、Forbes、Philips、Cash App、哔哩哔哩、Meetup 等。你可以在[案例研究页面](https://kotlinlang.org/case-studies/?type=multiplatform)阅读它们的所有故事。

2023 年 11 月，JetBrains 宣布 Kotlin Multiplatform 正式进入 Stable 状态，吸引了更多企业和团队对该技术的关注。在 Google I/O 2024 上，Google 宣布[正式支持使用 Kotlin Multiplatform](https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html) 在 Android 与 iOS 之间共享业务逻辑。

### 9. Kotlin Multiplatform 提供强大的工具支持 {id="9-kotlin-multiplatform-provides-powerful-tooling-support"}

在开发 Kotlin Multiplatform 项目时，你拥有触手可及的强大工具支持。

* **IntelliJ IDEA**。你可以安装 [Kotlin Multiplatform IDE 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)，该插件提供 iOS 应用的基本启动和调试功能、运行前环境检查以及其他实用的 KMP 功能。
* **Android Studio**。Android Studio 是 Kotlin Multiplatform 开发的另一个稳定解决方案。你可以安装相同的 Kotlin Multiplatform IDE 插件，以获得基本的 iOS 启动与调试支持、运行前环境检查以及更多多平台工具。* **Compose Hot Reload**：[Compose Hot Reload](compose-hot-reload.md) 让您在开发 Compose Multiplatform 项目时能够快速迭代并实验 UI 更改。该功能目前适用于包含桌面端目标且与 Java 21 或更早版本兼容的项目。

![Compose Hot Reload](compose-hot-reload.animated.gif){width=500 preview-src="compose-hot-reload.png"}

* **Xcode**。Apple 的 IDE 可用于创建 Kotlin Multiplatform 应用的 iOS 部分。Xcode 是 iOS 应用开发的事实标准，为编码、调试和配置提供了丰富的工具。不过，Xcode 仅支持 Mac。

### 10. Kotlin Multiplatform 拥有庞大且热情的支持社区 {id="10-kotlin-multiplatform-boasts-a-large-and-supportive-community"}

Kotlin 与 Kotlin Multiplatform 拥有一个非常热情的支持社区。你可以通过以下几个渠道寻求各种疑问的解答：

* [Kotlinlang Slack 工作区](https://slack-chats.kotlinlang.org/)。该工作区拥有约 60,000 名成员，并设有多个专门针对跨平台开发的频道，如 [#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform)、[#compose](https://slack-chats.kotlinlang.org/c/compose) 以及 [#compose-ios](https://slack-chats.kotlinlang.org/c/compose-ios)。
* [Kotlin X](https://twitter.com/kotlin)。在这里，你可以获取快速的专家洞察与最新资讯，包括各类多平台开发实用技巧。
* [Kotlin YouTube](https://www.youtube.com/channel/UCP7uiEZIqci43m22KDl0sNw)。我们的 YouTube 频道提供实用教程、专家直播以及其他适合视觉学习者的优秀教学内容。
* [Kodee's Kotlin Roundup](https://lp.jetbrains.com/subscribe-to-kotlin-news/)。如果你希望随时掌握充满活力的 Kotlin 和 Kotlin Multiplatform 生态系统的最新动态，欢迎订阅我们的定期新闻简讯！

Kotlin Multiplatform 生态系统正在蓬勃发展，受到全球众多 Kotlin 开发者的悉心培育与支持。为了帮助社区更好地探索这一不断壮大的生态版图，[klibs.io](http://klibs.io) 提供了精选的 Kotlin Multiplatform 库目录，让开发者能够更轻松地为常见用例找到可靠的解决方案。

以下是显示每年创建的 Kotlin Multiplatform 库数量的图表：

![每年创建的 Kotlin Multiplatform 库数量](kmp-libs-over-years.png){width=700}

正如你所见，该领域在 2021 年迎来了爆发式增长，此后库的数量一直保持上升态势。

## 为什么选择 Kotlin Multiplatform 而非其他跨平台技术？ {id="why-choose-kotlin-multiplatform-over-other-cross-platform-technologies"}

在[不同的跨平台解决方案](cross-platform-frameworks.topic)之间进行权衡时，必须全面权衡其各自的优缺点。你还可以查阅 Kotlin Multiplatform 与其他技术（包括 [React Native](kotlin-multiplatform-react-native.topic) 和 [Flutter](kotlin-multiplatform-flutter.md)）的横向对比。

以下是 Kotlin Multiplatform 成为你理想选择的核心理由：

* **出色的工具支持，易于上手**。Kotlin Multiplatform 充分利用了 Kotlin 语言的特性，为开发者提供了卓越的工具生态与易用性。
* **原生编程**。编写原生内容十分便捷。得益于 [expect 与 actual 声明机制](multiplatform-expect-actual.md)，你的多平台应用可以轻松调用平台专用的 API。
* **优异的跨平台性能**。使用 Kotlin 编写的共享代码会针对不同目标编译为不同的输出格式：针对 Android 编译为 Java 字节码，针对 iOS 编译为原生二进制文件，从而确保在所有平台上都能具备出色的性能。
* **AI 驱动的代码生成**。你可以借助 [Junie](https://www.jetbrains.com/junie/) 提供的代码生成能力加速多平台开发，这是一款由 JetBrains 推出的编码 Agent，能够在共享代码与平台特定代码之间提供更高效的工作流支持。

如果你已经决定尝试 KMP，最快的入门方式是使用 [Kotlin Multiplatform Wizard](https://kmp.jetbrains.com)。它可以帮助你在几分钟内完成新项目的配置，并自主选择支持的平台与目标。以下几点建议可为你后续的起步提供参考：

* **从小处着手**。从较小的共享组件或常量开始，让团队逐步熟悉 Kotlin Multiplatform 的工作流程与优势。
* **制定方案**。制定清晰的实验方案，对预期成果、实施方法和分析策略进行假设。明确共享代码的贡献分工，并建立高效分发更改的工作流。
* **评估并进行复盘**。与团队一起召开复盘会议，评估实验的成效，并找出面临的挑战或有待改进的领域。如果成效理想，你可以进一步扩大适用范围，共享更多代码；如果未能达到预期，则需要分析实验受挫的原因。

[![见证 Kotlin Multiplatform 的实际表现！立即开始](see-kmp-in-action.svg){width="500"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html)

## 后续步骤 {id="where-to-go-next"}

根据你希望共享的代码规模，Kotlin Multiplatform 支持两种主要途径——每种途径均配有专属教程助你轻松上手：

- [共享逻辑与 UI](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html) —— 使用 Compose Multiplatform 构建同时共享业务逻辑与 UI 的应用。
- [共享逻辑并保留原生 UI](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html) —— 构建共享业务逻辑并在各平台保留原生 UI 的应用。

如果你正在开发既有项目，可以了解如何逐步[从 Android 迁移至 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)，或阅读详尽的[向团队引入 Kotlin Multiplatform 指南](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)。正如你所见，全球众多知名企业已成功运用 Kotlin Multiplatform 构建了具有原生外观 UI 的高性能跨平台应用，在各平台间高效复用代码的同时，充分保留了原生编程的优势。

## 常见问题解答 {id="frequently-asked-questions"}

### Kotlin Multiplatform 与 Compose Multiplatform 之间有什么区别？ {id="what-s-the-difference-between-kotlin-multiplatform-and-compose-multiplatform"}

Kotlin Multiplatform 是一项底层技术，使你能够在 Android、iOS、桌面端、Web 和服务端平台之间共享代码，例如业务逻辑、网络请求与数据模型。Compose Multiplatform 则是一个构建于 Kotlin Multiplatform 之上的独立可选 UI 框架，它允许你使用与 Jetpack Compose 相同的声明式 API 来额外共享 UI 代码。

你完全可以在不使用 Compose Multiplatform 的情况下单独采用 Kotlin Multiplatform，并在各个平台上保留纯原生 UI。

### 与完全原生开发相比，共享代码会影响性能吗？ {id="does-sharing-code-hurt-performance-compared-to-fully-native-development"}

不会。共享的 Kotlin 代码会被编译为平台原生格式：针对 Android 编译为 Java 字节码，针对 iOS 编译为原生二进制文件。运行时不存在任何桥接（bridge）层或解释器，因此其性能完全可与各平台原生编写的代码相媲美。

### 使用 Kotlin Multiplatform 开发需要掌握 Swift 或 Objective-C 吗？ {id="do-i-need-to-know-swift-or-objective-c-to-work-with-kotlin-multiplatform"}

在共享代码层不需要。共享模块完全使用 Kotlin 编写，因此 Android 开发者无需学习 Swift 即可参与贡献。iOS 开发者则可像对待普通框架一样引用共享模块，并继续照常使用 Swift 编写原生 UI。

不过，团队中仍需有熟悉 iOS 的成员来负责平台专用特性的集成以及项目在 Xcode 侧的配置。有关职责划分的实用建议，请参阅[团队引入指南](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)。

### Kotlin Multiplatform 已经足够成熟，可用于实际项目了吗？ {id="is-kotlin-multiplatform-mature-enough-to-use-in-real-projects"}

是的。Kotlin Multiplatform 已于 2023 年 11 月达到 Stable 状态，适用于 iOS 的 Compose Multiplatform 也已于 2025 年 5 月达到 Stable 状态。开发者群体的使用率在短短一年内翻了一倍以上（从 2024 年的 7% 跃升至 2025 年的 18%），并且包括 Duolingo、Booking.com、Sony、哔哩哔哩、Philips、Cash App、百度和 Quizlet 在内的众多企业已在生产环境中多年稳定运行 Kotlin Multiplatform。