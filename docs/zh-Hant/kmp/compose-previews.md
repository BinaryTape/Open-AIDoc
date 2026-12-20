[//]: # (title: Compose UI 預覽)

你可以使用 `@Preview` 註解可組合函式 (composables)，無需執行模擬器即可在 IDE（IntelliJ IDEA 與 Android Studio）中檢視渲染後的 UI：

![在 IDE 中預覽可組合函式](compose-preview-split.png){width=700 style="block"}

[Jetpack Compose 核心 `@Preview` 註解](https://developer.android.com/develop/ui/compose/tooling/previews)可讓你在各種組態下使用測試資料視覺化呈現個別組件。
此外，你也可以使用 [Compose Hot Reload](compose-hot-reload.md)，即時在執行於桌面 JVM 目標的應用程式中查看程式碼變更。

> 若要在 Kotlin Multiplatform 專案的通用程式碼中啟用 Compose 預覽，
> 你需要一個 Android 目標，因為預覽功能依賴於 Android 程式庫。
> 
{style="note"}

從 Compose Multiplatform 1.10.0 開始，原本的 AndroidX `@Preview` 註解已支援多平台。
它取代了早期版本中[功能有限的實作](#deprecated-annotation)。

在此頁面中，你可以找到：

* [如何在不同專案組態下於通用程式碼中啟用預覽](#preview-setup)，
* [如何使用其他參數來自訂與使用預覽](#use-previews)，
* Compose Multiplatform、AGP 與註解的[支援組合總覽](#alternative-configurations)。

## 預覽設定 {id="preview-setup"}

### 新專案 {id="new-project"}

如果你是從頭開始，可以使用已預先配置好預覽支援的 IDE 精靈建立新專案：

1. 安裝適用於 IntelliJ IDEA 與 Android Studio 的 [Kotlin Multiplatform IDE 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)。
2. 依照 Kotlin Multiplatform 快速入門指南中的[建立專案章節](quickstart.md#create-a-project)進行操作。

使用精靈建立的新專案會包含一個標有 `@Preview` 註解的 `App()` 函式：

![在 IDE 中預覽可組合函式](compose-preview-split-wizard.png){width=700 style="block"}

### 現有專案 {id="existing-project"}

若要在現有專案中啟用預覽支援：

> 此設定假設你的專案已配置：
> * Compose Multiplatform 1.10 或更新版本。
> * Android 配置為 AGP 9.0 或更新版本。
> 
> 其他替代配置請參閱[專門章節](#alternative-configurations)。
>
{style="quote"}

1. 將必要的相依性新增至包含共用 UI 的 KMP 模組之 `build.gradle.kts` 檔案中：
   * `commonMain` 原始碼集的註解相依性：

     ```kotlin
     kotlin {
         sourceSets {
             commonMain.dependencies {
                 implementation("org.jetbrains.compose.ui:ui-tooling-preview:%org.jetbrains.compose%")
             }
         }
     }
     ```

   * Android 執行時 Classpath 上的工具相依性。在最外層的 `dependencies {}` 區塊中宣告該相依性：

     ```kotlin
     dependencies {
         androidRuntimeClasspath("org.jetbrains.compose.ui:ui-tooling:%org.jetbrains.compose%")
     }
     ```

2. 為可組合函式加上 `@Preview` 註解：

   ```kotlin
   import androidx.compose.foundation.layout.Box
   import androidx.compose.material3.Text
   import androidx.compose.runtime.Composable
   import androidx.compose.ui.tooling.preview.Preview
   
   @Preview(widthDp = 50, heightDp = 50)
   @Composable
   fun SquareComposablePreview() {
       Box {
           Text("Hello World")
       }
   }
   ```

若要檢視預覽，請將編輯器切換至 **Split** 或 **Design** 模式：

![在 IDE 中預覽可組合函式](compose-preview-split-existing-project.png){width=700 style="block"}

如果預覽為空白，請建置專案或將其與 Gradle 檔案同步。

## 使用預覽 {id="use-previews"}

Compose Multiplatform 支援 Android 工具提供的完整預覽功能。
你可以讓預覽具備互動性、將預覽複製為圖片，或以不同參數顯示同一個 `@Preview` 可組合函式的多個版本。

若要進一步了解可用功能，請參閱 [Android 預覽指南](https://developer.android.com/develop/ui/compose/tooling/previews)。

<video src="compose_preview_interactive_mode.mp4" alt="Interactive mode" width="350" preview-src="compose_preview_interactive_mode.png"/>

透過配置其他參數，你可以控制 `@Composable` 函式在設計階段預覽中的渲染方式。
`androidx.compose.ui.tooling.preview.Preview` 註解在通用程式碼中支援與 Android 相同的參數，例如：

* `name`：預覽的顯示名稱。
* `group`：預覽的群組名稱，可用於對相關預覽進行邏輯組織與選擇性顯示。
* `widthDp`：最大寬度，單位為 [dp](https://developer.android.com/reference/kotlin/androidx/compose/ui/unit/Dp)。
* `heightDp`：最大高度，單位為 dp。
* `locale`：應用程式目前的語言代碼 (locale)。
* `fontScale`：字型縮放比例，相對於基準密度縮放。
* `showBackground`：決定是否在預覽中套用預設背景顏色的旗標。

> 完整可用參數清單請參閱 [Android 官方文件](https://developer.android.com/develop/ui/compose/tooling/previews#preview-parameters)。
> 
{style="tip"}

`androidx.compose.ui.tooling.preview` 套件也在通用程式碼中提供了其他預覽工具：
* Multipreview 註解：`@PreviewLightDark`、`@PreviewScreenSizes`、`@PreviewFontScale`。
* 搭配 `PreviewParameterProvider` 向預覽傳遞範例資料的 `@PreviewParameter` 註解。

## 其他替代配置 {id="alternative-configurations"}

在舊版本的 Compose Multiplatform 與 Android Gradle Plugin 中也可以啟用預覽：

* Compose Multiplatform 1.10 或更新版本，搭配[已棄用的 `@Preview` 註解](#deprecated-annotation)，且 Android 配置為 AGP 9.0 或更新版本。
* Compose Multiplatform 1.10 或更新版本，搭配新的或[已棄用的 `@Preview` 註解](#deprecated-annotation)，且 Android 配置為 AGP 8.x。
* Compose Multiplatform 1.9，搭配[已棄用的 `@Preview` 註解](#deprecated-annotation)，且 Android 配置為 AGP 8.x。

如果你使用的是 AGP 8.x，請使用 `debugImplementation` 代替 `androidRuntimeClasspath` 來[宣告工具相依性](#existing-project)。

### 已棄用的註解（適用於 1.10.0 之前的 Compose Multiplatform 版本）{id="deprecated-annotation"}

`org.jetbrains.compose.ui.tooling.preview.Preview` 是 `@Preview` 註解的第一個多平台實作，模擬了僅限 Android 的使用體驗。
它支援的參數數量有限，但提供了基本的預覽功能。
若要在你的共用程式碼中使用它，請[將執行時相依性新增至你的 `commonMain` 原始碼集](#existing-project)：

```kotlin
kotlin {
    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.compose.components:components-ui-tooling-preview:<your-CMP-version>")
        }
    }
}
```

自 Compose Multiplatform 1.10 起已棄用此註解。編譯器會在每次使用時回報警告。

## 接續閱讀 {id="what-s-next"}

* 透過 [Compose Hot Reload](compose-hot-reload.md) 在執行中的桌面應用程式中查看程式碼變更。
* 了解如何[測試 Compose Multiplatform UI](compose-test.md)。
* 了解 [Compose Multiplatform 與 Jetpack Compose 的關係](compose-multiplatform-and-jetpack-compose.md)。
* 了解如何[將專案遷移至 AGP 9.0](multiplatform-project-agp-9-migration.md)。
* 瀏覽 [Android 預覽指南](https://developer.android.com/develop/ui/compose/tooling/previews)。