[//]: # (title: 测试多平台应用 – 教程)

<secondary-label ref="IntelliJ IDEA"/>
<secondary-label ref="Android Studio"/>

<tldr>
<p>本教程使用 IntelliJ IDEA，但你也可以在 Android Studio 中跟随操作——这两款 IDE 具有相同的核心功能和 Kotlin Multiplatform 支持。</p>
</tldr>

在本教程中，你将学习如何在 Kotlin Multiplatform 项目中创建、配置和运行测试。

多平台项目的测试分为两类：

* **通用代码的测试。** 你只需使用 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 库编写一次，它们就会通过平台专属的测试运行程序在每个目标上运行。
* **平台专属代码的测试。** 它们用于测试平台专属逻辑，并可以使用该平台测试框架的 API，例如 Android 上的 JUnit。

在本页中，你将首先在一个简单的项目中设置、创建并运行通用代码的单元测试。
然后，你将为 Android 和 iOS 添加平台专属代码及测试。

> 本教程假定你熟悉：
>
> * Kotlin Multiplatform 项目的布局。如果还不熟悉，请先完成[让 Android 应用程序在 iOS 上运行](multiplatform-upgrade-app.md)教程。
> * 单元测试框架的基础知识，例如 [JUnit](https://junit.org/)。
>
{style="tip"}

## 测试简单的多平台项目 {id="test-a-simple-multiplatform-project"}

### 创建项目 {id="create-a-project"}

1. 在[快速入门指南](quickstart.md)中，按照说明[设置用于 Kotlin Multiplatform 开发的环境](quickstart.md#set-up-the-environment)。
2. 在 IntelliJ IDEA 中，选择 **File** | **New** | **Project**。
3. 在左侧面板中，选择 **Kotlin Multiplatform**。
4. 在 **New Project** 窗口中填写以下字段：

    * **Name**：KMP testing
    * **Project ID**：kmp.project.testing

5. 选择 **Android** 目标。
   如果你在 macOS 上进行开发，还需选择 **iOS** 并勾选 **Share UI** 选项。
6. 取消勾选 **Include tests** 并点击 **Create**。

   ![创建简单的多平台项目](create-test-multiplatform-project.png){width=800}

向导会将包含 Compose Multiplatform UI 在内的共享代码放在 `shared` 模块中。
本教程中的所有代码和测试都将添加到该模块中。

### 编写代码 {id="write-code"}

1. 在 `shared/src/commonMain/kotlin` 目录中，创建新的 `common.example.search` 软件包。
2. 在该软件包中，创建包含以下函数的 `Grep.kt` 文件：

    ```kotlin
    fun grep(lines: List<String>, pattern: String, action: (String) -> Unit) {
        val regex = pattern.toRegex()
        lines.filter(regex::containsMatchIn)
            .forEach(action)
    }
    ```

该函数类似于 [UNIX `grep` 命令](https://en.wikipedia.org/wiki/Grep)。
它接收多行文本、一个用作正则表达式的模式 (pattern)，以及一个针对匹配该模式的每一行所调用的函数。

### 添加测试 {id="add-tests"}

要测试通用代码，你需要包含 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 库依赖项的 `commonTest` 源集。

1. 在 `shared/build.gradle.kts` 文件中，检查 `commonTest` 源集是否具有 `kotlin.test` 依赖项：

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

   即使你取消勾选了 **Include tests** 选项，向导也会添加此依赖项。

2. 为 `commonTest` 源集创建目录：

    1. 右键点击 `shared/src` 目录并选择 **New | Directory**。IDE 会显示一个选项列表。
    2. 开始输入 `commonTest/kotlin` 路径以缩小选择范围，然后从列表中选择它：

       ![创建 common test 目录](create-common-test-dir.png){width=350}

3. 在 `commonTest/kotlin` 目录中，创建新的 `common.example.search` 软件包。
4. 在该软件包中，创建包含以下单元测试的 `GrepTest.kt` 文件：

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

    导入的注解和断言既非平台特定，也非框架特定。
    当你运行测试时，平台专属的框架会提供一个兼容的测试运行程序。

#### 探索 `kotlin.test` API {initial-collapse-state="collapsed" collapsible="true" id="explore-the-kotlin-test-api"}

[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 库为你的测试提供了平台无关的注解和断言。
诸如 `Test` 之类的注解会映射到所选框架的注解或其最接近的等效项。

断言通过 [`Asserter` 接口](https://kotlinlang.org/api/latest/kotlin.test/kotlin.test/-asserter/) 的实现执行。
该接口定义了测试中通常执行的检查。
该 API 具有默认实现，但通常会使用框架特定的实现。

例如，JVM 上支持 JUnit 4、JUnit 5 和 TestNG 框架。
在 Android 本地测试中，对 `assertEquals()` 的调用会导致调用 `asserter.assertEquals()`，其中的 `asserter` 对象是 `JUnit4Asserter` 的实例。
而在 iOS 测试中，`Asserter` 类型的默认实现会与 Kotlin/Native 测试运行程序一起使用。

### 运行测试 {id="run-tests"}

要在 IDE 中运行测试，请使用以下选项之一：

* 点击 `shouldFindMatches()` 函数或 `GrepTest` 类旁边装订区域中的 **Run** 图标。
* 右键点击 `GrepTest.kt` 文件并选择 **Run**。
* 将文本光标置于测试中，然后按 <shortcut>⌃ ⇧ F10</shortcut>/<shortcut>Ctrl+Shift+F10</shortcut>。

IDE 会提示你选择要在其上运行测试的目标：

![运行测试任务](run-test-tasks.png){width=300}

* 对于 **android (local)**，测试将作为 Android 本地测试使用 JUnit 4 运行程序在你计算机的 JVM 上运行。
* 对于 **iosSimulatorArm64**，Kotlin 编译器会检测测试注解并创建*测试二进制文件*。Kotlin/Native 测试运行程序会在 iOS 模拟器上执行该二进制文件。

以下是测试成功运行的输出示例：

![测试输出](run-test-results.png){width=700}

你还可以使用 Gradle 为单个目标运行测试：

```shell
# Android 本地测试
./gradlew :shared:testAndroidHostTest
# iOS 模拟器测试
./gradlew :shared:iosSimulatorArm64Test
```

若要仅运行部分测试，请添加带有测试类或模式的 `--tests` 选项，例如 `--tests "common.example.search.GrepTest"`。

## 添加平台专属代码和测试 {id="add-platform-specific-code-and-tests"}

### 为通用代码编写测试 {id="write-tests-for-common-code"}

在本节中，你将创建并测试一个 `CurrentRuntime` 类，该类保存执行代码的平台详细信息。
例如，在 JVM 上运行的 Android 本地测试中，它将 `OpenJDK` 作为名称，并将 `21.0` 作为版本。

1. 在 `shared/src/commonMain/kotlin` 目录中，创建新的 `org.kmp.testing` 软件包。
2. 在该软件包中，创建包含以下实现的 `CurrentRuntime.kt` 文件：

    ```kotlin
    class CurrentRuntime(val name: String, rawVersion: String?) {
        companion object {
            val versionRegex = Regex("^[0-9]+(\\.[0-9]+)?")
        }
    
        val version = parseVersion(rawVersion)
    
        override fun toString() = "$name version $version"
        
        // `CurrentRuntime` 仅保留版本字符串开头的数字。
        // 如果没有数字，则版本为 `unknown`。
        private fun parseVersion(rawVersion: String?): String {
            val result = rawVersion?.let { versionRegex.find(it) }
            return result?.value ?: "unknown"
        }
    }
    ```

3. 在 `shared/src/commonTest/kotlin` 目录中，创建新的 `org.kmp.testing` 软件包。
4. 在该软件包中，创建包含以下与平台和框架无关的测试的 `CurrentRuntimeTest.kt` 文件：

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

要运行这些测试，请使用[前面介绍的](#run-tests)任意选项。

### 添加平台专属测试 {id="add-platform-specific-tests"}

> 为简洁起见，本教程使用了[预期声明与实际声明](multiplatform-connect-to-apis.md)。
> 在更复杂的代码中，建议改用接口和工厂函数。
>
{style="note"}

要在每个平台上创建 `CurrentRuntime` 的实例，请将以下声明添加到通用的 `CurrentRuntime.kt` 文件中：

```kotlin
expect fun determineCurrentRuntime(): CurrentRuntime
```

每个目标都需要该函数的 `actual` 实现。
否则构建将失败。
在接下来的步骤中，你将为 Android 和 iOS 添加相应的实现及其测试。

#### 针对 Android {id="for-android"}

1. 在 `shared/build.gradle.kts` 文件中，检查 `kotlin.android {}` 块是否通过 `withHostTest {}` 启用了本地测试：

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

   Kotlin Multiplatform 向导默认会添加此配置。
    
2. 在 `shared/src/androidMain/kotlin` 目录中，创建新的 `org.kmp.testing` 软件包。
3. 在该软件包中，创建包含 `determineCurrentRuntime()` 函数实际实现的 `AndroidRuntime.kt` 文件：

    ```kotlin
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = System.getProperty("java.vm.name") ?: "Android"
    
        val version = System.getProperty("java.version")
    
        return CurrentRuntime(name, version)
    }
    ```

4. 为 `androidHostTest` 源集创建目录：
 
   1. 右键点击 `shared/src` 目录并选择 **New | Directory**。IDE 会显示一个选项列表。
   2. 开始输入 `androidHostTest/kotlin` 路径以缩小选择范围，然后从列表中选择它：

      ![创建 Android test 目录](create-android-test-dir.png){width=350}

5. 在 `androidHostTest/kotlin` 目录中，创建新的 `org.kmp.testing` 软件包。
6. 在该软件包中，创建包含以下 Android 测试的 `AndroidRuntimeTest.kt` 文件：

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

   该测试期望的是运行 Gradle 的 JVM。向导已在 `gradle/gradle-daemon-jvm.properties` 文件中为 Gradle 设置了 JDK 21。
   如果你使用了不同的 JDK，测试将会失败。请将期望值替换为你 JVM 的名称和版本，或者先运行测试以查看测试失败时的报告方式。

`androidHostTest` 源集中的 Android 测试属于*本地测试*，这意味着它们运行在你计算机的 JVM 上，而不是 Android 设备上。
这就是测试检测到 OpenJDK 而非 Android 的原因。
在设备或模拟器上运行的测试被称为*插桩测试*，并使用 `androidDeviceTest` 源集。
要了解如何进行设置，请参阅[测试 Compose Multiplatform UI](compose-test.md#add-the-testing-library-to-dependencies) 中的示例以及 [Android 文档](https://developer.android.com/studio/test/test-in-android-studio)。

#### 针对 iOS {id="for-ios"}

> 要运行 iOS 测试，你需要一台安装了 Xcode 的 macOS 设备。
>
{style="note"}

1. 在 `shared/src/iosMain/kotlin` 目录中，创建新的 `org.kmp.testing` 软件包。
2. 在该软件包中，创建包含 `determineCurrentRuntime()` 函数实际实现的 `IOSRuntime.kt` 文件：

    ```kotlin
    import kotlin.experimental.ExperimentalNativeApi
    import kotlin.native.Platform
    
    @OptIn(ExperimentalNativeApi::class)
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = Platform.osFamily.name.lowercase()
        return CurrentRuntime(name, null)
    }
    ```

3. 为 `iosTest` 源集创建目录：
   
   1. 右键点击 `shared/src` 目录并选择 **New | Directory**。IDE 会显示一个选项列表。
   2. 开始输入 `iosTest/kotlin` 路径以缩小选择范围，然后从列表中选择它。

4. 在 `iosTest/kotlin` 目录中，创建新的 `org.kmp.testing` 软件包。
5. 在该软件包中，创建包含以下 iOS 测试的 `IOSRuntimeTest.kt` 文件：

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

### 运行多个测试并分析报告 {id="run-multiple-tests-and-analyze-reports"}

你的项目现在包含了通用、Android 和 iOS 代码及其测试。
`shared` 模块的结构如下所示：

![整个项目的结构](code-and-test-structure.png){width=300}

要使用对应的测试运行程序运行项目中的所有测试，请运行 `allTests` Gradle 任务：在 IDE 中，双击 Gradle 工具窗口中的 **KMPtesting | Tasks | verification | allTests**。

![Gradle 测试任务](gradle-alltests.png){width=700}

你也可以在终端中运行 `allTests` 任务：

```shell
./gradlew allTests
```

Gradle 会在 `shared/build/reports/tests` 目录中生成 HTML 测试报告：

![多平台测试的 HTML 报告](shared-tests-folder-reports.png){width=300}

* `allTests/index.html` 整合了 Android 本地测试和 iOS 模拟器测试的结果。
* `testAndroidHostTest` 和 `iosSimulatorArm64Test` 包含各个目标的报告。

通用测试会在每个目标上运行，因此整合报告会在每个目标的选项卡中列出它们：

![多平台测试的 HTML 报告](multiplatform-test-report.png){width=700}

## 多平台项目测试建议 {id="recommendations-for-testing-multiplatform-projects"}

在多平台项目中处理测试时，请遵循以下建议：

* 在通用测试中，仅使用多平台库，例如 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/)。请将其依赖项添加到 `commonTest` 源集中。
* 仅通过断言函数间接使用 `kotlin.test` API 中的 `Asserter` 类型。`Asserter` 实例虽然可见，但并非设计用于在测试中直接使用。
* 严格遵守测试库 API。编译器和 IDE 会阻止你在通用测试中使用框架特定的功能。
* 运行通用测试的框架取决于目标。在你支持的每个目标上运行通用测试，以检查你的环境配置是否正确。
* 在平台专属测试中，你可以使用平台框架的功能，例如注解和扩展。
* 你可以从 IDE 运行测试，也可以使用 Gradle 任务运行测试。Gradle 会自动生成 HTML 测试报告。

## 后续步骤 {id="what-s-next"}

* 使用 [Compose Multiplatform UI 测试 API](compose-test.md) 测试共享 UI。`commonTest` 中的 UI 测试也可以作为 Android 本地测试运行，这需要使用 [Robolectric](compose-test.md#run-common-ui-tests-as-android-local-tests)。若要使用 JUnit 规则在桌面端测试 UI，请参阅[使用 JUnit 测试 Compose Multiplatform UI](compose-desktop-ui-testing.md)。
* 了解如何[测试项目的本地化](compose-localization-tests.md)。
* 在[了解 Multiplatform 项目结构](multiplatform-discover-project.md#integration-with-tests)中探索多平台项目的布局。
* 尝试其他多平台测试框架：
  * [TestBalloon](https://infix-de.github.io/testBalloon/latest/) 支持所有 Kotlin Multiplatform 目标、[Kotlin Power Assert](https://kotlinlang.org/docs/power-assert.html) 以及其他断言库。
  * [Kotest](https://kotest.io/) 允许你使用不同风格编写测试，并支持[数据驱动](https://kotest.io/docs/framework/datatesting/data-driven-testing.html)和[基于属性的测试](https://kotest.io/docs/proptest/property-based-testing.html)。