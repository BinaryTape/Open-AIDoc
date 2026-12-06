[//]: # (title: Kotlin/Wasm 常见问题解答)

<web-summary>查找关于 Kotlin/Wasm 中的浏览器兼容性、WebAssembly 功能、编译器配置和故障排除等常见问题的解答。</web-summary>

## 我的库应该支持哪些 Kotlin/Wasm 目标？ {id="which-kotlin-wasm-targets-should-my-library-support"}

在库的功能和依赖项允许的情况下，建议同时支持 `wasmJs` 和 `wasmWasi`。
这可以让你的库既能在 JavaScript 环境中使用，也能在兼容 WASI 的运行时中使用。

如果要逐个添加 Kotlin/Wasm 目标支持，请遵循以下顺序：

1. 先添加 `wasmJs`，这是更成熟的目标平台，拥有更广泛的工具支持。
2. 再添加 `wasmWasi` 支持，以使平台无关的功能可以在 JavaScript 环境之外使用。

请在你支持的各个目标上测试你的库，因为它们可用的 API 和运行时环境可能有所不同。

## 哪些浏览器支持 Kotlin/Wasm？ {id="which-browsers-support-kotlin-wasm"}

为了在 WebAssembly 上支持 Kotlin 的语言功能，Kotlin/Wasm 依赖于垃圾回收 (WasmGC) 和异常处理等 [WebAssembly 功能](#which-webassembly-features-does-kotlin-wasm-use)。

应用程序在以下浏览器版本中无需额外配置即可正常工作：

| 浏览器          | 最低受支持版本            |
|----------------|---------------------------|
| Chrome         | 119                       |
| 基于 Chromium 的浏览器 | 119                       |
| Firefox        | 120                       |
| Safari         | 18.2                      |

> 为了获得最佳性能和开发体验，请使用最新的可用浏览器版本。
> 
{style="tip"}

## Kotlin/Wasm 使用了哪些 WebAssembly 功能？ {id="which-webassembly-features-does-kotlin-wasm-use"}

Kotlin/Wasm 依赖于 [WebAssembly 功能](https://webassembly.org/features/)，包括：

* [垃圾回收 (WasmGC)](https://github.com/WebAssembly/gc)：在 WebAssembly 中支持托管对象。
* 异常处理：工具链同时支持[旧版](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/legacy/Exceptions.md)与[新版](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)。

> 请使用最新的 Kotlin 版本以及兼容的浏览器或运行时，以享受最新的支持。
>
{style="tip"}

## 如何选择异常处理版本？ {id="how-do-i-choose-the-exception-handling-version"}

默认的异常处理版本取决于你的目标：

| 目标       | 默认版本                  |
|------------|---------------------------|
| `wasmJs`   | 旧版异常处理              |
| `wasmWasi` | 新版异常处理              |

要为 `wasmJs` 启用新版异常处理，请在你的 `build.gradle.kts` 文件中添加以下内容：

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal")
        }
    }
}
```

对于 `wasmWasi`，新版默认启用。如果你的运行时需要旧版提案，请配置：

```kotlin
kotlin {
    wasmWasi {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal=false")
        }
    }
}
```

## 如何使用 JavaScript 默认导入？ {id="how-can-i-use-a-default-javascript-import"}

Kotlin/Wasm 使用命名导出（named exports）。要使用默认导入（default import），请创建一个 JavaScript 包装器模块将其重新导出为单个对象：

1. 创建一个包含以下内容的 `.mjs` 文件：

   ```javascript
   import * as moduleExports from "./wasm-test.mjs";

   export { moduleExports as default };
   ```
2. 将 `wasm-test.mjs` 替换为你生成的模块文件名。

将该包装器放置在源集的 resources 目录中。这样构建过程会将其复制到生成的 `.mjs` 文件旁边。
如果你将包装器放置在其他位置，请调整导入路径或将包装器复制到生成的模块旁边。

## Kotlin/Wasm 是否支持增量编译？ {id="does-kotlin-wasm-support-incremental-compilation"}

是的。Kotlin/Wasm 目标默认启用增量编译。它通过仅重新编译受更改影响的文件来缩短编译时间。

要禁用增量编译，请在项目的 `gradle.properties` 或 `local.properties` 文件中添加以下内容：

```properties
kotlin.incremental.wasm=false
```

## 我可以在运行时访问完全限定类名吗？ {id="can-i-access-fully-qualified-class-names-at-runtime"}

可以。从 Kotlin 2.3.0 开始，Kotlin/Wasm 目标默认启用 `KClass.qualifiedName`。

完全限定名称包含包名。这使运行时错误信息更加详尽，并有助于你复用依赖此类信息的代码。

对于较早的 Kotlin 版本，需在 `build.gradle.kts` 文件中显式启用支持：

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-kclass-fqn")
        }
    }
}
```

在较早的 Kotlin 版本中启用此选项会增加应用程序的体积。

## Kotlin/Wasm 如何处理数组越界访问？ {id="how-does-kotlin-wasm-handle-out-of-bounds-array-access"}

Kotlin/Wasm 默认启用数组边界检查。如果你尝试使用超出其边界的索引访问数组，编译器会抛出 `IndexOutOfBoundsException`。

然而，显式边界检查可能会增加性能开销。若要禁用它们，请在 `build.gradle.kts` 文件中添加 `-Xwasm-enable-array-range-checks=false` 选项。

这样，越界访问将触发 WebAssembly 陷阱（trap）。陷阱会终止当前的执行堆栈。在 JavaScript 环境中，这些陷阱表现为 `WebAssembly.RuntimeError`，可以在 JavaScript 端捕获。

## 如何在 Wasm 模块之间直接导入和导出函数？ {id="how-can-i-import-and-export-functions-directly-between-wasm-modules"}

可以使用实验性 WebAssembly 互操作注解：

* [`@WasmImport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-import/)：从宿主环境或其他 Wasm 模块导入函数。
* [`@WasmExport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-export/)：将 Kotlin 函数导出到宿主环境或其他 Wasm 模块。

这些注解直接在 Wasm 模块边界处运行，无需 JavaScript 类型适配器。

它们的设计和行为在未来的 Kotlin 版本中可能会发生变化。你必须显式[选择加入](opt-in-requirements.md)才能使用它们。

## 为什么我的应用程序在调试期间会反复重新加载？ {id="why-does-my-application-reload-repeatedly-during-debugging"}

当你运行开发 Gradle 任务（`*DevRun`）时，Kotlin 会自动向浏览器提供源文件以供调试。监视这些文件可能会导致浏览器在编译和打包完成之前重新加载。

为了避免这种情况，请配置 webpack 以忽略 Kotlin 源文件并停止监视所提供的静态文件。在项目根目录下的 `webpack.config.d` 目录中创建一个 `.js` 文件：

```javascript
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
};

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
            return {
                directory: file,
                watch: false,
            };
        } else {
            return file;
        }
    });
}
```

要了解有关调试的更多信息，请参阅[调试 Kotlin/Wasm 代码](wasm-debugging.md)。

## 在哪里可以找到 Kotlin/Wasm 配置示例？ {id="where-can-i-find-kotlin-wasm-configuration-examples"}

浏览 [Kotlin/Wasm 示例](https://github.com/Kotlin/kotlin-wasm-examples)以获取示例项目、依赖项配置以及集成方案。