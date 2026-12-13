[//]: # (title: Kotlin 2.2.x 兼容性指南)

_[保持语言现代](kotlin-evolution-principles.md)_与 _[舒适更新](kotlin-evolution-principles.md)_是 Kotlin 语言设计的核心原则。前者指出应当移除阻碍语言演进的语言结构，而后者则强调这种移除应事先充分沟通，以使代码迁移尽可能顺畅。

虽然大多数语言变更已经通过其他渠道（例如更新日志或编译器警告）公布，但本文档对它们进行了全面汇总，为从 Kotlin 2.1 迁移到 Kotlin 2.2 提供了完整的参考指南。

## 基本术语 {id="basic-terms"}

在本文档中，我们介绍了以下几种兼容性：

- _源码 (source)_：源码不兼容变更会导致以往能够正常编译（没有任何错误或警告）的代码无法再编译
- _二进制 (binary)_：如果两个二进制工件相互替换后不会导致加载或链接错误，则称它们是二进制兼容的
- _行为 (behavioral)_：如果同一程序在应用变更前后表现出不同的行为，则称该变更为行为不兼容

请注意，这些定义仅针对纯 Kotlin。从其他语言（例如 Java）角度看待 Kotlin 代码的兼容性不在本文档的讨论范围内。

## 语言 {id="language"}

### 在 `-language-version` 中停止对 1.6 和 1.7 的支持 {id="drop-support-in-language-version-for-1-6-and-1-7"}

> **问题**：[KT-71793](https://youtrack.jetbrains.com/issue/KT-71793)
>
> **组件**：编译器
>
> **不兼容变更类型**：源码
>
> **简要概述**：从 Kotlin 2.2 开始，编译器不再支持 [`-language-version=1.6`](compiler-reference.md#language-version-version) 或 `-language-version=1.7`。
> 这意味着不再支持早于 1.8 的语言功能集。不过，语言本身仍然完全向后兼容 Kotlin 1.0。
>
> **弃用周期**：
>
> - 2.1.0：针对 1.6 和 1.7 版本使用 `-language-version` 时报告警告
> - 2.2.0：针对 1.8 和 1.9 版本使用 `-language-version` 时报告警告；针对 1.6 和 1.7 版本将警告提升为错误

### 默认对带注解的 lambda 启用 invokedynamic {id="enable-invokedynamic-for-annotated-lambdas-by-default"}

> **问题**：[KTLC-278](https://youtrack.jetbrains.com/issue/KTLC-278)
>
> **组件**：核心语言
>
> **不兼容变更类型**：行为
>
> **简要概述**：带注解的 lambda 现在默认通过 `LambdaMetafactory` 使用 `invokedynamic`，使其行为与 Java lambda 保持一致。
> 这会影响依赖于从生成的 lambda 类中获取注解的反射代码。
> 要恢复到旧行为，请使用 `-Xindy-allow-annotated-lambdas=false` 编译器选项。
>
> **弃用周期**：
>
> - 2.2.0：默认对带注解的 lambda 启用 `invokedynamic`

### 在 K2 中禁止对展开类型中带有差异修饰符的类型别名进行构造函数调用和继承 {id="prohibit-constructor-call-and-inheritance-on-type-aliases-with-variance-in-expanded-types-in-k2"}

> **问题**：[KTLC-4](https://youtrack.jetbrains.com/issue/KTLC-4)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：K2 编译器不再支持对展开为使用了差异修饰符（例如 `out`）的类型的类型别名进行构造函数调用和继承。
> 这解决了解析中的不一致问题：此前直接使用原始类型不被允许，但通过类型别名进行同样的使用却被允许。
> 如需迁移，请在需要处显式使用原始类型。
>
> **弃用周期**：
>
> - 2.0.0：对展开为带有差异修饰符的类型的类型别名进行构造函数调用或超类型使用报告警告
> - 2.2.0：将警告提升为错误

### 禁止基于 Kotlin getter 生成的合成属性 {id="prohibit-synthetic-properties-from-kotlin-getters"}

> **问题**：[KTLC-272](https://youtrack.jetbrains.com/issue/KTLC-272)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：不再允许为在 Kotlin 中定义的 getter 生成合成属性。
> 这会影响 Java 类继承 Kotlin 类的情况，以及处理映射类型（例如 `java.util.LinkedHashSet`）的情况。
> 如需迁移，请将属性访问替换为直接调用相应的 getter 函数。
>
> **弃用周期**：
>
> - 2.0.0：对访问基于 Kotlin getter 创建的合成属性报告警告
> - 2.2.0：将警告提升为错误

### 更改 JVM 上接口函数的默认方法生成行为 {id="change-default-method-generation-for-interface-functions-on-jvm"}

> **问题**：[KTLC-269](https://youtrack.jetbrains.com/issue/KTLC-269)
>
> **组件**：核心语言
>
> **不兼容变更类型**：二进制
>
> **简要概述**：除非另有配置，否则接口中声明的函数现在将编译为 JVM 默认方法。
> 当不相关的超类型定义了冲突的实现时，这可能会导致 Java 代码中出现编译错误。
> 该行为由稳定的 `-jvm-default` 编译器选项控制，该选项替代了现已弃用的 `-Xjvm-default` 选项。
> 要恢复以前仅在 `DefaultImpls` 类和子类中生成默认实现的行为，请使用 `-jvm-default=disable`。
>
> **弃用周期**：
>
> - 2.2.0：`-jvm-default` 编译器选项默认设置为 `enable`

### 禁止在注解属性上使用以字段为目标的注解 {id="forbid-field-targeted-annotations-on-annotation-properties"}

> **问题**：[KTLC-7](https://youtrack.jetbrains.com/issue/KTLC-7)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：不再允许在注解属性上使用以字段为目标的注解。
> 尽管这些注解没有任何可观察到的效果，但该变更可能会影响依赖它们的自定义 IR 插件。
> 如需迁移，请从属性中移除以字段为目标的注解。
>
> **弃用周期**：
>
> - 2.1.0：在注解属性上弃用 `@JvmField` 注解并报告警告
> - 2.1.20：对注解属性上的所有以字段为目标的注解报告警告
> - 2.2.0：将警告提升为错误

### 禁止在类型别名中使用 reified 类型形参 {id="forbid-reified-type-parameters-in-type-aliases"}

> **问题**：[KTLC-5](https://youtrack.jetbrains.com/issue/KTLC-5)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：类型别名中的类型形参不再允许使用 `reified` 修饰符。
> 具化类型形参仅在内联函数中有效，因此在类型别名中使用它们没有任何效果。
> 如需迁移，请从 `typealias` 声明中移除 `reified` 修饰符。
>
> **弃用周期**：
>
> - 2.1.0：对类型别名中的 reified 类型形参报告警告
> - 2.2.0：将警告提升为错误

### 修正针对 `Number` 和 `Comparable` 的内联值类类型检查 {id="correct-type-checks-on-inline-value-classes-for-number-and-comparable"}

> **问题**：[KTLC-21](https://youtrack.jetbrains.com/issue/KTLC-21)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：在 `is` 和 `as` 检查中，内联值类不再被视为 `java.lang.Number` 或 `java.lang.Comparable` 的实现者。
> 此前，当应用于装箱内联类时，这些检查会返回错误的结果。
> 该优化现在仅适用于基本类型及其包装器。
>
> **弃用周期**：
>
> - 2.2.0：启用新行为

### 禁止来自间接依赖的无法访问的泛型类型 {id="prohibit-inaccessible-generic-types-from-indirect-dependencies"}

> **问题**：[KTLC-3](https://youtrack.jetbrains.com/issue/KTLC-3)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：当使用来自间接依赖且对编译器不可见的类型时，K2 编译器现在会报告错误。
> 这会影响 lambda 形参或泛型类型实参等情况，在这些情况下，所引用的类型由于缺少依赖而不可用。
>
> **弃用周期**：
>
> - 2.0.0：对 lambda 中无法访问的泛型类型以及选定的无法访问的泛型类型实参用法报告错误；对 lambda 中无法访问的非泛型类型以及表达式类型和超类型中无法访问的类型实参报告警告
> - 2.1.0：将 lambda 中无法访问的非泛型类型的警告提升为错误
> - 2.2.0：将表达式类型中无法访问的类型实参的警告提升为错误

### 强制对类型形参上界进行可见性检查 {id="enforce-visibility-checks-on-type-parameter-bounds"}

> **问题**：[KTLC-274](https://youtrack.jetbrains.com/issue/KTLC-274)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：函数和属性不能再使用可见性比声明本身更为严格的类型形参上界。
> 这可以防止间接暴露无法访问的类型；此前这种情况可以编译且不报错，但在某些情况下会导致运行时崩溃或 IR 验证错误。
>
> **弃用周期**：
>
> - 2.1.0：当类型形参的上界在声明的可见性作用域内不可见时报告警告
> - 2.2.0：将警告提升为错误

### 在非 private 内联函数中暴露 private 类型时报告错误 {id="report-errors-when-exposing-private-types-in-non-private-inline-functions"}

> **问题**：[KT-70916](https://youtrack.jetbrains.com/issue/KT-70916)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：不再允许从非 private 内联函数访问 private 类型、函数或属性。
> 如需迁移，可以避免引用 private 实体、将函数设为 private，或者移除 `inline` 修饰符。
> 请注意，移除 `inline` 会破坏二进制兼容性。
>
> **弃用周期**：
>
> - 2.2.0：从非 private 内联函数访问 private 类型或成员时报告错误

### 禁止在用作形参默认值的 lambda 中使用非局部返回 {id="forbid-non-local-returns-in-lambdas-used-as-parameter-s-default-value"}

> **问题**：[KTLC-286](https://youtrack.jetbrains.com/issue/KTLC-286)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：在用作形参默认值的 lambda 中不再允许使用非局部 return 语句。
> 这种模式此前可以编译，但会导致运行时崩溃。如需迁移，请重写 lambda 以避免非局部返回，或者将该逻辑移到默认值之外。
>
> **弃用周期**：
>
> - 2.2.0：对用作形参默认值的 lambda 中的非局部返回报告错误

## 标准库 {id="standard-library"}

### 弃用 `kotlin.native.Throws` {id="deprecate-kotlin-native-throws"}

> **问题**：[KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **组件**：Kotlin/Native
>
> **不兼容变更类型**：源码
>
> **简要概述**：`kotlin.native.Throws` 已被弃用；请改用通用的 [`kotlin.Throws`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-throws/) 注解。
>
> **弃用周期**：
>
> - 1.9.0：使用 `kotlin.native.Throws` 时报告警告
> - 2.2.0：将警告提升为错误

### 弃用 `AbstractDoubleTimeSource` {id="deprecate-abstractdoubletimesource"}

> **问题**：[KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：源码
>
> **简要概述**：`AbstractDoubleTimeSource` 已被弃用；请改用 [`AbstractLongTimeSource`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/-abstract-long-time-source/)。
>
> **弃用周期**：
>
> - 1.8.20：使用 `AbstractDoubleTimeSource` 时报告警告
> - 2.2.0：将警告提升为错误

## 工具 {id="tools"}

### 修正 `KotlinCompileTool` 中的 `setSource()` 函数以替换源文件 {id="correct-setsource-function-in-kotlincompiletool-to-replace-sources"}

> **问题**：[KT-59632](https://youtrack.jetbrains.com/issue/KT-59632)
>
> **组件**：Gradle
>
> **不兼容变更类型**：行为
>
> **简要概述**：[`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#) 接口中的 [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 函数现在会替换已配置的源，而不是向其中追加源。
> 如果希望在不替换现有源的情况下添加源，请使用 [`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 函数。
>
> **弃用周期**：
>
> - 2.2.0：启用新行为

### 弃用 `KotlinCompilationOutput#resourcesDirProvider` 属性 {id="deprecate-kotlincompilationoutput-resourcesdirprovider-property"}

> **问题**：[KT-70620](https://youtrack.jetbrains.com/issue/KT-70620)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`KotlinCompilationOutput#resourcesDirProvider` 属性已被弃用。
> 请改在 Gradle 构建脚本中使用 [`KotlinSourceSet.resources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/resources.html) 来添加额外的资源目录。
>
> **弃用周期**：
>
> - 2.1.0：弃用 `KotlinCompilationOutput#resourcesDirProvider` 并报告警告
> - 2.2.0：将警告提升为错误

### 弃用 `BaseKapt.annotationProcessorOptionProviders` 属性 {id="deprecate-basekapt-annotationprocessoroptionproviders-property"}

> **问题**：[KT-58009](https://youtrack.jetbrains.com/issue/KT-58009)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：[`BaseKapt.annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) 属性已被弃用，取而代之的是 `BaseKapt.annotationProcessorOptionsProviders`，后者接受 `ListProperty<CommandLineArgumentProvider>` 而非 `MutableList<Any>`。
> 这明确定义了预期的元素类型，并防止因添加错误元素（例如嵌套列表）而导致的运行时故障。
> 如果当前代码将列表作为单个元素添加，请将 `add()` 函数替换为 `addAll()` 函数。
>
> **弃用周期**：
>
> - 2.2.0：在 API 中强制使用新类型

### 弃用 `kotlin-android-extensions` 插件 {id="deprecate-kotlin-android-extensions-plugin"}

> **问题**：[KT-72341](https://youtrack.jetbrains.com/issue/KT-72341/)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`kotlin-android-extensions` 插件已被弃用。请改用独立的插件 [`kotlin-parcelize`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize) 作为 `Parcelable` 实现生成器，并使用 Android Jetpack 的[视图绑定 (view binding)](https://developer.android.com/topic/libraries/view-binding) 替代合成视图。
>
> **弃用周期**：
>
> - 1.4.20：该插件已被弃用
> - 2.1.20：引入配置错误，且不再执行任何插件代码
> - 2.2.0：移除插件代码
> - 2.4.0：移除插件 ID

### 弃用 `kotlinOptions` DSL {id="deprecate-kotlinoptions-dsl"}

> **问题**：[KT-54110](https://youtrack.jetbrains.com/issue/KT-54110)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：通过 `kotlinOptions` DSL 及相关的 `KotlinCompile<KotlinOptions>` 任务接口配置编译器选项的功能已被弃用，取而代之的是新的 `compilerOptions` DSL。
> 作为此弃用的一部分，`kotlinOptions` 接口中的所有属性现在也都被单独标记为已弃用。
> 如需迁移，请使用 `compilerOptions` DSL 来配置编译器选项。有关迁移指引，请参阅[从 `kotlinOptions {}` 迁移到 `compilerOptions {}`](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)。
>
> **弃用周期**：
>
> - 2.0.0：对 `kotlinOptions` DSL 报告警告
> - 2.2.0：将警告提升为错误，并弃用 `kotlinOptions` 中的所有属性

### 移除 `kotlin.incremental.useClasspathSnapshot` 属性 {id="remove-kotlin-incremental-useclasspathsnapshot-property"}

> **问题**：[KT-62963](https://youtrack.jetbrains.com/issue/KT-62963)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：移除 `kotlin.incremental.useClasspathSnapshot` Gradle 属性。
> 该属性用于控制已弃用的基于 JVM 历史记录的增量编译模式，该模式已被自 Kotlin 1.8.20 起默认启用的基于类路径的方法所取代。
>
> **弃用周期**：
>
> - 2.0.20：弃用 `kotlin.incremental.useClasspathSnapshot` 属性并报告警告
> - 2.2.0：移除该属性

### Kotlin 脚本功能的弃用 {id="deprecations-to-kotlin-scripting"}

> **问题**：[KT-71685](https://youtrack.jetbrains.com/issue/KT-71685)、[KT-75632](https://youtrack.jetbrains.com/issue/KT-75632/)、[KT-76196](https://youtrack.jetbrains.com/issue/KT-76196/)。
>
> **组件**：脚本
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 2.2.0 弃用了对以下内容的支持：
>   * REPL
>   * JSR-223：鉴于该 [JSR](https://jcp.org/en/jsr/detail?id=223) 已处于 **Withdrawn（已撤回）** 状态。JSR-223 实现仍可在语言版本 1.9 下继续工作，但未来没有迁移到 K2 编译器的计划。
>   * `KotlinScriptMojo` Maven 插件。如果继续使用它，将会看到编译器警告。
>
> 欲了解更多信息，请参阅我们的[博客文章](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/)。
>
> **弃用周期**：
>
> - 2.1.0：弃用 `kotlinc` 中的 REPL 并报告警告
> - 2.2.0：弃用 JSR-223，支持可通过切换到语言版本 1.9 来恢复；弃用 `KotlinScriptMojo` Maven 插件
> - 2.4.0：移除通过 `KotlinScriptMojo` Maven 插件执行 Kotlin 脚本的功能

### 弃用消除歧义分类器属性 {id="deprecate-disambiguation-classifier-properties"}

> **问题**：[KT-58231](https://youtrack.jetbrains.com/issue/KT-58231)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：过去用于控制 Kotlin Gradle 插件如何消除源集名称与 IDE 导入歧义的选项已过时。因此，`KotlinTarget` 接口中的以下属性现已弃用：
>
> * `useDisambiguationClassifierAsSourceSetNamePrefix`
> * `overrideDisambiguationClassifierOnIdeImport`
>
> **弃用周期**：
>
> - 2.0.0：使用这些 Gradle 属性时报告警告
> - 2.1.0：将此警告提升为错误
> - 2.2.0：移除这些 Gradle 属性

### 弃用 commonization 参数 {id="deprecate-commonization-parameters"}

> **问题**：[KT-75161](https://youtrack.jetbrains.com/issue/KT-75161)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin Gradle 插件中实验性 commonization 模式的形参已被弃用。
> 这些形参可能会生成无效的编译工件并将其缓存。如需删除受影响的工件：
>
> 1. 从 `gradle.properties` 文件中移除以下选项：
>
>    ```none
>    kotlin.mpp.enableOptimisticNumberCommonization
>    kotlin.mpp.enablePlatformIntegerCommonization
>    ```
>
> 2. 清理 `~/.konan/*/klib/commonized` 目录中的 commonization 缓存，或运行以下命令： 
>
>    ```bash
>    ./gradlew cleanNativeDistributionCommonization
>    ```
>
> **弃用周期**：
>
> - 2.2.0：弃用 commonization 形参并报错
> - 2.2.20：移除 commonization 形参

### 弃用对旧版元数据编译的支持 {id="deprecate-support-for-legacy-metadata-compilation"}

> **问题**：[KT-61817](https://youtrack.jetbrains.com/issue/KT-61817)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：过去用于设置层次结构并在通用源集与中间源集之间创建中间源集的选项已过时。
> 移除了以下编译器选项：
> 
> * `isCompatibilityMetadataVariantEnabled`
> * `withGranularMetadata`
> * `isKotlinGranularMetadataEnabled`
>
> **弃用周期**：
>
> - 2.2.0：从 Kotlin Gradle 插件中移除这些编译器选项

### 弃用 `KotlinCompilation.source` API {id="deprecate-kotlincompilation-source-api"}

> **问题**：[KT-64991](https://youtrack.jetbrains.com/issue/KT-64991)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：允许将 Kotlin 源集直接添加到 Kotlin 编译的 `KotlinCompilation.source` API 访问已被弃用。
>
> **弃用周期**：
>
> - 1.9.0：使用 `KotlinCompilation.source` 时报告警告
> - 1.9.20：将此警告提升为错误
> - 2.2.0：从 Kotlin Gradle 插件中移除 `KotlinCompilation.source`；尝试使用它会导致构建脚本编译期间出现“unresolved reference”错误

### 弃用目标预设 (target presets) API {id="deprecate-target-presets-apis"}

> **问题**：[KT-71698](https://youtrack.jetbrains.com/issue/KT-71698)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin Multiplatform 目标的目标预设已过时；类似 `jvm()` 或 `iosSimulatorArm64()` 的目标 DSL 函数现在已覆盖相同用例。所有与 presets 相关的 API 均已被弃用：
> 
> * `org.jetbrains.kotlin.gradle.dsl.KotlinMultiplatformExtension` 中的 `presets` 属性
> * `org.jetbrains.kotlin.gradle.plugin.KotlinTargetPreset` 接口及其所有继承者
> * `fromPreset` 重载
>
> **弃用周期**：
>
> - 1.9.20：对 presets 相关 API 的任何使用报告警告
> - 2.0.0：将此警告提升为错误
> - 2.2.0：从 Kotlin Gradle 插件的公共 API 中移除 presets 相关 API；仍在使用它的源码将因“unresolved reference”错误而失败，而二进制文件（例如 Gradle 插件）可能会发生链接错误，除非针对最新版本的 Kotlin Gradle 插件重新编译

### 弃用 Apple 目标快捷方法 {id="deprecate-apple-target-shortcuts"}

> **问题**：[KT-70615](https://youtrack.jetbrains.com/issue/KT-70615)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin Multiplatform DSL 中的 `ios()`、`watchos()` 和 `tvos()` 目标快捷方法已被弃用。这些快捷方法最初设计用于为 Apple 目标部分创建源集层次结构。Kotlin Multiplatform Gradle 插件现在提供了内置的层次结构模板。无需使用快捷方法，只需指定目标列表，插件就会自动为其设置中间源集。
>
> **弃用周期**：
>
> - 1.9.20：使用目标快捷方法时报告警告；改为默认启用默认层次结构模板
> - 2.1.0：使用目标快捷方法时报告错误
> - 2.2.0：从 Kotlin Multiplatform Gradle 插件中移除目标快捷方法 DSL

### 弃用 `publishAllLibraryVariants()` 函数 {id="deprecate-publishalllibraryvariants-function"}

> **问题**：[KT-60623](https://youtrack.jetbrains.com/issue/KT-60623)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`publishAllLibraryVariants()` 函数已被弃用。它最初设计用于为 Android 目标发布所有构建变体。目前不推荐这种方式，因为它可能会引发变体解析问题，尤其是在使用多种变种 (flavor) 和构建类型时。请改用指定构建变体的 `publishLibraryVariants()` 函数。
>
> **弃用周期**：
>
> - 2.2.0：弃用 `publishAllLibraryVariants()`

### 弃用 `android` 目标 {id="deprecate-android-target"}

> **问题**：[KT-71608](https://youtrack.jetbrains.com/issue/KT-71608)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：当前 Kotlin DSL 中的 `android` 目标名称已被弃用。请改用 `androidTarget`。
>
> **弃用周期**：
>
> - 1.9.0：在 Kotlin Multiplatform 项目中使用 `android` 名称时引入弃用警告
> - 2.1.0：将此警告提升为错误
> - 2.2.0：从 Kotlin Multiplatform Gradle 插件中移除 `android` 目标 DSL

### 弃用 `CInteropProcess` 中的 `konanVersion` {id="deprecate-konanversion-in-cinteropprocess"}

> **问题**：[KT-71069](https://youtrack.jetbrains.com/issue/KT-71069)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`CInteropProcess` 任务中的 `konanVersion` 属性已被弃用。
> 请改用 `CInteropProcess.kotlinNativeVersion`。
>
> **弃用周期**：
>
> - 2.1.0：使用 `konanVersion` 属性时报告警告
> - 2.2.0：将此警告提升为错误
> - 2.3.0：从 Kotlin Gradle 插件中移除 `konanVersion` 属性

### 弃用 `CInteropProcess` 中的 `destinationDir` {id="deprecate-destinationdir-in-cinteropprocess"}

> **问题**：[KT-71068](https://youtrack.jetbrains.com/issue/KT-71068)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`CInteropProcess` 任务中的 `destinationDir` 属性已被弃用。
> 请改用 `CInteropProcess.destinationDirectory.set()` 函数。
>
> **弃用周期**：
>
> - 2.1.0：使用 `destinationDir` 属性时报告警告
> - 2.2.0：将此警告提升为错误
> - 2.3.0：从 Kotlin Gradle 插件中移除 `destinationDir` 属性

### 弃用 `kotlinArtifacts` API {id="deprecate-kotlinartifacts-api"}

> **问题**：[KT-74953](https://youtrack.jetbrains.com/issue/KT-74953)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：实验性 `kotlinArtifacts` API 已被弃用。请使用 Kotlin Gradle 插件中提供的当前 DSL 来[构建最终原生二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。
> 如果该方案不足以满足迁移需求，请在[此 YouTrack 问题](https://youtrack.jetbrains.com/issue/KT-74953)中留言反馈。
>
> **弃用周期**：
>
> - 2.2.0：使用 `kotlinArtifacts` API 时报告警告
> - 2.3.0：将此警告提升为错误