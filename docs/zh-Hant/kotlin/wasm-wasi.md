[//]: # (title: 開始使用 Kotlin/Wasm 和 WASI)

<primary-label ref="beta"/> 

本教學示範如何使用 [WebAssembly 系統介面 (WASI)](https://wasi.dev/)，在各種 WebAssembly 虛擬機中執行簡單的 [Kotlin/Wasm](wasm-overview.md) 應用程式。

你可以找到在 [Node.js](https://nodejs.org/en)、[Wasmtime](https://docs.wasmtime.dev)、[Deno](https://deno.com/) 以及 [WasmEdge](https://wasmedge.org/) 虛擬機上執行應用程式的範例。產出是一個使用標準 WASI API 的簡單應用程式。

目前，Kotlin/Wasm 支援 WASI 0.1（亦稱為 Preview 1）。未來版本計畫支援 WASI 0.2。
[追蹤此 YouTrack 問題以取得 WASI 0.2 支援的最新消息](https://youtrack.jetbrains.com/issue/KT-64568)。

[`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi) 目標[預設使用新的例外處理提案](wasm-configuration.md#exception-handling-proposal)，確保與現代 WebAssembly 執行階段有更好的相容性。

> Kotlin/Wasm 工具鏈開箱即用提供了 Node.js 任務 (`wasmWasiNode*`) 與 Wasmtime (`wasmWasiWasmtime*`)。
> 專案中的其他任務變體（例如使用 Deno 或 WasmEdge 的任務）則作為自訂任務包含在內。
>
{style="tip"}

## 開始之前 {id="before-you-start"}

1. 下載並安裝最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/)。

2. 在 IntelliJ IDEA 中選取 **File | New | Project from Version Control**，複製 [Kotlin/Wasm WASI 範本存儲庫](https://github.com/Kotlin/kotlin-wasm-wasi-template)。

   你也可以透過命令列複製它：
   
   ```bash
   git clone git@github.com:Kotlin/kotlin-wasm-wasi-template.git
   ```

## 執行應用程式 {id="run-the-application"}

1. 選取 **View** | **Tool Windows** | **Gradle** 開啟 **Gradle** 工具視窗。
   
   專案載入完成後，你可以在 **Gradle** 工具視窗中的 **kotlin-wasm-wasi-example** 下找到 Gradle 任務。

   > 你的 Gradle JVM 至少需要 Java 11 才能成功載入任務。
   >
   {style="note"}

2. 從 **kotlin-wasm-wasi-example** | **Tasks** | **kotlin node** 中，選取並執行以下其中一個 Gradle 任務：

   * **wasmWasiNodeDevelopmentRun**：在 Node.js 中執行應用程式。
   * **wasmWasiWasmtimeDevelopmentRun**：在 Wasmtime 中執行應用程式。
   * **wasmWasiDenoDevelopmentRun**：在 Deno 中執行應用程式。
   * **wasmWasiWasmEdgeDevelopmentRun**：在 WasmEdge 中執行應用程式。

     > 在 Windows 平台上使用 Deno 時，請確保已安裝 `deno.exe`。更多資訊請參閱 [Deno 的安裝文件](https://docs.deno.com/runtime/manual/getting_started/installation)。
     >
     {style="tip"}

   ![Kotlin/Wasm 和 WASI 任務](wasm-wasi-gradle-task.png){width=600}
   
或者，在終端中從 `kotlin-wasm-wasi-template` 根目錄執行以下其中一個指令：

* 若要在 Node.js 中執行應用程式：

  ```bash
  ./gradlew wasmWasiNodeDevelopmentRun
  ```

* 若要在 Wasmtime 中執行應用程式：

  ```bash
  ./gradlew wasmWasiWasmtimeDevelopmentRun
  ```

* 若要在 Deno 中執行應用程式：

  ```bash
  ./gradlew wasmWasiDenoDevelopmentRun
  ```

* 若要在 WasmEdge 中執行應用程式：

  ```bash
  ./gradlew wasmWasiWasmEdgeDevelopmentRun
  ```

當應用程式成功建置完成時，終端會顯示一則訊息：

![Kotlin/Wasm 和 WASI 應用程式](wasm-wasi-app-terminal.png){width=600}

## 測試應用程式 {id="test-the-application"}

你也可以測試 Kotlin/Wasm 應用程式是否能在各種虛擬機上正常運作。

在 Gradle 工具視窗中，從 **kotlin-wasm-wasi-example** | **Tasks** | **verification** 執行以下其中一個 Gradle 任務：

* **wasmWasiNodeTest**：在 Node.js 中測試應用程式。
* **wasmWasiWasmtimeTest**：在 Wasmtime 中測試應用程式。
* **wasmWasiDenoTest**：在 Deno 中測試應用程式。
* **wasmWasiWasmEdgeTest**：在 WasmEdge 中測試應用程式。

![Kotlin/Wasm 和 WASI 測試任務](wasm-wasi-testing-task.png){width=600}

或者，在終端中從 `kotlin-wasm-wasi-template` 根目錄執行以下其中一個指令：
    
* 若要在 Node.js 中測試應用程式：

  ```bash
  ./gradlew wasmWasiNodeTest
  ```

* 若要在 Wasmtime 中測試應用程式：

  ```bash
  ./gradlew wasmWasiWasmtimeTest
  ```
   
* 若要在 Deno 中測試應用程式：
   
  ```bash
  ./gradlew wasmWasiDenoTest
  ```

* 若要在 WasmEdge 中測試應用程式：

  ```bash
  ./gradlew wasmWasiWasmEdgeTest
  ```

## 後續步驟 {id="what-s-next"}

加入 Kotlin Slack 中的 Kotlin/Wasm 社群：

<a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">加入 Kotlin/Wasm 社群</a>

嘗試更多 Kotlin/Wasm 範例：

* [Compose 圖片檢視器](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
* [Node.js 範例](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
* [Compose 範例](https://github.com/Kotlin/kotlin-wasm-compose-template)