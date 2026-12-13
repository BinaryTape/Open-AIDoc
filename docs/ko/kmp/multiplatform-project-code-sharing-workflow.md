[//]: # (title: 코드 공유 워크플로)

<web-summary>앱에서 Kotlin Multiplatform 공유 코드를 사용하는 로컬 및 원격 방식을 비교하고 개발 중에 워크플로를 전환하는 방법을 알아봅니다.</web-summary>

이 페이지에서는 개발 중에 앱이 공유 코드를 사용하는 방법을 설명합니다.
프로젝트 구성의 전반적인 개요는 [Kotlin Multiplatform 프로젝트 구성 선택](multiplatform-project-configuration.md)을 참조하세요.
프레임워크를 Xcode 프로젝트에 연결하는 사용 가능한 방법은 [iOS 연동 방식](multiplatform-ios-integration-overview.md)을 참조하세요.

앱은 Kotlin Multiplatform 공유 모듈의 코드를 _로컬(local)_ 또는 _원격(remote)_ 의존성으로 사용할 수 있습니다. 앱 빌드의 일부로 공유 코드를 소스에서 빌드하여 로컬 의존성을 사용할 수 있습니다. 이 경우 공유 코드를 게시할 필요가 없습니다. 또는 공유 코드가 포함된 아티팩트를 어딘가에 게시하고 다른 서드파티 의존성과 마찬가지로 앱이 이를 원격 의존성으로 사용하도록 할 수도 있습니다.

각 워크플로에 드는 비용은 플랫폼에 따라 다를 수 있습니다.
예를 들어 Android 및 데스크톱 JVM 앱은 Kotlin 빌드를 통해 공유 코드를 직접 사용하며, 게시된 아티팩트에는 일반적으로 소스가 포함되어 있으므로 원격 의존성을 탐색하고 디버깅하기가 간단합니다.
반면 iOS 앱은 공유 코드를 바이너리 프레임워크로 사용하므로 워크플로가 더 복잡해집니다.
iOS 연동에 대한 자세한 내용은 [iOS 연동 방식](multiplatform-ios-integration-overview.md)을 참조하세요.

## 로컬: 소스 배포 {id="local-source-distribution"}

로컬 배포는 별도의 게시 작업 없이 앱이 Kotlin Multiplatform 모듈의 코드를 직접 사용하는 방식입니다.
예를 들어 Android 및 iOS 팀원 모두가 공유 Kotlin Multiplatform 코드를 편집하고자 할 때 이 워크플로가 사용됩니다.

로컬 배포는 아티팩트를 게시할 필요가 없는 모노레포(monorepo) 프로젝트 구성에서 기본 워크플로로 사용되거나, 원격 워크플로 외에 로컬 개발용으로 추가하여 사용할 수 있습니다.
자세한 내용은 [로컬 의존성으로 전환하여 로컬 개발 속도 높이기](#speed-up-local-development-by-switching-to-a-local-dependency)를 참조하세요.

이 워크플로는 모든 팀원이 프로젝트 전체의 코드를 편집할 준비가 되어 있을 때 가장 효과적입니다. 여기에는 공통 부분을 변경한 후 Android 및 iOS 파트를 모두 다루는 작업이 포함됩니다. 이상적으로는 모든 팀원이 공통 코드를 수정한 후 Android 및 iOS 앱을 모두 열고 실행해 볼 수 있도록 IntelliJ IDEA/Android Studio와 Xcode를 설치해 두는 것이 좋습니다.

<table>
  
<tr>
<th>장점</th>
     <th>단점</th>
</tr>

  
<tr>
<td>
    <list>
       <li>Android 및 iOS 팀원 모두가 Kotlin Multiplatform 코드를 쉽게 편집할 수 있어, 공유 코드의 생성과 유지 관리가 공동의 책임이 됩니다. 이는 팀 간의 고립을 방지하고 협업을 촉진합니다.</li>
       <li>공유 코드에 대한 별도의 버전 관리 및 게시가 필요하지 않습니다.</li>
       <li>iOS 팀원이 아티팩트가 생성되고 게시될 때까지 기다릴 필요가 없으므로 개발 워크플로가 더 빠릅니다.</li>
   </list>
</td>
<td>
  <list>
    <li>팀원들이 자신의 머신에 전체 개발 환경을 구축해야 합니다.</li>
    <li>공유되는 코드가 늘어나고 팀 규모가 커질수록 변경 사항 관리가 어려워집니다.</li>
  </list>
</td>
</tr>

</table>

## 원격: 아티팩트 배포 {id="remote-artifact-distribution"}

원격 배포는 공유 코드가 Maven 저장소와 같은 곳에 아티팩트로 게시되어 다른 의존성과 마찬가지로 앱에서 이를 사용하는 것을 의미합니다. 앱마다 서로 다른 워크플로를 사용할 수도 있습니다. 예를 들어 Android 앱은 공유 코드를 로컬로 사용하고, iOS 앱은 원격으로 사용할 수 있습니다.

원격 배포는 기존 프로젝트에 점진적으로 기술을 도입할 때 자주 사용됩니다.
저장소가 둘 이상인 팀은 주로 원격 배포를 사용하여 프로젝트 코드를 관리합니다.

<table>
  
<tr>
<th>장점</th>
     <th>단점</th>
</tr>

  
<tr>
<td>앱 팀이 공유 코드를 빌드하거나 편집할 필요가 없으며, 각 앱은 업데이트할 준비가 될 때까지 특정 버전을 유지할 수 있습니다.</td>
<td>
  <list>
    <li>공유 코드를 편집하고 빌드하는 과정에 게시와 버전 관리가 수반되므로 앱 개발자의 워크플로가 느려집니다.</li>
   <li>공유 코드의 유지 관리는 온전히 이를 전담하는 팀원의 몫이 됩니다.</li>
   <li>라이브러리 팀은 여러 라이브러리 간에 공유 의존성과 Kotlin 버전의 호환성을 유지해야 합니다. <a href="#keeping-track-of-versions-of-consumed-libraries">사용 중인 라이브러리 버전 추적</a>을 참조하세요.</li>
  </list>
</td>
</tr>

</table>

### 사용 중인 라이브러리 버전 추적 {id="keeping-track-of-versions-of-consumed-libraries"}

앱이 개별적으로 게시된 여러 Kotlin Multiplatform 라이브러리를 사용할 때, 앱 빌드는 공통 플랫폼 모듈, `kotlinx.coroutines` 또는 Ktor와 같이 이들이 공유하는 각 의존성의 단일 버전을 확인(resolve)합니다.
기본적으로 Gradle은 요청된 가장 높은 버전을 선택하므로, 하나의 라이브러리를 업데이트하면 다른 라이브러리에서 사용하는 의존성까지 함께 업데이트될 수 있습니다.
예기치 않은 변경을 방지하려면 모든 라이브러리 프로젝트가 사용하는 공유 버전 카탈로그(version catalog)를 게시하는 등의 방식을 통해 라이브러리 팀 간에 공통 의존성 버전을 합의하세요.

각 라이브러리를 빌드하는 데 사용된 Kotlin 버전도 중요합니다.
Kotlin 컴파일러는 동일하거나 이전 버전의 Kotlin에서 생성된 klib 아티팩트를 사용할 수 있지만, 이후 버전에서 생성된 klib을 읽을 수 있다는 보장은 없으며, cinterop으로 생성된 klib은 Kotlin 버전 간의 호환성이 보장되지 않습니다.
라이브러리를 사용하는 프로젝트(예: iOS 프레임워크를 생성하는 모듈)는 모든 라이브러리보다 같거나 더 최신 버전의 Kotlin으로 빌드하고, 해당 프로젝트에서 먼저 Kotlin을 업데이트하세요. 자세한 내용은 [Kotlin klib 바이너리](https://kotlinlang.org/docs/kotlin-evolution-principles.html#kotlin-klib-binaries)를 참조하세요.

## 로컬 의존성으로 전환하여 로컬 개발 속도 높이기 {id="speed-up-local-development-by-switching-to-a-local-dependency"}

앱이 공유 코드를 원격으로 사용하더라도 변경 사항을 개발하는 동안에는 로컬 의존성으로 전환했다가, 변경 사항이 릴리스되면 다시 게시된 버전으로 되돌릴 수 있습니다.

Android 및 데스크톱 JVM 앱과 같이 Gradle로 빌드된 앱의 경우, `includeBuild()`를 사용하여 공유 코드가 있는 프로젝트를 [복합 빌드(composite build)](https://docs.gradle.org/current/userguide/composite_builds.html)로 포함하세요.
포함된 프로젝트가 게시된 아티팩트와 동일한 그룹(group) 및 이름(name)을 갖는 경우, Gradle은 게시된 버전을 다운로드하는 대신 소스에서 빌드합니다.

iOS 앱의 경우, [로컬 개발을 위한 로컬 의존성 설정](multiplatform-ios-integration-overview.md#direct-dependency-for-local-development-remote-for-publishing)을 참조하세요.

## 다음 단계 {id="what-s-next"}

* [모듈 구성 알아보기](multiplatform-project-module-configurations.md)
* [저장소 구성 알아보기](multiplatform-project-repository-configurations.md)
* [iOS 연동 방식 선택](multiplatform-ios-integration-overview.md)