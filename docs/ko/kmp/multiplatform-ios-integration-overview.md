[//]: # (title: iOS 통합 방식)

<web-summary>Kotlin Multiplatform 프레임워크를 iOS 앱에 통합하는 로컬 및 원격 방식을 비교하고 팀에 적합한 워크플로를 선택하세요.</web-summary>

Kotlin Multiplatform 공유 모듈을 iOS 앱에 통합할 수 있습니다. 이를 위해 공유 모듈에서 [iOS 프레임워크](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)를 생성한 다음, 이를 iOS 프로젝트에 의존성으로 추가합니다.

![iOS 통합 구성도](ios-integration-scheme.svg)

이 프레임워크는 로컬 또는 원격 의존성으로 가져와 사용할 수 있습니다. 전체 코드베이스를 완전히 제어하고 공통 코드가 변경되었을 때 최종 애플리케이션에 즉시 반영되도록 하려면 로컬 통합을 선택하세요.

최종 애플리케이션의 코드베이스를 공통 코드베이스와 명확하게 분리하려면 원격 통합을 설정하세요. 이 경우 공유 코드는 일반적인 서드파티 의존성처럼 최종 애플리케이션에 통합됩니다.

팀 전체 관점에서 각 워크플로의 트레이드오프에 대해 알아보려면 [코드 공유 워크플로](multiplatform-project-code-sharing-workflow.md)를 참조하세요.

## iOS 개발자 관점에서의 로컬 및 원격 통합 {id="what-local-and-remote-integration-mean-for-ios-developers"}

로컬 및 원격 통합은 iOS 개발자에게 다음과 같은 특징이 있습니다.

### 로컬 통합의 경우 {id="with-local-integration"}

로컬 배포 방식에서는 iOS 앱 빌드가 iOS 프레임워크 생성을 트리거합니다. 즉, iOS 개발자가 Kotlin Multiplatform 코드의 변경 사항을 즉시 확인할 수 있습니다.

![로컬 소스 배포](local-source-distribution.svg){width=700}

iOS 개발자는 IntelliJ IDEA 또는 Android Studio를 설치해야 하며, Kotlin 및 Gradle에 대한 기본적인 지식이 필요합니다.

### 원격 통합의 경우 {id="with-remote-integration"}

원격 통합은 iOS 개발자의 워크플로와 빌드 프로세스를 크게 변경하지 않습니다.

<table>
  
<tr>
<th>장점</th>
     <th>단점</th>
</tr>

  
<tr>
<td>직접 참여하지 않는 iOS 팀원은 Kotlin 코드를 작성하거나 IntelliJ IDEA/Android Studio 또는 Gradle 같은 도구의 사용법을 배울 필요가 없습니다. 이는 팀의 진입 장벽을 크게 낮춰줍니다.</td>
<td>
  <list>
   <li>iOS에서 공유 Kotlin 코드를 디버깅하기 어렵습니다.</li>
   <li>iOS 팀원이 공유 코드에 기여할 가능성이 크게 줄어듭니다.</li>
   <li>여러 모듈이 하나의 사전 빌드된 엄브렐러 프레임워크(umbrella framework)로 게시되는 경우, 어느 한 모듈이 변경될 때마다 새로운 엄브렐러 릴리스가 필요합니다. 릴리스가 일괄로 묶여 진행되면 iOS 개발자는 여러 모듈의 변경 사항을 한 번에 적용해야 합니다.</li>
  </list>
</td>
</tr>

</table>

시작 단계에서는 원격 배포 워크플로를 간소화해 주는 TouchLab의 서드파티 도구인 [KMMBridge](https://touchlab.co/trykmmbridge)를 사용할 수 있습니다.

또는 직접 유사한 워크플로를 구축할 수도 있습니다.

![원격 아티팩트 배포](remote-artifact-distribution.svg){width=700}

## 로컬 통합 {id="local-integration"}

로컬 환경 설정에서는 두 가지 주요 통합 옵션이 있습니다. 특수 스크립트를 통한 직접 통합을 사용하여 Kotlin 빌드를 iOS 빌드의 일부로 포함할 수 있습니다. Kotlin Multiplatform 프로젝트에 Pod 의존성이 있다면 CocoaPods 통합 방식을 사용하세요.

### 직접 통합 {id="direct-integration"}

Xcode 프로젝트에 특수 스크립트를 추가하여 Kotlin Multiplatform 프로젝트의 iOS 프레임워크를 직접 연결할 수 있습니다. 이 스크립트는 프로젝트 빌드 설정의 빌드 단계(build phase)에 통합됩니다.

이 통합 방식은 Kotlin Multiplatform 프로젝트에서 CocoaPods 의존성을 가져오지 **않는** 경우에 적합합니다.

[Kotlin Multiplatform IDE 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)을 사용하는 경우 직접 통합이 기본적으로 적용됩니다.

자세한 내용은 [직접 통합](multiplatform-direct-integration.md)을 참조하세요.

### 로컬 패키지를 통한 SwiftPM 통합 {id="swiftpm-integration-with-a-local-package"}

KMP iOS 프레임워크는 [Swift Package Manager](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/)를 통해 로컬 Swift 패키지에 의존할 수 있습니다.

이 통합 방식은 다음과 같은 경우에 적합합니다.

* Swift 패키지를 사용하는 iOS 프로젝트와 함께 모노레포(mono repository) 구조로 구성되어 있는 경우
* Kotlin Multiplatform 프로젝트에 대체 불가능한 CocoaPods 의존성이 없는 경우

로컬 Swift 패키지 의존성을 프로젝트에 추가하는 방법은 [Swift 패키지를 의존성으로 추가하기](multiplatform-spm-import.md#importing-local-swift-packages)를 참조하세요.

### 로컬 podspec을 통한 CocoaPods 통합 {id="cocoapods-integration-with-a-local-podspec"}

Swift 및 Objective-C 프로젝트에서 널리 사용되는 의존성 관리자인 [CocoaPods](https://cocoapods.org/)를 통해 Kotlin Multiplatform 프로젝트의 iOS 프레임워크를 연결할 수 있습니다.

이 통합 방식은 다음과 같은 경우에 적합합니다.

* CocoaPods를 사용하는 iOS 프로젝트와 함께 모노레포 구조로 구성되어 있는 경우
* Kotlin Multiplatform 프로젝트에서 CocoaPods 의존성을 가져오는 경우

로컬 CocoaPods 의존성을 사용한 워크플로 설정 방법은 [CocoaPods 개요 및 설정](multiplatform-cocoapods-overview.md)을 참조하세요.

## 원격 통합 {id="remote-integration"}

원격 통합의 경우, 프로젝트에서 Swift Package Manager(SwiftPM) 또는 CocoaPods 의존성 관리자를 사용하여 Kotlin Multiplatform 프로젝트의 iOS 프레임워크를 연결할 수 있습니다.

### XCFramework를 활용한 SwiftPM {id="swiftpm-with-xcframeworks"}

Kotlin Multiplatform 프로젝트에서 XCFramework를 내보낼 수도 있고, KMP 프로젝트에 원격 Swift 패키지를 의존성으로 가져올 수도 있습니다.
* XCFramework로 Swift 패키지를 만들고 배포하는 방법은 [Swift 패키지 내보내기 설정](multiplatform-spm-export.md)을 참조하세요.
* Swift 패키지를 의존성으로 추가하는 방법은 [SwiftPM 가져오기 문서](multiplatform-spm-import.md)를 참조하세요.

### XCFramework를 활용한 CocoaPods 통합 {id="cocoapods-integration-with-xcframeworks"}

Kotlin CocoaPods Gradle 플러그인으로 XCFramework를 빌드한 다음, 모바일 앱과 별도로 CocoaPods를 통해 프로젝트의 공유 부분을 배포할 수 있습니다.

자세한 내용은 [최종 네이티브 바이너리 빌드](multiplatform-build-native-binaries.md#build-xcframeworks)를 참조하세요.

## 로컬 개발에는 직접 의존성, 배포에는 원격 의존성 활용 {id="direct-dependency-for-local-development-remote-for-publishing"}

많은 팀이 Kotlin Multiplatform 기술을 도입할 때 iOS 개발자의 개발 프로세스를 그대로 유지하기 위해 원격 통합 워크플로를 선택합니다. 하지만 이 방식은 Kotlin Multiplatform 코드 개발을 더 번거롭게 만듭니다. 이에 대한 한 가지 해결책은 로컬 개발을 위한 워크플로를 추가로 구성하여, Kotlin Multiplatform 모듈에서 생성된 프레임워크에 iOS가 직접 의존하도록 설정하는 것입니다.

로컬 워크플로를 사용하면 공통 Kotlin 코드를 다시 빌드한 후 iOS에서 변경 사항을 즉시 확인할 수 있습니다. 기능 구현이 완료되면 개발자는 다시 원격 워크플로로 전환하여 변경 사항을 게시할 수 있습니다. 먼저 공유 모듈을 게시한 다음 업데이트된 의존성이 적용된 앱을 게시합니다.

원격 통합에는 Swift Package Manager를 사용하고, 로컬 통합에는 프레임워크를 직접 통합하세요.

<!-- This tutorial [TODO] describes how to switch workflows by choosing the corresponding scheme in Xcode:
[TODO screenshot] -->

## 엄브렐러 프레임워크: 공유 모듈이 여러 개인 경우 {id="umbrella-frameworks-when-there-are-several-shared-modules"}

여러 개의 공유 라이브러리가 있는 경우(예: 서로 다른 팀에서 기여하는 경우), 엄브렐러 프레임워크(umbrella framework) 방식을 사용하면 통합이 수월해집니다.

이 방식에서는 Kotlin Multiplatform 라이브러리가 일반 Kotlin 아티팩트처럼 원격으로 게시됩니다. 엄브렐러 iOS 프레임워크는 iOS 앱 리포지토리에서 빌드되며, 모든 Kotlin 아티팩트에 의존하여 이를 iOS 앱에서 사용할 수 있는 단일 프레임워크로 결합합니다. 이 구성에서 iOS 개발자는 Kotlin 코드를 편집하지 않지만, iOS 빌드가 Gradle 태스크를 실행하여 엄브렐러 프레임워크를 생성합니다.

이 설정에 대한 자세한 내용은 [iOS 앱을 위한 엄브렐러 모듈 배치](multiplatform-ios-umbrella-module-placement.md)를 참조하세요.