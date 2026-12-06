[//]: # (title: Kotlin/Wasm 常見問題)

<web-summary>尋找有關 Kotlin/Wasm 的瀏覽器相容性、WebAssembly 特性、編譯器配置以及疑難排解等常見問題的解答。</web-summary>

## 我的程式庫應該支援哪些 Kotlin/Wasm 目標？ {id="which-kotlin-wasm-targets-should-my-library-support"}

在你的程式庫功能與相依性允許的情況下，建議同時支援 `wasmJs` 與 `wasmWasi`。
這樣可以讓你的程式庫同時在 JavaScript 環境以及相容於 WASI 的執行階段中運作。

若要一次新增一個 Kotlin/Wasm 目標，請依循以下順序：

1. 新增 `wasmJs`，這是較成熟的目標，且擁有更廣泛的工具鏈支援。 
2. 新增 `wasmWasi` 支援，讓獨立於平台的功能可以在 JavaScript 環境之外使用。

請在你支援的每個目標上測試你的程式庫，因為它們可用的 API 與執行階段環境可能會有所不同。

## 哪些瀏覽器支援 Kotlin/Wasm？ {id="which-browsers-support-kotlin-wasm"}

為了在 WebAssembly 上支援 Kotlin 的語言特性，Kotlin/Wasm 依賴於 [WebAssembly 特性](#which-webassembly-features-does-kotlin-wasm-use)，例如垃圾收集 (WasmGC) 與例外狀況處理。

應用程式在以下瀏覽器版本中無需額外配置即可正常運作：

| 瀏覽器           | 最低支援版本                |
|----------------|---------------------------|
| Chrome         | 119                       |
| Chromium-based | 119                       |
| Firefox        | 120                       |
| Safari         | 18.2                      |

> 為了獲得最佳效能與開發體驗，請使用最新的可用瀏覽器版本。
> 
{style="tip"}

## Kotlin/Wasm 使用了哪些 WebAssembly 特性？ {id="which-webassembly-features-does-kotlin-wasm-use"}

Kotlin/Wasm 依賴多種 [WebAssembly 特性](https://webassembly.org/features/)，包括：

* [垃圾收集 (WasmGC)](https://github.com/WebAssembly/gc)，用於在 WebAssembly 中支援受控物件。
* 例外狀況處理，工具鏈同時支援[舊版 (legacy)](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/legacy/Exceptions.md) 與[新版](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)規格。

> 請使用最新的 Kotlin 版本以及相容的瀏覽器或執行階段，以享受當前的支援成果。
>
{style="tip"}

## 我該如何選擇例外狀況處理版本？ {id="how-do-i-choose-the-exception-handling-version"}

預設的例外狀況處理版本取決於你的目標：

| 目標       | 預設版本                     |
|------------|---------------------------|
| `wasmJs`   | 舊版 (legacy) 例外狀況處理    |
| `wasmWasi` | 新版例外狀況處理             |

若要為 `wasmJs` 啟用新版例外狀況處理，請在你的 `build.gradle.kts` 檔案中加入以下內容：

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal")
        }
    }
}
```

對於 `wasmWasi`，預設已啟用新版本。如果你的執行階段需要舊版提議，請進行如下配置：

```kotlin
kotlin {
    wasmWasi {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal=false")
        }
    }
}
```

## 我該如何使用 JavaScript 預設匯入 (default import)？ {id="how-can-i-use-a-default-javascript-import"}

Kotlin/Wasm 使用具名匯出 (named exports)。若要使用預設匯入，請建立一個將其重新匯出為單一物件的 JavaScript 包裝函式模組：

1. 建立具有以下內容的 `.mjs` 檔案：

   ```javascript
   import * as moduleExports from "./wasm-test.mjs";

   export { moduleExports as default };
   ```
2. 將 `wasm-test.mjs` 替換為你產生的模組檔名。 

將包裝函式放在原始碼集的 resources 目錄中。這樣組建時會將其複製到產生的 `.mjs` 檔案旁邊。
若將包裝函式放在其他位置，請調整匯入路徑，或將包裝函式手動複製到產生的模組旁。

## Kotlin/Wasm 是否支援增量編譯？ {id="does-kotlin-wasm-support-incremental-compilation"}

是的。Kotlin/Wasm 目標預設啟用增量編譯。它透過僅重新編譯受變更影響的檔案來減少編譯時間。

若要停用增量編譯，請在專案的 `gradle.properties` 或 `local.properties` 檔案中加入以下內容：

```properties
kotlin.incremental.wasm=false
```

## 我可以在執行階段存取完全限定類名嗎？ {id="can-i-access-fully-qualified-class-names-at-runtime"}

可以。從 Kotlin 2.3.0 開始，Kotlin/Wasm 目標預設啟用 `KClass.qualifiedName`。

完全限定名稱包含套件名稱。這讓執行階段錯誤能提供更多資訊，並有助於重用依賴此資訊的程式碼。

對於較早的 Kotlin 版本，請在你的 `build.gradle.kts` 檔案中明確啟用支援：

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-kclass-fqn")
        }
    }
}
```

