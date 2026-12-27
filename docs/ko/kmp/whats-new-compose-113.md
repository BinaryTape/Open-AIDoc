[//]: # (title: Compose Multiplatform 1.13.0의 새로운 기능)

이번 릴리스의 주요 하이라이트는 다음과 같습니다.

* [SwiftUI 및 UIKit의 Compose Multiplatform 뷰를 위한 콘텐츠 기반 크기 조정](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [iOS에서 비밀번호 저장 및 자동 완성 지원](#saving-and-autofilling-passwords)
* [WebGL 상호 운용성(interop)](#webgl-interop)
* [AppCDS 및 AOT를 통한 더 빠른 데스크톱 시작 속도](#faster-desktop-startup-with-appcds-or-aot)

이번 릴리스의 전체 변경 사항 목록은 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0)에서 확인할 수 있습니다.

특정 컴포넌트 버전에 대한 자세한 내용은 [종속성](#dependencies) 섹션을 참조하세요.
이번 릴리스에 포함된 AndroidX Compose 런타임 버전의 변경 사항은 [`androidx.compose.runtime` 릴리스 노트](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)를 참조하세요.

## 호환성을 깨뜨리는 변경 사항 및 마이그레이션 참고 사항 {id="breaking-changes-and-migration-notes"}

### `compose.web.targets(...)` 제거 {id="removed-compose-web-targets"}

더 이상 사용되지 않는(deprecated) `compose.web.targets(...)` API가 Compose Multiplatform Gradle 플러그인에서 제거되었습니다.

### `compose.desktop.currentOs` 지원 중단(Deprecated) {id="deprecated-compose-desktop-currentos"}

`compose.desktop.currentOs` 종속성 별칭이 지원 중단되었습니다.
코드에서 사용하는 각 Compose 모듈을 직접 선언하세요. 예를 들어 Compose UI를 사용하려면 다음 종속성을 추가합니다.

```kotlin
implementation("org.jetbrains.compose.ui:ui:1.13.0")
```

코드에서 Foundation이나 Material도 직접 사용한다면 각각 `org.jetbrains.compose.foundation:foundation:1.13.0` 또는 `org.jetbrains.compose.material:material:1.13.0`을 추가하세요.

Compose 아티팩트에는 지원되는 모든 데스크톱 운영체제용 바이너리가 포함되어 있으며, 패키징 시 타깃이 아닌 운영체제의 바이너리는 제거됩니다.

### 기타 마이그레이션 변경 사항 {id="other-migration-changes"}

* Skottie가 더 이상 Compose Multiplatform에 기본 번들로 포함되지 않습니다. Skottie를 사용하려면 `commonMain`에 `org.jetbrains.skiko:skiko-skottie`를 추가하고, 데스크톱 타깃의 경우 `desktopMain`에 `org.jetbrains.skiko:skiko-skottie-awt-runtime-all`을 추가하세요.
* `AlignedToScreen`은 `AlignedToScreenAvailableBounds`로 이름이 변경되었고, `CenteredOnScreen`은 `CenteredInScreenBounds`로 이름이 변경되었습니다. 새로운 중앙 정렬 동작은 시스템 인셋을 무시합니다.
  이전 배치를 유지하려면 `WindowPositionProvider.AlignedToScreenAvailableBounds(Alignment.Center)`를 사용하세요.
* 라이브러리에서 실험적 API인 `DragAndDropTransferAction`을 사용하는 경우, 해당 API에 바이너리 비호환 변경 사항이 있으므로 Compose Multiplatform 1.13.0을 대상으로 다시 컴파일하세요.
* 최소 Android SDK 버전이 이제 24이며, Android 프로젝트에는 `compileSdk` 37.1이 필요합니다.
* 데스크톱 배포판에서 JRE 글꼴이 기본적으로 제거(strip)됩니다. 글꼴을 유지하려면 `stripJreFonts = false`로 설정하세요.
* Kotlin 호환성 요구 사항이 변경되었습니다. Kotlin/Native에는 Kotlin 2.4.0 이상을 사용하고, Kotlin/JS 및 Kotlin/Wasm에는 Kotlin 2.4.20 이상을 사용하세요.

## 멀티플랫폼 공통 {id="across-platforms"}

### Stable로 승격된 API {id="apis-promoted-to-stable"}

이전 Compose Multiplatform 릴리스에서 [실험적(Experimental)](supported-platforms.md#general-kotlin-stability-levels)이었던 여러 기능이 이제 [안정화(Stable)](supported-platforms.md#general-kotlin-stability-levels)되었습니다.
더 이상 옵트인이 필요하지 않습니다.

* iOS에서 `ComposeUIView()`를 생성하고 `ComposeUIViewConfiguration`으로 구성하는 기능.
* [`ComposeViewportConfiguration`을 사용하여 웹용 `ComposeViewport()` 구성](compose-css-styles.md).
* [`preload` API를 사용한 웹 리소스 사전 로드](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api).

### 웹 및 데스크톱 배포 크기 감소 {id="smaller-distribution-sizes-for-web-and-desktop"}

1.13.0 버전에서는 Compose Multiplatform의 배포 크기가 더욱 최적화되었습니다.
* 웹의 경우, 빌드 시 더 작은 `skiko.wasm` 런타임을 사용하여 복사본당 크기가 8.6MB에서 7.4MB로 줄어듭니다.
* 데스크톱의 경우:
  * 패키징 중 타깃이 아닌 데스크톱 바이너리가 제거됩니다.
    예를 들어 macOS arm64 아티팩트는 더 이상 x86_64 변형을 번들링하지 않습니다.
  * 패키징에 글꼴이 번들된 JRE를 사용할 때 이러한 글꼴이 제거됩니다.
    Gradle 구성의 `compose.desktop.application.nativeDistributions {}` 블록에서 `stripJreFonts`를 `false`로 설정하여 이 기능을 비활성화할 수 있습니다.

## iOS {id="ios"}

### SwiftUI 및 UIKit의 Compose Multiplatform 뷰를 위한 콘텐츠 기반 크기 조정 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

이제 SwiftUI 또는 UIKit 레이아웃에 임베드된 Compose Multiplatform 뷰가 사용 가능한 공간을 기반으로 권장 크기(preferred size)를 보고할 수 있습니다.
네이티브 컨테이너는 이 크기를 사용하여 Compose 콘텐츠에 맞출 수 있으며, 예를 들어 너비를 고정한 채로 뷰의 높이를 조정하거나 그 반대로 조정할 수 있습니다.

Compose Multiplatform 뷰는 기본적으로 `PreferredSizeReportingStrategy.SizeThatFits`를 사용합니다.
UIKit에서는 추가적인 크기 조정 구성이 필요하지 않습니다.

SwiftUI에서는 iOS 16 이상을 실행하는 기기에서 이 기본값을 유지하세요.
이전 iOS 버전의 SwiftUI에서는 `PreferredSizeReportingStrategy.IntrinsicContentSize`를 사용하고 크기 제안(sizing proposals)을 수동으로 제공하세요.

설정 지침 및 예제는 다음을 참조하세요.

* [SwiftUI에서의 콘텐츠 기반 크기 조정](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit에서의 콘텐츠 기반 크기 조정](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### 비밀번호 저장 및 자동 완성 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 알려진 문제로 인해 이 기능은 Compose Multiplatform 1.13.0에서 부분적으로만 사용할 수 있습니다.
> 완전한 지원은 Compose Multiplatform 1.13.1에서 제공될 예정입니다.
>
{style="note"}

iOS에서 Compose Multiplatform은 이제 로그인 자격 증명을 저장하고 Compose 텍스트 필드를 자동 완성하기 위한 네이티브 프롬프트를 표시할 수 있습니다.
iOS가 양식을 로그인 양식으로 인식할 수 있도록 사용자 이름과 비밀번호 필드를 모두 화면에 유지하세요.

예를 들어 다음 코드는 iOS 비밀번호 저장 및 자동 완성을 활성화하는 간단한 로그인 양식을 생성합니다.

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

자세한 내용은 [iOS 전용 텍스트 입력 옵션](compose-ios-text-input.md#save-and-autofill-login-credentials)을 참조하세요.

## 웹 {id="web"}

### WebGL 상호 운용성 {id="webgl-interop"}
<primary-label ref="Experimental"/>

Compose Multiplatform은 이제 웹 앱의 Compose UI에 [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) 그래픽을 통합하기 위한 실험적 API를 제공합니다.
이를 사용하여 커스텀 셰이더 효과와 애니메이션을 그리거나, three.js와 같은 기존 JavaScript 렌더러를 통합하여 3D 씬을 표시할 수 있습니다.

이 API에는 Compose가 표시할 수 있는 텍스처로 WebGL 그래픽을 렌더링하기 위한 타깃인 `WebGLRenderTarget`이 도입되었습니다.
Compose와 공유되는 WebGL 컨텍스트를 사용하여 이 텍스처에 그립니다.
렌더링된 그래픽은 Compose 컨트롤 및 오버레이와 함께 나타나며, 각 애니메이션 프레임마다 업데이트될 수 있습니다.
Compose 수정자(modifier)를 사용하면 UI의 일부로서 콘텐츠가 표시되는 방식을 관리하고 커스터마이징할 수 있습니다.

자세한 내용은 [WebGL 상호 운용성](compose-webgl-interop.md)을 참조하세요.

### 웹에서의 시스템 창 인셋(Window Insets) {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

웹용 Compose Multiplatform은 이제 표준 `WindowInsets` API를 통한 시스템 창 인셋을 지원합니다.
UI는 디스플레이 컷아웃 및 온스크린 키보드를 포함한 안전 영역(safe area)을 준수하면서 전체 화면(edge-to-edge)으로 그릴 수 있습니다.

이 기능을 활성화하려면 `ComposeViewport` 구성에서 `enableBrowserWindowInsets`를 `true`로 설정하세요.
표준 인셋 수정자를 사용하여 레이아웃을 조정합니다.

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

`WindowInsets.safeDrawing` 및 `WindowInsets.ime`과 같은 API를 통해 인셋에 직접 접근할 수도 있습니다.

전체 화면 렌더링을 위해 페이지의 뷰포트 `meta` 태그에 `viewport-fit=cover`를 추가하세요.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> `viewport-fit=cover`가 없으면 브라우저가 안전 영역 패딩을 적용하고 안전 영역 인셋을 0으로 보고합니다.
> 이 설정 없이 브라우저 창 인셋이 활성화되면 Compose Multiplatform이 경고를 기록합니다.

### 웹에서의 구성 가능한 글꼴 폴백(Font Fallback) {id="configurable-font-fallback-on-web"}

이전 릴리스에서는 애플리케이션 글꼴이 지원하지 않는 문자를 위한 [자동 글꼴 폴백](compose-web-resources.md#automatic-font-fallback) 기능을 도입했습니다.
이번 릴리스에서는 폴백 글꼴의 소스를 선택하거나 자동 다운로드를 비활성화할 수 있습니다.

기본적으로 Compose Multiplatform은 [Google Fonts](https://fonts.gstatic.com/s/)에서 폴백 글꼴을 다운로드합니다.
다른 소스를 사용하려면 창 구성에서 `fontFallbackUrl`을 설정하세요.

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = "https://custom.fonts.com" }
) {
    BasicText("გამარჯობა")
}
```

자동 글꼴 폴백을 비활성화하려면 `fontFallbackUrl`을 `null`로 설정하세요.

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = null }
) {
    BasicText("გამარჯობა")
}
```

## 데스크톱 {id="desktop"}

### AppCDS 또는 AOT를 통한 더 빠른 데스크톱 시작 속도 {id="faster-desktop-startup-with-appcds-or-aot"}

Compose Multiplatform은 이제 데스크톱 애플리케이션을 위한 [AppCDS(Application Class-Data Sharing)](https://openjdk.org/jeps/310) 및 [AOT(Ahead-of-Time) 캐싱](https://openjdk.org/jeps/514)을 지원합니다. 두 옵션 모두 아카이브를 사용하여 시작 시간을 단축합니다.

소규모 데모 애플리케이션의 벤치마크에서 `AotPrebuild` 모드는 AOT를 사용하지 않았을 때에 비해 시작 시간을 단축했습니다.

| 플랫폼                          | 콜드 스타트                     | 웜 스타트 (두 번째 실행)        |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms (4.8배 빠름) | 936 ms → 437 ms (2.1배 빠름)  |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms (2.1배 빠름) | 1330 ms → 656 ms (2.0배 빠름) |

이 측정값은 프로세스 실행부터 창이 표시될 때까지의 시간을 다룹니다.
결과는 애플리케이션과 환경에 따라 달라집니다.
AOT 시작 최적화를 위해 최신 [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) 릴리스를 권장합니다.

시작 옵션을 활성화하려면 `build.gradle.kts` 파일에서 `aot {}` 블록을 구성하세요.

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        buildTypes.release.aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

사용 가능한 모드, JDK 요구 사항 및 트레이닝 실행에 대한 자세한 내용은 [AppCDS 및 AOT로 시작 시간 개선하기](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)를 참조하세요.

### macOS 및 Windows에서 더 부드러워진 창 크기 조절 {id="smoother-window-resizing-on-macos-and-windows"}

Compose Multiplatform은 이제 macOS에서 Metal을 사용하거나 Windows에서 DirectX를 사용할 때 더욱 부드러운 대화형 창 크기 조절(interactive window resizing)을 지원합니다.
렌더링이 창 크기 조절과 동기화된 상태를 유지하여 버벅거림을 줄이고 창 가장자리에 흰색 줄이 나타나는 현상을 방지합니다.

이 동작을 활성화하려면 창을 표시하기 전에 해당 렌더러에 대한 시스템 속성을 `true`로 설정하세요.
`System.setProperty()` 또는 JVM `-D` 플래그로 설정할 수 있습니다.

* macOS(Metal): `skiko.rendering.macos.metalSynchronousLiveResize`
* Windows(DirectX): `skiko.rendering.windows.direct3DSynchronousLiveResize`

이 기능을 사용하려면 Compose 콘텐츠가 창 전체를 채워야 합니다.

## 종속성 {id="dependencies"}

| 라이브러리 | Maven 좌표 | 기반 Jetpack 버전 |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.13.0`                        | [Runtime 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.13.0)                                     |
| UI                 | `org.jetbrains.compose.ui:ui*:1.13.0`                                  | [UI 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.13.0)                                               |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.13.0`                  | [Foundation 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.13.0)                               |
| Material           | `org.jetbrains.compose.material:material*:1.13.0`                      | [Material 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-material#1.13.0)                                   |
| Material3          | `org.jetbrains.compose.material3:material3*:1.13.0`                    | [Material3 1.5.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0)                                   |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.4.0-alpha01`     | [Material3 Adaptive 1.4.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.4.0-alpha03) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0`                  | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0)                                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.10.0`                | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0)                                       |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0`               | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0)                                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)                              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                                          |