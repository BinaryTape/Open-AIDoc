<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 并发加载 – 教程)

<web-summary>Kotlin 协程与 Flow 教程的第二部分，学习如何使用协程并发加载数据。</web-summary>

在上一部分中，你在加载文章的同时保持了应用程序的响应能力，但评论请求仍然是一个接一个地串行运行。

协程可以与其他协程并发运行，并有可能并行运行。
在本部分教程中，你将使用多个协程并发请求评论，从而减少总加载时间。

## 并发协程 {id="concurrent-coroutines"}

当一个操作可以在另一个操作完成之前启动时，这两个操作就是并发运行的。
在 JVM 上，协程可以在同一个线程上并发运行。
当某个协程挂起时，它会暂停使用该线程，直到它可以继续执行，从而允许另一个协程在该线程上运行。

![两个协程和其他工作共享单个线程。每个协程启动、挂起并在稍后恢复，从而允许线程在此期间执行其他工作。](concurrent-coroutines.svg){width="700"}

为了并发加载评论，你将编写的实现会为 `getArticleInfoList()` 函数返回的每个 `ArticleInfo` 对象启动一个单独的协程。
每个协程都会调用 `getComments(articleInfo)` 函数来请求该文章的评论。
当某个协程在等待响应而挂起时，UI 线程可以运行另一个协程，并调度下一个 HTTP 请求以供执行。

这使得多个 HTTP 请求可以同时处于进行中状态，即使协程在 UI 线程上是一次执行一个。

## 协程作用域与结构化并发 {id="coroutine-scopes-and-structured-concurrency"}

当你启动多个协程时，需要一种将它们作为一个组进行管理的方法。
_结构化并发_ 的原则将每个子协程连接到启动它的作用域，以便你可以对它们进行统一管理。

你可以使用 [`coroutineScope()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/coroutine-scope.html) 协程构建器函数来创建 `CoroutineScope`。
该函数接收一个挂起 lambda 表达式，并将创建的 `CoroutineScope` 用作该 [lambda 表达式的接收者](lambdas.md#function-literals-with-receiver)，从而允许你在该作用域内启动子协程。

例如，以下函数在该作用域上调用了两次 [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) 协程构建器函数以启动两个子协程。
每个子协程都会调用 [`delay()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/delay.html) 函数，该函数会将子协程挂起指定的 `Duration`，而不会阻塞线程。
要以秒为单位表示持续时间，请从 `kotlin.time` 包中导入 `seconds` 扩展属性：

```kotlin
import kotlinx.coroutines.delay
import kotlin.time.Duration.Companion.seconds

suspend fun printMessages() = coroutineScope {
    launch {
        delay(1.seconds)
        println("Hello")
    }

    launch {
        delay(2.seconds)
        println("World")
    }
}
```

第一个子协程在第二个子协程恢复并输出 `World` 之前恢复并输出 `Hello`。
`printMessages()` 函数只有在两个子协程都完成后才会返回。

## 协程的返回值 {id="return-values-from-coroutines"}

除了 `.launch()` 协程构建器函数外，你还可以使用 [`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html) 函数来启动协程。

因为它们都是 `CoroutineScope` 的扩展函数，所以你可以在 `coroutineScope()` 代码块中调用任一函数来启动子协程。

每个函数服务于不同的目的：

* 当协程不需要产生结果时，使用 `.launch()`。它会返回代表该协程的 [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 句柄。
* 当协程需要产生结果时，使用 `.async()`。它会返回一个 [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/) 句柄，代表在协程完成时可用的结果。

要获取使用 `.async()` 函数启动的协程的结果，请使用 [`await()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await.html) 函数。
如果结果尚不可用，`await()` 函数会挂起，直到协程完成，然后返回该结果：

```kotlin
suspend fun calculateAnswer(): Int = coroutineScope {
    val deferredAnswer: Deferred<Int> = async {
        6 * 7
    }

    deferredAnswer.await()
}
```

