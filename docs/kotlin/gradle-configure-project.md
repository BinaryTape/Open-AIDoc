[//]: # (title: 配置 Gradle 项目)

要使用 [Gradle](https://docs.gradle.org/current/userguide/userguide.html) 构建 Kotlin 项目，
你需要在构建脚本文件 `build.gradle(.kts)` 中[添加 Kotlin Gradle 插件](#apply-the-plugin)，
并在其中[配置项目的依赖项](#configure-dependencies)。

> 要详细了解构建脚本的内容，
> 请访问[探索构建脚本](get-started-with-jvm-gradle-project.md#explore-the-build-script)部分。
>
{style="note"}

## 应用插件 {id="apply-the-plugin"}

要应用 Kotlin Gradle 插件，请使用 Gradle 插件 DSL 中的 [`plugins{}` 块](https://docs.gradle.org/current/userguide/plugins.html#sec:plugins_block)：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    // 将 `<...>` 替换为适用于你目标环境的插件名称
    kotlin("<...>") version "%kotlinVersion%"
    // 例如，如果你的目标环境是 JVM：
    // kotlin("jvm") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    // 将 `<...>` 替换为适用于你目标环境的插件名称
    id 'org.jetbrains.kotlin.<...>' version '%kotlinVersion%'
    // 例如，如果你的目标环境是 JVM： 
    // id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
}
```

</tab>
</tabs>

> Kotlin Gradle 插件 (KGP) 与 Kotlin 共享相同的版本号。
>
{style="note"}

在配置项目时，请检查 Kotlin Gradle 插件 (KGP) 与可用 Gradle 版本的兼容性。
下表列出了 Gradle 和 Android Gradle 插件 (AGP) 的最低与最高**完全支持**版本：

| KGP 版本      | Gradle 最低与最高版本                   | AGP 最低与最高版本                                    |
|---------------|---------------------------------------|-----------------------------------------------------|
| 2.5.0         | %minGradleVersion%–%maxGradleVersion% | %minAndroidGradleVersion%–%maxAndroidGradleVersion% |
| 2.4.20–2.4.21 | 7.6.3–9.7.0                           | 8.5.2–9.3.1                                         |
| 2.4.0–2.4.10  | 7.6.3–9.5.0                           | 8.5.2–9.1.0                                         |
| 2.3.20–2.3.21 | 7.6.3–9.3.0                           | 8.2.2–9.0.0                                         |
| 2.3.10        | 7.6.3–9.0.0                           | 8.2.2–9.0.0                                         |
| 2.3.0         | 7.6.3–9.0.0                           | 8.2.2–8.13.0                                        |
| 2.2.20–2.2.21 | 7.6.3–8.14                            | 7.3.1–8.11.1                                        |
| 2.2.0–2.2.10  | 7.6.3–8.14                            | 7.3.1–8.10.0                                        |
| 2.1.20–2.1.21 | 7.6.3–8.12.1                          | 7.3.1–8.7.2                                         |
| 2.1.0–2.1.10  | 7.6.3–8.10*                           | 7.3.1–8.7.2                                         |
| 2.0.20–2.0.21 | 6.8.3–8.8*                            | 7.1.3–8.5                                           |
| 2.0.0         | 6.8.3–8.5                             | 7.1.3–8.3.1                                         |
| 1.9.20–1.9.25 | 6.8.3–8.1.1                           | 4.2.2–8.1.0                                         |

> *Kotlin 2.0.20–2.0.21 和 Kotlin 2.1.0–2.1.10 完全兼容最高至 8.6 的 Gradle 版本。
> Gradle 8.7–8.10 也受支持，仅有一个例外：如果你使用 Kotlin Multiplatform Gradle 插件，
> 在多平台项目中调用 JVM 目标中的 `withJava()` 函数时可能会看到弃用警告。
> 欲了解更多信息，请参阅[默认创建的 Java 源集](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#java-source-sets-created-by-default)。
>
{style="warning"}

你也可以使用最新发布的 Gradle 和 AGP 版本，但如果这样做，请注意可能会遇到弃用警告，或者某些新功能可能无法正常工作。

例如，Kotlin Gradle 插件和 `kotlin-multiplatform` 插件 %kotlinVersion% 需要至少 %minGradleVersion% 的 Gradle 版本才能编译你的项目。

同样，最高完全支持的版本是 %maxGradleVersion%。该版本不包含已弃用的 Gradle 方法和属性，并支持所有当前的 Gradle 功能。

### 早期 KGP 版本 {initial-collapse-state="collapsed" collapsible="true" id="earlier-kgp-versions"}

| KGP 版本      | Gradle 最低与最高版本                   | AGP 最低与最高版本                                    |
|---------------|---------------------------------------|-----------------------------------------------------|
| 1.9.0–1.9.10  | 6.8.3–7.6.0                           | 4.2.2–7.4.0                                         |
| 1.8.20–1.8.22 | 6.8.3–7.6.0                           | 4.1.3–7.4.0                                         |      
| 1.8.0–1.8.11  | 6.8.3–7.3.3                           | 4.1.3–7.2.1                                         |   
| 1.7.20–1.7.22 | 6.7.1–7.1.1                           | 3.6.4–7.0.4                                         |
| 1.7.0–1.7.10  | 6.7.1–7.0.2                           | 3.4.3–7.0.2                                         |
| 1.6.20–1.6.21 | 6.1.1–7.0.2                           | 3.4.3–7.0.2                                         |

### 应用 Kotlin 设置插件 {id="apply-the-kotlin-settings-plugin"}

适用于 Gradle 的 Kotlin 设置插件可帮助你从单一位置配置根 Gradle 项目及其子项目的设置。

该插件目前仅支持配置实验性的 Node.js 工具链服务。欲了解更多信息，请参阅[配置 Node.js 工具链](js-project-setup.md#node-js-toolchain-provisioning)。

要应用 Kotlin 设置插件，请将以下内容添加到你的 `settings.gradle(.kts)` 文件中：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
   id("org.jetbrains.kotlin.ecosystem") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```kotlin
plugins {
   id('org.jetbrains.kotlin.ecosystem') version '%kotlinVersion%'
}
```

</tab>
</tabs>

### 项目中的 Kotlin Gradle 插件数据 {id="kotlin-gradle-plugin-data-in-a-project"}

默认情况下，Kotlin Gradle 插件会将项目特定的持久化数据存储在项目的根目录下的 `.kotlin` 目录中。

> 不要将 `.kotlin` 目录提交到版本控制中。
> 例如，如果你使用的是 Git，请将 `.kotlin` 添加到项目的 `.gitignore` 文件中。
>
{style="warning"}

你可以在项目的 `gradle.properties` 文件中添加以下属性来配置此行为：

| Gradle 属性                                         | 描述                                                                                                                                       |
|-----------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `kotlin.project.persistent.dir`                     | 配置项目级数据的存储位置。默认值：`<project-root-directory>/.kotlin`                                      |
| `kotlin.project.persistent.dir.gradle.disableWrite` | 控制是否禁用向 `.gradle` 目录写入 Kotlin 数据（用于向后兼容较旧的 IDEA 版本）。默认值：false |

## 针对 JVM 目标 {id="targeting-the-jvm"}

要针对 JVM 目标平台，请应用 Kotlin JVM 插件。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("jvm") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id "org.jetbrains.kotlin.jvm" version "%kotlinVersion%"
}
```

</tab>
</tabs>

在此块中，`version` 必须是字面量，且不能从其他构建脚本中应用。

### Kotlin 与 Java 源代码 {id="kotlin-and-java-sources"}

Kotlin 源代码和 Java 源代码可以存储在同一目录中，也可以放置在不同的目录中。

默认约定是使用不同的目录：

```text
project
    - src
        - main (root)
            - kotlin
            - java
```

> 不要将 Java 的 `.java` 文件存储在 `src/*/kotlin` 目录中，因为这些 `.java` 文件将不会被编译。
> 
> 相反，你应该使用 `src/main/java`。
>
{style="warning"} 

如果不使用默认约定，则应更新对应的 `sourceSets` 属性：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
sourceSets.main {
    java.srcDirs("src/main/myJava", "src/main/myKotlin")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
sourceSets {
    main.kotlin.srcDirs += 'src/main/myKotlin'
    main.java.srcDirs += 'src/main/myJava'
}
```

</tab>
</tabs>

<!-- The following header is used in the Mari link service. If you wish to change it here, change the link there too -->

### 检查相关编译任务的 JVM 目标兼容性 {id="check-for-jvm-target-compatibility-of-related-compile-tasks"}

在构建模块中，你可能会有相关的编译任务，例如：
* `compileKotlin` 和 `compileJava`
* `compileTestKotlin` 和 `compileTestJava`

> `main` 和 `test` 源集编译任务之间是不相关的。
>
{style="note"}

对于这些相关的任务，Kotlin Gradle 插件会检查 JVM 目标的兼容性。如果 `kotlin` 扩展或任务中的 [`jvmTarget` 特性](gradle-compiler-options.md#attributes-specific-to-jvm)与 `java` 扩展或任务中的 [`targetCompatibility`](https://docs.gradle.org/current/userguide/java_plugin.html#sec:java-extension) 具有不同的值，就会导致 JVM 目标不兼容。例如：
`compileKotlin` 任务具有 `jvmTarget=1.8`，而 `compileJava` 任务具有（或[继承](https://docs.gradle.org/current/userguide/java_plugin.html#sec:java-extension)）`targetCompatibility=15`。

通过在 `gradle.properties` 文件中将 `kotlin.jvm.target.validation.mode` 属性设置为以下值，可以配置整个项目的检查行为：

* `error` – 插件将导致构建失败；这是 Gradle 8.0+ 项目的默认值。
* `warning` – 插件打印警告消息；这是低于 Gradle 8.0 项目的默认值。
* `ignore` – 插件跳过检查且不生成任何消息。

你也可以在 `build.gradle(.kts)` 文件中的任务级别对其进行配置：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile>().configureEach {
    jvmTargetValidationMode.set(org.jetbrains.kotlin.gradle.dsl.jvm.JvmTargetValidationMode.WARNING)
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.withType(org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile.class).configureEach {
    jvmTargetValidationMode = org.jetbrains.kotlin.gradle.dsl.jvm.JvmTargetValidationMode.WARNING
}
```

</tab>
</tabs>

为避免 JVM 目标不兼容，请[配置工具链](#gradle-java-toolchains-support)或手动对齐 JVM 版本。

#### 如果目标不兼容会出现什么问题 {initial-collapse-state="collapsed" collapsible="true" id="what-can-go-wrong-if-targets-are-incompatible"}

手动设置 Kotlin 和 Java 源集的 JVM 目标有两种方式：
* 隐式方式：通过[设置 Java 工具链](#gradle-java-toolchains-support)。
* 显式方式：通过在 `kotlin` 扩展或任务中设置 `jvmTarget` 特性，并在 `java` 扩展或任务中设置 `targetCompatibility`。

在以下情况下会发生 JVM 目标不兼容：
* 你显式设置了不同的 `jvmTarget` 和 `targetCompatibility` 值。
* 采用默认配置，但你的 JDK 版本不等于 `1.8`。

让我们来看一种 JVM 目标的默认配置：当你的构建脚本中只有 Kotlin JVM 插件，且没有针对 JVM 目标的额外设置时：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("jvm") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id "org.jetbrains.kotlin.jvm" version "%kotlinVersion%"
}
```

</tab>
</tabs>

当构建脚本中没有关于 `jvmTarget` 值的显式信息时，其默认值为 `null`，编译器会将其转换为默认值 `1.8`。而 `targetCompatibility` 等于当前 Gradle 的 JDK 版本，也就是你使用的 JDK 版本（除非你使用 [Java 工具链方式](gradle-configure-project.md#gradle-java-toolchains-support)）。假设你的 JDK 版本是 `%jvmLTSVersionSupportedByKotlin%`，你发布的库工件将[声明自身兼容](https://docs.gradle.org/current/userguide/publishing_gradle_module_metadata.html)于 JDK %jvmLTSVersionSupportedByKotlin%+：`org.gradle.jvm.version=%jvmLTSVersionSupportedByKotlin%`，这是错误的。在这种情况下，即使字节码版本是 `1.8`，你也必须在主项目中使用 Java %jvmLTSVersionSupportedByKotlin% 才能添加此库。[配置工具链](gradle-configure-project.md#gradle-java-toolchains-support)可以解决此问题。

### Gradle 对 Java 工具链的支持 {id="gradle-java-toolchains-support"}

> 针对 Android 用户的警告：要使用 Gradle 工具链支持，请使用 Android Gradle 插件 (AGP) 8.1.0-alpha09 或更高版本。
> 
> Gradle Java 工具链支持仅从 AGP 7.4.0 起[可用](https://issuetracker.google.com/issues/194113162)。
> 然而，由于[此问题](https://issuetracker.google.com/issues/260059413)，在 8.1.0-alpha09 版本之前，AGP 并没有将 `targetCompatibility` 设置为等于工具链的 JDK。
> 如果你使用的是低于 8.1.0-alpha09 的版本，则需要通过 `compileOptions` 手动配置 `targetCompatibility`。
> 请将占位符 `<MAJOR_JDK_VERSION>` 替换为你想要使用的 JDK 版本：
>
> ```kotlin
> android {
>     compileOptions {
>         sourceCompatibility = <MAJOR_JDK_VERSION>
>         targetCompatibility = <MAJOR_JDK_VERSION>
>     }
> }
> ```
>
{style="warning"} 

Gradle 6.7 引入了 [Java 工具链支持](https://docs.gradle.org/current/userguide/toolchains.html)。
利用此功能，你可以：
* 使用与 Gradle 自身不同的 JDK 和 JRE 来运行编译、测试和可执行文件。
* 使用尚未发布的语言版本来编译和测试代码。

有了工具链支持，Gradle 可以自动检测本地 JDK，并安装 Gradle 构建所需的缺失 JDK。
现在，Gradle 自身可以在任何 JDK 上运行，同时仍可对依赖主要 JDK 版本的任务复用[远程构建缓存功能](gradle-compilation-and-caches.md#gradle-build-cache-support)。

Kotlin Gradle 插件支持将 Java 工具链用于 Kotlin/JVM 编译任务。JS 和 Native 任务不使用工具链。
Kotlin 编译器始终在 Gradle 守护进程所运行的 JDK 上执行。
Java 工具链会：
* 设置适用于 JVM 目标的 [`-jdk-home` 选项](compiler-reference.md#jdk-home-path)。
* 如果用户没有显式设置 `jvmTarget` 选项，则将 [`compilerOptions.jvmTarget`](gradle-compiler-options.md#attributes-specific-to-jvm) 设置为工具链的 JDK 版本。
  如果用户未配置工具链，`jvmTarget` 字段将使用默认值。
  详细了解 [JVM 目标兼容性](#check-for-jvm-target-compatibility-of-related-compile-tasks)。
* 设置由任何 Java 编译、测试以及 javadoc 任务所使用的工具链。
* 影响 [`kapt` 工作线程](kapt.md#run-kapt-tasks-in-parallel)运行在哪个 JDK 上。

使用以下代码来设置工具链。请将占位符 `<MAJOR_JDK_VERSION>` 替换为你想要使用的 JDK 版本：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvmToolchain {
        languageVersion.set(JavaLanguageVersion.of(<MAJOR_JDK_VERSION>))
    }
    // 或者简写为：
    jvmToolchain(<MAJOR_JDK_VERSION>)
    // 例如：
    jvmToolchain(%jvmLTSVersionSupportedByKotlin%)
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvmToolchain {
        languageVersion = JavaLanguageVersion.of(<MAJOR_JDK_VERSION>)
    }
    // 或者简写为：
    jvmToolchain(<MAJOR_JDK_VERSION>)
    // 例如：
    jvmToolchain(%jvmLTSVersionSupportedByKotlin%)
}
```

</tab>
</tabs>

请注意，通过 `kotlin` 扩展设置工具链也会同时更新 Java 编译任务的工具链。

你也可以通过 `java` 扩展设置工具链，Kotlin 编译任务同样会使用它：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(<MAJOR_JDK_VERSION>)) 
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(<MAJOR_JDK_VERSION>)
    }
}
```

</tab>
</tabs>

如果你使用的是 Gradle 8.0.2 或更高版本，还需要添加[工具链解析器插件](https://docs.gradle.org/current/userguide/toolchains.html#sub:download_repositories)。
此类插件负责管理从哪些仓库下载工具链。作为示例，请在你的 `settings.gradle(.kts)` 中添加以下插件：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("org.gradle.toolchains.foojay-resolver-convention") version("%foojayResolver%")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.gradle.toolchains.foojay-resolver-convention' version '%foojayResolver%'
}
```

</tab>
</tabs>

请在 [Gradle 官方网站](https://docs.gradle.org/current/userguide/toolchains.html#sub:download_repositories)上检查 `foojay-resolver-convention` 的版本是否与你的 Gradle 版本相匹配。

> 要了解 Gradle 使用了哪个工具链，请使用[日志级别 `--info`](https://docs.gradle.org/current/userguide/logging.html#sec:choosing_a_log_level) 运行你的 Gradle 构建，
> 并在输出中查找以 `[KOTLIN] Kotlin compilation 'jdkHome' argument:` 开头的字符串。
> 冒号后面的部分即为来自工具链的 JDK 版本。
>
{style="note"}

若要为特定任务设置任意 JDK（即使是本地 JDK），请使用 [Task DSL](#set-jdk-version-with-the-task-dsl)。

详细了解 [Kotlin 插件中的 Gradle JVM 工具链支持](https://blog.jetbrains.com/kotlin/2021/11/gradle-jvm-toolchain-support-in-the-kotlin-plugin/)。

### 使用 Task DSL 设置 JDK 版本 {id="set-jdk-version-with-the-task-dsl"}

Task DSL 允许为任何实现了 `UsesKotlinJavaToolchain` 接口的任务设置任意 JDK 版本。
目前，这些任务包括 `KotlinCompile` 和 `KaptTask`。
如果你想让 Gradle 搜索 JDK 的主版本，请在构建脚本中替换 `<MAJOR_JDK_VERSION>` 占位符：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
val service = project.extensions.getByType<JavaToolchainService>()
val customLauncher = service.launcherFor {
    languageVersion.set(JavaLanguageVersion.of(<MAJOR_JDK_VERSION>))
}
project.tasks.withType<UsesKotlinJavaToolchain>().configureEach {
    kotlinJavaToolchain.toolchain.use(customLauncher)
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
JavaToolchainService service = project.getExtensions().getByType(JavaToolchainService.class)
Provider<JavaLauncher> customLauncher = service.launcherFor {
    it.languageVersion = JavaLanguageVersion.of(<MAJOR_JDK_VERSION>)
}
tasks.withType(UsesKotlinJavaToolchain::class).configureEach { task ->
    task.kotlinJavaToolchain.toolchain.use(customLauncher)
}
```

</tab>
</tabs>

或者你可以指定本地 JDK 的路径，并将占位符 `<LOCAL_JDK_VERSION>` 替换为该 JDK 版本：

```kotlin
tasks.withType<UsesKotlinJavaToolchain>().configureEach {
    kotlinJavaToolchain.jdk.use(
        "/path/to/local/jdk", // 填写你的 JDK 路径
        JavaVersion.<LOCAL_JDK_VERSION> // 例如，JavaVersion.17
    )
}
```

### 关联编译器任务 {id="associate-compiler-tasks"}

你可以通过在编译之间建立某种关联关系来_关联 (associate)_编译任务，使得一个编译可以使用另一个编译的编译输出。关联编译会在它们之间建立 `internal` 可见性。

Kotlin 编译器默认会关联某些编译任务，例如每个目标的 `test` 和 `main` 编译。
如果你需要表示某个自定义编译与另一个编译存在关联，可以创建你自己的关联编译。

为了让 IDE 支持关联编译以推断源集之间的可见性，请将以下代码添加到你的 `build.gradle(.kts)` 中：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
val integrationTestCompilation = kotlin.target.compilations.create("integrationTest") {
    associateWith(kotlin.target.compilations.getByName("main"))
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
integrationTestCompilation {
    kotlin.target.compilations.create("integrationTest") {
        associateWith(kotlin.target.compilations.getByName("main"))
    }
}
```

</tab>
</tabs>

在此处，`integrationTest` 编译与 `main` 编译相关联，从而允许从功能测试访问 `internal` 对象。

### 启用 Java 模块 (JPMS) 进行配置 {id="configure-with-java-modules-jpms-enabled"}

为了使 Kotlin Gradle 插件能够与 [Java 模块](https://dev.java/learn/modules/)协同工作，
请在构建脚本中添加以下行，并将 `YOUR_MODULE_NAME` 替换为你 JPMS 模块的引用，例如 `org.company.module`：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.named("compileJava", JavaCompile::class.java) {
    // 将编译好的 Kotlin 类提供给 javac —— 这是使 Java/Kotlin 混合源代码正常工作所必需的
    val mainOutput: FileCollection = sourceSets["main"].output
    options.compilerArgumentProviders.add(CommandLineArgumentProvider {
        listOf("--patch-module", "YOUR_MODULE_NAME=${mainOutput.asPath}")
    })
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.named("compileJava", JavaCompile.class) {
    // 将编译好的 Kotlin 类提供给 javac —— 这是使 Java/Kotlin 混合源代码正常工作所必需的
    FileCollection mainOutput = sourceSets["main"].output
    options.compilerArgumentProviders.add(new CommandLineArgumentProvider() {
        @Override
        Iterable<String> asArguments() {
            return ["--patch-module", "YOUR_MODULE_NAME=${mainOutput.asPath}"]
        }
    })
}
```

</tab>
</tabs>

> 像往常一样将 `module-info.java` 放入 `src/main/java` 目录中。
> 
> 对于模块而言，Kotlin 文件中的包名应与 `module-info.java` 中的包名相同，以避免出现“package is empty or does not exist”（包为空或不存在）的构建失败。
>
{style="note"}

详细了解：
* [为 Java 模块系统构建模块](https://docs.gradle.org/current/userguide/java_library_plugin.html#sec:java_library_modular)
* [使用 Java 模块系统构建应用程序](https://docs.gradle.org/current/userguide/application_plugin.html#sec:application_modular)
* [“模块”在 Kotlin 中的含义](visibility-modifiers.md#modules)

### 其他详细信息 {id="other-details"}

#### 禁用在编译任务中使用工件 {id="disable-use-of-artifact-in-compilation-task"}

在某些罕见的情况下，你可能会遇到由循环依赖错误引起的构建失败。例如，当你存在多个编译任务，其中一个编译可以看到另一个编译的所有 internal 声明，而生成的工件又依赖于这两个编译任务的输出时：

```none
FAILURE: Build failed with an exception.

What went wrong:
Circular dependency between the following tasks:
:lib:compileKotlinJvm
--- :lib:jvmJar
     \--- :lib:compileKotlinJvm (*)
(*) - details omitted (listed previously)
```

为了解决这个循环依赖错误，我们添加了一个 Gradle 属性：`archivesTaskOutputAsFriendModule`。
该属性控制在编译任务中对工件输入的使用，并决定是否因此创建任务依赖关系。

默认情况下，该属性设置为 `true` 以跟踪任务依赖关系。如果你遇到循环依赖错误，可以在编译任务中禁用对工件的使用，以移除任务依赖并避免循环依赖错误。

若要在编译任务中禁用对工件的使用，请在你的 `gradle.properties` 文件中添加以下内容：

```kotlin
kotlin.build.archivesTaskOutputAsFriendModule=false
```

#### 延迟创建 Kotlin/JVM 任务 {id="lazy-kotlin-jvm-task-creation"}

从 Kotlin 1.8.20 开始，Kotlin Gradle 插件会注册所有任务，但在试运行（dry run）时不会配置它们。

#### 编译任务 destinationDirectory 的非默认位置 {id="non-default-location-of-compile-tasks-destinationdirectory"}

如果你重写了 Kotlin/JVM `KotlinJvmCompile`/`KotlinCompile` 任务的 `destinationDirectory` 位置，请更新你的构建脚本。你需要在 JAR 文件中显式地将 `sourceSets.main.kotlin.classesDirectories` 添加到 `sourceSets.main.outputs`：

```kotlin
tasks.jar(type: Jar) {
    from sourceSets.main.outputs
    from sourceSets.main.kotlin.classesDirectories
}
```

## 针对多平台 {id="targeting-multiple-platforms"}

针对[多平台](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets)的项目（称为[多平台项目](https://kotlinlang.org/docs/multiplatform/get-started.html)）需要使用 `kotlin-multiplatform` 插件。

>`kotlin-multiplatform` 插件适用于 Gradle %minGradleVersion% 或更高版本。
>
{style="note"}

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

详细了解[针对不同平台的 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 以及[适用于 iOS 和 Android 的 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/multiplatform-getting-started.html)。

## 针对 Android {id="targeting-android"}

建议使用 Android Studio 创建 Android 应用程序。[了解如何使用 Android Gradle 插件](https://developer.android.com/studio/releases/gradle-plugin)。

## 针对 Web {id="targeting-the-web"}

Kotlin 通过 Kotlin Multiplatform 为 Web 开发提供了两种方案：

* 基于 JavaScript（使用 Kotlin/JS 编译器）
* 基于 WebAssembly（使用 Kotlin/Wasm 编译器）

这两种方案都使用 Kotlin Multiplatform 插件，但适用的用例不同。
以下各节将解释如何在 Gradle 构建中配置各个目标，以及何时使用它们。

### 针对 JavaScript {id="targeting-javascript"}

如果你的目标是实现以下内容，请使用 Kotlin/JS：

* 与 JavaScript/TypeScript 代码库共享业务逻辑
* 使用 Kotlin 构建不可共享的 Web 应用程序

欲了解更多信息，请参阅 [Web 开发](web-overview.md#kotlin-js)。

当针对 JavaScript 时，请使用 `kotlin-multiplatform` 插件：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

通过指定 JavaScript 目标应在浏览器还是 Node.js 环境中运行来对其进行配置：

```kotlin
kotlin {
    js().browser {  // 或 js().nodejs
        /* ... */
    }
}
```

> 参见[关于 JavaScript 的 Gradle 配置的详细信息](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#web-targets)，并详细了解[搭建 Kotlin/JS 项目](js-project-setup.md)。
>
{style="note"}

### 针对 WebAssembly {id="targeting-webassembly"}

如果你希望跨多个平台共享逻辑与 UI，请使用 Kotlin/Wasm。欲了解更多信息，
请参阅 [Web 开发](web-overview.md#kotlin-wasm)。

与 JavaScript 一样，针对 WebAssembly (Wasm) 时也请使用 `kotlin-multiplatform` 插件：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

根据你的需求，可以针对以下目标：

* **`wasmJs`**：用于在浏览器或 Node.js 中运行
* **`wasmWasi`**：用于在支持 [WASI（WebAssembly 系统接口）](https://wasi.dev/)的 Wasm 环境中运行，例如 Wasmtime、WasmEdge 等。

针对 Web 浏览器或 Node.js 配置 `wasmJs` 目标：

```kotlin
kotlin {
    wasmJs {
        browser { // 或 nodejs
            /* ... */
        }
    }
}
```

对于 WASI 环境，请结合 Node.js 或 Wasmtime 配置 `wasmWasi` 目标：

```kotlin
kotlin {
    wasmWasi {
        nodejs { // 或 wasmtime
            /* ... */
        }
    }
}
```

> [参见关于 Wasm 的 Gradle 配置的详细信息](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#web-targets)。
>
{style="note"}

### Web 目标的 Kotlin 与 Java 源代码 {id="kotlin-and-java-sources-for-the-web-target"}

KGP 仅适用于 Kotlin 文件，因此建议你将 Kotlin 和 Java 文件分开存放（如果项目中包含 Java 文件）。如果不分开存放，请在 `sourceSets{}` 块中指定源文件夹：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets["main"].apply {
        kotlin.srcDir("src/main/myKotlin")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        main.kotlin.srcDirs += 'src/main/myKotlin'
    }
}
```

</tab>
</tabs>

## 使用 KotlinBasePlugin 接口触发配置操作 {id="triggering-configuration-actions-with-the-kotlinbaseplugin-interface"}

要在应用任何 Kotlin Gradle 插件（JVM、JS、Multiplatform、Native 等）时触发某种配置操作，可以使用所有 Kotlin 插件都继承的 `KotlinBasePlugin` 接口：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.plugin.KotlinBasePlugin

// ...

project.plugins.withType<KotlinBasePlugin>() {
    // 在此处配置你的操作
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.plugin.KotlinBasePlugin

// ...

project.plugins.withType(KotlinBasePlugin.class) {
    // 在此处配置你的操作
}
```

</tab>
</tabs>

## 配置依赖项 {id="configure-dependencies"}

要添加对某个库的依赖项，请在源集 DSL 的 `dependencies{}` 块中设置所需[类型](#dependency-types)（例如 `implementation`）的依赖项。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonMain.dependencies {
            implementation("com.example:my-library:1.0")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonMain {
            dependencies {
                implementation 'com.example:my-library:1.0'
            }
        }
    }
}
```

</tab>
</tabs>

### 在顶层配置依赖项 {id="configure-dependencies-at-the-top-level"}
<primary-label ref="experimental-opt-in"/>

你可以使用顶层的 `dependencies {}` 块在多平台项目中配置通用依赖项。在此处声明的依赖项的行为就像被添加到了 `commonMain` 或 `commonTest` 源集中一样。

要使用顶层 `dependencies {}` 块，请在该块之前添加 `@OptIn(ExperimentalKotlinGradlePluginApi::class)` 注解以选择加入：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    @OptIn(ExperimentalKotlinGradlePluginApi::class)
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    dependencies {
        implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
    }
}
```

</tab>
</tabs>

在对应目标的 `sourceSets {}` 块内添加平台专用的依赖项。

你可以在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76446) 上分享你对该功能的反馈。

### 依赖项类型 {id="dependency-types"}

根据你的需求选择依赖项类型。

<table>
    <tr>
        <th>类型</th>
        <th>描述</th>
        <th>适用场景</th>
    </tr>
    <tr>
        <td><code>api</code></td>
        <td>在编译期和运行期均使用，并且会导出给库的使用者。</td>
        <td>如果依赖项中的任何类型用在当前模块的公共 API 中，请使用 <code>api</code> 依赖项。
        </td>
    </tr>
    <tr>
        <td><code>implementation</code></td>
        <td>在当前模块的编译期和运行期使用，但不会暴露给依赖当前模块的其他模块用于编译。</td>
        <td>
            <p>适用于模块内部逻辑所需的依赖项。</p>
            <p>如果模块是不发布的端点应用程序，请使用 <code>implementation</code> 依赖项而不是 <code>api</code> 依赖项。</p>
        </td>
    </tr>
    <tr>
        <td><code>compileOnly</code></td>
        <td>用于当前模块的编译，在运行期以及其他模块的编译期均不可用。</td>
        <td>适用于在运行期有第三方实现的 API。</td>
    </tr>
    <tr>
        <td><code>runtimeOnly</code></td>
        <td>在运行期可用，但在任何模块的编译期间均不可见。</td>
        <td></td>
    </tr>
</table>

### 对标准库的依赖项 {id="dependency-on-the-standard-library"}

对标准库 (`stdlib`) 的依赖项会自动添加到每个源集中。所使用的标准库版本与 Kotlin Gradle 插件的版本相同。

对于平台专用的源集，将使用该库对应的平台专用变体，而通用的标准库则会添加到其余源集中。Kotlin Gradle 插件会根据你的 Gradle 构建脚本中的 `compilerOptions.jvmTarget` [编译器选项](gradle-compiler-options.md)选择适当的 JVM 标准库。

如果你显式声明了标准库依赖项（例如，如果你需要不同的版本），Kotlin Gradle 插件不会覆盖它，也不会添加第二个标准库。

如果你完全不需要标准库，可以在 `gradle.properties` 文件中添加以下 Gradle 属性：

```none
kotlin.stdlib.default.dependency=false
```

#### 传递依赖项的版本对齐 {id="versions-alignment-of-transitive-dependencies"}

从 Kotlin 标准库 1.9.20 版本开始，Gradle 会利用标准库中包含的元数据自动对齐传递的 `kotlin-stdlib-jdk7` 和 `kotlin-stdlib-jdk8` 依赖项。

如果你为 1.8.0 至 1.9.10 之间的任何 Kotlin 标准库版本添加了依赖项，例如：
`implementation("org.jetbrains.kotlin:kotlin-stdlib:1.8.0")`，那么 Kotlin Gradle 插件会将此 Kotlin 版本用于传递的 `kotlin-stdlib-jdk7` 和 `kotlin-stdlib-jdk8` 依赖项。这避免了因不同标准库版本而导致的类重复问题。[详细了解将 `kotlin-stdlib-jdk7` 和 `kotlin-stdlib-jdk8` 合并到 `kotlin-stdlib`](whatsnew18.md#updated-jvm-compilation-target)。
你可以通过在 `gradle.properties` 文件中设置 `kotlin.stdlib.jdk.variants.version.alignment` Gradle 属性来禁用此行为：

```none
kotlin.stdlib.jdk.variants.version.alignment=false
```

##### 对齐版本的其他方式 {initial-collapse-state="collapsed" collapsible="true" id="other-ways-to-align-versions"}

* 如果你在版本对齐方面遇到问题，可以通过 Kotlin [BOM](https://docs.gradle.org/current/userguide/platforms.html#sub:bom_import) 对齐所有版本。
  在构建脚本中声明对 `kotlin-bom` 的平台依赖项：

  <tabs group="build-script">
  <tab title="Kotlin" group-key="kotlin">

  ```kotlin
  implementation(platform("org.jetbrains.kotlin:kotlin-bom:%kotlinVersion%"))
  ```

  </tab>
  <tab title="Groovy" group-key="groovy">

  ```groovy
  implementation platform('org.jetbrains.kotlin:kotlin-bom:%kotlinVersion%')
  ```

  </tab>
  </tabs>

* 如果你没有为标准库版本添加依赖项，但你有两个不同的依赖项以传递方式引入了不同旧版本的 Kotlin 标准库，那么你可以显式要求这些传递库使用 `%kotlinVersion%` 版本：

  <tabs group="build-script">
  <tab title="Kotlin" group-key="kotlin">

  ```kotlin
  dependencies {
      constraints {
          add("implementation", "org.jetbrains.kotlin:kotlin-stdlib-jdk7") {
              version {
                  require("%kotlinVersion%")
              }
          }
          add("implementation", "org.jetbrains.kotlin:kotlin-stdlib-jdk8") {
              version {
                  require("%kotlinVersion%")
              }
          }
      }
  }
  ```

  </tab>
  <tab title="Groovy" group-key="groovy">

  ```groovy
  dependencies {
      constraints {
          add("implementation", "org.jetbrains.kotlin:kotlin-stdlib-jdk7") {
              version {
                  require("%kotlinVersion%")
              }
          }
          add("implementation", "org.jetbrains.kotlin:kotlin-stdlib-jdk8") {
              version {
                  require("%kotlinVersion%")
              }
          }
      }
  }
  ```

  </tab>
  </tabs>
  
* 如果你添加了对 Kotlin 标准库版本 `%kotlinVersion%` 的依赖项：`implementation("org.jetbrains.kotlin:kotlin-stdlib:%kotlinVersion%")`，但使用了较旧版本（早于 `1.8.0`）的 Kotlin Gradle 插件，请更新 Kotlin Gradle 插件以匹配标准库版本：

  
  <tabs group="build-script">
  <tab title="Kotlin" group-key="kotlin">

  ```kotlin
  plugins {
      // 将 `<...>` 替换为插件名称
      kotlin("<...>") version "%kotlinVersion%"
  }
  ```

  </tab>
  <tab title="Groovy" group-key="groovy">

  ```groovy
  plugins {
      // 将 `<...>` 替换为插件名称
      id "org.jetbrains.kotlin.<...>" version "%kotlinVersion%"
  }
  ```

  </tab>
  </tabs>

* 如果你使用的是早于 `1.8.0` 版本的 `kotlin-stdlib-jdk7`/`kotlin-stdlib-jdk8`（例如 `implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk7:SOME_OLD_KOTLIN_VERSION")`），以及一个传递引入了 `kotlin-stdlib:1.8+` 的依赖项，请[将你的 `kotlin-stdlib-jdk<7/8>:SOME_OLD_KOTLIN_VERSION` 替换为 `kotlin-stdlib-jdk*:%kotlinVersion%`](whatsnew18.md#updated-jvm-compilation-target)，或者从引入该依赖项的库中[排除](https://docs.gradle.org/current/userguide/dependency_downgrade_and_exclude.html#sec:excluding-transitive-deps)传递的 `kotlin-stdlib:1.8+`：

  <tabs group="build-script">
  <tab title="Kotlin" group-key="kotlin">

  ```kotlin
  dependencies {
      implementation("com.example:lib:1.0") {
          exclude(group = "org.jetbrains.kotlin", module = "kotlin-stdlib")
      }
  }
  ```

  </tab>
  <tab title="Groovy" group-key="groovy">

  ```groovy
  dependencies {
      implementation("com.example:lib:1.0") {
          exclude group: "org.jetbrains.kotlin", module: "kotlin-stdlib"
      }
  }
  ```

  </tab>
  </tabs>

### 设置对测试库的依赖项 {id="set-dependencies-on-test-libraries"}

[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) API 可用于在所有受支持的平台上测试 Kotlin 项目。
将 `kotlin-test` 依赖项添加到 `commonTest` 源集中，以便 Gradle 插件能够为每个测试源集推断相应的测试依赖项。

Kotlin/Native 目标不需要额外的测试依赖项，并且内置了 `kotlin.test` API 实现。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test")) // 这会自动引入所有平台依赖项
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // 这会自动引入所有平台依赖项
            }
        }
    }
}
```

</tab>
</tabs>

> 你可以使用对 Kotlin 模块依赖项的简写形式，例如用 kotlin("test") 代替 "org.jetbrains.kotlin:kotlin-test"。
>
{style="note"}

你也可以在任何共享或平台专用的源集中使用 `kotlin-test` 依赖项。

#### kotlin-test 的 JVM 变体 {id="jvm-variants-of-kotlin-test"}

对于 Kotlin/JVM，Gradle 默认使用 JUnit 4。因此，`kotlin("test")` 依赖项会解析为 JUnit 4 的变体，即 `kotlin-test-junit`。

你可以在构建脚本的测试任务中调用 [`useJUnitPlatform()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useJUnitPlatform) 或 [`useTestNG()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useTestNG) 来选择 JUnit 5 或 TestNG。
以下示例针对 Kotlin Multiplatform 项目：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        testRuns["test"].executionTask.configure {
            useJUnitPlatform()
        }
    }
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        testRuns["test"].executionTask.configure {
            useJUnitPlatform()
        }
    }
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test")
            }
        }
    }
}
```

</tab>
</tabs>

以下示例针对 JVM 项目：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
dependencies {
    testImplementation(kotlin("test"))
}

tasks {
    test {
        useTestNG()
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
dependencies {
    testImplementation 'org.jetbrains.kotlin:kotlin-test'
}

test {
    useTestNG()
}
```

</tab>
</tabs>

[了解如何在 JVM 上使用 JUnit 测试代码](jvm-test-using-junit.md)。

自动解析 JVM 变体有时可能会给你的配置带来问题。在这种情况下，你可以显式指定所需的框架，并通过在项目的 `gradle.properties` 文件中添加以下行来禁用自动解析：

```text
kotlin.test.infer.jvm.variant=false
```

如果你在构建脚本中显式使用了 `kotlin("test")` 的某个变体，并且项目构建因兼容性冲突而中断，
请参阅[兼容性指南中的此问题](compatibility-guide-15.md#do-not-mix-several-jvm-variants-of-kotlin-test-in-a-single-project)。

### 设置对 kotlinx 库的依赖项 {id="set-a-dependency-on-a-kotlinx-library"}

如果你使用的是多平台库并且需要依赖共享代码，只需在共享源集中设置一次依赖项即可。请使用该库的基础工件名称，例如 `kotlinx-coroutines-core` 或 `ktor-client-core`：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonMain {
            dependencies {
                implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
            }
        }
    }
}
```

</tab>
</tabs>

如果需要将 kotlinx 库作为平台专用的依赖项，你仍然可以在相应平台的源集中使用该库的基础工件名称：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jvmMain.dependencies {
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jvmMain {
            dependencies {
                implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
            }
        }
    }
}
```

</tab>
</tabs>

## 声明仓库 {id="declare-repositories"}

你可以声明公开可用的仓库来使用其开源依赖项。在 `repositories{}` 块中设置仓库的名称：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
repositories {
    mavenCentral()
}
```
</tab>
<tab title="Groovy" group-key="groovy">

```groovy
repositories {
    mavenCentral()
}
```
</tab>
</tabs>

常用的仓库有 [Maven Central](https://central.sonatype.com/) 和 [Google 的 Maven 仓库](https://maven.google.com/web/index.html)。

> 如果你同时也处理 Maven 项目，我们建议避免添加 `mavenLocal()` 作为仓库，因为在 Gradle 和 Maven 项目之间切换时可能会遇到问题。如果必须添加 `mavenLocal()` 仓库，请将其作为 `repositories{}` 块中的最后一个仓库添加。欲了解更多信息，请参阅[关于 mavenLocal() 的说明](https://docs.gradle.org/current/userguide/declaring_repositories.html#sec:case-for-maven-local)。
> 
{style="warning"}

如果需要在多个子项目中声明相同的仓库，可以在 `settings.gradle(.kts)` 文件的 `dependencyResolutionManagement{}` 块中进行集中声明：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
dependencyResolutionManagement {
    repositories {
        mavenCentral()
    }
}
```
</tab>
<tab title="Groovy" group-key="groovy">

```groovy
dependencyResolutionManagement {
    repositories {
        mavenCentral()
    }
}
```
</tab>
</tabs>

子项目中声明的任何仓库都会覆盖集中声明的仓库。有关如何控制此行为以及有哪些可用选项的更多信息，请参阅 [Gradle 文档](https://docs.gradle.org/current/userguide/declaring_repositories.html#sub:centralized-repository-declaration)。

## 注册生成的源代码 {id="register-generated-sources"}
<primary-label ref="experimental-general"/>

注册生成的源代码有助于 IDE、第三方插件和其他工具区分生成的代码和常规源文件。
这有助于 IDE 等工具在 UI 中以不同方式高亮显示生成的代码，并在导入项目时触发生成任务。
使用 [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) 接口来注册生成的源代码。

要注册包含 Kotlin 文件的目录，请在 `build.gradle.kts` 文件中将 [`generatedKotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/generated-kotlin.html) 属性与 [`SourceDirectorySet`](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.file/-source-directory-set/index.html) 类型配合使用。例如：

```kotlin
val generatorTask = project.tasks.register("generator") {
    val outputDirectory = project.layout.projectDirectory.dir("src/main/kotlinGen")
    outputs.dir(outputDirectory)
    doLast {
        outputDirectory.file("generated.kt").asFile.writeText(
            // language=kotlin
            """
            fun printHello() {
                println("hello")
            }
            """.trimIndent()
        )
    }
}

kotlin.sourceSets.getByName("main").generatedKotlin.srcDir(generatorTask)
```

此示例创建了一个名为 `generator` 的新任务，其输出目录为 `"src/main/kotlinGen"`。当任务运行时，`doLast {}` 任务操作会在输出目录中创建一个 `generated.kt` 文件。最后，该示例将任务的输出注册为生成的源代码。

如果你正在开发 Gradle 插件，可以使用 [`allKotlinSources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/all-kotlin-sources.html) 属性来访问在 [`KotlinSourceSet.kotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/kotlin.html) 和 `KotlinSourceSet.generatedKotlin` 属性中注册的所有源代码。

## 下一步 {id="what-s-next"}

详细了解：
* [编译器选项及传递方式](gradle-compiler-options.md)。
* [增量编译、缓存支持、构建报告和 Kotlin 守护进程](gradle-compilation-and-caches.md)。
* [Gradle 基础知识与细节](https://docs.gradle.org/current/userguide/userguide.html)。
* [Gradle 插件变体支持](gradle-plugin-variants.md)。