[//]: # (title: 概覽)

<web-summary>了解 Kotlin/Wasm 如何將 Kotlin 帶入瀏覽器以及 WASI 執行階段。探索 Web UI 架構、瀏覽器 API 和效能基準測試。</web-summary>

Kotlin 透過 Kotlin Multiplatform 為 Web 開發提供了兩種方式：

* [基於 JavaScript（使用 Kotlin/JS 編譯器）](#kotlin-js)
* [基於 WebAssembly（使用 Kotlin/Wasm 編譯器）](#kotlin-wasm)

這兩種方式都可讓你在 Web 應用程式中共享程式碼，但它們支援的使用案例有所不同。
它們在目標瀏覽器支援等技術層面上也存在差異。

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md) 透過將你的程式碼、標準程式庫以及所有支援的相依性轉譯為 JS，讓 Kotlin 應用程式能夠在 JavaScript (JS) 環境中執行。

使用 Kotlin/JS 進行開發時，你可以在瀏覽器或 Node.js 環境中執行你的應用程式。

> 如需有關設定 Kotlin/JS 目標的資訊，請參閱[設定 Gradle 專案](gradle-configure-project.md#targeting-javascript)指南。
>
{style="tip"}

### Kotlin/JS 使用案例 {id="kotlin-js-use-cases"}

當你的目標是以下情況時，Kotlin/JS 非常適合：

* [與 JavaScript/TypeScript 程式碼庫共享商業邏輯](#share-business-logic-with-a-javascript-typescript-codebase)。
* [使用 Kotlin 建構不共享的 Web 應用程式](#build-web-apps-with-kotlin-without-sharing-the-code)。

#### 與 JavaScript/TypeScript 程式碼庫共享商業邏輯 {id="share-business-logic-with-a-javascript-typescript-codebase"}

如果你需要與原生 JavaScript/TypeScript 應用程式共享 Kotlin 程式碼（例如領域或資料邏輯），Kotlin/JS 目標可提供：

* 與 JavaScript/TypeScript 的直接互通性。
* 互通時極低的開銷（例如避免不必要的資料複製）。
  這使共享的程式碼能夠順暢整合到基於 JS 的工作流程中。

#### 使用 Kotlin 建構不共享程式碼的 Web 應用程式 {id="build-web-apps-with-kotlin-without-sharing-the-code"}

對於 Web 應用程式完全以 Kotlin 實作，且不與其他平台（iOS、Android 或桌面）共享的專案，基於 HTML 的解決方案能提供更好的控制力。

基於 HTML 的解決方案可提升 SEO 和無障礙功能。
它們還能提供更好的瀏覽器整合，包括頁面內搜尋和網頁翻譯等功能。

針對基於 HTML 的解決方案，Kotlin/JS 支援多種做法：

* 使用基於 Compose HTML 的架構（例如 [Kobweb](https://kobweb.varabyte.com/) 或 [Kilua](https://kilua.dev/)）來以 Compose 風格的架構建構 UI。
* 透過帶有 Kotlin 包裝函式的 React 解決方案，以 [Kotlin 實作 React 組建](js-react.md)。

## Kotlin/Wasm {id="kotlin-wasm"}

[](wasm-overview.md) 會將 Kotlin 程式碼編譯為 WebAssembly (Wasm)。你可以使用它來建構 Web UI，並在瀏覽器之外相容的 Wasm 執行階段中執行應用程式。

Kotlin/Wasm 支援兩個目標：

* **`wasmJs`**：用於在瀏覽器或 Node.js 中執行。
* **`wasmWasi`**：用於在支援 [WebAssembly 系統介面 (WASI)](https://wasi.dev/) 的 Wasm 環境中執行，例如 Wasmtime、WasmEdge 等。它使用 WASI 來存取系統資源，例如檔案以及標準輸入與輸出。
  
  若要了解更多，請參閱 [](wasm-wasi.md)。

`wasmJs` 目標比 `wasmWasi` 擁有更廣泛的測試與工具支援。詳情請參閱 [Kotlin/Wasm](wasm-overview.md)。

> 了解如何在[設定 Gradle 專案](gradle-configure-project.md#targeting-webassembly)指南中設定 Kotlin/Wasm 目標。
>
{style="tip"}

### Kotlin/Wasm 使用案例 {id="kotlin-wasm-use-cases"}

Kotlin/Wasm 可以幫助你建構 Web UI、跨平台共享 UI 與應用程式邏輯，或在瀏覽器之外執行 Kotlin 程式碼。以下使用案例可協助你選擇適合專案的做法。

#### 使用 Compose Multiplatform 建構跨平台應用程式 {id="build-cross-platform-apps-with-compose-multiplatform"}

如果你想在包含 Web 的多個平台之間同時共享邏輯和 UI，Kotlin/Wasm 搭配 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 能提供共享的 UI 層：

* 確保所有平台擁有一致的 UI 實作。
* 利用 Wasm 提升算繪效能並實現更流暢的 UI 更新，例如即時回應的動畫。
* 支援最新版本的 [WebAssembly 垃圾收集 (WasmGC)](https://developer.chrome.com/blog/wasmgc) 提案，使 Kotlin/Wasm 能夠在所有主流現代瀏覽器上執行。

#### 建構 Web UI {id="build-web-uis"}

如果你想使用 Kotlin/Wasm 建構 Web UI，可以從數個 UI 架構中進行選擇：

* [Doodle](https://nacular.github.io/doodle/) 讓你在 Web 與桌面應用程式之間共享 UI。基於向量的算繪讓你能自主掌控自訂組建、形狀與視覺化效果。
* [Kilua](https://kilua.dev/) 使用 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 執行階段，透過標準 HTML 元素建構反應式 Web UI。它提供開箱即用的組建和伺服器端轉譯。
* [Summon](https://github.com/codeyousef/summon) 提供了基於組建的 API，用於在 Kotlin/Wasm、Kotlin/JS 和 JVM 之間建構 UI。它支援 HTML 串流的伺服器端轉譯，並透過修飾符進行 CSS 樣式設定。

## 選擇你的 Web 開發方式 {id="choose-your-web-approach"}

下表根據你的使用案例總結了建議的目標：

| 使用案例 | 建議目標 | 說明 |
|---|---|---|
| 共享商業邏輯，但使用 Web 原生 UI | Kotlin/JS | 提供與 JS 直接的互通性，且開銷極小。 |
| 同時共享 UI 與商業邏輯 | Kotlin/Wasm | 搭配 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 提供更佳的算繪效能。 |
| 不共享的 UI | Kotlin/JS | 允許使用如 [Kobweb](https://kobweb.varabyte.com/)、[Kilua](https://kilua.dev/) 或 [React](js-react.md) 等基於 HTML 的架構來建構 UI，並利用既有的 JS 生態系統和工具。 |

> 如果你需要選擇合適目標的指引，請加入我們的 [Slack 社群](https://slack-chats.kotlinlang.org/c/multiplatform)。
> 你可以在其中詢問平台差異、效能考量以及特定使用案例的建議實務。
>
{style="note"}

## Web 目標的相容模式 {id="compatibility-mode-for-web-targets"}

你可以為 Web 應用程式啟用相容模式，以確保它在所有瀏覽器上都能開箱即用。
在此模式下，你可以為現代瀏覽器使用 Wasm 建構 UI，而較舊的瀏覽器則回退至 JS。

相容模式是透過同時對 `js` 和 `wasmJs` 目標進行交叉編譯來實現的。
[請參閱更多關於 Web 相容模式以及如何啟用它的資訊](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets)。