[//]: # (title: Swift export를 사용한 Swift와의 상호 운용성)

<primary-label ref="beta"/>

Kotlin은 현재 베타(Beta) 상태인 Swift export를 통해 Swift와의 상호 운용성을 제공합니다. Swift export를 사용하면 Kotlin 소스를 직접 내보내고 Swift에서 Kotlin 코드를 관용적인 방식으로 호출할 수 있어 Objective-C 헤더가 필요하지 않습니다.

Swift export는 Apple 타깃을 위한 멀티플랫폼 개발을 간소화합니다. 예를 들어 최상위 함수, 봉인된 계층 구조(sealed hierarchies) 또는 `kotlinx.coroutines` 플로우가 포함된 Gradle 프로젝트가 있는 경우, Swift export는 혼란스러운 Objective-C 밑줄과 맹글링된 이름(mangled names)을 제거하고 깔끔한 프로젝트별 import 문을 갖춘 관용적인 Swift API를 생성합니다.

Swift export의 주요 기능은 다음과 같습니다.

* **멀티 모듈 지원**. 각 Gradle 프로젝트가 별도의 Swift 모듈로 내보내져 함수 호출이 간단해집니다.
* **봉인된 계층 구조(Sealed hierarchies)**. Swift export는 각 봉인된 타입에 대해 `sealedType()` 함수를 생성하여 Swift에서 빈틈없는(exhaustive) `switch` 문을 사용할 수 있도록 합니다.
* **패키지 지원**. 내보내기 중에 Kotlin 패키지가 명시적으로 보존되므로 생성된 Swift 코드에서의 이름 충돌을 방지합니다.
* **SwiftPM 지원**. Swift export는 iOS 프로젝트에서 사용할 수 있는 Swift 패키지를 생성할 수 있습니다.
* **타입 별칭(Type aliases)**. Kotlin 타입 별칭이 내보내져 Swift에서도 보존되므로 가독성이 향상됩니다.
* **원시 타입(Primitives)에 대한 향상된 널 가능성**. 널 가능성을 유지하기 위해 `Int?`와 같은 타입을 `KotlinInt`와 같은 래퍼 클래스로 박싱해야 했던 Objective-C interop과 달리, Swift export는 널 가능성 정보를 직접 변환합니다.
* **오버로드(Overloads)**. 모호함 없이 Swift에서 Kotlin의 오버로드된 함수를 호출할 수 있습니다.
* **축약 규칙(Collapse rule)**. `rootPackage` 프로퍼티를 사용하여 생성된 Swift 코드에서 공통 패키지 접두사를 제거할 수 있습니다.
* **모듈 이름 맞춤 설정**. Kotlin 프로젝트의 Gradle 구성에서 결과물로 생성되는 Swift 모듈 이름을 원하는 대로 설정할 수 있습니다.
* **동시성 지원(Concurrency support)**. Swift에서 중단(suspending) Kotlin 코드를 매끄럽게 호출할 수 있으며, `kotlinx.coroutines` 플로우를 Swift의 `AsyncSequence`로 바로 내보낼 수 있습니다.
* **[언어 간 상속(Cross-language inheritance)](native-swift-export-mappings.md#cross-language-inheritance)**. Swift에서 Kotlin 인터페이스를 구현하고 Kotlin 클래스를 상속할 수 있어 [역방향 가져오기(reverse import)](native-lib-import-stability.md#swift-library-import) 패턴을 사용할 수 있습니다.

## Swift export와 Objective-C interop 중 선택하기 {id="choose-between-swift-export-and-objective-c-interop"}

Swift export는 Kotlin 코드를 컴파일하고 내보낸 모듈에 대한 Swift API를 생성합니다. 내보내기 그래프를 확인하고, 모듈 및 해당 종속 항목에 대한 Swift 선언을 생성하며, Xcode에서 사용할 Swift 패키지 또는 정적 라이브러리를 생성합니다. 내보낸 각 Gradle 모듈은 하나의 Swift 모듈이 됩니다. Objective-C interop과 달리, Swift export는 Objective-C 프레임워크를 통해 Kotlin을 노출하지 않습니다. 생성된 API는 Kotlin 선언을 Objective-C 헤더를 거치게 하는 대신 Swift로 직접 매핑합니다.

다음의 경우 Swift export를 선택하세요.

* 내보낸 각 Gradle 모듈마다 별도의 Swift 모듈을 원하는 경우.
* Objective-C 프레임워크 대신 네이티브 Swift API를 원하는 경우.
* 최신 Swift 동시성, `AsyncSequence` 및 언어 간 상속에 대한 직접적인 지원이 필요한 경우.
* Kotlin 2.5.0 이상, Xcode 16 이상, Apple 배포 타깃(iOS 및 tvOS 18.0 이상, macOS 15.0 이상, watchOS 11.0 이상)을 포함한 최소 요구 사항을 충족할 수 있는 경우.

다음의 경우 Objective-C interop을 유지하세요.

* 프로젝트가 여전히 CocoaPods 또는 기존 Objective-C 프레임워크에 의존하는 경우.
* 앱이 iOS 18.0, macOS 15.0, tvOS 18.0 또는 watchOS 11.0 미만의 Apple 배포 타깃을 지원해야 하는 경우.
* Kotlin/Native를 호출하는 Objective-C 코드가 있는 경우. Objective-C interop을 사용하면 생성된 Objective-C 헤더를 Objective-C와 Swift 양쪽에서 모두 호출할 수 있지만, Swift export는 Swift에서만 호출할 수 있습니다.
* 마이그레이션에 필요한 모든 Swift 호출부를 다시 작성할 준비가 되지 않은 경우.

Swift export와 Objective-C interop은 동일한 Gradle 모듈에 공존할 수 있지만, 동일한 Xcode 타깃에 둘 다 링크하지 마세요. 두 개의 Kotlin 런타임이 임베드될 수 있습니다. 프로젝트에 여러 Apple 타깃이 있는 경우 한 번에 하나씩 마이그레이션하세요.

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="2">
    <panel>
        <title>설정하기</title>
        <p>멀티플랫폼 프로젝트에서 Swift export를 설정합니다.</p>
        <a href="native-swift-export-setup.md" as="button" icon="arrow-right" icon-position="right">설정하기</a>
    </panel>
    <panel>
        <title>마이그레이션</title>
        <p>Objective-C interop에서 Swift export로 마이그레이션합니다.</p>
        <a href="native-swift-export-migration-guide.md" as="button" icon="arrow-right" icon-position="right">마이그레이션</a>
    </panel>
</panels>

Kotlin 개념이 Swift에 어떻게 매핑되는지에 대한 자세한 내용은 [Kotlin과 Swift 간의 매핑](native-swift-export-mappings.md)을 참조하세요.
Swift export 구성 및 Kotlin-Swift 매핑의 실행 가능한 예제는 [`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) 프로젝트를 확인하세요.

## 피드백 남기기 {id="leave-feedback"}

향후 Kotlin 릴리스에서 Kotlin과 Swift 간의 상호 운용성을 개선하기 위해 Swift export를 확장하고 안정화할 계획입니다. 다음 채널을 통해 피드백을 남기실 수 있습니다.

* Kotlin Slack – [초대 받기](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)를 통해 가입한 후 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) 채널에 참여하세요.
* [YouTrack](https://kotl.in/issue)에 이슈를 보고해 주세요.

## 다음 단계 {id="what-s-next"}

* [프로젝트에 Swift export 설정하기](native-swift-export-setup.md)
* [Kotlin 선언이 Swift로 어떻게 매핑되는지 확인하기](native-swift-export-mappings.md)
* [Objective-C interop에서 Swift export로 마이그레이션하기](native-swift-export-migration-guide.md)