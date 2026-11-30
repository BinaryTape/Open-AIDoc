[//]: # (title: 概览)

Kotlin 通过 Kotlin Multiplatform 为 Web 开发提供了两种方式：

* [基于 JavaScript（使用 Kotlin/JS 编译器）](#kotlin-js)
* [基于 WebAssembly（使用 Kotlin/Wasm 编译器）](#kotlin-wasm)

这两种方式都允许你在 Web 应用中共享代码，但它们支持不同的用例。
它们在目标浏览器支持等技术方面也存在差异。

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md) 通过将你的代码、标准库以及所有受支持的依赖项转译为 JS，实现在 JavaScript (JS) 环境中运行 Kotlin 应用。

使用 Kotlin/JS 进行开发时，你既可以在浏览器中运行应用，也可以在 Node.js 环境中运行。

> 有关配置 Kotlin/JS 目标的信息，请参阅[配置 Gradle 项目](gradle-configure-project.md#targeting-javascript)指南。
>
{style="tip"}

### Kotlin/JS 用例 {id="kotlin-js-use-cases"}

如果你的目标是实现以下内容，则 Kotlin/JS 非常适合：

* [与 JavaScript/TypeScript 代码库共享业务逻辑](#share-business-logic-with-a-javascript-typescript-codebase)。
* [使用 Kotlin 构建不共享代码的 Web 应用](#build-web-apps-with-kotlin-without-sharing-the-code)。

#### 与 JavaScript/TypeScript 代码库共享业务逻辑 {id="share-business-logic-with-a-javascript-typescript-codebase"}

如果你需要与原生 JavaScript/TypeScript 应用共享 Kotlin 代码（例如领域或数据逻辑），Kotlin/JS 目标可提供：

* 与 JavaScript/TypeScript 的直接互操作性。
* 极低的互操作开销（例如，避免不必要的数据复制）。这使共享代码能够顺畅集成到基于 JS 的工作流中。

#### 使用 Kotlin 构建不共享代码的 Web 应用 {id="build-web-apps-with-kotlin-without-sharing-the-code"}

对于 Web 应用完全使用 Kotlin 实现、且不与其他平台（iOS、Android 或桌面端）共享的项目，基于 HTML 的解决方案可以提供更好的控制力。

基于 HTML 的解决方案可以改善 SEO 和无障碍功能。
它们还提供了更好的浏览器集成，包括页面内查找和页面翻译等功能。

对于基于 HTML 的解决方案，Kotlin/JS 支持多种途径：

* 使用基于 Compose HTML 的框架，例如 [Kobweb](https://kobweb.varabyte.com/) 或 [Kilua](https://kilua.dev/)，通过 Compose 风格的架构构建 UI。
* 使用带有 Kotlin 包装器的基于 React 的解决方案，以[在 Kotlin 中实现 React 组件](js-react.md)。

## Kotlin/Wasm {id="kotlin-wasm"}
<primary-label ref="beta"/> 

[](wasm-overview.md) 可将 Kotlin 代码编译为 WebAssembly (Wasm)，使应用能够在满足 Kotlin 要求且支持 Wasm 的各种环境和设备上运行。

在浏览器中，Kotlin/Wasm 允许你使用 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 构建 Web 应用。在浏览器外部，它运行在独立的 Wasm 虚拟机中，使用 [WebAssembly 系统接口 (WASI)](https://wasi.dev/) 访问平台 API。

使用 Kotlin/Wasm 进行开发时，你可以面向以下目标：

* **`wasmJs`**：用于在浏览器或 Node.js 中运行。
* **`wasmWasi`**：用于在支持 WASI 的 Wasm 环境中运行，例如 Wasmtime、WasmEdge 等。

> 有关配置 Kotlin/Wasm 目标的信息，请参阅[配置 Gradle 项目](gradle-configure-project.md#targeting-webassembly)指南。
>
{style="tip"}

### Kotlin/Wasm 用例 {id="kotlin-wasm-use-cases"}

如果你希望跨多个平台同时共享逻辑和 UI，请使用 Kotlin/Wasm。

#### 使用 Compose Multiplatform 构建跨平台应用 {id="build-cross-platform-apps-with-compose-multiplatform"}

如果你希望跨包括 Web 在内的多个平台同时共享逻辑与 UI，搭配 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 的 Kotlin/Wasm 可以提供一个共享 UI 层：

* 确保所有平台的 UI 实现保持一致。
* 利用 Wasm 提升渲染性能并实现更流畅的 UI 更新，例如响应式动画。
* 支持最新版本的 [WebAssembly 垃圾回收 (WasmGC)](https://developer.chrome.com/blog/wasmgc) 提案，使 Kotlin/Wasm 能够在所有主流现代浏览器上运行。

## 选择你的 Web 开发方式 {id="choose-your-web-approach"}

下表根据你的用例总结了推荐的目标：

| 用例                                            | 推荐目标           | 说明                                                                                                                                                                                        |
|-------------------------------------------------|--------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 共享业务逻辑，但使用 Web 原生 UI                | Kotlin/JS          | 提供与 JS 之间直观的互操作性以及极低的开销。                                                                                                                                                |
| 同时共享 UI 与业务逻辑                          | Kotlin/Wasm        | 为使用 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 进行渲染提供更好的性能。                                                                                       |
| 不共享 UI                                       | Kotlin/JS          | 允许使用基于 HTML 的框架（如 [Kobweb](https://kobweb.varabyte.com/)、[Kilua](https://kilua.dev/) 或 [React](js-react.md)）构建 UI，充分利用现有的 JS 生态系统与工具链。                     |

> 如果你在选择合适的目标时需要指导，请加入我们的 [Slack 社区](https://slack-chats.kotlinlang.org/c/multiplatform)。
> 你可以就平台差异、性能考量以及针对特定用例的推荐做法进行咨询。
>
{style="note"}

## Web 目标的兼容模式 {id="compatibility-mode-for-web-targets"}

你可以为 Web 应用启用兼容模式，以确保其开箱即用并在所有浏览器上正常运行。
在此模式下，你可以针对现代浏览器使用 Wasm 构建 UI，而较旧的浏览器则回退到 JS。

兼容模式是通过同时针对 `js` 和 `wasmJs` 目标进行交叉编译来实现的。
[详细了解有关 Web 兼容模式以及如何启用的更多信息](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets)。