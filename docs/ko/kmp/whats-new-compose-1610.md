[//]: # (title: Compose Multiplatform 1.6.10의 새로운 기능)

이번 기능 릴리스의 주요 변경 사항은 다음과 같습니다.

* [호환성을 깨뜨리는 변경 사항: 새로운 Compose 컴파일러 Gradle 플러그인](#breaking-change-new-compose-compiler-gradle-plugin)
* [Compose Multiplatform 리소스를 활용한 멀티모듈 프로젝트 지원](#support-for-multimodule-projects-with-compose-multiplatform-resources)
* [실험적 Navigation 라이브러리](#experimental-navigation-library)
* [실험적 공통 ViewModel을 포함한 Lifecycle 라이브러리](#lifecycle-library)
* [알려진 문제: MissingResourceException](#known-issue-missingresourceexception)

이번 릴리스의 전체 변경 사항 목록은 [GitHub](https://github.com/JetBrains/compose-multiplatform/blob/master/CHANGELOG.md#1610-may-2024)에서 확인할 수 있습니다.

## 종속성 {id="dependencies"}

* Gradle 플러그인 `org.jetbrains.compose`, 버전 1.6.10. Jetpack Compose 라이브러리 기반:
  * [Compiler 1.5.14](https://developer.android.com/jetpack/androidx/releases/compose-compiler#1.5.14)
  * [Runtime 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.6.7)
  * [UI 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.6.7)
  * [Foundation 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.6.7)
  * [Material 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-material#1.6.7)
  * [Material3 1.2.1](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.2.1)
* Lifecycle 라이브러리 `org.jetbrains.androidx.lifecycle:lifecycle-*:2.8.0`. [Jetpack Lifecycle 2.8.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.8.0) 기반.
* Navigation 라이브러리 `org.jetbrains.androidx.navigation:navigation-*:2.7.0-alpha07`. [Jetpack Navigation 2.7.7](https://developer.android.com/jetpack/androidx/releases/navigation#2.7.7) 기반.

## 호환성을 깨뜨리는 변경 사항: 새로운 Compose 컴파일러 Gradle 플러그인 {id="breaking-change-new-compose-compiler-gradle-plugin"}

Kotlin 2.0.0부터 Compose Multiplatform을 사용하려면 새로운 Compose 컴파일러 Gradle 플러그인([`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose))이 필요합니다.

## 플랫폼 공통 {id="across-platforms"}

### 리소스 {id="resources"}

#### 안정화된 리소스 라이브러리 {id="stable-resource-library"}

[리소스 라이브러리 API](compose-multiplatform-resources.md)의 대부분이 이제 안정화(stable) 단계로 전환되었습니다.

#### Compose Multiplatform 리소스를 활용한 멀티모듈 프로젝트 지원 {id="support-for-multimodule-projects-with-compose-multiplatform-resources"}

Compose Multiplatform 1.6.10부터는 모든 Gradle 모듈 및 모든 소스 세트에 리소스를 저장할 수 있으며, 리소스가 포함된 프로젝트와 라이브러리를 배포할 수도 있습니다.

멀티모듈 지원을 활성화하려면 프로젝트를 Kotlin 버전 2.0.0 이상 및 Gradle 7.6 이상으로 업데이트하세요.

#### 멀티플랫폼 리소스를 위한 구성 DSL {id="configuration-dsl-for-multiplatform-resources"}

이제 프로젝트에서 `Res` 클래스 생성을 세부적으로 조정할 수 있습니다. 클래스의 모달리티(modality)와 할당된 패키지를 변경할 수 있을 뿐만 아니라, 생성 조건(항상 생성, 생성하지 않음, 또는 리소스 라이브러리에 명시적 종속성이 있는 경우에만 생성)을 선택할 수도 있습니다.

자세한 내용은 [문서 섹션](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)을 참고하세요.

#### 리소스 URI 생성을 위한 공개 함수 {id="public-function-for-generating-resource-uri"}

새로운 `getUri()` 함수를 사용하면 리소스의 플랫폼 종속 URI를 외부 라이브러리에 전달하여 외부 라이브러리가 파일에 직접 접근하도록 할 수 있습니다.
자세한 내용은 [문서](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries)를 참고하세요.

#### 문자열 리소스 복수형(Plurals) 지원 {id="plurals-for-string-resources"}

이제 다른 멀티플랫폼 문자열 리소스와 함께 복수형(quantity strings)을 정의할 수 있습니다.
자세한 내용은 [문서](compose-multiplatform-resources-usage.md#plurals)를 참고하세요.

#### 3자리 로케일 코드 지원 {id="support-three-letter-locales"}

[언어 한정자](compose-multiplatform-resources-setup.md#language-and-regional-qualifiers)에서 로케일에 대한 alpha-3(ISO 639-2) 코드를 지원합니다.

#### 이미지 및 글꼴을 위한 실험적 바이트 배열 함수 {id="experimental-byte-array-functions-for-images-and-fonts"}

글꼴과 이미지를 바이트 배열로 가져올 수 있는 두 가지 함수 `getDrawableResourceBytes()`와 `getFontResourceBytes()`를 사용해 볼 수 있습니다.
이 함수들은 서드파티 라이브러리에서 멀티플랫폼 리소스에 접근할 수 있도록 돕기 위해 고안되었습니다.

자세한 내용은 [풀 리퀘스트](https://github.com/JetBrains/compose-multiplatform/pull/4651)를 참고하세요.

### 실험적 Navigation 라이브러리 {id="experimental-navigation-library"}

Jetpack Compose 기반의 공통 Navigation 라이브러리를 이제 사용할 수 있습니다.
자세한 내용은 [문서](compose-navigation-routing.md)를 참고하세요.

이번 버전의 주요 제한 사항:
* [딥 링크](https://developer.android.com/guide/navigation/design/deep-link)(처리 또는 링크 이동)는 아직 지원되지 않습니다.
* [BackHandler](https://developer.android.com/develop/ui/compose/libraries#handling_the_system_back_button) 함수와 [예측 뒤로 가기 제스처(predictive back gestures)](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)는 Android에서만 지원됩니다.

### Lifecycle 라이브러리 {id="lifecycle-library"}

Jetpack Lifecycle 기반의 공통 Lifecycle 라이브러리를 이제 사용할 수 있습니다. 자세한 내용은 [문서](compose-lifecycle.md)를 참고하세요.

이 라이브러리는 주로 공통 Navigation 기능을 지원하기 위해 도입되었지만, 실험적인 크로스 플랫폼 `ViewModel` 구현을 제공하며 프로젝트에서 구현할 수 있는 공통 `LifecycleOwner` 인터페이스도 포함되어 있습니다.

Compose Multiplatform은 일반적인 `ViewModelStoreOwner` 구현도 제공합니다.

### Kotlin 2.0.0 지원 {id="support-for-kotlin-2-0-0"}

Kotlin 2.0.0이 Compose 컴파일러용 새 Gradle 플러그인과 함께 출시되었습니다.
최신 컴파일러 버전에서 Compose Multiplatform을 사용하려면 프로젝트의 모듈에 [`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose) 플러그인을 적용하세요.

## 데스크톱 {id="desktop"}

### BasicTextField2 기본 지원 {id="basic-support-of-basictextfield2"}

`BasicTextField2` Compose 컴포넌트가 데스크톱 타깃에서 기본 수준으로 지원됩니다.
프로젝트에서 반드시 필요하거나 테스트 용도로 사용해 볼 수 있지만, 아직 다루어지지 않은 엣지 케이스가 있을 수 있음을 염두에 두시기 바랍니다.
예를 들어 `BasicTextField2`는 현재 IME 이벤트를 지원하지 않으므로 한국어, 중국어, 일본어 등의 가상 키보드를 사용할 수 없습니다.

해당 컴포넌트에 대한 완전한 지원 및 기타 플랫폼에 대한 지원은 Compose Multiplatform 1.7.0 릴리스에서 제공될 예정입니다.

### DialogWindow의 alwaysOnTop 플래그 {id="alwaysontop-flag-for-dialogwindow"}

대화상자 창이 다른 창에 가려지는 것을 방지하기 위해 이제 `DialogWindow` Composable에서 `alwaysOnTop` 플래그를 사용할 수 있습니다.

자세한 내용은 [풀 리퀘스트](https://github.com/JetBrains/compose-multiplatform-core/pull/1120)를 참고하세요.

## iOS {id="ios"}

### 접근성 지원 개선 {id="accessibility-support-improvements"}

이번 릴리스에서는 다음이 개선되었습니다.

* 대화상자 및 팝업이 접근성 기능과 적절하게 통합되었습니다.
* `UIKitView` 및 `UIKitViewController`를 사용하여 생성된 상호 운용 뷰(interop view)에 이제 접근성 서비스(Accessibility Services)가 접근할 수 있습니다.
* 접근성 API에서 `LiveRegion` 시맨틱을 지원합니다.
* [접근성 스크롤](https://github.com/JetBrains/compose-multiplatform-core/pull/1169)이 지원됩니다.
* `HapticFeedback`이 지원됩니다.

### iOS 17 이상을 위한 선택 컨테이너 돋보기 {id="selection-container-magnifier-for-ios-17-and-higher"}

iOS의 Compose Multiplatform 선택 컨테이너가 이제 네이티브 돋보기 도구를 에뮬레이트합니다.

![텍스트 돋보기가 활성화된 iPhone 채팅 앱 스크린샷](compose-1610-ios-magnifier.png){width=390}

### 대화상자 중앙 배치를 위한 소프트웨어 키보드 인셋 {id="software-keyboard-inset-for-dialog-centering"}

`Dialog` Composable의 동작이 이제 Android와 일치하도록 조정되었습니다. 화면에 소프트웨어 키보드가 나타나면 애플리케이션 창의 유효 높이를 고려하여 대화상자가 중앙에 배치됩니다.
`DialogProperties.useSoftwareKeyboardInset` 프로퍼티를 사용하여 이 동작을 비활성화할 수도 있습니다.

## 웹 {id="web"}

### Kotlin/Wasm 알파 지원 {id="kotlin-wasm-support-in-alpha"}

실험 단계였던 Compose Multiplatform for Web이 이제 알파(Alpha) 단계로 전환되었습니다.

* 웹 기능의 대부분은 Compose Multiplatform for Desktop을 그대로 반영합니다.
* 개발팀은 웹 플랫폼을 정식 릴리스할 수 있도록 전념하고 있습니다.
* 다음 단계는 대부분의 컴포넌트에 대한 철저한 브라우저 최적화 작업입니다.

공유 UI 코드로 웹 앱을 설정하고 실행하는 방법은 [첫 번째 앱 튜토리얼](quickstart.md)을 참고하세요.

### 기본 IME 키보드 지원 {id="basic-ime-keyboard-support"}

Compose Multiplatform의 웹 타깃에서 이제 가상(IME) 키보드를 기본적으로 지원합니다.

## Gradle 플러그인 {id="gradle-plugin"}

### macOS 최소 버전 수정 기능 {id="possibility-to-modify-the-macos-minimum-version"}

이전 버전에서는 Intel 버전을 포함하지 않고는 macOS 앱을 App Store에 업로드할 수 없었습니다.
이제 플랫폼별 Compose Multiplatform 옵션을 통해 앱의 최소 macOS 버전을 설정할 수 있습니다.

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                minimumSystemVersion = "12.0"
            }
        }
    }
}
```

자세한 내용은 [풀 리퀘스트](https://github.com/JetBrains/compose-multiplatform/pull/4271)를 참고하세요.

### ProGuard 지원을 통한 uber JAR 생성 옵션 {id="option-to-create-uber-jars-with-proguard-support"}

이제 ProGuard Gradle 태스크를 사용하여 uber JAR(애플리케이션과 모든 종속 항목의 JAR가 결합된 패키지)를 생성할 수 있습니다.

자세한 내용은 [축소 및 난독화](compose-native-distribution.md#minification-and-obfuscation) 가이드를 참고하세요.

### 알려진 문제: MissingResourceException {id="known-issue-missingresourceexception"}

Kotlin 1.9.x에서 2.0.0으로 전환(또는 그 반대로 전환)한 후 `org.jetbrains.compose.resources.MissingResourceException: Missing resource with path: ...` 오류가 발생할 수 있습니다.
이 문제를 해결하려면 프로젝트의 모든 `build` 디렉터리를 삭제하세요.
여기에는 프로젝트의 루트 및 모듈 디렉터리에 위치한 디렉터리가 모두 포함됩니다.