[//]: # (title: Kotlin/Wasm 与 WASI 入门)

<web-summary>构建、运行和测试使用 WebAssembly 系统接口 (WASI) 的 Kotlin/Wasm 应用程序，并附带针对 Node.js、Wasmtime、Deno 与 WasmEdge 的示例。</web-summary>

本教程演示如何使用 [WebAssembly 系统接口 (WASI)](https://wasi.dev/) 在各种 WebAssembly 虚拟机中运行一个简单的 [Kotlin/Wasm](wasm-overview.md) 应用程序。

您可以找到在 [Node.js](https://nodejs.org/en)、[Wasmtime](https://docs.wasmtime.dev)、[Deno](https://deno.com/) 以及 [WasmEdge](https://wasmedge.org/) 虚拟机上运行应用程序的示例。其产物是一个使用标准 WASI API 的简单应用程序。

目前，Kotlin/Wasm 支持 WASI 0.1（也称为 Preview 1）。未来的版本中计划提供对 WASI 0.2 的支持。[关注此 YouTrack 问题以获取有关 WASI 0.2 支持的最新动态](https://youtrack.jetbrains.com/issue/KT-64568)。 

[`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi) 目标[默认使用新的异常处理提案](wasm-faq.md#how-do-i-choose-the-exception-handling-version)，从而确保与现代 WebAssembly 运行时具有更好的兼容性。

## 开始之前 {id="before-you-start"}

1. 下载并安装最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/)。

2. 在 IntelliJ IDEA 中选择 **File | New | Project from Version Control**，克隆 [Kotlin/Wasm WASI 模板仓库](https://github.com/Kotlin/kotlin-wasm-wasi-template)。

   也可以从命令行进行克隆：
   
   ```bash
   git clone git@github.com:Kotlin/kotlin-wasm-wasi-template.git
   ```

## 运行应用程序 {id="run-the-application"}

1. 通过选择 **View** | **Tool Windows** | **Gradle** 打开 **Gradle** 工具窗口。 
   
   在项目加载完成后，可以在 **Gradle** 工具窗口的 **kotlin-wasm-wasi-example** 下找到相应的 Gradle 任务。

   > 您至少需要 Java 17 作为 Gradle JVM 才能成功加载任务。
   >
   {style="note"}

2. 从 **kotlin-wasm-wasi-example** | **Tasks** | **kotlin node** 中，选择并运行以下 Gradle 任务之一：

   * **wasmWasiNodeDevelopmentRun**：在 Node.js 中运行应用程序。
   * **wasmWasiWasmtimeDevelopmentRun**：在 Wasmtime 中运行应用程序。
   * **wasmWasiDenoDevelopmentRun**：在 Deno 中运行应用程序。
   * **wasmWasiWasmEdgeDevelopmentRun**：在 WasmEdge 中运行应用程序。

     > 在 Windows 平台上使用 Deno 时，请确保已安装 `deno.exe`。有关详细信息，
     > 请参阅 [Deno 的安装文档](https://docs.deno.com/runtime/manual/getting_started/installation)。
     >
     {style="tip"}

   ![Kotlin/Wasm 与 WASI 任务](wasm-wasi-gradle-task.png){width=600}
   
或者，也可以在终端中从 ` kotlin-wasm-wasi-template` 根目录运行以下命令之一：

* 在 Node.js 中运行应用程序：

  ```bash
  ./gradlew wasmWasiNodeDevelopmentRun
  ```

* 在 Wasmtime 中运行应用程序：

  ```bash
  ./gradlew wasmWasiWasmtimeDevelopmentRun
  ```

* 在 Deno 中运行应用程序：

  ```bash
  ./gradlew wasmWasiDenoDevelopmentRun
  ```

* 在 WasmEdge 中运行应用程序：

  ```bash
  ./gradlew wasmWasiWasmEdgeDevelopmentRun
  ```

应用程序构建成功后，终端将显示一条消息：

![Kotlin/Wasm 与 WASI 应用](wasm-wasi-app-terminal.png){width=600}

## 测试应用程序 {id="test-the-application"}

您还可以测试 Kotlin/Wasm 应用程序在各种虚拟机上能否正常工作。

在 Gradle 工具窗口中，从 **kotlin-wasm-wasi-example** | **Tasks** | **verification** 运行以下 Gradle 任务之一：

* **wasmWasiNodeTest**：在 Node.js 中测试应用程序。
* **wasmWasiWasmtimeTest**：在 Wasmtime 中测试应用程序。
* **wasmWasiDenoTest**：在 Deno 中测试应用程序。
* **wasmWasiWasmEdgeTest**：在 WasmEdge 中测试应用程序。

![Kotlin/Wasm 与 WASI 测试任务](wasm-wasi-testing-task.png){width=600}

或者，也可以在终端中从 `kotlin-wasm-wasi-template` 根目录运行以下命令之一：
    
* 在 Node.js 中测试应用程序：

  ```bash
  ./gradlew wasmWasiNodeTest
  ```

* 在 Wasmtime 中测试应用程序：

  ```bash
  ./gradlew wasmWasiWasmtimeTest
  ```
   
* 在 Deno 中测试应用程序：
   
  ```bash
  ./gradlew wasmWasiDenoTest
  ```

* 在 WasmEdge 中测试应用程序：

  ```bash
  ./gradlew wasmWasiWasmEdgeTest
  ```

## 后续步骤 {id="what-s-next"}

加入 Kotlin Slack 中的 Kotlin/Wasm 社区：

<a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">加入 Kotlin/Wasm 社区</a>

尝试更多 Kotlin/Wasm 示例：

* [Compose 图像查看器](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
* [Node.js 示例](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
* [Compose 示例](https://github.com/Kotlin/kotlin-wasm-compose-template)