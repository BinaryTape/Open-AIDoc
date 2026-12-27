[//]: # (title: 使用 JUnit 测试 Compose Multiplatform UI)

桌面端 Compose Multiplatform 提供了基于 JUnit 和 Jetpack Compose 测试 API 的测试 API。
有关实现的更多详细信息，请参阅 Jetpack Compose 文档中的[测试 Compose 布局](https://developer.android.com/develop/ui/compose/testing)指南。

> 有关在所有受支持平台上可用的 UI 测试功能，请参阅[测试 Compose Multiplatform UI](compose-test.md)一文。
>
{style="tip"}

本页中的说明遵循 [Kotlin Multiplatform 向导](https://kmp.jetbrains.com/)为包含桌面目标的项目生成的项目结构。如果您是要向现有项目添加测试，请将路径和命令中的 `shared` 替换为您正在测试的模块名称。

要设置并运行基于 JUnit 的测试：

1. 为桌面测试创建目录：`shared/src/jvmTest/kotlin`。
   如果您在向导中选择了 **Include tests** 选项，则该目录已存在。
2. 在 `gradle/libs.versions.toml` 文件中，将基于 JUnit 的 UI 测试库添加到 `[libraries]` 部分：

   ```toml
   [libraries]
   compose-uiTestJunit4 = { module = "org.jetbrains.compose.ui:ui-test-junit4", version.ref = "composeMultiplatform" }
   ```

3. 在 `shared/build.gradle.kts` 文件中，将以下依赖项添加到 `jvmTest` 源集：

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

4. 在 `shared/src/jvmTest/kotlin` 目录中，创建 `ExampleTest.kt` 文件并将以下代码复制到其中：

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
            // 声明模拟 UI 以演示 API 调用
            //
            // 替换为您自己的声明以测试项目中的代码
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
    
            // 使用基于 JUnit 的测试 API 的断言与操作测试所声明的 UI
            rule.onNodeWithTag("text").assertTextEquals("Hello")
            rule.onNodeWithTag("button").performClick()
            rule.onNodeWithTag("text").assertTextEquals("Compose")
        }
    }
    ```

5. 要运行测试，请点击 `myTest()` 函数旁装订区域中的运行图标，或在终端中运行以下命令：

   ```shell
   ./gradlew :shared:jvmTest
   ```
   
## 下一步？ {id="what-s-next"}

* 使用[通用测试 API](compose-test.md)编写可在所有平台上运行的 UI 测试。
* 了解如何[创建和运行多平台测试](multiplatform-run-tests.md)。
* 有关在 Kotlin 项目中基于 JUnit 进行测试的总体概述，请参阅[在 JVM 中使用 JUnit 测试代码](https://kotlinlang.org/docs/jvm-test-using-junit.html)教程。