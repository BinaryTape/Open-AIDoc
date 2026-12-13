[//]: # (title: 迁移至 Dokka Gradle 插件 v2)

> 仅当您当前正在使用 DGPv1 并希望迁移至 DGPv2 时，本页面才适用。从 Dokka 2.1.0 开始，DGP v2 默认启用。
> 如果您使用的是 Dokka 2.1.0 或更高版本，
> 可以跳过本页，直接参阅 [Dokka Gradle 文档](dokka-gradle.md)。
>
{style="note"}

Dokka Gradle 插件 (DGP) 是一款用于为使用 Gradle 构建的 Kotlin 项目生成综合 API 文档的工具。

DGP 能够无缝处理 Kotlin 的 KDoc 注释与 Java 的 Javadoc 注释，从中提取信息并以 [HTML 或 Javadoc](#select-documentation-output-format) 格式生成结构化文档。

Dokka Gradle 插件 v2 模式现已默认启用，并遵循 Gradle 的最佳做法：

* 采用 Gradle 类型系统，从而带来更好的性能。
* 使用直观的顶层 DSL 配置，取代了基于任务的低级配置方式，简化了构建脚本并提高了可读性。
* 采用更加声明式的方式来聚合文档，使多项目文档更易于管理。
* 使用类型安全的插件配置，提高构建脚本的可靠性和可维护性。
* 全面支持 Gradle 的[配置缓存 (configuration cache)](https://docs.gradle.org/current/userguide/configuration_cache.html) 与 
  [构建缓存 (build cache)](https://docs.gradle.org/current/userguide/build_cache.html)，从而提升性能并简化构建工作。

阅读本指南可详细了解相关变更以及从 DGP v1 迁移到 v2 模式的具体步骤。

## 准备工作 {id="before-you-start"}

在开始迁移之前，请完成以下步骤。

### 验证支持的版本 {id="verify-supported-versions"}

请确保您的项目满足以下最低版本要求：

| **工具**                                                                           | **版本**        |
|-----------------------------------------------------------------------------------|---------------|
| [Gradle](https://docs.gradle.org/current/userguide/upgrading_version_8.html)      | 7.6 或更高版本    |
| [Android Gradle 插件](https://developer.android.com/build/agp-upgrade-assistant)  | 7.0 或更高版本    |
| [Kotlin Gradle 插件](https://kotlinlang.org/docs/gradle-configure-project.html)  | 1.9 或更高版本    |

### 启用 DGP v2 {id="enable-dgp-v2"}

在项目的 `build.gradle.kts` 文件的 `plugins {}` 代码块中，将 Dokka 版本更新为 %dokkaVersion%：

```kotlin
plugins {
    kotlin("jvm") version "2.1.10"
    id("org.jetbrains.dokka") version "%dokkaVersion%"
}
```

或者，
您也可以使用[版本目录 (version catalog)](https://docs.gradle.org/current/userguide/platforms.html#sub:version-catalog)
来启用 Dokka Gradle 插件 v2。

> 默认情况下，DGP v2 会生成 HTML 格式的文档。如需生成 Javadoc 格式，或同时生成 HTML 与 Javadoc 两种格式，
> 请添加对应的插件。有关这些插件的更多信息，请参阅[选择文档输出格式](#select-documentation-output-format)。
>
{style="tip"}

### 启用迁移帮助程序 {id="enable-migration-helpers"}

在项目的 `gradle.properties` 文件中，设置以下 Gradle 属性以激活带有帮助程序的 DGP v2：

```text
org.jetbrains.dokka.experimental.gradle.pluginMode=V2EnabledWithHelpers
```

> 如果项目中没有 `gradle.properties` 文件，请在项目的根目录下创建一个。
>
{style="tip"}

该属性会激活带有迁移帮助程序的 DGP v2 插件。当构建脚本中引用了 DGP v1 中存在但在 DGP v2 中已不可用的任务时，这些帮助程序可以防止发生编译错误。

> 迁移帮助程序不会主动协助完成迁移操作。它们仅在您向新 API 过渡的过程中防止构建脚本损坏报错。
>
{style="note"}

完成迁移后，请[禁用迁移帮助程序](#set-the-opt-in-flag)。

### 与 Gradle 同步项目 {id="sync-your-project-with-gradle"}

启用 DGP v2 和迁移帮助程序后，
请将项目与 Gradle 进行同步，以确保正确应用 DGP v2：

* 如果使用的是 IntelliJ IDEA，请点击 Gradle 工具窗口中的 **Reload All Gradle Projects**（重新加载所有 Gradle 项目）![Reload 按钮](gradle-reload-button.png){width=30}{type="joined"} 按钮。
* 如果使用的是 Android Studio，请依次选择 **File** | **Sync Project with Gradle Files**。

## 迁移项目 {id="migrate-your-project"}

将 Dokka Gradle 插件更新为 v2 后，请按照适用于您项目的迁移步骤进行操作。

### 调整配置选项 {id="adjust-configuration-options"}

DGP v2 对 [Gradle 配置选项](dokka-gradle-configuration-options.md)进行了一些调整。请在 `build.gradle.kts` 文件中，根据您的项目设置调整这些配置选项。

#### DGP v2 中的顶层 DSL 配置 {id="top-level-dsl-configuration-in-dgp-v2"}

使用 DGP v2 的顶层 `dokka {}` DSL 配置替换 DGP v1 的配置语法：

DGP v1 中的配置：

```kotlin
tasks.withType<DokkaTask>().configureEach {
    suppressInheritedMembers.set(true)
    failOnWarning.set(true)
    dokkaSourceSets {
        named("main") {
            moduleName.set("Project Name")
            includes.from("README.md")
            sourceLink {
                localDirectory.set(file("src/main/kotlin"))
                remoteUrl.set(URL("https://example.com/src"))
                remoteLineSuffix.set("#L")
            }
        }
    }
}

tasks.dokkaHtml {
    pluginConfiguration<DokkaBase, DokkaBaseConfiguration> {
        customStyleSheets.set(listOf("styles.css"))
        customAssets.set(listOf("logo.png"))
        footerMessage.set("(c) Your Company")
    }
}
```

DGP v2 中的配置：

`build.gradle.kts` 文件的语法与常规 `.kt` 文件（例如用于自定义 Gradle 插件的文件）不同，因为 Gradle 的 Kotlin DSL 使用了类型安全访问器。

<tabs group="dokka-configuration">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
// build.gradle.kts

dokka {
    moduleName.set("Project Name")
    dokkaPublications.html {
        suppressInheritedMembers.set(true)
        failOnWarning.set(true)
    }
    dokkaSourceSets.main {
        includes.from("README.md")
        sourceLink {
            localDirectory.set(file("src/main/kotlin"))
            remoteUrl("https://example.com/src")
            remoteLineSuffix.set("#L")
        }
    }
    pluginsConfiguration.html {
        customStyleSheets.from("styles.css")
        customAssets.from("logo.png")
        footerMessage.set("(c) Your Company")
    }
}
```

</tab>
<tab title="Kotlin 自定义插件" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension
import org.jetbrains.dokka.gradle.engine.plugins.DokkaHtmlPluginParameters

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")

        project.extensions.configure(DokkaExtension::class.java) { dokka ->

            dokka.dokkaPublications.named("html") { publication ->
                publication.suppressInheritedMembers.set(true)
                publication.failOnWarning.set(true)
            }

            dokka.dokkaSourceSets.named("main") { dss ->
                dss.includes.from("README.md")
                dss.sourceLink {
                    it.localDirectory.set(project.file("src/main/kotlin"))
                    it.remoteUrl("https://example.com/src")
                    it.remoteLineSuffix.set("#L")
                }
            }

            dokka.pluginsConfiguration.named("html", DokkaHtmlPluginParameters::class.java) { html ->
                html.customStyleSheets.from("styles.css")
                html.customAssets.from("logo.png")
                html.footerMessage.set("(c) Your Company")
            }
        }
    }
}
```

</tab>
</tabs>

#### 可见性设置 {id="visibility-settings"}

将 `documentedVisibilities` 属性的值从 `Visibility.PUBLIC` 更改为 `VisibilityModifier.Public`。

DGP v1 中的配置：

```kotlin
import org.jetbrains.dokka.DokkaConfiguration.Visibility

// ...
documentedVisibilities.set(
    setOf(Visibility.PUBLIC)
) 
```

DGP v2 中的配置：

```kotlin
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

// ...
documentedVisibilities.set(
    setOf(VisibilityModifier.Public)
)

// 或者

documentedVisibilities(VisibilityModifier.Public)
```

此外，还可以使用 DGP v2 的[实用函数](https://github.com/Kotlin/dokka/blob/v2.3.1/dokka-runners/dokka-gradle-plugin/src/main/kotlin/engine/parameters/HasConfigurableVisibilityModifiers.kt#L14-L16)来添加需要记录的可见性：

```kotlin
fun documentedVisibilities(vararg visibilities: VisibilityModifier): Unit =
    documentedVisibilities.set(visibilities.asList()) 
```

#### 源码链接 {id="source-links"}

配置源码链接允许从生成的文档跳转到远程仓库中对应的源代码。
请在 `dokkaSourceSets.main{}` 代码块中进行该配置。

DGP v1 中的配置：

```kotlin
tasks.withType<DokkaTask>().configureEach {
    dokkaSourceSets {
        named("main") {
            sourceLink {
                localDirectory.set(file("src/main/kotlin"))
                remoteUrl.set(URL("https://github.com/your-repo"))
                remoteLineSuffix.set("#L")
            }
        }
    }
}
```

DGP v2 中的配置：

`build.gradle.kts` 文件的语法与常规 `.kt` 文件（例如用于自定义 Gradle 插件的文件）不同，因为 Gradle 的 Kotlin DSL 使用了类型安全访问器。

<tabs group="dokka-configuration">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
// build.gradle.kts

dokka {
    dokkaSourceSets.main {
        sourceLink {
            localDirectory.set(file("src/main/kotlin"))
            remoteUrl("https://github.com/your-repo")
            remoteLineSuffix.set("#L")
        }
    }
}
```

</tab>
<tab title="Kotlin 自定义插件" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")
        project.extensions.configure(DokkaExtension::class.java) { dokka ->
            dokka.dokkaSourceSets.named("main") { dss ->
                dss.includes.from("README.md")
                dss.sourceLink {
                    it.localDirectory.set(project.file("src/main/kotlin"))
                    it.remoteUrl("https://example.com/src")
                    it.remoteLineSuffix.set("#L")
                }
            }
        }
    }
}
```

</tab>
</tabs>

由于源码链接的配置方式发生了[变化](https://docs.gradle.org/current/userguide/upgrading_version_8.html#deprecated_invalid_url_decoding)，
请使用 `URI` 类代替 `URL` 类来指定远程 URL。

DGP v1 中的配置：

```kotlin
remoteUrl.set(URL("https://github.com/your-repo"))
```

DGP v2 中的配置：

```kotlin
remoteUrl.set(URI("https://github.com/your-repo"))

// 或

remoteUrl("https://github.com/your-repo")
```

此外，DGP v2 还提供了两个用于设置 URL 的[实用函数](https://github.com/Kotlin/dokka/blob/220922378e6c68eb148fda2ec80528a1b81478c9/dokka-runners/dokka-gradle-plugin/src/main/kotlin/engine/parameters/DokkaSourceLinkSpec.kt#L82-L96)：

```kotlin
fun remoteUrl(@Language("http-url-reference") value: String): Unit =
    remoteUrl.set(URI(value))

// 以及

fun remoteUrl(value: Provider<String>): Unit =
    remoteUrl.set(value.map(::URI))
```

#### 外部文档链接 {id="external-documentation-links"}

使用 `register()` 方法注册外部文档链接以定义每个链接。
`externalDocumentationLinks` API 使用此方法以遵循 Gradle DSL 规范。

DGP v1 中的配置：

```kotlin
tasks.dokkaHtml {
    dokkaSourceSets {
        configureEach {
            externalDocumentationLink {
                url = URL("https://example.com/docs/")
                packageListUrl = File("/path/to/package-list").toURI().toURL()
            }
        }
    }
}
```

DGP v2 中的配置：

```kotlin
dokka {
    dokkaSourceSets.configureEach {
        externalDocumentationLinks.register("example-docs") {
            url("https://example.com/docs/")
            packageListUrl("https://example.com/docs/package-list")
        }
    }
}
```

#### 自定义资源 {id="custom-assets"}

对 [`customAssets`](dokka-html.md#customize-assets) 属性使用文件集合 [(`FileCollection`)](https://docs.gradle.org/8.10/userguide/lazy_configuration.html#working_with_files_in_lazy_properties)，而非列表 (`var List<File>`)。

DGP v1 中的配置：

```kotlin
customAssets = listOf(file("example.png"), file("example2.png"))
```

DGP v2 中的配置：

```kotlin
customAssets.from("example.png", "example2.png")
```

#### 输出目录 {id="output-directory"}

使用 `dokka {}` 代码块指定生成的 Dokka 文档的输出目录。

DGP v1 中的配置：

```kotlin
tasks.dokkaHtml {
    outputDirectory.set(layout.buildDirectory.dir("dokkaDir"))
}
```

DGP v2 中的配置：

```kotlin
dokka {
    dokkaPublications.html {
        outputDirectory.set(layout.buildDirectory.dir("dokkaDir"))
    }
}
```

#### 附加文件的输出目录 {id="output-directory-for-additional-files"}

在 `dokka {}` 代码块内，为单模块和多模块项目指定输出目录并包含附加文件。

在 DGP v2 中，单模块和多模块项目的配置得到了统一。
无需分别配置 `dokkaHtml` 和 `dokkaHtmlMultiModule` 任务，只需在 `dokka {}` 代码块内的 `dokkaPublications.html {}` 中指定设置即可。

对于多模块项目，请在根项目的配置中设置输出目录并包含附加文件（例如 `README.md`）。

DGP v1 中的配置：

```kotlin
tasks.dokkaHtmlMultiModule {
    outputDirectory.set(rootDir.resolve("docs/api/0.x"))
    includes.from(project.layout.projectDirectory.file("README.md"))
}
```

DGP v2 中的配置：

`build.gradle.kts` 文件的语法与常规 `.kt` 文件（例如用于自定义 Gradle 插件的文件）不同，因为 Gradle 的 Kotlin DSL 使用了类型安全访问器。

<tabs group="dokka-configuration">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
// build.gradle.kts

dokka {
    dokkaPublications.html {
        outputDirectory.set(rootDir.resolve("docs/api/0.x"))
        includes.from(project.layout.projectDirectory.file("README.md"))
    }
}
```

</tab>
<tab title="Kotlin 自定义插件" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")
        project.extensions.configure(DokkaExtension::class.java) { dokka ->
            dokka.dokkaPublications.named("html") { html ->
                html.outputDirectory.set(project.rootDir.resolve("docs/api/0.x"))
                html.includes.from(project.layout.projectDirectory.file("README.md"))
            }
        }
    }
}
```

</tab>
</tabs>

### 配置 Dokka 插件 {id="configure-dokka-plugins"}

使用 JSON 配置内置 Dokka 插件的方式已被弃用，取而代之的是类型安全的 DSL。这一改动提高了与 Gradle 增量构建系统的兼容性，并改进了任务输入跟踪。

DGP v1 中的配置：

在 DGP v1 中，Dokka 插件是通过 JSON 手动配置的。这种方式在针对 Gradle 最新状态检查[注册任务输入](https://docs.gradle.org/current/userguide/incremental_build.html)时会导致问题。

以下是针对 [Dokka Versioning 插件](https://kotl.in/dokka-versioning-plugin)已弃用的基于 JSON 的配置示例：

```kotlin
tasks.dokkaHtmlMultiModule {
    pluginsMapConfiguration.set(
        mapOf(
            "org.jetbrains.dokka.versioning.VersioningPlugin" to """
                { "version": "1.2", "olderVersionsDir": "$projectDir/dokka-docs" }
                """.trimIndent()
        )
    )
}
```

DGP v2 中的配置：

在 DGP v2 中，Dokka 插件使用类型安全的 DSL 进行配置。要以类型安全的方式配置 Dokka 插件，请使用 `pluginsConfiguration{}` 代码块：

```kotlin
dokka {
    pluginsConfiguration {
        versioning {
            version.set("1.2")
            olderVersionsDir.set(projectDir.resolve("dokka-docs"))
        }
    }
}
```

有关 DGP v2 配置的示例，请参阅
[Dokka 的 versioning 插件](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2/versioning-multimodule-example)。

DGP v2 允许您通过[配置自定义插件](https://github.com/Kotlin/dokka/blob/ae3840edb4e4afd7b3e3768a5fddfe8ec0e08f31/examples/gradle-v2/custom-dokka-plugin-example/demo-library/build.gradle.kts)来扩展其功能。
自定义插件可以在文档生成过程中实现额外的处理或修改。

### 在子项目间共享 Dokka 配置 {id="share-dokka-configuration-across-subprojects"}

DGP v2 不再建议使用 `subprojects {}` 或 `allprojects {}` 在各个子项目间共享配置。在未来的 Gradle 版本中，
使用这些方式将[导致错误](https://docs.gradle.org/current/userguide/isolated_projects.html)。

请按照以下步骤，在多模块项目中正确共享 Dokka 配置：[带有现有约定插件](#multi-module-projects-with-convention-plugins)
或[不带约定插件](#multi-module-projects-without-convention-plugins)。

共享 Dokka 配置后，您可以将多个子项目的文档聚合为一个统一的输出。有关详细信息，请参阅
[更新多模块项目中的文档聚合](#update-documentation-aggregation-in-multi-module-projects)。

> 有关多模块项目示例，请参阅 [Dokka GitHub 仓库](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2/multimodule-example)。
>
{style="tip"}

#### 不带约定插件的多模块项目 {id="multi-module-projects-without-convention-plugins"}

如果您的项目没有使用约定插件，仍可以通过直接配置各个子项目来共享 Dokka 配置。
这需要在每个子项目的 `build.gradle.kts` 文件中手动设置共享配置。虽然这种方法集中化程度较低，
但避免了额外设置约定插件的需要。

另外，如果您的项目使用了约定插件，也可以通过在 `buildSrc` 目录中创建约定插件，然后将该插件应用于各个子项目，从而在多模块项目中共享 Dokka 配置。

##### 设置 buildSrc 目录 {id="set-up-the-buildsrc-directory"}

1. 在项目根目录下，创建一个包含两个文件的 `buildSrc` 目录：

   * `settings.gradle.kts`
   * `build.gradle.kts`

2. 在 `buildSrc/settings.gradle.kts` 文件中，添加以下代码段：

   ```kotlin
   rootProject.name = "buildSrc"
   ```

3. 在 `buildSrc/build.gradle.kts` 文件中，添加以下代码段：

    ```kotlin
    plugins {
        `kotlin-dsl`
    }
    
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
    
    dependencies {
        implementation("org.jetbrains.dokka:dokka-gradle-plugin:%dokkaVersion%")
    }   
    ```

##### 设置 Dokka 约定插件 {id="set-up-the-dokka-convention-plugin"}

设置好 `buildSrc` 目录后：

1. 创建 `buildSrc/src/main/kotlin/dokka-convention.gradle.kts` 文件以存放[约定插件 (convention plugin)](https://docs.gradle.org/current/userguide/custom_plugins.html#sec:convention_plugins)。
2. 在 `dokka-convention.gradle.kts` 文件中，添加以下代码段：

    ```kotlin
    plugins {
        id("org.jetbrains.dokka") 
    }

    dokka {
        // 在此处编写共享配置
    }
    ```

   您需要在 `dokka {}` 代码块中添加所有子项目通用的 Dokka 共享[配置](#adjust-configuration-options)。
   此外，无需指定 Dokka 版本，因为已在 `buildSrc/build.gradle.kts` 文件中设置了版本。

##### 将约定插件应用于子项目 {id="apply-the-convention-plugin-to-your-subprojects"}

在每个子项目的 `build.gradle.kts` 文件中添加 Dokka 约定插件，以将其应用到各个子项目中：

```kotlin
plugins {
    id("dokka-convention")
}
```

#### 带有约定插件的多模块项目 {id="multi-module-projects-with-convention-plugins"}

如果您已经拥有约定插件，请参考 [Gradle 文档](https://docs.gradle.org/current/userguide/custom_plugins.html#sec:convention_plugins)创建一个专门的 Dokka 约定插件。

然后，按照相关步骤[设置 Dokka 约定插件](#set-up-the-dokka-convention-plugin)并[将其应用到各个子项目中](#apply-the-convention-plugin-to-your-subprojects)。

### 更新多模块项目中的文档聚合 {id="update-documentation-aggregation-in-multi-module-projects"}

Dokka 可以将来自多个子项目的文档聚合为单个输出或发布物。

正如[前面所述](#apply-the-convention-plugin-to-your-subprojects)，在聚合文档之前，请将 Dokka 插件应用到所有需要生成文档的子项目中。

DGP v2 中的聚合使用 `dependencies {}` 代码块代替了原先的任务机制，并且可以添加到任何 `build.gradle.kts` 文件中。

在 DGP v1 中，聚合是在根项目中隐式创建的。要在 DGP v2 中重现此行为，请在根项目的 `build.gradle.kts` 文件中添加 `dependencies {}` 代码块。

DGP v1 中的聚合：

```kotlin
    tasks.dokkaHtmlMultiModule {
        // ...
    }
```

DGP v2 中的聚合：

```kotlin
dependencies {
    dokka(project(":some-subproject:"))
    dokka(project(":another-subproject:"))
}
```

### 更改聚合文档的目录结构 {id="change-directory-of-aggregated-documentation"}

当 DGP 聚合各个子项目时，每个子项目在聚合文档中都会有自己的子目录。

在 DGP v2 中，聚合机制已更新以更好地契合 Gradle 规范。
DGP v2 现在会保留完整的子项目目录路径，以防止在任何位置聚合文档时发生冲突。

DGP v1 中的聚合目录：

在 DGP v1 中，聚合文档被放置在折叠的目录结构中。
例如，假设某个项目在 `:turbo-lib` 中进行了聚合，并包含一个嵌套子项目 `:turbo-lib:maths`，
生成的文档位于以下路径：

```text
turbo-lib/build/dokka/html/maths/
```

DGP v2 中的聚合目录：

DGP v2 通过保留完整的项目结构，确保每个子项目都有唯一的目录。相同的聚合文档现在遵循以下结构：

```text
turbo-lib/build/dokka/html/turbo-lib/maths/
```

这一改动可以防止同名子项目之间发生冲突。但是，由于目录结构发生了变化，外部链接可能会失效，从而可能导致 `404` 错误。

#### 恢复为 DGP v1 的目录行为 {id="revert-to-the-dgp-v1-directory-behavior"}

如果您的项目依赖于 DGP v1 中使用的目录结构，可以通过手动指定子项目目录来恢复此行为。
请在每个子项目的 `build.gradle.kts` 文件中添加以下配置：

```kotlin
// /turbo-lib/maths/build.gradle.kts

plugins {
    id("org.jetbrains.dokka")
}

dokka {
    // 覆盖子项目目录以匹配 V1 结构
    modulePath.set("maths")
}
```

### 使用更新后的任务生成文档 {id="generate-documentation-with-the-updated-task"}

DGP v2 重命名了用于生成 API 文档的 Gradle 任务。

DGP v1 中的任务：

```text
./gradlew dokkaHtml

// 或

./gradlew dokkaHtmlMultiModule
```

DGP v2 中的任务：

```text
./gradlew :dokkaGenerate
```

`dokkaGenerate` 任务会在 `build/dokka/` 目录中生成 API 文档。

在 DGP v2 版本中，`dokkaGenerate` 任务名称同时适用于单模块和多模块项目。您可以使用不同的任务来生成 HTML、Javadoc 或同时生成 HTML 和 Javadoc 格式的输出。有关详细信息，请参阅[选择文档输出格式](#select-documentation-output-format)。

### 选择文档输出格式 {id="select-documentation-output-format"}

> Javadoc 输出格式目前处于 [Alpha](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 阶段。
> 在使用过程中可能会遇到错误和迁移问题。不保证能够与接受 Javadoc 作为输入的工具成功集成。请自行承担使用风险。
>
{style="warning"}

DGP v2 的默认输出格式为 HTML。不过，您可以选择生成 HTML、Javadoc 或同时生成这两种格式的 API 文档：

1. 在项目的 `build.gradle.kts` 文件的 `plugins {}` 代码块中放置相应的插件 `id`：

   ```kotlin
   plugins {
       // 生成 HTML 文档
       id("org.jetbrains.dokka") version "%dokkaVersion%"

       // 生成 Javadoc 文档
       id("org.jetbrains.dokka-javadoc") version "%dokkaVersion%"

       // 同时保留两个插件 ID 将生成两种格式
   }
   ```

2. 运行对应的 Gradle 任务。

以下是对应于每种格式的插件 `id` 和 Gradle 任务列表：

|             | **HTML**                       | **Javadoc**                         | **两者兼有**                         |
|-------------|--------------------------------|-------------------------------------|-----------------------------------|
| 插件 `id`    | `id("org.jetbrains.dokka")`    | `id("org.jetbrains.dokka-javadoc")` | 同时使用 HTML 和 Javadoc 插件       |
| Gradle 任务 | `./gradlew :dokkaGeneratePublicationHtml` | `./gradlew :dokkaGeneratePublicationJavadoc`   | `./gradlew :dokkaGenerate`        |

> `dokkaGenerate` 任务会根据所应用的插件生成所有可用格式的文档。
> 如果同时应用了 HTML 和 Javadoc 插件，您可以选择仅通过运行 `dokkaGeneratePublicationHtml` 任务来生成 HTML，
> 或者仅通过运行 `dokkaGeneratePublicationJavadoc` 任务来生成 Javadoc。
> 
{style="tip"}

如果您使用的是 IntelliJ IDEA，可能会看到 `dokkaGenerateHtml` 这个 Gradle 任务。
该任务只是 `dokkaGeneratePublicationHtml` 的别名。两个任务执行的操作完全相同。

### 解决弃用与移除项 {id="address-deprecations-and-removals"}

* **输出格式支持：** DGP v2 仅支持 HTML 和 Javadoc 输出。不再支持 Markdown 和 Jekyll 等实验性格式。
* **收集器任务：** `DokkaCollectorTask` 已被移除。现在，您需要为每个子项目单独生成文档，然后在必要时[聚合文档](#update-documentation-aggregation-in-multi-module-projects)。

## 完成迁移 {id="finalize-your-migration"}

迁移项目后，请执行以下步骤进行收尾并提升性能。

### 设置选择加入标志 {id="set-the-opt-in-flag"}

成功迁移后，请在项目的 `gradle.properties` 文件中设置以下不带帮助程序（helpers）的选择加入标志：

```text
org.jetbrains.dokka.experimental.gradle.pluginMode=V2Enabled
```

如果您已移除了对 DGP v1 中存在但在 DGP v2 中已不可用的 Gradle 任务的引用，
则不应再看到与之相关的编译错误。

### 启用构建缓存和配置缓存 {id="enable-build-cache-and-configuration-cache"}

DGP v2 现已支持 Gradle 构建缓存和配置缓存，可显著提高构建性能。

* 要启用构建缓存，请按照 [Gradle 构建缓存文档](https://docs.gradle.org/current/userguide/build_cache.html#sec:build_cache_enable)中的说明进行操作。
* 要启用配置缓存，请按照 [Gradle 配置缓存文档](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage:enable)中的说明进行操作。

## 下一步 {id="what-s-next"}

* [探索更多 DGP v2 项目示例](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2)。
* [开始使用 Dokka](dokka-get-started.md)。
* [详细了解 Dokka 插件](dokka-plugins.md)。