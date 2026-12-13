[//]: # (title: 如何向团队引入跨平台移动开发)

<web-summary>通过这六条平稳高效落地的建议，了解如何向团队引入跨平台移动应用开发。</web-summary>

向组织引入新技术和新工具往往伴随着挑战。你该如何帮助团队采用[跨平台移动应用开发方式](cross-platform-mobile-development.topic)来优化并精简工作流程？以下建议和最佳做法将帮助你有效地向团队引入 [Kotlin Multiplatform (KMP)](https://www.jetbrains.com/kotlin-multiplatform/)。这是由 JetBrains 开发的一项开源技术，允许开发者在[跨平台共享代码](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html)的同时，保留原生编程的优势。

* [始于共情](#start-with-empathy)
* [解释 Kotlin Multiplatform 的工作原理](#explain-how-kotlin-multiplatform-works)
* [使用案例研究展示跨平台开发的价值](#use-case-studies-to-demonstrate-the-value-of-multiplatform-development)
* [通过创建示例项目提供有力证明](#offer-proof-by-creating-a-sample-project)
* [准备应对团队关于跨平台开发的疑问](#prepare-for-questions-about-multiplatform-development-from-your-team)
* [在适应期为团队提供支持](#support-your-team-during-the-adaptation-period)

## 始于共情 {id="start-with-empathy"}

软件开发是一项团队协作，每一项关键决策都需要全体团队成员的认可。集成任何跨平台技术都会对移动应用的开发流程产生重大影响。因此，在开始将 Kotlin Multiplatform 集成到项目中之前，你需要向团队介绍这项技术，并循序渐进地引导他们认识到这项技术值得采纳。

理解参与项目的每一个人，是成功集成的第一步。你的主管负责在最短时间内交付质量最高的功能。对他们而言，任何新技术都是一种风险。你的同事也持有不同的视角。他们拥有使用“原生”技术栈构建应用的经验。他们知道如何编写 UI 和业务逻辑、处理依赖项、在 IDE 中测试和调试代码，并且已经对所使用的语言驾轻就熟。切换到另一个生态系统往往令人不适，因为这始终意味着走出舒适区。

鉴于上述种种，在倡导迁移到 Kotlin Multiplatform 时，请准备好面对诸多偏见并回答大量问题。在此过程中，切勿忽视团队的实际需求。以下建议或许会对你的宣讲准备有所帮助。

**核心要点：**在改变既有工作流程之前，成功落地 Kotlin Multiplatform 始于理解 Android 开发者、iOS 开发者、技术主管和产品利益相关者的顾虑。

## 解释 Kotlin Multiplatform 的工作原理 {id="explain-how-kotlin-multiplatform-works"}

在这个阶段，你需要证明使用 Kotlin Multiplatform 能够为项目带来价值，并消除团队可能对跨平台移动应用持有的任何偏见与疑虑。

KMP 自 Alpha 版本发布以来已在生产环境中得到广泛应用。得益于此，JetBrains 收集了大量反馈，并在 [Stable（稳定）版本](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)中提供了更加出色的开发体验。

* **能够使用所有 iOS 和 Android 功能** – 每当某项任务无法在共享代码中完成，或者你想要使用特定的原生功能时，都可以使用 [expect/actual](multiplatform-expect-actual.md) 模式无缝编写平台特定代码。
* **无缝性能** – 用 Kotlin 编写的共享代码会针对不同目标编译成不同的输出格式：针对 Android 编译为 Java 字节码，针对 iOS 编译为[原生二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。因此，在各个平台上执行这些代码时不会产生额外的运行时开销，其性能可与[原生应用](native-and-cross-platform.topic)相媲美。
* **与旧版代码兼容** – 无论你的项目有多大，现有代码都不会阻碍你集成 Kotlin Multiplatform。你可以随时开始编写跨平台代码，并将其作为常规依赖项连接到 iOS 和 Android 应用中，或者使用已有代码并进行修改以兼容 iOS。

Kotlin Multiplatform 还可以改善不同平台团队之间的协作。根据 [2024 年第二季度 KMP 调查](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)，55% 的用户表示采用 Kotlin Multiplatform 后团队协作得到了改善，而 65% 的用户表示在性能和质量方面有所提升。

能够解释技术*如何*运作至关重要，因为没有人喜欢看起来依赖“魔法”的说辞。如果有任何不明确的地方，人们可能会做最坏的设想，所以切忌认为某些事情过于显而易见而不做解释。相反，在进入下一阶段之前，请尽量解释所有基本概念。这篇关于[跨平台编程](get-started.topic)的文档可以帮助你系统化自己的知识储备，为宣讲做好准备。

**核心要点：**Kotlin Multiplatform 允许团队逐步采用代码共享，同时保留直接访问平台 API 的能力、原生性能以及现有的 Android 和 iOS 代码库。

## 使用案例研究展示跨平台开发的价值 {id="use-case-studies-to-demonstrate-the-value-of-multiplatform-development"}

理解跨平台技术的工作原理固然必要，但还远远不够。团队需要看到采用它带来的收益，并且你呈现这些收益的方式应当与你们的产品紧密相关。

在这个阶段，你需要解释在你的产品中使用 Kotlin Multiplatform 的主要收益。一种方法是分享其他已经从跨平台移动开发中获益的公司案例。这些团队的成功经验，尤其是那些拥有类似产品目标的团队，可能会成为最终决策的关键因素。

引用已在生产环境中使用 Kotlin Multiplatform 的各家公司案例研究，可以极大地帮助你提出令人信服的论据：

* **Booking.com**。通过在其测试实验库中采用 Kotlin Multiplatform，Booking.com 保持了 Android 和 iOS 之间实验行为的一致性，同时减少了重复实现的工作量。  
  [阅读更多案例研究内容](https://kotlinlang.org/case-studies/#booking)

* **Duolingo**。Kotlin Multiplatform 帮助 Duolingo 加快了开发速度，并在 Android 和 iOS 上保持功能发布的一致性。  
  [阅读更多案例研究内容](https://kotlinlang.org/case-studies/#duolingo)

* **Sony**。Sony 从原先各自独立的原生开发方案转向采用 Kotlin Multiplatform 结合 Compose Multiplatform，以构建共享的配套应用。  
  [阅读更多案例研究内容](https://kotlinlang.org/case-studies/#sony)

* **McDonald's**。通过在 Global Mobile App 中运用 Kotlin Multiplatform，McDonald's 构建了一套可在各平台间共享的代码库，消除了代码库冗余的需求。  
  [阅读更多案例研究内容](https://kotlinlang.org/case-studies/#mcdonalds-umain)

* **Netflix**。在 Kotlin Multiplatform 的帮助下，Netflix 优化了产品可靠性和交付速度，这对于满足其客户需求至关重要。  
  [阅读更多案例研究内容](https://netflixtechblog.com/netflix-android-and-ios-studio-apps-kotlin-multiplatform-d6d4d8d25d23)

* **Forbes**。通过在 iOS 和 Android 之间共享超过 80% 的逻辑，Forbes 现在能够在两个平台上同步推出新功能，同时保留针对特定平台进行定制的灵活性。  
  [阅读更多案例研究内容](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)

* **9GAG**。在尝试了 Flutter 和 React Native 之后，9GAG 逐步采用了 Kotlin Multiplatform，现在这帮助团队更快地交付功能，同时为用户提供一致的体验。  
  [阅读更多案例研究内容](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04)

[![了解 Kotlin Multiplatform 成功案例](kmp-success-stories.svg){width="700"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/case-studies.html)

**核心要点：**来自 Booking.com、Duolingo、Sony 和 9GAG 的生产环境实例，能帮助团队根据现实世界的证据而非仅凭理论上的收益来评估 Kotlin Multiplatform。

## 通过创建示例项目提供有力证明 {id="offer-proof-by-creating-a-sample-project"}

理论固然很好，但付诸实践最终才是最重要的。为了让你的主张更具说服力并展示跨平台移动应用开发的潜力，一种可选做法是投入一些时间[使用 Kotlin Multiplatform 创建一个小成果](https://kotlinlang.org/docs/mpp-get-started.html)，然后将成果带给团队进行讨论。你的原型可以是某种测试项目，你可以从头开始编写，用以演示应用程序所需的功能。
[使用 Ktor 和 SQLDelight 创建跨平台应用 – 教程](multiplatform-ktor-sqldelight.md)能在这个过程中为你提供良好的指导。

你也可以通过在当前项目中进行试验，制作出关联度更高的示例。
你可以选取一个现有的用 Kotlin 实现的功能并将其改造为跨平台，
或者甚至可以在现有项目中创建一个新的多平台模块，
从待办列表底部挑选一个非优先功能，并在共享模块中实现它。
[让 Android 应用程序在 iOS 上运行 – 教程](multiplatform-integrate-in-existing-app.md)基于一个示例项目提供了逐步指导。

## 准备应对团队关于跨平台开发的疑问 {id="prepare-for-questions-about-multiplatform-development-from-your-team"}

无论你的宣讲多么详尽，团队都会提出很多问题。请认真倾听并耐心地逐一解答。你可以预料到大部分问题会来自团队中的 iOS 成员，因为他们是在日常开发中不习惯接触 Kotlin 的开发者。以下列出的常见问题可为你提供帮助：

### 问：我听说基于跨平台技术的应用程序可能会被 App Store 拒绝。冒这个险值得吗？ {id="q-i-heard-applications-based-on-cross-platform-technologies-can-be-rejected-from-the-app-store-is-taking-this-risk-worth-it"}

答：Apple Store 对发布应用程序有严格的准则。其中一项限制是应用不得下载、安装或执行引入或更改应用任何功能或功能性的代码（[App Store 审核指南 2.5.2](https://developer.apple.com/app-store/review/guidelines/#software-requirements)）。这与某些跨平台技术有关，但对 Kotlin Multiplatform 并不适用。共享的 Kotlin 代码通过 [Kotlin/Native](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html) 编译为原生二进制文件，将常规的 iOS 框架打包进你的应用中，并不提供动态执行代码的能力。

### 问：跨平台项目是用 Gradle 构建的，而 Gradle 的学习曲线极其陡峭。这是否意味着我现在需要花费大量时间去尝试配置项目？ {id="gradle-time-spent"}

答：其实完全没有必要。在组织构建 Kotlin 移动应用的工作流程方面有多种方式。首先，可以只由 Android 开发者负责构建，这种情况下 iOS 团队只需要编写代码，或者甚至只需使用生成的工件。在处理需要使用 Gradle 的任务时，你还可以组织一些研讨会或练习结对编程，这可以提升团队的 Gradle 技能。你可以探索各种[组织跨平台项目团队协作的方式](https://kotlinlang.org/docs/multiplatform/multiplatform-project-configuration.html)，并选择最适合团队的一种。

当团队中只有 Android 成员参与共享代码的开发时，iOS 开发者甚至不需要学习 Kotlin。而当你准备好让团队迈向下一阶段——每个人都为共享代码做出贡献时，完成这一过渡也不会花费太多时间。Swift 与 Kotlin 在语法和功能上的相似之处极大地减少了学习阅读和编写共享 Kotlin 代码所需的工作量。[通过 Kotlin Koans 亲自体验](https://play.kotlinlang.org/koans/overview)，这是一系列旨在帮助你熟悉 Kotlin 语法和某些惯用法的练习。

JetBrains 正在开发 [Kotlin Toolchain](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)，这是 Amper 的官方演进版本，也是 Kotlin 项目的统一入口点。它提供了一个单一的 `kotlin` 命令用于创建、构建、运行、测试和发布项目。Kotlin Toolchain 目前处于 Alpha 阶段并在积极开发中，因此 Gradle 仍然是配置生产环境 Kotlin Multiplatform 项目的成熟方案。

### 问：Kotlin Multiplatform 达到生产就绪（production-ready）了吗？ {id="q-is-kotlin-multiplatform-production-ready"}

答：是的。Kotlin Multiplatform 自 2023 年 11 月起已进入 [Stable（稳定）](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)状态，并已在从初创公司到跨国企业的各类组织的生产环境中投入使用。包括 Google、Duolingo、McDonald's、Booking.com、Philips、Sony、Cash App 和 Bolt 在内的众多公司均已收录在 [Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/)中。

团队可以通过共享精选的业务逻辑来[逐步采用 Kotlin Multiplatform](https://blog.jetbrains.com/kotlin/2026/04/helping-decision-makers-say-yes-to-kmp/)，或者更广泛地使用它，包括借助 Compose Multiplatform 实现共享 UI。探索更多[现实世界的 Kotlin 和 Compose Multiplatform 用例](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)。

### 问：iOS 开发者需要学习 Kotlin 才能为 Kotlin Multiplatform 项目做出贡献吗？ {id="q-do-ios-developers-need-to-learn-kotlin-to-contribute-to-a-kotlin-multiplatform-project"}

答：不一定。你的团队可以这样设置项目：由 Android 或 Kotlin 开发者维护共享代码，而 iOS 开发者将生成的共享模块作为标准的 iOS 框架引入使用。如果团队稍后决定让 iOS 开发者直接为共享代码做贡献，他们可以循序渐进地学习 Kotlin。Kotlin 和 Swift 具有许多共通的语言概念和语法模式，这可以让过渡变得更容易。

### 问：在 Kotlin Multiplatform 中，iOS 开发者可以继续使用 SwiftUI 或 UIKit 吗？ {id="q-can-ios-developers-continue-using-swiftui-or-uikit-with-kotlin-multiplatform"}

答：可以。[Kotlin Multiplatform 并不要求团队替换原生 iOS UI 框架](kmp-for-ios.topic#myth-adopting-kotlin-multiplatform-means-no-more-swift)。你可以使用 Kotlin 共享业务与数据逻辑，同时继续完全使用 SwiftUI 或 UIKit 构建 iOS 界面。想要共享 UI 的团队也可以选择使用 Compose Multiplatform。

### 问：iOS 开发者如何调试共享 Kotlin 代码中的问题？ {id="q-how-do-ios-developers-debug-problems-in-shared-kotlin-code"}

答：[Kotlin Multiplatform 工具支持调试 iOS 应用程序所使用的共享 Kotlin 代码](kmp-for-ios.topic)。团队还应决定如何分配共享模块的职责。一些团队让所有移动开发者都为共享代码做贡献，而另一些团队最初将所有权分配给具有 Kotlin 经验的开发者，并逐步扩大贡献者群体。

### 问：采用 Kotlin Multiplatform 意味着合并 Android 和 iOS 团队吗？ {id="q-does-adopting-kotlin-multiplatform-mean-combining-the-android-and-ios-teams"}

答：不一定。Kotlin Multiplatform 支持多种协作模式。平台团队可以在共享选定模块的同时保持独立，开发者也可以逐步走向共同拥有公共代码的模式。合适的模式取决于现有的团队结构以及项目计划共享的代码量。

### 问：用于实现应用业务逻辑的跨平台库不够多，而寻找原生替代方案要容易得多。我为什么要选择 Kotlin Multiplatform？ {id="not-enough-libraries"}

答：Kotlin Multiplatform 生态系统正在蓬勃发展，并受到全球众多 Kotlin 开发者的共同维护。只需看看这些年来 KMP 库的数量增长有多快即可。

![历年来 Kotlin Multiplatform 库的数量](kmp-libraries-over-years.png){width=700}

你还可以浏览 [Kotlin Multiplatform 库](https://klibs.io/)，寻找支持你的目标平台并符合你用例的库。

现在也是 iOS 开发者加入 Kotlin Multiplatform 开源社区的大好时机，因为社区对 iOS 经验有着切实的诉求，而且有大量机会可以通过针对 iOS 的贡献来获得认可。

团队对跨平台移动开发探索得越深，提出的问题就会越有趣、越复杂。如果你不知道答案也不必担心——Kotlin Multiplatform 在 Kotlin Slack 中拥有一个庞大且互助的社区，并设有一个专门的 [#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform) 频道，许多已经使用它的开发者都可以在那里为你提供帮助。如果你能[与我们分享](mailto:kotlin.multiplatform.feedback@kotlinlang.org)团队中最常被问到的问题，我们将不胜感激。这些信息将帮助我们了解文档中需要涵盖哪些主题。

**核心要点：**及早解决有关 iOS 开发、Gradle、工具链、库以及生产就绪性的顾虑，可以消除采用 Kotlin Multiplatform 的常见障碍。

## 在适应期为团队提供支持 {id="support-your-team-during-the-adaptation-period"}

决定使用 Kotlin Multiplatform 后，团队在试用该技术时会经历一段适应期。你的使命尚未结束！通过为团队成员提供持续的支持，你将缩短团队深入掌握该技术并取得初步成果所需的时间。

以下是在该阶段为团队提供支持的一些建议：

* 将上一阶段收到的问题整理在“Kotlin Multiplatform：常见问题解答”Wiki 页面上，并与团队分享。
* 创建一个 _#kotlin-multiplatform-support_ Slack 频道，并成为其中最活跃的用户。
* 组织一次准备了爆米花和披萨的非正式团建活动，一起观看有关 Kotlin Multiplatform 的教学或启发性视频。以下是几个不错的视频精选：
   * [KMP 入门：利用共享逻辑和原生 UI 构建 iOS 与 Android 应用](https://www.youtube.com/live/zE2LIAUisRI?si=V1cn1Pr-0Sjmjzeu) 
   * [使用 Compose Multiplatform 构建适用于 iOS、Android 和桌面的应用](https://www.youtube.com/live/IGuVIRZzVTk?si=WFI3GelN7UDjfP97) 
   * [使用 Kotlin Multiplatform 进行 iOS 开发：提示和技巧](https://www.youtube.com/watch?v=eFzy1BRtHps) 
   * [Kevin Galligan 讲解面向团队的 Kotlin Multiplatform](https://www.youtube.com/watch?v=-tJvCOfJesk)

现实情况是，你可能无法在一两天甚至一周之内改变大家的想法和态度。但保持耐心并关注同事的需求无疑会带来成效。

JetBrains 团队期待听到[关于你使用 Kotlin Multiplatform 的经验故事](mailto:kotlin.multiplatform.feedback@kotlinlang.org)。

_感谢 [Touchlab 团队](https://touchlab.co)协助撰写本文。_

## 后续步骤 {id="next-steps"}

一旦团队准备好评估 Kotlin Multiplatform，请选择最契合你项目的路径。

### 尝试 Kotlin Toolchain {id="try-kotlin-toolchain"}

按照 [Kotlin Toolchain 入门指南](kotlin-toolchain.md)配置、构建并运行你的首个 Kotlin Multiplatform 项目。

### 体验 Kotlin Multiplatform {id="try-kotlin-multiplatform"}

参阅 [Kotlin Multiplatform 入门](get-started.topic)，了解创建并运行你的首个跨平台应用程序的方法。

### 将 Kotlin Multiplatform 添加到现有项目 {id="add-kotlin-multiplatform-to-an-existing-project"}

循序渐进地开始，将合适的功能或部分业务逻辑迁移到共享代码中。按照[迁移与集成指南](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)了解如何在不重写现有应用程序的情况下引入 Kotlin Multiplatform。

### 同时共享逻辑和 UI {id="share-both-logic-and-ui"}

如果团队希望共享用户界面代码以及应用程序逻辑，请探索 [Compose Multiplatform](https://kotlinlang.org/docs/multiplatform/compose-multiplatform.html)。

### 评估 Kotlin Multiplatform 是否适合你的团队 {id="evaluate-whether-kotlin-multiplatform-is-right-for-your-team"}

如果团队仍在考虑是否采用，请浏览以下资源：

* [什么是 Kotlin Multiplatform？](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)
* [采用 Kotlin Multiplatform 为项目赋能的十大理由](https://kotlinlang.org/docs/multiplatform/multiplatform-reasons-to-try.html)
* [生产环境中的 Kotlin 与 Compose Multiplatform：真实用例](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)
* [Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/)

## 常见问题 {id="frequently-asked-questions"}

### 问：我该如何向开发团队引入 Kotlin Multiplatform？ {id="q-how-do-i-introduce-kotlin-multiplatform-to-my-development-team"}

**答：**首先确定 Kotlin Multiplatform 可以为你的项目解决哪些问题。解释代码共享的运作机制，提供类似公司的范例，并在提议更广泛地采纳之前通过一个小型概念验证验证该方法。

### 问：团队应如何开始采用 Kotlin Multiplatform？ {id="q-how-should-a-team-start-adopting-kotlin-multiplatform"}

**答：**从现有项目中较小且明确的部分开始，例如网络请求、数据处理、验证逻辑或其他跨平台共享的业务逻辑。Kotlin Multiplatform 支持渐进式采用，因此团队无需从一开始就重写应用程序或共享全部代码。

### 问：哪些公司在生产环境中使用了 Kotlin Multiplatform？ {id="q-which-companies-use-kotlin-multiplatform-in-production"}

**答：**使用 Kotlin Multiplatform 的公司包括 Google、Duolingo、McDonald's、Booking.com、Sony、Philips、Cash App、Bolt、9GAG 以及众多跨越不同行业和项目架构的其他公司。在 [Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/?type=multiplatform)页面上探索更多示例。

### 问：团队决定尝试 Kotlin Multiplatform 后，我该从哪里开始？ {id="q-where-should-i-start-after-my-team-decides-to-try-kotlin-multiplatform"}

**答：**从 [Kotlin Multiplatform 快速入门指南](quickstart.md)开始，或者构建一个小型概念验证应用。对于现有 Android 项目，请遵循[迁移教程](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)，逐步将合适的逻辑迁移到共享模块中。