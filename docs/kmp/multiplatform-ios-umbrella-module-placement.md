[//]: # (title: iOS 应用的 Umbrella 模块放置)

<web-summary>对比 iOS 应用中 umbrella 模块的不同放置方案，并了解将 umbrella 模块放置在每个 iOS 应用仓库中如何简化库更新。</web-summary>

当代码由多个团队共同开发时，通常会拆分为存储在不同仓库中且各自独立发布版本的库。
Kotlin Multiplatform 也是如此，
但对于 iOS 应用，生成的依赖项需要合并为一个框架，
即依赖于所有共享模块的 [umbrella 框架](multiplatform-project-module-configurations.md#several-shared-modules)。
生成该框架的 umbrella 模块的位置，决定了变更传递到 iOS 应用的方式。

本页对比了放置 umbrella 模块的几种选择，并介绍了多团队协作场景下的推荐方法：在每个 iOS 应用仓库中保留一个 umbrella 模块。

## 单独发布 umbrella 框架存在的问题 {id="the-problems-with-a-separately-published-umbrella-framework"}

iOS 应用应仅链接一个由 Kotlin/Native 生成的框架，以避免重复包含 Kotlin 运行时及其依赖项
（请参阅[为什么需要 umbrella 框架？](multiplatform-project-module-configurations.md#why-do-you-need-an-umbrella-framework)）。

提供单个框架的常见方式是在包含共享代码的仓库中或单独的仓库中构建该框架，并通过 SwiftPM 或 CocoaPods 将其作为二进制 XCFramework 发布。
在这种设置下，umbrella 仓库实际上充当了 iOS 应用中所有库版本的锁文件（lock file）。
这会导致以下问题：

* **每次变更都需要多个步骤**。要交付单个库的更新，需要先更新 umbrella 模块，构建并发布新的 umbrella 框架，然后在 iOS 应用中更新框架版本。
* **更新往往会批量合并**。为了减少开销，团队往往会降低 umbrella 框架的发布频率，一次性包含多个库的变更。
* **iOS 端的变更规模变大**。当新的 umbrella 版本包含来自多个库的变更时，iOS 开发者必须在单次变更中适配所有改动，即使他们正在开发无关的功能。单个库中的问题就会阻塞所有其他库的更新。
* **分发成本**。CI 必须为所有 Apple 目标构建 umbrella 框架的发布（release）版本，并且需要托管、进行版本控制以及清理 XCFramework 构件。
* **一个应用中可能最终包含多个 Kotlin 框架**。当基于 KMP 的 SDK 作为 XCFramework 发布时，已链接自身 Kotlin 框架或另一个基于 KMP 的 SDK 的应用最终会包含多个 Kotlin/Native 框架，从而导致 Kotlin 运行时和共享依赖项发生重复。

<!-- TODO: diagram of the separate umbrella repository workflow, see the KEDOC-337 report -->

## umbrella 模块放置方案 {id="options-for-placing-the-umbrella-module"}

下表总结了在不同[仓库配置](multiplatform-project-repository-configurations.md)中 umbrella 模块可以放置的位置：

<table>
  
<tr>
<th>Umbrella 模块位置</th>
     <th>iOS 应用获取框架的方式</th>
     <th>最适合场景</th>
     <th>缺点</th>
</tr>

  
<tr>
<td>包含应用与共享代码的单仓库 (Monorepo)</td>
     <td>作为 iOS 构建的一部分从源码构建</td>
     <td>共同维护整个代码库的团队</td>
     <td>对于已存储在不同仓库中的现有应用，通常不太现实</td>
</tr>

  
<tr>
<td>iOS 应用之外的仓库（包含共享代码的仓库或专门的 umbrella 仓库）</td>
     <td>作为预构建的 XCFramework 发布</td>
     <td>希望在 iOS 构建中排除 Gradle，且能够一同发布所有共享库的团队</td>
     <td>每次库更新仍需要发布新的 umbrella 框架并在应用端进行更新；若要向不同的 iOS 应用提供不同的库子集，则需要为每个应用单独提供 umbrella 模块并发布框架</td>
</tr>

  
<tr>
<td>iOS 应用仓库</td>
     <td>作为 iOS 构建的一部分，在本地基于已发布的 Kotlin 库进行构建</td>
     <td>多个团队为一个或多个 iOS 应用发布独立库的场景</td>
     <td>iOS 构建需要运行 Gradle 并链接框架，这会增加 iOS 构建时间</td>
</tr>

</table>

## 推荐方案：在 iOS 应用仓库中放置 umbrella 模块 {id="recommended-umbrella-module-in-the-ios-app-repository"}

在这种设置下，共享代码被拆分为库，并作为常规的 Kotlin Multiplatform 构件发布（例如发布到内部 Maven 仓库）。
每个 iOS 应用仓库都包含一个带单个 umbrella 模块的小型 Gradle 项目。
该 umbrella 模块本身不包含任何功能代码：它仅声明 iOS 应用所使用的库及其版本。

构建 iOS 应用时，Xcode 会运行一个 Gradle 任务，该任务解析库版本，针对当前的构建配置构建 umbrella 框架，并将其嵌入到应用中。
这本质上是仅针对 umbrella 模块使用的[直接集成](multiplatform-direct-integration.md)。

![展示 iOS 应用仓库包含 umbrella 模块、解析已发布的共享库并在应用构建期间构建单个 iOS 框架的示意图。](umbrella-module-ios-repo.svg)

这种设置解决了开头描述的常见问题：

* **独立的库更新**。更新库仅意味着在 iOS 仓库中更改一个版本号。每个库都可以在独立的变更中更新，多个更新可以并行准备，有问题的更新也可以回滚且不会影响其他库。
* **更小的 iOS 变更**。每次更新仅引入来自单个库的变更，因此 iOS 开发者一次只需适配一套 API 变更。
* **无需分发 XCFramework**。无需构建、发布、托管或对 umbrella XCFramework 进行版本控制。库仓库发布的是 KLIB 构件，在大多数情况下，这些构件[可以在任何主机上构建](multiplatform-publish-lib-setup.md#host-requirements)。
* **更快的库 CI**。发布 klib 而非预构建的 umbrella 框架，避免了在每次库更新时都要为每个支持的 Apple 目标与架构重新构建 release 二进制文件。
* **更快的本地调试构建**。在开发期间，Xcode 可以在 debug 配置下链接框架，这只会编译活动架构并重用 Kotlin/Native 调试缓存。
* **不同应用可使用不同的子集**。每个 iOS 应用仓库拥有各自的 umbrella 模块，因此它只包含该应用需要的库。请参阅[使用不同库集合的多个 iOS 应用](#multiple-ios-apps-with-different-sets-of-libraries)。
* **基于 KMP 的 SDK 可以作为 klib 使用**。如果供应商在发布 XCFramework 的同时也发布了 klib，使用 Kotlin Multiplatform 的使用者可以将该 SDK 的 klib 添加到自己的 umbrella 模块中，并为整个应用构建一个框架。不使用 KMP 的使用者则继续使用 XCFramework。

  消费端的 umbrella 模块所使用的 Kotlin 版本必须与 SDK 的 klib 兼容。

采用这种方法时，需要注意以下限制：

* 每次 iOS 构建都包含框架的构建过程。首次构建会下载 Kotlin/Native 工具链和库，而 release 构建链接优化后的框架，耗时明显长于 debug 构建。在 iOS CI 中需要考虑到这一点，因为 CI 现在将构建 release 框架作为应用构建的一部分。

  对于 release 构建，可以考虑启用实验性的[针对 release 二进制文件的缓存](https://kotlinlang.org/docs/native-improving-compilation-time.html#enable-caches-for-release-binaries)，以减少重复构建开销。

* 当存在多个 iOS 应用时，每个应用是分别采用库更新的，应用最终可能会使用不同版本的库。库团队可能需要更长时间地支持旧版本。如果所有应用都使用相同的库并一同更新，那么使用单个共享的 umbrella 框架可能会更简单。

* iOS 应用构建会运行 Gradle，因此构建 iOS 应用的开发者计算机和 CI 代理必须能够运行提交到 iOS 仓库中的 Gradle wrapper。iOS 开发者不需要编辑 Kotlin 代码，也不需要在 IntelliJ IDEA 或 Android Studio 中工作。

  这种配置通常是可控的：wrapper 负责处理 Gradle 本身，而诸如 SDKMAN! 或 mise 等 JDK 工具可以提供所需的 Java 运行时。
  
  > 使用 [Kotlin Toolchain](https://kotlin-toolchain.org) 也可以缓解许多与 Gradle 相关的问题，例如较长的构建时间以及管理 Gradle 的安装与配置。
  > 请注意，Kotlin Toolchain 尚处于早期开发阶段，可能并不适用于所有项目。
  > 
  {style="tip"}

### 设置 umbrella 模块 {id="set-up-the-umbrella-module"}

以下步骤介绍了通用的设置流程。有关包含库仓库和 iOS 应用仓库的完整示例项目，请参阅 [ios-side-umbrella](https://github.com/kotlin-hands-on/ios-side-umbrella) 示例。

1. 在库仓库中，发布每个库及其 iOS 目标，例如 `iosArm64` 和 `iosSimulatorArm64`。请参阅[设置多平台库发布](multiplatform-publish-lib-setup.md)。
2. 在 iOS 应用仓库中，创建一个包含 `umbrella` 模块的 Gradle 项目。为它生成 [Gradle wrapper](https://docs.gradle.org/current/userguide/gradle_wrapper.html) 并提交 wrapper 文件，以便 Xcode 可以在无需单独安装 Gradle 的情况下运行 `./gradlew`。在 `settings.gradle.kts` 文件中，添加发布库的仓库：

    ```kotlin
    dependencyResolutionManagement {
        repositories {
            mavenCentral()

            // 包含已发布库的内部仓库
            maven("https://maven.example.com/releases")
        }
    }

    rootProject.name = "ios-app"
    include(":umbrella")
    ```

3. 在版本目录（version catalog）中声明库版本，例如 `gradle/libs.versions.toml`。该文件定义了 iOS 应用使用各个库的哪个版本，类似于直接依赖项的锁文件：

    ```toml
    [versions]
    kotlin = "%kotlinVersion%"
    feature-a = "1.4.0"
    feature-b = "2.0.1"

    [libraries]
    feature-a = { module = "com.example:feature-a", version.ref = "feature-a" }
    feature-b = { module = "com.example:feature-b", version.ref = "feature-b" }

    [plugins]
    kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
    ```

4. 在 `umbrella/build.gradle.kts` 文件中，将这些库声明为依赖项，并导出 Swift 代码要使用其 API 的库。在本示例中，`feature-a` 被完整导出，而 `feature-b` 没有：

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        listOf(
            iosArm64(),
            iosSimulatorArm64(),
        ).forEach { iosTarget ->
            iosTarget.binaries.framework {
                // 在 Swift 代码中导入的模块名称
                baseName = "Shared"
                isStatic = true
                // 仅导出的库在 Swift 中完全可用
                export(libs.feature.a)
            }
        }

        sourceSets {
            commonMain.dependencies {
                // 导出的库必须是 api() 依赖项
                api(libs.feature.a)
                // 未导出
                implementation(libs.feature.b)
            }
        }
    }
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        iosArm64()
        iosSimulatorArm64()

        export {
            @OptIn(ExperimentalSwiftExportDsl::class)
            swift {
                // 在 Swift 代码中导入的模块名称
                moduleName = "Shared"

                xcodeIntegration {
                    reconfigureDependencies()
                }
            }
        }

        sourceSets {
            commonMain.dependencies {
                // api() 依赖项完全导出到 Swift
                api(libs.feature.a)
                // implementation() 依赖项不会完全导出
                implementation(libs.feature.b)
            }
        }
    }
    ```

    有关详情，请参阅[使用 Swift export 与 Swift 进行互操作](https://kotlinlang.org/docs/native-swift-export.html)。

    </TabItem>
    </Tabs>

    > 将依赖项导出到框架会禁用针对该依赖项的无效代码消除。
    > 这是 Kotlin/Native 的通用行为。
    > 为减轻这一影响，请仅导出在 Swift 中使用其 API 的库，并将其他库作为常规依赖项添加。
    > 请参阅[将依赖项导出到二进制文件](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)。
    >
    {style="note"}

5. 向 umbrella 模块添加一个空的 Kotlin 文件，例如 `umbrella/src/commonMain/kotlin/Umbrella.kt`。Gradle 无法从不包含任何源代码的模块组装框架。
6. 将框架连接到 Xcode 项目（如[将框架连接到项目](multiplatform-direct-integration.md#connect-the-framework-to-your-project)中所述）。为此，在运行脚本中，通过 `cd` 命令指定仓库中 Gradle 项目根目录的路径，并在 `./gradlew` 命令中指定 umbrella 模块的名称，例如：

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedAndSignAppleFrameworkForXcode
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedSwiftExportForXcode
    ```

    </TabItem>
    </Tabs>

完成此操作后，Swift 代码即可通过 `import Shared` 使用所有导出库的 API。

## 管理变更与版本 {id="manage-changes-and-versions"}

当库独立更新时，明确的版本规则有助于库团队和 iOS 团队避免意外问题。

### 对库遵循语义化版本控制 {id="version-libraries-semantically"}

为每个库使用[语义化版本控制](https://semver.org/)，并将 Swift 可见的公共 API 的任何变更视为库的 API 契约的一部分。

为了在发布之前检测 Kotlin API 的意外变更，可以在库项目中启用[二进制兼容性验证](https://kotlinlang.org/docs/gradle-binary-compatibility-validation.html)。
它会检查库的 Kotlin ABI，并有助于避免当 umbrella 模块解析到的某个库的版本新于另一个库编译时所依赖的版本时所引发的构建失败。它不会检查为框架生成的 Objective-C 和 Swift API。

### 避免库之间的名称冲突 {id="avoid-name-clashes-between-libraries"}

框架的 Swift API 是根据所有导出的库统一生成的。Objective-C 不支持包，因此如果两个库包含同名类，编译器会对其进行重命名，并且重命名算法在不同的 Kotlin 版本之间可能会发生变化。因此，在一个库中添加一个类可能会改变另一个库中类的 Swift 名称。请参阅[名称转换](https://kotlinlang.org/docs/native-objc-interop.html#name-translation)。

为了避免这种情况，各个库团队应商定一致的命名规则，例如为每个库添加前缀，或者使用 [`@ObjCName` 注解](https://kotlinlang.org/docs/native-objc-interop.html#change-declaration-names)设定稳定的 Swift 名称。此外，在发布新版本之前先在 iOS 应用中进行尝试也很有帮助，具体请参阅[针对未发布的库变更进行开发](#develop-against-unpublished-library-changes)。

目前处于 Beta 阶段的 Swift export 旨在通过将每个 Kotlin 模块暴露为独立的 Swift 模块来避免这种扁平化。有关详情，请参阅[使用 Swift export 与 Swift 进行互操作](https://kotlinlang.org/docs/native-swift-export.html)。

### 一次仅更新一个库 {id="update-one-library-at-a-time"}

在单独的变更中更新 iOS 仓库中的库版本。这样可以保持每次变更足够小，明确哪个库引入了问题，并允许单独回滚某次更新。支持 Gradle 版本目录的依赖项更新工具可以在发布新库版本时自动提交这些变更建议。

umbrella 模块还会为各个库共享的每个依赖项解析出单一版本，并且必须使用能够读取所有库的 Kotlin 版本进行构建。关于如何保持这些版本相互兼容，请参阅[跟踪所用库的版本](multiplatform-project-code-sharing-workflow.md#keeping-track-of-versions-of-consumed-libraries)。

## 使用不同库集合的多个 iOS 应用 {id="multiple-ios-apps-with-different-sets-of-libraries"}

当多个 iOS 应用使用 Kotlin Multiplatform 库时，每个应用仓库包含各自的 umbrella 模块。每个 umbrella 模块仅声明该应用所需的库，并独立于其他应用锁定其版本：

<!-- TODO: diagram of several iOS app repositories with their own umbrella modules, see the KEDOC-337 report -->

* 应用不会包含未使用的库中的代码。
* 每个应用按各自的进度引入新的库版本。
* 库团队在发布新版本时无需了解有哪些应用在使用其库。

不要在一个应用中添加多个 umbrella 框架。如果一个应用包含多个使用 Kotlin 代码的 Swift 模块或包，请将单个 umbrella 框架连接到应用并使其对这些模块可用。对于本地 Swift 软件包，请参阅[从本地 Swift 软件包中使用 Kotlin](multiplatform-spm-local-integration.md)。

## 助力跨团队协作的工作流 {id="workflows-that-help-coordination-between-teams"}

将 umbrella 模块放置在 iOS 应用仓库中后，典型的更新流程如下：

1. 库团队进行修改、递增库版本并发布新版本。
2. 库团队或自动化工具在 iOS 应用仓库中提交一个变更，以更新版本目录中的库版本。
3. iOS 团队审查该变更，若 API 发生变化则适配 Swift 代码，并在适合其发布排期时将其合并。

库团队和 iOS 团队无需同步彼此的发布排期：每个库按各自的计划发布，每个 iOS 应用也按各自的排期引入。

### 针对未发布的库变更进行开发 {id="develop-against-unpublished-library-changes"}

当某项变更同时涉及库和 iOS 应用时，可以在不发布新库版本的情况下在 iOS 应用中对其进行测试：

* 使用 `publishToMavenLocal` 任务将库发布到本地 Maven 仓库，将 `mavenLocal()` 添加到 iOS 应用 Gradle 项目的仓库配置中，并在版本目录中设置本地版本。
* 或者，在 `settings.gradle.kts` 文件中通过 `includeBuild()` 将库项目作为[复合构建 (composite build)](https://docs.gradle.org/current/userguide/composite_builds.html) 引入到 iOS 应用的 Gradle 项目中。如果包含的构建中的项目具有与已发布库相同的 group 和 name，Gradle 将直接从源码构建该库，而不是下载已发布的构件。Gradle 会配置整个引入的构建，因此你的计算机需要具备该构建所需的所有依赖，例如在库面向 Android 目标时的 Android SDK。

无需单独管理这些调整。可以将它们放入 Gradle [初始化脚本 (init script)](https://docs.gradle.org/current/userguide/init_scripts.html) 中，并让 Xcode 构建阶段仅在 Debug 配置下通过 `--init-script` 传递该脚本。没有此初始化脚本的构建（如 release 构建）将继续使用已发布的版本。

### 持续集成 {id="continuous-integration"}

当 umbrella 模块放置在各应用仓库中时：

* 在库仓库中，CI 为其所有目标（包括 iOS）构建并测试库，然后发布新版本。
* 在 iOS 应用仓库中，CI 如常构建应用。umbrella 框架作为 Xcode 构建的一部分进行构建，因此不需要单独构建或下载框架的步骤。

## 下一步 {id="what-s-next"}

* [配置向 Apple 二进制文件导出依赖项](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)
* [设置与 Xcode 的直接集成](multiplatform-direct-integration.md)
* [了解其他仓库配置](multiplatform-project-repository-configurations.md)