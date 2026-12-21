[//]: # (title: 测试 Compose Multiplatform UI)

Compose Multiplatform 中的 UI 测试使用与 Jetpack Compose 测试 API 相同的查找器、断言、操作以及匹配器。
如果您对它们还不熟悉，请阅读 Jetpack Compose 指南中的[测试 Compose 布局](https://developer.android.com/jetpack/compose/testing)一文。

> 该 API 处于[实验性阶段](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)。
> 后续可能会发生变更。
>
{style="warning"}

## Compose Multiplatform 测试与 Jetpack Compose 的差异 {id="how-compose-multiplatform-testing-is-different-from-jetpack-compose"}

Compose Multiplatform 通用测试 API 不依赖 JUnit 的 `TestRule` 类。
相反，你需要调用来自 `androidx.compose.ui.test.v2` 软件包的 `runComposeUiTest()` 函数，并在 `ComposeUiTest` 接收器上调用测试函数。

不过，基于 JUnit 的 API 仍可用于[桌面端目标](compose-desktop-ui-testing.md)。

> `androidx.compose.ui.test.v2` 软件包包含了用于设置测试环境的新版本函数，例如 `runComposeUiTest()`。
> 来自 `androidx.compose.ui.test` 软件包的旧版本函数已被弃用。
> 
> 对于查找器、断言、操作以及其他测试 API，请使用常规的 `androidx.compose.ui.test` 软件包。
> 
> 要迁移现有测试，请参阅[迁移到 Compose UI 测试 v2](#migrate-to-compose-ui-tests-v2)。
>
{style="note"}

## 使用 Compose Multiplatform 编写并运行测试 {id="write-and-run-tests-with-compose-multiplatform"}

首先，为模块添加测试源集和必要的依赖项。
然后，编写并运行示例测试。

### 创建测试源集 {id="create-the-test-source-set"}

为了提供具体的示例，本页面中的说明遵循由 [Kotlin Multiplatform 向导](https://kmp.jetbrains.com/)针对在所有平台上使用 Compose Multiplatform UI 的项目所生成的项目结构，其中共享代码位于 `shared` 模块中。
如果项目中的某些平台使用原生 UI，向导会将共享的 Compose 代码放在 `sharedUI` 模块中。

在向导中选择 **Include tests** 选项时，它会生成带有示例测试的 `*Test` 源集。
如果你的项目中没有 `*Test` 源集，请创建 `shared/src/commonTest/kotlin` 目录。

### 将测试库添加到依赖项中 {id="add-the-testing-library-to-dependencies"}

> 如果你的模块使用了不同的名称（例如 `sharedUI`），请将路径和命令中的 `shared` 替换为你模块的实际名称。
>
{style="note"}

为模块添加依赖项：

1. 在 `gradle/libs.versions.toml` 文件中，将该库添加到 `[libraries]` 部分：

   ```toml
   [libraries]
   compose-uiTest = { module = "org.jetbrains.compose.ui:ui-test", version.ref = "composeMultiplatform" }
   ```

2. 在 `shared/build.gradle.kts` 文件中，将该库添加到 `commonTest` 源集的依赖项中：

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

要在 Android 模拟器或设备上运行插桩测试，请进行以下更改：

1. 在 `shared/build.gradle.kts` 文件中，检查 `kotlin.android {}` 代码块是否：
   * 将插桩测试源集配置为依赖于通用测试源集，
   * 设置了 Android 测试插桩运行程序。
   
   Kotlin Multiplatform 向导默认会生成此配置：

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

2. 在 `gradle/libs.versions.toml` 文件中，添加声明测试用于显示 UI 的 Activity 的库：

   ```toml
   [versions]
   androidx-compose = "%androidx.compose%"

   [libraries]
   androidx-compose-uiTestManifest = { module = "androidx.compose.ui:ui-test-manifest", version.ref = "androidx-compose" }
   ```

3. 在 `shared/build.gradle.kts` 文件中，为 `androidDeviceTest` 源集添加依赖项。
   Kotlin Multiplatform 向导默认会将 `androidx-testRunner` 库添加到版本目录以及该源集中：

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidDeviceTest").dependencies {
               // 在设备上运行测试
               implementation(libs.androidx.testRunner)
               // 声明测试用于显示 UI 的 Activity
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

修改构建文件后，在主菜单中选择 **Build | Sync Project with Gradle Files**，或点击构建脚本编辑器中的 Gradle 刷新按钮。

现在，你已准备好编写并运行 Compose Multiplatform UI 的通用测试。

### 编写并运行通用 UI 测试 {id="write-and-run-common-ui-tests"}

在 `shared/src/commonTest/kotlin/<package>` 目录下，创建一个名为 `ExampleTest.kt` 的文件，并将以下代码复制到其中：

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
        // 声明一个示例 UI 以演示 API 调用
        //
        // 替换为您自己的声明以测试项目代码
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

        // 使用 Compose Multiplatform 测试 API 的断言和操作测试所声明的 UI
        onNodeWithTag("text").assertTextEquals("Hello")
        onNodeWithTag("button").performClick()
        onNodeWithTag("text").assertTextEquals("Compose")
    }
}
```

运行测试：

<Tabs>
<TabItem title="iOS Simulator">

使用以下任一选项：
* 在 IntelliJ IDEA 中，点击 `myTest()` 函数旁装订区域中的绿色运行图标，选择 **Run | ExampleTest.myTest**，然后在弹出窗口中选择测试的 iOS 目标。
* 在终端中运行以下命令：

   ```shell
   ./gradlew :shared:iosSimulatorArm64Test
   ```

</TabItem>
<TabItem title="Android Emulator">

在终端中运行以下命令：

```shell
./gradlew :shared:connectedAndroidTest
```

装订区域运行图标的 **android (local)** 选项用于启动 Android 本地测试。要使用它，请[设置 Robolectric](#run-common-ui-tests-as-android-local-tests)。

</TabItem>
<TabItem title="Desktop">

使用以下任一选项：
* 在 IntelliJ IDEA 中，点击 `myTest()` 函数旁装订区域中的绿色运行图标，选择 **Run | ExampleTest.myTest**，然后在弹出窗口中选择 JVM 目标。
* 在终端中运行以下命令：

   ```shell
   ./gradlew :shared:jvmTest
   ```

</TabItem>
<TabItem title="Web (headless browser)">

在终端中运行以下任一命令：

* 对于 Wasm 目标：

   ```shell
   ./gradlew :shared:wasmJsTest
   ```

* 对于 JS 目标：

   ```shell
   ./gradlew :shared:jsTest
   ```

</TabItem>
</Tabs>

### 将通用 UI 测试作为 Android 本地测试运行 {id="run-common-ui-tests-as-android-local-tests"}

Android 本地测试运行在 JVM 上，因此它们需要 [Robolectric](https://robolectric.org/) 来提供 Android 框架。

Robolectric 需要 `@RunWith(RobolectricTestRunner::class)` 注解，但该注解在通用代码中不可用。
为了仅在 Android 上应用它，请为测试声明一个具有平台特定实现的基类：

1. 在 `gradle/libs.versions.toml` 文件中添加 Robolectric：

   ```toml
   [versions]
   robolectric = "4.18.1"

   [libraries]
   robolectric = { module = "org.robolectric:robolectric", version.ref = "robolectric" }
   ```

   如果尚未设置插桩测试，还需要[添加相应的依赖项](#add-the-testing-library-to-dependencies)。

2. 在 `shared/build.gradle.kts` 文件中，为 `androidHostTest` 源集添加依赖项：

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidHostTest").dependencies {
               implementation(libs.robolectric)
               // 声明测试用于显示 UI 的 Activity
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

   检查 `kotlin.android {}` 代码块是否包含 `withHostTest { isIncludeAndroidResources = true }`。
   Kotlin Multiplatform 向导默认会生成此配置。

3. 在 `shared/src/commonTest/kotlin/<package>` 目录下，创建一个带有 [expect 声明](multiplatform-expect-actual.md)的 `PlatformUiTest.kt` 文件：

   ```kotlin
   expect abstract class PlatformUiTest()
   ```

   预期类与实际类（Expected and actual classes）处于 [Beta](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 阶段，因此编译器会为每个声明报错警告。
   要抑制这些警告，请在 `shared/build.gradle.kts` 文件中添加 `-Xexpect-actual-classes` 编译器选项：

   ```kotlin
   kotlin {
       compilerOptions {
           freeCompilerArgs.add("-Xexpect-actual-classes")
       }
       // ...
   }
   ```

4. 在 `shared/src/androidHostTest/kotlin/<package>` 目录下，创建一个 `PlatformUiTest.android.kt` 文件，其中包含使用 Robolectric 测试运行程序的 Android 实现：

   ```kotlin
   import org.junit.runner.RunWith
   import org.robolectric.RobolectricTestRunner

   @RunWith(RobolectricTestRunner::class)
   actual abstract class PlatformUiTest actual constructor()
   ```

5. 在每个其他测试源集的 `<package>` 目录下，创建一个带有空实现的文件，例如 `shared/src/iosTest/kotlin/<package>/PlatformUiTest.ios.kt`。
   对于由向导生成的项目，这些源集包括 `iosTest`、`jvmTest` 和 `webTest`。
   如果你[运行插桩测试](#add-the-testing-library-to-dependencies)，也请添加 `androidDeviceTest` 源集：

   ```kotlin
   actual abstract class PlatformUiTest actual constructor()
   ```

6. 更新你的测试类以继承 `PlatformUiTest`：

   ```kotlin
   class ExampleTest : PlatformUiTest() {
       // ...
   }
   ```

7. 使用以下任一选项运行测试：

   * 在 Android Studio 或 IntelliJ IDEA 中，点击 `myTest()` 函数旁装订区域中的绿色运行图标，选择 **Run | ExampleTest.myTest**，然后在弹出窗口中选择 **android (local)**。
   * 在终端中运行以下命令：

      ```shell
      ./gradlew :shared:testAndroidHostTest
      ```

## 迁移到 Compose UI 测试 v2 {id="migrate-to-compose-ui-tests-v2"}

Jetpack Compose 引入了用于设置测试环境的 [测试 API 的 v2 版本](https://developer.android.com/develop/ui/compose/testing/migrate-v2)，例如 `runComposeUiTest()`。
从 1.11.0 开始，Compose Multiplatform 在所有平台上通过 `androidx.compose.ui.test.v2` 软件包支持相同的 v2 API。

v2 函数取代了来自 `androidx.compose.ui.test` 软件包的对应函数（例如现已弃用的 `runComposeUiTest()`、`runSkikoComposeUiTest()` 和 `runDesktopComposeUiTest()`）。
其他测试 API（如查找器、断言和操作）不受影响，仍保留在 `androidx.compose.ui.test` 软件包中。

> v2 函数更改了协程的运行时间。
> 因此，迁移后的测试可能仍然能够通过，但不再能够检查其最初旨在检测的行为。
> 迁移测试后，请确保在其覆盖的行为被破坏时测试仍会失败。
>
> 迁移现有测试时请保持谨慎，或者可以考虑继续保留在已弃用的函数上，仅在编写新测试时使用 v2。
>
{style="warning"}

要迁移测试，请将已弃用函数的导入替换为其 v2 版本，例如：

<compare type="top-bottom">
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.runComposeUiTest"/>
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.v2.runComposeUiTest"/>
</compare>

v2 函数使用 `StandardTestDispatcher` 而不是 `UnconfinedTestDispatcher` 作为默认的测试调度器。
启动的协程会被排入队列并按顺序运行，而不是立即执行。
这使得测试行为更贴近生产代码，并能暴露出立即执行可能隐藏的时序问题。

标准的同步 API（例如 `waitForIdle()`）会运行排队的协程，因此大多数测试无需进行其他修改即可正常工作。
如果测试在启动协程后立即检查协程的结果，请在断言之前先运行排队的任务，例如通过调用 `waitForIdle()` 或 `mainClock.advanceTimeBy()`：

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

        // 将协程排入队列，但暂不运行
        scope.launch { saved = true }

        // 运行排队的协程。
        // 若没有此调用，断言将会失败
        waitForIdle()
        assertTrue(saved)
    }
}
```

要在自定义协程上下文中运行组合（composition），请将带有 `effectContext` 参数的 `ComposeUiTestConfig` 对象传递给 `runComposeUiTest()` 函数：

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
            // 受测的 UI
        }
    }
}
```

有关常见失败示例以及如何解决它们的更多信息，请参阅 [Jetpack Compose 测试迁移指南](https://developer.android.com/develop/ui/compose/testing/migrate-v2)。

## 后续步骤 {id="what-s-next"}

* 有关 Kotlin Multiplatform 项目中测试的总体概述，请参阅[了解基本项目结构](multiplatform-discover-project.md#integration-with-tests)以及[测试多平台应用](multiplatform-run-tests.md)教程。
* 有关针对桌面端目标设置和运行基于 JUnit 测试的详细信息，请参阅[使用 JUnit 测试 Compose Multiplatform UI](compose-desktop-ui-testing.md)。
* 有关本地化测试，请参阅[在不同平台上测试区域设置](compose-localization-tests.md#testing-locales-on-different-platforms)。
* 有关 Android Studio 中高级测试（包括自动化）的信息，请参阅 Android Studio 文档中的[测试应用](https://developer.android.com/studio/test)一文。