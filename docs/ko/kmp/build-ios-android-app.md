<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd" id="build-ios-android-app" title="Android 및 iOS 앱 구축 방법(및 Kotlin Multiplatform을 사용해야 하는 시점)">
  <tldr>
    <p>개발 방식을 선택할 때는 제품에 있어 네이티브 사용자 경험이 얼마나 중요한지, 그리고 플랫폼 간에 비즈니스 로직이 얼마나 동일하게 동작해야 하는지를 고려해야 합니다.</p>
    <p>제품이 얼마나 발전할 것으로 예상되는지, 그리고 아키텍처를 얼마나 쉽게 변경할 수 있는지 고려하세요.</p>
  </tldr>
  <web-summary>Android 및 iOS 앱을 구축하는 방법을 살펴보고, 아키텍처와 프레임워크를 비교하며, Kotlin Multiplatform이 적합한 영역을 확인해 보세요.</web-summary>
  <p>iOS와 Android 모두를 대상으로 개발할 때 가장 먼저 마주하는 주요 결정은 바로 아키텍처에 관한 것입니다. 완전히 네이티브 방식으로 갈 것인가, 아니면 크로스 플랫폼 방식을 사용해 코드를 공유할 것인가? 이 선택은 출시 기간(time-to-market), 비용, 그리고 시간이 지남에 따라 팀이 직면하게 될 복잡성의 수준에 영향을 미칩니다. 네이티브 개발은 플랫폼 제어력과 완성도를 극대화하지만, 두 개의 코드베이스를 유지 관리해야 합니다. <a href="cross-platform-mobile-development.topic">크로스 플랫폼(Cross-platform)</a>은 공유 로직을 통해 더 빠른 배포와 비용 절감을 약속하지만, 성능, 유연성 및 장기적인 유지보수성에 대한 타당한 우려도 수반합니다.</p>
  <p>이는 단순한 이론적 논쟁이 아닙니다. <a href="https://devecosystem-2025.jetbrains.com/">개발자 에코시스템 현황 2025(State of Developer Ecosystem 2025)</a>에 따르면, 크로스 플랫폼 및 코드 공유 기술의 사용은 2024년과 2025년 사이에 두 배 이상 증가했습니다. 이는 네이티브 수준의 품질 경험을 유지하면서 코드를 재사용할 방법을 찾는 팀이 점점 더 많아지고 있음을 시사합니다.</p>
  <!--![KMP usage increased from 7% in 2024 to 18% in 2025 among respondents to the last two Developer Ecosystem surveys](kmp-growth-deveco.svg){width=700}-->
  <img src="kmp-growth-deveco.svg" alt="지난 두 차례의 개발자 에코시스템 설문조사 응답자 중 KMP 사용률이 2024년 7%에서 2025년 18%로 증가함" width="700"/>
  <p>이 글에서는 네이티브 방식과 크로스 플랫폼 방식을 실무적인 관점에서 살펴보겠습니다. 만능 해결책(one-size-fits-all)을 제시하기보다는, 계획 수립, 아키텍처, 제품 제공 과정에서 팀들이 마주하는 트레이드오프(trade-off)를 짚어볼 것입니다. 이를 통해 보다 명확한 비교 기준을 얻고, 여러분의 제품, 팀, 제약 사항에 가장 적합한 옵션을 선택하는 데 필요한 기반을 마련할 수 있을 것입니다.</p>
  <chapter title="Android 및 iOS 앱 구축 방법: 세 가지 주요 아키텍처 옵션"
           id="main-architecture-options">
    <p>iOS와 Android 모두에 출시하기로 결정했다면, 다음 전략적 고려 사항은 플랫폼 전반의 개발 구조를 어떻게 설계할 것인가입니다. 이 결정은 시간이 지남에 따라 앱을 빌드, 배포 및 발전시키는 방식에 영향을 미칩니다.</p>
    <chapter title="완전 네이티브 개발" id="fully-native-development">
      <p>완전 네이티브 개발은 iOS와 Android를 서로 다른 제품으로 취급합니다. 각 플랫폼의 네이티브 언어, UI 시스템, SDK를 사용하여 Apple 도구 및 프레임워크로 하나의 앱을 만들고 Google 도구 및 프레임워크로 다른 앱을 만듭니다. 두 코드베이스는 아이디어와 디자인을 공유할 수는 있지만 기술적으로는 완전히 분리되어 있으며, 각 플랫폼은 자체 생태계와 릴리스 주기 내에서 발전합니다.</p>
    </chapter>
    <chapter title="크로스 플랫폼 프레임워크(Flutter, React Native 등)" id="cross-platform-frameworks">
      <p>Flutter, React Native와 같은 <a href="cross-platform-frameworks.topic">크로스 플랫폼 프레임워크</a>는 단일 코드베이스를 중심으로 개발을 통합하는 것을 목표로 합니다. 이 방식을 사용하면 비즈니스 로직과 UI 코드를 모두 공유할 수 있으며, 크로스 플랫폼 레이어가 운영체제 전반에 걸쳐 앱을 렌더링합니다. 약속하는 바는 명확합니다. 하나의 코드베이스, 두 개의 플랫폼, 그리고 아이디어에서 출시까지의 더 효율적인 경로입니다.</p>
    </chapter>
    <chapter title="유연한 코드 공유(Kotlin Multiplatform)" id="flexible-code-sharing">
      <p><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform(KMP)</a>은 더욱 폭넓은 코드 공유 옵션을 제공합니다. '전부 아니면 전무(all-or-nothing)'식의 결정을 요구하는 대신, 완전한 네이티브 경험을 구축할 수 있는 유연성을 유지하면서 제품에 적합한 부분만 선택적으로 공유할 수 있도록 해줍니다.</p>
      <!--![Illustration of gradual KMP adoption: share part of logic and none of the UI, share all logic without UI, share logic and UI](kmp-graphic.png){width="700"}-->
      <img src="kmp-graphic.png" alt="점진적인 KMP 도입 일러스트: 로직 일부만 공유하고 UI는 공유하지 않음, UI 없이 모든 로직 공유, 로직과 UI 모두 공유" width="700"/>
      <a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg" alt="Kotlin Multiplatform 살펴보기" width="600" style="block"/></a>
      <!--[![Discover Kotlin Multiplatform](discover-kmp.svg){width="600" style="block"}](https://www.jetbrains.com/kotlin-multiplatform/)-->
      <p>다음 섹션에서는 이러한 세 가지 방식이 실제 프로젝트에서 어떻게 작동하며, 일상적인 개발 작업에 어떤 의미를 갖는지 살펴보겠습니다.</p>
    </chapter>
  </chapter>
  <chapter title="Android 및 iOS를 위한 완전 네이티브 개발" id="fully-native-development-for-android-and-ios">
    <p>완전 네이티브 개발은 Apple 도구를 사용하는 iOS용 앱과 Google 도구를 사용하는 Android용 앱이라는 두 개의 별도 애플리케이션을 제작하는 방식입니다. 각 플랫폼은 자체 코드베이스, 개발 파이프라인, 릴리스 프로세스를 갖습니다. 사실상 동일한 문제를 해결하지만 서로 다른 생태계에 존재하는 두 개의 제품을 만드는 셈입니다.</p>
    <p>이 접근 방식의 주요 이점은 <b>플랫폼 충실도(platform fidelity)</b>입니다. 네이티브 앱은 플랫폼의 UI 프레임워크, 인터랙션 패턴, 접근성 기술을 직접 사용하므로 각 기기에서 자연스럽게 느껴지는 경험을 개발하기가 더 쉽습니다. 중간에 추상화 계층이 없기 때문에 애니메이션, 제스처, 내비게이션이 성능 저하 없이 의도한 대로 동작합니다.</p>
    <p>또 다른 큰 장점은 <b>플랫폼 API에 신속하게 접근</b>할 수 있다는 점입니다. Apple이나 Google이 새로운 시스템 기능, SDK, 하드웨어 성능을 도입할 때, 네이티브 앱은 이를 즉시 통합할 수 있습니다. 크로스 플랫폼 레이어가 업데이트되어 해당 API를 노출할 때까지 기다릴 필요가 없으며, 이는 최신 OS 기능이나 깊은 시스템 통합이 필요한 제품에 중요합니다.</p>
    <chapter title="고려 사항" id="native-considerations">
      <p>트레이드오프 중 하나는 <b>유지보수 비용의 증가</b>입니다. 두 개의 코드베이스는 기능 개발, 버그 수정, 테스트 및 장기적인 발전 과정에서 필연적으로 중복된 노력을 초래합니다. 또한 두 개의 코드베이스를 유지 관리하려면 각 플랫폼별 전문가를 채용해야 하므로 비용이 증가하고, 모든 플랫폼에 한 번에 적용해야 하는 개선 사항의 진행 속도가 느려집니다.</p>
      <p>네이티브 개발은 플랫폼 고유의 UX가 핵심 차별화 요소이거나, OS 기능에 대한 빠른 접근이나 심층적인 접근이 필요하거나, 이미 성숙하고 독립적인 iOS 및 Android 팀이 있는 경우에 강력한 선택지입니다. 공유 로직은 적지만 UI, 성능 또는 하드웨어 통합 요구 사항이 높은 제품에도 좋은 솔루션입니다.</p>
    </chapter>
  </chapter>
  <chapter title="크로스 플랫폼 모바일 개발을 위한 프레임워크" id="frameworks-for-cross-platform-mobile-development">
    <p>크로스 플랫폼 프레임워크는 크로스 플랫폼 개발에 대해 직관적인 접근 방식을 취합니다. 두 개의 서로 다른 인터페이스를 만드는 대신, 단일 렌더링 레이어를 사용하여 iOS와 Android 모두에서 앱을 구동합니다. 팀은 단일 세트의 UI 컴포넌트와 전반적으로 일관된 애플리케이션 레이어를 작성하고, 프레임워크는 이를 각 플랫폼이 표시하고 상호 작용할 수 있는 형태로 변환합니다. 실제로 비즈니스 로직만큼이나 사용자 인터페이스도 재사용이 가능해집니다.</p>
    <p>가장 분명한 장점은 <b>UI 코드 재사용성 증가</b>입니다. 상당 부분의 코드(때로는 대부분의 코드)가 단일 코드베이스에 포함될 수 있습니다. 이를 통해 기능을 일치시키고 두 플랫폼에 동시에 업데이트를 배포하기가 훨씬 쉬워집니다. 그 결과 새로운 기능, 버그 수정, UI 업그레이드가 대개 한 번만 구현되므로 팀은 iOS와 Android 간의 기능적 동등성(parity)을 더 빠르게 달성할 수 있습니다.</p>
    <p>이 패러다임은 세밀한 플랫폼별 특성보다 <b>일관성과 배포 속도가 더 중요할 때</b> 특히 매력적입니다. 통합된 UI 레이어는 플랫폼 팀 간의 협업 오버헤드를 없애는 동시에 계획, 테스트, 릴리스 관리를 단순화합니다. 제품 관점에서는 한 플랫폼이 기능이나 시각적 디자인 측면에서 다른 플랫폼보다 뒤처질 위험도 줄여줍니다.</p>
    <chapter title="고려 사항" id="cross-platform-considerations">
      <p>그러나 크로스 플랫폼 프레임워크에는 <b>추상화에 따른 트레이드오프</b>가 따릅니다. 렌더링 레이어가 코드와 운영체제 사이에 위치하므로 플랫폼 UI 프레임워크와 직접 작업하지 않습니다. 이러한 추상화는 많은 차이점을 완화해 주지만, 특정 네이티브 동작, 인터랙션 또는 엣지 케이스를 정의하거나 튜닝하기 어렵게 만들 수 있습니다. 추상화가 제공하는 범위를 넘어서야 할 때는 플랫폼별 코드로 직접 내려가야 하는 경우가 빈번합니다.</p>
      <p>또한 <b>생태계 및 플러그인에 대한 의존성</b>도 존재합니다. 새로운 OS 기능, 디바이스 성능, 서드파티 SDK는 프레임워크와 관련 도구의 지원을 받습니다. 아직 지원되지 않는 기능이 있다면 팀은 지원을 기다리거나, 커스텀 커넥터를 직접 구축하거나, 로드맵을 조정해야 할 수 있습니다.</p>
      <p>요컨대 크로스 플랫폼 프레임워크는 크로스 플랫폼 재사용과 동기화에 최적화되어 있으며, 뚜렷한 이점과 함께 구조적인 한계도 지니고 있습니다.</p>
    </chapter>
  </chapter>
  <chapter title="Kotlin Multiplatform: 유연한 코드 공유" id="kotlin-multiplatform-flexible-code-sharing">
    <p>Kotlin Multiplatform은 단일한 아키텍처 선택지라기보다는 폭넓은 선택의 스펙트럼처럼 작동합니다. 코드베이스 공유에 대해 전면적인 결단을 요구하지 않습니다. 팀은 코드의 어떤 부분을 공유하고, 언제 공유할지 스스로 결정할 수 있습니다.</p>
    <p>이 스펙트럼의 한쪽 끝에는 Kotlin Multiplatform 생태계 내의 선언형 UI 프레임워크인 <a href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a>이 있어, 팀이 여러 플랫폼에서 사용자 인터페이스를 공유할 수 있도록 지원합니다. 이는 프로젝트가 통합된 디자인 시스템, 일관된 인터랙션 패턴, iOS와 Android 전반의 단일 프레젠테이션 레이어를 활용하면서도 네이티브 타깃으로 컴파일되는 이점을 누리고자 할 때 유용할 수 있습니다. 이 구성에서는 화면, 내비게이션, UI 상태가 공유 코드에 위치하며, 각 플랫폼은 자체 애플리케이션 진입점과 OS 고유의 통합 방식을 유지합니다.</p>
    <a href="https://kotlinlang.org/compose-multiplatform/"><img src="explore-compose.svg" alt="Compose Multiplatform 살펴보기" width="500"/></a>
    <p>두 플랫폼에서 동일한 동작이 요구되는 가격 책정 엔진, 유효성 검사 모듈, 동기화 정책 등 명확하게 정의된 시스템의 일부분으로만 공유를 제한할 수도 있습니다. 이를 통해 점진적인 도입이 가능합니다. 팀은 단일 공유 모듈로 시작하여 그 효과를 측정한 뒤 시간이 지남에 따라 확장해 나갈 수 있습니다. 공유 코드와 플랫폼별 코드 간의 경계는 요구 사항의 변화에 맞춰 조정될 수 있습니다.</p>
    <p>이는 Kotlin 경험이 있는 팀에게 매우 합리적인 선택입니다. Android는 Kotlin으로 유지되고, iOS는 Swift나 SwiftUI를 사용하여 네이티브로 유지됩니다. 목표는 코드 공유를 극대화하는 것이 아니라, 제품에 대한 결정을 제약하지 않으면서 비용이나 위험을 낮추는 데 필요한 만큼만 코드를 공유하는 것입니다.</p>
    <p>실제로 Kotlin Multiplatform은 네이티브와 크로스 플랫폼 중 하나를 양자택일하는 것이 아닙니다. 아키텍처를 유연하게 유지하고, 명확하고 실질적인 가치를 제공하는 영역에서만 코드를 공유하는 방식입니다.</p>
    <a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-success-stories.svg" alt="Kotlin Multiplatform 성공 사례 살펴보기" width="500"/></a>
    <chapter title="고려 사항" id="flexible-considerations">
      <list>
        <li><b>명확한 아키텍처 경계 필요:</b> 팀은 공유 코드와 플랫폼 코드에 각각 무엇을 둘지 결정해야 하므로 어느 정도의 아키텍처 계획 수립이 요구됩니다.</li>
        <li><b>크로스 플랫폼 조율:</b> 공유 모듈을 사용한다는 것은 Android 팀과 iOS 팀이 릴리스 및 공유 로직 변경 사항에 대해 보조를 맞춰야 함을 의미합니다.</li>
        <li><b>사용 사례별 생태계 성숙도 차이:</b> 일부 라이브러리나 연동 기능은 여전히 플랫폼별 구현이 필요할 수 있습니다.</li>
      </list>
    </chapter>
  </chapter>
  <chapter title="네이티브, 크로스 플랫폼 프레임워크, Kotlin Multiplatform 비교" id="comparing-native-cross-platform-frameworks-and-kotlin-multiplatform">
    <p>다음 표는 네이티브 개발, 크로스 플랫폼 프레임워크, Kotlin Multiplatform 간의 주요 차이점을 요약한 것입니다.</p>
    <table style="both">
      <tr>
        <td></td>
        <td>완전 네이티브 개발</td>
        <td>크로스 플랫폼 프레임워크 (Flutter, React Native)</td>
        <td>유연한 코드 공유 (Kotlin Multiplatform)</td>
      </tr>
      <tr>
        <td>코드 공유</td>
        <td width="250">없음</td>
        <td width="250">대부분 또는 모든 코드 공유</td>
        <td width="250">선택적 공유: 작은 모듈부터 앱의 대부분까지</td>
      </tr>
      <tr>
        <td>UI 전략</td>
        <td>각 플랫폼별 완전 네이티브 (SwiftUI/UIKit, Compose/Views)</td>
        <td>네이티브로 렌더링되거나 브리지되는 단일 공유 UI 레이어</td>
        <td>완전 네이티브 UI 또는 Compose Multiplatform을 통한 공유 UI</td>
      </tr>
      <tr>
        <td>API 접근</td>
        <td>모든 플랫폼 API에 대해 완전하고 즉각적인 접근</td>
        <td>플러그인/브리지를 통한 간접 접근</td>
        <td>플랫폼 레이어를 통한 완전한 접근; 공유 코드는 플랫폼에 독립적 유지</td>
      </tr>
      <tr>
        <td>가장 적합한 대상</td>
        <td>플랫폼별 UX, 성능 또는 심층 OS 연동이 중요한 앱</td>
        <td>단일 코드베이스와 플랫폼 간 빠른 기능 동등성을 우선시하는 팀</td>
        <td>네이티브 UX를 원하면서도 비즈니스 로직의 중복을 줄이고자 하는 팀</td>
      </tr>
      <tr>
        <td>주요 트레이드오프</td>
        <td>비즈니스 로직 중복, 높은 개발 및 유지보수 비용</td>
        <td>네이티브 UX에 대한 제어력 감소 및 프레임워크/플러그인 생태계 의존도</td>
        <td>명확한 아키텍처 경계와 일정 수준의 크로스 플랫폼 조율 필요</td>
      </tr>
    </table>
    <p>Kotlin Multiplatform을 사용하면 팀이 무엇을 언제 공유할지 선택할 수 있습니다. 비즈니스 로직이나 UI 일부 등 작은 단위부터 시작하여 시간이 지남에 따라 점진적으로 더 많은 부분을 통합해 갈 수 있습니다. 이를 통해 코드 공유는 일회성 도박이 아니라 점진적이고 되돌릴 수 있는 과정이 되며, 아키텍처는 고정된 약속이 아닌 유연하게 진화하는 결정이 됩니다.</p>
    <p>다음 비교 글에서 Kotlin Multiplatform에 대해 더 자세히 알아볼 수 있습니다: <a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-flutter.html">Kotlin Multiplatform 및 Flutter</a>, 그리고 <a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-react-native.html">Kotlin Multiplatform vs. React Native</a>.</p>
  </chapter>
  <chapter title="Android 및 iOS 앱에 적합한 접근 방식을 선택하는 방법"
           id="how-to-choose-the-right-approach">
    <p>완전 네이티브 개발과 다양한 크로스 플랫폼 솔루션 간의 선택은 핵심적인 아키텍처 결정입니다.</p>
    <chapter title="플랫폼 네이티브 UX의 중요성" id="importance-of-platform-native-ux">
      <p>첫 번째로 고려해야 할 측면은 플랫폼 네이티브 UX의 중요성입니다. 제품이 플랫폼 표준의 엄격한 준수, 특화된 인터랙션, 또는 심층적인 OS 통합에 의존한다면 완전한 네이티브 UI 제어력을 유지하는 접근 방식이 장기적인 위험을 줄여줍니다. 플랫폼 간의 시각적 및 인터랙션 차이가 덜 중요하다면 공유 UI 레이어를 도입하는 것이 재사용성을 높이기 위한 합리적인 트레이드오프가 될 수 있습니다.</p>
    </chapter>
    <chapter title="필요한 로직 공유 수준" id="degree-of-logic-sharing-required">
      <p>또 다른 고려 사항은 필요한 로직 공유의 수준입니다. 어떤 제품은 플랫폼 전반에 걸쳐 유사한 비즈니스 규칙, 데이터 모델, 워크플로가 필요한 반면, 어떤 제품은 UI 레이어의 주요 부분을 공유하는 데서 이점을 얻습니다. 여러분과 여러분의 팀은 시스템의 어떤 컴포넌트가 동일하게 작동해야 하고 어떤 부분이 달라져야 하는지 명확히 해야 합니다. 이는 공유 부족(중요 로직의 중복)과 과도한 공유(인위적인 동질화 강제)를 모두 방지하는 데 도움이 됩니다.</p>
    </chapter>
    <chapter title="아키텍처 결정의 가역성" id="reversibility-of-architectural-decisions">
      <p>아키텍처 결정의 가역성(reversibility, 되돌릴 수 있는 가능성) 또한 중요한 고려 사항입니다. 일부 옵션은 특정 구조에 얽매이게 하여 나중에 변경하는 데 많은 비용이 들게 만드는데, 특히 UI와 기본 기능이 떼려야 뗄 수 없이 결합되어 있는 경우에 그렇습니다. 공통 코드와 플랫폼별 코드 간의 경계를 점진적으로 이동할 수 있는 아키텍처는 향후 피벗(pivot) 및 리팩터링 비용을 낮춰줍니다.</p>
    </chapter>
    <chapter title="예상되는 제품 수명과 발전 방향" id="expected-product-lifespan-and-evolution">
      <p>마지막으로 제품의 예상 수명과 발전 방향을 고려하세요. 상당한 변화를 겪거나 기능을 추가하고 새로운 플랫폼 기능에 적응해야 하는 제품은 책임을 명확히 분리하고 종속성을 제한하는 설계를 채택할 때 이점을 얻습니다. 목표는 즉시 재사용성을 극대화하는 것이 아니라, 제품이 성장하고 변화함에 따라 변화를 관리하기 쉽게 만들어 주는 방식을 선택하는 것입니다.</p>
    </chapter>
  </chapter>
  <chapter title="듀얼 플랫폼 개발에서 흔히 발생하는 실수" id="common-mistakes-in-dual-platform-development">
    <chapter title="플랫폼을 동일하게 취급하는 것" id="treating-platforms-as-identical">
      <p>가장 흔한 실수 중 하나는 모든 플랫폼을 동일하게 취급하는 것입니다. iOS와 Android는 사용자 기대치, 시스템 동작, 기술적 제약이 서로 다릅니다. 두 플랫폼에서 동일한 인터랙션 패턴이나 흐름을 사용하면 기능적 동등성을 달성하더라도 모든 플랫폼에서 경험이 미묘하게 어색해질 수 있습니다. 기능적 일관성이 시각적 또는 동작적 동질성보다 중요합니다.</p>
    </chapter>
    <chapter title="UX 고려 없는 과도한 UI 공유" id="oversharing-ui-without-ux-consideration">
      <p>또 다른 흔한 문제는 UX에 미치는 영향을 고려하지 않고 UI를 과도하게 공유하는 것입니다. 화면과 컴포넌트를 공유하면 개발 시간을 단축할 수 있지만, 플랫폼 표준을 무너뜨리고 네이티브 인터랙션 패턴의 사용을 제한할 수도 있습니다. 사용자 인터페이스가 지나치게 일반화되면 사용성, 접근성 및 장기적인 완성도 측면에서 제품에 악영향을 미치게 됩니다.</p>
    </chapter>
    <chapter title="유지보수 비용 과소평가" id="underestimating-maintenance-costs">
      <p>팀들은 종종 유지보수 비용을 과소평가합니다. 듀얼 플랫폼 앱은 테스트와 릴리스 작업을 두 배로 늘리는 것 이상의 영향을 미칩니다. 조율 오버헤드를 가중시키고 더 많은 엣지 케이스를 노출하며 지원해야 하는 OS 버전과 기기의 범위를 넓힙니다. 이러한 현실을 무시하면 릴리스 프로세스가 취약해지고 기술 부채가 늘어나게 됩니다.</p>
    </chapter>
    <chapter title="되돌릴 수 없는 아키텍처에 얽매이는 것" id="locking-into-irreversible-architecture">
      <p>되돌릴 수 없는 아키텍처에 얽매이는 것도 구조적인 실수 중 하나입니다. 어떤 방식을 취하느냐에 따라 무엇을 공유하고 무엇을 플랫폼 전용으로 둘지에 대한 생각을 나중에 바꾸는 데 큰 비용이 들 수 있습니다. 제품의 방향성이나 플랫폼의 요구 사항이 변경될 때, 이러한 경직된 경계는 일상적인 개선 작업을 대규모 리팩터링 작업으로 변질시킵니다.</p>
    </chapter>
    <chapter title="팀의 전문성 간과" id="ignoring-team-expertise">
      <p>마지막으로 팀의 전문성을 간과하면 불필요한 마찰이 발생합니다. 서류상으로는 좋아 보이는 아키텍처라도 이를 구축하는 사람들의 기술, 경험, 워크플로와 일치하지 않으면 실제로는 실패할 수 있습니다. 지속 가능한 개발 속도는 기술 선택을 팀의 실제 워크플로와 맞서게 하는 것이 아니라 조화를 이루도록 할 때 달성됩니다.</p>
    </chapter>
  </chapter>
  <chapter title="자주 묻는 질문(FAQ)" id="faq">
    <p><b>Q: 단일 코드베이스로 Android 및 iOS 앱을 만들 수 있나요?</b></p>
    <p><b>A:</b> 네, 접근 방식에 따라 동일한 코드베이스에서 두 플랫폼을 모두 빌드할 수 있습니다.
      Kotlin Multiplatform을 사용하면 공유할 항목을 직접 선택할 수 있습니다. 로직과 UI를 모두 공유할 수도 있고,
      UI는 완전히 네이티브로 유지하면서 로직만 공유할 수도 있으며, 로직의 일부분만 공유할 수도 있습니다.</p>
    <p><b>Q: 크로스 플랫폼이 네이티브보다 더 나은가요?</b></p>
    <p><b>A:</b> 어느 한쪽이 보편적으로 더 낫다고 할 수는 없으며, 서로 다른 목표에 최적화되어 있습니다. 크로스 플랫폼
      솔루션은 중복을 줄이고 기능 동등성을 빠르게 달성하도록 돕지만, 네이티브 개발은 플랫폼 동작과 사용자 경험에 대한
      완전한 제어력을 제공합니다. 올바른 선택은 프로젝트에서 네이티브 UX, 성능 특성,
      플랫폼 고유의 통합이 얼마나 중요한지에 달려 있습니다.</p>
    <p><b>Q: Kotlin Multiplatform으로 무엇을 공유할 수 있나요?</b></p>
    <p><b>A:</b> Kotlin Multiplatform에서는 공유할 대상을 직접 선택할 수 있습니다. Kotlin과 Compose
      Multiplatform을 사용하여 UI를 포함한 앱 코드의 최대 100%를 공유하면서도 네이티브
      API와 연동할 수 있습니다. 또는 로직은 공유하되 UI는 네이티브로 유지할 수도 있습니다. Kotlin Multiplatform을 사용하면
      작고 구체적인 모듈부터 전체 애플리케이션 컴포넌트에 이르기까지 모든 것을 공유할 수 있습니다. 도메인 모델, 비즈니스 규칙,
      네트워킹, 캐싱, 상태 관리 등이 공유할 수 있는 코드의 대표적인 예입니다.</p>
    <p><b>Q: Kotlin Multiplatform은 프로덕션 환경에서 사용할 수 있나요?</b></p>
    <p><b>A:</b> 네, Kotlin Multiplatform은 수많은 팀에서 비즈니스 로직을 공유하고 특정한 경우에는
      UI까지 공유하는 등 프로덕션 환경에서 활발히 사용되고 있습니다. 핵심 도구와 언어 지원은 안정적으로 유지되고 있으며,
      특화된 라이브러리 및 사용 사례의 성숙도는 다양합니다. 여느 아키텍처 결정과 마찬가지로,
      제품의 기술적 및 조직적 요구 사항에 맞추어 검증하는 것이 중요합니다.</p>
    <p><b>Q: 네이티브 개발로 시작한 뒤 나중에 Kotlin Multiplatform을 도입할 수 있나요?</b></p>
    <p><b>A:</b> 네, Kotlin Multiplatform은 점진적 도입을 염두에 두고 설계되었습니다. 기존에 작성된 코드를
      다시 작성할 필요 없이 기존 네이티브 프로젝트에 공유 모듈을 도입할 수 있으며, 팀의 신뢰가 쌓이고
      이점이 분명해짐에 따라 공유 코드의 범위를 점진적으로 확장할 수 있습니다.</p>
    <p><b>Q: Kotlin Multiplatform으로 iOS 앱을 빌드하려면 Mac이 필요한가요?</b></p>
    <p><b>A:</b> 네, Apple의 도구 요구 사항으로 인해 Kotlin Multiplatform 프로젝트의 iOS 부분을 빌드하고 실행하려면
      Xcode가 설치된 macOS 머신이 필요합니다. Android, 데스크톱, 웹, 서버 타깃은
      Windows 및 Linux에서 개발할 수 있습니다. 전체 환경 설정 지침은
      <a href="https://kotlinlang.org/docs/multiplatform/quickstart.html">Kotlin Multiplatform 빠른 시작(quickstart)</a>
      가이드를 참조하세요.</p>
    <p><b>Q: Kotlin Multiplatform은 Flutter와 같은 크로스 플랫폼 프레임워크와 어떻게 다른가요?</b></p>
    <p><b>A:</b> Flutter와 같은 크로스 플랫폼 프레임워크는 UI와 로직 모두에 단일 공유 렌더링 레이어를 사용합니다.
      Kotlin Multiplatform은 다른 접근 방식을 취합니다. 팀이 제품에 적합한 부분만 선택적으로 공유할 수 있도록 지원하므로,
      Kotlin으로 작성된 비즈니스 로직만 공유하면서 iOS는 Swift나 SwiftUI를 사용하여 완전한 네이티브로 유지할 수 있습니다.
      자세한 일대일 비교는 <a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-flutter.html">Kotlin Multiplatform
        및 Flutter</a>를 참조하세요.</p>
    <a href="get-started.topic">
      <img src="get-started-with-kmp.svg"
           alt="Kotlin Multiplatform 시작하기"
           width="500"/>
    </a>
  </chapter>
  <chapter title="용어집(Glossary)" id="glossary">
    <deflist>
      <def title="Compose Multiplatform">
        플랫폼 전반에서 사용자 인터페이스를 공유하기 위한 Kotlin Multiplatform 생태계 내의 선언형 UI 프레임워크입니다.
      </def>
      <def title="Shared module (공유 모듈)">
        여러 플랫폼에서 재사용하여 코드 중복을 줄일 수 있도록 공통 로직과 선택적으로 공유 UI를 포함하는 Kotlin Multiplatform 코드베이스의 일부입니다.
      </def>
      <def title="Incremental adoption (점진적 도입)">
        초기에 완전한 아키텍처 재작성을 단행하는 대신, 작은 공유 모듈로 시작하여 시간이 지남에 따라 공유 코드의 양을 확장해 나가는 방식입니다.
      </def>
      <def title="Plugin or bridge dependency (플러그인 또는 브리지 의존성)">
        크로스 플랫폼 프레임워크가 네이티브 플랫폼 API를 직접 호출하는 대신 플러그인이나 브리지에 의존하여 접근하는 방식을 말합니다.
      </def>
    </deflist>
  </chapter>
  <chapter title="결론" id="conclusion">
    <p>Android와 iOS 앱을 구축하는 데 정답인 단 하나의 방법은 없습니다. 핵심은 이를 단순한 도구 선호도가 아닌 아키텍처 결정으로 다루는 것입니다. 플랫폼 네이티브 UX에 대한 요구 사항, 일관된 비즈니스 로직의 필요성, 향후 변경 비용을 고려하여 공유 코드와 플랫폼별 코드 사이의 경계를 어디에 둘지 결정해야 합니다.</p>
    <p>최대 재사용성에 최적화하기보다는 적응성에 최적화하세요. Kotlin Multiplatform처럼 시간이 지남에 따라 공유 대상을 조정할 수 있는 접근 방식은 제품이 발전함에 따라 더 잘 유지되는 경향이 있습니다. 올바른 선택은 오늘의 목표를 뒷받침하는 동시에 내일의 변화를 감당 가능한 수준으로 유지해 줍니다.</p>
  </chapter>
</topic>