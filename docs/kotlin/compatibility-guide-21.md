[//]: # (title: Kotlin 2.1.x 兼容性指南)

_[保持语言现代性](kotlin-evolution-principles.md)_与_[舒适的更新](kotlin-evolution-principles.md)_是 Kotlin 语言设计的基本原则。前者指阻碍语言演进的语言结构应当被移除，而后者指这种移除应事先进行充分沟通，以使代码迁移尽可能顺畅。

虽然大多数语言变更已通过其他渠道公布（例如更新更新日志或编译器警告），但本文档对它们进行了全面总结，为从 Kotlin 2.0 迁移到 Kotlin 2.1 提供完整参考。

## 基本术语 {id="basic-terms"}

在本文档中，我们介绍了以下几种兼容性：

- _源码 (source)_：源码不兼容变更会导致过去可以正常编译（无错误或警告）的代码无法再编译
- _二进制 (binary)_：如果两个二进制构件相互替换不会导致加载或链接错误，则称它们是二进制兼容的
- _行为 (behavioral)_：如果同一程序在应用变更前后表现出不同的行为，则称该变更为行为不兼容

请注意，这些定义仅适用于纯 Kotlin。从其他语言（例如 Java）的角度来看的 Kotlin 代码兼容性不在本文档的讨论范围之内。

## 语言 {id="language"}

### 移除语言版本 1.4 与 1.5 {id="remove-language-versions-1-4-and-1-5"}

> **问题**：[KT-60521](https://youtrack.jetbrains.com/issue/KT-60521)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 2.1 引入了语言版本 2.1，并移除了对语言版本 1.4 和 1.5 的支持。语言版本 1.6 和 1.7 已弃用。
>
> **弃用周期**：
>
> - 1.6.0：针对语言版本 1.4 报告警告
> - 1.9.0：针对语言版本 1.5 报告警告
> - 2.1.0：针对语言版本 1.6 和 1.7 报告警告；针对语言版本 1.4 和 1.5 将警告提升为错误

### 更改 Kotlin/Native 上的 typeOf() 函数行为 {id="change-the-typeof-function-behavior-on-kotlin-native"}

> **问题**：[KT-70754](https://youtrack.jetbrains.com/issue/KT-70754)
>
> **组件**：核心语言
>
> **不兼容变更类型**：行为
>
> **简要概述**：Kotlin/Native 上的 `typeOf()` 函数行为已与 Kotlin/JVM 保持一致，以确保跨平台的一致性。
>
> **弃用周期**：
>
> - 2.1.0：对齐 Kotlin/Native 上的 `typeOf()` 函数行为

### 禁止通过类型形参界限公开类型 {id="prohibit-exposing-types-through-type-parameters-bounds"}

> **问题**：[KT-69653](https://youtrack.jetbrains.com/issue/KT-69653)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：现在禁止通过类型形参界限公开可见性较低的类型，解决了类型可见性规则中的不一致问题。此变更确保类型形参的界限遵循与类相同的可见性规则，从而防止 JVM 中的 IR 验证错误等问题。
>
> **弃用周期**：
>
> - 2.1.0：对通过可见性较低的类型形参界限公开类型报告警告
> - 2.2.0：将警告提升为错误

### 禁止继承同名的抽象 var 属性和 val 属性 {id="prohibit-inheriting-an-abstract-var-property-and-a-val-property-with-the-same-name"}

> **问题**：[KT-58659](https://youtrack.jetbrains.com/issue/KT-58659)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：如果一个类从接口继承了一个抽象 `var` 属性，并从超类继承了一个同名的 `val` 属性，现在会触发编译错误。这解决了在此类情况下因缺少 setter 而导致的运行时崩溃。
>
> **弃用周期**：
>
> - 2.1.0：当类从接口继承抽象 `var` 属性并从超类继承同名 `val` 属性时报告警告（或在渐进模式下报告错误）
> - 2.2.0：将警告提升为错误

### 访问未初始化的枚举条目时报错 {id="report-error-when-accessing-uninitialized-enum-entries"}

> **问题**：[KT-68451](https://youtrack.jetbrains.com/issue/KT-68451)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：在枚举类或条目初始化期间访问未初始化的枚举条目时，编译器现在会报错。这使得该行为与成员属性初始化规则保持一致，防止运行时异常并确保逻辑一致。
>
> **弃用周期**：
>
> - 2.1.0：访问未初始化的枚举条目时报错

### K2 智能转换传播的变更 {id="changes-in-k2-smart-cast-propagation"}

> **问题**：[KTLC-34](https://youtrack.jetbrains.com/issue/KTLC-34)
>
> **组件**：核心语言
>
> **不兼容变更类型**：行为
>
> **简要概述**：K2 编译器更改了智能转换传播的行为，针对推断变量（如 `val x = y`）引入了类型信息的双向传播。显式类型的变量（如 `val x: T = y`）不再传播类型信息，以确保更严格地遵循声明的类型。
>
> **弃用周期**：
>
> - 2.1.0：启用新行为

### 修正 Java 子类中重写成员扩展属性的处理 {id="correct-the-handling-of-member-extension-property-overrides-in-java-subclasses"}

> **问题**：[KTLC-35](https://youtrack.jetbrains.com/issue/KTLC-35)
>
> **组件**：核心语言
>
> **不兼容变更类型**：行为
>
> **简要概述**：由 Java 子类重写的成员扩展属性的 getter 现在在子类作用域中隐藏，使其行为与常规 Kotlin 属性保持一致。
>
> **弃用周期**：
>
> - 2.1.0：启用新行为

### 修正重写 protected val 的 var 属性的 getter 和 setter 的可见性对齐 {id="correct-visibility-alignment-for-getters-and-setters-of-var-properties-overriding-a-protected-val"}

> **问题**：[KTLC-36](https://youtrack.jetbrains.com/issue/KTLC-36)
>
> **组件**：核心语言
>
> **不兼容变更类型**：二进制
> 
> **简要概述**：重写 `protected val` 属性的 `var` 属性的 getter 和 setter 的可见性现在保持一致，两者都继承被重写的 `val` 属性的可见性。
>
> **弃用周期**：
>
> - 2.1.0：在 K2 中强制 getter 和 setter 的可见性一致；K1 不受影响

### 将 JSpecify 为 null 性不匹配诊断的严重级别提升为错误 {id="raise-severity-of-jspecify-nullability-mismatch-diagnostics-to-errors"}

> **问题**：[KTLC-11](https://youtrack.jetbrains.com/issue/KTLC-11)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：来自 `org.jspecify.annotations`（例如 `@NonNull`、`@Nullable` 和 `@NullMarked`）的为 null 性不匹配现在被视为错误而不是警告，从而对 Java 互操作性强制执行更严格的类型安全。要调整这些诊断的严重级别，请使用 `-Xnullability-annotations` 编译器选项。
>
> **弃用周期**：
>
> - 1.6.0：对潜在的为 null 性不匹配报告警告
> - 1.8.20：将警告扩展到特定的 JSpecify 注解，包括：`@Nullable`、`@NullnessUnspecified`、`@NullMarked`，以及 `org.jspecify.nullness` 中的旧版注解（JSpecify 0.2 及更早版本）
> - 2.0.0：添加对 `@NonNull` 注解的支持
> - 2.1.0：将 JSpecify 注解的默认模式更改为 `strict`，将警告转换为错误；使用 `-Xnullability-annotations=@org.jspecify.annotations:warning` 或 `-Xnullability-annotations=@org.jspecify.annotations:ignore` 可覆盖默认行为

### 更改重载解析以在歧义情况下优先选择扩展函数而非 invoke 调用 {id="change-overload-resolution-to-prioritize-extension-functions-over-invoke-calls-in-ambiguous-cases"}

> **问题**：[KTLC-37](https://youtrack.jetbrains.com/issue/KTLC-37)
>
> **组件**：核心语言
>
> **不兼容变更类型**：行为
> 
> **简要概述**：在歧义情况下，重载解析现在始终优先选择扩展函数而非 invoke 调用。这解决了局部函数和属性解析逻辑中的不一致问题。此变更仅在重新编译后生效，不影响预编译的二进制文件。
>
> **弃用周期**：
>
> - 2.1.0：对于具有匹配签名的扩展函数，更改重载解析以始终优先选择扩展函数而非 `invoke` 调用；此变更仅在重新编译后生效，不影响预编译的二进制文件

### 禁止在 JDK 函数式接口的 SAM 构造函数中的 lambda 表达式返回可空值 {id="prohibit-returning-nullable-values-from-lambdas-in-sam-constructors-of-jdk-function-interfaces"}

> **问题**：[KTLC-42](https://youtrack.jetbrains.com/issue/KTLC-42)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
> 
> **简要概述**：如果指定的类型实参不可空，在 JDK 函数式接口的 SAM 构造函数中从 lambda 表达式返回可空值现在会触发编译错误。这解决了为 null 性不匹配可能导致运行时异常的问题，确保了更严格的类型安全。
>
> **弃用周期**：
>
> - 2.0.0：针对 JDK 函数式接口的 SAM 构造函数中的可空返回值报告弃用警告
> - 2.1.0：默认启用新行为

### 修正 Kotlin/Native 中私有成员与公共成员冲突的处理 {id="correct-handling-of-private-members-conflicting-with-public-members-in-kotlin-native"}

> **问题**：[KTLC-43](https://youtrack.jetbrains.com/issue/KTLC-43)
>
> **组件**：核心语言
>
> **不兼容变更类型**：行为
> 
> **简要概述**：在 Kotlin/Native 中，私有成员不再重写超类中的公共成员或与之冲突，行为与 Kotlin/JVM 保持一致。这解决了重写解析中的不一致，并消除了由单独编译引起的意外行为。
>
> **弃用周期**：
>
> - 2.1.0：Kotlin/Native 中的私有函数和属性不再重写或影响超类中的公共成员，与 JVM 行为保持一致

### 禁止在公共内联函数中访问私有运算符函数 {id="forbid-access-to-private-operator-functions-in-public-inline-functions"}

> **问题**：[KTLC-71](https://youtrack.jetbrains.com/issue/KTLC-71)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：公共内联函数中不能再访问诸如 `getValue()`、`setValue()`、`provideDelegate()`、`hasNext()` 以及 `next()` 等私有运算符函数。
>
> **弃用周期**：
>
> - 2.0.0：针对在公共内联函数中访问私有运算符函数报告弃用警告
> - 2.1.0：将警告提升为错误

### 禁止向带有 @UnsafeVariance 注解的不变类型形参传递无效实参 {id="prohibit-passing-invalid-arguments-to-invariant-parameters-annotated-with-unsafevariance"}

> **问题**：[KTLC-72](https://youtrack.jetbrains.com/issue/KTLC-72)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：编译器在类型检查期间现在会忽略 `@UnsafeVariance` 注解，对不变类型形参强制执行更严格的类型安全。这可以防止依赖 `@UnsafeVariance` 绕过预期类型检查的无效调用。
>
> **弃用周期**：
>
> - 2.1.0：激活新行为

### 对警告级 Java 类型的错误级可空实参报告为 null 性错误 {id="report-nullability-errors-for-error-level-nullable-arguments-of-warning-level-java-types"}

> **问题**：[KTLC-100](https://youtrack.jetbrains.com/issue/KTLC-100)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：当警告级可空类型包含具有更严格的错误级为 null 性的类型实参时，编译器现在会检测 Java 方法中的为 null 性不匹配。这确保了先前在类型实参中被忽略的错误能够被正确报告。
>
> **弃用周期**：
>
> - 2.0.0：针对具有更严格类型实参的 Java 方法中的为 null 性不匹配报告弃用警告
> - 2.1.0：将警告提升为错误

### 报告对不可访问类型的隐式使用 {id="report-implicit-usages-of-inaccessible-types"}

> **问题**：[KTLC-3](https://youtrack.jetbrains.com/issue/KTLC-3)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：编译器现在会报告在函数字面值和类型实参中对不可访问类型的使用，从而防止因类型信息不完整而导致的编译和运行时失败。
>
> **弃用周期**：
>
> - 2.0.0：针对形参或接收者为不可访问非泛型类型的函数字面值，以及带有不可访问类型实参的类型报告警告；在特定场景下，针对形参或接收者为不可访问泛型类型的函数字面值，以及带有不可访问泛型类型实参的类型报告错误
> - 2.1.0：针对形参和接收者为不可访问非泛型类型的函数字面值，将警告提升为错误
> - 2.2.0：针对带有不可访问类型实参的类型，将警告提升为错误

## 标准库 {id="standard-library"}

### 弃用针对 Char 和 String 的区域设置敏感的大小写转换函数 {id="deprecate-locale-sensitive-case-conversion-functions-for-char-and-string"}

> **问题**：[KT-43023](https://youtrack.jetbrains.com/issue/KT-43023)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：源码
>
> **简要概述**：在其他 Kotlin 标准库 API 中，针对 `Char` 和 `String` 的区域设置敏感的大小写转换函数（例如 `Char.toUpperCase()` 和 `String.toLowerCase()`）已被弃用。请将其替换为与区域设置无关的替代方案（如 `String.lowercase()`），或显式指定区域设置以实现区域敏感行为（如 `String.lowercase(Locale.getDefault())`）。
>
> 有关 Kotlin 2.1.0 中已弃用的 Kotlin 标准库 API 的完整列表，请参阅 [KT-71628](https://youtrack.jetbrains.com/issue/KT-71628)。
>
> **弃用周期**：
>
> - 1.4.30：引入与区域设置无关的替代项作为实验性 API
> - 1.5.0：弃用区域设置敏感的大小写转换函数并报告警告
> - 2.1.0：将警告提升为错误

### 移除 kotlin-stdlib-common JAR 构件 {id="remove-kotlin-stdlib-common-jar-artifact"}

> **问题**：[KT-62159](https://youtrack.jetbrains.com/issue/KT-62159)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：二进制
>
> **简要概述**：此前用于旧版多平台声明元数据的 `kotlin-stdlib-common.jar` 构件已被弃用，并被作为公共多平台声明元数据标准格式的 `.klib` 文件所取代。此变更不影响主 `kotlin-stdlib.jar` 或 `kotlin-stdlib-all.jar` 构件。
>
> **弃用周期**：
>
> - 2.1.0：弃用并移除 `kotlin-stdlib-common.jar` 构件

### 弃用 appendln() 改用 appendLine() {id="deprecate-appendln-in-favor-of-appendline"}

> **问题**：[KTLC-27](https://youtrack.jetbrains.com/issue/KTLC-27)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：源码
>
> **简要概述**：`StringBuilder.appendln()` 已被弃用，建议改用 `StringBuilder.appendLine()`。
>
> **弃用周期**：
>
> - 1.4.0：`appendln()` 函数已弃用；使用时报告警告
> - 2.1.0：将警告提升为错误

### 弃用 Kotlin/Native 中与冻结相关的 API {id="deprecate-freezing-related-apis-in-kotlin-native"}

> **问题**：[KT-69545](https://youtrack.jetbrains.com/issue/KT-69545)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin/Native 中此前标记有 `@FreezingIsDeprecated` 注解的冻结相关 API 现已弃用。这与引入新的内存管理器保持一致，该内存管理器消除了为线程共享而冻结对象的需求。有关迁移详情，请参阅 [Kotlin/Native 迁移指南](native-migration-guide.md#update-your-code)。
>
> **弃用周期**：
>
> - 1.7.20：弃用冻结相关 API 并报告警告
> - 2.1.0：将警告提升为错误

### 将 Map.Entry 行为更改为发生结构性修改时快速失败 (fail-fast) {id="change-map-entry-behavior-to-fail-fast-on-structural-modification"}

> **问题**：[KTLC-23](https://youtrack.jetbrains.com/issue/KTLC-23)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：行为
>
> **简要概述**：在其关联的 map 发生结构性修改后访问 `Map.Entry` 键值对现在会抛出 `ConcurrentModificationException`。
>
> **弃用周期**：
>
> - 2.1.0：检测到 map 结构性修改时抛出异常

## 工具 {id="tools"}

### 弃用 KotlinCompilationOutput#resourcesDirProvider {id="deprecate-kotlincompilationoutput-resourcesdirprovider"}

> **问题**：[KT-69255](https://youtrack.jetbrains.com/issue/KT-69255)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`KotlinCompilationOutput#resourcesDirProvider` 字段已弃用。请改为在 Gradle 构建脚本中使用 `KotlinSourceSet.resources` 来添加额外的资源目录。
> 
> **弃用周期**：
>
> - 2.1.0：`KotlinCompilationOutput#resourcesDirProvider` 已弃用

### 弃用 registerKotlinJvmCompileTask(taskName, moduleName) 函数 {id="deprecate-registerkotlinjvmcompiletask-taskname-modulename-function"}

> **问题**：[KT-69927](https://youtrack.jetbrains.com/issue/KT-69927)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`registerKotlinJvmCompileTask(taskName, moduleName)` 函数已被弃用，建议改用新的 `registerKotlinJvmCompileTask(taskName, compilerOptions, explicitApiMode)` 函数，后者现在接受 `KotlinJvmCompilerOptions`。这允许你传递一个 `compilerOptions` 实例（通常来自扩展或目标），其值将作为该任务选项的约定。
>
> **弃用周期**：
>
> - 2.1.0：`registerKotlinJvmCompileTask(taskName, moduleName)` 函数已弃用

### 弃用 registerKaptGenerateStubsTask(taskName) 函数 {id="deprecate-registerkaptgeneratestubstask-taskname-function"}

> **问题**：[KT-70383](https://youtrack.jetbrains.com/issue/KT-70383)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`registerKaptGenerateStubsTask(taskName)` 函数已弃用。请改用新的 `registerKaptGenerateStubsTask(compileTask, kaptExtension, explicitApiMode)` 函数。该新版本允许你将相关 `KotlinJvmCompile` 任务的值作为约定进行链接，确保两个任务使用同一组选项。
>
> **弃用周期**：
>
> - 2.1.0：`registerKaptGenerateStubsTask(taskName)` 函数已弃用

### 弃用 KotlinTopLevelExtension 与 KotlinTopLevelExtensionConfig 接口 {id="deprecate-kotlintoplevelextension-and-kotlintoplevelextensionconfig-interfaces"}

> **问题**：[KT-71602](https://youtrack.jetbrains.com/issue/KT-71602)
>
> **组件**：Gradle
>
> **不兼容变更类型**：行为
>
> **简要概述**：`KotlinTopLevelExtension` 和 `KotlinTopLevelExtensionConfig` 接口已被弃用，建议改用新的 `KotlinTopLevelExtension` 接口。该接口合并了 `KotlinTopLevelExtensionConfig`、`KotlinTopLevelExtension` 和 `KotlinProjectExtension`，以精简 API 层次结构，并提供对 JVM 工具链和编译器属性的官方访问。
>
> **弃用周期**：
>
> - 2.1.0：`KotlinTopLevelExtension` 和 `KotlinTopLevelExtensionConfig` 接口已弃用

### 从构建运行时依赖项中移除 kotlin-compiler-embeddable {id="remove-kotlin-compiler-embeddable-from-build-runtime-dependencies"}

> **问题**：[KT-61706](https://youtrack.jetbrains.com/issue/KT-61706)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin Gradle 插件 (KGP) 的运行时中移除了 `kotlin-compiler-embeddable` 依赖项。所需的模块现在直接包含在 KGP 构件中，并且 Kotlin 语言版本限制为 2.0，以支持与 8.2 以下版本中的 Gradle Kotlin 运行时的兼容性。
>
> **弃用周期**：
>
> - 2.1.0：使用 `kotlin-compiler-embeddable` 时报告警告
> - 2.2.0：将警告提升为错误

### 在 Kotlin Gradle 插件 API 中隐藏编译器符号 {id="hide-compiler-symbols-from-the-kotlin-gradle-plugin-api"}

> **问题**：[KT-70251](https://youtrack.jetbrains.com/issue/KT-70251)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin Gradle 插件 (KGP) 中捆绑的编译器模块符号（如 `KotlinCompilerVersion`）已在公共 API 中隐藏，以防止在构建脚本中被意外访问。
>
> **弃用周期**：
>
> - 2.1.0：访问这些符号时报告警告
> - 2.2.0：将警告提升为错误

### 添加对多个稳定性配置文件的支持 {id="add-support-for-multiple-stability-configuration-files"}

> **问题**：[KT-68345](https://youtrack.jetbrains.com/issue/KT-68345)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：Compose 扩展中的 `stabilityConfigurationFile` 属性已被弃用，建议改用新的 `stabilityConfigurationFiles` 属性，后者允许指定多个配置文件。
>
> **弃用周期**：
>
> - 2.1.0：`stabilityConfigurationFile` 属性已弃用

### 移除已弃用的平台插件 ID {id="remove-deprecated-platform-plugin-ids"}

> **问题**：[KT-65565](https://youtrack.jetbrains.com/issue/KT-65565)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：已移除对以下平台插件 ID 的支持：
> * `kotlin-platform-common`
> * `org.jetbrains.kotlin.platform.common`
>
> **弃用周期**：
>
> - 1.3：平台插件 ID 已弃用
> - 2.1.0：不再支持这些平台插件 ID