[//]: # (title: 调试 Kotlin/JS 代码)

JavaScript 源代码映射提供了打包工具或压缩工具生成的缩小代码与开发者所编写的实际源代码之间的映射。通过这种方式，源代码映射可以在代码执行期间支持调试。

Kotlin Multiplatform Gradle 插件会自动为项目构建生成源代码映射，无需任何额外配置即可直接使用。

## 在浏览器中调试 {id="debug-in-browser"}

大多数现代浏览器都提供了允许检查页面内容并调试在其上运行的代码的工具。有关更多详细信息，请参阅浏览器的相关文档。

要在浏览器中调试 Kotlin/JS：

1. 通过调用可用的 _run_ Gradle 任务之一来运行项目，例如 `jsBrowserDevelopmentRun`。
   详细了解[运行 Kotlin/JS](running-kotlin-js.md#run-the-browser-target)。
2. 在浏览器中导航到该页面并启动其开发者工具（例如，通过右键点击并选择**检查 (Inspect)** 操作）。了解如何在主流浏览器中[找到开发者工具](https://balsamiq.com/support/faqs/browserconsole/)。
3. 如果你的程序正在向控制台输出日志信息，请导航到 **Console**（控制台）标签页以查看此输出。
   根据你使用的浏览器，这些日志可以引用产生它们的 Kotlin 源文件及其行号：

    ![Chrome DevTools 控制台](devtools-console.png){width="600"}

4. 点击右侧的文件引用即可导航到对应的代码行。
   或者，你也可以手动切换到 **Sources**（源代码）标签页，并在文件树中找到所需的文件。导航到 Kotlin 文件会显示常规的 Kotlin 代码（而非缩小的 JavaScript 代码）：

![在 Chrome DevTools 中进行调试](devtools-sources.png){width="600"}

现在你可以开始调试程序了。点击任意行号即可设置断点。
开发者工具甚至支持在语句内设置断点。与常规 JavaScript 代码一样，设置的任何断点在页面重新加载后都会保留。这也使得调试在首次加载脚本时执行的 Kotlin `main()` 方法成为可能。

## 在 IDE 中调试 {id="debug-in-the-ide"}

拥有 Ultimate 订阅的 [IntelliJ IDEA](https://www.jetbrains.com/idea/) 提供了一套强大的工具，用于在开发期间调试代码。

要在 IntelliJ IDEA 中调试 Kotlin/JS，你需要一个 **JavaScript Debug** 配置。添加此类调试配置的步骤如下：

1. 转到 **Run | Edit Configurations**。
2. 点击 **+** 并选择 **JavaScript Debug**。
3. 指定该配置的 **Name** 并提供项目运行所在的 **URL**（默认情况下为 `http://localhost:8080`）。

    ![JavaScript 调试配置](debug-config.png){width=700}

4. 保存该配置。

详细了解[设置 JavaScript 调试配置](https://www.jetbrains.com/help/idea/configuring-javascript-debugger.html)。

现在你已准备好调试项目了！

1. 通过调用可用的 _run_ Gradle 任务之一来运行项目，例如 `jsBrowserDevelopmentRun`。
   详细了解[运行 Kotlin/JS](running-kotlin-js.md#run-the-browser-target)。
2. 通过运行你之前创建的 JavaScript 调试配置来启动调试会话：

    ![JavaScript 调试配置](debug-config-run.png){width=700}

3. 你可以在 IntelliJ IDEA 的 **Debug** 窗口中查看程序的控制台输出。输出项会引用产生它们的 Kotlin 源文件及其行号：

    ![IDE 中的 JavaScript 调试输出](ide-console-output.png){width=700}

4. 点击右侧的文件引用即可导航到对应的代码行。

现在你可以使用 IDE 提供的完整工具集开始调试程序：断点、步进、表达式求值等等。详细了解[在 IntelliJ IDEA 中进行调试](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html)。

> 由于 IntelliJ IDEA 中当前 JavaScript 调试器的限制，你可能需要重新运行 JavaScript 调试才能使执行在断点处暂停。
>
{style="note"}

## 在 Node.js 中调试 {id="debug-in-node-js"}

如果你的项目以 Node.js 为目标平台，你可以在该运行时中进行调试。

调试面向 Node.js 的 Kotlin/JS 应用程序：

1. 通过运行 `build` Gradle 任务来构建项目。
2. 在项目目录内的 `build/js/packages/your-module/kotlin/` 目录中找到生成的针对 Node.js 的 `.js` 文件。
3. 按照 [Node.js 调试指南](https://nodejs.org/en/learn/getting-started/debugging/#jetbrains-webstorm-2017-1-and-other-jetbrains-ides)中的说明在 Node.js 中进行调试。

## 后续步骤 {id="what-s-next"}

现在你已经了解了如何为 Kotlin/JS 项目启动调试会话，接下来可以学习如何高效使用这些调试工具：

* 了解如何[在 Google Chrome 中调试 JavaScript](https://developer.chrome.com/docs/devtools/javascript/)
* 熟悉 [IntelliJ IDEA JavaScript 调试器](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html)
* 了解如何[在 Node.js 中进行调试](https://nodejs.org/en/learn/getting-started/debugging/)。

## 如果遇到任何问题 {id="if-you-run-into-any-problems"}

如果你在调试 Kotlin/JS 时遇到任何问题，请将其报告给我们的问题跟踪器 [YouTrack](https://kotl.in/issue)