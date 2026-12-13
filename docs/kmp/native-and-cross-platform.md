<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="native-and-cross-platform"
       title="跨平台与原生应用开发：该如何选择？">
    <web-summary>了解何时选择原生或跨平台开发。了解 Kotlin Multiplatform 如何将共享逻辑与原生性能相结合。
    </web-summary>
    <tldr>
        <p><b>选择原生开发</b>：如果你的目标是单一平台、应用属于硬件密集型（AR、游戏或实时处理），或者高度依赖特定于平台的功能和频繁的操作系统更新。</p>
        <p><b>选择跨平台开发</b>：如果你的目标是双平台、上市时间至关重要，或者应用所依赖的业务逻辑在不同平台间无需差异化。</p>
        <p><b>选择混合开发</b>：适用于简单的内容类或信息类应用、原型或对原生交互要求极低的内部工具。</p>
    </tldr>
    <p>2025–2026 年的移动应用开发以不断增长的用户期望、多平台需求以及对高性能体验的追求为特征。无论使用 iOS 还是 Android，用户都希望应用快速、灵敏，并与其设备无缝集成。</p>
    <p>这给团队带来了一个关键抉择：是应该投资于原生应用开发，还是采用跨平台移动应用开发来一次性构建多个平台？选择合适的方法会直接影响性能、开发速度和长期维护成本。</p>
    <p>在本指南中，我们将剖析原生开发、跨平台开发与混合开发之间的差异，并帮助你为自己的项目选择最佳方案。</p>
    <chapter title="原生、跨平台与混合应用开发：核心差异"
             id="native-cross-platform-and-hybrid-app-development-key-differences">
        <p>在选择开发方式之前，深入了解原生、跨平台和混合应用在架构、性能及开发流程方面的差异至关重要。</p>
        <p>
            <b>原生应用开发：</b>
            原生应用专为单一平台（如 iOS 或 Android）构建，使用特定于平台的语言和工具，例如 Swift、Objective-C、Kotlin 或 Java。这种方法可提供最高水平的性能、对设备硬件的完全访问权限，以及与操作系统深度融合的用户体验。
        </p>
        <p>
            <b>跨平台应用开发：</b>
            <a href="cross-platform-mobile-development.topic">跨平台开发</a>允许团队使用共享代码库为多个平台构建应用程序。现代框架如 <a
                href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform (KMP)</a>、Flutter 和 React Native
            让开发者能够在 iOS 和 Android 之间复用业务逻辑。这种方法加快了开发速度并简化了维护，同时仍能提供接近原生的性能。
        </p>
        <p><a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg"
                                                                alt="探索 Kotlin Multiplatform" width="600"/></a>
        </p>
        <p>
            <b>混合应用开发：</b>
            混合应用本质上是使用 HTML、CSS 和 JavaScript 构建并包装在原生容器中的 Web 应用程序。虽然这种方法的实现快速且具有成本效益，但它通常在性能、响应能力以及设备功能访问方面存在局限性。
        </p>
        <p>最终的选择取决于你的优先级：是更看重性能、更快的上市时间，还是团队现有的专业技能。</p>
    </chapter>
    <chapter title="核心定义" id="key-definitions">
        <deflist>
            <def title="共享业务逻辑">
                在各个平台上行为一致的应用程序代码，例如网络请求、数据处理和存储。这也是 Kotlin Multiplatform 默认共享的内容。
            </def>
            <def title="共享 UI">
                跨平台复用的 UI 代码，而非为每个操作系统原生构建。在 Kotlin Multiplatform 中，共享 UI 需要添加 Compose Multiplatform。
            </def>
            <def title="接近原生的性能">
                对于典型的应用程序工作负载，其性能可与平台原生实现相媲美。实际效果取决于框架、工作负载、UI 架构以及平台互操作性的使用情况。
            </def>
            <def title="渐进式采用">
                从一个较小的共享模块开始，随着时间的推移逐步扩大共享代码的规模，而不是一开始就进行彻底的架构重写。
            </def>
        </deflist>
    </chapter>
    <chapter title="开发方式对比" id="comparing-development-approaches">
        <table style="both">
            <tr>
                <td>评估标准</td>
                <td>原生</td>
                <td>跨平台</td>
                <td>混合</td>
            </tr>
            <tr>
                <td>性能</td>
                <td>性能最高；体验流畅且响应迅速</td>
                <td>接近原生；取决于具体框架以及 UI 共享程度</td>
                <td>最弱——通常缺乏响应能力</td>
            </tr>
            <tr>
                <td>设备 API 访问权限</td>
                <td>完全访问所有平台 API</td>
                <td>通常较强；必要时可通过平台专属 API 进行直接访问</td>
                <td>有限；通常需要插件</td>
            </tr>
            <tr>
                <td>UI 保真度</td>
                <td>与操作系统深度融合</td>
                <td>因框架而异；从原生质感的 UI 到自定义渲染层不等</td>
                <td>保真度有限</td>
            </tr>
            <tr>
                <td>所需团队技能</td>
                <td>需要分别具备 Swift 以及 Kotlin 或 Java 的专业技能</td>
                <td>取决于框架</td>
                <td>Web 开发技能：HTML、CSS 和 JavaScript</td>
            </tr>
            <tr>
                <td>上市时间</td>
                <td>较慢——需要为每个平台重复构建</td>
                <td>更快——单一共享代码库</td>
                <td>适用于简单应用和原型，开发迅速</td>
            </tr>
            <tr>
                <td>维护</td>
                <td>需要维护两个独立的代码库</td>
                <td>单一共享代码库，重复的 Bug 更少</td>
                <td>插件依赖可能会增加维护开销</td>
            </tr>
        </table>
        <p>在原生、跨平台和混合开发之间做出选择，归结为每种方法如何在性能、开发速度和长期维护之间取得平衡。</p>
        <chapter title="原生开发" id="native-development">
            <p>原生应用使用特定于平台的语言和 SDK 构建，例如适用于 iOS 的 Swift，或适用于 Android 的 Kotlin 和 Java。它们提供对硬件功能的完全访问权限，非常适合游戏、AR/VR 体验或包含复杂图形等性能密集型应用。</p>
            <p>它们提供流畅、敏捷的用户体验、强大的离线能力，并紧密贴合平台设计规范，这有助于提升应用在应用商店中的曝光度。然而，原生开发需要为每个平台维护独立的代码库，从而增加了开发和维护成本。</p>
        </chapter>
        <chapter title="跨平台开发" id="cross-platform-development">
            <p>跨平台开发允许团队在多个平台之间共享很大比例的代码，通常在 60% 到 95% 之间。如今有多种用于跨平台移动应用开发的开源框架。诸如 Kotlin Multiplatform、Flutter 和 React Native 等工具使开发者能够在保持实现灵活性的同时复用代码。</p>
            <p>这种方法减少了构建和维护独立代码库的需求，可以显著加快开发速度并降低总体成本。团队能够更快速地交付功能、复用现有逻辑，并在各个平台同步发布更新，这使得跨平台开发对于具有复杂业务需求的产品尤为有效。</p>
            <p>现代框架还使得在代码共享与平台专属定制之间取得平衡变得更加容易。例如，在跨平台一致性更重要的场景下，开发者可以共享核心逻辑，同时保持具有原生质感的 UI，或者根据需要复用单独的 UI 组件。</p>
            <p>不过，权衡依然存在。取决于具体框架，访问平台专属 API 或实现高度专业化的功能可能需要付出额外努力。其性能通常接近原生，但在涉及密集图形处理或实时处理的极端情况下可能会有所差异。</p>
            <note>
                <p>探索像 <a href="use-cases-examples.md">Kotlin Multiplatform 这样的跨平台技术如何在不同行业和团队架构的生产环境中得到应用</a>。</p>
            </note>
        </chapter>
        <chapter title="混合开发" id="hybrid-development">
            <p>混合应用在原生外壳中使用 Web 技术，因此构建起来最简单、最快捷。它们适用于简单的应用程序、原型或内部工具。</p>
            <p>然而，混合应用通常响应迟缓，在性能和与设备功能的深度集成方面表现欠佳，这使得它们不太适合生产级的消费类应用程序。</p>
        </chapter>
    </chapter>
    <chapter title="何时应选择原生应用开发？" id="when-should-you-choose-native-app-development">
        <p>在某些特定情况下，选择原生移动开发是合理的。在以下场景中，你应该考虑原生开发：</p>
        <list>
            <li>
                <p>
                    <b>目标为单一平台。</b>
                    如果你的产品仅专注于 iOS 或 Android，采用原生构建可以简化开发，并让你针对该生态系统进行全面优化。
                </p>
            </li>
            <li>
                <p>
                    <b>应用属于硬件密集型。</b>
                    高度依赖设备功能（如相机处理、GPS、传感器或实时交互）的应用可从对平台 API 的完全访问中受益。这包括增强现实 (AR)、游戏和视频处理等用例。
                </p>
            </li>
            <li>
                <p>
                    <b>用户界面对你的应用至关重要。</b>
                    如果你的产品依赖于提供高度打磨且符合特定平台的界面，原生开发可以让你充分利用平台的设计模式和 UI 功能。但是，即使在这种情况下，你也不必完全放弃代码共享，因为像 Kotlin Multiplatform 这样的现代多平台解决方案允许你在跨平台共享业务逻辑的同时，保持 UI 完全原生。
                </p>
            </li>
            <li>
                <p>
                    <b>依赖特定于平台的功能或频繁的操作系统更新。</b>
                    如果你的应用需要快速采用新的 iOS 或 Android 功能，原生开发可让你无需等待第三方框架支持即可直接集成更新。
                </p>
            </li>
        </list>
        <note>
            <p>注：你可以在我们的文档中进一步了解 <a href="https://kotlinlang.org/docs/android-overview.html">Kotlin for Android</a>。</p>
        </note>
    </chapter>
    <chapter title="何时应选择跨平台应用开发？"
             id="when-should-you-choose-cross-platform-app-development">
        <p>当你需要在维护共享代码库的同时高效地跨多个平台交付应用程序时，跨平台应用开发是一个极具吸引力的选择。</p>
        <p>在以下情况下，应考虑采用这种方法：</p>
        <list>
            <li>
                <p>
                    <b>同时面向 iOS 和 Android。</b>
                    如果你的产品需要触达多个平台的用户，跨平台开发可以让你构建和维护单一代码库，而无需管理多个独立的应用程序。
                </p>
            </li>
            <li>
                <p>
                    <b>上市时间至关重要。</b>
                    跨平台共享代码可以减少开发工作量并加快交付速度。这使得更快发布新功能和迅速响应用户反馈变得更加轻松。
                </p>
            </li>
            <li>
                <p>
                    <b>希望优化开发和维护成本。</b>
                    借助共享代码库，团队可以减少重复劳动并简化长期维护，这对于初创公司和成长型产品尤为重要。
                </p>
            </li>
            <li>
                <p>
                    <b>应用程序具有复杂的业务逻辑。</b>
                    当大部分应用逻辑（如网络请求、数据处理或领域逻辑）可以在各平台间复用时，跨平台解决方案尤为有效。
                </p>
            </li>
            <li>
                <p>
                    <b>希望在代码共享与原生功能之间取得平衡。</b>
                    并非所有的跨平台方案都一模一样。例如，Kotlin Multiplatform 允许你在共享业务逻辑的同时保持 UI 原生，在不牺牲性能或用户体验的前提下赋予你灵活性。如果你还希望跨平台共享 UI，声明式框架 <a
                        href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a> 允许你复用 UI 代码，同时依然能通过单一代码库面向多个平台。
                </p>
            </li>
        </list>
        <p>跨平台开发正在不断演进，现代工具也在不断减少传统上在性能与生产力之间所做的妥协。</p>
        <note>
            <p>查看展示 Kotlin Multiplatform 稳健且独特应用的项目列表 → <a href="multiplatform-samples.md">Kotlin Multiplatform 示例</a>。</p>
        </note>
    </chapter>
    <chapter title="主流跨平台框架" id="popular-cross-platform-frameworks">
        <p>如今有数种跨平台框架可供选择，每种框架在代码共享、性能和开发者体验方面都有自己的独特方式。正确的选择取决于你的项目需求和团队技能栈。</p>
        <list>
            <li>
                <p>
                    <b>Kotlin Multiplatform (KMP)</b>。
                    JetBrains 推出的开源技术，允许开发者在 Android、iOS、桌面端、Web 和服务端之间共享 Kotlin 代码，同时保留原生开发的优势。
                </p>
            </li>
            <li>
                <p>
                    <b>Flutter</b>。
                    Google 推出的开源框架，用于通过单一代码库构建原生编译的多平台应用程序。它以快速开发和庞大的社区而闻名。
                </p>
            </li>
            <li>
                <p>
                    <b>React Native</b>。
                    Meta 推出的开源框架，允许使用 JavaScript 和 React 构建移动应用。它提供快速迭代以及广泛的库与工具生态系统。
                </p>
            </li>
            <li>
                <p>
                    <b>.NET Multiplatform App UI (.NET MAUI)</b>。
                    适用于 Microsoft 生态系统中开发者的跨平台解决方案。该框架支持使用 C# 和 XAML 创建原生移动端和桌面端应用。
                </p>
            </li>
            <li>
                <p>
                    <b>Ionic</b>。
                    用于使用 Web 技术（HTML、CSS 和 JavaScript）构建跨平台移动应用的开源 UI 工具包，集成了 Angular、React 和 Vue 等框架，支持通过单一代码库进行开发。
                </p>
            </li>
        </list>
        <p>你可以在我们的文章中阅读更详细的常见<a href="cross-platform-frameworks.topic">跨平台框架</a>概述。</p>
    </chapter>
    <chapter title="Kotlin Multiplatform 如何弥合差距" id="how-kotlin-multiplatform-bridges-the-gap">
        <p>Kotlin Multiplatform 采用了一种与众不同的跨平台开发方式：专注于共享合理的部分，同时在关键之处保持完全控制。</p>
        <p>你可以根据自身需求，为项目选择合适的代码共享程度：</p>
        <list>
            <li>
                <p>
                    <b>共享逻辑与 UI。</b>
                    你可以将 Kotlin 与 Compose Multiplatform 结合使用，共享高达 100% 的应用代码（包括 UI），同时仍能与原生 API 集成。
                </p>
            </li>
            <li>
                <p>
                    <b>共享逻辑，保留原生 UI。</b>
                    共享数据和业务逻辑，同时在各平台上保留完全原生的 UI——当平台专属行为和用户体验保真度是首要考量时，这是理想之选。
                </p>
            </li>
            <li>
                <p>
                    <b>共享一小部分逻辑。</b>
                    通过共享选定的组件（例如验证、领域逻辑或身份验证）循序渐进地开始，在无需对架构进行大改的前提下提高一致性。
                </p>
            </li>
        </list>
        <img src="with-compose-multiplatform.svg"
             alt="借助 Kotlin Multiplatform 与 Compose Multiplatform：开发者可以共享业务逻辑、表现层逻辑乃至 UI 逻辑"
             width="700"/>
        <p>除了特定于平台的代码之外，你几乎可以共享任何内容。</p>
        <p>团队在实践中取得的成效：</p>
        <p>
            <b>高代码复用率与充分的灵活性。</b>
            团队通常能共享高达
            <b>90%–95% 的代码库</b>，在减少重复的同时，于必要之处保留特定于平台的实现。例如，<a
                href="https://kotlinlang.org/case-studies/#bitkey-by-block">Block 旗下的 Bitkey 借助 Kotlin Multiplatform 共享了 95%</a> 的移动端代码库，确保了其开源比特币钱包的一致性。
        </p>
        <p>
            <b>更快的交付与迭代。</b>
            通过复用核心逻辑，团队可以缩短开发周期并更快地交付功能，通常能实现<b>发布周期缩短多达 30%</b>。借助 Kotlin 和 Compose Multiplatform，<a href="https://kotlinlang.org/case-studies/#music-work">Music
            Work 将开发和维护成本降低了 30%</a>，同时显著加快了其部署周期。
        </p>
        <p>
            <b>提升团队间的协作效率。</b>
            Android 和 iOS 开发者可以在共享代码库上开展协作，同时继续使用各自偏好的工具和工作流。例如，<a href="https://kotlinlang.org/case-studies/#prezzee">Prezzee 团队分享了他们的 Kotlin Multiplatform 历程</a>，他们借此革新了移动开发方式，并在这一过程中建立了一支更强大、协作更紧密的团队。
        </p>
        <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg"
                                                                                  alt="探索 Kotlin Multiplatform 实际案例"
                                                                                  width="600"/></a></p>
    </chapter>
    <chapter title="如何选择：实用决策指南" id="how-to-choose-a-practical-decision-guide">
        <p>在原生开发和跨平台开发之间做出选择取决于你的产品目标、技术要求和团队配置。请使用以下步骤来指导决策：</p>
        <p>
            <b>1. 明确目标平台</b>
        </p>
        <p>确定你的应用是运行在 Android、iOS 还是两者兼有。如果从一开始就面向多个平台，跨平台开发可以帮助减少重复并简化维护。</p>
        <p>
            <b>2. 评估性能和功能需求</b>
        </p>
        <p>考量应用在性能、图形和硬件访问方面的要求有多高。高度依赖设备功能（如实时处理、传感器或复杂动画）的应用可能会从原生方案中获益。</p>
        <p>
            <b>3. 评估团队的专业技能</b>
        </p>
        <p>考虑团队目前熟悉的编程语言和工具。原生开发通常需要特定于平台的技能：开发者需要了解 Objective-C 或 Swift 才能创建适用于 iOS 的原生应用，而针对 Android 则需要了解 Kotlin 或 Java。另一方面，跨平台框架 Flutter 要求掌握 Dart。如果使用 Kotlin Multiplatform，由于 Kotlin 遵循与 Swift 类似的概念，iOS 开发者很容易学习其语法；而对于 Android 开发者来说，Kotlin 本就是现代 Android 应用的主流语言。借助 Kotlin Multiplatform，团队可以跨平台复用 Kotlin 技能，从而简化技术落地。</p>
        <p>
            <b>4. 权衡时间线、预算与维护成本</b>
        </p>
        <p>跨平台开发通过跨平台共享代码来缩短开发时间并降低成本，而原生开发可能需要针对各平台分别实现。不仅要考虑前期的开发工作量，还要考虑长期的维护与扩展性。</p>
        <p>
            <b>5. 考虑长期可行性与生态系统</b>
        </p>
        <p>考察技术的成熟度、社区支持以及现有的学习资源。拥有活跃开发和完善文档的强大生态系统有助于确保长期稳定性，并能更快地解决问题。你可以查看我们精选的 <a href="kmp-learning-resources.md">Kotlin
            Multiplatform (KMP) 与 Compose Multiplatform 学习资料</a>。</p>
        <p>
            <b>6. 让你的架构具备未来适应能力</b>
        </p>
        <p>选择一种随着产品演进而能保持灵活性的方法。像 Kotlin Multiplatform 这样的解决方案允许你从小处着手，仅共享部分代码并逐步扩展，帮助你在无需进行重大重写的情况下适应不断变化的需求。</p>
    </chapter>
    <chapter title="常见问题" id="frequently-asked-question">
        <p>
            <b>问：什么是跨平台移动应用开发？</b>
        </p>
        <p>答：跨平台移动应用开发是指使用共享代码库构建可在多个平台（如 Android 和 iOS）上运行的应用程序的过程。开发者可以跨平台复用部分代码，从而减少开发时间和维护精力。</p>
        <p>
            <b>问：原生与跨平台哪个更好？</b>
        </p>
        <p>答：没有放之四海而皆准的答案。原生开发提供最佳性能和对平台特性的完全访问权限，而跨平台开发则通过代码共享实现更快的交付和更低的维护成本。正确的选择取决于你的项目需求、时间线以及团队专长。</p>
        <p>
            <b>问：原生应用有哪些优势？</b>
        </p>
        <p>答：原生应用提供高性能、流畅灵敏的交互，以及对设备硬件和平台 API 的完全访问。它们还遵循平台特有的设计规范，从而带来更加一致和直观的用户体验。</p>
        <p>
            <b>问：跨平台应用常用的框架有哪些？</b>
        </p>
        <p>答：主流的跨平台框架包括 Kotlin Multiplatform、Flutter、React Native、.NET MAUI（前身为 Xamarin）以及 Ionic。每个框架在代码共享、性能以及原生功能访问之间提供了不同的平衡。</p>
        <p>
            <b>问：跨平台之间可以共享多少代码？</b>
        </p>
        <p>答：共享代码的比例取决于所采用的方法和工具。借助现代跨平台解决方案，团队通常可以共享 60%–95% 的代码，尤其是在业务逻辑和数据处理方面。某些方案还允许共享 UI 代码，从而进一步提高复用率。</p>
    </chapter>
    <chapter title="总结 – 做出正确选择" id="summary-making-the-right-choice">
        <p>在原生开发与跨平台开发之间做出抉择，最终取决于你的优先级。原生开发提供最佳性能、对设备功能的完全访问，以及与平台规范保持一致的用户体验。跨平台开发则侧重于效率，通过代码共享实现更快速的交付、更低的成本和更简便的维护。</p>
        <p>Kotlin 与 Compose Multiplatform 结合，提供了一种跨平台共享代码（从业务逻辑到 UI）的灵活途径，同时保留了对原生 API 的访问能力，有助于你在性能、一致性和开发效率之间取得平衡。</p>
        <p><a href="get-started.topic"><img src="kmp-journey-start.svg" alt="开启你的 KMP 之旅"
                                            width="600"/></a></p>
    </chapter>
</topic>