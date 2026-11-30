[//]: # (title: 支援的版本與設定)

<primary-label ref="beta"/> 

此頁面提供有關 [WebAssembly 提案](https://webassembly.org/roadmap/)、支援的瀏覽器，以及在 Kotlin/Wasm 中進行高效開發的設定建議詳細資訊。

## 瀏覽器版本 {id="browser-versions"}

Kotlin/Wasm 仰賴最新的 WebAssembly 提案，例如[垃圾收集 (WasmGC)](#garbage-collection-proposal) 與[例外處理](#exception-handling-proposal)，藉此在 WebAssembly 中引入改進與新功能。

為確保這些功能正常運作，請提供支援最新提案的環境。
請檢查您的瀏覽器版本是否預設支援新的 WasmGC，或者您是否需要對環境進行變更。

### Chrome {id="chrome"}

* **版本 119 或更高版本：**

  預設即可運作。

* **較舊版本：**

  > 若要在較舊的瀏覽器中執行應用程式，您需要 1.9.20 之前的 Kotlin 版本。
  >
  {style="note"}

  1. 在您的瀏覽器中，前往 `chrome://flags/#enable-webassembly-garbage-collection`。
  2. 啟用 **WebAssembly Garbage Collection**。
  3. 重新啟動瀏覽器。

### Chromium 核心瀏覽器 {id="chromium-based"}

包含 Edge、Brave、Opera 或 Samsung Internet 等以 Chromium 為核心的瀏覽器。

* **版本 119 或更高版本：**

  預設即可運作。

* **較舊版本：**

   > 若要在較舊的瀏覽器中執行應用程式，您需要 1.9.20 之前的 Kotlin 版本。
   >
   {style="note"}

  使用 `--js-flags=--experimental-wasm-gc` 命令列引數來執行應用程式。

### Firefox {id="firefox"}

* **版本 120 或更高版本：**

  預設即可運作。

* **版本 119：**

  1. 在您的瀏覽器中，前往 `about:config`。
  2. 啟用 `javascript.options.wasm_gc` 選項。
  3. 重新整理頁面。

### Safari/WebKit {id="safari-webkit"}

* **版本 18.2 或更高版本：**

  預設即可運作。

* **較舊版本：**

   不支援。

> Safari 18.2 適用於 iOS 18.2、iPadOS 18.2、visionOS 2.2、macOS 15.2、macOS Sonoma 與 macOS Ventura。
> 在 iOS 和 iPadOS 上，Safari 18.2 與作業系統搭售。若要取得該版本，請將您的裝置更新至 18.2 或更高版本。
>
> 如需詳細資訊，請參閱 [Safari 版本說明](https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes#Overview)。
>
{style="note"}

## Wasm 提案支援 {id="wasm-proposals-support"}

Kotlin/Wasm 的改進奠基於 [WebAssembly 提案](https://webassembly.org/roadmap/)。在此處您可以找到關於 WebAssembly 垃圾收集與（舊版）例外處理提案支援的詳細資訊。

### 垃圾收集提案 {id="garbage-collection-proposal"}

自 Kotlin 1.9.20 起，Kotlin 工具鏈開始採用最新版本的 [Wasm 垃圾收集](https://github.com/WebAssembly/gc) (WasmGC) 提案。

因此，我們強烈建議您將 Wasm 專案更新至最新版本的 Kotlin。我們也建議您在 Wasm 環境中使用最新版本的瀏覽器。

### 例外處理提案 {id="exception-handling-proposal"}

Kotlin 工具鏈同時支援例外處理提案的[舊版 (legacy)](https://github.com/WebAssembly/exception-handling/blob/master/proposals/exception-handling/legacy/Exceptions.md) 與[新版](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)。這使得 Kotlin 產生的 Wasm 二進位檔能夠在更廣泛的環境中執行。

[`wasmJs` 目標](wasm-overview.md#kotlin-wasm-and-compose-multiplatform)預設使用舊版例外處理提案。
若要為 `wasmJs` 目標啟用新版例外處理提案，請使用 `-Xwasm-use-new-exception-proposal` 編譯器選項。

相較之下，[`wasmWasi` 目標](wasm-overview.md#kotlin-wasm-and-wasi)預設使用新版提案，確保與現代 WebAssembly 執行階段有更好的相容性。
若要切換回舊版提案，請使用 `-Xwasm-use-new-exception-proposal=false` 編譯器選項。

對於 `wasmWasi` 目標而言，採用新版例外處理提案是安全的。
以該環境為目標的應用程式通常執行在差異較小的執行階段環境中（通常在單一特定虛擬機上執行），該環境通常由使用者控制，進而降低了相容性問題的風險。

> 透過我們的 [Kotlin/Wasm 範例](https://github.com/Kotlin/kotlin-wasm-examples#readme)深入了解專案設定、相依性使用及其他任務。
>
{style="tip"}

## 使用預設匯入 {id="use-default-import"}

[將 Kotlin/Wasm 程式碼匯入至 JavaScript](wasm-js-interop.md) 已改為使用具名匯出 (named exports)，不再使用預設匯出 (default exports)。

如果您仍想使用預設匯入 (default import)，請產生一個新的 JavaScript 包裝模組。建立一個包含以下程式碼片段的 `.mjs` 檔案：

```Javascript
// Specifies the path to the main .mjs file
import * as moduleExports from "./wasm-test.mjs";

export { moduleExports as default };
```

您可以將新的 `.mjs` 檔案放置在 resources 資料夾中，它會在建置過程中自動放置在主要 `.mjs` 檔案的旁邊。

您也可以將 `.mjs` 檔案放置在自訂位置。在這種情況下，您需要手動將其移動到主要 `.mjs` 檔案旁邊，或者調整 import 陳述式中的路徑以符合其位置。

## Kotlin/Wasm 累加編譯 {id="kotlin-wasm-incremental-compilation"}

Kotlin/Wasm 目標支援累加編譯，讓編譯器僅重新編譯受近期變更影響的檔案。這有助於縮短編譯時間。

Wasm 目標的累加編譯預設為啟用。
若要停用，請在專案的 `local.properties` 或 `gradle.properties` 檔案中加入以下這一行：

```text
kotlin.incremental.wasm=false
```

## 完全限定類名中的診斷 {id="diagnostics-in-fully-qualified-class-names"}

在 Kotlin/Wasm 上，編譯器預設不會在產生的二進位檔中儲存類別的完全限定名稱 (FQN)，以避免增加應用程式的大小。

因此，除非您明確啟用完全限定名稱功能，否則在 Kotlin/Wasm 專案中呼叫 `KClass::qualifiedName` 屬性時編譯器會回報錯誤。

此診斷功能預設為啟用，並且會自動回報錯誤。若要停用該診斷並允許在 Kotlin/Wasm 中使用 `qualifiedName`，請透過在 `build.gradle.kts` 檔案中新增以下選項，指示編譯器為所有類別儲存完全限定名稱：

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

請記住，啟用此選項會增加應用程式的大小。

### 完全限定名稱 {id="fully-qualified-names"}

在 Kotlin/Wasm 目標上，無需任何額外設定即可在執行時使用完全限定名稱 (FQN)。
這表示 `KClass.qualifiedName` 屬性預設為啟用。

使用 FQN 可以提升程式碼從 JVM 移植到 Wasm 目標的可攜性，並透過顯示完全限定名稱使執行階段錯誤更具資訊性。

## 陣列越界存取與 Trap {id="array-out-of-bounds-access-and-traps"}

在 Kotlin/Wasm 中，使用超出範圍的索引存取陣列會觸發 WebAssembly trap，而非一般的 Kotlin 例外。
Trap 會立即停止目前的執行堆疊。

在 JavaScript 環境中執行時，這些 trap 會以 `WebAssembly.RuntimeError` 的形式出現，並且可以在 JavaScript 端被捕捉。

在連結可執行檔時，您可以在命令列中使用以下編譯器選項，以避免在 Kotlin/Wasm 環境中發生此類 trap：

```
-Xwasm-enable-array-range-checks
```

或者將其新增至 Gradle 建置檔案的 `compilerOptions {}` 區塊中：

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwasm-enable-array-range-checks")
    }
}
```

啟用該編譯器選項後，將會擲出 `IndexOutOfBoundsException` 而非 trap。

如需更多詳細資訊並分享您的回饋，請參閱此 [YouTrack 議題](https://youtrack.jetbrains.com/issue/KT-73452/K-Wasm-turning-on-range-checks-by-default)。

## 實驗性註解 {id="experimental-annotations"}

Kotlin/Wasm 提供了數個用於常規 WebAssembly 互通性的實驗性註解。

[`@WasmImport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-import/) 與 [`@WasmExport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-export/) 分別可讓您呼叫在 Kotlin/Wasm 模組外部定義的函式，並向主機或其他 Wasm 模組公開 Kotlin 函式。

由於這些機制仍在演進中，所有註解皆標記為實驗性。
您必須明確[選擇加入以使用它們 (opt in)](opt-in-requirements.md)，且它們的設計或行為可能會在未來的 Kotlin 版本中發生變更。

## 偵錯期間的重新載入 {id="reloads-during-debugging"}

在[現代瀏覽器](#browser-versions)中[偵錯](wasm-debugging.md)您的應用程式是開箱即用的。
當您執行開發用 Gradle 任務 (`*DevRun`) 時，Kotlin 會自動將原始碼檔案提供給瀏覽器。

然而，預設提供原始檔可能會導致[在 Kotlin 編譯和打包完成之前，應用程式在瀏覽器中反覆重新載入](https://youtrack.jetbrains.com/issue/KT-80582/Multiple-reloads-when-using-webpack-dev-server-after-2.2.20-Beta2#focus=Comments-27-12596427.0-0)。
作為因應措施，請調整您的 webpack 設定以忽略 Kotlin 原始檔，並停用對託管靜態檔案的監視。在專案根目錄的 `webpack.config.d` 目錄中新增一個包含以下內容的 `.js` 檔案：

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