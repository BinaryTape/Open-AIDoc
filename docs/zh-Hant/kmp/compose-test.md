[//]: # (title: 測試 Compose Multiplatform UI)

Compose Multiplatform 中的 UI 測試使用與 Jetpack Compose 測試 API 相同的尋找器 (finders)、斷言 (assertions)、動作 (actions) 與比對器 (matchers)。
如果你對它們不熟悉，請閱讀 Jetpack Compose 指南中的[測試你的 Compose 版面配置](https://developer.android.com/jetpack/compose/testing)文章。

UI 測試屬於通用測試：它們使用 `commonTest` 原始碼集與 `kotlin.test` 註解。
若要了解如何在多平台專案中編寫與執行通用及特定平台測試，請參閱[測試你的多平台應用程式](multiplatform-run-tests.md)教學。

> 此 API 為[實驗性功能](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)，未來可能會有所變更。
>
{style="warning"}

## Compose Multiplatform 測試與 Jetpack Compose 的差異 {id="how-compose-multiplatform-testing-is-different-from-jetpack-compose"}

Compose Multiplatform 通用測試 API 不依賴 JUnit 的 `TestRule` 類別。
相反地，你需要呼叫來自 `androidx.compose.ui.test.v2` 套件的 `runComposeUiTest()` 函式，並在 `ComposeUiTest` 接收器 (receiver) 上叫用測試函式。

不過，[桌面目標](compose-desktop-ui-testing.md)仍可使用基於 JUnit 的 API。

> `androidx.compose.ui.test.v2` 套件包含設定測試環境函式的新版本，例如 `runComposeUiTest()`。
> 其來自 `androidx.compose.ui.test` 套件的先前版本已被棄用。
> 
> 至於尋找器、斷言、動作和其他測試 API，請使用一般的 `androidx.compose.ui.test` 套件。
> 
> 若要遷移現有的測試，請參閱[遷移至 Compose UI 測試 v2](#migrate-to-compose-ui-tests-v2)。
>
{style="note"}

## 使用 Compose Multiplatform 編寫與執行測試 {id="write-and-run-tests-with-compose-multiplatform"}

首先，在模組中新增用於測試的原始碼集與必要的相依性。
接著，編寫並執行範例測試。

### 建立測試原始碼集 {id="create-the-test-source-set"}

為了提供具體的範例，本頁的說明遵循 [Kotlin Multiplatform 精靈](https://kmp.jetbrains.com/) 為所有平台皆採用 Compose Multiplatform UI 的專案所產生的專案結構，其中共用程式碼位於 `shared` 模組中。
如果專案中的某些平台使用原生 UI，精靈會將共用的 Compose 程式碼放在 `sharedUI` 模組中。

當你在精靈中選取 **Include tests** 選項時，它會產生包含範例測試的 `*Test` 原始碼集。
如果你沒有 `*Test` 原始碼集，請建立 `shared/src/commonTest/kotlin` 目錄。

### 將測試程式庫新增至相依性 {id="add-the-testing-library-to-dependencies"}

> 如果你的模組名稱不同（例如 `sharedUI`），請將路徑和指令中的 `shared` 替換為你的模組名稱。
>
{style="note"}

為模組新增相依性：

1. 在 `gradle/libs.versions.toml` 檔案中，將程式庫新增至 `[libraries]` 區段：

   ```toml
   [libraries]
   compose-uiTest = { module = "org.jetbrains.compose.ui:ui-test", version.ref = "composeMultiplatform" }
   ```

2. 在 `shared/build.gradle.kts` 檔案中，將程式庫新增至 `commonTest` 原始碼集的相依性中：

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           commonTest.dependencies {
               // ...
               implementation(libs.compose.uiTest)
           }
       }
   }
   ```

若要在 Android 模擬器或裝置上執行儀器化測試 (instrumented tests)，請進行以下變更：

1. 在 `shared/build.gradle.kts` 檔案中，檢查 `kotlin.android {}` 區塊是否：
   * 將儀器化測試原始碼集配置為相依於通用測試原始碼集，
   * 設定 Android 測試儀器化執行器 (instrumentation runner)。
   
   Kotlin Multiplatform 精靈預設會產生此配置：

   ```kotlin
   kotlin {
       // ...
       android {
           // ...
           withDeviceTestBuilder {
               sourceSetTreeName = "test"
           }.configure {
               instrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
           }
       }
   }
   ```

2. 在 `gradle/libs.versions.toml` 檔案中，新增宣告測試用來顯示 UI 之 Activity 的程式庫：

   ```toml
   [versions]
   androidx-compose = "%androidx.compose%"

   [libraries]
   androidx-compose-uiTestManifest = { module = "androidx.compose.ui:ui-test-manifest", version.ref = "androidx-compose" }
   ```

3. 在 `shared/build.gradle.kts` 檔案中，為 `androidDeviceTest` 原始碼集新增相依性。
   Kotlin Multiplatform 精靈預設會將 `androidx-testRunner` 程式庫新增至版本目錄 (version catalog) 與原始碼集中：

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidDeviceTest").dependencies {
               // 在裝置上執行測試
               implementation(libs.androidx.testRunner)
               // 宣告測試用來顯示 UI 的 Activity
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

變更建置檔案後，請在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊建置指令碼編輯器中的 Gradle 重新整理按鈕。

現在，你已準備好編寫並執行 Compose Multiplatform UI 的通用測試。

### 編寫與執行通用 UI 測試 {id="write-and-run-common-ui-tests"}

在 `shared/src/commonTest/kotlin/<package>` 目錄中，建立名為 `ExampleTest.kt` 的檔案，並將以下程式碼複製到其中：

```kotlin
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlin.test.Test

class ExampleTest {

    @Test
    fun myTest() = runComposeUiTest {
        // 宣告範例 UI 以展示 API 呼叫
        //
        // 替換為你自己的宣告以測試專案中的程式碼
        setContent {
            var text by remember { mutableStateOf("Hello") }
            Text(
                text = text,
                modifier = Modifier.testTag("text")
            )
            Button(
                onClick = { text = "Compose" },
                modifier = Modifier.testTag("button")
            ) {
                Text("Click me")
            }
        }

        // 使用 Compose Multiplatform 測試 API 的斷言與動作測試所宣告的 UI
        onNodeWithTag("text").assertTextEquals("Hello")
        onNodeWithTag("button").performClick()
        onNodeWithTag("text").assertTextEquals("Compose")
    }
}
```

若要執行測試：

<Tabs>
<TabItem title="iOS Simulator">

使用以下任一選項：
* 在 IntelliJ IDEA 中，點擊 `myTest()` 函式旁邊欄中的綠色執行圖示，選擇 **Run | ExampleTest.myTest**，然後在快顯視窗中選取測試的 iOS 目標。
* 在終端中執行以下指令：

   ```shell
   ./gradlew :shared:iosSimulatorArm64Test
   ```

</TabItem>
<TabItem title="Android Emulator">

在終端中執行以下指令：

```shell
./gradlew :shared:connectedAndroidTest
```

邊欄執行圖示中的 **android (local)** 選項會啟動 Android 本機測試。若要使用它，請[設定 Robolectric](#run-common-ui-tests-as-android-local-tests)。

</TabItem>
<TabItem title="Desktop">

使用以下任一選項：
* 在 IntelliJ IDEA 中，點擊 `myTest()` 函式旁邊欄中的綠色執行圖示，選擇 **Run | ExampleTest.myTest**，然後在快顯視窗中選取 JVM 目標。
* 在終端中執行以下指令：

   ```shell
   ./gradlew :shared:jvmTest
   ```

</TabItem>
<TabItem title="Web (headless 瀏覽器)">

在終端中執行以下任一指令：

* 針對 Wasm 目標：

   ```shell
   ./gradlew :shared:wasmJsTest
   ```

* 針對 JS 目標：

   ```shell
   ./gradlew :shared:jsTest
   ```

</TabItem>
</Tabs>

> 各平台的物理特性有所不同。例如，捲動慣性與摩擦力會因平台和裝置而異，因此相同的捲動速度可能會導致不同的捲動位置。
> 請在每個目標平台上執行 UI 測試，以檢查預期行為。
>
{style="tip"}

### 將通用 UI 測試作為 Android 本機測試執行 {id="run-common-ui-tests-as-android-local-tests"}

Android 本機測試在 JVM 上執行，因此需要 [Robolectric](https://robolectric.org/) 來提供 Android 架構。

Robolectric 需要 `@RunWith(RobolectricTestRunner::class)` 註解，而該註解在通用程式碼中無法使用。
若要僅在 Android 上套用它，請為測試宣告一個具有特定平台實作的基底類別：

1. 在 `gradle/libs.versions.toml` 檔案中，新增 Robolectric：

   ```toml
   [versions]
   robolectric = "4.18.1"

   [libraries]
   robolectric = { module = "org.robolectric:robolectric", version.ref = "robolectric" }
   ```

   如果你尚未設定儀器化測試，也請[新增對應的相依性](#add-the-testing-library-to-dependencies)。

2. 在 `shared/build.gradle.kts` 檔案中，新增 `androidHostTest` 原始碼集的相依性：

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidHostTest").dependencies {
               implementation(libs.robolectric)
               // 宣告測試用來顯示 UI 的 Activity
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

   檢查 `kotlin.android {}` 區塊是否包含 `withHostTest { isIncludeAndroidResources = true }`。
   Kotlin Multiplatform 精靈預設會產生此配置。

3. 在 `shared/src/commonTest/kotlin/<package>` 目錄中，建立帶有 [expected 宣告](multiplatform-expect-actual.md)的 `PlatformUiTest.kt` 檔案：

   ```kotlin
   expect abstract class PlatformUiTest()
   ```

   Expected 與 actual 類別目前處於 [Beta](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 階段，因此編譯器會對每個宣告回報警告。
   若要隱藏這些警告，請在 `shared/build.gradle.kts` 檔案中新增 `-Xexpect-actual-classes` 編譯器選項：

   ```kotlin
   kotlin {
       compilerOptions {
           freeCompilerArgs.add("-Xexpect-actual-classes")
       }
       // ...
   }
   ```

4. 在 `shared/src/androidHostTest/kotlin/<package>` 目錄中，建立使用 Robolectric 測試執行器的 Android 實作檔案 `PlatformUiTest.android.kt`：

   ```kotlin
   import org.junit.runner.RunWith
   import org.robolectric.RobolectricTestRunner

   @RunWith(RobolectricTestRunner::class)
   actual abstract class PlatformUiTest actual constructor()
   ```

5. 在其他各個測試原始碼集的 `<package>` 目錄中，建立包含空白實作的檔案，例如 `shared/src/iosTest/kotlin/<package>/PlatformUiTest.ios.kt`。
   對於精靈產生的專案，這些是 `iosTest`、`jvmTest` 與 `webTest` 原始碼集。
   如果你有[執行儀器化測試](#add-the-testing-library-to-dependencies)，也請一併為 `androidDeviceTest` 原始碼集新增：

   ```kotlin
   actual abstract class PlatformUiTest actual constructor()
   ```

6. 更新你的測試類別以繼承 `PlatformUiTest`：

   ```kotlin
   class ExampleTest : PlatformUiTest() {
       // ...
   }
   ```

7. 使用以下任一選項執行測試：

   * 在 Android Studio 或 IntelliJ IDEA 中，點擊 `myTest()` 函式旁邊欄中的綠色執行圖示，選擇 **Run | ExampleTest.myTest**，然後在快顯視窗中選取 **android (local)**。
   * 在終端中執行以下指令：

      ```shell
      ./gradlew :shared:testAndroidHostTest
      ```

## 遷移至 Compose UI 測試 v2 {id="migrate-to-compose-ui-tests-v2"}

Jetpack Compose 推出了設定測試環境測試 API 的 [v2 版本](https://developer.android.com/develop/ui/compose/testing/migrate-v2)，例如 `runComposeUiTest()`。
從 1.11.0 開始，Compose Multiplatform 也在 `androidx.compose.ui.test.v2` 套件中跨所有平台支援相同的 v2 API。

v2 函式取代了來自 `androidx.compose.ui.test` 套件的對應函式（例如現已被棄用的 `runComposeUiTest()`、`runSkikoComposeUiTest()` 和 `runDesktopComposeUiTest()`）。
其他測試 API（如尋找器、斷言和動作）則不受影響，仍保留在 `androidx.compose.ui.test` 套件中。

> v2 函式改變了協同程式執行的時機。
> 因此，遷移後的測試可能仍然通過，但不再能驗證其當初編寫所要檢查的行為。
> 如果你要遷移測試，請確保在其涵蓋的行為損壞時，該測試仍然會失敗。
>
> 遷移現有測試時請務必謹慎，或者考慮讓現有測試繼續使用已棄用的函式，僅對新測試採用 v2。
>
{style="warning"}

若要遷移你的測試，請將已棄用函式的匯入替換為其 v2 版本，例如：

<compare type="top-bottom">
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.runComposeUiTest"/>
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.v2.runComposeUiTest"/>
</compare>

v2 函式使用 `StandardTestDispatcher` 作為預設的測試派遣器，而非 `UnconfinedTestDispatcher`。
啟動的協同程式會進入佇列並依序執行，而不是立即執行。
這使得測試的行為更接近正式環境程式碼，並能揭露立即執行可能掩蓋的時間順序問題。

標準同步 API（例如 `waitForIdle()`）會執行佇列中的協同程式，因此大多數測試無需進行其他變更即可正常運作。
如果測試在啟動協同程式後立即檢查結果，請在進行斷言前執行佇列中的任務，例如透過呼叫 `waitForIdle()` 或 `mainClock.advanceTimeBy()`：

```kotlin
import androidx.compose.material3.Text
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlin.test.Test
import kotlin.test.assertTrue

class SaveTest {

    @Test
    fun saveTest() = runComposeUiTest {
        var saved = false
        lateinit var scope: CoroutineScope
        setContent {
            scope = rememberCoroutineScope()
            Text("Profile")
        }

        // 將協同程式排入佇列，但尚未執行
        scope.launch { saved = true }

        // 執行排入佇列的協同程式。
        // 若沒有此呼叫，斷言將會失敗
        waitForIdle()
        assertTrue(saved)
    }
}
```

若要在自訂的協同程式上下文中執行組合 (composition)，請將帶有 `effectContext` 參數的 `ComposeUiTestConfig` 物件傳遞給 `runComposeUiTest()` 函式：

```kotlin
import androidx.compose.ui.test.ComposeUiTestConfig
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlinx.coroutines.CoroutineName
import kotlin.test.Test

class CustomContextTest {

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun customContextTest() = runComposeUiTest(
        ComposeUiTestConfig(effectContext = CoroutineName("composition"))
    ) {
        setContent {
            // 你的受測 UI
        }
    }
}
```

有關常見失敗情況及其修復方式的更多範例，請參閱 [Jetpack Compose 測試遷移指南](https://developer.android.com/develop/ui/compose/testing/migrate-v2)。

## 後續步驟 {id="what-s-next"}

* 如需 Kotlin Multiplatform 專案中測試的通盤概覽，請參閱[了解基本專案結構](multiplatform-discover-project.md#integration-with-tests)與[測試你的多平台應用程式](multiplatform-run-tests.md)教學。
* 有關為桌面目標設定與執行基於 JUnit 之測試的詳細資訊，請參閱[使用 JUnit 測試 Compose Multiplatform UI](compose-desktop-ui-testing.md)。
* 有關在地化測試，請參閱[在不同平台上測試語系](compose-localization-tests.md#testing-locales-on-different-platforms)。
* 有關 Android Studio 中進階測試（包含自動化）的資訊，請參閱 Android Studio 文件中的[測試你的應用程式](https://developer.android.com/studio/test)文章。