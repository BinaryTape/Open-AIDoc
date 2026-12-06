[//]: # (title: Kotlin Multiplatform 项目中的 Lincheck)
[//]: # (description: 了解如何在多平台项目中设置 Lincheck 测试。)

Lincheck 可以与 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html) 结合使用，用于测试以 JVM 为目标的代码。本文将指导你在 Kotlin Multiplatform 项目中设置 Lincheck 测试。

你将：
* 设置项目以针对使用 JVM 的目标运行 Lincheck 测试。
* 创建在所有目标之间共享的计数器数据结构类。
* 为所有目标之间共享的计数器创建测试，并创建特定于 JVM 的测试。
* 运行测试。

## 设置项目 {id="set-up-a-project"}

1. 在 IntelliJ IDEA 中创建[新的 Kotlin Multiplatform 项目](https://kotlinlang.org/docs/multiplatform/quickstart.html)。创建项目时，请确保：
   * 勾选了 **Include tests** 复选框。
   * 你的项目具有基于 JVM 的目标（服务器、桌面或 Android）。你可以通过检查 `shared/build.gradle.kts` 或 `core/build.gradle.kts` 文件来验证代码是否能针对 JVM 编译：

     ```kotlin
     kotlin { 
         // ...
          
         jvm()
         
         // ...
         
         // 如果你有 Android 目标，JVM 的使用会在
         // `androidLibrary` 部分中配置
         androidLibrary {
             // ...
             
             compilerOptions {
                 jvmTarget = JvmTarget.JVM_11
             }
         
         // ...
         
         }
     }
     ```
   
   > **Server/Desktop + Android** 和 **Server/Desktop + Android + iOS** 项目
   > 
   > Kotlin 目前不支持[在 JVM 和 Android 目标之间共享代码](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)。
   > 你将无法为各个平台创建共享测试，但仍可以使用[平台专有测试](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)通过 Lincheck 来测试代码。
   >
   > 有关 Lincheck 常规测试设置的更多信息，请阅读[Lincheck 入门](lincheck-getting-started.md)一文。 
   {style="warning"}

2. 根据项目中的目标平台设置测试文件夹和 Lincheck 依赖项：
   * [**Desktop/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**Server + iOS, Server + Desktop**, **Server + Desktop + iOS**](#server-desktop-android-ios)

### Desktop/Android + iOS {id="server-or-desktop-or-android-ios"}

平台专有测试的目录由 Kotlin Multiplatform 插件自动创建。
例如，对于桌面目标，该目录为 `shared/src/jvmTest/kotlin`。

将 Lincheck 依赖项添加到平台专有的[测试源集](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html#kotlinx-libraries)，并将 `kotlin.test` 依赖项添加到 `commonTest` 源集：

<tabs>
<tab id="desktop" title="Desktop">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            jvmTest {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
<tab id="android" title="Android">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            getByName("androidHostTest").dependencies {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
</tabs>

### Server + iOS, Server + Desktop, Server + Desktop + iOS {id="server-desktop-android-ios"}

1. 创建 `core/src/jvmTest/kotlin` 目录。Gradle 将针对所有使用 JVM 的平台运行该目录中的测试。

   具有桌面目标的项目还包含一个可以替代使用的 `shared/src/jvmTest/kotlin` 目录。
   不过，建议将与服务器和桌面/iOS 目标均相关的代码放置在 `core` 目录中。

   如果你具有桌面目标并创建了 `core/src/jvmTest/kotlin` 目录，请删除 `shared/src/jvmTest/kotlin` 目录。
2. 向 `jvmTest` 源集添加 Lincheck 依赖项，并向 `commonTest` 源集添加 `kotlin.test` 依赖项：

   ```kotlin
   // core/build.gradle.kts
   kotlin {
       // ...
       sourceSets {
           // ...
           commonTest.dependencies {
               implementation(libs.kotlin.test)
           }
           jvmTest.dependencies {
               implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
           }
       }
   }
   ```

## 创建共享类 {id="create-shared-classes"}

创建实现计数器数据结构的类，并在所有目标之间共享：

1. 在 `core/src/commonMain` 或 `shared/src/commonMain` 目录中创建 `UnsafeCounter.kt` 文件：

   ```kotlin
   class UnsafeCounter {
       private var value: Int = 0
   
       fun inc() = value++
   
       fun get(): Int = value
   }
   ```

2. 在同一目录中创建 `SafeCounter.kt` 文件：

   ```kotlin
   import kotlin.concurrent.atomics.AtomicInt
   import kotlin.concurrent.atomics.ExperimentalAtomicApi
   
   @OptIn(ExperimentalAtomicApi::class)
   class SafeCounter {
       private var value = AtomicInt(0)
   
       fun inc() = value.addAndFetch(1)
   
       fun get(): Int = value.load()
   }
   ```

## 编写共享测试 {id="write-shared-tests"}

编写针对[所有目标运行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests)的测试：

1. 在 `core/src/commonTest` 或 `shared/src/commonTest` 目录中创建 `UnsafeCounterTest.kt` 文件：
   
   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class UnsafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = UnsafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```

2. 在同一目录中创建 `SafeCounterTest.kt` 文件：

   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class SafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = SafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```
   
## 编写 JVM 专有测试 {id="write-jvm-specific-tests"}

编写[仅针对以 JVM 为目标的平台运行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)的测试：

1. 在 [JVM 专有测试的测试目录](#set-up-a-project)中创建 `UnsafeCounterConcurrentTest.kt` 文件：

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * Desktop + iOS – `shared/src/jvmTest/kotlin`
   * 包含服务器目标的任何项目 – `core/src/jvmTest/kotlin`

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class UnsafeCounterConcurrentTest {
       private val c = UnsafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

2. 在同一目录中创建 `SafeCounterConcurrentTest.kt` 文件：

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class SafeCounterConcurrentTest {
       private val c = SafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

## 运行测试 {id="run-the-tests"}

此时，你的项目应包含计数器数据结构的共享实现、共享测试以及计数器的 JVM 专有测试。项目的目录结构应如下所示：

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="Android 和 iOS 平台的项目文件结构屏幕截图。"
        width="300"/>
</tab>
<tab title="Server + iOS">
   <img src="server-ios-structure.png" 
        alt="服务器和 iOS 平台的项目文件结构屏幕截图。"
        width="300"/>
</tab>
<tab title="Desktop + iOS">
   <img src="desktop-ios-structure.png" 
        alt="桌面和 iOS 平台的项目文件结构屏幕截图。"
        width="300"/>
</tab>
<tab title="Server + Desktop + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="服务器、桌面和 iOS 平台的项目文件结构屏幕截图。"
        width="300"/>
</tab>
</tabs>

你可以从上下文菜单、使用快捷键或通过运行 Gradle 任务来运行单个测试。
如果运行 `allTests` Gradle 任务，项目中的每个测试都将使用相应的测试运行程序来执行：

![IntelliJ IDEA 中 Gradle 插件的屏幕截图，其中高亮显示了 **Tasks | Verification | allTests** 任务。](gradle-all-tests.png){width=300}

例如，JVM 专有测试将使用 JVM 测试运行程序执行：

![测试执行报告的屏幕截图。Lincheck 测试带有 `jvm` 标记。](tests-executed-with-jvm.png){width=300}

## 对除 JVM 以外平台的支持 {id="support-for-platforms-other-than-the-jvm"}

Lincheck 在未来不太可能支持其他平台。

Lincheck 高度依赖 JVM 进行[字节码操作](lincheck-testing-strategies.md#model-checking)，这使得在其他平台上实现模型检查极具挑战。此外，同时为多个平台使用模型检查意义不大，因为 Lincheck 是在确定性的沙箱环境中测试代码，无论平台如何，测试结果都是相同的。

## 另请参阅 {id="see-also"}

* 详细了解 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)
* 探索 [Lincheck 文档](lincheck-getting-started.md)