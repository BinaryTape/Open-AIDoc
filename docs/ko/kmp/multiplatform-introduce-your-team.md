[//]: # (title: 팀에 멀티플랫폼 모바일 개발을 도입하는 방법)

<web-summary>원활하고 효율적인 도입을 위한 6가지 권장 사항과 함께 팀에 멀티플랫폼 모바일 앱 개발을 소개하는 방법을 알아보세요.</web-summary>

조직에 새로운 기술과 도구를 도입하는 일에는 항상 어려움이 따릅니다. 워크플로를 최적화하고 간소화하기 위해 팀이 [모바일 앱 개발을 위한 멀티플랫폼 접근 방식](cross-platform-mobile-development.topic)을 채택하도록 어떻게 도울 수 있을까요? JetBrains가 개발한 오픈 소스 기술이자, 네이티브 프로그래밍의 이점을 유지하면서 [플랫폼 간에 코드를 공유](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html)할 수 있는 [Kotlin Multiplatform (KMP)](https://www.jetbrains.com/kotlin-multiplatform/)을 팀에 효과적으로 소개하기 위한 몇 가지 권장 사항과 모범 사례를 소개합니다.

* [공감에서 시작하기](#start-with-empathy)
* [Kotlin Multiplatform의 동작 방식 설명하기](#explain-how-kotlin-multiplatform-works)
* [사례 연구를 활용하여 멀티플랫폼 개발의 가치 증명하기](#use-case-studies-to-demonstrate-the-value-of-multiplatform-development)
* [샘플 프로젝트를 만들어 실증 자료 제시하기](#offer-proof-by-creating-a-sample-project)
* [멀티플랫폼 개발에 대한 팀의 질문에 대비하기](#prepare-for-questions-about-multiplatform-development-from-your-team)
* [적응 기간 동안 팀 지원하기](#support-your-team-during-the-adaptation-period)

## 공감에서 시작하기 {id="start-with-empathy"}

소프트웨어 개발은 팀 게임이며, 모든 중요한 결정에는 팀원 전체의 동의가 필요합니다. 크로스 플랫폼 기술을 통합하면 모바일 애플리케이션 개발 프로세스에 큰 영향을 미치게 됩니다. 따라서 프로젝트에 Kotlin Multiplatform을 통합하기 전에 먼저 팀에 이 기술을 소개하고 도입할 가치가 있음을 자연스럽게 이해할 수 있도록 이끌어야 합니다.

프로젝트에 참여하는 사람들을 이해하는 것이 성공적인 통합을 위한 첫 번째 단계입니다. 관리자나 리더는 가능한 한 짧은 시간 내에 최고의 품질로 기능을 제공할 책임이 있습니다. 그들에게 새로운 기술은 곧 위험(리스크)을 의미합니다. 동료들의 관점도 다릅니다. 그들은 이미 "네이티브" 기술 스택으로 앱을 구축한 경험이 있습니다. UI와 비즈니스 로직을 작성하고, 의존성을 다루며, IDE에서 코드를 테스트하고 디버깅하는 방법을 알고 있으며, 사용하는 언어에도 이미 익숙합니다. 다른 생태계로 전환하는 것은 항상 안전지대(comfort zone)를 벗어나는 것을 의미하므로 언제나 불편하게 느껴질 수밖에 없습니다.

이 모든 점을 고려할 때, Kotlin Multiplatform으로의 전환을 제안할 때는 수많은 편견에 부딪히고 많은 질문에 답할 준비가 되어 있어야 합니다. 그러면서도 팀에 필요한 것이 무엇인지 항상 염두에 두어야 합니다. 아래 조언 중 일부는 제안을 준비하는 데 도움이 될 수 있습니다.

**핵심 요약:** 성공적인 Kotlin Multiplatform 도입은 기존 워크플로를 변경하기 전에 Android 개발자, iOS 개발자, 테크 리드, 제품 이해관계자의 우려 사항을 이해하는 것에서 시작됩니다.

## Kotlin Multiplatform의 동작 방식 설명하기 {id="explain-how-kotlin-multiplatform-works"}

이 단계에서는 Kotlin Multiplatform을 사용하는 것이 프로젝트에 가치를 가져다줄 수 있음을 보여주고, 팀이 가질 수 있는 크로스 플랫폼 모바일 애플리케이션에 대한 편견이나 의구심을 해소해야 합니다.

KMP는 알파(Alpha) 릴리스 이후 프로덕션 환경에서 널리 사용되어 왔습니다. 그 결과 JetBrains는 광범위한 피드백을 수집할 수 있었고, [안정(Stable) 버전](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)에서 한층 더 개선된 개발 경험을 제공하고 있습니다.

* **모든 iOS 및 Android 기능 사용 가능** – 공유 코드에서 작업을 수행할 수 없거나 특정 네이티브 기능을 사용하고 싶을 때마다 [expect/actual](multiplatform-expect-actual.md) 패턴을 사용하여 플랫폼별 코드를 매끄럽게 작성할 수 있습니다.
* **원활한 성능** – Kotlin으로 작성된 공유 코드는 대상 플랫폼에 따라 서로 다른 출력 포맷으로 컴파일됩니다. 즉, Android의 경우 Java 바이트코드로, iOS의 경우 [네이티브 바이너리](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)로 컴파일됩니다. 따라서 각 플랫폼에서 코드를 실행할 때 추가적인 런타임 오버헤드가 발생하지 않으며, 성능은 [네이티브 앱](native-and-cross-platform.topic)에 필적합니다.
* **레거시 코드와의 호환성** – 프로젝트 규모가 아무리 크더라도 기존 코드로 인해 Kotlin Multiplatform 통합이 제한되지 않습니다. 언제든지 크로스 플랫폼 코드 작성을 시작하여 일반적인 의존성처럼 iOS 및 Android 앱에 연결할 수 있으며, 이미 작성된 코드를 활용하여 iOS와 호환되도록 수정할 수도 있습니다.

또한 Kotlin Multiplatform은 플랫폼 팀 간의 협업을 개선할 수 있습니다. [2024년 2분기 KMP 설문조사](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)에 따르면, 사용자의 55%가 Kotlin Multiplatform 도입 후 협업이 개선되었다고 답했으며, 65%는 성능과 품질이 향상되었다고 보고했습니다.

기술이 _어떻게_ 작동하는지 설명할 수 있는 능력은 매우 중요합니다. 아무도 마법에 의존하는 것처럼 보이는 주장을 좋아하지 않기 때문입니다. 사람들은 불분명한 부분이 있으면 최악의 상황을 떠올리기 쉬우므로, 어떤 내용이 너무 뻔해서 굳이 설명할 필요가 없다고 지레짐작하는 실수를 범하지 않도록 주의해야 합니다. 대신 다음 단계로 넘어가기 전에 모든 기본 개념을 설명하려고 노력하세요. [멀티플랫폼 프로그래밍](get-started.topic)에 관한 이 문서는 지식을 체계화하여 이러한 상황을 준비하는 데 도움이 될 수 있습니다.

**핵심 요약:** Kotlin Multiplatform을 사용하면 팀은 플랫폼 API에 대한 직접적인 접근, 네이티브 성능, 기존 Android 및 iOS 코드베이스를 유지하면서 코드 공유를 점진적으로 도입할 수 있습니다.

## 사례 연구를 활용하여 멀티플랫폼 개발의 가치 증명하기 {id="use-case-studies-to-demonstrate-the-value-of-multiplatform-development"}

멀티플랫폼 기술의 동작 방식을 이해하는 것도 필요하지만, 그것만으로는 충분하지 않습니다. 팀은 이 기술을 사용할 때 얻을 수 있는 이점을 직접 확인해야 하며, 이러한 이점을 제시하는 방식은 제품과 연관되어 있어야 합니다.

이 단계에서는 제품에서 Kotlin Multiplatform을 사용할 때 얻을 수 있는 주요 이점을 설명해야 합니다. 한 가지 방법은 크로스 플랫폼 모바일 개발을 통해 이미 혜택을 누리고 있는 다른 기업들의 사례를 공유하는 것입니다. 특히 유사한 제품 목표를 가진 팀들의 성공적인 경험은 최종 결정에서 중요한 요인이 될 수 있습니다.

이미 프로덕션 환경에서 Kotlin Multiplatform을 사용하고 있는 다양한 기업의 사례 연구를 인용하면 설득력 있는 주장을 펼치는 데 큰 도움이 됩니다.

* **Booking.com**: Booking.com은 실험 라이브러리에 Kotlin Multiplatform을 도입하여 중복 구현 작업을 줄이면서 Android와 iOS 전반에 걸쳐 일관된 실험 동작을 유지하고 있습니다.  
  [사례 연구 자세히 보기](https://kotlinlang.org/case-studies/#booking)

* **Duolingo**: Kotlin Multiplatform은 Duolingo가 개발 속도를 높이고 Android와 iOS 전반에 걸쳐 기능을 일관되게 출시할 수 있도록 지원합니다.  
  [사례 연구 자세히 보기](https://kotlinlang.org/case-studies/#duolingo)

* **Sony**: Sony는 별도의 네이티브 개발 계획에서 Compose Multiplatform이 포함된 Kotlin Multiplatform으로 전환하여 공유 컴패니언 애플리케이션을 구축했습니다.  
  [사례 연구 자세히 보기](https://kotlinlang.org/case-studies/#sony)

* **McDonald's**: McDonald's는 글로벌 모바일 앱에 Kotlin Multiplatform을 활용하여 여러 플랫폼에서 공유할 수 있는 코드베이스를 구축하고 불필요한 코드베이스 중복을 제거했습니다.  
  [사례 연구 자세히 보기](https://kotlinlang.org/case-studies/#mcdonalds-umain)

* **Netflix**: Netflix는 Kotlin Multiplatform의 도움을 받아 고객의 요구를 충족하는 데 매우 중요한 제품 안정성과 출시 속도를 최적화하고 있습니다.  
  [사례 연구 자세히 보기](https://netflixtechblog.com/netflix-android-and-ios-studio-apps-kotlin-multiplatform-d6d4d8d25d23)

* **Forbes**: Forbes는 로직의 80% 이상을 iOS와 Android 간에 공유함으로써, 플랫폼별 맞춤화를 위한 유연성을 유지하면서 두 플랫폼 모두에 새로운 기능을 동시에 출시하고 있습니다.  
  [사례 연구 자세히 보기](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)

* **9GAG**: 9GAG는 Flutter와 React Native를 모두 시도해 본 후 점진적으로 Kotlin Multiplatform을 도입했으며, 현재 팀이 기능을 더 빠르게 출시하면서도 사용자에게 일관된 경험을 제공할 수 있도록 돕고 있습니다.  
  [사례 연구 자세히 보기](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04)

[![Kotlin Multiplatform 성공 사례 알아보기](kmp-success-stories.svg){width="700"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/case-studies.html)

**핵심 요약:** Booking.com, Duolingo, Sony, 9GAG의 프로덕션 사례는 팀이 단순한 이론적 이점이 아닌 실제 검증된 근거를 바탕으로 Kotlin Multiplatform을 평가하는 데 도움이 됩니다.

## 샘플 프로젝트를 만들어 실증 자료 제시하기 {id="offer-proof-by-creating-a-sample-project"}

이론도 좋지만, 결국 가장 중요한 것은 실행에 옮기는 것입니다. 주장에 설득력을 더하고 멀티플랫폼 모바일 앱 개발의 잠재력을 보여주기 위한 한 가지 방법으로, 약간의 시간을 투자해 [Kotlin Multiplatform으로 무언가를 제작](https://kotlinlang.org/docs/mpp-get-started.html)한 다음 그 결과를 팀원들과 공유하며 논의해 볼 수 있습니다. 프로토타입은 처음부터 직접 작성한 일종의 테스트 프로젝트가 될 수 있으며, 애플리케이션에 필요한 기능들을 시연해 보여줄 수 있습니다. 
[Ktor와 SQLDelight를 사용한 멀티플랫폼 앱 만들기 – 튜토리얼](multiplatform-ktor-sqldelight.md)이 이 과정을 잘 안내해 줍니다. 

현재 진행 중인 프로젝트를 바탕으로 실험해 보면 더욱 연관성 높은 예시를 만들어낼 수도 있습니다. 
기존에 Kotlin으로 구현된 기능 하나를 골라 크로스 플랫폼으로 전환하거나, 
기존 프로젝트에 새로운 멀티플랫폼 모듈을 추가하고 백로그 하단에 있는 우선순위가 낮은 기능을 가져와 공유 모듈에서 구현해 볼 수도 있습니다. 
[기존 Android 애플리케이션을 iOS에서 동작하도록 만들기 – 튜토리얼](multiplatform-integrate-in-existing-app.md)에서는 샘플 프로젝트를 기반으로 한 단계별 가이드를 제공합니다.

## 멀티플랫폼 개발에 대한 팀의 질문에 대비하기 {id="prepare-for-questions-about-multiplatform-development-from-your-team"}

제안이 아무리 자세하더라도 팀에서는 많은 질문이 쏟아질 것입니다. 귀를 기울여 경청하고 인내심을 갖고 모두 답해 주도록 노력하세요. 특히 일상적인 개발 업무에서 Kotlin을 접해보지 않은 iOS 개발자들로부터 대부분의 질문이 나올 것으로 예상할 수 있습니다. 가장 자주 나오는 질문 목록이 여기에 도움이 될 수 있습니다.

### 질문: 크로스 플랫폼 기술 기반 애플리케이션은 App Store에서 거부될 수 있다고 들었습니다. 이런 위험을 감수할 가치가 있나요? {id="q-i-heard-applications-based-on-cross-platform-technologies-can-be-rejected-from-the-app-store-is-taking-this-risk-worth-it"}

답변: Apple Store에는 앱 배포를 위한 엄격한 가이드라인이 있습니다. 제한 사항 중 하나는 앱이 앱의 특징이나 기능을 도입하거나 변경하는 코드를 다운로드, 설치 또는 실행할 수 없다는 점입니다([App Store 심사 지침 2.5.2](https://developer.apple.com/app-store/review/guidelines/#software-requirements)). 이는 일부 크로스 플랫폼 기술에는 해당될 수 있지만, Kotlin Multiplatform에는 해당되지 않습니다. 공유된 Kotlin 코드는 [Kotlin/Native](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)를 통해 네이티브 바이너리로 컴파일되어 일반적인 iOS 프레임워크 형태로 앱에 번들링되며, 동적 코드 실행 기능을 제공하지 않습니다.

### 질문: 멀티플랫폼 프로젝트는 Gradle로 빌드되는데, Gradle은 학습 곡선이 매우 가파릅니다. 이제 프로젝트를 구성하는 데 많은 시간을 쏟아야 한다는 뜻인가요? {id="gradle-time-spent"}

답변: 실제로는 그럴 필요가 없습니다. Kotlin 모바일 애플리케이션 빌드를 둘러싼 작업 프로세스를 구성하는 방법은 다양합니다. 첫째, Android 개발자만 빌드를 담당하도록 할 수 있으며, 이 경우 iOS 팀은 코드만 작성하거나 빌드 결과물인 아티팩트만 가져다 사용할 수도 있습니다. 또한 Gradle 작업이 필요한 태스크를 다룰 때 워크숍을 열거나 페어 프로그래밍을 진행하여 팀의 Gradle 역량을 끌어올릴 수도 있습니다. [멀티플랫폼 프로젝트를 위한 팀워크 조직 방식](https://kotlinlang.org/docs/multiplatform/multiplatform-project-configuration.html)을 살펴보고 팀에 가장 적합한 방식을 선택할 수 있습니다.

Android 팀원만 공유 코드를 작업하는 경우 iOS 개발자는 Kotlin을 배울 필요조차 없습니다. 하지만 팀의 모든 구성원이 공유 코드에 기여하는 다음 단계로 나아갈 준비가 되었을 때도 전환하는 데 오랜 시간이 걸리지 않습니다. Swift와 Kotlin의 문법 및 기능적 유사성 덕분에 공유 Kotlin 코드를 읽고 쓰는 방법을 배우는 데 드는 수고가 크게 줄어듭니다. Kotlin 문법과 몇 가지 관용구에 익숙해질 수 있는 연습 과제 모음인 [Kotlin Koans를 직접 체험해 보세요](https://play.kotlinlang.org/koans/overview).

JetBrains는 Amper의 공식적인 발전 형태이자 Kotlin 프로젝트를 위한 통합 진입점인 [Kotlin Toolchain](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)을 개발하고 있습니다. 이는 프로젝트 생성, 빌드, 실행, 테스트 및 배포를 위한 단일 `kotlin` 명령어를 제공합니다. Kotlin Toolchain은 현재 알파 단계이며 활발히 개발 중이므로, 프로덕션 환경의 Kotlin Multiplatform 프로젝트를 구성할 때는 여전히 Gradle이 확고한 표준 옵션입니다.

### 질문: Kotlin Multiplatform은 프로덕션 환경에서 사용할 준비가 되었나요? {id="q-is-kotlin-multiplatform-production-ready"}

답변: 네, 그렇습니다. Kotlin Multiplatform은 2023년 11월부터 [안정화(Stable)](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)되었으며 스타트업부터 글로벌 대기업에 이르기까지 다양한 조직의 프로덕션 환경에서 사용되고 있습니다. Google, Duolingo, McDonald's, Booking.com, Philips, Sony, Cash App, Bolt 등의 기업 사례가 [Kotlin Multiplatform 사례 연구](https://kotlinlang.org/case-studies/)에 소개되어 있습니다.

팀은 선별된 비즈니스 로직을 공유하여 [Kotlin Multiplatform을 점진적으로 도입](https://blog.jetbrains.com/kotlin/2026/04/helping-decision-makers-say-yes-to-kmp/)하거나, Compose Multiplatform을 통한 UI 공유를 포함하여 더 광범위하게 활용할 수도 있습니다. [실제 Kotlin 및 Compose Multiplatform 활용 사례](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)를 더 확인해 보세요.

### 질문: iOS 개발자가 Kotlin Multiplatform 프로젝트에 기여하려면 Kotlin을 배워야 하나요? {id="q-do-ios-developers-need-to-learn-kotlin-to-contribute-to-a-kotlin-multiplatform-project"}

답변: 꼭 그렇지는 않습니다. Android 또는 Kotlin 개발자가 공유 코드를 유지 관리하고, iOS 개발자는 결과물로 생성된 공유 모듈을 표준 iOS 프레임워크처럼 가져다 쓰도록 프로젝트를 구성할 수 있습니다. 나중에 iOS 개발자도 공유 코드에 직접 기여하기로 팀에서 결정한다면, 그때 점진적으로 Kotlin을 배울 수 있습니다. Kotlin과 Swift는 많은 언어적 개념과 문법 패턴을 공유하고 있어 이러한 전환이 한결 수월합니다.

### 질문: iOS 개발자가 Kotlin Multiplatform과 함께 SwiftUI나 UIKit을 계속 사용할 수 있나요? {id="q-can-ios-developers-continue-using-swiftui-or-uikit-with-kotlin-multiplatform"}

답변: 네, 가능합니다. [Kotlin Multiplatform은 팀이 네이티브 iOS UI 프레임워크를 대체하도록 요구하지 않습니다](kmp-for-ios.topic#myth-adopting-kotlin-multiplatform-means-no-more-swift). 비즈니스 및 데이터 로직은 Kotlin으로 공유하면서 iOS 인터페이스는 전적으로 SwiftUI나 UIKit을 사용해 계속 구축할 수 있습니다. UI까지 공유하기를 원하는 팀에게는 Compose Multiplatform을 사용할 수 있는 옵션도 있습니다.

### 질문: iOS 개발자는 공유 Kotlin 코드의 문제를 어떻게 디버깅하나요? {id="q-how-do-ios-developers-debug-problems-in-shared-kotlin-code"}

답변: [Kotlin Multiplatform 도구는 iOS 애플리케이션에서 사용하는 공유 Kotlin 코드의 디버깅을 지원합니다](kmp-for-ios.topic). 또한 팀은 공유 모듈에 대한 책임을 어떻게 분배할지 결정해야 합니다. 모든 모바일 개발자가 공유 코드에 기여하는 팀도 있고, 초기에는 Kotlin 경험이 있는 개발자에게 소유권을 할당한 후 기여자의 범위를 점진적으로 넓혀가는 팀도 있습니다.

### 질문: Kotlin Multiplatform을 도입한다는 것은 Android 팀과 iOS 팀을 합친다는 뜻인가요? {id="q-does-adopting-kotlin-multiplatform-mean-combining-the-android-and-ios-teams"}

답변: 반드시 그렇지는 않습니다. Kotlin Multiplatform은 여러 가지 협업 모델을 지원합니다. 선별된 모듈을 공유하면서 각 플랫폼 팀이 독립성을 유지할 수도 있고, 개발자들이 점진적으로 공통 코드에 대한 공동 소유권을 갖는 방식으로 나아갈 수도 있습니다. 적절한 모델은 기존 팀 구조와 프로젝트에서 코드를 얼마나 공유할 계획인지에 따라 달라집니다.

### 질문: 앱의 비즈니스 로직을 구현하기에 멀티플랫폼 라이브러리가 충분하지 않고, 네이티브 대안을 찾는 편이 훨씬 쉬운데 왜 Kotlin Multiplatform을 선택해야 하나요? {id="not-enough-libraries"}

답변: Kotlin Multiplatform 생태계는 번창하고 있으며 전 세계의 수많은 Kotlin 개발자에 의해 성장하고 있습니다. 수년간 KMP 라이브러리의 수가 얼마나 빠르게 증가했는지만 보아도 알 수 있습니다.

![연도별 Kotlin Multiplatform 라이브러리 수](kmp-libraries-over-years.png){width=700}

또한 [Kotlin Multiplatform 라이브러리](https://klibs.io/) 사이트를 둘러보며 대상 플랫폼을 지원하고 사용 사례에 맞는 라이브러리를 찾아볼 수 있습니다.

지금은 Kotlin Multiplatform 오픈 소스 커뮤니티에서 iOS 개발자로 활동하기에도 아주 좋은 시기입니다. iOS 전문성에 대한 수요가 높고 iOS 관련 기여를 통해 인정받을 수 있는 기회가 무궁무진하기 때문입니다.

팀이 멀티플랫폼 모바일 개발을 깊이 파고들수록 질문은 더욱 흥미롭고 복잡해질 것입니다. 답을 바로 알지 못하더라도 걱정하지 마세요. Kotlin Multiplatform은 Kotlin Slack에 전용 [#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform) 채널을 갖춘 대규모의 유대감 있는 커뮤니티가 있으며, 이미 이를 사용하고 있는 수많은 개발자로부터 도움을 받을 수 있습니다. 팀에서 가장 자주 나온 질문들을 [저희에게 공유해 주신다면](mailto:kotlin.multiplatform.feedback@kotlinlang.org) 대단히 감사하겠습니다. 이러한 정보는 문서에서 어떤 주제를 다루어야 할지 파악하는 데 큰 도움이 됩니다.

**핵심 요약:** iOS 개발, Gradle, 도구, 라이브러리 및 프로덕션 준비 상태에 대한 우려를 조기에 해결하면 Kotlin Multiplatform 도입의 일반적인 장벽을 제거할 수 있습니다.

## 적응 기간 동안 팀 지원하기 {id="support-your-team-during-the-adaptation-period"}

Kotlin Multiplatform을 사용하기로 결정한 후에는 팀이 기술을 실험해보는 적응 기간이 이어집니다. 그리고 여러분의 임무는 아직 끝난 것이 아닙니다! 팀원들을 지속적으로 지원함으로써 팀이 기술에 익숙해지고 첫 성과를 달성하는 데 걸리는 시간을 줄일 수 있습니다.

이 단계에서 팀을 지원할 수 있는 몇 가지 팁은 다음과 같습니다.

* 이전 단계에서 받았던 질문들을 "Kotlin Multiplatform: 자주 묻는 질문" 위키 페이지에 정리하여 팀과 공유하세요.
* _#kotlin-multiplatform-support_ Slack 채널을 개설하고 그곳에서 가장 활발하게 활동하는 사용자가 되어보세요.
* 팝콘과 피자를 곁들인 비공식 팀 빌딩 이벤트를 열어 Kotlin Multiplatform에 관한 교육적이거나 영감을 주는 영상을 함께 시청하세요. 다음 영상들이 좋은 선택이 될 수 있습니다.
   * [Getting Started With KMP: Build Apps for iOS and Android With Shared Logic and Native UIs](https://www.youtube.com/live/zE2LIAUisRI?si=V1cn1Pr-0Sjmjzeu) 
   * [Build Apps for iOS, Android, and Desktop With Compose Multiplatform](https://www.youtube.com/live/IGuVIRZzVTk?si=WFI3GelN7UDjfP97) 
   * [iOS Development With Kotlin Multiplatform: Tips and Tricks](https://www.youtube.com/watch?v=eFzy1BRtHps) 
   * [Kotlin Multiplatform for Teams by Kevin Galligan](https://www.youtube.com/watch?v=-tJvCOfJesk)

현실적으로 하루나 일주일 만에 사람들의 마음과 생각을 바꾸기는 어려울 것입니다. 하지만 인내심을 갖고 동료들의 요구 사항에 귀를 기울인다면 분명 좋은 결실을 맺을 수 있습니다.

JetBrains 팀은 [Kotlin Multiplatform과 관련된 여러분의 경험 이야기](mailto:kotlin.multiplatform.feedback@kotlinlang.org)를 언제나 기다리고 있습니다.

_이 기사를 작성하는 데 도움을 주신 [Touchlab 팀](https://touchlab.co)에 감사의 말씀을 전합니다._

## 다음 단계 {id="next-steps"}

팀이 Kotlin Multiplatform을 평가할 준비가 되었다면 프로젝트에 가장 적합한 경로를 선택하세요.

### Kotlin Toolchain 사용해 보기 {id="try-kotlin-toolchain"}

[Kotlin Toolchain 시작 가이드](kotlin-toolchain.md)를 따라 첫 번째 Kotlin Multiplatform 프로젝트를 구성, 빌드 및 실행해 보세요.

### Kotlin Multiplatform 사용해 보기 {id="try-kotlin-multiplatform"}

첫 멀티플랫폼 애플리케이션을 생성하고 실행하는 방법은 [Kotlin Multiplatform 시작하기](get-started.topic)를 참조하세요.

### 기존 프로젝트에 Kotlin Multiplatform 추가하기 {id="add-kotlin-multiplatform-to-an-existing-project"}

적합한 기능이나 비즈니스 로직의 일부를 공유 코드로 이전하면서 점진적으로 시작하세요. 기존 애플리케이션을 다시 작성하지 않고 Kotlin Multiplatform을 도입하는 방법은 [마이그레이션 및 통합 가이드](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)를 참조하세요.

### 로직과 UI 모두 공유하기 {id="share-both-logic-and-ui"}

팀에서 애플리케이션 로직뿐만 아니라 사용자 인터페이스 코드까지 공유하고 싶다면 [Compose Multiplatform](https://kotlinlang.org/docs/multiplatform/compose-multiplatform.html)을 살펴보세요.

### 팀에 Kotlin Multiplatform이 적합한지 평가하기 {id="evaluate-whether-kotlin-multiplatform-is-right-for-your-team"}

팀이 여전히 도입을 고민하고 있다면 다음 리소스를 살펴보세요.

* [Kotlin Multiplatform이란 무엇인가요?](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)
* [Kotlin Multiplatform을 도입하여 프로젝트를 강화해야 하는 10가지 이유](https://kotlinlang.org/docs/multiplatform/multiplatform-reasons-to-try.html)
* [프로덕션 환경의 Kotlin 및 Compose Multiplatform: 실제 활용 사례](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)
* [Kotlin Multiplatform 사례 연구](https://kotlinlang.org/case-studies/)

## 자주 묻는 질문 {id="frequently-asked-questions"}

### 질문: 개발 팀에 Kotlin Multiplatform을 어떻게 소개해야 하나요? {id="q-how-do-i-introduce-kotlin-multiplatform-to-my-development-team"}

**답변:** 프로젝트에서 Kotlin Multiplatform이 해결할 수 있는 문제를 파악하는 것부터 시작하세요. 코드 공유의 작동 방식을 설명하고, 유사한 기업의 사례를 제시하며, 더 광범위한 도입을 제안하기 전에 작은 개념 증명(PoC)을 통해 접근 방식을 검증하세요.

### 질문: 팀에서 Kotlin Multiplatform 도입을 어떻게 시작해야 하나요? {id="q-how-should-a-team-start-adopting-kotlin-multiplatform"}

**답변:** 네트워킹, 데이터 처리, 유효성 검사 또는 플랫폼 간에 공유되는 기타 비즈니스 로직과 같이 기존 프로젝트의 명확하게 정의된 작은 부분부터 시작하세요. Kotlin Multiplatform은 점진적 도입을 지원하므로 애플리케이션을 처음부터 다시 작성하거나 모든 코드를 공유할 필요가 없습니다.

### 질문: 어떤 기업들이 프로덕션 환경에서 Kotlin Multiplatform을 사용하고 있나요? {id="q-which-companies-use-kotlin-multiplatform-in-production"}

**답변:** Google, Duolingo, McDonald's, Booking.com, Sony, Philips, Cash App, Bolt, 9GAG 등 다양한 산업 분야와 프로젝트 아키텍처 전반에 걸친 수많은 기업이 Kotlin Multiplatform을 사용하고 있습니다. 자세한 예시는 [Kotlin Multiplatform 사례 연구](https://kotlinlang.org/case-studies/?type=multiplatform) 페이지에서 확인할 수 있습니다.

### 질문: 팀이 Kotlin Multiplatform을 사용해 보기로 결정한 후에는 어디서부터 시작해야 하나요? {id="q-where-should-i-start-after-my-team-decides-to-try-kotlin-multiplatform"}

**답변:** [Kotlin Multiplatform 빠른 시작(quickstart)](quickstart.md)부터 시작하거나 작은 개념 증명(PoC) 애플리케이션을 빌드해 보세요. 기존 Android 프로젝트의 경우 [마이그레이션 튜토리얼](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)을 따라 적합한 로직을 점진적으로 공유 모듈로 이전하세요.