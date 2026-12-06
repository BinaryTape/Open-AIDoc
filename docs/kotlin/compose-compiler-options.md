[//]: # (title: Compose 编译器选项 DSL)

Compose 编译器 Gradle 插件为各种编译器选项提供了 DSL。
你可以在应用该插件的模块的 `build.gradle.kts` 文件中，通过 `composeCompiler {}` 代码块来配置编译器。

你可以指定两类选项：

* 通用编译器设置，可根据需要在任意给定项目中启用或禁用。
* 用于启用或禁用新功能和实验性功能的功能标志（feature flags），这些功能最终将成为基线的一部分。

你可以在 Compose 编译器 Gradle 插件 API 参考中找到[可用通用设置列表](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-compiler-gradle-plugin-extension/)以及[受支持的功能标志列表](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)。

以下是一个配置示例：

```kotlin
composeCompiler {
    includeSourceInformation = true

    featureFlags = setOf(
        ComposeFeatureFlag.PausableComposition.disabled(),
        ComposeFeatureFlag.OptimizeNonSkippingGroups
    )
}
```

> Gradle 插件为若干 Compose 编译器选项提供了默认值，而这些选项在 Kotlin 2.0 之前只能手动指定。
> 例如，如果你使用 `freeCompilerArgs` 设置了其中的任何选项，Gradle 将报告选项重复错误。
>
{style="warning"}

## 功能标志的目的与用法 {id="purpose-and-use-of-feature-flags"}

功能标志被组织为一组单独的选项，以便随着新标志的不断推出和弃用，最大程度地减少对顶级属性的更改。

要启用默认禁用的功能标志，请将其指定在集合中，例如：

```kotlin
featureFlags = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups)
```

要禁用默认启用的功能标志，请对其调用 `disabled()` 函数，例如：

```kotlin
featureFlags = setOf(ComposeFeatureFlag.PausableComposition.disabled())
```

如果你直接配置 Compose 编译器，请使用以下语法向其传递功能标志：

```none
-P plugin:androidx.compose.compiler.plugins.kotlin:featureFlag=<flag name>
```

请参阅 Compose 编译器 Gradle 插件 API 参考中的[受支持的功能标志列表](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)。