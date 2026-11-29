[//]: # (title: Compose Multiplatform 1.9.3 的新功能)

以下是本次功能版本的重點摘要：

* [`@Preview` 註解的參數](#parameters-for-the-preview-annotation)
* [自訂陰影](#customizable-shadows)
* [全新操作功能表 API](#new-context-menu-api)
* [Material 3 Expressive 主題](#material-3-expressive-theme)
* [iOS 上的影格率配置](#frame-rate-configuration)
* [Web 版 Compose Multiplatform 進入 Beta 階段](#compose-multiplatform-for-web-in-beta)
* [Web 目標的無障礙支援](#accessibility-support)
* [Kotlin/JS 不再需要 skiko.js](#skiko-js-is-no-longer-needed)
* [用於嵌入 HTML 內容的新 API](#new-api-for-embedding-html-content)

請在 [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.9.0) 查看此版本的完整變更清單。

## 相依性 {id="dependencies"}

* Gradle 外掛程式 `org.jetbrains.compose`，版本 1.9.3。以 Jetpack Compose 程式庫為基礎：
   * [Runtime 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.9.4)
   * [UI 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.9.4)
   * [Foundation 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.9.4)
   * [Material 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-material#1.9.4)
   * [Material3 1.4.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0)

* Compose Material3 程式庫 `org.jetbrains.compose.material3:1.9.0`。以 [Jetpack Material3 1.4.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0) 為基礎。
  得益於 Compose Multiplatform 與 Material3 的[解耦版本管理](#decoupled-material3-versioning)，你可以為專案選擇更新的發布前版本。
* Compose Material3 Adaptive 程式庫 `org.jetbrains.compose.material3.adaptive:adaptive*:1.2.0`。以 [Jetpack Material3 Adaptive 1.2.0](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.2.0) 為基礎。
* Lifecycle 程式庫 `org.jetbrains.androidx.lifecycle:lifecycle-*:2.9.6`。以 [Jetpack Lifecycle 2.9.4](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.9.4) 為基礎。
* Navigation 程式庫 `org.jetbrains.androidx.navigation:navigation-*:2.9.1`。以 [Jetpack Navigation 2.9.4](https://developer.android.com/jetpack/androidx/releases/navigation#2.9.4) 為基礎。
* Savedstate 程式庫 `org.jetbrains.androidx.savedstate:savedstate:1.3.6`。以 [Jetpack Savedstate 1.3.3](https://developer.android.com/jetpack/androidx/releases/savedstate#1.3.3) 為基礎。
* WindowManager Core 程式庫 `org.jetbrains.androidx.window:window-core:1.4.0`。以 [Jetpack WindowManager 1.4.0](https://developer.android.com/jetpack/androidx/releases/window#1.4.0) 為基礎。

## 跨平台 {id="across-platforms"}

### `@Preview` 註解的參數 {id="parameters-for-the-preview-annotation"}

Compose Multiplatform 中的 `@Preview` 註解現在包含額外的參數，用於配置 `@Composable` 函式在設計階段預覽中的呈現方式：

* `name`：預覽的顯示名稱。
* `group`：預覽的群組名稱，可對相關預覽進行邏輯組織與選擇性顯示。
* `widthDp`：最大寬度（以 dp 為單位）。
* `heightDp`：最大高度（以 dp 為單位）。
* `locale`：應用程式的目前語言區域。
* `showBackground`：為預覽套用預設背景色彩的旗標。
* `backgroundColor`：定義預覽背景色彩的 32 位元 ARGB 色彩整數。

這些新的預覽參數在 IntelliJ IDEA 和 Android Studio 中皆能被識別並正常運作。

### 自訂陰影 {id="customizable-shadows"}

在 Compose Multiplatform 1.9.0 中，我們引入了自訂陰影，採用了 Jetpack Compose 的全新陰影基元與 API。除了先前支援的 `shadow` 修飾符外，你現在還可以使用新 API 建立更進階且更靈活的陰影效果。

有兩個新的基元可用於建立不同類型的陰影：
`DropShadowPainter()` 與 `InnerShadowPainter()`。

若要將這些新陰影套用至 UI 元件，請使用 `dropShadow` 或 `innerShadow` 修飾符來配置陰影效果：

<list columns="2">
   <li><code-block lang="kotlin" code="        Box(&#10;            Modifier.size(120.dp)&#10;                .dropShadow(&#10;                    RectangleShape,&#10;                    DropShadow(12.dp)&#10;                )&#10;                .background(Color.White)&#10;        )&#10;        Box(&#10;            Modifier.size(120.dp)&#10;                .innerShadow(&#10;                    RectangleShape,&#10;                    InnerShadow(12.dp)&#10;                )&#10;        )"/></li>
   <li><img src="compose-advanced-shadows.png" type="inline" alt="Customizable shadows" width="200"/></li>
</list>

你可以繪製任意形狀和色彩的陰影，甚至可以將陰影幾何圖形作為遮罩，以建立具有漸層填滿效果的內陰影：

<img src="compose-expressive-shadows.png" alt="Expressive shadows" width="244"/>

如需詳細資訊，請參閱[陰影 API 參考文件](https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/shadow/package-summary.html)。

### 全新操作功能表 API {id="new-context-menu-api"}

我們採用了 Jetpack Compose 的新 API，用於在 `SelectionContainer` 與 `BasicTextField` 中自訂操作功能表。
iOS 和 Web 上的實作已完成，而桌面版則提供了初始支援。

<list columns="2">
   <li><img src="compose_basic_text_field.png" type="inline" alt="Context menu for BasicTextField" width="420"/></li>
   <li><img src="compose_selection_container.png" type="inline" alt="Context menu for SelectionContainer" width="440"/></li>
</list>

若要啟用此新 API，請在應用程式入口點使用以下設定：

```kotlin
ComposeFoundationFlags.isNewContextMenuEnabled = true
```

如需詳細資訊，請參閱[操作功能表 API 參考文件](https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/contextmenu/data/package-summary)。

### Material 3 Expressive 主題 {id="material-3-expressive-theme"}
<primary-label ref="Experimental"/>

Compose Multiplatform 現在支援來自 Material 3 程式庫的實驗性 [`MaterialExpressiveTheme`](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary?hl=en#MaterialExpressiveTheme(androidx.compose.material3.ColorScheme,androidx.compose.material3.MotionScheme,androidx.compose.material3.Shapes,androidx.compose.material3.Typography,kotlin.Function0))。Expressive 主題設定可讓你自訂 Material Design 應用程式，以獲得更具個人風格的體驗。

>為了與 Jetpack Material3 [1.4.0-beta01 版本](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0-beta01)保持一致，
>所有標有 `ExperimentalMaterial3ExpressiveApi` 和 `ExperimentalMaterial3ComponentOverrideApi` 的公開 API 均已被移除。
>
>如果你想使用這些實驗功能，需要明確引入 Alpha 版的 Material3。
{style="note"}

若要使用 Expressive 主題：

1. 引入 Material 3 的實驗版本：

    ```kotlin
    implementation("org.jetbrains.compose.material3:material3:1.9.0-alpha04")
    ```

2. 使用 `MaterialExpressiveTheme()` 函式配置 UI 元素的整體主題。
   此函式需要 `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` 的選擇加入，並允許你指定
   `colorScheme`、`motionScheme`、`shapes` 和 `typography`。

Material 元件（例如 [`Button()`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-button.html)
和 [`Checkbox()`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-checkbox.html)）隨後會自動採用你所提供的值。

<img src="compose_expressive_theme.animated.gif" alt="Material 3 Expressive" width="250" preview-src="compose_expressive_theme.png"/>

### `androidx.compose.runtime:runtime` 中的多平台目標 {id="multiplatform-targets-in-androidx-compose-runtime-runtime"}

為了改善 Compose Multiplatform 與 Jetpack Compose 的一致性，我們直接在 `androidx.compose.runtime:runtime` 構件中新增了對所有目標的支援。

`org.jetbrains.compose.runtime:runtime` 構件仍保持完全相容，現在則作為別名使用。

### 支援 `suspend` Lambda 的 `runComposeUiTest()` {id="runcomposeuitest-with-suspend-lambda"}

`runComposeUiTest()` 函式現在接受 `suspend` Lambda，允許你使用掛起函式（例如 `awaitIdle()`）。

新 API 保證在所有受支援的平台上正確執行測試，包括針對 Web 環境的適當非同步處理：

* 對於 JVM 和原生目標，`runComposeUiTest()` 的運作方式類似於 `runBlocking()`，但會跳過延遲。
* 對於 Web 目標（Wasm 和 JS），它會傳回一個 `Promise`，並在跳過延遲的情況下執行測試主體。

## iOS {id="ios"}

### 影格率配置 {id="frame-rate-configuration"}

iOS 版 Compose Multiplatform 現在支援為可組合項的算繪配置偏好的影格率。
如果動畫出現卡頓，你可能會想提高影格率；另一方面，如果動畫較慢或屬於靜態，你可能更傾向於以較低的影格率執行，以減少耗電量。

你可以依照以下方式設定偏好的影格率類別：

```kotlin
Modifier.preferredFrameRate(FrameRateCategory.High)
```

或者，如果你需要為某個可組合項指定特定的影格率，可以使用非負數以每秒影格數來定義偏好影格率：

```kotlin
Modifier.preferredFrameRate(30f)
```

如果你在同一個 `@Composable` 樹狀結構中多次套用 `preferredFrameRate`，將會套用所指定的最高值。
然而，裝置的硬體可能會限制所支援的影格率，通常上限為 120 Hz。

### IME 選項 {id="ime-options"}

Compose Multiplatform 1.9.0 引入了針對文字輸入元件自訂 iOS 專屬 IME 的支援。
你現在可以使用 `PlatformImeOptions` 直接在文字欄位元件中配置原生 UIKit 文字輸入特性，例如鍵盤類型、自動更正和 Return 鍵行為：

```kotlin
BasicTextField(
    value = "",
    onValueChange = {},
    keyboardOptions = KeyboardOptions(
        platformImeOptions = PlatformImeOptions {
            keyboardType(UIKeyboardTypeEmailAddress)
        }
    )
)
```

## Web {id="web"}

### Web 版 Compose Multiplatform 進入 Beta 階段 {id="compose-multiplatform-for-web-in-beta"}

Web 版 Compose Multiplatform 現已進入 Beta 階段，正是試用的好時機。
請參閱[我們的部落格文章](https://blog.jetbrains.com/kotlin/2025/09/compose-multiplatform-1-9-0-compose-for-web-beta/)，進一步了解為達成此里程碑所取得的進展。

在我們邁向穩定發布的過程中，我們的藍圖包括：

* 在行動瀏覽器中實作對拖放功能的支援。
* 改善無障礙支援。
* 解決與 `TextField` 元件相關的問題。

### 無障礙支援 {id="accessibility-support"}

Compose Multiplatform 現在為 Web 目標提供了初始的無障礙支援。此版本讓螢幕閱讀器能夠存取描述標籤，並允許使用者在無障礙導覽模式下瀏覽及點擊按鈕。

在此版本中，尚不支援以下功能：

* 互操作性以及包含捲軸和滑桿的容器檢視的無障礙功能。
* 遍歷索引。

你可以定義元件的[語意屬性](compose-accessibility.md#semantic-properties)，向無障礙服務提供各種詳細資訊，例如元件的文字描述、功能類型、目前狀態或唯一識別碼。

例如，透過在可組合項上設定 `Modifier.semantics { heading() }`，你是在告知無障礙服務該元素具有標題作用，類似於文件中的章節或小節標題。
螢幕閱讀器隨後可使用此資訊進行內容導覽，允許使用者直接在標題之間跳轉。

```kotlin
Text(
    text = "This is heading", 
    modifier = Modifier.semantics { heading() }
)
```

無障礙支援現在預設處於啟用狀態，但你隨時可以透過調整 `isA11YEnabled` 來將其停用：

```kotlin
ComposeViewport(
    viewportContainer = document.body!!,
    configure = { isA11YEnabled = false }
) {
    Text("Hello, Compose Multiplatform for web")
}
```

### 不再需要 skiko.js {id="skiko-js-is-no-longer-needed"}

自 Compose Multiplatform 1.7.0 起，`skiko.js` 對於 Kotlin/Wasm 應用程式而言就已經是多餘的。
從這個版本開始，Kotlin/JS 也是如此：Skiko 的 Web 執行時期現在以 ES 模組形式發布，並直接打包到應用程式編譯後的 JavaScript 中，因此兩個 Web 目標都不再需要單獨的 `skiko.js` 指令碼。

你可以從 `index.html` 檔案中移除 `<script src="skiko.js">` 標籤。

### 用於嵌入 HTML 內容的新 API {id="new-api-for-embedding-html-content"}

> 在 Compose Multiplatform 1.11.0 中，`WebElementView()` 已重新命名為 `HtmlElementView()`。
> 如需詳細資訊，請參閱[棄用公告](whats-new-compose-111.md#deprecations)。
>
{style="note"}

藉助全新的 `WebElementView()` 可組合函式，你可以將 HTML 元素順暢整合到 Web 應用程式中。

嵌入的 HTML 元素會依據你在 Compose 程式碼中定義的大小覆蓋在畫布區域之上。它會攔截該區域內的輸入事件，防止這些事件被 Compose Multiplatform 接收。

以下是在 Compose 應用程式中使用 `WebElementView()` 建立並嵌入用於顯示互動式地圖檢視的 HTML 元素範例：

```kotlin
private val ttOSM =
    "https://www.openstreetmap.org/export/embed.html?bbox=4.890965223312379%2C52.33722052818563%2C4.893990755081177%2C52.33860862450587&amp;layer=mapnik"

@Composable
fun Map() {
    Box(
        modifier = Modifier.fillMaxWidth().fillMaxHeight()
    ) {
        WebElementView(
            factory = {
                (document.createElement("iframe")
                        as HTMLIFrameElement)
                    .apply { src = ttOSM }
            },
            modifier = Modifier.fillMaxSize(),
            update = { iframe -> iframe.src = iframe.src }
        )
    }
}
```

請注意，由於 `CanvasBasedWindow` 已被棄用，你只能將此函式與 `ComposeViewport` 入口點搭配使用。

### 用於繫結至導覽圖的簡化 API {id="simplified-api-for-binding-to-the-navigation-graph"}

Compose Multiplatform 引入了用於將瀏覽器的導覽狀態繫結至 `NavController` 的新 API：

```kotlin
suspend fun NavController.bindToBrowserNavigation()
```

這個新函式消除了直接與 `window` API 互動的需求，簡化了 Kotlin/Wasm 和 Kotlin/JS 原始碼集。

先前使用的 `Window.bindToNavigation()` 函式已被棄用，建議改用新的 `NavController.bindToBrowserNavigation()` 函式。

先前：

```kotlin
LaunchedEffect(Unit) {
    // Directly interacts with the window object
    window.bindToNavigation(navController)
}
```

現在：

```kotlin
LaunchedEffect(Unit) {
    // Implicitly accesses the window object
    navController.bindToBrowserNavigation()
}
```

## 桌面 {id="desktop"}

### 在顯示前設定視窗 {id="configuring-windows-before-display"}

Compose Multiplatform 現在包含全新的 `SwingFrame()` 與 `SwingDialog()` 可組合項。
它們與現有的 `Window()` 和 `DialogWindow()` 函式相似，但包含一個 `init` 區塊。

以往，你無法設定某些必須在顯示前配置的視窗屬性。
全新的 `init` 區塊會在視窗或對話方塊出現在螢幕上之前執行，允許你配置如 `java.awt.Window.setType` 等屬性，或新增需要提早準備就緒的事件接聽程式。

我們建議僅對視窗或對話方塊可見後即無法變更的屬性使用 `init` 區塊。
對於所有其他設定，請繼續使用 `LaunchedEffect(window)` 模式，以確保你的程式碼在未來的更新中保持相容且正常運作。

## Gradle 外掛程式 {id="gradle-plugin"}

### 解耦 Material3 版本管理 {id="decoupled-material3-versioning"}

Material3 程式庫與 Compose Multiplatform Gradle 外掛程式的版本和穩定層級不再需要保持一致。`compose.material3` DSL 別名引用來自 Jetpack Compose 穩定發布版本的 Material3 1.9.0，但你可以為專案選擇發布前版本。

如果你想使用具有 Expressive 設計支援的 Material3 版本，請將 `build.gradle.kts` 中的 Material 3 相依性替換為以下內容：

```kotlin
implementation("org.jetbrains.compose.material3:material3:1.9.0-alpha04")
```

### 統一 Web 發行版 {id="unified-web-distribution"}

新的 `composeCompatibilityBrowserDistribution` Gradle 任務將 Kotlin/JS 和 Kotlin/Wasm 的發行版合併為單一軟體包。
這可讓 Wasm 應用程式在瀏覽器不支援新版 Wasm 功能時，能備援回退至 JS 目標。

### 支援 AGP 9.0.0 {id="support-for-agp-9-0-0"}

Compose Multiplatform 引入了對 9.0.0 版 Android Gradle Plugin (AGP) 的支援。
為了與新的 AGP 版本相容，請確保升級至 Compose Multiplatform 1.9.3 或 1.10.0。

為了讓長期的更新過程更加順暢，
我們建議調整專案結構，改為使用專門的 Android 應用程式模組。