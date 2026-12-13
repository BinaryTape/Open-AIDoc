<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="programming-languages-cross-platform"
       title="用于开发跨平台应用程序的热门编程语言">
    <title>
        用于开发跨平台应用程序的热门编程语言
    </title>
    <web-summary>探索选择跨平台开发语言的关键考量、热门技术对比以及实际案例研究。
    </web-summary>
    <tldr>
        <p>根据团队的技术栈、目标平台、UI 需求和性能要求选择合适的语言和框架：</p>
        <p><b>Kotlin：</b>适合 Kotlin 生态系统中的团队，希望跨平台共享应用程序逻辑，并通过 Compose Multiplatform 跨平台共享 UI。</p>
        <p><b>JavaScript：</b>适合以 Web 优先、使用 React Native 或 Ionic 扩展至移动开发的团队。</p>
        <p><b>Dart：</b>适合使用 Flutter 构建完全共享且渲染一致的 UI 的团队。</p>
        <p><b>C#：</b>适合使用 .NET MAUI 构建企业级桌面和移动应用程序的 Microsoft 及 .NET 团队。</p>
        <p><b>C++：</b>适合对性能要求严苛的应用程序、嵌入式系统以及具有复杂渲染需求的桌面软件。</p>
    </tldr>
    <p>如今你可能已经开始注意到，<a href="cross-platform-mobile-development.topic">跨平台开发</a>这一术语出现的频率越来越高。事实上，跨平台编程在软件开发领域正变得日益流行。它在移动应用领域尤其普遍，但其应用绝不仅限于这些类型的应用程序。随着企业力求在多种设备和操作系统上触达更广泛的受众，开发者们正转向能够消除平台壁垒的通用语言和框架。</p>
    <p>如果你想知道哪种编程语言最适合帮助你开启跨平台开发之旅，这篇综述文章将为你指明方向，提供深刻见解和真实的用例参考。</p>
    <chapter title="了解跨平台开发" id="understanding-cross-platform-development">
        <p>跨平台应用程序开发是指使用单一代码库创建可在多个平台上运行的软件的开发方法，这些平台包括 iOS、Android、Windows、macOS 以及 Web 浏览器等。近年来，很大程度上得益于对移动应用不断增长的需求，这种方法备受青睐。移动端工程师可以在 iOS 与 Android 之间共享部分或全部源代码，而无需为每个平台开发独立的应用程序。</p>
        <p>我们提供了一份专门的指南，你可以在其中详细了解<a href="native-and-cross-platform.topic">原生开发与跨平台开发的优势与局限</a>，以及如何在这两种方法之间做出选择。跨平台开发的主要优势包括：</p>
        <list type="decimal">
            <li>
                <p>
                    <control>高性价比。</control>
                    为每个平台单独构建应用程序在时间和资源方面都可能耗资不菲。借助跨平台开发，开发者可以实现代码一次编写、多处部署，从而降低开发成本。
                </p>
            </li>
            <li>
                <p>
                    <control>更快的开发速度。</control>
                    开发者只需编写和维护单一代码库，因此这种方法有助于加快开发进程。
                </p>
            </li>
            <li>
                <p>
                    <control>高效灵活的代码共享。</control>
                    现代跨平台技术使开发者能够在多个平台之间重用代码，同时保留原生编程的优势。
                </p>
            </li>
            <li>
                <p>
                    <control>跨平台一致的用户体验。</control>
                    跨平台开发可确保关键行为（例如计算或工作流）在需要时于不同平台上提供相同的结果。这有助于保持一致性，无论用户使用何种设备或操作系统，都能获得相同的体验。
                </p>
            </li>
        </list>
        <p>在本文中，我们将讨论一些用于跨平台开发的最热门编程语言。</p>
    </chapter>
    <chapter title="热门跨平台编程语言、框架和技术"
             id="popular-cross-platform-programming-languages-frameworks-and-technologies">
        <p>本文重点介绍适合跨平台开发的成熟编程语言。虽然有许多针对不同用途而设计的语言，但本节简要概述了一些最热门的跨平台开发编程语言，以及相关统计数据和支持它们的技术框架。</p>
        <p>
            <control>概览与流行度</control>
        </p>
        <table style="header-row">
            <tr>
                <td>语言</td>
                <td>首次发布</td>
                <td>流行度（<a href="https://survey.stackoverflow.co/2025/technology/">Stack
                    Overflow，2025</a>）</td>
                <td>流行度（<a href="https://devecosystem-2025.jetbrains.com/">DevEco
                    报告 2025</a>）</td>
            </tr>
            <tr>
                <td>JavaScript</td>
                <td>1995</td>
                <td>#1 (66%)</td>
                <td>#1 (61%)</td>
            </tr>
            <tr>
                <td>Dart</td>
                <td>2011</td>
                <td>#19 (5.9%)</td>
                <td>#16 (8%)</td>
            </tr>
            <tr>
                <td>Kotlin</td>
                <td>2011</td>
                <td>#15 (10.08%)</td>
                <td>#12 (18%)</td>
            </tr>
            <tr>
                <td>C#</td>
                <td>2000</td>
                <td>#8 (27.8%)</td>
                <td>#9 (21%)</td>
            </tr>
            <tr>
                <td>C++</td>
                <td>1985</td>
                <td>#9 (23.5%)</td>
                <td>#8 (25%)</td>
            </tr>
        </table>
        <p>
            <control>生态系统与技术</control>
        </p>
        <table style="header-row">
            <tr>
                <td>语言</td>
                <td>生态系统/工具链</td>
                <td>技术/框架</td>
            </tr>
            <tr>
                <td>JavaScript</td>
                <td>生态系统丰富，拥有众多库和活跃的社区</td>
                <td>React Native、Ionic</td>
            </tr>
            <tr>
                <td>Dart</td>
                <td>生态系统不断发展，由 Google 提供支持</td>
                <td>Flutter</td>
            </tr>
            <tr>
                <td>Kotlin</td>
                <td>生态系统持续扩大，拥有来自 JetBrains 的大力支持</td>
                <td>Kotlin Multiplatform</td>
            </tr>
            <tr>
                <td>C#</td>
                <td>拥有 Microsoft 的强大支持，生态系统庞大</td>
                <td>.NET MAUI</td>
            </tr>
            <tr>
                <td>C++</td>
                <td>生态系统成熟，第三方库相对较少</td>
                <td>Qt</td>
            </tr>
        </table>
        <p>
            <control>JavaScript</control>
        </p>
        <p>JavaScript 是一种应用广泛的编程语言，使开发者能够为网页添加复杂的功能。随着 React Native 和 Ionic 等框架的推出，它已成为跨平台应用程序开发的热门选择。根据 JetBrains 最新的<a href="https://devecosystem-2025.jetbrains.com/">开发者生态系统调查</a>，61% 的开发者使用 JavaScript，这使其成为最受欢迎的编程语言。</p>
        <p>
            <control>Dart</control>
        </p>
        <p>Dart 是 Google 于 2011 年推出的一种面向对象的基于类的编程语言。Dart 构成了 Flutter 的基石，后者是由 Google 创建的开源框架，用于从单一代码库构建多平台应用程序。Dart 提供了驱动 Flutter 应用程序的语言和运行时环境。</p>
        <p>
            <control>Kotlin</control>
        </p>
        <p>Kotlin 是由 JetBrains 开发的一门现代、成熟的多平台编程语言。根据 <a
                href="https://github.blog/news-insights/octoverse/octoverse-2024/#the-most-popular-programming-languages">Octoverse
            报告</a>，它是 2024 年增长速度位列第五的语言。它简洁、安全，能与 Java 及其他语言互操作，并且是 Google 官方推荐的 Android 应用程序开发首选语言。</p>
        <p><a href="https://www.jetbrains.com/kotlin-multiplatform/">Kotlin Multiplatform (KMP)</a> 是 JetBrains 推出的一项技术，允许你针对各种平台创建应用程序，并在这些平台间重用 Kotlin 代码，同时保留原生编程的优势。此外，JetBrains 还提供了 Compose Multiplatform，这是一个基于 KMP 和 Jetpack Compose 的声明式框架，用于在多个平台间共享 UI。2024 年 5 月，Google 宣布正式<a
                href="https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html">支持 Kotlin Multiplatform</a>，用于在 Android 和 iOS 之间共享业务逻辑。</p>
        <p><a href="https://www.jetbrains.com/kotlin-multiplatform/"><img src="discover-kmp.svg"
                                                                          alt="探索 Kotlin Multiplatform"
                                                                          width="500" style="block"/></a></p>
        <p>
            <control>C#</control>
        </p>
        <p>C# 是由 Microsoft 开发的一门跨平台通用编程语言。C# 是 .NET Framework 中最流行的语言。.NET MAUI 是一个框架，用于从单一 C# 代码库为 Android、iOS、Mac 和 Windows 构建原生的跨平台桌面和移动应用程序。</p>
        <p>
            <control>C++</control>
        </p>
        <p>C++ 是一门通用编程语言，于 1985 年作为 C 语言的扩展首次发布。Qt 是一个跨平台软件开发框架，包含一套模块化的 C++ 类库，并为应用程序开发提供了一系列 API。</p>
    </chapter>
    <chapter title="选择跨平台编程语言的关键考量"
             id="key-factors-in-selecting-a-cross-platform-programming-language">
        <p>面对当今可用的众多语言、技术和工具，做出正确选择可能会让人无所适从，尤其是对于刚迈入跨平台开发领域的开发者来说更是如此。各种跨平台技术各有利弊，但归根结底，一切都取决于你对拟构建软件的目标和需求。</p>
        <p>为项目选择语言或框架时，应牢记几个重要因素。这包括应用程序的类型、其性能和 UX（用户体验）要求、相关的工具链以及下面详述的各种其他事项。</p>
        <p>
            <control>1. 应用程序的类型</control>
        </p>
        <p>不同的编程语言和框架在不同平台（例如 Windows、macOS、Linux、iOS、Android 和 Web 浏览器）上受支持的程度各不相同。某些语言天生更适合特定的平台和项目。</p>
        <p>
            <control>2. 性能与 UX 要求</control>
        </p>
        <p>特定类型的应用程序具有特定的性能和用户体验 (UX) 要求，这可以通过不同的标准来衡量，例如运行速度、响应能力、内存使用情况以及 CPU 和 GPU 占用率。请考虑未来应用程序需要实现的功能，以及你在上述指标上的期望参数。</p>
        <tip>
            <p>例如，图形密集型游戏应用可能会受益于能够有效利用 GPU 的语言。与此同时，企业级商业应用可能会优先考虑数据库集成的便捷性和网络通信。</p>
        </tip>
        <p>
            <control>3. 现有的技术栈与学习曲线</control>
        </p>
        <p>开发团队在为下一个项目选择技术时，应充分考虑以往的经验。引入新语言或新工具需要时间进行培训，有时可能会延误项目。学习曲线越陡峭，团队达到熟练所需的时间就越长。</p>
        <tip>
            <p>例如，如果你的团队由高水平的 JavaScript 开发者组成，且缺乏采用新技术的资源，那么选择像 React Native 这样使用 JavaScript 的框架可能会更有利。</p>
        </tip>
        <p>
            <control>4. 现有用例</control>
        </p>
        <p>另一个需要考虑的重要因素是该技术的实际应用情况。查看成功采用特定跨平台语言或框架的企业案例研究，可以为了解这些技术在生产环境中的表现提供宝贵见解。这有助于你评估某项技术是否适合你的项目目标。浏览企业利用 Kotlin Multiplatform 跨多个平台开发生产就绪型应用程序的<a
                href="https://kotlinlang.org/case-studies/?type=multiplatform">案例研究</a>。</p>
        <p>例如，<a href="https://kotlinlang.org/case-studies/#mcdonalds-umain">麦当劳应用背后的 Umain 团队</a>转向了更加统一的移动开发方案，在 iOS 和 Android 之间使用共享的 Kotlin 代码库。<a
                href="https://blog.jetbrains.com/kotlin/2021/01/philips-case-study-building-connectivity-platform-with-kotlin-multiplatform/">飞利浦采用 KMP</a> 为互联设备开发跨平台 SDK，在 Android 和 iOS 上实现了一致的功能；而像 <a href="https://kotlinlang.org/case-studies/#9gag">9GAG 这样的媒体平台则利用它在应用程序之间共享核心内容和数据逻辑</a>，确保了功能对齐和更快的迭代速度。</p>
        <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg"
                                                                                  alt="探索真实的 Kotlin Multiplatform 用例"
                                                                                  width="500" style="block"/></a></p>
        <p>
            <control>5. 语言生态系统</control>
        </p>
        <p>语言生态系统的成熟度也起着重要作用。请注意支持多平台开发的工具和库的可用性与质量。例如，JavaScript 拥有海量的库，支持前端框架（React、Angular、Vue.js）、后端开发（Express、NestJS）以及广泛的其他功能。</p>
        <p>同样，Flutter 拥有大量且快速增长的库，也称为软件包 (package) 或插件。尽管 Kotlin Multiplatform 目前的库较少，但其生态系统正在迅猛扩展，并且该语言正得到全球众多 Kotlin 开发者的持续完善。你可以在 <a href="https://klibs.io/">klibs.io</a> 上已有数千个库中搜索特定的多平台库。
        </p>
        <p>
            <control>6. 流行度与社区支持</control>
        </p>
        <p>编程语言及其相关技术的流行度和社区支持值得重点考察。这不仅仅取决于用户和库的数量。还要关注该语言的社区活跃度和支持度，包括其用户和贡献者。可以寻找相关的博客、播客、论坛和其他资源。</p>
        <p>
            <control>7. 许可证与供应商生命周期</control>
        </p>
        <p>开发者通常倾向于选择拥有庞大社区或知名机构支持的开源、供应商中立的语言和框架。开源生态系统（如 Kotlin、JavaScript 或 Dart）可以降低被供应商锁定的风险，并允许团队根据需要自主维护或扩展工具。</p>
        <p>同时，供应商支持依然至关重要——由 Google、JetBrains 或 Meta 支持的框架往往发展更快，更新也更频繁。在这些方面取得平衡十分关键。一个强大的项目通常结合了透明的治理机制、积极的社区贡献以及维护者的长期承诺，这能向团队确保其技术选型在未来多年内依然切实可行。</p>
    </chapter>
    <chapter title="按语言和技术的快速选型建议"
             id="how-to-choose-a-cross-platform-technology">
        <p>
            上一节阐述了选择跨平台编程语言时需要考量的主要因素。下表将这些标准应用于常见的项目需求，并将每种语言与其提供跨平台功能的技术或框架相对应。
        </p>
        <p>
            这些建议基于团队技术专长、目标平台、UI 策略、性能需求、采用灵活性以及生态系统成熟度。有关框架本身的更详细分析，请参阅<a href="cross-platform-frameworks.topic">跨平台框架对比</a>。
        </p>
        <table style="header-row">
            <tr>
                <td>如果你希望...</td>
                <td>推荐语言与技术</td>
                <td>理由</td>
            </tr>
            <tr>
                <td>共享业务逻辑，同时保留原生 Android 和 iOS UI</td>
                <td>Kotlin 与 Kotlin Multiplatform</td>
                <td>
                    共享应用程序逻辑，同时在 iOS 上保留 SwiftUI 或 UIKit，在 Android 上保留原生 UI。
                </td>
            </tr>
            <tr>
                <td>使用 Kotlin 共享应用程序逻辑和 UI</td>
                <td>Kotlin Multiplatform 与 Compose Multiplatform</td>
                <td>
                    在共享的 Kotlin 代码库中构建和维护应用程序逻辑与 Compose UI。
                </td>
            </tr>
            <tr>
                <td>复用现有的 React 技术栈进行移动开发</td>
                <td>JavaScript 或 TypeScript 与 React Native</td>
                <td>
                    运用 React 和 JavaScript 经验，同时共享应用程序逻辑和 UI 组件。
                </td>
            </tr>
            <tr>
                <td>使用 Web 技术构建混合应用程序</td>
                <td>JavaScript 或 TypeScript 与 Ionic</td>
                <td>
                    复用 HTML、CSS 和 JavaScript 构建通过 WebView 渲染的应用程序。
                </td>
            </tr>
            <tr>
                <td>在各平台间构建完全共享的自定义 UI</td>
                <td>Dart 与 Flutter</td>
                <td>
                    使用 Flutter 的微件和渲染系统，在各平台间提供一致的界面。
                </td>
            </tr>
            <tr>
                <td>在 Microsoft 生态系统中构建企业级桌面和移动应用</td>
                <td>C# 与 .NET MAUI</td>
                <td>
                    在受支持的平台上复用现有的 .NET 技能、库和工具链。
                </td>
            </tr>
            <tr>
                <td>构建对性能要求严苛、嵌入式或复杂的桌面软件</td>
                <td>C++ 与 Qt</td>
                <td>
                    将底层性能控制与成熟的跨平台应用程序框架相结合。
                </td>
            </tr>
        </table>
    </chapter>
    <chapter title="跨平台开发的未来展望" id="the-future-of-cross-platform-development">
        <p>随着跨平台开发的不断推进，一些新兴趋势正在影响其未来，推动它超越单纯的代码共享，迈向更加智能、更具弹性的解决方案。</p>
        <p>
            <control>WebAssembly 与服务端驱动的 UI</control>
        </p>
        <p>一个重要的趋势是 WebAssembly (Wasm) 的兴起，它允许高性能代码（用 Rust 或 C++ 等语言编写）与 JavaScript 一起在浏览器中运行。这使得真正可移植的应用程序能够跨平台提供接近原生的性能，而无需过度依赖特定于平台的代码。与此同时，服务端驱动的 UI 越来越受欢迎，允许开发者从后端定制应用界面，从而减少频繁发布客户端更新的需求，并增强跨设备的一致性。</p>
        <p>
            <control>AI 辅助代码生成</control>
        </p>
        <p>另一个重要趋势是 AI 辅助代码生成。基于大型语言模型的工具通过生成模板代码、推荐跨平台抽象、甚至协助语言间的代码转换来加速开发。这降低了准入门槛并加快了交付速度，特别是对于跨不同平台工作的团队而言。</p>
        <p>
            <control>Rust 和 Go 在跨平台系统中的崛起</control>
        </p>
        <p>Rust 和 Go 等语言在跨平台后端服务和对性能要求严苛的组件中变得越来越流行。尤其是 Rust，因其内存安全性和对 WebAssembly 的兼容性而备受赞誉；而 Go 的简洁性和并发模型使其非常适合大型跨平台应用程序。</p>
        <p>
            <control>低代码与无代码的加速普及</control>
        </p>
        <p>许多企业现在正使用低代码和无代码平台快速构建原型，甚至在极少工程人员介入的情况下交付跨平台应用程序。虽然它们无法替代大型程序的全面开发，但能显著缩短简单用例的上市时间。</p>
        <p>总体而言，跨平台开发的未来正朝着高性能、自动化和通用性相结合的方向发展。随着这些技术的进步，开发者将能够跨平台打造更丰富、更快速、更一致的体验，同时减少处理平台特定复杂性所花费的时间。</p>
        <p><a href="https://www.jetbrains.com/kotlin-multiplatform/"><img src="see-kmp-in-action.svg"
                                                                          alt="查看 Kotlin Multiplatform 实际应用"
                                                                          width="500" style="block"/></a></p>
        </chapter>
        <chapter title="常见问题解答" id="frequently-asked-questions">
        <p>
            <control>问：最流行的跨平台编程语言有哪些？</control>
        </p>
        <p>答：Kotlin、JavaScript、Python、Java、C#、C++ 和 Dart 均属于最热门的跨平台开发语言之列。它们的吸引力源于强大的生态系统、成熟的工具以及广泛的社区支持，使其成为开发 Web、移动和桌面应用的可靠选择。</p>
        <p>
            <control>问：Python 适合跨平台开发吗？</control>
        </p>
        <p>适合，Python 具有很强的通用性，非常适合跨平台桌面应用程序和脚本编写。Kivy 等框架允许开发者使用单一代码库创建在多平台上运行的应用。然而，在原生移动应用开发中它的使用率较低，在这一领域 Kotlin、Swift 和 Dart 等语言更为普遍。</p>
        <p>
            <control>问：我该如何在 Kotlin、Flutter (Dart) 和 React Native (JavaScript) 之间做出选择？</control>
        </p>
        <p>最适合你的选择取决于几个关键因素：</p>
        <list>
            <li><p>团队专长 – 善用你现有人员熟练掌握的技术，以缩短上手时间。</p></li>
            <li><p>UI 处理方案 – Flutter 提供了高度可定制的 UI，而 React Native 依赖原生组件。相比之下，Kotlin Multiplatform 提供了更大的灵活性。开发者可以选择仅共享业务逻辑，同时保持每个平台的 UI 完全原生；也可以使用 Compose Multiplatform 同时共享逻辑和 UI。</p></li>
            <li><p>性能要求 – Kotlin（用于原生 Android）性能表现最佳，而 Kotlin Multiplatform 能够在不影响性能的前提下实现跨平台开发。Flutter 凭借其渲染引擎提供高性能，而 React Native 的性能可能因桥接机制和应用的复杂度而有所差异。</p></li>
            <li><p>社区与生态系统 – React Native 拥有最庞大的生态系统，而 Kotlin Multiplatform 和 Flutter 也在迅速扩展。</p></li>
            <li><p>长期支持 – JavaScript 拥有最庞大的生态系统，而 Kotlin Multiplatform 和 Flutter 则分别在 JetBrains 和 Google 的大力支持下快速演进。</p></li>
        </list>
        <p>
            <control>问：是否可以使用单一语言在多个平台之间重用代码？</control>
        </p>
        <p>答：可以。例如，Kotlin Multiplatform 允许在 Android、iOS、桌面、Web 和服务器之间共享代码，同时保留原生开发的优势。借助 Compose Multiplatform，你还可以跨多个平台共享 UI 代码，实现最大程度的代码复用。部分依赖特定平台的功能（例如硬件访问、系统 API 或底层操作系统集成）可能仍需要原生实现或自定义的 expect/actual 模块。</p>
        </chapter>
</topic>