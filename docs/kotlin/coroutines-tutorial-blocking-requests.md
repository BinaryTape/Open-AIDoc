<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>
<show-structure depth="2"/>

[//]: # (title: 使用挂起函数替换阻塞调用 – 教程)

<web-summary>Kotlin 协程与 Flow 教程的第一部分，你将在此了解阻塞调用与挂起函数的区别。</web-summary>

在本部分教程中，你将实现两种加载文章及其评论的策略。
首先，你将从负责更新界面和处理用户输入的线程（也称为 _UI 线程_）同步发送请求。

你将观察阻塞该线程如何对应用程序产生负面影响。
随后，你将使用挂起函数发送相同的请求，以便应用程序在等待数据时仍能保持响应。

## 探索文章加载任务 {id="explore-the-article-loading-task"}

打开 `desktop-client/src/jvmMain/kotlin/org/example/articles/tasks/Task1BlockVsSuspend.kt` 文件。
它包含两个带有 `TODO()` 占位符的 `loadArticles()` 函数：

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}

suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

应用程序会根据所选的加载模式调用相应的 `loadArticles()` 函数：

* **BLOCKING** 调用带有 `BlogServiceBlocking` 形参的函数。
* **SUSPENDING** 调用带有 `BlogService` 形参的挂起函数。

> 该文件还包含 `main0()` 和 `main()` 函数，但无需使用它们来运行应用程序。
> 请改为[运行 **Articles** 应用程序](coroutines-and-flows-tutorial.md#run-the-application)。
>
{style="note"}

`loadArticles()` 函数会创建并返回 `Article` 数据类的实例。
每个实例将一个 `ArticleInfo` 对象与 `Comment` 数据类的实例列表组合在一起。
这些数据类声明在以下文件中：

* `shared/src/main/kotlin/org/example/blog/ArticleInfo.kt` 文件包含：
    * `ArticleInfo`，用于存储文章的 ID、作者和标题。
    * `Comment`，用于存储评论的作者和内容。
* `desktop-client/src/jvmMain/kotlin/org/example/articles/model/Article.kt` 文件包含 `Article` 数据类，它将 `ArticleInfo` 对象与其评论组合在一起：`Article(info: ArticleInfo, comments: List<Comment>)`。

## 阻塞式请求 {id="blocking-requests"}

当应用程序必须等待某个操作完成才能处理其他工作时，它可能会变得无响应。

在 JVM 上，应用程序使用线程来执行工作。
如果负责处理用户交互的线程必须等待某个操作完成，它在此期间就无法执行其他工作。
这种导致线程等待的操作称为_阻塞操作_。

`network/BlogServiceBlocking.kt` 文件中的 `BlogServiceBlocking` 类使用来自 [Retrofit](https://github.com/lysine-dev/retrofit) 库的阻塞 API 来执行 HTTP 请求。

对于阻塞式实现，你将使用以下函数：

* `getArticleInfoList()` 用于请求可用文章的列表。
* `getComments(articleInfo: ArticleInfo)` 用于请求指定 `ArticleInfo` 的评论。

例如，其 `getArticleInfoList()` 函数包含以下代码：

```kotlin
fun getArticleInfoList(): List<ArticleInfo> {
    log("Started loading articles (blocking)")
    return retrofitService.getArticlesCall()
        .execute()
        .body()
        .orEmpty()
        .also {
            log("Loaded articles (blocking)")
        }
}
```

`getArticlesCall()` 函数用于准备 HTTP 请求。
`execute()` 函数发送请求并阻塞当前线程，直到服务器返回响应。

### 任务 – 实现阻塞函数 {id="task-implement-the-blocking-function"}

在 `Task1BlockVsSuspend.kt` 文件中，找到以下 `TODO()` 占位符函数：

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}
```

> 在实现该函数之前，请打开 `desktop-client/src/jvmMain/.../articles/network/BlogServiceBlocking.kt` 并查看可用于加载文章和评论的函数。
> 
{style="tip"}

将 `TODO()` 占位符替换为执行以下操作的代码：

* 加载可用的 `ArticleInfo` 对象。
* 加载每篇文章的评论。
* 将每个 `ArticleInfo` 对象与其评论组合。
* 返回生成的 `Article` 对象。

#### 阻塞函数的解决方案 {initial-collapse-state="collapsed" collapsible="true" id="blocking-function-solution"}

1. 调用 `getArticleInfoList()` 函数并存储返回的列表。
2. 使用 [`.map()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/map.html) 扩展函数处理每个 `ArticleInfo` 对象：
    * 调用 `getComments()` 函数加载其评论。
    * 将 `ArticleInfo` 对象及其评论组合成一个 `Article` 对象。
