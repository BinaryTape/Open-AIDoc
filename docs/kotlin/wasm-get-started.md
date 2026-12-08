[//]: # (title: Kotlin/Wasm 与 Compose Multiplatform 入门)

<web-summary>在 IntelliJ IDEA 中使用 Kotlin/Wasm 和 Compose Multiplatform 创建并运行 Web 应用，然后将其构建并发布为网站。</web-summary>

本教程将演示如何在 IntelliJ IDEA 中运行采用 [](wasm-overview.md) 的 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 应用，并生成可作为网站发布的工件。

## 创建项目 {id="create-a-project"}

1. [搭建 Kotlin Multiplatform 开发环境](https://kotlinlang.org/docs/multiplatform/quickstart.html#set-up-the-environment)。
2. 在 IntelliJ IDEA 中，选择 **File | New | Project**。
3. 在项目模板列表中，选择 **Kotlin Multiplatform**。

   > 如果您未使用 Kotlin Multiplatform IDE 插件，可以使用 [KMP Web 向导](https://kmp.jetbrains.com/?web=true&webui=compose&includeTests=true)生成相同的项目。
   >
   {style="tip"}

4. 在 **New Project** 窗口中指定以下字段：

   * **Name：** WasmDemo
   * **Project ID：** wasm.project.demo

   > 为了保持一致性，本教程使用 `wasm.project.demo` 作为 Project ID。
   > 不过，我们建议保留您常用的 group ID，例如 `org.example`。
   > 您在此处输入的任何内容都将在以后的项目中被建议为默认值。
   >
   {style="note"}

5. 选择 **Web** 目标和 **Share UI** 选项卡。请确保未选择其他选项。
6. 点击 **Create**。

   ![Kotlin Multiplatform 向导](wasm-kmp-wizard.png){width=600}

## 运行应用程序 {id="run-the-application"}

1. 项目加载完成后，在运行配置列表中选择 **webApp [wasmJs]** 并点击 **Run**。

    ![在 Web 上运行 Compose Multiplatform 应用](compose-run-web-light.png){width=300}
    
    Web 应用程序会自动在浏览器中打开。
    或者，在构建完成后，您也可以手动打开以下 URL：
    
    ```shell
       http://localhost:8080/
    ```
    
    如果端口 `8080` 已被占用，端口号可能会有所不同。
    您可以在 Gradle 构建的输出中找到实际的端口号。

2. 点击 **Click me!** 按钮。这将显示 Compose Multiplatform 徽标：
    
    ![浏览器中的 Compose 应用](wasm-composeapp-browser.png){width=600}

## 生成工件 {id="generate-artifacts"}

生成您项目的工件以便在网站上发布：

1. 通过选择 **View** | **Tool Windows** | **Gradle** 打开 **Gradle** 工具窗口。
2. 在 **WasmDemo** | **Tasks** | **kotlin browser** 中，选择并运行 **wasmJsBrowserDistribution** 任务。

   > 您的 Gradle JVM 至少需要 Java 17 才能成功加载这些任务。
   >
   {style="note"}

   ![运行 Gradle 任务](wasm-gradle-task-window-compose.png){width=400}

   或者，您也可以在终端中从 `WasmDemo` 根目录下运行以下命令：

    ```bash
    ./gradlew wasmJsBrowserDistribution
    ```

任务完成后，您可以在 `webApp/build/dist/wasmJs/productionExecutable` 目录中找到生成的工件：

![工件目录](wasm-composeapp-directory.png){width=400}

## 发布应用程序 {id="publish-the-application"}

使用生成的工件来部署您的 Kotlin/Wasm 应用程序。
选择您偏好的发布方式并按照说明进行操作：

* [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site#creating-your-site)
* [Cloudflare](https://developers.cloudflare.com/workers/)
* [Apache HTTP Server](https://httpd.apache.org/docs/2.4/getting-started.html)

网站创建完成后，打开浏览器并导航到您平台的页面域名。例如 GitHub Pages：

   ![导航到 GitHub Pages](wasm-composeapp-github-clickme.png){width=600}

   恭喜！您已成功发布工件。

## 下一步 {id="what-s-next"}

* [了解如何使用 Compose Multiplatform 在 iOS 与 Android 之间共享 UI](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
* 尝试更多 Kotlin/Wasm 示例：

  * [KotlinConf 应用程序](https://github.com/JetBrains/kotlinconf-app)
  * [Compose 图片查看器](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
  * [Node.js 示例](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
  * [WASI 示例](https://github.com/Kotlin/kotlin-wasm-wasi-template)
  * [Compose 示例](https://github.com/Kotlin/kotlin-wasm-compose-template)

* 加入 Kotlin Slack 中的 Kotlin/Wasm 社区：

  <a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">加入 Kotlin/Wasm 社区</a>