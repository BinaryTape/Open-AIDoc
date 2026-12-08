<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 协程与 Flow – 教程)

<web-summary>通过循序渐进的教程，学习如何使用 Kotlin 协程与 Flow。</web-summary>

通过在 IntelliJ IDEA 中完成这个实践教程，学习如何使用 Kotlin 协程与 Flow。

> 无需预先具备协程知识，但你应该熟悉基本的 Kotlin 语法。
>
> 如果你是 Kotlin 新手，请先查看 [Kotlin 漫游](kotlin-tour-welcome.md)以掌握该语言的基础知识。
>
{style="tip"}

在整个教程中，你将开发一个从本地服务器加载文章及其评论的应用程序。
随着教程的深入，你将实现不同的加载策略，并利用每种策略来探索 Kotlin 协程和 Flow 的全新特性。
最终，该应用程序将能够并发加载数据、报告进度、支持取消并处理失败，同时保持 UI 响应。

为了实现这些加载策略，你将完成以下步骤：

<p>
   <img src="icon-1.svg" width="20" alt="第一步"/> <a href="coroutines-tutorial-blocking-requests.md">使用挂起函数替换阻塞调用</a><br/>
   <img src="icon-2.svg" width="20" alt="第二步"/> <a href="coroutines-tutorial-concurrent-loading.md">并发加载文章</a><br/>
   <img src="icon-3.svg" width="20" alt="第三步"/> <a href="coroutines-tutorial-cancel-coroutines.md">使用结构化并发取消并发加载</a><br/>
   <img src="icon-4.svg" width="20" alt="第四步"/> <a href="coroutines-tutorial-loading-progress-with-flow.md">使用 Flow 显示加载进度</a><br/>
   <img src="icon-5.svg" width="20" alt="第五步"/> <a href="coroutines-tutorial-channelflow.md">使用 <code>channelFlow()</code> 并发发送值</a><br/>
   <img src="icon-6.svg" width="20" alt="第六步"/> <a href="coroutines-tutorial-exceptions.md">在加载文章时处理异常</a><br/>
</p>

> 如果你想寻找适合初学者的视频课程，可以观看 Sebastian Aigner 制作的 [Kotlin 协程：4 小时完整课程](https://www.youtube.com/watch?v=2kkvXR-J45E)。
> 它涵盖了与本教程相同的许多主题，并使用了相同的配套项目。
> 
{style="tip"}

## 开始之前 {id="before-you-start"}

在开始本教程之前，请完成以下准备工作：

1. 使用 [JetBrains Toolbox App](https://www.jetbrains.com/toolbox-app/) 安装最新版本的 IntelliJ IDEA。或者下载[独立安装程序](https://www.jetbrains.com/idea/download/)。
2. 确保已安装 [JDK 17 或更高版本](https://www.oracle.com/java/technologies/downloads/) 并[针对 Gradle 进行了配置](https://www.jetbrains.com/help/idea/gradle-jvm-selection.html)。
3. 在 IntelliJ IDEA 中，选择 **File | New | Get from Version Control**，使用以下 URL 克隆[项目模板](https://github.com/kotlin-hands-on/intro-coroutines-flows)：

   ```text
   https://github.com/kotlin-hands-on/intro-coroutines-flows
   ```
  
4. 检出包含未完成任务的 `main` 分支。

### 探索项目 {id="explore-the-project"}

`desktop-client/src/jvmMain/kotlin/org/example/articles/tasks` 目录包含你在整个教程中将要处理的任务文件。
在这些文件中，你将找到待完成的 `TODO()` 占位符。

![协程与 Flow 教程项目结构](coroutines-tutorial-project-structure.png){width="700"}

如果你想练习编写 Flow 测试，`desktop-client/src/jvmTest/kotlin/org/example/articles/exercises` 目录包含可选的练习题。

你可以查看以下目录和模块，以了解各项任务如何与应用程序连接，稍后在教程中你还会修改其中的某些文件：

`desktop-client` 模块包含：

* **Compose UI 与视图模型**：位于 `src/jvmMain/kotlin/org/example/articles/ui`，负责调用你的任务函数。
* **阻塞与挂起网络客户端**：位于 `src/jvmMain/kotlin/org/example/articles/network`，用于加载文章和评论。
* **教程测试**：位于 `src/jvmTest/kotlin/org/example/articles/tasks`，在每个任务之后引用。
* **测试数据**：位于 `src/jvmTest/kotlin/org/example/articles/data`，包含测试所使用的模拟服务和预期结果。

该项目还包括：

* **本地 Ktor 服务器**：位于 `server` 模块中，用于模拟响应延迟和不成功的 HTTP 响应。
* **文章数据与本地服务器配置**：位于 `shared` 模块中，由客户端和服务器共享。

你可以在[项目仓库](https://github.com/kotlin-hands-on/intro-coroutines-flows/tree/solutions)的 `solutions` 分支上找到所有任务的解答。

### 运行应用程序 {id="run-the-application"}

在运行应用程序之前，请确保本地服务器的端口 `9020` 可用。

1. 在 IntelliJ IDEA 中选择 **Articles** 运行配置，然后点击 **Run** ![运行图标](run-icon.png){width=20}{type="joined"}：

   ![选择 `articles` 运行配置并点击运行](run-articles-app.png){width="600"}

   或者，也可以通过命令行运行应用程序：

    ```bash
    ./gradlew :desktop-client:run
    ```

2. 等待本地服务器启动。就绪后，文章加载器应用程序将在单独的窗口中启动。

在完成每个任务后，从 **Loading Mode** 菜单中选择相应的选项，即可查看你的实现效果：

![包含 Loading Mode 菜单的 Articles 应用程序](articles-app.png){width="700"}

在教程的第一部分中，你将了解阻塞网络调用，以及如何使用挂起函数替换它们以保持 UI 响应。

## 下一步 {id="next-step"}

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="classic" icon="arrow-right" icon-position="right">开始</a>
  </li>
</list>