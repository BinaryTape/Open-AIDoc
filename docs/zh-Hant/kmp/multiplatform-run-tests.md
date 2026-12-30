[//]: # (title: 測試您的多平台應用程式 – 教學)

<secondary-label ref="IntelliJ IDEA"/>
<secondary-label ref="Android Studio"/>

<tldr>
<p>本教學使用 IntelliJ IDEA，但您也可以在 Android Studio 中進行操作——兩款 IDE 具有相同的核心功能以及對 Kotlin Multiplatform 的支援。</p>
</tldr>

在本教學中，您將學習如何在 Kotlin Multiplatform 專案中建立、設定與執行測試。

多平台專案的測試分為兩類：

* **通用程式碼的測試。** 您只需使用 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 程式庫編寫一次，它們即可透過平台專屬的測試執行器在每個目標上執行。
* **平台特定程式碼的測試。** 它們用於測試平台專屬邏輯，並可使用該平台測試架構的 API，例如 Android 上的 JUnit。

在此頁面中，您將先在一個簡易專案中設定、建立並執行通用程式碼的單元測試。
接著，您將新增適用於 Android 和 iOS 的平台特定程式碼與測試。

> 本教學假設您已熟悉：
>
> * Kotlin Multiplatform 專案的配置結構。如果您還不熟悉，請先完成[讓您的 Android 應用程式在 iOS 上運作](multiplatform-upgrade-app.md)教學。
> * 單元測試架構的基本概念，例如 [JUnit](https://junit.org/)。
>
{style="tip"}

## 測試簡易的多平台專案 {id="test-a-simple-multiplatform-project"}

### 建立專案 {id="create-a-project"}

1. 在[快速入門](quickstart.md)中，完成[設定您的 Kotlin Multiplatform 開發環境](quickstart.md#set-up-the-environment)的指引。
2. 在 IntelliJ IDEA 中，選取 **File** | **New** | **Project**。
3. 在左側面板中，選取 **Kotlin Multiplatform**。
4. 在 **New Project** 視窗中填寫以下欄位：

    * **Name**：KMP testing
    * **Project ID**：kmp.project.testing

5. 選取 **Android** 目標。
   如果您是在 macOS 上進行開發，請同時選取 **iOS** 並選取 **Share UI** 選項。
6. 取消勾選 **Include tests** 並點擊 **Create**。

   ![建立簡易多平台專案](create-test-multiplatform-project.png){width=800}

精靈會將共用程式碼（包含 Compose Multiplatform UI）放置在 `shared` 模組中。
在本教學中，您新增的所有程式碼與測試都將放在此模組中。

### 編寫程式碼 {id="write-code"}

1. 在 `shared/src/commonMain/kotlin` 目錄中，建立一個新的 `common.example.search` 套件。
2. 在此套件中，建立一個包含以下函式的 `Grep.kt` 檔案：

    ```kotlin
    fun grep(lines: List<String>, pattern: String, action: (String) -> Unit) {
        val regex = pattern.toRegex()
        lines.filter(regex::containsMatchIn)
            .forEach(action)
    }
    ```

此函式類似於 [UNIX `grep` 指令](https://en.wikipedia.org/wiki/Grep)。
它接收數行文字、一個作為正規表示式的模式，以及一個針對符合該模式的每一行所呼叫的函式。

### 新增測試 {id="add-tests"}

若要測試通用程式碼，您需要包含 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 程式庫相依性的 `commonTest` 原始碼集。

1. 在 `shared/build.gradle.kts` 檔案中，確認 `commonTest` 原始碼集具有 `kotlin.test` 相依性：

    ```kotlin
    kotlin {
        //...
        sourceSets {
            //...
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
        }
    }
    ```

   即使您取消勾選 **Include tests** 選項，精靈也會新增此相依性。

2. 建立 `commonTest` 原始碼集的目錄：

    1. 右鍵點擊 `shared/src` 目錄並選取 **New | Directory**。IDE 會顯示選項清單。
    2. 開始輸入 `commonTest/kotlin` 路徑以縮小選擇範圍，然後從清單中選取它：

       ![建立通用測試目錄](create-common-test-dir.png){width=350}

3. 在 `commonTest/kotlin` 目錄中，建立一個新的 `common.example.search` 套件。
4. 在此套件中，建立一個包含以下單元測試的 `GrepTest.kt` 檔案：

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertContains
    import kotlin.test.assertEquals
    
    class GrepTest {
        companion object {
            val sampleData = listOf(
                "123 abc",
                "abc 123",
                "123 ABC",
                "ABC 123"
            )
        }
    
        @Test
        fun shouldFindMatches() {
            val results = mutableListOf<String>()
            grep(sampleData, "[a-z]+") {
                results.add(it)
            }
    
            assertEquals(2, results.size)
            for (result in results) {
                assertContains(result, "abc")
            }
        }
    }
    ```

    匯入的註解與斷言既不專屬於特定平台，也不專屬於特定架構。
    當您執行測試時，平台專屬架構會提供相容的測試執行器。

#### 探索 `kotlin.test` API {initial-collapse-state="collapsed" collapsible="true" id="explore-the-kotlin-test-api"}

[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 程式庫為您的測試提供了與平台無關的註解與斷言。
諸如 `Test` 等註解會對應到所選架構的註解或與其最接近的對等項目。

斷言是透過 [`Asserter` 介面](https://kotlinlang.org/api/latest/kotlin.test/kotlin.test/-asserter/) 的實作來執行的。
此介面定義了測試中常執行的檢查。
該 API 具有預設實作，但通常會使用特定架構的實作。

例如，JVM 上支援 JUnit 4、JUnit 5 和 TestNG 架構。
在 Android 本機測試中，呼叫 `assertEquals()` 會導致呼叫 `asserter.assertEquals()`，其中的 `asserter` 物件是 `JUnit4Asserter` 的執行個體。
在 iOS 測試中，則會透過 Kotlin/Native 測試執行器使用 `Asserter` 型別的預設實作。

### 執行測試 {id="run-tests"}

若要在 IDE 中執行測試，請使用下列其中一種方式：

* 點擊 `shouldFindMatches()` 函式或 `GrepTest` 類別旁邊邊欄中的 **Run** 圖示。
* 右鍵點擊 `GrepTest.kt` 檔案並選取 **Run**。
* 將插入號放置在測試中，然後按下 <shortcut>⌃ ⇧ F10</shortcut>/<shortcut>Ctrl+Shift+F10</shortcut>。

IDE 會要求您選取要用來執行測試的目標：

![執行測試任務](run-test-tasks.png){width=300}

* 對於 **android (local)**，該測試會作為 Android 本機測試，使用 JUnit 4 執行器在您電腦的 JVM 上執行。
* 對於 **iosSimulatorArm64**，Kotlin 編譯器會偵測測試註解並建立一個*測試二進位檔*。
  Kotlin/Native 測試執行器會在 iOS 模擬器上執行此二進位檔。

以下是成功執行測試的輸出範例：

![測試輸出](run-test-results.png){width=700}

您也可以使用 Gradle 執行單一目標的測試：

```shell
# Android 本機測試
./gradlew :shared:testAndroidHostTest
# iOS 模擬器測試
./gradlew :shared:iosSimulatorArm64Test
```

若要僅執行部分測試，請在加上 `--tests` 選項時指定測試類別或模式，
例如 `--tests "common.example.search.GrepTest"`。

## 新增平台特定程式碼與測試 {id="add-platform-specific-code-and-tests"}

### 編寫通用程式碼的測試 {id="write-tests-for-common-code"}

在本節中，您將建立並測試一個 `CurrentRuntime` 類別，該類別保存程式碼執行所在平台的詳細資訊。
例如，在於 JVM 上執行的 Android 本機測試中，它會將名稱儲存為 `OpenJDK`，版本儲存為 `21.0`。

1. 在 `shared/src/commonMain/kotlin` 目錄中，建立一個新的 `org.kmp.testing` 套件。
2. 在此套件中，建立一個包含以下實作的 `CurrentRuntime.kt` 檔案：

    ```kotlin
    class CurrentRuntime(val name: String, rawVersion: String?) {
        companion object {
            val versionRegex = Regex("^[0-9]+(\\.[0-9]+)?")
        }
    
        val version = parseVersion(rawVersion)
    
        override fun toString() = "$name version $version"
        
        // `CurrentRuntime` 僅保留版本字串開頭的數字。
        // 如果沒有數字，則版本為 `unknown`。
        private fun parseVersion(rawVersion: String?): String {
            val result = rawVersion?.let { versionRegex.find(it) }
            return result?.value ?: "unknown"
        }
    }
    ```

3. 在 `shared/src/commonTest/kotlin` 目錄中，建立一個新的 `org.kmp.testing` 套件。
4. 在此套件中，建立一個包含以下平台無關與架構無關測試的 `CurrentRuntimeTest.kt` 檔案：

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertEquals

    class CurrentRuntimeTest {
        @Test
        fun shouldDisplayDetails() {
            val runtime = CurrentRuntime("MyRuntime", "1.1")
            assertEquals("MyRuntime version 1.1", runtime.toString())
        }
    
        @Test
        fun shouldHandleNullVersion() {
            val runtime = CurrentRuntime("MyRuntime", null)
            assertEquals("MyRuntime version unknown", runtime.toString())
        }
    
        @Test
        fun shouldParseNumberFromVersionString() {
            val runtime = CurrentRuntime("MyRuntime", "1.2 Alpha Experimental")
            assertEquals("MyRuntime version 1.2", runtime.toString())
        }
    
        @Test
        fun shouldHandleMissingVersion() {
            val runtime = CurrentRuntime("MyRuntime", "Alpha Experimental")
            assertEquals("MyRuntime version unknown", runtime.toString())
        }
    }
    ```

若要執行這些測試，請使用[前文所述的任一方式](#run-tests)。

### 新增平台特定測試 {id="add-platform-specific-tests"}

> 本教學為了簡明起見使用了 [expect 與 actual 宣告](multiplatform-connect-to-apis.md)。
> 在更複雜的程式碼中，建議改用介面與工廠函式。
>
{style="note"}

若要在每個平台上建立 `CurrentRuntime` 的執行個體，請將下列宣告新增至共用的 `CurrentRuntime.kt` 檔案中：

```kotlin
expect fun determineCurrentRuntime(): CurrentRuntime
```

每個目標都需要此函式的 `actual` 實作。
否則，建置將會失敗。
在接下來的步驟中，您將為 Android 與 iOS 新增實作及其測試。

#### 適用於 Android {id="for-android"}

1. 在 `shared/build.gradle.kts` 檔案中，確認 `kotlin.android {}` 區塊已透過 `withHostTest {}` 啟用本機測試：

   ```kotlin
   kotlin {
       android {
           //...
           withHostTest {
               isIncludeAndroidResources = true
           }
       }
   }
   ```

   Kotlin Multiplatform 精靈預設會新增此設定。
    
2. 在 `shared/src/androidMain/kotlin` 目錄中，建立一個新的 `org.kmp.testing` 套件。
3. 在此套件中，建立一個包含 `determineCurrentRuntime()` 函式 actual 實作的 `AndroidRuntime.kt` 檔案：

    ```kotlin
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = System.getProperty("java.vm.name") ?: "Android"
    
        val version = System.getProperty("java.version")
    
        return CurrentRuntime(name, version)
    }
    ```

4. 建立 `androidHostTest` 原始碼集的目錄：
 
   1. 右鍵點擊 `shared/src` 目錄並選取 **New | Directory**。IDE 會顯示選項清單。
   2. 開始輸入 `androidHostTest/kotlin` 路徑以縮小選擇範圍，然後從清單中選取它：

      ![建立 Android 測試目錄](create-android-test-dir.png){width=350}

5. 在 `androidHostTest/kotlin` 目錄中，建立一個新的 `org.kmp.testing` 套件。
6. 在此套件中，建立一個包含以下 Android 測試的 `AndroidRuntimeTest.kt` 檔案：

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertContains
    import kotlin.test.assertEquals
    
    class AndroidRuntimeTest {
        @Test
        fun shouldDetectAndroid() {
            val runtime = determineCurrentRuntime()
            assertContains(runtime.name, "OpenJDK")
            assertEquals("21.0", runtime.version)
        }
    }
    ```

   該測試預期使用執行 Gradle 的 JVM。精靈已在 `gradle/gradle-daemon-jvm.properties` 檔案中將 Gradle 設定為 JDK 21。
   如果您使用其他 JDK，測試將會失敗。請將預期值取代為您 JVM 的名稱與版本，
   或先執行測試以查看失敗測試的回報方式。

`androidHostTest` 原始碼集中的 Android 測試屬於*本機測試*，這表示它們是在您電腦的 JVM 上執行，而非在 Android 裝置上執行。
這就是為什麼測試偵測到的是 OpenJDK 而不是 Android。
在裝置或模擬器上執行的測試稱為*檢測測試 (instrumented tests)*，並使用 `androidDeviceTest` 原始碼集。
若要了解如何進行設定，請參閱[測試 Compose Multiplatform UI](compose-test.md#add-the-testing-library-to-dependencies) 中的範例以及 [Android 文件](https://developer.android.com/studio/test/test-in-android-studio)。

#### 適用於 iOS {id="for-ios"}

> 若要執行 iOS 測試，您需要一台安裝了 Xcode 的 macOS 裝置。
>
{style="note"}

1. 在 `shared/src/iosMain/kotlin` 目錄中，建立一個新的 `org.kmp.testing` 套件。
2. 在此套件中，建立一個包含 `determineCurrentRuntime()` 函式 actual 實作的 `IOSRuntime.kt` 檔案：

    ```kotlin
    import kotlin.experimental.ExperimentalNativeApi
    import kotlin.native.Platform
    
    @OptIn(ExperimentalNativeApi::class)
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = Platform.osFamily.name.lowercase()
        return CurrentRuntime(name, null)
    }
    ```

3. 建立 `iosTest` 原始碼集的目錄：
   
   1. 右鍵點擊 `shared/src` 目錄並選取 **New | Directory**。IDE 會顯示選項清單。
   2. 開始輸入 `iosTest/kotlin` 路徑以縮小選擇範圍，然後從清單中選取它。

4. 在 `iosTest/kotlin` 目錄中，建立一個新的 `org.kmp.testing` 套件。
5. 在此套件中，建立一個包含以下 iOS 測試的 `IOSRuntimeTest.kt` 檔案：

    ```kotlin 
    import kotlin.test.Test
    import kotlin.test.assertEquals
    
    class IOSRuntimeTest {
        @Test
        fun shouldDetectOS() {
            val runtime = determineCurrentRuntime()
            assertEquals("ios", runtime.name)
            assertEquals("unknown", runtime.version)
        }
    }
    ```

### 執行多個測試並分析報告 {id="run-multiple-tests-and-analyze-reports"}

您的專案現在包含了通用、Android 與 iOS 程式碼及其測試。
`shared` 模組的結構如下所示：

![完整專案結構](code-and-test-structure.png){width=300}

若要使用對應的測試執行器執行專案中的每個測試，請執行 `allTests` Gradle 任務：在 IDE 中，
於 Gradle 工具視窗中按兩下 **KMPtesting | Tasks | verification | allTests**。

![Gradle 測試任務](gradle-alltests.png){width=700}

您也可以在終端中執行 `allTests` 任務：

```shell
./gradlew allTests
```

Gradle 會在 `shared/build/reports/tests` 目錄中產生 HTML 測試報告：

![多平台測試的 HTML 報告](shared-tests-folder-reports.png){width=300}

* `allTests/index.html` 結合了 Android 本機測試與 iOS 模擬器測試的結果。
* `testAndroidHostTest` 與 `iosSimulatorArm64Test` 包含各個目標的報告。

通用測試會在每個目標上執行，因此合併報告會在各個目標的分頁中列出它們：

![多平台測試的 HTML 報告](multiplatform-test-report.png){width=700}

## 多平台專案測試建議 {id="recommendations-for-testing-multiplatform-projects"}

在多平台專案中進行測試時，請遵循以下建議：

* 在通用測試中，僅使用多平台程式庫（例如 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/)）。
  將它們的相依性新增至 `commonTest` 原始碼集中。
* 僅透過斷言函式間接使用 `kotlin.test` API 中的 `Asserter` 型別。
  `Asserter` 執行個體雖然可見，但並非設計用於在測試中直接呼叫。
* 請遵守測試程式庫 API 的範疇。
  編譯器與 IDE 會防止您在通用測試中使用特定架構的功能。
* 執行通用測試的架構取決於目標。
  請在您支援的每個目標上執行通用測試，以檢查您的環境是否設定正確。
* 在平台特定測試中，您可以使用平台架構的功能，例如註解與擴充功能。
* 您可以從 IDE 以及透過 Gradle 任務執行測試。Gradle 會自動產生 HTML 測試報告。

## 下一步？ {id="what-s-next"}

* 使用 [Compose Multiplatform UI 測試 API](compose-test.md) 測試共用 UI。
  `commonTest` 中的 UI 測試也可以作為 Android 本機測試執行，這需要 [Robolectric](compose-test.md#run-common-ui-tests-as-android-local-tests)。
  若要使用 JUnit 規則在桌面端測試 UI，請參閱[使用 JUnit 測試 Compose Multiplatform UI](compose-desktop-ui-testing.md)。
* 了解如何為專案[測試在地化](compose-localization-tests.md)。
* 在[了解 Multiplatform 專案結構](multiplatform-discover-project.md#integration-with-tests)中探索多平台專案的配置結構。
* 嘗試其他多平台測試架構：
  * [TestBalloon](https://infix-de.github.io/testBalloon/latest/) 支援所有 Kotlin Multiplatform 目標、[Kotlin Power Assert](https://kotlinlang.org/docs/power-assert.html) 以及其他斷言程式庫。
  * [Kotest](https://kotest.io/) 讓您能夠以不同風格編寫測試，並支援[資料驅動](https://kotest.io/docs/framework/datatesting/data-driven-testing.html)與[基於屬性](https://kotest.io/docs/proptest/property-based-testing.html)的測試。