你还可以使用 [`.awaitAll()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-all.html) 扩展函数从多个 `Deferred` 句柄中获取结果。
`.awaitAll()` 函数会挂起，直到所有协程完成，并以列表形式返回它们的结果：

```kotlin
suspend fun calculateAnswers(): List<Int> = coroutineScope {
    val deferredAnswers: List<Deferred<Int>> = listOf(
        async { 6 * 7 },
        async { 7 * 8 }
    )

    deferredAnswers.awaitAll()
}
```

### 任务 – 实现并发加载 {id="task-implement-concurrent-loading"}

打开 `desktop-client/src/jvmMain/.../articles/tasks/Task2SequentialVsAsynchronous.kt` 文件。

它包含带有 `TODO()` 占位符的 `loadArticlesConcurrently()` 函数：

```kotlin
// 任务：实现文章的并发加载
suspend fun loadArticlesConcurrently(service: BlogService): List<Article> = coroutineScope {
    TODO()
}
```

通过改造 `Task1BlockVsSuspend.kt` 文件中的挂起函数 `loadArticles()` 来实现该函数。
并发加载不同 `ArticleInfo` 对象的评论，并在所有 HTTP 请求完成后返回生成的 `Article` 对象。

#### 并发加载提示 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tip"}

`loadArticlesConcurrently()` 函数已经使用 `coroutineScope()` 函数创建了 `CoroutineScope`。
将挂起函数 `loadArticles()` 中的加载逻辑复制到其代码块中，然后使用 `.async()` 为每个 `ArticleInfo` 对象启动一个子协程。

基于以下结构来实现你的解决方案：

```kotlin
val deferredArticles: List<Deferred<Article>> = articleInfoList.map { article ->
    async {
        // 请求评论并创建 Article 对象
    }
}
deferredArticles.awaitAll() // List<Article>
```

#### 并发加载解决方案 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-solution"}

这是一个解决方案示例：

1. 调用 `getArticleInfoList()` 函数以请求可用的 `ArticleInfo` 对象。
2. 使用 `.map()` 扩展函数将每个 `ArticleInfo` 对象转换为 `Deferred<Article>` 句柄：
    * 调用 `.async()` 函数启动一个子协程。
    * 在协程中，调用 `getComments()` 函数，并根据文章信息和评论创建一个 `Article` 对象。
3. 在生成的 `Deferred<Article>` 句柄列表上调用 `.awaitAll()` 扩展函数。
4. 在所有子协程完成后，返回由 `.awaitAll()` 生成的 `List<Article>`。

```kotlin
suspend fun loadArticlesConcurrently(service: BlogService): List<Article> = coroutineScope {
    service.getArticleInfoList()
        .map { article ->
            async {
                Article(
                    article,
                    service.getComments(article)
                )
            }
        }
        .awaitAll()
}
```

### 观察并发加载 {id="observe-concurrent-loading"}

运行应用程序，从 **Loading Mode** 菜单中选择 **CONCURRENT**，然后点击 **Load comments**。

应用程序会在不等待前一个响应的情况下发送各个 HTTP 请求。
当一个协程等待响应时，另一个协程可以为另一个 `ArticleInfo` 对象调用 `getComments()` 函数。

现在加载大约需要两秒钟，而不是十秒钟。
请求并发保持在进行中状态，因此是由最长的模拟延迟决定总加载时间，而不是所有延迟的总和。

![并发加载](concurrent-loading.png){width="700"}

### 测试你的实现 {id="test-your-implementation"}

运行 `desktop-client/src/jvmTest/.../articles/tasks/Task2SequentialVsAsynchronousKtTest.kt` 文件中的测试。

这些测试会检查 `loadArticlesConcurrently()` 函数是否返回预期的 `Article` 对象。
它们还会检查加载是否耗时两秒的虚拟时间，这与可能的最长模拟延迟相匹配。

在教程的下一部分中，你将探索结构化并发如何使并发加载保持可取消性。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>