[//]: # (title: Kotlin/Wasm)

<web-summary>了解 Kotlin/Wasm 如何將 Kotlin 帶入瀏覽器以及 WASI 執行階段。探索 Web UI 架構、瀏覽器 API 以及效能基準測試。</web-summary>

Kotlin/Wasm 能夠將你的 Kotlin 程式碼編譯為 [WebAssembly (Wasm)](https://webassembly.org/) 格式。
藉助 Kotlin/Wasm，你可以建置可在不同環境與裝置上執行的應用程式，只要這些環境支援 Wasm 並且符合 Kotlin 的需求。

Wasm 是一種針對堆疊式虛擬機設計的二進位指令格式。該格式具備平台無關性，因為它在專屬的虛擬機中執行。Wasm 為 Kotlin 與其他語言提供了編譯目標。

Kotlin/Wasm 針對不同環境支援兩種目標：

* `wasmJs` 於瀏覽器與 Node.js 中執行。可用於開發使用 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 建置的 Web 應用程式。
* `wasmWasi` 於瀏覽器之外的獨立 Wasm 虛擬機中執行，並透過 [WebAssembly System Interface (WASI)](https://wasi.dev/) 提供存取平台 API 的能力。

除了支援不同的環境之外，這兩種目標在 QA 涵蓋率和工具支援水準上也有所差異。目前 `wasmJs` 目標獲得比 `wasmWasi` 更廣泛的支援：

* QA 涵蓋率：`wasmJs` 擁有廣泛的 QA 涵蓋率，包含 Kotlin Gradle 外掛程式整合測試與 IntelliJ IDEA 測試。`wasmWasi` 的 QA 與 Kotlin Gradle 外掛程式測試涵蓋率較窄，且沒有專屬的 IntelliJ IDEA 測試。
* 建置工具支援：針對 `wasmWasi`，你必須主動選擇啟用（opt in）才能在 Kotlin Gradle 外掛程式中使用 WASI 專屬功能。
* IDE 支援：僅 `wasmJs` 支援在 IDE 中進行偵錯以及從編輯器邊欄執行程式碼。

> 若要在瀏覽器中執行使用 Kotlin/Wasm 建置的應用程式，你的使用者需要使用支援 WebAssembly 垃圾收集與舊版例外處理提案的[瀏覽器版本](wasm-faq.md#which-browsers-support-kotlin-wasm)。若要檢查瀏覽器支援狀態，請參閱 [WebAssembly 藍圖](https://webassembly.org/roadmap/)。
>
{style="tip"}

[//]: # (TODO KT-85415: For Kotlin/Wasm-compatible standalone runtimes, see Standalone runtimes).

## 適用於 Kotlin/Wasm 的 UI 架構 {id="ui-frameworks-for-kotlin-wasm"}

藉由 Kotlin/Wasm，你可以透過不同的 UI 架構（例如 Compose Multiplatform）建置應用程式，並在 Web 專案中重複使用行動端與桌面端的使用者介面 (UI)。

你可以根據 UI 需求、偏好的渲染方式，以及是否需要與其他平台共用 UI 來選擇適合的架構。

### Compose Multiplatform {id="compose-multiplatform"}

[Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 是一套以 Kotlin 與 [Jetpack Compose](https://developer.android.com/jetpack/compose) 為基礎的宣告式架構，讓你只需實作一次 UI，即可在所有目標平台之間共用。

針對 Web 平台，Compose Multiplatform 使用 Kotlin/Wasm 作為其編譯目標。使用 Kotlin/Wasm 與 Compose Multiplatform 建置的應用程式採用 `wasmJs` 目標，並在瀏覽器中執行。

此外，你可以在 Kotlin/Wasm 中開箱即用地使用最受歡迎的 Kotlin 程式庫。如同在其他 Kotlin 與 Multiplatform 專案中一樣，你可以在建置指令碼中加入相依性宣告。如需更多資訊，請參閱[為多平台程式庫新增相依性](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html)。

想要親自嘗試看看嗎？

<a href="wasm-get-started.md" as="button" mode="rock" icon="arrow-right" icon-position="right">開始使用 Kotlin/Wasm</a>

### Doodle {id="doodle"}

[Doodle](https://nacular.github.io/doodle/) 是一套用於在 Web 與桌面端共用應用程式的 UI 架構。它支援 Web 端的 Kotlin/Wasm 與 Kotlin/JS，以及桌面端的 JVM。

Doodle 採用向量渲染，讓你能夠掌控自訂 UI 元件、形狀、漸變以及視覺化呈現。

### Kilua {id="kilua"}

[Kilua](https://kilua.dev/) 是一套基於 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 執行階段的 Web 架構。它使用標準 HTML 元素來渲染 UI。

Kilua 提供宣告式組件、響應式狀態管理、路由，以及與 Bootstrap 和 Tailwind CSS 等 CSS 架構的整合。它也支援伺服器端渲染。

### Summon {id="summon"}

[Summon](https://github.com/codeyousef/summon) 是一套支援 Kotlin/Wasm、Kotlin/JS 與 JVM 的 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 前端架構。它為可重複使用的 UI 元件、響應式狀態管理以及型別安全樣式提供了宣告式 API。

Summon 支援伺服器端渲染，並能與 JVM 後端架構整合，包括 [Ktor](https://ktor.io/docs/welcome.html) 與 [Spring Boot](https://spring.io/projects/spring-boot)。

## Kotlin/Wasm 與 WASI {id="kotlin-wasm-and-wasi"}

Kotlin/Wasm 在後端應用程式中採用 [WebAssembly System Interface (WASI)](https://wasi.dev/)。
使用 Kotlin/Wasm 與 WASI 建置的應用程式採用 Wasm-WASI 目標，讓你可以呼叫 WASI API 並在瀏覽器環境之外執行應用程式。

Kotlin/Wasm 利用 WASI 抽象化平台專屬的細節，使相同的 Kotlin 程式碼能夠跨多種平台執行。這擴展了 Kotlin/Wasm 在 Web 應用程式之外的涵蓋範圍，而無需為每個執行階段進行自訂處理。

WASI 提供了一個安全、標準化的介面，用於在不同環境中執行編譯為 WebAssembly 的 Kotlin 應用程式。

> 若要查看 Kotlin/Wasm 與 WASI 的實際應用，請參閱[開始使用 Kotlin/Wasm 與 WASI 教學](wasm-wasi.md)。
>
{style="tip"}

### WebAssembly Component Model {id="webassembly-component-model"}
<primary-label ref="experimental-general"/>

WASI 0.2 建構於 [WebAssembly Component Model](https://github.com/WebAssembly/component-model) 之上，該模型定義了一種使用標準化介面與型別從 Wasm 模組建置組件的方法。此模型允許你在應用程式或程式庫中定義與語言無關的組件。
你也可以將 Wasm 模組與現有組件組合成新的組件。

若要探索 WebAssembly Component Model 與 Kotlin/Wasm 的可能性，請查看這個[使用 `wasi:http` 建置的簡易伺服器](https://github.com/Kotlin/sample-wasi-http-kotlin/)展示範例。

<img src="kotlin-wasm-wasi-http.gif" alt="搭配 WebAssembly Component Model 的 Kotlin/Wasm" width="600"/>

## Kotlin/Wasm 效能 {id="kotlin-wasm-performance"}

與 Kotlin/JS 相比，Kotlin/Wasm 能夠提升執行效能。具體成果取決於工作負載、架構以及所使用的瀏覽器或執行階段。

例如，Compose Multiplatform 效能基準測試顯示，Kotlin/Wasm 在測試的工作負載中表現超越了 Kotlin/JS，並接近 JVM 的效能：

![Kotlin/Wasm 效能](wasm-performance-compose.png){width=700}

我們會定期針對 Kotlin/Wasm 執行效能基準測試，這些結果來自於我們在近期版本 Google Chrome 中的測試。

若要查看更多架構的結果，請參閱 Summon 的[效能比較](https://github.com/codeyousef/summon#performance-comparison)。

## 瀏覽器 API 支援 {id="browser-api-support"}

Kotlin/Wasm 標準程式庫提供了針對瀏覽器 API（包括 DOM API）的宣告。
有了這些宣告，你可以直接使用 Kotlin API 來存取並使用各種瀏覽器功能。
例如，在你的 Kotlin/Wasm 應用程式中，你可以直接操作 DOM 元素或使用 Fetch API，而無需從頭定義這些宣告。若要深入了解，請參閱我們的 [Kotlin/Wasm 瀏覽器範例](https://github.com/Kotlin/kotlin-wasm-browser-template)。

瀏覽器 API 支援的宣告是透過 JavaScript [互通性功能](wasm-js-interop.md)所定義。
你也可以使用相同的功能來定義自己的宣告。此外，Kotlin/Wasm 與 JavaScript 的互通性允許你在 JavaScript 中使用 Kotlin 程式碼。如需更多資訊，請參閱[在 JavaScript 中使用 Kotlin 程式碼](wasm-js-interop.md#use-kotlin-code-in-javascript)。

## 提供回饋 {id="leave-feedback"}

### Kotlin/Wasm 回饋 {id="kotlin-wasm-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack：[取得 Slack 邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)，並在我們的 [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 頻道中直接向開發人員提供回饋。
* 在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56492) 中回報任何問題。

### Compose Multiplatform 回饋 {id="compose-multiplatform-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack：在 [#compose-web](https://slack-chats.kotlinlang.org/c/compose-web) 公開頻道中提供回饋。
* [在 GitHub 中回報任何問題](https://github.com/JetBrains/compose-multiplatform/issues)。

## 了解更多 {id="learn-more"}

* 在此 [YouTube 播放清單](https://kotl.in/wasm-pl)中進一步了解 Kotlin/Wasm。
* 在我們的 GitHub 存儲庫中探索 [Kotlin/Wasm 範例](https://github.com/Kotlin/kotlin-wasm-examples)。