3. 返回 `.map()` 生成的列表。

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    val articleInfoList = serviceBlocking.getArticleInfoList()
    return articleInfoList.map { articleInfo: ArticleInfo ->
        Article(
            articleInfo,
            serviceBlocking.getComments(articleInfo)
        )
    }
}
```

### 观察阻塞行为 {id="observe-the-blocking-behavior"}

[运行应用程序](coroutines-and-flows-tutorial.md#run-the-application)，从 **Loading Mode** 菜单中选择 **BLOCKING**，然后点击 **Load comments**。

为了模拟真实的真实网络延迟，本地服务器会将每个评论请求的响应延迟 0.25 到 2 秒。
阻塞式实现一次只加载一篇文章的评论，因此这些延迟累计可达约 10 秒。

应用程序会在 UI 线程上调用阻塞的 `loadArticles()` 函数。
为了加载文章和评论，`BlogServiceBlocking` 会为每个 HTTP 请求调用 Retrofit 的 `execute()` 函数。
在 `loadArticles()` 返回之前，UI 线程无法更新窗口或处理输入。
因此，旋转的表情符号会停止，并且在加载完所有文章和评论之前，应用程序始终处于未响应状态。
通过这种行为，你可以清楚地看到为什么阻塞操作不适合 UI 线程，以及为什么在实际应用中加载数据需要采用不同的方式。

![运行阻塞函数的结果](blocking-function.png){width="700"}

## 挂起函数 {id="suspending-functions"}

作为替代方案，Kotlin 提供了[_挂起函数_](coroutines-basics.md#suspending-functions)，它可以在_挂起点_暂停而不会阻塞线程，并在稍后从该点继续执行。
你只能从另一个挂起函数中调用挂起函数。

要声明挂起函数，请使用 `suspend` 关键字：

```kotlin
suspend fun suspendableComputation() { /* ... */ }
```

`network/BlogService.kt` 文件中的 `BlogService` 接口将 `getArticleInfoList()` 和 `getComments()` 声明为挂起函数。
私有类 `BlogServiceImpl` 使用 Ktor 实现了这些函数，例如在 `getArticleInfoList()` 函数中：

```kotlin
override suspend fun getArticleInfoList(): List<ArticleInfo> {
    log("Started loading articles")
    return client.get(articlesEndpoint)
        .body<List<ArticleInfo>>()
        .also {
            log("Loaded articles")
        }
}
```

Ktor 的挂起扩展函数 [`.get()`](https://api.ktor.io/ktor-client-core/io.ktor.client.request/get.html) 用于发送 HTTP 请求。
在等待响应期间，`getArticleInfoList()` 函数可以挂起其执行而不会阻塞线程。
当服务器返回响应时，该函数将继续执行。

仅靠 `suspend` 关键字本身并不能将阻塞代码转换为非阻塞代码。
它声明了一个函数为挂起函数，从而允许该函数调用其他挂起函数。
因为 `getArticleInfoList()` 和 `getComments()` 是挂起函数，所以第二个 `loadArticles()` 函数也使用了 `suspend` 关键字。

### 协程 {id="coroutines"}

[_协程_](coroutines-overview.md) 是一种可以暂停和恢复执行的可挂起计算。
在 JVM 上，协程运行在线程上，并且可以被挂起。
当协程挂起时，相应的计算会暂停，从线程中移除并保存在内存中。
与此同时，该线程可以自由运行其他任务：

![挂起协程](suspension-process.gif){width="700"}

新的协程在 [`CoroutineScope`](coroutines-basics.md#coroutine-scope-and-structured-concurrency) 中启动。
`CoroutineScope` 定义了其协程运行的上下文，并管理它们的生命周期。

要启动协程，请使用[_协程构建器函数_](coroutines-basics.md#coroutine-builder-functions)，例如
[`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html)。
`.launch()` 构建器函数接收一个挂起 lambda 表达式，其中包含新协程的代码。
在此 lambda 表达式中，你可以调用挂起函数。