在較早的 Kotlin 版本中啟用此選項會增加應用程式的大小。

## Kotlin/Wasm 如何處理超出範圍的陣列存取？ {id="how-does-kotlin-wasm-handle-out-of-bounds-array-access"}

Kotlin/Wasm 預設啟用陣列邊界檢查。如果你嘗試存取索引超出其邊界的陣列，編譯器會拋出 `IndexOutOfBoundsException`。

然而，明確的邊界檢查可能會帶來額外的效能開銷。若要停用它們，請在你的 `build.gradle.kts` 檔案中新增 `-Xwasm-enable-array-range-checks=false` 選項。

這樣一來，越界存取將會觸發 WebAssembly trap。trap 會停止當前的執行堆疊。在 JavaScript 環境中，這些 trap 會以 `WebAssembly.RuntimeError` 的形式出現，並且可以在 JavaScript 端被捕捉。

## 我該如何直接在 Wasm 模組之間匯入和匯出函式？ {id="how-can-i-import-and-export-functions-directly-between-wasm-modules"}

使用實驗性的 WebAssembly 互通性註解：

* [`@WasmImport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-import/) 用於從主機環境或其他 Wasm 模組匯入函式。
* [`@WasmExport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-export/) 用於將 Kotlin 函式匯出至主機環境或其他 Wasm 模組。

這些註解直接運作於 Wasm 模組邊界，無需 JavaScript 型別配接器。

它們的設計與行為可能會在未來的 Kotlin 版本中變更。你必須明確[選擇加入 (opt in)](opt-in-requirements.md) 才能使用它們。

## 為什麼我的應用程式在偵錯期間會不斷重複重新載入？ {id="why-does-my-application-reload-repeatedly-during-debugging"}

當你執行開發用 Gradle 任務 (`*DevRun`) 時，Kotlin 會自動將原始程式檔提供給瀏覽器以進行偵錯。
監聽這些檔案可能會導致瀏覽器在編譯和打包完成之前就重新載入。

為了避免這種情況，請配置 webpack 以忽略 Kotlin 原始程式檔，並停止監聽所提供的靜態檔案。在專案根目錄下的 `webpack.config.d` 目錄中建立一個 `.js` 檔案：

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

如需有關偵錯的更多資訊，請參閱[偵錯 Kotlin/Wasm 程式碼](wasm-debugging.md)。

## 我可以在哪裡找到 Kotlin/Wasm 的配置範例？ {id="where-can-i-find-kotlin-wasm-configuration-examples"}

請瀏覽 [Kotlin/Wasm 範例](https://github.com/Kotlin/kotlin-wasm-examples)以取得範例專案、相依性配置以及整合方式。