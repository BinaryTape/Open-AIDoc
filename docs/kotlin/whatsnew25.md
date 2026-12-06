[//]: # (title: Kotlin 2.5.0 最新变化)

<show-structure depth="1"/>

<web-summary>阅读 Kotlin 2.5.0 发行说明，涵盖新语言功能、标准库更新、JVM、Native、Wasm、JS、Gradle、BTA 以及 Kotlin 编译器的相关改进。</web-summary>

_[发布日期：2026 年 12 月 2 日](releases.md#release-history)_

Kotlin 2.5.0 正式发布，并且 [Kotlin/Wasm 现已达到稳定版 (Stable)](#kotlin-wasm-is-stable)！以下为主要亮点：

* **语言**：[`only-syntax` 模式下基于名称的析构达到稳定版、未使用的返回值检查器，以及改进的编译时常量](#stable-language-features)。
* **标准库**：[用于简化 `if` 表达式常见模式的全新实验性函数](#new-functions-for-simplifying-common-patterns-with-if-expressions)，以及[对 Unicode 代码点的实验性支持](#support-for-unicode-code-points)。
* **Kotlin/JVM**：[支持 Java 28](#kotlin-jvm)。
* **Kotlin/Native**：[Swift 导出进入 Beta 阶段并提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**：
  [多平台库的全新发布格式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**：[支持 `es2020` 目标平台](#kotlin-js)。
* **Kotlin 编译器**：[`klib` 编译期间内联函数的行为更加一致](#consistent-cross-module-function-inlining-during-klib-compilation)。

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin 2.5.0 {id="update-to-kotlin-2-5-0"}

最新版本的 Kotlin 已包含在最新版本的
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 与 [Android Studio](https://developer.android.com/studio) 中。

若要更新至新的 Kotlin 版本，请确保你的 IDE 已更新至最新版本，并在构建脚本中[将 Kotlin 版本修改](releases.md#update-to-a-new-kotlin-version)为 2.5.0。

## 新功能 {id=new-stable-features}
<primary-label ref="stable"/>

在先前的 Kotlin 版本中，多项新功能作为“实验性 (Experimental)”引入。以下功能现已在 Kotlin 2.5.0 中晋升为[稳定版 (Stable)](components-stability.md#stability-levels-explained)，你无需再进行选择加入 (opt-in) 即可使用：

* [Kotlin/Wasm 达到稳定版](#kotlin-wasm-is-stable)
* [改进的编译时常量](properties.md#compile-time-constants)。
* [`@IntroducedAt` 注解](java-to-kotlin-interop.md#overloads-generation)，用于针对可选形参生成基于版本的重载。
* [未使用的返回值检查器](unused-return-value-checker.md)，现已在 `check` 模式下默认启用。
* `only-syntax` 模式下的[基于名称的析构](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，该模式现已成为默认设置。
* [全新数学常量 TAU](#new-mathematical-constant-tau)
* [全新的 `KCallable.container` 属性](#retrieving-the-container-of-a-callable-member)
* [全新的 `ES2020` 目标平台](#new-es2020-target)
* [用于声明 npm 依赖项的全新 DSL](#new-dsl-for-declaring-npm-dependencies)
* [适用于 Gradle 的全新 Kotlin 设置插件](#new-kotlin-settings-plugin)

## 新功能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本版本提供了以下预稳定版功能。这包括处于 [Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained) 以及[实验性 (Experimental)](components-stability.md#stability-levels-explained) 状态的功能：

* [Swift 导出进入 Beta 阶段并提供全新 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM 导入现已进入 Beta 阶段](#swiftpm-import-is-now-in-beta)
* [通过 Swift 导出生成 SwiftPM 软件包](#generating-swiftpm-packages-with-swift-export)
* [伴生扩展与伴生块](#companion-extensions-and-blocks)
* [完整值类](#full-value-classes)
* [改进对结构类相等性比较的检查](#improved-checks-for-equality-comparisons-on-structural-classes)
* [用于简化 `if` 表达式常见模式的新函数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [支持 Unicode 代码点](#support-for-unicode-code-points)
* [支持不依赖 webpack 的浏览器应用程序](#support-for-browser-applications-without-webpack)
* [用于 Kotlin/Wasm 浏览器测试的全新 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform 的全新编译方案](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform 库的全新发布格式](#new-publication-format-for-kotlin-multiplatform-libraries)
* [全新的 Node.js 工具链配置](#new-node-js-toolchain-provisioning)
* [用于未使用的返回值检查器的全新 DSL 属性](#new-dsl-properties-for-the-unused-return-value-checker)

## 语言 {id="language"}

Kotlin 2.5.0 稳定了在早期版本中引入的多项语言功能。它还引入了实验性的伴生扩展与伴生块，以及完整值类。

### 稳定的语言功能 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0–2.4.0 将多项语言功能作为[实验性](components-stability.md#stability-levels-explained)功能引入。我们很高兴地宣布，以下功能在本版本中已转为[稳定版](components-stability.md#stability-levels-explained)：

* [改进的编译时常量](properties.md#compile-time-constants)。
* [`@IntroducedAt` 注解](java-to-kotlin-interop.md#overloads-generation)，用于针对可选形参生成基于版本的重载。
* [未使用的返回值检查器](unused-return-value-checker.md)，现已在 `check` 模式下默认启用。
* `only-syntax` 模式下的[基于名称的析构](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，该模式现已成为默认设置。

  在此模式下，当前的析构语法 `val (x, y)` 保持其基于位置的行为，而新语法 `(val x, val y)` 则执行基于名称的析构。你可以在此视频中查看该功能的概述：

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### 伴生扩展与伴生块 {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 引入了伴生扩展 (companion extensions) 与伴生块 (companion blocks)。

此前，若要声明可通过类型名称直接访问的扩展、函数和属性，该类型必须定义一个伴生对象 (companion object)。伴生扩展与伴生块移除了这一限制，允许你：

* 通过在顶层扩展声明前添加 `companion` 修饰符来声明伴生扩展，即使被扩展的类型并未声明伴生对象也是如此。
* 在类或接口内部的 `companion {}` 块中声明函数和属性，而无需创建对象实例。在支持静态成员的平台上，编译器会将这些声明生成为静态成员。因此，在 JVM 上你无需为它们添加 `@JvmStatic` 注解。

以下示例演示了如何将 `UnitX` 声明为伴生扩展，以及在伴生块中声明 `Zero`：

```kotlin
// 将 UnitX 声明为伴生扩展
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // 在伴生块中声明 Zero
        val Zero: Vector get() = Vector(0.0, 0.0)
    }
}

fun main() {
    println(Vector.UnitX)
    // Vector(x=1.0, y=0.0)

    println(Vector.Zero)
    // Vector(x=0.0, y=0.0)
}
```

有关设计的更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)。你也可以在我们的[博客文章](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)中阅读关于此功能的介绍。

伴生扩展与伴生块处于[实验性](components-stability.md#stability-levels-explained)阶段。若要选择加入，请在构建文件中添加以下编译器选项：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        // 启用伴生块与伴生扩展
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")

        // 仅启用伴生块
        // freeCompilerArgs.add("-Xcompanion-blocks")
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
                    <!-- 启用伴生块与伴生扩展 -->
                    <arg>-Xcompanion-blocks-and-extensions</arg>

                    <!-- 仅启用伴生块 -->
                    <!-- <arg>-Xcompanion-blocks</arg> -->
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) 中向我们提供反馈。

### 完整值类 {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 要详细了解完整值类及其与 JVM 上的 [Project Valhalla](https://openjdk.org/projects/valhalla) 的关联，请参阅我们的[博客文章](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/)。
>
{style="note"}

在 Kotlin 2.5.0 之前，[内联值类](inline-classes.md)仅允许针对单个值创建自定义包装器类型。如果某个类型需要多个属性，则必须使用常规类或数据类 (data class)。然而，对于这些类，包含相同数据的两个实例仍然可以通过它们的引用进行区分，即使这种区分对于该类型毫无意义。这可能会限制运行时优化，并导致代码不必要地依赖于对象引用的同一性是否保持。

Kotlin 2.5.0 引入了对完整值类 (full value classes) 的实验性支持。这允许你定义这样一种类型：其属性共同构成了该值，而单个实例的同一性并不重要。例如，你可以声明一个完整值类 `Complex` 来表示包含实部和虚部属性的复数：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

与数据类类似，编译器会自动为完整值类生成 `equals()`、`hashCode()` 以及 `toString()` 函数。但是：

* 不会生成 `componentN()` 函数。取而代之的是，你可以使用[基于名称的析构](destructuring-declarations.md#name-based-destructuring)，该功能无需选择加入。
* 不会生成 `copy()` 函数。在未来的版本中，你将能够使用 `copy vars` 代替。更多信息请参阅 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)。

有关完整值类与数据类之间差异的更多信息，请参阅 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes)。

#### 抽象值类 {id="abstract-value-classes"}

完整值类也可以是抽象的。与[接口](interfaces.md)不同，它们可以定义在每个子类实例构造期间执行的初始化逻辑。

例如，`OrderedInterval` 值类接受 `start` 和 `end` 作为构造函数形参。`IntInterval` 值类将其值存储在其 `start` 和 `end` 属性中。

```kotlin
sealed value class OrderedInterval<T : Comparable<T>> protected constructor(
    start: T,
    end: T,
) {
    init {
        require(start <= end)
    }
}

value class IntInterval(
    val start: Int,
    val end: Int
) : OrderedInterval<Int>(start, end)
```

更多信息请参阅 KEEP 的[继承](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance)章节。

#### 值对象 {id="value-objects"}

你可以声明不包含任何属性的完整值类。这些被称为*值对象 (value objects)*，适用于表示仅具有一个可能值且没有同一性的类型，例如状态或令牌。例如：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

更多信息请参阅 KEEP 的[值对象](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects)章节。

#### 如何启用 {id=how-to-enable-full-value-classes}

此功能处于[实验性](components-stability.md#stability-levels-explained)阶段。若要选择加入，请在构建文件中添加以下编译器选项：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xfull-value-classes")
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
                    <arg>-Xfull-value-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

### 改进对结构类相等性比较的检查 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 对涉及数据类、数据对象、最终值类 (final value classes) 和枚举类（统称为*结构类 (structural classes)*）的相等性比较引入了额外的分析。

编译器对这些类应用严格的相等性检查，根据操作数的已知类型，报告始终返回 `false`（对于 `==`）或 `true`（对于 `!=`）的比较。这些检查有助于捕获将向量与点进行比较这类的错误，即使这两个类具有相同的属性：

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 诊断信息：此比较结果始终为 false。
        // Vector 正在与 Point 进行比较。
    }
    // ...
}
```

若要启用此功能，请在构建文件中添加以下编译器选项：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xstrict-equality-for-structural-classes")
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
                    <arg>-Xstrict-equality-for-structural-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

更多信息请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)。

## 标准库 {id="standard-library"}

在此版本中，Kotlin 标准库添加了用于简化 `if` 表达式的实验性函数，并提供了对 Unicode 代码点的实验性支持。

### 全新数学常量 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.math` 软件包中引入了 `TAU` 常量。

`TAU` 是一个 `Double` 类型的编译时常量，表示圆的周长与半径之比。它等于 `2 * PI`，约等于 6.28319。由于一个完整的圆是 `TAU` 弧度，你可以用它来表示圆的任意分数部分。例如，四分之一圈就是 `TAU / 4` 弧度。

`TAU` 可以使某些数学表达式更具可读性，并且你无需再自行声明 `2 * PI` 常量。

### 用于简化 `if` 表达式常见模式的新函数 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 引入了新的标准库函数，允许你在返回 `Boolean` 值之前对其进行检查，或根据该值生成可为 null 的结果。

此前，这些模式需要带有 `else` 分支的显式 `if` 表达式。现在你可以使用以下函数来简化它们：

* `onTrue()`：当 `Boolean` 为 `true` 时运行指定代码块，并返回原始 `Boolean` 值。
* `onFalse()`：当 `Boolean` 为 `false` 时运行指定代码块，并返回原始 `Boolean` 值。
* `ifOrNull()`：当 `Boolean` 为 `true` 时运行指定代码块并返回其结果；如果值为 `false` 则返回 `null` 且不执行该代码块。

这些函数处于[实验性](components-stability.md#stability-levels-explained)阶段，需要使用 `@OptIn(ExperimentalStdlibApi::class)` 注解或 `-opt-in=kotlin.ExperimentalStdlibApi` 编译器选项进行选择加入。

以下示例演示了如何使用这些函数：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // 使用 onTrue() 函数在 add() 返回 true 时打印一条消息
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // 使用 onFalse() 函数在 remove() 返回 false 时打印一条消息
    val removed = tags.remove("native").onFalse {
        println("Tag not found")
    }
    println(removed)
    // Tag not found
    // false

    // 使用 ifOrNull() 函数在 "wasm" 处于 tags 中时返回一条消息
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0" validate="false"}

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) 中向我们提供反馈。

### 支持 Unicode 代码点 {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.text.unicode` 软件包中引入了 `CodePoint` 内联值类及相关 API。这允许你跨平台处理 Unicode 代码点。

在 Kotlin 中，`Char` 表示单个 UTF-16 代码单元。然而，某些 Unicode 代码点需要两个 `Char` 值，即所谓的代理对 (surrogate pair)。当程序将字符串作为 `Char` 值序列进行遍历时，它会将代理对的每一半作为单独的元素进行处理。

`CodePoint` 值类表示一个 Unicode 代码点，并使用 `Int` 作为其底层类型来存储其整数值。它提供了访问多种属性的途径，例如表示该代码点所需的 UTF-16 代码单元数量、其 Unicode 类别，以及它是否为字母、数字或空格。

新的 API 允许你对代码点进行计数和遍历、转换其大小写，并在文本中对其进行追加、插入、替换或删除。你还可以比较代码点、执行算术运算、创建区间，以及双向遍历文本。文本 API 在表示位置时继续使用 UTF-16 代码单元偏移量。

这些 API 处于[实验性](components-stability.md#stability-levels-explained)阶段，需要使用 `@OptIn(ExperimentalUnicodeApi::class)` 注解或 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 编译器选项进行选择加入。

更多信息请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 增加了对 Java 28 字节码的支持，并引入了用于检索可调用成员声明容器的全新 `container` 属性。

### 检索可调用成员的容器 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

此前，没有用于获取声明属性或函数引用的类的公共 API。对于常规成员，唯一的办法是将其转换为内部类，例如 `((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin`。对于在 `companion` 块中声明的成员，获取其容器是不可能的。

Kotlin 2.5.0 向 [`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) 接口添加了 `container` 属性，允许你直接检索任意 `KProperty` 或 `KFunction` 的声明容器：

```kotlin
import kotlin.reflect.*

class Person(val name: String)

fun main() {
    val person = Person("John")
    inspect(person::name) // "Person's name is John"
}

fun inspect(p: KProperty0<*>) {
    val container = (p.container as? KClass<*>)?.simpleName?.let { "$it's " }
    println("${container ?: ""}${p.name} is ${p.get()}")
}
```

对于类、接口或对象的成员，该属性返回相应的 `KClass`。对于顶层声明，它返回文件类；对于局部函数和局部委托属性，它返回 `null`。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

在 Kotlin 2.5.0 中，SwiftPM 导入现已进入 Beta 阶段。该版本还为 Kotlin Multiplatform 引入了实验性编译方案，并提供了一种全新的发布格式，显著减小了已发布多平台库的大小。

### SwiftPM 导入现已进入 Beta 阶段 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[向 Kotlin Multiplatform 项目添加 SwiftPM 依赖项](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)的机制现已进入 Beta 阶段。它允许集成通用的 iOS 原生 SDK（例如 Firebase 或 Google Maps），并发布依赖于 Swift 软件包的 KMP 库。

接下来是稳定化以及处理用户反馈，因此请将发现的问题报告给 [YouTrack](https://kotl.in/issue)，或在[专用 Slack 频道](https://kotlinlang.slack.com/archives/C09TW68099C)中寻求帮助。

### Kotlin Multiplatform 的全新实验性编译方案 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 为 Kotlin Multiplatform (KMP) 引入了实验性编译方案，使编译器能够以与 IDE 更一致的方式处理公共源集 (common source sets)。此更改可防止公共代码意外解析到平台特定声明，提高重载决策和类型推断的一致性，并使我们能够为公共源集实现增量编译。在我们的[博客文章](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)中详细了解 KMP 分离编译及试用方法。

### Kotlin Multiplatform 库的全新发布格式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 为 Kotlin Multiplatform 库引入了全新的发布格式，显著减小了已发布库的大小。新格式将平台工件（JVM 和 Android 除外）发布为单个 `.kar` 归档文件，该文件是额外采用 XZ 压缩的 ZIP 归档。

此更改解决了 Maven Central 最近引入的[发布大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)。使用新格式后，添加新目标平台不再会产生大量新文件，因此发布体积不会显著增加。在某些情况下，总发布大小甚至比以前的单一目标发布还要小。例如，对于 [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 库，整个多模块项目的已发布工件集从 7,539 个文件、91 MB 减少到了 1,036 个文件、23 MB。

若要为特定模块启用新格式，请在模块的构建脚本中进行配置：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

或者，若要在项目中的所有模块中启用它，请在 `gradle.properties` 文件中添加以下属性：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

虽然使用新格式发布仍处于[实验性](components-stability.md#stability-levels-explained)阶段，但所有项目现已支持使用此类工件。此项变更仅与库作者相关，不会影响应用程序开发者。

欢迎在 [YouTrack](https://kotl.in/issue) 中分享你的反馈并报告任何问题。

### 针对 JVM 目标平台的公共代码增量编译 {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 针对同一模块内面向 JVM 目标平台的公共代码引入了实验性增量编译。

此前，当你在带有 JVM 或 Android 目标平台的多平台模块中修改公共代码时，Gradle 会非增量地重新编译整个模块。这是必要的，因为在增量编译期间，`commonMain` 可能会错误地看到来自平台源集（如 `jvmMain`）的声明，从而导致增量构建可能产生与全新构建不同的结果。

现在，编译器会跟踪每个声明来自哪个源集。当你修改公共代码时，仅重新编译受影响的文件，且公共代码仍然无法看到平台特定的声明。因此，增量构建在保持快速的同时，行为表现与全新构建一致。

若要试用此功能，请在 `gradle.properties` 文件中添加以下属性：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

对于 JVM 和 Android 目标平台，此功能可在修改公共代码的模块中对受影响的文件进行增量重新编译。如果该更改还会影响依赖模块，[全新的实验性编译方案](#new-experimental-compilation-scheme-for-kotlin-multiplatform)可确保增量重新编译的正确性。

欢迎在 [YouTrack](https://kotl.in/issue) 中向我们提供反馈。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 增加了对 Xcode 27 的支持，并通过全新的 Gradle DSL 和 SwiftPM 软件包生成将 Swift 导出提升至 Beta 阶段。

### 支持 Xcode 27 以及原生目标平台支持变更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

从 Kotlin 2.5.0 开始，Kotlin/Native 编译器支持 Xcode 27.0 —— Xcode 最新的稳定主要版本。

你现在可以更新 Xcode 并访问最新的 API，继续针对 Apple 操作系统进行 Kotlin 项目开发。

因此，Kotlin/Native 目标平台 `watchosArm32` 的弃用级别已提升为错误，因为 Apple 在最新的 Xcode 版本中不再支持 32 位的 watchOS 目标平台。

本版本还继续推进基于旧 Intel 芯片的 Apple 目标平台（`macosX64`、`tvosX64` 和 `watchosX64`）的弃用周期。现在，编译器在处理这些目标平台时会报错。

更多信息请参阅 [Kotlin/Native 目标平台支持](native-target-support.md)。

### Swift 导出进入 Beta 阶段并提供全新 Gradle DSL {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，Swift 导出晋升至 [Beta](components-stability.md#stability-levels-explained) 阶段，并获得了更加符合人体工程学的 Gradle DSL。全新的 DSL 减少了重复并提高了配置复用率，使你能够更轻松地将 Kotlin 代码公开给 Swift。

主要变更如下：

| 功能 | 之前 | 之后 |
|---|---|---|
| 入口点 | `swiftExport {}` | `export { swift {} }` |
| 折叠规则属性 | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 导出已声明的依赖项 | `export(project(":subproject")) {}` | 自动导出；无需显式声明 `export()` |
| 替代依赖项配置 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 编译器参数 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 已移除 |

以下是使用全新 Swift 导出 DSL 的完整构建配置：

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 当 ":subproject" 作为 ":shared" 的依赖项导出时，
    // 将使用此配置
    export {
        swift {
            // 设置根模块名称
            moduleName = "Subproject"

            // 设置折叠规则
            // 从生成的 Swift 代码中移除软件包前缀
            rootPackage = "com.subproject.library"
        }
    }
}

// shared/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        swift {
            // 设置根模块名称
            moduleName = "Shared"

            // 设置折叠规则
            // 从生成的 Swift 代码中移除软件包前缀
            rootPackage = "com.example.sandbox"

            // 为该模块启用 Xcode 集成
            xcodeIntegration {
                // 配置外部模块导出
                configure(libs.utils) {
                    // 可选：替代导出的模块名称
                    moduleName = "Utils"
                    // 可选：替代导出的依赖项的折叠规则
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // 这些依赖项会自动
                // 包含在 Swift 导出中
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="完整 DSL 示例"}

此外，Swift 导出配置现已支持发布：如果库作者提供了选项替代，Gradle 会在 Swift 导出期间自动使用并应用它们。

如果遇到任何问题，请在 [YouTrack](https://kotl.in/issue) 中报告，或[申请邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 频道。

### 通过 Swift 导出生成 SwiftPM 软件包 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，你可以配置 Swift 导出以生成自包含的 Swift 软件包，原生 Apple 应用（iOS、macOS 等）可以直接使用该软件包，以此作为直接集成的替代方案。请注意，你目前还不能在**导入** Swift 软件包的项目中使用此机制。计划在 Kotlin 2.5.20 中支持导入 Swift 软件包的项目。更多信息请参阅 [KT-90005](https://youtrack.jetbrains.com/issue/KT-90005)。

若要启用 Swift 软件包生成，请在构建脚本中使用 `export.swift.swiftPackageIntegration` DSL。有关详细信息，请参阅 [Swift 导出文档](native-swift-export.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

从 Kotlin 2.5.0 开始，Kotlin/Wasm 达到稳定版。该版本还减小了挂起 lambda 的二进制大小，支持面向浏览器应用程序的无 webpack 模式，并将全新的浏览器测试 DSL 扩展至 `wasmJs` 目标平台。

### Kotlin/Wasm 达到稳定版 {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

从 Kotlin 2.5.0 开始，Kotlin/Wasm 达到[稳定版](components-stability.md#stability-levels-explained)，已可用于生产环境。

与 Beta 版相比，稳定版 Kotlin/Wasm 减小了生成二进制文件的大小，使 Kotlin/Wasm 应用程序加载更快。它还将 Kotlin/Wasm 的语义与其他 Kotlin 目标平台对齐，使同一份代码在任何运行环境下都表现一致。

稳定版 Kotlin/Wasm API 遵循 [Kotlin 兼容性规则](kotlin-evolution-principles.md#incompatible-changes)。如果需要进行重大变更，我们将提供平滑的迁移路径，为你留出更新代码的时间。该稳定版范围不包括[与 JavaScript 的互操作性](wasm-js-interop.md)、[WebAssembly 组件模型支持](wasm-overview.md#webassembly-component-model)，或者用于通用 WebAssembly 互操作性的 [`@WasmImport` 和 `@WasmExport` 注解](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)。这些功能仍在持续演进中，未来的版本中可能会有所变动。

若要开始使用，可以使用 Compose Multiplatform 构建 [Web 应用程序](wasm-get-started.md)，或者[通过 WASI 运行 Kotlin/Wasm 应用程序](wasm-wasi.md)。欢迎在 [#webassembly Slack 频道](https://kotlinlang.slack.com/archives/CDFP59223)中分享你的反馈，或在 [YouTrack](https://kotl.in/issue) 中报告问题。

### 缩减挂起 lambda 的二进制大小 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 将 [lambda 的类共享机制](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces)扩展到了挂起 lambda。编译器不再为每个挂起 lambda 生成单独的类，而是对形状相同的 lambda 复用共享类。这种方法使得部署的 Kotlin/Wasm 应用程序的二进制大小平均减少了 3%–4%。

由于此项变更引入了更多的动态调用，可能会对运行时性能产生影响。如果遇到任何问题，请在我们的[问题跟踪器](https://youtrack.jetbrains.com/issue/KT-87125)中进行反馈。

### 支持不依赖 webpack 的浏览器应用程序 {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

此前，Kotlin/Wasm 的 `browser {}` 环境使用 webpack 将应用程序打包以供分发，并通过开发服务器运行。Webpack 主要用于打包 npm 依赖项，但 Kotlin/Wasm 应用程序通常只有极少数依赖项。你可能也更倾向于使用其他打包器或你自己的配置。

Kotlin 2.5.0 引入了一种基于 ES 模块和[导入映射 (import maps)](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) 的替代模式。分发任务会将编译后的文件和 npm 依赖项复制到一个专用目录中并生成导入映射。你可以原样部署该结果，也可以使用任何打包器对其进行进一步处理。若要启用此模式，请在构建文件中添加以下内容：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
import org.jetbrains.kotlin.gradle.dsl.KotlinBrowserBundler

kotlin {
    @OptIn(ExperimentalWasmDsl::class)
    wasmJs {
        browser(bundler = KotlinBrowserBundler.NONE)
    }
}
```

基于 webpack 的配置仍然是默认设置，现有的构建不受影响。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) 中向我们提供反馈。

### 用于浏览器测试的全新 DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 引入了[用于 Kotlin/JS 浏览器测试的实验性 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)，用以替代已弃用的 Karma 测试运行程序。Kotlin 2.5.0 将相同的 DSL 推广到了 `wasmJs` 目标平台。

此前，你只能使用 Karma 在浏览器中运行 Kotlin/Wasm 测试。借助全新的 DSL，Kotlin Gradle 插件使用 [Playwright](https://playwright.dev/) 作为浏览器驱动器和分发管理器，支持 Chromium、Firefox 和 WebKit (Safari) 浏览器引擎。你无需手动安装浏览器。

若要试用用于浏览器测试的全新 DSL，请在 `wasmJs {}` 和 `js {}` 目标平台的 `browser {}` 块内添加 `test {}` 块，并使用 `@OptIn(ExperimentalJsTestDsl::class)` 注解进行选择加入：

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 为所有浏览器运行程序配置超时时间
                timeout = 30.seconds

                // 仅在 CI 中以无头模式运行浏览器
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                // 启用浏览器运行程序
                chromium()
                firefox()
                webkit()
            }
        }
    }
}
```

你不能在同一目标平台中同时使用新的 `test {}` 块和 `testTask { useKarma { } }` 块。若要进行迁移，请移除 Karma 配置并改为启用匹配的浏览器运行程序。更多信息请参阅[在浏览器中运行 Kotlin/Wasm 代码的测试](wasm-run-tests.md)。

全新的浏览器测试 DSL 正处于积极开发中。欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) 中向我们提供反馈。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 添加了 `es2020` 编译目标平台、用于 npm 依赖项的全新 DSL、Node.js 工具链改进，以及全新的 TypeScript 生成架构。

### 全新 ES2020 目标平台 {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 在 Kotlin/JS 编译器和 Gradle 插件中添加了 `es2020` 目标平台。此前仅支持 `es5` 和 `es2015` 目标平台，并且在针对 ES2015 时，必须单独启用对较新 JavaScript 功能（例如 `BigInt`）的支持。通过将目标平台设置为 ES2020，你无需额外配置即可使用截至 ECMAScript 2020 为止所有受支持的 JavaScript 功能（包括 `BigInt`）。

若要启用新目标平台，请在 `compilerOptions {}` 块中将 `target` 设置为 `es2020`：

```kotlin
kotlin {
    js {
        compilerOptions {
            target.set("es2020")
        }
    }
}
```

### 用于声明 npm 依赖项的全新 DSL {id="new-dsl-for-declaring-npm-dependencies"}
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了专门用于直接声明 npm 依赖项的 DSL，并支持延迟指定版本和本地软件包。

除了提升用户体验外，全新的 DSL 还避免了插件继续依赖已弃用的内部 Gradle API，改进了配置回避 (configuration avoidance)，并为 Kotlin/JS 和 Kotlin/Wasm 项目支持 [Gradle 隔离项目 (isolated projects)](https://docs.gradle.org/current/userguide/isolated_projects.html) 奠定了基础。

此前，你将通过 `npm()` 函数创建的依赖项与 Maven 依赖项一起传递给 Gradle 配置，例如 `implementation(npm("cowsay", "^1.0.0"))`。Gradle 配置原本设计用于发布到 Maven 仓库的依赖项，因此 Gradle 本身并不懂得如何处理 npm 软件包。以前为了支持它们需要使用内部 Gradle API，而且配置类型没有任何实际效果：`implementation`、`api`、`compileOnly` 和 `runtimeOnly` 的行为完全相同。借助全新的 DSL，npm 依赖项的解析不再依赖于 Gradle 配置。

全新的 DSL 允许你在源集的 `dependencies {}` 块中直接声明 npm 依赖项。你调用的函数决定了该依赖项最终会出现在生成的 `package.json` 文件的哪个字段中：

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                // 写入 package.json 中的 dependencies
                npm("lodash", "^4.17.21")
                // 写入 package.json 中的 devDependencies
                npmDev("webpack-bundle-analyzer", "^4.10.2")
            }
        }
    }
}
```

现在，向 Gradle 配置中添加 npm 依赖项会触发弃用警告，并且 IDE 会提供快速修复，为你自动移除外部的配置包装器。为了保持一致性，用于其他 `package.json` 字段的函数也已重命名：

| 已弃用的函数 | 新函数 | 说明 |
|---|---|---|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | 不支持基于文件的依赖项。 |

新函数还接受 `Provider<String>` 类型的版本，以及针对本地软件包的 `File` 和 `Provider<Directory>` 位置，以便插件作者和构建脚本进行延迟解析：

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                npm("my-design-system", file("local-packages/my-design-system"))
                npmDev("webpack-bundle-analyzer", providers.gradleProperty("bundleAnalyzerVersion"))
            }
        }
    }
}
```

单次编译现在会收集其使用的所有源集（例如 `commonMain`、`webMain` 和 `jsMain`）中的 npm 声明。由于 `package.json` 的某个字段中每个软件包只能列出一次，因此插件会按如下规则合并重复声明：

* 相同的声明会被去重。
* 同一软件包的不同版本范围会被合并为一个 npm 交集范围，例如 `"^1.0.0 >=1.1.0"`。
* 类似 `file:`、`git:` 或 tarball URL 等位置说明符无法合并，因此插件会在单条诊断信息中列出每个冲突及其所属的源集。

更多信息请参阅 [npm 依赖项](js-project-setup.md#npm-dependencies)。

### 全新默认 Node.js 版本 {id="new-default-node-js-version"}
<secondary-label ref="js"/>

对于 Kotlin/JS 项目，Kotlin Gradle 插件会自动在主机上下载并安装 Node.js 环境。此前，它默认使用 Node.js 24.16.0。该版本捆绑了受[证书安全事件](https://emudhra.com/en/post/certificate-security-incident)影响的 eMudhra 根证书，导致构建最终会信任受损的证书。

从 Kotlin 2.5.0 开始，插件默认使用 Node.js 24.22.1，该版本不再包含受影响的证书。无需额外更改：更新到 Kotlin 2.5.0 后，你的项目将自动采用新的默认版本。

如果需要其他 Node.js 版本，你仍然可以为子项目或整个项目[进行显式设置](js-project-setup.md#change-node-js-version)。

### 全新的 Node.js 工具链配置 {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了 Node.js 工具链，这是 Kotlin Gradle 插件下载和安装 Node.js 的一种全新方式，其模型参考了 [Gradle 的 JVM 工具链](https://docs.gradle.org/current/userguide/toolchains.html)。该工具链在整个构建共享的构建服务中运行，具备以下特点：

* 直接通过 HTTPS 从 Node.js 官方网站下载分发包，无需 Gradle 配置或 Ivy 仓库。
* 将其安装到机器级别的 `~/.kotlin/toolchains/nodejs` 目录中，因此每个版本和平台只需下载一次，即可供该机器上的所有构建复用，即使它们并行运行也是如此。
* 按需进行安装配置，仅在任务实际需要 Node.js 可执行文件时才会触发。

此前，插件通过根项目配置 Node.js：子项目在配置阶段使用它，并且分发包通过插件动态添加和移除的临时 Ivy 仓库解析为依赖项。这种设计破坏了隔离项目，并与集中式仓库声明发生冲突。

#### 启用 Node.js 工具链 {id="enable-the-node-js-toolchain"}

Node.js 工具链处于[实验性](components-stability.md#stability-levels-explained)阶段。若要试用，请在 `gradle.properties` 文件中选择加入并设置工具链模式：

```properties
# 下载并缓存 Node.js 分发包
kotlin.js.nodeJsToolchainMode=download
```

或者，也可以在 `settings.gradle.kts` 文件中使用 `org.jetbrains.kotlin.ecosystem` 设置插件在项目构建级别进行启用和配置。例如，从自定义镜像源下载 Node.js：

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}

kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

若要使用主机上已安装的 Node.js 实例（例如在离线构建中），请选择预安装服务。如果你未设置显式路径，插件将使用 `PATH` 中的 `node`：

```kotlin
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

相同的配置也可以通过 `gradle.properties` 进行：

```properties
kotlin.js.nodeJsToolchainMode=preinstalled
kotlin.js.nodeJsToolchainPreinstalledExecutable=/usr/local/bin/node
kotlin.js.nodeJsToolchainInstallationDir=/path/to/installations
kotlin.js.nodeJsToolchainDownloadBaseUrl=https://my.mirror.example.com/nodejs/dist
```

该配置仅在项目构建级别可用，因此子项目无法声明有冲突的工具链选项。如果你以前通过将 `repositoriesMode = PREFER_SETTINGS` 作为权宜之计来手动声明 Ivy 仓库，现在可以将其移除了。

现有项目仍保留先前的机制。针对 Kotlin/JS 和 Kotlin/Wasm 目标平台，`NodeJsEnvSpec` 的各项设置（例如 `version` 和 `download = false`）仍然有效。

#### 选择 Node.js 版本 {id="select-a-node-js-version"}

Kotlin 2.5.0 添加了 `kotlin.defaultNodeJsVersion` Gradle 属性，用于同时更改新工具链和原有根项目机制的默认 Node.js 版本：

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

该工具链目前会忽略 `NodeJsEnvSpec.version` 设置（原有机制仍支持该设置）。如果你需要更多控制权，可以实现自己的 `NodeJsToolchainService`。在未来的版本中，我们计划允许按操作选择 Node.js 版本，例如，一个版本用于解析 npm 依赖项，另一个版本用于运行测试。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) 中向我们提供反馈。

### 实现挂起函数接口的全新诊断 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

在 Kotlin/JS 中，类可以实现挂起函数接口：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

此类代码可以编译成功，但在 JavaScript 中并未得到完全支持。如果将实例向上转换为挂起函数接口，JavaScript 会将该值视为普通函数，调用将在运行时抛出 `TypeError`：

```kotlin
suspend fun execute(task: suspend () -> Unit) {
    // 抛出 TypeError: task is not a function
    task()
}

suspend fun main() {
    // 将 BackgroundTask 向上转换为 suspend () -> Unit
    execute(BackgroundTask())
}
```

为了使这一限制在编译期可见，Kotlin 2.5.0 引入了一项诊断检查，它会在每个实现了挂起函数接口的 Kotlin/JS 类上报告警告。

但是，直接调用该实例而不将其转换为挂起函数接口是有效的用例，并且可以按预期工作：

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正确工作
    task()         // 正确工作
}
```

由于编译器会对所有类似情况报告诊断，如果你确定自己的用例不涉及类型转换，可以抑制该警告：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

否则，请改用带有常规方法的普通类或挂起 lambda。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) 中向我们提供反馈。

### 全新的 TypeScript 生成架构 {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

在 Kotlin 2.5.0 中，我们重构了 TypeScript 的生成机制。现在它使用单独的 Analysis API，而不是直接从 JS IR 编译器生成声明。此变更使得两项新功能得以引入：

* [将 Kotlin 类型别名导出到 TypeScript](#export-kotlin-type-aliases-to-typescript)
* [将 KDoc 注释导出到 TypeScript 声明文件](#export-of-kdoc-comments-to-typescript-declaration-files)

新的 TypeScript 架构默认启用。如果遇到任何问题，可以通过在 `gradle.properties` 文件中添加以下内容将其禁用：

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

如果禁用新的 TypeScript 生成架构，KDoc 和类型别名导出功能将不可用。

#### 将 Kotlin 类型别名导出到 TypeScript {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

只要[类型别名](type-aliases.md)所指向的类型是可导出的，你现在就可以为其标记 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 注解。编译器会生成匹配的 TypeScript 类型别名，因此你可以在 Kotlin 和 TypeScript 中使用相同的简短名称，而无需重复冗长的底层类型：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

生成的声明文件保留了 `Catalog` 名称：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

更多信息请参阅 [`@JsExport` 注解](js-to-kotlin-interop.md#jsexport-annotation)。

#### 将 KDoc 注释导出到 TypeScript 声明文件 {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了一个选项，可将导出的 Kotlin 声明中的 [KDoc](kotlin-doc.md) 注释复制到生成的 `.d.ts` 声明文件中。

此前，所有文档注释在生成声明文件期间都会丢失，因此导出的 API 在 TypeScript 中没有任何说明。启用新选项后，TypeScript 库用户可以在其 IDE 中看到与 Kotlin 用户相同的描述、形参说明和示例。

若要选择加入，请在 `build.gradle.kts` 文件中添加 `-Xexport-kdoc` 编译器选项：

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xexport-kdoc")
                }
            }
        }
    }
}
```

例如，考虑以下带有文档的 Kotlin 声明：

```kotlin
// Kotlin
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
@JsExport
fun totalPrice(products: Array<Product>): Int = products.sumOf { it.price }
```

生成 `.d.ts` 声明文件时，文档现已得到保留：

```typescript
// TypeScript
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
declare function totalPrice(products: Array<Product>): number;
```

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) 中向我们提供反馈。

### 支持转换为绝对不可空类型 {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 现已在 Kotlin/JS 中支持转换为[绝对不可空类型](generics.md#definitely-non-nullable-types)（例如 `T & Any`），使此行为与 Kotlin/JVM 和 Kotlin/Native 保持一致。

此前，当你将 `null` 转换为任何不可空类型时，Kotlin/JS 会抛出 `ClassCastException`，因此公共代码在 JS 上的行为可能有所不同。现在，转换 `null` 值失败时会抛出 `NullPointerException`：

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // 抛出 NullPointerException
    castToNonNull<String?>(null)
}
```

新行为默认启用。这是一项破坏性变更，因此对于捕获此类转换中抛出的 `ClassCastException` 的代码，请务必进行更新。

### 将类型导出为 TypeScript 的 `unknown` {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 允许编译器在 `.d.ts` 声明文件中针对 `dynamic`、`Any` 以及隐式导出的类型生成 TypeScript 的 [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 类型，从而提高类型安全性。

此前，此类声明在 TypeScript 端显示为 `any`，这会禁用类型检查并隐藏不安全的用法。使用 `unknown` 类型后，TypeScript 要求用户在使用前缩小该值的类型范围，因此错误会在编译期而非运行时暴露出来。

若要选择加入，请在 `build.gradle.kts` 文件中添加 `-Xdts-use-unknown-instead-of-any` 编译器选项：

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xdts-use-unknown-instead-of-any")
                }
            }
        }
    }
}
```

例如，考虑以下标记了 `@JsExport` 注解的 Kotlin 声明：

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

它现在将生成如下 TypeScript 声明：

```typescript
// TypeScript
declare function parseConfig(raw: unknown): unknown;
```

由于此更改会影响生成的声明，库用户可能需要添加显式类型检查。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) 中向我们提供反馈。

### 检查整数除零 {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了针对整数除以零的新检查，该操作将抛出 `ArithmeticException` 错误。这使得该行为与 Kotlin/JVM 和 Kotlin/Native 编译器处理此类情况的方式保持一致。

此前，Kotlin/JS 在除以零时会静默返回 `0`，因为 JavaScript 将 `1 / 0` 评估为 `Infinity`，而编译器使用按位运算截断了结果。因此，公共代码在 JS 上可能会产生不同的结果，并且错误不可见。

新检查处于[实验性](components-stability.md#stability-levels-explained)阶段。若要选择加入，请在 `build.gradle.kts` 文件中添加 `-Xinteger-division-check` 编译器选项：

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xinteger-division-check")
                }
            }
        }
    }
}
```

该检查为每次整数除法添加了一次比较，因此会带来轻微的运行时开销。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) 中向我们提供反馈。

## Gradle {id="gradle"}

Kotlin 2.5.0 与 Gradle 8.14 至 9.8.1 完全兼容。你也可以使用直至最新的 Gradle 发布版本。但是请注意，这样做可能会导致弃用警告，并且某些新的 Gradle 功能可能无法正常工作。

### 支持的最低 AGP 版本提升至 8.8.2 {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

从 Kotlin 2.5.0 开始，支持的最低 Android Gradle 插件版本为 8.8.2。

### 全新 Kotlin 设置插件 {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了适用于 Gradle 的全新 Kotlin 设置插件。该插件简化了在父 Gradle 项目和子项目之间配置通用设置的操作。

初始版本仅支持实验性的 [NodeJS 工具链服务](#new-node-js-toolchain-provisioning)。未来的 Kotlin 版本将添加对更多功能的支持。

若要使用 Kotlin 设置插件，请在 `settings.gradle(.kts)` 文件中添加以下内容：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id('org.jetbrains.kotlin.ecosystem') version '2.5.0'
}
```

</tab>
</tabs>

### 用于未使用的返回值检查器的全新 DSL 属性 {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了 `returnValueCheckerMode` 和 `returnValueCheckerModeForTests` Gradle DSL 属性，用于配置[未使用的返回值检查器](unused-return-value-checker.md)。

`returnValueCheckerMode` 属性控制检查器在主要源集 (main source sets) 中使用的模式。你可以使用 `returnValueCheckerModeForTests` 为非主要源集单独配置检查器。例如，你可以在大型项目中引入该检查器时，对测试代码禁用检查。

如果未设置 `returnValueCheckerModeForTests` 属性，它将使用 `returnValueCheckerMode` 属性的值。

若要更改检查器使用的模式，请在 `build.gradle.kts` 文件中添加以下内容：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 在主要源集中使用 full 模式
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // 对非主要源集禁用检查器
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## 构建工具 API {id="build-tools-api"}

在 Kotlin 2.5.0 中，Kotlin Gradle 插件默认针对 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元数据目标平台使用构建工具 API (BTA)。BTA 还会在整个构建会话期间保留编译器缓存。

### 默认针对 Kotlin/JS、Kotlin/Wasm、Kotlin 元数据启用 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

在 Kotlin 2.4.20 中，BTA [已开始支持 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元数据](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)。

在 Kotlin 2.5.0 中，Kotlin Gradle 插件中的 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元数据目标平台现在默认使用 BTA。

如果此变更引发了任何问题，你可以使用以下 Gradle 属性禁用各个目标平台：

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### 编译器缓存将在整个构建会话期间保持 {id="compiler-caches-persist-for-the-entire-build-session"}

从 Kotlin 2.5.0 开始，BTA（从而也包括 Kotlin Gradle 插件）会在整个构建会话期间保留编译器缓存。此前，它会在该会话中的每个构建操作结束后清除缓存。

这一改动可以加快编译速度，但会在构建会话期间略微增加内存占用。在我们在 Ktor 项目上的基准测试中，此改动使编译速度提高了 5–10%：平均为 20 秒，而此前为 22 秒。基准测试运行了除 Kotlin/Native 之外的所有 `compile*` 任务，因为 Kotlin/Native 不使用 Kotlin 守护进程。

如果你的项目因此面临内存压力，请[增大 Kotlin 守护进程的堆大小](kotlin-daemon.md#memory-management)。

如果遇到任何问题，请在 [YouTrack](https://kotl.in/issue) 中报告。

## Kotlin 编译器 {id="kotlin-compiler"}

Kotlin 2.5.0 为 `klib` 编译期间的函数内联带来了更多改进，并提升了类型推断性能。

### klib 编译期间一致的跨模块函数内联 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0 在 `klib` 编译期间启用了[跨 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 的一致模块内部函数内联](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)。跨不同 Kotlin 平台的一致函数内联有助于更轻松地维持兼容性保证。

Kotlin 2.4.0 还引入了对 `klib` 编译期间**跨模块**内联的支持，确保项目中的所有内联函数都能得到一致的内联。Kotlin 2.5.0 默认启用了跨模块内联。

如果在此功能中遇到意外问题，可以使用以下命令行编译器选项将其禁用：

```bash
-Xklib-ir-inliner=disabled
```

欢迎在 [YouTrack](https://kotl.in/issue) 中分享你的反馈并报告任何问题。

### 适用于 Gradle 和 Maven 项目的编译器引用索引 {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

从 Kotlin 2.5.0 开始，Kotlin Gradle 和 Maven 插件默认生成编译器引用索引 (compiler reference index, CRI)。该索引使大型仓库中的 IntelliJ IDEA 搜索功能更加高效，从而缩短最慢搜索的耗时。

此前，为了查找声明的用例，IntelliJ IDEA 会分析项目中包含该声明名称的每个文件。搜索范围还包括了引用具有相同名称的不相关声明的文件。现在，Kotlin 编译器会在构建期间记录哪些文件引用了哪些声明，并将这些数据保存为 CRI。IntelliJ IDEA 利用该索引从搜索中排除不可能包含用例的文件。这不会影响搜索结果，但可以显著加快搜索速度。根据我们的基准测试，搜索时间最多可缩短 78.7%，具体取决于项目大小。

Kotlin 仅支持针对 Kotlin/JVM 编译生成 CRI。除在 CI 上运行的构建外，该功能默认启用。因此，在多平台项目中，CRI 的覆盖范围仅限于 JVM 目标平台。在 Maven 项目中，生成 CRI 还需要开启[增量编译](maven-kotlin-compiler.md#enable-incremental-compilation)。

若要显式启用或禁用 CRI 生成，请将 `kotlin.compiler.generateCompilerRefIndex` Gradle 属性设置为 `true` 或 `false`。

### 改进类型推断性能 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0 通过减少类型推断期间生成的约束数量，提高了编译器性能。此前，复杂的泛型代码可能会生成过多的约束，导致编译或 IDE 分析假死。此更改可能会在某些边缘情况下影响类型推断，特别是涉及构建器推断或具有非寻常边界的复杂平台类型的情况。因此，编译器可能会推断出不同的类型、选择不同的重载或报告不同的诊断信息。作为此项改进的一部分，这些差异是预期的表现。

此功能默认启用。若要恢复以前的类型推断行为，请使用 `-XXLanguage:-EliminateSecondKindIncorporation` 编译器选项。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) 中向我们提供反馈。

## Kotlin 编译器插件 {id="kotlin-compiler-plugins"}

Kotlin 2.5.0 改进了 Lombok 编译器插件对 Kotlin 类的支持，并在 kapt 插件中引入了实验性的直接 Java 存根生成方案。

### Lombok：改进对 Kotlin 类的支持 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0 扩展了 Lombok 编译器插件对 Kotlin 类的支持，使该插件更接近 [Beta](components-stability.md#stability-levels-explained) 稳定性状态，具备以下改进：

* **单个 Kotlin 类上的多个注解**：现在可以在同一个 Kotlin 类上组合多个 Lombok 注解。如果多个注解在伴生对象中生成声明，插件会将它们合并到单个伴生对象中。
* **在 Kotlin 类上强制执行访问级别**：`AccessLevel.PROTECTED`（例如在 `@Log` 或 `@NoArgsConstructor` 上）现在映射为 Kotlin 的 `protected` 可见性，使得生成的声明仅在被注解的类及其子类中可访问。由于 Kotlin 没有包私有 (package-private) 可见性，因此使用 `AccessLevel.MODULE` 或 `AccessLevel.PACKAGE` 现在会报告编译器错误。
* **兼容 Java 的 `@EqualsAndHashCode` 语义**：
  * **借助 `canEqual()` 实现对称的层次结构相等性**：对于 open、abstract 和 sealed 类，以及超类型非 Any 的类，插件会在 `equals()` 和 `hashCode()` 之外生成一个 `canEqual()` 函数，以确保子类之间的相等性检查保持对称。
  * **不同的 null 哈希处理**：生成的 `hashCode()` 函数会为 null 属性分配专用的常量，从而避免与零哈希值（如 0 或空字符串）发生哈希碰撞。
* **支持 `lombok.fieldDefaults.defaultPrivate`**：在 `lombok.config` 配置文件中将 `lombok.fieldDefaults.defaultPrivate` 选项设置为 `true` 时，插件会将没有显式可见性修饰符的 Java 字段视为 private，因此 Kotlin 代码会通过生成的 getter 和 setter 访问它们。

```kotlin
import lombok.AccessLevel
import lombok.EqualsAndHashCode
import lombok.NoArgsConstructor
import lombok.extern.slf4j.Slf4j

@Slf4j(access = AccessLevel.PROTECTED)
@NoArgsConstructor(staticName = "empty", force = true)
@EqualsAndHashCode
open class Message(val id: Int?, val text: String) {
    fun logCreation() {
        log.info("Message $id: $text")
    }
}
```

这些更新建立在 Kotlin 2.4.20 变更的基础之上，后者引入了直接将 Lombok 注解应用于 Kotlin 类的支持，具体包括：

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* 来自 `lombok.extern` 软件包的日志注解（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2` 和 `@XSlf4j`）

有关更多详细信息和配置选项，请参阅 [Lombok 插件文档](lombok.md)。

### kapt：生成 Java 存根的全新方案 {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

为了生成 Java 存根，[kapt](kapt.md) 编译器插件目前使用 JCTree API 作为中间表示。该 API 不保证向后兼容性，并且使生成正确的存根变得复杂，尤其是对于类型而言。

Kotlin 2.5.0 引入了一种直接写入 Java 源代码的全新存根生成方案。若要试用全新的直接方案，请配置 `stubGenerationScheme` 选项：

<tabs group="build-script">
<tab title="Gradle" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.dsl.KaptStubGenerationScheme

kapt {
    stubGenerationScheme = KaptStubGenerationScheme.DIRECT
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<configuration>
    <stubGenerationScheme>direct</stubGenerationScheme>
</configuration>
```

</tab>
<tab title="CLI" group-key="command-line">

```bash
-Kapt-stub-generation-scheme=direct
```

</tab>
</tabs>

新选项处于[实验性](components-stability.md#stability-levels-explained)阶段，JCTree 方案仍为默认设置。在未来的版本中，我们计划将 `direct` 设为默认方案，并逐步弃用 `JCTree` 依赖项。

欢迎在我们的问题跟踪器 [YouTrack](https://kotl.in/issue) 中向我们提供反馈。

## 破坏性变更与弃用 {id="breaking-changes-and-deprecations"}

本节重点介绍重要的破坏性变更和弃用。有关完整概述，请参阅我们的[兼容性指南](compatibility-guide-25.md)。

* Kotlin 2.5.0 引入了一项编译错误，这是将运行 Kotlin 编译器所需的最低 JDK 版本从 JDK 8 提升至 JDK 17 的下一步行动。我们提高最低 JDK 要求是为了加快开发速度，并让编译器能够使用需要较新 Java 版本的新库。JDK 17 拥有较长的支持周期，有助于我们保持与更高版本 Gradle 和 Maven 的兼容性。你可以使用 `-Xallow-pre-17-runtime-jdk` 编译器选项绕过此错误。当 JDK 17 成为强制要求时，该选项将在 Kotlin 2.5.20 中被移除。

  如果在升级项目时遇到困难，请在 [YouTrack](https://kotl.in/issue) 上分享你的情况，或在 Kotlin Slack 上直接联系开发者。[申请邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)加入 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 频道。
* 从 Kotlin 2.5.0 开始，[GitHub Releases](https://github.com/jetbrains/kotlin/releases) 和 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上的 Kotlin/Native 预构建归档遵循相同的命名约定：`kotlin-native-prebuilt-<version>-<platform>`。从 Kotlin 2.6.0 开始，Kotlin/Native 将专门使用此命名约定。请更新直接从 GitHub 下载这些工件的所有脚本，以使用新的归档名称。
* 从 Kotlin 2.5.0 开始，编译器[不再支持 `-language-version=2.0` 或 `-language-version=2.1`](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* 从 Kotlin 2.5.0 开始，与 Android Gradle 插件 (AGP) 的直接集成已被无条件弃用。无论你使用何种 AGP 版本（包括 AGP 8.x），都会看到弃用警告：
  * 如果你使用 `kotlin-android` 插件，请更新至 AGP 9.0 或更高版本，并改用其[内置 Kotlin 支持](https://developer.android.com/build/migrate-to-built-in-kotlin)。
  * 在 Kotlin Multiplatform 项目中，如果你将 `androidTarget` 块与 `com.android.application` 和 `com.android.library` 插件一起使用，请更新至 AGP 9.0 或更高版本。对于库模块，请迁移到 [Google 的 Android 目标平台插件](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)，并将你的 `androidTarget` 块重命名为 `android`。
* 在 Kotlin 2.5.0 中，对于 Kotlin/Wasm 外部接口中的伴生对象，编译器会报告单独的 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` 错误。如果你针对伴生对象抑制了 `NESTED_CLASS_IN_EXTERNAL_INTERFACE`，请将抑制项更改为 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE`。引用此类伴生对象会生成一个空的 JavaScript 对象。若要保留此行为，请使用 `@JsName("Object")` 对接口进行注解。
* Kotlin/Native 目标平台 `watchosArm32` 的弃用级别提升为错误。
* 编译器现在在处理已弃用的 `macosX64`、`tvosX64` 和 `watchosX64` 目标平台时会报错。
* 从 Kotlin 2.5.0 开始，Android NDK 目标平台 `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86` 和 `androidNativeX64` 已被弃用。它们已经有一段时间没有进行积极开发，且用户群较小。我们计划逐步弃用所有 Android NDK 目标平台，并最终在 Kotlin 2.5.0–2.6.0 发布周期内移除对它们的支持。
* 从 Kotlin 2.5.0 开始，编译器不再使用早于 1.6.0 的编译器版本（ABI 版本 1.5.0 及更早版本）生成的 `klib` 工件。如果你的项目依赖于此类工件，请更新该库或使用受支持的编译器版本重新编译它。

  此更改不会影响兼容性保证：基于 klib 的编译器（Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm）仍保证对编译器版本 1.9.20 及更高版本的 [`klib` 工件向后兼容](kotlin-evolution-principles.md#kotlin-klib-binaries)。

## 安全漏洞修复 {id="security-vulnerability-fixes"}

> 若要在一处集中跟踪 Kotlin 及其生态系统中的安全修复，请订阅全新的 [Kotlin 安全简报](https://kotlinlang.org/security-newsletter/)。
> 更多信息请参阅我们的[博客文章](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)。
>
{style="note"}

截至 Kotlin 2.5.0：

* 我们修复了 4 个安全问题。更多信息请参阅[安全公告](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)。我们通常会在发布日期后几天发布安全公告。
* 我们更新了 7 个第三方依赖项以解决已知漏洞。更多信息请参阅 [GitHub 上的 Release 说明](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)。

## 文档更新 {id="documentation-updates"}

我们在 Kotlin 生态系统中进行了以下文档更改：

* [使用 Kotlin 工具链创建并发布 Kotlin Multiplatform 应用程序](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html) —— 按照新教程构建和发布多平台应用。
* [将 Jetpack Compose 应用程序迁移至 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html) —— 按照更新的教程使用 AGP 9.1.1 迁移你的 Android 应用。
* Compose Multiplatform 更新：
  * [显示 PDF 文件](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) —— 了解如何在 Compose Multiplatform 应用中渲染 PDF 文档。
  * [共享内容](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) —— 了解如何使用每个平台的原生共享功能从应用共享内容。
  * [WebGL 互操作性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) —— 探索如何将 WebGL 内容与 Web 版 Compose Multiplatform 结合使用。
  * [利用 AppCDS 和 AOT 提高启动时间](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot) —— 借助 AppCDS 和提前编译 (AOT) 加快桌面应用的启动速度。
  * 调整 Compose 视图大小以贴合其内容 —— 了解将 Compose 视图嵌入 [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) 或 [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) 时如何自动调整其大小。
  * [Tab 导航与键盘焦点](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) —— 了解如何在桌面版 Compose Multiplatform 中管理键盘焦点和 Tab 导航。
  * [图像与应用内图标](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) —— 了解如何在桌面版 Compose Multiplatform 中使用图像和图标。
* [Kotlin 后端开发常见问题解答](jvm-backend-faq.md) —— 查找关于使用 Maven 构建、测试和交付 Kotlin 后端应用程序的常见问题解答。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) 和 [`kotlin-spring`](kotlin-spring-plugin.md) 编译器插件 —— 了解如何针对 JPA 和 Spring 配置你的 Kotlin 项目。
* [在 Kotlin 中调用 Java](java-interop.md) —— 按照更新后的指导了解如何从 Kotlin 调用 Java 代码。
* [Kotlin 与 AI](kotlin-with-ai.md) —— 探索如何使用 Kotlin 构建 AI 驱动的应用程序，以及如何使用 AI 辅助 Kotlin 开发。
* [用于 Kotlin 开发的 AI 工具](ai-for-development.md) —— 探索用于交互式开发、AI 代理和大规模代理编排的 AI 工具，包括 JetBrains Air。
* [Kotlin AI 技能](kotlin-ai-skills.md) —— 使用可复用的指令帮助 AI 代理更可靠地执行特定于 Kotlin 的任务。
* [使用 Swift 导出实现与 Swift 的互操作](native-swift-export.md) —— 探索最新的 Swift 导出功能，并学习如何以符合习惯用法的方式从 Swift 调用 Kotlin 代码。
* [搭建 Kotlin/JS 项目](js-project-setup.md)和[在 Kotlin/JS 中运行测试](js-running-tests.md) —— 了解如何配置浏览器并使用全新的浏览器测试 DSL。
* [Kotlin/JS 编译器功能](js-ir-compiler.md) —— 了解 Kotlin/JS 编译器如何在性能、体积和开发速度方面优化你的代码。
* [反射](reflection.md) —— 了解如何在运行时检查程序的结构，以读取属性、调用函数和创建实例。
* [枚举类](enum-classes.md) —— 了解何时以及如何使用 Kotlin 枚举类。
* [异步控制流与挂起函数](async-programming.md) —— 探索异步控制流的不同实现方式，并了解挂起函数如何让你以顺序风格表达异步逻辑。
* [协程与 Flow – 教程](coroutines-and-flows-tutorial.md) —— 在学习 Kotlin 协程与 Flow 基础知识的同时，创建一个文章加载应用程序。
* [KSP 如何对 Kotlin 代码建模](ksp-kotlin-model.md) —— 了解 KSP 如何将源代码表示为处理程序可以遍历的符号层次结构。
* 序列化格式 —— 了解如何创建[自定义序列化格式](https://kotlinlang.org/docs/serialization-custom-formats.html)并使用 [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) 和 [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) 格式。
* Ktor 更新：
  * [HTTP/3 支持](https://ktor.io/docs/server-http3.html) —— 了解如何通过 HTTP/3 提供 Ktor 应用程序服务。
  * [类型安全身份验证](https://ktor.io/docs/server-typed-auth.html)与[类型安全会话身份验证](https://ktor.io/docs/server-typed-session-auth.html) —— 了解如何使用类型安全的身份验证 API 保护路由。
  * [类型安全 OAuth 2.0 流程](https://ktor.io/docs/server-oauth2-flows.html) —— 在 Ktor 服务器中使用类型安全的 API 实现 OAuth 2.0 流程。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) —— 了解如何在 Ktor 中使用 OpenID Connect 对用户进行身份验证。
* Exposed 更新：
  * [从 JDBC DAO 迁移到 R2DBC DAO](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html) —— 了解如何将 DAO 代码从 JDBC 迁移到 R2DBC。
  * [DAO CRUD 操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) —— 在 DAO 主题中查阅与 JDBC 并列的 R2DBC 专属示例。