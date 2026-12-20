[//]: # (title: 測試 Compose Multiplatform UI)

Compose Multiplatform 中的 UI 測試使用與 Jetpack Compose 測試 API 相同的尋找器 (finders)、斷言 (assertions)、操作 (actions) 和比對器 (matchers)。
如果你對它們還不熟悉，請閱讀 Jetpack Compose 指南中的[測試您的 Compose 版面配置](https://developer.android.com/jetpack/compose/testing)文章。

> 此 API 處於[實驗性 (Experimental)](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels) 階段。
> 未來可能會有所變更。
>
{style="warning"}

## Compose Multiplatform 測試與 Jetpack Compose 有何不同 {id="how-compose-multiplatform-testing-is-different-from-jetpack-compose"}

Compose Multiplatform 通用測試 API 不依賴 JUnit 的 `TestRule` 類別。
取而代之的是，你從 `androidx.compose.ui.test.v2` 套件呼叫 `runComposeUiTest()` 函式，並在 `ComposeUiTest` 接收者上呼叫測試函式。

不過，以 JUnit 為基礎的 API 仍適用於[桌面目標](compose-desktop-ui-testing.md)。

> `androidx.compose.ui.test.v2` 套件包含用於設定測試環境的函式新版本，例如 `runComposeUiTest()`。
> 其來自 `androidx.compose.ui.test` 套件的舊版本已遭棄用。
> 
> 對於尋找器、斷言、操作和其他測試 API，請使用一般的 `androidx.compose.ui.test` 套件。
> 
> 若要遷移現有測試，請參閱[遷移至 Compose UI 測試 v2](#migrate-to-compose-ui-tests-v2)。
>
{style="note"}

## 使用 Compose Multiplatform 編寫並執行測試 {id="write-and-run-tests-with-compose-multiplatform"}

首先，將測試用的原始碼集與必要的相依性新增至模組中。
接著，編寫並執行範例測試。

### 建立測試原始碼集 {id="create-the-test-source-set"}

為了提供具體的範例，本頁面的說明遵循 [Kotlin Multiplatform 精靈](https://kmp.jetbrains.com/)為所有平台均使用 Compose Multiplatform UI 的專案所產生的專案結構，其中共享程式碼位於 `shared` 模組中。
如果你的專案中有某些平台使用原生 UI，精靈會將共享的 Compose 程式碼放在 `sharedUI` 模組中。

當你在精靈中選取 **Include tests** 選項時，它會產生包含範例測試的 `*Test` 原始碼集。
如果你沒有 `*Test` 原始碼集，請建立 `shared/src/commonTest/kotlin` 目錄。

### 將測試程式庫新增至相依性 {id="add-the-testing-library-to-dependencies"}

> 如果你的模組具有不同的名稱（例如 `sharedUI`），請將路徑與指令中的 `shared` 替換為你的模組名稱。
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

若要在 Android 模擬器或裝置上執行檢測測試 (instrumented tests)，請進行以下變更：

1. 在 `shared/build.gradle.kts` 檔案中，檢查 `kotlin.android {}` 區塊是否：
   * 將檢測測試原始碼集設定為相依於通用測試原始碼集，
   * 設定 Android 測試檢測執行器 (instrumentation runner)。
   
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

2. 在 `gradle/libs.versions.toml` 檔案中，新增宣告測試用來顯示 UI 之 activity 的程式庫：

   ```toml
   [versions]
   androidx-compose = "%androidx.compose%"

   [libraries]
   androidx-compose-uiTestManifest = { module = "androidx.compose.ui:ui-test-manifest", version.ref = "androidx-compose" }
   ```

3. 在 `shared/build.gradle.kts` 檔案中，為 `androidDeviceTest` 原始碼集新增相依性。
   Kotlin Multiplatform 精靈預設會將 `androidx-testRunner` 程式庫新增至版本目錄 (version catalog) 以及該原始碼集中：

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidDeviceTest").dependencies {
               // Runs the tests on the device
               implementation(libs.androidx.testRunner)
               // Declares the activity that the tests use to display the UI
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

變更建置檔案後，在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊建置指令碼編輯器中的 Gradle 重新整理按鈕。

現在，你已準備好編寫並執行 Compose Multiplatform UI 的通用測試。

### 編寫並執行通用 UI 測試 {id="write-and-run-common-ui-tests"}

在 `shared/src/commonTest/kotlin/<package>` 目錄中，建立一個名為 `ExampleTest.kt` 的檔案，並將以下程式碼複製到其中：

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
        // 替換為你自己的宣告以測試專案程式碼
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

        // 使用 Compose Multiplatform 測試 API 的斷言與操作來測試宣告的 UI
        onNodeWithTag("text").assertTextEquals("Hello")
        onNodeWithTag("button").performClick()
        onNodeWithTag("text").assertTextEquals("Compose")
    }
}
```

若要執行測試：

<Tabs>
<TabItem title="iOS Simulator">

請使用以下選項之一：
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

邊欄執行圖示的 **android (local)** 選項會啟動 Android 本機測試。若要使用它，請[設定 Robolectric](#run-common-ui-tests-as-android-local-tests)。

</TabItem>
<TabItem title="Desktop">

請使用以下選項之一：
* 在 IntelliJ IDEA 中，點擊 `myTest()` 函式旁邊欄中的綠色執行圖示，選擇 **Run | ExampleTest.myTest**，然後在快顯視窗中選取 JVM 目標。
* 在終端中執行以下指令：

   ```shell
   ./gradlew :shared:jvmTest
   ```

</TabItem>
<TabItem title="Web (headless browser)">

在終端中執行以下指令之一：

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

### 將通用 UI 測試作為 Android 本機測試執行 {id="run-common-ui-tests-as-android-local-tests"}

Android 本機測試在 JVM 上執行，因此它們需要 [Robolectric](https://robolectric.org/) 來提供 Android 架構。

Robolectric 需要 `@RunWith(RobolectricTestRunner::class)` 註解，該註解在通用程式碼中無法使用。
若要僅在 Android 上套用它，請為你的測試宣告一個帶有平台特定實作的基底類別：

1. 在 `gradle/libs.versions.toml` 檔案中，新增 Robolectric：

   ```toml
   [versions]
   robolectric = "4.18.1"

   [libraries]
   robolectric = { module = "org.robolectric:robolectric", version.ref = "robolectric" }
   ```

   如果你尚未設定檢測測試，也請[新增對應的相依性](#add-the-testing-library-to-dependencies)。

2. 在 `shared/build.gradle.kts` 檔案中，為 `androidHostTest` 原始碼集新增相依性：

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidHostTest").dependencies {
               implementation(libs.robolectric)
               // Declares the activity that the tests use to display the UI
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

   Expected 和 actual 類別處於 [Beta](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 階段，因此編譯器會針對每個宣告回報警告。
   若要隱藏這些警告，請將 `-Xexpect-actual-classes` 編譯器選項新增至 `shared/build.gradle.kts` 檔案：

   ```kotlin
   kotlin {
       compilerOptions {
           freeCompilerArgs.add("-Xexpect-actual-classes")
       }
       // ...
   }
   ```

4. 在 `shared/src/androidHostTest/kotlin/<package>` 目錄中，建立帶有使用 Robolectric 測試執行器之 Android 實作的 `PlatformUiTest.android.kt` 檔案：

   ```kotlin
   import org.junit.runner.RunWith
   import org.robolectric.RobolectricTestRunner

   @RunWith(RobolectricTestRunner::class)
   actual abstract class PlatformUiTest actual constructor()
   ```

5. 在每個其他測試原始碼集的 `<package>` 目錄中，建立一個帶有空實作的檔案，例如 `shared/src/iosTest/kotlin/<package>/PlatformUiTest.ios.kt`。
   對於精靈產生的專案，這些是 `iosTest`、`jvmTest` 和 `webTest` 原始碼集。
   如果你[執行檢測測試](#add-the-testing-library-to-dependencies)，也請新增 `androidDeviceTest` 原始碼集：

   ```kotlin
   actual abstract class PlatformUiTest actual constructor()
   ```

6. 更新你的測試類別以繼承 `PlatformUiTest`：

   ```kotlin
   class ExampleTest : PlatformUiTest() {
       // ...
   }
   ```

7. 使用以下選項之一執行測試：

   * 在 Android Studio 或 IntelliJ IDEA 中，點擊 `myTest()` 函式旁邊欄中的綠色執行圖示，選擇 **Run | ExampleTest.myTest**，然後在快顯視窗中選取 **android (local)**。
   * 在終端中執行以下指令：

      ```shell
      ./gradlew :shared:testAndroidHostTest
      ```

## 遷移至 Compose UI 測試 v2 {id="migrate-to-compose-ui-tests-v2"}

Jetpack Compose 引入了用於設定測試環境的 [v2 版本測試 API](https://developer.android.com/develop/ui/compose/testing/migrate-v2)，例如 `runComposeUiTest()`。
從 1.11.0 開始，Compose Multiplatform 在 `androidx.compose.ui.test.v2` 套件中於所有平台上支援相同的 v2 API。

v2 函式取代了來自 `androidx.compose.ui.test` 套件中對應的函式（例如現已遭棄用的 `runComposeUiTest()`、`runSkikoComposeUiTest()` 和 `runDesktopComposeUiTest()`）。
其他測試 API（如尋找器、斷言和操作）不受影響，仍保留在 `androidx.compose.ui.test` 套件中。

> v2 函式改變了協同程式執行的時機。
> 因此，遷移後的測試可能仍會通過，但不再能檢查其最初編寫所針對的行為。
> 如果你遷移了測試，請確保在其涵蓋的行為損壞時，測試仍會失敗。
>
> 請謹慎遷移現有測試，或者考慮將它們保留在已棄用的函式上，並僅將 v2 用於新測試。
>
{style="warning"}

若要遷移你的測試，請將已棄用函式的匯入替換為其 v2 版本，例如：

<compare type="top-bottom">
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.runComposeUiTest"/>
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.v2.runComposeUiTest"/>
</compare>

v2 函式使用 `StandardTestDispatcher` 作為預設測試調度器，而非 `UnconfinedTestDispatcher`。
啟動的協同程式會排入佇列並依序執行，而不是立即執行。
這使測試的行為更接近正式環境程式碼，並揭示立即執行可能會隱藏的時序問題。

標準同步 API（例如 `waitForIdle()`）會執行排入佇列的協同程式，因此大多數測試不需要其他變更即可正常運作。
如果測試在啟動協同程式後立即檢查其結果，請在斷言之前執行排入佇列的任務，例如透過呼叫 `waitForIdle()` 或 `mainClock.advanceTimeBy()`：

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

        // 將協同程式排入佇列，但不執行它
        scope.launch { saved = true }

        // 執行排入佇列的協同程式。
        // 若沒有此呼叫，斷言將會失敗
        waitForIdle()
        assertTrue(saved)
    }
}
```

若要在自訂協同程式上下文 (coroutine context) 中執行組合 (composition)，請將帶有 `effectContext` 參數的 `ComposeUiTestConfig` 物件傳遞給 `runComposeUiTest()` 函式：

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
            // 你正在測試的 UI
        }
    }
}
```

關於常見失敗的更多範例以及如何修正它們，請參閱 [Jetpack Compose 測試遷移指南](https://developer.android.com/develop/ui/compose/testing/migrate-v2)。

## 後續步驟 {id="what-s-next"}

* 如需 Kotlin Multiplatform 專案中測試的整體概觀，請參閱[了解基本專案結構](multiplatform-discover-project.md#integration-with-tests)以及[測試你的多平台應用程式](multiplatform-run-tests.md)教學。
* 有關為桌面目標設定並執行基於 JUnit 的測試之詳細資訊，請參閱[使用 JUnit 測試 Compose Multiplatform UI](compose-desktop-ui-testing.md)。
* 關於在地化測試，請參閱[在不同平台上測試語言區域](compose-localization-tests.md#testing-locales-on-different-platforms)。
* 有關 Android Studio 中進階測試（包括自動化）的資訊，請參閱 Android Studio 文件中的[測試您的應用程式](https://developer.android.com/studio/test)文章。