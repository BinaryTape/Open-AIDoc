[//]: # (title: Kotlin 2.2.0 的最新变化)

<web-summary>阅读 Kotlin 2.2.0 发行说明，涵盖新语言功能，Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及对 Gradle 和 Maven 的构建工具支持。</web-summary>

_[发布日期：2025 年 6 月 23 日](releases.md#release-history)_

Kotlin 2.2.0 正式发布！以下是主要亮点：

* **语言**：处于预览阶段的新语言功能，包括[上下文形参](#preview-of-context-parameters)。一些[先前的实验性功能现已达到 Stable 状态](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)，例如守卫条件（guard conditions）、非局部 break 与 continue，以及多美元符号插值。
* **Kotlin 编译器**：[统一管理编译器警告](#kotlin-compiler-unified-management-of-compiler-warnings)。
* **Kotlin/JVM**：[接口函数的默认方法生成变更](#changes-to-default-method-generation-for-interface-functions)。
* **Kotlin/Native**：[LLVM 19 以及用于跟踪和调整内存消耗的新功能](#kotlin-native)。
* **Kotlin/Wasm**：[分离的 Wasm 目标](#build-infrastructure-for-wasm-target-separated-from-javascript-target)以及[按项目配置 Binaryen](#per-project-binaryen-configuration) 的能力。
* **Kotlin/JS**：[修复为 `@JsPlainObject` 接口生成的 `copy()` 方法](#fix-for-copy-in-jsplainobject-interfaces)。
* **Gradle**：[Kotlin Gradle 插件中的二进制兼容性验证](#binary-compatibility-validation-included-in-kotlin-gradle-plugin)。
* **标准库**：[Stable 的 Base64 和 HexFormat API](#stable-base64-encoding-and-decoding)。
* **文档**：[Kotlin 文档迎来了重要改进](#documentation-updates)。

您还可以观看此视频，了解 Kotlin 语言演进团队讨论新功能并解答疑问：

<video src="https://www.youtube.com/watch?v=jne3923lWtw" title="Kotlin 2.2.0 的最新变化"/>

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## IDE 支持 {id="ide-support"}

支持 2.2.0 的 Kotlin 插件已捆绑在 IntelliJ IDEA 和 Android Studio 的最新版本中。
您无需在 IDE 中更新 Kotlin 插件。
您只需在构建脚本中[将 Kotlin 版本更改](configure-build-for-eap.md#adjust-the-kotlin-version)为 2.2.0 即可。

有关详情，请参阅[更新到新版本](releases.md#update-to-a-new-kotlin-version)。

## 语言 {id="language"}

该版本将守卫条件、非局部 `break` 和 `continue` 以及多美元符号插值[提升](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)为 [Stable](components-stability.md#stability-levels-explained)。
此外，还以预览形式引入了若干功能，例如[上下文形参](#preview-of-context-parameters)和[上下文敏感解析](#preview-of-context-sensitive-resolution)。

### 上下文形参预览 {id="preview-of-context-parameters"}
<primary-label ref="experimental-general"/> 

上下文形参允许函数和属性声明在周围上下文中隐式可用的依赖项。

借助上下文形参，您无需在多组函数调用之间手动传递共享且极少更改的值（例如服务或依赖项）。

上下文形参取代了一项名为上下文接收者（context receivers）的旧实验性功能。要从上下文接收者迁移到上下文形参，可以使用 IntelliJ IDEA 提供的辅助支持，具体如[博客文章](https://blog.jetbrains.com/kotlin/2025/04/update-on-context-parameters/)所述。

主要区别在于，上下文形参不会在函数体中作为接收者引入。因此，您需要使用上下文形参的名称来访问其成员，而不像上下文接收者那样上下文是隐式可用的。

Kotlin 中的上下文形参通过简化依赖注入、改进 DSL 设计和作用域操作，显著改善了依赖管理。有关更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)。

#### 如何声明上下文形参 {id="how-to-declare-context-parameters"}

您可以使用 `context` 关键字后跟形参列表（每个形参的形式为 `name: Type`）来为属性和函数声明上下文形参。以下是依赖于 `UserService` 接口的示例：

```kotlin
// UserService 定义了上下文中所需的依赖项
interface UserService {
    fun log(message: String)
    fun findUserById(id: Int): String
}

// 声明带有上下文形参的函数
context(users: UserService)
fun outputMessage(message: String) {
    // 使用来自上下文的 log
    users.log("Log: $message")
}

// 声明带有上下文形参的属性
context(users: UserService)
val firstUser: String
    // 使用来自上下文的 findUserById
    get() = users.findUserById(1)
```

您可以使用 `_` 作为上下文形参名称。在这种情况下，形参的值可用于解析，但在块内部无法通过名称访问：

```kotlin
// 使用 "_" 作为上下文形参名称
context(_: UserService)
fun logWelcome() {
    // 从 UserService 中查找适当的 log 函数
    outputMessage("Welcome!")
}
```

#### 如何启用上下文形参 {id="how-to-enable-context-parameters"}

要在项目中启用上下文形参，请在命令行中使用以下编译器选项：

```Bash
-Xcontext-parameters
```

或者将其添加到 Gradle 构建文件的 `compilerOptions {}` 块中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-parameters")
    }
}
```

> 同时指定 `-Xcontext-receivers` 和 `-Xcontext-parameters` 编译器选项会导致错误。
>
{style="warning"}

#### 留下您的反馈 {id="leave-your-feedback"}

该功能计划在未来的 Kotlin 版本中进行稳定化和改进。
欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-10468/Context-Parameters-expanding-extension-receivers-to-work-with-scopes) 上提供反馈。

### 上下文敏感解析预览 {id="preview-of-context-sensitive-resolution"}
<primary-label ref="experimental-general"/> 

Kotlin 2.2.0 以预览形式引入了上下文敏感解析的实现。

您可以在此视频中找到该功能的概述：

<video src="https://www.youtube.com/v/aF8RYQrJI8Q" title="Context-sensitive resolution in Kotlin 2.2.0"/>

此前，即使可以从上下文中推断出类型，您也必须编写枚举条目或密封类成员的完整名称。
例如：

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

fun message(problem: Problem): String = when (problem) {
    Problem.CONNECTION -> "connection"
    Problem.AUTHENTICATION -> "authentication"
    Problem.DATABASE -> "database"
    Problem.UNKNOWN -> "unknown"
}
```

现在，借助上下文敏感解析，您可以在已知预期类型的上下文中省略类型名称：

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

// 根据已知的 problem 类型解析枚举条目
fun message(problem: Problem): String = when (problem) {
    CONNECTION -> "connection"
    AUTHENTICATION -> "authentication"
    DATABASE -> "database"
    UNKNOWN -> "unknown"
}
```

编译器使用此上下文类型信息来解析正确的成员。该信息包括但不限于：

* `when` 表达式的主体
* 显式返回值类型
* 声明的变量类型
* 类型检查（`is`）和转换（`as`）
* 密封类层次结构的已知类型
* 形参的声明类型

> 上下文敏感解析不适用于函数、带有形参的属性或带有接收者的扩展属性。
>
{style="note"}

要在项目中试用上下文敏感解析，请在命令行中使用以下编译器选项：

```bash
-Xcontext-sensitive-resolution
```

或者将其添加到 Gradle 构建文件的 `compilerOptions {}` 块中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-sensitive-resolution")
    }
}
```

我们计划在未来的 Kotlin 版本中稳定并改进此功能，欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-16768/Context-sensitive-resolution) 上提供反馈。

### 注解使用处目标功能预览 {id="preview-of-features-for-annotation-use-site-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了若干新功能，使注解使用处目标的使用更加便捷。

#### 属性的 `@all` 元目标 {id="all-meta-target-for-properties"}
<primary-label ref="experimental-general"/>

Kotlin 允许将注解附加到声明的特定部分，这称为[使用处目标](annotations.md#annotation-use-site-targets)。
然而，逐个注解每个目标非常繁琐且容易出错：

```kotlin
data class User(
    val username: String,

    @param:Email      // 构造函数形参
    @field:Email      // 支持字段
    @get:Email        // Getter 方法
    @property:Email   // Kotlin 属性引用
    val email: String,
) {
    @field:Email
    @get:Email
    @property:Email
    val secondaryEmail: String? = null
}
```

为了简化这一操作，Kotlin 引入了新的属性元目标 `@all`。
该功能指示编译器将注解应用于属性的所有相关部分。使用时，`@all` 会尝试将注解应用于：

* **`param`**：主构造函数中声明的构造函数形参。

* **`property`**：Kotlin 属性本身。

* **`field`**：支持字段（如果存在）。

* **`get`**：getter 方法。

* **`setparam`**：setter 方法的形参（如果属性定义为 `var`）。

* **`RECORD_COMPONENT`**：如果类带有 `@JvmRecord`，注解将应用于 [Java 记录组件](#improved-support-for-annotating-jvm-records)。该行为模仿了 Java 处理记录组件注解的方式。

编译器仅会将注解应用于给定属性的相应目标。

在下面的示例中，`@Email` 注解已应用于每个属性的所有相关目标：

```kotlin
data class User(
    val username: String,

    // 将 @Email 应用于 param、property、field、
    // get 和 setparam（如果为 var）
    @all:Email val email: String,
) {
    // 将 @Email 应用于 property、field 和 get
    //（由于不在构造函数中，因此没有 param）
    @all:Email val secondaryEmail: String? = null
}
```

您可以在主构造函数内部和外部的任何属性上使用 `@all` 元目标。但是，不能将 `@all` 元目标与[多注解语法](https://kotlinlang.org/spec/syntax-and-grammar.html#grammar-rule-annotation)一起使用。

这一新功能简化了语法，确保了一致性，并提高了与 Java 记录的互操作性。

要在项目中启用 `@all` 元目标，请在命令行中使用以下编译器选项：

```Bash
-Xannotation-target-all
```

或者将其添加到 Gradle 构建文件的 `compilerOptions {}` 块中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-target-all")
    }
}
```

此功能目前处于预览阶段。如有任何问题，请反馈至我们的问题跟踪器 [YouTrack](https://kotl.in/issue)。
有关 `@all` 元目标的更多信息，请阅读此 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) 提案。

#### 注解使用处目标的新默认规则 {id="new-defaulting-rules-for-use-site-annotation-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了将注解传递给形参、字段和属性的新默认规则。
此前，注解默认仅应用于 `param`、`property` 或 `field` 中的某一个，现在的默认规则更符合对注解的预期。

如果存在多个适用目标，则按如下方式选择一个或多个：

* 如果构造函数形参目标（`param`）适用，则使用它。
* 如果属性目标（`property`）适用，则使用它。
* 如果字段目标（`field`）适用而 `property` 不适用，则使用 `field`。

如果存在多个目标，且 `param`、`property` 或 `field` 均不适用，则注解会导致错误。

要启用此功能，请将其添加到 Gradle 构建文件的 `compilerOptions {}` 块中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-default-target=param-property")
    }
}
```

或者使用编译器的命令行参数：

```Bash
-Xannotation-default-target=param-property
```

每当您希望使用旧行为时，您可以：

* 在特定情况下显式定义所需的目标，例如使用 `@param:Annotation` 代替 `@Annotation`。
* 对于整个项目，在 Gradle 构建文件中使用此标志：

    ```kotlin
    // build.gradle.kts
    kotlin {
        compilerOptions {
            freeCompilerArgs.add("-Xannotation-default-target=first-only")
        }
    }
    ```

此功能目前处于预览阶段。如有任何问题，请反馈至我们的问题跟踪器 [YouTrack](https://kotl.in/issue)。
有关注解使用处目标新默认规则的更多信息，请阅读此 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) 提案。

### 嵌套类型别名支持 {id="support-for-nested-type-aliases"}
<primary-label ref="beta"/>

Kotlin 2.2.0 增加了在其他声明内部定义类型别名的支持。

您可以在此视频中找到该功能的概述：

<video src="https://www.youtube.com/v/1W6d45IOwWk" title="Nested type aliases in Kotlin 2.2.0"/>

此前，您只能在 Kotlin 文件的顶级声明[类型别名](type-aliases.md)。这意味着即使是内部或特定领域的类型别名，也必须位于使用它们的类之外。

从 2.2.0 开始，您可以在其他声明内部定义类型别名，只要它们不捕获外部类的类型形参即可：

```kotlin
class Dijkstra {
    typealias VisitedNodes = Set<Node>

    private fun step(visited: VisitedNodes, ...) = ...
}
```

嵌套类型别名有一些附加约束，例如无法提及类型形参。请查看[文档](type-aliases.md#nested-type-aliases)以了解完整的规则集。

嵌套类型别名通过增强封装性、减少包级混乱以及简化内部实现，使代码更加整洁且易于维护。

#### 如何启用嵌套类型别名 {id="how-to-enable-nested-type-aliases"}

要在项目中启用嵌套类型别名，请在命令行中使用以下编译器选项：

```bash
-Xnested-type-aliases
```

或者将其添加到 Gradle 构建文件的 `compilerOptions {}` 块中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xnested-type-aliases")
    }
}
```

#### 分享您的反馈 {id="share-your-feedback"}

嵌套类型别名目前处于 [Beta](components-stability.md#stability-levels-explained) 阶段。如有任何问题，请反馈至我们的问题跟踪器 [YouTrack](https://kotl.in/issue)。有关此功能的更多信息，请阅读此 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md) 提案。

### Stable 功能：守卫条件、非局部 `break` 和 `continue` 以及多美元符号插值 {id="stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation"}

在 Kotlin 2.1.0 中，有几项新语言功能以预览形式引入。
我们很高兴地宣布，以下语言功能在此版本中现已达到 [Stable](components-stability.md#stability-levels-explained) 状态：

* [带主体的 `when` 中的守卫条件](control-flow.md#guard-conditions-in-when-expressions)
* [非局部 `break` 和 `continue`](inline-functions.md#break-and-continue)
* [多美元符号插值：改进字符串字面量中 `$` 的处理](strings.md#multi-dollar-string-interpolation)

[查看 Kotlin 语言设计功能和提案的完整列表](kotlin-language-features-and-proposals.md)。

## Kotlin 编译器：统一管理编译器警告 {id="kotlin-compiler-unified-management-of-compiler-warnings"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了一个新的编译器选项 `-Xwarning-level`。它旨在为 Kotlin 项目中的编译器警告提供统一的管理方式。

此前，您只能应用通用的模块级规则，例如使用 `-nowarn` 禁用所有警告、使用 `-Werror` 将所有警告转为编译错误，或者使用 `-Wextra` 启用额外的编译器检查。针对特定警告进行微调的唯一选项是 `-Xsuppress-warning`。

借助新方案，您可以覆盖通用规则，并以一致的方式排除特定的诊断信息。

### 如何应用 {id="how-to-apply"}

新的编译器选项具有以下语法：

```bash
-Xwarning-level=DIAGNOSTIC_NAME:(error|warning|disabled)
```

* `error`：将指定的警告提升为错误。
* `warning`：发出警告，并且默认启用。
* `disabled`：在模块范围内完全抑制指定的警告。

请注意，您只能使用新的编译器选项配置*警告*的严重级别。

### 用例 {id="use-cases"}

借助新方案，您可以将通用规则与特定规则相结合，更好地微调项目中的警告报告。
选择您的用例：

#### 抑制警告 {id="suppress-warnings"}

| 命令 | 描述 |
|---|---|
| [`-nowarn`](compiler-reference.md#nowarn) | 在编译期间抑制所有警告。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:disabled` | 仅抑制指定的警告。 |
| `-nowarn -Xwarning-level=DIAGNOSTIC_NAME:warning` | 抑制除指定警告外的所有警告。 |

#### 将警告提升为错误 {id="raise-warnings-to-errors"}

| 命令 | 描述 |
|---|---|
| [`-Werror`](compiler-reference.md#werror) | 将所有警告提升为编译错误。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:error` | 仅将指定的警告提升为错误。 |
| `-Werror -Xwarning-level=DIAGNOSTIC_NAME:warning` | 将除指定警告外的所有警告提升为错误。 |

#### 启用额外的编译器警告 {id="enable-additional-compiler-warnings"}

| 命令 | 描述 |
|---|---|
| [`-Wextra`](compiler-reference.md#wextra) | 启用所有额外的声明、表达式和类型编译器检查，若满足条件则发出警告。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:warning` | 仅启用指定的额外编译器检查。 |
| `-Wextra -Xwarning-level=DIAGNOSTIC_NAME:disabled` | 启用除指定检查外的所有额外检查。 |

#### 警告列表 {id="warning-lists"}

如果您有大量希望从通用规则中排除的警告，可以通过 [`@argfile`](compiler-reference.md#argfile) 将它们列在单独的文件中。

### 留下反馈 {id="leave-feedback"}

新的编译器选项仍处于 [Experimental](components-stability.md#stability-levels-explained) 阶段。如有任何问题，请反馈至我们的问题跟踪器 [YouTrack](https://kotl.in/issue)。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 2.2.0 为 JVM 带来了许多更新。编译器现在支持 Java 24 字节码，并引入了接口函数默认方法生成的变更。该版本还简化了在 Kotlin 元数据中使用注解的操作，改进了内联值类与 Java 的互操作性，并包含了对 JVM 记录注解的更好支持。

### 接口函数的默认方法生成变更 {id="changes-to-default-method-generation-for-interface-functions"}

从 Kotlin 2.2.0 开始，除非另有配置，否则接口中声明的函数将编译为 JVM 默认方法。这一变更影响了带有实现的 Kotlin 接口函数编译为字节码的方式。

该行为由新的稳定编译器选项 `-jvm-default` 控制，取代了已弃用的 `-Xjvm-default` 选项。

您可以使用以下值来控制 `-jvm-default` 选项的行为：

* `enable`（默认）：在接口中生成默认实现，并在子类和 `DefaultImpls` 类中包含桥接函数。使用此模式可保持与旧版 Kotlin 的二进制兼容性。
* `no-compatibility`：仅在接口中生成默认实现。此模式会跳过兼容性桥接函数和 `DefaultImpls` 类，适合新代码。
* `disable`：禁用接口中的默认实现。仅生成桥接函数和 `DefaultImpls` 类，与 Kotlin 2.2.0 之前的行为一致。

要配置 `-jvm-default` 编译器选项，请在 Gradle Kotlin DSL 中设置 `jvmDefault` 属性：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        jvmDefault = JvmDefaultMode.NO_COMPATIBILITY
    }
}
```

### 支持在 Kotlin 元数据中读取和写入注解 {id="support-for-reading-and-writing-annotations-in-kotlin-metadata"}
<primary-label ref="experimental-general"/>

此前，您必须使用反射或字节码分析从已编译的 JVM 类文件中读取注解，并根据签名手动将它们与元数据条目进行匹配。此过程容易出错，尤其是对于重载函数。

现在，在 Kotlin 2.2.0 中，[](metadata-jvm.md) 引入了对读取存储在 Kotlin 元数据中的注解的支持。

要使已编译文件的元数据中包含注解，请添加以下编译器选项：

```kotlin
-Xannotations-in-metadata
```

或者将其添加到 Gradle 构建文件的 `compilerOptions {}` 块中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotations-in-metadata")
    }
}
```

启用此选项后，Kotlin 编译器会将注解与 JVM 字节码一起写入元数据中，使它们能够被 `kotlin-metadata-jvm` 库访问。

该库提供了以下用于访问注解的 API：

* `KmClass.annotations`
* `KmFunction.annotations`
* `KmProperty.annotations`
* `KmConstructor.annotations`
* `KmPropertyAccessorAttributes.annotations`
* `KmValueParameter.annotations`
* `KmFunction.extensionReceiverAnnotations`
* `KmProperty.extensionReceiverAnnotations`
* `KmProperty.backingFieldAnnotations`
* `KmProperty.delegateFieldAnnotations`
* `KmEnumEntry.annotations`

这些 API 处于 [Experimental](components-stability.md#stability-levels-explained) 阶段。
要选择加入（opt in），请使用 `@OptIn(ExperimentalAnnotationsInMetadata::class)` 注解。

以下是从 Kotlin 元数据中读取注解的示例：

```kotlin
@file:OptIn(ExperimentalAnnotationsInMetadata::class)

import kotlin.metadata.ExperimentalAnnotationsInMetadata
import kotlin.metadata.jvm.KotlinClassMetadata

annotation class Label(val value: String)

@Label("Message class")
class Message

fun main() {
    val metadata = Message::class.java.getAnnotation(Metadata::class.java)
    val kmClass = (KotlinClassMetadata.readStrict(metadata) as KotlinClassMetadata.Class).kmClass
    println(kmClass.annotations)
    // [@Label(value = StringValue("Message class"))]
}
```

> 如果您在项目中使用了 `kotlin-metadata-jvm` 库，建议测试并更新代码以支持注解。
> 否则，当未来 Kotlin 版本中元数据中的注解[默认启用](https://youtrack.jetbrains.com/issue/KT-75736)时，您的项目可能会生成无效或不完整的元数据。
>
> 如果遇到任何问题，请反馈至我们的[问题跟踪器](https://youtrack.jetbrains.com/issue/KT-31857)。
>
{style="warning"}

### 改进与内联值类的 Java 互操作性 {id="improved-java-interop-with-inline-value-classes"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 引入了一个新的实验性注解：[`@JvmExposeBoxed`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-expose-boxed/)。该注解使从 Java 中使用[内联值类](inline-classes.md)变得更加容易。

您可以在此视频中找到该功能的概述：

<video src="https://www.youtube.com/v/KSvq7jHr1lo" title="Exposed inline value classes for Java in Kotlin 2.2.0"/>

默认情况下，Kotlin 将内联值类编译为使用**非装箱表示（unboxed representations）**，这种方式性能更高，但通常很难甚至无法从 Java 中使用。例如：

```kotlin
@JvmInline value class PositiveInt(val number: Int) {
    init { require(number >= 0) }
}
```

在这种情况下，由于该类是非装箱的，因此没有可供 Java 调用的构造函数。Java 也无法触发 `init` 块来确保 `number` 是正数。

当您使用 `@JvmExposeBoxed` 注解该类时，Kotlin 会生成一个 Java 可以直接调用的公共构造函数，确保 `init` 块也能运行。

您可以在类、构造函数或函数级别应用 `@JvmExposeBoxed` 注解，以精细控制向 Java 公开的内容。

例如，在以下代码中，扩展函数 `.timesTwoBoxed()` 从 Java **不可访问**：

```kotlin
@JvmInline
value class MyInt(val value: Int)

fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

要使其能够创建 `MyInt` 类的实例并从 Java 代码调用 `.timesTwoBoxed()` 函数，请将 `@JvmExposeBoxed` 注解同时添加到该类和函数上：

```kotlin
@JvmExposeBoxed
@JvmInline
value class MyInt(val value: Int)

@JvmExposeBoxed
fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

有了这些注解，Kotlin 编译器会为 `MyInt` 类生成一个 Java 可访问的构造函数。它还会为该扩展函数生成一个使用值类装箱形式的重载。因此，以下 Java 代码可以成功运行：

```java
MyInt input = new MyInt(5);
MyInt output = ExampleKt.timesTwoBoxed(input);
```

如果您不想逐个注解要公开的内联值类的各个部分，也可以将该注解应用于整个模块。要对模块应用此行为，请使用 `-Xjvm-expose-boxed` 选项对其进行编译。使用此选项编译的效果等同于模块中的每个声明都带有 `@JvmExposeBoxed` 注解。

这个新注解不会改变 Kotlin 在内部编译或使用值类的方式，所有现有的已编译代码仍然有效。它只是添加了新功能以提高 Java 互操作性。使用值类的 Kotlin 代码的性能不受影响。

对于希望公开成员函数的装箱变体并接收装箱返回值类型的库作者，`@JvmExposeBoxed` 注解非常有用。它消除了在内联值类（高效但仅限 Kotlin）和数据类（与 Java 兼容但始终装箱）之间做出抉择的困扰。

有关 `@JvmExposedBoxed` 注解的工作原理及其解决的问题的更详细说明，请参阅此 [KEEP](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md) 提案。

### 改进对 JVM 记录注解的支持 {id="improved-support-for-annotating-jvm-records"}

Kotlin 自 1.5.0 起就支持 [JVM 记录](jvm-records.md)。现在，Kotlin 2.2.0 改进了 Kotlin 处理记录组件注解的方式，特别是与 Java 的 [`RECORD_COMPONENT`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/annotation/ElementType.html#RECORD_COMPONENT) 目标相关的部分。

首先，如果您想将 `RECORD_COMPONENT` 用作注解目标，则需要手动为 Kotlin（`@Target`）和 Java 添加注解。这是因为 Kotlin 的 `@Target` 注解不支持 `RECORD_COMPONENT`。例如：

```kotlin
@Target(AnnotationTarget.CLASS, AnnotationTarget.PROPERTY)
@java.lang.annotation.Target(ElementType.CLASS, ElementType.RECORD_COMPONENT)
annotation class exampleClass
```

手动维护这两个列表容易出错，因此 Kotlin 2.2.0 在 Kotlin 和 Java 目标不匹配时引入了编译器警告。例如，如果您在 Java 目标列表中省略了 `ElementType.CLASS`，编译器会报告：

```
Incompatible annotation targets: Java target 'CLASS' missing, corresponding to Kotlin targets 'CLASS'.
```

其次，在记录中传递注解时，Kotlin 的行为与 Java 不同。在 Java 中，记录组件上的注解会自动应用于支持字段、getter 和构造函数形参。Kotlin 默认不会这样做，但您现在可以使用 [`@all:` 使用处目标](#all-meta-target-for-properties)来重现该行为。

例如：

```kotlin
@JvmRecord
data class Person(val name: String, @all:Positive val age: Int)
```

当将 `@JvmRecord` 与 `@all:` 结合使用时，Kotlin 现在会：

* 将注解传递给属性、支持字段、构造函数形参和 getter。
* 如果该注解支持 Java 的 `RECORD_COMPONENT`，也会将注解应用于记录组件。

## Kotlin/Native {id="kotlin-native"}

从 2.2.0 开始，Kotlin/Native 使用 LLVM 19。该版本还带来了若干旨在跟踪和调整内存消耗的实验性功能。

### 按对象进行内存分配 {id="per-object-memory-allocation"}
<primary-label ref="experimental-opt-in"/>

Kotlin/Native 的[内存分配器](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)现在可以按对象预留内存。在某些情况下，这有助于满足严格的内存限制或减少应用程序启动时的内存消耗。

该新功能旨在取代 `-Xallocator=std` 编译器选项，后者启用了系统内存分配器而非默认分配器。现在，您可以在不切换内存分配器的情况下禁用缓冲（分配分页）。

该功能目前处于 [Experimental](components-stability.md#stability-levels-explained) 阶段。
要启用它，请在 `gradle.properties` 文件中设置以下选项：

```none
kotlin.native.binary.pagedAllocator=false
```

如有任何问题，请反馈至我们的问题跟踪器 [YouTrack](https://kotl.in/issue)。

### 运行时支持 Latin-1 编码字符串 {id="support-for-latin-1-encoded-strings-at-runtime"}
<primary-label ref="experimental-opt-in"/>

Kotlin 现在支持以 Latin-1 编码的字符串，类似于 [JVM](https://openjdk.org/jeps/254)。这应该有助于减小应用程序的二进制大小并调整内存消耗。

默认情况下，Kotlin 中的字符串使用 UTF-16 编码存储，其中每个字符由两个字节表示。在某些情况下，这会导致字符串在二进制文件中占用的空间是源代码的两倍，并且从简单的 ASCII 文件中读取数据所占用的内存可能是该文件在磁盘上存储空间的两倍。

反之，[Latin-1 (ISO 8859-1)](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) 编码仅用一个字节表示前 256 个 Unicode 字符中的每一个。启用 Latin-1 支持后，只要所有字符都在其范围内，字符串就会以 Latin-1 编码存储。否则，将使用默认的 UTF-16 编码。

#### 如何启用 Latin-1 支持 {id="how-to-enable-latin-1-support"}

该功能目前处于 [Experimental](components-stability.md#stability-levels-explained) 阶段。
要启用它，请在 `gradle.properties` 文件中设置以下选项：

```none
kotlin.native.binary.latin1Strings=true
```
#### 已知问题 {id="known-issues"}

在功能处于实验性阶段期间，cinterop 扩展函数 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html)、[`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 和 [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 的效率会有所降低。每次调用它们都可能触发字符串向 UTF-16 的自动转换。

Kotlin 团队非常感谢我们在 Google 的同事，特别是 [Sonya Valchuk](https://github.com/pyos) 实现了此功能。

有关 Kotlin 中内存消耗的更多信息，请参阅[文档](native-memory-manager.md#memory-consumption)。

### 改进 Apple 平台上的内存消耗跟踪 {id="improved-tracking-of-memory-consumption-on-apple-platforms"}

从 Kotlin 2.2.0 开始，由 Kotlin 代码分配的内存现在会被打上标记。这可以帮助您在 Apple 平台上调试内存问题。

在检查应用程序的高内存使用情况时，您现在可以识别 Kotlin 代码预留了多少内存。Kotlin 所占的份额标有标识符，可以通过 Xcode Instruments 中的 VM Tracker 等工具进行跟踪。

该功能默认启用，但仅当满足以下*所有*条件时才在 Kotlin/Native 默认内存分配器中可用：

* **启用了标记**。内存应标有有效的标识符。Apple 建议使用 240 到 255 之间的数字；默认值为 246。

  如果设置了 `kotlin.native.binary.mmapTag=0` Gradle 属性，则标记会被禁用。

* **使用 mmap 分配**。分配器应使用 `mmap` 系统调用将文件映射到内存中。

  如果设置了 `kotlin.native.binary.disableMmap=true` Gradle 属性，则默认分配器会使用 `malloc` 而不是 `mmap`。

* **启用了分页**。分配的分页（缓冲）应该处于启用状态。

  如果设置了 [`kotlin.native.binary.pagedAllocator=false`](#per-object-memory-allocation) Gradle 属性，则内存将改为按对象预留。

有关 Kotlin 中内存消耗的更多信息，请参阅[文档](native-memory-manager.md#memory-consumption)。

### LLVM 从 16 更新至 19 {id="llvm-update-from-16-to-19"}

在 Kotlin 2.2.0 中，我们将 LLVM 从版本 16 更新到了 19。
新版本包括性能改进、错误修复和安全更新。

此更新不应影响您的代码，但如果您遇到任何问题，请反馈至我们的[问题跟踪器](http://kotl.in/issue)。

### 弃用 Windows 7 目标 {id="windows-7-target-deprecated"}

从 Kotlin 2.2.0 开始，支持的最低 Windows 版本已从 Windows 7 提高到 Windows 10。由于 Microsoft 已于 2025 年 1 月终止对 Windows 7 的支持，我们也决定弃用该旧版目标。

有关更多信息，请参阅 [](native-target-support.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

在此版本中，[Wasm 目标的构建基础架构与 JavaScript 目标分离](#build-infrastructure-for-wasm-target-separated-from-javascript-target)。此外，您现在可以[按项目或模块配置 Binaryen 工具](#per-project-binaryen-configuration)。

### Wasm 目标的构建基础架构与 JavaScript 目标分离 {id="build-infrastructure-for-wasm-target-separated-from-javascript-target"}

此前，`wasmJs` 目标与 `js` 目标共享相同的基础架构。因此，两个目标都托管在同一个目录（`build/js`）中，并使用相同的 NPM 任务和配置。

现在，`wasmJs` 目标拥有脱离于 `js` 目标的独立基础架构。这使得 Wasm 任务和类型与 JavaScript 任务和类型区分开来，从而实现独立配置。

此外，与 Wasm 相关的项目文件和 NPM 依赖项现在存储在单独的 `build/wasm` 目录中。

为 Wasm 引入了新的 NPM 相关任务，而现有的 JavaScript 任务现在仅专用于 JavaScript：

| **Wasm 任务** | **JavaScript 任务** |
|---|---|
| `kotlinWasmNpmInstall` | `kotlinNpmInstall` |
| `wasmRootPackageJson` | `rootPackageJson` |

同样，添加了新的 Wasm 专用声明：

| **Wasm 声明** | **JavaScript 声明** |
|---|---|
| `WasmNodeJsRootPlugin` | `NodeJsRootPlugin` |
| `WasmNodeJsPlugin` | `NodeJsPlugin` |
| `WasmYarnPlugin` | `YarnPlugin` |
| `WasmNodeJsRootExtension` | `NodeJsRootExtension` |
| `WasmNodeJsEnvSpec` | `NodeJsEnvSpec` |
| `WasmYarnRootEnvSpec` | `YarnRootEnvSpec` |

您现在可以独立于 JavaScript 目标来处理 Wasm 目标，这简化了配置流程。

此变更默认启用，无需额外设置。

### 按项目配置 Binaryen {id="per-project-binaryen-configuration"}

在 Kotlin/Wasm 中用于[优化生产构建](whatsnew20.md#optimized-production-builds-by-default-using-binaryen)的 Binaryen 工具，此前是在根项目中进行一次性配置。

现在，您可以按项目或模块配置 Binaryen 工具。这一变更符合 Gradle 的最佳做法，并确保更好地支持诸如[项目隔离（project isolation）](https://docs.gradle.org/current/userguide/isolated_projects.html)等功能，从而在复杂构建中提高构建性能和可靠性。

此外，如果需要，您现在可以为不同的模块配置不同版本的 Binaryen。

此功能默认启用。但是，如果您有 Binaryen 的自定义配置，现在需要按项目应用它，而不能仅在根项目中应用。

## Kotlin/JS {id="kotlin-js"}

该版本改进了 [`@JsPlainObject` 接口中的 `copy()` 函数](#fix-for-copy-in-jsplainobject-interfaces)、[带有 `@JsModule` 注解的文件中的类型别名](#support-for-type-aliases-in-files-with-jsmodule-annotation)以及其他 Kotlin/JS 功能。

### 修复 `@JsPlainObject` 接口中的 `copy()` {id="fix-for-copy-in-jsplainobject-interfaces"}

Kotlin/JS 包含一个名为 `js-plain-objects` 的实验性插件，它为带有 `@JsPlainObject` 注解的接口引入了 `copy()` 函数。您可以使用 `copy()` 函数来操作对象。

然而，`copy()` 的最初实现与继承不兼容，这在 `@JsPlainObject` 接口继承其他接口时会导致问题。

为了消除普通对象（plain objects）上的限制，`copy()` 函数已从对象本身移至其伴生对象：

```kotlin
@JsPlainObject
external interface User {
    val name: String
    val age: Int
}

fun main() {
    val user = User(name = "SomeUser", age = 21)
    // 此语法已不再有效
    val copy = user.copy(age = 35)      
    // 这是正确的语法
    val copy = User.copy(user, age = 35)
}
```

此变更解决了继承层次结构中的冲突并消除了歧义。
从 Kotlin 2.2.0 开始默认启用。

### 支持在带有 `@JsModule` 注解的文件中使用类型别名 {id="support-for-type-aliases-in-files-with-jsmodule-annotation"}

此前，带有 `@JsModule` 注解用于从 JavaScript 模块导入声明的文件仅限于外部声明（external declarations）。这意味着您无法在这些文件中声明 `typealias`。

从 Kotlin 2.2.0 开始，您可以在标记有 `@JsModule` 的文件内声明类型别名：

```kotlin
@file:JsModule("somepackage")
package somepackage
typealias SomeClass = Any
```

此变更减轻了 Kotlin/JS 互操作性方面的限制，未来版本中计划推出更多改进。

在带有 `@JsModule` 的文件中对类型别名的支持默认启用。

### 在多平台 `expect` 声明中支持 `@JsExport` {id="support-for-jsexport-in-multiplatform-expect-declarations"}

在 Kotlin Multiplatform 项目中使用 [`expect/actual` 机制](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)时，之前无法在通用代码中对 `expect` 声明使用 `@JsExport` 注解。

从该版本开始，您可以直接在 `expect` 声明上应用 `@JsExport`：

```kotlin
// commonMain

// 之前会产生错误，但现在可以正常工作
@JsExport
expect class WindowManager {
    fun close()
}

@JsExport
fun acceptWindowManager(manager: WindowManager) {
    ...
}

// jsMain

@JsExport
actual class WindowManager {
    fun close() {
        window.close()
    }
}
```

您还必须在 JavaScript 源集中的对应 `actual` 实现上使用 `@JsExport` 进行注解，并且它只能使用可导出的类型。

此修复使得 `commonMain` 中定义的共享代码能够正确导出到 JavaScript。您现在可以将多平台代码公开给 JavaScript 使用者，而无需使用手动通融方案。

此变更默认启用。

### 能够在 `Promise<Unit>` 类型上使用 `@JsExport` {id="ability-to-use-jsexport-with-the-promise-unit-type"}

此前，当您尝试使用 `@JsExport` 注解导出返回 `Promise<Unit>` 类型的函数时，Kotlin 编译器会报错。

尽管像 `Promise<Int>` 这样的返回值类型可以正常工作，但使用 `Promise<Unit>` 会触发“不可导出类型”警告，即使它在 TypeScript 中能够正确映射为 `Promise<void>`。

此限制已被移除。现在，以下代码可以无错编译：

```kotlin
// 之前即可正常工作
@JsExport
fun fooInt(): Promise<Int> = GlobalScope.promise {
    delay(100)
    return@promise 42
}

// 之前会报错，现在可以正常工作
@JsExport
fun fooUnit(): Promise<Unit> = GlobalScope.promise {
    delay(100)
}
```

此变更移除了 Kotlin/JS 互操作模型中不必要的限制。此修复默认启用。

## Gradle {id="gradle"}

Kotlin 2.2.0 完全兼容 Gradle 7.6.3 至 8.14。您也可以使用截至最新发布的 Gradle 版本。但请注意，这样做可能会导致弃用警告，并且某些新的 Gradle 功能可能无法正常工作。

在此版本中，Kotlin Gradle 插件对其诊断机制进行了多项改进。
它还引入了[二进制兼容性验证](#binary-compatibility-validation-included-in-kotlin-gradle-plugin)的实验性集成，使库开发工作更加轻松。

### Kotlin Gradle 插件内置二进制兼容性验证 {id="binary-compatibility-validation-included-in-kotlin-gradle-plugin"}
<primary-label ref="experimental-general"/>

为了更轻松地检查库版本之间的二进制兼容性，我们正在尝试将 [binary compatibility validator](https://github.com/Kotlin/binary-compatibility-validator) 的功能移入 Kotlin Gradle 插件（KGP）中。您可以在实验性项目中试用它，但我们目前不建议在生产环境中使用它。

原始的 [binary compatibility validator](https://github.com/Kotlin/binary-compatibility-validator) 在此实验阶段将继续维护。

Kotlin 库可以使用两种二进制格式之一：JVM 类文件或 `klib`。由于这些格式不兼容，KGP 会分别对它们进行处理。

要启用二进制兼容性验证功能集，请在 `build.gradle.kts` 文件的 `kotlin{}` 块中添加以下内容：

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        // 使用 set() 函数以确保与旧版 Gradle 兼容
        enabled.set(true)
    }
}
```

如果您的项目中有多个模块需要检查二进制兼容性，请在每个模块中单独配置此功能。每个模块都可以有自己的自定义配置。

启用后，运行 `checkLegacyAbi` Gradle 任务即可检查二进制兼容性问题。您可以在 IntelliJ IDEA 中或在项目目录的命令行中运行该任务：

```kotlin
./gradlew checkLegacyAbi
```

该任务会从当前代码生成应用程序二进制接口（ABI）转储文件（UTF-8 文本文件）。然后，该任务将新的转储与上一版本的转储进行比较。如果任务发现任何差异，则会将其作为错误报告。在审查错误后，如果您认为更改是可以接受的，可以通过运行 `updateLegacyAbi` Gradle 任务来更新基准 ABI 转储文件。

#### 过滤类 {id="filter-classes"}

该功能允许您在 ABI 转储中过滤类。您可以根据名称或部分名称，或者标记它们的注解（或部分注解名称）显式包含或排除类。

例如，此示例排除了 `com.company` 包中的所有类：

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        filters.excluded.byNames.add("com.company.**")
    }
}
```

浏览 [KGP API 参考](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl.abi/)以详细了解如何配置二进制兼容性验证器。

#### 多平台限制 {id="multiplatform-limitations"}

在多平台项目中，如果您的主机不支持针对所有目标进行交叉编译，KGP 会尝试通过检查来自其他目标的 ABI 转储来推断不受支持目标的 ABI 变更。如果您稍后切换到**可以**编译所有目标的主机，这种方法有助于避免错误的验证失败。

您可以更改此默认行为，使 KGP 不会通过在 `build.gradle.kts` 文件中添加以下内容来推断不受支持目标的 ABI 更改：

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        klib {
            keepUnsupportedTargets = false
        }
    }
}
```

但是，如果您的项目中存在不受支持的目标，运行 `checkLegacyAbi` 任务将会失败，因为该任务无法创建 ABI 转储。如果您认为检查直接失败比由于从其他目标推断 ABI 变更而遗漏不兼容的更改更为重要，那么这种行为可能是理想的。

### Kotlin Gradle 插件支持控制台富文本输出 {id="support-for-rich-output-in-console-for-kotlin-gradle-plugin"}

在 Kotlin 2.2.0 中，我们支持在 Gradle 构建过程中在控制台显示颜色和其他富文本输出，使报告的诊断信息更易于阅读和理解。

富文本输出在受支持的 Linux 和 macOS 终端模拟器中可用，我们正在努力增加对 Windows 的支持。

![Gradle 控制台](gradle-console-rich-output.png){width=600}

此功能默认启用，但如果您想覆盖它，请在 `gradle.properties` 文件中添加以下 Gradle 属性：

```
org.gradle.console=plain
```

有关此属性及其选项的更多信息，请参阅 Gradle 关于[自定义日志格式](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_customizing_log_format)的文档。

### 在 KGP 诊断中集成 Problems API {id="integration-of-problems-api-within-kgp-diagnostics"}

此前，Kotlin Gradle 插件（KGP）只能将警告和错误等诊断信息作为纯文本输出报告到控制台或日志。

从 2.2.0 开始，KGP 引入了额外的报告机制：它现在使用 [Gradle 的 Problems API](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.problems/index.html)，这是一种在构建过程中报告丰富、结构化问题信息的标准化方式。

KGP 诊断现在更易于阅读，并且在不同的界面（如 Gradle CLI 和 IntelliJ IDEA）中显示更加一致。

此集成默认启用，需使用 Gradle 8.6 或更高版本。
由于该 API 仍在演进，请使用最新的 Gradle 版本以体验最新改进。

### KGP 与 `--warning-mode` 的兼容性 {id="kgp-compatibility-with-warning-mode"}

Kotlin Gradle 插件（KGP）诊断之前使用固定的严重级别报告问题，这意味着 Gradle 的 [`--warning-mode` 命令行选项](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_warnings)对 KGP 如何显示错误没有影响。

现在，KGP 诊断与 `--warning-mode` 选项兼容，提供了更大的灵活性。例如，您可以将所有警告转换为错误，或者完全禁用警告。

有了这一更改，KGP 诊断会根据选定的警告模式调整输出：

* 当您设置 `--warning-mode=fail` 时，具有 `Severity.Warning` 的诊断现在会被提升为 `Severity.Error`。
* 当您设置 `--warning-mode=none` 时，具有 `Severity.Warning` 的诊断将不会被记录。

此行为从 2.2.0 开始默认启用。

要忽略 `--warning-mode` 选项，请在 `gradle.properties` 文件中设置以下 Gradle 属性：

```
kotlin.internal.diagnostics.ignoreWarningMode=true
```

## 新的实验性构建工具 API {id="new-experimental-build-tools-api"}
<primary-label ref="experimental-general"/>

您可以将 Kotlin 与各种构建系统一起使用，例如 Gradle、Maven、Amper 等。然而，将 Kotlin 集成到各个系统以支持全套功能（例如增量编译以及与 Kotlin 编译器插件、守护进程和 Kotlin Multiplatform 的兼容性）需要耗费大量精力。

为了简化此流程，Kotlin 2.2.0 引入了新的实验性构建工具 API（BTA）。BTA 是一个通用 API，充当构建系统与 Kotlin 编译器生态系统之间的抽象层。通过这种方式，每个构建系统只需支持单一的 BTA 入口点。

目前，BTA 仅支持 Kotlin/JVM。JetBrains 的 Kotlin 团队已经在 Kotlin Gradle 插件（KGP）和 `kotlin-maven-plugin` 中使用了它。您可以通过这些插件试用 BTA，但该 API 本身尚未准备好供您在自己的构建工具集成中普遍使用。如果您对 BTA 提案感到好奇或想分享您的反馈，请参阅此 [KEEP](https://github.com/Kotlin/KEEP/issues/421) 提案。

要在以下工具中试用 BTA：

* 在 KGP 中，请在 `gradle.properties` 文件中添加以下属性：

```kotlin
kotlin.compiler.runViaBuildToolsApi=true
```   

* 在 Maven 中，您无需进行任何操作，它是默认启用的。

BTA 目前对 Maven 插件没有直接的好处，但它为更快交付新功能奠定了坚实的基础，例如[支持 Kotlin 守护进程](https://youtrack.jetbrains.com/issue/KT-77587/Maven-Introduce-Kotlin-daemon-support-and-make-it-enabled-by-default)以及[增量编译的稳定化](https://youtrack.jetbrains.com/issue/KT-77086/Stabilize-incremental-compilation-in-Maven)。

对于 KGP，使用 BTA 已经带来了以下好处：

* [改进的“进程内”编译器执行策略](#improved-in-process-compiler-execution-strategy)
* [更灵活地从 Kotlin 配置不同的编译器版本](#flexibility-to-configure-different-compiler-versions-from-kotlin)

### 改进的“进程内”编译器执行策略 {id="improved-in-process-compiler-execution-strategy"}

KGP 支持三种 [Kotlin 编译器执行策略](compiler-execution-strategy.md)。
此前，在 Gradle 守护进程内部运行编译器的“进程内（in process）”策略不支持增量编译。

现在，借助 BTA，“进程内”策略**确实**支持增量编译。要使用它，请在 `gradle.properties` 文件中添加以下属性：

```kotlin
kotlin.compiler.execution.strategy=in-process
```

### 灵活从 Kotlin 配置不同的编译器版本 {id="flexibility-to-configure-different-compiler-versions-from-kotlin"}

有时您可能希望在代码中使用较新的 Kotlin 编译器版本，同时让 KGP 保持在较旧的版本上——例如，在解决构建脚本弃用问题的同时尝试新的语言功能。或者您可能想要更新 KGP 的版本，但保留较旧的 Kotlin 编译器版本。

BTA 使这成为可能。以下是您在 `build.gradle.kts` 文件中配置它的方法：

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins { 
    kotlin("jvm") version "2.2.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories { 
    mavenCentral()
}

kotlin { 
    jvmToolchain(8)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class) 
    compilerVersion.set("2.1.21") // 与 2.2.0 不同的版本
}

```

BTA 支持针对前三个主要版本和一个后续主要版本配置 KGP 和 Kotlin 编译器版本。因此在 KGP 2.2.0 中，支持 Kotlin 编译器版本 2.1.x、2.0.x 和 1.9.25。KGP 2.2.0 还兼容未来的 Kotlin 编译器版本 2.2.x 和 2.3.x。

但是请记住，将不同的编译器版本与编译器插件一起使用可能会导致 Kotlin 编译器异常。Kotlin 团队计划在未来版本中解决这些类型的问题。

请在这些插件中试用 BTA，并在专用的 YouTrack 工单中向我们发送您的反馈：[KGP](https://youtrack.jetbrains.com/issue/KT-56574) 和 [Maven 插件](https://youtrack.jetbrains.com/issue/KT-73012)。

## 标准库 {id="standard-library"}

在 Kotlin 2.2.0 中，[`Base64` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/) 和 [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/) 现已达到 [Stable](components-stability.md#stability-levels-explained) 状态。

### Stable 的 Base64 编码与解码 {id="stable-base64-encoding-and-decoding"}

Kotlin 1.8.20 引入了[对 Base64 编码和解码的实验性支持](whatsnew1820.md#support-for-base64-encoding)。
在 Kotlin 2.2.0 中，[Base64 API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/) 现已达到 [Stable](components-stability.md#stability-levels-explained) 状态，并包含四种编码方案，其中新引入的 `Base64.Pem` 是在此版本中添加的：

* [`Base64.Default`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/) 使用标准的 [Base64 编码方案](https://www.rfc-editor.org/rfc/rfc4648#section-4)。

  > `Base64.Default` 是 `Base64` 类的伴生对象。
  > 因此，您可以使用 `Base64.encode()` 和 `Base64.decode()` 来调用其函数，而不必使用 `Base64.Default.encode()` 和 `Base64.Default.decode()`。
  >
  {style="tip"}

* [`Base64.UrlSafe`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-url-safe.html) 使用[“URL 和文件名安全”](https://www.rfc-editor.org/rfc/rfc4648#section-5)编码方案。
* [`Base64.Mime`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-mime.html) 使用 [MIME](https://www.rfc-editor.org/rfc/rfc2045#section-6.8) 编码方案，在编码期间每 76 个字符插入一个行分隔符，并在解码期间跳过非法字符。
* `Base64.Pem` 像 `Base64.Mime` 一样对数据进行编码，但将行长度限制为 64 个字符。

您可以使用 Base64 API 将二进制数据编码为 Base64 字符串，并将其解码回字节。

示例如下：

```kotlin
val foBytes = "fo".map { it.code.toByte() }.toByteArray()
Base64.Default.encode(foBytes) // "Zm8="
// 或者：
// Base64.encode(foBytes)

val foobarBytes = "foobar".map { it.code.toByte() }.toByteArray()
Base64.UrlSafe.encode(foobarBytes) // "Zm9vYmFy"

Base64.Default.decode("Zm8=") // foBytes
// 或者：
// Base64.decode("Zm8=")

Base64.UrlSafe.decode("Zm9vYmFy") // foobarBytes
```

在 JVM 上，使用 `.encodingWith()` 和 `.decodingWith()` 扩展函数通过输入流和输出流进行 Base64 编码和解码：

```kotlin
import kotlin.io.encoding.*
import java.io.ByteArrayOutputStream

fun main() {
    val output = ByteArrayOutputStream()
    val base64Output = output.encodingWith(Base64.Default)

    base64Output.use { stream ->
        stream.write("Hello World!!".encodeToByteArray()) 
    }

    println(output.toString())
    // SGVsbG8gV29ybGQhIQ==
}
```

### 使用 `HexFormat` API 进行 Stable 的十六进制解析与格式化 {id="stable-hexadecimal-parsing-and-formatting-with-the-hexformat-api"}

在 [Kotlin 1.9.0](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals) 中引入的 [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/) 现已达到 [Stable](components-stability.md#stability-levels-explained) 状态。
您可以使用它在数值和十六进制字符串之间进行转换。

例如：

```kotlin
fun main() {
    //sampleStart
    println(93.toHexString())
    //sampleEnd
}
```
{kotlin-runnable="true"}

有关更多信息，请参阅[用于格式化和解析十六进制数的新 HexFormat 类](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals)。

## Compose 编译器 {id="compose-compiler"}

在此版本中，Compose 编译器引入了对可组合函数引用的支持，并更改了若干功能标志的默认值。

### 支持 `@Composable` 函数引用 {id="support-for-composable-function-references"}

从 Kotlin 2.2.0 版本开始，Compose 编译器支持可组合函数引用的声明和使用：

```kotlin
val content: @Composable (String) -> Unit = ::Text

@Composable fun App() {
    content("My App")
}
```

可组合函数引用在运行时的行为与可组合 lambda 对象略有不同。特别是，可组合 lambda 通过继承 `ComposableLambda` 类允许对跳过（skipping）进行更精细的控制。函数引用预期实现 `KCallable` 接口，因此无法对其应用相同的优化。

### 默认启用 `PausableComposition` 功能标志 {id="pausablecomposition-feature-flag-enabled-by-default"}

从 Kotlin 2.2.0 开始，默认启用 `PausableComposition` 功能标志。该标志会调整可重启函数的 Compose 编译器输出，允许运行时强制跳过行为，从而通过跳过每个函数来有效暂停组合。这使得繁重的组合可以在各帧之间拆分，未来版本中预取（prefetching）将使用该机制。

要禁用此功能标志，请在 Gradle 配置中添加以下内容：

```kotlin
// build.gradle.kts
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.PausableComposition.disabled())
}
```

### 默认启用 `OptimizeNonSkippingGroups` 功能标志 {id="optimizenonskippinggroups-feature-flag-enabled-by-default"}

从 Kotlin 2.2.0 开始，默认启用 `OptimizeNonSkippingGroups` 功能标志。该优化通过移除为不可跳过的可组合函数生成的组调用来提高运行时性能。它不应在运行时导致任何可观察到的行为变化。

如果遇到任何问题，您可以通过禁用该功能标志来验证是否由此更改引起。如有任何问题，请反馈至 [Jetpack Compose 问题跟踪器](https://issuetracker.google.com/issues/new?component=610764&template=1424126)。

要禁用 `OptimizeNonSkippingGroups` 标志，请在 Gradle 配置中添加以下内容：

```kotlin
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups.disabled())
}
```

### 已弃用的功能标志 {id="deprecated-feature-flags"}

`StrongSkipping` 和 `IntrinsicRemember` 功能标志现已弃用，并将在未来版本中移除。如果您遇到需要禁用这些功能标志的问题，请反馈至 [Jetpack Compose 问题跟踪器](https://issuetracker.google.com/issues/new?component=610764&template=1424126)。

## 破坏性变更与弃用 {id="breaking-changes-and-deprecations"}

本节重点列出了值得注意的重要破坏性变更和弃用。有关此版本中所有破坏性变更和弃用的完整概述，请参阅我们的[兼容性指南](compatibility-guide-22.md)。

* 从 Kotlin 2.2.0 开始，编译器[不再支持 `-language-version=1.6` 或 `-language-version=1.7`](compatibility-guide-22.md#drop-support-in-language-version-for-1-6-and-1-7)。早于 1.8 的语言功能集不再受支持，但语言本身仍完全向后兼容 Kotlin 1.0。
* 弃用对 Ant 构建系统的支持。长期以来，Kotlin 对 Ant 的支持一直未处于积极开发中，且由于其用户群相对较小，没有进一步维护的计划。我们计划在 2.3.0 中移除 Ant 支持。
* Kotlin 2.2.0 将 Gradle 中的 [`kotlinOptions{}` 块的弃用级别提升为错误](compatibility-guide-22.md#deprecate-kotlinoptions-dsl)。请改用 `compilerOptions{}` 块。有关更新构建脚本的指导，请参阅[从 `kotlinOptions{}` 迁移到 `compilerOptions{}`](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)。
* Kotlin 脚本编写仍然是 Kotlin 生态系统的重要组成部分，但我们正专注于特定用例，例如自定义脚本编写，以及 `gradle.kts` 和 `main.kts` 脚本，以提供更好的体验。要了解更多信息，请参阅我们更新的[博客文章](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/)。因此，Kotlin 2.2.0 弃用了对以下内容的支持：
  * REPL
  * JSR-223：由于此 [JSR](https://jcp.org/en/jsr/detail?id=223) 处于 **Withdrawn**（已撤回）状态，JSR-223 实现将继续在语言版本 1.9 下工作，但将来不会迁移到使用 K2 编译器。
  * `KotlinScriptMojo` Maven 插件：该插件未能获得足够的关注。如果继续使用它，您将会看到编译器警告。
* 在 Kotlin 2.2.0 中，[`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#) 中的 [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 函数现在[会替换已配置的源，而不是追加它们](compatibility-guide-22.md#correct-setsource-function-in-kotlincompiletool-to-replace-sources)。如果您想添加源而不替换现有源，请使用 [`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 函数。
* `BaseKapt` 中的 [`annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) 类型已[从 `MutableList<Any>` 更改为 `MutableList<CommandLineArgumentProvider>`](compatibility-guide-22.md#deprecate-basekapt-annotationprocessoroptionproviders-property)。如果您的代码当前将列表作为单个元素添加，请使用 `addAll()` 函数代替 `add()` 函数。
* 随着旧版 Kotlin/JS 后端中使用的无效代码消除（DCE）工具被弃用，与 DCE 相关的剩余 DSL 现已从 Kotlin Gradle 插件中移除：
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDce` 接口
  * `org.jetbrains.kotlin.gradle.targets.js.dsl.KotlinJsBrowserDsl.dceTask(body: Action<KotlinJsDce>)` 函数
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceCompilerToolOptions` 接口
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceOptions` 接口

  当前的 [JS IR 编译器](js-ir-compiler.md)开箱即用地支持 DCE，并且 [`@JsExport`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/-js-export/) 注解允许指定在 DCE 期间保留哪些 Kotlin 函数和类。

* 已弃用的 `kotlin-android-extensions` 插件在 [Kotlin 2.2.0 中已被移除](compatibility-guide-22.md#deprecate-kotlin-android-extensions-plugin)。请改用 `kotlin-parcelize` 插件生成 `Parcelable` 实现，并使用 Android Jetpack 的[视图绑定（view bindings）](https://developer.android.com/topic/libraries/view-binding)处理合成视图（synthetic views）。
* 实验性的 `kotlinArtifacts` API [在 Kotlin 2.2.0 中已弃用](compatibility-guide-22.md#deprecate-kotlinartifacts-api)。请使用 Kotlin Gradle 插件中提供的当前 DSL 来[构建最终原生二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。如果这不足以完成迁移，请在此 [YouTrack 问题](https://youtrack.jetbrains.com/issue/KT-74953)中留言。
* 在 Kotlin 1.9.0 中弃用的 `KotlinCompilation.source` 现已[从 Kotlin Gradle 插件中移除](compatibility-guide-22.md#deprecate-kotlincompilation-source-api)。
* 实验性通用化模式的形参[在 Kotlin 2.2.0 中已弃用](compatibility-guide-22.md#deprecate-commonization-parameters)。请清除通用化缓存以删除无效的编译工件。
* 已弃用的 `konanVersion` 属性现已[从 `CInteropProcess` 任务中移除](compatibility-guide-22.md#deprecate-konanversion-in-cinteropprocess)。请改用 `CInteropProcess.kotlinNativeVersion`。
* 使用已弃用的 `destinationDir` 属性现在将[导致错误](compatibility-guide-22.md#deprecate-destinationdir-in-cinteropprocess)。请改用 `CInteropProcess.destinationDirectory.set()`。

## 文档更新 {id="documentation-updates"}

该版本带来了显着的文档变更，包括将 Kotlin Multiplatform 文档迁移至 [KMP 门户](https://kotlinlang.org/docs/multiplatform/get-started.html)。

此外，我们创建了新页面和教程，并对现有内容进行了翻新。

### 新增及翻新的教程 {id="new-and-revamped-tutorials"}

* [Kotlin 进阶之旅](kotlin-tour-welcome.md) – 让您的 Kotlin 理解更上一层楼。了解何时使用扩展函数、接口、类等。
* [构建使用 Spring AI 的 Kotlin 应用](spring-ai-guide.md) – 了解如何创建使用 OpenAI 和向量数据库回答问题的 Kotlin 应用。
* [](jvm-create-project-with-spring-boot.md) – 了解如何使用 IntelliJ IDEA 的**新建项目**向导通过 Gradle 创建 Spring Boot 项目。
* [Kotlin 与 C 映射教程系列](mapping-primitive-data-types-from-c.md) – 了解 Kotlin 和 C 之间不同类型和结构的映射关系。
* [使用 C 互操作和 libcurl 创建应用](native-app-with-c-and-libcurl.md) – 创建一个可以使用 libcurl C 库原生运行的简单 HTTP 客户端。
* [创建您的 Kotlin Multiplatform 库](https://kotlinlang.org/docs/multiplatform/create-kotlin-multiplatform-library.html) – 了解如何使用 IntelliJ IDEA 创建和发布多平台库。
* [使用 Ktor 和 Kotlin Multiplatform 构建全栈应用程序](https://ktor.io/docs/full-stack-development-with-kotlin-multiplatform.html) – 本教程现在使用 IntelliJ IDEA 代替 Fleet，并结合了 Material 3 以及最新版本的 Ktor 和 Kotlin。
* [在 Compose Multiplatform 应用中管理本地资源环境](https://kotlinlang.org/docs/multiplatform/compose-resource-environment.html) – 了解如何管理应用程序的资源环境，例如应用内主题和语言。

### 新增及翻新的页面 {id="new-and-revamped-pages"}

* [Kotlin AI 开发概述](kotlin-ai-apps-development-overview.md) – 探索 Kotlin 在构建 AI 驱动应用方面的能力。
* [Dokka 迁移指南](https://kotlinlang.org/docs/dokka-migration.html) – 了解如何迁移到 Dokka Gradle 插件的 v2 版本。
* [](metadata-jvm.md) – 探索有关针对 JVM 编译的 Kotlin 类读取、修改和生成元数据的指导。
* [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) – 通过教程和示例项目了解如何配置环境、添加 Pod 依赖项或将 Kotlin 项目用作 CocoaPod 依赖项。
* Compose Multiplatform 的新页面，以支持 iOS 稳定版发布：
    * 特别是[导航](https://kotlinlang.org/docs/multiplatform/compose-navigation.html)和[深层链接（Deep linking）](https://kotlinlang.org/docs/multiplatform/compose-navigation-deep-links.html)。
    * [在 Compose 中实现布局](https://kotlinlang.org/docs/multiplatform/compose-layout.html)。
    * [本地化字符串](https://kotlinlang.org/docs/multiplatform/compose-localize-strings.html)以及其他国际化（i18n）页面（例如对从右到左语言的支持）。
* [Compose 热重载（Hot Reload）](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html) – 了解如何在桌面目标中使用 Compose 热重载以及如何将其添加到现有项目中。
* [Exposed 迁移](https://www.jetbrains.com/help/exposed/migrations.html) – 了解 Exposed 提供的用于管理数据库架构变更的工具。

## 如何更新至 Kotlin 2.2.0 {id="how-to-update-to-kotlin-2-2-0"}

Kotlin 插件作为捆绑插件在 IntelliJ IDEA 和 Android Studio 中分发。

要更新到新的 Kotlin 版本，请在构建脚本中[将 Kotlin 版本更改](releases.md#update-to-a-new-kotlin-version)为 2.2.0。