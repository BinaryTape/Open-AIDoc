[//]: # (title: Kotlin 2.5.0 的最新变化)

<show-structure depth="1"/>

<web-summary>阅读 Kotlin 2.5.0 发布说明，涵盖新语言功能、标准库更新、JVM、Native、Wasm、JS、Gradle、BTA 以及 Kotlin 编译器等内容。</web-summary>

_[发布时间：2026 年 12 月 2 日](releases.md#release-history)_

Kotlin 2.5.0 正式发布，[Kotlin/Wasm 现已达到 Stable](#kotlin-wasm-is-stable)！以下是主要亮点：

* **语言**：[`only-syntax` 模式下稳定的基于名称的析构、未使用的返回值检查器以及改进的编译时常量](#stable-language-features)。
* **标准库**：[用于简化 `if` 表达式常见模式的新实验性函数](#new-functions-for-simplifying-common-patterns-with-if-expressions)以及[对 Unicode 码点的实验性支持](#support-for-unicode-code-points)。
* **Kotlin/JVM**：[支持 Java 28](#kotlin-jvm)。
* **Kotlin/Native**：[Swift 导出进入 Beta 阶段并提供新的 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**：
  [多平台库的新发布格式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**：[支持 `es2020` 目标](#kotlin-js)。
* **Kotlin 编译器**：[`klib` 编译期间更一致的内联函数行为](#consistent-cross-module-function-inlining-during-klib-compilation)。

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin 2.5.0 {id="update-to-kotlin-2-5-0"}

最新版本的 Kotlin 已包含在最新版本的
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 和 [Android Studio](https://developer.android.com/studio) 中。

若要更新到新的 Kotlin 版本，请确保将 IDE 更新到最新版本，并在构建脚本中[将 Kotlin 版本更改](releases.md#update-to-a-new-kotlin-version)为 2.5.0。

## 新功能 {id=new-stable-features}
<primary-label ref="stable"/>

在以前的 Kotlin 版本中，有几项新功能作为实验性（Experimental）功能引入。以下功能现已在 Kotlin 2.5.0 中晋升为 [Stable](components-stability.md#stability-levels-explained)，因此无需再明确选择启用即可使用：

* [Kotlin/Wasm 达到 Stable](#kotlin-wasm-is-stable)
* [改进的编译时常量](properties.md#compile-time-constants)。
* [`@IntroducedAt` 注解](java-to-kotlin-interop.md#overloads-generation)，为可选形参生成基于版本的重载。
* [未使用的返回值检查器](unused-return-value-checker.md)，现已在 `check` 模式下默认启用。
* `only-syntax` 模式下的[基于名称的析构](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，该模式现已成为默认设置。
* [新的数学常量 TAU](#new-mathematical-constant-tau)
* [新增 `KCallable.container` 属性](#retrieving-the-container-of-a-callable-member)
* [新增 `ES2020` 目标](#new-es2020-target)
* [用于声明 npm 依赖项的新 DSL](#new-dsl-for-declaring-npm-dependencies)
* [适用于 Gradle 的新 Kotlin 设置插件](#new-kotlin-settings-plugin)

## 新功能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本版本提供了以下未达到稳定状态的功能。这包括处于
[Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained)
以及 [Experimental](components-stability.md#stability-levels-explained) 状态的功能：

* [Swift 导出进入 Beta 阶段并提供新的 DSL](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM 导入现已进入 Beta 阶段](#swiftpm-import-is-now-in-beta)
* [通过 Swift 导出生成 SwiftPM 软件包](#generating-swiftpm-packages-with-swift-export)
* [伴生扩展与伴生块](#companion-extensions-and-blocks)
* [完整值类](#full-value-classes)
* [改进了结构类相等性比较的检查](#improved-checks-for-equality-comparisons-on-structural-classes)
* [用于简化 `if` 表达式常见模式的新函数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [对 Unicode 码点的支持](#support-for-unicode-code-points)
* [支持无需 webpack 的浏览器应用程序](#support-for-browser-applications-without-webpack)
* [Kotlin/Wasm 浏览器测试的新 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform 的新编译方案](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform 库的新发布格式](#new-publication-format-for-kotlin-multiplatform-libraries)
* [新的 Node.js 工具链配置支持](#new-node-js-toolchain-provisioning)
* [未使用的返回值检查器的新 DSL 属性](#new-dsl-properties-for-the-unused-return-value-checker)

## 语言 {id="language"}

Kotlin 2.5.0 稳定了早期版本中引入的多个语言功能。它还引入了实验性的伴生扩展与伴生块，以及完整值类。

### 稳定的语言功能 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0–2.4.0 引入了若干作为 [Experimental](components-stability.md#stability-levels-explained) 的语言功能。我们很高兴在此版本中宣布以下功能现已达到 [Stable](components-stability.md#stability-levels-explained)：

* [改进的编译时常量](properties.md#compile-time-constants)。
* [`@IntroducedAt` 注解](java-to-kotlin-interop.md#overloads-generation)，为可选形参生成基于版本的重载。
* [未使用的返回值检查器](unused-return-value-checker.md)，现已在 `check` 模式下默认启用。
* `only-syntax` 模式下的[基于名称的析构](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)，现已成为默认行为。

  在此模式下，当前的析构语法 `val (x, y)` 保持其基于位置的行为，而新语法 `(val x, val y)` 则执行基于名称的析构。您可以在此视频中查看该功能的概述：

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### 伴生扩展与伴生块 {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 引入了伴生扩展（companion extensions）和伴生块（companion blocks）。

此前，若要声明可通过类型名称访问的扩展、函数和属性，该类型必须先定义一个伴生对象（companion object）。伴生扩展与伴生块移除了这一限制，允许您：

* 通过向顶层扩展声明添加 `companion` 修饰符来声明伴生扩展，即使被扩展的类型未声明伴生对象也是如此。
* 在类或接口的 `companion {}` 块内声明函数和属性，而无需创建对象实例。在支持静态成员的平台上，编译器会将这些声明生成为静态成员。因此，在 JVM 上无需为它们添加 `@JvmStatic` 注解。

以下示例演示了如何将 `UnitX` 声明为伴生扩展，以及如何在伴生块内声明 `Zero`：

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

有关该设计的更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)。您也可以在我们的[博文](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)中阅读关于此功能的内容。

伴生扩展和伴生块目前为 [Experimental](components-stability.md#stability-levels-explained)。若要选用，请将以下编译器选项添加到构建文件中：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        // 启用伴生块和扩展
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
                    <!-- 启用伴生块和扩展 -->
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

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) 中提供您的反馈。

### 完整值类 {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 要详细了解完整值类及其与 JVM 上的 [Project Valhalla](https://openjdk.org/projects/valhalla) 的关联，请参阅我们的[博文](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/)。
>
{style="note"}

在 Kotlin 2.5.0 之前，[内联值类](inline-classes.md)仅允许围绕单个值创建自定义包装器类型。如果类型需要多个属性，则必须使用常规类或数据类（data class）。然而，对于这些类，即使两个包含相同数据的实例对该类型而言没有任何区别，它们仍可通过其引用区分开来。这会限制运行时优化，并导致代码不必要地依赖是否保留了同一个对象引用。

Kotlin 2.5.0 引入了对完整值类（full value classes）的实验性支持。这允许您定义由属性共同构成值且单个实例的标识（identity）无关紧要的类型。例如，您可以声明一个完整值类 `Complex` 来表示包含实部和虚部属性的复数：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

类似于数据类，编译器会自动为完整值类生成 `equals()`、`hashCode()` 和 `toString()` 函数。但是：

* 不会生成 `componentN()` 函数。作为替代，您可以使用[基于名称的析构](destructuring-declarations.md#name-based-destructuring)，该特性无需手动启用。
* 不会生成 `copy()` 函数。在未来的版本中，您将可以使用 `copy vars` 代替。有关更多信息，请参阅 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)。

有关完整值类与数据类之间差异的更多信息，请参阅 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes)。

#### 抽象值类 {id="abstract-value-classes"}

完整值类也可以是抽象的。与[接口](interfaces.md)不同，它们可以定义在每个子类实例构造期间执行的初始化逻辑。

例如，`OrderedInterval` 值类接受 `start` 和 `end` 作为构造函数形参。`IntInterval` 值类则将这些值存储在其 `start` 和 `end` 属性中。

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

有关更多信息，请参阅 KEEP 中关于[继承](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance)的章节。

#### 值对象 {id="value-objects"}

您可以声明没有属性的完整值类。这些被称为*值对象*（value objects），非常适合用来表示仅包含一个可能值且没有标识的类型，例如状态或令牌（token）。例如：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

有关更多信息，请参阅 KEEP 中关于[值对象](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects)的章节。

#### 如何启用 {id=how-to-enable-full-value-classes}

此功能目前处于 [Experimental](components-stability.md#stability-levels-explained) 阶段。若要选用，请将以下编译器选项添加到构建文件中：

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

### 改进了结构类相等性比较的检查 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 对涉及数据类、数据对象（data object）、final 值类和枚举类的相等性比较引入了额外的分析，这些统称为*结构类*（structural classes）。

编译器会对这些类应用严格的相等性检查，根据操作数的已知类型报告总是返回 `false`（对于 `==`）或 `true`（对于 `!=`）的比较。这些检查有助于发现诸如将矢量与点进行比较的错误，即使这两个类具有相同的属性：

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 诊断：此比较始终为 false。
        // Vector 正在与 Point 进行比较。
    }
    // ...
}
```

若要启用此功能，请将以下编译器选项添加到构建文件中：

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

有关更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)。

## 标准库 {id="standard-library"}

在此版本中，Kotlin 标准库新增了用于简化 `if` 表达式的实验性函数，以及对 Unicode 码点的实验性支持。

### 新的数学常量 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.math` 软件包中引入了 `TAU` 常量。

`TAU` 是一个 `Double` 类型的编译时常量，表示圆的周长与半径之比。它等于 `2 * PI`，大约为 6.28319。由于一个完整的圆是 `TAU` 弧度，您可以用它来表示圆的任意部分。例如，四分之一圈是 `TAU / 4` 弧度。

`TAU` 可以使某些数学表达式更具可读性，并且您无需自行声明 `2 * PI` 常量。

### 用于简化 `if` 表达式常见模式的新函数 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 引入了新的标准库函数，允许您在返回 `Boolean` 值之前对其进行检查，或者根据该值生成可为 null 的结果。

以前，这些模式需要使用带有 `else` 分支的显式 `if` 表达式。现在您可以使用以下函数来简化它们：

* `onTrue()`：如果 `Boolean` 为 `true`，则运行指定的代码块并返回原始 `Boolean` 值。
* `onFalse()`：如果 `Boolean` 为 `false`，则运行指定的代码块并返回原始 `Boolean` 值。
* `ifOrNull()`：如果 `Boolean` 为 `true`，则运行指定的代码块并返回其结果；如果值为 `false`，则返回 `null` 且不执行该代码块。

这些函数处于 [Experimental](components-stability.md#stability-levels-explained) 阶段，需要通过 `@OptIn(ExperimentalStdlibApi::class)` 注解或 `-opt-in=kotlin.ExperimentalStdlibApi` 编译器选项来显式选择启用。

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

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) 中提供您的反馈。

### 对 Unicode 码点的支持 {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 在 `kotlin.text.unicode` 软件包中引入了 `CodePoint` 内联值类及相关 API。这允许您跨平台处理 Unicode 码点。

在 Kotlin 中，`Char` 表示单个 UTF-16 代码单元。但是，某些 Unicode 码点需要两个 `Char` 值，即代理对（surrogate pair）。当程序以 `Char` 值序列的形式遍历字符串时，它会将代理对的每一半作为单独的元素处理。

`CodePoint` 值类表示一个 Unicode 码点，并使用 `Int` 作为其底层类型来存储整数值。它提供了对各类属性的访问，例如表示该码点所需的 UTF-16 代码单元数量、其 Unicode 类别，以及它是否为字母、数字或空格。

新的 API 允许您统计和遍历码点、转换大小写，并在文本中追加、插入、替换或删除它们。您还可以比较码点、执行算术运算、创建区间并在两个方向上遍历文本。文本 API 继续使用 UTF-16 代码单元偏移量来表示位置。

这些 API 处于 [Experimental](components-stability.md#stability-levels-explained) 阶段，需要使用 `@OptIn(ExperimentalUnicodeApi::class)` 注解或 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 编译器选项进行选择启用。

有关更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 增加了对 Java 28 字节码的支持，并新增了用于检索可调用成员声明容器的 `container` 属性。

### 检索可调用成员的容器 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

此前，没有公共 API 可以获取声明属性或函数引用的类。对于常规成员，唯一的选择是将其转换为内部类，例如 `((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin`。对于在 `companion` 块中声明的成员，获取其容器则根本无法做到。

Kotlin 2.5.0 为 [`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) 接口添加了 `container` 属性，允许您直接检索任何 `KProperty` 或 `KFunction` 的声明容器：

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

对于类、接口或对象的成员，该属性返回对应的 `KClass`。对于顶层声明，它返回文件类；对于局部函数和局部委托属性，它返回 `null`。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

在 Kotlin 2.5.0 中，SwiftPM 导入现已进入 Beta 阶段。该版本还引入了 Kotlin Multiplatform 的实验性编译方案，以及可显著减小已发布多平台库大小的新发布格式。

### SwiftPM 导入现已进入 Beta 阶段 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[向 Kotlin Multiplatform 项目添加 SwiftPM 依赖项](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)的机制现已进入 Beta 阶段。它允许集成通用的 iOS 原生 SDK（例如 Firebase 或 Google Maps），并发布依赖于 Swift 软件包的 KMP 库。

接下来将进行稳定性改进并处理用户反馈，因此请将发现的问题报告至 [YouTrack](https://kotl.in/issue)，或在[专用 Slack 频道](https://kotlinlang.slack.com/archives/C09TW68099C)中寻求帮助。

### Kotlin Multiplatform 的新实验性编译方案 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 为 Kotlin Multiplatform (KMP) 引入了实验性编译方案，使编译器处理通用源集（common source sets）的行为与 IDE 更加一致。这一变更防止了通用代码意外解析为特定于平台的声明，提升了重载解析和类型推断的一致性，并使我们能够为通用源集实现增量编译。要详细了解 KMP 分离编译及如何体验它，请参阅我们的[博文](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)。

### Kotlin Multiplatform 库的新发布格式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 为 Kotlin Multiplatform 库引入了新的发布格式，显著减少了已发布库的大小。新格式将平台构件（JVM 和 Android 除外）发布为单个 `.kar` 归档文件，这是一个额外使用 XZ 压缩的 ZIP 归档。

此更改解决了 Maven Central 最近引入的[发布大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)。使用新格式后，添加新目标平台不再会生成大量新文件，因此发布大小不会显著增加。在某些情况下，整个发布的体积甚至比以前单目标的还要小。例如，对于 [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 库，整个多模块项目发布的构件集从 7,539 个文件和 91 MB 减少至 1,036 个文件和 23 MB。

若要为特定模块启用新格式，请在该模块的构建脚本中进行配置：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

或者，若要在项目的所有模块中启用该格式，请将以下属性添加到 `gradle.properties` 文件中：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

虽然以新格式发布仍处于 [Experimental](components-stability.md#stability-levels-explained) 阶段，但所有项目均已支持使用此类构件。此项变更仅与库作者相关，不会影响应用程序开发者。

欢迎在 [YouTrack](https://kotl.in/issue) 中分享您的反馈并报告任何问题。

### 针对 JVM 目标通用代码的增量编译 {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 针对同一模块中以 JVM 为目标的通用代码引入了实验性增量编译。

以前，当您更改包含 JVM 或 Android 目标的多平台模块中的通用代码时，Gradle 会以非增量方式重新编译整个模块。这是必要的，因为在增量编译期间，`commonMain` 可能会错误地看到来自平台源集（如 `jvmMain`）的声明，从而导致增量构建与全新构建产生不同的结果。

现在，编译器会跟踪每个声明来自哪个源集。当您更改通用代码时，仅重新编译受影响的文件，并且通用代码仍然无法看到平台专有的声明。因此，增量构建在保持极快速度的同时，具有与全新构建相同的行为。

若要进行尝试，请将以下属性添加到您的 `gradle.properties` 文件中：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

对于 JVM 和 Android 目标，此功能可在通用代码发生更改的模块中增量重新编译受影响的文件。如果该更改还会影响依赖模块，[新实验性编译方案](#new-experimental-compilation-scheme-for-kotlin-multiplatform)将确保增量重新编译的正确性。

欢迎在 [YouTrack](https://kotl.in/issue) 中提供您的反馈。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 增加了对 Xcode 27 的支持，并通过新的 Gradle DSL 和 SwiftPM 软件包生成将 Swift 导出提升为 Beta 阶段。

### 支持 Xcode 27 以及原生目标支持的变更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

从 Kotlin 2.5.0 开始，Kotlin/Native 编译器支持 Xcode 27.0 —— Xcode 的最新稳定主要版本。

您现在可以更新 Xcode 并访问最新的 API，继续在 Apple 操作系统上开发 Kotlin 项目。

因此，Kotlin/Native 目标 `watchosArm32` 的弃用级别已提高至错误（error），因为 Apple 在最新的 Xcode 版本中不再支持 32 位 watchOS 目标。

此版本还继续推进基于旧 Intel 芯片的 Apple 目标（`macosX64`、`tvosX64` 和 `watchosX64`）的弃用周期。现在，编译器在处理这些目标时会发出错误。

有关更多信息，请参阅 [Kotlin/Native 目标支持](native-target-support.md)。

### Swift 导出进入 Beta 阶段并提供新的 Gradle DSL {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，Swift 导出晋升至 [Beta](components-stability.md#stability-levels-explained) 阶段，并获得了更加符合人体工程学的 Gradle DSL。新的 DSL 减少了重复代码并提高了配置复用率，使向 Swift 公开 Kotlin 代码变得更加轻松。

主要变化包括：

| 功能 | 变更前 | 变更后 |
|---|---|---|
| 入口点 | `swiftExport {}` | `export { swift {} }` |
| 折叠规则属性 | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 导出已声明的依赖项 | `export(project(":subproject")) {}` | 自动导出；不再需要显式调用 `export()` |
| 替代依赖项配置 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 编译器参数 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 已移除 |

以下是使用新 Swift 导出 DSL 的完整构建配置：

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
            // 从生成的 Swift 代码中移除包前缀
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
            // 从生成的 Swift 代码中移除包前缀
            rootPackage = "com.example.sandbox"

            // 为此模块启用 Xcode 集成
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

此外，Swift 导出配置现已支持发布：如果库作者提供了选项覆盖，Gradle 会在 Swift 导出期间自动获取并应用它们。

如果遇到任何问题，请在 [YouTrack](https://kotl.in/issue) 中报告，或[申请加入](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 频道。

### 通过 Swift 导出生成 SwiftPM 软件包 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

在 Kotlin 2.5.0 中，您可以配置 Swift 导出以生成自包含的 Swift 软件包，作为直接集成的替代方案，供原生 Apple 应用（iOS、macOS 等）使用。请注意，您目前尚无法在**导入** Swift 软件包的项目中使用此机制。对导入 Swift 软件包的项目支持计划在 Kotlin 2.5.20 中推出。有关更多信息，请参阅 [KT-90005](https://youtrack.jetbrains.com/issue/KT-90005)。

要启用 Swift 软件包生成，请在构建脚本中使用 `export.swift.swiftPackageIntegration` DSL。有关详细信息，请参阅 [Swift 导出文档](native-swift-export-setup.md#swift-package-generation)。

## Kotlin/Wasm {id="kotlin-wasm"}

从 Kotlin 2.5.0 开始，Kotlin/Wasm 达到 Stable 状态。此版本还减少了挂起 lambda 表达式的二进制大小，支持浏览器应用程序的无 webpack 模式，并将新的浏览器测试 DSL 扩展到 `wasmJs` 目标。

### Kotlin/Wasm 达到 Stable {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

从 Kotlin 2.5.0 开始，Kotlin/Wasm 达到 [Stable](components-stability.md#stability-levels-explained) 状态，已可用于生产环境。

相比 Beta 阶段，Stable 版 Kotlin/Wasm 减小了生成的二进制文件大小，使 Kotlin/Wasm 应用程序加载更快。它还将 Kotlin/Wasm 的语义与其他 Kotlin 目标统一，确保相同的代码在任何地方运行都能展现一致的行为。

Stable 的 Kotlin/Wasm API 遵循 [Kotlin 兼容性规则](kotlin-evolution-principles.md#kotlin-klib-binaries)。如果需要进行重大变更，我们将提供平滑的迁移路径，给您留出更新代码的时间。该稳定化不包括[与 JavaScript 的互操作性](wasm-js-interop.md)、[WebAssembly 组件模型支持](wasm-overview.md#webassembly-component-model)或用于常规 WebAssembly 互操作的 [`@WasmImport` 和 `@WasmExport` 注解](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)。它们仍在演进中，可能会在未来版本中发生变化。

若要开始使用，请使用 [Compose Multiplatform 构建 Web 应用](wasm-get-started.md)，或使用 [WASI 运行 Kotlin/Wasm 应用程序](wasm-wasi.md)。欢迎在 [#webassembly Slack 频道](https://kotlinlang.slack.com/archives/CDFP59223)中分享您的反馈，或在 [YouTrack](https://kotl.in/issue) 中报告问题。

### 减小挂起 lambda 表达式的二进制文件大小 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 将 [lambda 的类共享机制](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces)扩展到了挂起 lambda 表达式。编译器不再为每个挂起 lambda 表达式生成单独的类，而是对具有相同形状的 lambda 表达式复用共享类。平均而言，这种方法可以使部署的 Kotlin/Wasm 应用程序的二进制文件大小缩减 3%–4%。

由于此更改引入了更多动态调用，可能会对运行时性能产生一定影响。如果您遇到任何问题，请在我们的[问题跟踪器](https://youtrack.jetbrains.com/issue/KT-87125)中进行报告。

### 支持无需 webpack 的浏览器应用程序 {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

此前，Kotlin/Wasm 的 `browser {}` 环境使用 webpack 对分发应用程序进行打包，并使用开发服务器运行该程序。Webpack 主要用于打包 npm 依赖项，但 Kotlin/Wasm 应用程序通常只有少数 npm 依赖。您可能更喜欢使用其他打包器或自己的设置。

Kotlin 2.5.0 引入了一种基于 ES 模块和[导入映射 (import maps)](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) 的替代模式。分发任务会将编译后的文件和 npm 依赖项复制到一个专用目录中并生成导入映射。您可以按原样部署结果，也可以使用任何打包器对其进一步处理。若要启用此模式，请将以下内容添加到您的构建文件中：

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

基于 webpack 的设置仍然是默认选项，现有构建不受影响。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) 中提供您的反馈。

### 浏览器测试的新 DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 引入了[针对 Kotlin/JS 的浏览器测试实验性 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)，用于替代已弃用的 Karma 测试运行程序。Kotlin 2.5.0 为 `wasmJs` 目标启用了相同的 DSL。

以前，您只能通过 Karma 在浏览器中运行 Kotlin/Wasm 测试。借助新的 DSL，Kotlin Gradle 插件使用 [Playwright](https://playwright.dev/) 作为浏览器驱动程序和分发管理器，支持 Chromium、Firefox 和 WebKit (Safari) 浏览器引擎。您无需手动安装浏览器。

若要尝试用于浏览器测试的新 DSL，请在 `wasmJs {}` 和 `js {}` 目标的 `browser {}` 块内添加 `test {}` 块，并使用 `@OptIn(ExperimentalJsTestDsl::class)` 注解进行选择启用：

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

不能在同一个目标中同时使用新的 `test {}` 块与 `testTask { useKarma { } }` 块。若要进行迁移，请移除 Karma 配置并改为启用对应的浏览器运行程序。有关更多信息，请参阅[在浏览器中运行 Kotlin/Wasm 代码测试](wasm-run-tests.md)。

用于浏览器测试的新 DSL 正在积极开发中。欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) 中提供您的反馈。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 增加了 `es2020` 编译目标、用于 npm 依赖项的新 DSL、Node.js 工具链改进以及新的 TypeScript 生成架构。

### 新增 ES2020 目标 {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 在 Kotlin/JS 编译器和 Gradle 插件中添加了 `es2020` 目标。以前仅提供 `es5` 和 `es2015` 目标，当面向 ES2015 时，必须单独启用对诸如 `BigInt` 等较新 JavaScript 功能的支持。通过面向 ES2020，您无需额外配置即可使用截至 ECMAScript 2020 的所有受支持 JavaScript 功能（包括 `BigInt`）。

若要启用新目标，请在 `compilerOptions {}` 块中将 `target` 设置为 `es2020`：

```kotlin
kotlin {
    js {
        compilerOptions {
            target.set("es2020")
        }
    }
}
```

### 用于声明 npm 依赖项的新 DSL {id="new-dsl-for-declaring-npm-dependencies"}
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了专门用于直接声明 npm 依赖项的 DSL，并提供了延迟指定版本和本地软件包的选项。

除了改善用户体验外，新的 DSL 还使插件不再依赖已弃用的内部 Gradle API，改进了配置避免（configuration avoidance），并为在 Kotlin/JS 和 Kotlin/Wasm 项目中支持 [Gradle 隔离项目 (Isolated Projects)](https://docs.gradle.org/current/userguide/isolated_projects.html) 奠定了基础。

此前，您需要将 `npm()` 函数创建的依赖项与 Maven 依赖项一起传递给 Gradle 配置，例如 `implementation(npm("cowsay", "^1.0.0"))`。Gradle 配置专用于发布到 Maven 仓库的依赖项，因此 Gradle 不知道如何处理 npm 软件包。以往支持它们需要使用内部 Gradle API，而且配置类型没有任何效果：`implementation`、`api`、`compileOnly` 和 `runtimeOnly` 的行为完全相同。使用新的 DSL 后，npm 依赖项的解析不再依赖于 Gradle 配置。

新的 DSL 允许您直接在源集的 `dependencies {}` 块中声明 npm 依赖项。调用的函数决定了该依赖项最终归入生成的 `package.json` 文件的哪个字段：

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // 归入 package.json 中的 dependencies
            npm("lodash", "^4.17.21")
            // 归入 package.json 中的 devDependencies
            npmDev("webpack-bundle-analyzer", "^4.10.2")
        }
    }
}
```

现在，将 npm 依赖项添加到 Gradle 配置中会触发弃用警告，IDE 会提供快速修复，帮您自动移除配置包装器。为了保持一致性，用于其他 `package.json` 字段的函数也进行了重命名：

| 已弃用的函数 | 新函数 | 注释 |
|---|---|---|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | 不支持基于文件的依赖项。 |

新函数还接受 `Provider<String>` 类型的版本。对于本地软件包，`npm()`、`npmDev()` 和 `npmOptional()` 函数接受 `File` 位置。

例如，您可以将 Gradle 版本目录用于 npm 依赖项版本：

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

一次编译现在会收集其使用的所有源集（例如 `commonMain`、`webMain` 和 `jsMain`）中的 npm 声明。由于 `package.json` 字段中每个软件包只能列出一次，插件会按以下规则合并重复声明：

* 完全相同的声明将进行去重。
* 像 `file:`、`git:` 或 tarball URL 等位置说明符无法合并，因此插件会在单个诊断信息中报告它们，列出每个冲突及其所在的源集。

有关更多信息，请参阅 [npm 依赖项](js-project-setup.md#npm-dependencies)。

### 新的默认 Node.js 版本 {id="new-default-node-js-version"}
<secondary-label ref="js"/>

对于 Kotlin/JS 项目，Kotlin Gradle 插件会自动在主机上下载并安装 Node.js 环境。到目前为止，它默认使用 Node.js 24.16.0。该版本捆绑了受[证书安全事件](https://emudhra.com/en/post/certificate-security-incident)影响的 eMudhra 根证书，导致构建最终信任了已泄露的证书。

从 Kotlin 2.5.0 开始，插件默认使用 Node.js 24.22.1，该版本不再包含受影响的证书。无需进行额外更改：更新到 Kotlin 2.5.0 后，您的项目将自动采用新的默认版本。

如果您需要其他 Node.js 版本，仍然可以为子项目或整个项目[显式设置](js-project-setup.md#change-node-js-version)。

### 新的 Node.js 工具链配置支持 {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了 Node.js 工具链，这是 Kotlin Gradle 插件下载和安装 Node.js 的新方式。该工具链在整个构建共享的 Gradle 构建服务中运行，具备以下特点：

* 直接从 [Node.js 官方网站](https://nodejs.org/dist)下载 Node.js 发行版，无需配置 Gradle 仓库。
* 将发行版安装在 Kotlin 用户主目录中，默认位于 `~/.kotlin/toolchains/nodejs`。每个版本和平台仅下载一次发行版。机器上的所有构建（包括并行运行的构建）均可复用相同的发行版。
* 仅当任务需要 Node.js 可执行文件时才进行安装设置。

此前，插件通过根项目设置 Node.js：子项目在配置阶段使用它，并通过插件动态添加和移除的临时 Ivy 仓库将发行版作为依赖项进行解析。这种设计破坏了隔离项目机制，并与集中式仓库声明发生冲突。

#### 启用 Node.js 工具链 {id="enable-the-node-js-toolchain"}

若要启用 Node.js 工具链，请在 `settings.gradle.kts` 文件中应用 `org.jetbrains.kotlin.ecosystem` 设置插件，并显式注册工具链服务。

由于 Node.js 工具链 DSL 处于 [Experimental](components-stability.md#stability-levels-explained) 阶段，需使用 `@OptIn(ExperimentalNodeJsToolchainDsl::class)` 进行选择启用：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // 启用基于下载的默认服务
        }
    }
}
```

若要从自定义镜像下载 Node.js，请配置 `downloadBaseUrl` 属性：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

若要使用主机上已安装的 Node.js 实例（例如在离线构建中），请选择预安装服务。如果您未设置显式路径，插件将使用 `PATH` 中的 `node`：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

工具链配置仅在构建级别可用，因此子项目无法声明有冲突的工具链选项。如果您之前为了权衡而使用 `repositoriesMode = PREFER_SETTINGS` 手动声明了 Ivy 仓库，现在可以将其移除。

在您启用该工具链之前，项目将继续使用之前的根项目设置方式。`NodeJsEnvSpec` 设置（例如 `version` 和 `download = false`）将继续适用于 Kotlin/JS 和 Kotlin/Wasm 目标。

#### 选择 Node.js 版本 {id="select-a-node-js-version"}

Kotlin 2.5.0 添加了 `kotlin.defaultNodeJsVersion` Gradle 属性，可同时为 Node.js 工具链和原有的根项目设置更改默认 Node.js 版本：

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

Node.js 工具链目前会忽略 `NodeJsEnvSpec.version` 设置（原机制仍支持该设置）。在未来的版本中，我们计划允许按操作选择 Node.js 版本。例如，一个版本用于解析 npm 依赖项，另一个版本用于运行测试。

有关更多信息，请参阅 [Node.js 工具链配置支持](js-project-setup.md#node-js-toolchain-provisioning)。
欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) 中提供您的反馈。

### 实现挂起函数接口的新诊断信息 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

在 Kotlin/JS 中，类可以实现挂起函数接口：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

此类代码可以成功编译，但在 JavaScript 中并未得到完全支持。如果您将实例向上转型为挂起函数接口，JavaScript 会将该值视为普通函数，调用时将在运行时抛出 `TypeError`：

```kotlin
suspend fun execute(task: suspend () -> Unit) {
    // 抛出 TypeError: task is not a function
    task()
}

suspend fun main() {
    // 将 BackgroundTask 向上转型为 suspend () -> Unit
    execute(BackgroundTask())
}
```

为了在编译时暴露出这一限制，Kotlin 2.5.0 引入了一项诊断功能，对每个实现挂起函数接口的 Kotlin/JS 类报告警告。

但是，直接调用该实例而不将其转换为挂起函数接口是合法的，并且可以按预期工作：

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正常工作
    task()         // 正常工作
}
```

由于编译器会对所有类似情况报告诊断信息，因此如果您确信自己的使用场景不涉及类型转换，可以抑制该警告：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

否则，请改用带有常规方法的普通类或挂起 lambda 表达式。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) 中提供您的反馈。

### 新的 TypeScript 生成架构 {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

在 Kotlin 2.5.0 中，我们重构了 TypeScript 的生成机制。它现在使用单独的 Analysis API，而不是直接从 JS IR 编译器生成声明。这一改进带来了两项新功能：

* [将 Kotlin 类型别名导出到 TypeScript](#export-kotlin-type-aliases-to-typescript)
* [将 KDoc 注释导出到 TypeScript 声明文件](#export-of-kdoc-comments-to-typescript-declaration-files)

新的 TypeScript 架构默认启用。如果您遇到任何问题，可以在 `gradle.properties` 文件中添加以下内容将其禁用：

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

如果禁用新的 TypeScript 生成架构，KDoc 和类型别名导出功能将不可用。

#### 将 Kotlin 类型别名导出到 TypeScript {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

只要[类型别名](type-aliases.md)所指向的类型是可导出的，您现在就可以为其添加 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 注解。编译器会生成匹配的 TypeScript 类型别名，从而使您可以在 Kotlin 和 TypeScript 中使用相同的简短名称，而不必重复书写冗长的底层类型：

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

有关更多信息，请参阅 [`@JsExport` 注解](js-to-kotlin-interop.md#jsexport-annotation)。

#### 将 KDoc 注释导出到 TypeScript 声明文件 {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了一个选项，用于将 [KDoc](kotlin-doc.md) 注释从导出的 Kotlin 声明复制到生成的 `.d.ts` 声明文件中。

以前，在生成声明文件期间所有文档注释都会丢失，因此导出的 API 在 TypeScript 中没有任何说明。启用新选项后，TypeScript 库用户可以在其 IDE 中看到与 Kotlin 用户相同的说明、形参解释以及示例。

若要选择启用，请在 `build.gradle.kts` 文件中添加 `-Xexport-kdoc` 编译器选项：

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

生成 `.d.ts` 声明文件时，文档现在得以保留：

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

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) 中提供您的反馈。

### 支持转换为绝对不可为 null 的类型 {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 现在在 Kotlin/JS 中支持转换为[绝对不可为 null 的类型](generics.md#definitely-non-nullable-types)（例如 `T & Any`），使此行为与 Kotlin/JVM 和 Kotlin/Native 保持一致。

此前，当您将 `null` 转换为任何不可为 null 的类型时，Kotlin/JS 会抛出 `ClassCastException`，导致通用代码在 JS 上的行为有所不同。现在，转换 `null` 值失败将抛出 `NullPointerException`：

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // 抛出 NullPointerException
    castToNonNull<String?>(null)
}
```

新行为默认启用。这是一项重大变更（breaking change），请更新针对此类转换捕获 `ClassCastException` 的代码。

### 将类型导出为 TypeScript `unknown` {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 允许编译器在 `.d.ts` 声明文件中为 `dynamic`、`Any` 和隐式导出的类型生成 TypeScript 的 [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 类型，从而提高类型安全性。

以前，此类声明在 TypeScript 端显示为 `any`，这会禁用类型检查并掩盖不安全的使用方式。使用 `unknown` 类型后，TypeScript 要求用户在使用前缩小（narrow）取值范围，从而使错误在编译期而非运行时暴露出来。

若要选择启用，请在 `build.gradle.kts` 文件中添加 `-Xdts-use-unknown-instead-any` 编译器选项：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xdts-use-unknown-instead-any")
        }
    }
}
```

例如，考虑以下带有 `@JsExport` 注解的 Kotlin 声明：

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

它现在将生成如下 TypeScript 声明：

```typescript
// TypeScript
declare function parseConfig(raw: unknown): NonNullable<unknown>;
```

由于此更改会影响生成的声明，库用户可能需要添加显式类型检查。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) 中提供您的反馈。

### 整数除零检查 {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 引入了针对整数除零的新检查，使该操作抛出 `ArithmeticException` 错误。这使得该行为与 Kotlin/JVM 和 Kotlin/Native 编译器处理此类情况的方式保持一致。

此前，Kotlin/JS 在除以零时会静默返回 `0`，因为 JavaScript 将 `1 / 0` 计算为 `Infinity`，编译器随后使用位运算截断了结果。因此，通用代码在 JS 上可能会产生不同的结果，且错误不易被察觉。

这项新检查处于 [Experimental](components-stability.md#stability-levels-explained) 阶段。若要选用，请在 `build.gradle.kts` 文件中添加 `-Xinteger-division-check` 编译器选项：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xinteger-division-check")
        }
    }
}
```

该检查会为每次整数除法添加比较，因此会带来少量运行时开销。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) 中提供您的反馈。

## Gradle {id="gradle"}

Kotlin 2.5.0 完全兼容 Gradle 8.14 至 9.8.1。您也可以使用更高版本直到最新的 Gradle 发布版本。但请注意，这样做可能会导致弃用警告，并且某些新的 Gradle 功能可能无法正常工作。

### 最低支持的 AGP 版本提升至 8.8.2 {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

从 Kotlin 2.5.0 开始，支持的最低 Android Gradle 插件版本为 8.8.2。

### 新的 Kotlin 设置插件 {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了适用于 Gradle 的全新 Kotlin 设置插件。该插件简化了在父 Gradle 项目和子项目之间配置通用设置的过程。

初始版本仅支持实验性的 [Node.js 工具链服务](#new-node-js-toolchain-provisioning)。未来的 Kotlin 版本将增加对更多功能的支持。

要使用 Kotlin 设置插件，请将以下内容添加到 `settings.gradle(.kts)` 文件中：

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

### 未使用的返回值检查器的新 DSL 属性 {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0 引入了 `returnValueCheckerMode` 和 `returnValueCheckerModeForTests` 这两个 Gradle DSL 属性，用于配置[未使用的返回值检查器](unused-return-value-checker.md)。

`returnValueCheckerMode` 属性控制检查器在主要源集（main source sets）中使用的模式。您可以使用 `returnValueCheckerModeForTests` 分别为非主要源集配置检查器。例如，在大型项目中引入该检查器时，您可以先在测试中将其禁用。

如果未设置 `returnValueCheckerModeForTests` 属性，它将继承 `returnValueCheckerMode` 属性的值。

若要更改检查器使用的模式，请将以下内容添加到 `build.gradle.kts` 文件中：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 为主要源集使用 full 模式
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // 为非主要源集禁用检查器
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## 构建工具 API (Build Tools API) {id="build-tools-api"}

在 Kotlin 2.5.0 中，Kotlin Gradle 插件针对 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元数据目标默认使用构建工具 API (BTA)。BTA 还会在整个构建会话期间保留编译器缓存。

### 默认启用 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元数据 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

在 Kotlin 2.4.20 中，BTA [已开始支持 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元数据](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)。

在 Kotlin 2.5.0 中，Kotlin Gradle 插件中的 Kotlin/JS、Kotlin/Wasm 和 Kotlin 元数据目标现已默认使用 BTA。

如果此项更改给您带来了任何问题，可以通过以下 Gradle 属性分别禁用各个目标：

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### 编译器缓存在整个构建会话期间保持留存 {id="compiler-caches-persist-for-the-entire-build-session"}

从 Kotlin 2.5.0 开始，BTA（以及 Kotlin Gradle 插件）会在整个构建会话期间保留编译器缓存。此前，它会在会话内的每次构建操作之后将其清除。

此更改可以加快编译速度，但在构建会话期间会稍微增加内存消耗。在我们对 Ktor 项目进行的基准测试中，此项更改使编译速度提高了 5–10%：平均耗时 20 秒，而之前为 22 秒。该基准测试运行了除 Kotlin/Native 任务之外的所有 `compile*` 任务，因为 Kotlin/Native 不使用 Kotlin 守护进程。

如果您的项目因此面临内存压力，请[增加 Kotlin 守护进程的堆大小](kotlin-daemon.md#memory-management)。

如果遇到任何问题，请在 [YouTrack](https://kotl.in/issue) 中进行报告。

## Kotlin 编译器 {id="kotlin-compiler"}

Kotlin 2.5.0 对 `klib` 编译期间的函数内联带来了更多改进，并提升了类型推断性能。

### klib 编译期间一致的跨模块函数内联 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0 在 `klib` 编译期间启用了[在 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 之间一致的模块内函数内联](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)。在不同 Kotlin 平台之间实现一致的函数内联有助于更轻松地维持兼容性保证。

Kotlin 2.4.0 还引入了对 `klib` 编译期间**跨模块**内联的支持，确保项目中的所有内联函数都能得到一致的内联。Kotlin 2.5.0 默认启用了跨模块内联。

如果您在使用此功能时遇到非预期问题，可以使用以下命令行编译器选项将其禁用：

```bash
-Xklib-ir-inliner=disabled
```

欢迎在 [YouTrack](https://kotl.in/issue) 中分享您的反馈并报告任何问题。

### 适用于 Gradle 和 Maven 项目的编译器引用索引 {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

从 Kotlin 2.5.0 开始，Kotlin Gradle 和 Maven 插件默认生成编译器引用索引 (CRI)。该索引使 IntelliJ IDEA 中的搜索功能在大型代码仓库中更加高效，显著缩短了耗时最长的搜索所用的时间。

此前，为了查找某个声明的用例，IntelliJ IDEA 会分析项目中包含该声明名称的每个文件。搜索还会涵盖引用具有相同名称的其他无关声明的文件。现在，Kotlin 编译器会在构建期间记录哪些文件引用了哪些声明，并将这些数据保存为 CRI。IntelliJ IDEA 利用该索引从搜索范围中排除不可能包含用例的文件。这不会影响搜索结果，但可以大幅加快搜索速度。根据我们的基准测试，搜索时间最多可缩短 78.7%，具体取决于项目规模。

Kotlin 仅针对 Kotlin/JVM 编译支持生成 CRI。除在 CI 上运行的构建外，该功能默认启用。因此，在多平台项目中，CRI 的覆盖范围仅限于 JVM 目标。在 Maven 项目中，生成 CRI 还需要[增量编译](maven-kotlin-compiler.md#enable-incremental-compilation)。

若要显式启用或禁用 CRI 生成，请将 `kotlin.compiler.generateCompilerRefIndex` Gradle 属性设置为 `true` 或 `false`。

### 提升类型推断性能 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0 通过减少类型推断期间生成的约束数量，提高了编译器性能。此前，复杂的泛型代码可能会生成过多的约束，导致编译或 IDE 分析假死。此项变更可能会在某些边缘情况下影响类型推断，特别是涉及构建器推断（builder inference）或带有异常边界的复杂平台类型时。因此，编译器可能会推断出不同的类型、选择不同的重载或报告不同的诊断信息。这些差异是此项改进预期之内的调整。

该功能默认启用。若要恢复以前的类型推断行为，请使用 `-XXLanguage:-EliminateSecondKindIncorporation` 编译器选项。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) 中提供您的反馈。

## Kotlin 编译器插件 {id="kotlin-compiler-plugins"}

Kotlin 2.5.0 改进了 Lombok 编译器插件对 Kotlin 类的支持，并在 kapt 插件中引入了实验性的直接生成 Java 存根方案。

### Lombok：改进了对 Kotlin 类的支持 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0 扩展了 Lombok 编译器插件对 Kotlin 类的支持，使该插件更接近 [Beta](components-stability.md#stability-levels-explained) 稳定性状态，具体包括：

* **单个 Kotlin 类上的多个注解**：现在可以在同一个 Kotlin 类上组合使用多个 Lombok 注解。如果多个注解在伴生对象中生成声明，插件会将它们合并到单个伴生对象中。
* **在 Kotlin 类上强制执行访问级别**：`AccessLevel.PROTECTED`（例如在 `@Log` 或 `@NoArgsConstructor` 上）现在映射到 Kotlin 的 `protected` 可见性，确保生成的声明仅在带注解的类及其子类中可访问。由于 Kotlin 没有包私有（package-private）可见性，使用 `AccessLevel.MODULE` 或 `AccessLevel.PACKAGE` 现在会报告编译器错误。
* **兼容 Java 的 `@EqualsAndHashCode` 语义**：
  * **使用 `canEqual()` 的对称层次结构相等性**：对于 open、abstract 和 sealed 类，以及超类型不是 Any 的类，插件会在 `equals()` 和 `hashCode()` 之外生成 `canEqual()` 函数，从而使相等性检查在各个子类之间保持对称。
  * **区分 null 的哈希**：生成的 `hashCode()` 函数会为 null 属性分配专用的常量，防止与诸如 0 或空字符串等零哈希值发生哈希冲突。
* **支持 `lombok.fieldDefaults.defaultPrivate`**：在 `lombok.config` 配置文件中将 `lombok.fieldDefaults.defaultPrivate` 选项设置为 `true` 时，插件会将没有显式可见性修饰符的 Java 字段视为 private，以便 Kotlin 代码通过生成的 getter 和 setter 访问它们。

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

这些更新建立在 Kotlin 2.4.20 的变更之上，后者引入了对直接在 Kotlin 类上应用 Lombok 注解的支持，包括：

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* 来自 `lombok.extern` 软件包的日志记录器注解（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2` 和 `@XSlf4j`）

有关更多详细信息和配置选项，请参阅 [Lombok 插件文档](lombok.md)。

### kapt：生成 Java 存根的新方案 {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

为了生成 Java 存根，[kapt](kapt.md) 编译器插件目前使用 JCTree API 作为中间表示。该 API 不能保证向后兼容性，并且使正确存根（特别是对于类型）的生成变得复杂。

Kotlin 2.5.0 引入了一种直接写入 Java 源文件的新存根生成方案。若要体验新的直接生成方案，请配置 `stubGenerationScheme` 选项：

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

新选项处于 [Experimental](components-stability.md#stability-levels-explained) 阶段，JCTree 方案仍为默认方案。在未来的版本中，我们计划将 `direct` 作为默认方案，并逐步弃用 `JCTree` 依赖项。

欢迎在我们的问题跟踪器 [YouTrack](https://kotl.in/issue) 中提供您的反馈。

## 重大变更与弃用 {id="breaking-changes-and-deprecations"}

本节重点介绍重要的重大变更和弃用。有关完整概述，请参阅我们的[兼容性指南](compatibility-guide-25.md)。

* Kotlin 2.5.0 引入了编译错误，作为将运行 Kotlin 编译器所需的最低 JDK 版本从 JDK 8 提升到 JDK 17 的下一步行动。我们提高最低要求的 JDK 版本是为了加快开发速度，并允许编译器使用需要较新 Java 版本的新库。JDK 17 具有较长的支持周期，有助于我们保持与更高版本 Gradle 和 Maven 的兼容性。您可以使用 `-Xallow-pre-17-runtime-jdk` 编译器选项绕过此错误。在 Kotlin 2.5.20 中当 JDK 17 成为强制要求时，该选项将被移除。

  如果您在升级项目时遇到困难，请在 [YouTrack](https://kotl.in/issue) 上分享您的经验，或直接在 Kotlin Slack 上与开发者联系。[申请加入](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 频道。
* 从 Kotlin 2.5.0 开始，[GitHub Releases](https://github.com/jetbrains/kotlin/releases) 和 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上的 Kotlin/Native 预构建归档遵循相同的命名约定：`kotlin-native-prebuilt-<version>-<platform>`。从 Kotlin 2.6.0 开始，Kotlin/Native 将专门使用此命名约定。请更新直接从 GitHub 下载这些构件的所有脚本以使用新的归档名称。
* 从 Kotlin 2.5.0 开始，编译器[不再支持 `-language-version=2.0` 或 `-language-version=2.1`](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* 从 Kotlin 2.5.0 开始，与 Android Gradle 插件 (AGP) 的直接集成已被无条件弃用。无论您使用哪个 AGP 版本（包括 AGP 8.x），都会看到弃用警告：
  * 如果您使用的是 `kotlin-android` 插件，请更新到 AGP 9.0 或更高版本，并改用其[内置的 Kotlin 支持](https://developer.android.com/build/migrate-to-built-in-kotlin)。
  * 在 Kotlin Multiplatform 项目中，如果您将 `androidTarget` 块与 `com.android.application` 和 `com.android.library` 插件结合使用，请更新到 AGP 9.0 或更高版本。对于库模块，请迁移到 [Google 的 Android 目标插件](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)，并将 `androidTarget` 块重命名为 `android`。
* 在 Kotlin 2.5.0 中，编译器会对 Kotlin/Wasm 外部接口中的伴生对象报告单独的 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` 错误。如果您曾针对伴生对象抑制了 `NESTED_CLASS_IN_EXTERNAL_INTERFACE`，请将抑制项更改为 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE`。引用此类伴生对象会生成一个空的 JavaScript 对象。若要保留此行为，请使用 `@JsName("Object")` 注解该接口。
* `watchosArm32` Kotlin/Native 目标的弃用级别已提升为错误。
* 编译器现在在处理已弃用的 `macosX64`、`tvosX64` 和 `watchosX64` 目标时会发出错误。
* 从 Kotlin 2.5.0 开始，Android NDK 目标 `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86` 和 `androidNativeX64` [已被弃用](compatibility-guide-25.md#deprecate-android-ndk-targets)。它们已经有一段时间没有积极开发，且用户群体较小。我们计划逐步弃用所有 Android NDK 目标，并最终在 Kotlin 2.5.0–2.6.0 发布周期中移除对它们的支持。
* 从 Kotlin 2.5.0 开始，编译器不再使用早于 1.6.0 的编译器版本生成的 `klib` 构件（ABI 版本 1.5.0 及更早版本）。如果您的项目依赖于此类构件，请更新该库或使用受支持的编译器版本重新编译它。

  此更改不会影响兼容性保证：基于 klib 的编译器（Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm）仍然保证对编译器版本 1.9.20 及更高版本的 [`klib` 构件向后兼容](kotlin-evolution-principles.md#kotlin-klib-binaries)。

## 安全漏洞修复 {id="security-vulnerability-fixes"}

> 若要在一个地方集中跟踪 Kotlin 及其生态系统中的安全修复，请订阅新的 [Kotlin 安全简报](https://kotlinlang.org/security-newsletter/)。
> 有关更多信息，请参阅我们的[博文](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)。
>
{style="note"}

截至 Kotlin 2.5.0：

* 我们修复了四个安全问题。有关更多信息，请参阅[安全公告](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)。我们通常会在发布日期后几天发布安全公告。
* 我们更新了七个第三方依赖项以解决已知漏洞。有关更多信息，请参阅 [GitHub 上的发布说明](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)。

## 文档更新 {id="documentation-updates"}

我们在 Kotlin 生态系统中进行了以下文档变更：

* [使用 Kotlin Toolchain 创建并发布 Kotlin Multiplatform 应用程序](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html) —— 按照新教程构建并发布多平台应用程序。
* [将 Jetpack Compose 应用迁移到 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html) —— 按照更新后的教程使用 AGP 9.1.1 迁移您的 Android 应用程序。
* Compose Multiplatform 更新：
  * [显示 PDF 文件](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) —— 了解如何在 Compose Multiplatform 应用程序中渲染 PDF 文档。
  * [共享内容](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) —— 了解如何使用各个平台的原生共享功能从应用程序中共享内容。
  * [WebGL 互操作性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) —— 探索如何将 WebGL 内容与 Web 版 Compose Multiplatform 结合使用。
  * [通过 AppCDS 和 AOT 改善启动时间](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot) —— 利用 AppCDS 和 Ahead-Of-Time (AOT) 编译加快桌面应用程序的启动速度。
  * 调整 Compose 视图大小以自适应其内容 —— 了解将 Compose 视图嵌入 [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) 或 [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) 时如何自动调整其大小。
  * [选项卡导航与键盘聚焦](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) —— 了解如何在桌面版 Compose Multiplatform 中管理键盘焦点和选项卡导航。
  * [图像与应用内图标](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) —— 了解如何在桌面版 Compose Multiplatform 中处理图像和图标。
* [Kotlin 后端开发常见问题解答](jvm-backend-faq.md) —— 查找有关使用 Maven 构建、测试和交付 Kotlin 后端应用程序的常见问题解答。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) 和 [`kotlin-spring`](kotlin-spring-plugin.md) 编译器插件 —— 了解如何为 JPA 和 Spring 配置 Kotlin 项目。
* [在 Kotlin 中调用 Java](java-interop.md) —— 根据最新的指南了解如何从 Kotlin 调用 Java 代码。
* [Kotlin 与 AI](kotlin-with-ai.md) —— 了解如何使用 Kotlin 构建 AI 驱动的应用程序，以及如何使用 AI 辅助 Kotlin 开发。
* [用于 Kotlin 开发的 AI 工具](ai-for-development.md) —— 探索用于交互式开发、AI Agent 以及大规模 Agent 编排的 AI 工具，包括 JetBrains Air。
* [Kotlin AI 技能](kotlin-ai-skills.md) —— 使用可复用的指令帮助 AI Agent 更可靠地执行 Kotlin 专有任务。
* [使用 Swift 导出与 Swift 互操作](native-swift-export.md) —— 探索最新的 Swift 导出功能，了解如何以符合习惯用法的方式从 Swift 调用 Kotlin 代码。
* [设置 Kotlin/JS 项目](js-project-setup.md) 与 [在 Kotlin/JS 中运行测试](js-running-tests.md) —— 了解如何配置浏览器并使用新的浏览器测试 DSL。
* [Kotlin/JS 编译器功能](js-ir-compiler.md) —— 了解 Kotlin/JS 编译器如何针对性能、体积和开发速度优化您的代码。
* [反射](reflection.md) —— 了解如何在运行时检查程序的结构，以读取属性、调用函数和创建实例。
* [枚举类](enum-classes.md) —— 了解何时以及如何使用 Kotlin 枚举类。
* [异步控制流与挂起函数](async-programming.md) —— 探索异步控制流的不同实现方式，了解挂起函数如何让您以顺序风格表达异步逻辑。
* [协程与 Flow – 教程](coroutines-and-flows-tutorial.md) —— 在学习 Kotlin 协程和 Flow 基础知识的同时，创建一个文章加载应用程序。
* [KSP 如何对 Kotlin 代码建模](ksp-kotlin-model.md) —— 探索 KSP 如何将源代码表示为处理程序可以遍历的符号层次结构。
* 序列化格式 —— 了解如何创建[自定义序列化格式](https://kotlinlang.org/docs/serialization-custom-formats.html)以及如何使用 [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) 和 [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) 格式。
* Ktor 更新：
  * [HTTP/3 支持](https://ktor.io/docs/server-http3.html) —— 了解如何通过 HTTP/3 提供 Ktor 应用程序服务。
  * [类型安全身份验证](https://ktor.io/docs/server-typed-auth.html) 与 [类型安全会话身份验证](https://ktor.io/docs/server-typed-session-auth.html) —— 了解如何使用类型安全的身份验证 API 保护路由。
  * [类型安全 OAuth 2.0 流程](https://ktor.io/docs/server-oauth2-flows.html) —— 在 Ktor 服务器中使用类型安全的 API 实现 OAuth 2.0 流程。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) —— 了解如何在 Ktor 中使用 OpenID Connect 对用户进行身份验证。
* Exposed 更新：
  * [从 JDBC DAO 迁移到 R2DBC DAO](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html) —— 了解如何将 DAO 代码从 JDBC 迁移到 R2DBC。
  * [DAO CRUD 操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) —— 在 DAO 主题中查阅与 JDBC 并列的 R2DBC 专有示例。