[//]: # (title: Kotlin Multiplatform을 도입하여 프로젝트 역량을 극대화해야 하는 10가지 이유)

<web-summary>프로젝트에서 Kotlin Multiplatform을 사용해야 하는 10가지 이유를 확인해 보세요. 실제 기업들의 성공 사례를 살펴보고, 멀티플랫폼 개발에 이 기술을 직접 도입해 보세요.</web-summary>

오늘날의 다양한 기술 환경에서 개발자들은 개발 시간을 최적화하고 사용자 생산성을 높이는 동시에, 
여러 플랫폼에서 원활하게 작동하는 애플리케이션을 구축해야 하는 과제에 직면해 있습니다. 
Kotlin Multiplatform (KMP)은 네이티브 프로그래밍의 장점을 유지하면서도 여러 플랫폼 간의 코드 재사용을 용이하게 하여, 
다양한 플랫폼을 위한 앱을 개발할 수 있는 솔루션을 제공합니다.

이 글에서는 개발자가 기존 또는 신규 프로젝트에 
Kotlin Multiplatform 도입을 고려해야 하는 10가지 이유와 KMP가 계속해서 큰 주목을 받는 이유를 살펴봅니다.

**지속적으로 증가하는 도입률:** 최근 두 차례의 [개발자 에코시스템 설문조사(Developer Ecosystem survey)](https://devecosystem-2025.jetbrains.com/)에 따르면, Kotlin Multiplatform의 사용률은 단 1년 만에 2024년 7%에서 2025년 18%로 두 배 이상 증가했습니다. 이러한 빠른 성장은 이 기술이 얻고 있는 모멘텀과 개발자들의 두터운 신뢰를 잘 보여줍니다.

![최근 두 차례의 개발자 에코시스템 설문조사 응답자 중 KMP 사용률이 2024년 7%에서 2025년 18%로 증가했습니다](kmp-growth-deveco.svg){width=700}

## 프로젝트에서 Kotlin Multiplatform을 시도해 보아야 하는 이유 {id="why-you-should-try-kotlin-multiplatform-in-your-projects"}

개발 효율성을 높이고자 하거나 새로운 기술을 탐색 중이라면 
이 글이 큰 도움이 될 것입니다.
이 글에서는 개발 간소화, 멀티플랫폼 지원, 강력한 툴링 에코시스템 제공 등 
Kotlin Multiplatform의 실질적인 이점들을 설명합니다.
또한 실제 기업들의 사례 연구도 함께 확인할 수 있습니다.

1. [Kotlin Multiplatform은 코드 중복을 방지하는 데 도움이 됩니다](#1-kotlin-multiplatform-helps-you-avoid-code-duplication)
2. [Kotlin Multiplatform은 광범위한 플랫폼 목록을 지원합니다](#2-kotlin-multiplatform-supports-an-extensive-list-of-platforms)
3. [Kotlin은 간소화된 코드 공유 메커니즘을 제공합니다](#3-kotlin-provides-simplified-code-sharing-mechanisms)
4. [Kotlin Multiplatform은 유연한 멀티플랫폼 개발을 가능하게 합니다](#4-kotlin-multiplatform-allows-for-flexible-multiplatform-development)
5. [Kotlin Multiplatform 솔루션을 사용하면 UI 코드를 공유할 수 있습니다](#5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code)
6. [기존 프로젝트와 신규 프로젝트 모두에 Kotlin Multiplatform을 사용할 수 있습니다](#6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects)
7. [Kotlin Multiplatform을 사용하면 점진적으로 코드 공유를 시작할 수 있습니다](#7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually)
8. [Kotlin Multiplatform은 강력한 툴링 지원을 제공합니다](#9-kotlin-multiplatform-provides-powerful-tooling-support)
9.  [Kotlin Multiplatform은 규모가 크고 든든한 커뮤니티를 자랑합니다](#10-kotlin-multiplatform-boasts-a-large-and-supportive-community)
10. [Kotlin Multiplatform은 강력한 툴링 지원을 제공합니다](#9-kotlin-multiplatform-provides-powerful-tooling-support)

### 1. Kotlin Multiplatform은 코드 중복을 방지하는 데 도움이 됩니다 {id="1-kotlin-multiplatform-helps-you-avoid-code-duplication"}

중국 최대의 검색 엔진인 [바이두(Baidu)](https://kotlinlang.org/case-studies/baidu/)는 젊은 층을 타깃으로 한 애플리케이션인 _Wonder App_을 출시했습니다. 
그 과정에서 전통적인 앱 개발 방식으로 인해 다음과 같은 문제들을 겪었습니다.

* 일관되지 않은 앱 경험: Android 앱과 iOS 앱의 동작이 서로 달랐습니다.
* 높은 비즈니스 로직 검증 비용: 동일한 비즈니스 로직을 사용하는 iOS 개발자와 Android 개발자의 작업을 
  독립적으로 검증해야 했기 때문에 높은 비용이 발생했습니다.
* 높은 업그레이드 및 유지보수 비용: 비즈니스 로직의 중복 구현은 복잡하고 시간 소모가 컸으며, 
  이는 앱의 업그레이드 및 유지보수 비용 증가로 이어졌습니다.

바이두 팀은 데이터 모델, RESTful API 요청, JSON 데이터 파싱, 캐싱 로직 등 데이터 레이어를 통합하는 것을 시작으로 
Kotlin Multiplatform을 시험 적용해 보기로 결정했습니다.

이어서 Kotlin Multiplatform을 통해 인터페이스 로직을 통합할 수 있는 
Model-View-Intent (MVI) 사용자 인터페이스 패턴을 도입하기로 결정했습니다. 
또한 저수준 데이터, 처리 로직, UI 처리 로직까지 공유했습니다. 

이 실험은 매우 성공적이었으며 다음과 같은 결과를 얻었습니다.

* Android 및 iOS 앱 전반에 걸친 일관된 사용자 경험 확보.
* 유지보수 및 테스트 비용 절감.
* 팀 내 생산성의 비약적인 향상.

Booking.com 역시 [유사한 과제에 직면](https://kotlinlang.org/case-studies/#booking)했고, KMP를 사용하여 Android와 iOS의 A/B 테스트 로직을 단일 공유 코드베이스로 통합하기로 결정했습니다.
Booking.com의 수석 Android 개발자(Principal Android Developer)인 Diego Gómez Olvera는 "KMP는 iOS에서도 훌륭하게 작동하여 
우리 팀을 위한 실현 가능하고 장기적인 솔루션임을 입증했습니다"라고 밝혔습니다.

[![실제 Kotlin Multiplatform 활용 사례 살펴보기](kmp-use-cases-1.svg){width="500"}](https://kotlinlang.org/case-studies/)

### 2. Kotlin Multiplatform은 광범위한 플랫폼 목록을 지원합니다 {id="2-kotlin-multiplatform-supports-an-extensive-list-of-platforms"}

Kotlin Multiplatform의 주요 장점 중 하나는 다양한 플랫폼을 광범위하게 지원하여 
개발자에게 다재다능한 선택지를 제공한다는 점입니다.
지원 플랫폼에는 Android, iOS, 데스크톱, 웹(JavaScript 및 WebAssembly), 서버(Java Virtual Machine) 등이 포함됩니다.

퀴즈를 통해 학습과 연습을 돕는 인기 교육 플랫폼인 _Quizlet_ 역시 
Kotlin Multiplatform의 이점을 잘 보여주는 [또 다른 사례 연구](https://kotlinlang.org/case-studies/#quizlet)입니다.
Quizlet은 월간 약 5천만 명의 활성 사용자를 보유하고 있으며, 그중 1천만 명이 Android 사용자입니다. 
또한 Apple App Store 교육 카테고리 상위 10위 안에 드는 앱입니다.

Quizlet 팀은 JavaScript, React Native, C++, Rust, Go와 같은 기술을 시험해 보았으나, 
성능, 안정성, 플랫폼별 구현 차이 등 다양한 문제에 부딪혔습니다. 
결국 그들은 Android, iOS, 웹을 위해 Kotlin Multiplatform을 선택했습니다. 
Quizlet 팀이 KMP를 사용하여 얻은 이점은 다음과 같습니다.

* 객체를 마샬링(marshaling)할 때 더욱 타입 안전한(type-safe) API 제공.
* JavaScript 대비 iOS에서 채점 알고리즘 속도 25% 향상.
* Android 앱 크기를 18MB에서 10MB로 축소.
* 개발자 경험 향상.
* Android, iOS, 백엔드, 웹 개발자를 포함한 팀원들의 공유 코드 작성에 대한 관심 증대.

[![Kotlin Multiplatform 시작하기](get-started-with-kmp.svg){width="500"}](get-started.topic)

### 3. Kotlin은 간소화된 코드 공유 메커니즘을 제공합니다 {id="3-kotlin-provides-simplified-code-sharing-mechanisms"}

프로그래밍 언어의 세계에서 Kotlin은 실용적인 접근 방식으로 두각을 나타내며, 
이는 다음과 같은 특성을 우선시함을 의미합니다.

* **간결함보다 가독성(Readability over brevity)**. 간결한 코드도 매력적이지만, Kotlin은 명확성이 최우선임을 잘 알고 있습니다. 
  목표는 단순히 코드를 줄이는 것이 아니라 불필요한 보일러플레이트(boilerplate)를 제거하여 가독성과 유지보수성을 높이는 것입니다.

* **순수한 표현력보다 코드 재사용(Code reuse over sheer expressiveness)**. 단순히 많은 문제를 해결하는 것에 그치지 않고, 패턴을 식별하여 
  재사용 가능한 라이브러리를 만드는 것이 중요합니다. 기존 솔루션을 활용하고 공통점을 추출함으로써, 
  Kotlin은 개발자가 코드 효율성을 극대화할 수 있도록 돕습니다.

* **독창성보다 상호 운용성(Interoperability over originality)**. 바퀴를 다시 발명하기보다는, 
  Kotlin은 Java와 같은 기존 언어와의 호환성을 적극적으로 수용합니다. 
  이러한 [상호 운용성(interoperability)](https://kotlinlang.org/docs/java-interop.html)은 방대한 Java 에코시스템과의 매끄러운 통합을 지원할 뿐만 아니라, 
  검증된 프랙티스와 이전 경험에서 얻은 교훈을 쉽게 도입할 수 있게 해줍니다.

* **완전성보다 안전성과 툴링(Safety and tooling over soundness)**. Kotlin은 개발자가 오류를 조기에 발견할 수 있도록 지원하여, 
  프로그램이 유효하지 않은 상태에 빠지지 않도록 보장합니다. 
  컴파일 시점이나 IDE에서 코드를 작성하는 도중에 문제를 감지함으로써, 
  Kotlin은 소프트웨어 안정성을 높이고 런타임 오류의 위험을 최소화합니다.

핵심 요점은 가독성, 재사용, 상호 운용성, 안전성을 중시하는 Kotlin의 철학이 
이 언어를 개발자에게 매력적인 선택으로 만들고 생산성을 높여준다는 점입니다.

### 4. Kotlin Multiplatform은 유연한 멀티플랫폼 개발을 가능하게 합니다 {id="4-kotlin-multiplatform-allows-for-flexible-multiplatform-development"}

Kotlin Multiplatform을 사용하면 개발자는 더 이상 네이티브 개발과 크로스 플랫폼 개발 사이에서 양자택일할 필요가 없습니다. 
무엇을 공유하고 무엇을 네이티브로 작성할지 자유롭게 선택할 수 있습니다.

Kotlin Multiplatform 이전에는 개발자가 모든 것을 네이티브로 작성해야 했습니다.

![Kotlin Multiplatform 이전: 모든 코드를 네이티브로 작성](kmp-before-new.svg){width=700}

Kotlin Multiplatform을 사용하면 프로젝트에 적합한 수준의 코드 공유 방식을 선택할 수 있습니다.

1) [로직과 UI 모두 공유](compose-multiplatform-new-project.md): 최대한의 코드 재사용과 빠른 제품 출시를 원한다면, Kotlin Multiplatform과 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)을 결합하여 비즈니스 및 프레젠테이션 로직뿐만 아니라 사용자 인터페이스 코드까지 공유할 수 있습니다. 이를 통해 필요한 경우 플랫폼 전용 API와 통합하면서도 Android, iOS, 데스크톱, 웹 전반에 걸쳐 통합된 코드베이스를 유지할 수 있습니다. 이 방식은 개발을 간소화하고 플랫폼 전반에서 일관된 동작을 보장하는 데 도움이 됩니다.

2) [네이티브 UI를 유지하면서 로직만 공유](multiplatform-upgrade-app.md): 플랫폼 고유의 시각적 동작이나 완벽한 UX 품질 유지가 최우선이라면, 데이터 및 비즈니스 로직만 공유하도록 선택할 수 있습니다. 이 구조에서는 각 플랫폼이 고유한 네이티브 UI 레이어를 유지하면서도 일관된 공통 로직 구현체의 이점을 누릴 수 있습니다. 이 방식은 기존 UI 워크플로를 변경하지 않고 중복을 줄이고자 하는 팀에 매우 적합합니다.

3) [로직의 일부분만 공유](multiplatform-ktor-sqldelight.md): 유효성 검사, 도메인 계산식, 사용자 인증 흐름과 같이 특정 하위 로직만 공유함으로써 Kotlin Multiplatform을 점진적으로 도입할 수도 있습니다. 이 옵션은 대규모 아키텍처 변경 없이 플랫폼 전반의 일관성과 안정성을 향상시키고자 할 때 효과적입니다.

![Kotlin Multiplatform 및 Compose Multiplatform 도입 후: 개발자가 비즈니스 로직, 프레젠테이션 로직, 심지어 UI 로직까지 공유 가능](kmp-after-new.svg){width=700}

이제 플랫폼 전용 코드를 제외한 거의 모든 것을 공유할 수 있습니다.

### 5. Kotlin Multiplatform 솔루션을 사용하면 UI 코드를 공유할 수 있습니다 {id="5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code"}

JetBrains는 Kotlin 및 Jetpack Compose를 기반으로 Android(Jetpack Compose 경유), iOS, 데스크톱, 웹(Beta)을 포함한 
여러 플랫폼에서 사용자 인터페이스를 공유할 수 있는 선언형 프레임워크인 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)을 제공합니다.
Compose Multiplatform for iOS는 2025년 5월에 Stable(안정화) 단계에 도달했으며, 이는 모든 주요 API가 공식적으로 프로덕션 환경에서 사용할 준비가 되었음을 의미합니다.

소니(Sony)는 LinkBuds 전용 컴패니언 앱인 Sony Sound Connect의 UI를 Android와 iOS 전반에 공유하기 위해 
[Compose Multiplatform을 사용했습니다](https://kotlinlang.org/case-studies/#sony). React Native에서 전환한 후, 
코드베이스의 94%가 Kotlin으로 마이그레이션되었으며, 
6명의 엔지니어가 두 플랫폼의 지속적인 릴리스를 관리하고 있습니다. 이 앱은 전 세계 수백만 명의 사용자에게 제공되고 있으며 [2026 iF 디자인 어워드를 수상했습니다](https://ifdesign.com/en/winner-ranking/project/sony-sound-connect/758473).

Compose Multiplatform의 공식 샘플로는 Android, iOS, 데스크톱, 웹에서 실행되며 지도 및 카메라와 같은 네이티브 컴포넌트와의 통합 기능을 갖춘 [ImageViewer App](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)이 있습니다.
또한 스마트워치 운영체제인 Wear OS에서도 구동되는 커뮤니티 샘플인 [New York Times App](https://github.com/xxfast/NYTimes-KMP) 클론도 있습니다. 
더 많은 예제를 확인하려면 [Kotlin Multiplatform 및 Compose Multiplatform 샘플 목록](multiplatform-samples.md)을 참조하세요.

[![Compose Multiplatform 살펴보기](explore-compose.svg){width="500"}](https://www.jetbrains.com/compose-multiplatform/)

### 6. 기존 프로젝트와 신규 프로젝트 모두에 Kotlin Multiplatform을 사용할 수 있습니다 {id="6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects"}

다음 두 가지 시나리오를 살펴보겠습니다.

* **기존 프로젝트에서 KMP 사용**

  다시 한번 바이두의 Wonder App 사례를 들 수 있습니다. 
  개발팀은 이미 Android 및 iOS 앱을 보유하고 있었으며, 로직만을 통합했습니다. 
  더 많은 라이브러리와 로직을 점진적으로 통합해 나갔고, 마침내 플랫폼 간에 공유되는 통합 코드베이스를 구축했습니다.

* **신규 프로젝트에서 KMP 사용**

  온라인 플랫폼이자 소셜 미디어 웹사이트인 _9GAG_는 Flutter, React Native 등 다양한 기술을 시도한 끝에 
  두 플랫폼 전반에서 앱의 동작을 일치시킬 수 있는 [Kotlin Multiplatform을 최종 선택했습니다](https://kotlinlang.org/case-studies/#9gag).
  그들은 먼저 Android 앱부터 개발을 시작했습니다. 그런 다음 iOS에서 Kotlin Multiplatform 프로젝트를 의존성으로 가져와 사용했습니다.

### 7. Kotlin Multiplatform을 사용하면 점진적으로 코드 공유를 시작할 수 있습니다 {id="7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually"}

상수(constant)와 같은 단순한 요소부터 시작하여 점진적으로 도입할 수 있으며, 이메일 유효성 검사와 같은 공통 유틸리티를 단계적으로 마이그레이션할 수 있습니다.
또한 트랜잭션 처리나 사용자 인증과 같은 비즈니스 로직을 직접 작성하거나 마이그레이션할 수도 있습니다.

> Google 팀과 협력하여 Jetcaster를 예제로 활용한 실용적인 마이그레이션 가이드를 제작했습니다. 모든 커밋이 정상 작동 상태를 나타내는 저장소도 함께 제공됩니다. 
> [Android에서 Kotlin Multiplatform으로 점진적으로 이전하는 방법 살펴보기](migrate-from-android.md).
{style="note"}

### 8. Kotlin Multiplatform은 이미 글로벌 기업들이 사용하고 있습니다 {id="8-kotlin-multiplatform-is-already-used-by-global-companies"}

KMP는 이미 Duolingo, Booking.com, Sony, Google, Forbes, Philips, Cash App, Bilibili, Meetup 등 
전 세계 수많은 대기업에서 활발히 사용되고 있습니다. 
이들의 모든 이야기는 [사례 연구 페이지](https://kotlinlang.org/case-studies/?type=multiplatform)에서 확인할 수 있습니다.

2023년 11월, JetBrains는 Kotlin Multiplatform이 이제 Stable(안정화) 단계에 도달했다고 발표했으며, 
이에 따라 더 많은 기업과 팀이 이 기술에 관심을 갖게 되었습니다. Google I/O 2024에서는 Google이 Android와 iOS 간의 비즈니스 로직 공유를 위한 [Kotlin Multiplatform의 공식 지원을 발표했습니다](https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html).

### 9. Kotlin Multiplatform은 강력한 툴링 지원을 제공합니다 {id="9-kotlin-multiplatform-provides-powerful-tooling-support"}

Kotlin Multiplatform 프로젝트를 진행할 때 강력한 도구들을 마음껏 활용할 수 있습니다.

* **IntelliJ IDEA**: iOS 앱 실행 및 디버깅을 위한 기본 기능, 사전 환경 점검(preflight environment check), 기타 유용한 KMP 기능을 제공하는 [Kotlin Multiplatform IDE 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)을 설치할 수 있습니다.
* **Android Studio**: Android Studio 역시 Kotlin Multiplatform 개발을 위한 안정적인 솔루션입니다. 동일한 Kotlin Multiplatform IDE 플러그인을 설치하여 기본적인 iOS 실행 및 디버깅 지원, 사전 환경 점검 및 추가적인 멀티플랫폼 도구를 사용할 수 있습니다.
* **Compose Hot Reload**: [Compose Hot Reload](compose-hot-reload.md)를 사용하면 Compose Multiplatform 프로젝트를 작업하는 동안 UI 변경 사항을 빠르게 반복 실험해 볼 수 있습니다. 현재 데스크톱 타깃을 포함하고 Java 21 이하와 호환되는 프로젝트에서 사용할 수 있습니다.

![Compose Hot Reload](compose-hot-reload.animated.gif){width=500 preview-src="compose-hot-reload.png"}

* **Xcode**: Apple의 IDE는 Kotlin Multiplatform 앱의 iOS 부분을 제작하는 데 사용할 수 있습니다.
  Xcode는 iOS 앱 개발의 표준으로, 코딩, 디버깅 및 구성을 위한 수많은 도구를 제공합니다.
  단, Xcode는 Mac에서만 실행할 수 있습니다.

### 10. Kotlin Multiplatform은 규모가 크고 든든한 커뮤니티를 자랑합니다 {id="10-kotlin-multiplatform-boasts-a-large-and-supportive-community"}

Kotlin과 Kotlin Multiplatform은 매우 든든한 커뮤니티를 보유하고 있습니다. 궁금한 점에 대한 해답을 찾을 수 있는 몇 가지 채널을 소개합니다.

* [Kotlinlang Slack 워크스페이스](https://slack-chats.kotlinlang.org/): 
  약 60,000명의 멤버가 활동하고 있으며, [#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform), 
  [#compose](https://slack-chats.kotlinlang.org/c/compose), 
  [#compose-ios](https://slack-chats.kotlinlang.org/c/compose-ios) 등 크로스 플랫폼 개발 전용 채널들이 마련되어 있습니다.
* [Kotlin X (구 Twitter)](https://twitter.com/kotlin): 전문가들의 빠른 인사이트와 다양한 멀티플랫폼 팁을 포함한 최신 소식을 확인할 수 있습니다.
* [Kotlin YouTube](https://www.youtube.com/channel/UCP7uiEZIqci43m22KDl0sNw): 
  실용적인 튜토리얼, 전문가와의 라이브 스트림, 시각 자료를 선호하는 학습자를 위한 유익한 교육 콘텐츠를 제공합니다.
* [Kodee's Kotlin Roundup](https://lp.jetbrains.com/subscribe-to-kotlin-news/): 
  역동적인 Kotlin 및 Kotlin Multiplatform 에코시스템의 최신 업데이트를 놓치지 않고 받아보려면 정기 뉴스레터를 구독해 보세요!

Kotlin Multiplatform 에코시스템은 전 세계 수많은 Kotlin 개발자들의 열정적인 기여로 번창하고 있습니다.
커뮤니티가 지속적으로 확장되는 생태계를 탐색하는 데 도움을 주기 위해 [klibs.io](http://klibs.io)에서는 선별된 Kotlin Multiplatform 라이브러리 디렉터리를 제공하여 일반적인 사용 사례에 검증된 솔루션을 쉽게 찾을 수 있도록 지원합니다.

다음은 연도별로 생성된 Kotlin Multiplatform 라이브러리 수를 보여주는 다이어그램입니다.

![연도별 생성된 Kotlin Multiplatform 라이브러리 수](kmp-libs-over-years.png){width=700}

보시다시피 2021년에 뚜렷한 증가세를 보였으며, 그 이후로도 라이브러리 수는 꾸준히 증가하고 있습니다.

## 다른 크로스 플랫폼 기술 대신 Kotlin Multiplatform을 선택해야 하는 이유는 무엇일까요? {id="why-choose-kotlin-multiplatform-over-other-cross-platform-technologies"}

[다양한 크로스 플랫폼 솔루션](cross-platform-frameworks.topic) 중에서 선택할 때는 각각의 장단점을 면밀히 따져보는 것이 중요합니다. [React Native](kotlin-multiplatform-react-native.topic) 및 [Flutter](kotlin-multiplatform-flutter.md)를 포함한 다른 기술들과 Kotlin Multiplatform을 비교한 내용도 살펴볼 수 있습니다.

Kotlin Multiplatform이 여러분에게 적합한 선택이 될 수 있는 핵심 이유는 다음과 같습니다.

* **뛰어난 도구 지원 및 편의성**: Kotlin Multiplatform은 Kotlin 언어의 강점을 활용하여 개발자에게 우수한 도구 지원과 높은 사용 편의성을 제공합니다.
* **네이티브 프로그래밍**: 네이티브 방식으로 구현하기가 수월합니다. 
  [expected 및 actual 선언(expected and actual declarations)](multiplatform-expect-actual.md) 덕분에 
  멀티플랫폼 앱에서 플랫폼 전용 API에 손쉽게 접근할 수 있습니다.
* **우수한 크로스 플랫폼 성능**: Kotlin으로 작성된 공유 코드는 타깃별로 각기 다른 출력 포맷(Android는 Java 바이트코드, iOS는 네이티브 바이너리)으로 컴파일되므로 모든 플랫폼에서 뛰어난 성능을 보장합니다.
* **AI 기반 코드 생성**: 공유 코드와 플랫폼 전용 코드 전반에 걸쳐 효율적인 워크플로를 지원하는 JetBrains의 코딩 에이전트 [Junie](https://www.jetbrains.com/junie/)를 통한 코드 생성 기능으로 멀티플랫폼 개발 속도를 한층 높일 수 있습니다.

KMP를 사용해 보기로 이미 결정하셨다면, [Kotlin Multiplatform Wizard](https://kmp.jetbrains.com)를 이용하는 것이 가장 빠른 시작 방법입니다. 원하는 플랫폼과 타깃을 선택하여 몇 분 만에 새 프로젝트를 설정할 수 있습니다. 시작 단계에 도움이 되는 몇 가지 팁은 다음과 같습니다.

* **작게 시작하세요**: 작은 공유 컴포넌트나 상수부터 시작하여 팀이 
  Kotlin Multiplatform의 워크플로와 이점에 익숙해지도록 하세요.
* **계획을 수립하세요**: 예상되는 결과와 구현 및 분석 방법을 가설로 설정한 명확한 실험 계획을 세우세요. 
  공유 코드 기여 역할을 정의하고 변경 사항을 효과적으로 배포하기 위한 워크플로를 구축하세요.
* **평가하고 회고를 진행하세요**: 팀과 함께 회고 미팅을 진행하여 실험의 성공 여부를 평가하고 
  어려웠던 점이나 개선할 부분을 파악하세요. 
  성과가 좋았다면 범위를 넓혀 더 많은 코드를 공유할 수 있습니다. 
  그렇지 않았다면 이번 실험이 왜 효과를 거두지 못했는지 그 원인을 파악해야 합니다.

[![Kotlin Multiplatform의 실제 작동 모습 확인하기! 지금 시작하세요](see-kmp-in-action.svg){width="500"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html)

## 다음 단계 {id="where-to-go-next"}

공유하려는 코드의 범위에 따라 Kotlin Multiplatform은 두 가지 주요 접근 방식을 지원하며, 시작을 돕는 각각의 튜토리얼을 제공합니다.

- [로직 및 UI 공유](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html) — Compose Multiplatform을 사용하여 비즈니스 로직과 UI를 모두 공유하는 앱을 빌드합니다.
- [네이티브 UI를 유지하며 로직 공유](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html) — 각 플랫폼에서 고유한 네이티브 UI를 유지하면서 비즈니스 로직을 공유하는 앱을 빌드합니다.

기존 프로젝트를 진행 중이라면 [Android에서 Kotlin Multiplatform으로 점진적으로 마이그레이션하는 방법](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)을 알아보거나, 상세한 [팀에 Kotlin Multiplatform 도입하기 가이드](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)를 읽어보세요.
앞서 살펴본 것처럼, Kotlin Multiplatform은 이미 수많은 글로벌 기업에서 네이티브 프로그래밍의 장점을 유지하면서 코드를 효과적으로 재사용하여 네이티브 수준의 UI를 갖춘 고성능 크로스 플랫폼 애플리케이션을 구축하는 데 성공적으로 활용되고 있습니다.

## 자주 묻는 질문 (FAQ) {id="frequently-asked-questions"}

### Kotlin Multiplatform과 Compose Multiplatform의 차이점은 무엇인가요? {id="what-s-the-difference-between-kotlin-multiplatform-and-compose-multiplatform"}

Kotlin Multiplatform은 비즈니스 로직, 네트워킹, 데이터 모델 등의 코드를 Android, iOS, 데스크톱, 웹, 서버 측 플랫폼 전반에 걸쳐 공유할 수 있도록 지원하는 기반 기술입니다. Compose Multiplatform은 Kotlin Multiplatform을 기반으로 구축된 별도의 선택적 UI 프레임워크로, Jetpack Compose와 동일한 선언형 API를 사용하여 UI 코드까지 공유할 수 있도록 해줍니다.

Compose Multiplatform을 사용하지 않고 Kotlin Multiplatform만 사용하여 각 플랫폼의 완전한 네이티브 UI를 유지하는 것도 가능합니다.

### 순수 네이티브 개발에 비해 코드를 공유하면 성능이 저하되나요? {id="does-sharing-code-hurt-performance-compared-to-fully-native-development"}

아닙니다. 공유된 Kotlin 코드는 플랫폼 네이티브 포맷(Android는 Java 바이트코드, iOS는 네이티브 바이너리)으로 컴파일됩니다. 런타임 브리지(bridge)나 인터프리터(interpreter)가 없으므로 성능은 각 플랫폼을 위해 순수 네이티브로 작성된 코드와 대등합니다.

### Kotlin Multiplatform으로 개발하려면 Swift나 Objective-C를 알아야 하나요? {id="do-i-need-to-know-swift-or-objective-c-to-work-with-kotlin-multiplatform"}

공유 코드 레이어에서는 알 필요가 없습니다. 공유 모듈은 전적으로 Kotlin으로만 작성되므로 Android 개발자는 Swift를 배우지 않고도 기여할 수 있습니다. iOS 개발자는 공유 모듈을 일반 프레임워크처럼 가져와 사용하며, 평소처럼 Swift로 네이티브 UI를 계속 작성하면 됩니다.

다만, 플랫폼 전용 연동 작업이나 프로젝트의 Xcode 관련 작업을 처리하기 위해 팀 내에 iOS에 익숙한 인원이 필요합니다. 역할 분담에 대한 실질적인 조언은 [팀 도입 가이드](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)를 참조하세요.

### Kotlin Multiplatform은 실제 프로젝트에 도입할 만큼 성숙한가요? {id="is-kotlin-multiplatform-mature-enough-to-use-in-real-projects"}

네, 그렇습니다. Kotlin Multiplatform은 2023년 11월에 Stable(안정화) 단계에 도달했으며, Compose Multiplatform for iOS는 2025년 5월에 Stable 상태가 되었습니다. 개발자 사용률은 2024년 7%에서 2025년 18%로 단 1년 만에 두 배 이상 증가했으며, Duolingo, Booking.com, Sony, Bilibili, Philips, Cash App, Baidu, Quizlet과 같은 기업들이 수년 동안 프로덕션 환경에서 Kotlin Multiplatform을 사용해 오고 있습니다.