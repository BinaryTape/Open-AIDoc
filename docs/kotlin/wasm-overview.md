[//]: # (title: Kotlin/Wasm)

<web-summary>了解 Kotlin/Wasm 如何将 Kotlin 带入浏览器和 WASI 运行时。探索 Web UI 框架、浏览器 API 和性能基准测试。</web-summary>

Kotlin/Wasm 能够将你的 Kotlin 代码编译为 [WebAssembly (Wasm)](https://webassembly.org/) 格式。
借助 Kotlin/Wasm，你可以创建运行在不同环境和设备上的应用程序，只要这些环境和设备支持 Wasm 且满足 Kotlin 的要求。

Wasm 是一种针对基于堆栈的虚拟机的二进制指令格式。该格式与平台无关，因为它运行在自己的虚拟机上。Wasm 为 Kotlin 及其他语言提供了一个编译目标。

Kotlin/Wasm 针对不同环境支持两个目标：

* `wasmJs` 运行在浏览器和 Node.js 中。可用于开发使用 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 构建的 Web 应用程序。
* `wasmWasi` 在浏览器之外的独立 Wasm 虚拟机中运行，通过 [WebAssembly 系统接口 (WASI)](https://wasi.dev/) 提供对平台 API 的访问。

除了支持不同的环境外，这两个目标在 QA 覆盖率和工具支持程度上也有所不同。目前 `wasmJs` 目标获得的支持比 `wasmWasi` 更为广泛：

* QA 覆盖：`wasmJs` 拥有广泛的 QA 覆盖，包括 Kotlin Gradle 插件集成测试和 IntelliJ IDEA 测试。`wasmWasi` 的 QA 和 Kotlin Gradle 插件测试覆盖范围较窄，没有专用的 IntelliJ IDEA 测试。
* 构建工具支持：对于 `wasmWasi`，你需要选择启用以在 Kotlin Gradle 插件中使用 WASI 特定的功能。
* IDE 支持：仅 `wasmJs` 支持在 IDE 中进行调试以及从编辑器装订区域运行代码。

> 要在浏览器中运行使用 Kotlin/Wasm 构建的应用程序，你的用户需要一个支持 WebAssembly 垃圾回收和旧版异常处理提案的[浏览器版本](wasm-faq.md#which-browsers-support-kotlin-wasm)。若要检查浏览器支持状态，请参阅 [WebAssembly 路线图](https://webassembly.org/roadmap/)。
>
{style="tip"}

[//]: # (TODO KT-85415: For Kotlin/Wasm-compatible standalone runtimes, see Standalone runtimes).

## 适用于 Kotlin/Wasm 的 UI 框架 {id="ui-frameworks-for-kotlin-wasm"}

借助 Kotlin/Wasm，你可以通过不同的 UI 框架（例如 Compose Multiplatform）在 Web 项目中构建应用程序并复用移动端和桌面端用户界面 (UI)。

你可以根据自己的 UI 要求、首选的渲染方式以及是否需要与其他平台共享 UI 来选择框架。

### Compose Multiplatform {id="compose-multiplatform"}

[Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 是一个基于 Kotlin 和 [Jetpack Compose](https://developer.android.com/jetpack/compose) 的声明式框架，允许你一次性实现 UI，并在所针对的所有平台之间共享。

对于 Web 平台，Compose Multiplatform 使用 Kotlin/Wasm 作为其编译目标。使用 Kotlin/Wasm 和 Compose Multiplatform 构建的应用程序采用 `wasmJs` 目标并在浏览器中运行。

此外，你可以在 Kotlin/Wasm 中开箱即用地使用绝大多数主流 Kotlin 库。与其他 Kotlin 和 Multiplatform 项目一样，你可以在构建脚本中包含依赖项声明。要了解更多信息，请参阅[添加对多平台库的依赖项](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html)。

想要亲自尝试一下吗？

<a href="wasm-get-started.md" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin/Wasm 快速入门</a>

### Doodle {id="doodle"}

[Doodle](https://nacular.github.io/doodle/) 是一个用于在 Web 和桌面之间共享应用程序的 UI 框架。它在 Web 端支持 Kotlin/Wasm 和 Kotlin/JS，在桌面端支持 JVM。

Doodle 采用基于矢量的渲染，让你能够自主掌控自定义 UI 组件、形状、渐变和可视化效果。

### Kilua {id="kilua"}

[Kilua](https://kilua.dev/) 是一个基于 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 运行时的 Web 框架。它使用标准 HTML 元素来渲染 UI。

Kilua 提供了声明式组件、响应式状态管理、路由以及与 Bootstrap 和 Tailwind CSS 等 CSS 框架的集成。它还支持服务端渲染。

### Summon {id="summon"}

[Summon](https://github.com/codeyousef/summon) 是一个支持 Kotlin/Wasm、Kotlin/JS 和 JVM 的 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 前端框架。它为可复用的 UI 组件、响应式状态管理和类型安全样式提供了声明式 API。

Summon 支持服务端渲染以及与 JVM 后端框架（包括 [Ktor](https://ktor.io/docs/welcome.html) 和 [Spring Boot](https://spring.io/projects/spring-boot)）的集成。

## Kotlin/Wasm 和 WASI {id="kotlin-wasm-and-wasi"}

Kotlin/Wasm 将 [WebAssembly 系统接口 (WASI)](https://wasi.dev/) 用于后端应用程序。
使用 Kotlin/Wasm 和 WASI 构建的应用程序采用 Wasm-WASI 目标，允许你调用 WASI API 并在浏览器环境之外运行应用程序。

Kotlin/Wasm 利用 WASI 抽象出平台特定的细节，从而使同一份 Kotlin 代码能够跨多种平台运行。这拓展了 Kotlin/Wasm 在 Web 应用程序之外的适用范围，而无需针对每个运行时进行自定义处理。

WASI 提供了一个安全、标准化的接口，用于在不同环境中运行编译为 WebAssembly 的 Kotlin 应用程序。

> 若要查看 Kotlin/Wasm 和 WASI 的实际应用，请查看 [Kotlin/Wasm 和 WASI 入门教程](wasm-wasi.md)。
>
{style="tip"}

### WebAssembly 组件模型 {id="webassembly-component-model"}
<primary-label ref="experimental-general"/>

WASI 0.2 构建于 [WebAssembly 组件模型](https://github.com/WebAssembly/component-model)之上，该模型定义了一种使用标准化接口和类型从 Wasm 模块构建组件的方法。该模型允许你在应用程序或库中定义与语言无关的组件。
你还可以将 Wasm 模块和现有组件组合成新组件。

若要探索 WebAssembly 组件模型和 Kotlin/Wasm 的潜力，请查看这个[使用 `wasi:http` 构建的简单服务器](https://github.com/Kotlin/sample-wasi-http-kotlin/)演示。

<img src="kotlin-wasm-wasi-http.gif" alt="Kotlin/Wasm 与 WebAssembly 组件模型" width="600"/>

## Kotlin/Wasm 性能 {id="kotlin-wasm-performance"}

与 Kotlin/JS 相比，Kotlin/Wasm 可以提高执行性能。具体结果取决于工作负载、框架以及浏览器或运行时。

例如，Compose Multiplatform 基准测试显示，在测试的工作负载中，Kotlin/Wasm 的性能优于 Kotlin/JS，并接近 JVM 的性能：

![Kotlin/Wasm 性能](wasm-performance-compose.png){width=700}

我们会定期对 Kotlin/Wasm 运行基准测试，这些结果来自我们在较新版本的 Google Chrome 中的测试。

有关更多框架的结果，请参阅 Summon 的[性能对比](https://github.com/codeyousef/summon#performance-comparison)。

## 浏览器 API 支持 {id="browser-api-support"}

Kotlin/Wasm 标准库提供了针对浏览器 API（包括 DOM API）的声明。
借助这些声明，你可以直接使用 Kotlin API 来访问和利用各种浏览器功能。
例如，在你的 Kotlin/Wasm 应用程序中，你可以对 DOM 元素进行操作或调用 fetch API，而无需从头开始定义这些声明。要了解更多信息，请参阅我们的 [Kotlin/Wasm 浏览器示例](https://github.com/Kotlin/kotlin-wasm-browser-template)。

用于浏览器 API 支持的声明是使用 JavaScript [互操作功能](wasm-js-interop.md)定义的。
你可以使用相同的能力来定义自己的声明。此外，Kotlin/Wasm 与 JavaScript 的互操作性还允许你从 JavaScript 中使用 Kotlin 代码。要了解更多信息，请参阅[在 JavaScript 中使用 Kotlin 代码](wasm-js-interop.md#use-kotlin-code-in-javascript)。

## 留下反馈 {id="leave-feedback"}

### Kotlin/Wasm 反馈 {id="kotlin-wasm-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack：[获取 Slack 邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)，并在我们的 [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 频道中直接向开发者提供反馈。
* 在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56492) 中报告任何问题。

### Compose Multiplatform 反馈 {id="compose-multiplatform-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack：在 [#compose-web](https://slack-chats.kotlinlang.org/c/compose-web) 公共频道中提供反馈。
* [在 GitHub 中报告任何问题](https://github.com/JetBrains/compose-multiplatform/issues)。

## 详细了解 {id="learn-more"}

* 在此 [YouTube 播放列表](https://kotl.in/wasm-pl)中详细了解 Kotlin/Wasm。
* 在我们的 GitHub 仓库中探索 [Kotlin/Wasm 示例](https://github.com/Kotlin/kotlin-wasm-examples)。