[//]: # (title: 完全共享程式碼：時區選擇器應用程式)

<secondary-label ref="IntelliJ IDEA"/>
<secondary-label ref="Android Studio"/>

本教學著重於盡可能在不同平台之間共享最多的程式碼：
UI 使用 Compose Multiplatform 在通用程式碼中實作，
而功能性則基於多平台程式庫。
若要查看僅共享邏輯並保留原生 UI 的範例，請參閱[原生 UI：REST API 請求的共享邏輯](multiplatform-upgrade-app.md)。

你將建立一個應用程式，讓使用者可以選擇一個國家，以查看該國首都的當前時間。
該應用程式將在下拉式功能表中載入並顯示圖片，並使用包含事件、樣式、佈景主題和修飾符的典型 Compose 版面配置。

從精靈產生的專案到最終成果，你將會：

1. [實作基本 Compose UI 版面配置](#implement-the-basic-layout)
2. [試用 Compose Hot Reload](#use-compose-hot-reload-to-quickly-iterate-on-the-ui)
3. [新增用於計算時間的多平台程式庫相依性](#add-the-kotlinx-datetime-dependency)
4. 整合應用程式：
   * [支援使用者輸入](#support-user-input)
   * [新增並匯入圖片資源](#introduce-images)

由於程式碼幾乎完全共享，本教學有助於同時為所有支援的平台建立展示應用程式。
但也出於同樣的原因，你可以自由挑選僅感興趣的平台進行開發。

> 專案的最終狀態可在我們的 [GitHub 儲存庫](https://github.com/kotlin-hands-on/get-started-with-cm/)中取得。
>
{style="tip"}
<!-- TODO the project will be a bit different, but can be synced later -->

## 建立專案 {id="create-a-project"}

在安裝好 IDE 以及 Kotlin Multiplatform IDE 外掛程式後，
建立一個新的 Compose Multiplatform 專案：

1. 在 IntelliJ IDEA 中，選取 **File | New | Project**。
2. 在左側面板中，選取 **Kotlin Multiplatform**。
3. 在 **New Project** 視窗中指定以下欄位：

    * **Name**：ComposeDemo
    * **Project ID**（用作套件名稱）：compose.project.demo

4. 選取 **Android**、**iOS**、**Desktop** 和 **Web** 目標。
   請確保 iOS 和 Web 均已選取 **Share UI** 選項。
5. 指定完所有欄位與目標後，點擊 **Create**。

   ![建立 Compose Multiplatform 專案](create-compose-multiplatform-project.png){width=800}

首次匯入需要幾分鐘的時間。
完成後，請確保所有預檢項目均已成功完成（**View | Tool Windows | Project Environment Preflight Checks**）。

## 實作基本版面配置 {id="implement-the-basic-layout"}

產生的 Compose Multiplatform 專案由平台專屬的應用程式模組
和一個共享的 UI 模組組織而成。
每個應用程式模組都定義了一個呼叫共享 `App()` composable 的入口點。

> 若要了解共享 UI 程式碼如何在不同平台上掛接到系統入口點，
> 請參閱[原生應用程式入口點](compose-multiplatform-entry-points.md)。
>
{style="tip"}

在本教學中，通用 UI 程式碼中的所有功能性變更都會無縫傳播到各個應用程式中，
但你也會看到為了使各平台設定正常運作而需要進行的幾處變更。

首先，在通用的 `App()` composable 中實作基本版面配置：

1. 在 `shared/src/commonMain/kotlin` 中，開啟 `compose.project.demo/App.kt` 檔案，並將 `App()` composable
   替換為新的實作：

    ```kotlin
    // @Composable 標記一個 composable 函式：
    // 在 Compose 中發射 UI 元素的函式
    @Composable
    @Preview
    fun App() {
        MaterialTheme {
            var timeAtLocation by remember { mutableStateOf("No location selected") }
   
            // 將 UI 宣告為在按鈕上方
            // 包含文字標籤的 Column
            Column(
                // 基本的版面配置改善，確保 Column()
                // 填滿所有可用空間且不與系統列重疊
                modifier = Modifier
                    .safeContentPadding()
                    .fillMaxSize(),
            ) {
                // 宣告一個觀察 timeAtLocation 狀態的 Text()
                Text(timeAtLocation)
                // 宣告一個同樣觀察 timeAtLocation 狀態的 Button()
                // 但目前顯示寫死的時間
                Button(onClick = { timeAtLocation = "13:30" }) {
                    Text("Show Time At Location")
                }
            }
        }
    }
    ```
   
    > `remember` API 實作了 Compose 特定的狀態管理。
    > 狀態物件會被包裹在 `remember()` 呼叫中，以建置狀態一次，然後
    > 在多次重組（composition）之間保留它。
    > 當狀態的值發生變化時，任何觀察它的 composable 都會被重新調用並重繪。
    > 這稱為*重組*（recomposition）。
    >
    > 如需深入介紹，請參閱 Jetpack Compose 文件中的[狀態管理](https://developer.android.com/develop/ui/compose/state)。
   
2. 在 Android 和 iOS 上執行應用程式：

   ![Android 和 iOS 上的新 Compose Multiplatform 應用程式](first-compose-project-on-android-ios-3.png){width=500}

   執行應用程式並點擊按鈕時，應用程式會顯示寫死的時間 — 13:30。

3. 透過啟動 **desktopApp [hot] 🔥** 運行配置，
   使用 [Compose Hot Reload](compose-hot-reload.md) 在桌面平台上執行應用程式。
   應用程式可以正常運作，但視窗大小看起來與 UI 不太相符：

   ![桌面平台上的新 Compose Multiplatform 應用程式](first-compose-project-on-desktop-3.png){width=400}

   得益於 Compose Hot Reload，你可以在不完全重新啟動的情況下修正此問題。

### 使用 Compose Hot Reload 快速迭代 UI {id="use-compose-hot-reload-to-quickly-iterate-on-the-ui"}

你可以修正桌面 UI 並在無需重新啟動應用程式的情況下驗證修正結果：

1. 按照以下內容更新 `desktopApp/src/` 目錄下的 `main.kt` 檔案：

    ```kotlin
    fun main() = application {
        // 設定視窗在螢幕上的
        // 初始大小與位置
        val state = rememberWindowState(
            size = DpSize(400.dp, 350.dp),
            position = WindowPosition(300.dp, 300.dp)
        )
        // 設定應用程式視窗的標題
        // 並使用上方初始化後的視窗狀態
        Window(
            title = "Local Time App", 
            onCloseRequest = ::exitApplication, 
            state = state,
            // 確保視窗始終置頂
            // 以便更容易進行偵錯與 UI 迭代
            alwaysOnTop = true
        ) {
            App()
        }
    }
    ```

2. 依照 IDE 的建議匯入缺少的符號。
   針對 `rememberWindowState()` 函式選取 `androidx.compose.ui.window` 版本。

3. 若要查看應用程式自動更新，請儲存修改後的檔案（<shortcut>⌘ S</shortcut> / <shortcut>Ctrl+S</shortcut>）。
   視窗應會自動調整：

   ![Compose Hot Reload](compose-hot-reload-resize.gif)

## 新增 `kotlinx-datetime` 相依性 {id="add-the-kotlinx-datetime-dependency"}

若要處理時區和時間計算，你將使用 [`kotlin.time`](https://kotlinlang.org/docs/time-measurement.html)
類別與多平台 [`kotlinx-datetime`](https://github.com/Kotlin/kotlinx-datetime)
程式庫。

雖然 `kotlin.time` 始終作為標準庫的一部分提供，
但 `kotlinx-datetime` 需要設定為明確的相依性。
它是一個多平台程式庫，而且你只會在通用程式碼中使用它。
因此，你只需指定一次相依性，[僅 Web 需要額外的設定](#add-the-kotlinx-datetime-dependency-for-the-web-app)。

請遵循該[程式庫儲存庫](https://github.com/Kotlin/kotlinx-datetime#gradle)中的指示：

1. 開啟 `gradle/libs.versions.toml` 檔案，並將 `kotlinx-datetime` 相依性新增至[版本目錄 (version catalog)](https://docs.gradle.org/current/userguide/version_catalogs.html)：

    ```toml
    [versions]
    kotlinx-datetime = "%dateTimeVersion%"

    [libraries]
    kotlinx-datetime = { module = "org.jetbrains.kotlinx:kotlinx-datetime", version.ref = "kotlinx-datetime" }
    ```

2. 開啟 `shared/build.gradle.kts` 檔案，並在 `commonMain` 原始碼集配置中
   新增對版本目錄項目的參照：

    ```kotlin
    kotlin {
        // ... 
        sourceSets {
            commonMain.dependencies {
                // ...
                implementation(libs.kotlinx.datetime)
            } 
        }
    }
    ```

3. 按兩下 **Shift 鍵**，然後找到並執行 **Sync Project with Gradle Files** 指令。

現在你可以在通用程式碼中使用 `kotlinx-datetime` API 了。
對於 Web 目標，你需要解決 JavaScript 和 Wasm/JS 中時區支援的限制，
如下方[章節](#add-the-kotlinx-datetime-dependency-for-the-web-app)所述。

> 如需有關如何管理多平台相依性的更多通用資訊，
> 請參閱[新增多平台程式庫的相依性](multiplatform-add-dependencies.md)。
>
{style="tip"}

### 為 Web 應用程式新增 `kotlinx-datetime` 相依性 {id="add-the-kotlinx-datetime-dependency-for-the-web-app"}

對於 Web 目標，時區支援還需要 [`js-joda`](https://js-joda.github.io/js-joda/) npm 套件：

1. 在 `webApp/build.gradle.kts` 檔案中新增對該套件的參照：

    ```kotlin
    kotlin {
        // ...
        sourceSets {
            // ...
            webMain.dependencies {
                implementation(npm("@js-joda/timezone", "%js-joda-timezone%"))
            }
        }
    }
    
    ```

   將相依性新增至 `webMain` 原始碼集可使該程式庫同時適用於 `wasmJs` 和 `js` 目標。

2. 按兩下 **Shift 鍵**，然後找到並執行 **Sync Project with Gradle Files** 指令。

3. 在 **Terminal** 工具視窗中，執行以下指令以使用最新的相依性版本更新 `yarn.lock` 檔案：

    ```shell
    ./gradlew kotlinUpgradeYarnLock kotlinWasmUpgradeYarnLock
    ```

4. 在 `webApp/src/webMain/kotlin/.../main.kt` 檔案中，使用 `@JsModule` 註解匯入 `js-joda` npm 套件。
   將 `main()` 函式替換為以下程式碼：

    ```kotlin
    import kotlin.js.ExperimentalWasmJsInterop
    import kotlin.js.JsModule

    @OptIn(ExperimentalWasmJsInterop::class)
    @JsModule("@js-joda/timezone")
    external object JsJodaTimeZoneModule
    
    private val jsJodaTz = JsJodaTimeZoneModule
    
    @OptIn(ExperimentalComposeUiApi::class)
    fun main() {
        ComposeViewport {
            App()
        }
    }
    ```
   {initial-collapse-state="collapsed" collapsible="true" collapsed-title='@JsModule("@js-joda/timezone")'}

> 將專案提交至版本控制時，請包含在 `kotlin-js-store` 目錄中產生的 `yarn.lock` 檔案。
> 同步的 `yarn.lock` 可確保建置該專案的每個人都使用相同版本的 JavaScript 相依性。
>
{style="note"}

## 支援使用者輸入 {id="support-user-input"}

為求簡潔，我們不會實作指定和驗證時區的複雜邏輯。
應用程式將提供數個國家供選擇，並顯示所選國家首都的時間：

1. 在 `shared/src/commonMain/kotlin` 中，開啟 `compose.project.demo/App.kt` 檔案，
   並在 `App()` composable 上方新增一個用於保存國家資訊的資料類別：

    ```kotlin
    // 本範例中時區的簡化表示法
    data class Country(val name: String, val zone: TimeZone)
    
    // 寫死支援的國家清單
    // 及其關聯的特定時區
    fun defaultCountries() = listOf(
        Country("Japan", TimeZone.of("Asia/Tokyo")),
        Country("France", TimeZone.of("Europe/Paris")),
        Country("Mexico", TimeZone.of("America/Mexico_City")),
        Country("Indonesia", TimeZone.of("Asia/Jakarta")),
        Country("Egypt", TimeZone.of("Africa/Cairo")),
    )
    ```

2. 在同一個 `App.kt` 檔案中，新增一個用於計算給定時區當地時間的 `currentTimeAt()` 函式。
   為了將時間顯示為 `HH:MM:SS`，該函式使用 `kotlinx-datetime` 的[格式建構器 (format builder)](https://github.com/Kotlin/kotlinx-datetime#working-with-other-string-formats)
   來描述格式，該建構器會將每個部分補零至兩位數：

    ```kotlin
    // 接受 TimeZone 參數以計算時間
    fun currentTimeAt(location: String, zone: TimeZone): String {
        // 描述時間格式：小時、分鐘與秒，
        // 各自補零至兩位數並以冒號分隔
        val timeFormat = LocalTime.Format {
            hour()
            char(':')
            minute()
            char(':')
            second()
        }

        val time = Clock.System.now()
        val localTime = time.toLocalDateTime(zone).time

        return "The time in $location is ${localTime.format(timeFormat)}"
    }
    ```

3. 更新 `App()` composable 以使用新增的功能：
   將國家清單顯示為下拉選單，並計算時間而不是將其寫死。
   將整個 `App()` 函式替換為以下內容：

    ```kotlin
    // 現在需要一個要在下拉式功能表中顯示的國家清單
    @Composable
    @Preview
    fun App(countries: List<Country> = defaultCountries()) {
      MaterialTheme {
          var showCountries by remember { mutableStateOf(false) }
          var timeAtLocation by remember { mutableStateOf("No location selected") }
    
    
          // Composable 接收 .padding() 修飾符，以在控制項之間
          // 及其周圍加入間距
          Column(
              modifier = Modifier
                  .padding(20.dp)
                  .safeContentPadding()
                  .fillMaxSize(),
          ) {
              Text(
                  timeAtLocation,
                  style = TextStyle(fontSize = 20.sp),
                  textAlign = TextAlign.Center,
                  modifier = Modifier.fillMaxWidth().align(Alignment.CenterHorizontally),
              )
              Row(modifier = Modifier.padding(start = 20.dp, top = 10.dp)) {
                  DropdownMenu(
                      // 使用記住的值來控制
                      // 下拉式功能表的可見性
                      expanded = showCountries,
                      onDismissRequest = { showCountries = false }
                  ) {
                      // 為每個國家建立一個下拉式功能表項目
                      countries.forEach { (name, zone) ->
                          DropdownMenuItem(
                              text = { Text(name) },
                              onClick = {
                                  timeAtLocation = currentTimeAt(name, zone)
                                  showCountries = false
                              }
                          )
                      }
                  }
              }
    
              Button(modifier = Modifier.padding(start = 20.dp, top = 10.dp),
                  onClick = { showCountries = !showCountries }) {
                  Text("Select Location")
              }
          }
      }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="countries.forEach { (name, zone) ->"}
   
4. 依照 IDE 的建議匯入缺少的符號：
   * 匯入 `Row()` 時，選取 `@Composable` 版本。
   * 匯入 `Clock` 時，選取 `kotlin.time` 套件中的版本。

執行應用程式以查看重新設計後的版本：

<Tabs>
    <TabItem id="mobile-country-list" title="Android 和 iOS">
        <img src="first-compose-project-on-android-ios-7.png" alt="Android 和 iOS 上 Compose Multiplatform 應用程式中的國家清單" width="500"/>
    </TabItem>
    <TabItem id="desktop-country-list" title="桌面">
        <img src="first-compose-project-on-desktop-8.png" alt="桌面平台上 Compose Multiplatform 應用程式中的國家清單" width="350"/>
    </TabItem>
   <TabItem id="web-country-list" title="Web">
        <img src="first-compose-project-on-web-6.png" alt="Web 上 Compose Multiplatform 應用程式中的國家清單" width="500"/>
    </TabItem>
</Tabs>

> 有關建立新模擬器或在實體裝置上執行應用程式的詳細資訊，請參閱[建置並執行 Kotlin Multiplatform 應用程式](build-and-run-kmp.md)。
>
{style="note"}

## 引入圖片 {id="introduce-images"}

為了更好地呈現不同國家，請在下拉選單中的國家名稱旁新增國旗圖片。

為此，請將圖片放置在正確的目錄中，
然後新增程式碼以載入並顯示它們：

1. 從 [Flag CDN](https://flagcdn.com/) 下載國旗圖片，以對應你已建立的國家清單。
   在此案例中，分別是 [日本](https://flagcdn.com/w320/jp.png)、[法國](https://flagcdn.com/w320/fr.png)、[墨西哥](https://flagcdn.com/w320/mx.png)、[印尼](https://flagcdn.com/w320/id.png)
   和 [埃及](https://flagcdn.com/w320/eg.png)。

2. 將圖片移動至 `shared/src/commonMain/composeResources/drawable` 目錄，以便在所有平台上都可以使用相同的國旗：

   ![Compose Multiplatform 資源專案結構](compose-resources-project-structure.png){width=300}

3. 確保圖片名稱與上方顯示的完全一致：Compose Multiplatform 會根據檔案名稱產生存取器。

4. 更新 UI 程式碼以使用這些圖片。
   將 `commonMain/kotlin/.../App.kt` 檔案中的完整程式碼替換為以下內容：

    ```kotlin
    package compose.project.demo

    import androidx.compose.foundation.Image
    import androidx.compose.foundation.layout.Column
    import androidx.compose.foundation.layout.Row
    import androidx.compose.foundation.layout.fillMaxSize
    import androidx.compose.foundation.layout.fillMaxWidth
    import androidx.compose.foundation.layout.padding
    import androidx.compose.foundation.layout.safeContentPadding
    import androidx.compose.foundation.layout.size
    import androidx.compose.material3.Button
    import androidx.compose.material3.DropdownMenu
    import androidx.compose.material3.DropdownMenuItem
    import androidx.compose.material3.MaterialTheme
    import androidx.compose.material3.Text
    import androidx.compose.runtime.*
    import androidx.compose.ui.Alignment
    import androidx.compose.ui.Modifier
    import androidx.compose.ui.text.TextStyle
    import androidx.compose.ui.text.style.TextAlign
    import androidx.compose.ui.tooling.preview.Preview
    import androidx.compose.ui.unit.dp
    import androidx.compose.ui.unit.sp
    import kotlinx.datetime.LocalTime
    import kotlinx.datetime.TimeZone
    import kotlinx.datetime.format
    import kotlinx.datetime.format.char
    import kotlinx.datetime.toLocalDateTime
    import kotlin.time.Clock
    import composedemo.shared.generated.resources.Res
    import composedemo.shared.generated.resources.eg
    import composedemo.shared.generated.resources.fr
    import composedemo.shared.generated.resources.id
    import composedemo.shared.generated.resources.jp
    import composedemo.shared.generated.resources.mx
    import org.jetbrains.compose.resources.DrawableResource
    import org.jetbrains.compose.resources.painterResource
    
    // 此型別現在也包含對國旗圖片的參考
    data class Country(val name: String, val zone: TimeZone, val image: DrawableResource)

    fun currentTimeAt(location: String, zone: TimeZone): String {
        val timeFormat = LocalTime.Format {
            hour()
            char(':')
            minute()
            char(':')
            second()
        }

        val time = Clock.System.now()
        val localTime = time.toLocalDateTime(zone).time

        return "The time in $location is ${localTime.format(timeFormat)}"
    }

    // 使用匯入的 Compose Multiplatform 資源初始化清單
    // 並傳回它
    fun defaultCountries() = listOf(
        Country("Japan", TimeZone.of("Asia/Tokyo"), Res.drawable.jp),
        Country("France", TimeZone.of("Europe/Paris"), Res.drawable.fr),
        Country("Mexico", TimeZone.of("America/Mexico_City"), Res.drawable.mx),
        Country("Indonesia", TimeZone.of("Asia/Jakarta"), Res.drawable.id),
        Country("Egypt", TimeZone.of("Africa/Cairo"), Res.drawable.eg)
    )

    @Composable
    @Preview
    fun App(countries: List<Country> = defaultCountries()) {
        MaterialTheme {
            var showCountries by remember { mutableStateOf(false) }
            var timeAtLocation by remember { mutableStateOf("No location selected") }

            Column(
                modifier = Modifier
                    .padding(20.dp)
                    .safeContentPadding()
                    .fillMaxSize(),
            ) {
                Text(
                    timeAtLocation,
                    style = TextStyle(fontSize = 20.sp),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth().align(Alignment.CenterHorizontally),
                )
                Row(modifier = Modifier.padding(start = 20.dp, top = 10.dp)) {
                    DropdownMenu(
                        expanded = showCountries,
                        onDismissRequest = { showCountries = false }
                    ) {
                        countries.forEach { (name, zone, image) ->
                            // 每個國家在「DropdownMenuItem」中顯示
                            // 為國旗（'Image()'）和名稱（'Text()'）
                            DropdownMenuItem(
                                text = { Row(verticalAlignment = Alignment.CenterVertically) {
                                    Image(
                                        // 'painterResource()' 提供 'Image()' 所需的
                                        // Painter 物件
                                        painterResource(image),
                                        modifier = Modifier.size(50.dp).padding(end = 10.dp),
                                        contentDescription = "$name flag"
                                    )
                                    Text(name)
                                } },
                                onClick = {
                                    timeAtLocation = currentTimeAt(name, zone)
                                    showCountries = false
                                }
                            )
                        }
                    }
                }

                Button(modifier = Modifier.padding(start = 20.dp, top = 10.dp),
                    onClick = { showCountries = !showCountries }) {
                    Text("Select Location")
                }
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="import composedemo.shared.generated.resources.Res"}

5. 執行應用程式以查看新行為：

<Tabs>
    <TabItem id="mobile-flags" title="Android 和 iOS">
        <img src="first-compose-project-on-android-ios-8.png" alt="Android 和 iOS 上 Compose Multiplatform 應用程式中的國旗" width="500"/>
    </TabItem>
    <TabItem id="desktop-flags" title="桌面">
        <img src="first-compose-project-on-desktop-9.png" alt="桌面平台上 Compose Multiplatform 應用程式中的國旗" width="350"/>
    </TabItem>
   <TabItem id="web-flags" title="Web">
        <img src="first-compose-project-on-web-7.png" alt="Web 上 Compose Multiplatform 應用程式中的國旗" width="500"/>
    </TabItem>
</Tabs>

> 你可以在我們的 [GitHub 儲存庫](https://github.com/kotlin-hands-on/get-started-with-cm/)中找到該專案的最終狀態。
>
{style="note"}

## 後續步驟 {id="what-s-next"}

本教學涵蓋了多平台專案的基本構成要素。
若要進一步深入了解具體細節：
* **Kotlin Multiplatform**
  * 請參閱[另一個教學](multiplatform-upgrade-app.md)，其中應用程式 UI 為原生，僅共享商業邏輯。
  * 深入閱讀 [Kotlin Multiplatform 提供的共享程式碼機制](multiplatform-share-on-platforms.md)。
  * 了解 [Kotlin Multiplatform 專案結構背後的原理](multiplatform-discover-project.md)。
  * 如需有關如何管理多平台相依性的詳細資訊，請參閱[新增多平台程式庫的相依性](multiplatform-add-dependencies.md)。
* **Compose Multiplatform**
  * 了解 [Compose 版面配置的基礎知識](compose-layout.md)以及[使用 Compose 修飾符](compose-layout-modifiers.md)。
  * 了解 [Compose 中多平台資源的可能性與挑戰](compose-multiplatform-resources.md)。
* **更進階專案的教學**
  * [使用 Ktor 和 SQLDelight 共享資料與網路邏輯](multiplatform-ktor-sqldelight.md)。
  * [將進階 Android 應用程式遷移至 KMP](migrate-from-android.md)。
* 瀏覽[精選的多平台範例專案清單](multiplatform-samples.md)。

加入社群：

* ![Slack](slack.svg){width=25}{type="joined"} **Kotlin Slack**：獲取協助並參與關於 KMP 和 Compose Multiplatform 的討論。
  申請[邀請函](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)並加入
  [#multiplatform](https://kotlinlang.slack.com/archives/C3PQML5NU)
  與 [#compose](https://kotlinlang.slack.com/archives/CJLTWPH7S) 頻道。
* ![GitHub](git-hub.svg){width=25}{type="joined"} **Compose Multiplatform GitHub**：給[儲存庫](https://github.com/JetBrains/compose-multiplatform)點亮星標並參與貢獻。
* ![Stack Overflow](stackoverflow.svg){width=25}{type="joined"} **Stack Overflow**：訂閱
  ["kotlin-multiplatform" 標籤](https://stackoverflow.com/questions/tagged/kotlin-multiplatform)。
* ![YouTube](youtube.svg){width=25}{type="joined"} **Kotlin YouTube 頻道**：訂閱並觀看有關
  [Kotlin Multiplatform](https://www.youtube.com/playlist?list=PLlFc5cFwUnmy_oVc9YQzjasSNoAk4hk_C) 的影片。