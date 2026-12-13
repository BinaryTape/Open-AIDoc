[//]: # (title: 리포지토리 구성)

<web-summary>Kotlin Multiplatform 앱과 공유 모듈을 위한 모노레포, 2개, 3개 및 다중 리포지토리 구성을 비교합니다.</web-summary>

이 페이지에서는 각 접근 방식의 사용 사례와 함께 앱 및 공유 모듈의 코드를 리포지토리에 분산 배치하는 방법을 설명합니다.

## 모노레포: 모든 것을 하나의 리포지토리에 구성 {id="monorepo-everything-in-one-repository"}

일반적인 리포지토리 구성을 모노레포(monorepo) 구성이라고 부릅니다. 이 접근 방식은 Kotlin Multiplatform 샘플 및 튜토리얼에서 주로 사용됩니다. 이 경우 리포지토리에는 Android 및 iOS 앱뿐만 아니라 공유 모듈 또는 엄브렐러 모듈(umbrella module)을 포함한 여러 모듈이 모두 포함됩니다.

![모노레포 구성](monorepo-configuration-1.svg){width=700}

![모노레포 구성](monorepo-configuration-2.svg){width=700}

일반적으로 iOS 앱은 직접(direct) 연동 또는 CocoaPods 연동을 사용하여 Kotlin Multiplatform 공유 모듈을 일반 프레임워크처럼 가져와 사용합니다. 자세한 내용과 튜토리얼 링크는 [iOS 연동 방식](multiplatform-ios-integration-overview.md)을 참고하세요.

리포지토리가 버전 관리 시스템 아래에 있는 경우, 앱들과 공유 모듈은 동일한 버전을 갖게 됩니다.

<table>
  
<tr>
<th>장점</th>
     <th>단점</th>
</tr>

  
<tr>
<td>
    <list>
       <li>마법사(wizard)의 도움을 받아 쉽게 설정할 수 있습니다.</li>
       <li>모든 코드가 동일한 리포지토리에 위치하므로 iOS 개발자가 Kotlin Multiplatform 코드를 쉽게 다룰 수 있습니다.</li>
</list>
</td>
<td>
<list>
  <li>iOS 개발자가 익숙하지 않은 도구를 설치하고 구성해야 합니다.</li>
<li>이미 서로 다른 리포지토리에 저장되어 있는 기존 앱에는 이 접근 방식을 적용하기 어려운 경우가 많습니다.</li>
</list>
</td>
</tr>

</table>

기존 Android 및 iOS 앱이 이미 서로 다른 리포지토리에 저장되어 있는 경우, 이들을 하나로 병합하는 대신 Kotlin Multiplatform 부분을 Android 리포지토리에 추가하거나 별도의 리포지토리에 추가할 수 있습니다.

## 2개 리포지토리: Android + 공유 모듈 | iOS {id="two-repositories-android-shared-ios"}

또 다른 프로젝트 구성은 리포지토리를 2개로 나누는 것입니다. 이 경우 Kotlin Multiplatform 리포지토리에는 엄브렐러 모듈을 포함한 공유 모듈과 Android 앱이 함께 포함되며, Xcode 프로젝트에는 iOS 앱이 포함됩니다.

![2개 리포지토리 구성](two-repositories.svg){width=700}

Android 앱과 iOS 앱은 개별적으로 버전을 관리할 수 있으며, 공유 모듈은 Android 앱과 함께 버전이 관리됩니다.

## 3개 리포지토리: Android | iOS | 공유 모듈 {id="three-repositories-android-ios-shared"}

또 다른 옵션은 Kotlin Multiplatform 모듈을 위한 별도의 리포지토리를 두는 것입니다. 이 경우 Android 앱과 iOS 앱은 별도의 리포지토리에 저장되며, 프로젝트의 공유 코드는 여러 기능 모듈과 iOS용 엄브렐러 모듈을 포함할 수 있습니다.

![3개 리포지토리 구성](three-repositories.svg){width=700}

각 프로젝트는 개별적으로 버전을 관리할 수 있습니다. Kotlin Multiplatform 모듈 또한 버전을 지정하여 Android 또는 JVM 플랫폼용으로 배포(publish)해야 합니다. 각 기능 모듈을 독립적으로 배포하거나, 엄브렐러 모듈만 배포하고 Android 앱이 이를 의존하도록 구성할 수도 있습니다.

Android 아티팩트를 별도로 배포하는 것은 Kotlin Multiplatform 모듈이 Android 프로젝트의 일부로 포함되어 있는 시나리오에 비해 Android 개발자에게 추가적인 복잡성을 초래할 수 있습니다.

Android 팀과 iOS 팀 모두 버전이 지정된 동일한 아티팩트를 소비하면 버전 일치성(version parity)을 유지하며 작업할 수 있습니다. 팀 관점에서는 공유 Kotlin Multiplatform 코드를 Android 개발자가 "소유"하고 있다는 인상을 피할 수 있습니다. 기능 개발을 위해 버전이 지정된 사내 Kotlin 및 Swift 패키지를 이미 배포하고 있는 대규모 프로젝트의 경우, 공유 Kotlin 아티팩트를 배포하는 작업은 기존 워크플로의 자연스러운 일부가 됩니다.

## 다중 리포지토리: Android | iOS | 여러 라이브러리 {id="many-repositories-android-ios-multiple-libraries"}

여러 플랫폼의 여러 앱 간에 기능을 공유해야 하는 경우, Kotlin Multiplatform 코드가 포함된 여러 리포지토리를 사용하는 편이 좋을 수 있습니다. 예를 들어 제품 전체에서 공통으로 사용되는 로깅 라이브러리를 자체 버전 관리가 적용된 별도의 리포지토리에 저장할 수 있습니다.

이 경우 여러 개의 Kotlin Multiplatform 라이브러리 리포지토리를 두게 되며, 각 라이브러리는 iOS(`.klib`) 아티팩트를 포함하여 개별적으로 버전이 관리되고 배포됩니다. 여러 iOS 앱이 이러한 라이브러리 중 서로 다른 하위 집합을 사용하는 경우, 각 앱은 자신이 사용하는 라이브러리에 의존하는 자체 엄브렐러 모듈이 필요합니다.

권장하는 접근 방식은 이 엄브렐러 모듈을 iOS 앱 리포지토리에 배치하는 것입니다. 엄브렐러 모듈에는 기능 코드가 포함되지 않습니다. 즉, 라이브러리와 해당 버전을 나열하고 iOS 빌드의 일부로서 로컬에서 iOS 프레임워크를 빌드합니다. 이렇게 하면 iOS 앱에서 각 라이브러리를 개별적으로 업데이트할 수 있으며, iOS 앱이 여러 개인 경우 각 앱이 자신만의 라이브러리 세트를 가져올 수 있습니다.

![배포된 공유 라이브러리 중 선택된 하위 집합을 확인하고 별도의 iOS 프레임워크를 빌드하는 자체 엄브렐러 모듈이 포함된 각 iOS 앱 리포지토리를 보여주는 다이어그램](umbrella-module-ios-repo.svg)

또는 각 앱에 대해 엄브렐러 모듈을 포함하는 별도의 리포지토리를 추가로 두고, 앱을 위한 사전 빌드된(prebuilt) 엄브렐러 프레임워크를 배포할 수도 있습니다.

![다중 리포지토리 구성](many-repositories.svg){width=700}

별도의 엄브렐러 리포지토리를 두는 방식도 동작하지만, 라이브러리를 업데이트할 때마다 두 리포지토리에서 모두 변경이 필요하므로 업데이트가 한꺼번에 묶이게 되고 팀 간 조율 비용이 증가하는 경향이 있습니다. 자세한 비교와 권장 설정은 [iOS 앱을 위한 엄브렐러 모듈 배치](multiplatform-ios-umbrella-module-placement.md)를 참고하세요.

각 라이브러리 또한 버전을 관리하여 Android 또는 JVM 플랫폼용으로 배포해야 합니다. 앱들과 각 라이브러리는 개별적으로 버전을 관리할 수 있습니다.

## 참고 항목 {id="see-also"}

* [모든 프로젝트 구성 측면 개요](multiplatform-project-configuration.md)
* [코드 공유 워크플로 알아보기](multiplatform-project-code-sharing-workflow.md)
* [엄브렐러 모듈을 배치할 위치 선택](multiplatform-ios-umbrella-module-placement.md)