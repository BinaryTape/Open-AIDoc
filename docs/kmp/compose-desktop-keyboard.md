[//]: # (title: 键盘事件)

在桌面端 Compose Multiplatform 中，您可以通过在两个不同的作用域中设置事件处理程序来管理键盘事件：

* 基于拥有焦点的元素的事件处理程序。
* 窗口作用域中的事件处理程序。

> 本指南中的示例均为可运行的桌面应用程序。如需试用：
> 1. 使用 [Kotlin Multiplatform IDE 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform) 或 [在线向导](https://kmp.jetbrains.com/?android=true&desktop=true&includeTests=false) 创建一个 Compose Multiplatform 项目。
> 2. 打开桌面端入口点文件。例如 `desktopApp/src/main/kotlin/com/example/my_desktop_app/main.kt`。
> 3. 将其内容替换为所提供的示例。
>
{style="note" id="desktop-snippets-intro"}

## 拥有焦点的组件中的事件 {id="events-in-a-focused-component"}

该方法意味着在键盘上按下按键会触发当前拥有焦点的组件的事件处理程序。

典型的使用场景是为诸如 `TextField` 之类的活动控件定义键盘处理程序。要在按键事件触发默认操作之前对其进行拦截，可以使用 `onKeyEvent` 和 `onPreviewKeyEvent` 修饰符。
使用 `onKeyEvent` 修饰符可以处理单个击键，而 `onPreviewKeyEvent` 则更适合用于定义快捷键。

以下示例演示了 `TextField` 的交互，根据按住 <shortcut>Ctrl</shortcut> 时按下的按键执行不同的操作。
将此代码添加到 `sharedUI/src/jvmMain/kotlin` 中的 `main.kt` 文件：

```kotlin
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.material.MaterialTheme
import androidx.compose.material.Text
import androidx.compose.material.TextField
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.isCtrlPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.window.singleWindowApplication

fun main() = singleWindowApplication (title = "Key events") {
    MaterialTheme {
        var consumedText by remember { mutableStateOf(0) }
        var text by remember { mutableStateOf("") }
        Column(Modifier.fillMaxSize(), Arrangement.spacedBy(5.dp)) {
            Text("Consumed text: $consumedText")
            TextField(
                value = text,
                onValueChange = { text = it },
                modifier = Modifier.onPreviewKeyEvent {
                    when {
                        (it.isCtrlPressed && it.key == Key.Minus && it.type == KeyEventType.KeyUp) -> {
                            consumedText -= text.length
                            text = ""
                            true
                        }
                        (it.isCtrlPressed && it.key == Key.Equals && it.type == KeyEventType.KeyUp) -> {
                            consumedText += text.length
                            text = ""
                            true
                        }
                        else -> false
                    }
                }
            )
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="modifier = Modifier.onPreviewKeyEvent { when"}

<img src="compose-desktop-key-focus.animated.gif" alt="拥有焦点的组件中的键盘事件" width="600" preview-src="compose-desktop-key-focus.png"/>

## 窗口作用域中的事件 {id="events-in-a-window-scope"}

若要定义在当前窗口中始终处于活动状态的键盘事件处理程序，请使用 `Window`、`singleWindowApplication` 和 `Dialog` 函数中提供的 `onPreviewKeyEvent` 与 `onKeyEvent` 形参。
当事件未被使用时，两者的分发方式有所不同：`onPreviewKeyEvent` 会将事件分发给其第一个子项，而 `onKeyEvent` 会将事件分发给可组合项的父项。通常，推荐使用 `onPreviewKeyEvent` 来拦截事件，因为即使是全屏幕范围的键盘快捷键也可以借此实现。

以下示例演示了窗口交互，例如按下 `Escape` 关闭弹出对话框，以及按下 <shortcut>Ctrl+Shift+C</shortcut> 快捷键更改窗口内容。
将此代码添加到 `sharedUI/src/jvmMain/kotlin` 中的 `main.kt` 文件：

```kotlin
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.Button
import androidx.compose.material.MaterialTheme
import androidx.compose.material.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isCtrlPressed
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.type
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.DialogWindow
import androidx.compose.ui.window.singleWindowApplication

private var cleared by mutableStateOf(false)

fun main() = singleWindowApplication(
    title = "Keyboard events",
    onKeyEvent = {
        if (
            it.isCtrlPressed &&
            it.isShiftPressed &&
            it.key == Key.C &&
            it.type == KeyEventType.KeyDown
        ) {
            cleared = true
            true
        } else {
            false
        }
    }
) {
    MaterialTheme {
        if (cleared) {
            Text("The App was cleared!")
        } else {
            App()
        }
    }
}

@Composable
fun App() {
    var isDialogOpen by remember { mutableStateOf(false) }

    if (isDialogOpen) {
        DialogWindow(onCloseRequest = { isDialogOpen = false },
            title = "Dialog",
            onPreviewKeyEvent = {
                if (it.key == Key.Escape && it.type == KeyEventType.KeyDown) {
                    isDialogOpen = false
                    true
                } else {
                    false
                }
            }) {
            Text("Hello!")
        }
    }

    Column(Modifier.fillMaxSize(), Arrangement.spacedBy(5.dp)) {
        Button(
            modifier = Modifier.padding(4.dp),
            onClick = { isDialogOpen = true }
        ) {
            Text("Open dialog")
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="if (it.isCtrlPressed && it.isShiftPressed && it.key == Key.C && "}

<img src="compose-desktop-key-window.animated.gif" alt="窗口作用域中的键盘事件" width="600" preview-src="compose-desktop-key-window.png"/>

## 下一步 {id="what-s-next"}

* 有关详细信息，请参阅 [API 参考](https://developer.android.com/reference/kotlin/androidx/compose/ui/input/key/package-summary#keyinputfilter)。
* 探索有关[其他桌面端组件](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)的教程。