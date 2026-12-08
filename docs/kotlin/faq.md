[//]: # (title: 常见问题解答)

<web-summary>Kotlin 是由 JetBrains 开发的一种简洁的多平台编程语言。</web-summary>

### 什么是 Kotlin？ {id="what-is-kotlin"}

Kotlin 是一种开源的静态类型编程语言，面向 JVM、Android、JavaScript、Wasm 和 Native。
它由 [JetBrains](https://www.jetbrains.com) 开发。该项目始于 2010 年，且很早就已开源。
首个官方 1.0 版本于 2016 年 2 月发布。

### Kotlin 当前的版本是什么？ {id="what-is-the-current-version-of-kotlin"}

当前发布的版本是 %kotlinVersion%，发布于 %kotlinReleaseDate%。  
你可以在 [GitHub](https://github.com/jetbrains/kotlin) 上找到更多信息。

### Kotlin 是免费的吗？ {id="is-kotlin-free"}

是的。Kotlin 现在是免费的、过去是免费的，未来也将保持免费。它基于 Apache 2.0 许可证进行开发，源代码可在 [GitHub](https://github.com/jetbrains/kotlin) 上获取。

### Kotlin 是一种面向对象语言还是函数式语言？ {id="is-kotlin-an-object-oriented-language-or-a-functional-one"}

Kotlin 同时具备面向对象和函数式的代码结构。你可以按面向对象（OO）或函数式编程（FP）风格来使用它，也可以将两者的元素混合使用。
凭借对高阶函数、函数类型和 lambda表达式 等特性的一等支持，如果你正在实践或探索函数式编程，Kotlin 将是一个极佳的选择。

### 相比 Java 编程语言，Kotlin 能给我带来哪些优势？ {id="what-advantages-does-kotlin-give-me-over-the-java-programming-language"}

Kotlin 更加简洁。粗略估计，代码行数大约可以减少 40%。
它也更加类型安全——例如，对非空类型的支持使应用程序更不易出现空指针异常（NPE）。
包括智能转换、高阶函数、扩展函数以及带接收者的 lambda表达式 在内的其他特性，不仅赋予了编写富有表现力代码的能力，还便于创建领域专用语言（DSL）。
 
### Kotlin 与 Java 编程语言兼容吗？ {id="is-kotlin-compatible-with-the-java-programming-language"}

是的。Kotlin 与 Java 编程语言 100% 互操作，并且 JetBrains 重点确保了现有代码库可以与 Kotlin 顺畅交互。你可以轻松地[从 Java 调用 Kotlin 代码](java-to-kotlin-interop.md)，也可以[从 Kotlin 调用 Java 代码](java-interop.md)。这使得采纳 Kotlin 变得更加容易且风险更低。此外，[IDE 中还内置了自动 Java 到 Kotlin 转换器](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin)，从而简化了现有代码的迁移。

### 我可以用 Kotlin 做什么？ {id="what-can-i-use-kotlin-for"}

Kotlin 可用于任何类型的开发，无论是后端、客户端 Web、Android 还是多平台库。
随着 Kotlin/Native 的不断发展，它还支持嵌入式系统、macOS 和 iOS 等其他平台。
人们正在将 Kotlin 用于移动和服务器端应用程序、配合 JavaScript 或 JavaFX 的客户端应用，以及数据科学等诸多领域。

### 我可以使用 Kotlin 进行 Android 开发吗？ {id="can-i-use-kotlin-for-android-development"}

是的。Kotlin 在 Android 上作为一等语言受支持。已有数百款应用程序在 Android 上使用 Kotlin，例如 Basecamp、Pinterest 等。要了解更多信息，请查阅 [Android 开发相关资源](android-overview.md)。

### 我可以使用 Kotlin 进行后端开发吗？ {id="can-i-use-kotlin-for-backend-development"}

是的。Kotlin 与 JVM 100% 兼容，因此你可以使用任何现有框架，例如 Spring Boot、vert.x 或 JSF。此外，还有专门用 Kotlin 编写的框架，例如 [Ktor](https://github.com/kotlin/ktor)。要了解更多信息，请查阅[后端开发概述](server-overview.md)。

### 我可以使用 Kotlin 进行 Web 开发吗？ {id="can-i-use-kotlin-for-web-development"}

是的。对于后端 Web 开发，Kotlin 能与 [Ktor](https://ktor.io/) 和 [Spring](https://spring.io/) 等框架良好协作，助你高效构建服务器端应用程序。此外，你还可以将 Kotlin/Wasm 用于客户端 Web 开发。
了解如何[开始使用 Kotlin/Wasm](wasm-get-started.md)。

### 我可以使用 Kotlin 进行桌面开发吗？ {id="can-i-use-kotlin-for-desktop-development"}

是的。你可以使用任何 Java UI 框架，例如 JavaFX、Swing 等。
此外，还有专门面向 Kotlin 的框架，例如 [TornadoFX](https://github.com/edvin/tornadofx)。

### 我可以使用 Kotlin 进行原生开发吗？ {id="can-i-use-kotlin-for-native-development"}

是的。Kotlin/Native 是 Kotlin 的一部分。它将 Kotlin 编译为无需虚拟机即可运行的原生代码。
你可以在主流的桌面和移动平台上试用，甚至可以在某些物联网设备上使用。
要了解更多信息，请查阅 [Kotlin/Native 文档](native-overview.md)。

### 哪些 IDE 支持 Kotlin？ {id="what-ides-support-kotlin"}

Kotlin 在 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 和 [Android Studio](https://developer.android.com/kotlin/get-started) 中拥有完整的开箱即用支持，配备了由 JetBrains 开发的官方 Kotlin 插件。
你还可以安装官方提供的 [Visual Studio Code 的 Kotlin by JetBrains 扩展程序](kotlin-lsp.md#kotlin-in-visual-studio-code)，该扩展程序由处于 [Alpha](components-stability.md#stability-levels-explained) 阶段的 Kotlin Language Server 提供支持。

其他 IDE 和代码编辑器仅提供社区支持的 Kotlin 插件。

你还可以尝试使用 [Kotlin Playground](https://play.kotlinlang.org) 在浏览器中编写、运行和分享 Kotlin 代码。
此外，还提供了[命令行编译器](command-line.md)，为编译和运行应用程序提供直接支持。
  
### 哪些构建工具支持 Kotlin？ {id="what-build-tools-support-kotlin"}

在 JVM 方面，主要的构建工具包括 [Gradle](gradle.md) 和 [Maven](maven.md)。
此外，还有一些面向客户端 JavaScript 的构建工具可用。

### Kotlin 编译后的产物是什么？ {id="what-does-kotlin-compile-down-to"}

面向 JVM 时，Kotlin 生成与 Java 兼容的字节码。

面向 JavaScript 时，Kotlin 可以根据配置的目标生成 ES5、ES2015 或 ES2020 代码。
生成的代码兼容包括 AMD 和 CommonJS 在内的模块系统。

面向 Native 时，Kotlin 将生成平台专用代码（通过 LLVM）。

### Kotlin 面向哪些版本的 JVM？ {id="which-versions-of-jvm-does-kotlin-target"}

Kotlin 允许你选择用于执行的 JVM 版本。默认情况下，Kotlin/JVM 编译器生成兼容 Java 8 的字节码。
如果你想要利用较新 Java 版本中提供的优化，可以显式指定目标 Java 版本（9 至 28）。请注意，在这种情况下，生成的字节码可能无法在较低版本上运行。
从 [Kotlin 1.5](whatsnew15.md#new-default-jvm-target-1-8) 开始，编译器不再支持生成兼容 Java 8 以下版本的字节码。

### Kotlin 难学吗？ {id="is-kotlin-hard"}

Kotlin 受到 Java、C#、JavaScript、Scala 和 Groovy 等现有语言的启发。我们努力确保 Kotlin 易于学习，以便人们可以轻松上手，在短短几天内就能阅读和编写 Kotlin 代码。
掌握地道的 Kotlin 写法以及使用其更多高级功能可能需要稍长一点的时间，但总体而言，它并不是一门复杂的语言。  
要了解更多信息，请查阅[我们的学习资料](learning-materials-overview.md)。
 
### 哪些公司在使用 Kotlin？ {id="what-companies-are-using-kotlin"}
 
使用 Kotlin 的公司不胜枚举，而在博文、GitHub 仓库或技术演讲中公开宣布使用 Kotlin 的知名公司包括 [Square](https://medium.com/square-corner-blog/square-open-source-loves-kotlin-c57c21710a17)、[Pinterest](https://www.youtube.com/watch?v=mDpnc45WwlI) 以及 [Basecamp](https://signalvnoise.com/svn3/using-kotlin-to-make-android-apis-fun-again/)。
 
### 谁在开发 Kotlin？ {id="who-develops-kotlin"}

Kotlin 由 [JetBrains](https://www.jetbrains.com/) 的工程师团队开发（目前团队规模为 100 多人）。
首席语言设计师是 Michail Zarečenskij。除了核心团队之外，GitHub 上还有超过 250 位外部贡献者。

### 我可以在哪里了解有关 Kotlin 的更多信息？ {id="where-can-i-learn-more-about-kotlin"}

最好的入门起点是[我们的官方网站](https://kotlinlang.org)。
要开始使用 Kotlin，你可以安装任意一款[官方支持的 IDE](kotlin-ide.md) 或[在网页端在线试用](https://play.kotlinlang.org)。

### 有关于 Kotlin 的书籍吗？ {id="are-there-any-books-on-kotlin"}

市面上有许多关于 Kotlin 的书籍。其中一部分我们已进行过审阅，并推荐作为入门读物。这些书籍列在[图书](books.md)页面上。如需更多书籍，请参阅由社区维护的 [kotlin.link](https://kotlin.link/) 列表。

### 有 Kotlin 的在线课程吗？ {id="are-any-online-courses-available-for-kotlin"}

你可以通过 JetBrains Academy 的 [Kotlin Core track](https://hyperskill.org/tracks?category=4&utm_source=jbkotlin_hs&utm_medium=referral&utm_campaign=kotlinlang-docs&utm_content=button_1&utm_term=22.03.23)，在构建实际应用程序的同时掌握 Kotlin 的所有核心知识。

你还可以参加以下其他课程：
* Kevin Jones 主讲的 [Pluralsight 课程：Kotlin 入门](https://www.pluralsight.com/courses/kotlin-getting-started)
* Hadi Hariri 主讲的 [O'Reilly 课程：Kotlin 编程简介](https://www.oreilly.com/library/view/introduction-to-kotlin/9781491964125/)

你还可以查看我们 [YouTube 频道](https://www.youtube.com/c/Kotlin)上的其他教程和内容。

### Kotlin 有社区吗？ {id="does-kotlin-have-a-community"}

是的！Kotlin 拥有非常活跃的社区。Kotlin 开发者活跃在 [Kotlin 论坛](https://discuss.kotlinlang.org)、[StackOverflow](https://stackoverflow.com/questions/tagged/kotlin)，以及更加活跃的 [Kotlin Slack](https://slack.kotlinlang.org)（截至 2020 年 4 月已有近 30000 名成员）。

### 有关于 Kotlin 的活动吗？ {id="are-there-kotlin-events"}
 
是的！目前有许多专门围绕 Kotlin 建立的用户组和聚会 (Meetup)。你可以在[官方网站上的列表](https://kotlinlang.org/user-groups/user-group-list.html)中找到它们。
此外，世界各地还有社区组织的 [Kotlin 之夜 (Kotlin Nights)](kotlin-night-guidelines.md) 活动。

### 有专门的 Kotlin 大会吗？ {id="is-there-a-kotlin-conference"}

是的！[KotlinConf](https://kotlinconf.com/) 是由 JetBrains 主办的年度大会，汇集了来自世界各地的开发者、爱好者和专家，共同分享他们在 Kotlin 方面的知识和经验。

除技术演讲和研讨会外，KotlinConf 还提供拓展人脉的机会、社区互动以及社交活动，参会者可以在这里与其他 Kotlin 开发者结识并交流想法。
它是促进 Kotlin 生态系统内协作和社区建设的平台。

世界各地的其他各类大会也经常涵盖 Kotlin 相关的议题。你可以在[官方网站上的近期演讲列表](https://kotlinlang.org/community/talks.html?time=upcoming)中找到相关信息。

### Kotlin 是否入驻了社交媒体？ {id="is-kotlin-on-social-media"}

是的。 
订阅 [Kotlin YouTube 频道](https://www.youtube.com/c/Kotlin)并在 [Twitter](https://twitter.com/kotlin) 或 [Bluesky](https://bsky.app/profile/kotlinlang.org) 上关注 Kotlin。

### 还有其他 Kotlin 在线资源吗？ {id="any-other-online-kotlin-resources"}

官方网站上提供了丰富的[在线资源](https://kotlinlang.org/community/)，包括由社区成员编写的 [Kotlin 文摘 (Kotlin Digests)](https://kotlin.link)、[时事通讯](http://kotlinweekly.net)、[播客](https://talkingkotlin.com)等。

### 我可以在哪里获取高清 Kotlin 徽标？ {id="where-can-i-get-an-hd-kotlin-logo"}

徽标可[在此处](https://resources.jetbrains.com/storage/products/kotlin/docs/kotlin_logos.zip)下载。
使用徽标时，请遵守压缩包内 `guidelines.pdf` 中的简要规则以及 [Kotlin 品牌使用指南](https://kotlinfoundation.org/guidelines/)。

要了解更多信息，请查阅有关 [Kotlin 品牌资产](kotlin-brand-assets.md)的页面。