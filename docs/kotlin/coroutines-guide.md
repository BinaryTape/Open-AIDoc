<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 协程指南)

Kotlin 在其标准库中仅提供了最基础的低阶 API，以便其他库能够充分利用协程。与许多具有类似功能的其他语言不同，`async` 和 `await` 在 Kotlin 中并不是关键字，甚至不属于其标准库的一部分。此外，相比于 future 和 promise，Kotlin 的_挂起函数_（suspending function）概念为异步操作提供了一种更安全且更不易出错的抽象。

`kotlinx.coroutines` 是由 JetBrains 开发的功能丰富的协程库。它包含了一系列由本指南涵盖的高阶协程原语，包括 `.launch()`、`.async()` 等等。

这是一份关于 `kotlinx.coroutines` 核心功能的指南，通过一系列示例划分为不同的主题。
如果你更喜欢通过视频学习，可以观看 [Sebastian Aigner 的 Kotlin 协程：4 小时完整课程](https://www.youtube.com/watch?v=2kkvXR-J45E)。
该课程涵盖了协程的基础知识，并提供了有关结构化并发、取消、异常处理以及 Flow 的实用示例与练习。

要使用协程，请在项目中[添加依赖项](coroutines-basics.md#add-the-kotlinx-coroutines-library-to-your-project)引入 `kotlinx-coroutines-core` 模块。

## 目录 {id="table-of-contents"}

* [协程基础](coroutines-basics.md)
* [教程：协程与 Flow 简介](coroutines-and-flows-tutorial.md)
* [取消与超时](coroutines-cancellation.md)
* [Flow](coroutines-flow.md)
* [组合挂起函数](composing-suspending-functions.md)
* [协程上下文与调度器](coroutine-context-and-dispatchers.md)
* [调试协程](coroutines-debugging.md)
* [通道](channels.md)
* [协程异常处理](exception-handling.md)
* [共享可变状态与并发](shared-mutable-state-and-concurrency.md)
* [Select 表达式（实验性）](select-expression.md)
* [教程：使用 IntelliJ IDEA 调试协程](debug-coroutines-with-idea.md)
* [教程：使用 IntelliJ IDEA 调试 Kotlin Flow](debug-flow-with-idea.md)

## 其他参考资料 {id="additional-references"}

* [使用协程进行 UI 编程指南](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md)
* [协程设计文档 (KEEP)](https://github.com/Kotlin/KEEP/blob/master/proposals/coroutines.md)
* [完整的 kotlinx.coroutines API 参考](https://kotlinlang.org/api/kotlinx.coroutines/)
* [Android 上的协程最佳做法](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)
* [Kotlin 协程与 Flow 的其他 Android 资源](https://developer.android.com/kotlin/coroutines/additional-resources)