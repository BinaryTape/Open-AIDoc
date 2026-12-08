[//]: # (title: 设置多平台库发布)

你可以将多平台库的发布设置到不同的位置：

* [发布到本地 Maven 仓库](#publishing-to-a-local-maven-repository)
* 发布到 Maven Central 仓库。在[我们的教程](multiplatform-publish-libraries-to-maven.md)中了解如何设置帐户凭据、自定义库元数据以及配置发布插件。
* 发布到 GitHub 仓库。有关详细信息，请参阅 GitHub 关于 [GitHub Packages](https://docs.github.com/en/packages) 的文档。

## 发布到本地 Maven 仓库 {id="publishing-to-a-local-maven-repository"}

你可以使用 `maven-publish` Gradle 插件将多平台库发布到本地 Maven 仓库：

1. 在 `shared/build.gradle.kts` 文件中，添加 [`maven-publish` Gradle 插件](https://docs.gradle.org/current/userguide/publishing_maven.html)。
2. 指定库的 group 和 version，以及应将其发布到的[仓库](https://docs.gradle.org/current/userguide/publishing_maven.html#publishing_maven:repositories)：

   ```kotlin
   plugins {
       // ...
       id("maven-publish")
   }

   group = "com.example"
   version = "1.0"

   publishing {
       repositories {
           maven {
               //...
           }
       }
   }
   ```

与 `maven-publish` 配合使用时，Kotlin 插件会自动为可在当前主机上构建的每个目标创建发布（publication），但 Android 目标除外，它需要[额外的步骤来配置发布](#publish-an-android-library)。

## 发布的结构 {id="structure-of-publications"}

Kotlin 多平台库的发布包含多个 Maven 发布，每个发布对应一个特定的目标。
此外，还会发布一个代表整个库的通用*根（root）*发布 `kotlinMultiplatform`。

当作为[依赖项](multiplatform-add-dependencies.md)添加到公共源集（common source set）时，根发布会自动解析为相应的特定平台工件。

### 目标特定发布与根发布 {id="target-specific-and-root-publications"}

Kotlin 多平台 Gradle 插件为每个目标配置单独的发布。
考虑以下项目配置：

```kotlin
// projectName = "lib"
group = "test"
version = "1.0"

kotlin {
    jvm()
    iosArm64()
}
```

此设置会生成以下 Maven 发布：

**目标特定发布**

* 针对 `jvm` 目标：`test:lib-jvm:1.0`
* 针对 `iosArm64` 目标：`test:lib-iosarm64:1.0`

每个目标特定发布都是独立的。例如，运行 `publishJvmPublicationTo<MavenRepositoryName>` 只会发布 JVM 模块，其他模块则保持未发布状态。

**根发布**

`kotlinMultiplatform` 根发布：`test:lib:1.0`。

根发布用作引用所有目标特定发布的入口点。
它包含元数据工件，并通过包含对其他发布的引用（各个平台工件的预期 URL 和坐标）来确保正确的依赖项解析。

* 某些仓库（如 Maven Central）要求根模块包含不带分类器（classifier）的 JAR 工件，例如 `kotlinMultiplatform-1.0.jar`。Kotlin 多平台插件会自动生成包含嵌入元数据工件的所需工件。这意味着你无需向库的根模块添加空工件来满足仓库的要求。

  > 详细了解使用 [Gradle](multiplatform-configure-compilations.md#compilation-for-jvm) 和 [Maven](https://kotlinlang.org/docs/maven.html#create-jar-file) 构建系统生成 JAR 工件。
  >
  {style="tip"}

* 如果仓库有相应要求，`kotlinMultiplatform` 发布可能还需要源代码和文档工件。在这种情况下，请在发布的作用域中使用 [`artifact()`](https://docs.gradle.org/current/javadoc/org/gradle/api/publish/maven/MavenPublication.html#artifact-java.lang.Object-)。

### 发布完整的库 {id="publishing-a-complete-library"}

要一步发布所有必需的工件，请使用 `publishAllPublicationsTo<MavenRepositoryName>` 汇总任务。
例如：

```bash
./gradlew publishAllPublicationsToGithubPackagesRepository
```

发布到 Maven Local 时，你可以使用专门的任务：

```bash
./gradlew publishToMavenLocal
```

这些任务确保所有目标特定发布和根发布一起发布，使库完全可用于依赖项解析。

或者，你也可以使用单独的发布任务。先运行根发布：

```bash
./gradlew publishKotlinMultiplatformPublicationToMavenLocal
```

此任务会发布一个包含目标特定发布信息的 `*.module` 文件，但目标本身仍保持未发布状态。要完成该流程，请分别发布每个目标特定发布：

```bash
./gradlew publish<TargetName>PublicationToMavenLocal
```

这可以确保所有工件均可用并被正确引用。

## 发布格式 {id="publication-format"}
<primary-label ref="Experimental"/>

默认情况下，Kotlin 多平台会单独发布平台工件。你可以选择启用将平台工件发布为单个 `.kar` 归档文件的格式（JVM 和 Android 除外）。`.kar` 文件是使用 XZ 额外压缩的 ZIP 归档文件。

此格式减少了发布文件的数量和大小，有助于库保持在 [Maven Central 的发布大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)之内。添加目标不再会创建额外的文件，并且发布总大小甚至可以比以前的单个目标发布更小。

要为特定模块启用 `.kar` 格式发布，请在该模块的构建脚本中进行配置：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

要为项目中的所有模块启用它，请将此属性添加到 `gradle.properties`：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

> 以 `.kar` 格式发布是一项[实验性功能](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)，而对此类工件的使用已对所有项目可用。
>
{style="note"}

## 主机要求 {id="host-requirements"}

Kotlin/Native 支持交叉编译，允许任何主机生成所需的 `.klib` 工件。
但是，你仍需注意一些限制。

### Apple 目标的编译 {id="compilation-for-apple-targets"}

你可以使用任何主机为包含 Apple 目标的项目生成工件。
但是，如果满足以下情况，你仍需使用 Mac 计算机：

* 你的库或依赖模块具有 [cinterop 依赖项](https://kotlinlang.org/docs/native-c-interop.html)。
* 你在项目中设置了 [CocoaPods 集成](multiplatform-cocoapods-overview.md)。
* 你需要为 Apple 目标构建或测试[最终二进制文件](multiplatform-build-native-binaries.md)。

### 重复发布 {id="duplicating-publications"}

为避免在仓库中重复发布，请从单个主机发布所有工件。
例如，Maven Central 明确禁止重复发布，并在检测到重复发布时使流程失败。

## 发布 Android 库 {id="publish-an-android-library"}

要发布 Android 库，你需要提供额外配置。
默认情况下，不会发布 Android 库的任何工件。

> 本节假设你使用的是 Android Gradle Library 插件。
> 有关设置该插件或从旧版 `com.android.library` 插件迁移的指南，
> 请参阅 Android 文档中的[设置 Android Gradle Library 插件](https://developer.android.com/kotlin/multiplatform/plugin#migrate)页面。
> 
{style="note"}

要发布工件，请在 `shared/build.gradle.kts` 文件中添加 `androidLibrary {}` 块，并使用 KMP DSL 配置发布。
例如：

```kotlin
kotlin {
    androidLibrary {
        namespace = "org.example.library"
        compileSdk = libs.versions.android.compileSdk.get().toInt()
        minSdk = libs.versions.android.minSdk.get().toInt()

        // 启用 Java 编译支持。
        // 在不需要 Java 编译时这可以缩短构建时间
        withJava()

        compilations.configureEach {
            compilerOptions.configure {
                jvmTarget.set(
                    JvmTarget.JVM_11
                )
            }
        }
    }
}
```

请注意，Android Gradle Library 插件不支持产品风味（product flavors）和构建变体（build variants），从而简化了配置。
因此，你需要显式选择启用（opt in）来创建测试源集和配置。例如：

```kotlin
kotlin {
    androidLibrary {
        // ...

        // 选择启用以启用和配置主机端（单元）测试
        withHostTestBuilder {}.configure {}

        // 选择启用以启用设备测试，并指定源集名称
        withDeviceTestBuilder {
            sourceSetTreeName = "test"
        }

        // ...
    }
}
```

此前，例如使用 GitHub Action 运行测试时，需要分别指定 debug 和 release 变体：

```yaml
- target: testDebugUnitTest
  os: ubuntu-latest
- target: testReleaseUnitTest
  os: ubuntu-latest
```

使用 Android Gradle Library 插件，你只需要指定带有源集名称的通用目标：

```yaml
- target: testAndroidHostTest
  os: ubuntu-latest
```

## 禁用源代码发布 {id="disable-sources-publication"}

默认情况下，Kotlin 多平台 Gradle 插件会为所有指定目标发布源代码。但是，
你可以在 `shared/build.gradle.kts` 文件中使用 `withSourcesJar()` API 配置并禁用源代码发布：

* 禁用所有目标的源代码发布：

  ```kotlin
  kotlin {
      withSourcesJar(publish = false)

      jvm()
      linuxX64()
  }
  ```

* 仅禁用指定目标的源代码发布：

  ```kotlin
  kotlin {
       // 仅禁用 JVM 的源代码发布：
      jvm {
          withSourcesJar(publish = false)
      }
      linuxX64()
  }
  ```

* 禁用除指定目标以外所有目标的源代码发布：

  ```kotlin
  kotlin {
      // 禁用除 JVM 以外所有目标的源代码发布：
      withSourcesJar(publish = false)

      jvm {
          withSourcesJar(publish = true)
      }
      linuxX64()
  }
  ```

## 推广你的库 {id="promote-your-library"}

你的库可以收录在 [JetBrains 的多平台库目录](https://klibs.io/)中。
它旨在方便用户根据目标平台查找 Kotlin 多平台库。

符合条件的库会自动添加。有关如何确保你的库出现在目录中的详细信息，
请参阅[常见问题解答](https://klibs.io/faq)。

## 后续步骤 {id="what-s-next"}

* [了解如何将你的 Kotlin 多平台库发布到 Maven Central 仓库](multiplatform-publish-libraries-to-maven.md)
* [参阅库作者指南，获取有关为 Kotlin 多平台设计库的最佳做法和提示](https://kotlinlang.org/docs/api-guidelines-build-for-multiplatform.html)