在该项目中，`loadingScope` 是用于加载文章的 `CoroutineScope`。
每次点击 **Load comments** 时，
`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 文件中的 `ArticlesViewModel.loadComments()` 函数都会调用
`.launch()` 协程构建器函数，并在其中运行所选的加载模式：

```kotlin
loadingJob = loadingScope.launch(coroutineExceptionHandler) {
    when (loadingMode) {
        BLOCKING -> {
            val articleList = loadArticles(blockingService)
            // ...
        }

        SUSPENDING -> {
            val articleList = loadArticles(service)
            // ...
        }

        // ...
    }
}
```

因为 `.launch()` 接收挂起 lambda 表达式，所以它可以调用挂起的 `loadArticles(service)` 函数。

### 任务 — 实现挂起函数 {id="task-implement-the-suspending-function"}

在 `Task1BlockVsSuspend.kt` 文件中，替换以下函数中的 `TODO()` 占位符：

```kotlin
suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

> 在实现该函数之前，请打开 `desktop-client/src/jvmMain/.../articles/network/BlogService.kt` 文件并查看可用于加载文章和评论的挂起函数。
> 
{style="tip"}

使用与阻塞式实现相同的加载逻辑，将 `TODO()` 占位符替换为执行以下操作的代码：

* 加载可用的 `ArticleInfo` 对象。
* 加载每篇文章的评论。
* 将每个 `ArticleInfo` 对象与其评论组合。
* 返回生成的 `Article` 对象。

#### 挂起函数的解决方案 {initial-collapse-state="collapsed" collapsible="true" id="suspending-function-solution"}

1. 调用挂起的 `getArticleInfoList()` 函数并存储返回的列表。
2. 使用 `.map()` 扩展函数处理每个 `ArticleInfo` 对象：
   * 调用挂起的 `getComments()` 函数加载其评论。
   * 将 `ArticleInfo` 对象及其评论组合成一个 `Article` 对象。
3. 返回 `.map()` 生成的列表。

```kotlin
suspend fun loadArticles(service: BlogService): List<Article> {
    val articleInfoList = service.getArticleInfoList()
    return articleInfoList.map { articleInfo: ArticleInfo ->
        Article(
            articleInfo,
            service.getComments(articleInfo)
        )
    }
}
```

### 观察挂起行为 {id="observe-the-suspending-behavior"}

运行应用程序，从 **Loading Mode** 菜单中选择 **SUSPENDING**，然后点击 **Load comments**。

尽管挂起的 `loadArticles()` 函数遵循与阻塞版本相同的加载逻辑，
但它在等待响应时不会阻塞 UI 线程。
其对 `getArticleInfoList()` 和 `getComments()` 的调用可以挂起，从而使应用程序保持响应状态。
你可以在应用程序中看到这一点：在加载文章和评论时，表情符号会继续旋转。
由于应用程序按顺序依次请求每篇文章的评论，加载过程仍然需要大约 10 秒。

![观察挂起加载模式](suspending-loading.png){width="700"}

## 测试你的实现 {id="test-your-implementation"}

运行 `desktop-client/src/jvmTest/.../articles/tasks/Task1BlockVsSuspendKtTest.kt` 文件中的测试。

在 IntelliJ IDEA 中，点击测试类声明旁装订区域中的 **Run** 图标。

> 要了解更多信息，请参阅[运行测试](jvm-test-using-junit.md#run-tests)。
>
{style="tip"}

测试会检查挂起的 `loadArticles()` 函数是否返回预期的 `Article` 对象并按顺序加载它们的评论。
它们使用的是虚拟时间，因此你无需等待模拟的延迟。

恭喜！你已完成本教程的第一部分。

通过切换为基于挂起函数的实现，你在不改变加载逻辑的前提下，释放了 UI 线程来执行其他有意义的工作。

在教程的下一部分中，你将并发发送评论请求以缩短总加载时间。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-and-flows-tutorial.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>