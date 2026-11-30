[//]: # (title: Kotlin 1.8.20 的最新变化)

<web-summary>阅读 Kotlin 1.8.20 发布说明，涵盖全新语言功能、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及对 Gradle 和 Maven 的构建工具支持。</web-summary>

_[发布日期：2023 年 4 月 25 日](releases.md#release-history)_

Kotlin 1.8.20 现已发布，以下是本次更新的一些主要亮点：

* [全新的 Kotlin K2 编译器更新](#new-kotlin-k2-compiler-updates)
* [全新的实验性 Kotlin/Wasm 目标平台](#new-kotlin-wasm-target)
* [Gradle 中默认启用全新的 JVM 增量编译](#new-jvm-incremental-compilation-by-default-in-gradle)
* [Kotlin/Native 目标平台更新](#update-for-kotlin-native-targets)
* [Kotlin Multiplatform 中 Gradle 复合构建预览](#preview-of-gradle-composite-builds-support-in-kotlin-multiplatform)
* [改进 Xcode 中 Gradle 错误的输出](#improved-output-for-gradle-errors-in-xcode)
* [标准库中对 AutoCloseable 接口的实验性支持](#support-for-the-autocloseable-interface)
* [标准库中对 Base64 编码的实验性支持](#support-for-base64-encoding)

你也可以通过以下视频简要了解这些变更：

<video src="https://www.youtube.com/v/R1JpkpPzyBU" title="Kotlin 1.8.20 的最新变化"/>

> 有关 Kotlin 发布周期的信息，请参阅 [Kotlin 发布流程](releases.md)。
>
{style="tip"}

## IDE 支持 {id="ide-support"}

支持 1.8.20 的 Kotlin 插件适用于：

| IDE            | 支持的版本                     |
|----------------|-------------------------------|
| IntelliJ IDEA  | 2022.2.x, 2022.3.x,  2023.1.x |
| Android Studio | Flamingo (222)                |

> 为了正确下载 Kotlin 工件与依赖项，请[配置 Gradle 设置](#configure-gradle-settings)以使用 Maven Central 仓库。
>
{style="warning"}

## 全新的 Kotlin K2 编译器更新 {id="new-kotlin-k2-compiler-updates"}

Kotlin 团队正在持续推进 K2 编译器的稳定化。正如在 [Kotlin 1.7.0 公告](whatsnew17.md#new-kotlin-k2-compiler-for-the-jvm-in-alpha)中提到的，该功能仍处于 **Alpha** 阶段。本次发布在通往 [K2 Beta](https://youtrack.jetbrains.com/issue/KT-52604) 的道路上带来了进一步的改进。

从 1.8.20 版本开始，Kotlin K2 编译器：

* 提供了序列化插件的预览版本。
* 为 [JS IR 编译器](js-ir-compiler.md)提供了 Alpha 支持。
* 引入了未来的[新语言版本 Kotlin 2.0](https://blog.jetbrains.com/kotlin/2023/02/k2-kotlin-2-0/)。

通过以下视频详细了解新编译器及其优势：

* [每个人都必须了解的全新 Kotlin K2 编译器](https://www.youtube.com/watch?v=iTdJJq_LyoY)
* [全新 Kotlin K2 编译器：专家解析](https://www.youtube.com/watch?v=db19VFLZqJM)

### 如何启用 Kotlin K2 编译器 {id="how-to-enable-the-kotlin-k2-compiler"}

要启用并测试 Kotlin K2 编译器，请使用以下编译器选项指定新语言版本：

```bash
-language-version 2.0
```

你可以在 `build.gradle(.kts)` 文件中进行配置：

```kotlin
kotlin {
   sourceSets.all {
       languageSettings {
           languageVersion = "2.0"
       }
   }
}
```

原先的 `-Xuse-k2` 编译器选项已被弃用。

> 新 K2 编译器的 Alpha 版本仅适用于 JVM 和 JS IR 项目。
> 目前尚不支持 Kotlin/Native 或任何多平台项目。
>
{style="warning"}

### 对新 K2 编译器留下您的反馈 {id="leave-your-feedback-on-the-new-k2-compiler"}

我们非常期待你的反馈！

* 直接在 Kotlin Slack 上向 K2 开发者提供反馈 – [获取邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)并加入 [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) 频道。
* 在[问题跟踪器](https://kotl.in/issue)中报告你在使用新 K2 编译器时遇到的任何问题。
* [启用 **发送使用情况统计信息** 选项](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，允许 JetBrains 收集关于 K2 使用情况的匿名数据。

## 语言 {id="language"}

随着 Kotlin 的持续发展，我们在 1.8.20 中为多项新语言功能引入了预览版本：

* [Enum 类 values 函数的现代化且高性能替代方案](#a-modern-and-performant-replacement-of-the-enum-class-values-function)
* [与数据类对称的数据对象（Data objects）](#preview-of-data-objects-for-symmetry-with-data-classes)
* [解除内联类中带函数体的二级构造函数的限制](#preview-of-lifting-restriction-on-secondary-constructors-with-bodies-in-inline-classes)

### Enum 类 values 函数的现代化且高性能替代方案 {id="a-modern-and-performant-replacement-of-the-enum-class-values-function"}

> 该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能随时被弃用或更改。需要显式选择加入（详见下文）。请仅用于评估目的。
> 欢迎在 [YouTrack](https://kotl.in/issue) 上向我们提供反馈。
>
{style="warning"}

枚举类具有合成的 `values()` 函数，该函数返回已定义枚举常量的数组。然而，使用数组可能会在 Kotlin 和 Java 中导致[潜在的性能问题](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md#examples-of-performance-issues)。此外，大多数 API 都使用集合，因此最终需要进行转换。为了解决这些问题，我们为枚举类引入了 `entries` 属性，建议使用它来替代 `values()` 函数。调用时，`entries` 属性会返回一个预先分配的已定义枚举常量不可变列表。

> `values()` 函数仍然受支持，但我们建议改用 `entries` 属性。
>
{style="tip"}

```kotlin
enum class Color(val colorName: String, val rgb: String) {
    RED("Red", "#FF0000"),
    ORANGE("Orange", "#FF7F00"),
    YELLOW("Yellow", "#FFFF00")
}

@OptIn(ExperimentalStdlibApi::class)
fun findByRgb(rgb: String): Color? = Color.entries.find { it.rgb == rgb }
```
{validate="false"}

#### 如何启用 entries 属性 {id="how-to-enable-the-entries-property"}

要试用此功能，请使用 `@OptIn(ExperimentalStdlibApi)` 选择加入，并启用 `-language-version 1.9` 编译器选项。在 Gradle 项目中，可以通过在 `build.gradle(.kts)` 文件中添加以下内容来实现：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

> 从 IntelliJ IDEA 2023.1 开始，如果你已选择加入该功能，相应的 IDE 代码检查会提示你从 `values()` 转换为 `entries` 并提供快速修复。
>
{style="tip"}

有关该提案的更多信息，请参阅 [KEEP 说明文档](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)。

### 与数据类对称的数据对象（Data objects）预览 {id="preview-of-data-objects-for-symmetry-with-data-classes"}

数据对象允许你声明具有单例语义以及清晰 `toString()` 表现形式的对象。在此代码片段中，你可以看到为对象声明添加 `data` 关键字如何提高其 `toString()` 输出的可读性：

```kotlin
package org.example
object MyObject
data object MyDataObject

fun main() {
    println(MyObject) // org.example.MyObject@1f32e575
    println(MyDataObject) // MyDataObject
}
```

特别是对于密封继承层次结构（如 `sealed class` 或 `sealed interface` 继承层次结构），`data object` 非常适用，因为它们可以方便地与 `data class` 声明配合使用。在该代码片段中，将 `EndOfFile` 声明为 `data object` 而不是普通 `object`，意味着它将获得美观的 `toString`，无需手动重写。这样就与附带的数据类定义保持了对称性。

```kotlin
sealed interface ReadResult
data class Number(val number: Int) : ReadResult
data class Text(val text: String) : ReadResult
data object EndOfFile : ReadResult

fun main() {
    println(Number(7)) // Number(number=7)
    println(EndOfFile) // EndOfFile
}
```

#### 数据对象的语义 {id="semantics-of-data-objects"}

自 [Kotlin 1.7.20](whatsnew1720.md#improved-string-representations-for-singletons-and-sealed-class-hierarchies-with-data-objects) 中首次推出预览版以来，数据对象的语义得到了完善。编译器现在会自动为它们生成一系列便利函数：

##### toString {id="tostring"}

数据对象的 `toString()` 函数返回该对象的简单名称：

```kotlin
data object MyDataObject {
    val x: Int = 3
}

fun main() {
    println(MyDataObject) // MyDataObject
}
```

##### equals 与 hashCode {id="equals-and-hashcode"}

`data object` 的 `equals()` 函数确保所有类型为你所声明的 `data object` 的对象都被视为相等。在大多数情况下，你在运行时只会拥有数据对象的一个单例（毕竟 `data object` 声明的是单例）。然而，在边缘情况下，即运行时生成了同一类型的另一个对象（例如，通过 `java.lang.reflect` 的平台反射，或者使用在底层调用该 API 的 JVM 序列化库），这可确保这些对象仍被视为相等。

请确保仅对 `data object` 进行结构比较（使用 `==` 运算符），切勿进行引用比较（`===` 运算符）。这有助于避免运行时存在多个数据对象实例时出现的陷阱。以下代码片段演示了这种特定的边缘情况：

```kotlin
import java.lang.reflect.Constructor

data object MySingleton

fun main() {
    val evilTwin = createInstanceViaReflection()

    println(MySingleton) // MySingleton
    println(evilTwin) // MySingleton

    // 即使某个库强制创建了 MySingleton 的第二个实例，其 `equals` 方法仍返回 true：
    println(MySingleton == evilTwin) // true

    // 切勿通过 === 比较数据对象。
    println(MySingleton === evilTwin) // false
}

fun createInstanceViaReflection(): MySingleton {
    // Kotlin 反射不允许实例化数据对象。
    // 这里“强制”创建了一个新的 MySingleton 实例（即通过 Java 平台反射）
    // 请不要在实际项目中这样做！
    return (MySingleton.javaClass.declaredConstructors[0].apply { isAccessible = true } as Constructor<MySingleton>).newInstance()
}
```

生成的 `hashCode()` 函数的行为与 `equals()` 函数一致，因此 `data object` 的所有运行时实例都具有相同的哈希码。

##### 数据对象不生成 copy 和 componentN 函数 {id="no-copy-and-componentn-functions-for-data-objects"}

虽然 `data object` 和 `data class` 声明经常一起使用且具有某些相似之处，但有部分函数是不会为 `data object` 生成的：

因为 `data object` 声明旨在用作单例对象，所以不会生成 `copy()` 函数。单例模式将类的实例化限制为单个实例，若允许创建该实例的副本将会破坏该限制。

此外，与 `data class` 不同，`data object` 不包含任何数据属性。由于尝试对此类对象进行析构毫无意义，因此不会生成 `componentN()` 函数。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-4107) 上向我们提供有关此功能的反馈。

#### 如何启用数据对象预览 {id="how-to-enable-the-data-objects-preview"}

要试用此功能，请启用 `-language-version 1.9` 编译器选项。在 Gradle 项目中，可以通过在 `build.gradle(.kts)` 文件中添加以下内容来实现：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### 解除内联类中带函数体的二级构造函数限制预览 {id="preview-of-lifting-restriction-on-secondary-constructors-with-bodies-in-inline-classes"}

> 该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。它可能随时被弃用或更改。
> 需要显式选择加入（详见下文）。请仅用于评估目的。欢迎在 [YouTrack](https://kotl.in/issue) 上向我们提供反馈。
>
{style="warning"}

Kotlin 1.8.20 解除了在[内联类](inline-classes.md)中使用带函数体的二级构造函数的限制。

内联类过去只允许使用没有 `init` 块或二级构造函数的公共主构造函数，以保持明确的初始化语义。因此，过去无法封装底层值或创建表示某些受约束值的内联类。

这些问题在 Kotlin 1.4.30 解除对 `init` 块的限制时得到了部分解决。现在我们更进一步，在预览模式下允许带函数体的二级构造函数：

```kotlin
@JvmInline
value class Person(private val fullName: String) {
    // 自 Kotlin 1.4.30 起允许：
    init { 
        check(fullName.isNotBlank()) {
            "Full name shouldn't be empty"
        }
    }

    // 自 Kotlin 1.8.20 起提供预览：
    constructor(name: String, lastName: String) : this("$name $lastName") {
        check(lastName.isNotBlank()) {
            "Last name shouldn't be empty"
        }
    }
}
```

#### 如何启用带函数体的二级构造函数 {id="how-to-enable-secondary-constructors-with-bodies"}

要试用此功能，请启用 `-language-version 1.9` 编译器选项。在 Gradle 项目中，可以通过在 `build.gradle(.kts)` 中添加以下内容来实现：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

我们鼓励你试用此功能并在 [YouTrack](https://kotl.in/issue) 中提交所有反馈报告，以帮助我们在 Kotlin 1.9.0 中将其设为默认启用。

在[此 KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-classes.md) 中详细了解 Kotlin 内联类的演进。

## 全新的 Kotlin/Wasm 目标平台 {id="new-kotlin-wasm-target"}

Kotlin/Wasm（Kotlin WebAssembly）在此版本中进入[实验性阶段](components-stability.md#stability-levels-explained)。Kotlin 团队认为 [WebAssembly](https://webassembly.org/) 是一项极具前景的技术，并希望探索更好的方式供你使用它并享受 Kotlin 的所有优势。

WebAssembly 二进制格式独立于平台，因为它在其专属的虚拟机中运行。几乎所有现代浏览器都已支持 WebAssembly 1.0。要搭建运行 WebAssembly 的环境，只需启用 Kotlin/Wasm 所面向的实验性垃圾回收模式即可。你可以在此处找到详细说明：[如何启用 Kotlin/Wasm](#how-to-enable-kotlin-wasm)。

我们希望重点介绍全新 Kotlin/Wasm 目标平台的以下优势：

* 与 `wasm32` Kotlin/Native 目标平台相比编译速度更快，因为 Kotlin/Wasm 无需使用 LLVM。
* 得益于 [Wasm 垃圾回收](https://github.com/WebAssembly/gc)，与 `wasm32` 目标平台相比，它能更轻松地与 JS 进行互操作以及与浏览器集成。
* 与 Kotlin/JS 和 JavaScript 相比，应用程序启动可能更快，因为 Wasm 具有紧凑且易于解析的字节码。
* 与 Kotlin/JS 和 JavaScript 相比，应用程序运行时性能有所提升，因为 Wasm 是一种静态类型语言。

从 1.8.20 版本开始，你可以在实验性项目中使用 Kotlin/Wasm。
我们为 Kotlin/Wasm 开箱即用地提供了 Kotlin 标准库（`stdlib`）和测试库（`kotlin.test`）。
IDE 支持将在未来版本中添加。

[在此 YouTube 视频中详细了解 Kotlin/Wasm](https://www.youtube.com/watch?v=-pqz9sKXatw)。

### 如何启用 Kotlin/Wasm {id="how-to-enable-kotlin-wasm"}

要启用并测试 Kotlin/Wasm，请更新你的 `build.gradle.kts` 文件：

```kotlin
plugins {
    kotlin("multiplatform") version "1.8.20"
}

kotlin {
    wasm {
        binaries.executable()
        browser {
        }
    }
    sourceSets {
        val commonMain by getting
        val commonTest by getting {
            dependencies {
                implementation(kotlin("test"))
            }
        }
        val wasmMain by getting
        val wasmTest by getting
    }
}
```

> 查看[包含 Kotlin/Wasm 示例的 GitHub 仓库](https://github.com/Kotlin/kotlin-wasm-examples)。
>
{style="tip"}

要运行 Kotlin/Wasm 项目，你需要更新目标环境的设置：

<tabs>
<tab title="Chrome">

* 对于 109 版本：

  使用 `--js-flags=--experimental-wasm-gc` 命令行实参运行应用程序。

* 对于 110 或更高版本：

    1. 在浏览器中访问 `chrome://flags/#enable-webassembly-garbage-collection`。
    2. 启用 **WebAssembly Garbage Collection**。
    3. 重新启动浏览器。

</tab>
<tab title="Firefox">

对于 109 或更高版本：

1. 在浏览器中访问 `about:config`。
2. 启用 `javascript.options.wasm_function_references` 和 `javascript.options.wasm_gc` 选项。
3. 重新启动浏览器。

</tab>
<tab title="Edge">

对于 109 或更高版本：

使用 `--js-flags=--experimental-wasm-gc` 命令行实参运行应用程序。

</tab>
</tabs>

### 对 Kotlin/Wasm 留下您的反馈 {id="leave-your-feedback-on-kotlin-wasm"}

我们非常期待你的反馈！

* 在 Kotlin Slack 上直接向开发者提供反馈 – [获取邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)并加入 [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 频道。
* 在[此 YouTrack 工单](https://youtrack.jetbrains.com/issue/KT-56492)中报告你在使用 Kotlin/Wasm 时遇到的任何问题。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 1.8.20 引入了 [Java 合成属性引用的预览](#preview-of-java-synthetic-property-references)，并[在 kapt 存根生成任务中默认支持 JVM IR 后端](#support-for-the-jvm-ir-backend-in-kapt-stub-generating-task-by-default)。

### Java 合成属性引用预览 {id="preview-of-java-synthetic-property-references"}

> 该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能随时被弃用或更改。请仅用于评估目的。
> 欢迎在 [YouTrack](https://kotl.in/issue) 上向我们提供反馈。
>
{style="warning"}

Kotlin 1.8.20 引入了创建 Java 合成属性引用的能力，例如针对如下 Java 代码：

```java
public class Person {
    private String name;
    private int age;

    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }
}
```

Kotlin 一直允许你编写 `person.age`，其中 `age` 是一个合成属性。
现在，你还可以创建对 `Person::age` 和 `person::age` 的引用。同样的方式也适用于 `name`。

```kotlin
val persons = listOf(Person("Jack", 11), Person("Sofie", 12), Person("Peter", 11))
persons
    // 调用对 Java 合成属性的引用：
    .sortedBy(Person::age)
    // 通过 Kotlin 属性语法调用 Java getter：
    .forEach { person -> println(person.name) }
```
{validate="false"}

#### 如何启用 Java 合成属性引用 {id="how-to-enable-java-synthetic-property-references"}

要试用此功能，请启用 `-language-version 1.9` 编译器选项。
在 Gradle 项目中，可以通过在 `build.gradle(.kts)` 中添加以下内容来实现：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### kapt 存根生成任务默认支持 JVM IR 后端 {id="support-for-the-jvm-ir-backend-in-kapt-stub-generating-task-by-default"}

在 Kotlin 1.7.20 中，我们引入了[在 kapt 存根生成任务中对 JVM IR 后端的支持](whatsnew1720.md#support-for-the-jvm-ir-backend-in-kapt-stub-generating-task)。从本次发布开始，该支持将默认启用。你不再需要在 `gradle.properties` 中指定 `kapt.use.jvm.ir=true` 来启用它。
欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-49682) 上向我们提供关于此功能的反馈。

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.8.20 包含对受支持的 Kotlin/Native 目标平台的更改、与 Objective-C 的互操作性增强，以及对 CocoaPods Gradle 插件的改进等多项更新：

* [Kotlin/Native 目标平台更新](#update-for-kotlin-native-targets)
* [弃用旧版内存管理器](#deprecation-of-the-legacy-memory-manager)
* [支持带有 @import 指令的 Objective-C 头文件](#support-for-objective-c-headers-with-import-directives)
* [CocoaPods Gradle 插件支持仅链接（link-only）模式](#support-for-the-link-only-mode-in-cocoapods-gradle-plugin)
* [在 UIKit 中将 Objective-C 扩展导入为类成员](#import-objective-c-extensions-as-class-members-in-uikit)
* [在编译器中重新实现编译器缓存管理](#reimplementation-of-compiler-cache-management-in-the-compiler)
* [弃用 CocoaPods Gradle 插件中的 `useLibraries()`](#deprecation-of-uselibraries-in-cocoapods-gradle-plugin)
  
### Kotlin/Native 目标平台更新 {id="update-for-kotlin-native-targets"}
  
Kotlin 团队决定重新评估 Kotlin/Native 支持的目标平台列表，将其划分为不同层级（tiers），并从 Kotlin 1.8.20 开始弃用其中的一部分。有关受支持和已弃用目标平台的完整列表，请参阅 [Kotlin/Native 目标平台支持](native-target-support.md)部分。

以下目标平台已在 Kotlin 1.8.20 中被弃用，并将在 1.9.20 中移除：

* `iosArm32`
* `watchosX86`
* `wasm32`
* `mingwX86`
* `linuxArm32Hfp`
* `linuxMips32`
* `linuxMipsel32`

对于其余目标平台，现在根据其在 Kotlin/Native 编译器中的支持和测试程度划分为三个支持层级。目标平台可以调整至不同的层级。例如，我们将尽最大努力在未来为 `iosArm64` 提供全面支持，因为它对 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 至关重要。

如果你是库作者，这些目标平台层级可以帮助你决定在 CI 工具上测试哪些目标平台，以及跳过哪些目标平台。Kotlin 团队在开发官方 Kotlin 库（例如 [kotlinx.coroutines](coroutines-guide.md)）时也将采用相同的方法。

请查阅我们的[博客文章](https://blog.jetbrains.com/kotlin/2023/02/update-regarding-kotlin-native-targets/)，详细了解做出这些变更的原因。

### 弃用旧版内存管理器 {id="deprecation-of-the-legacy-memory-manager"}

从 1.8.20 开始，旧版内存管理器已被弃用，并将于 1.9.20 中移除。
[全新的内存管理器](native-memory-manager.md)已在 1.7.20 中默认启用，并持续获得稳定性更新和性能改进。

如果你仍在使用旧版内存管理器，请从 `gradle.properties` 中移除 `kotlin.native.binary.memoryModel=strict` 选项，并按照我们的[迁移指南](native-migration-guide.md)进行必要的更改。

新的内存管理器不支持 `wasm32` 目标平台。该目标平台也已[从本版本开始被弃用](#update-for-kotlin-native-targets)，并将在 1.9.20 中移除。

### 支持带有 @import 指令的 Objective-C 头文件 {id="support-for-objective-c-headers-with-import-directives"}

> 该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能随时被弃用或更改。需要显式选择加入（详见下文）。请仅用于评估目的。
> 欢迎在 [YouTrack](https://kotl.in/issue) 上向我们提供反馈。
>
{style="warning"}

Kotlin/Native 现在可以导入包含 `@import` 指令的 Objective-C 头文件。此功能对于使用带有自动生成 Objective-C 头文件的 Swift 库，或者使用以 Swift 编写的 CocoaPods 依赖项的类非常有用。

此前，cinterop 工具无法分析通过 `@import` 指令依赖 Objective-C 模块的头文件。原因在于它缺乏对 `-fmodules` 选项的支持。

从 Kotlin 1.8.20 开始，你可以使用带有 `@import` 的 Objective-C 头文件。为此，请在定义文件中将 `-fmodules` 选项作为 `compilerOpts` 传递给编译器。如果你使用的是 [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)，请在 `pod()` 函数的配置块中指定 cinterop 选项，如下所示：

```kotlin
kotlin {
    ios()

    cocoapods {
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"

        ios.deploymentTarget = "13.5"

        pod("PodName") {
            extraOpts = listOf("-compiler-option", "-fmodules")
        }
    }
}
```

这是一项[备受期待的功能](https://youtrack.jetbrains.com/issue/KT-39120)，我们欢迎你在 [YouTrack](https://kotl.in/issue) 中提供反馈，以帮助我们在未来版本中将其设为默认启用。

### CocoaPods Gradle 插件支持仅链接模式 {id="support-for-the-link-only-mode-in-cocoapods-gradle-plugin"}

在 Kotlin 1.8.20 中，你可以将带有动态框架的 Pod 依赖项仅用于链接，而无需生成 cinterop 绑定。这在已经生成了 cinterop 绑定的情况下非常实用。

考虑一个包含 2 个模块的项目：一个库和一个应用程序。该库依赖于一个 Pod，但并不生成框架，仅生成 `.klib`。应用程序依赖于该库并生成动态框架。
在这种情况下，你需要将此框架与该库所依赖的 Pod 进行链接，但由于已经为该库生成了 cinterop 绑定，因此你不再需要生成绑定。

要启用该功能，请在添加 Pod 依赖项时使用 `linkOnly` 选项或构建器属性：

```kotlin
cocoapods {
    summary = "CocoaPods test library"
    homepage = "https://github.com/JetBrains/kotlin"

    pod("Alamofire", linkOnly = true) {
        version = "5.7.0"
    }
}
```

> 如果在静态框架中使用此选项，它将完全移除 Pod 依赖项，因为 Pod 不用于静态框架链接。
>
{style="note"}

### 在 UIKit 中将 Objective-C 扩展导入为类成员 {id="import-objective-c-extensions-as-class-members-in-uikit"}

从 Xcode 14.1 开始，Objective-C 类的一些方法已被移至类别成员中。这导致生成了不同的 Kotlin API，这些方法被导入为 Kotlin 扩展函数而不是类成员方法。

在通过 UIKit 重写方法时，你可能遇到过由此引发的问题。例如，在 Kotlin 中继承 UIView 时无法重写 `drawRect()` 或 `layoutSubviews()` 方法。

自 1.8.20 起，与 NSView 和 UIView 类在相同头文件中声明的类别成员将被导入为这些类的成员。这意味着继承自 NSView 和 UIView 的方法可以像其他方法一样轻松地被重写。

如果一切顺利，我们计划默认对所有 Objective-C 类启用此行为。

### 在编译器中重新实现编译器缓存管理 {id="reimplementation-of-compiler-cache-management-in-the-compiler"}

为了加快编译器缓存的演进，我们已将编译器缓存管理从 Kotlin Gradle 插件移至 Kotlin/Native 编译器本身。这扫清了多项重要改进的障碍，包括编译耗时和编译器缓存灵活性方面的改进。

如果遇到问题并需要还原为旧行为，请使用 `kotlin.native.cacheOrchestration=gradle` Gradle 属性。

欢迎在 [YouTrack](https://kotl.in/issue) 上对此向我们提供反馈。

### 弃用 CocoaPods Gradle 插件中的 useLibraries() {id="deprecation-of-uselibraries-in-cocoapods-gradle-plugin"}

Kotlin 1.8.20 开始了在用于静态库的 [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)中 `useLibraries()` 函数的弃用周期。

我们引入 `useLibraries()` 函数是为了支持对包含静态库的 Pod 的依赖。随着时间的推移，这种情况已变得非常少见。大多数 Pod 都是按源码分发的，而 Objective-C 框架或 XCFramework 则是二进制分发的常见选择。

鉴于该函数并不常用，且会引发增加 Kotlin CocoaPods Gradle 插件开发复杂性的问题，我们决定将其弃用。

有关框架和 XCFramework 的更多信息，请参阅[构建最终原生二进制文件](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.8.20 致力于通过以下 Kotlin Multiplatform 更新来提升开发人员体验：

* [用于设置源集层次结构的新方法](#new-approach-to-source-set-hierarchy)
* [Kotlin Multiplatform 中 Gradle 复合构建支持预览](#preview-of-gradle-composite-builds-support-in-kotlin-multiplatform)
* [改进 Xcode 中 Gradle 错误的输出](#improved-output-for-gradle-errors-in-xcode)

### 用于设置源集层次结构的新方法 {id="new-approach-to-source-set-hierarchy"}

> 设置源集层次结构的新方法处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能会在未来的 Kotlin 版本中发生变更，恕不另行通知。需要显式选择加入（详见下文）。
> 欢迎在 [YouTrack](https://kotl.in/issue) 上向我们提供反馈。
>
{style="warning"}

Kotlin 1.8.20 在多平台项目中提供了一种设置源集层次结构的新方法——默认目标平台层次结构。这种新方法旨在取代像 `ios` 这样存在[设计缺陷](#why-replace-shortcuts)的目标平台快捷方式。

默认目标平台层次结构背后的理念很简单：你显式声明项目编译到的所有目标平台，Kotlin Gradle 插件会根据指定的目标平台自动创建共享源集。

#### 设置你的项目 {id="set-up-your-project"}

以这个简单的多平台移动应用程序为例：

```kotlin
@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 启用默认目标平台层次结构：
    targetHierarchy.default()

    android()
    iosArm64()
    iosSimulatorArm64()
}
```

你可以将默认目标平台层次结构视为所有可能目标平台及其共享源集的模板。当你在代码中声明最终目标平台 `android`、`iosArm64` 和 `iosSimulatorArm64` 时，Kotlin Gradle 插件会从模板中查找适用的共享源集并为你创建。生成的层次结构如下所示：

![使用默认目标平台层次结构的示例](default-hierarchy-example.svg){thumbnail="true" width="350" thumbnail-same-file="true"}

绿色源集是项目中实际创建并存在的，而默认模板中的灰色源集则被忽略。如你所见，由于项目中没有 watchOS 目标平台，Kotlin Gradle 插件并未创建 `watchos` 源集。

如果你添加了一个 watchOS 目标平台（例如 `watchosArm64`），则会创建 `watchos` 源集，并且来自 `apple`、`native` 和 `common` 源集的代码也会编译到 `watchosArm64`。

你可以在[文档](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)中找到默认目标平台层次结构的完整架构。

> 在此示例中，`apple` 和 `native` 源集仅编译到 `iosArm64` 和 `iosSimulatorArm64` 目标平台。
> 因此，尽管名称如此，它们仍可以访问完整的 iOS API。
> 对于像 `native` 这样的源集，这可能有些违反直觉，因为你可能会认为该源集中只能访问在所有原生目标平台上都可用的 API。此行为在未来可能会发生更改。
>
{style="note"}

#### 为什么要取代快捷方式 {initial-collapse-state="collapsed" collapsible="true" id="why-replace-shortcuts"}

创建源集层次结构可能繁琐、容易出错且对初学者不友好。我们之前的解决方案是引入像 `ios` 这样的快捷方式，为你创建一部分层次结构。然而，实践证明快捷方式存在很大的设计缺陷：它们很难修改。

以 `ios` 快捷方式为例。它只创建 `iosArm64` 和 `iosX64` 目标平台，这可能会令人困惑，并且在需要 `iosSimulatorArm64` 目标平台的基于 M1 的主机上工作时可能会导致问题。但是，添加 `iosSimulatorArm64` 目标平台对用户项目来说可能是一项非常激进的更改：

* `iosMain` 源集中使用的所有依赖项都必须支持 `iosSimulatorArm64` 目标平台；否则，依赖解析将失败。
* 添加新目标平台时，`iosMain` 中使用的某些原生 API 可能会消失（尽管在 `iosSimulatorArm64` 的情况下不太可能发生）。
* 在某些情况下，例如在基于 Intel 的 MacBook 上编写小型业余项目时，你甚至可能根本不需要这种更改。

显然，快捷方式并没有解决配置层次结构的问题，这就是我们在某个时间点停止添加新快捷方式的原因。

默认目标平台层次结构乍看之下可能与快捷方式相似，但它们有一个关键区别：**用户必须显式指定目标平台集合**。该集合定义了项目如何编译和发布，以及它如何参与依赖解析。由于该集合是固定的，因此 Kotlin Gradle 插件对默认配置所做的更改在生态系统中引起的混乱会明显减少，并且提供工具辅助迁移也会容易得多。

#### 如何启用默认层次结构 {id="how-to-enable-the-default-hierarchy"}

这项新功能处于[实验性阶段](components-stability.md#stability-levels-explained)。对于 Kotlin Gradle 构建脚本，你需要使用 `@OptIn(ExperimentalKotlinGradlePluginApi::class)` 选择加入。

欲了解更多信息，请参阅[层次结构项目结构](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)。

#### 留下反馈 {id="leave-feedback"}

这是对多平台项目的一项重大更改。欢迎你在 [YouTrack](https://kotl.in/issue) 上提供反馈，帮助我们进一步完善该功能。

### Kotlin Multiplatform 中 Gradle 复合构建支持预览 {id="preview-of-gradle-composite-builds-support-in-kotlin-multiplatform"}

> 自 Kotlin Gradle 插件 1.8.20 起，Gradle 构建中已支持此功能。如需 IDE 支持，请使用 IntelliJ IDEA 2023.1 Beta 2 (231.8109.2) 或更高版本，以及带有任意 Kotlin IDE 插件的 Kotlin Gradle 插件 1.8.20。
>
{style="note"}

从 1.8.20 开始，Kotlin Multiplatform 支持 [Gradle 复合构建](https://docs.gradle.org/current/userguide/composite_builds.html)。
复合构建允许你将独立项目的构建或同一项目的部分构建包含在单个构建中。

由于存在一些技术挑战，在 Kotlin Multiplatform 中使用 Gradle 复合构建此前仅获得部分支持。Kotlin 1.8.20 包含对该项改进支持的预览版本，它应适用于更多类型的项目。
如需试用，请在你的 `gradle.properties` 中添加以下选项：

```none
kotlin.mpp.import.enableKgpDependencyResolution=true
```

此选项将启用新导入模式的预览。除了对复合构建的支持外，它还提供了在多平台项目中更加顺畅的导入体验，因为我们包含了一些重要的错误修复和改进，使导入更加稳定。

#### 已知问题 {id="known-issues"}

这仍是一个需要进一步稳定化的预览版本，你可能会在导入过程中遇到一些问题。以下是我们计划在 Kotlin 1.8.20 最终发布前修复的一些已知问题：

* IntelliJ IDEA 2023.1 EAP 暂无适用的 Kotlin 1.8.20 插件。尽管如此，你仍然可以在此 IDE 中将 Kotlin Gradle 插件版本设置为 1.8.20 并试用复合构建。
* 如果你的项目包含指定了 `rootProject.name` 的构建，复合构建可能无法解析 Kotlin 元数据。有关变通方法和详细信息，请参阅此 [YouTrack 工单](https://youtrack.jetbrains.com/issue/KT-56536)。

我们鼓励你试用该功能并在 [YouTrack](https://kotl.in/issue) 上提交所有问题报告，以帮助我们在 Kotlin 1.9.0 中将其设为默认启用。

### 改进 Xcode 中 Gradle 错误的输出 {id="improved-output-for-gradle-errors-in-xcode"}

如果你在 Xcode 中构建多平台项目时遇到过问题，可能会看到类似“Command PhaseScriptExecution failed with a nonzero exit code”的错误。该信息表明 Gradle 调用失败，但在排查具体问题时用处不大。

从 Kotlin 1.8.20 开始，Xcode 可以解析来自 Kotlin/Native 编译器的输出。此外，如果 Gradle 构建失败，你将在 Xcode 中看到来自根本原因异常的附加错误信息。在大多数情况下，这将有助于确定根本问题所在。

![改进 Xcode 中 Gradle 错误的输出](xcode-gradle-output.png){width=700}

这一全新行为对于 Xcode 集成的标准 Gradle 任务（如能够将多平台项目中的 iOS 框架连接到 Xcode 中的 iOS 应用程序的 `embedAndSignAppleFrameworkForXcode`）默认启用。也可以通过 `kotlin.native.useXcodeMessageStyle` Gradle 属性来启用（或禁用）。

## Kotlin/JavaScript {id="kotlin-javascript"}

Kotlin 1.8.20 更改了生成 TypeScript 定义的方式。它还包含旨在改善调试体验的更改：

* [从 Gradle 插件中移除 Dukat 集成](#removal-of-dukat-integration-from-gradle-plugin)
* [源代码映射中包含 Kotlin 变量和函数名称](#kotlin-variable-and-function-names-in-source-maps)
* [显式选择加入 TypeScript 定义文件生成](#opt-in-for-generation-of-typescript-definition-files)

### 从 Gradle 插件中移除 Dukat 集成 {id="removal-of-dukat-integration-from-gradle-plugin"}

在 Kotlin 1.8.20 中，我们从 Kotlin/JavaScript Gradle 插件中移除了处于[实验性阶段](components-stability.md#stability-levels-explained)的 Dukat 集成。Dukat 集成曾支持将 TypeScript 声明文件（`.d.ts`）自动转换为 Kotlin 外部声明。

你仍然可以通过改用我们的 [Dukat 工具](https://github.com/Kotlin/dukat)将 TypeScript 声明文件（`.d.ts`）转换为 Kotlin 外部声明。

> Dukat 工具处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能随时被弃用或更改。
>
{style="warning"}

### 源代码映射中包含 Kotlin 变量和函数名称 {id="kotlin-variable-and-function-names-in-source-maps"}

为了协助调试，我们引入了将你在 Kotlin 代码中为变量和函数声明的名称添加到源代码映射中的功能。在 1.8.20 之前，这些在源代码映射中不可用，因此在调试器中，你始终只能看到生成的 JavaScript 的变量和函数名称。

你可以在 Gradle 文件 `build.gradle.kts` 中使用 `sourceMapNamesPolicy` 或使用 `-source-map-names-policy` 编译器选项来配置添加的内容。下表列出了可能的设置：

| 设置                     | 说明                                                         | 输出示例                           |
|-------------------------|-------------------------------------------------------------|-----------------------------------|
| `simple-names`          | 添加变量名称和简单函数名称。（默认）                           | `main`                            |
| `fully-qualified-names` | 添加变量名称和完全限定函数名称。                               | `com.example.kjs.playground.main` |
| `no`                    | 不添加变量或函数名称。                                       | 不适用                            |

请参阅以下 `build.gradle.kts` 文件中的配置示例：

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.Kotlin2JsCompile>().configureEach {
    compilercompileOptions.sourceMapNamesPolicy.set(org.jetbrains.kotlin.gradle.dsl.JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_FQ_NAMES) // 或 SOURCE_MAP_NAMES_POLICY_NO，或 SOURCE_MAP_NAMES_POLICY_SIMPLE_NAMES
}
```
{validate="false"}

像基于 Chromium 的浏览器中提供的调试工具可以从你的源代码映射中获取原始 Kotlin 名称，从而提高堆栈跟踪的可读性。祝调试愉快！

> 在源代码映射中添加变量和函数名称的功能处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能随时被弃用或更改。
>
{style="warning"}

### 显式选择加入 TypeScript 定义文件生成 {id="opt-in-for-generation-of-typescript-definition-files"}

在此之前，如果你有一个生成可执行文件的项目（`binaries.executable()`），Kotlin/JS IR 编译器会收集使用 `@JsExport` 标记的任何顶级声明，并在 `.d.ts` 文件中自动生成 TypeScript 定义。

由于这并非对所有项目都有用，我们在 Kotlin 1.8.20 中更改了此行为。如果你希望生成 TypeScript 定义，必须在 Gradle 构建文件中显式配置。在 `build.gradle.kts` 文件的 [`js` 部分](js-project-setup.md#execution-environments)中添加 `generateTypeScriptDefinitions()`。例如：

```kotlin
kotlin {
    js {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```
{validate="false"}

> TypeScript 定义（`d.ts`）的生成功能处于[实验性阶段](components-stability.md#stability-levels-explained)。它可能随时被弃用或更改。
>
{style="warning"}

## Gradle {id="gradle"}

Kotlin 1.8.20 与 Gradle 6.8 至 7.6 完全兼容，但 [Multiplatform 插件中的某些特殊情况](https://youtrack.jetbrains.com/issue/KT-55751)除外。
你也可以使用最高至最新发布的 Gradle 版本，但如果这样做，请注意你可能会遇到弃用警告，或者某些新的 Gradle 功能可能无法正常工作。

该版本带来了以下变更：

* [全新的 Gradle 插件版本对齐](#new-gradle-plugins-versions-alignment)
* [Gradle 中默认启用全新的 JVM 增量编译](#new-jvm-incremental-compilation-by-default-in-gradle)
* [精准备份编译任务的输出](#precise-backup-of-compilation-tasks-outputs)
* [适用于所有 Gradle 版本的延迟创建 Kotlin/JVM 任务](#lazy-kotlin-jvm-tasks-creation-for-all-gradle-versions)
* [编译任务 destinationDirectory 的非默认位置](#non-default-location-of-compile-tasks-destinationdirectory)
* [支持选择退出将编译器实参上报给 HTTP 统计服务](#ability-to-opt-out-from-reporting-compiler-arguments-to-an-http-statistics-service)

### 全新的 Gradle 插件版本对齐 {id="new-gradle-plugins-versions-alignment"}

Gradle 提供了一种确保必须协同工作的依赖项始终[在版本上保持一致](https://docs.gradle.org/current/userguide/dependency_version_alignment.html#aligning_versions_natively_with_gradle)的方法。Kotlin 1.8.20 也采用了这种方法。它默认启用，因此你无需更改或更新配置即可使用。此外，你不再需要求助于[这一用于解析 Kotlin Gradle 插件传递依赖项的变通方案](whatsnew18.md#resolution-of-kotlin-gradle-plugins-transitive-dependencies)。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-54691) 上向我们提供有关此功能的反馈。

### Gradle 中默认启用全新的 JVM 增量编译 {id="new-jvm-incremental-compilation-by-default-in-gradle"}

[自 Kotlin 1.7.0 起可用](whatsnew17.md#a-new-approach-to-incremental-compilation)的增量编译新方法现在默认启用。你不再需要在 `gradle.properties` 中指定 `kotlin.incremental.useClasspathSnapshot=true` 即可启用。

欢迎就此向我们提供反馈。你可以在 YouTrack 中[提交工单](https://kotl.in/issue)。

### 精准备份编译任务的输出 {id="precise-backup-of-compilation-tasks-outputs"}

> 精准备份编译任务的输出处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 要使用它，请将 `kotlin.compiler.preciseCompilationResultsBackup=true` 添加到 `gradle.properties` 中。
> 欢迎在 [YouTrack](https://kotl.in/issue/experimental-ic-optimizations) 上向我们提供反馈。
>
{style="warning"}

从 Kotlin 1.8.20 开始，你可以启用精准备份，其中仅对 Kotlin 在[增量编译](gradle-compilation-and-caches.md#incremental-compilation)中重新编译的那些类进行备份。全量备份和精准备份都有助于在编译出错后再次以增量方式运行构建。与全量备份相比，精准备份还可以节省构建时间。在大型项目中，或者当许多任务都在进行备份时（尤其是在项目位于较慢的机械硬盘 HDD 上时），全量备份可能会消耗**显著**的构建时间。

此优化是一项实验性功能。你可以通过在 `gradle.properties` 文件中添加 `kotlin.compiler.preciseCompilationResultsBackup` Gradle 属性来启用它：

```none
kotlin.compiler.preciseCompilationResultsBackup=true
```

#### JetBrains 内部使用精准备份的示例 {initial-collapse-state="collapsed" collapsible="true" id="example-of-precise-backup-usage-in-jetbrains"}

在以下图表中，你可以看到与全量备份相比使用精准备份的示例：

![全量备份与精准备份的对比](comparison-of-full-and-precise-backups.png){width=700}

第一张和第二张图表展示了 Kotlin 项目中的精准备份如何影响构建 Kotlin Gradle 插件：

1. 在对许多模块所依赖的模块进行了微小的 [ABI](https://en.wikipedia.org/wiki/Application_binary_interface) 更改（添加新的公共方法）之后。
2. 在对没有其他模块依赖的模块进行了微小的非 ABI 更改（添加私有函数）之后。

第三张图表展示了 [Space](https://www.jetbrains.com/space/) 项目中的精准备份如何在对许多模块依赖的 Kotlin/JS 模块进行了微小的非 ABI 更改（添加私有函数）后影响构建 Web 前端。

这些测量是在配备 Apple M1 Max CPU 的计算机上进行的；不同的计算机产生的结果会有细微差异。影响性能的因素包括但不限于：

* [Kotlin 守护进程](gradle-compilation-and-caches.md#the-kotlin-daemon-and-how-to-use-it-with-gradle)和 [Gradle 守护进程](https://docs.gradle.org/current/userguide/gradle_daemon.html)的预热程度。
* 磁盘的读写速度。
* CPU 型号及其负载情况。
* 哪些模块受到变更的影响以及这些模块的规模大小。
* 变更属于 ABI 变更还是非 ABI 变更。

#### 使用构建报告评估优化效果 {initial-collapse-state="collapsed" collapsible="true" id="evaluating-optimizations-with-build-reports"}

若要评估优化措施在你的计算机上对你的项目和场景的影响，你可以使用 [Kotlin 构建报告](gradle-compilation-and-caches.md#build-reports)。通过在 `gradle.properties` 文件中添加以下属性来启用文本文件格式的报告：

```none
kotlin.build.report.output=file
```

以下是启用精准备份前报告相关部分的示例：

```none
Task ':kotlin-gradle-plugin:compileCommonKotlin' finished in 0.59 s
<...>
Time metrics:
 Total Gradle task time: 0.59 s
 Task action before worker execution: 0.24 s
  Backup output: 0.22 s // 请注意这个数字 
<...>
```

以下是启用精准备份后报告相关部分的示例：

```none
Task ':kotlin-gradle-plugin:compileCommonKotlin' finished in 0.46 s
<...>
Time metrics:
 Total Gradle task time: 0.46 s
 Task action before worker execution: 0.07 s
  Backup output: 0.05 s // 时间有所减少
 Run compilation in Gradle worker: 0.32 s
  Clear jar cache: 0.00 s
  Precise backup output: 0.00 s // 与精准备份相关
  Cleaning up the backup stash: 0.00 s // 与精准备份相关
<...>
```

### 适用于所有 Gradle 版本的延迟创建 Kotlin/JVM 任务 {id="lazy-kotlin-jvm-tasks-creation-for-all-gradle-versions"}

对于在 Gradle 7.3+ 上使用 `org.jetbrains.kotlin.gradle.jvm` 插件的项目，Kotlin Gradle 插件不再急切地创建和配置任务 `compileKotlin`。在较低的 Gradle 版本上，它仅注册所有任务，并且在试运行（dry run）时不进行配置。在使用 Gradle 7.3+ 时，现已采用相同的行为。

### 编译任务 destinationDirectory 的非默认位置 {id="non-default-location-of-compile-tasks-destinationdirectory"}

如果你执行了以下任一操作，请在构建脚本中更新部分代码：

* 重写了 Kotlin/JVM 的 `KotlinJvmCompile`/`KotlinCompile` 任务的 `destinationDirectory` 位置。
* 使用已弃用的 Kotlin/JS/Non-IR [变体](gradle-plugin-variants.md)并重写了 `Kotlin2JsCompile` 任务的 `destinationDirectory`。

你需要在 JAR 文件中显式将 `sourceSets.main.kotlin.classesDirectories` 添加到 `sourceSets.main.outputs`：

```groovy
tasks.jar(type: Jar) {
    from sourceSets.main.outputs
    from sourceSets.main.kotlin.classesDirectories
}
```

### 支持选择退出将编译器实参上报给 HTTP 统计服务 {id="ability-to-opt-out-from-reporting-compiler-arguments-to-an-http-statistics-service"}

你现在可以控制 Kotlin Gradle 插件是否应在 HTTP [构建报告](gradle-compilation-and-caches.md#build-reports)中包含编译器实参。有时，你可能不需要插件上报这些实参。如果一个项目包含许多模块，报告中的编译器实参可能会非常庞大且作用有限。现在有一种方法可以将其禁用，从而节省内存。
在你的 `gradle.properties` 或 `local.properties` 中，使用 `kotlin.build.report.include_compiler_arguments=(true|false)` 属性。

欢迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-55323/) 上向我们提供关于此功能的反馈。

## 标准库 {id="standard-library"}

Kotlin 1.8.20 增添了多种新功能，其中一些对 Kotlin/Native 开发尤其有用：

* [支持 AutoCloseable 接口](#support-for-the-autocloseable-interface)
* [支持 Base64 编解码](#support-for-base64-encoding)
* [在 Kotlin/Native 中支持 @Volatile](#support-for-volatile-in-kotlin-native)
* [修复 Kotlin/Native 中使用正则表达式时堆栈溢出的错误](#bug-fix-for-stack-overflow-when-using-regex-in-kotlin-native)

### 支持 AutoCloseable 接口 {id="support-for-the-autocloseable-interface"}

> 全新的 `AutoCloseable` 接口处于[实验性阶段](components-stability.md#stability-levels-explained)，要使用它，你需要使用 `@OptIn(ExperimentalStdlibApi::class)` 或编译器实参 `-opt-in=kotlin.ExperimentalStdlibApi` 选择加入。
>

{style="warning"}

`AutoCloseable` 接口已添加到公共标准库中，因此你可以为所有库使用一个通用接口来关闭资源。在 Kotlin/JVM 中，`AutoCloseable` 接口是 [`java.lang.AutoClosable`](https://docs.oracle.com/javase/8/docs/api/java/lang/AutoCloseable.html) 的别名。

此外，现在还包含了扩展函数 `use()`，它会在所选资源上执行给定的代码块函数，随后无论是否抛出异常都会正确关闭该资源。

公共标准库中没有实现 `AutoCloseable` 接口的公共类。在以下示例中，我们定义了 `XMLWriter` 接口，并假定存在一个实现该接口的资源。例如，该资源可以是一个打开文件、写入 XML 内容然后关闭文件的类。

```kotlin
interface XMLWriter : AutoCloseable {
    fun document(encoding: String, version: String, content: XMLWriter.() -> Unit)
    fun element(name: String, content: XMLWriter.() -> Unit)
    fun attribute(name: String, value: String)
    fun text(value: String)
}

fun writeBooksTo(writer: XMLWriter) {
    writer.use { xml ->
        xml.document(encoding = "UTF-8", version = "1.0") {
            element("bookstore") {
                element("book") {
                    attribute("category", "fiction")
                    element("title") { text("Harry Potter and the Prisoner of Azkaban") }
                    element("author") { text("J. K. Rowling") }
                    element("year") { text("1999") }
                    element("price") { text("29.99") }
                }
                element("book") {
                    attribute("category", "programming")
                    element("title") { text("Kotlin in Action") }
                    element("author") { text("Dmitry Jemerov") }
                    element("author") { text("Svetlana Isakova") }
                    element("year") { text("2017") }
                    element("price") { text("25.19") }
                }
            }
        }
    }
}
```
{validate="false"}

### 支持 Base64 编码 {id="support-for-base64-encoding"}

> 全新的编解码功能处于[实验性阶段](components-stability.md#stability-levels-explained)，要使用它，你需要使用 `@OptIn(ExperimentalEncodingApi::class)` 或编译器实参 `-opt-in=kotlin.io.encoding.ExperimentalEncodingApi` 选择加入。
>
{style="warning"}

我们添加了对 Base64 编码和解码的支持。我们提供了 3 个类实例，每个实例使用不同的编码方案并展现不同的行为。对于标准 [Base64 编码方案](https://www.rfc-editor.org/rfc/rfc4648#section-4)，请使用 `Base64.Default` 实例。

对于[“URL 和文件名安全”](https://www.rfc-editor.org/rfc/rfc4648#section-5)编码方案，请使用 `Base64.UrlSafe` 实例。

对于 [MIME](https://www.rfc-editor.org/rfc/rfc2045#section-6.8) 编码方案，请使用 `Base64.Mime` 实例。使用 `Base64.Mime` 实例时，所有编码函数每 76 个字符插入一个行分隔符。在解码时，任何非法字符都会被跳过，并且不会抛出异常。

> `Base64.Default` 实例是 `Base64` 类的伴生对象。因此，你可以通过 `Base64.encode()` 和 `Base64.decode()` 来调用其函数，而无需使用 `Base64.Default.encode()` 和 `Base64.Default.decode()`。
>
{style="tip"}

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
{validate="false"}

你可以使用其他函数将字节编解码到现有缓冲区中，或将编码结果附加到提供的 `Appendable` 类型对象中。

在 Kotlin/JVM 中，我们还添加了扩展函数 `encodingWith()` 和 `decodingWith()`，使你能够对输入流和输出流执行 Base64 编码和解码。

### 在 Kotlin/Native 中支持 @Volatile {id="support-for-volatile-in-kotlin-native"}

> Kotlin/Native 中的 `@Volatile` 处于[实验性阶段](components-stability.md#stability-levels-explained)。
> 它可能随时被弃用或更改。需要显式选择加入（详见下文）。
> 请仅用于评估目的。欢迎在 [YouTrack](https://kotl.in/issue) 上向我们提供反馈。
>
{style="warning"}

如果使用 `@Volatile` 注解某个 `var` 属性，则支持字段会被标记，以确保对此字段的任何读取或写入都是原子的，并且写入始终对其他线程可见。

在 1.8.20 之前，公共标准库中提供了 [`kotlin.jvm.Volatile` 注解](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-volatile/)。但是，此注解仅在 JVM 中有效。
如果在 Kotlin/Native 中使用它，该注解会被忽略，从而可能导致错误。

在 1.8.20 中，我们引入了通用的注解 `kotlin.concurrent.Volatile`，可同时在 JVM 和 Kotlin/Native 中使用。

#### 如何启用 {id="how-to-enable"}

要试用此功能，请使用 `@OptIn(ExperimentalStdlibApi)` 选择加入，并启用 `-language-version 1.9` 编译器选项。在 Gradle 项目中，可以通过在 `build.gradle(.kts)` 文件中添加以下内容来实现：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### 修复 Kotlin/Native 中使用正则表达式时堆栈溢出的错误 {id="bug-fix-for-stack-overflow-when-using-regex-in-kotlin-native"}

在以前的 Kotlin 版本中，如果正则表达式输入包含大量字符，即使正则表达式模式非常简单，也可能会发生崩溃。在 1.8.20 中，该问题已得到解决。
有关更多信息，请参阅 [KT-46211](https://youtrack.jetbrains.com/issue/KT-46211)。

## 序列化更新 {id="serialization-updates"}

Kotlin 1.8.20 带来了[对 Kotlin K2 编译器的 Alpha 支持](#prototype-serialization-compiler-plugin-for-kotlin-k2-compiler)，并[禁止通过伴生对象自定义序列化器](#prohibit-implicit-serializer-customization-via-companion-object)。

### 面向 Kotlin K2 编译器的原型序列化编译器插件 {id="prototype-serialization-compiler-plugin-for-kotlin-k2-compiler"}

> 对 K2 序列化编译器插件的支持处于 [Alpha](components-stability.md#stability-levels-explained) 阶段。要使用该插件，请[启用 Kotlin K2 编译器](#how-to-enable-the-kotlin-k2-compiler)。
>
{style="warning"}

从 1.8.20 开始，序列化编译器插件可以与 Kotlin K2 编译器配合使用。
欢迎试用并[与我们分享你的反馈](#leave-your-feedback-on-the-new-k2-compiler)！

### 禁止通过伴生对象隐式自定义序列化器 {id="prohibit-implicit-serializer-customization-via-companion-object"}

目前，可以通过 `@Serializable` 注解将一个类声明为可序列化，同时在其伴生对象上通过 `@Serializer` 注解声明一个自定义序列化器。

例如：

```kotlin
import kotlinx.serialization.*

@Serializable
class Foo(val a: Int) {
    @Serializer(Foo::class)
    companion object {
        // KSerializer<Foo> 的自定义实现
    }
}
```

在这种情况下，仅从 `@Serializable` 注解看不出使用的是哪个序列化器。而实际上，类 `Foo` 使用了自定义序列化器。

为了避免这种混淆，在 Kotlin 1.8.20 中，当检测到此类情况时，我们引入了编译器警告。该警告包含了解决此问题的潜在迁移路径。

如果你的代码中使用了此类结构，我们建议将其更新为以下形式：

```kotlin
import kotlinx.serialization.*

@Serializable(Foo.Companion::class)
class Foo(val a: Int) {
    // 无论是否使用 @Serializer(Foo::class) 均可
    companion object: KSerializer<Foo> {
        // KSerializer<Foo> 的自定义实现
    }
}
```

采用这种方式后，可以明确看出 `Foo` 类使用的是在伴生对象中声明的自定义序列化器。有关更多信息，请参阅我们的 [YouTrack 工单](https://youtrack.jetbrains.com/issue/KT-54441)。

> 在 Kotlin 2.0 中，我们计划将此编译警告提升为编译器错误。如果你看到此警告，建议尽早迁移代码。
>
{style="tip"}

## 文档更新 {id="documentation-updates"}

Kotlin 文档迎来了一些显著的更改：

* [Spring Boot 与 Kotlin 入门](jvm-get-started-spring-boot.md) – 创建一个带有数据库的简单应用程序，并深入了解 Spring Boot 与 Kotlin 的功能特性。
* [作用域函数](scope-functions.md) – 了解如何使用标准库中实用的作用域函数来简化代码。
* [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) – 搭建使用 CocoaPods 的环境。

## 安装 Kotlin 1.8.20 {id="install-kotlin-1-8-20"}

### 检查 IDE 版本 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2022.2 和 2022.3 会自动建议将 Kotlin 插件更新到 1.8.20 版本。IntelliJ IDEA 2023.1 则内置了 Kotlin 插件 1.8.20。

Android Studio Flamingo (222) 和 Giraffe (223) 将在后续版本中支持 Kotlin 1.8.20。

新的命令行编译器可在 [GitHub 发布页面](https://github.com/JetBrains/kotlin/releases/tag/v1.8.20)上下载。

### 配置 Gradle 设置 {id="configure-gradle-settings"}

为确保正常下载 Kotlin 工件和依赖项，请更新你的 `settings.gradle(.kts)` 文件以使用 Maven Central 仓库：

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```

如果未指定该仓库，Gradle 将使用已被弃用下线的 JCenter 仓库，这可能会导致 Kotlin 工件出现问题。