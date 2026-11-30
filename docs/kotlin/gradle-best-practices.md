[//]: # (title: Gradle 最佳做法)

[Gradle](https://docs.gradle.org/current/userguide/userguide.html) 是一种构建系统，许多 Kotlin 项目都使用它来自动化和管理构建流程。

充分利用 Gradle 至关重要，它有助于减少管理和等待构建的时间，从而将更多时间用于编写代码。在此，我们提供了一套最佳做法，分为两个关键领域：项目的**组织**与**优化**。

## 组织 {id="organize"}

本节重点介绍如何组织 Gradle 项目结构，以提高清晰度、可维护性和可扩展性。

### 使用 Kotlin DSL {id="use-kotlin-dsl"}

使用 Kotlin DSL 代替传统的 Groovy DSL。这样可以避免学习另一门语言，并获得严格类型的优势。严格类型使 IDE 能够为重构和自动补全提供更好的支持，从而提高开发效率。

有关更多信息，请参阅 [Gradle 的 Kotlin DSL 入门指南](https://docs.gradle.org/current/userguide/kotlin_dsl.html)。

阅读 Gradle 的[博客](https://blog.gradle.org/kotlin-dsl-is-now-the-default-for-new-gradle-builds)，了解 Kotlin DSL 成为 Gradle 构建默认设置的相关内容。

### 使用版本目录 {id="use-a-version-catalog"}

在 `libs.versions.toml` 文件中使用版本目录 (version catalog) 来集中管理依赖项。这使你能够跨项目一致地定义和复用版本、库以及插件。

```toml
[versions]
kotlinxCoroutines = "%coroutinesVersion%"

[libraries]
kotlinxCoroutines = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "kotlinxCoroutines" }
```

在 `build.gradle.kts` 文件中添加以下依赖项：

```kotlin
dependencies {
    implementation(libs.kotlinxCoroutines)
}
```

在 Gradle 文档中详细了解[依赖项管理基础知识](https://docs.gradle.org/current/userguide/dependency_management_basics.html#version_catalog)。

### 使用约定插件 {id="use-convention-plugins"}

<primary-label ref="advanced"/>

使用约定插件在多个构建文件之间封装和复用通用构建逻辑。将共享配置移动到插件中有助于简化构建脚本并实现模块化。

虽然初始设置可能比较耗时，但一旦完成，维护和添加新的构建逻辑就会变得轻而易举。

在 Gradle 文档中详细了解[约定插件](https://docs.gradle.org/current/userguide/plugins.html#sec:convention_plugins)。

## 优化 {id="optimize"}

本节提供了提高 Gradle 构建性能和效率的策略。

### 使用本地构建缓存 {id="use-local-build-cache"}

使用本地构建缓存，通过复用其他构建生成的输出来节省时间。构建缓存可以从你之前已创建的任何早期构建中检索输出。

在 Gradle 文档中详细了解其[构建缓存](https://docs.gradle.org/current/userguide/build_cache.html)。

### 使用配置缓存 {id="use-configuration-cache"}

> 配置缓存目前尚未支持所有 Gradle 核心插件。有关最新信息，请参阅 Gradle 的[受支持插件列表](https://docs.gradle.org/current/userguide/configuration_cache_status.html#config_cache:plugins:core)。
>
{style="note"}

使用配置缓存可以通过缓存配置阶段的结果并在后续构建中复用，从而显著提高构建性能。如果 Gradle 检测到构建配置或相关依赖项没有更改，就会跳过配置阶段。

配置缓存还可以让单个项目内的独立任务并行执行，这可以进一步提高构建性能。此外，它会隐式启用 `org.gradle.parallel` 属性，允许不同项目之间的任务[并行执行](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)。

在 [Gradle 文档](https://docs.gradle.org/current/userguide/configuration_cache.html)中详细了解配置缓存。

### 缩短针对多个目标的构建时间 {id="improve-build-times-for-multiple-targets"}

当你的多平台项目包含多个目标时，诸如 `build` 和 `assemble` 等任务会针对每个目标多次编译相同的代码，导致编译时间变长。

如果你正在针对特定平台进行活跃开发和测试，请改为运行对应的 `linkDebug*` 任务。

有关更多信息，请参阅[缩短编译时间的提示](native-improving-compilation-time.md#gradle-configuration)。

### 从 kapt 迁移至 KSP {id="migrate-from-kapt-to-ksp"}

如果你使用的库依赖于 [kapt](kapt.md) 编译器插件，请检查是否可以改用 [Kotlin 符号处理 (KSP) API](ksp-overview.md)。KSP API 通过减少注解处理时间来提升构建性能。KSP 比 kapt 更快、更高效，因为它直接处理源代码，而无需生成中介 Java 存根。

有关迁移步骤的指导，请参阅[迁移指南](ksp-kapt-migration.md)。

### 采用模块化 {id="use-modularization"}

<primary-label ref="advanced"/>

> 模块化仅对中大型项目有益。对于基于微服务架构的项目，它无法带来优势。
>
{style="note"}

使用模块化的项目结构来提高构建速度并简化并行开发。将项目构建为一个根项目和一个或多个子项目。如果更改仅影响其中一个子项目，Gradle 将仅重新构建该特定子项目。

```none
.
└── root-project/
    ├── settings.gradle.kts
    ├── app subproject/
    │   └── build.gradle.kts
    └── lib subproject/
        └── build.gradle.kts
```

在 Gradle 文档中详细了解[使用 Gradle 构建项目结构](https://docs.gradle.org/current/userguide/multi_project_builds.html)。

### 设置 CI/CD {id="set-up-ci-cd"}
<primary-label ref="advanced"/>

设置 CI/CD 流程，通过使用增量构建和缓存依赖项来大幅缩短构建时间。添加持久存储或使用远程构建缓存即可体验这些优势。这一过程并不一定耗时，因为诸如 [GitHub](https://github.com/features/actions) 等某些提供商几乎开箱即用地提供了此项服务。

探索 Gradle 社区关于[在持续集成系统中使用 Gradle](https://cookbook.gradle.org/ci/) 的指南。

### 使用远程构建缓存 {id="use-remote-build-cache"}
<primary-label ref="advanced"/>

与[本地构建缓存](#use-local-build-cache)一样，远程构建缓存通过复用其他构建的输出帮助你节省时间。它可以从任何人已经运行过的任何早期构建中检索任务输出，而不仅仅是最近一次构建。

远程构建缓存使用缓存服务器在不同构建之间共享任务输出。例如，在配备 CI/CD 服务器的开发环境中，服务器上的所有构建都会填充远程缓存。当你检出主分支以开发新功能时，可以立即使用增量构建。

请注意，较慢的网络连接可能会导致传输缓存结果比在本地运行任务还要慢。

在 Gradle 文档中详细了解其[构建缓存](https://docs.gradle.org/current/userguide/build_cache.html)。