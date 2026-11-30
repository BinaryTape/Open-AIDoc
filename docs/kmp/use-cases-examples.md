[//]: # (title: 生产环境中的 Kotlin 与 Compose Multiplatform：真实应用案例)

<web-summary>了解 Kotlin Multiplatform 与 Compose Multiplatform 如何在实际项目中应用于生产环境。探索包含示例的实用用例。</web-summary>

> 随着全球众多大型和小型企业纷纷采用 Kotlin Multiplatform (KMP) 与 Compose Multiplatform，该技术已成为构建和扩展现代跨平台应用程序值得信赖的解决方案。
> 
{style="note"}

## 谁在使用 Kotlin Multiplatform？ {id="who-uses-kotlin-multiplatform"}

Cash App、麦当劳 (McDonald's)、多邻国 (Duolingo)、Booking.com、飞利浦 (Philips) 以及索尼 (Sony) 等公司都在生产环境中使用 Kotlin Multiplatform。团队利用它来共享业务逻辑、构建跨平台 SDK，或同时共享逻辑与 UI，并可根据自身需求灵活选择代码共享的程度。浏览 [Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/)，了解企业如何在实际项目中应用该技术。
从集成到现有应用、共享应用逻辑，到构建全新的跨平台应用程序，[Kotlin Multiplatform](https://www.jetbrains.com/kotlin-multiplatform/) 已经成为许多公司的首选技术。这些团队充分利用 KMP 带来的优势，以更快的速度推出产品并降低开发成本。

越来越多的企业也开始采用 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)——这是一款基于 Kotlin Multiplatform 和 Google Jetpack Compose 构建的声明式 UI 框架。随着 [iOS 稳定版的发布](https://blog.jetbrains.com/kotlin/2025/05/compose-multiplatform-1-8-0-released-compose-multiplatform-for-ios-is-stable-and-production-ready/)，Compose Multiplatform 补齐了最后一块拼图，使 KMP 成为跨平台移动开发的完整解决方案。

随着采用率的不断增长，本文将探讨 Kotlin Multiplatform 在不同行业和团队结构中的生产环境应用实践。

## 按企业与团队类型划分的 Kotlin Multiplatform 用例 {id="kotlin-multiplatform-use-cases-by-the-type-of-business-and-team"}

以下是不同团队运用 Kotlin Multiplatform 满足各种项目需求的几种方式：

### 启动全新绿地项目的初创公司 {id="startups-starting-a-new-greenfield-project"}

为什么初创公司在开展下一个绿地项目时应该考虑 Kotlin Multiplatform？

初创公司通常在有限的资源和紧迫的工期下运作。为了实现开发效率和成本效益的最大化，通过共享代码库面向多个目标平台能让他们受益匪浅——尤其是在产品早期阶段或 MVP（最小可行产品）中，产品上市时间至关重要。

对于希望同时共享逻辑和 UI 的企业，Kotlin Multiplatform 结合 Compose Multiplatform 提供了理想的解决方案。你可以从共享 UI 着手，实现快速原型设计。你甚至可以将原生 UI 与共享 UI 混合搭配使用。这使得 KMP 配合 Compose Multiplatform 成为绿地项目的理想选择，帮助初创公司兼顾速度、灵活性与高品质的原生体验。

**案例研究：**

* [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M) 将其 Android 应用程序的逻辑和 UI 迁移到了 Kotlin Multiplatform 与 Compose Multiplatform。通过高效复用 Android 代码库，该公司得以在短时间内发布其 iOS 应用程序。
* [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u) 开发了一款习惯追踪与效率应用。其 iOS 应用采用 Compose Multiplatform 构建，与 Android 端共享了 96% 的代码。

> 如果你正在 [Kotlin Multiplatform 和 Flutter](https://www.jetbrains.com/help/kotlin-multiplatform-dev/kotlin-multiplatform-flutter.html) 之间做出选择，切勿错过我们对这两种技术的全面对比概述。
> 
{style="tip"}

### 中小型企业 {id="small-and-medium-sized-businesses"}

Kotlin Multiplatform 如何帮助小型移动团队维护成熟产品？

中小型企业通常团队规模精简，同时需要维护功能丰富且成熟的产品。Kotlin Multiplatform 允许他们在保留用户所期望的原生视觉和操作体验的同时，共享核心业务逻辑。借助现有的代码库，这些团队可以在不牺牲用户体验的情况下加速开发。

KMP 还支持灵活的渐进式引入方式来逐步融入跨平台功能。这对于迭代现有应用或推出新功能的团队尤为有效，有助于缩短开发时间、降低间接开销，并在需要的地方保留针对特定平台的定制。

**案例研究：**

* [Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog/?_gl=1*xdrptd*_gcl_au*ODIxNDk5NDA4LjE3MjEwNDg0OTY.*_ga*MTY1Nzk3NDc4MC4xNzA1NDc1NDcw*_ga_9J976DJZ68*MTcyNzg1MTIzNS4yMzcuMS4xNzI3ODUxNDM0LjU2LjAuMA..) 的应用程序为移动设备带来如同置身工作室般的瑜伽体验，该团队在其应用中采用了“最大化共享 Kotlin”的策略。该公司在客户端和服务器之间共享各种帮助程序，并通过 Kotlin Multiplatform 共享绝大部分客户端代码。该团队通过仅在视图层保留平台原生实现，显著提升了应用的开发速度。
* [Doist](https://www.youtube.com/watch?v=z-o9MqN86eE) 在其屡获殊荣的待办事项清单应用 Todoist 中运用了 Kotlin Multiplatform。团队在 Android 和 iOS 之间共享关键逻辑，以确保行为一致并简化开发流程。他们从内部库入手，循序渐进地引入了 KMP。

### 需要跨设备保持应用行为一致的大型企业 {id="enterprises-that-need-consistent-behavior-across-devices-for-their-applications"}

大型企业能否在不重写现有大型应用的前提下采用 Kotlin Multiplatform？

大型应用程序通常拥有庞大的代码库，新功能不断加入，并且具有必须在所有平台上以相同方式运行的复杂业务逻辑。Kotlin Multiplatform 支持渐进式集成，允许团队分步推进采用。而且由于开发者可以复用已有的 Kotlin 技能，使用 KMP 还避免了引入全新技术栈的成本。

**案例研究：** [Duolingo](https://youtu.be/RJtiFt5pbfs)、[Booking.com](https://medium.com/booking-com-development/kotlin-multiplatform-in-production-two-real-world-use-cases-from-booking-com-46ffe13a773d)、[Sony](https://kotlinlang.org/case-studies/#sony)、[Bilibili](https://kotlinlang.org/case-studies/#bilibili)、[Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)、[McDonald's](https://medium.com/mcdonalds-technical-blog/mobile-multiplatform-development-at-mcdonalds-3b72c8d44ebc)、[Google Docs](https://www.youtube.com/watch?v=5lkZj4v4-ks)、[Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8)、[VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)、[Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app) 以及[百度 Wonder](https://kotlinlang.org/lp/multiplatform/case-studies/baidu)。

> “在支付功能上成功完成初步测试后，我们将 Kotlin Multiplatform 推广到了整个麦当劳应用程序。”
>
> — **Varsha Singh**，Umain 麦当劳应用项目经理  
> [阅读麦当劳的故事](https://kotlinlang.org/case-studies/#mcdonalds-umain)

> “对于 Duolingo 来说，一个令人振奋的趋势是：我们在内部使用 Kotlin Multiplatform 越多，就越发觉自己在产品交付速度上变得更快。”
>
> — **John Rodriguez**，Duolingo 客户端平台团队  
> [观看 Duolingo 的完整故事](https://youtu.be/RJtiFt5pbfs)

[![从 KMP 成功故事中汲取经验](kmp-success-stories.svg){width="700"}{style="block"}](https://kotlinlang.org/case-studies/?type=multiplatform)

### 外包开发公司与咨询机构 {id="agencies"}

面对多样化的客户，外包开发公司与咨询机构必须兼顾广泛的平台要求和业务目标。在紧张的项目周期与有限的工程团队资源下，Kotlin Multiplatform 带来的代码复用能力对于管理多个项目的团队尤为珍贵。通过采用 KMP，外包公司能够加快交付节奏，并在各个平台上维持高度一致的应用行为。

**案例研究：**

* [Touchlab](https://touchlab.co/) 专注于基于 Kotlin Multiplatform 的跨平台开发和咨询业务。Touchlab 还开发了改善 iOS 开发体验的工具，例如用于增强从 Kotlin 发布的 Swift API 的 [SKIE](https://github.com/touchlab/SKIE)，以及 [Kotlin plugin for Xcode](https://github.com/touchlab/xcode-kotlin)。
* [IceRock](https://icerockdev.com/) 是一家利用 Kotlin Multiplatform 为客户开发应用的外包公司。其应用作品涵盖各种业务需求，并辅以大量开源 Kotlin Multiplatform 库，助力优化 Kotlin Multiplatform 开发流程。
* [Mirego](https://kotlinlang.org/lp/multiplatform/case-studies/mirego/) 是一家端到端数字产品团队，他们使用 Kotlin Multiplatform 在 Web、iOS、tvOS、Android 和 Amazon Fire TV 上运行相同的业务逻辑。KMP 使其能够精简开发流程，同时充分发挥各个平台的优势。

### 拓展新市场的企业 {id="companies-expanding-to-new-markets"}

一些企业希望通过在先前尚未覆盖的平台上推出应用来打入新市场，例如从纯 iOS 拓展至支持 Android，反之亦然。

KMP 可帮助你利用现有的 iOS 代码和开发实践，同时在 Android 上保持原生性能和 UI 灵活性。如果你希望维持针对特定平台的用户体验，并充分利用现有的知识储备与代码积累，KMP 堪称理想的长期解决方案。

**案例研究：** [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M) 借助 Kotlin Multiplatform 与 Compose Multiplatform 迁移了其 Android 应用的逻辑和 UI。通过复用大量的现有 Android 代码库，该公司得以快速打入 iOS 市场。

### 开发软件开发工具包 (SDK) 的团队 {id="teams-developing-software-development-kits-sdk"}

Kotlin Multiplatform 能否用于同时为 Android 和 iOS 构建 SDK？

共享的 Kotlin 代码可以编译为特定平台的二进制文件（Android 端为 JVM，iOS 端为原生代码），并能无缝集成到任何项目中。它提供了极佳的灵活性，让你能够不受限制地调用平台特有 API，同时还支持在原生 UI 和跨平台 UI 之间自由抉择。这些特性使 Kotlin Multiplatform 成为开发移动端 SDK 的绝佳选择。从使用者的角度来看，你的 Kotlin Multiplatform SDK 与任何常规的平台特有依赖项毫无二致，同时却能坐享代码共享带来的巨大收益。

**案例研究：** [飞利浦 (Philips)](https://www.youtube.com/watch?v=hZPL8QqiLi8) 在其 HealthSuite Digital Platform 移动 SDK 中采用了 Kotlin Multiplatform，加速了新功能的开发，并改善了 Android 和 iOS 开发者之间的协作。

> “我们将所有业务逻辑整合到了共享代码中，这意味着我们现在可以实现‘一次开发，多处部署’。”
>
> — **Jeroen Brosens**，飞利浦软件架构师  
> [了解飞利浦的故事](https://www.youtube.com/watch?v=hZPL8QqiLi8)
## 按行业划分的 Kotlin Multiplatform 用例 {id="kotlin-multiplatform-use-cases-by-industry"}

Kotlin Multiplatform 在众多行业的生产环境中得到广泛应用，足见其通用性。从金融科技到教育，KMP 与 Compose Multiplatform 已被采纳应用于众多类型的应用程序中。以下是几个具体的行业示例：

### 金融科技 {id="financial-technology"}

为什么 Kotlin Multiplatform 对金融科技类应用大有助益？

金融科技应用程序通常包含复杂的业务逻辑、安全的业务工作流和严苛的合规要求，所有这些都必须在不同平台上始终如一地实现。Kotlin Multiplatform 有助于将这一核心逻辑统一在单个代码库中，从而降低平台特有差异带来的风险。它能确保 iOS 与 Android 之间更快速地实现功能对齐，这对于钱包和支付等应用来说尤为关键。

**案例研究：** [Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app)、[Block 旗下的 Bitkey](https://engineering.block.xyz/blog/how-bitkey-uses-cross-platform-development) 以及 [Worldline](https://blog.worldline.tech/2022/01/26/kotlin_multiplatform.html)。

> “我们非常认同 Kotlin Multiplatform 所倡导的‘共享业务逻辑，保留原生 UI’理念。”
>
> — **Alec Strong**，Cash App 移动开发者  
> [阅读 Cash App 案例研究](https://kotlinlang.org/case-studies/cash-app/)
### 媒体与出版 {id="media-and-publishing"}

媒体与内容驱动型应用高度依赖快速的功能迭代、一致的用户体验，以及针对各个平台定制 UI 的灵活性。Kotlin Multiplatform 允许团队共享内容推送流 (Content Feeds) 和探索板块的核心逻辑，同时保持对原生 UI 的完全掌控。这加快了开发速度，消除了高昂的重复劳动成本，并确保了各平台之间的功能对等。

**案例研究：** [Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)、[9GAG](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04)、[快手](https://medium.com/@xiang.j9501/case-studies-kuaiying-kotlin-multiplatform-mobile-268e325f8610)

### 项目管理与效率工具 {id="project-management-and-productivity"}

从共享日历到实时协作，效率类应用需要功能丰富且必须在所有平台上完全一致地运行的功能特性。Kotlin Multiplatform 帮助团队将这种复杂性收拢在单一共享代码库中，确保在每一台设备上都能拥有统一的功能与行为表现。这种灵活性意味着团队可以更快地交付更新，并在各平台间维持统一的用户体验。

**案例研究：** [Wrike](https://www.youtube.com/watch?v=jhBmom8z3Qg)、[VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)

### 交通出行与客运物流 {id="transportation-and-mobility"}

网约车、外卖配送和客运物流平台通过在司机端、乘客端和商家端应用中共享通用功能，从 Kotlin Multiplatform 中获益良多。诸如实时跟踪、路线优化或应用内聊天等服务的核心逻辑只需编写一次，即可同时在 Android 和 iOS 上使用，从而保证所有用户获得一致的体验。

**案例研究：** [Bolt](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)、[Feres](https://kotlinlang.org/case-studies/#case-study-feres)

### 教育科技 {id="educational-technology"}
教育类应用程序如何在跨平台时保持学习行为的一致性？

教育类应用必须在移动端和 Web 端提供无缝且一致的学习体验，尤其是在面向庞大、分布广泛的用户群体时。通过利用 Kotlin Multiplatform 集中管理学习算法、测验以及其他业务逻辑，教育类应用可在每台设备上提供整齐划一的学习体验。这种代码共享能够显著提升性能与一致性——例如，Quizlet 将其共享代码从 JavaScript 迁移至 Kotlin 后，其 Android 和 iOS 应用均获得了显著的速度提升。

**案例研究：** [Duolingo](https://youtu.be/RJtiFt5pbfs?si=mFpiN9SNs8m-jpFL)、[Quizlet](https://quizlet.com/blog/shared-code-kotlin-multiplatform)、[Chalk](https://kotlinlang.org/lp/multiplatform/case-studies/chalk/?_gl=1*1wxmdrv*_gcl_au*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*FPAU*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*_ga*MTM4NjAyOTM0NS4xNzM2ODUwMzA5*_ga_9J976DJZ68*czE3NTEwMjI5ODAkbzYwJGcxJHQxNzUxMDIzMTU2JGo1OCRsMCRoMA..)、[Memrise](https://engineering.memrise.com/kotlin-multiplatform-memrise-3764b5a4a0db)、[Physics Wallah](https://kotlinlang.org/case-studies/#case-study-physics-wallah)

### 电子商务 {id="e-commerce"}

打造跨平台的购物体验，意味着需要在共享业务逻辑与支付、相机调用和地图等原生功能之间取得平衡。Kotlin Multiplatform 与 Compose Multiplatform 赋能团队在跨平台共享业务逻辑和 UI 的同时，仍可在需要时调用特定于平台的组件。这种混合模式不仅保证了更快速的开发节奏和一致的用户体验，也赋予了集成关键原生功能的充足灵活性。

**案例研究：** [Balary Market](https://kotlinlang.org/case-studies/#case-study-balary)、[Markaz](https://kotlinlang.org/case-studies/#case-study-markaz)

### 社交网络与社区 {id="social-networking-and-community"}

在社交平台上，及时的功能交付和一致的交互体验对于保持跨设备社区的活跃度与连通性至关重要。核心交互逻辑可能涵盖即时通讯、推送通知或日程安排。例如，让用户能够发现本地群组、活动和聚会的 Meetup，正是凭借 KMP 实现了各平台新功能的同步发布。

**案例研究：** [Meetup](https://youtu.be/GtJBS7B3eyM?si=lNX3KMhSTCICFPxv)

### 运动健康 {id="health-and-wellness"}

无论是指导瑜伽训练还是跨设备同步健康数据，健康类应用都十分依赖出色的响应能力和可靠的跨平台表现。这些应用通常需要共享核心功能（如锻炼逻辑和数据处理），同时维持完全原生的 UI 以及特定平台的集成（如传感器、通知或健康 API）。

**案例研究：** [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u)、[Fast&amp;Fit](https://kotlinlang.org/case-studies/#case-study-fast-and-fit)、[Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8)、[Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog)

### 邮政服务 {id="postal-services"}

尽管这并不算常见的用例，但 Kotlin Multiplatform 甚至已被一家拥有 377 年历史的国家邮政机构所采用。挪威的 Posten Bring 使用 KMP 统一了数十个前端和后端系统中的复杂业务逻辑，帮助他们理顺工作流程，并将推出新服务所需的时间从数月大幅缩短至数天。

**案例研究：** [Posten Bring](https://2024.javazone.no/program/a1d9aeac-ffc3-4b1d-ba08-a0568f415a02)

这些案例凸显了 Kotlin Multiplatform 几乎可以应用于任何行业或任何类型的应用中。无论你是在构建金融科技应用、出行解决方案、教育平台还是其他领域的产品，Kotlin Multiplatform 都能提供充足的灵活性，让你根据项目的实际需要决定共享多少代码，同时完全不失原生体验。你还可以查阅内容详尽的 [KMP 案例研究列表](https://kotlinlang.org/case-studies/?type=multiplatform)，了解更多在生产环境中使用该技术的公司。

## 常见问题 {id="frequently-asked-questions"}

### Kotlin Multiplatform 在生产环境中用于做什么？ {id="what-is-kotlin-multiplatform-used-for-in-production"}

Kotlin Multiplatform 用于在 Android、iOS、桌面和 Web 平台之间共享业务逻辑、UI 以及核心功能。金融科技、教育、媒体和电子商务等各行各业的公司都依靠它来降低开发成本并加速功能交付。

### Kotlin Multiplatform 适合初创公司吗？ {id="is-kotlin-multiplatform-suitable-for-startups"}

适合。Kotlin Multiplatform 允许初创公司基于单一共享代码库面向多个目标平台开发，这对于抢占上市先机至关重要的 MVP 阶段尤为宝贵。将 Kotlin Multiplatform 与 Compose Multiplatform 结合使用，还能实现 UI 共享以进行更快速的原型构建。

### 大型企业能否以渐进方式采用 Kotlin Multiplatform？ {id="can-large-enterprises-adopt-kotlin-multiplatform-incrementally"}

可以。Kotlin Multiplatform 支持平滑的渐进式集成。团队可以先从共享单一层级（例如业务逻辑、网络请求或数据层）入手，同时保留现有的原生代码和 UI。随后，他们可以随着时间的推移逐步增加共享代码的比例，而无需重写整个应用程序。

像 Duolingo、Booking.com 和 Sony 这样的公司，都已成功将 Kotlin Multiplatform 集成到了大型、复杂的应用程序中。

### Kotlin Multiplatform 可以用于构建 SDK 吗？ {id="can-kotlin-multiplatform-be-used-to-build-sdks"}

可以。共享的 Kotlin 代码可以编译为特定平台的二进制文件，并作为各个平台上的原生依赖项进行集成。例如，飞利浦 (Philips) 就使用 Kotlin Multiplatform 来开发其 HealthSuite Digital Platform 移动 SDK。

### Kotlin Multiplatform 是否要求在所有平台之间共享全部代码？ {id="does-kotlin-multiplatform-require-sharing-all-code-across-platforms"}

不需要。Kotlin Multiplatform 允许团队自主决定共享代码的比例——从核心业务逻辑到整个 UI 均可自由把控。团队还可以根据项目要求自由组合共享 UI 与原生 UI。

### 什么是 Compose Multiplatform，它与 Kotlin Multiplatform 有何关系？ {id="what-is-compose-multiplatform-and-how-does-it-relate-to-kotlin-multiplatform"}

Compose Multiplatform 是一个声明式 UI 框架，它由 Kotlin Multiplatform 提供支持，并基于 Google 的 Jetpack Compose 构建。它使团队能够在 Android、iOS、桌面和 Web 平台之间共享 UI 代码。其 iOS 支持已于 2025 年达到稳定 (Stable) 状态，这使 Kotlin Multiplatform 结合 Compose Multiplatform 成为了跨平台移动开发的完整解决方案。

### 外包开发公司能否在多个客户项目中复用 Kotlin Multiplatform？ {id="can-agencies-use-kotlin-multiplatform-across-multiple-client-projects"}

可以。外包公司在应对紧迫的交付工期时，能够在不同项目之间复用 Kotlin Multiplatform 代码。Touchlab、IceRock 和 Mirego 等专注于 Kotlin Multiplatform 开发的公司，都在其形形色色的客户合作项目中深度运用了这项技术。