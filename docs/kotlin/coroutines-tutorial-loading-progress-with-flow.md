<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: 使用 flow 显示加载进度 – 教程)

<web-summary>Kotlin 协程与 flow 教程的第四部分，介绍如何使用 flow 报告加载进度。</web-summary>

到目前为止你所实现的加载函数，只有在所有文章的评论都加载完毕后才会返回文章。

在本部分教程中，你将使用 [flow](coroutines-flow.md) 来加载每篇文章的评论并生成对应的 `Article` 对象。
这样应用程序就可以渐进式地显示文章，而无需等待完整列表全部加载完毕。

## Flow {id="flows"}

_flow_ 表示可异步生成的按顺序排列的值流。
与返回单个值的挂起函数不同，flow 可以随着时间的推移按顺序生成多个值。

在 flow 中，生成值的代码称为_发射器 (emitter)_，而消费这些值的代码称为_收集器 (collector)_。

[`flow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flow.html) 构建器函数用于创建[_冷流 (cold flow)_](coroutines-flow.md#cold-flows)。
冷流仅在收集器开始收集时才开始生成值。
每个收集器都会启动该 flow 的一次全新的、独立的执行。

在 `flow()` 块内部，使用 [`emit()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow-collector/emit.html) 函数来发射值：

```kotlin
fun messageFlow(): Flow<String> = flow {
    emit("Loading")
    emit("Finished")
}
```

> 你可以在 `flow()` 块内调用挂起函数。
> 
{style="tip"}

