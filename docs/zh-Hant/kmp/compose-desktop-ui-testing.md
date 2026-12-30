[//]: # (title: 使用 JUnit 測試 Compose Multiplatform UI)

Compose Multiplatform 桌面版提供了以 JUnit 和 Jetpack Compose 測試 API 為基礎的測試 API。
有關實作的詳細資訊，請參閱 Jetpack Compose 文件中的[測試 Compose 版面配置](https://developer.android.com/develop/ui/compose/testing)指南。

> 有關所有受支援平台上可用的 UI 測試功能，請參閱[測試 Compose Multiplatform UI](compose-test.md)一文。
>
{style="tip"}

本頁的說明遵循由 [Kotlin Multiplatform 精靈](https://kmp.jetbrains.com/)為包含桌面目標的專案所產生的專案結構。如果您要將測試新增至現有專案，請將路徑和指令中的 `shared` 替換為您正在測試的模組名稱。

若要設定並執行以 JUnit 為基礎的測試：

1. 建立桌面測試目錄：`shared/src/jvmTest/kotlin`。
   如果您在精靈中選取了 **Include tests** 選項，該目錄便已存在。
2. 在 `gradle/libs.versions.toml` 檔案中，將以 JUnit 為基礎的 UI 測試程式庫新增至 `[libraries]` 區段：

   ```toml
   [libraries]
   compose-uiTestJunit4 = { module = "org.jetbrains.compose.ui:ui-test-junit4", version.ref = "composeMultiplatform" }
   ```

3. 在 `shared/build.gradle.kts` 檔案中，將以下相依性新增至 `jvmTest` 原始碼集：

   ```kotlin
   kotlin { 
       //...
       sourceSets { 
           //...
           jvmTest.dependencies {
               implementation(libs.compose.uiTestJunit4)
           }
       }
   }
   ```

4. 在 `shared/src/jvmTest/kotlin` 目錄中，建立一個 `ExampleTest.kt` 檔案並將以下程式碼複製到其中：

    ```kotlin
    import androidx.compose.material3.Button
    import androidx.compose.material3.Text
    import androidx.compose.runtime.*
    import androidx.compose.ui.Modifier
    import androidx.compose.ui.test.*
    import androidx.compose.ui.platform.testTag
    import androidx.compose.ui.test.junit4.v2.createComposeRule
    import org.junit.Rule
    import org.junit.Test
    
    class ExampleTest {
        @get:Rule
        val rule = createComposeRule()
    
        @Test
        fun myTest(){
            // 宣告模擬 UI 以示範 API 呼叫
            //
            // 替換為您自己的宣告以測試專案中的程式碼
            rule.setContent {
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
    
            // 使用以 JUnit 為基礎的測試 API 之斷言與操作來測試宣告的 UI
            rule.onNodeWithTag("text").assertTextEquals("Hello")
            rule.onNodeWithTag("button").performClick()
            rule.onNodeWithTag("text").assertTextEquals("Compose")
        }
    }
    ```

5. 若要執行測試，請點擊 `myTest()` 函式旁邊欄中的執行圖示，或在終端中執行以下指令：

   ```shell
   ./gradlew :shared:jvmTest
   ```
   
## 後續步驟 {id="what-s-next"}

* 使用[通用測試 API](compose-test.md) 編寫可在所有平台上執行的 UI 測試。
* 了解如何[建立與執行多平台測試](multiplatform-run-tests.md)。
* 有關在 Kotlin 專案中進行以 JUnit 為基礎之測試的整體概述，請參閱[在 JVM 中使用 JUnit 測試程式碼](https://kotlinlang.org/docs/jvm-test-using-junit.html)教學。