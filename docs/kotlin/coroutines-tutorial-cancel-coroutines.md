<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 使用结构化并发取消并发加载 – 教程)

<web-summary>Kotlin 协程与 Flow 教程的第三部分，在此部分中你将学习结构化并发如何使协程可取消。</web-summary>

并发加载会启动多个子协程来请求评论。
当不再需要加载时，应用程序必须能够将这些协程作为一个整体统一停止。
例如，用户可能会关闭窗口、离开当前屏幕，或决定在长时间运行的加载操作完成前将其取消。
在每种情况下，应用程序都可以停止剩余的工作，而不是让其在后台继续运行。

在本部分教程中，你将探索协程的取消行为。

## 取消协程 {id="cancel-coroutines"}

协程的 `Job` 句柄表示其生命周期和父子关系。
你可以使用它在协程完成之前请求停止它。

`.launch()` 协程构建器函数返回一个 `Job`。
`.async()` 协程构建器函数返回一个 `Deferred`，它实现了 `Job` 并支持相同的取消行为。

要请求取消，请在协程的 `Job` 句柄上调用 [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 函数。

在 Articles 应用程序中，`ArticlesViewModel.loadComments()` 函数将 `loadingScope.launch()` 返回的 `Job` 存储在 `loadingJob` 属性中。
当你点击 **Cancel** 时，`ArticlesViewModel.cancelLoading()` 函数会对该 `Job` 调用 `cancel()`。

## 取消传播 {id="cancellation-propagation"}

在教程的前一部分中，`loadArticlesConcurrently()` 函数使用 `coroutineScope()` 将每个子协程连接到父级加载协程。
结构化并发确保取消一个协程也会同时取消其所有子协程。
这种行为被称为*取消传播*（cancellation propagation）。

在 **CONCURRENT** 模式下，每次调用 `.async()` 都会启动一个子协程来为 `ArticleInfo` 对象请求评论。
当应用程序取消父级加载协程时，取消操作会传播到这些子协程，并同时停止它们的工作。

### 挂起点与取消 {id="suspension-points-and-cancellation"}

在 Kotlin 中，协程取消是*协作式*的。
协程在其挂起或显式检查取消状态时会对取消做出响应。

当协程被取消时，它会继续运行，直到到达可能挂起的点，即*挂起点*（suspension point）。
如果协程在该处挂起，挂起函数会检查它是否已被取消。
如果已被取消，协程将停止并抛出 `CancellationException`。

`loadArticlesConcurrently()` 中的每个子协程都会调用挂起函数 `getComments()`。
该函数可以在等待 HTTP 响应时挂起，从而为协程提供一个可以对取消做出响应的挂起点。

当协程在等待 HTTP 响应期间被取消时，Ktor 客户端会取消该请求。
在此项目中，本地服务器配置了 Ktor 的 [`HttpRequestLifecycle`](https://api.ktor.io/ktor-server-core/io.ktor.server.http/-http-request-lifecycle.html)，以取消处理该请求的协程。

### 在 `GlobalScope` 中启动协程 {id="start-coroutines-in-globalscope"}

有时，你可能希望启动一个在应用程序整个生命周期内持续运行且独立于其他协程的协程。
[`GlobalScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-global-scope/) 对象提供了一个未与父级加载协程连接的作用域。

使用 `GlobalScope.async()` 启动的协程并不是加载协程的子协程。
因此，取消加载协程并不会自动取消它。

该协程仍然可以通过在其自身的 `Deferred` 句柄上调用 `cancel()` 来取消。
但是，由于在 `GlobalScope` 中启动协程打破了结构化并发，因此这不会通过取消传播自动发生。

> `GlobalScope` 是一个脆弱的 API（delicate API），因此应避免在生产应用程序中使用它。
>
> 即使对于必须在应用程序整个生命周期内保持活动状态的工作，绑定到应用程序生命周期的专用 `CoroutineScope` 也是更好的解决方案。
> 这可以通过结构化并发保持整个应用程序范围内的协程相互连接，并允许你将它们作为一个整体进行管理。
> 
> 本任务使用 `GlobalScope` 旨在演示运行未通过结构化并发连接的协程所带来的风险。
>
{style="warning"}

### 任务 – 使用 `GlobalScope` 实现加载 {id="task-implement-loading-with-globalscope"}

打开 `desktop-client/src/jvmMain/.../articles/tasks/Task3StructuredConcurrency.kt` 文件。
它包含带有 `TODO()` 占位符的 `loadArticlesNonCancelable()` 函数：

```kotlin
// Run both versions and try to cancel
suspend fun loadArticlesNonCancelable(service: BlogService): List<Article> {
    TODO()
}
```

> 当你从 **Loading Mode** 菜单中选择 **NON_CANCELABLE** 时，应用程序会调用此函数。
> 
{style="tip"}

通过改造上一个任务中的 `loadArticlesConcurrently()` 函数来实现此函数。
在 `GlobalScope` 中启动请求评论的协程，并在所有协程完成后返回生成的 `Article` 对象。

#### 使用 `GlobalScope` 加载的解决方案 {initial-collapse-state="collapsed" collapsible="true" id="global-scope-loading-solution"}

1. 调用 `getArticleInfoList()` 函数并存储返回的列表。
2. 使用 `.map()` 扩展函数处理每个 `ArticleInfo` 对象。
3. 在 `.map()` 内部调用 `GlobalScope.async()`：
    * 调用 `getComments()` 函数。
    * 根据文章信息和评论创建 `Article` 对象。
4. 对生成的列表调用 `.awaitAll()` 扩展函数并返回已完成的 `Article` 对象。

```kotlin
suspend fun loadArticlesNonCancelable(
    service: BlogService
): List<Article> {
    val articleInfoList = service.getArticleInfoList()
    val deferreds = articleInfoList.map { article ->
        GlobalScope.async {
            Article(article, service.getComments(article))
        }
    }
    return deferreds.awaitAll()
}
```

### 比较取消行为 {id="compare-the-cancellation-behavior"}

首先，运行应用程序并从 **Loading Mode** 菜单中选择 **CONCURRENT**。
点击 **Load comments**，然后在加载完成前点击 **Cancel**。

当你点击 **Cancel** 时，`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 文件中的 `ArticlesViewModel.cancelLoading()` 函数会对 `loadingJob` 调用 `cancel()`。
该属性存储了在 `loadComments()` 中调用 `.launch()` 所返回的 `Job`。

在 **CONCURRENT** 模式下，取消操作会通过协程层次结构传播到在 `loadArticlesConcurrently()` 函数内部启动的子协程。
Ktor 客户端会取消其待处理的 HTTP 请求，并且服务器会为每个请求记录一条 `CANCELLED` 日志：

![显示在 CONCURRENT 模式下取消待处理评论请求的服务器日志的控制台输出](cancelable-scope.png){width="700"}

接下来，选择 **NON_CANCELABLE**，点击 **Load comments**，然后再次点击 **Cancel**。

应用程序仍然会取消父级加载协程。
但是，使用 `GlobalScope.async()` 启动的协程并不是它的子协程，因此取消操作不会传播到它们。
结果是，在父级加载协程被取消后，它们仍然会继续请求评论，从而在此过程中浪费资源：

![显示在 GlobalScope 中启动的协程在取消后继续发送评论请求的控制台输出](globalscope-cancel.png){width="700"}

### 测试你的实现 {id="test-your-implementation"}

运行 `desktop-client/src/jvmTest/.../articles/tasks/Task3StructuredConcurrencyKtTest.kt` 文件中的测试。

在 IntelliJ IDEA 中，你可以通过点击测试类声明旁装订区域中的 **Run** 图标来执行此操作。
有关更多信息，请参阅[运行测试](https://www.jetbrains.com/help/idea/performing-tests.html)。

这些测试会验证 `loadArticlesNonCancelable()` 函数在加载完成时返回预期的 `Article` 对象。
它们还会验证 `loadArticlesConcurrently()` 函数是否对取消做出响应。
`test loadArticlesConcurrently Cancellation()` 函数在协程中启动 `loadArticlesConcurrently()`，等待一秒虚拟时间，并取消该协程的 `Job`。
然后，它会检查该 `Job` 是否已被取消，并且取消操作是否在过去两秒虚拟时间之前完成。

这些测试不会检查在 `GlobalScope` 中启动的协程在父级加载协程被取消后是否仍在继续运行。

在教程的下一部分中，你将使用 Flow 在每篇文章可用时报告加载进度。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>