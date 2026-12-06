<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: 使用 channelFlow 并发发送值 – 教程)

<web-summary>Kotlin 协程与 Flow 教程的第五部分，你将在此学习如何使用 channelFlow() 并发发送值。</web-summary>

在教程的上一部分中，你使用了 Flow 在文章的评论加载完成时显示文章。
然而，应用程序一次仍然只请求一篇文章的评论。

在本部分中，你将使用 `channelFlow()` 并发加载文章的评论。
这样，应用程序就可以在每篇文章的评论变为可用时立即显示生成的 `Article` 对象。

## 使用 `channelFlow()` 函数并发发送值 {id="emit-values-concurrently-with-the-channelflow-function"}

对于从单个协程按顺序发送值的 Flow，`flow()` 构建器函数既简单又高效。
若要从多个协程并发产生值，请使用 [`channelFlow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/channel-flow.html) 构建器函数。

与 `flow()` 类似，`channelFlow()` 也会创建一个冷流（cold flow），但它使用[_通道_](channels.md)从多个协程发送值。
其代码块提供了一个用于启动子协程的 `CoroutineScope`，以及一个用于从中发送值的 [`SendChannel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/)。

在 `channelFlow()` 代码块内：

* 使用 `.launch()` 协程构建器函数启动子协程。
* 使用 [`send()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/send.html) 函数代替 `emit()` 来产生值。

例如，以下函数启动了两个子协程，向同一个 Flow 发送值：

```kotlin
fun messageFlow(): Flow<String> = channelFlow {
    launch {
        send("Hello")
    }

    launch {
        send("World")
    }
}
```

由于子协程并发运行，收集器接收这些值的顺序是不确定的。

### 任务 – 实现并发进度报告 {id="task-implement-concurrent-progress-reporting"}

打开 `desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` 文件。
其中包含带有 `TODO()` 占位符的 `observeArticlesConcurrently()` 函数：

```kotlin
// Task: Implement concurrent loading of comments using flows
fun observeArticlesConcurrently(service: BlogService): Flow<Article> {
    TODO()
}
```

实现该函数，使其满足：

* 请求可用文章列表。
* 为每个 `ArticleInfo` 对象启动一个子协程。
* 并发加载文章的评论。
* 在每篇文章的评论加载完成后，发送生成的 `Article` 对象。

#### 并发进度报告提示 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-tip"}

使用 `channelFlow()` 函数创建 Flow。
在其代码块内，使用 `for` 循环为每个 `ArticleInfo` 对象启动一个子协程：

```kotlin
for (articleInfo in list) {
    launch {
        send(/* Create an Article object */)
    }
}
```

每个子协程都可以独立调用挂起函数 `getComments()` 并发送生成的 `Article` 对象。

#### 并发进度报告解决方案 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-solution"}

1. 使用 `channelFlow()` 构建器函数创建 Flow。
2. 调用 `getArticleInfoList()` 函数并保存返回的列表。
3. 使用 `for` 循环处理每个 `ArticleInfo` 对象。
4. 对每个对象，调用 `.launch()` 协程构建器函数启动子协程以加载其评论。
5. 在每个子协程中：
    * 调用 `getComments()` 函数。
    * 根据文章信息与评论创建 `Article` 对象。
    * 使用 `send()` 函数发送 `Article` 对象。

```kotlin
// Task: Implement concurrent loading of comments using flows
fun observeArticlesConcurrently(service: BlogService): Flow<Article> = channelFlow {
    val list = service.getArticleInfoList()
    for (articleInfo in list) {
        launch {
            send(Article(articleInfo, service.getComments(articleInfo)))
        }
    }
}
```

每次调用 `.launch()` 都会启动一个子协程来请求一篇文章的评论。
在 `getComments()` 函数返回评论后，该协程会创建并发送对应的 `Article` 对象。

### 观察并发进度 {id="observe-concurrent-progress"}

运行应用程序，从 **Loading Mode** 菜单中选择 **CONCURRENT_WITH_PROGRESS**，然后点击 **Load comments**。

在此模式下，`ArticlesViewModel.loadComments()` 函数调用 `observeArticlesConcurrently()` 并将返回的 `Flow<Article>` 传递给 `updateResultsWithProgress()`：

```kotlin
CONCURRENT_WITH_PROGRESS -> {
    val articleFlow = observeArticlesConcurrently(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`updateResultsWithProgress()` 函数收集该 Flow，这将启动 `channelFlow()` 代码块及其子协程。

子协程并发请求评论，并在评论可用时发送每个 `Article` 对象。
应用程序在接收到每个对象后更新显示的文章列表。

加载大约需要两秒钟，文章会渐进式显示。
由于评论请求耗时不同，所显示文章的顺序是不确定的。

![channelFlow 并发加载评论时文章渐进式显示](concurrent-channelflow-loading.png){width="700"}

### 可选任务 – 为并发加载创建测试 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-exercise"}

该练习基于教程[上一部分](coroutines-tutorial-loading-progress-with-flow.md)中的可选编写测试练习。
与之前的练习一样，使用 Turbine 库并沿用相同的测试结构，包括 `.test()`、`awaitItem()`、`awaitComplete()`、`runTest()` 以及 `.measureTime()`。

> 作为一种更简单的方法，你可以在 Flow 上调用 [`.toSet()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-set.html)
> 扩展函数，直接将其值收集到一个 Set 中。
>
{style="tip"}

与顺序加载不同，并发加载无法保证 Flow 发送其值的顺序。
若要在不限定特定顺序的情况下验证结果，请在比较之前使用 [`.toSet()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-set.html) 扩展函数将预期列表和收集到的列表转换为 Set。

和之前一样，你可以使用 `testScheduler.timeSource.measureTime()` 函数来测量消耗的虚拟时间。
它返回一个 `Duration`，因此你可以将其直接与 `ArticlesFakeDataResults.expectedConcurrentList.duration` 进行比较。

要验证消耗的时间未超出预期的上限，请使用 [`assertTrue()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-true.html) 函数。

打开 `desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` 文件。
其中包含以下带有 `TODO()` 占位符的测试函数：

```kotlin
class AsyncProgressTurbineTest {
    @Test
    fun `test observeArticlesConcurrently Result`() = runTest {
        TODO()
    }

    @Test
    fun `test observeArticlesConcurrently Duration`() = runTest {
        TODO()
    }
}
```

实现这些测试，使得：

* `test observeArticlesConcurrently Result()` 函数验证 `observeArticlesConcurrently()` 发送了所有预期的 `Article` 对象，而不考虑它们的顺序。
* `test observeArticlesConcurrently Duration()` 函数验证收集该 Flow 在预期的并发加载时间内完成。

将 `MockBlogService` 对象传递给 `observeArticlesConcurrently()` 函数。
使用以下测试数据：

* `ArticlesFakeDataResults.expectedConcurrentList.list` 包含预期的 `Article` 对象。
* `ArticlesFakeDataResults.expectedConcurrentList.duration` 包含加载时长的上限。
* `ArticlesFakeData.getArticles().size` 提供要从 Flow 中检索的值的数量。

#### 并发加载测试解决方案 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-solution"}

对于 `test observeArticlesConcurrently Result()` 函数：

1. 创建一个可变列表以存储发送的 `Article` 对象。
2. 传入 `MockBlogService` 调用 `observeArticlesConcurrently()` 函数，然后在返回的 Flow 上调用 `.test()` 扩展函数。
3. 使用 `repeat()` 函数结合 `ArticlesFakeData.getArticles().size`。
4. 在每次迭代中，调用 `awaitItem()` 函数并将返回的 `Article` 对象添加到可变列表中。
5. 调用 `awaitComplete()` 函数以验证 Flow 成功完成。
6. 使用 `.toSet()` 扩展函数将预期列表和收集到的列表转换为 Set。
7. 使用 `assertEquals()` 函数比较这两个 Set。
8. 按照 IDE 的提示导入必要的符号。

```kotlin
import app.cash.turbine.test
import org.example.articles.data.ArticlesFakeDataResults
import org.example.articles.data.MockBlogService
import org.example.articles.model.Article
import org.example.data.ArticlesFakeData
import kotlin.test.assertEquals

@Test
fun `test observeArticlesConcurrently Result`() = runTest {
    val results = mutableListOf<Article>()
    observeArticlesConcurrently(MockBlogService).test {
        repeat(ArticlesFakeData.getArticles().size) {
            results += awaitItem()
        }
        awaitComplete()
    }
    assertEquals(
        expected = ArticlesFakeDataResults.expectedConcurrentList.list.toSet(),
        actual = results.toSet(),
        message = "Wrong set of emitted articles for 'observeArticlesConcurrently' " +
                "(order isn't guaranteed when loading concurrently, but all articles should still arrive)"
    )
}
```

要实现 `test observeArticlesConcurrently Duration()` 测试：

1. 在 `testScheduler.timeSource.measureTime()` 代码块内收集 Flow，并保存其返回的 `Duration`。
2. 传入 `MockBlogService` 调用 `observeArticlesConcurrently()` 函数，然后在返回的 Flow 上调用 `.test()` 扩展函数。
3. 使用 `repeat()` 函数结合 `ArticlesFakeData.getArticles().size`，并在每次迭代中调用 `awaitItem()` 函数。
4. 调用 `awaitComplete()` 函数以验证 Flow 成功完成。
5. 保存 `ArticlesFakeDataResults.expectedConcurrentList.duration` 作为预期的上限。
6. 使用 `assertTrue()` 函数验证消耗的时间未超过预期的上限。
7. 从 `kotlin.test` 导入 `assertTrue()` 函数，从 `kotlin.time` 导入 `.measureTime()` 函数。

```kotlin
import kotlin.test.assertTrue
import kotlin.time.measureTime

@Test
fun `test observeArticlesConcurrently Duration`() = runTest {
    val totalTime = testScheduler.timeSource.measureTime {
        observeArticlesConcurrently(MockBlogService).test {
            repeat(ArticlesFakeData.getArticles().size) { awaitItem() }
            awaitComplete()
        }
    }
    val upperBound = ArticlesFakeDataResults.expectedConcurrentList.duration
    assertTrue(
        totalTime <= upperBound,
        "Concurrent loading took $totalTime of virtual time, expected at most $upperBound"
    )
}
```

### 测试你的实现 {id="test-your-implementation"}

如果你完成了可选的编写测试练习，请运行 `desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` 文件中的测试。
否则，请运行 `desktop-client/src/jvmTest/.../articles/tasks/Task5AsyncProgressKtTest.kt` 文件中的测试。

这些测试使用 Turbine 库收集 Flow，并检查 `observeArticlesConcurrently()` 函数是否：

* 发送了所有预期的 `Article` 对象，无论其顺序如何。
* 在发送所有对象后完成。
* 在预期的并发加载时间内完成。

结果测试比较的是 Set 而不是列表，因为并发加载无法保证发送对象的顺序。

在教程的下一部分中，你将处理因网络不稳定导致请求失败时的异常。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-exceptions.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>