[//]: # (title: 프로덕션 환경의 Kotlin 및 Compose Multiplatform: 실제 활용 사례)

<web-summary>Kotlin Multiplatform과 Compose Multiplatform이 실제 프로젝트의 프로덕션 환경에서 어떻게 활용되고 있는지 알아보세요. 
다양한 예시와 함께 실용적인 활용 사례를 살펴봅니다.</web-summary>

> 전 세계의 크고 작은 기업들이 Compose Multiplatform과 함께 Kotlin Multiplatform(KMP)을 도입함에 따라, 
> 이 기술은 현대적인 크로스 플랫폼 애플리케이션을 구축하고 확장하는 데 신뢰할 수 있는 설루션으로 자리 잡았습니다.
> 
{style="note"}

## 누가 Kotlin Multiplatform을 사용하나요? {id="who-uses-kotlin-multiplatform"}

Kotlin Multiplatform은 Cash App, McDonald’s, Duolingo, Booking.com, Philips, Sony와 같은 기업들의 프로덕션 환경에서 사용되고 있습니다. 팀들은 필요에 따라 코드 공유 범위를 선택하여 비즈니스 로직을 공유하거나, 크로스 플랫폼 SDK를 구축하거나, 로직과 UI를 모두 공유하는 데 이를 활용합니다. 실제 프로젝트에서 기업들이 이를 어떻게 적용하고 있는지 알아보려면 [Kotlin Multiplatform 사례 연구(Case studies)](https://kotlinlang.org/case-studies/)를 확인해 보세요.
기존 앱에 통합하고 앱 로직을 공유하는 것부터 새로운 크로스 플랫폼 애플리케이션을 구축하는 것에 이르기까지, 
[Kotlin Multiplatform](https://www.jetbrains.com/kotlin-multiplatform/)은 많은 기업이 선택하는 기술이 되었습니다. 이러한 팀들은 KMP가 제공하는 장점을 활용하여 제품을 더 빠르게 출시하고 개발 비용을 절감하고 있습니다.

점점 더 많은 기업이 Kotlin Multiplatform과 Google의 Jetpack Compose를 기반으로 하는 선언형 UI 프레임워크인 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)도 도입하고 있습니다. [iOS 지원 안정화 버전(Stable release)](https://blog.jetbrains.com/kotlin/2025/05/compose-multiplatform-1-8-0-released-compose-multiplatform-for-ios-is-stable-and-production-ready/)이 출시되면서 Compose Multiplatform은 완전한 그림을 완성했고, 
KMP를 크로스 플랫폼 모바일 개발을 위한 완벽한 설루션으로 만들어 주었습니다.

도입 사례가 늘어남에 따라, 이 글에서는 다양한 산업 분야와 팀 구조 전반에 걸쳐 Kotlin Multiplatform이 프로덕션 환경에서 어떻게 사용되고 있는지 살펴봅니다.

## 비즈니스 및 팀 유형별 Kotlin Multiplatform 활용 사례 {id="kotlin-multiplatform-use-cases-by-the-type-of-business-and-team"}

다양한 팀들이 프로젝트의 여러 요구 사항을 충족하기 위해 Kotlin Multiplatform을 적용하고 있는 몇 가지 방법은 다음과 같습니다.

### 새로운 그린필드(신규) 프로젝트를 시작하는 스타트업 {id="startups-starting-a-new-greenfield-project"}

스타트업이 다음 그린필드 프로젝트에 Kotlin Multiplatform을 고려해야 하는 이유는 무엇일까요?

스타트업은 제한된 리소스와 촉박한 마감 기한 속에서 운영되는 경우가 많습니다. 개발 효율성과 비용 효율성을 극대화하기 위해, 
출시 기간(time-to-market)이 매우 중요한 초기 단계 제품이나 MVP에서 
공유 코드베이스를 사용하여 여러 플랫폼을 타겟팅함으로써 큰 이점을 얻을 수 있습니다.

로직과 UI를 모두 공유하고자 하는 기업에게는 Compose Multiplatform과 함께 사용하는 Kotlin Multiplatform이 이상적인 설루션을 제공합니다. 
공유 UI로 시작하여 빠른 프로토타이핑이 가능하며, 네이티브 UI와 공유 UI를 원하는 대로 조합할 수도 있습니다. 
따라서 Compose Multiplatform을 결합한 KMP는 속도, 유연성, 고품질 네이티브 경험 간의 균형을 유지해야 하는 스타트업의 신규 프로젝트에 이상적인 선택입니다.

**사례 연구:**

* [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M)는 자사의 Android 애플리케이션 로직과 UI를 Compose Multiplatform 기반의 Kotlin Multiplatform으로 마이그레이션했습니다. 
  Android 코드베이스를 효과적으로 활용함으로써 짧은 기간 내에 iOS 애플리케이션을 출시할 수 있었습니다.
* [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u)는 습관 추적 및 생산성 앱을 개발합니다. 이 회사의 iOS 앱은 Compose Multiplatform으로 제작되었으며, 
  Android와 코드의 96%를 공유합니다.

> [Kotlin Multiplatform과 Flutter](https://www.jetbrains.com/help/kotlin-multiplatform-dev/kotlin-multiplatform-flutter.html) 사이에서 고민하고 계시다면, 
> 두 기술을 비교한 개요 문서를 확인해 보세요.
> 
{style="tip"}

### 중소기업(SMB) {id="small-and-medium-sized-businesses"}

소규모 모바일 팀이 성숙한 제품을 유지 관리하는 데 Kotlin Multiplatform이 어떻게 도움이 될 수 있을까요?

중소기업은 소규모 팀으로 성숙하고 기능이 풍부한 제품을 유지 관리하는 경우가 많습니다. 
Kotlin Multiplatform을 사용하면 사용자가 기대하는 네이티브 룩앤필(look-and-feel)을 유지하면서 핵심 로직을 공유할 수 있습니다. 
기존 코드베이스를 활용함으로써 사용자 경험을 저해하지 않으면서도 개발 속도를 높일 수 있습니다.

또한 KMP는 크로스 플랫폼 기능을 점진적으로 도입할 수 있는 유연한 접근 방식을 지원합니다. 따라서 기존 앱을 발전시키거나 새로운 기능을 출시하는 팀에 특히 효과적이며, 
개발 시간을 단축하고 오버헤드를 낮추며 필요한 부분에는 플랫폼별 맞춤 설정을 유지할 수 있도록 돕습니다.

**사례 연구:**

* [Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog/?_gl=1*xdrptd*_gcl_au*ODIxNDk5NDA4LjE3MjEwNDg0OTY.*_ga*MTY1Nzk3NDc4MC4xNzA1NDc1NDcw*_ga_9J976DJZ68*MTcyNzg1MTIzNS4yMzcuMS4xNzI3ODUxNDM0LjU2LjAuMA..)는 모바일 기기에서 스튜디오 수준의 요가 경험을 제공하는 자사 애플리케이션에 "최대한의 공유 Kotlin(maximum shared Kotlin)" 전략을 사용합니다. 
  이 회사는 클라이언트와 서버 간의 다양한 헬퍼뿐만 아니라 대부분의 클라이언트 코드를 Kotlin Multiplatform으로 공유합니다. 
  이 팀은 뷰만 네이티브로 유지함으로써 앱의 개발 속도를 크게 향상할 수 있었습니다.
* [Doist](https://www.youtube.com/watch?v=z-o9MqN86eE)는 수상 경력에 빛나는 할 일 목록 앱 Todoist에 Kotlin Multiplatform을 활용했습니다. 팀은 일관된 동작을 보장하고 개발을 간소화하기 위해 Android와 
  iOS 간에 핵심 로직을 공유했습니다. 내부 라이브러리부터 시작하여 점진적으로 KMP를 도입했습니다.

### 여러 기기에서 일관된 애플리케이션 동작이 필요한 엔터프라이즈 {id="enterprises-that-need-consistent-behavior-across-devices-for-their-applications"}

대기업이 대규모 기존 애플리케이션을 다시 작성하지 않고도 Kotlin Multiplatform을 도입할 수 있을까요?

대규모 애플리케이션은 일반적으로 방대한 코드베이스를 보유하고 있으며, 새로운 기능이 끊임없이 추가되고, 모든 플랫폼에서 동일하게 작동해야 하는 
복잡한 비즈니스 로직을 가지고 있습니다. Kotlin Multiplatform은 점진적인 통합을 지원하므로 
팀에서 단계적으로 도입할 수 있습니다. 또한 개발자가 기존의 Kotlin 기술을 그대로 재사용할 수 있으므로, 
KMP를 도입하면 새로운 기술 스택을 추가하는 부담도 덜 수 있습니다.

**사례 연구:** [Duolingo](https://youtu.be/RJtiFt5pbfs), [Booking.com](https://medium.com/booking-com-development/kotlin-multiplatform-in-production-two-real-world-use-cases-from-booking-com-46ffe13a773d), [Sony](https://kotlinlang.org/case-studies/#sony), [Bilibili](https://kotlinlang.org/case-studies/#bilibili), [Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/), [McDonald's](https://medium.com/mcdonalds-technical-blog/mobile-multiplatform-development-at-mcdonalds-3b72c8d44ebc), [Google Docs](https://www.youtube.com/watch?v=5lkZj4v4-ks), [Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8), [VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0), [Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app), [Wonder by Baidu](https://kotlinlang.org/lp/multiplatform/case-studies/baidu).

> “결제 기능에 대한 초기 테스트를 성공적으로 마친 후, McDonald's 애플리케이션 전체로 Kotlin Multiplatform 적용을 확대했습니다.”
>
> — **Varsha Singh**, Umain의 McDonald's 앱 프로젝트 매니저  
> [McDonald's 사례 읽어보기](https://kotlinlang.org/case-studies/#mcdonalds-umain)

> “Duolingo에서 경험한 흥미로운 추세 중 하나는 내부적으로 Kotlin Multiplatform을 사용하면 할수록 제품 출시 속도가 빨라진다는 점입니다.”
>
> — **John Rodriguez**, Duolingo 클라이언트 플랫폼 팀  
> [Duolingo 인터뷰 영상 보기](https://youtu.be/RJtiFt5pbfs)

[![KMP 성공 사례 살펴보기](kmp-success-stories.svg){width="700"}{style="block"}](https://kotlinlang.org/case-studies/?type=multiplatform)

### 에이전시 {id="agencies"}

다양한 클라이언트와 협업하는 에이전시 및 컨설팅 회사는 광범위한 플랫폼 요구 사항과 비즈니스 목표를 수용해야 합니다. 
Kotlin Multiplatform을 통한 코드 재사용 기능은 촉박한 일정과 제한된 엔지니어링 팀으로 여러 프로젝트를 관리하는 팀에 
특히 가치가 높습니다. KMP를 도입하면 에이전시는 제품 인도를 가속화하고 
플랫폼 간에 일관된 앱 동작을 유지할 수 있습니다. 

**사례 연구:**

* [Touchlab](https://touchlab.co/)은 Kotlin Multiplatform을 활용한 크로스 플랫폼 개발 및 자문 서비스를 전문으로 합니다.
  또한 Kotlin에서 공개된 Swift API를 향상하는 [SKIE](https://github.com/touchlab/SKIE) 및 [Xcode용 Kotlin 플러그인](https://github.com/touchlab/xcode-kotlin)과 같이 
  iOS 개발 경험을 개선하는 도구도 제작합니다.
* [IceRock](https://icerockdev.com/)은 고객을 위한 앱 개발에 Kotlin Multiplatform을 사용하는 아웃소싱 기업입니다. 
  다양한 비즈니스 요구 사항을 포괄하는 앱 포트폴리오를 보유하고 있으며, Kotlin Multiplatform 개발 프로세스를 향상하는 방대한 오픈 소스 
  Kotlin Multiplatform 라이브러리 컬렉션도 함께 제공합니다.
* 엔드투엔드 디지털 제품 팀인 [Mirego](https://kotlinlang.org/lp/multiplatform/case-studies/mirego/)는 웹, iOS, tvOS, Android 및 Amazon Fire TV에서 
  동일한 비즈니스 로직을 실행하기 위해 Kotlin Multiplatform을 사용합니다. KMP를 통해 개발 프로세스를 간소화하면서도 각 플랫폼의 장점을 극대화할 수 있었습니다.  

### 새로운 시장으로 확장하는 기업 {id="companies-expanding-to-new-markets"}

어떤 기업들은 기존에 타겟팅하지 않았던 플랫폼에 앱을 출시하여 새로운 시장에 진출하고자 합니다. 
예를 들어, iOS 전용에서 Android를 추가하거나 그 반대로 전환하는 경우입니다.

KMP를 사용하면 Android에서 네이티브 성능과 UI 유연성을 유지하면서도 기존 iOS 코드와 개발 방식을 활용할 수 있습니다. 
플랫폼별 사용자 경험을 유지하면서 기존 지식과 코드를 활용하고자 한다면, 
KMP가 이상적인 장기적 설루션이 될 수 있습니다.

**사례 연구:** [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M)는 Android 앱 로직과 UI를 마이그레이션하기 위해 Compose Multiplatform과 함께 Kotlin Multiplatform을 사용했습니다. 
이를 통해 기존 Android 코드베이스의 상당 부분을 재사용하여 iOS 시장에 빠르게 진입할 수 있었습니다.

### 소프트웨어 개발 키트(SDK)를 개발하는 팀 {id="teams-developing-software-development-kits-sdk"}

Android와 iOS 모두를 위한 SDK를 빌드하는 데 Kotlin Multiplatform을 사용할 수 있나요?

공유 Kotlin 코드는 플랫폼별 바이너리(Android의 경우 JVM, iOS의 경우 네이티브)로 컴파일되며 모든 프로젝트에 매끄럽게 통합됩니다. 
제한 없이 플랫폼별 API를 사용할 수 있는 유연성을 제공할 뿐만 아니라 네이티브 UI와 크로스 플랫폼 UI 중 
선택할 수 있는 자유도 제공합니다. 이러한 특징 덕분에 Kotlin Multiplatform은 모바일 SDK를 개발하는 데 탁월한 선택지입니다. 
소비자 관점에서 Kotlin Multiplatform SDK는 일반적인 플랫폼 전용 종속성과 똑같이 동작하면서도, 
코드 공유라는 이점을 그대로 제공합니다.

**사례 연구:** [Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8)는 HealthSuite Digital Platform 모바일 SDK에 Kotlin Multiplatform을 사용하여 새로운 기능을 더 빠르게 개발하고 Android와 iOS 개발자 간의 협업을 개선하고 있습니다.

> “모든 비즈니스 로직을 공유 코드로 통합했기 때문에 이제 한 번 개발하여 더 많은 곳에 배포할 수 있습니다.”
>
> — **Jeroen Brosens**, Philips 소프트웨어 아키텍트  
> [Philips 사례 자세히 보기](https://www.youtube.com/watch?v=hZPL8QqiLi8)
## 산업별 Kotlin Multiplatform 활용 사례 {id="kotlin-multiplatform-use-cases-by-industry"}

Kotlin Multiplatform의 다재다능함은 프로덕션 환경에서 사용되는 광범위한 산업 분야를 통해 확인할 수 있습니다. 
핀테크부터 교육에 이르기까지 Compose Multiplatform을 결합한 KMP는 다양한 유형의 애플리케이션에 채택되었습니다. 
대표적인 산업별 사례는 다음과 같습니다.

### 금융 기술 (핀테크) {id="financial-technology"}

핀테크 애플리케이션에 Kotlin Multiplatform이 유용한 이유는 무엇일까요?

핀테크 애플리케이션은 복잡한 비즈니스 로직, 안전한 워크플로, 엄격한 규정 준수 요구 사항을 수반하는 경우가 많으며, 
이 모든 것이 플랫폼 전반에 걸쳐 일관되게 구현되어야 합니다. Kotlin Multiplatform은 이 핵심 로직을 하나의 코드베이스로 통합하여 
플랫폼별 불일치 위험을 줄여줍니다. 또한 지갑이나 결제 앱에서 매우 중요한 요소인 iOS와 Android 간의 기능 동등성(feature parity)을 
더 빠르게 달성할 수 있도록 보장합니다.

**사례 연구:** [Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app), [Bitkey by Block](https://engineering.block.xyz/blog/how-bitkey-uses-cross-platform-development), [Worldline](https://blog.worldline.tech/2022/01/26/kotlin_multiplatform.html).

> “우리는 Kotlin Multiplatform이 지향하는 '비즈니스는 공유하고 UI는 네이티브로(shared business, native UI)'라는 아이디어가 마음에 들었습니다.”
>
> — **Alec Strong**, Cash App 모바일 개발자  
> [Cash App 사례 연구 읽어보기](https://kotlinlang.org/case-studies/cash-app/)
### 미디어 및 출판 {id="media-and-publishing"}

미디어 및 콘텐츠 중심 앱은 빠른 기능 배포, 일관된 사용자 경험, 각 플랫폼에 맞게 
UI를 커스터마이징할 수 있는 유연성에 의존합니다. Kotlin Multiplatform을 통해 팀은 네이티브 UI에 대한 완벽한 제어권을 유지하면서도 
콘텐츠 피드 및 탐색 섹션의 핵심 로직을 공유할 수 있습니다. 이를 통해 개발 속도를 높이고, 비용이 많이 드는 중복 작업을 줄이며, 
플랫폼 전반의 기능 일치성을 보장합니다.

**사례 연구:** [Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/), [9GAG](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04), [Kuaishou](https://medium.com/@xiang.j9501/case-studies-kuaiying-kotlin-multiplatform-mobile-268e325f8610)

### 프로젝트 관리 및 생산성 {id="project-management-and-productivity"}

캘린더 공유부터 실시간 협업에 이르기까지, 생산성 앱은 모든 플랫폼에서 동일하게 
작동해야 하는 풍부한 기능을 요구합니다. Kotlin Multiplatform은 팀이 이러한 복잡성을 하나의 공유 코드베이스에 집중시켜 
모든 기기에서 일관된 기능과 동작을 보장할 수 있도록 지원합니다. 이러한 유연성 덕분에 팀은 업데이트를 
더 빠르게 출시하고 플랫폼 전반에서 일관된 사용자 경험을 유지할 수 있습니다.

**사례 연구:** [Wrike](https://www.youtube.com/watch?v=jhBmom8z3Qg), [VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)

### 운송 및 모빌리티 {id="transportation-and-mobility"}

차량 호출, 배달, 모빌리티 플랫폼은 기사용, 승객용, 가맹점용 앱 간에 공통 기능을 
공유함으로써 Kotlin Multiplatform의 이점을 누리고 있습니다. 실시간 위치 추적, 경로 최적화, 
인앱 채팅과 같은 서비스의 핵심 로직을 한 번만 작성하여 Android와 iOS 모두에서 사용할 수 있으므로 모든 사용자에게 일관된 동작을 보장합니다.

**사례 연구:** [Bolt](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0), 
[Feres](https://kotlinlang.org/case-studies/#case-study-feres)

### 교육 기술 (에듀테크) {id="educational-technology"}
교육 애플리케이션은 어떻게 플랫폼 간에 학습 동작을 일관되게 유지할 수 있을까요?

교육용 앱은 특히 대규모의 분산된 사용자를 지원할 때 모바일과 웹 모두에서 매끄럽고 일관된 학습 경험을 제공해야 합니다. 
학습 알고리즘, 퀴즈 및 기타 비즈니스 로직을 Kotlin Multiplatform으로 중앙 집중화함으로써, 
교육용 앱은 모든 기기에서 일관된 학습 경험을 제공합니다. 
이러한 코드 공유는 성능과 일관성을 크게 향상할 수 있습니다. 예를 들어 Quizlet은 공유 코드를 
JavaScript에서 Kotlin으로 마이그레이션한 후 Android와 iOS 앱 모두에서 눈에 띄는 속도 향상을 경험했습니다.

**사례 연구:** [Duolingo](https://youtu.be/RJtiFt5pbfs?si=mFpiN9SNs8m-jpFL), [Quizlet](https://quizlet.com/blog/shared-code-kotlin-multiplatform), [Chalk](https://kotlinlang.org/lp/multiplatform/case-studies/chalk/?_gl=1*1wxmdrv*_gcl_au*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*FPAU*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*_ga*MTM4NjAyOTM0NS4xNzM2ODUwMzA5*_ga_9J976DJZ68*czE3NTEwMjI5ODAkbzYwJGcxJHQxNzUxMDIzMTU2JGo1OCRsMCRoMA..), [Memrise](https://engineering.memrise.com/kotlin-multiplatform-memrise-3764b5a4a0db), 
[Physics Wallah](https://kotlinlang.org/case-studies/#case-study-physics-wallah)

### 전자상거래 (E-Commerce) {id="e-commerce"}

크로스 플랫폼 쇼핑 경험을 구축한다는 것은 공유 비즈니스 로직과 결제, 카메라 접근, 
지도와 같은 네이티브 기능 간의 균형을 맞추는 것을 의미합니다. Compose Multiplatform을 결합한 Kotlin Multiplatform을 사용하면 
필요한 경우 플랫폼별 컴포넌트를 계속 사용하면서도 플랫폼 간에 비즈니스 로직과 UI를 모두 공유할 수 있습니다. 
이러한 하이브리드 접근 방식은 더 빠른 개발 속도, 일관된 사용자 경험, 중요한 네이티브 기능을 통합할 수 있는 유연성을 보장합니다.

**사례 연구:** [Balary Market](https://kotlinlang.org/case-studies/#case-study-balary), [Markaz](https://kotlinlang.org/case-studies/#case-study-markaz)

### 소셜 네트워킹 및 커뮤니티 {id="social-networking-and-community"}

소셜 플랫폼에서는 여러 기기에서 커뮤니티가 활성화되고 서로 연결된 상태를 유지하기 위해 시의적절한 기능 제공과 일관된 상호작용이 필수적입니다. 
주요 상호작용 로직에는 메시징, 알림, 일정 관리 등이 포함될 수 있습니다. 
예를 들어 사용자가 지역 모임, 이벤트 및 활동을 찾을 수 있도록 지원하는 Meetup은 KMP 덕분에 
새로운 기능을 동시에 출시할 수 있었습니다.

**사례 연구:** [Meetup](https://youtu.be/GtJBS7B3eyM?si=lNX3KMhSTCICFPxv)

### 헬스 및 웰니스 {id="health-and-wellness"}

요가 세션을 안내하든 기기 간 건강 데이터를 동기화하든, 웰니스 앱은 빠른 응답성과 
안정적인 크로스 플랫폼 동작 모두에 의존합니다. 이러한 앱은 센서, 알림, 헬스 API와 같은 완전한 네이티브 UI 및 플랫폼별 통합을 유지하면서도, 
운동 로직 및 데이터 처리와 같은 핵심 기능을 공유해야 하는 경우가 많습니다.

**사례 연구:** [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u), [Fast&amp;Fit](https://kotlinlang.org/case-studies/#case-study-fast-and-fit), [Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8), [Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog)

### 우편 서비스 {id="postal-services"}

일반적인 활용 사례는 아니지만, Kotlin Multiplatform은 377년의 역사를 지닌 국영 우편 서비스에서도 도입되었습니다. 
노르웨이의 Posten Bring은 KMP를 사용하여 수십 개의 프런트엔드 및 백엔드 시스템 전반에서 복잡한 비즈니스 로직을 통일하여, 
워크플로를 간소화하고 새로운 서비스를 배포하는 데 걸리는 시간을 몇 달에서 며칠로 대폭 단축했습니다.

**사례 연구:** [Posten Bring](https://2024.javazone.no/program/a1d9aeac-ffc3-4b1d-ba08-a0568f415a02)

이러한 예시들은 Kotlin Multiplatform이 사실상 모든 산업이나 앱 유형에서 어떻게 사용될 수 있는지를 잘 보여줍니다. 
핀테크 앱, 모빌리티 설루션, 교육 플랫폼, 또는 그 외의 어떤 것을 구축하든, 
Kotlin Multiplatform은 네이티브 경험을 희생하지 않으면서 프로젝트에 적합한 만큼 코드를 공유할 수 있는 유연성을 제공합니다. 
이 기술을 프로덕션에서 사용하는 다른 많은 기업들을 확인하려면 방대한 [KMP 사례 연구 목록](https://kotlinlang.org/case-studies/?type=multiplatform)을 살펴보세요.

## 자주 묻는 질문(FAQ) {id="frequently-asked-questions"}

### Kotlin Multiplatform은 프로덕션 환경에서 어떤 용도로 사용되나요? {id="what-is-kotlin-multiplatform-used-for-in-production"}

Kotlin Multiplatform은 Android, iOS, 데스크톱, 웹 플랫폼 전반에서 비즈니스 로직, UI, 핵심 기능을 공유하는 데 사용됩니다. 핀테크, 교육, 미디어, 전자상거래 등 다양한 산업 분야의 기업들이 개발 비용을 절감하고 기능 출시를 가속화하기 위해 KMP를 활용하고 있습니다.

### Kotlin Multiplatform은 스타트업에 적합한가요? {id="is-kotlin-multiplatform-suitable-for-startups"}

네, 적합합니다. Kotlin Multiplatform을 통해 스타트업은 공유 코드베이스로 여러 플랫폼을 타겟팅할 수 있으며, 이는 출시 기간이 매우 중요한 MVP에 특히 큰 가치를 지닙니다. 또한 Kotlin Multiplatform과 Compose Multiplatform을 함께 사용하면 UI까지 공유할 수 있어 더 빠른 프로토타이핑이 가능합니다.

### 대기업에서도 Kotlin Multiplatform을 점진적으로 도입할 수 있나요? {id="can-large-enterprises-adopt-kotlin-multiplatform-incrementally"}

네, 가능합니다. Kotlin Multiplatform은 점진적인 통합을 지원합니다. 기존의 네이티브 코드와 UI를 그대로 유지하면서 비즈니스 로직, 네트워킹, 데이터 계층과 같은 단일 레이어부터 공유를 시작할 수 있습니다. 이후 전체 애플리케이션을 다시 작성하지 않고도 시간 경과에 따라 공유 코드의 범위를 넓혀갈 수 있습니다.

Duolingo, Booking.com, Sony와 같은 기업들이 대규모의 복잡한 애플리케이션에 Kotlin Multiplatform을 성공적으로 통합했습니다.

### Kotlin Multiplatform을 SDK 제작에 사용할 수 있나요? {id="can-kotlin-multiplatform-be-used-to-build-sdks"}

네, 가능합니다. 공유 Kotlin 코드는 플랫폼별 바이너리로 컴파일되어 각 플랫폼에 네이티브 종속성으로 통합됩니다. 예를 들어 Philips는 HealthSuite Digital Platform 모바일 SDK를 개발하는 데 Kotlin Multiplatform을 사용합니다.

### Kotlin Multiplatform을 사용하려면 모든 코드를 플랫폼 간에 공유해야 하나요? {id="does-kotlin-multiplatform-require-sharing-all-code-across-platforms"}

아닙니다. Kotlin Multiplatform을 사용하면 핵심 비즈니스 로직부터 전체 UI에 이르기까지 팀에서 코드 공유 범위를 자유롭게 결정할 수 있습니다. 또한 프로젝트 요구 사항에 따라 공유 UI와 네이티브 UI를 결합하여 구성할 수도 있습니다.

### Compose Multiplatform이란 무엇이며, Kotlin Multiplatform과는 어떤 관계인가요? {id="what-is-compose-multiplatform-and-how-does-it-relate-to-kotlin-multiplatform"}

Compose Multiplatform은 Kotlin Multiplatform을 기반으로 구동되며 Google의 Jetpack Compose를 바탕으로 만들어진 선언형 UI 프레임워크입니다. 이를 통해 팀은 Android, iOS, 데스크톱, 웹 플랫폼 전반에서 UI 코드를 공유할 수 있습니다. 2025년에 iOS 지원이 안정화(Stable) 단계에 도달함에 따라, Compose Multiplatform과 결합된 Kotlin Multiplatform은 크로스 플랫폼 모바일 개발을 위한 완전한 설루션이 되었습니다.

### 에이전시에서도 여러 클라이언트 프로젝트에 걸쳐 Kotlin Multiplatform을 사용할 수 있나요? {id="can-agencies-use-kotlin-multiplatform-across-multiple-client-projects"}

네, 가능합니다. 에이전시는 촉박한 납품 기한 내에 작업하면서도 여러 프로젝트에 걸쳐 Kotlin Multiplatform 코드를 재사용할 수 있습니다. Touchlab, IceRock, Mirego와 같은 기업들은 Kotlin Multiplatform 개발을 전문으로 하며, 다양한 클라이언트 프로젝트 전반에서 이를 활용하고 있습니다.