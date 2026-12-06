[//]: # (title: 開始使用 Kotlin/Wasm 與 WASI)

<web-summary>建置、執行並測試使用 WebAssembly 系統介面 (WASI) 的 Kotlin/Wasm 應用程式，並提供 Node.js、Wasmtime、Deno 和 WasmEdge 的範例。</web-summary>

本教學示範如何在各種 WebAssembly 虛擬機中使用 [WebAssembly 系統介面 (WASI)](https://wasi.dev/) 執行一個簡單的 [Kotlin/Wasm](wasm-overview.md) 應用程式。

你可以找到在 [Node.js](https://nodejs.org/en)、[Wasmtime](https://docs.wasmtime.dev)、[Deno](https://deno.com/) 以及 [WasmEdge](https://wasmedge.org/) 虛擬機上執行的應用程式範例。產出是一個使用標準 WASI API 的簡單應用程式。

目前 Kotlin/Wasm 支援 WASI 0.1（亦稱為 Preview 1）。未來版本計畫支援 WASI 0.2。
[關注此 YouTrack 問題以取得 WASI 0.2 支援的最新進展](https://youtrack.jetbrains.com/issue/KT-64568)。

[`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi) 目標[預設使用新的例外處理提案 (exception handling proposal)](wasm-faq.md#how-do-i-choose-the-exception-handling-version)，確保與現代 WebAssembly 執行階段有更好的相容性。

## 開始之前 {id="before-you-start"}

1. 下載並安裝最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/)。

2. 在 IntelliJ IDEA 中選取 **File | New | Project from Version Control**，複製 (clone) [Kotlin/Wasm WASI 樣板存儲庫](https://github.com/Kotlin/kotlin-wasm-wasi-template)。

   你也可以透過命令列複製：
   
   ```bash
   git clone git@github.com:Kotlin/kotlin-wasm-wasi-template.git
   ```

## 執行應用程式 {id="run-the-application"}

1. 選取 **View** | **Tool Windows** | **Gradle** 開啟 **Gradle** 工具視窗。
   
   在 **Gradle** 工具視窗中，專案載入完成後即可在 **kotlin-wasm-wasi-example** 下找到 Gradle 任務。

   > 你的 Gradle JVM 至少需要 Java 17 才能成功載入任務。
   >
   {style="note"}

2. 從 **kotlin-wasm-wasi-example** | **Tasks** | **kotlin node** 中，選取並執行下列其中一個 Gradle 任務：

   * **wasmWasiNodeDevelopmentRun**：在 Node.js 中執行應用程式。
   * **wasmWasiWasmtimeDevelopmentRun**：在 Wasmtime 中執行應用程式。
   * **wasmWasiDenoDevelopmentRun**：在 Deno 中執行應用程式。
   * **wasmWasiWasmEdgeDevelopmentRun**：在 WasmEdge 中執行應用程式。

     > 在 Windows 平台上使用 Deno 時，請確保已安裝 `deno.exe`。如需更多資訊，
     > 請參閱 [Deno 的安裝文件](https://docs.deno.com/runtime/manual/getting_started/installation)。
     >
     {style="tip"}

   ![Kotlin/Wasm 和 WASI 任務](wasm-wasi-gradle-task.png){width=600}
   
或者，也可以在終端中從 `kotlin-wasm-wasi-template` 根目錄執行下列其中一個指令：

* 在 Node.js 中執行應用程式：

  ```bash
  ./gradlew wasmWasiNodeDevelopmentRun
  ```

* 在 Wasmtime 中執行應用程式：

  ```bash
  ./gradlew wasmWasiWasmtimeDevelopmentRun
  ```

* 在 Deno 中執行應用程式：

  ```bash
  ./gradlew wasmWasiDenoDevelopmentRun
  ```

* 在 WasmEdge 中執行應用程式：

  ```bash
  ./gradlew wasmWasiWasmEdgeDevelopmentRun
  ```

應用程式建置成功後，終端會顯示一則訊息：

![Kotlin/Wasm 和 WASI 應用程式](wasm-wasi-app-terminal.png){width=600}

## 測試應用程式 {id="test-the-application"}

你也可以測試 Kotlin/Wasm 應用程式在各種虛擬機上是否都能正常運作。

在 Gradle 工具視窗中，從 **kotlin-wasm-wasi-example** | **Tasks** | **verification** 執行下列其中一個 Gradle 任務：

* **wasmWasiNodeTest**：在 Node.js 中測試應用程式。
* **wasmWasiWasmtimeTest**：在 Wasmtime 中測試應用程式。
* **wasmWasiDenoTest**：在 Deno 中測試應用程式。
* **wasmWasiWasmEdgeTest**：在 WasmEdge 中測試應用程式。

![Kotlin/Wasm 和 WASI 測試任務](wasm-wasi-testing-task.png){width=600}

或者，也可以在終端中從 `kotlin-wasm-wasi-template` 根目錄執行下列其中一個指令：
    
* 在 Node.js 中測試應用程式：

  ```bash
  ./gradlew wasmWasiNodeTest
  ```

* 在 Wasmtime 中測試應用程式：

  ```bash
  ./gradlew wasmWasiWasmtimeTest
  ```
   
* 在 Deno 中測試應用程式：
   
  ```bash
  ./gradlew wasmWasiDenoTest
  ```

* 在 WasmEdge 中測試應用程式：

  ```bash
  ./gradlew wasmWasiWasmEdgeTest
  ```

## 後續步驟 {id="what-s-next"}

在 Kotlin Slack 中加入 Kotlin/Wasm 社群：

<a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">加入 Kotlin/Wasm 社群</a>

嘗試更多 Kotlin/Wasm 範例：

* [Compose 圖片檢視器](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
* [Node.js 範例](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
* [Compose 範例](https://github.com/Kotlin/kotlin-wasm-compose-template)