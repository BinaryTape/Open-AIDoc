[//]: # (title: Kotlin Multiplatform 项目中的 Lincheck)
[//]: # (description: 了解如何在多平台项目中设置 Lincheck 测试。)

Lincheck 可以与 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html) 配合使用，以测试面向 JVM 的代码。本文将指导你在 Kotlin Multiplatform 项目中设置 Lincheck 测试。

你将完成以下内容：
* 设置项目，以便针对使用 JVM 的目标运行 Lincheck 测试。
* 为所有目标之间共享的计数器数据结构创建类。
* 为所有目标之间共享的计数器创建测试，以及特定于 JVM 的测试。
* 运行测试。

## 设置项目 {id="set-up-a-project"}

1. 在 IntelliJ IDEA 中创建[新的 Kotlin Multiplatform 项目](https://kotlinlang.org/docs/multiplatform/quickstart.html)。创建项目时，请确保：
   * 勾选了 **Include tests** 复选框。
   * 你的项目具有基于 JVM 的（服务器、桌面或 Android）目标。你可以通过检查 `shared/build.gradle.kts` 或 `core/build.gradle.kts` 文件来验证代码是否针对 JVM 进行编译：

     ```kotlin
     kotlin { 
         // ...
          
         jvm()
         
         // ...
         
         // 如果你有 Android 目标，JVM 的使用
         // 将在 `androidLibrary` 部分中配置
         androidLibrary {
             // ...
             
             compilerOptions {
                 jvmTarget = JvmTarget.JVM_11
             }
         
         // ...
         
         }
     }
     ```
   
   > **服务器/桌面 + Android** 与 **服务器/桌面 + Android + iOS** 项目
   > 
   > Kotlin 目前不支持[在 JVM 和 Android 目标之间共享代码](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)。
   > 你将无法为各平台创建共享测试，但仍可以使用[特定于平台的测试](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)通过 Lincheck 来测试代码。
   >
   > 有关 Lincheck 常规测试设置的更多信息，请阅读[Lincheck 入门](lincheck-getting-started.md)一文。 
   {style="warning"}

2. 根据项目中的目标平台设置测试文件夹和 Lincheck 依赖项：
   * [**桌面/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**服务器 + iOS、服务器 + 桌面**、**服务器 + 桌面 + iOS**](#server-desktop-android-ios)

### 桌面/Android + iOS {id="server-or-desktop-or-android-ios"}

特定于平台的测试目录由 Kotlin Multiplatform 插件自动创建。
例如，对于桌面目标，该目录为 `shared/src/jvmTest/kotlin`。

向特定于平台的[测试源集](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html#kotlinx-libraries)添加 Lincheck 依赖项，并向 `commonTest` 源集添加 `kotlin.test` 依赖项：

<tabs>
<tab id="desktop" title="桌面">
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

### 服务器 + iOS、服务器 + 桌面、服务器 + 桌面 + iOS {id="server-desktop-android-ios"}

1. 创建 `core/src/jvmTest/kotlin` 目录。Gradle 将针对使用 JVM 的所有平台运行该目录下的测试。

   包含桌面目标的项目也有一个 `shared/src/jvmTest/kotlin` 目录，你可以改用该目录。
   但是，建议将同时与服务器和桌面/iOS 目标相关的代码放置在 `core` 目录下。

   如果你有桌面目标并创建了 `core/src/jvmTest/kotlin` 目录，请删除 `shared/src/jvmTest/kotlin` 目录。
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

创建用于实现计数器数据结构且在所有目标之间共享的类：

1. 在 `core/src/commonMain` 或 `shared/src/commonMain` 目录中创建 `UnsafeCounter.kt` 文件：

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-symbol="UnsafeCounter" }

2. 在同一目录中创建 `SafeCounter.kt` 文件：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="6-7,10-18" }

## 编写共享测试 {id="write-shared-tests"}

编写[针对所有目标运行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests)的测试：

1. 在 `core/src/commonTest` 或 `shared/src/commonTest` 目录中创建 `UnsafeCounterTest.kt` 文件：
   
   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="6-8,17-25" }

2. 在同一目录中创建 `SafeCounterTest.kt` 文件：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="8-10,20-28" }
   
## 编写特定于 JVM 的测试 {id="write-jvm-specific-tests"}

编写[仅针对面向 JVM 的平台运行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)的测试：

1. 在[特定于 JVM 的测试所在的测试目录](#set-up-a-project)中创建 `UnsafeCounterConcurrentTest.kt` 文件：

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * 桌面 + iOS – `shared/src/jvmTest/kotlin`
   * 任何包含服务器目标的项目 – `core/src/jvmTest/kotlin`

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="3-6,26-40" }

2. 在同一目录中创建 `SafeCounterConcurrentTest.kt` 文件：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="3-5,8,29-43" }

## 运行测试 {id="run-the-tests"}

此时，你的项目应已具备计数器数据结构的共享实现、共享测试以及计数器的 JVM 专用测试。项目的目录结构应如下所示：

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="Android 和 iOS 平台项目文件结构的屏幕截图。"
        width="300"/>
</tab>
<tab title="服务器 + iOS">
   <img src="server-ios-structure.png" 
        alt="服务器和 iOS 平台项目文件结构的屏幕截图。"
        width="300"/>
</tab>
<tab title="桌面 + iOS">
   <img src="desktop-ios-structure.png" 
        alt="桌面和 iOS 平台项目文件结构的屏幕截图。"
        width="300"/>
</tab>
<tab title="服务器 + 桌面 + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="服务器、桌面和 iOS 平台项目文件结构的屏幕截图。"
        width="300"/>
</tab>
</tabs>

你可以从上下文菜单、使用快捷键或通过运行 Gradle 任务来运行单个测试。
如果运行 `allTests` Gradle 任务，项目中的每个测试都将使用相应的测试运行程序执行：

![IntelliJ IDEA 中 Gradle 插件的屏幕截图，其中高亮显示了 **Tasks | Verification | allTests** 任务。](gradle-all-tests.png){width=300}

例如，特定于 JVM 的测试将使用 JVM 测试运行程序执行：

![测试执行报告的屏幕截图。Lincheck 测试标有 `jvm` 标记。](tests-executed-with-jvm.png){width=300}

## 对 JVM 以外平台的支持 {id="support-for-platforms-other-than-the-jvm"}

Lincheck 在未来不太可能支持其他平台。

Lincheck 在很大程度上依赖 JVM 进行[字节码操作](lincheck-testing-strategies.md#model-checking)，这使得模型检查在其他平台上实现起来极具挑战。此外，同时针对多个平台使用模型检查的价值不大，因为 Lincheck 是在确定性的沙箱环境中测试代码，无论在哪个平台上，测试结果都是相同的。

## 另请参阅 {id="see-also"}

* 详细了解 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)
* 浏览 [Lincheck 文档](lincheck-getting-started.md)