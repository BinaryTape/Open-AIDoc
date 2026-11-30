[//]: # (title: 다양한 플랫폼에서의 기본 UI 동작)

Compose Multiplatform은 여러 플랫폼에서 가능한 한 동일하게 동작하는 앱을 제작할 수 있도록 지원하는 것을 목표로 합니다.
이 페이지에서는 Compose Multiplatform을 사용하여 여러 플랫폼을 위한 공유 UI 코드를 작성할 때 예상되는 불가피한 차이점이나 일시적인 절충안에 대해 알아볼 수 있습니다.

## 프로젝트 구조 {id="project-structure"}

타깃으로 하는 플랫폼에 관계없이, 각 플랫폼에는 전용 진입점(entry point)이 필요합니다.

* Android의 경우, 공통 코드의 메인 컴포저블을 표시하는 역할을 하는 `Activity`가 진입점입니다.
* iOS 앱의 경우, 앱을 초기화하는 `@main` 클래스 또는 구조체입니다.
* JVM 앱의 경우, 메인 공통 컴포저블을 시작하는 애플리케이션을 구동하는 `main()` 함수입니다.
* Kotlin/JS 또는 Kotlin/Wasm 앱의 경우, 메인 공통 코드 컴포저블을 웹 페이지에 연결하는 `main()` 함수입니다.

앱에 필요한 특정 플랫폼 전용 API는 멀티플랫폼을 지원하지 않을 수 있으며, 이 경우 플랫폼별 소스 세트(source set)에서 이러한 API 호출을 구현해야 합니다.
이를 구현하기 전에 사용 가능한 모든 Kotlin Multiplatform 라이브러리를 종합적으로 분류하는 JetBrains 프로젝트인 [klibs.io](https://klibs.io/)를 확인해 보세요.
네트워크 코드, 데이터베이스, 코루틴 등을 위한 다양한 라이브러리가 이미 준비되어 있습니다.

## 입력 방식 {id="input-methods"}

### 소프트웨어 키보드 {id="software-keyboards"}

각 플랫폼은 텍스트 필드가 활성화될 때 키보드가 나타나는 방식을 포함하여 소프트웨어 키보드를 약간씩 다르게 처리할 수 있습니다.

Compose Multiplatform은 [Compose 윈도우 인셋(window insets) 방식](https://developer.android.com/develop/ui/compose/system/insets)을 채택하고 있으며, [안전 영역(safe area)](https://developer.apple.com/documentation/UIKit/positioning-content-relative-to-the-safe-area)을 고려하기 위해 iOS에서도 이를 모방합니다.
구현 방식에 따라 iOS에서는 소프트웨어 키보드의 위치가 약간 다를 수 있습니다.
두 플랫폼 모두에서 키보드가 중요한 UI 요소를 가리지 않는지 반드시 확인하세요.

### 터치 및 마우스 지원 {id="touch-and-mouse-support"}

현재 데스크톱 구현에서는 모든 포인터 조작을 마우스 제스처로 해석하므로 멀티터치 제스처를 지원하지 않습니다.
예를 들어, 널리 사용되는 핀치 투 줌(pinch-to-zoom) 제스처는 동시에 두 개의 터치를 처리해야 하므로 Compose Multiplatform 데스크톱 환경에서는 구현할 수 없습니다.

## UI 동작 및 외관 {id="ui-behavior-and-appearance"}

### 플랫폼 고유 기능 {id="platform-specific-functionality"}

일부 일반적인 UI 요소는 Compose Multiplatform에서 다루지 않으며 프레임워크를 사용해 커스터마이징할 수 없습니다.
따라서 플랫폼마다 다르게 보일 수 있음을 염두에 두어야 합니다.

네이티브 팝업 뷰가 그 예입니다. Compose Multiplatform 텍스트 필드에서 텍스트를 선택할 때 **복사(Copy)**나 **번역(Translate)**과 같이 기본적으로 제안되는 동작은 앱이 실행 중인 플랫폼에 따라 달라집니다.

### 스크롤 물리 효과 {id="scroll-physics"}

Android와 iOS의 경우 스크롤 감각은 각 플랫폼의 동작에 맞춰져 있습니다.
데스크톱의 경우 스크롤 지원은 마우스 휠로 제한됩니다([터치 및 마우스 지원](#touch-and-mouse-support) 참고).

### 상호 운용 뷰 {id="interop-views"}

공통 컴포저블 내에 네이티브 뷰를 포함하거나 그 반대로 구현하려면, Compose Multiplatform에서 지원하는 플랫폼별 메커니즘을 숙지해야 합니다.

iOS의 경우 [SwiftUI](compose-swiftui-integration.md) 및 [UIKit](compose-uikit-integration.md)과의 상호 운용 코드에 대한 별도의 가이드가 제공됩니다.

데스크톱의 경우 Compose Multiplatform은 [Swing 상호 운용성](compose-desktop-swing-interoperability.md)을 지원합니다.

웹의 경우 Compose Multiplatform은 [HTML 요소 임베딩](whats-new-compose-190.md#new-api-for-embedding-html-content) 및 [WebGL 상호 운용성](compose-webgl-interop.md)을 지원합니다.

### 뒤로 가기 제스처 {id="back-gesture"}

Android 기기는 기본적으로 뒤로 가기 제스처를 지원하며, 모든 화면이 어떤 방식으로든 **뒤로 가기(Back)** 버튼에 반응합니다.

iOS에서는 사용자 경험 기대치를 충족하기 위해 유사한 기능을 구현하도록 권장되지만, 기본적으로는 뒤로 가기 제스처가 제공되지 않습니다.
iOS용 Compose Multiplatform은 Android 기능을 모방하기 위해 기본적으로 뒤로 가기 제스처를 지원합니다.

데스크톱에서 Compose Multiplatform은 **Esc** 키를 기본 뒤로 가기 트리거로 사용합니다.

자세한 내용은 [뒤로 가기 제스처](compose-navigation.md#back-gesture) 섹션을 참조하세요.

### 텍스트 {id="text"}

텍스트의 경우, Compose Multiplatform은 여러 플랫폼 간의 픽셀 단위 일치(pixel-perfect)를 보장하지 않습니다.

* 폰트를 명시적으로 설정하지 않으면 각 시스템마다 텍스트에 서로 다른 기본 폰트를 할당합니다.
* 동일한 폰트를 사용하더라도 각 플랫폼 고유의 문자 앤티앨리어싱(aliasing) 메커니즘으로 인해 눈에 띄는 차이가 발생할 수 있습니다.

이는 사용자 경험에 큰 영향을 미치지 않으며, 오히려 각 플랫폼에서 기본 폰트가 기대한 대로 자연스럽게 나타납니다.
그러나 이러한 픽셀 차이는 스크린샷 테스팅 등에 영향을 줄 수 있습니다.

<!-- this should be covered in benchmarking, not as a baseline Compose Multiplatform limitation 
### Initial performance {id="initial-performance"}

On iOS, you may notice a delay in the initial performance of individual screens compared to Android.
This can happen because Compose Multiplatform compiles UI shaders on demand.
So, if a particular shader is not cached yet, compiling it may delay rendering of a scene.

This issue affects only the first launch of each screen.
Once all necessary shaders are cached, subsequent launches are not delayed by compilation.
-->

## 개발자 경험 {id="developer-experience"}

### 미리보기 {id="previews"}

*미리보기(Previews)*는 IntelliJ IDEA 및 Android Studio에서 공유 UI 코드와 함께 렌더링할 수 있는, `@Preview` 어노테이션이 추가된 컴포저블의 레이아웃 프레젠테이션입니다.

미리보기를 사용하려면 명시적인 의존성이 포함된 특정 프로젝트 구성이 필요합니다.
프로젝트에서 미리보기를 활성화하는 방법은 [Compose UI 미리보기](compose-previews.md)를 참조하세요.

### 핫 리로드 {id="hot-reload"}

*핫 리로드(Hot reload)*는 추가적인 입력 없이 앱이 코드 변경 사항을 즉시 반영하는 기능을 말합니다.
Compose Multiplatform에서 핫 리로드 기능은 JVM(데스크톱) 타깃에서만 사용할 수 있습니다.
하지만 최종 조정을 위해 타깃 플랫폼으로 전환하기 전에 문제를 빠르게 해결하는 데 활용할 수 있습니다.

자세한 내용은 [Compose Hot Reload](compose-hot-reload.md) 문서를 참조하세요.

## 다음 단계 {id="what-s-next"}

다음 컴포넌트에 대한 Compose Multiplatform 구현에 대해 자세히 알아보세요.
  * [리소스](compose-multiplatform-resources.md)
  * [생명주기(Lifecycle)](compose-lifecycle.md)
  * [멀티플랫폼 ViewModel](compose-viewmodel.md)
  * [내비게이션 및 라우팅](compose-navigation-routing.md)