[//]: # (title: Kotlin 入门)

<tldr>
<p>最新 Kotlin 版本：<b><a href="%kotlinLatestWhatsnew%">%kotlinVersion%</a></b></p>
</tldr>

Kotlin 是一种现代语言，具有简洁、多平台以及可与 Java 和其他语言互操作的特性。

刚接触 Kotlin？参加我们的导览，直接在浏览器中学习基础知识。

<a href="kotlin-tour-welcome.md" as="button" mode="classic" icon="arrow-right" icon-position="right">开始 Kotlin 导览</a>

## 安装 Kotlin {id="install-kotlin"}

每个版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 和 [Android Studio](https://developer.android.com/studio) 都已内置 Kotlin。
下载并安装其中一个 IDE 即可开始使用 Kotlin。

## 选择你的 Kotlin 用例 {id="choose-your-kotlin-use-case"}
 
<tabs>

<tab id="console" title="控制台">

在这里，你将学习如何使用 Kotlin 开发控制台应用程序并创建单元测试。

1. **[使用 IntelliJ IDEA 项目向导创建基本的 JVM 应用程序](jvm-get-started.md)。**

2. **[编写你的第一个单元测试](jvm-test-using-junit.md)。**

</tab>

<tab id="backend" title="后端">

在这里，你将学习如何使用 Kotlin 服务器端开发后端应用程序。

* **将 Kotlin 引入你的 Java 项目：**

  * [配置 Java 项目以使用 Kotlin](mixing-java-kotlin-intellij.md)
  * [在 Java Maven 项目中添加 Kotlin 测试](jvm-test-using-junit.md)

* **使用 Kotlin 从零开始创建后端应用：**

  * [使用 Spring Boot 创建 RESTful Web 服务](jvm-get-started-spring-boot.md)
  * [使用 Ktor 创建 HTTP API](https://ktor.io/docs/creating-http-apis.html)

</tab>

<tab id="cross-platform-mobile" title="跨平台">

在这里，你将学习如何使用 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 开发跨平台应用程序。

1. **[为跨平台开发搭建环境](https://kotlinlang.org/docs/multiplatform/quickstart.html)。**

2. **创建你的第一个 iOS 和 Android 应用程序：**

   * 从零开始创建跨平台应用程序，并：
     * [在保持原生 UI 的同时共享业务逻辑](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html)
     * [共享业务逻辑与 UI](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
   * [让你现有的 Android 应用程序也能在 iOS 上运行](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)
   * [使用 Ktor 和 SQLdelight 创建跨平台应用程序](https://kotlinlang.org/docs/multiplatform/multiplatform-ktor-sqldelight.html)

3. **探索[示例项目](https://kotlinlang.org/docs/multiplatform/multiplatform-samples.html)**。

</tab>

<tab id="android" title="Android">

要开始使用 Kotlin 进行 Android 开发，请阅读 [Google 关于在 Android 上使用 Kotlin 入门的建议](https://developer.android.com/kotlin/get-started)。

</tab>

<tab id="data-analysis" title="数据分析">

从构建数据流水线到将机器学习模型投入生产，Kotlin 都是处理数据并充分发挥其潜力的绝佳选择。

1. **探索并试验你的数据：**

   * [DataFrame](https://kotlin.github.io/dataframe/overview.html) – 用于数据分析和操作的库。
   * [Kandy](https://kotlin.github.io/kandy/welcome.html) – 用于数据可视化的绘图工具。

2. **在 Twitter 上关注 Kotlin for Data Analysis：** [KotlinForData](http://twitter.com/KotlinForData)。

</tab>

</tabs>

## 获取支持 {id="get-support"}

如果你遇到任何困难或问题，可以在 ![Slack](slack.svg){width=25}{type="joined"} Slack 中寻求帮助：[获取邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)，或者在我们的[问题跟踪器](https://youtrack.jetbrains.com/issues/KT)中报告问题。

如果本页有任何缺失或令人困惑之处，请[分享你的反馈](https://surveys.hotjar.com/d82e82b0-00d9-44a7-b793-0611bf6189df)。