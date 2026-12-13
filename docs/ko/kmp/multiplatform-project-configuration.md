[//]: # (title: Kotlin Multiplatform 프로젝트를 위한 구성 선택하기)

<web-summary>Kotlin Multiplatform 프로젝트를 위한 모듈, 저장소, 의존성 및 iOS 연동 구성을 선택하는 방법을 알아봅니다.</web-summary>

기존 프로젝트에 Kotlin Multiplatform을 추가하거나 새 프로젝트를 시작할 때, 코드를 구성하는 방법에는 여러 가지가 있습니다. 일반적으로는 하나 이상의 Kotlin Multiplatform 공통 모듈(shared module)을 생성한 뒤 Android 및 iOS 앱에서 이를 사용합니다.

각자의 상황에 가장 적합한 접근 방식을 선택하려면 다음 질문들을 고려해 보세요.

* [Kotlin Multiplatform 모듈에서 생성된 iOS 프레임워크를 iOS 앱에서 어떻게 사용하나요?](#connect-a-kotlin-multiplatform-module-to-an-ios-app)
  직접 연동하나요, CocoaPods를 통해 연동하나요, 아니면 Swift Package Manager(SwiftPM)를 사용하나요?
* [Kotlin Multiplatform 공통 모듈이 하나인가요, 아니면 여러 개인가요?](#module-configurations)
  여러 공통 모듈을 아우르는 엄브렐러 모듈(umbrella module)은 어떤 것이 되어야 하나요?
* [모든 코드를 모노레포(monorepo)에 저장하나요, 아니면 서로 다른 저장소에 분리하여 저장하나요?](#repository-configurations)
* [Kotlin Multiplatform 모듈 프레임워크를 로컬 의존성으로 사용하나요, 아니면 원격 의존성으로 사용하나요?](#code-sharing-workflow)
* [iOS 앱에서 사용하는 공통 코드를 여러 팀이 함께 작업하는 경우, 엄브렐러 모듈은 어디에 위치해야 하나요?](#umbrella-module-placement)

이 질문들에 답해 보면 프로젝트에 가장 적합한 구성을 선택하는 데 도움이 될 것입니다.

## Kotlin Multiplatform 모듈을 iOS 앱에 연결하기 {id="connect-a-kotlin-multiplatform-module-to-an-ios-app"}

iOS 앱에서 Kotlin Multiplatform 공통 모듈을 사용하려면 먼저 이 공통 모듈로부터 [iOS 프레임워크](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)를 생성해야 합니다. 그런 다음 이를 iOS 프로젝트에 의존성으로 추가해야 합니다.

일반적으로 구현 방식에 따라 두 가지 선택지가 있습니다.

* 로컬 의존성(Local dependency): Kotlin 빌드가 iOS 빌드와 직접 상호작용합니다.
* 원격 의존성(Remote dependency): Kotlin 빌드가 iOS 프레임워크를 생성하고, 패키지 관리자를 사용하여 이를 iOS 프로젝트에 연결합니다.

iOS 연동에 사용할 수 있는 모든 옵션을 살펴보려면 [iOS 연동 방식](multiplatform-ios-integration-overview.md)을 참조하세요.

## 모듈 구성 {id="module-configurations"}

모든 공통 코드를 단일 Kotlin Multiplatform 모듈에 유지하거나 여러 기능 모듈(feature module)로 분할할 수 있습니다.

단일 모듈은 가장 단순한 설계이며 시작점으로 매우 적합합니다. 공통 코드가 늘어남에 따라 이를 기능 모듈로 분할하여 프로젝트 설정을 더 명확하고 확장 가능하게 만들 수 있습니다.

여러 모듈로 나누더라도 iOS 앱은 여전히 단일 프레임워크만을 소비합니다. 모든 기능 모듈에 의존하는 *엄브렐러 모듈(umbrella module)*을 생성하고, 이 모듈로부터 *엄브렐러 프레임워크(umbrella framework)*를 생성하게 됩니다. 하나의 iOS 앱에 여러 개의 Kotlin 프레임워크를 포함하는 것은 Kotlin 런타임과 프레임워크 간에 공유되는 의존성이 중복되므로 비효율적입니다.

각 옵션의 장단점과 엄브렐러 프레임워크에 대한 자세한 내용은 [모듈 구성](multiplatform-project-module-configurations.md)을 참조하세요.

## 저장소 구성 {id="repository-configurations"}

앱과 공통 코드를 단일 저장소에 보관하거나 여러 저장소에 나누어 보관할 수 있습니다.

* **모노레포(Monorepo)**: Android 앱, iOS 앱, 공통 모듈이 모두 동일한 저장소에 있습니다.
* **두 개의 저장소**: Android 앱과 공통 모듈이 하나의 저장소에 있고, iOS 앱은 다른 저장소에 있습니다.
* **세 개의 저장소**: Android 앱, iOS 앱, 공통 모듈이 각각 별도의 저장소에 있습니다.
* **여러 저장소**: 공통 코드가 독립적으로 버전이 관리되는 여러 라이브러리 저장소로 분할되고, 각 앱에서 이를 가져와 사용합니다.

각 구성에 대한 자세한 내용은 [저장소 구성](multiplatform-project-repository-configurations.md)을 참조하세요.

## 코드 공유 워크플로 {id="code-sharing-workflow"}

앱은 Kotlin Multiplatform 공통 모듈의 코드를 앱 빌드의 일부로서 소스로부터 직접 빌드되는 *로컬* 의존성으로 사용할 수도 있고, 다른 서드파티 패키지처럼 배포되어 사용하는 *원격* 의존성으로 사용할 수도 있습니다.

로컬 배포 방식을 사용하면 전체 팀이 공통 코드를 작업하기가 더 쉬워집니다. 원격 배포 방식은 앱 개발 팀의 기존 워크플로를 그대로 유지할 수 있지만, 공통 코드의 변경 사항이 앱에 도달하기까지 더 오랜 시간이 걸립니다. 많은 팀이 이 두 가지를 결합하여 사용합니다. 즉, 기본적으로는 원격 의존성을 사용하고 개발 중에는 로컬 의존성으로 전환하여 작업합니다.

각 워크플로의 장단점 및 이를 결합하는 방법에 대한 자세한 내용은 [코드 공유 워크플로](multiplatform-project-code-sharing-workflow.md)를 참조하세요.

## 엄브렐러 모듈 배치 {id="umbrella-module-placement"}

공통 코드가 여러 팀에서 유지 관리하며 독립적으로 버전이 지정되는 라이브러리들로 분할되어 있는 경우, 엄브렐러 모듈을 어디에 배치하느냐에 따라 각 업데이트를 조율하는 데 필요한 공수가 결정됩니다.

예를 들어, 별도의 저장소에서 사전 빌드된(prebuilt) 엄브렐러 프레임워크를 배포하면 모든 라이브러리 업데이트가 단일 아티팩트를 거치도록 강제됩니다. 여러 팀이 협업하는 환경에서는 대신 각 iOS 앱의 저장소에 엄브렐러 모듈을 배치하는 것이 더 나은 접근 방식일 수 있습니다. 이렇게 하면 라이브러리 업데이트가 각 앱에 개별적으로 도달하며, 각 앱이 자체 라이브러리 세트와 버전을 선택할 수 있습니다.

각 옵션의 비교와 권장 설정은 [iOS 앱을 위한 엄브렐러 모듈 배치](multiplatform-ios-umbrella-module-placement.md)를 참조하세요.