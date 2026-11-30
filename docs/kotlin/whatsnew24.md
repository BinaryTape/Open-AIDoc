[//]: # (title: Kotlin 2.4.0 的最新变化)

<show-structure depth="1"/>

<web-summary>阅读 Kotlin 2.4.0 发布说明，了解最新语言功能，Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及 Gradle 和 Maven 的构建工具支持。</web-summary>

_[发布日期：2026 年 7 月 14 日](releases.md#release-history)_

<tldr>
    <p> 有关错误修复版本 2.4.10 的详细信息，请参阅<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.10">变更日志</a></p>
</tldr>

Kotlin 2.4.0 正式发布！以下是本次发布的主要亮点：

* **语言：** [稳定版的上下文形参、显式支持字段以及多个注解使用处目标功能](#stable-features)
* **标准库：** [对 UUID API 的支持达到稳定版](#stable-uuid-api-in-the-common-kotlin-standard-library)以及[支持检查排序顺序](#support-for-checking-sorted-order)
* **Kotlin/JVM：** [支持 Java 26](#support-for-java-26) 以及[元数据中的注解默认启用](#annotations-in-metadata-enabled-by-default)
* **Kotlin/Native：** [支持 Swift 软件包作为依赖项、Swift 导出更新，以及默认启用 CMS 垃圾回收器](#kotlin-native)
* **Kotlin/Wasm：** [增量编译默认启用，并支持 WebAssembly 组件模型](#kotlin-wasm)
* **Kotlin/JS**：[支持值类导出以及在 JS 代码内联中使用 ES2015 特性](#kotlin-js)
* **Gradle：** [兼容 Gradle 9.5.0](#gradle)
* **Maven：** [Java 与 JVM 目标版本之间自动对齐](#maven)
* **Kotlin 编译器：** [在 `.klib` 编译期间提供更一致的内联函数行为](#consistent-intra-module-function-inlining-during-klib-compilation)

你还可以通过以下视频概览本次更新的内容：

<video src="https://www.youtube.com/v/RI4J0C2_FR8" title="What's New in Kotlin 2.4"/>

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin 2.4.0 {id="update-to-kotlin-2-4-0"}

最新版本的 Kotlin 已包含在最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)
和 [Android Studio](https://developer.android.com/studio) 中。

如需更新至新的 Kotlin 版本，请确保将 IDE 更新至最新版本，并在构建脚本中[将 Kotlin 版本更改](releases.md#update-to-a-new-kotlin-version)为 2.4.0。

## 新功能 {id=new-stable-features}
<primary-label ref="stable"/>

在以前的 Kotlin 版本中，有几项新功能作为实验性（Experimental）功能引入。
以下功能现已在 Kotlin 2.4.0 中晋升为[稳定版（Stable）](components-stability.md#stability-levels-explained)，因此无需再次明确选择选用（opt-in）即可直接使用：

* [上下文形参](context-parameters.md)，除[上下文实参](#explicit-context-arguments-for-context-parameters)和[可调用引用](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md#callable-references)之外
* [针对属性的 `@all` 元目标](annotations.md#all-meta-target)
* [未指定使用处目标时的新默认规则](annotations.md#defaults-when-no-use-site-targets-are-specified)
* [显式支持字段](properties.md#explicit-backing-fields)
* [Kotlin 通用标准库中稳定的 UUID API](#stable-uuid-api-in-the-common-kotlin-standard-library)
* [在 JVM 上将无符号整数转换为 `BigInteger` 的新 API](#new-api-for-converting-unsigned-integers-to-biginteger-on-the-jvm)
* [支持检查排序顺序](#support-for-checking-sorted-order)
* [支持将值类导出至 JavaScript/TypeScript](#support-for-value-class-export-to-javascript-typescript)
* [内联 JS 代码时支持 ES2015 功能](#support-for-es2015-features-when-inlining-js-code)
* [Maven：Java 与 JVM 目标版本之间自动对齐](#automatic-alignment-between-java-and-jvm-target-versions)
* [支持 Maven Toolchains](#support-for-maven-toolchains)

## 新功能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

* [针对上下文形参的显式上下文实参](#explicit-context-arguments-for-context-parameters)
* [支持集合文字](#support-for-collection-literals)
* [改进的编译时常量](#improved-compile-time-constants)
* [针对高阶函数改进的未使用的结果检查](#improved-unused-result-checks-for-higher-order-functions) 
* [新增用于为可选形参生成基于版本的重载的 `@IntroducedAt` 注解](#new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters)
* [用于区分 `null` 值和缺失键的新映射回退函数](#new-map-fallback-functions-to-distinguish-null-values-and-missing-keys)
* [Swift 软件包导入](#swift-package-import)
* [Swift 导出进入 Alpha 阶段并提供改进的并发支持](#swift-export-goes-alpha-with-improved-concurrency-support)
* [支持 WebAssembly 组件模型](#support-for-the-webassembly-component-model)

## 语言 {id="language"}

Kotlin 2.4.0 将上下文形参、显式支持字段和注解使用处目标相关功能提升为[稳定版（Stable）](components-stability.md#stability-levels-explained)。
此版本还引入了[针对上下文形参的显式上下文实参](#explicit-context-arguments-for-context-parameters)。

### 稳定功能 {id="stable-features"}
<secondary-label ref="language"/>

Kotlin 2.2.0 和 2.3.0 引入了一些作为[实验性（Experimental）](components-stability.md#stability-levels-explained)的语言功能。我们很高兴地宣布，以下语言功能在此版本中现已变为[稳定版（Stable）](components-stability.md#stability-levels-explained)：

* [上下文形参](whatsnew22.md#preview-of-context-parameters)，除[上下文实参](#explicit-context-arguments-for-context-parameters)和[可调用引用](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md#callable-references)之外
* [针对属性的 `@all` 元目标](annotations.md#all-meta-target)
* [未指定使用处目标时的新默认规则](annotations.md#defaults-when-no-use-site-targets-are-specified)
* [显式支持字段](properties.md#explicit-backing-fields)

[查看 Kotlin 语言设计功能和提案的完整列表](kotlin-language-features-and-proposals.md)。

### 导入指令最后一段不再出现弃用警告 {id="no-more-deprecation-warnings-on-the-last-segments-of-imports"}
<secondary-label ref="language"/>

在早期的 Kotlin 版本中，当导入一个已弃用的类时，无论在调用处还是在导入指令本身都会报告弃用错误。由于无法直接抑制导入上的弃用错误，你可能不得不通过抑制整个文件的弃用报告或使用通配符导入（star import）来绕过此问题。

鉴于在被调用符号的导入处报告弃用在大多数情况下没有实际用处，Kotlin 2.4.0 在导入指令的最后一段引用了已弃用符号时，将不再发出警告。

有关更多信息，请参阅 [KT-30155](https://youtrack.jetbrains.com/issue/KT-30155)。

### 针对上下文形参的显式上下文实参 {id="explicit-context-arguments-for-context-parameters"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 引入了针对[上下文形参](context-parameters.md)的显式上下文实参。

Kotlin 2.3.20 [更改了上下文形参的重载解析](whatsnew2320.md#changes-to-overload-resolution-for-context-parameters)。
因此，仅在上下文形参上存在差异的重载调用可能会变得模棱两可。

现在，你可以在调用处传递显式上下文实参来消除这种歧义。

以下是一个示例：

```kotlin
class EmailSender
class SmsSender

context(emailSender: EmailSender)
fun sendNotification() {
    println("Sent email notification")
}

context(smsSender: SmsSender)
fun sendNotification() {
    println("Sent SMS notification")
}

context(defaultEmailSender: EmailSender, defaultSmsSender: SmsSender)
fun notifyUser() {
    
    // 选择带有 EmailSender 上下文形参的重载
    sendNotification(emailSender = defaultEmailSender)

    // 选择带有 SmsSender 上下文形参的重载
    sendNotification(smsSender = defaultSmsSender)
}
```

你还可以使用显式上下文实参代替 `context()` 函数，以减少嵌套并使某些调用更易阅读。
如果需要在多次调用中使用相同的上下文实参，请改用 `context()` 函数。

该功能属于[实验性功能](components-stability.md#stability-levels-explained)。如需选用，请在构建文件中添加以下编译器选项：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xexplicit-context-arguments")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xexplicit-context-arguments</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

有关更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0448-explicit-context-arguments.md)。

### 支持集合文字 {id="support-for-collection-literals"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 引入了对集合文字的实验性支持。现在可以使用方括号 `[]` 以更简单、更简洁的方式创建集合。

例如：

```kotlin
fun main() {
    // 带有显式类型声明的可变列表
    // val shapes: MutableList<String> = mutableListOf("triangle", "square", "circle")

    // 使用方括号语法的可变列表
    val shapes: MutableList<String> = ["triangle", "square", "circle"]
    println(shapes)
    // [triangle, square, circle]
}
```
{validate="false"}

> 目前，集合文字无法用于构造在 Java 中定义的集合。有关更多信息，请参阅 [KT-80494](https://youtrack.jetbrains.com/issue/KT-80494)。
>
{style="note"}

如果编译器没有足够的信息来推断集合类型，则默认采用 `List` 类型：

```kotlin
fun main() {
    val fruit = ["apple", "banana", "cherry"]
    
    println(fruit)
    // [apple, banana, cherry]
}
```
{validate="false"}

你还可以声明自定义的 `operator fun of` 函数，从而在自己的类型上使用方括号语法。例如，如果你有以下 `DoubleMatrix` 类：

```kotlin
class DoubleMatrix(vararg val rows: Row) {
    companion object {
        operator fun of(vararg rows: Row) = DoubleMatrix(*rows)
    }
    class Row(vararg val elements: Double) {
        companion object {
            operator fun of(vararg elements: Double) = Row(*elements)
        }
    }
}
```
{validate="false"}

你可以像这样创建 `identityMatrix` 类实例：

```kotlin
fun main() {
    val identityMatrix: DoubleMatrix = [
        [1.0, 0.0, 0.0],
        [0.0, 1.0, 0.0],
        [0.0, 0.0, 1.0],
    ]
}
```
{validate="false"}

在此示例中，编译器将嵌套的集合文字转换为对相应 `operator fun of` 函数的调用。编译器会递归解析这些调用，并使用预期类型来选择正确的重载。

该功能属于[实验性功能](components-stability.md#stability-levels-explained)。如需选用，请在构建文件中添加以下编译器选项：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcollection-literals")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xcollection-literals</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

有关更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)。

### 改进的编译时常量 {id="improved-compile-time-constants"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 带来了对[编译时常量](properties.md#compile-time-constants)的实验性改进，使对数字和字符串类型的支持更加一致且更易于使用。这些改进包括支持：

* 无符号类型运算。
* 字符串的标准库函数，例如 `.lowercase()`、`.uppercase()` 和 `.trim()` 函数。
* 求值[枚举常量](enum-classes.md#working-with-enum-constants)以及 [`KCallable` 接口](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/)的 `.name` 属性。

为了明确哪些函数在编译时求值，Kotlin 2.4.0 引入了 `IntrinsicConstEvaluation` 注解。
部分函数虽然已在编译时求值，但尚未添加该注解。后续版本将为剩余函数补充该注解。有关受支持函数的列表，请参阅 KEEP [附录](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md#appendix)。

该功能属于[实验性功能](components-stability.md#stability-levels-explained)。如需选用，请在构建文件中添加以下编译器选项：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xintrinsic-const-evaluation")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xintrinsic-const-evaluation</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

有关更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)。

### 针对高阶函数改进的未使用的结果检查 {id="improved-unused-result-checks-for-higher-order-functions"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 引入了一个新的实验性契约 `returnsResultOf()`，用于改进[未使用的返回值检查器](unused-return-value-checker.md)。

该契约使检查器能够区分可以忽略的未使用的结果，与返回 lambda 结果的高阶函数（例如 `let` 作用域函数）所产生的有意义的未使用的结果。

> Kotlin 契约属于[实验性功能](components-stability.md#stability-levels-explained)。如需选用，请在声明带有契约的函数时添加
> `@OptIn(ExperimentalContracts::class)` 注解。
>
{style="warning"}

要使用此功能，请在函数的契约中添加 `returnsResultOf()`：

```kotlin
import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
inline fun <T, R> T.customLet(block: (T) -> R): R {
    contract {
        returnsResultOf(block)
    }
    return block(this)
}
```

以下是一个对可空值使用自定义 `.customLet()` 函数的示例：

```kotlin
fun handleNullablePackageName(packageName: String?, builder: StringBuilder) {
    // 检查器不会报告警告，
    // 因为 append() 函数的返回值可以被忽略
    packageName?.customLet { builder.append(it) }

    // 检查器会报告警告，因为返回的字符串未被使用
    packageName?.customLet { "kotlin.$it" }
}
```

未使用的返回值检查器属于[实验性功能](components-stability.md#stability-levels-explained)，必须显式启用才会报告未使用的返回值。
有关启用和配置该检查器的更多信息，请参阅[未使用的返回值检查器](unused-return-value-checker.md#configure-the-unused-return-value-checker)。

#### 如何启用 {id=how-to-enable-unused-return-value-checker}

`returnsResultOf()` 契约属于[实验性功能](components-stability.md#stability-levels-explained)。请注意，使用该功能会生成早期 Kotlin 编译器版本无法读取的预发布二进制文件。如需选用，请在构建文件中添加以下编译器选项：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-returns-result-of")
    }
}
```

</tab> <tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xallow-returns-result-of</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```
</tab> 
</tabs>

### 新增用于为可选形参生成基于版本的重载的 `@IntroducedAt` 注解 {id="new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 引入了 `@IntroducedAt` 注解，用于在向已发布的 API 添加新的可选形参时保持二进制兼容性。

以前，向函数添加可选形参通常需要使用 `@JvmOverloads`，这可能会生成超出实际需要的重载。
另一种保持二进制兼容性的做法是要求将较旧的签名保留为隐藏的已弃用重载。

借助 `@IntroducedAt` 注解，你可以使用引入新可选形参的版本对其进行注解。
编译器会利用此信息自动生成相应的隐藏重载。

该注解属于[实验性功能](components-stability.md#stability-levels-explained)。如需选用，请使用 `@OptIn(ExperimentalVersionOverloading::class)` 注解。

以下是一个示例：

```kotlin
@OptIn(ExperimentalVersionOverloading::class)
fun Button(
    label: String = "",
    color: Color = DefaultColor,
    @IntroducedAt("1.1") borderColor: Color = DefaultBorderColor,
    @IntroducedAt("1.2") borderStyle: Style = DefaultBorderStyle,
    @IntroducedAt("1.2") borderWidth: Int = 1,
    onClick: () -> Unit
) {
    // 函数体
}
```

在此示例中，编译器会为 `Button()` 函数的较早版本生成隐藏的重载。

由于 `@IntroducedAt` 和 `@JvmOverloads` 都会生成重载，同时使用它们可能会导致重载冲突。
如果同时使用了这两个注解，编译器会报告警告。如果抑制该警告，编译器将优先选择由 `@IntroducedAt` 注解生成的重载。

## 标准库 {id="standard-library"}

Kotlin 2.4.0 稳定了 Kotlin 通用标准库中对 UUID 的支持。它还添加了用于在 JVM 上将无符号整数转换为 `BigInteger` 的新扩展函数，以及对检查排序顺序的支持。

### Kotlin 通用标准库中稳定的 UUID API {id="stable-uuid-api-in-the-common-kotlin-standard-library"}
<secondary-label ref="standard-library"/>

Kotlin 2.0.20 引入了一个[用于生成 UUID 的类](whatsnew2020.md#support-for-uuids-in-the-common-kotlin-standard-library)（通用唯一标识符），并添加了在 Kotlin 和 Java UUID 之间相互转换的支持。随后的版本逐步改进了这一实验性功能，增加了对以下内容的支持：

* [使用 `<` 和 `>` 运算符比较 UUID](whatsnew2120.md#changes-in-uuid-parsing-formatting-and-comparability)
* [从十六进制加破折号以及纯文本格式解析 UUID](uuids.md#parse-uuids)
* [解析无效 UUID 时返回 `null`](whatsnew23.md#support-for-returning-null-when-parsing-invalid-uuids)。

在 Kotlin 2.4.0 中，[`kotlin.uuid.Uuid` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.uuid/-uuid/) 晋升为[稳定版（Stable）](components-stability.md#stability-levels-explained)。
唯一的例外是[用于生成 V4 和 V7 UUID 的函数](whatsnew23.md#support-for-generating-v7-uuids-for-specific-timestamps)，它们仍处于[实验性（Experimental）](components-stability.md#stability-levels-explained)阶段且依然需要明确选用。

有关如何使用 UUID 的更多信息，请参阅 [UUID](uuids.md)。

### 支持检查排序顺序 {id="support-for-checking-sorted-order"}
<secondary-label ref="standard-library"/>

Kotlin 2.4.0 添加了新的扩展函数，用于检查可迭代对象、数组和序列中的排序顺序。

包括以下扩展函数：

* `.isSorted()`
* `.isSortedDescending()`
* `.isSortedWith(comparator)`
* `.isSortedBy(selector)`
* `.isSortedByDescending(selector)`

你可以使用这些扩展函数来检查元素是否已排序，而无需重新排序它们或创建自己的帮助程序函数。
如果元素处于指定顺序，或者元素少于两个，它们将返回 `true`，否则返回 `false`。
这些函数在遇到乱序对时立即停止，这使得它们在处理大型输入时非常高效。

以下是使用 `.isSorted()` 和 `.isSortedBy()` 函数检查排序顺序的示例：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val numbers = listOf(1, 2, 3, 4)
    println(numbers.isSorted())
    // true

    val users = listOf(
        User("Alice", 24),
        User("Bob", 31),
        User("Charlie", 29),
    )
    println(users.isSortedBy(User::age))
    // false
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0-Beta2" id="kotlin-2-4-0-check-sorted-order"}

### 在 JVM 上将无符号整数转换为 `BigInteger` 的新 API {id="new-api-for-converting-unsigned-integers-to-biginteger-on-the-jvm"}
<secondary-label ref="standard-library"/>

Kotlin 2.4.0 在 JVM 上引入了 `UInt.toBigInteger()` 和 `ULong.toBigInteger()` 扩展函数。

此前，将 `UInt` 和 `ULong` 值转换为 `BigInteger` 需要基于字符串的变通方案或自定义转换逻辑。
从 Kotlin 2.4.0 开始，你可以直接使用 `.toBigInteger()` 将无符号整数值转换为 `BigInteger`。

以下是一个示例：

```kotlin
fun main() {
    //sampleStart
    val unsignedLong = Long.MAX_VALUE.toULong() + 1uL
    val unsignedInt = UInt.MAX_VALUE

    println(unsignedLong.toBigInteger())
    // 9223372036854775808

    println(unsignedInt.toBigInteger())
    // 4294967295
   //sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0-Beta2" id="kotlin-2-4-0-convert-unsigned-int"}

### 用于区分 `null` 值和缺失键的新映射回退函数 {id="new-map-fallback-functions-to-distinguish-null-values-and-missing-keys"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="standard-library"/>

Kotlin 2.4.0 为包含可空值的映射添加了现有的 [`.getOrElse()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/get-or-else.html)
和 [`.getOrPut()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/get-or-put.html) [映射扩展函数](map-operations.md)的新变体。这些函数用于检索某个键对应的值，或使用默认值作为回退。
对于具有可空值的映射，这些新变体允许你选择存储的 `null` 值是表现为缺失的键还是已存在的值，并通过函数名称明确表达该选择。

新的扩展函数包括：

* `.getOrElseIfNull(key, defaultValue)` 与 `.getOrPutIfNull(key, defaultValue)`：如果键缺失或其值为 `null`，则返回默认值，类似于现有的 `.getOrElse()` 和 `.getOrPut()` 函数。
* `.getOrElseIfMissing(key, defaultValue)` 与 `.getOrPutIfMissing(key, defaultValue)`：仅当映射中不包含指定键时才返回默认值。

这些 API 属于[实验性功能](components-stability.md#stability-levels-explained)，需要使用 `@OptIn(ExperimentalStdlibApi::class)` 注解进行选用。

以下示例演示了当键存在且值为 `null` 时，`.getOrPutIfNull()` 和 `.getOrPutIfMissing()` 之间的区别：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val mapForNull = mutableMapOf<String, String?>("user" to null)
    val mapForMissing = mutableMapOf<String, String?>("user" to null)

    // 如果 "user" 的值为 null，则替换该值
    mapForNull.getOrPutIfNull("user") { "default_user" }

    println(mapForNull)
    // {user=default_user}

    // 保留 null 值，因为映射中存在 "user"
    mapForMissing.getOrPutIfMissing("user") { "default_user" }

    println(mapForMissing)
    // {user=null}
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0" id="kotlin-2-4-0-getorput-diff"}

你还可以对存储可空值的缓存使用 `.getOrElseIfMissing()` 和 `.getOrPutIfMissing()` 函数。
如果 `defaultValue` 返回 `null`，映射将存储它，并且不会为同一个键再次调用 `defaultValue`。

以下是一个示例：

```kotlin
data class Response(val body: String)

class Service {
    var queryCount = 0

    fun query(key: String): Response? {
        queryCount += 1
        return null
    }
}

//sampleStart
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val service = Service()
    val cache = mutableMapOf<String, Response?>()

    fun getCachedResponseOrQuery(key: String): Response? =
        cache.getOrPutIfMissing(key) { service.query(key) }

    // 存储 null，因为缓存中不包含 "user"
    getCachedResponseOrQuery("user")

    println(cache)
    // {user=null}

    // 使用缓存的 null，不再向服务发起查询
    getCachedResponseOrQuery("user")

    println(service.queryCount)
    // 1
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0" id="kotlin-2-4-0-getorif-missing"}

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-67337) 中向我们提供反馈。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 2.4.0 支持新的 Java 版本，并默认启用元数据中的注解。

### 支持 Java 26 {id="support-for-java-26"}
<secondary-label ref="jvm"/>

从 Kotlin 2.4.0 开始，编译器可以生成包含 Java 26 字节码的类。

### 元数据中的注解默认启用 {id="annotations-in-metadata-enabled-by-default"}
<secondary-label ref="jvm"/>

Kotlin 2.2.0 中的 Kotlin Metadata JVM 库[引入了读取存储在 Kotlin 元数据中注解的支持](whatsnew22.md#support-for-reading-and-writing-annotations-in-kotlin-metadata)。有了这项支持，Kotlin 编译器可以在 JVM 字节码旁将注解写入元数据中，使它们能够被 Kotlin Metadata JVM 库访问。因此，注解处理器和其他工具可以在元数据级别理解和操作这些注解，而无需使用反射或修改源代码。

在 Kotlin 2.4.0 中，该支持已默认启用。

## Kotlin/Native {id="kotlin-native"}

从 Kotlin 2.4.0 开始，[Swift 导出晋升至 Alpha 阶段](#swift-export-goes-alpha-with-improved-concurrency-support)。
此版本还带来了对 [Swift 软件包导入](#swift-package-import)和 Xcode 26.4 的支持，并改进了内存消耗和垃圾回收。

### 垃圾回收器默认启用并发标记 {id="default-concurrent-marking-in-garbage-collector"}
<secondary-label ref="native"/>

在 Kotlin 2.0.20 中，Kotlin 团队针对并发标记和清除垃圾回收器（CMS GC）[引入了实验性支持](whatsnew2020.md#concurrent-marking-in-garbage-collector)。在处理了用户反馈并修复了回归问题之后，我们现已准备好从 Kotlin 2.4.0 开始默认启用 CMS。

垃圾回收器中之前默认的并行标记并发清除（PMCS）设置在 GC 标记堆中的对象时必须暂停应用程序线程。相比之下，CMS 允许标记阶段与应用程序线程并发运行。

这显著改善了 GC 暂停时长和应用程序响应能力，这对于延迟敏感型应用的性能至关重要。CMS 已在使用 [Compose Multiplatform](https://blog.jetbrains.com/kotlin/2024/10/compose-multiplatform-1-7-0-released/#performance-improvements-on-ios) 构建的 UI 应用程序基准测试中证明了其有效性。

如果遇到问题，可以切换回 PMCS。为此，请在 `gradle.properties` 文件中设置以下[二进制选项](native-binary-options.md)：

```none
kotlin.native.binary.gc=pmcs
```

有关 Kotlin/Native 垃圾回收器的更多信息，请参阅我们的[文档](native-memory-manager.md#garbage-collector)。

### 降低非虚化分析期间的内存消耗 {id="reduced-memory-consumption-during-devirtualization-analysis"}
<secondary-label ref="native"/>

此前，非虚化（devirtualization）分析是 Kotlin/Native 编译器中消耗内存最多的阶段之一。具体而言，链接发布任务消耗了过多内存，尤其是在大型项目中。

Kotlin 2.4.0 引入了多项改进，有助于降低链接发布任务期间的峰值内存消耗。

根据我们一位 EAP 用户的基准测试，改进后的非虚化分析将链接发布任务的内存消耗降低了一半，节省了至少 13 GB。

### 支持 Xcode 26.4 {id="support-for-xcode-26-4"}
<secondary-label ref="native"/>

从 Kotlin 2.4.0 开始，Kotlin/Native 编译器支持 Xcode 26.4 —— Xcode 最新的稳定版本之一。

现在你可以更新 Xcode 并获取最新 API 的访问权限，继续针对 Apple 操作系统进行 Kotlin 项目开发。

### LLVM 更新至版本 21 {id="llvm-update-to-version-21"}
<secondary-label ref="native"/>

在 Kotlin 2.4.0 中，我们将 LLVM 从版本 19 更新至版本 21。新版本包含了性能改进，并有助于保持 Kotlin/Native 编译器的最新状态。

此更新不应对你的代码产生影响，但如果遇到任何问题，请向我们的[问题跟踪器](http://kotl.in/issue)报告。

### Apple 目标支持的变更 {id="changes-to-apple-target-support"}
<secondary-label ref="native"/>

Kotlin 2.4.0 提高了 Apple 目标的默认最低支持版本：

* 对于 iOS 和 tvOS，从 14.0 提升至 15.0。
* 对于 macOS，从 11.0 提升至 12.0。
* 对于 watchOS，从 7.0 提升至 8.0。

如果项目中需要支持低于默认版本的版本，请在构建文件中使用 `freeCompilerArgs` 选项：

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### Swift 导出进入 Alpha 阶段并提供改进的并发支持 {id="swift-export-goes-alpha-with-improved-concurrency-support"}
<primary-label ref="alpha"/>

<secondary-label ref="native"/>

从 Kotlin 2.4.0 开始，Kotlin 通过 Swift 导出与 Swift 的互操作性正式进入 Alpha 阶段！
此版本对并发支持进行了重大改进，为 Swift 导出添加了原生且直接的结构化并发，并增加了将 `kotlinx.coroutines` 数据流（flow）导出至 Swift 的能力。

#### 支持结构化并发 {id="support-for-structured-concurrency"}
现在你可以从 Swift 无缝调用挂起 Kotlin 代码。Kotlin [`suspend` 函数](composing-suspending-functions.md)和挂起函数类型将被导出为其符合 Swift 习惯的 `async` 等价形式：

```kotlin
// Kotlin
suspend fun hello(): String {
    delay(1000)
    return "Hello Swift! This is Kotlin."
}
```

```swift
// Swift
let msg = try await hello()
```
#### 将 flow 类型导出至 Swift {id="export-of-flow-types-to-swift"}

此次更新还添加了将 `kotlinx.coroutines` 的 flow 导出至 Swift 的支持。`kotlinx.coroutines` 中的 flow 表示可以并发发出和消费的异步数据流。它们常用于响应式编程模式，例如侦听数据库更新、网络请求或 UI 事件。

此前，将 [`kotlinx.coroutines.flow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/) 中的 `Flow` 接口公开给 Swift 的唯一途径是借助第三方解决方案。现在你可以开箱即用地将 flow 导出为 Swift 中符合其习惯的对应形式：[`AsyncSequence`](https://developer.apple.com/documentation/Swift/AsyncSequence)。

该功能默认启用。你可以将任何带有 `Flow` 类型的公共 API 导出到 Swift，同时保留类型信息。
例如：

```kotlin
// Kotlin
// 导出 Flow 时保留 String 类型
fun flowOfStrings(): Flow<String> = flowOf("hello", "any", "world")
```

```Swift
// Swift
var actual: [String] = []

// String 类型可从 Kotlin 正确推断
for try await element in flowOfStrings().asAsyncSequence() {
    actual.append(element)
}
```

有关 Swift 导出的更多信息，请参阅我们的[文档](native-swift-export.md)。

### Swift 软件包导入 {id="swift-package-import"}
<primary-label ref="experimental-general"/>

<secondary-label ref="native"/>

Kotlin Multiplatform 项目现在可以在其 Gradle 配置中为 iOS 应用声明 [Swift 软件包](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/)作为依赖项：

```kotlin
// build.gradle.kts
kotlin {
    swiftPMDependencies {
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.11.0"),
            products = listOf(
                product("FirebaseAI"),
                product("FirebaseAnalytics"),
                // ...
            )
        )
    }
}
```
{validate="false"}

有关实际运行的示例和更详细的信息，请参阅 [SwiftPM 导入](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)。

如果你的项目依赖 CocoaPods 依赖项，可以将当前的设置迁移为使用 Swift 软件包。KMP 工具考虑到了这种用例，并可以帮助你自动重新配置项目。有关详细信息，请参阅我们的 [CocoaPods 迁移指南](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration.html)。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.4.0 默认启用了 Kotlin/Wasm 的增量编译，并引入了对 WebAssembly 组件模型的支持。

### 增量编译默认启用 {id="incremental-compilation-enabled-by-default"}
<secondary-label ref="wasm"/>

Kotlin/Wasm 在 Kotlin 2.1.0 中引入了增量编译。从 Kotlin 2.4.0 开始，它已达到[稳定版（Stable）](components-stability.md#stability-levels-explained)并默认启用。
借助此功能，编译器仅重新构建受最近更改影响的文件，从而显著缩短构建时间。

要禁用增量编译，请将以下行添加到项目的 `local.properties` 或 `gradle.properties` 文件中：

```none
# gradle.properties
kotlin.incremental.wasm=false
```

如果遇到任何问题，请在 [YouTrack](https://kotl.in/issue) 中报告

### 改进 Chrome DevTools 中内部变量的显示 {id="improved-display-of-internal-variables-in-chrome-devtools"}
<secondary-label ref="wasm"/>

Kotlin 2.4.0 改进了 Chrome DevTools 中 Kotlin/Wasm 的调试体验，使临时变量、合成变量和内部变量更容易与用户定义的变量区分开来。

Kotlin 编译器和 Compose 等编译器插件可能会生成这些变量。它们现在默认使用 `~` 前缀，以便分组并移动到变量列表的末尾（Chrome DevTools 会按名称对变量进行排序）。

### 支持 WebAssembly 组件模型 {id="support-for-the-webassembly-component-model"}
<primary-label ref="experimental-general"/>

<secondary-label ref="wasm"/>

Kotlin/Wasm 在 Kotlin 2.4.0 中更进一步，引入了对 [WebAssembly 组件模型](https://component-model.bytecodealliance.org/)的实验性支持。
该提案定义了一种通过标准化接口和类型从 Wasm 模块构建组件的方法。这种方法有助于 Wasm 从底层二进制指令格式演化为用于组合可重用、跨语言组件的系统。
它使 Kotlin/Wasm 能够走出浏览器。例如，Kotlin 和 WebAssembly 非常适合无服务器（Serverless）或函数即服务（FaaS）应用程序。

要体验此功能，请查看[使用 `wasi:http` 构建的简单服务器](https://github.com/Kotlin/sample-wasi-http-kotlin/)。

<img src="kotlin-wasm-wasi-http.gif" alt="Kotlin/Wasm with WebAssembly Component Model" width="600"/>

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-64569/Kotlin-Wasm-Support-Component-Model) 中分享你的反馈。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.4.0 进一步改进了向 JavaScript/TypeScript 的导出，包括支持导出值类、接口和类型差异，以及在内联 JS 代码时支持 ES2015 功能。

### 支持将值类导出至 JavaScript/TypeScript {id="support-for-value-class-export-to-javascript-typescript"}
<secondary-label ref="js"/>

此前，仅常规 Kotlin 类可以导出至 JavaScript/TypeScript。
Kotlin 2.4.0 消除了这一限制。现在你可以将 Kotlin 的[内联值类](inline-classes.md)导出为常规 TypeScript 类。

要导出值类，请在 Kotlin 侧使用 `@JsExport` 注解对其进行标记：

```Kotlin
// Kotlin
@JsExport
@JvmInline
value class Email(val address: String) {
    init { require(address.contains("@")) { "Invalid email" } }
}

@JsExport
class AuthService {
    suspend fun login(email: Email): String = ...
}
```

在 TypeScript 侧，它看起来就像一个常规类：

```TypeScript
// TypeScript
import { AuthService, Email } from "..."
const auth = new AuthService();

console.log(await auth.login(new Email("jane@example.com"))); 
// "Welcome, jane@example.com!"
console.log(await auth.login(new Email("not-an-email"))); 
// "Invalid email"
```

有关更多信息，请参阅 [`@JsExport` 注解](js-to-kotlin-interop.md#jsexport-annotation)。

### 内联 JS 代码时支持 ES2015 功能 {id="support-for-es2015-features-when-inlining-js-code"}
<secondary-label ref="js"/>

从 Kotlin 2.4.0 开始，JavaScript 代码内联完全支持 [ES2015 功能](js-project-setup.md#set-an-ecmascript-target)。

这对于与第三方库的互操作以及直接控制应用程序代码的自动生成非常有用。

现在你可以在 [`js()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.js/js.html) 调用中使用现代 JS 功能，包括：

* `const` 和 `let` 变量声明
* ES 类
* 生成器
* Lambda（[箭头函数](whatsnew21.md#support-for-generating-es2015-arrow-functions)）
* 扩展运算符和剩余参数运算符
* 模板字符串

请记住，`js()` 函数的实参必须是字符串常量，因为它会在编译时被解析并“原样”转换为 JavaScript 代码。
例如，要内联扩展运算符，可以使用：

```kotlin
fun spreadExample(): dynamic = js("""
    const add = (a, b, c) => a + b + c;

    const nums = [1, 2, 3];
    const sum = add(...nums);

    const a = [1, 2, 3];
    const b = [...a, 4, 5, 6];

    return { sum, b: b };
""")
```

有关内联 JavaScript 代码的更多信息，请参阅[我们的文档](js-interop.md#inline-javascript)。

### 导出至 TypeScript 时保留类型差异 {id="preserve-type-variance-when-exporting-to-typescript"}
<secondary-label ref="js"/>

此前，在向 TypeScript 导出类型时，泛型位置的 Kotlin [差异（variance）](generics.md#variance)信息会丢失。

在 Kotlin 2.4.0 中，差异注解现会在导出期间保留，并映射到 TypeScript 的[差异注解](https://www.typescriptlang.org/docs/handbook/2/generics.html#variance-annotations)。

在 Kotlin 代码中，定义泛型类型形参的差异：

```Kotlin
// Kotlin
// 'out' 表示协变（该接口仅产生 T）
interface Producer<out T> {
    fun produce(): T
}

// 'in' 表示逆变（该接口仅消费 T）
interface Consumer<in T> {
    fun consume(item: T)
}
```

在 Kotlin 2.4.0 中，生成的 TypeScript 输出中将保留 `in` 和 `out` 关键字：

```TypeScript
// 生成的 .d.ts
export interface Producer<out T> {
    produce(): T;
}

export interface Consumer<in T> {
    consume(item: T): void;
}
```

### 改进接口导出至 JavaScript/TypeScript {id="improved-interface-export-to-javascript-typescript"}
<secondary-label ref="js"/>

Kotlin 2.4.0 使得将 Kotlin 接口导出至 JavaScript/TypeScript 变得更加方便。

新的 `@JsNoRuntime` 注解移除了此前实现 Kotlin 接口所必需的元数据，允许直接映射到常规 TypeScript 接口，类似于外部接口默认的行为方式。

要导出 Kotlin 接口（例如在 Kotlin Multiplatform 项目中），请在通用代码中使用 `@JsNoRuntime` 进行注解：

```kotlin
// commonMain
import kotlin.js.JsNoRuntime

@JsNoRuntime
expect interface DataProcessor {
    fun process(data: String): Int 
}
```

然后在 JS 专有源代码中提供实际实现：

```kotlin
// jsMain
@JsNoRuntime
actual interface DataProcessor {
    actual fun process(data: String)
} 
```

由于移除了实现 Kotlin 接口所需的元数据，该接口会被映射为常规 TypeScript 接口：

```TypeScript
// 生成的 .d.ts
export interface DataProcessor {
    process(data: string): void;
}
```

`@JsNoRuntime` 注解仅允许在标准接口上使用，以便 TypeScript 可以将 Kotlin 接口视为常规 TypeScript 接口。因此，以下操作被禁止：

* `is` 和 `as` 类型检查。
* 使用 [`::class` 语法](js-reflection.md)的类引用。
* 将接口作为具体化类型实参传递。

> 避免对外部接口注解 `@JsNoRuntime`，因为这会导致编译器警告。
>
{type="note"}

### 放宽导出接口的限制 {id="lifting-restrictions-on-exporting-interfaces"}
<primary-label ref="experimental-general"/>

<secondary-label ref="js"/>

Kotlin 2.4.0 在 `@JsExport` 走向稳定化的过程中又迈出了一步，改进了 Kotlin 接口的导出方式。

现在你可以导出包含嵌套类和具名伴生对象的 Kotlin 接口：

```kotlin
@JsExport
interface Identity {
    class Metadata(val tag: String)

    companion object Registry {
        val defaultTag = "GUEST"
    }
}
```

有关更多信息，请参阅 [`@JsExport` 注解](js-to-kotlin-interop.md#jsexport-annotation)。

## Gradle {id="gradle"}

Kotlin 2.4.0 完全兼容 Gradle 7.6.3 至 9.5.0。你也可以使用最高至最新发布的 Gradle 版本。但请注意，这样做可能会导致弃用警告，并且某些新的 Gradle 功能可能无法正常工作。
Kotlin 2.4.0 还带来了跨平台一致的默认模块名称，以及向 Kotlin/JVM 的 Problems API 写入编译器消息等改进。

### 最低支持的 AGP 版本提升至 8.5.2 {id="minimum-supported-agp-version-bumped-to-8-5-2"}
<secondary-label ref="gradle"/>

从 Kotlin 2.4.0 开始，最低支持的 Android Gradle 插件版本为 8.5.2。

### 跨平台一致的模块名称 {id="consistent-module-names-across-platforms"}
<secondary-label ref="gradle"/>

在 Kotlin 2.4.0 之前，跨平台的默认模块名称各不相同。这种不一致可能会导致命名冲突和解析问题。Kotlin 2.4.0 将所有平台上的默认名称标准化为 `{group}:{project_name}`。

如果你需要将 JVM 模块名称还原为之前的版本，请在 Kotlin/JVM 项目的 `build.gradle.kts` 文件中添加以下内容：

```kotlin
kotlin {
    compilerOptions.moduleName(project.name)
}
```

对于多平台项目：

```kotlin
kotlin {
    jvm {
        compilerOptions.moduleName(project.name)
    }
}
```

### 编译器消息写入 Kotlin/JVM 的 Problems API {id="compiler-messages-written-to-problems-api-for-kotlin-jvm"}
<secondary-label ref="gradle"/>

在 Kotlin 2.2.0 中，Kotlin Gradle 插件（KGP）开始向 [Gradle 的 Problems API](https://docs.gradle.org/current/userguide/reporting_problems.html) 报告诊断信息，以便在 Gradle CLI 和 IntelliJ IDEA 中提供一致的体验。

在 Kotlin 2.4.0 中，该插件还会将 Kotlin/JVM 的编译器消息写入 Problems API，使该 API 更接近成为所有日志和消息的统一源。

## Maven {id="maven"}

Kotlin 2.4.0 凭借对 Maven Toolchains 的支持以及 Java 和 JVM 目标版本之间的自动对齐，让项目配置变得更加轻松。

### Java 与 JVM 目标版本之间自动对齐 {id="automatic-alignment-between-java-and-jvm-target-versions"}
<secondary-label ref="maven"/>

为了简化项目配置并防止兼容性问题，Kotlin Maven 插件现在会自动将 JVM 目标版本与项目中配置的 Java 编译器版本对齐。

这确保了 Kotlin 和 Maven 编译器以相同的字节码版本为目标，避免了因 Kotlin 生成的字节码与项目的其余部分或预期部署环境不兼容而产生的问题。

启用 `<extensions>` 选项后，无需再设置 `kotlin.compiler.jvmTarget` 或 `kotlin.compiler.jdkRelease` 选项。
如果两者均未定义，Kotlin Maven 插件将按以下顺序自动解析 JVM 目标版本：

1. 解析为定义为项目属性或在 `maven-compiler-plugin` 配置内定义的 `maven.compiler.release` 版本。

   在这种情况下，将为 Kotlin 编译器同时设置 `jvmTarget` 和 `jdkRelease` 编译器选项，将 API 限制为特定的 JDK 版本。

2. 如果未设置 Maven release 版本，则解析为 `maven.compiler.target` 版本。编译器目标版本既可以定义为项目属性，也可以在 `maven-compiler-plugin` 配置中定义。

   在这种情况下，仅设置 Kotlin 的 `jvmTarget`，并且 API 不受特定 JDK 版本的限制。

这极大地简化了你的 Kotlin 项目配置，因此你的 `pom.xml` 文件可以如下所示：

```xml
<properties>
    <maven.compiler.release>17</maven.compiler.release>
    <kotlin.version>%kotlinVersion%</kotlin.version>
</properties>

<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <version>${kotlin.version}</version>
            <extensions>true</extensions>
        </plugin>
    </plugins>
</build>
```

在构建期间，插件会输出类似的消息：

```none
[INFO] Using jvmTarget=17 (derived from maven.compiler.release=17)
```

> `<extensions>` 选项仅检查项目级属性和全局 `maven-compiler-plugin` 配置。
> 它不会检查插件 `<executions>` 部分中定义的配置。
>
{style="note"}

有关自动项目配置的更多信息，请参阅[我们的文档](maven-configure-project.md#jvm-target-version)。

### 支持 Maven Toolchains {id="support-for-maven-toolchains"}
<secondary-label ref="maven"/>

Kotlin 2.4.0 为 Kotlin Maven 插件引入了对 [Maven Toolchains](https://maven.apache.org/guides/mini/guide-using-toolchains.html) 的支持。

该功能有助于管理构建中的 JDK 版本。借助 Maven Toolchains，你可以指定用于 Kotlin 编译的 JDK 版本，该版本独立于运行 Maven 的 JVM 版本（在 `JAVA_HOME` 中设置）。在构建中配置了 `maven-toolchains-plugin` 后，Kotlin Maven 插件会自动选取所选的 JDK 工具链，其方式与 Maven 编译器插件及其他 Maven 插件相同。这允许你配置单个工具链来控制构建中所有插件使用的 JDK，包括 Kotlin 编译：

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-toolchains-plugin</artifactId>
    <version>3.2.0</version>
    <executions>
        <execution>
            <goals>
                <goal>toolchain</goal>
            </goals>
        </execution>
    </executions>
    <configuration>
        <toolchains>
            <jdk>
                <version>21</version>
            </jdk>
        </toolchains>
    </configuration>
</plugin>
```
请注意设置 JDK 版本的不同方式的优先级次序：

1. `kotlin-maven-plugin` 配置中的 `jdkHome`。显式设置的 `jdkHome` 选项始终优先于工具链版本。 
2. `maven-toolchains-plugin` 中的 JDK 版本。通过 Maven Toolchains 设置的 JDK 版本会覆盖 `JAVA_HOME` 路径中设置的 JDK 版本。
3. `JAVA_HOME` 路径。

你还可以使用特定于插件的 `<jdkToolchain>` 选项在 `kotlin-maven-plugin` 的工具链中直接设置 JDK 版本。
与使用 `maven-toolchains-plugin` 相比，该形参仅影响 Kotlin 编译，对构建中的其他插件没有影响。

> 目前，将 `maven-toolchains-plugin` 设置为使用特定 JDK 版本不会影响 `kotlin-maven-plugin` 的 `kapt` 和 `test-kapt` 
> 目标（goals）。如需解决此问题，请在 `JAVA_HOME` 路径中设置所需的版本。有关更多详细信息，
> 请参阅 [KT-79897](https://youtrack.jetbrains.com/issue/KT-79897)。
>
{style="note"}

有关配置 Kotlin Maven 项目的更多信息，请参阅我们的[文档](maven-configure-project.md)。

## 构建工具 API {id="build-tools-api"}
<secondary-label ref="bta"/>

Kotlin 2.4.0 对构建工具 API（BTA）带来了一系列改进。BTA：

* 为大多数 JVM 和通用编译器选项引入了新的类型安全抽象。BTA 现在代替客户端处理它们的格式，从而降低出错风险并提供额外一层的辅助。此更改在运行时向后兼容，但可能会破坏源码兼容性。
* 增量编译现在可以跟踪非源码更改，例如配置不同的 Kotlin 版本或更改编译器选项。构建系统可以通过 `BaseIncrementalCompilationConfiguration.TRACK_CONFIGURATION_INPUTS` 选项来控制此行为。
* 通过 `AbiValidationToolchain` 支持[二进制兼容性验证](gradle-binary-compatibility-validation.md)，使其他构建系统更容易添加此功能。
* 引入了一项新功能，使构建系统可以通过 [`CompilerMessageRenderer`](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/CompilerMessageRenderer.kt) 接口和 [`JvmCompilationOperation` 构建器](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/jvm/operations/JvmCompilationOperation.kt#L59)自定义编译器消息的显示方式。
* 引入了用于配置 [Kotlin 守护进程](kotlin-daemon.md)日志记录的新选项：
  * `LOGS_PATH` —— 守护进程日志文件的目录。
  * `LOGS_FILE_SIZE_LIMIT` —— 日志文件的最大大小（以字节为单位）。
  * `LOGS_FILE_COUNT_LIMIT` ——  保留的日志文件的最大数量。

  默认情况下，这些限制会设置为特定于 Kotlin 编译器版本的值。若不设限制，构建工具必须将该选项设置为 `null`。

  构建系统可以在配置[执行策略](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/ExecutionPolicy.kt)时设置该选项：

  ```kotlin
  val executionPolicy = kotlinToolchains.daemonExecutionPolicy {
      set(ExecutionPolicy.WithDaemon.LOGS_PATH, Paths("/var/log/kotlin-daemon"))
      set(ExecutionPolicy.WithDaemon.LOGS_FILE_SIZE_LIMIT, 10_485_760L)
      set(ExecutionPolicy.WithDaemon.LOGS_FILE_COUNT_LIMIT, 10)
  }
  ```

## Kotlin 编译器 {id="kotlin-compiler"}

Kotlin 2.4.0 在 `.klib` 编译期间针对同一模块中声明的内联函数提供了更加一致的行为。

### klib 编译期间模块内函数内联保持一致 {id="consistent-intra-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

此前，[函数内联](inline-functions.md)在不同的 Kotlin 平台上的表现并不一致。JetBrains
团队正致力于在所有支持的平台上将其统一，以确保相同的兼容性保证。

在 Kotlin/JVM 上，函数内联发生在编译时。因此，当使用 Kotlin/JVM 编译器编译 Kotlin 源码时，生成的类文件的字节码中没有内联函数调用，因为内联函数的函数体已被内联到它们的调用处，其行为在编译期间已确定。

相反，在 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 上，函数内联并不发生在源码到 klib 的编译期间，而只发生在二进制文件生成期间。因此，内联函数的行为在 `.klib` 编译期间未确定，且 `.klib` 库没有像 Kotlin/JVM 那样为内联函数提供相同的兼容性保证。

Kotlin 2.4.0 通过在生成 `.klib` 产物时启用模块内内联，迈出了统一步调的第一步：

```kotlin
// 现有的 logging.klib 库
inline fun logDebug(message: String) {
    println("[DEBUG] $message")
}
```

```kotlin
// 当前编译的 App 模块
inline fun greetUser(name: String) {
    println("Hello, $name!")
}

fun main() {
    logDebug("App started") // 未内联：声明在另一个模块中
    greetUser("Alice")      // 已内联：声明在同一个模块中
}
```

编译为 `.klib` 时，代码类似于：

```kotlin
// 伪代码
fun main() {
    logDebug("App started")  // 未内联，声明在另一个模块中
    val tmp0 = "Alice"
    println("Hello, $tmp0!") // 从 greetUser() 内联而来
}
```

这意味着在 `.klib` 编译期间，仅在同一模块中声明的内联函数会被内联。对于这种情况下的其他函数，将在生成平台专有二进制文件期间进行内联。

#### 如何启用 {id=how-to-enable-intra-module-inlining}

从 2.4.0 开始，针对 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm，模块内内联默认启用。

如果在此功能上遇到意外问题，可以使用命令行中的以下编译器选项将其禁用：

```bash
-Xklib-ir-inliner=disabled
```

下一步是启用跨模块内联，以确保项目中的所有内联函数都能一致地进行内联。
此更改计划在未来的 Kotlin 版本中引入，但你现在已经可以使用命令行中的以下编译器选项来进行体验：

```bash
-Xklib-ir-inliner=full
```

欢迎在 [YouTrack](https://kotl.in/issue) 中分享你的反馈并报告任何问题。

### Kotlin 各编译器间一致的部分库链接 {id="consistent-partial-library-linkage-across-kotlin-compilers"}
<secondary-label ref="compiler"/>

在 Kotlin 1.9.0 中，Kotlin/Native 和 Kotlin/JS 编译器默认启用了部分库链接，随后 Kotlin/Wasm 在 Kotlin 2.0.0 中也提供了支持。该功能有效地使各编译器在处理 Kotlin 库中的链接问题时与 Kotlin/JVM 保持一致。

自此之后，我们没有收到负面反馈，也未发现用户在项目中禁用部分链接。
因此，从 Kotlin 2.4.0 开始，部分链接将始终处于启用状态，并且 `-Xpartial-linkage` 编译器选项现已被弃用。

所有 Kotlin 编译器的默认日志级别均为 `SILENT`。在编译期间不会报告链接问题。如需在项目中更改此行为，请在构建文件中设置 `-Xpartial-linkage-loglevel` 编译器选项：

```kotlin
// build.gradle.kts
kotlin {
    macosX64("native") {
        binaries.executable()
        
        compilations.configureEach {
            compilerOptions.configure {
                // 以 “info” 日志级别报告链接问题：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=INFO")

                // 将问题作为错误报告：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")
            }
        }
    }
}
```
{validate="false"}

* `INFO` 以 "info" 日志级别报告链接问题。
* `WARNING` 在编译时报告警告并记录在编译日志中。
* `ERROR` 允许在发生链接问题时编译失败，并在编译日志中报告错误。使用此选项可以更仔细地检查链接问题。

如果遇到此功能的问题，请在[我们的问题跟踪器](https://kotl.in/issue)中报告。

## Kotlin 编译器插件 {id="kotlin-compiler-plugins"}

在 Kotlin 2.4.0 中，Kotlin 的编译器插件也迎来了值得关注的更新。kapt 插件现在可以从编译类路径中排除不必要的注解处理器，而 Power-assert 插件则通过新的运行时库提供了简化的配置。

### kapt：从编译类路径中排除注解处理器 {id="kapt-exclude-annotation-processors-from-compile-classpath"}

Kotlin 2.4.0 添加了对用于注解处理器发现的 `includeCompileClasspath` 配置选项的支持，与 Kotlin Gradle 插件类似。新选项允许你从编译类路径中排除不必要的注解处理器。

要在构建文件中进行此配置，请在 kapt 插件的 `<execution>` 部分中将 `includeCompileClasspath` 选项设置为 `false`：

```xml
<execution>
    <id>kapt</id>
        <goals><goal>kapt</goal></goals>
        <configuration>
            <!-- 添加新选项 -->
            <includeCompileClasspath>false</includeCompileClasspath> 
            <sourceDirs>...</sourceDirs>
            <annotationProcessorPaths>...</annotationProcessorPaths>
        </configuration>
</execution>
```

或者，你也可以在 `<properties>` 部分中使用 `kapt.include.compile.classpath` 执行相同的操作：

```xml
<properties>
    <kapt.include.compile.classpath>false</kapt.include.compile.classpath>
</properties>
```

将该选项设置为 `false` 后，未包含在 kapt 配置的 `<annotationProcessorPaths>` 部分中的注解处理器将被排除在 kapt 处理之外。

如果未设置 `includeCompileClasspath`，且 kapt 在编译类路径上检测到未在 `<annotationProcessorPaths>` 部分中显式定义的注解处理器，你将看到以下弃用警告：

```text
[WARNING] Annotation processors discovery from compile classpath is deprecated. Set 'kapt.include.compile.classpath=false' to disable discovery.
```

有关 kapt 配置的更多信息，请参阅我们的[文档](kapt.md)。

### Power-assert：新运行时库 {id="power-assert-new-runtime-library"}

Kotlin 2.4.0 通过新的运行时库使支持 Power-assert 的函数更易于发现且更容易配置。

以前，采用 Power-assert 需要复杂的构建配置和函数形参约定。从该版本开始，支持 Power-assert 的函数可以使用新的运行时库直接与编译器插件的转换进行集成。

这为插件用户和库作者带来了重大改进：

* 新的 `CallExplanation` 数据结构提供了有关调用处的详细信息。这为断言失败提供了更具动态性的图表渲染，并更好地与外部工具集成。
* 新的 `@PowerAssert` 注解使断言函数立即可被编译器插件发现。这样，你现在就可以在自己的库中添加对 Power-assert 的开箱即用支持。

> 使用我们的[示例集合](https://github.com/bnorm/power-assert-examples#power-assert-examples)作为试验新功能的测试场。
>
{style="tip"}

有关更多信息，请参阅我们的[文档](power-assert.md#use-the-power-assert-plugin)。

## Compose 编译器 {id="compose-compiler"}

在 Kotlin 2.4.0 中，Compose 编译器提供了更加一致的增量编译，并推进了几个功能特性的弃用周期。

### 内部声明的一致增量编译 {id="consistent-incremental-compilation-for-internal-declarations"}
<secondary-label ref="compose-compiler"/>

从 Kotlin 2.4.0 开始，Compose 编译器提供了更加一致的增量编译。跨不同文件的内部类型的稳定性现在在运行时进行推断。这使得即使类用法未被重新编译，Compose 也能够更新推断的稳定性值。

作为附带影响，只要 `@Composable` 函数使用来自不同文件的 `internal` 类作为形参，构件的大小就可能会增加。这是由于编译器需要为稳定和不稳定两种情况编码执行路径，因为稳定性必须在运行时确定。这种运行时稳定性的开销会被执行全应用优化的代码压缩工具（例如 R8）消除，因为它们能够推断出不必要的执行路径并将其剔除。

此更新不会改变最终的稳定性值，因此 `@Composable` 函数的行为保持不变。

### 功能标志弃用 {id="feature-flag-deprecations"}
<secondary-label ref="compose-compiler"/>

Kotlin 2.4.0 推进了已毕业为稳定版且现已默认启用的实验性功能标志的弃用周期：

* `StrongSkipping`、`IntrinsicRemember` 及关联的 DSL 属性提升至 `DeprecationLevel.ERROR`。它们将在 Kotlin 2.5.0 中被移除。
* `OptimizeNonSkippingGroups` 和 `PausableComposition` 现已被弃用。它们计划在 Kotlin 2.6.0 中被移除。

## 破坏性变更和弃用 {id="breaking-changes-and-deprecations"}

本节重点介绍重要的破坏性变更和弃用。有关完整的概述，请参阅我们的[兼容性指南](compatibility-guide-24.md)。

* 从 Kotlin 2.4.0 开始，编译器不再支持 `-language-version=1.9`。因此，K1 编译器不再受支持。
* Kotlin 2.4.0 简化了 Kotlin Gradle 插件中用于二进制兼容性验证的 DSL，并弃用了部分内容。有关最新的 DSL，请参阅 [Kotlin Gradle 插件中的二进制兼容性验证](gradle-binary-compatibility-validation.md)。
* [通过 `KotlinScriptMojo` Maven 插件执行 Kotlin 脚本的支持已被移除](compatibility-guide-22.md#deprecations-to-kotlin-scripting)。

## 文档更新 {id="documentation-updates"}
我们在 Kotlin 生态系统中进行了以下文档更改：

* [Compose Multiplatform 应用中的 Liquid Glass](https://kotlinlang.org/docs/multiplatform/ios-liquid-glass.html) – 将 iOS 应用从完全由 Compose 驱动的导航迁移到具有 iOS 26 Liquid Glass 样式的原生 SwiftUI 导航。
* [向 KMP 模块添加 Swift 软件包作为依赖项](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html) – 了解如何在 KMP 项目中设置 SwiftPM 依赖项。
* 手动[将 Kotlin Multiplatform 项目从 CocoaPods 依赖迁移到 SwiftPM 依赖](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration.html)或[借助 Junie 迁移](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration-ai.html) – 了解如何使用 Junie 和 Kotlin AI 技能让迁移更加轻松。
* [为 KMP 应用配置 TeamCity](https://kotlinlang.org/docs/multiplatform/configure-teamcity-for-kmp.html) – 使用 TeamCity 构建、测试和部署 KMP 应用程序。
* [Navigation 3 推荐的序列化方式](https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html#recommended-serialization-approaches) – 找到在 CMP 应用程序中配合 Navigation 3 使用序列化的最佳做法。
* [多平台 ViewModel](https://kotlinlang.org/docs/multiplatform/compose-viewmodel.html) – 了解如何在多平台项目中设置和使用 ViewModel。
* [使用 Kotlin 进行后端开发](server-overview.md) – 探索可用于后端开发的不同框架。
* [使用 Spring Boot 和 Claude 创建任务管理器应用](spring-boot-claude.md) – 了解 Claude 如何帮助你从头开始使用 Spring Boot 创建应用。
* [配置 Maven 项目](maven-configure-project.md) – 在现有的 Java Maven 项目中或新的 Kotlin Maven 项目中设置 Kotlin 编译。
* [使用 Maven 测试 Kotlin 项目](jvm-test-maven.md) – 了解如何使用 JUnit 创建测试，并使用 Maven 插件运行单元测试和集成测试。
* [在 Kotlin 项目中使用注解处理器](jvm-annotation-processors.md) – 在后端项目中选用 kapt 或 KSP 来处理注解。
* [Kotlin AI 技能](kotlin-ai-skills.md) – 使用 Agent 技能来协助你执行特定于 Kotlin 的任务。
* [Kotlin 语言服务器](kotlin-lsp.md) – 阅读有关 JetBrains 针对 Kotlin 的语言服务器协议 (LSP) 官方实现。
* [数字](numbers.md) – 探索 Kotlin 的数字类型及其使用方法。
* [KSP 快速入门指南](ksp-quickstart.md) – 了解如何向项目添加基于 KSP 的处理器或创建自定义处理器。
* [从 kapt 迁移到 KSP](ksp-kapt-migration.md) – 迁移注解处理器以充分利用 Kotlin 的功能。
* [Lincheck 概览](lincheck-guide.md) – 了解 Lincheck 在底层如何工作以测试 JVM 上的并发代码。
* [Lincheck 快速入门指南](lincheck-getting-started.md) – 使用 Lincheck 创建项目并运行测试。
* [使用 Lincheck 测试任意代码](lincheck-testing-arbitrary-code.md) – 了解如何使用 Lincheck 测试并发代码。
* [如何使用 Lincheck 测试数据结构](lincheck-how-to-test-data-structures.md) – 深入了解 Lincheck 的数据结构测试过程。
* [Lincheck 测试策略](lincheck-testing-strategies.md) – 了解 Lincheck 的测试策略：模型检查和压力测试。
* [使用 Lincheck 配置测试策略](lincheck-testing-strategies-options.md) – 探索 Lincheck 测试策略的不同选项。
* [使用 Dokku 部署 Ktor 应用程序](https://ktor.io/docs/dokku.html) – 了解使用 Dokku 的部署工作流。