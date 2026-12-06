[//]: # (title: 未使用的返回值检查器)

未使用的返回值检查器会检测_被忽略的结果_。
这些是指表达式返回的非 `Unit`、`Nothing` 或 `Nothing?` 类型的值，并且它们没有：

* 存储在变量或属性中。
* 返回或抛出。
* 作为实参传递给另一个函数。
* 在调用或安全调用中用作接收者。
* 在 `if`、`when` 或 `while` 等条件中进行检查。
* 用作 lambda 的最后一个语句。

检查器不会对自增自减操作（如 `++` 和 `--`）报告被忽略的结果，也不会对右侧会退出当前函数的布尔短路操作（例如 `condition || return`）报告被忽略的结果。

您可以使用未使用的返回值检查器来捕获因函数调用产生了有意义的结果但该结果却被静默丢弃而导致的错误。
这有助于防止意外行为，并使此类问题更容易排查。

以下示例中创建了一个字符串但从未被使用，因此检查器会将其作为被忽略的结果进行报告：

```kotlin
fun formatGreeting(name: String): String {
    if (name.isBlank()) return "Hello, anonymous user!"
    if (!name.contains(' ')) {
        // 检查器报告警告，指出该结果被忽略：
        // "Unused return value of 'plus'."
        "Hello, " + name.replaceFirstChar(Char::titlecase) + "!"
    }
    val [first, last] = name.split(' ')
    return "Hello, $first! Or should I call you Dr. $last?"
}
```

> 有关未使用的返回值检查器的更多信息，请参阅相关的 [KEEP 提案](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0412-unused-return-value-checker.md)。
>
{style="note"}

## 配置未使用的返回值检查器 {id="configure-the-unused-return-value-checker"}

您可以选择以下模式之一来控制编译器报告被忽略结果的方式：

* `check`：启用检查器，并针对来自[已标记函数](#mark-functions-to-check-ignored-results)的被忽略结果报告警告（默认）。
* `full`：启用检查器，将项目中的所有函数均视为[已标记](#mark-functions-to-check-ignored-results)，并针对被忽略的结果报告警告。
* `disable`：禁用未使用的返回值检查器。

> 所有已标记的函数都会作为已标记状态向外传播；如果在将您的代码作为依赖项的项目中启用了该检查器，则同样会报告被忽略的结果。
> 
{style="note"}

若要使用其他模式，请在构建配置文件中进行配置：

<tabs group="build-system">
<tab id="kotlin" title="Gradle">

`returnValueCheckerMode` Gradle DSL 属性控制检查器对主源集使用的模式。

您可以使用 `returnValueCheckerModeForTests` 属性为非主源集单独配置检查器。
例如，在向较大型项目中引入此功能时，您可以对测试禁用检查器：

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 对主源集使用 full 模式
    returnValueCheckerMode = ReturnValueCheckerMode.Full
    
    // 对非主源集禁用检查器
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

如果不设置 `returnValueCheckerModeForTests` 属性，它将使用 `returnValueCheckerMode` 属性的值：

</tab>

<tab id="maven" title="Maven">

对于 Maven 项目，请在 `pom.xml` 文件中添加 `-Xreturn-value-checker` 编译器选项：

```xml
<!-- pom.xml -->
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    ..
    <configuration>
        <args>
            <arg>-Xreturn-value-checker=full</arg>
        </args>
    </configuration>
</plugin>
```

</tab>
</tabs>

## 标记函数以检查被忽略的结果 {id="mark-functions-to-check-ignored-results"}

在默认的 `check` 模式下，检查器仅报告来自已标记函数的被忽略结果，这包括 Kotlin 标准库中的大部分函数。

> 检查器还会报告来自 lambda 调用的被忽略结果，因为它们使用了标准库中不可忽略的 `invoke()` 运算符。
>
{style="note"}

若要标记您自己的代码，请使用 [`@MustUseReturnValues`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-must-use-return-values/) 注解。
您可以根据希望检查器覆盖的作用域将其应用于文件或类。

例如，您可以标记整个文件：

```kotlin
// 标记此文件中的所有函数和类，以便检查器报告未使用的返回值
@file:MustUseReturnValues

package my.project

fun someFunction(): String
```

或者标记特定的类：

```kotlin
// 标记此类中的所有函数，以便检查器报告未使用的返回值
@MustUseReturnValues
class Greeter {
    fun greet(name: String): String = "Hello, $name"
}

fun someFunction(): Int = ...
```

> 在 `full` 模式下，您无需为代码添加 `@MustUseReturnValues` 注解。
>
{style="note"}

## 抑制被忽略结果的报告 {id="suppress-reports-for-ignored-results"}

您可以通过使用 [`@IgnorableReturnValue`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-ignorable-return-value/) 为特定函数添加注解来抑制其报告。
为通常预期会忽略结果的函数添加该注解，例如 `MutableList.add`：

```kotlin
@IgnorableReturnValue
fun <T> MutableList<T>.addAndIgnoreResult(element: T): Boolean {
    return add(element)
}
```

您也可以在不注解函数本身的情况下抑制警告。
为此，请使用下划线语法（`_`）将结果赋值给一个特殊的未命名变量：

```kotlin
// 不可忽略的函数
fun computeValue(): Int = 42

fun main() {

    // 报告警告：结果被忽略
    computeValue()

    // 仅在此调用站点通过特殊的未使用变量抑制警告
    val _ = computeValue()
}
```

### 函数重写中被忽略的结果 {id="ignored-results-in-function-overrides"}

当您重写某个函数时，该重写将继承基声明上的注解所定义的报告规则。
当基声明属于 Kotlin 标准库或其他库依赖项时，这也同样适用，因此检查器会针对 `Any.hashCode()` 等函数的重写报告被忽略的结果。

此外，您不能使用另一个[要求必须使用其返回值的函数](#mark-functions-to-check-ignored-results)来重写标记有 `@IgnorableReturnValue` 的函数。
但是，在带有 `@MustUseReturnValues` 注解的类或接口中，当重写函数的结果可以安全忽略时，您可以在该重写上标记 `@IgnorableReturnValue`：

```kotlin
@MustUseReturnValues
interface Greeter {
    fun greet(name: String): String
}

object SilentGreeter : Greeter {
    @IgnorableReturnValue
    override fun greet(name: String): String = ""
}

fun check(g: Greeter) {
    // 报告警告：未使用的返回值
    g.greet("John")

    // 无警告
    SilentGreeter.greet("John")
}
```

## 检查高阶函数中未使用的结果 {id="check-for-unused-results-in-higher-order-functions"}

某些高阶函数（例如 `let` 作用域函数）会返回 lambda 的结果。
若要检查高阶函数中未使用的 lambda 结果，请在该函数的契约中添加 [`returnsResultOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/returns-result-of.html) 契约。

> Kotlin 契约属于实验性功能。若要启用，请在声明包含契约的函数时添加 `@OptIn(ExperimentalContracts::class)` 注解。
>
{style="warning"}

示例如下：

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

随后，您可以使用带有此契约的函数（例如 `.customLet()`）来检查 lambda 结果是否已被使用：

```kotlin
fun handleNullablePackageName(packageName: String?, builder: StringBuilder) {
    // 检查器不会报告警告，因为 append() 的返回值可以被忽略
    packageName?.customLet { builder.append(it) }

    // 检查器报告警告，因为返回的字符串未使用
    packageName?.customLet { "kotlin.$it" }
}
```

> `returnsResultOf()` 契约生成的预发布二进制文件无法被 2.4.0 及更早版本的 Kotlin 编译器读取。
>
{style="warning"}

## 与 Java 注解的互操作性 {id="interoperability-with-java-annotations"}

某些 Java 库使用不同的注解实现了类似的机制。
未使用的返回值检查器将以下注解视为等同于使用 `@MustUseReturnValues`：

* [`com.google.errorprone.annotations.CheckReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CheckReturnValue.html)
* [`edu.umd.cs.findbugs.annotations.CheckReturnValue`](https://findbugs.sourceforge.net/api/edu/umd/cs/findbugs/annotations/CheckReturnValue.html)
* [`org.jetbrains.annotations.CheckReturnValue`](https://javadoc.io/doc/org.jetbrains/annotations/latest/org/jetbrains/annotations/CheckReturnValue.html)
* [`org.springframework.lang.CheckReturnValue`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/lang/CheckReturnValue.html)
* [`org.jooq.CheckReturnValue`](https://www.jooq.org/javadoc/latest/org.jooq/org/jooq/CheckReturnValue.html)

它还将 [`com.google.errorprone.annotations.CanIgnoreReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CanIgnoreReturnValue.html) 视为等同于使用 `@IgnorableReturnValue`。