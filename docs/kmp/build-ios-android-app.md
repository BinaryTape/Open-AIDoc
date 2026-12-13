<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd" id="build-ios-android-app" title="如何构建 Android 与 iOS 应用（以及何时使用 Kotlin Multiplatform）">
  <tldr>
    <p>在选择方案时，请考虑原生用户体验对您的产品有多重要，以及有多少业务逻辑需要在各平台上保持一致的行为。</p>
    <p>考虑您预期产品的演进程度，以及更改架构的难易程度。</p>
  </tldr>
  <web-summary>探索如何构建 Android 和 iOS 应用，比较各种架构与框架，并了解 Kotlin Multiplatform 的适用场景。</web-summary>
  <p>在同时针对 iOS 和 Android 进行开发时，首个重大决策是架构层面的：是采用纯原生开发，还是使用跨平台方式共享代码？该选择会影响产品的上市时间、成本，以及您的团队随着时间推移将面临的复杂度水平。原生开发能最大化对平台的控制与打磨度，但它也需要维护两套代码库。<a href="cross-platform-mobile-development.topic">跨平台</a>承诺通过共享逻辑实现更快的交付并降低成本，但也引发了关于性能、灵活性和长期可维护性的合理担忧。</p>
  <p>这不仅是一场理论上的争论。根据 <a href="https://devecosystem-2025.jetbrains.com/">2025 年开发者生态系统现状</a>调查，跨平台和代码共享技术的使用率在 2024 至 2025 年间翻了一倍多，这表明越来越多的团队正在寻找在保持原生品质体验的同时复用代码的方法。</p>
  <!--![在过去两次开发者生态系统调查的受访者中，KMP 的使用率从 2024 年的 7% 增长到了 2025 年的 18%](kmp-growth-deveco.svg){width=700}-->
  <img src="kmp-growth-deveco.svg" alt="在过去两次开发者生态系统调查的受访者中，KMP 的使用率从 2024 年的 7% 增长到了 2025 年的 18%" width="700"/>
  <p>在本文中，我们将从实践角度审视原生与跨平台方案。我们不会提供一刀切的解决方案，而是梳理团队在规划、架构和交付中遇到的权衡取舍。您将获得更清晰的对比，并为选择最适合您的产品、团队和约束条件的方案提供更坚实的基础。</p>
  <chapter title="如何构建 Android 与 iOS 应用：三种主要架构选择"
           id="main-architecture-options">
    <p>一旦您决定同时在 iOS 和 Android 上发布，下一个战略考量就是如何构建跨平台开发的结构。该决定将影响您长期构建、发布和演进应用的方式。</p>
    <chapter title="纯原生开发" id="fully-native-development">
      <p>纯原生开发将 iOS 和 Android 视为不同的产品。您使用 Apple 的工具和框架创建一个应用，再使用 Google 的工具和框架创建另一个应用，分别使用各平台的原生语言、UI 系统和 SDK。两个代码库可能会共享理念与设计，但在技术上保持独立，且每个平台都在各自的生态系统和发布周期内演进。</p>
    </chapter>
    <chapter title="跨平台框架（Flutter、React Native 等）" id="cross-platform-frameworks">
      <p><a href="cross-platform-frameworks.topic">跨平台框架</a>（例如 Flutter 和 React Native）旨在围绕单一代码库统一开发。这种方式允许团队同时共享业务逻辑和 UI 代码，通过跨平台层在各个操作系统上渲染应用。其承诺非常简单直接：一套代码库、两个平台，以及一条从构思到发布更高效的途径。</p>
    </chapter>
    <chapter title="灵活的代码共享（Kotlin Multiplatform）" id="flexible-code-sharing">
      <p><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform (KMP)</a> 提供了更广泛的代码共享选项。它不要求“全有或全无”的抉择，而是使团队能够仅共享与自身产品相关的部分，同时保留构建完全原生体验的灵活性。</p>
      <!--![KMP 渐进式采用示意图：共享部分逻辑且不共享 UI、共享全部逻辑且不共享 UI、共享逻辑和 UI](kmp-graphic.png){width="700"}-->
      <img src="kmp-graphic.png" alt="KMP 渐进式采用示意图：共享部分逻辑且不共享 UI、共享全部逻辑且不共享 UI、共享逻辑和 UI" width="700"/>
      <a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg" alt="探索 Kotlin Multiplatform" width="600" style="block"/></a>
      <!--[![探索 Kotlin Multiplatform](discover-kmp.svg){width="600" style="block"}](https://www.jetbrains.com/kotlin-multiplatform/)-->
      <p>在接下来的部分中，我们将了解这三种方案在实际项目中的运作方式，以及它们对日常开发意味着什么。</p>
    </chapter>
  </chapter>
  <chapter title="面向 Android 与 iOS 的纯原生开发" id="fully-native-development-for-android-and-ios">
    <p>纯原生开发涉及创建两个独立的应用：一个使用 Apple 的工具针对 iOS，另一个使用 Google 的工具针对 Android。每个平台都有自己的代码库、开发流水线和发布流程。在实践中，您实际上是在构建两个解决相同问题但存在于不同生态系统中的产品。</p>
    <p>这种方案的主要优势在于<b>平台保真度</b>。原生应用直接使用平台的 UI 框架、交互模式和无障碍技术，从而更容易开发出在每个设备上都令人感觉良好的体验。由于中间没有抽象层，动画、手势和导航均能如预期工作，且没有性能开销。</p>
    <p>另一个主要优势是<b>能够快速访问平台 API</b>。当 Apple 或 Google 推出新的系统功能、SDK 或硬件功能时，原生应用可以立即将其融入其中。无需等待跨平台层跟进并暴露这些 API，这对于需要尖端操作系统功能或深度系统集成的产品尤为重要。</p>
    <chapter title="考量因素" id="native-considerations">
      <p>其中的权衡之一是<b>维护成本增加</b>。两套代码库不可避免地会导致在功能开发、错误修复、测试和长期演进中产生冗余工作。维护两套代码库还需要为每个平台雇用专门人才，这会增加成本，并拖慢需要同时在所有平台上实施的改进。</p>
      <p>当平台特有的 UX 是关键差异化因素、您希望尽早或深入访问操作系统功能，或者您已经拥有成熟且独立的 iOS 和 Android 团队时，原生开发是非常强力的选择。对于共享逻辑有限但对 UI、性能或硬件集成要求极高的产品，它也是一个理想的解决方案。</p>
    </chapter>
  </chapter>
  <chapter title="跨平台移动开发框架" id="frameworks-for-cross-platform-mobile-development">
    <p>跨平台框架在跨平台开发中采用了一种直接的方案：它们不再创建两个不同的界面，而是使用单一渲染层来驱动 iOS 和 Android 上的应用。团队只需创建一套 UI 组件和一个大致通用的应用层，框架会将其转换为每个平台都可以显示和交互的内容。在实践中，用户界面就像业务逻辑一样具备可复用性。</p>
    <p>最明显的优势是<b>提高了 UI 代码的复用率</b>。大块代码（有时甚至绝大部分代码）都可以包含在单个代码库中。这使得在两个平台上保持功能一致并同时推出更新变得容易得多。因此，团队通常可以更快地实现 iOS 与 Android 之间的功能对齐，因为新功能、修复和 UI 升级通常只需实现一次。</p>
    <p>当<b>一致性和交付速度比细粒度的平台特性更重要</b>时，这种范式尤其具有吸引力。统一的 UI 层消除了各平台团队之间的协作开销，同时也简化了规划、测试和发布管理。从产品角度来看，它还降低了某个平台在功能或视觉设计上落后于另一平台的风险。</p>
    <chapter title="考量因素" id="cross-platform-considerations">
      <p>然而，跨平台框架也伴随着<b>抽象带来的权衡</b>。渲染层位于您的代码与操作系统之间，因此您并非直接使用平台的 UI 框架。尽管这种抽象抹平了许多差异，但它可能会使某些原生行为、交互或边缘情况更难以定义或调优。当您需要超出该抽象所提供的能力时，通常必须下沉到平台专有代码中。</p>
      <p>此外还存在<b>生态系统和插件依赖</b>。新操作系统功能、设备功能和第三方 SDK 依赖于框架及其配套工具链的支持。如果某项功能尚未提供，团队可能不得不等待、构建自定义连接器，或者调整他们的路线图。</p>
      <p>简而言之，跨平台框架针对跨平台复用和同步进行了优化，既有明显的优势，也有结构上的局限性。</p>
    </chapter>
  </chapter>
  <chapter title="Kotlin Multiplatform：灵活的代码共享" id="kotlin-multiplatform-flexible-code-sharing">
    <p>Kotlin Multiplatform 更像是一系列可选方案，而非单一的架构选择。它不要求对共享代码库做出“全有或全无”的承诺。团队可以自行决定共享哪些代码以及何时共享。</p>
    <p>在这一光谱的一端，Kotlin Multiplatform 生态系统中的声明式 UI 框架 <a href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a> 允许团队跨多个平台共享用户界面。当项目能够受益于统一的设计系统、一致的交互模式以及跨 iOS 和 Android 的单一呈现层，同时仍能编译为原生目标时，这将非常有用。在这种配置下，屏幕、导航和 UI 状态位于共享代码中，而每个平台保留各自的应用程序入口点以及特定于操作系统的集成。</p>
    <a href="https://kotlinlang.org/compose-multiplatform/"><img src="explore-compose.svg" alt="探索 Compose Multiplatform" width="500"/></a>
    <p>您可以将共享限制在系统中定义明确的小部分内，例如定价引擎、验证模块或同步策略，这些部分需要在两个平台上表现出完全一致的行为。这实现了渐进式采用：团队可以从单个共享模块开始，评估其影响，并随着时间推移逐步扩大范围。共享代码与平台专属代码之间的边界可以随着需求的变化而调整。</p>
    <p>对于具备 Kotlin 经验的团队来说，这是一个符合逻辑的选择。Android 保持使用 Kotlin，iOS 通过使用 Swift 或 SwiftUI 保持原生。其目标不是最大化代码共享，而是按需共享代码以降低成本或风险，同时不对产品决策造成约束。</p>
    <p>在实践中，Kotlin Multiplatform 并不是在原生与跨平台之间做单选题。它的核心在于保持架构的灵活性，仅在能够带来清晰、切实的价值时才共享代码。</p>
    <a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-success-stories.svg" alt="了解 Kotlin Multiplatform 成功案例" width="500"/></a>
    <chapter title="考量因素" id="flexible-considerations">
      <list>
        <li><b>需要清晰的架构边界：</b>团队需要确定哪些属于共享代码，哪些属于平台代码，这增加了一定的架构规划工作。</li>
        <li><b>跨平台协作协调：</b>共享模块意味着 Android 和 iOS 团队需要在发布周期和共享逻辑的变更上保持步调一致。</li>
        <li><b>生态系统的成熟度因用例而异：</b>某些库或集成可能仍需要特定于平台的实现。</li>
      </list>
    </chapter>
  </chapter>
  <chapter title="对比原生开发、跨平台框架与 Kotlin Multiplatform" id="comparing-native-cross-platform-frameworks-and-kotlin-multiplatform">
    <p>下表总结了原生开发、跨平台框架和 Kotlin Multiplatform 之间的主要差异。</p>
    <table style="both">
      <tr>
        <td></td>
        <td>纯原生开发</td>
        <td>跨平台框架（Flutter、React Native）</td>
        <td>灵活的代码共享（Kotlin Multiplatform）</td>
      </tr>
      <tr>
        <td>代码共享</td>
        <td width="250">无</td>
        <td width="250">共享大部分或全部代码</td>
        <td width="250">按需选择：从小模块到应用的大部分内容</td>
      </tr>
      <tr>
        <td>UI 策略</td>
        <td>每个平台完全原生（SwiftUI/UIKit、Compose/Views）</td>
        <td>单一共享 UI 层，渲染或桥接到原生</td>
        <td>既可完全采用原生 UI，也可通过 Compose Multiplatform 共享 UI</td>
      </tr>
      <tr>
        <td>API 访问</td>
        <td>完全且即时访问所有平台 API</td>
        <td>间接访问，通过插件/桥接</td>
        <td>通过平台层完全访问；共享代码保持与平台无关</td>
      </tr>
      <tr>
        <td>最适合场景</td>
        <td>看重平台特定 UX、性能或深度操作系统特性的应用</td>
        <td>优先考虑单代码库以及更快实现跨平台功能对齐的团队</td>
        <td>希望获得原生 UX 但又想减少业务逻辑重复的团队</td>
      </tr>
      <tr>
        <td>主要权衡</td>
        <td>业务逻辑重复，开发与维护成本更高</td>
        <td>对原生 UX 控制力较弱，且依赖框架/插件生态系统</td>
        <td>需要清晰的架构边界和一定的跨平台协调</td>
      </tr>
    </table>
    <p>借助 Kotlin Multiplatform，团队可以选择共享哪些内容以及何时共享。您可以从小处着手，仅共享业务逻辑或一部分 UI，然后随着时间推移逐步集成更多内容。这使得共享变得渐进且可逆，而不是一次性的押注，从而将架构变成一项灵活演进的决策，而非一成不变的束缚。</p>
    <p>您可以通过以下对比文章更深入地了解 Kotlin Multiplatform：<a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-flutter.html">Kotlin Multiplatform 与 Flutter</a> 以及 <a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-react-native.html">Kotlin Multiplatform 与 React Native</a>。</p>
  </chapter>
  <chapter title="如何为 Android 与 iOS 应用选择合适的方案"
           id="how-to-choose-the-right-approach">
    <p>在纯原生开发与不同跨平台解决方案之间做出抉择是一项关键的架构决策。</p>
    <chapter title="平台原生 UX 的重要性" id="importance-of-platform-native-ux">
      <p>首先需要考虑的维度是平台原生 UX 的重要性。如果您的产品依赖于对平台规范的严格遵循、专门的交互或深度的操作系统集成，那么保持对原生 UI 完全控制的方案可以降低长期风险。如果平台之间的视觉与交互差异不太重要，那么采用共享 UI 层以换取更高的复用率可能是一个合理的权衡。</p>
    </chapter>
    <chapter title="所需的逻辑共享程度" id="degree-of-logic-sharing-required">
      <p>另一个考量是所需的逻辑共享程度。某些产品需要跨平台采用相似的业务规则、数据模型和工作流，而其他产品则能从共享大部分 UI 层中受益。您和您的团队需要明确系统中哪些组件必须表现一致，哪些组件预期存在差异。这有助于防止共享不足（重复实现关键逻辑）和过度共享（强行制造不必要的同质化）。</p>
    </chapter>
    <chapter title="架构决策的可逆性" id="reversibility-of-architectural-decisions">
      <p>架构决策的可逆性是另一个重要考量。某些选择会将您绑定到特定的结构中，以后更改的成本会非常高昂，尤其是当 UI 与底层功能紧密交织在一起时。允许您逐步调整通用代码与平台专有代码之间边界的架构，能够降低未来转型和重构的成本。</p>
    </chapter>
    <chapter title="预期的产品生命周期与演进" id="expected-product-lifespan-and-evolution">
      <p>最后，请考虑产品预期的生命周期和演化方向。对于将经历重大变更、持续添加功能或适配新平台功能的产品，职责清晰分离且依赖受限的设计会使其获益匪浅。目标不是立即实现复用最大化，而是选择一种在产品成长和演进过程中使变更保持可控的方法。</p>
    </chapter>
  </chapter>
  <chapter title="双平台开发中的常见错误" id="common-mistakes-in-dual-platform-development">
    <chapter title="将各平台视为完全相同" id="treating-platforms-as-identical">
      <p>最常见的错误之一是将所有平台视为完全相同。iOS 和 Android 拥有不同的用户预期、系统行为和技术限制。在两个平台上使用相同的交互模式或流程可能会使各处的体验都显得有些别扭，即便功能上做到了对齐。功能上的一致性远比视觉或行为上的千篇一律更为重要。</p>
    </chapter>
    <chapter title="不考虑 UX 而过度共享 UI" id="oversharing-ui-without-ux-consideration">
      <p>另一个常见问题是在不考虑 UX 影响的情况下过度共享 UI。共享屏幕和组件虽然可以缩短开发时间，但也可能抹平平台规范，并限制原生交互模式的使用。当用户界面变得过于通用时，产品在易用性、无障碍功能和长期精细度方面都会受到影响。</p>
    </chapter>
    <chapter title="低估维护成本" id="underestimating-maintenance-costs">
      <p>团队往往会低估维护成本。双平台应用所带来的不仅仅是测试和发布工作的加倍；它们还会增加协调开销、暴露更多边缘用例，并扩大需要支持的操作系统版本和设备范围。忽视这一现实将导致发布流程薄弱，且技术债务不断增加。</p>
    </chapter>
    <chapter title="受困于不可逆的架构" id="locking-into-irreversible-architecture">
      <p>采用不可逆的架构是另一个结构性错误。根据所选方案的不同，日后若改变主意重新划分哪些应该共享、哪些应该归为平台专有，可能会付出沉重代价。当产品方向或平台需求发生变化时，这些僵化的边界会把常规的演进演变成大规模的重构工程。</p>
    </chapter>
    <chapter title="忽视团队专业技能" id="ignoring-team-expertise">
      <p>最后，忽视团队的专业技术积累会导致不必要的摩擦。一套纸面上看似出色的架构，如果与构建者的技能、经验和工作流不匹配，在实践中就可能会失败。持续稳定的开发速度通常是通过使技术选型契合团队的实际工作流来实现的，而不是背道而驰。</p>
    </chapter>
  </chapter>
  <chapter title="常见问题解答" id="faq">
    <p><b>问：我可以从单个代码库创建 Android 和 iOS 应用吗？</b></p>
    <p><b>答：</b>可以，取决于您采用的方法，您可以从同一个代码库为这两个平台进行构建。Kotlin Multiplatform 允许您自由选择共享的内容。您可以同时共享逻辑和 UI、在共享逻辑的同时保持 UI 完全原生，或者仅共享一部分逻辑。</p>
    <p><b>问：跨平台是否优于原生开发？</b></p>
    <p><b>答：</b>这两种方案没有绝对的优劣之分，它们针对不同的目标进行了优化。跨平台解决方案通常可以减少重复并加快跨平台功能对齐，而原生开发则提供了对平台行为和用户体验的完全控制。正确的选择取决于原生 UX、性能特征以及特定平台集成对您的项目有多重要。</p>
    <p><b>问：使用 Kotlin Multiplatform 可以共享什么？</b></p>
    <p><b>答：</b>借助 Kotlin Multiplatform，您可以自主选择共享的内容。您可以将 Kotlin 与 Compose Multiplatform 结合使用，共享高达 100% 的应用代码（包括 UI），同时仍可集成原生 API。或者，您可以仅共享逻辑，而保持各平台的 UI 原生化。Kotlin Multiplatform 允许您共享从精准的小模块到整个应用组件的所有内容。领域模型、业务规则、网络请求、缓存和状态管理都是可以共享的代码示例。</p>
    <p><b>问：Kotlin Multiplatform 是否已具备生产就绪性？</b></p>
    <p><b>答：</b>是的，众多团队已在生产环境中使用 Kotlin Multiplatform 来共享业务逻辑，并在某些情况下共享 UI。其核心工具链和语言支持十分稳定，而特定库和用例的成熟度各有不同。正如面对任何架构决策一样，根据产品的技术和组织需求进行验证至关重要。</p>
    <p><b>问：我可以先从原生开发开始，之后再采用 Kotlin Multiplatform 吗？</b></p>
    <p><b>答：</b>可以，Kotlin Multiplatform 就是专为渐进式采用而设计的——您可以在现有原生项目中引入共享模块，而无需重写现有内容，然后随着团队建立信心并看到明确收益，再逐步扩大共享代码的范围。</p>
    <p><b>问：使用 Kotlin Multiplatform 构建 iOS 应用需要 Mac 吗？</b></p>
    <p><b>答：</b>是的，由于 Apple 工具链的限制，构建和运行 Kotlin Multiplatform 项目的 iOS 部分需要一台安装了 Xcode 的 macOS 设备。Android、桌面、Web 和服务器目标均可在 Windows 和 Linux 上开发。有关完整的环境搭建说明，请参阅 <a href="https://kotlinlang.org/docs/multiplatform/quickstart.html">Kotlin Multiplatform 快速入门</a>指南。</p>
    <p><b>问：Kotlin Multiplatform 与 Flutter 等跨平台框架有何不同？</b></p>
    <p><b>答：</b>像 Flutter 这样的跨平台框架使用单一共享渲染层来处理 UI 和逻辑。Kotlin Multiplatform 则采用了不同的方法——它允许团队选择性地仅共享对自身产品有意义的部分，因此 iOS 可以保留纯原生体验（使用 Swift 或 SwiftUI），同时仅共享用 Kotlin 编写的业务逻辑。有关详细的对比分析，请参阅 <a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-flutter.html">Kotlin Multiplatform 与 Flutter</a>。</p>
    <a href="get-started.topic">
      <img src="get-started-with-kmp.svg"
           alt="开始使用 Kotlin Multiplatform"
           width="500"/>
    </a>
  </chapter>
  <chapter title="术语表" id="glossary">
    <deflist>
      <def title="Compose Multiplatform">
        Kotlin Multiplatform 生态系统中的声明式 UI 框架，用于跨平台共享用户界面。
      </def>
      <def title="共享模块">
        Kotlin Multiplatform 代码库的一部分，包含通用逻辑以及可选的共享 UI，可跨多个平台复用以减少代码重复。
      </def>
      <def title="渐进式采用">
        从小型共享模块开始，随着时间的推移逐步扩充共享代码量，而不是预先进行彻底的架构重写。
      </def>
      <def title="插件或桥接依赖">
        跨平台框架依赖插件或桥接来访问原生平台 API，而非直接调用它们。
      </def>
    </deflist>
  </chapter>
  <chapter title="结语" id="conclusion">
    <p>构建 Android 和 iOS 应用并没有唯一的正确方法。关键在于将其视为架构决策，而非工具偏好。平台原生 UX 需求、业务逻辑的一致性要求以及未来变更的成本，应当指引您在何处划定共享代码与平台专属代码之间的界限。</p>
    <p>与其追求最大化复用，不如追求适应性。像 Kotlin Multiplatform 这种允许您随着时间调整共享内容的方案，在产品演进过程中往往具有更强的生命力。正确的选择不仅能支持当下的目标，还能让未来的变更保持可控。</p>
  </chapter>
</topic>