[//]: # (title: 概觀)

Kotlin 透過 Kotlin Multiplatform 為 Web 開發提供了兩種方式：

* [基於 JavaScript（使用 Kotlin/JS 編譯器）](#kotlin-js)
* [基於 WebAssembly（使用 Kotlin/Wasm 編譯器）](#kotlin-wasm)

這兩種方式都能讓你在 Web 應用程式中共享程式碼，但它們支援不同的使用案例。
它們在技術層面（例如目標瀏覽器支援度）也有所不同。

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md) 透過將你的程式碼、標準函式庫以及所有受支援的相依性轉譯為 JS，
讓 Kotlin 應用程式得以在 JavaScript (JS) 環境中執行。

使用 Kotlin/JS 開發時，你可以在瀏覽器或 Node.js 環境中執行應用程式。

> 有關設定 Kotlin/JS 目標的資訊，請參閱[設定 Gradle 專案](gradle-configure-project.md#targeting-javascript)指南。
>
{style="tip"}

### Kotlin/JS 使用案例 {id="kotlin-js-use-cases"}

當你的目標是以下情境時，Kotlin/JS 非常合適：

* [與 JavaScript/TypeScript 程式碼庫共享商業邏輯](#share-business-logic-with-a-javascript-typescript-codebase)。
* [使用 Kotlin 建置非共享的 Web 應用程式](#build-web-apps-with-kotlin-without-sharing-the-code)。

#### 與 JavaScript/TypeScript 程式碼庫共享商業邏輯 {id="share-business-logic-with-a-javascript-typescript-codebase"}

如果你需要與原生 JavaScript/TypeScript 應用程式共享 Kotlin 程式碼（例如領域或資料邏輯），
Kotlin/JS 目標提供了：

* 與 JavaScript/TypeScript 的直接互通性。
* 互通性中的最小開銷（例如避免不必要的資料複製）。
  這使得共享程式碼能夠順暢地整合到以 JS 為基礎的工作流程中。

#### 使用 Kotlin 建置 Web 應用程式而不共享程式碼 {id="build-web-apps-with-kotlin-without-sharing-the-code"}

對於完全使用 Kotlin 實作 Web 應用程式，
且不與其他平台（iOS、Android 或桌面端）共享程式碼的專案，
基於 HTML 的解決方案提供了更好的控制力。

基於 HTML 的解決方案可改善 SEO 和無障礙功能。
它們還能提供更好的瀏覽器整合性，包含頁面搜尋和頁面翻譯等功能。

對於基於 HTML 的解決方案，Kotlin/JS 支援多種方式：

* 使用基於 Compose HTML 的架構（例如 [Kobweb](https://kobweb.varabyte.com/) 或 [Kilua](https://kilua.dev/)），以 Compose 風格的架構建置 UI。
* 使用帶有 Kotlin 包裝函式的 React 解決方案，以[在 Kotlin 中實作 React 組件](js-react.md)。

## Kotlin/Wasm {id="kotlin-wasm"}
<primary-label ref="beta"/> 

[](wasm-overview.md) 會將 Kotlin 程式碼編譯為 WebAssembly (Wasm)，使應用程式能夠在支援 Wasm 且滿足 Kotlin 需求的各種環境與裝置上執行。

在瀏覽器中，
Kotlin/Wasm 讓你能使用 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 建置 Web 應用程式。
在瀏覽器之外，它可以在獨立的 Wasm 虛擬機中執行，
並使用 [WebAssembly 系統介面 (WASI)](https://wasi.dev/) 來存取平台 API。

使用 Kotlin/Wasm 開發時，你可以將目標設定為：

* **`wasmJs`**：用於在瀏覽器或 Node.js 中執行。
* **`wasmWasi`**：用於在支援 WASI 的 Wasm 環境中執行，例如 Wasmtime、WasmEdge 等。

> 有關設定 Kotlin/Wasm 目標的資訊，請參閱[設定 Gradle 專案](gradle-configure-project.md#targeting-webassembly)指南。
>
{style="tip"}

### Kotlin/Wasm 使用案例 {id="kotlin-wasm-use-cases"}

如果你想跨多個平台共享邏輯與 UI，請使用 Kotlin/Wasm。

#### 使用 Compose Multiplatform 建置跨平台應用程式 {id="build-cross-platform-apps-with-compose-multiplatform"}

如果你希望跨多個平台（包括 Web）共享邏輯與 UI，
Kotlin/Wasm 搭配 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 提供了共享的 UI 層：

* 確保所有平台擁有一致的 UI 實作。
* 使用 Wasm 改善轉譯效果並實現更流暢的 UI 更新（例如自適應動畫）。
* 支援最新版本的 [WebAssembly 垃圾收集 (WasmGC)](https://developer.chrome.com/blog/wasmgc) 提案，
  這讓 Kotlin/Wasm 能夠在所有主流現代瀏覽器上執行。

## 選擇你的 Web 開發方式 {id="choose-your-web-approach"}

下表根據你的使用案例總結了建議的目標：

| 使用案例 | 建議目標 | 說明 |
|---|---|---|
| 共享商業邏輯，但使用 Web 原生 UI | Kotlin/JS | 提供與 JS 直接的互通性以及最小的開銷。 |
| 同時共享 UI 與商業邏輯 | Kotlin/Wasm | 透過 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 提供更佳的轉譯效能。 |
| 非共享 UI | Kotlin/JS | 允許使用既有的 JS 生態系統和工具，透過基於 HTML 的架構（如 [Kobweb](https://kobweb.varabyte.com/)、[Kilua](https://kilua.dev/) 或 [React](js-react.md)）建置 UI。 |

> 如果你需要選取合適目標的指導，
> 歡迎加入我們的 [Slack 社群](https://slack-chats.kotlinlang.org/c/multiplatform)。
> 你可以針對特定使用案例詢問平台差異、效能考量以及建議的最佳實務。
>
{style="note"}

## Web 目標的相容模式 {id="compatibility-mode-for-web-targets"}

你可以為 Web 應用程式啟用相容模式，以確保其開箱即用於所有瀏覽器。
在這種模式下，你可以針對現代瀏覽器使用 Wasm 建置 UI，
而舊版瀏覽器則備援回退至 JS。

相容模式是透過針對 `js` 和 `wasmJs` 兩個目標進行交叉編譯來實現的。
[深入了解 Web 相容模式及其啟用方式](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets)。