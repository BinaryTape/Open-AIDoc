[//]: # (title: 支持的版本与配置)

<primary-label ref="beta"/> 

本页详细介绍了 [WebAssembly 提案](https://webassembly.org/roadmap/)、受支持的浏览器，以及使用 Kotlin/Wasm 进行高效开发的配置建议。

## 浏览器版本 {id="browser-versions"}

Kotlin/Wasm 依赖最新的 WebAssembly 提案（如[垃圾回收 (WasmGC)](#garbage-collection-proposal)以及[异常处理](#exception-handling-proposal)）在 WebAssembly 中引入改进与新功能。

为确保这些功能正常运行，请提供支持最新提案的环境。检查您的浏览器版本是否默认支持新的 WasmGC，或者您是否需要对环境进行更改。

### Chrome {id="chrome"}

* **适用于 119 或更高版本：**

  默认可用。

* **适用于较早版本：**

  > 要在较早版本的浏览器中运行应用程序，您需要早于 1.9.20 的 Kotlin 版本。
  >
  {style="note"}

  1. 在浏览器中，转到 `chrome://flags/#enable-webassembly-garbage-collection`。
  2. 启用 **WebAssembly Garbage Collection**。
  3. 重新启动浏览器。

### 基于 Chromium 的浏览器 {id="chromium-based"}

包括基于 Chromium 的浏览器，例如 Edge、Brave、Opera 或 Samsung Internet。

* **适用于 119 或更高版本：**

  默认可用。

* **适用于较早版本：**

   > 要在较早版本的浏览器中运行应用程序，您需要早于 1.9.20 的 Kotlin 版本。
   >
   {style="note"}

  使用 `--js-flags=--experimental-wasm-gc` 命令行参数运行应用程序。

### Firefox {id="firefox"}

* **适用于 120 或更高版本：**

  默认可用。

* **适用于 119 版本：**

  1. 在浏览器中，转到 `about:config`。
  2. 启用 `javascript.options.wasm_gc` 选项。
  3. 刷新页面。

### Safari/WebKit {id="safari-webkit"}

* **适用于 18.2 或更高版本：**

  默认可用。

* **适用于较早版本：**

   不受支持。

> Safari 18.2 适用于 iOS 18.2、iPadOS 18.2、visionOS 2.2、macOS 15.2、macOS Sonoma 和 macOS Ventura。
> 在 iOS 和 iPadOS 上，Safari 18.2 与操作系统捆绑在一起。要获取该版本，请将您的设备更新至 18.2 或更高版本。
>
> 有关更多信息，请参阅 [Safari 发布说明](https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes#Overview)。
>
{style="note"}

## Wasm 提案支持 {id="wasm-proposals-support"}

Kotlin/Wasm 的改进基于 [WebAssembly 提案](https://webassembly.org/roadmap/)。在此您可以找到有关支持 WebAssembly 垃圾回收和（旧版）异常处理提案的详细信息。

### 垃圾回收提案 {id="garbage-collection-proposal"}

自 Kotlin 1.9.20 起，Kotlin 工具链使用最新版本的 [Wasm 垃圾回收](https://github.com/WebAssembly/gc) (WasmGC) 提案。

因此，我们强烈建议您将 Wasm 项目更新至最新版本的 Kotlin。我们还建议您使用包含 Wasm 环境的最新版本浏览器。

### 异常处理提案 {id="exception-handling-proposal"}

Kotlin 工具链同时支持异常处理提案的[旧版](https://github.com/WebAssembly/exception-handling/blob/master/proposals/exception-handling/legacy/Exceptions.md)与[新版](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)。这使得 Kotlin 生成的 Wasm 二进制文件可以在更广泛的环境中运行。

[`wasmJs` 目标](wasm-overview.md#kotlin-wasm-and-compose-multiplatform)默认使用旧版异常处理提案。
要为 `wasmJs` 目标启用新版异常处理提案，请使用 `-Xwasm-use-new-exception-proposal` 编译器选项。

相比之下，[`wasmWasi` 目标](wasm-overview.md#kotlin-wasm-and-wasi)默认使用新版提案，确保与现代 WebAssembly 运行时有更好的兼容性。
要切换到旧版提案，请使用 `-Xwasm-use-new-exception-proposal=false` 编译器选项。

对于 `wasmWasi` 目标，采用新版异常处理提案是安全的。针对该环境的应用程序通常运行在差异较小的运行时环境中（通常运行在由用户控制的单一特定虚拟机上），从而降低了兼容性问题的风险。

> 通过我们的 [Kotlin/Wasm 示例](https://github.com/Kotlin/kotlin-wasm-examples#readme)详细了解项目设置、依赖项使用以及其他任务。
>
{style="tip"}

## 使用默认导入 {id="use-default-import"}

[将 Kotlin/Wasm 代码导入 JavaScript](wasm-js-interop.md) 已转向具名导出（named exports），不再使用默认导出（default exports）。

如果您仍希望使用默认导入，请生成一个新的 JavaScript 包装器模块。使用以下代码片段创建一个 `.mjs` 文件：

```Javascript
// Specifies the path to the main .mjs file
import * as moduleExports from "./wasm-test.mjs";

export { moduleExports as default };
```

您可以将新的 `.mjs` 文件放在 resources 文件夹中，构建过程中它将自动放置在主 `.mjs` 文件的旁边。

您也可以将 `.mjs` 文件放在自定义位置。在这种情况下，您需要手动将其移动到主 `.mjs` 文件旁边，或者调整 import 语句中的路径以匹配其位置。

## Kotlin/Wasm 增量编译 {id="kotlin-wasm-incremental-compilation"}

Kotlin/Wasm 目标支持增量编译，这允许编译器仅重新编译受近期更改影响的文件。这有助于减少编译时间。

Wasm 目标的增量编译默认处于启用状态。
要禁用它，请将以下行添加到项目的 `local.properties` 或 `gradle.properties` 文件中：

```text
kotlin.incremental.wasm=false
```

## 完全限定类名中的诊断 {id="diagnostics-in-fully-qualified-class-names"}

在 Kotlin/Wasm 上，为避免增加应用程序的大小，编译器默认不会在生成的二进制文件中存储类的完全限定名称（FQN）。

因此，除非显式启用完全限定名称功能，否则在 Kotlin/Wasm 项目中调用 `KClass::qualifiedName` 属性时，编译器会报错。

该诊断默认处于启用状态，并且会自动报告错误。要禁用该诊断并允许在 Kotlin/Wasm 中使用 `qualifiedName`，请通过在 `build.gradle.kts` 文件中添加以下选项来指示编译器存储所有类的完全限定名称：

```kotlin
// build.gradle.kts
kotlin {
   wasmJs {
       ...
       compilerOptions {
           freeCompilerArgs.add("-Xwasm-kclass-fqn")
       }
   }
}
```

请注意，启用此选项会增加应用程序的大小。

### 完全限定名称 {id="fully-qualified-names"}

在 Kotlin/Wasm 目标上，无需任何额外配置即可在运行时获取完全限定名称（FQN）。这意味着 `KClass.qualifiedName` 属性默认处于启用状态。

使用 FQN 可以提高代码从 JVM 到 Wasm 目标的可移植性，并通过显示完全限定名称让运行时错误提供更多有效信息。

## 数组越界访问与陷阱 {id="array-out-of-bounds-access-and-traps"}

在 Kotlin/Wasm 中，使用超出边界的索引访问数组会触发 WebAssembly 陷阱（trap），而不是常规的 Kotlin 异常。陷阱会立即停止当前的执行堆栈。

在 JavaScript 环境中运行时，这些陷阱表现为 `WebAssembly.RuntimeError`，并可以在 JavaScript 侧捕获。

在链接可执行文件时，通过在命令行中使用以下编译器选项，可以避免 Kotlin/Wasm 环境中的此类陷阱：

```
-Xwasm-enable-array-range-checks
```

或者将其添加到 Gradle 构建文件的 `compilerOptions {}` 代码块中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwasm-enable-array-range-checks")
    }
}
```

启用该编译器选项后，将抛出 `IndexOutOfBoundsException` 而非陷阱。

在此 [YouTrack 问题](https://youtrack.jetbrains.com/issue/KT-73452/K-Wasm-turning-on-range-checks-by-default)中查看更多详情并分享您的反馈。

## 实验性注解 {id="experimental-annotations"}

Kotlin/Wasm 提供了几个用于常规 WebAssembly 互操作性的实验性注解。

[`@WasmImport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-import/) 和 [`@WasmExport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-export/) 分别允许您调用在 Kotlin/Wasm 模块外部定义的函数，以及向宿主或其他 Wasm 模块公开 Kotlin 函数。

由于这些机制仍在不断演化，所有注解均被标记为实验性。您必须显式[选择加入使用它们](opt-in-requirements.md)，且它们的设计或行为可能会在未来的 Kotlin 版本中发生变化。

## 调试期间的重新加载 {id="reloads-during-debugging"}

在[现代浏览器](#browser-versions)中[调试](wasm-debugging.md)应用程序开箱即用。
运行开发 Gradle 任务（`*DevRun`）时，Kotlin 会自动将源文件提供给浏览器。

然而，默认提供源代码可能会导致[在 Kotlin 编译和打包完成之前，应用程序在浏览器中反复重新加载](https://youtrack.jetbrains.com/issue/KT-80582/Multiple-reloads-when-using-webpack-dev-server-after-2.2.20-Beta2#focus=Comments-27-12596427.0-0)。
作为变通方案，请调整 webpack 配置以忽略 Kotlin 源文件并禁用对所提供静态文件的监视。在项目根目录下的 `webpack.config.d` 目录中添加包含以下内容的 `.js` 文件：

```javascript
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
}

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
            return {
                directory: file,
                watch: false,
            }
        } else {
            return file
        }
    })
}
```