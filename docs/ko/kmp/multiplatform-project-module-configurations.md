[//]: # (title: 모듈 구성)

<web-summary>단일 공유 Kotlin Multiplatform 모듈과 여러 기능 모듈을 비교하고, 엄브렐러 모듈이 iOS를 어떻게 지원하는지 알아봅니다.</web-summary>

이 페이지에서는 공유 코드를 Kotlin Multiplatform 모듈로 구성하는 두 가지 방법, 즉 모든 코드를 단일 모듈에 유지하는 방법과 여러 공유 모듈에 분산하는 방법에 대해 설명합니다.

## 단일 공유 모듈 {id="single-shared-module"}

가장 단순한 모듈 구성은 프로젝트에 단 하나의 공유 Kotlin Multiplatform 모듈만 포함하는 것입니다.

![단일 공유 모듈](single-shared-module.svg){width=700}

Android 앱은 일반 Kotlin 모듈과 마찬가지로 Kotlin Multiplatform 공유 모듈에 의존할 수 있습니다. 하지만 iOS는 Kotlin을 직접 사용할 수 없으므로, iOS 앱은 Kotlin Multiplatform 모듈에서 생성된 iOS 프레임워크에 의존해야 합니다. 프레임워크를 iOS 앱에 연결하는 방법은 [iOS 통합 방법](multiplatform-ios-integration-overview.md)을 참고하세요.

<table>
  
<tr>
<th>장점</th>
     <th>단점</th>
</tr>

  
<tr>
<td>
    <list>
       <li>단 하나의 모듈로 이루어진 단순한 설계는 인지적 부담을 줄여줍니다. 기능을 어디에 배치해야 할지, 논리적으로 어떻게 분할해야 할지 고민할 필요가 없습니다.</li>
       <li>프로젝트의 시작점으로 매우 적합합니다.</li>
</list>
</td>
<td>
<list>
  <li>공유 모듈이 커질수록 컴파일 시간이 증가합니다.</li>
  <li>이 설계에서는 기능을 개별적으로 분리하거나 앱에 필요한 기능에만 의존하도록 구성할 수 없습니다.</li>
</list>
</td>
</tr>

</table>

## 여러 공유 모듈 {id="several-shared-modules"}

공유 모듈이 커짐에 따라 기능 모듈(feature module)로 분할하는 것이 좋습니다. 이를 통해 단일 모듈 구성과 관련된 확장성 문제를 방지할 수 있습니다.

Android 앱은 모든 기능 모듈에 직접 의존하거나, 필요한 경우 일부 모듈에만 의존할 수 있습니다.

iOS 앱은 Kotlin Multiplatform 모듈에서 생성된 하나의 프레임워크에 의존할 수 있습니다. 여러 모듈을 사용하는 경우, 사용 중인 모든 모듈에 의존하는 추가 모듈인 _엄브렐러 모듈(umbrella module)_을 추가한 다음, 모든 모듈을 포함하는 프레임워크인 _엄브렐러 프레임워크(umbrella framework)_를 구성해야 합니다. 그 이유는 [아래에 자세히 설명되어 있습니다](#why-do-you-need-an-umbrella-framework).

엄브렐러 프레임워크 번들은 프로젝트의 모든 공유 모듈을 포함하며, iOS 앱으로 임포트됩니다.

<table>
  
<tr>
<th>장점</th>
     <th>단점</th>
</tr>

  
<tr>
<td>
    <list>
       <li>공유 코드에 대한 관심사 분리(Separation of concerns).</li>
       <li>더 우수한 확장성.</li>
       </list>
</td>
<td>
<list>
  <li>엄브렐러 프레임워크 설정을 포함하여 구성이 더 복잡합니다.</li>
 <li>모듈 간 의존성 관리가 더 까다로워집니다.</li>
</list>
</td>
</tr>

</table>

엄브렐러 모듈을 설정하려면 모든 기능 모듈에 의존하는 별도의 모듈을 추가하고, 이 모듈에서 프레임워크를 생성합니다.

![엄브렐러 프레임워크](umbrella-framework.svg){width=700}

Android 앱은 일관성을 위해 엄브렐러 모듈에 의존하거나 개별 기능 모듈에 의존할 수 있습니다. 엄브렐러 모듈에는 유용한 유틸리티 함수와 의존성 주입(DI) 설정 코드가 포함되는 경우가 많습니다.

일반적으로 프레임워크 아티팩트가 원격 의존성으로 소비될 때, 일부 모듈만 엄브렐러 프레임워크로 내보낼(export) 수 있습니다. 이렇게 하는 주된 이유는 자동 생성된 코드가 제외되도록 하여 최종 아티팩트의 크기를 줄이기 위함입니다.

엄브렐러 프레임워크 방식의 알려진 제약 사항은 iOS 앱이 기능 모듈 중 일부만 선택적으로 사용할 수 없다는 점입니다. 즉, 모든 모듈을 자동으로 소비하게 됩니다. 여러 iOS 앱에 서로 다른 기능 모듈 하위 집합이 필요한 경우, 각 앱에 대해 별도의 엄브렐러 모듈을 만드세요. 이 기능에 대한 개선 사항을 제안하려면 [KT-42247](https://youtrack.jetbrains.com/issue/KT-42247) 및 [KT-42250](https://youtrack.jetbrains.com/issue/KT-42250)에 사용 사례를 작성해 주세요.

> [저장소 구성](multiplatform-project-repository-configurations.md) 페이지의 예제에서 iOS 앱이 엄브렐러 모듈에 의존한다는 것은, 해당 모듈에서 생성된 엄브렐러 프레임워크에 의존한다는 의미입니다.
>
{style="tip"}

엄브렐러 모듈이 반드시 기능 모듈과 동일한 저장소에 있을 필요는 없습니다. 기능 모듈이 서로 다른 팀에서 개발되어 별도의 라이브러리로 게시되는 경우, 엄브렐러 모듈을 iOS 앱 저장소에 배치할 수 있습니다. 자세한 내용은 [iOS 앱을 위한 엄브렐러 모듈 배치](multiplatform-ios-umbrella-module-placement.md)를 참고하세요.

### 왜 엄브렐러 프레임워크가 필요한가요? {initial-collapse-state="collapsed" collapsible="true" id="why-do-you-need-an-umbrella-framework"}

서로 다른 Kotlin Multiplatform 공유 모듈에서 생성된 여러 프레임워크를 iOS 앱에 포함하는 것도 가능하지만, 이 방식은 권장하지 않습니다. Kotlin Multiplatform 모듈이 프레임워크로 컴파일될 때, 결과 프레임워크에는 해당 모듈의 모든 의존성이 포함됩니다. 둘 이상의 모듈이 동일한 의존성을 사용하면서 iOS에 별도의 프레임워크로 노출되는 경우, Kotlin/Native 컴파일러는 해당 의존성을 중복으로 포함시킵니다.

이러한 중복은 여러 문제를 야기합니다. 첫째, iOS 앱 크기가 불필요하게 커집니다. 둘째, 특정 의존성의 코드 구조가 중복된 의존성의 코드 구조와 호환되지 않습니다. 이로 인해 iOS 애플리케이션 내에서 동일한 의존성을 공유하는 두 모듈을 통합하려고 할 때 문제가 발생합니다. 예를 들어, 서로 다른 모듈이 동일한 의존성을 통해 전달하는 어떠한 상태도 서로 연결되지 않습니다. 이는 예기치 않은 동작과 버그로 이어질 수 있습니다. 정확한 제약 사항에 대한 자세한 내용은 [TouchLab 문서](https://touchlab.co/multiple-kotlin-frameworks-in-application/)를 참고하세요.

Kotlin은 공통 프레임워크 의존성을 별도로 생성하지 않습니다. 그렇지 않으면 중복이 발생할 수 있고, 앱에 추가되는 모든 Kotlin 바이너리는 가능한 한 작아야 하기 때문입니다. 전체 Kotlin 런타임과 모든 의존성의 코드를 전부 포함하는 것은 낭비입니다. Kotlin 컴파일러는 특정 빌드에 정확히 필요한 부분만 남기도록 바이너리를 최적화(trim)할 수 있습니다. 그러나 다른 빌드에서 무엇이 필요할지 알 수 없으므로, 의존성을 공유하도록 구성하는 것은 현실적으로 어렵습니다. 현재 이 문제의 영향을 최소화하기 위한 다양한 방안을 모색하고 있습니다.

이 문제의 해결책은 엄브렐러 프레임워크를 사용하는 것입니다. 엄브렐러 프레임워크는 중복 의존성으로 인해 iOS 앱이 비대해지는 것을 방지하고, 최종 결과 아티팩트를 최적화하며, 의존성 간의 비호환성으로 인한 문제를 해결합니다.

## 함께 보기 {id="see-also"}

* [프로젝트 구성의 모든 측면 개요](multiplatform-project-configuration.md)
* [저장소 구성 알아보기](multiplatform-project-repository-configurations.md)
* [코드 공유 워크플로 알아보기](multiplatform-project-code-sharing-workflow.md)
* [엄브렐러 모듈 배치 위치 선택하기](multiplatform-ios-umbrella-module-placement.md)