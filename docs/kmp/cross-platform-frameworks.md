<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="cross-platform-frameworks" title="七大最受欢迎的跨平台应用开发框架">
    <tldr>
        <p>
            本页比较了七种跨平台应用开发框架：Kotlin Multiplatform（基于 Kotlin，可通过 Compose Multiplatform 选择性共享 UI）、Flutter（基于 Dart，具备自定义 UI 渲染）、React Native（基于 JavaScript，采用原生 UI 组件）、Ionic（在原生容器中渲染的 Web 技术）、.NET MAUI（基于 C# 和 XAML）、Uno Platform（基于 C# 和 XAML，具备 WinUI 兼容 API）以及 NativeScript（基于 JavaScript 或 TypeScript，采用原生 UI 组件）。
        </p>
    </tldr>
    <p>多年来，跨平台应用开发已成为构建移动应用程序最流行的方式之一。
        跨平台（或多平台）方法使开发者能够创建在不同移动平台上以相似方式运行的应用。</p>
    <p>从 2010 年至今，人们对这一领域的关注度稳步上升，如下方的 Google 趋势图表所示：</p>
    <img src="google-trends-cross-platform-new.png"
         alt="展示跨平台应用开发关注度的 Google 趋势图表" width="700"/>
    <p>飞速发展的<a href="cross-platform-mobile-development.topic">跨平台移动开发</a>技术越来越受欢迎，市场上也随之涌现出许多新工具。
        面对众多选择，挑选最符合自身需求的工具可能会是一项挑战。
        为了帮助你找到合适的工具，我们整理了一份最佳跨平台应用开发框架列表及其卓越特性。
        在本文末尾，你还将了解到为企业选择多平台开发框架时需要注意的几个关键要素。</p>
    <chapter title="什么是跨平台应用开发框架？"
             id="what-is-a-cross-platform-app-development-framework">
        <p>移动工程师使用跨平台移动开发框架，可以使用单一代码库为多个平台（如 Android 和 iOS）构建具有原生外观的应用。与原生应用开发相比，可共享代码是该方法的核心优势之一。
            拥有单一代码库意味着移动工程师无需为每个操作系统编写代码，从而节省时间并加速开发过程。</p>
    </chapter>
    <chapter title="流行的跨平台应用开发框架"
             id="popular-cross-platform-app-development-frameworks">
        <p>此列表并未涵盖所有内容；如今市场上还有许多其他选择。重要的是要认识到，
            并不存在适合所有人的万能工具。
            框架的选择在很大程度上取决于你的具体项目和目标，以及我们在本文末尾将讨论的其他具体细节。</p>
        <p>尽管如此，我们还是精选了一些用于跨平台移动开发的最佳框架，为你做出决策提供一个切入点。</p>
        <chapter title="Kotlin Multiplatform" id="kotlin-multiplatform">
            <p><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform (KMP)</a> 是由 JetBrains 构建的开源技术，允许跨平台共享代码，同时保留原生编程的优势。它使开发者能够根据需要尽可能多地重用代码、在必要时编写原生代码，并将共享的 Kotlin 代码无缝集成到任何项目中。将 Kotlin 与现代声明式跨平台 UI 框架 <a
                        href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> 结合使用，可以共享高达 100% 的应用代码，包括 UI。</p>
            <p>
                <control>编程语言：</control>
                Kotlin。
            </p>
            <p>
                <control>移动应用示例：</control>
                Duolingo、McDonald's、Netflix、Forbes、9GAG、Cash App、Philips。<a
                    href="https://kotlinlang.org/case-studies/?type=multiplatform">查看更多 Kotlin Multiplatform 案例研究</a>。
            </p>
            <p>
                <control>核心特性：</control>
            </p>
            <list>
                <li><p>开发者可以在 Android、iOS、Web、桌面和服务器端之间重用代码，同时在需要时保留原生代码。</p></li>
                <li><p>Kotlin Multiplatform 可以无缝集成到任何项目中。开发者可以利用平台专属 API，同时充分发挥原生和跨平台开发的优势。</p></li>
                <li><p>得益于 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>，开发者拥有完全的代码共享灵活性，能够同时共享业务逻辑和 UI。</p></li>
                <li><p>如果你已经在 Android 中使用了 Kotlin，就无需在代码库中引入新语言。你可以重用现有的 Kotlin 代码和专业经验，与其他技术相比，迁移到 Kotlin Multiplatform 的风险更低。</p></li>
            </list>
            <p>尽管这款跨平台移动开发框架是我们列表中最年轻的框架之一，但它拥有成熟的社区。2023 年 11 月，JetBrains 将其升级为稳定版 (Stable)。在 Google I/O 2024 上，Google 宣布<a
                        href="https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html">官方支持使用 Kotlin Multiplatform 在 Android 和 iOS 之间共享业务逻辑</a>。得益于其定期更新的<a href="get-started.topic">文档</a>和社区支持，你随时都能找到问题的答案。此外，许多<a
                        href="https://kotlinlang.org/case-studies/?type=multiplatform">跨国公司和初创企业已经在利用 Kotlin Multiplatform</a> 开发具备原生般用户体验的多平台应用。</p>
            <p><a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html"><img
                    src="kmp-journey-start.svg" alt="开启你的 Kotlin Multiplatform 之旅" width="700"/></a></p>
        </chapter>
        <chapter title="Flutter" id="flutter">
            <p>Google 于 2017 年 5 月的 Google I/O 上预览了 Flutter，并于 2018 年 12 月发布了 1.0 稳定版
                （<a href="https://developers.googleblog.com/2018/12/flutter-10-googles-portable-ui-toolkit.html">Flutter 1.0：Google 便携式 UI 工具包</a>）。
                Flutter 允许你从单一代码库构建移动、Web 和桌面应用。</p>
            <p>
                <control>编程语言：</control>
                Dart。
            </p>
            <p>
                <control>移动应用示例：</control>
                eBay Motors、Alibaba、Google Pay、字节跳动旗下应用。
            </p>
            <p>
                <control>核心特性：</control>
            </p>
            <list>
                <li><p>Flutter 的热重载 (Hot Reload) 功能允许你在修改代码后立即看到应用程序的变化，无需重新编译。</p></li>
                <li><p>Flutter 支持 Google 的 Material Design，这是一种帮助开发者构建数字化体验的设计系统。
                    构建应用时，你可以使用多种视觉和行为微件。</p></li>
                <li><p>Flutter 不依赖 Web 浏览器技术。相反，它拥有用于绘制微件的独立渲染引擎。</p></li>
            </list>
            <p>Flutter 在全球拥有相对活跃的用户社区，并被众多开发者广泛采用。
                根据 <a href="https://insights.stackoverflow.com/trends?tags=flutter%2Creact-native">Stack Overflow 趋势</a>，随着对应标签使用率的上升，Flutter 的使用热度一直呈上升趋势。</p>
            <note>
                <p><a href="kotlin-multiplatform-flutter.md">深入了解 Kotlin Multiplatform 与 Flutter</a>，了解它们各自的优势，并为你的跨平台开发选择最合适的方案。</p>
            </note>
        </chapter>
        <chapter title="React Native" id="react-native">
            <p>Facebook（现 Meta）于 2015 年 3 月开源了针对 iOS 的 React Native
                （<a href="https://engineering.fb.com/2015/03/26/android/react-native-bringing-modern-web-techniques-to-mobile/">React Native：将现代 Web 技术引入移动端</a>），
                随后在 2015 年 9 月支持了 Android
                （<a href="https://engineering.fb.com/2015/09/14/developer-tools/react-native-for-android-how-we-built-the-first-cross-platform-react-native-app/">React Native for Android</a>）。
                它基于 Facebook 的 JavaScript 库 React，允许开发者构建以原生方式渲染的跨平台移动应用。</p>
            <p>
                <control>编程语言：</control>
                JavaScript。
            </p>
            <p>
                <control>移动应用示例：</control>
                React Native 被应用于微软的 Office、Skype 和 Xbox Game Pass；Meta 的 Facebook、桌面版 Messenger 和 Oculus。在 <a href="https://reactnative.dev/showcase">React Native 展示区</a>中可以了解更多示例。
            </p>
            <p>
                <control>核心特性：</control>
            </p>
            <list>
                <li><p>得益于 Fast Refresh 功能，开发者可以立即在其 React 组件中看到更改。</p></li>
                <li><p>React Native 的优势之一是对 UI 的关注。React 原语会渲染为原生平台 UI 组件，使你能够构建定制化且响应迅速的用户界面。</p></li>
                <li><p>在 0.62 及更高版本中，默认启用了 React Native 与移动应用调试器 Flipper 的集成。Flipper 用于调试 Android、iOS 和 React Native 应用，它提供了日志查看器、交互式布局检查器和网络检查器等工具。</p></li>
            </list>
            <p>作为最受欢迎的跨平台应用开发框架之一，React Native 拥有庞大而强大的开发者社区分享技术知识。借助该社区，你可以在使用该框架构建移动应用时获得所需的支持。</p>
        </chapter>
        <chapter title="Ionic" id="ionic">
            <p>Ionic 是一个开源移动 UI 工具包，于 2013 年底推出了首个 Alpha 版本
                （<a href="https://ionicframework.com/docs/v1/overview/">Ionic Framework v1 概览</a>），随后于 2015 年 5 月发布了稳定的 v1.0。它帮助开发者使用 HTML、CSS 和 JavaScript 等 Web 技术从单一代码库构建跨平台移动应用程序，并集成了 Angular、React 和 Vue 框架。</p>
            <p>
                <control>编程语言：</control>
                JavaScript。
            </p>
            <p>
                <control>移动应用示例：</control>
                T-Mobile、BBC（儿童与教育类应用）、EA Games。
            </p>
            <p>
                <control>核心特性：</control>
            </p>
            <list>
                <li><p>Ionic 基于专为移动操作系统设计的 SaaS UI 框架，并提供了多个用于构建应用程序的 UI 组件。</p></li>
                <li><p>Ionic 框架使用 Cordova 和 Capacitor 插件来提供对设备内置功能的访问，例如相机、手电筒、GPS 和录音机。</p></li>
                <li><p>Ionic 拥有自己的命令行界面 Ionic CLI，它是构建 Ionic 应用的首选工具。</p></li>
            </list>
            <p>Ionic Framework 论坛上始终保持活跃，社区成员在此交流知识并互相帮助解决开发中的挑战。</p>
        </chapter>
        <chapter title=".NET MAUI" id="net-maui">
            <p>.NET Multi-platform App UI (.NET MAUI) 于 2022 年 5 月 23 日正式发布 (General Availability)
                （<a href="https://devblogs.microsoft.com/dotnet/introducing-dotnet-maui-one-codebase-many-platforms/">介绍 .NET MAUI – 一个代码库，多个平台</a>），由微软持有。它允许开发者使用 C# 和 XAML 创建原生移动与桌面应用。.NET MAUI 是 Xamarin.Forms 的演进版本，后者是 Xamarin 的一项功能，为 Xamarin 支持的平台提供原生控件。</p>
            <p>
                <control>编程语言：</control>
                C#、XAML。
            </p>
            <p>
                <control>移动应用示例：</control>
                NBC Sports Next、Escola Agil、Irth Solutions。
            </p>
            <p>
                <control>核心特性：</control>
            </p>
            <list>
                <li><p>.NET MAUI 提供了用于访问原生设备功能的跨平台 API，如 GPS、加速度计、电池和网络状态。</p></li>
                <li><p>拥有单一项目系统，通过多目标定位 (multi-targeting) 来面向 Android、iOS、macOS 和 Windows。</p></li>
                <li><p>通过支持 .NET 热重载，开发者可以在应用运行期间修改其托管代码。</p></li>
            </list>
            <p>尽管 .NET MAUI 仍然是一个相对较新的框架，但它已经受到开发者的关注，并在 Stack Overflow 和 Microsoft Q&amp;A 上拥有活跃的社区。</p>
        </chapter>
        <chapter title="Uno Platform" id="uno-platform">
            <p>Uno Platform 是一个开源技术栈，用于使用 C# 和 XAML 从单一 .NET 代码库构建移动、桌面、嵌入式和 WebAssembly 应用。它将 WinUI 和 UWP 编程模型扩展到 Windows 以外的平台，使开发者能够重用其技能和代码。</p>
            <p>
                <control>编程语言：</control>
                C#、XAML。
            </p>
            <p>
                <control>应用示例：</control>
                来自 Toyota &amp; Kahua 的迁移应用、TradeZero、基于 SkiaSharp 的企业级应用。
            </p>
            <p>
                <control>核心特性：</control>
            </p>
            <list>
                <li><p>Uno Platform 允许开发者在跨平台（包括 Android、iOS、WebAssembly (WASM)、macOS、Linux 和 Windows）共享单一 UI 和业务逻辑层的同时访问原生平台能力。它支持单一代码库和项目结构，利用多目标定位，通过 WinUI 兼容 API 在多个平台上运行相同的应用程序。</p></li>
                <li><p>Uno Platform Studio 提供了名为 Hot Design 的可视化设计器、针对 C# 和 XAML 的热重载，以及面向 AI 编码智能体的 MCP 工具。</p></li>
            </list>
            <p>Uno Platform 拥有强大的开源社区，并广泛应用于企业和业务线 (LOB) 应用程序中，特别适用于已在 .NET 生态系统中投入资源的团队。</p>
        </chapter>
        <chapter title="NativeScript" id="nativescript">
            <p>NativeScript 由 Telerik 于 2014 年 6 月公布
                （<a href="https://www.telerik.com/blogs/announcing-nativescript---cross-platform-framework-for-building-native-mobile-applications">宣布推出 NativeScript</a>），
                并于 2015 年 5 月 4 日发布了首个稳定的 1.0 版本
                （<a href="https://blog.nativescript.org/nativescript-first-public-release/">NativeScript 首个公测版本</a>）。NativeScript 允许你使用 JavaScript 或可转译为 JavaScript 的语言（如 TypeScript）以及 Angular 和 Vue.js 等框架来构建 Android 和 iOS 移动应用。</p>
            <p>
                <control>编程语言：</control>
                JavaScript、TypeScript。
            </p>
            <p>
                <control>移动应用示例：</control>
                Daily Nanny、Strudel、Breethe。
            </p>
            <p>
                <control>核心特性：</control>
            </p>
            <list>
                <li><p>NativeScript 允许开发者轻松访问原生 Android 和 iOS API。</p></li>
                <li><p>该框架渲染平台原生 UI。使用 NativeScript 构建的应用直接在原生设备上运行，而不依赖 WebView（Android 操作系统的一种系统组件，允许 Android 应用程序在应用内展示来自 Web 的内容）。</p></li>
                <li><p>NativeScript 提供了丰富的插件和预建应用模板，无需依赖第三方解决方案。</p></li>
            </list>
            <p>NativeScript 基于 JavaScript 和 Angular 等熟知的 Web 技术，这也是许多开发者选择该框架的原因。不过，它通常多被小型公司和初创企业采用。</p>
        </chapter>
    </chapter>
    <chapter title="如何为你的项目选择合适的跨平台应用开发框架？"
             id="how-do-you-choose-the-right-cross-platform-app-development-framework-for-your-project">
        <p>除了上面提到的框架之外，还有其他跨平台框架，并且市场上还会不断涌现新工具。面对如此众多的选择，你该如何为下一个项目找到合适的框架呢？
            第一步是了解你项目的需求和目标，并清楚构想你未来的应用应该是什么样子。接下来，你需要考虑以下几个重要因素，从而决定哪种框架最适合你的业务。</p>
        <chapter title="1. 团队的技术积累" id="1-the-expertise-of-your-team">
            <p>不同的跨平台移动开发框架基于不同的编程语言。
                在引入框架之前，请确认它需要哪些技能，并确保你的移动工程师团队具备足够的知识和经验来使用它。</p>
            <p>例如，如果你的团队配备了高水平的 JavaScript 开发者，而且你没有足够的资源引入新技术，那么选择使用该语言的框架（如 React Native）可能会更值得考虑。</p>
        </chapter>
        <chapter title="2. 供应商的可靠性与支持力度" id="2-vendor-reliability-and-support">
            <p>确保框架的维护者能够在长期内持续提供支持至关重要。建议深入了解开发并支持你正在考量的框架的公司，并查看使用这些框架构建的移动应用。</p>
        </chapter>
        <chapter title="3. UI 定制能力" id="3-ui-customization">
            <p>取决于用户界面对你未来应用的重要性程度，你可能需要了解使用特定框架定制 UI 的难易程度。例如，Kotlin Multiplatform 通过 JetBrains 推出的现代声明式跨平台 UI 框架 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> 提供了完全的代码共享灵活性。它使开发者能够跨 Android、iOS、Web 和桌面（通过 JVM）共享 UI，并且基于 Kotlin 和 Jetpack Compose 构建。</p>
            <p><a href="https://www.jetbrains.com/compose-multiplatform/"><img src="explore-compose.svg"
                                                                               alt="探索 Compose Multiplatform"
                                                                               width="700"/></a></p>
        </chapter>
        <chapter title="4. 框架的成熟度" id="4-framework-maturity">
            <p>了解候选框架的公共 API 和工具链变更的频繁程度。例如，对原生操作系统组件的某些更改可能会破坏内部的跨平台行为。最好提前了解在使用移动应用开发框架时可能面临的潜在挑战。你还可以在 GitHub 上浏览并查看该框架存在多少 bug 以及这些 bug 的处理情况。</p>
        </chapter>
        <chapter title="5. 框架功能特性" id="5-framework-capabilities">
            <p>每个框架都有其自身的优势和局限性。了解框架提供了哪些功能和工具，对于确定最适合你的解决方案至关重要。它是否具备代码分析器和单元测试框架？构建、调试和测试应用的快捷与简便程度如何？</p>
        </chapter>
        <chapter title="6. 安全性" id="6-security">
            <p>在构建关键的企业移动应用（例如包含支付系统的银行和电子商务应用）时，安全性和隐私性尤为重要。根据 <a
                        href="https://owasp.org/www-project-mobile-top-10/">OWASP 移动端十大安全漏洞 (OWASP Mobile Top 10)</a>，移动应用程序最严重的安全风险包括不安全的数据存储以及身份验证/授权漏洞。</p>
            <p>你需要确保所选的多平台移动开发框架能够提供所需的安全级别。一种可行的方法是查看该框架的问题跟踪器（如果有公开的问题跟踪器）上的安全工单。</p>
        </chapter>
        <chapter title="7. 学习资料" id="7-educational-materials">
            <p>围绕框架提供的学习资源的数量和质量，也有助于你了解使用该框架时的上手平滑程度。完善的官方<a href="get-started.topic">文档</a>、线上及线下技术大会和教学课程都是良好的信号，表明你在需要时能够获得足够的核心信息。</p>
            <p>例如，我们整理了一份<a href="kmp-learning-resources.md">详尽的 Kotlin Multiplatform 学习资料清单</a>。</p>
        </chapter>
    </chapter>
    <chapter title="核心要点" id="key-takeaways">
        <p>如果不综合考虑这些因素，很难选出最符合你具体需求的跨平台移动开发框架。仔细审视未来应用的要求，并根据各个框架的能力进行权衡评估。唯有如此，才能找到合适的跨平台解决方案，助你交付高质量的应用。</p>
    </chapter>
    <chapter title="常见问题" id="frequently-asked-questions">
        <p>
            <control>问：什么是跨平台应用开发框架？</control>
        </p>
        <p>答：跨平台应用开发框架是一套用于通过共享代码为多个平台构建应用的工具和库。它支持 Android、iOS、桌面和 Web 等平台，同时在需要时仍允许编写平台专属代码。</p>
        <p>
            <control>问：为什么会有多种跨平台应用开发框架？</control>
        </p>
        <p>答：存在多种跨平台应用开发框架是因为不同的项目有不同的需求。这些框架在工具链、支持的平台以及生态系统成熟度等方面各有不同。</p>
        <p>
            <control>问：是什么让跨平台应用开发框架受到欢迎？</control>
        </p>
        <p>答：当一个跨平台应用开发框架拥有强大的工具链、清晰的文档、可靠的平台支持以及活跃的社区时，它就会受到欢迎。如果它被广泛使用且定期维护，也更容易长久保持其热度。</p>
        <p>
            <control>问：跨平台应用开发框架仅用于移动应用吗？</control>
        </p>
        <p>答：不是。虽然许多跨平台应用开发框架主要用于移动应用，但根据其架构和支持的目标平台，有些框架还可以支持 Web 或桌面等其他平台。</p>
        <p>
            <control>问：跨平台应用开发框架支持原生平台功能吗？</control>
        </p>
        <p>答：支持。大多数跨平台应用开发框架通过平台 API、插件或桥接机制提供对原生平台功能的访问。这使得应用程序框架能够支持平台专属功能，同时仍然共享通用代码。</p>
        <p>
            <control>问：开发者应该如何评估不同的跨平台应用开发框架？</control>
        </p>
        <p>答：开发者应根据平台支持、工具链质量、生态系统成熟度、性能需求和长期可维护性来评估跨平台应用开发框架。此外，考量各个应用程序框架与原生 API 的集成程度、是否契合团队的技能和工作流程也同样大有裨益。</p>
    </chapter>
</topic>