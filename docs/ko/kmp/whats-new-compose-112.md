[//]: # (title: Compose Multiplatform 1.12.2의 새로운 기능)

이번 기능 릴리스의 주요 하이라이트는 다음과 같습니다:

 * [웹용 자동 폰트 폴백(fallback)](#automatic-font-fallback)
 * [Compose Hot Reload에서 AI 에이전트를 위한 MCP 서버 지원](#mcp-server-for-ai-agents-in-compose-hot-reload)
 * [데스크톱용 윈도우 및 대화상자(dialog) API v2](#window-and-dialog-api-v2)

전체 변경 사항 목록은 [GitHub의 1.12.0 릴리스 노트](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.12.0)에서 확인할 수 있습니다.
특정 컴포넌트 버전에 대한 자세한 내용은 [Dependencies](#dependencies) 섹션을 참고하세요.

## 호환성을 깨뜨리는 변경 사항 및 지원 중단(Deprecations) {id="breaking-changes-and-deprecations"}

앱 테마 관리에 사용되던 `LocalSystemTheme` 프로퍼티가 지원 중단(deprecated)되었습니다. 
이 프로퍼티는 `@InternalComposeUiApi` 어노테이션 아래에서 임시로 계속 사용할 수 있으며,
향후 릴리스에서 대체될 예정입니다.

## 플랫폼 공통 {id="across-platforms"}

### Skia가 Milestone 150으로 업데이트됨 {id="skia-updated-to-milestone-150"}

Skiko를 통해 Compose Multiplatform에서 사용하는 Skia 버전이 Milestone 150으로 업데이트되었습니다.

Compose Multiplatform 1.11에서 사용된 이전 버전은 Milestone 144였습니다.
두 버전 사이의 변경 사항은 [릴리스 노트](https://skia.googlesource.com/skia/+/refs/heads/chrome/m150/RELEASE_NOTES.md)에서 확인할 수 있습니다.

또한 이번 업데이트를 통해 자체 Skia 라이브러리를 이미 번들로 포함하고 있는 앱(예: Chromium 기반 앱)에서 발생하던 iOS의 중복 심볼 충돌 문제도 해결되었습니다.

## iOS {id="ios"}

### Lazy layout 스크롤 성능 향상 {id="improved-lazy-layout-scrolling-performance"}

Compose Multiplatform for iOS에서 lazy layout의 스크롤 성능이 향상되었습니다. 
목록 아이템의 비활성화(deactivation)가 그리기(drawing) 단계 외부에서 실행되므로 그리기 단계를 더 빠르게 완료할 수 있어, 
더욱 부드러운 스크롤이 가능해졌습니다.

## Web {id="web"}

### 자동 폰트 폴백(Automatic font fallback) {id="automatic-font-fallback"}
<primary-label ref="Experimental"/>

이전에는 애플리케이션에서 로드한 폰트가 지원하지 않는 문자는 대체 글리프(□, 일명 "tofu")로 표시되었습니다.

이제 Compose Multiplatform for Web은 렌더링 중 지원되지 않는 문자를 발견하면 필요한 Noto 폰트 서브셋을 
온디맨드로 자동 다운로드합니다. 
폰트가 다운로드된 후 Compose는 해당 텍스트를 재구성(recompose)합니다. 
필요한 폰트를 가져오는 동안 일시적으로 대체 글리프(tofu)가 나타날 수 있습니다.

## Desktop {id="desktop"}

### Compose Hot Reload에서 AI 에이전트를 위한 MCP 서버 {id="mcp-server-for-ai-agents-in-compose-hot-reload"}
<primary-label ref="Experimental"/>

이제 Compose Hot Reload에는 AI 코딩 에이전트가 실행 중인 Compose 애플리케이션과 직접 상호작용할 수 있도록 지원하는 실험적 [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) 
서버가 포함됩니다.

지금까지는 AI 에이전트가 Compose 코드를 수정했을 때 그 결과를 안정적으로 검증할 방법이 없었습니다. 에이전트가
핫 리로드 성공 여부를 확인하거나, 렌더링된 UI를 보거나, 런타임 로그 및 예외를
읽을 수 없었기 때문입니다. MCP 서버를 사용하면 사용자의 수동 개입 없이도 에이전트가 직접 리로드를 트리거하고, 스크린샷을 찍고,
시맨틱 트리(semantic tree)를 검사하고, 클릭 및 입력을 시뮬레이션하며, 애플리케이션 로그를 읽을 수 있습니다.

AI 에이전트가 사용할 수 있는 전체 MCP 도구 목록 및 연결 방법은
[MCP server for AI agents](compose-hot-reload.md#mcp-server-for-ai-agents)를 참조하세요.

### 윈도우 및 대화상자 API v2 {id="window-and-dialog-api-v2"}
<primary-label ref="Experimental"/>

기존 API의 여러 한계점을 해결한 데스크톱용 `WindowState` 및 `DialogState`의 새로운 실험적 v2 API를 도입했습니다.
v2 API는 `androidx.compose.ui.window.v2` 서브패키지에서 사용할 수 있습니다.

v2 API를 사용하면 윈도우와 대화상자의 배치 및 크기 조정을 더욱 세밀하게 제어할 수 있습니다. 다음과 같은 작업이 가능합니다: 
* 윈도우가 표시될 화면 선택
* 콘텐츠의 내재적 크기(intrinsic size)에 기반한 로직을 포함한 커스텀 위치 및 크기 조정 로직 제공
* 윈도우의 최소 및 최대 크기 설정
* 부모 윈도우를 기준으로 대화상자 배치

또한 v2 API는 요청된 상태와 실제 상태를 분리하여 윈도우 상태 변경의 비동기적 특성을 명시적으로 드러냅니다.

예를 들어 화면 중앙에 고정된 크기로 윈도우를 열려면 다음과 같이 작성합니다:

```kotlin
import androidx.compose.material.Text
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.application
import androidx.compose.ui.window.v2.Window
import androidx.compose.ui.window.v2.WindowBoundsProvider
import androidx.compose.ui.window.v2.WindowPositionProvider
import androidx.compose.ui.window.v2.WindowSizeProvider
import androidx.compose.ui.window.v2.rememberWindowState

@OptIn(ExperimentalComposeUiApi::class)
fun main() = application {
    val windowState = rememberWindowState(
        initialBoundsProvider = WindowBoundsProvider(
            positionProvider = WindowPositionProvider.CenteredOnScreen,
            sizeProvider = WindowSizeProvider.Fixed(DpSize(400.dp, 200.dp))
        )
    )

    Window(
        onCloseRequest = ::exitApplication,
        state = windowState,
    ) {
        Text("Hello, World!", fontSize = 48.sp)
    }
}
```

또한 v2 API는 윈도우가 더 커질 때 콘텐츠가 확장되도록(예: `fillMaxSize()`와 같은 수정자 사용) 유지하면서도 
윈도우를 콘텐츠 크기에 맞추는 등 이전에는 불가능했던 시나리오를 지원합니다.
자세한 내용은 [Window and dialog API v2](compose-desktop-top-level-windows-management.md#window-and-dialog-api-v2) 문서 페이지를 참조하세요.

## 의존성(Dependencies) {id="dependencies"}

| 라이브러리          | Maven 좌표                                                             | 기반 Jetpack 버전                                                                                                    |
|--------------------|------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.12.2`                        | [Runtime 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.12.1)                     |
| UI                 | `org.jetbrains.compose.ui:ui*:1.12.2`                                  | [UI 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.12.1)                               |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.12.2`                  | [Foundation 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.12.1)               |
| Material           | `org.jetbrains.compose.material:material*:1.12.2`                      | [Material 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-material#1.12.1)                   |
| Material3          | `org.jetbrains.compose.material3:material3*:1.12.0-alpha03`            | [Material3 1.5.0-alpha22](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0-alpha22)   |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.3.0`             | [Material3 Adaptive 1.3.0](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.3.0) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0`                  | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0)                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.10.0-rc01`           | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0)                       |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0-rc01`          | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0)                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                          |