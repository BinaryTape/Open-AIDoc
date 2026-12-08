[//]: # (title: Kotlin 2.2.20 的最新变化)

<web-summary>阅读 Kotlin 2.2.20 发行说明，涵盖新增语言功能、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及对 Gradle 和 Maven 的构建工具支持。</web-summary>

_[发布日期：2025 年 9 月 10 日](releases.md#release-history)_

<tldr>
    <p>有关问题修复版本 2.2.21 的详细信息，请参阅<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.21">变更日志</a></p>
</tldr>

Kotlin 2.2.20 现已发布，为 Web 开发带来了重大变更。[Kotlin/Wasm 现已进入 Beta 阶段](#kotlin-wasm)，并对 [JavaScript 互操作中的异常处理](#improved-exception-handling-in-kotlin-wasm-and-javascript-interop)、[npm 依赖项管理](#separated-npm-dependencies)、[内置浏览器调试支持](#support-for-debugging-in-browsers-without-configuration)进行了改进，还新增了[适用于 `js` 和 `wasmJs` 目标的共享源集](#shared-source-set-for-js-and-wasmjs-targets)。

此外，以下是一些主要亮点：

* **Kotlin Multiplatform**：[Swift 导出默认可用](#swift-export-available-by-default)、[用于 Kotlin 库的稳定跨平台编译](#stable-cross-platform-compilation-for-kotlin-libraries)，以及[声明通用依赖项的新方法](#new-approach-for-declaring-common-dependencies)。
* **语言**：[向具有挂起函数类型的重载传递 lambda 时改进了重载解析](#improved-overload-resolution-for-lambdas-with-suspend-function-types)。
* **Kotlin/Native**：[支持 Xcode 26、栈金丝雀（stack canaries），以及减小 release 二进制文件的体积](#kotlin-native)。
* **Kotlin/JS**：[`Long` 值编译为 JavaScript `BigInt`](#usage-of-the-bigint-type-to-represent-kotlin-s-long-type)。

> Compose Multiplatform for Web 进入 Beta 阶段。在我们的[博客文章](https://blog.jetbrains.com/kotlin/2025/09/compose-multiplatform-1-9-0-compose-for-web-beta/)中了解详情。
>
{style="note"}

你还可以在此视频中查看更新简要概述：

<video src="https://www.youtube.com/v/QWpp5-LlTqA" title="Kotlin 2.2.21 的最新变化"/>

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## IDE 支持 {id="ide-support"}

支持 Kotlin 2.2.20 的 Kotlin 插件已打包在最新版本的 IntelliJ IDEA 和 Android Studio 中。
要进行更新，你只需在构建脚本中将 Kotlin 版本更改为 2.2.20 即可。

详情请参阅[更新到新版本](releases.md#update-to-a-new-kotlin-version)。

## 语言 {id="language"}

在 Kotlin 2.2.20 中，你可以试用计划在 Kotlin 2.3.0 中推出的即将发布的语言功能，包括[向具有 `suspend` 函数类型的重载传递 lambda 时改进的重载解析](#improved-overload-resolution-for-lambdas-with-suspend-function-types)以及[在具有显式返回值类型的表达式体中支持 `return` 语句](#support-for-return-statements-in-expression-bodies-with-explicit-return-types)。此版本还包括对 [`when` 表达式穷举性检查](#data-flow-based-exhaustiveness-checks-for-when-expressions)、[具体化 `Throwable` 捕获](#support-for-reified-types-in-catch-clauses)以及 [Kotlin 协约](#improved-kotlin-contracts)的改进。

### 改进了包含 `suspend` 函数类型的 lambda 的重载解析 {id="improved-overload-resolution-for-lambdas-with-suspend-function-types"}

此前，当重载一个同时包含常规函数类型和 `suspend` 函数类型的函数时，传递 lambda 会导致重载解析歧义错误。你可以通过显式类型转换来解决此错误，但编译器会错误地报告 `No cast needed` 警告：

```kotlin
// 定义两个重载
fun transform(block: () -> Int) {}
fun transform(block: suspend () -> Int) {}

fun test() {
    // 失败并提示重载解析歧义
    transform({ 42 })

    // 使用显式类型转换，但编译器错误地报告 
    // "No cast needed" 警告
    transform({ 42 } as () -> Int)
}
```

做出此项更改后，当你同时定义常规函数类型和 `suspend` 函数类型的重载时，未进行类型转换的 lambda 将解析为常规重载。使用 `suspend` 关键字可以显式解析为挂起重载：

```kotlin
// 解析为 transform(() -> Int)
transform({ 42 })

// 解析为 transform(suspend () -> Int)
transform(suspend { 42 })
```

该行为将在 Kotlin 2.3.0 中默认启用。如需立即测试，可以使用以下编译器选项将语言版本设置为 `2.3`：

```kotlin
-language-version 2.3
```

或者在你的 `build.gradle(.kts)` 文件中进行配置：

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_3)
    }
}
```

欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-23610) 中提供反馈。

### 在具有显式返回值类型的表达式体中支持 `return` 语句 {id="support-for-return-statements-in-expression-bodies-with-explicit-return-types"}

此前，在表达式体中使用 `return` 会导致编译器错误，因为这可能导致函数的返回值类型被推断为 `Nothing`。

```kotlin
fun example() = return 42
// Error: Returns are prohibited for functions with an expression body
```

做出此项更改后，只要显式写出返回值类型，你现在就可以在表达式体中使用 `return`：

```kotlin
// 显式指定返回值类型
fun getDisplayNameOrDefault(userId: String?): String = getDisplayName(userId ?: return "default")

// 失败，因为它没有显式指定返回值类型
fun getDisplayNameOrDefault(userId: String?) = getDisplayName(userId ?: return "default")
```

类似地，具有表达式体的函数中，lambda 和嵌套表达式内部的 `return` 语句过去会意外地通过编译。Kotlin 现在支持这些情况，前提是必须显式指定返回值类型。未显式指定返回值类型的情况将在 Kotlin 2.3.0 中弃用：

```kotlin
// 返回值类型未显式指定，且 return 语句位于 lambda 内部，
// 这种情况将被弃用
fun returnInsideLambda() = run { return 42 }

// 返回值类型未显式指定，且 return 语句位于局部变量的
// 初始值设定项内部，这种情况将被弃用
fun returnInsideIf() = when {
    else -> {
        val result = if (someCondition()) return "" else "value"
        result
    }
}
```

该行为将在 Kotlin 2.3.0 中默认启用。如需立即测试，可以使用以下编译器选项将语言版本设置为 `2.3`：

```kotlin
-language-version 2.3
```

或者在你的 `build.gradle(.kts)` 文件中进行配置：

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_3)
    }
}
```

欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76926) 中提供反馈。

### 基于数据流的 `when` 表达式穷举性检查 {id="data-flow-based-exhaustiveness-checks-for-when-expressions"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 引入了针对 `when` 表达式的**基于数据流**的穷举性检查。此前，编译器的检查仅限于 `when` 表达式本身，通常会迫使你添加冗余的 `else` 分支。通过本次更新，编译器现在可以跟踪先前的条件检查和提前返回，从而使你可以移除冗余的 `else` 分支。

例如，编译器现在能够识别出当满足 `if` 条件时函数会返回，因此 `when` 表达式只需处理剩余的情况：

```kotlin
enum class UserRole { ADMIN, MEMBER, GUEST }

fun getPermissionLevel(role: UserRole): Int {
    // 在 when 表达式外部处理 Admin 的情况
    if (role == UserRole.ADMIN) return 99

    return when (role) {
        UserRole.MEMBER -> 10
        UserRole.GUEST -> 1
        // 你不再需要包含此 else 分支 
        // else -> throw IllegalStateException()
    }
}
```

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。如需启用，请在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xdata-flow-based-exhaustiveness")
    }
}
```

### 在 `catch` 子句中支持具体化类型 {id="support-for-reified-types-in-catch-clauses"}
<primary-label ref="experimental-opt-in"/>

在 Kotlin 2.2.20 中，编译器现在允许在 `inline` 函数的 `catch` 子句中使用[具体化泛型类型形参](inline-functions.md#reified-type-parameters)。

示例如下：

```kotlin
inline fun <reified ExceptionType : Throwable> handleException(block: () -> Unit) {
    try {
        block()
        // 做出更改后现在允许这样做
    } catch (e: ExceptionType) {
        println("Caught specific exception: ${e::class.simpleName}")
    }
}

fun main() {
    // 尝试执行可能抛出 IOException 的操作
    handleException<java.io.IOException> {
        throw java.io.IOException("File not found")
    }
    // Caught specific exception: IOException
}
```

此前，在 `inline` 函数中尝试捕获具体化的 `Throwable` 类型会导致错误。

该行为将在 Kotlin 2.4.0 中默认启用。如需立即使用，请在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-reified-type-in-catch")
    }
}
```

Kotlin 团队感谢外部贡献者 [Iven Krall](https://github.com/kralliv) 做出的贡献。

### 改进的 Kotlin 协约 {id="improved-kotlin-contracts"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 对 [Kotlin 协约](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/contract.html) 引入了多项改进，包括：

* [在协约类型断言中支持泛型](#support-for-generics-in-contract-type-assertions)。
* [在属性访问器和特定运算符函数内部支持协约](#support-for-contracts-inside-property-accessors-and-specific-operator-functions)。
* [在协约中支持 `returnsNotNull()` 函数](#support-for-the-returnsnotnull-function-in-contracts)，作为在满足条件时确保返回值非 null 的方式。
* [新增 `holdsIn` 关键字](#new-holdsin-keyword)，允许假定在传入 lambda 内部时条件为 true。

这些改进处于[实验性阶段](components-stability.md#stability-levels-explained)。若要选用，声明协约时仍需使用 `@OptIn(ExperimentalContracts::class)` 注解。`holdsIn` 关键字和 `returnsNotNull()` 函数还需要 `@OptIn(ExperimentalExtendedContracts::class)` 注解。

要使用这些改进，你还需要添加下文各节中描述的编译器选项。

欢迎在我们的[问题跟踪器](https://kotl.in/issue)中提供反馈。

#### 在协约类型断言中支持泛型 {id="support-for-generics-in-contract-type-assertions"}

你现在可以编写对泛型类型执行类型断言的协约：

```kotlin
import kotlin.contracts.*

sealed class Failure {
    class HttpError(val code: Int) : Failure()
    // 在此处插入其他 failure 类型
}

sealed class Result<out T, out F : Failure> {
    class Success<T>(val data: T) : Result<T, Nothing>()
    class Failed<F : Failure>(val failure: F) : Result<Nothing, F>()
}

@OptIn(ExperimentalContracts::class)
// 使用协约断言泛型类型
fun <T, F : Failure> Result<T, F>.isHttpError(): Boolean {
    contract {
        returns(true) implies (this@isHttpError is Result.Failed<Failure.HttpError>)
    }
    return this is Result.Failed && this.failure is Failure.HttpError
}
```

在此示例中，协约对 `Result` 对象执行类型断言，允许编译器安全地将其[智能转换](typecasts.md#smart-casts)为断言的泛型类型。

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。若要选用，请在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-contracts-on-more-functions")
    }
}
```

#### 在属性访问器和特定运算符函数内部支持协约 {id="support-for-contracts-inside-property-accessors-and-specific-operator-functions"}

你现在可以在属性访问器和特定运算符函数内定义协约。这使你可以在更多类型的声明中使用协约，从而赋予其更高的灵活性。

例如，你可以在 getter 内部使用协约来为接收者对象启用智能转换：

```kotlin
import kotlin.contracts.*

val Any.isHelloString: Boolean
    get() {
        @OptIn(ExperimentalContracts::class)
        // 当 getter 返回 true 时，启用将接收者智能转换为 String
        contract { returns(true) implies (this@isHelloString is String) }
        return "hello" == this
    }

fun printIfHelloString(x: Any) {
    if (x.isHelloString) {
        // 在接收者智能转换为 String 后打印长度
        println(x.length)
        // 5
    }
}
```

此外，你还可以在以下运算符函数中使用协约：

* `invoke`
* `contains`
* `rangeTo`、`rangeUntil`
* `componentN`
* `iterator`
* `unaryPlus`、`unaryMinus`、`not`
* `inc`、`dec`

以下是在运算符函数中使用协约以确保 lambda 内部变量完成初始化的示例：

```kotlin
import kotlin.contracts.*

class Runner {
    @OptIn(ExperimentalContracts::class)
    // 启用对在 lambda 内部赋值的变量的初始化
    operator fun invoke(block: () -> Unit) {
        contract {
            callsInPlace(block, InvocationKind.EXACTLY_ONCE)
        }
        block()
    }
}

fun testOperator(runner: Runner) {
    val number: Int
    runner {
        number = 1
    }
    // 在协约保证明确初始化后打印该值
    println(number)
    // 1
}
```

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。若要选用，请在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-contracts-on-more-functions")
    }
}
```

#### 在协约中支持 `returnsNotNull()` 函数 {id="support-for-the-returnsnotnull-function-in-contracts"}

Kotlin 2.2.20 为协约引入了 [`returnsNotNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/returns-not-null.html) 函数。你可以使用此函数来确保当满足特定条件时函数返回非 null 值。这通过单个简洁的函数替代了独立的可空与不可空函数重载，从而简化了代码：

```kotlin
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class, ExperimentalExtendedContracts::class)
fun decode(encoded: String?): String? {
    contract {
        // 当输入非 null 时保证返回值非 null
        (encoded != null) implies (returnsNotNull())
    }
    if (encoded == null) return null
    return java.net.URLDecoder.decode(encoded, "UTF-8")
}

fun useDecodedValue(s: String?) {
    // 由于返回值可能为 null，因此使用安全调用
    decode(s)?.length
    if (s != null) {
        // 智能转换后将返回值视为非 null
        decode(s).length
    }
}
```

在此示例中，`decode()` 函数中的协约允许编译器在输入非 null 时对其返回值进行智能转换，从而无需额外的 null 检查或多个重载。

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。若要选用，请在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-condition-implies-returns-contracts")
    }
}
```

#### 新增 `holdsIn` 关键字 {id="new-holdsin-keyword"}

Kotlin 2.2.20 为协约引入了新的 [`holdsIn`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/holds-in.html) 关键字。你可以使用它来确保在特定 lambda 内部假定布尔条件为 `true`。这使你能够利用协约构建带有条件智能转换的 DSL。

示例如下：

```kotlin
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class, ExperimentalExtendedContracts::class)
fun <T> T.alsoIf(condition: Boolean, block: (T) -> Unit): T {
    contract {
        // 声明该 lambda 最多运行一次
        callsInPlace(block, InvocationKind.AT_MOST_ONCE)
        // 声明在 lambda 内部假定该条件为 true
        condition holdsIn block
    }
    if (condition) block(this)
    return this
}

fun useApplyIf(input: Any) {
    val result = listOf(1, 2, 3)
        .first()
        .alsoIf(input is Int) {
            // 在 lambda 内部，input 形参被智能转换为 Int
            // 打印 input 与列表第一个元素的和
            println(input + it)
            // 2
        }
        .toString()
}
```

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。若要选用，请在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-holdsin-contract")
    }
}
```

## Kotlin/JVM：在 `when` 表达式中支持 `invokedynamic` {id="kotlin-jvm-support-invokedynamic-with-when-expressions"}
<primary-label ref="experimental-opt-in"/> 

在 Kotlin 2.2.20 中，你现在可以使用 `invokedynamic` 编译 `when` 表达式。此前，具有多个类型检查的 `when` 表达式会在字节码中编译为冗长的 `instanceof` 检查链。

现在，当满足以下条件时，你可以对 `when` 表达式使用 `invokedynamic` 来生成更小的字节码（类似于 Java `switch` 语句生成的字节码）：

* 除 `else` 外的所有条件均为 `is` 或 `null` 检查。
* 表达式不包含[保护条件 (`if`)](control-flow.md#guard-conditions-in-when-expressions)。
* 条件不包含无法直接进行类型检查的类型，例如可变 Kotlin 集合（`MutableList`）或函数类型（`kotlin.Function1`、`kotlin.Function2` 等）。
* 除 `else` 外至少有两个条件。
* 所有分支都检查 `when` 表达式的同一个主体对象。

例如：

```kotlin
open class Example

class A : Example()
class B : Example()
class C : Example()

fun test(e: Example) = when (e) {
    // 配合 SwitchBootstraps.typeSwitch 使用 invokedynamic
    is A -> 1
    is B -> 2
    is C -> 3
    else -> 0
}
```

启用新功能后，此示例中的 `when` 表达式将编译为单个 `invokedynamic` 类型切换，而不是多个 `instanceof` 检查。

要启用此功能，请使用 JVM target 21 或更高版本编译你的 Kotlin 代码，并添加以下编译器选项：

```bash
-Xwhen-expressions=indy
```

或者将其添加到 `build.gradle(.kts)` 文件的 `compilerOptions {}` 块中：

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwhen-expressions=indy")
    }
}
```

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-65688) 中提供反馈。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.2.20 为 Kotlin Multiplatform 带来了重大更改：Swift 导出默认可用、提供了全新的共享源集，并且你可以尝试一种管理通用依赖项的新方法。

### Swift 导出默认可用 {id="swift-export-available-by-default"}
<primary-label ref="experimental-general"/> 

Kotlin 2.2.20 引入了对 Swift 导出的实验性支持。它允许你直接导出 Kotlin 源代码并以地道的 Swift 风格调用 Kotlin 代码，不再需要 Objective-C 头文件。

这将显著改善面向 Apple 目标的多平台开发。例如，如果你有一个包含顶层函数的 Kotlin 模块，Swift 导出可以实现干净的、模块专用的导入，去除了令人困惑的 Objective-C 下划线和重整（mangled）名称。

主要特性包括：

* **多模块支持**。每个 Kotlin 模块都导出为单独的 Swift 模块，从而简化函数调用。
* **包支持**。在导出期间会显式保留 Kotlin 包，避免在生成的 Swift 代码中出现命名冲突。
* **类型别名**。Kotlin 类型别名会在 Swift 中导出并保留，从而提高可读性。
* **增强的基本类型为 null 性支持**。与 Objective-C 互操作需要将 `Int?` 等类型装箱为包装类（如 `KotlinInt`）以保留为 null 性不同，Swift 导出可直接转换为 null 性信息。
* **重载**。你可以在 Swift 中调用 Kotlin 的重载函数而不会产生歧义。
* **扁平化包结构**。你可以将 Kotlin 包转换为 Swift 枚举，从而从生成的 Swift 代码中移除包前缀。
* **模块名称自定义**。你可以在 Kotlin 项目的 Gradle 配置中自定义生成的 Swift 模块名称。

#### 如何启用 Swift 导出 {id="how-to-enable-swift-export"}

该功能目前处于[实验性阶段](components-stability.md#stability-levels-explained)，且仅适用于使用[直接集成](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)将 iOS 框架连接到 Xcode 项目的项目。这是在 IntelliJ IDEA 中使用 Kotlin Multiplatform 插件或通过 [Web 向导](https://kmp.jetbrains.com/)创建的多平台项目的标准配置。

如需试用 Swift 导出，请配置你的 Xcode 项目：

1. 在 Xcode 中打开项目设置。
2. 在 **Build Phases** 选项卡上，找到包含 `embedAndSignAppleFrameworkForXcode` 任务的 **Run Script** 阶段。
3. 修改脚本，使其在运行脚本阶段改为使用 `embedSwiftExportForXcode` 任务：

   ```bash
   ./gradlew :<Shared module name>:embedSwiftExportForXcode
   ```

   ![添加 Swift 导出脚本](xcode-swift-export-run-script-phase.png){width=700}

4. 构建项目。Swift 模块将生成在构建输出目录中。

该功能默认可用。如果你已在先前版本中启用了该功能，现在可以从 `gradle.properties` 文件中移除 `kotlin.experimental.swift-export.enabled`。

> 为节省时间，你可以克隆我们已配置好 Swift 导出的[公共示例](https://github.com/Kotlin/swift-export-sample)。
>
{style="tip"}

有关 Swift 导出的更多信息，请参阅我们的[文档](native-swift-export.md)。

#### 提供反馈 {id="leave-feedback"}

我们计划在未来的 Kotlin 版本中扩展并逐步稳定对 Swift 导出的支持。在 Kotlin 2.2.20 之后，我们将重点改进 Kotlin 与 Swift 之间的互操作性，特别是围绕协程和 flow。

对 Swift 导出的支持是 Kotlin Multiplatform 的一项重大变更。欢迎提供反馈：

* 在 Kotlin Slack 中直接与开发团队联系 – [获取邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)并加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) 频道。
* 在 [YouTrack](https://kotl.in/issue) 中报告你在使用 Swift 导出时遇到的任何问题。

### 适用于 `js` 和 `wasmJs` 目标的共享源集 {id="shared-source-set-for-js-and-wasmjs-targets"}

此前，Kotlin Multiplatform 默认不包含适用于 JavaScript (`js`) 和 WebAssembly (`wasmJs`) Web 目标的共享源集。要在 `js` 和 `wasmJs` 之间共享代码，你必须手动配置自定义源集，或者在两处编写代码（一处针对 `js`，另一处针对 `wasmJs`）。例如：

```kotlin
// commonMain
expect suspend fun readCopiedText(): String

// jsMain
external interface Navigator { val clipboard: Clipboard }
// JS 和 Wasm 中的互操作不同
external interface Clipboard { fun readText(): Promise<String> }
external val navigator: Navigator

suspend fun readCopiedText(): String {
    // JS 和 Wasm 中的互操作不同
    return navigator.clipboard.readText().await()
}

// wasmJsMain
external interface Navigator { val clipboard: Clipboard }
external interface Clipboard { fun readText(): Promise<JsString> }
external val navigator: Navigator

suspend fun readCopiedText(): String {
    return navigator.clipboard.readText().await().toString()
}
```

从此版本开始，当你使用[默认层次结构模板](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)时，Kotlin Gradle 插件会添加一个新的 Web 共享源集（包含 `webMain` 和 `webTest`）。

做出此项更改后，`web` 源集成为 `js` 和 `wasmJs` 源集的父源集。更新后的源集层次结构如下所示：

![将默认层次结构模板与 web 结合使用的示例](default-hierarchy-example-with-web.svg)

新源集允许你同时针对 `js` 和 `wasmJs` 目标编写同一套代码。你可以将共享代码放入 `webMain` 中，并使其自动在两者中生效：

```kotlin
// commonMain
expect suspend fun readCopiedText(): String

// webMain
@OptIn(ExperimentalWasmJsInterop::class)
private suspend fun <R : JsAny?> Promise<R>.await(): R = suspendCancellableCoroutine { continuation ->
    this.then(
        onFulfilled = { continuation.resumeWith(Result.success(it)); null },
        onRejected = { continuation.resumeWithException(it.asJsException()); null }
    )
}

external interface Navigator { val clipboard: Clipboard }
external interface Clipboard { fun readText(): Promise<JsString> }
external val navigator: Navigator

actual suspend fun readCopiedText(): String {
    return navigator.clipboard.readText().await().toString()
}
```

此更新简化了 `js` 和 `wasmJs` 目标之间的代码共享。在以下两种情况下特别有用：

* 如果你是库作者，并且希望在不复制代码的情况下同时添加对 `js` 和 `wasmJs` 目标的支持。
* 如果你正在开发面向 Web 的 Compose Multiplatform 应用程序，可以为 `js` 和 `wasmJs` 目标启用交叉编译，以获得更广泛的浏览器兼容性。借助这种回退模式，当你创建网站时，它可以在所有浏览器上开箱即用，因为现代浏览器使用 `wasmJs`，而较旧的浏览器使用 `js`。

若要试用此功能，请在 `build.gradle(.kts)` 文件的 `kotlin {}` 块中使用[默认层次结构模板](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)：

```kotlin
kotlin {
    js()
    wasmJs()

    // 启用默认源集层次结构，包括 webMain 和 webTest
    applyDefaultHierarchyTemplate()
}
```

在使用默认层次结构之前，如果你有包含自定义共享源集或重命名了 `js("web")` 目标的项目，请仔细考虑可能出现的冲突。要解决这些冲突，请重命名存在冲突的源集或目标，或者不使用默认层次结构。

### 用于 Kotlin 库的稳定跨平台编译 {id="stable-cross-platform-compilation-for-kotlin-libraries"}

Kotlin 2.2.20 完成了一项重要的[路线图目标](https://youtrack.jetbrains.com/issue/KT-71290)，使 Kotlin 库的跨平台编译趋于稳定。

你现在可以使用任何[受支持的主机](native-target-support.md#hosts)来生成用于发布 Kotlin 库的 `.klib` 工件。这极大地简化了发布流程，特别是对于以前需要 Mac 计算机的 Apple 目标。

该功能默认可用。如果你已经使用 `kotlin.native.enableKlibsCrossCompilation=true` 启用了交叉编译，现在可以从 `gradle.properties` 文件中将其移除。

遗憾的是，仍然存在一些限制。在以下情况下，你仍需使用 Mac 计算机：

* 你的库或任何依赖模块包含 [cinterop 依赖项](native-c-interop.md)。
* 你的项目中设置了 [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)。
* 你需要为 Apple 目标构建或测试[最终二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。

有关发布多平台库的更多信息，请参阅我们的[文档](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html)。

### 声明通用依赖项的新方法 {id="new-approach-for-declaring-common-dependencies"}
<primary-label ref="experimental-opt-in"/>

为了简化使用 Gradle 设置多平台项目，当你的项目使用 Gradle 8.8 或更高版本时，Kotlin 2.2.20 现在允许你通过顶层 `dependencies {}` 块在 `kotlin {}` 块中声明通用依赖项。这些依赖项的表现就如同在 `commonMain` 源集中声明一样。该功能类似于你用于 Kotlin/JVM 和仅限 Android 项目的 dependencies 块，目前在 Kotlin Multiplatform 中处于[实验性阶段](components-stability.md#stability-levels-explained)。

在项目级别声明通用依赖项减少了跨源集的重复配置，并有助于简化构建设置。根据需要，你仍然可以在每个源集中添加平台特定的依赖项。

若要试用此功能，请在顶层 `dependencies {}` 块之前添加 `@OptIn(ExperimentalKotlinGradlePluginApi::class)` 注解以选用该功能。例如：

```kotlin
kotlin {
    @OptIn(ExperimentalKotlinGradlePluginApi::class)
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
    }
}
```

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76446) 中就此功能提供反馈。

### 针对依赖项中目标支持的新诊断 {id="new-diagnostic-for-target-support-in-dependencies"}

在 Kotlin 2.2.20 之前，如果构建脚本中的依赖项不支持源集所需的所有目标，Gradle 生成的错误消息很难让人理解问题所在。

Kotlin 2.2.20 引入了一项新的诊断，清晰地显示每个依赖项支持哪些目标以及不支持哪些目标。

此诊断默认启用。如果由于某种原因你需要禁用它，请在此 [YouTrack 问题](https://kotl.in/kmp-dependencies-diagnostic-issue)中留言告知我们。你可以使用以下 Gradle 属性在 `gradle.properties` 文件中禁用此诊断：

| 属性 | 描述 |
|----------------------------------------------------------|----------------------------------------------------------------|
| `kotlin.kmp.eagerUnresolvedDependenciesDiagnostic=false` | 仅针对元数据编译和导入运行诊断 |
| `kotlin.kmp.unresolvedDependenciesDiagnostic=false` | 完全禁用诊断 |

## Kotlin/Native {id="kotlin-native"}

此版本带来了对 Xcode 26 的支持、对 Objective-C/Swift 互操作性的改进、调试功能提升以及新的二进制选项。

### 支持 Xcode 26 {id="support-for-xcode-26"}

从 Kotlin 2.2.2**1** 开始，Kotlin/Native 编译器支持 Xcode 26 – Xcode 的最新稳定版本。你现在可以更新 Xcode 并访问最新的 API，以继续针对 Apple 操作系统的 Kotlin 项目进行开发。

### 在二进制文件中支持栈金丝雀（stack canaries） {id="support-for-stack-canaries-in-binaries"}

从 Kotlin 2.2.20 开始，Kotlin 增加了对生成的 Kotlin/Native 二进制文件中栈金丝雀（stack canaries）的支持。作为栈保护的一部分，该安全功能可防止栈粉碎（stack smashing），从而缓解一些常见的应用程序漏洞。该功能此前已在 Swift 和 Objective-C 中提供，现在也已在 Kotlin 中受支持。

Kotlin/Native 中栈保护的实现遵循 [Clang](https://clang.llvm.org/docs/ClangCommandLineReference.html#cmdoption-clang-fstack-protector) 中的 stack protector 行为。

如需启用栈金丝雀，请将以下[二进制选项](native-binary-options.md)添加到 `gradle.properties` 文件中：

```none
kotlin.native.binary.stackProtector=yes
```

该属性为所有容易受到栈粉碎攻击的 Kotlin 函数启用该功能。其他可选模式包括：

* `kotlin.native.binary.stackProtector=strong`：对易受栈粉碎影响的函数使用更强的启发式规则。
* `kotlin.native.binary.stackProtector=all`：为所有函数启用栈保护器。

请注意，在某些情况下，栈保护可能会带来性能开销。

### 减小 release 二进制文件的体积 {id="smaller-binary-size-for-release-binaries"}
<primary-label ref="experimental-opt-in"/> 

Kotlin 2.2.20 引入了 `smallBinary` 选项，有助于减小 release 二进制文件的体积。新选项在 LLVM 编译阶段有效地将 `-Oz` 设置为编译器的默认优化实参。

启用 `smallBinary` 选项后，你可以减小 release 二进制文件的体积并缩短构建时间。但是，在某些情况下它可能会影响运行时性能。

该新功能目前处于[实验性阶段](components-stability.md#stability-levels-explained)。要在项目中试用，请将以下[二进制选项](native-binary-options.md)添加到 `gradle.properties` 文件中：

```none
kotlin.native.binary.smallBinary=true
```

Kotlin 团队感谢 [Troels Lund](https://github.com/troelsbjerre) 帮助实现此功能。

### 改进的调试器对象摘要 {id="improved-debugger-object-summaries"}

Kotlin/Native 现在可以为 LLDB 和 GDB 等调试器工具生成更清晰的对象摘要。这提高了生成的调试信息的可读性，并简化了调试体验。

例如，考虑以下对象：

```kotlin
class Point(val x: Int, val y: Int)
val point = Point(1, 2)
```

此前，检查仅会向你显示有限的信息，包括指向对象内存地址的指针：

```none
(lldb) v point
(ObjHeader *) point = [x: ..., y: ...]
(lldb) v point->x
(int32_t *) x = 0x0000000100274048
```

在 Kotlin 2.2.20 中，调试器现在会显示更丰富的详细信息，包括实际值：

```none
(lldb) v point
(ObjHeader *) point = Point(x=1, y=2)
(lldb) v point->x
(int32_t) point->x = 1
```

Kotlin 团队感谢 [Nikita Nazarov](https://github.com/nikita-nazarov) 帮助实现此功能。

有关 Kotlin/Native 调试的更多信息，请参阅[文档](native-debugging.md)。

### Objective-C 头文件的块类型中使用显式形参名称 {id="explicit-names-in-block-types-for-objective-c-headers"}

Kotlin 2.2.20 引入了一个选项，可为从 Kotlin/Native 项目导出的 Objective-C 头文件中的 Kotlin 函数类型添加显式形参名称。形参名称改进了 Xcode 中的自动补全建议，并有助于避免 Clang 警告。

此前，生成的 Objective-C 头文件中省略了块类型中的形参名称。在这种情况下，Xcode 的自动补全会建议在 Objective-C 块中调用此类函数时不带形参名称。生成的代码块会触发 Clang 警告。

例如，对于以下 Kotlin 代码：

```kotlin
// Kotlin:
fun greetUser(block: (name: String) -> Unit) = block("John")
```

生成的 Objective-C 头文件没有形参名称：

```objc
// Objective-C:
+ (void)greetUserBlock:(void (^)(NSString *))block __attribute__((swift_name("greetUser(block:)")));
```

因此在 Xcode 中从 Objective-C 调用 `greetUserBlock()` 函数时，IDE 会建议：

```objc
// Objective-C:
greetUserBlock:^(NSString *) {
    // ...
};
```

建议中缺失形参名称 `(NSString *)` 会导致 Clang 警告。

借助新选项，Kotlin 会将形参名称从 Kotlin 函数类型转发到 Objective-C 块类型，因此 Xcode 会在建议中使用它们：

```objc
// Objective-C:
greetUserBlock:^(NSString *name) {
    // ...
};
```

若要启用显式形参名称，请将以下[二进制选项](native-binary-options.md)添加到 `gradle.properties` 文件中：

```none
kotlin.native.binary.objcExportBlockExplicitParameterNames=true
```

Kotlin 团队感谢 [Yijie Jiang](https://github.com/edisongz) 实现此功能。

### 减小 Kotlin/Native 分发包体积 {id="reduced-size-of-kotlin-native-distribution"}

Kotlin/Native 分发包过去包含两个带有编译器代码的 JAR 文件：

* `konan/lib/kotlin-native.jar`
* `konan/lib/kotlin-native-compiler-embeddable.jar`。

从 Kotlin 2.2.20 开始，不再发布 `kotlin-native.jar`。

被移除的 JAR 文件是可嵌入编译器的旧版本，不再需要。这一更改大幅减小了分发包的体积。

因此，以下选项现已被弃用并移除：

* `kotlin.native.useEmbeddableCompilerJar=false` Gradle 属性。取而代之的是，Kotlin/Native 项目始终使用可嵌入编译器 JAR 文件。
* `KotlinCompilerPluginSupportPlugin.getPluginArtifactForNative()` 函数。取而代之的是始终使用 [`getPluginArtifact()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compiler-plugin-support-plugin/get-plugin-artifact.html) 函数。

有关更多信息，请参阅 [YouTrack 问题](https://kotl.in/KT-51301)。

### 默认将 KDoc 导出到 Objective-C 头文件 {id="exporting-kdocs-to-objective-c-headers-by-default"}

在编译 Kotlin/Native 最终二进制文件期间生成 Objective-C 头文件时，[KDoc](kotlin-doc.md) 注释现在默认导出。

此前，你需要手动向构建文件添加 `-Xexport-kdoc` 选项。现在，它会自动传递给编译任务。

该选项将 KDoc 注释嵌入到 klib 中，并在生成 Apple 框架时从 klib 中提取注释。因此，类和方法上的注释会显示在自动补全中（例如在 Xcode 中）。

你可以在 `build.gradle(.kts)` 文件的 `binaries {}` 块中禁用将 KDoc 注释从 klib 导出到生成的 Apple 框架：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

kotlin {
    iosArm64 {
        binaries {
            framework { 
                baseName = "sdk"
                @OptIn(ExperimentalKotlinGradlePluginApi::class)
                exportKdoc.set(false)
            }
        }
    }
}
```

有关更多信息，请参阅[我们的文档](native-objc-interop.md#provide-documentation-with-kdoc-comments)。

### 弃用 `x86_64` Apple 目标 {id="deprecation-of-x86-64-apple-targets"}

Apple 在几年前已停止生产搭载 Intel 芯片的设备，并且[最近宣布](https://www.youtube.com/live/51iONeETSng?t=3288s) macOS Tahoe 26 将是支持基于 Intel 架构的最后一个操作系统版本。

这使得我们在构建代理上对这些目标进行正确测试变得越来越困难，特别是在未来的 Kotlin 版本中，我们将更新 macOS 26 附带的受支持的 Xcode 版本。

从 Kotlin 2.2.20 开始，`macosX64` 和 `iosX64` 目标降级为支持层级 2（Tier 2）。这意味着该目标会在 CI 上定期测试以确保其能够编译，但可能不会自动测试以确保其能够运行。

我们计划逐步弃用所有 `x86_64` Apple 目标，并在 Kotlin 2.2.20−2.4.0 发布周期内最终移除对它们的支持。这包括以下目标：

* `macosX64`
* `iosX64`
* `tvosX64`
* `watchosX64`

有关支持层级的更多信息，请参阅 [Kotlin/Native 目标支持](native-target-support.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin/Wasm 现已进入 Beta 阶段，不仅提供了更高的稳定性，还带来了诸如独立 npm 依赖项、[改进的 JavaScript 互操作异常处理](#improved-exception-handling-in-kotlin-wasm-and-javascript-interop)、[内置浏览器调试支持](#support-for-debugging-in-browsers-without-configuration)等多项增强功能。

### 分离 npm 依赖项 {id="separated-npm-dependencies"}

此前，在你的 Kotlin/Wasm 项目中，所有 [npm](https://www.npmjs.com/) 依赖项（包括 Kotlin 工具链依赖项和你自己的依赖项）都一起安装在项目文件夹中。它们也一起记录在项目的锁定文件（`package-lock.json` 或 `yarn.lock`）中。

因此，每当 Kotlin 工具链依赖项更新时，即使你没有添加或更改任何内容，也必须更新锁定文件。

从 Kotlin 2.2.20 开始，Kotlin 工具链 npm 依赖项将安装在项目外部。现在，工具链与你（用户）的依赖项拥有不同的目录：

* **工具链依赖项目录：**

  `<kotlin-user-home>/kotlin-npm-tooling/<yarn|npm>/hash/node_modules`

* **用户依赖项目录：**

  `build/wasm/node_modules`

此外，项目目录内的锁定文件仅包含用户定义的依赖项。

这一改进使你的锁定文件仅专注于你自己的依赖项，有助于保持项目更加整洁，并减少对文件的不必要更改。

此更改默认针对 `wasm-js` 目标启用。针对 `js` 目标的更改尚未实现。虽然计划在未来版本中实现，但在 Kotlin 2.2.20 中，`js` 目标的 npm 依赖项行为保持与之前相同。

### 改进了 Kotlin/Wasm 和 JavaScript 互操作中的异常处理 {id="improved-exception-handling-in-kotlin-wasm-and-javascript-interop"}

此前，Kotlin 难以理解在 JavaScript (JS) 中抛出并传递到 Kotlin/Wasm 代码中的异常（错误）。

在某些情况下，反向也会出现该问题：当异常抛出或通过 Wasm 代码传递给 JS 时，会被包装进 `WebAssembly.Exception` 中且不带任何详细信息。这些 Kotlin 异常处理问题使调试变得非常困难。

从 Kotlin 2.2.20 开始，双向异常处理的开发者体验均得到了改善：

* 当异常从 JS 抛出时，你可以在 Kotlin 端看到更多信息。当此类异常通过 Kotlin 传播回 JS 时，不再被包装进 WebAssembly。
* 当异常从 Kotlin 抛出时，现在可以在 JS 端作为 JS 错误被捕获。

新的异常处理机制在支持 [`WebAssembly.JSTag`](https://webassembly.github.io/exception-handling/js-api/#dom-webassembly-jstag) 功能的现代浏览器中自动生效：

* Chrome 115+
* Firefox 129+
* Safari 18.4+

在较旧的浏览器中，异常处理行为保持不变。

### 支持无需配置的浏览器调试 {id="support-for-debugging-in-browsers-without-configuration"}

此前，浏览器无法自动访问调试所需的 Kotlin/Wasm 项目源代码。要在浏览器中调试 Kotlin/Wasm 应用程序，你必须通过在 `build.gradle(.kts)` 文件中添加以下代码片段来手动配置构建以提供这些源代码：

```kotlin
devServer = (devServer ?: KotlinWebpackConfig.DevServer()).apply {
    static = (static ?: mutableListOf()).apply {
        add(project.rootDir.path)
    }
}
```

从 Kotlin 2.2.20 开始，在[现代浏览器](wasm-faq.md#which-browsers-support-kotlin-wasm)中调试应用程序即可开箱即用。当你运行 Gradle 开发任务（`*DevRun`）时，Kotlin 会自动将源文件提供给浏览器，使你无需额外设置即可设置断点、检查变量并单步调试 Kotlin 代码。

这一更改消除了手动配置的需要，从而简化了调试。所需的配置现已包含在 Kotlin Gradle 插件中。如果你之前在 `build.gradle(.kts)` 文件中添加了此配置，应将其移除以避免冲突。

浏览器调试对所有 Gradle `*DevRun` 任务默认启用。这些任务不仅提供应用程序本身，还提供其源文件，因此请仅将其用于本地开发，避免在源文件会公开发布的云端或生产环境中运行它们。

#### 处理调试期间的重复重新加载 {id="handle-repeated-reloads-during-debugging"}

默认提供源代码可能会导致[在 Kotlin 编译和打包完成前，应用程序在浏览器中重复重新加载](https://youtrack.jetbrains.com/issue/KT-80582/Multiple-reloads-when-using-webpack-dev-server-after-2.2.20-Beta2#focus=Comments-27-12596427.0-0)。作为变通方案，请调整 webpack 配置以忽略 Kotlin 源文件并禁用对所提供静态文件的监视。在项目根目录下的 `webpack.config.d` 目录中添加包含以下内容的 `.js` 文件：

```kotlin
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
}

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
        return { directory: file,
                 watch: false,
        }
    } else {
        return file
    }
    })
}
```

### 消除空的 `yarn.lock` 文件 {id="elimination-of-empty-yarn-lock-files"}

此前，Kotlin Gradle 插件 (KGP) 会自动生成一个 `yarn.lock` 文件，其中包含 Kotlin 工具链所需的 npm 包信息，以及来自项目或所使用库的任何现有 [npm](https://www.npmjs.com/) 依赖项。

现在，KGP 单独管理工具链依赖项，并且除非项目包含 npm 依赖项，否则不再生成项目级别的 `yarn.lock` 文件。

添加 npm 依赖项时，KGP 会自动创建 `yarn.lock` 文件；移除 npm 依赖项时，它会删除 `yarn.lock` 文件。

此更改清理了项目结构，使跟踪何时引入实际 npm 依赖项变得更加容易。

无需额外的步骤来配置此行为。从 Kotlin 2.2.20 开始，它已默认应用于 Kotlin/Wasm 项目中。

### 完全限定类名中的新编译器错误 {id="new-compiler-error-in-fully-qualified-class-names"}

在 Kotlin/Wasm 上，编译器默认不会在生成的二进制文件中存储类的完全限定名称 (FQN)。这种方法避免了增加应用程序的体积。

因此，在先前的 Kotlin 版本中，调用 `KClass::qualifiedName` 属性会返回空字符串，而不是类的限定名称。

从 Kotlin 2.2.20 开始，除非你显式启用限定名称功能，否则在 Kotlin/Wasm 项目中使用 `KClass::qualifiedName` 属性时，编译器将报错。

此更改防止了在调用 `qualifiedName` 属性时出现意外的空字符串，并通过在编译期捕获问题来改善开发者体验。

该诊断默认启用，错误会自动报告。若要禁用此诊断并允许在 Kotlin/Wasm 中存储 FQN，可以通过向 `build.gradle(.kts)` 文件添加以下选项来指示编译器存储所有类的完全限定名称：

```kotlin
kotlin {
    wasmJs {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-kclass-fqn")
        }
    }
}
```

> 请注意，启用此选项会增加应用程序的体积。
>
{style="note"}

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.2.20 支持使用 `BigInt` 类型表示 Kotlin 的 `Long` 类型，从而在导出的声明中支持 `Long`。此外，此版本还添加了一个 DSL 函数以清理 Node.js 实参。

### 使用 `BigInt` 类型表示 Kotlin 的 `Long` 类型 {id="usage-of-the-bigint-type-to-represent-kotlin-s-long-type"}
<primary-label ref="experimental-opt-in"/>

在 ES2020 标准之前，JavaScript (JS) 不支持用于表示大于 53 位的精确整数的原始类型。

为此，Kotlin/JS 过去将 `Long` 值（64 位宽）表示为包含两个 `number` 属性的 JavaScript 对象。这种自定义实现使得 Kotlin 与 JavaScript 之间的互操作更加复杂。

从 Kotlin 2.2.20 开始，当编译到现代 JavaScript (ES2020) 时，Kotlin/JS 现在使用 JavaScript 内置的 `BigInt` 类型来表示 Kotlin 的 `Long` 值。

此更改支持了[将 `Long` 类型导出到 JavaScript](#usage-of-long-in-exported-declarations)（这也是 Kotlin 2.2.20 中引入的功能）。因此，该更改简化了 Kotlin 与 JavaScript 之间的互操作性。

要启用它，你需要在 `build.gradle(.kts)` 文件中添加以下编译器选项：

```kotlin
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-57128) 中提供反馈。

#### 在导出的声明中使用 `Long` {id="usage-of-long-in-exported-declarations"}

由于 Kotlin/JS 使用了自定义的 `Long` 表示形式，因此很难提供一种直接从 JavaScript 与 Kotlin 的 `Long` 进行交互的方法。结果，你无法将使用 `Long` 类型的 Kotlin 代码导出到 JavaScript。此问题影响了所有使用 `Long` 的代码，例如函数形参、类属性或构造函数。

现在，由于 Kotlin 的 `Long` 类型可以编译为 JavaScript 的 `BigInt` 类型，Kotlin/JS 已支持将 `Long` 值导出到 JavaScript，从而简化了 Kotlin 和 JavaScript 代码之间的互操作性。

要启用此功能：

1. 通过在 `build.gradle(.kts)` 文件的 `freeCompilerArgs` 特性中添加以下编译器选项，允许在 Kotlin/JS 中导出 `Long`：

    ```kotlin
    kotlin {
        js {
            ...
            compilerOptions {                   
                freeCompilerArgs.add("-XXLanguage:+JsAllowLongInExportedDeclarations")
            }
        }
    }
    ```

2. 启用 `BigInt` 类型。请参阅[使用 `BigInt` 类型表示 Kotlin 的 `Long` 类型](#usage-of-the-bigint-type-to-represent-kotlin-s-long-type)了解如何启用它。

### 用于清理实参的新 DSL 函数 {id="new-dsl-function-for-cleaner-arguments"}

在使用 Node.js 运行 Kotlin/JS 应用程序时，传递给程序的实参 (`args`) 过去包含：

* 可执行文件 `Node` 的路径。
* 脚本的路径。
* 你提供的实际命令行实参。

但是，`args` 的预期行为是仅包含命令行实参。为实现这一点，你必须在 `build.gradle(.kts)` 文件中或 Kotlin 代码中使用 `drop()` 函数手动跳过前两个实参：

```kotlin
fun main(args: Array<String>) {
    println(args.drop(2).joinToString(", "))
}
```

这种变通方案不仅繁琐、容易出错，而且在平台之间共享代码时效果不佳。

为了解决此问题，Kotlin 2.2.20 引入了一个名为 `passCliArgumentsToMainFunction()` 的新 DSL 函数。

使用此函数时，仅包含命令行实参，而排除 `Node` 和脚本路径：

```kotlin
fun main(args: Array<String>) {
    // 无需使用 drop()，且仅包含你的自定义实参 
    println(args.joinToString(", "))
}
```

此更改减少了模板代码，避免了因手动移除实参而导致的错误，并提高了跨平台兼容性。

要启用此功能，请在 `build.gradle(.kts)` 文件中添加以下 DSL 函数：

```kotlin
kotlin {
    js {
        nodejs {
            passCliArgumentsToMainFunction()
        }
    }
}
```

## Gradle {id="gradle"}

Kotlin 2.2.20 在 Gradle 构建报告中为 Kotlin/Native 任务添加了新的编译器性能指标，并对增量编译进行了体验优化。

### 构建报告中针对 Kotlin/Native 任务的新编译器性能指标 {id="new-compiler-performance-metrics-in-build-reports-for-kotlin-native-tasks"}

在 Kotlin 1.7.0 中，我们引入了[构建报告](gradle-compilation-and-caches.md#build-reports)以帮助跟踪编译器性能。自那时起，我们添加了更多指标，使这些报告更加详尽，更有助于排查性能问题。

在 Kotlin 2.2.20 中，构建报告现在包含了针对 Kotlin/Native 任务的编译器性能指标。

详细了解构建报告以及如何配置它们，请参阅[启用构建报告](gradle-compilation-and-caches.md#enabling-build-reports)。

### 预览针对 Kotlin/JVM 的改进增量编译 {id="preview-improved-incremental-compilation-for-kotlin-jvm"}
<primary-label ref="experimental-general"/>

Kotlin 2.0.0 引入了带有优化前端的全新 K2 编译器。Kotlin 2.2.20 在此基础上，利用新前端提升了 Kotlin/JVM 在某些复杂增量编译场景下的性能。

在我们致力于使该行为稳定的过程中，这些改进默认处于禁用状态。如需启用，请在 `gradle.properties` 文件中添加以下属性：

```none
kotlin.incremental.jvm.fir=true
```

目前，[`kapt` 编译器插件](kapt.md)与此新行为不兼容。我们正在努力在未来的 Kotlin 版本中添加支持。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-72822) 中就此功能提供反馈。

### 增量编译可检测内联函数 lambda 中的更改 {id="incremental-compilation-detects-changes-in-lambdas-of-inline-functions"}

在 Kotlin 2.2.20 之前，如果你启用了增量编译并更改了内联函数中 lambda 内部的逻辑，编译器不会重新编译其他模块中该内联函数的调用站点。结果，这些调用站点使用了旧版本的 lambda，从而可能导致意外行为。

在 Kotlin 2.2.20 中，编译器现在可以检测内联函数的 lambda 中的更改，并自动重新编译其调用站点。

### 库发布的改进 {id="improvements-for-library-publication"}

Kotlin 2.2.20 添加了新的 Gradle 任务，使库发布变得更加轻松。这些任务可帮助你生成密钥对、上传公钥并运行本地检查，以确保在上传到 Maven Central 仓库之前验证过程成功。

有关如何在发布过程中使用这些任务的更多信息，请参阅[将你的库发布到 Maven Central](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-libraries.html)。

#### 用于生成和上传 PGP 密钥的新 Gradle 任务 {id="new-gradle-tasks-for-generating-and-uploading-pgp-keys"}

在 Kotlin 2.2.20 之前，如果你想将多平台库发布到 Maven Central 仓库，必须安装像 `gpg` 这样的第三方程序来生成密钥对以签署你的发布内容。现在，Kotlin Gradle 插件自带了 Gradle 任务，可让你生成密钥对并上传公钥，从而无需安装其他程序。

##### 生成密钥对 {id="generate-a-key-pair"}

`generatePgpKeys` 任务用于生成密钥对。运行该任务时，必须按以下格式提供私有密钥库的密码以及你的姓名：

```bash
./gradlew -Psigning.password=example-password generatePgpKeys --name "John Smith <john@example.com>"
```

该任务将密钥对存储在 `build/pgp` 目录中。

> 请将密钥对移动到安全位置，以防止意外删除或未经授权的访问。
> 
{style="warning"}

##### 上传公钥 {id="upload-the-public-key"}

`uploadPublicPgpKey` 任务将公钥上传到 Ubuntu 的密钥服务器：`keyserver.ubuntu.com`。运行该任务时，请提供 `.asc` 格式的公钥路径：

```bash
./gradlew uploadPublicPgpKey --keyring /path_to/build/pgp/public_KEY_ID.asc
```

#### 用于在本地测试验证的新 Gradle 任务 {id="new-gradle-tasks-to-test-verification-locally"}

Kotlin 2.2.20 还添加了 Gradle 任务，以便在将库上传到 Maven Central 仓库之前在本地测试验证。

如果你将 Kotlin Gradle 插件与 Gradle 的 [Signing Plugin](https://docs.gradle.org/current/userguide/signing_plugin.html) 和 [Maven Publish Plugin](https://docs.gradle.org/current/userguide/publishing_maven.html) 结合使用，可以运行 `checkSigningConfiguration` 和 `checkPomFileFor<PUBLICATION_NAME>Publication` 任务来验证你的设置是否符合 Maven Central 的要求。将 `<PUBLICATION_NAME>` 替换为你的发布项名称。

这些任务不会作为 `build` 或 `check` Gradle 任务的一部分自动运行，因此你需要手动运行它们。例如，如果你有一个 `KotlinMultiplatform` 发布项：

```bash
./gradlew checkSigningConfiguration checkPomFileForKotlinMultiplatformPublication
```

`checkSigningConfiguration` 任务检查以下内容：

* Signing Plugin 已配置密钥。
* 配置的公钥已上传到 `keyserver.ubuntu.com` 或 `keys.openpgp.org` 密钥服务器。
* 所有发布项均已启用签名。

如果这些检查中有任何一项失败，任务将返回错误并提供有关如何解决该问题的信息。

`checkPomFileFor<PUBLICATION_NAME>Publication` 任务检查 `pom.xml` 文件是否符合 Maven Central 的[要求](https://central.sonatype.org/publish/requirements/#required-pom-metadata)。如果不符合，该任务将返回错误并详细说明 `pom.xml` 文件的哪些部分不合规。

## Maven：在 `kotlin-maven-plugin` 中支持 Kotlin 守护进程 {id="maven-support-for-the-kotlin-daemon-in-the-kotlin-maven-plugin"}

Kotlin 2.2.20 通过在 `kotlin-maven-plugin` 中添加对 [Kotlin 守护进程](kotlin-daemon.md)的支持，对 [Kotlin 2.2.0 中引入的构建工具 API](whatsnew22.md#new-experimental-build-tools-api) 做了进一步推进。使用 Kotlin 守护进程时，Kotlin 编译器将在独立的隔离进程中运行，这可以防止其他 Maven 插件覆盖系统属性。你可以在此 [YouTrack 问题](https://youtrack.jetbrains.com/issue/KT-43894/Maven-Windows-error-RuntimeException-Could-not-find-installation-home-path)中查看示例。

从 Kotlin 2.2.20 开始，默认使用 Kotlin 守护进程。如果要恢复到以前的行为，可以通过在 `pom.xml` 文件中将以下属性设置为 `false` 来退出：

```xml
<properties>
    <kotlin.compiler.daemon>false</kotlin.compiler.daemon>
</properties>
```

Kotlin 2.2.20 还引入了一个新的 `jvmArgs` 属性，你可以使用它自定义 Kotlin 守护进程的默认 JVM 实参。例如，要覆盖 `-Xmx` 和 `-Xms` 选项，请在 `pom.xml` 文件中添加以下内容：

```xml
<properties>
    <kotlin.compiler.daemon.jvmArgs>Xmx1500m,Xms500m</kotlin.compiler.daemon.jvmArgs>
</properties>
```

## Kotlin 编译器选项的新通用架构 {id="new-common-schema-for-kotlin-compiler-options"}

Kotlin 2.2.20 为发布在 [`org.jetbrains.kotlin:kotlin-compiler-arguments-description`](https://central.sonatype.com/artifact/org.jetbrains.kotlin/kotlin-compiler-arguments-description) 下的所有编译器选项引入了通用架构（schema）。该工件包含所有编译器选项的代码表示形式及其 JSON 等效形式（供非 JVM 使用者使用）、它们的描述，以及元数据（例如引入或稳定每个选项的版本）。你可以使用此架构生成选项的自定义视图或根据需要对其进行分析。

## 标准库 {id="standard-library"}

此版本在标准库中引入了新的实验性功能：Kotlin/JS 中用于识别接口类型的反射支持、通用原子类型的更新函数，以及用于调整数组大小的 `copyOf()` 重载。

### 在 Kotlin/JS 中支持通过反射识别接口类型 {id="support-for-identifying-interface-types-through-reflection-in-kotlin-js"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 将处于[实验性阶段](components-stability.md#stability-levels-explained)的 [`KClass.isInterface`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-class/is-interface.html) 属性添加到 Kotlin/JS 标准库中。

借助此属性，你现在可以检查类引用是否表示 Kotlin 接口。这使 Kotlin/JS 进一步与 Kotlin/JVM 保持一致——在 Kotlin/JVM 中，你可以使用 `KClass.java.isInterface` 来检查类是否表示接口。

若要选用，请使用 `@OptIn(ExperimentalStdlibApi::class)` 注解：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun inspect(klass: KClass<*>) {
    // 对于接口打印 true
    println(klass.isInterface)
}
```

欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-78581) 中提供反馈。

### 针对通用原子类型的新更新函数 {id="new-update-functions-for-common-atomic-types"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 引入了用于更新通用原子类型及其对应数组元素的新实验性函数。每个函数使用这些更新函数之一以原子方式计算新值并替换当前值，返回值取决于你使用的函数：

* [`update()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update.html) 和 [`updateAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-at.html) 设置新值而不返回结果。
* [`fetchAndUpdate()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/fetch-and-update.html) 和 [`fetchAndUpdateAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/fetch-and-update-at.html) 设置新值并返回更改前的值。
* [`updateAndFetch()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-and-fetch.html) 和 [`updateAndFetchAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-and-fetch-at.html) 设置新值并返回更改后的更新值。

你可以使用这些函数来实现并非开箱即用支持的原子转换，例如乘法或按位运算。在做出此项更改之前，递增通用原子类型并读取先前的值需要通过 [`compareAndSet()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent/-atomic-int/compare-and-set.html) 函数进行循环。

与通用原子类型的所有 API 一样，这些函数均处于[实验性阶段](components-stability.md#stability-levels-explained)。若要选用，请使用 `@OptIn(ExperimentalAtomicApi::class)` 注解。

以下代码示例展示了如何执行不同类型的更新，并返回先前值或更新后的值：

```kotlin
import kotlin.concurrent.atomics.*
import kotlin.random.Random

@OptIn(ExperimentalAtomicApi::class)
fun main() {
    val counter = AtomicLong(Random.nextLong())
    val minSetBitsThreshold = 20

    // 设置新值而不使用结果
    counter.update { if (it < 0xDECAF) 0xCACA0 else 0xC0FFEE }

    // 检索当前值，然后对其进行更新
    val previousValue = counter.fetchAndUpdate { 0x1CEDL.shl(Long.SIZE_BITS - it.countLeadingZeroBits()) or it }

    // 更新该值，然后检索结果
    val current = counter.updateAndFetch {
        if (it.countOneBits() < minSetBitsThreshold) it.shl(20) or 0x15BADL else it
    }

    val hexFormat = HexFormat {
        upperCase = true
        number {
            removeLeadingZeros = true
        }
    }
    println("Previous value: ${previousValue.toHexString(hexFormat)}")
    println("Current value: ${current.toHexString(hexFormat)}")
    println("Expected status flag set: ${current and 0xBAD != 0xBADL}")
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.2.20"}

欢迎在我们的问题跟踪器 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76389) 中提供反馈。

### 针对数组支持 `copyOf()` 重载 {id="support-for-copyof-overloads-for-arrays"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 为 [`copyOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/copy-of.html) 函数引入了实验性重载。它适用于泛型类型数组 `Array<T>` 和所有基本类型数组类型。

你可以使用此函数扩大数组，并使用初始化器 lambda 中的值填充新元素。这可以帮助你减少自定义模板代码，并解决调整泛型 `Array<T>` 大小会产生可空结果 (`Array<T?>`) 这一常见痛点。

示例如下：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val row1: Array<String> = arrayOf("one", "two")
    // 调整数组大小并使用 lambda 填充新元素
    val row2: Array<String> = row1.copyOf(4) { "default" }
    println(row2.contentToString())
    // [one, two, default, default]
}
```

该 API 处于[实验性阶段](components-stability.md#stability-levels-explained)。若要选用，请使用 `@OptIn(ExperimentalStdlibApi::class)` 注解。

欢迎在我们的[问题跟踪器](https://youtrack.jetbrains.com/issue/KT-70984)中提供反馈。

## Compose 编译器 {id="compose-compiler"}

在此版本中，Compose 编译器通过添加新警告并改进构建指标输出以使其更易于阅读，带来了使用体验上的提升。

### 默认形参的语言版本限制 {id="language-version-restrictions-for-default-parameters"}

在此版本中，如果为编译指定的语言版本低于在抽象或 open 可组合函数中支持默认形参所需的版本，Compose 编译器将报告错误。

Compose 编译器支持默认形参：从 Kotlin 2.1.0 开始支持抽象函数，从 Kotlin 2.2.0 开始支持 open 函数。在针对较早的 Kotlin 语言版本使用较新版本的 Compose 编译器时，库开发者应注意，抽象或 open 函数中的默认形参可能仍会出现在公共 API 中，即使语言版本不支持它们也是如此。

### K2 编译器的可组合目标警告 {id="composable-target-warnings-for-the-k2-compiler"}

此版本在使用 K2 编译器时添加了关于 [`@ComposableTarget`](https://developer.android.com/reference/kotlin/androidx/compose/runtime/ComposableTarget) 不匹配的警告。

例如：

```text
@Composable fun App() {
  Box { // <-- `Box` 是一个 `@UiComposable`
    Path(...) // <-- `Path` 是一个 `@VectorComposable`
    ^^^^^^^^^
    warning: Calling a Vector composable function where a UI composable was expected
  }
}
```
### 构建指标中的完全限定名称 {id="fully-qualified-names-in-build-metrics"}

构建指标中报告的类名和函数名现在均为完全限定名称，从而更容易区分不同包中具有相同名称的声明。

此外，构建指标不再包含默认形参中复杂表达式的转储，使其更易于阅读。

## 破坏性更改与弃用项 {id="breaking-changes-and-deprecations"}

本节着重介绍值得注意的重要破坏性更改和弃用项：

* [kapt](kapt.md) 编译器插件现在默认使用 K2 编译器。因此，用于控制该插件是否使用 K2 编译器的 `kapt.use.k2` 属性已被弃用。如果你将此属性设置为 `false` 以停用 K2 编译器，Gradle 将显示警告。

## 文档更新 {id="documentation-updates"}

Kotlin 文档迎来了一些值得注意的更新：

* [Kotlin 路线图](roadmap.md) – 查看有关语言与生态系统演进的 Kotlin 最新优先级列表。
* [属性](properties.md) – 了解在 Kotlin 中使用属性的多种方式。
* [条件与循环](control-flow.md) – 了解条件和循环在 Kotlin 中的运作方式。
* [Kotlin/JavaScript](js-overview.md) – 探索 Kotlin/JS 的用例。
* [面向 Web 开发](gradle-configure-project.md#targeting-the-web) – 了解 Gradle 为 Web 开发提供的不同目标平台。
* [Kotlin 守护进程](kotlin-daemon.md) – 了解 Kotlin 守护进程及其与构建系统和 Kotlin 编译器的协作方式。
* [协程概述页面](coroutines-overview.md) – 了解协程概念并开启你的学习之旅。
* [Kotlin/Native 二进制选项](native-binary-options.md) – 了解 Kotlin/Native 的二进制选项及其配置方法。
* [调试 Kotlin/Native](native-debugging.md) – 探索使用 Kotlin/Native 进行调试的不同方式。
* [自定义 LLVM 后端的提示](native-llvm-passes.md) – 了解 Kotlin/Native 如何使用 LLVM 并调整优化 pass。
* [Exposed DAO API 入门](https://www.jetbrains.com/help/exposed/get-started-with-exposed-dao.html) – 了解如何使用 Exposed 的数据访问对象 (DAO) API 在关系型数据库中存储和检索数据。
* Exposed 文档中有关 R2DBC 的新页面：
  * [使用数据库](https://www.jetbrains.com/help/exposed/working-with-database.html)
  * [使用 ConnectionFactory](https://www.jetbrains.com/help/exposed/working-with-connectionfactory.html)
  * [自定义类型映射](https://www.jetbrains.com/help/exposed/custom-type-mapping.html)
* [HTMX 集成](https://ktor.io/docs/htmx-integration.html) – 了解 Ktor 如何为 HTMX 提供实验性的一等支持。

## 如何更新到 Kotlin 2.2.20 {id="how-to-update-to-kotlin-2-2-20"}

Kotlin 插件作为内置插件随 IntelliJ IDEA 和 Android Studio 一同分发。

如需更新到新的 Kotlin 版本，请在构建脚本中[将 Kotlin 版本更改为](releases.md#update-to-a-new-kotlin-version) 2.2.20。