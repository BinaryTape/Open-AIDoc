[//]: # (title: 工具提示)

你可以使用 `TooltipArea` composable 為任何組建新增工具提示。`TooltipArea` 類似於 `Box` 組建，並且可以顯示工具提示。

> 本指南中的範例皆為可執行的桌面應用程式。若要試用：
> 1. 使用 [Kotlin Multiplatform IDE 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)或[線上精靈](https://kmp.jetbrains.com/?android=true&desktop=true&includeTests=false)建立 Compose Multiplatform 專案。
> 2. 開啟桌面入口點檔案。例如 `desktopApp/src/main/kotlin/com/example/my_desktop_app/main.kt`。
> 3. 將其內容替換為所提供的範例。
>
{style="note" id="desktop-snippets-intro"}

`TooltipArea` composable 具有以下主要參數：

* `tooltip`：工具提示的 composable 內容。
* `tooltipPlacement`：定義工具提示的位置。你可以指定錨點（滑鼠游標或組建）、偏移量以及對齊。
* `delayMillis`：顯示工具提示前的延遲時間（以毫秒為單位）。預設值為 500 ms。

以下範例示範如何建立一個簡單的視窗，其中包含一系列按鈕，每個按鈕都包裝在 `TooltipArea` 中。當你將滑鼠懸停在按鈕上時，會出現顯示該按鈕名稱的工具提示。請將此程式碼新增至 `jvmMain/kotlin` 中的 `main.kt` 檔案：

```kotlin
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.TooltipArea
import androidx.compose.foundation.TooltipPlacement
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.Button
import androidx.compose.material.Surface
import androidx.compose.material.Text
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.WindowState
import androidx.compose.ui.window.singleWindowApplication

@OptIn(ExperimentalFoundationApi::class)
fun main() = singleWindowApplication(
    WindowState(width = 300.dp, height = 350.dp),
    title = "Tooltip Example"
) {
    val buttons = listOf("Button A", "Button B", "Button C", "Button D", "Button E", "Button F")
    Column(Modifier.fillMaxSize(), Arrangement.spacedBy(5.dp)) {
        buttons.forEachIndexed { index, name ->
            // 將按鈕包裝在 TooltipArea 中
            TooltipArea(
                tooltip = {
                    // Composable 工具提示內容：
                    Surface(
                        modifier = Modifier.shadow(4.dp),
                        color = Color(255, 255, 210),
                        shape = RoundedCornerShape(4.dp)
                    ) {
                        Text(
                            text = "Tooltip for $name",
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                },
                modifier = Modifier.padding(start = 40.dp),
                delayMillis = 600, // 以毫秒為單位
                tooltipPlacement = TooltipPlacement.CursorPoint(
                    alignment = Alignment.BottomEnd,
                    offset = if (index % 2 == 0) DpOffset(
                        (-16).dp,
                        0.dp
                    ) else DpOffset.Zero // 工具提示偏移量
                )
            ) {
                Button(onClick = {}) { Text(text = name) }
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="TooltipArea(tooltip = { Surface( "}

<img src="compose-desktop-tooltips.animated.gif" alt="工具提示" width="288" preview-src="compose-desktop-tooltips.png"/>

## 下一步？ {id="what-s-next"}

探索有關[其他桌面組建](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)的教學。