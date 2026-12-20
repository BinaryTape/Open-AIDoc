[//]: # (title: 최상위 윈도우 관리)

<web-summary>데스크톱용 Compose Multiplatform에서 최상위 윈도우를 관리하는 방법을 알아보세요:
윈도우 생성 및 커스터마이징, 시스템 트레이로 숨기기, 다이얼로그 사용 등.</web-summary>

데스크톱용 Compose Multiplatform은 윈도우를 관리할 수 있는 다양한 기능을 제공합니다. 윈도우를 트레이로 숨기거나, 
드래그 가능하게 만들고, 크기를 조정하며, 위치를 변경하는 등의 작업을 수행할 수 있습니다.

새로운 실험적 기능인 [윈도우 및 다이얼로그 API v2](#window-and-dialog-api-v2)도 참조하세요.

> 이 가이드의 예제는 바로 실행할 수 있는 데스크톱 앱입니다. 직접 사용해보려면:
> 1. [Kotlin Multiplatform IDE 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform) 또는 [온라인 마법사](https://kmp.jetbrains.com/?android=true&desktop=true&includeTests=false)를 사용하여 Compose Multiplatform 프로젝트를 생성합니다.
> 2. 데스크톱 진입점 파일을 엽니다. 예를 들어, `desktopApp/src/main/kotlin/com/example/my_desktop_app/main.kt` 파일입니다.
> 3. 해당 파일의 내용을 제공된 예제 코드로 바꿉니다.
>
{style="note" id="desktop-snippets-intro"}

## 윈도우 열기 및 닫기 {id="open-and-close-windows"}

`Window()` 함수를 사용하여 일반적인 윈도우를 생성할 수 있습니다. 컴포저블 스코프(composable scope) 안에 배치하려면 `application` 진입점에서 `Window()`를 사용합니다:

```kotlin
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application

fun main() = application {
    Window(onCloseRequest = ::exitApplication) {
        // 윈도우의 콘텐츠
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="application { Window(onCloseRequest = ::exitApplication)"}

`Window()`는 컴포저블 함수이므로 속성을 선언적으로 변경할 수 있습니다. 예를 들어, 특정 제목으로 윈도우를 연 후 나중에 제목을 변경할 수 있습니다:

```kotlin
import androidx.compose.material.Button
import androidx.compose.material.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application

fun main() = application {
    var fileName by remember { mutableStateOf("Untitled") }

    Window(onCloseRequest = ::exitApplication, title = "$fileName - Editor") {
        Button(onClick = { fileName = "note.txt" }) {
            Text("Save")
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Window(onCloseRequest = ::exitApplication, title = "}

<img src="compose-window-properties.animated.gif" alt="Window properties: change title" preview-src="compose-window-properties.png" width="600"/>

### 조건 추가하기 {id="add-conditions"}

간단한 `if` 조건을 사용하여 윈도우를 열고 닫을 수도 있습니다. 다음 코드 샘플에서는 작업을 완료한 후 애플리케이션 윈도우가 자동으로 닫힙니다:

```kotlin
import androidx.compose.material.Text
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application
import kotlinx.coroutines.delay

fun main() = application {
    var isPerformingTask by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        // 무거운 작업 수행
        delay(2000) 
        isPerformingTask = false
    }
    if (isPerformingTask) {
        Window(
            onCloseRequest = ::exitApplication,
            title = "Window 1"
        )
        {
            Text("Performing some tasks. Please wait!")
        }
    } else {
        Window(
            onCloseRequest = ::exitApplication,
            title = "Window 2"
        ) {
            Text("Hello, World!")
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="if (isPerformingTask) { Window(onCloseRequest = ::exitApplication,"}

<img src="compose-window-condition.animated.gif" alt="Windows with conditions" preview-src="compose-window-condition.png" width="600"/>

### 닫을 때 확인 요청하기 {id="ask-for-confirmation-on-close"}

다이얼로그를 표시하는 등 애플리케이션 종료 시 커스텀 로직을 사용하려는 경우, `onCloseRequest` 콜백을 사용하여 닫기 동작을 재정의할 수 있습니다.
다음 코드 샘플에서는 명령형 접근 방식(`window.close()`) 대신 선언적 접근 방식을 사용하여 상태 변경(`isOpen = false`)에 반응해 윈도우를 닫습니다.

```kotlin
import androidx.compose.material.Button
import androidx.compose.material.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.window.DialogWindow
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application

fun main() = application {
    var isOpen by remember { mutableStateOf(true) }
    var isAskingToClose by remember { mutableStateOf(false) }

    if (isOpen) {
        Window(
            onCloseRequest = { isAskingToClose = true },
            title = "Important document"
        ) {
            if (isAskingToClose) {
                DialogWindow(
                    onCloseRequest = { isAskingToClose = false },
                    title = "Close without saving?"
                ) {
                    Button(
                        onClick = { isOpen = false }
                    ) {
                        Text("Yes")
                    }
                }
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Window(onCloseRequest = { isAskingToClose = true }"}

<img src="compose-window-ask-to-close.animated.gif" alt="Close with confirmation" preview-src="compose-window-ask-to-close.png" width="600"/>

## 단일 윈도우 애플리케이션 생성하기 {id="create-a-single-window-application"}

하나의 최상위 윈도우만 사용하는 간단한 애플리케이션의 경우, `Window()` 컴포저블이 포함된 전체 `application`
진입점을 작성할 필요가 없습니다. `singleWindowApplication()` 함수가
두 작업을 단일 호출로 래핑해 줍니다:

```kotlin
import androidx.compose.ui.window.singleWindowApplication

fun main() = singleWindowApplication {
    // 윈도우의 콘텐츠
}
```

두 개 이상의 최상위 윈도우가 필요하거나, 커스텀 닫기 로직을 적용하거나, 런타임에 윈도우 속성을 변경해야 하는 경우에는
`application` 진입점 내에서 [`Window()` 컴포저블](#open-and-close-windows)을 사용하세요.

## 윈도우 상태 관리하기 {id="manage-window-state"}

`WindowState` 클래스는 윈도우 배치(placement), 현재 위치 및 크기를 보유합니다. 
placement 속성을 사용하면 윈도우가 화면에 어떻게 배치될지 지정할 수 있습니다:
플로팅(floating), 최대화/최소화, 전체 화면(fullscreen).
상태가 변경되면 자동으로 리컴포지션이 트리거됩니다. 윈도우 상태를 변경하려면 콜백을 사용하거나 컴포저블에서 상태를 관찰합니다:

```kotlin
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material.Checkbox
import androidx.compose.material.Text
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowPlacement
import androidx.compose.ui.window.WindowPosition
import androidx.compose.ui.window.application
import androidx.compose.ui.window.rememberWindowState

fun main() = application {
    val state = rememberWindowState(placement = WindowPlacement.Maximized)

    Window(onCloseRequest = ::exitApplication, state, title = "Window state") {
        Column {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(
                    state.placement == WindowPlacement.Fullscreen,
                    {
                        state.placement = if (it) {
                            WindowPlacement.Fullscreen
                        } else {
                            WindowPlacement.Floating
                        }
                    }
                )
                Text("isFullscreen")
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(
                    state.placement == WindowPlacement.Maximized,
                    {
                        state.placement = if (it) {
                            WindowPlacement.Maximized
                        } else {
                            WindowPlacement.Floating
                        }
                    }
                )
                Text("isMaximized")
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(state.isMinimized, { state.isMinimized = !state.isMinimized })
                Text("isMinimized")
            }

            Text(
                "Position ${state.position}",
                Modifier.clickable {
                    val position = state.position
                    if (position is WindowPosition.Absolute) {
                        state.position = position.copy(x = state.position.x + 10.dp)
                    }
                }
            )

            Text(
                "Size ${state.size}",
                Modifier.clickable {
                    state.size = state.size.copy(width = state.size.width + 10.dp)
                }
            )
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="val state = rememberWindowState(placement = WindowPlacement.Maximized)"}

<img src="compose-window-minimize.animated.gif" alt="Changing the state" preview-src="compose-window-minimize.png" width="600"/>

### 콘텐츠에 맞게 윈도우 크기 자동 조정하기 {id="adapt-window-size-to-its-content"}

사전에 크기를 지정하지 않고 콘텐츠에 맞춰 윈도우 크기를 결정하려면, 
윈도우의 치수 중 하나 또는 둘 다 `Dp.Unspecified`로 설정합니다. 
Compose Multiplatform이 콘텐츠 크기에 맞게 초기 윈도우 크기를 자동으로 조정합니다:

```kotlin
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application
import androidx.compose.ui.window.rememberWindowState

fun main() = application {
    Window(
        onCloseRequest = ::exitApplication,
        state = rememberWindowState(width = Dp.Unspecified, height = Dp.Unspecified),
        title = "Adaptive size",
        resizable = false
    ) {
        Column(Modifier.background(Color(0xFFEEEEEE))) {
            Row {
                Text("label 1", Modifier.size(100.dp, 100.dp).padding(10.dp).background(Color.White))
                Text("label 2", Modifier.size(150.dp, 200.dp).padding(5.dp).background(Color.White))
                Text("label 3", Modifier.size(200.dp, 300.dp).padding(25.dp).background(Color.White))
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="state = rememberWindowState(width = Dp.Unspecified, height = Dp.Unspecified)"}

<img src="compose-window-adaptive-size.png" alt="Adaptive window size" width="451"/>

### 상태 변경 감지하기 {id="listen-to-state-changes"}

상태 변경에 반응하여 애플리케이션의 컴포저블이 아닌 부분으로 값을 전달하려는 경우
(예: 데이터베이스에 기록), `snapshotFlow()` 함수를 사용할 수 있습니다.
이 함수는 컴포저블 상태의 현재 값을 캡처합니다.

```kotlin
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowPosition
import androidx.compose.ui.window.application
import androidx.compose.ui.window.rememberWindowState
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach

fun main() = application {
    val state = rememberWindowState()

    Window(onCloseRequest = ::exitApplication, state) {
        LaunchedEffect(state) {
            snapshotFlow { state.size }
                .onEach(::onWindowResize)
                .launchIn(this)

            snapshotFlow { state.position }
                .filter { it.isSpecified }
                .onEach(::onWindowRelocate)
                .launchIn(this)
        }
    }
}

private fun onWindowResize(size: DpSize) {
    println("onWindowResize $size")
}

private fun onWindowRelocate(position: WindowPosition) {
    println("onWindowRelocate $position")
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="LaunchedEffect(state) { snapshotFlow { state.size } .onEach(::onWindowResize)"}

## 다중 윈도우 관리하기 {id="manage-multiple-windows"}

여러 윈도우를 관리하려면 애플리케이션 상태를 위한 별도의 클래스를 생성하고, `mutableStateListOf`의 변경에 반응하여 윈도우를 열거나 닫을 수 있습니다:

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.ui.window.MenuBar
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application

fun main() = application {
    val applicationState = remember { MyApplicationState() }

    for (window in applicationState.windows) {
        key(window) {
            MyWindow(window)
        }
    }
}

@Composable
private fun MyWindow(
    state: MyWindowState
) = Window(onCloseRequest = state::close, title = state.title) {
    MenuBar {
        Menu("File") {
            Item("New window", onClick = state.openNewWindow)
            Item("Exit", onClick = state.exit)
        }
    }
}

private class MyApplicationState {
    val windows = mutableStateListOf<MyWindowState>()

    init {
        windows += MyWindowState("Initial window")
    }

    fun openNewWindow() {
        windows += MyWindowState("Window ${windows.size}")
    }

    fun exit() {
        windows.clear()
    }

    private fun MyWindowState(
        title: String
    ) = MyWindowState(
        title,
        openNewWindow = ::openNewWindow,
        exit = ::exit,
        windows::remove
    )
}

private class MyWindowState(
    val title: String,
    val openNewWindow: () -> Unit,
    val exit: () -> Unit,
    private val close: (MyWindowState) -> Unit
) {
    fun close() = close(this)
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="MyApplicationState { val windows = mutableStateListOf<MyWindowState>()"}

<img src="compose-multiple-windows.animated.gif" alt="Multiple windows" preview-src="compose-multiple-windows.png" width="600"/>

더 복잡한 예제는 [Code Viewer](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/codeviewer) 샘플을 참조하세요.

## 다이얼로그 표시하기 {id="show-dialogs"}

`DialogWindow()` 컴포저블을 사용하여 자체 제목 표시줄이 있는 별도의 OS 수준 윈도우를 표시할 수 있습니다.
이는 확인 메시지, 파일 선택기, 또는 사용자가 계속 진행하기 전에 완료해야 하는 모든 상호작용에 유용합니다.

실험적 기능인 `modalityType` 매개변수를 사용하여 다이얼로그가 다른 윈도우와의 상호작용을 차단할지 여부를 제어할 수 있습니다.
다음 `DialogModalityType` 값 중 하나로 설정하세요:

* `Modeless`: 다른 어떤 윈도우도 차단하지 않습니다.
* `DocumentModal`: 부모 최상위 윈도우 및 해당 윈도우에 연결된 다른 모든 윈도우를 차단합니다(단, 해당 다이얼로그의 하위 창은 제외).
* `ApplicationModal`: 같은 애플리케이션 내의 다른 모든 윈도우를 차단합니다.

> 현재 윈도우 내부에서 유지되는 오버레이 UI(드롭다운, 툴팁, 커스텀 오버레이)의 경우,
> 멀티플랫폼 [Popup()](compose-popups.md) 컴포저블을 사용하세요.
>
{style="tip"}

다음 코드 샘플은 일반 윈도우와 `ApplicationModal` 다이얼로그를 결합한 예입니다:

```kotlin
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material.Button
import androidx.compose.material.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.window.DialogWindow
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowPosition
import androidx.compose.ui.window.application
import androidx.compose.ui.window.rememberDialogState
import androidx.compose.ui.window.DialogModalityType
import androidx.compose.ui.ExperimentalComposeUiApi

// 실험적 modalityType 활성화
@OptIn(ExperimentalComposeUiApi::class)
fun main() = application {
    Window(
        onCloseRequest = ::exitApplication,
        title = "Main window"
    ) {
        var isDialogOpen by remember { mutableStateOf(false) }

        Button(onClick = { isDialogOpen = true }) {
            Text(text = "Open dialog")
        }

        if (isDialogOpen) {
            DialogWindow(
                onCloseRequest = { isDialogOpen = false },
                state = rememberDialogState(position = WindowPosition(Alignment.Center)),
                title = "Dialog",
                modalityType = DialogModalityType.ApplicationModal
            ) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.fillMaxSize()) {
                    Text("This is a dialog")
                }
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="if (isDialogOpen) { DialogWindow( ... ) }"}

## 시스템 트레이로 윈도우 숨기기 {id="hide-windows-to-the-system-tray"}

기본적으로 윈도우를 닫으면 애플리케이션이 종료됩니다. 대신 시스템 트레이나 메뉴 바로 윈도우를 숨기려면, 
`onCloseRequest`를 가로채서 윈도우의 표시 상태를 변경할 수 있습니다.

다음 예제에서는 윈도우를 닫을 때 `isVisible`을 `false`로 설정하여 
윈도우를 숨기고 시스템 트레이 아이콘을 표시합니다. 
트레이 아이콘을 클릭하면 윈도우가 복원됩니다.

```kotlin
import androidx.compose.material.Text
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.window.Tray
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application
import kotlinx.coroutines.delay

fun main() = application {
    var isVisible by remember { mutableStateOf(true) }

    Window(
        // 앱을 종료하는 대신 윈도우를 숨김
        onCloseRequest = { isVisible = false },
        visible = isVisible,
        title = "Counter",
    ) {
        var counter by remember { mutableStateOf(0) }
        LaunchedEffect(Unit) {
            while (true) {
                counter++
                delay(1000)
            }
        }
        Text(counter.toString())
    }

    if (!isVisible) {
        Tray(
            TrayIcon,
            tooltip = "Counter",
            onAction = { isVisible = true },
            menu = {
                Item("Exit", onClick = ::exitApplication)
            },
        )
    }
}

object TrayIcon : Painter() {
    override val intrinsicSize = Size(256f, 256f)

    override fun DrawScope.onDraw() {
        drawOval(Color(0xFFFFA500))
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Window(onCloseRequest = { isVisible = false },"}

<img src="compose-window-hide-tray.animated.gif" alt="Hide instead of closing" preview-src="compose-window-hide-tray.png" width="600"/>

## 윈도우 영역을 드래그 가능하게 만들기 {id="make-window-areas-draggable"}

장식 없는(undecorated) 윈도우에 드래그 가능한 커스텀 제목 표시줄을 추가하거나 전체 윈도우를 드래그 가능하게 만들려면 `WindowDraggableArea()` 컴포저블을 사용할 수 있습니다:

```kotlin
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.window.WindowDraggableArea
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application

fun main() = application {
    Window(onCloseRequest = ::exitApplication, undecorated = true) {
        WindowDraggableArea {
            Box(Modifier.fillMaxWidth().height(48.dp).background(Color.DarkGray))
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="WindowDraggableArea { Box(Modifier.fillMaxWidth().height(48.dp).background(Color.DarkGray))}"}

`WindowDraggableArea()`는 `singleWindowApplication()`, `Window()`, 그리고 `DialogWindow()` 컴포저블 내부에서만 사용할 수 있습니다. 다른 컴포저블 함수에서 이를 호출하려면 수신 객체 스코프로 `WindowScope`를 사용해야 합니다:

```kotlin
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.window.WindowDraggableArea
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowScope
import androidx.compose.ui.window.application

fun main() = application {
    Window(onCloseRequest = ::exitApplication, undecorated = true) {
        AppWindowTitleBar()
    }
}

@Composable
private fun WindowScope.AppWindowTitleBar() = WindowDraggableArea {
    Box(Modifier.fillMaxWidth().height(48.dp).background(Color.DarkGray))
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="private fun WindowScope.AppWindowTitleBar() = WindowDraggableArea {"}

<img src="compose-window-draggable-area.animated.gif" alt="Draggable area" preview-src="compose-window-draggable-area.png" width="600"/>

## 투명 윈도우 생성하기 {id="create-transparent-windows"}

투명 윈도우를 만들려면 `Window()` 함수에 `transparent=true`와 `undecorated=true`라는 두 매개변수를 전달합니다.
투명 윈도우에는 장식을 적용할 수 없으므로 반드시 장식 없는(undecorated) 상태여야 합니다.

다음 코드 샘플은 컴포저블을 조합하여 모서리가 둥근 투명 윈도우를 만드는 방법을 보여줍니다:

```kotlin
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.Surface
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.application
import androidx.compose.material.Text
import androidx.compose.runtime.*

fun main() = application {
    var isOpen by remember { mutableStateOf(true) }
    if (isOpen) {
        Window(
            onCloseRequest = { isOpen = false },
            title = "Transparent Window Example",
            transparent = true, 
            // 투명 윈도우는 반드시 undecorated여야 함
            undecorated = true, 
        ) {
            Surface(
                modifier = Modifier.fillMaxSize().padding(5.dp).shadow(3.dp, RoundedCornerShape(20.dp)), 
                color = Color.Transparent,
                // 모서리가 둥근 윈도우
                shape = RoundedCornerShape(20.dp) 
            ) {
                Text("Hello World!", color = Color.White)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Modifier.fillMaxSize().padding(5.dp).shadow(3.dp, RoundedCornerShape(20.dp))"}

## Swing 컴포넌트 사용하기 {id="use-swing-components"}

데스크톱용 Compose Multiplatform은 내부적으로 Swing을 사용하므로, Swing을 직접 사용하여 윈도우를 생성할 수도 있습니다:

```kotlin
import androidx.compose.ui.awt.ComposeWindow
import java.awt.Dimension
import javax.swing.JFrame
import javax.swing.SwingUtilities

fun main() = SwingUtilities.invokeLater {
    ComposeWindow().apply {
        size = Dimension(300, 300)
        defaultCloseOperation = JFrame.DISPOSE_ON_CLOSE
        setContent {
            // 윈도우의 콘텐츠
        }
        isVisible = true
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="SwingUtilities.invokeLater { ComposeWindow().apply {"}

`Window()` 컴포저블의 스코프를 사용할 수도 있습니다. 다음 코드 샘플에서 `window`는 `Window()` 내부에서 생성된 `ComposeWindow`입니다:

```kotlin
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.window.singleWindowApplication
import java.awt.datatransfer.DataFlavor
import java.awt.dnd.DnDConstants
import java.awt.dnd.DropTarget
import java.awt.dnd.DropTargetAdapter
import java.awt.dnd.DropTargetDropEvent

fun main() = singleWindowApplication {
    LaunchedEffect(Unit) {
        window.dropTarget = DropTarget().apply {
            addDropTargetListener(object : DropTargetAdapter() {
                override fun drop(event: DropTargetDropEvent) {
                    event.acceptDrop(DnDConstants.ACTION_COPY)
                    val fileName = event.transferable.getTransferData(DataFlavor.javaFileListFlavor)
                    println(fileName)
                }
            })
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="LaunchedEffect(Unit) { window.dropTarget = DropTarget().apply"}

Swing으로 구현된 다이얼로그를 사용해야 하는 경우, 컴포저블 함수로 래핑할 수 있습니다:

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.window.AwtWindow
import androidx.compose.ui.window.application
import java.awt.FileDialog
import java.awt.Frame

fun main() = application {
    var isOpen by remember { mutableStateOf(true) }

    if (isOpen) {
        FileDialog(
            onCloseRequest = {
                isOpen = false
                println("Result $it")
            }
        )
    }
}

@Composable
private fun FileDialog(
    parent: Frame? = null,
    onCloseRequest: (result: String?) -> Unit
) = AwtWindow(
    create = {
        object : FileDialog(parent, "Choose a file", LOAD) {
            override fun setVisible(value: Boolean) {
                super.setVisible(value)
                if (value) {
                    onCloseRequest(file)
                }
            }
        }
    },
    dispose = FileDialog::dispose
)
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="@Composable private fun FileDialog( parent: Frame? = null, "}

## 윈도우 및 다이얼로그 API v2 {id="window-and-dialog-api-v2"}
<primary-label ref="Experimental"/>

Compose Multiplatform 1.12.0부터 새롭게 재설계된 `WindowState` 및 `DialogState` 클래스가
`androidx.compose.ui.window.v2` 하위 패키지에서 제공됩니다.

v2 윈도우 및 다이얼로그 API는 상태 요청과 윈도우 관리자가 실제로 적용한 상태 관찰을 명확히 분리합니다.
또한, 이전에는 불가능했던 시나리오들을 지원합니다. 예를 들어, 윈도우 크기를 콘텐츠의 선호 크기에 맞추면서도
윈도우가 더 커졌을 때 콘텐츠가 (`fillMaxSize()`와 같은 수정자를 통해) 함께 확장되도록 할 수 있습니다.
자세한 내용은 [크기 지정하기](#specify-size)를 참조하세요.

v2 API는 이 페이지의 나머지 부분에서 설명하는 기존 API와 함께 제공되므로, 
개별 윈도우를 원하는 속도로 점진적으로 마이그레이션할 수 있습니다.

### 상태 지정 및 관찰하기 {id="specify-and-observe-state"}

v2 API는 원하는 상태를 지정하는 것과 실제 상태를 관찰하는 것을 명시적으로 분리합니다.

윈도우의 초기 상태를 지정하려면 프로바이더(provider)를 `rememberWindowState()`에 전달합니다:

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
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="val windowState = rememberWindowState(initialBoundsProvider = WindowBoundsProvider("}

윈도우가 생성된 후 상태 변경을 요청하려면 `WindowState`의 해당 메서드를 호출합니다.
정확한 크기와 위치를 직접 지정할 수 있습니다:

```kotlin
windowState.requestScreen { defaultScreen }
windowState.requestSize(DpSize(1024.dp, 768.dp))
windowState.requestPosition(DpOffset(100.dp, 100.dp))
```

상대적인 위치를 지정하거나 치수를 동적으로 계산하려면 프로바이더를 사용합니다:

```kotlin
windowState.requestBounds(
    WindowBoundsProvider(
        positionProvider = WindowPositionProvider.CenteredOnScreen,
        sizeProvider = WindowSizeProvider.Fixed(DpSize(1024.dp, 768.dp))
    )
)
```

요청 적용은 비동기적으로 이루어집니다. 윈도우 시스템이 요청된 상태를 조정할 수 있으며,
윈도우를 이동하거나 크기를 조절할 때와 같이 실제 상태가 나중에 변경될 수 있습니다.
`WindowState.screenId`와 `WindowState.bounds`를 통해 윈도우의 실제 상태를 관찰할 수 있습니다:

```kotlin
if (windowState.isInitialized) {
    Text("Current screen: ${windowState.screenId}")
    Text("Current bounds: ${windowState.bounds}")
}
```

다이얼로그의 경우에도 `DialogState`와 `rememberDialogState()`를 통해 동일한 비동기 모델을 사용할 수 있습니다.

### 화면 선택하기 {id="choose-a-screen"}

`rememberWindowState()`에 `initialScreenProvider`를 전달하거나 나중에 `WindowState.requestScreen()`을 호출하여
윈도우가 표시될 화면을 요청할 수 있습니다.
윈도우가 실제로 배치된 화면은 `WindowState.screenId`를 통해 관찰할 수 있습니다.

예를 들어, 사용 가능한 너비가 최소 `1024.dp` 이상인 화면에 윈도우를 배치하도록 요청하고,
조건에 맞는 화면이 없으면 기본 화면으로 대체할 수 있습니다:

```kotlin
windowState.requestScreen {
    screens.firstOrNull { it.availableBounds.width >= 1024.dp }
        ?: defaultScreen
}
```

### 위치 지정하기 {id="specify-position"}

윈도우 위치를 변경하려면 `rememberWindowState()`에 `initialBoundsProvider`를 전달하거나
나중에 `WindowState.requestBounds()`를 호출합니다.
윈도우의 실제 경계(bounds)는 `WindowState.bounds`를 통해 관찰할 수 있습니다.

v2 API는 `WindowPositionProvider`를 사용하여 화면 및 부모 윈도우 지오메트리 정보를 가져옵니다.

표준적인 배치의 경우 기본 제공 속성을 사용할 수 있습니다:

* `Default`: 운영체제의 표준 계단식(cascading) 동작을 적용합니다.
* `Current`: 윈도우의 현재 위치를 유지합니다.
* `CenteredOnScreen`: 윈도우를 화면 중앙에 배치합니다.
* `CenteredInParentWindow`: 윈도우를 부모 윈도우 중앙에 배치합니다.

더 세부적인 제어가 필요한 경우 위치 프로바이더 함수를 사용합니다:

* `Absolute()`: 지정된 `x` 및 `y` 좌표에 윈도우 시작 모서리를 배치합니다.
* `AlignedToScreen()`: 화면을 기준으로 윈도우를 정렬하며, 선택적 오프셋 매개변수를 지원합니다.
    ```kotlin
    WindowPositionProvider.AlignedToScreen(
        alignment = Alignment.Center,
        offset = DpOffset(x = 16.dp, y = 16.dp)
    )
    ```
* `AlignedToParentWindow()`: 윈도우를 부모 윈도우에 고정(anchor)하며, 주로 다이얼로그에 유용합니다.
    ```kotlin
    WindowPositionProvider.AlignedToParentWindow(
        // 부모 윈도우의 시작 모서리에 고정
        anchor = Alignment.TopStart,
        // 앵커 포인트를 기준으로 정렬 적용
        alignment = Alignment.Center
    )
    ```

### 크기 지정하기 {id="specify-size"}

크기 지정 또한 윈도우 경계의 일부이므로, 동일한
`initialBoundsProvider`/`WindowState.requestBounds()` 메커니즘을 통해 설정됩니다.

v2 API는 `WindowSizeProvider`를 사용하여 화면 및 부모 윈도우 크기에 대한 정보를 가져올 뿐만 아니라,
윈도우 콘텐츠에 고유 크기(intrinsic sizes)를 쿼리합니다.

자주 사용되는 내장 옵션으로는 특정 윈도우 크기를 지정하는 `Fixed()`와 표준 800×600 dp 크기를 지정하는 `Default`가 있습니다.

커스텀 크기 조정을 위해 `WindowSizeProvider()` 람다는 화면 메트릭에 접근할 수 있으며,
다이얼로그의 경우 부모 윈도우 메트릭에도 접근할 수 있습니다:

```kotlin
WindowSizeProvider {
    val height = parentWindowMetrics!!.bounds.height
    DpSize(300.dp, height)
}
```

v2 API는 자주 요청되는 시나리오 하나를 지원합니다: 
윈도우 크기를 콘텐츠의 선호 크기에 맞추면서도 사용자가 창을 더 크게 늘렸을 때 콘텐츠가 창을 채우도록 하는 것입니다.
`WindowSizeProvider.Unconstrained`는 콘텐츠 크기를 계산하고 윈도우 인셋을 더한 후,
그 결과를 사용 가능한 화면 크기로 제한합니다.
크기 결정이 레이아웃과 분리되어 있으므로, 사용자가 창 크기를 조절하면 `fillMaxSize()`를 사용하는 콘텐츠가 계속 확장되어 윈도우를 채웁니다.

```kotlin
WindowBoundsProvider(
    positionProvider = WindowPositionProvider.CenteredOnScreen,
    sizeProvider = WindowSizeProvider.Unconstrained
)
```

`Window()` 및 `DialogWindow()` 컴포저블의 v2 버전은 `minSize`와 `maxSize` 매개변수를 받습니다.
기본 윈도우 관리자가 이를 지원하는 경우, 사용자는 이 경계를 벗어나도록 윈도우 크기를 조절할 수 없습니다:

```kotlin
DialogWindow(
    onCloseRequest = { showDialog = false },
    state = dialogState,
    minSize = DpSize(250.dp, 250.dp),
    maxSize = DpSize(500.dp, 500.dp)
) {
    // ...
}
```

## 다음 단계 {id="what-s-next"}

[기타 데스크톱 컴포넌트](compose-desktop-components.md)에 대한 튜토리얼을 살펴보세요.