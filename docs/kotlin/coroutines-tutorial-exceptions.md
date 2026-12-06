<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 处理异常 – 教程)

<web-summary>Kotlin 协程与 Flow 教程的最后一部分，你将学习如何在协程和 Flow 中处理异常。</web-summary>

到目前为止你所实现的加载函数都假定每个 HTTP 请求都会成功。

在本教程的这一部分中，你将从不稳定的网络请求文章和评论，并处理由不成功响应引起的异常。
你将探索异常如何在协程层次结构中传播，以及如何保持各次独立的加载尝试互不影响。

## 处理协程中的异常 {id="handle-exceptions-in-coroutines"}

要在协程中处理异常，请使用 [`try` 和 `catch` 块](exceptions.md#handle-exceptions-using-try-catch-blocks)。
将可能抛出异常的代码放在 `try` 块中，并在 `catch` 块中处理该异常。

以下是使用应用程序自定义的 `NetworkException` 的示例：

```kotlin
loadingScope.launch {
    val startTime = TimeSource.Monotonic.markNow()
    try {
        val articleResults = observeArticlesUnstable(service)
        updateResultsWithFailures(articleResults, startTime)
    } catch (e: NetworkException) {
        e.printStackTrace()
    }
}
```

在此示例中，`updateResultsWithFailures()` 收集由 `observeArticlesUnstable()` 返回的 flow。
如果 flow 在收集期间抛出 `NetworkException`，则 `catch` 块会通过打印其堆栈跟踪来处理它。

此外，你可以使用 `finally` 块编写清理代码，该代码会在 `try` 块以及任何 `catch` 块之后运行。
无论 `try` 中的代码是正常完成、抛出异常，还是因协程被取消而停止，此清理代码都会运行。
要了解更多信息，请参阅 [`finally` 块](exceptions.md#the-finally-block)。

### 协程层次结构中的异常传播 {id="exception-propagation-in-coroutine-hierarchies"}

在结构化并发中，协程形成了父协程与子协程构成的层次结构。
如果子协程未处理异常，则默认情况下异常会传播给其父协程（除非它是 `CancellationException`）。
传播的异常会取消父协程，然后父协程会取消其其他子协程。
这确保了当一项操作需要所有子协程都成功时，不会继续执行不必要的工作。

以下是一个子协程中抛出的异常传播到其父协程的示例：

```kotlin
loadingScope.launch { // 父协程
    launch { // 第一个子协程
        delay(1.seconds)
        // 这条消息不会被打印，因为父协程取消了该子协程
        println("Coroutine completed")
    }

    launch { // 第二个子协程
        // 异常传播到父协程并将其取消
        throw NetworkException("Loading articles was unsuccessful.")
    }
}
```

在此示例中，没有 `catch` 块来处理在子协程内部抛出的 `NetworkException`。
该异常传播到父协程并将其取消。

以下是在第二个子协程内部处理异常的同一示例：

```kotlin
loadingScope.launch { // 父协程
    launch { // 第一个子协程
        delay(1.seconds)
        // 这条消息会被打印，
        // 因为父协程仍然保持活跃
        println("Coroutine completed")
    }

    launch { // 第二个子协程
        try {
            throw NetworkException("Loading articles was unsuccessful.")
        } catch (e: NetworkException) {
            // 异常不会传播到父协程
            e.printStackTrace()
        }
    }
}
```

在此示例中，`catch` 块处理了该异常，因此它不会传播，父协程也不会被取消。
当应用程序需要继续执行独立操作，并且即使其中一项操作失败也能提供有用结果时，你可以使用此方法。

### 使用 `SupervisorJob` 隔离故障 {id="isolate-failures-with-supervisorjob"}

子协程所代表的工作并不总是需要一起失败。
当它们代表独立的操作时，一个子协程中的异常不应该取消父协程或影响其其他子协程。

当子协程代表独立操作时，你可以使用 [`SupervisorJob`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-supervisor-job.html) 代替普通的 `Job`。
与 `Job` 不同，`SupervisorJob` 不会在其某个子协程失败时被取消。
其他子协程可以继续运行，并且你可以在同一个协程作用域中启动新的子协程。

> 取消 `SupervisorJob` 会取消其所有子协程。
> 
{style="note"}

### 观察一次失败的加载尝试 {id="observe-a-failed-loading-attempt"}

打开 `desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` 文件。

该文件声明了 `ArticleResult` 类型，用于表示加载单篇文章的结果：

```kotlin
sealed interface ArticleResult {
    data class Success(val article: Article) : ArticleResult
    data class Failure(val articleInfo: ArticleInfo, val exception: Throwable) : ArticleResult
}
```

`Success` 对象持有一个加载好的 `Article` 对象。
`Failure` 对象持有文章信息以及导致请求停止的异常。

最初的 `observeArticlesUnstable()` 函数一次加载一篇文章的评论，并且不处理异常：

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

运行应用程序，从 **Loading Mode** 菜单中选择 **UNSTABLE_NETWORK**，然后点击 **Load comments**。

第一个不成功的响应会抛出 `NetworkException`，从而停止加载尝试。
应用程序随后会显示 **Loading status: failed** 和 **Loading failed: HTTP 500**。

`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 文件中的 `loadingScope` 属性当前使用的是普通 `Job`：

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

每次加载尝试都在一个协程中运行，该协程的 `Job` 是此 `Job` 的子级。
来自第一个不成功响应的 `NetworkException` 会传播到父级 `Job`，并将其取消。

如果你再次点击 **Load comments**，应用程序将无法在 `loadingScope` 中运行另一次加载尝试，因为它的 `Job` 已经被取消。

### 任务 – 实现独立的加载尝试 {id="task-implement-independent-loading-attempts"}

打开 `desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 文件并找到 `loadingScope` 属性：

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

更新此属性，以便单次加载尝试中的异常不会取消 `loadingScope` 或阻止后续尝试的运行。
同时，确保取消 `viewModelScope` 仍然会取消 `loadingScope`。

#### 独立加载尝试的提示 {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-tip"}

使用以 `viewModelScope.coroutineContext.job` 作为其父级的 `SupervisorJob`。

#### 独立加载尝试的解决方案 {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-solution"}

将普通 `Job` 替换为 `SupervisorJob`：

```kotlin
private val loadingScope =
    CoroutineScope(
        SupervisorJob(viewModelScope.coroutineContext.job) + Dispatchers.Main
    )
```

单次加载尝试中的异常不再会取消 `loadingScope`，因此应用程序可以开始另一次尝试。
如果 `viewModelScope` 被取消，取消操作仍会传播到 `loadingScope` 及其子协程。

### 观察独立的加载尝试 {id="observe-independent-loading-attempts"}

再次运行应用程序，选择 **UNSTABLE_NETWORK**，然后点击 **Load comments**。

`observeArticlesUnstable()` 函数仍未处理异常，因此不成功的响应会导致加载尝试失败。

[`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/)
用于处理协程无法传播给父级的异常。
在这里，应用程序将一个 `CoroutineExceptionHandler` 传递给 `.launch()`，因为 `SupervisorJob` 不会处理其子协程抛出的异常。
该处理程序接收 `NetworkException` 并更新加载状态。

然而，该异常不再会取消 `loadingScope`。
如果你再次点击 **Load comments**，应用程序将在新的协程中启动另一次加载尝试。

## 从不稳定的网络加载评论 {id="load-comments-from-an-unstable-network"}

到目前为止，单次不成功的评论请求会导致整个加载尝试停止。
让我们分别处理这些失败，以便其余请求可以继续执行。

`desktop-client/src/jvmMain/.../articles/network/BlogService.kt` 文件声明了 `getArticleInfoListUnstable()`
和 `getCommentsUnstable()` 挂起函数，用于在模拟网络故障的情况下请求数据：

```kotlin
override suspend fun getArticleInfoListUnstable(): List<ArticleInfo> {
    log("Started loading articles")
    val response = client.get(articlesUnstableEndpoint)
    response.throwIfUnsuccessful("Loaded articles failure: ${response.status}")
    return response.body<List<ArticleInfo>>()
        .also { 
            log("Loaded articles unstable") 
        }
}

override suspend fun getCommentsUnstable(articleInfo: ArticleInfo): List<Comment> {
    log("Started loading comments for article ${articleInfo.title}")
    val response = client.get(commentsUnstableEndpoint(articleInfo.id))
    response.throwIfUnsuccessful("Loaded comments failure for article ${articleInfo.title}: ${response.status}")
    return response.body<List<Comment>>()
        .also {
            log("Loaded comments unstable for article ${articleInfo.title}")
        }
}
```

每个函数发送一个有 30% 几率返回失败响应的 HTTP 请求。
当响应失败时，共享的 `throwIfUnsuccessful()` 函数会抛出 `NetworkException`：

```kotlin
private fun HttpResponse.throwIfUnsuccessful(failureLog: String) {
    if (!status.isSuccess()) {
        log(failureLog)
        throw NetworkException("HTTP ${status.value}")
    }
}
```

同一个文件声明了此异常类型：

```kotlin
class NetworkException(message: String) : Exception(message)
```

`getArticleInfoListUnstable()` 调用在任何评论请求之前运行。
如果它抛出 `NetworkException`，该异常会从 flow 中传播出来并停止加载尝试。
最初的 `observeArticlesUnstable()` 函数也会让单个评论请求中的异常传播。
结果是，哪怕其余文章的评论本可以继续加载，单次失败的评论响应也会导致整个加载尝试停止。

评论请求是相互独立的，因此在下一个任务中你将分别处理每个失败。

### 任务 – 实现从不稳定网络加载文章 {id="task-implement-article-loading-from-an-unstable-network"}

再次打开 `desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` 文件。
它包含以下 `observeArticlesUnstable()` 函数：

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

更新该函数，使其：

* 使用 `getArticleInfoListUnstable()` 函数请求可用文章列表。
* 为每个 `ArticleInfo` 对象启动一个子协程。
* 使用 `getCommentsUnstable()` 函数并发加载这些文章的评论。
* 当一篇文章的评论加载完成时，发送一个 `ArticleResult.Success` 对象。
* 当请求文章评论抛出 `NetworkException` 时，发送一个 `ArticleResult.Failure` 对象。

将 `getArticleInfoListUnstable()` 调用保持在 `try` 块之外，以便它抛出的任何异常都会从 flow 中传播出来并停止加载尝试。

#### 从不稳定网络加载文章的提示 {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-tip"}

改写 `desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` 文件中 `observeArticlesConcurrently()` 函数的 `channelFlow()` 结构。
在每个子协程中，对 `getCommentsUnstable()` 调用使用 `try` 块，并对 `NetworkException` 使用 `catch` 块：

```kotlin
launch {
    val result = try {
        /* 创建一个 ArticleResult.Success 对象 */
    } catch (exception: NetworkException) {
        /* 创建一个 ArticleResult.Failure 对象 */
    }
    send(result)
}
```

#### 从不稳定网络加载文章的解决方案 {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-solution"}

1. 使用 `channelFlow()` 构建器函数创建 flow。
2. 调用 `getArticleInfoListUnstable()` 函数并存储返回的列表。
3. 使用 `.forEach()` 函数处理每个 `ArticleInfo` 对象。
4. 从 `kotlinx.coroutines` 软件包导入 `.launch()` 协程构建器函数。
5. 针对每个对象，调用 `.launch()` 协程构建器函数启动一个子协程来加载其评论。
6. 在每个子协程中：
    * 在 `try` 块中调用 `getCommentsUnstable()` 函数，并根据文章信息和评论创建 `ArticleResult.Success` 对象。
    * 在 `catch` 块中根据文章信息和异常创建 `ArticleResult.Failure` 对象。
    * 使用 `send()` 函数发送结果。

```kotlin
import kotlinx.coroutines.launch

fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = channelFlow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        launch {
            val result = try {
                ArticleResult.Success(Article(articleInfo, service.getCommentsUnstable(articleInfo)))
            } catch (exception: NetworkException) {
                ArticleResult.Failure(articleInfo, exception)
            }
            send(result)
        }
    }
}
```

`catch` 块在子协程内部处理了 `NetworkException`，因此异常不会传播到 `channelFlow()` 块，也不会影响其他子协程。
因为 `getArticleInfoListUnstable()` 调用在 try 块之外，
所以该调用产生的异常会从 flow 中传播出来并停止加载尝试。

### 观察从不稳定网络进行的加载 {id="observe-loading-from-an-unstable-network"}

运行应用程序，从 **Loading Mode** 菜单中选择 **UNSTABLE_NETWORK**，然后点击 **Load comments**。

应用程序会显示每个成功加载的文章，并以红色列出失败的评论请求。
失败的评论请求不会停止其余请求，加载完成时应用程序会显示 **Loading status: completed with errors**。

![不稳定网络请求失败后的文章列表，显示已加载的文章以及红色的失败请求](unstable-network-failure.png){width="700"}

如果你再次点击 **Load comments**，应用程序可以启动新的加载尝试，因为之前的异常并没有取消 `loadingScope`。

由于模拟的故障是随机的，加载尝试也可能在没有任何失败请求的情况下完成，或者在一开始就失败。

### 测试你的实现 {id="test-your-implementation"}

运行 `desktop-client/src/jvmTest/.../articles/tasks/Task6ExceptionsKtTest.kt` 文件中的测试。

这些测试使用 Turbine 库来收集 flow，并检查 `observeArticlesUnstable()` 函数是否：

* 为评论加载成功的每篇文章发送一个 `ArticleResult.Success` 对象。
* 为评论加载失败的每篇文章发送一个带有 `NetworkException` 的 `ArticleResult.Failure` 对象。
* 在为每篇文章都发送结果后完成。
* 在预期的并发加载时间内完成。
* 当文章列表请求失败时传播 `NetworkException`。

测试没有使用 `MockBlogService`，而是使用 `UnstableMockBlogService` 来模拟特定评论请求或文章列表请求的失败。
这使得模拟故障具有可预测性，从而使测试能够将结果与预期结果进行比较。

## 后续步骤 {id="what-s-next"}

恭喜你完成协程与 Flow 教程！

在此过程中，你探索了广泛的协程概念，从挂起函数和并发协程到结构化并发、取消、Flow 以及异常传播。
你应用了这些概念来保持应用程序响应、并发加载评论、渐进式显示结果并处理不稳定的网络请求。

如果你对协程有任何疑问或反馈：

* **Kotlin Slack**：获取[邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)并加入 [#coroutines](https://kotlinlang.slack.com/archives/C1CFAFJSK) 频道。
* **Kotlin 问题跟踪器**：[报告新问题](https://youtrack.jetbrains.com/newIssue?project=KT)。

如果你想更深入地了解协程，请探索以下主题：

* [协程基础](coroutines-basics.md)
* [协程取消](coroutines-cancellation.md)
* [Flow](coroutines-flow.md)

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
</list>