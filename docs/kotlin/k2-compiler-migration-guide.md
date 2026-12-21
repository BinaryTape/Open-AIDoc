[//]: # (title: K2 编译器迁移指南)

随着 Kotlin 语言和生态系统的持续演进，Kotlin 编译器也在不断发展。第一步是引入共享逻辑的全新 JVM 与 JS IR（中间表示）后端，从而简化了针对不同平台目标的生成代码工作。现在，其演进的下一个阶段带来了被称为 K2 的全新前端。

![Kotlin K2 编译器架构](k2-compiler-architecture.svg){width=700}

随着 K2 编译器的到来，Kotlin 前端已被完全重写，并采用了全新且更高效的架构。新编译器带来的根本性变化是使用了一个包含更多语义信息的统一定义数据结构。该前端负责执行语义分析、调用解析以及类型推断。

全新架构与丰富的数据结构使得 K2 编译器能够带来以下优势：

* **改进的调用解析和类型推断**。编译器的表现更加一致，并且能够更好地理解你的代码。
* **更容易为新语言特性引入语法糖**。未来引入新功能时，你将能够编写更加简洁、更具可读性的代码。
* **更快的编译速度**。编译时间可以[显著缩短](#performance-improvements)。
* **增强的 IDE 性能**。IntelliJ IDEA 和 Android Studio 使用 K2 编译器来分析你的 Kotlin 代码，从而提升了稳定性并带来了性能改进。更多信息请参阅 [IDE 支持](#support-in-ides)。

本指南将：

* 解释全新 K2 编译器的优势。
* 重点说明你在迁移过程中可能会遇到的变化，以及如何相应地调整代码。
* 介绍如何回滚到之前的版本。

> 全新 K2 编译器从 2.0.0 开始默认启用。有关 Kotlin 2.0.0 提供的全新特性以及全新 K2 编译器的更多信息，请参阅 [Kotlin 2.0.0 的最新变化](whatsnew20.md)。
>
{style="note"}

## 性能提升 {id="performance-improvements"}

为了评估 K2 编译器的性能，我们在两个开源项目上运行了性能测试：[Anki-Android](https://github.com/ankidroid/Anki-Android) 和 [Exposed](https://github.com/JetBrains/Exposed)。以下是我们发现的主要性能改进：

* K2 编译器带来了高达 94% 的编译速度提升。例如，在 Anki-Android 项目中，全新构建时间从 Kotlin 1.9.23 中的 57.7 秒缩短至 Kotlin 2.0.0 中的 29.7 秒。
* 使用 K2 编译器后，初始化阶段提速高达 488%。例如，在 Anki-Android 项目中，增量构建的初始化阶段从 Kotlin 1.9.23 中的 0.126 秒缩减到 Kotlin 2.0.0 中的仅 0.022 秒。
* 与之前的编译器相比，Kotlin K2 编译器在分析阶段的速度提升了高达 376%。例如，在 Anki-Android 项目中，增量构建的分析时间从 Kotlin 1.9.23 中的 0.581 秒大幅缩减至 Kotlin 2.0.0 中的仅 0.122 秒。

有关这些改进的更多详细信息，以及详细了解我们如何分析 K2 编译器的性能，请参阅我们的[博客文章](https://blog.jetbrains.com/kotlin/2024/04/k2-compiler-performance-benchmarks-and-how-to-measure-them-on-your-projects/)。

## 语言特性改进 {id="language-feature-improvements"}

Kotlin K2 编译器改进了与[智能转换](#smart-casts)和 [Kotlin Multiplatform](#kotlin-multiplatform)相关的语言特性。

### 智能转换 {id="smart-casts"}

Kotlin 编译器可以在特定情况下自动将对象转换为某种类型，从而省去你显式指定类型的麻烦。这被称为[智能转换](typecasts.md#smart-casts)。Kotlin K2 编译器现在能在比以往更多的场景中执行智能转换。

在 Kotlin 2.0.0 中，我们在以下方面对智能转换进行了改进：

* [局部变量和更广的作用域](#local-variables-and-further-scopes)
* [使用逻辑“或”运算符进行类型检查](#type-checks-with-the-logical-or-operator)
* [内联函数](#inline-functions)
* [具有函数类型的属性](#properties-with-function-types)
* [异常处理](#exception-handling)
* [自增和自减运算符](#increment-and-decrement-operators)

#### 局部变量和更广的作用域 {id="local-variables-and-further-scopes"}

此前，如果一个变量在 `if` 条件语句中被求值判定为非 `null`，该变量就会被智能转换。关于该变量的信息随后会在该 `if` 代码块的作用域内进一步共享。

但是，如果你在 `if` 条件**外部**声明了该变量，则在 `if` 条件内将无法获得关于该变量的信息，因此它无法被智能转换。这种行为在 `when` 表达式和 `while` 循环中也会出现。

从 Kotlin 2.0.0 开始，如果你在 `if`、`when` 或 `while` 条件中使用变量之前声明了它，那么编译器收集到的关于该变量的任何信息都可以在相应的代码块中访问，以便进行智能转换。

当你想要将布尔条件提取到变量中时，这会非常有用。这样你可以为变量指定一个有意义的名称，从而提高代码的可读性，并使以后在代码中重用该变量成为可能。例如：

```kotlin
class Cat {
    fun purr() {
        println("Purr purr")
    }
}

fun petAnimal(animal: Any) {
    val isCat = animal is Cat
    if (isCat) {
        // 在 Kotlin 2.0.0 中，编译器可以访问有关 isCat 的信息，
        // 因此它知道 animal 已被智能转换为 Cat 类型。
        // 因此，可以调用 purr() 函数。
        // 在 Kotlin 1.9.20 中，编译器不知道智能转换，
        // 因此调用 purr() 函数会触发错误。
        animal.purr()
    }
}

fun main(){
    val kitty = Cat()
    petAnimal(kitty)
    // Purr purr
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-local-variables" validate="false"}

#### 使用逻辑“或”运算符进行类型检查 {id="type-checks-with-the-logical-or-operator"}

在 Kotlin 2.0.0 中，如果你使用“或”运算符（`||`）组合对象的类型检查，它们将被智能转换为最接近的公共超类型。在此变更之前，智能转换总是转换为 `Any` 类型。

在这种情况下，此前你仍然必须在之后手动检查对象类型，然后才能访问其任何属性或调用其函数。例如：

```kotlin
interface Status {
    fun signal() {}
}

interface Ok : Status
interface Postponed : Status
interface Declined : Status

fun signalCheck(signalStatus: Any) {
    if (signalStatus is Postponed || signalStatus is Declined) {
        // signalStatus 被智能转换为公共超类型 Status
        signalStatus.signal()
        // 在 Kotlin 2.0.0 之前，signalStatus 会被智能转换为 Any 类型，
        // 因此调用 signal() 函数会触发未解析引用（Unresolved reference）错误。
        // 只有在进行了另一次类型检查后，才能成功调用 signal() 函数：
        
        // check(signalStatus is Status)
        // signalStatus.signal()
    }
}
```

> 该公共超类型是[联合类型](https://en.wikipedia.org/wiki/Union_type)的一种**近似**。联合类型[目前在 Kotlin 中尚不受支持](https://youtrack.jetbrains.com/issue/KT-13108/Denotable-union-and-intersection-types)。
>
{style="note"}

#### 内联函数 {id="inline-functions"}

在 Kotlin 2.0.0 中，K2 编译器以不同方式处理内联函数，使其能够结合其他编译器分析来确定是否可以安全地进行智能转换。

具体而言，内联函数现在被视为具有隐式的 [`callsInPlace`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.contracts/-contract-builder/calls-in-place.html) 协约。这意味着传递给内联函数的任何 lambda 表达式都会就地调用。由于 lambda 表达式是就地调用的，因此编译器知道 lambda 表达式不会泄露其函数体内包含的任何变量的引用。

编译器利用这些知识结合其他编译器分析，来决定是否可以安全地对捕获的任何变量执行智能转换。例如：

```kotlin
interface Processor {
    fun process()
}

inline fun inlineAction(f: () -> Unit) = f()

fun nextProcessor(): Processor? = null

fun runProcessor(): Processor? {
    var processor: Processor? = null
    inlineAction {
        // 在 Kotlin 2.0.0 中，编译器知道 processor 是局部变量，
        // 且 inlineAction() 是内联函数，因此对 processor 的引用不会泄露。
        // 所以，对 processor 进行智能转换是安全的。
      
        // 如果 processor 不为 null，则 processor 会被智能转换
        if (processor != null) {
            // 编译器知道 processor 不为 null，因此不需要安全调用
            processor.process()

            // 在 Kotlin 1.9.20 中，必须执行安全调用：
            // processor?.process()
        }

        processor = nextProcessor()
    }

    return processor
}
```

#### 具有函数类型的属性 {id="properties-with-function-types"}

在之前的 Kotlin 版本中存在一个缺陷，即具有函数类型的类属性不会被智能转换。我们在 Kotlin 2.0.0 和 K2 编译器中修复了这一行为。例如：

```kotlin
class Holder(val provider: (() -> Unit)?) {
    fun process() {
        // 在 Kotlin 2.0.0 中，如果 provider 不为 null，
        // 它就会被智能转换
        if (provider != null) {
            // 编译器知道 provider 不为 null
            provider()

            // 在 1.9.20 中，编译器不知道 provider 不为 null，
            // 因此会触发错误：
            // Reference has a nullable type '(() -> Unit)?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

如果你重载了 `invoke` 运算符，此项更改同样适用。例如：

```kotlin
interface Provider {
    operator fun invoke()
}

interface Processor : () -> String

class Holder(val provider: Provider?, val processor: Processor?) {
    fun process() {
        if (provider != null) {
            provider() 
            // 在 1.9.20 中，编译器会触发错误： 
            // Reference has a nullable type 'Provider?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

#### 异常处理 {id="exception-handling"}

在 Kotlin 2.0.0 中，我们改进了异常处理，以便智能转换信息可以传递给 `catch` 和 `finally` 代码块。这一变化使你的代码更加安全，因为编译器会跟踪你的对象是否具有可空类型。例如：

```kotlin
//sampleStart
fun testString() {
    var stringInput: String? = null
    // stringInput 被智能转换为 String 类型
    stringInput = ""
    try {
        // 编译器知道 stringInput 不为 null
        println(stringInput.length)
        // 0

        // 编译器拒绝 stringInput 之前的智能转换信息。
        // 现在 stringInput 具有 String? 类型。
        stringInput = null

        // 触发异常
        if (2 > 1) throw Exception()
        stringInput = ""
    } catch (exception: Exception) {
        // 在 Kotlin 2.0.0 中，编译器知道 stringInput 可能为 null，
        // 因此 stringInput 保持可空。
        println(stringInput?.length)
        // null

        // 在 Kotlin 1.9.20 中，编译器提示不需要安全调用，
        // 但这是不正确的。
    }
}
//sampleEnd
fun main() {
    testString()
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-exception-handling"}

#### 自增和自减运算符 {id="increment-and-decrement-operators"}

在 Kotlin 2.0.0 之前，编译器无法识别在使用自增或自减运算符后对象的类型可能会发生改变。由于编译器无法准确跟踪对象类型，你的代码可能会导致无法解析的引用错误。在 Kotlin 2.0.0 中，这已得到修复：

```kotlin
interface Rho {
    operator fun inc(): Sigma = TODO()
}

interface Sigma : Rho {
    fun sigma() = Unit
}

interface Tau {
    fun tau() = Unit
}

fun main(input: Rho) {
    var unknownObject: Rho = input

    // 检查 unknownObject 是否继承自 Tau 接口
    // 注意，unknownObject 有可能同时继承了 Rho 和 Tau 接口。
    if (unknownObject is Tau) {

        // 使用来自接口 Rho 的重载 inc() 运算符。
        // 在 Kotlin 2.0.0 中，unknownObject 的类型被智能转换为 Sigma。
        ++unknownObject

        // 在 Kotlin 2.0.0 中，编译器知道 unknownObject 的类型为 Sigma，
        // 因此可以成功调用 sigma() 函数。
        unknownObject.sigma()

        // 在 Kotlin 1.9.20 中，调用 inc() 时编译器不会执行智能转换，
        // 因此编译器仍认为 unknownObject 的类型为 Tau。
        // 调用 sigma() 函数会抛出编译时错误。
        
        // 在 Kotlin 2.0.0 中，编译器知道 unknownObject 的类型为 Sigma，
        // 因此调用 tau() 函数会抛出编译时错误。
        unknownObject.tau()
        // Unresolved reference 'tau'

        // 在 Kotlin 1.9.20 中，由于编译器错误地认为 unknownObject 的类型为 Tau，
        // 虽然可以调用 tau() 函数，但会抛出 ClassCastException。
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-increment-decrement-operators" validate="false"}

### Kotlin 多平台 {id="kotlin-multiplatform"}

K2 编译器在 Kotlin 多平台相关的以下方面进行了改进：

* [编译期间分离公共源集和平台源集](#separation-of-common-and-platform-sources-during-compilation)
* [expected 和 actual 声明具有不同的可见性级别](#different-visibility-levels-of-expected-and-actual-declarations)

#### 编译期间分离公共源集和平台源集 {id="separation-of-common-and-platform-sources-during-compilation"}

此前，Kotlin 编译器的设计使其无法在编译时保持公共源集和平台源集彼此独立。因此，公共代码可以访问平台代码，从而导致各平台之间的行为产生差异。此外，来自公共代码的某些编译器设置和依赖项以前会泄露到平台代码中。

在 Kotlin 2.0.0 中，我们对全新 Kotlin K2 编译器的实现包括了对编译方案的重新设计，以确保公共源集和平台源集之间实现严格分离。当你使用 [expected 和 actual 函数](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-functions)时，这种变化最为明显。此前，公共代码中的函数调用可能会解析为平台代码中的函数。例如：

<table>
   <tr>
       <td>公共代码</td>
       <td>平台代码</td>
   </tr>
   <tr>
<td>

```kotlin
fun foo(x: Any) = println("common foo")

fun exampleFunction() {
    foo(42)
}
```

</td>
<td>

```kotlin
// JVM
fun foo(x: Int) = println("platform foo")

// JavaScript
// JavaScript 平台上没有 foo() 函数重载
```

</td>
</tr>
</table>

在此示例中，根据所运行的平台不同，公共代码具有不同的行为：

* 在 JVM 平台上，在公共代码中调用 `foo()` 函数会导致调用平台代码中的 `foo()` 函数，输出为 `platform foo`。
* 在 JavaScript 平台上，在公共代码中调用 `foo()` 函数会导致调用公共代码中的 `foo()` 函数，输出为 `common foo`，因为平台代码中没有此类可用函数。

在 Kotlin 2.0.0 中，公共代码无法访问平台代码，因此两个平台都会成功将 `foo()` 函数解析为公共代码中的 `foo()` 函数：`common foo`。

除了提高跨平台行为的一致性之外，我们还努力修复了 IntelliJ IDEA 或 Android Studio 与编译器之间存在行为冲突的情况。例如，当你使用 [expected 和 actual 类](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-classes)时，会发生以下情况：

<table>
   <tr>
       <td>公共代码</td>
       <td>平台代码</td>
   </tr>
   <tr>
<td>

```kotlin
expect class Identity {
    fun confirmIdentity(): String
}

fun common() {
    // 在 2.0.0 之前，这会触发仅限 IDE 的错误
    Identity().confirmIdentity()
    // RESOLUTION_TO_CLASSIFIER : Expected class Identity has no default constructor.
}
```

</td>
<td>

```kotlin
actual class Identity {
    actual fun confirmIdentity() = "expect class fun: jvm"
}
```

</td>
</tr>
</table>

在此示例中，expected 类 `Identity` 没有默认构造函数，因此无法在公共代码中成功调用。此前，该错误仅由 IDE 报告，但代码在 JVM 上仍能编译成功。然而，现在编译器会正确报错：

```none
Expected class 'expect class Identity : Any' does not have default constructor
```

##### 解析行为未发生变化的情况 {id="when-resolution-behavior-doesn-t-change"}

我们仍在向新编译方案迁移的过程中，因此当你调用不在同一个源集内的函数时，解析行为依然保持一致。你在公共代码中使用来自多平台库的重载时，将主要注意到这种差异。

假设你有一个库，其中包含两个签名不同的 `whichFun()` 函数：

```kotlin
// 示例库

// 模块：common
fun whichFun(x: Any) = println("common function") 

// 模块：JVM
fun whichFun(x: Int) = println("platform function")
```

如果你在公共代码中调用 `whichFun()` 函数，将解析为库中实参类型最相关的函数：

```kotlin
// 使用该示例库作为 JVM 目标的项目

// 模块：common
fun main(){
    whichFun(2) 
    // platform function
}
```

相比之下，如果你在同一个源集中声明 `whichFun()` 的重载，则会解析来自公共代码的函数，因为你的代码无法访问特定于平台的版本：

```kotlin
// 未使用示例库

// 模块：common
fun whichFun(x: Any) = println("common function") 

fun main(){
    whichFun(2) 
    // common function
}

// 模块：JVM
fun whichFun(x: Int) = println("platform function")
```

与多平台库类似，由于 `commonTest` 模块位于单独的源集中，它也仍然可以访问特定于平台的代码。因此，解析对 `commonTest` 模块中函数的调用所表现出的行为与旧编译方案中的行为相同。

未来，这些遗留情况将与新编译方案更加保持一致。

#### expected 和 actual 声明具有不同的可见性级别 {id="different-visibility-levels-of-expected-and-actual-declarations"}

在 Kotlin 2.0.0 之前，如果你在 Kotlin 多平台项目中使用了 [expected 和 actual 声明](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)，它们必须具有相同的[可见性级别](visibility-modifiers.md)。Kotlin 2.0.0 现在也支持不同的可见性级别，但**前提**是 actual 声明比 expected 声明_更_宽松。例如：

```kotlin
expect internal class Attribute // 可见性为 internal
actual class Attribute          // 可见性默认为 public，
                                // 更加宽松
```

同样，如果你在 actual 声明中使用了[类型别名](type-aliases.md)，**底层类型**的可见性应当与 expected 声明相同或更宽松。例如：

```kotlin
expect internal class Attribute                 // 可见性为 internal
internal actual typealias Attribute = Expanded

class Expanded                                  // 可见性默认为 public，
                                                // 更加宽松
```

## 如何启用 Kotlin K2 编译器 {id="how-to-enable-the-kotlin-k2-compiler"}

从 Kotlin 2.0.0 开始，Kotlin K2 编译器默认启用。

要升级 Kotlin 版本，请在你的 [Gradle](gradle-configure-project.md#apply-the-plugin) 和 [Maven](maven-configure-project.md) 构建脚本中将其更改为 2.0.0 或更高版本。

### 在 Gradle 中使用 Kotlin 构建报告 {id="use-kotlin-build-reports-with-gradle"}

Kotlin [构建报告](gradle-compilation-and-caches.md#build-reports)提供了 Kotlin 编译器任务在不同编译阶段花费的时间信息，以及使用了哪种编译器和 Kotlin 版本，还有编译是否为增量编译。这些构建报告对于评估构建性能非常有用。它们比 [Gradle 构建扫描 (build scans)](https://scans.gradle.com/) 能够提供更深入了解 Kotlin 编译流水线的洞察，因为它们为你提供了所有 Gradle 任务性能的概览。

#### 如何启用构建报告 {id="how-to-enable-build-reports"}

要启用构建报告，请在 `gradle.properties` 文件中声明你希望保存构建报告输出的位置：

```none
kotlin.build.report.output=file
```

输出可使用以下值及其组合：

| 选项            | 描述                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
|---------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `file`        | 以人类可读的格式将构建报告保存到本地文件。默认路径为 `${project_folder}/build/reports/kotlin-build/${project_name}-timestamp.txt`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `single_file` | 以对象格式将构建报告保存到指定的本地文件中。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `build_scan`  | 将构建报告保存到 [构建扫描 (build scan)](https://scans.gradle.com/) 的 `custom values` 部分中。请注意，Gradle Enterprise 插件限制了自定义值的数量及其长度。在大型项目中，某些值可能会丢失。                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `http`        | 使用 HTTP(S) 发送构建报告。POST 方法以 JSON 格式发送指标。你可以在 [Kotlin 仓库](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/report/data/GradleCompileStatisticsData.kt) 中查看所发送数据的当前版本。你可以在[这篇博客文章](https://blog.jetbrains.com/kotlin/2022/06/introducing-kotlin-build-reports/?_gl=1*1a7pghy*_ga*MTcxMjc1NzE5Ny4xNjY1NDAzNjkz*_ga_9J976DJZ68*MTcxNTA3NjA2NS4zNzcuMS4xNzE1MDc2MDc5LjQ2LjAuMA..&_ga=2.265800911.1124071296.1714976764-1712757197.1665403693#enable_build_reports)中找到 HTTP 端点示例 |
| `json`        | 以 JSON 格式将构建报告保存到本地文件。在 `kotlin.build.report.json.directory` 中设置构建报告的位置。默认名称为 `${project_name}-build-<date-time>-<index>.json`。                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

有关构建报告支持功能的更多信息，请参阅[构建报告](gradle-compilation-and-caches.md#build-reports)。

## IDE 中的支持 {id="support-in-ides"}

IntelliJ IDEA 和 Android Studio 均完全支持 K2 编译器，并默认使用它来改进代码分析、代码补全和高亮显示。你无需进行任何配置。升级到最新版本即可体验这些优势。

## 在 Kotlin Playground 中尝试 Kotlin K2 编译器 {id="try-the-kotlin-k2-compiler-in-the-kotlin-playground"}

Kotlin Playground 支持 Kotlin 2.0.0 及更高版本。[快来体验吧！](https://pl.kotl.in/czuoQprce)

## 如何回滚到之前的编译器 {id="how-to-roll-back-to-the-previous-compiler"}

要在 Kotlin 2.0.0–2.3.21 中使用之前的编译器，可以执行以下操作之一：

* 在 `build.gradle.kts` 文件中，[将语言版本设置](gradle-compiler-options.md#example-of-setting-languageversion)为 `1.9`。

  或者
* 使用以下编译器选项：`-language-version 1.9`。

从 Kotlin 2.4.0 起，你将无法回滚到之前的编译器。

## 变更 {id="changes"}

随着新前端的引入，Kotlin 编译器经历了几项重要变更。我们首先重点介绍影响您代码的最显著修改，解释具体的变化并详细说明后续的最佳做法。如果您想了解更多信息，我们已将这些变更按[主题领域](#per-subject-area)进行了分类整理，以便您进一步阅读。

本节重点介绍以下修改：

* [带有支持字段的 open 属性必须立即初始化](#immediate-initialization-of-open-properties-with-backing-fields)
* [弃用投影接收器上的合成 setter](#deprecated-synthetics-setter-on-a-projected-receiver)
* [禁止使用无法访问的泛型类型](#forbidden-use-of-inaccessible-generic-types)
* [同名 Kotlin 属性与 Java 字段的解析顺序保持一致](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name)
* [改进了 Java 基本类型数组的 null 安全](#improved-null-safety-for-java-primitive-arrays)
* [对 expected 类中的抽象成员采用更严格的规则](#stricter-rules-for-abstract-members-in-expected-classes)

### 带有支持字段的 open 属性必须立即初始化 {id="immediate-initialization-of-open-properties-with-backing-fields"}

**变更了什么？**

在 Kotlin 2.0 中，所有带有支持字段的 `open` 属性都必须立即初始化；否则，将收到编译错误。此前，只有 `open var` 属性需要立即初始化，但现在这一规则也延伸到了带有支持字段的 `open val` 属性：

```kotlin
open class Base {
    open val a: Int
    open var b: Int
    
    init {
        // 从 Kotlin 2.0 开始报错，此前能够成功编译
        this.a = 1 //Error: open val must have initializer
        // 始终报错
        this.b = 1 // Error: open var must have initializer
    }
}

class Derived : Base() {
    override val a: Int = 2
    override var b = 2
}
```

这项变更让编译器的行为更加可预测。假设这样一个场景：一个 `open val` 属性被带有自定义 setter 的 `var` 属性所重写。

如果使用了自定义 setter，延迟初始化可能会引发困惑，因为不明确您是想初始化支持字段还是想调用该 setter。在过去，如果您想调用 setter，旧编译器无法保证该 setter 随后会初始化支持字段。

**现在的最佳做法是什么？**

我们建议您始终立即初始化带有支持字段的 open 属性，因为我们认为这种做法既高效又不易出错。

但是，如果您不想立即初始化某个属性，您可以：

* 将该属性设为 `final`。
* 使用允许延迟初始化的私有支持属性。

要了解更多信息，请参阅 [YouTrack 上的对应问题](https://youtrack.jetbrains.com/issue/KT-57555)。

### 弃用投影接收器上的合成 setter {id="deprecated-synthetics-setter-on-a-projected-receiver"}

**变更了什么？**

如果您使用 Java 类的合成 setter 分配一个与该类的投影类型相冲突的类型，将会触发错误。

假设您有一个名为 `Container` 的 Java 类，其中包含 `getFoo()` 和 `setFoo()` 方法：

```java
public class Container<E> {
    public E getFoo() {
        return null;
    }
    public void setFoo(E foo) {}
}
```

如果在以下 Kotlin 代码中，`Container` 类的实例使用了投影类型，那么使用 `setFoo()` 方法始终会生成错误。但是，直到 Kotlin 2.0.0 起，合成的 `foo` 属性才会触发错误：

```kotlin
fun exampleFunction(starProjected: Container<*>, inProjected: Container<in Number>, sampleString: String) {
    starProjected.setFoo(sampleString)
    // 自 Kotlin 1.0 起报错

    // 合成 setter `foo` 被解析为 `setFoo()` 方法
    starProjected.foo = sampleString
    // 自 Kotlin 2.0.0 起报错

    inProjected.setFoo(sampleString)
    // 自 Kotlin 1.0 起报错

    // 合成 setter `foo` 被解析为 `setFoo()` 方法
    inProjected.foo = sampleString
    // 自 Kotlin 2.0.0 起报错
}
```

**现在的最佳做法是什么？**

如果您发现此变更在代码中引入了错误，您可能需要重新考虑如何构建类型声明。您可能不需要使用类型投影，或者可能需要从代码中移除对应的赋值操作。

要了解更多信息，请参阅 [YouTrack 上的对应问题](https://youtrack.jetbrains.com/issue/KT-54309)。

### 禁止使用无法访问的泛型类型 {id="forbidden-use-of-inaccessible-generic-types"}

**变更了什么？**

由于 K2 编译器采用了新架构，我们更改了处理无法访问的泛型类型的方式。通常情况下，您永远不应该在代码中依赖无法访问的泛型类型，因为这表明项目的构建配置存在错误，导致编译器无法访问编译所需的信息。在 Kotlin 2.0.0 中，您不能声明或调用包含无法访问的泛型类型的函数文字，也不能使用带有无法访问泛型类型实参的泛型类型。此限制有助于避免代码在后续引发编译器错误。

例如，假设您在某个模块中声明了一个泛型类：

```kotlin
// 模块一
class Node<V>(val value: V)
```

如果您有另一个模块（模块二）配置了对模块一的依赖项，则您的代码可以访问 `Node<V>` 类并将其用作函数类型中的类型：

```kotlin
// 模块二
fun execute(func: (Node<Int>) -> Unit) {}
// 函数编译成功
```

但是，如果您的项目配置有误，导致第三个模块（模块三）仅依赖于模块二，那么 Kotlin 编译器在编译第三个模块时将无法访问**模块一**中的 `Node<V>` 类。现在，模块三中任何使用 `Node<V>` 类型的 lambda 表达式或匿名函数在 Kotlin 2.0.0 中都会触发错误，从而避免后续在代码中出现不必要的编译器错误、崩溃以及运行时异常：

```kotlin
// 模块三
fun test() {
    // 在 Kotlin 2.0.0 中触发错误，因为隐式
    // lambda 形参 (it) 的类型解析为无法访问的 Node
    execute {}

    // 在 Kotlin 2.0.0 中触发错误，因为未使用的
    // lambda 形参 (_) 的类型解析为无法访问的 Node
    execute { _ -> }

    // 在 Kotlin 2.0.0 中触发错误，因为未使用的
    // 匿名函数形参 (_) 的类型解析为无法访问的 Node
    execute(fun (_) {})
}
```

除了函数文字包含无法访问泛型类型的值形参会触发错误之外，当类型的泛型类型实参无法访问时，也会发生错误。

例如，您在模块一中具有相同的泛型类声明。在模块二中，您声明了另一个泛型类：`Container<C>`。此外，您在模块二中声明了使用 `Container<C>` 并以泛型类 `Node<V>` 作为类型实参的函数：

<table>
   <tr>
       <td>模块一</td>
       <td>模块二</td>
   </tr>
   <tr>
<td>

```kotlin
// 模块一
class Node<V>(val value: V)
```

</td>
<td>

```kotlin
// 模块二
class Container<C>(vararg val content: C)

// 属于泛型类类型、
// 且同时拥有泛型类类型实参的函数
fun produce(): Container<Node<Int>> = Container(Node(42))
fun consume(arg: Container<Node<Int>>) {}
```

</td>
</tr>
</table>

如果您尝试在模块三中调用这些函数，在 Kotlin 2.0.0 中会触发错误，因为泛型类 `Node<V>` 在模块三中是无法访问的：

```kotlin
// 模块三
fun test() {
    // 在 Kotlin 2.0.0 中触发错误，因为泛型类 Node<V> 
    // 无法访问
    consume(produce())
}
```

在未来的版本中，我们将继续全面弃用对无法访问类型的使用。我们在 Kotlin 2.0.0 中已经开始为此类涉及无法访问类型（包括非泛型类型）的部分场景添加警告。

例如，我们使用与前面示例相同的模块结构，但将泛型类 `Node<V>` 更改为非泛型类 `IntNode`，所有函数均在模块二中声明：

<table>
   <tr>
       <td>模块一</td>
       <td>模块二</td>
   </tr>
   <tr>
<td>

```kotlin
// 模块一
class IntNode(val value: Int)
```

</td>
<td>

```kotlin
// 模块二
// 包含带有 `IntNode` 类型
// lambda 形参的函数
fun execute(func: (IntNode) -> Unit) {}

class Container<C>(vararg val content: C)

// 具有以 `IntNode` 作为
// 类型实参的泛型类类型的函数
fun produce(): Container<IntNode> = Container(IntNode(42))
fun consume(arg: Container<IntNode>) {}
```

</td>
</tr>
</table>

如果您在模块三中调用这些函数，将会触发警告：

```kotlin
// 模块三
fun test() {
    // 在 Kotlin 2.0.0 中触发警告，因为类 IntNode 
    // 无法访问。

    execute {}
    // 形参 'it' 的类 'IntNode' 无法访问。

    execute { _ -> }
    execute(fun (_) {})
    // 形参 '_' 的类 'IntNode' 无法访问。

    // 将在未来的 Kotlin 版本中触发警告，因为 IntNode 
    // 无法访问。
    consume(produce())
}
```

**现在的最佳做法是什么？**

如果您遇到了关于无法访问泛型类型的新警告，极有可能是因为构建系统配置存在问题。我们建议检查您的构建脚本和配置。

作为最后手段，您可以为模块三配置直接依赖于模块一。或者，您可以修改代码，使这些类型在同一模块内可见可用。

要了解更多信息，请参阅 [YouTrack 上的对应问题](https://youtrack.jetbrains.com/issue/KT-64474)。

### 同名 Kotlin 属性与 Java 字段的解析顺序保持一致 {id="consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name"}

**变更了什么？**

在 Kotlin 2.0.0 之前，如果您使用的 Java 和 Kotlin 类相互继承，并且包含同名的 Kotlin 属性和 Java 字段，重复名称的解析行为并不一致。IntelliJ IDEA 和编译器之间也存在冲突的行为。在为 Kotlin 2.0.0 开发新的解析行为时，我们的目标是将对用户的影响降到最低。

例如，假设有一个 Java 类 `Base`：

```java
public class Base {
    public String a = "a";

    public String b = "b";
}
```

同时有一个继承自上述 `Base` 类的 Kotlin 类 `Derived`：

```kotlin
class Derived : Base() {
    val a = "aa"

    // 声明自定义 get() 函数
    val b get() = "bb"
}

fun main() {
    // 解析为 Derived.a
    println(a)
    // aa

    // 解析为 Base.b
    println(b)
    // b
}
```

在 Kotlin 2.0.0 之前，`a` 解析为 `Derived` Kotlin 类中的 Kotlin 属性，而 `b` 则解析为 `Base` Java 类中的 Java 字段。

在 Kotlin 2.0.0 中，该示例中的解析行为保持一致，确保 Kotlin 属性优先于同名的 Java 字段。现在，`b` 解析为：`Derived.b`。

> 在 Kotlin 2.0.0 之前，如果您使用 IntelliJ IDEA 转到 `a` 的声明或用法，它会错误地导航到 Java 字段，而本应导航到 Kotlin 属性。
> 
> 从 Kotlin 2.0.0 开始，IntelliJ IDEA 可以正确导航到与编译器一致的位置。
>
{style="note"}

通用规则是子类优先。前面的示例展示了这一点，解析了来自 `Derived` 类的 Kotlin 属性 `a`，因为 `Derived` 是 `Base` Java 类的子类。

如果继承关系反转，即 Java 类继承自 Kotlin 类，则子类中的 Java 字段优先于同名的 Kotlin 属性。

参考以下示例：

<table>
   <tr>
       <td>Kotlin</td>
       <td>Java</td>
   </tr>
   <tr>
<td>

```kotlin
open class Base {
    val a = "aa"
}
```

</td>
<td>

```java
public class Derived extends Base {
    public String a = "a";
}
```

</td>
</tr>
</table>

现在在以下代码中：

```kotlin
fun main() {
    // 解析为 Derived.a
    println(a)
    // a
}
```

**现在的最佳做法是什么？**

如果此变更影响了您的代码，请考虑是否确实需要使用重复的名称。如果您希望让互相继承的 Java 或 Kotlin 类各自包含同名的字段或属性，请牢记子类中的字段或属性将享有优先权。

要了解更多信息，请参阅 [YouTrack 上的对应问题](https://youtrack.jetbrains.com/issue/KT-55017)。

### 改进了 Java 基本类型数组的 null 安全 {id="improved-null-safety-for-java-primitive-arrays"}

**变更了什么？**

从 Kotlin 2.0.0 开始，编译器能够正确推断导入到 Kotlin 中的 Java 基本类型数组的为 null 性。现在，它保留了 Java 基本类型数组上使用的 `TYPE_USE` 注解的原生为 null 性，并在其值未按照注解规则使用时报错。

通常，从 Kotlin 调用带有 `@Nullable` 和 `@NotNull` 注解的 Java 类型时，它们会获得相应的原生为 null 性：

```java
interface DataService {
    @NotNull ResultContainer<@Nullable String> fetchData();
}
```
```kotlin
val dataService: DataService = ... 
dataService.fetchData() // -> ResultContainer<String?>
```

然而此前，当 Java 基本类型数组导入到 Kotlin 时，所有 `TYPE_USE` 注解都会丢失，从而导致平台为 null 性以及可能存在安全隐患的代码：

```java
interface DataProvider {
    int @Nullable [] fetchData();
}
```

```kotlin
val dataService: DataProvider = ...
dataService.fetchData() // -> IntArray .. IntArray?
// 即使根据注解 `dataService.fetchData()` 可能为 `null`，也不会报错
// 这可能会导致 NullPointerException
dataService.fetchData()[0]
```
请注意，此问题从未影响声明本身的为 null 性注解，仅影响 `TYPE_USE` 注解。

**现在的最佳做法是什么？**

在 Kotlin 2.0.0 中，Java 基本类型数组的 null 安全现已成为 Kotlin 的标准规范，因此如果您使用了这些数组，请检查代码中是否存在新的警告和错误：

* 任何使用 `@Nullable` Java 基本类型数组而未进行显式 null 检查的代码，或者尝试向需要非空基本类型数组的 Java 方法传递 `null` 的代码，现在都将编译失败。
* 对带有 `@NotNull` 的基本类型数组执行 null 检查现在会发出“Unnecessary safe call”（不必要的安全调用）或“Comparison with null always false”（与 null 比较的结果始终为 false）警告。

要了解更多信息，请参阅 [YouTrack 上的对应问题](https://youtrack.jetbrains.com/issue/KT-54521)。

### 对 expected 类中的抽象成员采用更严格的规则 {id="stricter-rules-for-abstract-members-in-expected-classes"}

> Expected 类与 actual 类目前处于 [Beta](components-stability.md#stability-levels-explained) 阶段。
> 它们已基本稳定，但您未来可能仍需要执行一些迁移步骤。
> 我们将尽最大努力减少您未来需要做出的更改。
>
{style="warning"}

**变更了什么？**

由于使用 K2 编译器编译期间分离了通用源代码与平台源代码，我们对 expected 类中的抽象成员实施了更严格的规则。

在使用旧版编译器时，expected 非抽象类可以在不[重写函数](inheritance.md#overriding-rules)的情况下继承抽象函数。因为编译器可以同时访问通用代码和平台代码，所以编译器能够查看抽象函数在 actual 类中是否有对应的重写和定义。

现在通用源集和平台源集是分开编译的，继承的函数必须在 expected 类中显式重写，以便编译器知晓该函数不是抽象的。否则，编译器会报告 `ABSTRACT_MEMBER_NOT_IMPLEMENTED` 错误。

例如，假设您有一个通用源集，在其中声明了一个名为 `FileSystem` 的抽象类，该类具有一个抽象函数 `listFiles()`。您在平台源集中将 `listFiles()` 函数定义为 actual 声明的一部分。

在通用代码中，如果您有一个继承自 `FileSystem` 类的 expected 非抽象类 `PlatformFileSystem`，则 `PlatformFileSystem` 类会继承抽象函数 `listFiles()`。但是，在 Kotlin 中，非抽象类不能包含抽象函数。要使 `listFiles()` 函数成为非抽象函数，必须将其声明为不带 `abstract` 关键字的重写函数：

<table>
   <tr>
       <td>通用代码</td>
       <td>平台代码</td>
   </tr>
   <tr>
<td>

```kotlin
abstract class FileSystem {
    abstract fun listFiles()
}
expect open class PlatformFileSystem() : FileSystem {
    // 在 Kotlin 2.0.0 中，需要显式重写
    expect override fun listFiles()
    // 在 Kotlin 2.0.0 之前，不需要重写
}
```

</td>
<td>

```kotlin
actual open class PlatformFileSystem : FileSystem {
    actual override fun listFiles() {}
}
```

</td>
</tr>
</table>

**现在的最佳做法是什么？**

如果您在 expected 非抽象类中继承了抽象函数，请添加非抽象的重写。

要了解更多信息，请参阅 [YouTrack](https://youtrack.jetbrains.com/issue/KT-59739/K2-MPP-reports-ABSTRACTMEMBERNOTIMPLEMENTED-for-inheritor-in-common-code-when-the-implementation-is-located-in-the-actual) 上的对应问题。

### 按主题领域划分 {id="per-subject-area"}

这些主题领域列出了不太可能影响您代码的变更，但提供了相关 YouTrack 问题的链接以供进一步阅读。在“问题 ID”旁带有星号 (*) 的变更已在本节开头进行过说明。

#### 类型推断 {initial-collapse-state="collapsed" collapsible="true" id="type-inference"}

| 问题 ID                                                  | 标题                                                                                                       |
|-----------------------------------------------------------|------------------------------------------------------------------------------------------------------------|
| [KT-64189](https://youtrack.jetbrains.com/issue/KT-64189) | 属性引用的已编译函数签名中类型错误（如果类型显式为 Normal）       |
| [KT-47986](https://youtrack.jetbrains.com/issue/KT-47986) | 在构建器推断上下文中禁止隐式将类型变量推断为上界             |
| [KT-59275](https://youtrack.jetbrains.com/issue/KT-59275) | K2: 数组字面量中的泛型注解调用需要显式类型实参                         |
| [KT-53752](https://youtrack.jetbrains.com/issue/KT-53752) | 遗漏了针对交叉类型的子类型检查                                                            |
| [KT-59138](https://youtrack.jetbrains.com/issue/KT-59138) | 更改基于 Java 类型形参的类型在 Kotlin 中的默认表示                                    |
| [KT-57178](https://youtrack.jetbrains.com/issue/KT-57178) | 将前缀自增的推断类型更改为 getter 的返回值类型，而不是 inc() 运算符的返回值类型 |
| [KT-57609](https://youtrack.jetbrains.com/issue/KT-57609) | K2: 停止对逆变形参依赖 @UnsafeVariance 的存在                     |
| [KT-57620](https://youtrack.jetbrains.com/issue/KT-57620) | K2: 禁止将原始类型解析为归入成员 (subsumed members)                                                    |
| [KT-64641](https://youtrack.jetbrains.com/issue/KT-64641) | K2: 正确推断带有扩展函数形参的可调用对象的可调用引用的类型           |
| [KT-57011](https://youtrack.jetbrains.com/issue/KT-57011) | 在指定了显式类型时，使析构变量的真实类型与显式类型保持一致                    |
| [KT-38895](https://youtrack.jetbrains.com/issue/KT-38895) | K2: 修复整数字面量溢出时的不一致行为                                               |
| [KT-54862](https://youtrack.jetbrains.com/issue/KT-54862) | 匿名类型可以通过匿名函数的类型实参对外暴露                                   |
| [KT-22379](https://youtrack.jetbrains.com/issue/KT-22379) | 带有 break 的 while 循环条件可能产生不健全的智能转换                                           |
| [KT-62507](https://youtrack.jetbrains.com/issue/KT-62507) | K2: 在通用代码中禁止对 expect/actual 顶层属性进行智能转换                                |
| [KT-65750](https://youtrack.jetbrains.com/issue/KT-65750) | 改变返回值类型的自增和加法运算符必须影响智能转换                               |
| [KT-65349](https://youtrack.jetbrains.com/issue/KT-65349) | [LC] K2: 显式指定变量类型会在某些在 K1 中有效的情况下破坏绑定智能转换     |

#### 泛型 {initial-collapse-state="collapsed" collapsible="true" id="generics"}

| 问题 ID                                                   | 标题                                                                                                                                                 |
|------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-54309](https://youtrack.jetbrains.com/issue/KT-54309)* | [弃用在投影接收器上使用合成 setter](#deprecated-synthetics-setter-on-a-projected-receiver)                                  |
| [KT-57600](https://youtrack.jetbrains.com/issue/KT-57600)  | 禁止使用带泛型类型形参的方法重写带原始类型形参的 Java 方法                                                                |
| [KT-54663](https://youtrack.jetbrains.com/issue/KT-54663)  | 禁止将可能可空的类型形参传递给 \`in\` 投影的 DNN 形参                                                                     |
| [KT-54066](https://youtrack.jetbrains.com/issue/KT-54066)  | 弃用 typealias 构造函数中违反上界的行为                                                              |
| [KT-49404](https://youtrack.jetbrains.com/issue/KT-49404)  | 修复基于 Java 类的逆变捕获类型的不健全类型问题                                                                              |
| [KT-61718](https://youtrack.jetbrains.com/issue/KT-61718)  | 禁止具有自身上界和捕获类型的不健全代码                                                                                         |
| [KT-61749](https://youtrack.jetbrains.com/issue/KT-61749)  | 禁止在泛型外部类的泛型内部类中出现不健全的界限违规                                                                          |
| [KT-62923](https://youtrack.jetbrains.com/issue/KT-62923)  | K2: 针对内部类的外部超类型的投影引入 PROJECTION_IN_IMMEDIATE_ARGUMENT_TO_SUPERTYPE                                       |
| [KT-63243](https://youtrack.jetbrains.com/issue/KT-63243)  | 当继承自基本类型集合且该集合具有来自另一超类型的额外特化实现时，报告 MANY_IMPL_MEMBER_NOT_IMPLEMENTED |
| [KT-60305](https://youtrack.jetbrains.com/issue/KT-60305)  | K2: 禁止对展开类型中具有型变修饰符的类型别名进行构造函数调用和继承                                              |
| [KT-64965](https://youtrack.jetbrains.com/issue/KT-64965)  | 修复因不当处理带有自身上界的捕获类型而导致的类型漏洞                                                                    |
| [KT-64966](https://youtrack.jetbrains.com/issue/KT-64966)  | 禁止泛型形参类型错误的泛型委托构造函数调用                                                                     |
| [KT-65712](https://youtrack.jetbrains.com/issue/KT-65712)  | 当上界为捕获类型时报告遗漏的上界违规                                                                                |

#### 解析 {initial-collapse-state="collapsed" collapsible="true" id="resolution"}

| 问题 ID                                                   | 标题                                                                                                                                                                                        |
|------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-55017](https://youtrack.jetbrains.com/issue/KT-55017)* | [在与基类 Java 字段进行重载解析期间优先选择派生类的 Kotlin 属性](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name) |
| [KT-58260](https://youtrack.jetbrains.com/issue/KT-58260)  | 使 invoke 约定与预期的脱糖行为保持一致                                                                                                                           |
| [KT-62866](https://youtrack.jetbrains.com/issue/KT-62866)  | K2: 当伴生对象优先于静态作用域时更改限定符解析行为                                                                                             |
| [KT-57750](https://youtrack.jetbrains.com/issue/KT-57750)  | 解析类型且存在同名类的星号导入时报告歧义错误                                                                                                  |
| [KT-63558](https://youtrack.jetbrains.com/issue/KT-63558)  | K2: 迁移关于 COMPATIBILITY_WARNING 的解析                                                                                                                                          |
| [KT-51194](https://youtrack.jetbrains.com/issue/KT-51194)  | 当依赖项类包含在同一依赖项的两个不同版本中时误报 CONFLICTING_INHERITED_MEMBERS                                                                |
| [KT-37592](https://youtrack.jetbrains.com/issue/KT-37592)  | 带接收者的函数类型的属性调用优先于扩展函数调用                                                                                               |
| [KT-51666](https://youtrack.jetbrains.com/issue/KT-51666)  | 限定 this：引入/优先考虑以类型限定 this 的情况                                                                                                                           |
| [KT-54166](https://youtrack.jetbrains.com/issue/KT-54166)  | 确认类路径中存在完全限定类名冲突时的未指定行为                                                                                                                       |
| [KT-64431](https://youtrack.jetbrains.com/issue/KT-64431)  | K2: 禁止在导入中使用类型别名作为限定符                                                                                                                                         |
| [KT-56520](https://youtrack.jetbrains.com/issue/KT-56520)  | K1/K2: 对于在较低级别存在歧义的类型引用，解析塔 (resolve tower) 工作不正常                                                                                                     |

#### 可见性 {initial-collapse-state="collapsed" collapsible="true" id="visibility"}

| 问题 ID                                                    | 标题                                                                                                                          |
|-------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| [KT-64474](https://youtrack.jetbrains.com/issue/KT-64474/)* | [将无法访问类型的使用声明为未指定行为](#forbidden-use-of-inaccessible-generic-types)                   |
| [KT-55179](https://youtrack.jetbrains.com/issue/KT-55179)   | 从内部内联函数调用私有类伴生对象成员时漏报 PRIVATE_CLASS_MEMBER_FROM_INLINE |
| [KT-58042](https://youtrack.jetbrains.com/issue/KT-58042)   | 若等效 getter 不可见，即使被重写的声明可见，也使合成属性不可见                |
| [KT-64255](https://youtrack.jetbrains.com/issue/KT-64255)   | 禁止从另一个模块中的派生类访问 internal setter                                                        |
| [KT-33917](https://youtrack.jetbrains.com/issue/KT-33917)   | 禁止从私有内联函数对外暴露匿名类型                                                               |
| [KT-54997](https://youtrack.jetbrains.com/issue/KT-54997)   | 禁止从公共 API 内联函数隐式访问非公共 API                                                        |
| [KT-56310](https://youtrack.jetbrains.com/issue/KT-56310)   | 智能转换不应影响受保护成员的可见性                                                                  |
| [KT-65494](https://youtrack.jetbrains.com/issue/KT-65494)   | 禁止从公共内联函数访问被忽略的私有运算符函数                                             |
| [KT-65004](https://youtrack.jetbrains.com/issue/KT-65004)   | K1: 重写了 protected val 的 var 的 setter 会被生成为 public                                                       |
| [KT-64972](https://youtrack.jetbrains.com/issue/KT-64972)   | 针对 Kotlin/Native，禁止在链接时被私有成员重写                                                            |

#### 注解 {initial-collapse-state="collapsed" collapsible="true" id="annotations"}

| 问题 ID                                                  | 标题                                                                                                  |
|-----------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| [KT-58723](https://youtrack.jetbrains.com/issue/KT-58723) | 如果注解不具有 EXPRESSION 目标，则禁止用其注解语句                         |
| [KT-49930](https://youtrack.jetbrains.com/issue/KT-49930) | 在检查 \`REPEATED_ANNOTATION\` 期间忽略圆括号表达式                                  |
| [KT-57422](https://youtrack.jetbrains.com/issue/KT-57422) | K2: 禁止在属性 getter 上使用以 'get' 为使用处目标的注解                                   |
| [KT-46483](https://youtrack.jetbrains.com/issue/KT-46483) | 禁止在 where 子句中的类型形参上使用注解                                                  |
| [KT-64299](https://youtrack.jetbrains.com/issue/KT-64299) | 在解析伴生对象上的注解时忽略伴生作用域                           |
| [KT-64654](https://youtrack.jetbrains.com/issue/KT-64654) | K2: 引入了用户注解与编译器必需注解之间的歧义                                |
| [KT-64527](https://youtrack.jetbrains.com/issue/KT-64527) | 枚举值上的注解不应复制到枚举值类中                                   |
| [KT-63389](https://youtrack.jetbrains.com/issue/KT-63389) | K2: 在包装到 \`()?\` 中的类型的不兼容注解上报告 \`WRONG_ANNOTATION_TARGET\` |
| [KT-63388](https://youtrack.jetbrains.com/issue/KT-63388) | K2: 在 catch 形参类型的注解上报告 \`WRONG_ANNOTATION_TARGET\`                      |

#### null 安全 {initial-collapse-state="collapsed" collapsible="true" id="null-safety"}

| 问题 ID                                                   | 标题                                                                                                                   |
|------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| [KT-54521](https://youtrack.jetbrains.com/issue/KT-54521)* | [弃用在 Java 中被注解为 Nullable 的数组类型的不安全用法](#improved-null-safety-for-java-primitive-arrays) |
| [KT-41034](https://youtrack.jetbrains.com/issue/KT-41034)  | K2: 更改安全调用与约定运算符结合时的求值语义                                  |
| [KT-50850](https://youtrack.jetbrains.com/issue/KT-50850)  | 超类型的顺序决定了继承函数的为 null 性参数                                               |
| [KT-53982](https://youtrack.jetbrains.com/issue/KT-53982)  | 在公共签名中逼近局部类型时保留为 null 性                                                    |
| [KT-62998](https://youtrack.jetbrains.com/issue/KT-62998)  | 禁止将可空类型赋值给作为不安全赋值选择器的非空 Java 字段                             |
| [KT-63209](https://youtrack.jetbrains.com/issue/KT-63209)  | 对警告级别 Java 类型的错误级别可空实参报告遗漏的错误                                    |

#### Java 互操作性 {initial-collapse-state="collapsed" collapsible="true" id="java-interoperability"}

| 问题 ID                                                  | 标题                                                                                                      |
|-----------------------------------------------------------|------------------------------------------------------------------------------------------------------------|
| [KT-53061](https://youtrack.jetbrains.com/issue/KT-53061) | 禁止在源码中出现具有相同完全限定名称的 Java 和 Kotlin 类                                            |
| [KT-49882](https://youtrack.jetbrains.com/issue/KT-49882) | 继承自 Java 集合的类根据超类型的顺序会表现出不一致的行为        |
| [KT-66324](https://youtrack.jetbrains.com/issue/KT-66324) | K2: Java 类继承自 Kotlin 私有类时的未指定行为                     |
| [KT-66220](https://youtrack.jetbrains.com/issue/KT-66220) | 将 Java vararg 方法传递给内联函数会在运行时导致数组的数组，而非普通数组 |
| [KT-66204](https://youtrack.jetbrains.com/issue/KT-66204) | 允许在 K-J-K 层次结构中重写 internal 成员                                                      |

#### 属性 {initial-collapse-state="collapsed" collapsible="true" id="properties"}

| 问题 ID                                                   | 标题                                                                                                                                         |
|------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-57555](https://youtrack.jetbrains.com/issue/KT-57555)* | [[LC] 禁止带有支持字段的 open 属性延迟初始化](#immediate-initialization-of-open-properties-with-backing-fields) |
| [KT-58589](https://youtrack.jetbrains.com/issue/KT-58589)  | 弃用在未提供主构造函数或类为局部类时遗漏的 MUST_BE_INITIALIZED                                          |
| [KT-64295](https://youtrack.jetbrains.com/issue/KT-64295)  | 在属性上存在潜在 invoke 调用时禁止递归解析                                                                      |
| [KT-57290](https://youtrack.jetbrains.com/issue/KT-57290)  | 若基类来自另一个模块，弃用从不可见的派生类对基类属性进行智能转换                                 |
| [KT-62661](https://youtrack.jetbrains.com/issue/KT-62661)  | K2: 数据类属性遗漏 OPT_IN_USAGE_ERROR                                                                                       |

#### 控制流 {initial-collapse-state="collapsed" collapsible="true" id="control-flow"}

| 问题 ID                                                  | 标题                                                                                      |
|-----------------------------------------------------------|--------------------------------------------------------------------------------------------|
| [KT-56408](https://youtrack.jetbrains.com/issue/KT-56408) | 类初始化块中的 CFA 规则在 K1 与 K2 之间不一致                  |
| [KT-57871](https://youtrack.jetbrains.com/issue/KT-57871) | 圆括号内没有 else 分支的 if 条件在 K1/K2 之间存在不一致                   |
| [KT-42995](https://youtrack.jetbrains.com/issue/KT-42995) | 在作用域函数中初始化的 try/catch 块中误报 "VAL_REASSIGNMENT" |
| [KT-65724](https://youtrack.jetbrains.com/issue/KT-65724) | 将数据流信息从 try 块传递到 catch 和 finally 块                 |

#### 枚举类 {initial-collapse-state="collapsed" collapsible="true" id="enum-classes"}

| 问题 ID                                                  | 标题                                                                                        |
|-----------------------------------------------------------|----------------------------------------------------------------------------------------------|
| [KT-57608](https://youtrack.jetbrains.com/issue/KT-57608) | 在枚举条目初始化期间禁止访问枚举类的伴生对象    |
| [KT-34372](https://youtrack.jetbrains.com/issue/KT-34372) | 报告枚举类中虚内联方法遗漏的错误                                |
| [KT-52802](https://youtrack.jetbrains.com/issue/KT-52802) | 报告在属性/字段与枚举条目之间解析时的歧义                             |
| [KT-47310](https://youtrack.jetbrains.com/issue/KT-47310) | 当伴生属性优先于枚举条目时更改限定符解析行为 |

#### 函数式 (SAM) 接口 {initial-collapse-state="collapsed" collapsible="true" id="functional-sam-interfaces"}

| 问题 ID                                                  | 标题                                                                                                           |
|-----------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------|
| [KT-52628](https://youtrack.jetbrains.com/issue/KT-52628) | 弃用未添加注解但需要 OptIn 的 SAM 构造函数用法                                         |
| [KT-57014](https://youtrack.jetbrains.com/issue/KT-57014) | 禁止从用于 JDK 函数式接口 SAM 构造函数的 lambda 中返回具有不正确为 null 性的值 |
| [KT-64342](https://youtrack.jetbrains.com/issue/KT-64342) | 可调用引用的形参类型进行 SAM 转换会导致类型转换异常 (CCE)                                           |

#### 伴生对象 {initial-collapse-state="collapsed" collapsible="true" id="companion-object"}

| 问题 ID                                                  | 标题                                                                    |
|-----------------------------------------------------------|--------------------------------------------------------------------------|
| [KT-54316](https://youtrack.jetbrains.com/issue/KT-54316) | 对伴生对象成员的非调用引用具有无效签名 |
| [KT-47313](https://youtrack.jetbrains.com/issue/KT-47313) | 当 V 具有伴生对象时更改 (V)::foo 引用的解析              |

#### 其他 {initial-collapse-state="collapsed" collapsible="true" id="miscellaneous"}

| 问题 ID                                                   | 标题                                                                                                                                      |
|------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-59739](https://youtrack.jetbrains.com/issue/KT-59739)* | 当实现在 actual 对应部分时，K2/MPP 会对通用代码中的继承者报告 [ABSTRACT_MEMBER_NOT_IMPLEMENTED] |
| [KT-49015](https://youtrack.jetbrains.com/issue/KT-49015)  | 限定 this：在出现潜在标签冲突时更改行为                                                                       |
| [KT-56545](https://youtrack.jetbrains.com/issue/KT-56545)  | 修复在 Java 子类中意外发生重载冲突时 JVM 后端中不正确的函数重整 (mangling)                                 |
| [KT-62019](https://youtrack.jetbrains.com/issue/KT-62019)  | [LC 问题] 禁止在语句位置声明带有 suspend 标记的匿名函数                                                  |
| [KT-55111](https://youtrack.jetbrains.com/issue/KT-55111)  | OptIn: 禁止在标记下调用带有默认实参（具有默认值的形参）的构造函数                                       |
| [KT-61182](https://youtrack.jetbrains.com/issue/KT-61182)  | 意外允许将 Unit 转换用于变量上的表达式 + invoke 解析                                        |
| [KT-55199](https://youtrack.jetbrains.com/issue/KT-55199)  | 禁止将带有适配的可调用引用提升为 KFunction                                                                         |
| [KT-65776](https://youtrack.jetbrains.com/issue/KT-65776)  | [LC] K2 破坏了 \`false && ...\` 与 \`false &VerticalLine;&VerticalLine; ...\`                                                             |
| [KT-65682](https://youtrack.jetbrains.com/issue/KT-65682)  | [LC] 弃用 \`header\`/\`impl\` 关键字                                                                                                |
| [KT-45375](https://youtrack.jetbrains.com/issue/KT-45375)  | 默认通过 invokedynamic + LambdaMetafactory 生成所有 Kotlin lambda 表达式                                                               |

## 与 Kotlin 版本的兼容性 {id="compatibility-with-kotlin-releases"}

以下 Kotlin 版本支持新的 K2 编译器：

| Kotlin 版本        | 稳定性级别 |
|-----------------------|-----------------|
| 2.0.0–%kotlinVersion% | Stable          |
| 1.9.20–1.9.25         | Beta            |
| 1.9.0–1.9.10          | JVM 处于 Beta 阶段     |
| 1.7.0–1.8.22          | Alpha           |

## 与 Kotlin 库的兼容性 {id="compatibility-with-kotlin-libraries"}

如果您使用的是 Kotlin/JVM，K2 编译器支持使用任何 Kotlin 版本编译的库。

如果您使用的是 Kotlin Multiplatform，K2 编译器保证支持使用 Kotlin 1.9.20 及更高版本编译的库。

## 编译器插件支持 {id="compiler-plugins-support"}

目前，Kotlin K2 编译器支持以下 Kotlin 编译器插件：

* [`all-open`](all-open-plugin.md)
* [AtomicFU](https://github.com/Kotlin/kotlinx-atomicfu)
* [`jvm-abi-gen`](https://github.com/JetBrains/kotlin/tree/master/plugins/jvm-abi-gen)
* [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects)
* [kapt](whatsnew1920.md#preview-kapt-compiler-plugin-with-k2)
* [Lombok](lombok.md)
* [`no-arg`](no-arg-plugin.md)
* [Parcelize](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize)
* [Power-assert](power-assert.md)
* [SAM with receiver](sam-with-receiver-plugin.md)
* [Serialization](serialization.md)

此外，Kotlin K2 编译器还支持：

* [Jetpack Compose](https://developer.android.com/jetpack/compose) 1.5.0 及更高版本的编译器插件。
* 自 [KSP2](https://android-developers.googleblog.com/2023/12/ksp2-preview-kotlin-k2-standalone.html) 起的 [Kotlin 符号处理 (KSP)](ksp-overview.md)。

> 如果您使用了任何其他编译器插件，请查阅其文档以确认其是否与 K2 兼容。
>
{style="tip"}

### 升级您的自定义编译器插件 {id="upgrade-your-custom-compiler-plugins"}

> 自定义编译器插件使用的是插件 API，该 API 目前处于 [Experimental](components-stability.md#stability-levels-explained) 阶段。
> 因此，API 可能会随时发生变化，我们无法保证向后兼容性。
>
{style="warning"}

根据您自定义插件的类型，升级流程分为两条路线。

#### 仅后端的编译器插件 {id="backend-only-compiler-plugins"}

如果您的插件仅实现了 `IrGenerationExtension` 扩展点，则流程与任何其他新编译器版本相同。请检查您所使用的 API 是否有任何变更，并在必要时进行修改。

#### 包含后端和前端的编译器插件 {id="backend-and-frontend-compiler-plugins"}

如果您的插件使用了与前端相关的扩展点，则需要使用新的 K2 编译器 API 重写该插件。有关新 API 的介绍，请参阅 [FIR 插件 API](https://github.com/JetBrains/kotlin/blob/master/docs/fir/fir-plugins.md)。

> 如果您对升级自定义编译器插件有任何疑问，欢迎加入我们的 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) Slack 频道，我们将竭诚为您提供帮助。
>
{style="note"}

## 分享您对新 K2 编译器的反馈 {id="share-your-feedback-on-the-new-k2-compiler"}

我们非常期待收到您的反馈！

* 请在[我们的问题跟踪器](https://youtrack.jetbrains.com/newIssue?project=KT&summary=K2+release+migration+issue&description=Describe+the+problem+you+encountered+here.&c=tag+k2-release-migration)中报告您在迁移到新 K2 编译器时遇到的任何问题。
* [启用“发送使用情况统计信息”选项](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，允许 JetBrains 收集关于 K2 使用情况的匿名数据。