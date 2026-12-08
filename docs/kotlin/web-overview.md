[//]: # (title: 概览)

<web-summary>了解 Kotlin/Wasm 如何将 Kotlin 带入浏览器和 WASI 运行时。探索 Web UI 框架、浏览器 API 以及性能基准测试。</web-summary>

Kotlin 通过 Kotlin Multiplatform 提供了两种进行 Web 开发的方法：

* [基于 JavaScript（使用 Kotlin/JS 编译器）](#kotlin-js)
* [基于 WebAssembly（使用 Kotlin/Wasm 编译器）](#kotlin-wasm)

这两种方法都可以让你在 Web 应用中共享代码，但它们支持不同的用例。
它们在目标浏览器支持等技术方面也存在差异。

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md) 通过将你的代码、标准库以及所有受支持的依赖项转译为 JS，使 Kotlin 应用能够在 JavaScript (JS) 环境中运行。

使用 Kotlin/JS 进行开发时，你既可以在浏览器中运行应用，也可以在 Node.js 环境中运行。

> 有关配置 Kotlin/JS 目标的信息，请参阅[配置 Gradle 项目](gradle-configure-project.md#targeting-javascript)指南。
>
{style="tip"}

### Kotlin/JS 用例 {id="kotlin-js-use-cases"}

当你的目标是以下内容时，Kotlin/JS 非常适用：

* [与 JavaScript/TypeScript 代码库共享业务逻辑](#share-business-logic-with-a-javascript-typescript-codebase)。
* [使用 Kotlin 构建不可共享的 Web 应用](#build-web-apps-with-kotlin-without-sharing-the-code)。

#### 与 JavaScript/TypeScript 代码库共享业务逻辑 {id="share-business-logic-with-a-javascript-typescript-codebase"}

如果你需要与原生 JavaScript/TypeScript 应用共享 Kotlin 代码（例如领域逻辑或数据逻辑），Kotlin/JS 目标可提供：

* 与 JavaScript/TypeScript 的直接互操作性。
* 极低的互操作开销（例如，避免不必要的数据复制）。这使得共享代码能够顺畅融入基于 JS 的工作流中。

#### 使用 Kotlin 构建不共享代码的 Web 应用 {id="build-web-apps-with-kotlin-without-sharing-the-code"}

对于 Web 应用完全由 Kotlin 实现、且无需与其他平台（iOS、Android 或桌面端）共享的项目，基于 HTML 的解决方案能提供更好的控制力。

基于 HTML 的解决方案可以改善 SEO 和无障碍访问性。
它们还能提供更好的浏览器集成，包括页面内查找和页面翻译等功能。

对于基于 HTML 的解决方案，Kotlin/JS 支持多种途径：

* 使用基于 Compose HTML 的框架（例如 [Kobweb](https://kobweb.varabyte.com/) 或 [Kilua](https://kilua.dev/)），以 Compose 风格的架构构建 UI。
* 使用带有 Kotlin 包装器的基于 React 的解决方案，在 [Kotlin 中实现 React 组件](js-react.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

[](wasm-overview.md) 将 Kotlin 代码编译为 WebAssembly (Wasm)。你可以使用它构建 Web UI，并在兼容的 Wasm 运行时中于浏览器之外运行应用程序。

Kotlin/Wasm 支持两个目标： 

* **`wasmJs`**：用于在浏览器或 Node.js 中运行。
* **`wasmWasi`**：用于在支持 [WebAssembly 系统接口 (WASI)](https://wasi.dev/) 的 Wasm 环境中运行，例如 Wasmtime、WasmEdge 等。它使用 WASI 来访问文件以及标准输入输出等系统资源。
  
  详细了解请参阅 [](wasm-wasi.md)。

相比 `wasmWasi`，`wasmJs` 目标拥有更广泛的测试和工具支持。详情请参阅 [Kotlin/Wasm](wasm-overview.md)。

> 在[配置 Gradle 项目](gradle-configure-project.md#targeting-webassembly)指南中了解如何配置 Kotlin/Wasm 目标。
>
{style="tip"}

### Kotlin/Wasm 用例 {id="kotlin-wasm-use-cases"}

Kotlin/Wasm 可以帮助你构建 Web UI、跨平台共享 UI 和应用程序逻辑，或在浏览器之外运行 Kotlin 代码。以下用例可帮助你选择适合项目的方案。

#### 使用 Compose Multiplatform 构建跨平台应用 {id="build-cross-platform-apps-with-compose-multiplatform"}

如果你想在包括 Web 在内的多个平台之间同时共享逻辑和 UI，Kotlin/Wasm 配合 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 可提供共享 UI 层：

* 确保所有平台上的 UI 实现保持一致。
* 利用 Wasm 提升渲染性能并提供更流畅的 UI 更新（例如响应迅速的动画）。
* 支持最新版本的 [WebAssembly 垃圾回收 (WasmGC)](https://developer.chrome.com/blog/wasmgc) 提案，使 Kotlin/Wasm 能够在所有主流现代浏览器上运行。

#### 构建 Web UI {id="build-web-uis"}

如果你想使用 Kotlin/Wasm 构建 Web UI，可以从以下几种 UI 框架中进行选择：

* [Doodle](https://nacular.github.io/doodle/) 允许你在 Web 和桌面应用程序之间共享 UI。其基于矢量的渲染功能让你可以控制自定义组件、形状和可视化效果。
* [Kilua](https://kilua.dev/) 使用 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 运行时通过标准 HTML 元素构建响应式 Web UI。它提供开箱即用的组件和服务器端渲染。
* [Summon](https://github.com/codeyousef/summon) 提供了基于组件的 API，用于跨 Kotlin/Wasm、Kotlin/JS 和 JVM 构建 UI。它支持带有 HTML 流式传输的服务器端渲染以及通过修饰符进行 CSS 样式设置。

## 选择你的 Web 方案 {id="choose-your-web-approach"}

下表根据你的用例总结了推荐的目标：

| 用例 | 推荐目标 | 描述 |
|-------------------------------------------------|--------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 仅共享业务逻辑，但使用 Web 原生 UI | Kotlin/JS | 提供与 JS 直接顺畅的互操作性以及最小的开销。 |
| 同时共享 UI 和业务逻辑 | Kotlin/Wasm | 在配合 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 渲染时提供更佳的性能。 |
| 不共享 UI | Kotlin/JS | 允许使用基于 HTML 的框架（如 [Kobweb](https://kobweb.varabyte.com/)、[Kilua](https://kilua.dev/) 或 [React](js-react.md)）构建 UI，充分利用现有的 JS 生态系统与工具。 |

> 如果你在选择合适的目标时需要指导，欢迎加入我们的 [Slack 社区](https://slack-chats.kotlinlang.org/c/multiplatform)。
> 你可以咨询有关平台差异、性能考量以及特定用例的推荐实践等问题。
>
{style="note"}

## Web 目标的兼容模式 {id="compatibility-mode-for-web-targets"}

你可以为 Web 应用启用兼容模式，以确保其开箱即用并在所有浏览器上正常运行。
在该模式下，你可以针对现代浏览器使用 Wasm 构建 UI，而较旧的浏览器则回退到 JS。

兼容模式是通过针对 `js` 和 `wasmJs` 两个目标的交叉编译实现的。
[详细了解 Web 兼容模式以及如何启用它](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets)。