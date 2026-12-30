[//]: # (title: 测试 Compose Multiplatform UI)

Compose Multiplatform 中的 UI 测试使用与 Jetpack Compose 测试 API 相同的查找器（finder）、断言、操作（action）与匹配器（matcher）。
如果你对它们还不熟悉，请阅读 Jetpack Compose 指南中的[测试 Compose 布局](https://developer.android.com/jetpack/compose/testing)一文。

UI 测试属于通用测试：它们使用 `commonTest` 源集以及 `kotlin.test` 注解。
要了解如何在多平台项目中编写和运行通用测试及平台特定测试，请参阅[测试多平台应用](multiplatform-run-tests.md)教程。

> 该 API 为[实验性功能](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)。
> 未来可能会发生变化。
>
{style="warning"}

## Compose Multiplatform 测试与 Jetpack Compose 的差异 {id="how-compose-multiplatform-testing-is-different-from-jetpack-compose"}

Compose Multiplatform 通用测试 API 不依赖 JUnit 的 `TestRule` 类。
相反，你需要调用来自 `androidx.compose.ui.test.v2` 软件包的 `runComposeUiTest()` 函数，并在 `ComposeUiTest` 接收器上调用测试函数。

不过，基于 JUnit 的 API 适用于[桌面目标平台](compose-desktop-ui-testing.md)。

> `androidx.compose.ui.test.v2` 软件包包含用于设置测试环境的函数新版本，例如 `runComposeUiTest()`。
> 其来自 `androidx.compose.ui.test` 软件包的旧版本已被弃用。
> 
> 对于查找器、断言、操作以及其他测试 API，请使用常规的 `androidx.compose.ui.test` 软件包。
> 
> 要迁移现有测试，请参阅[迁移至 Compose UI 测试 v2](#migrate-to-compose-ui-tests-v2)。
>
{style="note"}

## 使用 Compose Multiplatform 编写和运行测试 {id="write-and-run-tests-with-compose-multiplatform"}

首先，向模块添加用于测试的源集以及必要的依赖项。
然后，编写并运行示例测试。

### 创建测试源集 {id="create-the-test-source-set"}

为了提供具体示例，本页中的说明遵循 [Kotlin Multiplatform 向导](https://kmp.jetbrains.com/)为在所有平台上均使用 Compose Multiplatform UI 的项目所生成的项目结构，其中共享代码位于 `shared` 模块中。
如果项目中的某些平台使用原生 UI，向导会将共享的 Compose 代码置于 `sharedUI` 模块中。

当你在向导中勾选 **Include tests** 选项时，它会生成带有示例测试的 `*Test` 源集。
如果你没有 `*Test` 源集，请创建 `shared/src/commonTest/kotlin` 目录。

### 将测试库添加到依赖项中 {id="add-the-testing-library-to-dependencies"}

> 如果你的模块名称不同（例如 `sharedUI`），请将路径和命令中的 `shared` 替换为你模块的名称。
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

1. 在 `shared/build.gradle.kts` 文件中，检查 `kotlin.android {}` 块是否满足以下要求：
   * 配置插桩测试源集以依赖通用测试源集，
   * 设置 Android 测试插桩运行程序（instrumentation runner）。
   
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
   Kotlin Multiplatform 向导默认会将 `androidx-testRunner` 库添加到版本目录和该源集中：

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

更改构建文件后，在主菜单中选择 **Build | Sync Project with Gradle Files**，或点击构建脚本编辑器中的 Gradle 刷新按钮。

现在，你就可以为 Compose Multiplatform UI 编写并运行通用测试了。

### 编写并运行通用 UI 测试 {id="write-and-run-common-ui-tests"}

在 `shared/src/commonTest/kotlin/<package>` 目录下，创建一个名为 `ExampleTest.kt` 的文件，并将以下代码复制进去：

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
        // 替换为你自己的声明以测试你项目的代码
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

        // 使用 Compose Multiplatform 测试 API 的断言与操作测试声明的 UI
        onNodeWithTag("text").assertTextEquals("Hello")
        onNodeWithTag("button").performClick()
        onNodeWithTag("text").assertTextEquals("Compose")
    }
}
```

运行测试：

<Tabs>
<TabItem title="iOS Simulator">

使用以下选项之一：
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

装订区域运行图标的 **android (local)** 选项用于启动 Android 本地测试。要使用该选项，请[配置 Robolectric](#run-common-ui-tests-as-android-local-tests)。

</TabItem>
<TabItem title="Desktop">

使用以下选项之一：
* 在 IntelliJ IDEA 中，点击 `myTest()` 函数旁装订区域中的绿色运行图标，选择 **Run | ExampleTest.myTest**，然后在弹出窗口中选择 JVM 目标。
* 在终端中运行以下命令：

   ```shell
   ./gradlew :shared:jvmTest
   ```

</TabItem>
<TabItem title="Web (headless browser)">

在终端中运行以下命令之一：

* 针对 Wasm 目标：

   ```shell
   ./gradlew :shared:wasmJsTest
   ```

* 针对 JS 目标：

   ```shell
   ./gradlew :shared:jsTest
   ```

</TabItem>
</Tabs>

> 各平台之间的物理表现存在差异。例如，滚动的惯性和摩擦力因平台与设备而异，因此相同的滚动速度可能会导致不同的滚动位置。
> 请在各个目标平台上运行你的 UI 测试，以验证预期行为。
>
{style="tip"}

### 将通用 UI 测试作为 Android 本地测试运行 {id="run-common-ui-tests-as-android-local-tests"}

Android 本地测试运行在 JVM 上，因此需要 [Robolectric](https://robolectric.org/) 来提供 Android 框架环境。

Robolectric 需要 `@RunWith(RobolectricTestRunner::class)` 注解，但该注解在通用代码中不可用。
若要仅在 Android 上应用它，请为你的测试声明一个包含平台特定实现的基类：

1. 在 `gradle/libs.versions.toml` 文件中添加 Robolectric：

   ```toml
   [versions]
   robolectric = "4.18.1"

   [libraries]
   robolectric = { module = "org.robolectric:robolectric", version.ref = "robolectric" }
   ```

   如果你尚未配置插桩测试，还请[添加相应的依赖项](#add-the-testing-library-to-dependencies)。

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

   检查 `kotlin.android {}` 块是否包含 `withHostTest { isIncludeAndroidResources = true }`。
   Kotlin Multiplatform 向导默认会生成此配置。

3. 在 `shared/src/commonTest/kotlin/<package>` 目录下，创建包含 [expect 声明](multiplatform-expect-actual.md)的 `PlatformUiTest.kt` 文件：

   ```kotlin
   expect abstract class PlatformUiTest()
   ```

   expect 与 actual 类处于 [Beta](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 阶段，因此编译器会针对每个声明发出警告。
   要消除这些警告，请在 `shared/build.gradle.kts` 文件中添加 `-Xexpect-actual-classes` 编译器选项：

   ```kotlin
   kotlin {
       compilerOptions {
           freeCompilerArgs.add("-Xexpect-actual-classes")
       }
       // ...
   }
   ```

4. 在 `shared/src/androidHostTest/kotlin/<package>` 目录下，创建包含使用 Robolectric 测试运行程序的 Android 实现的 `PlatformUiTest.android.kt` 文件：

   ```kotlin
   import org.junit.runner.RunWith
   import org.robolectric.RobolectricTestRunner

   @RunWith(RobolectricTestRunner::class)
   actual abstract class PlatformUiTest actual constructor()
   ```

5. 在其他每个测试源集的 `<package>` 目录下，创建一个带有空实现的文件，例如 `shared/src/iosTest/kotlin/<package>/PlatformUiTest.ios.kt`。
   对于由向导生成的项目，这些源集是 `iosTest`、`jvmTest` 和 `webTest`。
   如果你[运行插桩测试](#add-the-testing-library-to-dependencies)，也请添加 `androidDeviceTest` 源集：

   ```kotlin
   actual abstract class PlatformUiTest actual constructor()
   ```

6. 更新测试类以继承 `PlatformUiTest`：

   ```kotlin
   class ExampleTest : PlatformUiTest() {
       // ...
   }
   ```

7. 使用以下选项之一运行测试：

   * 在 Android Studio 或 IntelliJ IDEA 中，点击 `myTest()` 函数旁装订区域中的绿色运行图标，选择 **Run | ExampleTest.myTest**，然后在弹出窗口中选择 **android (local)**。
   * 在终端中运行以下命令：

      ```shell
      ./gradlew :shared:testAndroidHostTest
      ```

## 迁移至 Compose UI 测试 v2 {id="migrate-to-compose-ui-tests-v2"}

Jetpack Compose 引入了其用于设置测试环境的 [测试 API 的 v2 版本](https://developer.android.com/develop/ui/compose/testing/migrate-v2)，例如 `runComposeUiTest()`。
从 1.11.0 开始，Compose Multiplatform 在 `androidx.compose.ui.test.v2` 软件包中于所有平台支持相同的 v2 API。

v2 函数取代了来自 `androidx.compose.ui.test` 软件包的对应函数（如 `runComposeUiTest()`、`runSkikoComposeUiTest()` 和 `runDesktopComposeUiTest()`），后者现已被弃用。
其他测试 API（如查找器、断言和操作）不受影响，仍保留在 `androidx.compose.ui.test` 软件包中。

> v2 函数改变了协程运行的时机。
> 因此，迁移后的测试可能仍能通过，但不再会检查其最初编写所针对的行为。
> 如果你迁移了测试，请确保在它所覆盖的行为发生异常时测试依然会失败。
>
> 请谨慎迁移现有测试，或考虑在现有测试中继续保留已弃用的函数，而仅在编写新测试时使用 v2。
>
{style="warning"}

要迁移测试，请将已弃用函数的导入替换为其 v2 版本，例如：

<compare type="top-bottom">
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.runComposeUiTest"/>
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.v2.runComposeUiTest"/>
</compare>

v2 函数使用 `StandardTestDispatcher` 代替 `UnconfinedTestDispatcher` 作为默认测试调度器。
启动的协程将进入队列并按顺序执行，而不是立即执行。
这使得测试的行为更贴近生产代码，并能暴露出立即执行可能掩盖的时序问题。

标准同步 API（如 `waitForIdle()`）会运行排队的协程，因此大多数测试无需进行其他修改即可正常工作。
如果某个测试在启动协程后立即检查其结果，请在断言之前运行排队的任务，例如通过调用 `waitForIdle()` 或 `mainClock.advanceTimeBy()`：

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

        // 将协程加入队列，但不会立即运行
        scope.launch { saved = true }

        // 运行排队的协程。
        // 若没有此调用，断言将失败
        waitForIdle()
        assertTrue(saved)
    }
}
```

要在自定义协程上下文中运行组合（composition），请将带有 `effectContext` 形参的 `ComposeUiTestConfig` 对象传递给 `runComposeUiTest()` 函数：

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
            // 待测试的 UI
        }
    }
}
```

有关常见失败案例及其修复方法的更多示例，请参阅 [Jetpack Compose 测试迁移指南](https://developer.android.com/develop/ui/compose/testing/migrate-v2)。

## 后续步骤 {id="what-s-next"}

* 有关 Kotlin Multiplatform 项目中测试的通用概览，请参阅[了解基本项目结构](multiplatform-discover-project.md#integration-with-tests)和[测试多平台应用](multiplatform-run-tests.md)教程。
* 有关为桌面目标平台配置并运行基于 JUnit 的测试的详细信息，请参阅[使用 JUnit 测试 Compose Multiplatform UI](compose-desktop-ui-testing.md)。
* 有关本地化测试，请参阅[在不同平台上测试语言区域](compose-localization-tests.md#testing-locales-on-different-platforms)。
* 有关 Android Studio 中高级测试（包括自动化）的信息，请参阅 Android Studio 文档中的[测试应用](https://developer.android.com/studio/test)文章。