若要收集发射的值，请使用 [`collect()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect.html) 函数。
传递给 `collect()` 的 lambda 表达式会接收每个值：

```kotlin
suspend fun printMessages() {
    messageFlow().collect { message ->
        println(message)
    }
}
```

### 任务 – 实现进度报告 {id="task-implement-progress-reporting"}

打开 `desktop-client/src/jvmMain/.../articles/tasks/Task4Progress.kt` 文件。
其中包含带有 `TODO()` 占位符的 `observeArticlesLoading()` 函数：

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    TODO()
}
```

通过改造 `desktop-client/src/jvmMain/.../articles/tasks/Task1BlockVsSuspend.kt` 文件中挂起函数 `loadArticles()` 的顺序加载逻辑来实现该函数。
每次加载一篇文章的评论，并在其评论加载完成后立即发射生成的 `Article` 对象。

#### 进度报告提示 {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-tip"}

调用 `service.getArticleInfoList()` 并将返回的列表存储在名为 `list` 的变量中。
然后使用 `for` 循环改造挂起函数 `loadArticles()` 中的 `Article` 构建逻辑：

```kotlin
val list = service.getArticleInfoList()
for (articleInfo in list) {
    emit(/* Create an Article object */)
}
```

#### 进度报告解决方案 {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-solution"}

1. 调用 `getArticleInfoList()` 函数并存储返回的列表。
2. 使用 `for` 循环处理每个 `ArticleInfo` 对象。
3. 对于每个对象：
    * 调用 `getComments()` 函数。
    * 根据文章信息和评论创建 `Article` 对象。
    * 使用 `emit()` 函数发射该 `Article` 对象。

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    val list = service.getArticleInfoList()
    for (articleInfo in list) {
        emit(Article(articleInfo, service.getComments(articleInfo)))
    }
}
```

在每次调用 `getComments()` 完成后，flow 会发射一个 `Article` 对象。
收集器会立即接收该对象并更新显示的结果。

### 观察加载进度 {id="observe-loading-progress"}

运行应用程序，从 **Loading Mode** 菜单中选择 **WITH_PROGRESS**，然后点击 **Load comments**。

在该模式下，`ArticlesViewModel.loadComments()` 函数调用 `observeArticlesLoading()` 并将返回的 `Flow<Article>` 传递给 `updateResultsWithProgress()`：

```kotlin
WITH_PROGRESS -> {
    val articleFlow = observeArticlesLoading(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`observeArticlesLoading()` 函数返回一个冷流，因此应用程序直到 `updateResultsWithProgress()` 开始收集它时才会开始加载文章。

![收集 Flow 会启动文章加载并更新显示的结果](flow-tutorial-progress.svg){width="700"}

一旦收集开始，应用程序会按顺序请求评论，因此加载所有文章仍需要大约 10 秒。
但是，一旦 flow 发射每个 `Article` 对象，它就会立即被添加到显示的结果中。

![在加载仍在进行中的部分加载文章列表](load-progress.png){width="700"}

### 可选任务 – 为顺序加载编写测试 {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-exercise"}

[Turbine](https://github.com/cashapp/turbine) 是一个用于测试 Kotlin flow 的库，可用于测试发射的值以及完成方式。
为了体验 Turbine 的实际应用，你将在本任务中使用它逐个检索发射的值，并验证 flow 是否成功完成。

> 作为一种更简单的方法，你可以在 flow 上调用 [`.toList()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-list.html) 扩展方法，将其发射的值收集到一个列表中。
> 
{style="tip"}

若要在 Turbine 测试中收集 flow，请在其上调用 [`.test()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/test.html) 扩展方法。
在传递给 `.test()` 的 lambda 表达式内部，使用：

* [`awaitItem()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-item.html) 函数挂起直到 flow 发射下一个值并检索该值。
* [`awaitComplete()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-complete.html) 函数验证 flow 在发射预期值后是否已成功完成。

`.test()` 函数是一个挂起函数。
若要从测试中调用它，请使用 [`runTest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/run-test.html) 函数，该函数会在协程中运行测试主体。

`runTest()` 函数会推进虚拟时间以跳过由其测试调度程序控制的延迟。
这使得测试能够快速完成，同时保留模拟的加载时长。

例如，以下测试验证了一个 flow 发射 `1`，使用 `delay()` 函数等待一秒，发射 `2`，然后成功完成：

```kotlin
@Test
fun `test a delayed flow`() = runTest {
    flow {
        emit(1)
        delay(1.seconds)
        emit(2)
    }.test {
        assertEquals(1, awaitItem())
        assertEquals(2, awaitItem())
        awaitComplete()
    }
}
```

若要测量收集 flow 时经过了多少虚拟时间，请将 [`.measureTime()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/measure-time.html) 函数
与 [`testScheduler.timeSource`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/-test-coroutine-scheduler/time-source.html) 属性结合使用。
在 `runTest()` 块内，该属性表示测试调度程序的虚拟时间，而 `.measureTime()` 函数将耗时作为 `Duration` 返回：

```kotlin
val totalTime = testScheduler.timeSource.measureTime {
    // Collect the flow
}
```

打开 `desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` 文件。
它包含带有 `TODO()` 占位符的以下测试函数：

```kotlin
class SequentialTest {
    @Test
    fun `test observeArticlesLoading Result`() = runTest {
        TODO()
    }

    @Test
    fun `test observeArticlesLoading Duration`() = runTest {
        TODO()
    }
}
```

实现这些测试，使得：

* `test observeArticlesLoading Result()` 函数验证 `observeArticlesLoading()` 按顺序发射预期的 `Article` 对象。
* `test observeArticlesLoading Duration()` 函数验证收集 flow 所花费的虚拟时间是否符合预期。

将 `MockBlogService` 对象传递给 `observeArticlesLoading()` 函数。
使用以下测试数据：

* `ArticlesFakeDataResults.expectedSequentialList.list` 包含预期的 `Article` 对象。
* `ArticlesFakeDataResults.expectedSequentialList.duration` 包含预期的加载时长。
* `ArticlesFakeData.getArticles().size` 提供了需要从 flow 中检索的值的数量。

#### 顺序加载测试的解决方案 {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-solution"}

针对 `test observeArticlesLoading Result()` 函数：

1. 创建一个可变列表以存储发射的 `Article` 对象。
2. 使用 `MockBlogService` 调用 `observeArticlesLoading()` 函数，然后在返回的 flow 上调用 `.test()` 扩展方法。
3. 结合 `ArticlesFakeData.getArticles().size` 使用 `repeat()` 函数。
4. 在每次迭代中，调用 `awaitItem()` 函数并将返回的 `Article` 对象添加到可变列表中。
5. 调用 `awaitComplete()` 函数验证 flow 是否成功完成。
6. 使用 `assertEquals()` 函数将收集到的对象与 `ArticlesFakeDataResults.expectedSequentialList.list` 进行比较。
7. 遵循 IDE 的建议导入必要的符号。

```kotlin
import app.cash.turbine.test
import org.example.articles.data.ArticlesFakeDataResults
import org.example.articles.data.MockBlogService
import org.example.articles.model.Article
import org.example.data.ArticlesFakeData
import kotlin.test.assertEquals

@Test
fun `test observeArticlesLoading Result`() = runTest {
    val results = mutableListOf<Article>()
    observeArticlesLoading(MockBlogService).test {
        repeat(ArticlesFakeData.getArticles().size) {
            results += awaitItem()
        }
        awaitComplete()
    }
    assertEquals(
        expected = ArticlesFakeDataResults.expectedSequentialList.list,
        actual = results,
        message = "Wrong emission order/result for 'observeArticlesLoading' " +
                "(loading is sequential, so articles should arrive in list order)"
    )
}
```

针对 `test observeArticlesLoading Duration()` 测试的实现：

1. 从 `kotlin.time` 包中导入 `measureTime()` 函数。
2. 在 `testScheduler.timeSource.measureTime()` 块中收集 flow，并存储返回的 `Duration`。
3. 使用 `MockBlogService` 调用 `observeArticlesLoading()` 函数，然后在返回的 flow 上调用 `.test()` 扩展方法。
4. 结合 `ArticlesFakeData.getArticles().size` 使用 `repeat()` 函数，并在每次迭代中调用 `awaitItem()` 函数。
5. 调用 `awaitComplete()` 函数验证 flow 是否成功完成。
6. 使用 `assertEquals()` 函数将耗时与 `ArticlesFakeDataResults.expectedSequentialList.duration` 进行比较。

```kotlin
import kotlin.time.measureTime

@Test
fun `test observeArticlesLoading Duration`() = runTest {
    val totalTime = testScheduler.timeSource.measureTime {
        observeArticlesLoading(MockBlogService).test {
            repeat(ArticlesFakeData.getArticles().size) { awaitItem() }
            awaitComplete()
        }
    }
    assertEquals(
        expected = ArticlesFakeDataResults.expectedSequentialList.duration,
        actual = totalTime,
        message = "Wrong total virtual time for 'observeArticlesLoading'"
    )
}
```

### 测试你的实现 {id="test-your-implementation"}

如果你完成了可选的测试编写练习，请运行 `desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` 文件中的测试。
否则，请运行 `desktop-client/src/jvmTest/.../articles/tasks/Task4ProgressKtTest.kt` 文件中提供的测试。

这些测试使用 [Turbine 库](https://github.com/cashapp/turbine) 来收集并检查 flow 的发射情况。
它们会检查 `observeArticlesLoading()` 函数是否：

* 按顺序发射预期的 `Article` 对象。
* 在发射所有对象后完成。
* 耗费预期的顺序加载时间。

这些测试使用了虚拟时间，因此你无需等待模拟的延迟。

在教程的下一部分中，你将使用 `channelFlow()` 并发加载评论，并在每个 `Article` 对象可用时将其发射出去。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>