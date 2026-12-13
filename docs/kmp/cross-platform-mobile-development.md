<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="cross-platform-mobile-development"
       title="什么是跨平台移动开发？"
       help-id="cross-platform-mobile-development">
    <web-summary>探索跨平台移动开发，包括其定义、框架对比（Kotlin Multiplatform、Flutter、React Native）以及实际案例研究。</web-summary>
    <tldr>
        <p>借助跨平台移动开发，你可以从单个代码库为 iOS 和 Android 构建应用程序。</p>
        <p>团队只需编写一次共享逻辑，即可加快开发进度，并在两个平台上同时发布功能。</p>
        <p>性能取决于框架本身以及共享 UI 的程度。现代工具能够直接访问原生平台功能，但使用这些功能可能仍需要额外的工作。</p>
    </tldr>
    <p>如今，许多公司都面临着为多个平台（尤其是同时针对 Android 和 iOS）构建移动应用的挑战。正因如此，跨平台移动开发解决方案已成为最受欢迎的软件开发趋势之一。</p>
    <p>根据最新的<a href="https://42matters.com/stats">应用市场数据</a>，Google Play 商店拥有超过 230 万款应用，Apple App Store 提供约 220 万款应用，Android 和 iOS 继续主导着<a href="https://gs.statcounter.com/os-market-share/mobile/worldwide">全球移动应用的分发与使用</a>。</p>
    <p>如何才能开发出一款能够同时触达 Android 和 iOS 用户的移动应用？在本文中，你将了解到为什么越来越多的移动工程师选择采用跨平台（或多平台）移动开发方法。</p>
    <chapter title="跨平台移动开发：定义与解决方案" id="cross-platform-mobile-development-definition-and-solutions">
        <p>跨平台移动开发（也称为多平台移动开发）是一种允许团队使用单个共享代码库为多个平台构建应用程序的方法。工程师无需开发和维护两个完全独立的针对特定平台的原生应用，而是可以编写可跨平台重用的通用代码。</p>
        <p>现代<a href="cross-platform-frameworks.topic">跨平台框架</a>允许开发者一次性编写大部分应用逻辑并在 Android 和 iOS 之间共享，从而显著减少重复工作并加快交付速度。例如，<a href="kmp-overview.md">Kotlin Multiplatform</a> 允许工程师在各平台间重用所有业务逻辑，配合 Compose Multiplatform 甚至还能跨平台共享 UI 代码。</p>
        <p><a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg" alt="了解 Kotlin Multiplatform" width="600"/></a></p>
        <p>这种高水平的代码共享有助于确保各平台间一致的用户体验，减少重复的开发工作，并降低长期维护成本。与此同时，现代框架在需要时仍允许开发者保留对原生 API 和平台特有功能的访问能力。</p>
        <p>通过将代码重用与原生集成相结合，跨平台开发为希望高效触达 Android 和 iOS 用户的企业提供了一种平衡的解决方案。</p>
        <chapter title="核心定义" id="key-definitions">
            <deflist>
                <def title="渐进式 Web 应用 (PWA)">
                    <a href="https://web.dev/explore/progressive-web-apps">渐进式 Web 应用 (PWA)</a>
                    是一种可以像移动应用一样安装和使用的 Web 应用程序，但它是通过浏览器而不是应用商店进行访问的。PWA 无法以原生方式访问所有设备功能。
                </def>
                <def title="混合应用 (Hybrid app)">
                    一种将 HTML、CSS 和 JavaScript 嵌入原生外壳中，从而将原生技术与 Web 技术相结合的应用程序。
                </def>
                <def title="Kotlin Multiplatform (KMP)">
                    一种跨平台技术，能够在 Android、iOS、桌面端、Web 和服务器之间共享代码，同时保留原生开发的优势。
                </def>
                <def title="Compose Multiplatform">
                    一种构建在 Kotlin Multiplatform 之上的声明式 UI 框架，除了业务逻辑之外，还支持跨平台共享 UI 代码。单独的 Kotlin Multiplatform 并不能共享 UI——这需要借助 Compose Multiplatform 来实现。
                </def>
            </deflist>
        </chapter>
        <chapter title="构建移动应用有哪些不同途径？" id="different-approaches-to-mobile-app-development">
            <p>在过去的十年中，跨平台解决方案取得了显著的发展。早期的混合工具（如 Apache Cordova 和 Ionic）实现了基于 Web 的代码在跨平台间的共享，但通常性能有限且用户体验较差。现代编译型框架（如 Kotlin Multiplatform 和 Flutter）不仅具备广泛的代码重用能力，还能提供接近原生的性能，并能更深入地访问原生平台功能。</p>
            <p>为 Android 和 iOS 同时创建应用程序主要有以下几种途径：</p>
              <list type="none">
                  <li><a href="#1-separate-native-apps-for-each-operating-system">针对各操作系统构建独立的原生应用</a></li>
                  <li><a href="#2-progressive-web-apps-pwas">渐进式 Web 应用 (PWA)</a></li>
                  <li><a href="#3-cross-platform-apps">跨平台应用</a></li>
                  <li><a href="#4-hybrid-apps">混合应用</a></li>
              </list>
            <chapter title="1. 针对各操作系统构建独立的原生应用" id="1-separate-native-apps-for-each-operating-system">
                <p>在创建原生应用时，开发者需要针对特定的操作系统构建应用程序，并依赖专为单一平台设计的工具和编程语言：Android 使用 Kotlin 或 Java，iOS 使用 Swift 或 Objective-C。</p>
                <p>这些工具和语言可让你充分利用对应操作系统的功能与特性，打造出响应迅速且界面直观的应用程序。但如果你想同时覆盖 Android 和 iOS 受众，就必须开发两套独立的应用程序，这需要耗费大量的时间和精力。</p>
            </chapter>
            <chapter title="2. 渐进式 Web 应用 (PWA)" id="2-progressive-web-apps-pwas">
                <p>渐进式 Web 应用将移动应用的功能与 Web 开发中使用的解决方案相结合。简单来说，它们是网站和移动应用程序的混合体。开发者使用诸如 JavaScript、HTML、CSS 和 WebAssembly 等 Web 技术来构建 PWA。</p>
                <p>Web 应用程序无需单独打包或分发，直接在线发布即可。用户可以在计算机、智能手机和平板电脑上通过浏览器访问它们，无需通过 Google Play 或 App Store 进行安装。</p>
                <p>其缺点在于用户在使用应用时无法利用其设备的全部功能（例如通讯录、日历、电话和其他资源），从而导致受限的用户体验。就应用性能而言，原生应用仍处于领先地位。</p>
            </chapter>
            <chapter title="3. 跨平台应用" id="3-cross-platform-apps">
                <p>如前所述，多平台应用旨在以相同的方式运行在不同的移动平台上。跨平台框架允许你为了开发此类应用而编写可共享和可重用的代码。</p>
                <p>这种方法具有多项优势，例如在时间和成本方面都具有很高的效率。我们将在后面的章节中更详细地探讨跨平台移动开发的优缺点。</p>
            </chapter>
            <chapter title="4. 混合应用" id="4-hybrid-apps">
                <p>在浏览网站和论坛时，你可能会注意到有些人将<emphasis>跨平台移动开发</emphasis>和<emphasis>混合移动开发</emphasis>这两个术语混用。然而，这种用法并不完全准确。</p>
                <p>对于跨平台应用，移动工程师只需编写一次代码，便可在不同平台上重用。而混合应用开发则是一种结合了原生与 Web 技术的方法，它需要将使用 Web 开发语言（如 HTML、CSS 或 JavaScript）编写的代码嵌入到原生应用中。你可以借助 Ionic Capacitor 和 Apache Cordova 等框架来实现这一点，并使用额外的插件来访问平台的原生功能。</p>
                <p>跨平台开发与混合开发的唯一相似之处在于代码的可共享性。在性能方面，混合应用程序无法与原生应用相提并论。此外，由于混合应用采用单一代码库部署，某些针对特定操作系统的特性在其他系统上可能无法良好运行。</p>
            </chapter>
        </chapter>
        <chapter title="原生还是跨平台：该如何选择？" id="native-or-cross-platform-app-development-a-longstanding-debate">
            <p>在技术社区中，<a href="native-and-cross-platform.topic">关于原生开发与跨平台开发的争论</a>仍未平息。这两种技术都在不断演进，且各有其优势和局限性。</p>
            <p>一些专家仍然更倾向于原生移动开发而非多平台解决方案，他们认为原生应用更强大的性能和更出色的用户体验是最关键的优势。</p>
            <p>然而，许多现代企业需要更快地在 Android 和 iOS 两个平台上交付功能。这正是 Kotlin Multiplatform 等跨平台开发技术的用武之地。像 Duolingo 这样的公司已经<a href="https://youtu.be/RJtiFt5pbfs?si=jNBydHcHPw-IIEVZ">看到了成效</a>。正如其客户端平台团队的 John Rodriguez 所言：</p>
            <note>
                <p>对于 Duolingo 来说，一个令人兴奋的趋势是，我们在内部使用 Kotlin Multiplatform 越多，就越发现我们在交付速度上变得更快。事实证明，当你掌握了一项技术后，就会变得非常熟练。[…] 现在我们对其有了更多的信心，并且正在不断积累这方面的知识。</p>
            </note>
            <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg" alt="了解 Kotlin Multiplatform 案例研究" width="600"/></a></p>
        </chapter>
    </chapter>
    <chapter title="跨平台移动开发适合你吗？" id="is-cross-platform-mobile-development-right-for-you">
        <p>选择跨平台开发通常不仅出于技术原因，还出于其商业优势。通过跨平台共享代码，团队可以减少重复的开发工作、加速功能交付并简化长期维护。</p>
        <chapter title="跨平台移动开发的优势" id="benefits-of-cross-platform-mobile-development">
            <p>企业选择这种方案而非其他方案的原因有很多：</p>
              <list type="none">
                  <li><a href="#1-reusable-code">代码可重用</a></li>
                  <li><a href="#2-time-savings">节省时间</a></li>
                  <li><a href="#3-effective-resource-management">高效的资源管理</a></li>
                  <li><a href="#4-attractive-opportunities-for-developers">对开发者更具吸引力的机会</a></li>
                  <li><a href="#5-opportunity-to-reach-wider-audiences">触达更广泛受众的机会</a></li>
                  <li><a href="#6-quicker-time-to-market-and-customization">更快的上市时间与定制化能力</a></li>
              </list>
            <chapter title="1. 代码可重用" id="1-reusable-code">
                <p>采用跨平台编程，移动工程师无需为每个操作系统编写全新的代码。使用单一代码库可以让开发者减少处理重复任务所花费的时间，例如 API 调用、数据存储、数据序列化以及数据分析埋点实现。</p>
                <p>借助 Kotlin Multiplatform 等技术，你只需实现一次应用的数据层、业务层和表现层即可。或者，你也可以逐步采用 KMP：挑选一段变动频繁且容易不同步的逻辑（如筛选或排序），将其改造为跨平台代码，然后作为共享模块连接到项目中。</p>
                <p>在 JetBrains，我们会定期开展 Kotlin Multiplatform 调查，向社区成员了解他们在不同平台之间共享了哪些部分的代码。</p>
                <img src="survey-results-q1-q2-22.png" alt="Kotlin Multiplatform 用户可在各平台间共享的代码部分" width="700"/>
            </chapter>
            <chapter title="2. 节省时间" id="2-time-savings">
                <p>由于应用程序的大部分逻辑都可以跨平台共享，开发者可以大幅减少重复功能的编写。这降低了开发工作量，并使团队能够更快地向两个平台交付新功能。</p>
            </chapter>
            <chapter title="3. 高效的资源管理" id="3-effective-resource-management">
                <p>拥有单一代码库有助于团队更高效地管理资源。团队无需分别为 Android 和 iOS 维护各自的代码库和开发工作流，而是可以在共享组件上开展协作，专注于构建产品功能，避免重复劳动。</p>
            </chapter>
            <chapter title="4. 对开发者更具吸引力的机会" id="4-attractive-opportunities-for-developers">
                <p>许多移动工程师将现代跨平台技术视为产品技术栈中极具吸引力的要素。在工作中处理重复且常规的任务（例如 JSON 解析）时，开发者可能会感到枯燥乏味。然而，新技术和新任务能够重新激发他们的兴奋感、动力和工作热情。这样一来，拥有现代化的技术栈实际上可以让你更容易地组建移动开发团队，并使团队成员更长久地保持专注与热情。</p>
            </chapter>
            <chapter title="5. 触达更广泛受众的机会" id="5-opportunity-to-reach-wider-audiences">
                <p>你无需在不同平台之间做取舍。由于你的应用兼容多个操作系统，你可以同时满足 Android 和 iOS 用户的需求，从而最大化你的覆盖面。</p>
            </chapter>
            <chapter title="6. 更快的上市时间与定制化能力" id="6-quicker-time-to-market-and-customization">
                <p>由于无需为不同平台构建不同的应用，你可以更快地开发并发布产品。此外，如果你的应用程序需要进行定制或改造，程序员将更容易对代码库的特定部分进行小幅度更改。这也将使你能够更快地响应用户反馈。</p>
            </chapter>
        </chapter>
        <chapter title="跨平台开发方式面临的挑战" id="challenges-of-a-cross-platform-development-approach">
            <p>所有的解决方案都有其局限性。技术社区中有人认为跨平台编程仍然受制于性能瓶颈。此外，项目负责人可能会担心过于关注开发流程优化会对应用的用户体验产生负面影响。</p>
            <p>然而，随着底层技术的不断改进，跨平台解决方案正变得越来越稳定、适应性更强且更具灵活性。</p>
            <p>另一个常被提及的担忧是，多平台开发无法无缝支持各平台的原生特性。但在 Kotlin Multiplatform 中，你可以使用 Kotlin 的 <a href="multiplatform-expect-actual.md">expect 与 actual 声明</a>，让你的多平台应用能够访问平台特有的 API。借助 expect 和 actual 声明，你可以在通用代码中定义“期望 (expect)”在多个平台上调用同一个函数，并提供“实际 (actual)”实现，得益于 Kotlin 与 Java 以及 Objective-C/Swift 的互操作性，这些实现可以与任何平台特有的库进行交互。</p>
            <p>随着现代多平台框架的持续演进，它们越来越能让移动工程师打造出接近原生的体验。如果应用程序编写得当，用户根本察觉不到差异。不过，你的产品质量将在很大程度上取决于你所选择的跨平台应用开发工具。</p>
        </chapter>
    </chapter>
    <chapter title="跨平台框架对比" id="cross-platform-framework-comparison">
        <p>目前有多个框架允许开发者使用共享代码库来构建跨平台移动应用程序。虽然它们的目标都是减少 Android 和 iOS 开发之间的重复工作，但它们在编程语言、渲染方式、性能特性以及生态系统成熟度方面各不相同。</p>
        <p>下表对比了当今一些应用最广泛的跨平台框架。</p>
        <table style="both">
            <tr>
                <td width="160"></td>
                <td width="50"><b>语言</b></td>
                <td width="230"><b>跨平台代码共享</b></td>
                <td width="140"><b>社区成熟度</b></td>
                <td width="130"><b>应用示例</b></td>
            </tr>
            <tr>
                <td><b>Kotlin Multiplatform</b></td>
                <td>Kotlin</td>
                <td>
                    灵活跨平台共享业务逻辑
                    和 UI，
                    同时在需要时保留原生平台代码。
                </td>
                <td>发展迅速</td>
                <td>
                    Duolingo、McDonald's、
                    Forbes、Philips、
                    H&amp;M、Bolt
                </td>
            </tr>
            <tr>
                <td><b>Flutter</b></td>
                <td>Dart</td>
                <td>
                    在单个 Dart 代码库中
                    共享绝大部分应用逻辑
                    和 UI。
                </td>
                <td>规模大且成熟</td>
                <td>
                    eBay Motors、Alibaba、
                    Google Pay、
                    ByteDance 各应用
                </td>
            </tr>
            <tr>
                <td><b>React Native</b></td>
                <td>
                    JavaScript、
                    TypeScript
                </td>
                <td>
                    跨平台共享业务逻辑和 UI 组件，
                    涵盖从单个功能
                    到完整应用的各个层面。
                </td>
                <td>规模大且成熟</td>
                <td>
                    Microsoft Office、Teams、
                    Xbox Game Pass；
                    Facebook、Instagram
                </td>
            </tr>
            <tr>
                <td><b>.NET MAUI</b></td>
                <td>C#、XAML</td>
                <td>
                    在单个 C# 代码库中
                    跨平台共享业务逻辑
                    和 UI。
                </td>
                <td>根基深厚</td>
                <td>
                    NBC Sports Next、
                    Escola Agil、
                    Azure App
                </td>
            </tr>
            <tr>
                <td><b>Ionic</b></td>
                <td>JavaScript</td>
                <td>
                    通过单个基于 Web 的代码库
                    共享大部分应用逻辑和 UI，
                    通过插件访问原生功能。
                </td>
                <td>成熟</td>
                <td>
                    T-Mobile、
                    BBC（儿童应用）、
                    EA Games
                </td>
            </tr>
            <tr>
                <td><b>NativeScript</b></td>
                <td>
                    JavaScript、
                    TypeScript
                </td>
                <td>
                    在单个 JavaScript
                    或 TypeScript 代码库中
                    跨平台共享大部分应用逻辑和 UI。
                </td>
                <td>根基深厚</td>
                <td>
                    Daily Nanny、
                    Groov、Breethe
                </td>
            </tr>
        </table>
        <p>你还可以查看关于<a href="cross-platform-frameworks.topic">最受欢迎的跨平台技术</a>的更详细概述。</p>
        <p><b>Kotlin Multiplatform</b></p>
        <p>Kotlin Multiplatform 使团队能够使用 Kotlin 跨平台共享应用逻辑。配合 Compose Multiplatform，开发者可以共享高达 100% 的应用代码（包括 UI），同时在需要时仍能与原生 API 集成。这种方法使团队能够从单一代码库构建面向 Android、iOS、桌面端和 Web 的应用程序，同时保持原生能力。</p>
        <p><a href="get-started.topic"><img src="get-started-with-kmp.svg" alt="开始使用 Kotlin Multiplatform" width="600"/></a></p>
        <p><b>Flutter</b></p>
        <p>Flutter 是由 Google 创建的跨平台框架，使用 Dart 编程语言及其自有的渲染引擎。由于它掌控了 UI 渲染层，Flutter 能够在不同平台上提供一致的视觉效果和强劲的性能。详细探索 <a href="kotlin-multiplatform-flutter.md">Kotlin Multiplatform 与 Flutter</a>，深入了解它们的功能，并为你的跨平台项目确定合适的选择。</p>
        <p><b>React Native</b></p>
        <p>React Native 允许开发者使用 JavaScript 和 React 库构建移动应用。它通过 JavaScript 运行时执行逻辑，同时渲染原生 UI 组件，这使得它在具有 Web 开发经验的团队中广受欢迎。查看 <a href="kotlin-multiplatform-react-native.topic">Kotlin Multiplatform 与 React Native</a> 概述，这或许有助于为你和你的团队选择合适的方案。</p>
        <p><b>.NET MAUI</b></p>
        <p>.NET MAUI 是微软推出的跨平台框架，用于使用 C# 和 .NET 生态系统构建原生移动和桌面应用程序。它支持开发者从单一代码库以 Android、iOS、macOS 和 Windows 为目标平台，并能与 Visual Studio 等工具紧密集成。</p>
        <p><b>Ionic</b></p>
        <p>Ionic 是一款使用 HTML、CSS 和 JavaScript 等 Web 技术的混合移动框架。应用程序在 WebView 中运行，并通过插件或原生桥接器访问设备功能，这使得 Ionic 成为具有丰富 Web 开发背景团队的良好选择。</p>
        <p><b>NativeScript</b></p>
        <p>NativeScript 是一个开源框架，用于使用 JavaScript 或 TypeScript 构建原生移动应用。它渲染真实的原生 UI 组件并提供对平台 API 的直接访问，允许开发者以原生性能和用户体验创建跨平台应用。</p>
    </chapter>
    <chapter title="Kotlin Multiplatform 实际案例" id="real-world-kotlin-multiplatform-examples">
        <p>Duolingo、McDonald's、Netflix、9GAG、VMware、Cash App、Philips 以及许多其他大型公司正在<a href="use-cases-examples.md">越来越多地采用 Kotlin Multiplatform</a>，以便在保持原生性能和平台特有用户体验的同时享受这些高效优势。其中一些公司选择通过共享现有 Kotlin 代码中特定且关键的部分来提高应用稳定性；另一些公司则力求在不牺牲应用质量的前提下最大化代码重用率，在移动端、桌面端、Web 端和电视端之间共享所有应用逻辑，同时在每个平台上保留原生 UI。从这些已经采纳该技术的公司案例中，这种方案的优势显而易见。</p>
        <p><b>Duolingo</b></p>
        <p>Duolingo 使用 Kotlin Multiplatform 来协助加速其各移动平台的开发。该公司每周向分布在 176 个国家的超过 4000 万日活跃用户推送 Android 和 iOS 双端更新，其团队表示，Kotlin Multiplatform 正在越来越有效地帮助他们跨平台快速交付功能。<a href="https://youtu.be/RJtiFt5pbfs?si=b8mndETdH-tplZQA">观看完整视频</a>。</p>
        <p><b>McDonald’s</b></p>
        <p>负责 McDonald’s 应用程序的 Umain 团队最初在其支付功能中引入了 Kotlin Multiplatform，随后将其推广到了整个移动应用中。在引入共享的 Kotlin 代码后，该团队表示应用的崩溃次数减少，各平台的性能均有所提升。这一转变还帮助团队从相互独立的 Android 和 iOS 团队过渡到了一个更加统一的移动开发团队。<a href="https://youtu.be/uCkYZ-PvCmw?si=eLG2rmq5Hw3yvt0i">观看完整视频</a>。</p>
        <p><b>Forbes</b></p>
        <p>通过在 iOS 和 Android 之间共享超过 80% 的逻辑，Forbes 现在能够在这两个平台上同步推出新功能，同时还保留了根据具体平台定制功能的灵活性。这使团队能够更快地进行创新并响应市场需求。<a href="https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/">阅读完整报道</a>。</p>
        <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg" alt="了解 Kotlin Multiplatform 案例研究" width="600"/></a></p>
        <p>你还可以深入了解<a href="multiplatform-reasons-to-try.md">开发者应考虑在现有或新项目中使用 Kotlin Multiplatform 的原因</a>以及它为何持续受到青睐。</p>
    </chapter>
    <chapter title="常见问题" id="frequently-asked-questions">
        <p><b>问：什么是跨平台移动开发？</b></p>
        <p>答：跨平台移动开发（也称为跨平台应用开发）是一种允许你使用单一代码库构建运行在多个操作系统（如 iOS 和 Android）上的应用程序的方法。通过跨平台共享代码，开发者可以降低成本并加快产品上市速度。</p>
        <p><b>问：如何选择跨平台框架？</b></p>
        <p>答：选择跨平台框架时应基于你团队的技能储备、项目需求以及长期的产品目标。例如，对于注重性能、可维护性以及原生外观和体验的团队而言，Kotlin Multiplatform 极具吸引力，特别是在使用 Compose Multiplatform 共享 UI 代码时。对于精通 JavaScript 和 React 的团队，React Native 通常是首选，尤其是在进行快速原型设计时。.NET MAUI 则是针对在 .NET 生态系统中工作的开发者的强力之选。</p>
        <p><b>问：Kotlin Multiplatform 与 Compose Multiplatform 有什么区别？</b></p>
        <p>答：<a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform</a> 是核心技术，允许你在多个平台（包括 Android、iOS、桌面端、Web 和服务器）之间共享代码。它专注于代码重用，除非你另有需求，否则不会替换原生 UI。<a href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a> 是构建在 Kotlin Multiplatform 之上的可选 UI 框架。它允许你使用类似于 Android 上的 Jetpack Compose 的现代化声明式方法跨平台共享用户界面。你可以利用它从单一代码库为 Android、iOS、桌面端和 Web 构建美观且响应灵敏的 UI。</p>
        <p><b>问：最流行的移动开发框架是什么？</b></p>
        <p>答：流行的跨平台移动应用开发框架包括 Kotlin Multiplatform、Flutter、React Native、.NET MAUI 等。你可以查看<a href="cross-platform-frameworks.topic">最受欢迎的跨平台技术概述</a>，找到最符合你需求的技术。</p>
        <p>如果你的团队在采用新的多平台技术方面需要指导，我们建议参阅我们的指南：<a href="multiplatform-introduce-your-team.md"><i>《如何向你的团队引入多平台开发》</i></a>。</p>
        <p><a href="get-started.topic"><img src="get-started-with-kmp.svg" alt="开始使用 Kotlin Multiplatform" width="600"/></a></p>
    </chapter>
    <chapter title="结语" id="conclusion">
        <p>随着跨平台开发解决方案的不断演进，其局限性与所带来的优势相比已逐渐退居次要地位。市场上提供了各种各样的技术，分别适用于不同的工作流程和需求。本文中讨论的每种工具都为考虑尝试跨平台开发的团队提供了广泛的支持。</p>
        <p>归根结底，仔细审视具体的业务需求、目标与任务，并为应用制定明确的目标，将有助于你找到最适合自己的解决方案。</p>
    </chapter>
</topic>