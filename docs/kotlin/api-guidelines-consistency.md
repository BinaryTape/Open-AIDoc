[//]: # (title: 一致性)

在 API 设计中，一致性对于确保易用性至关重要。通过保持一致的形参顺序、命名约定和错误处理机制，您的库将对用户而言更加直观可靠。遵循这些最佳做法有助于避免混淆和误用，从而带来更好的开发者体验和更健壮的应用程序。

## 保持形参顺序、命名和用法一致 {id="preserve-parameter-order-naming-and-usage"}

在设计库时，请在实参顺序、命名方案以及重载的使用上保持一致。例如，如果您现有的某个方法具有 `offset` 和 `length` 形参，那么在没有充分理由的情况下，不应在新方法中改用 `startIndex` 和 `endIndex` 等替代名称。

库提供的重载函数在行为上应该完全一致。
当用户更改传入库中的值的类型时，他们期望其行为保持一致。
例如，以下调用创建的实例完全相同，因为输入的语义是一致的：

```kotlin
BigDecimal(200)
BigDecimal(200L)
BigDecimal("200")
```

避免将 `startIndex` 和 `stopIndex` 等形参名称与 `beginIndex` 和 `endIndex` 等同义词混用。同样，对于集合中的值，请选择一个术语（例如 `element`、`item`、`entry` 或 `entity`）并在整个库中始终如一地使用它。

对相关方法的命名应保持一致且具有可预测性。例如，Kotlin 标准库包含成对出现的方法，如 `first` 与 `firstOrNull`、`single` 与 `singleOrNull`。这些成对的方法清晰地表明，某些方法可能会返回 `null`，而另一些则可能抛出异常。形参的声明应遵循从通用到具体的原则，使必要的输入排在前面，可选的输入排在最后。例如，在 [`CharSequence.findAnyOf`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/find-any-of.html) 中，`strings` 集合排在最前，其次是 `startIndex`，最后是 `ignoreCase` 标志。

假设有一个管理员工记录的库，它提供了以下用于搜索员工的 API：

```kotlin
fun findStaffBySeniority(
    startIndex: Int, 
    minYearsServiceExclusive: Int
): List<Employee>

fun findStaffByAge(
    minAgeInclusive: Int, 
    startIndex: Int
): List<Employee>
```

该 API 将极其难以被正确使用。多个相同类型的形参不仅呈现的顺序不一致，而且用法也不一致。使用您库的用户很可能会根据他们对现有函数的经验，对新函数做出不正确的假设。

## 将面向对象设计用于数据与状态 {id="use-object-oriented-design-for-data-and-state"}

Kotlin 同时支持面向对象和函数式编程风格。在 API 中应使用类来表示数据和状态。当数据和状态具有层次结构时，请考虑使用继承。

如果所需的所有状态都可以作为形参传递，则首选顶层函数。当对这些函数的调用会形成链式调用时，请考虑将它们编写为扩展函数，以提高可读性。

## 选择恰当的错误处理机制 {id="choose-the-appropriate-error-handling-mechanism"}

Kotlin 提供了多种错误处理机制。您的 API 可以抛出异常、返回 `null` 值、使用自定义结果类型，或者使用内置的 [`Result`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-result/) 类型。请确保您的库一致且恰当地使用这些选项。

当无法获取或计算数据时，使用可空返回值类型并返回 `null` 来表示数据缺失。在其他情况下，抛出异常或返回 `Result` 类型。

考虑提供重载函数，其中一个抛出异常，而另一个则将其包装在结果类型中。在这些情况下，使用 `Catching` 后缀来表明异常已在函数内部被捕获。例如，标准库中遵循该约定的 [`run`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/run.html) 与 [`runCatching`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/run-catching.html) 函数，以及协程库中针对通道的 [`receive`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-receive-channel/receive.html) 与 [`receiveCatching`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-receive-channel/receive-catching.html) 方法。

避免在常规控制流中使用异常。请将您的 API 设计为在尝试执行操作之前允许进行条件检查，从而避免不必要的错误处理。[命令查询分离 (Command / Query Separation)](https://martinfowler.com/bliki/CommandQuerySeparation.html) 是一种可在此处应用的实用模式。

## 保持约定与质量 {id="maintain-conventions-and-quality"}

一致性的最后一个方面并非关乎库本身的设计，而是关乎保持高水平的质量。

您应该使用自动化工具（linter）进行静态分析，以确保您的代码同时遵循通用的 Kotlin 约定以及项目特定的约定。

Kotlin 库还应提供一套单元测试和集成测试套件，覆盖所有 API 入口点在文档中记录的行为。测试应包含广泛的输入，特别是已知的边界和边缘情况。任何未经测试的行为都应被视为（充其量）不可靠的。

在开发过程中使用此测试套件来验证更改不会破坏现有行为。作为标准化构建与发布流水线的一部分，在每次发布时运行这些测试。像 [Kover](https://github.com/Kotlin/kotlinx-kover) 这样的工具可以集成到您的构建过程中，以衡量覆盖率并生成报告。

## 下一步 {id="next-step"}

在本指南的下一部分中，您将了解可预测性。

[前往下一部分](api-guidelines-predictability.md)