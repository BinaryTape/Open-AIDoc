[//]: # (title: 协程)

应用程序通常需要同时执行多个任务，例如响应用户输入、加载数据或更新屏幕。
为了支持这一点，它们依赖于并发，并发允许各个操作独立运行而不会互相阻塞。

并发运行任务最常见的方式是使用线程，线程是由操作系统管理的独立执行路径。
然而，线程相对较重，创建过多线程可能会导致性能问题。

为了支持高效并发，Kotlin 采用了围绕*协程*构建的异步编程，它允许你使用挂起函数以自然、顺序的风格编写异步代码。
协程是线程的轻量级替代品。
它们可以在不阻塞系统资源的情况下挂起，并且对资源消耗友好，因此更适合细粒度的并发。

大多数协程功能由 [`kotlinx.coroutines`](https://github.com/Kotlin/kotlinx.coroutines) 库提供，
该库包含用于启动协程、处理并发、操作异步流等工具。

如果你是 Kotlin 协程的新手，在深入研究更复杂的主题之前，请先阅读[协程基础](coroutines-basics.md)指南。
本指南通过简单的示例介绍了挂起函数、协程构建器以及结构化并发的关键概念：

<a href="coroutines-basics.md" as="button" mode="rock" icon="arrow-right" icon-position="right">开始使用协程</a>

> 查看示例项目 [KotlinConf app](https://github.com/JetBrains/kotlinconf-app)，了解协程在实际中的用法。
> 
{style="tip"}

## 协程概念 {id="coroutine-concepts"}

`kotlinx.coroutines` 库提供了用于并发运行任务、组织协程执行以及管理共享状态的核心构建块。

### 挂起函数与协程构建器 {id="suspending-functions-and-coroutine-builders"}

Kotlin 中的协程构建在挂起函数之上，挂起函数允许代码在不阻塞线程的情况下暂停和恢复。
`suspend` 关键字用于标记可以异步执行长时间运行操作的函数。

要启动新协程，请使用协程构建器，例如 [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) 和 [`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html)。
这些构建器是 [`CoroutineScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-scope/) 上的扩展函数，后者定义了协程的生命周期并提供协程上下文。

你可以在[协程基础](coroutines-basics.md)和[组合挂起函数](composing-suspending-functions.md)中详细了解这些构建器。

### 协程上下文与行为 {id="coroutine-context-and-behavior"}

从 `CoroutineScope` 启动协程会创建一个控制其执行的上下文。
构建器函数（如 `.launch()` 和 `.async()`）会自动创建一组元素，用于定义协程的行为：

* [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 接口跟踪协程的生命周期并启用结构化并发。
* [`CoroutineDispatcher`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-dispatcher/) 控制协程在何处运行，例如在后台线程或 UI 应用程序的主线程上。
* [`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/) 处理未捕获的异常。

这些元素以及其他可能存在的元素构成了[_协程上下文_](coroutine-context-and-dispatchers.md)，默认情况下它从协程的父级继承。
该上下文形成一个层次结构以实现结构化并发，其中相关的协程可以一起[取消](coroutines-cancellation.md)或作为一个整体[处理异常](exception-handling.md)。

### 异步流与共享可变状态 {id="asynchronous-flow-and-shared-mutable-state"}

Kotlin 提供了多种协程间通信的方式。
根据你希望如何在协程之间共享值，选择以下选项之一：

* [`Flow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/) 仅在协程主动收集值时才会生成这些值。
* [`Channel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/) 允许各个协程发送和接收值，每个值恰好传递给一个协程。
* [`SharedFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/) 会持续向所有处于活动状态的收集协程共享每个值。

当多个协程需要访问或更新相同的数据时，它们便会_共享可变状态_。
如果缺乏协调，这可能会导致竞争条件，使各个操作以不可预测的方式相互干扰。
要安全地管理共享可变状态，请使用 [`StateFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-state-flow/#) 来包装共享数据。
之后，你可以在一个协程中更新它，并在其他协程中收集其最新值。
<!-- Learn more in [Shared mutable state and concurrency](shared-mutable-state-and-concurrency.md). -->

欲了解更多信息，请参阅 [Flow](coroutines-flow.md)、[Channel](channels.md) 以及[协程与流教程](coroutines-and-flows-tutorial.md)。

## 后续内容 {id="what-s-next"}

* 在[协程基础指南](coroutines-basics.md)中学习协程、挂起函数和构建器的基础知识。
* 在[组合挂起函数](coroutine-context-and-dispatchers.md)中探索如何组合挂起函数并构建协程流水线。
* 了解如何使用 IntelliJ IDEA 中的内置工具[调试协程](debug-coroutines-with-idea.md)。
* 有关 Flow 的专用调试，请参阅[使用 IntelliJ IDEA 调试 Kotlin Flow](debug-flow-with-idea.md)教程。
* 阅读[协程 UI 编程指南](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md)，了解基于协程的 UI 开发。
* 查看 [Android 中使用协程的最佳做法](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)。
* 查看 [`kotlinx.coroutines` API 参考](https://kotlinlang.org/api/kotlinx.coroutines/)。