[//]: # (title: 库作者向后兼容性指南)

创建库最常见的初衷是将功能公开给更广泛的社区。
这个社区可能是一个单独的团队、一家公司、某个特定行业或一个技术平台。
无论何种情况，向后兼容性都是一项重要的考量因素。
社区越广泛，向后兼容性就越重要，因为你很难全面了解用户是谁以及他们在何种约束条件下工作。

向后兼容性并非单一概念，而是可以在二进制、源码和行为这三个层面进行定义。
本节提供了有关这些类型的更多信息。

请注意：

* 完全可能在破坏二进制兼容性的同时不破坏源码兼容性，反之亦然。
* 保证源码兼容性虽好，但实现起来极为困难。作为库作者，你必须考虑库的使用者可能调用函数或实例化类型的每一种潜在方式。
源码兼容性通常是一种追求，而非承诺。

本节的后续部分将介绍你可以采取的操作，以及可用于帮助确保各类兼容性的工具。

## 兼容性类型 {initial-collapse-state="collapsed" collapsible="true" id="compatibility-types"}

**二进制兼容性**意味着库的新版本可以替换先前编译过的库版本。
针对库的旧版本编译的任何软件都应能继续正常工作。

> 详细了解二进制兼容性，请参阅 [Binary compatibility validator 的自述文件](https://github.com/Kotlin/binary-compatibility-validator?tab=readme-ov-file#what-makes-an-incompatible-change-to-the-public-binary-api) 或 [Evolving Java-based APIs](https://github.com/eclipse-platform/eclipse.platform/blob/master/docs/Evolving-Java-based-APIs-2.md) 文档。
>
{style="tip"}

**源码兼容性**意味着库的新版本可以在无需修改任何使用该库的源代码的情况下替换旧版本。然而，编译这些客户端代码所生成的输出可能不再与编译该库的输出兼容，因此必须针对库的新版本重新构建客户端代码以确保兼容性。

**行为兼容性**意味着库的新版本除了修复错误之外，不会修改现有功能。涉及的功能保持一致，并且具有相同的语义。

## 选择兼容的语言和 API 版本 {id="choose-compatible-language-and-api-versions"}

发布库时，请同时考虑其编译时兼容性和运行时兼容性：

* [语言版本](compiler-reference.md#language-version-version)决定了哪些 Kotlin 编译器版本可以编译直接使用你库的代码。
* [API 版本](compiler-reference.md#api-version-version)决定了运行时所需的最低 Kotlin 标准库版本。
  
在大多数情况下，请使用相同的语言和 API 版本。

为你的库设置较新的语言版本要求你的使用者使用较新的 Kotlin 编译器版本：

* 在 JVM 上，使用者可以使用从上一语言版本开始的任何编译器版本。例如，如果你的库使用语言版本 2.2，使用者可以使用 2.1.x、2.2.x 或更高版本的编译器。 
* 在其他平台上，使用者可以使用与库配置的语言版本相同或更高版本的编译器。如果使用者无法立即升级编译器，这一要求可能会延缓他们升级到你库的新版本。

你的使用者还需要提供至少与你的库所配置的 API 版本一样新的 Kotlin 标准库版本。
当运行时环境不受他们控制且难以提供较新的标准库版本时（例如在 Gradle 或 IDE 插件中），这可能会使升级变得更加困难。

请选择最适合你的库的语言和 API 版本。较新的版本允许你采用最新的 Kotlin 功能，而较旧的版本有助于更多使用者使用你的库。最佳选择取决于库的用例以及依赖它的使用者数量。

## 使用 Binary compatibility validator {id="use-the-binary-compatibility-validator"}

JetBrains 提供了 [Binary compatibility validator](https://github.com/Kotlin/binary-compatibility-validator) 工具，可用于确保 API 不同版本之间的二进制兼容性。

该工具作为 Gradle 插件实现，并向你的构建中添加了两个任务：

* `apiDump` 任务会创建一个人类可读的 `.api` 文件来描述你的 API。
* `apiCheck` 任务将保存的 API 描述与当前构建中编译的类进行比较。

`apiCheck` 任务在构建时由标准 Gradle `check` 任务调用。
当兼容性被破坏时，构建会失败。此时，你应该手动运行 `apiDump` 任务，并比较新旧版本之间的差异。
如果你对更改感到满意，则可以更新驻留在 VCS 中的现有 `.api` 文件。

该验证器具有[对验证由多平台库生成的 KLib 的实验性支持](https://github.com/Kotlin/binary-compatibility-validator?tab=readme-ov-file#experimental-klib-abi-validation-support)。

### Kotlin Gradle 插件中的二进制兼容性验证 {id="binary-compatibility-validation-in-the-kotlin-gradle-plugin"}

<primary-label ref="experimental-general"/>

从 2.2.0 版本开始，Kotlin Gradle 插件支持二进制兼容性验证。要了解更多信息，请参阅 [Kotlin Gradle 插件中的二进制兼容性验证](gradle-binary-compatibility-validation.md)。

## 显式指定返回值类型 {id="specify-return-types-explicitly"}

正如 [Kotlin 编码规范](coding-conventions.md#coding-conventions-for-libraries)中所讨论的，应始终显式指定 API 中的函数返回值类型和属性类型。另请参阅关于[显式 API 模式](api-guidelines-simplicity.md#use-explicit-api-mode)的部分。

考虑以下示例，库作者创建了一个 `JsonDeserializer`，并为了方便起见，使用扩展函数将其与 `Int` 类型相关联：

```kotlin
class JsonDeserializer<T>(private val fromJson: (String) -> T) {
    fun deserialize(input: String): T {
        ...
    }
}

fun Int.defaultDeserializer() = JsonDeserializer { ... }
```

假设作者将此实现替换为 `JsonOrXmlDeserializer`：

```kotlin
class JsonOrXmlDeserializer<T>(
    private val fromJson: (String) -> T,
    private val fromXML: (String) -> T
) {
    fun deserialize(input: String): T {
        ...
    }
}

fun Int.defaultDeserializer() = JsonOrXmlDeserializer({ ... }, { ... })
```

现有功能将继续有效，并增加了反序列化 XML 的能力。然而，这会破坏二进制兼容性。

## 避免向现有 API 函数添加实参 {id="avoid-adding-arguments-to-existing-api-functions"}

向公共 API 添加非默认实参会同时破坏二进制兼容性和源码兼容性，因为用户在调用时需要提供比以前更多的信息。
然而，即使添加[默认实参](functions.md#parameters-with-default-values)也会破坏兼容性。

例如，假设在 `lib.kt` 中有以下函数：

```kotlin
fun fib() = … // Returns zero
```

以及 `client.kt` 中的以下函数：

```kotlin
fun main() {
    println(fib()) // Prints zero
}
```
在 JVM 上编译这两个文件将生成输出 `LibKt.class` 和 `ClientKt.class`。

假设你重新实现并编译了 `fib` 函数来表示斐波那契数列，使得 `fib(3)` 返回 2，`fib(4)` 返回 3，依此类推。
你添加了一个形参，但为其指定了默认值零以保留现有行为：

```kotlin
fun fib(input: Int = 0) = … // Returns Fibonacci member
```

现在你需要重新编译文件 `lib.kt`。你可能以为不需要重新编译 `client.kt` 文件，并可以按如下方式调用关联的类文件：

```shell
$ kotlin ClientKt.class
```

但如果你尝试这样做，就会发生 `NoSuchMethodError`：

```text
Exception in thread "main" java.lang.NoSuchMethodError: 'int LibKt.fib()'
       at LibKt.main(fib.kt:2)
       at LibKt.main(fib.kt)
       …
```

这是因为方法签名在 Kotlin/JVM 编译器生成的字节码中发生了改变，从而破坏了二进制兼容性。

然而，源码兼容性得以保留。如果重新编译这两个文件，程序将照常运行。

### 使用重载保留二进制兼容性 {initial-collapse-state="collapsed" collapsible="true" id="use-overloads-to-preserve-binary-compatibility"}

在向已发布的 API 添加可选形参时，可以使用 [`@IntroducedAt`](java-to-kotlin-interop.md#overloads-generation) 注解来保留二进制兼容性。

为每个新的可选形参添加该注解，并附带引入该形参的版本。例如：

```kotlin
fun fib(@IntroducedAt("1.1") input: Int = 0) = …
```

编译器会利用此信息生成相应的隐藏重载。

在为 JVM 编写 Kotlin 代码时，也可以在带有默认实参的函数上使用 [`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/) 注解来生成重载。

> `@JvmOverloads` 注解不会为 Kotlin 调用方保留二进制兼容性。
> 相反，在更改已发布的 API 时，请使用 `@IntroducedAt` 注解或手动添加重载。
>
{style="warning"}

你还可以手动创建重载，而不是使用带有默认实参的单个函数。
例如，如果你希望 `fib()` 函数接受一个 `Int` 形参，请创建一个单独的重载：

```kotlin
fun fib() = … 
fun fib(input: Int) = …
```

## 避免放宽或收窄返回值类型 {id="avoid-widening-or-narrowing-return-types"}

在演进 API 时，通常会希望放宽或收窄函数的返回值类型。
例如，在 API 的后续版本中，你可能想要将返回值类型从 `List` 改为 `Collection`，或者从 `Collection` 改为 `List`。

你可能想将类型收窄为 `List`，以满足用户对索引支持的需求。
反之，你可能想将类型放宽为 `Collection`，因为你意识到所处理的数据并没有自然的顺序。

很容易理解为什么放宽返回值类型会破坏兼容性。例如，从 `List` 转换为 `Collection` 会破坏所有使用索引的代码。

你可能会认为收窄返回值类型（例如从 `Collection` 到 `List`）可以保留兼容性。
遗憾的是，虽然源码兼容性得以保留，但二进制兼容性却被破坏了。

假设在文件 `Library.kt` 中有一个演示函数：

```kotlin
public fun demo(): Number = 3
```

以及 `Client.kt` 中该函数的客户端：

```kotlin
fun main() {
    println(demo()) // Prints 3
}
```

设想这样一种情况：你更改了 demo 的返回值类型，并且只重新编译了 `Library.kt`：

```kotlin
fun demo(): Int = 3
```

当你重新运行客户端时，将发生以下错误（在 JVM 上）：

```text
Exception in thread "main" java.lang.NoSuchMethodError: 'java.lang.Number Library.demo()'
        at ClientKt.main(call.kt:2)
        at ClientKt.main(call.kt)
        …
```

发生这种情况是因为从 `main` 方法生成的字节码中包含以下指令：

```text
0: invokestatic  #12 // Method Library.demo:()Ljava/lang/Number;
```

JVM 试图调用名为 demo 且返回 `Number` 的 static 方法。
然而，由于该方法已不存在，你破坏了二进制兼容性。

## 避免在 API 中使用数据类 {id="avoid-using-data-classes-in-your-api"}

在日常开发中，数据类的优势在于为你生成的额外函数。
但在 API 设计中，这一优势变成了劣势。

例如，假设你在 API 中使用了以下数据类：

```kotlin
data class User(
    val name: String,
    val email: String
)
```

之后，你可能想要添加一个名为 `active` 的属性：

```kotlin
data class User(
    val name: String,
    val email: String,
    val active: Boolean = true
)
```

这将在两个方面破坏二进制兼容性。首先，生成的构造函数将具有不同的签名。
此外，生成的 `copy` 方法的签名也会发生变化。

原签名（在 Kotlin/JVM 上）为：

```text
public final User copy(java.lang.String, java.lang.String)
```

添加 `active` 属性后，签名变为：

```text
public final User copy(java.lang.String, java.lang.String, boolean)
```

与构造函数一样，这会破坏二进制兼容性。

虽然可以通过手动编写次构造函数并重写 `copy` 方法来解决这些问题，但为此付出的努力抵消了使用数据类带来的便利性。

数据类的另一个问题是，更改构造函数实参的顺序会影响用于析构的生成方法 `componentX`。即使这不会破坏二进制兼容性，更改顺序也必然会破坏行为兼容性。

## 避免更改注解目标 {id="avoid-changing-annotation-targets"}

当你公开一个注解时，请避免在发布库之后更改其允许的目标。更改它们可能会影响用户重新编译现有代码时应用同一注解的方式。

例如，如果注解仅声明了 `AnnotationTarget.FIELD`，则属性上的未限定注解将应用于其支持字段：

```kotlin
@Target(AnnotationTarget.FIELD)
annotation class Example

class User {
    @Example
    val name: String = ""
}
```

如果你随后添加了 `AnnotationTarget.PROPERTY`，则相同的未限定注解将改为应用于该属性：

```kotlin
@Target(AnnotationTarget.PROPERTY, AnnotationTarget.FIELD)
annotation class Example

class User {
    @Example
    val name: String = ""
}
```

这是因为 [Kotlin 编译器会优先选择 `property` 目标，然后再选择 `field` 目标](annotations.md#defaults-when-no-use-site-targets-are-specified)。只有在 `property` 不适用时才会使用 `field` 目标。

这可能会破坏期望在特定生成元素上找到该注解的工具和框架的兼容性。
特别是，`property` 目标对 Java 是不可见的。
如果 Java 反射或 Java 注解处理器需要在支持字段上查找该注解，则用户必须显式指定 `field` 使用处目标：

```kotlin
class User {
    @field:Example
    val name: String = ""
}
```

## 使用 PublishedApi 注解的注意事项 {id="considerations-for-using-the-publishedapi-annotation"}

Kotlin 允许内联函数成为库 API 的一部分。对这些函数的调用将被内联到用户编写的客户端代码中。这可能会引入兼容性问题，因此不允许这些函数调用非公共 API 声明。

如果你需要从内联公共函数中调用库的内部 API，可以通过为其加上 [`@PublishedApi`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-published-api/) 注解来实现。
这实际上使该内部声明变成了公共的，因为对它的引用最终会出现在编译后的客户端代码中。
因此，在对其进行更改时必须将其视为公共声明，因为这些更改可能会影响二进制兼容性。

## 务实地演进 API {id="evolve-apis-pragmatically"}

有些情况下，你需要随着时间的推移通过移除或更改现有声明来对库的 API 进行破坏性更改。
在本节中，我们将讨论如何务实地处理此类情况。

当用户升级到库的较新版本时，他们的项目源代码中不应出现指向你库中 API 的未解析引用。与其立即从库的公共 API 中移除某些内容，不如遵循弃用周期。这样可以给用户留出迁移到替代方案的时间。

在旧声明上使用 [`@Deprecated`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-deprecated/) 注解以表明它正在被替换。该注解的形参提供了有关弃用的重要详细信息：

* `message` 应解释正在更改的内容及原因。
* 应尽可能使用 `replaceWith` 形参以提供向新 API 的自动迁移。
* 应使用弃用级别来逐步弃用 API。要了解更多信息，请参阅 [Kotlin 文档的 Deprecated 页面](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-deprecated/)。

通常，弃用过程应首先生成警告，然后生成错误，接着隐藏声明。
这个过程应跨越几个次要版本，以便用户有时间在项目中进行所需的更改。
破坏性更改（例如移除 API）应仅在主要版本中进行。
库可以采用不同的版本控制和弃用策略，但必须传达给其用户，以建立正确的预期。

你可以在 [Kotlin 演进原则文档](kotlin-evolution-principles.md#libraries)或来自 KotlinConf 2023 由 Leonid Startsev 带来的演讲 [Evolving your Kotlin API painlessly for clients](https://www.youtube.com/watch?v=cCgXtpVPO-o&t=1468s) 中了解详情。

## 使用 RequiresOptIn 机制 {id="use-the-requiresoptin-mechanism"}

Kotlin 标准库[提供了 opt-in 机制](opt-in-requirements.md)，要求用户在使用你 API 的某一部分之前获得其显式许可。
这是通过创建标记注解实现的，这些注解本身被标注了 [`@RequiresOptIn`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-requires-opt-in/)。
你应该使用此机制来管理有关源码和行为兼容性的预期，特别是在向你的库引入新 API 时。

如果选择使用此机制，我们建议遵循以下最佳做法：

* 使用 opt-in 机制针对 API 的不同部分提供不同的保证。例如，你可以将功能标记为 _Preview_、_Experimental_ 和 _Delicate_。每个类别都应在文档和 [KDoc 注释](kotlin-doc.md)中予以明确说明，并附带适当的警告消息。
* 如果你的库使用了实验性 API，请将[该注解传播](opt-in-requirements.md#propagate-opt-in-requirements)给你的用户。这可以确保你的用户知晓你拥有仍在演进的依赖项。
* 避免使用 opt-in 机制来弃用库中已存在的声明。请改用 `@Deprecated`，如[务实地演进 API](#evolve-apis-pragmatically) 部分中所述。

## 后续步骤 {id="what-s-next"}

如果你还没有阅读过，可以考虑查看以下页面：

* 在[尽量降低心智负担](api-guidelines-minimizing-mental-complexity.md)页面中探索降低心智复杂度的策略。
* 有关有效文档实践的广泛概述，请参阅[信息详尽的文档](api-guidelines-informative-documentation.md)。