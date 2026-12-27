[//]: # (title: Kotlin %kotlinEapVersion% 的最新变化)

<primary-label ref="eap"/>

<show-structure depth="1"/>

<web-summary>阅读 Kotlin 抢先体验预览版（EAP）发行说明，并在最新实验性功能正式发布前先行试用。</web-summary>

_[发布日期：%kotlinEapReleaseDate%](eap.md#build-details)_

> 本文档并未涵盖抢先体验预览版 (EAP) 版本的全部功能，
> 而是重点介绍了部分主要改进。
>
> 完整变更列表请参阅 [GitHub 变更日志](https://github.com/JetBrains/kotlin/releases/tag/v%kotlinEapVersion%)。
>
{style="note"}

Kotlin %kotlinEapVersion% 现已发布！以下是本次 EAP 版本的一些详细信息：

* **语言**：[在所有平台上支持显式 `inline` 值类](#language-support-for-explicit-inline-value-classes)。
* **Kotlin Multiplatform**：[默认启用 JVM 目标公共代码的增量编译](#kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets)。
* **Kotlin/JS**：[支持 Gradle Isolated Projects 的新 npm 依赖解析](#kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects)。
* **Kotlin 编译器**：[Java 源码解析的新默认实现](#kotlin-compiler-changes-to-java-source-resolution)。
* **Maven**：[用于配置 Kotlin 编译器插件的全新实验性 DSL](#maven-new-dsl-for-compiler-plugins)。

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## 更新到 Kotlin %kotlinEapVersion% {id="update-to-kotlin-kotlineapversion"}

最新版本的 Kotlin 已包含在最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 与 [Android Studio](https://developer.android.com/studio) 中。

要更新到新的 Kotlin 版本，请确保将 IDE 更新到最新版本，并在构建脚本中[将 Kotlin 版本更改](releases.md#update-to-a-new-kotlin-version)为 %kotlinEapVersion%。

## 语言：支持显式 inline 值类 {id="language-support-for-explicit-inline-value-classes"}
<primary-label ref="beta"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion% 在公共代码和所有平台上均支持显式 `inline` 值类。
[内联值类](inline-classes.md)仍仅包装正好一个底层属性。

当启用[完整值类](https://blog.jetbrains.com/kotlin/2026/12/value-classes-in-kotlin-2-5-0-and-beyond/)时，不带 `inline` 修饰符的 `value class` 声明会声明一个完整值类，即使它仅包含一个属性。
要保留现有的内联行为，请将该类显式声明为 `inline`。这在 JVM 二进制、序列化以及平台导出边界处非常重要，因为它可能会影响值的表示方式。

您无需更改现有的 `@JvmInline value class` 声明，因为它们将继续有效并保持内联。
在多平台代码中，`expect` 与对应的 `actual` 声明必须显式保持一致，确定该值类是内联值类还是完整值类。

当 Kotlin %kotlinEapVersion% 推断值类因恰好拥有一个属性而为内联类时，默认会针对此类声明报告警告。Progressive 模式则会报告错误。我们计划在 Kotlin 2.6.0 中将此诊断默认提升为错误。

有关迁移的详细信息，请参阅 [KEEP-0468](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0468-inline-value-classes.md#migration)。

## Kotlin Multiplatform：JVM 目标公共代码的增量编译 {id="kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets"}
<secondary-label ref="multiplatform"/>

[Kotlin 2.5.0](whatsnew25.md#incremental-compilation-of-common-code-for-jvm-targets) 为同一模块内以 JVM 为目标的公共代码引入了实验性增量编译。

Kotlin %kotlinEapVersion% 现在默认启用此功能。对 `commonMain` 的修改仅会重新编译受影响的文件，同时产生与全新构建相同的输出结果。公共代码仍继续仅解析对 `commonMain` 可见的声明。
若要退出此功能，请在 `gradle.properties` 文件中添加以下属性：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=false
```

如果遇到任何问题，请在 [YouTrack](https://kotl.in/issue) 中进行反馈。

## Kotlin/JS：支持 Gradle Isolated Projects 的新 npm 依赖解析 {id="kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin %kotlinEapVersion% 重新实现了 npm 依赖项的解析与安装，使得每个项目各自提供其依赖项。

之前，Kotlin Gradle 插件解析和安装 npm 依赖项的方式与 Gradle 的 [Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 功能不兼容。借助新的依赖解析模式，Kotlin 项目现在可以受益于 Isolated Projects 带来的配置时间和缓存改进。

新实现目前作为预览版提供。若要试用，请先在 `settings.gradle.kts` 文件中应用 Kotlin Ecosystem 设置插件：

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinEapVersion%"
}
```

然后在 `gradle.properties` 文件中启用 [Node.js 工具链配置](js-project-setup.md#node-js-toolchain-provisioning)以及新的 npm 依赖解析：

```properties
kotlin.js.nodeJsToolchainMode=download
kotlin.npmIsolatedProjectsSupport=Preview
```

新实现需要执行一些迁移步骤：

* 当前此模式下不支持 Yarn 软件包管理器。Kotlin Gradle 插件会自动切换到 npm 并生成新的 `package-lock.json` 文件，其中可能包含不同的依赖项版本。

  > 在从 Yarn 切换到 npm 之前，请运行 `./gradlew clean` 或手动删除项目的根 `build/` 目录。
  > 否则，npm 可能会根据遗留的 `node_modules` 目录生成位置依赖的 `package-lock.json` 文件，
  > 从而导致依赖安装失败。有关更多信息，请参阅 [KT-88943](https://youtrack.jetbrains.com/issue/KT-88943)。
  >
  > {style="warning"}

* 用于升级锁定文件的任务发生了变化。运行 `kotlinUpgradePackageLock` 任务可同时升级 `js` 与 `wasmJs` 目标的锁定文件。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-90504) 中向我们提供反馈。

## Kotlin 编译器：Java 源码解析的变更 {id="kotlin-compiler-changes-to-java-source-resolution"}
<secondary-label ref="compiler"/>

Kotlin %kotlinEapVersion% 引入了用于解析 Java 源代码的新实现。该实现默认启用，并且能够略微提升混合 Kotlin-Java 模块的编译性能。

如果在新的 Java 源码解析中遇到问题，可以通过在构建文件中添加以下编译器选项切换回先前的实现：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xjava-direct=false")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xjava-direct=false</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

请在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-90115) 中分享您的反馈并报告任何问题。

## Maven：用于编译器插件的新 DSL {id="maven-new-dsl-for-compiler-plugins"}
<primary-label ref="experimental-general"/>
<secondary-label ref="maven"/>

Kotlin %kotlinEapVersion% 显著简化了 Kotlin Maven 编译器插件的应用。现在，Kotlin 自身的编译器插件（例如 all-open、no-arg、SAM-with-receiver、Lombok、Power-assert、serialization 以及 DataFrame）的配置均统一在 Kotlin Maven 插件之下：

* 您不再需要为每个 Kotlin 编译器插件单独声明 `kotlin-maven-*` 依赖。Kotlin Maven 插件会为您解析它们。
* 每个编译器插件现在都拥有专用的配置块，采用类型化选项替代通用的字符串选项。配置此类配置块后，Kotlin Maven 插件将自动把该插件应用于相关的 Kotlin 编译。

例如，查看针对 Spring 和 JPA 预设的 `all-open` 和 `no-arg` 插件的单行配置，或者带有自定义注解的 `all-open` 新配置：

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <!-- 启用带有 Spring 预设的 all-open -->
                <spring/>
                <!-- 将 JPA 预设同时应用于 no-arg 和 all-open -->
                <jpa/>
                <!-- 启用带有自定义注解和可选预设的 all-open -->
                <allOpen>
                    <annotations>
                        <annotation>com.example.OpenForProxying</annotation>
                    </annotations>
                    <presets>
                        <preset>quarkus</preset>
                    </presets>
                </allOpen>
            </configuration>
        </plugin>
    </plugins>
</build>
```

之前的配置方式（需要为每个 Kotlin 编译器插件添加 `kotlin-maven-*` 依赖、在 `<compilerPlugins>` 部分列出插件并在 `<pluginOptions>` 部分传递其设置）仍可像以前一样继续工作。第三方编译器插件也仍沿用相同的配置方式。

我们建议在多模块 Maven 项目中移除旧的 `kotlin-maven-*` 插件依赖项。这可以提升编译性能：当 `kotlin-maven-plugin` 在多个模块中使用相同的依赖项集时，它可以共享编译器类加载器缓存。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88545) 中向我们提供反馈。