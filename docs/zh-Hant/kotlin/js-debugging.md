[//]: # (title: 偵錯 Kotlin/JS 程式碼)

JavaScript 原始碼對應檔提供了打包工具或壓縮工具產生的最小化程式碼與開發人員實際處理的原始程式碼之間的對應關係。透過這種方式，原始碼對應檔支援在程式碼執行過程中對其進行偵錯。

Kotlin Multiplatform Gradle 外掛程式會自動為專案組建產生原始碼對應檔，無需任何額外配置即可直接使用。

## 在瀏覽器中進行偵錯 {id="debug-in-browser"}

大多數現代瀏覽器都提供了可檢查頁面內容並對其上執行的程式碼進行偵錯的工具。詳情請參閱瀏覽器的說明文件。

若要在瀏覽器中對 Kotlin/JS 進行偵錯：

1. 透過呼叫可用的 _run_ Gradle 任務之一來執行專案，例如 `jsBrowserDevelopmentRun`。
   進一步了解[執行 Kotlin/JS](running-kotlin-js.md#run-the-browser-target)。
2. 在瀏覽器中導覽至該頁面並啟動其開發者工具（例如，透過按一下右鍵並選取 **Inspect** 操作）。了解如何在常見瀏覽器中[找到開發者工具](https://balsamiq.com/support/faqs/browserconsole/)。
3. 如果你的程式有將資訊記錄至主控台，請切換至 **Console** 分頁以查看這些輸出。
   根據你使用的瀏覽器，這些記錄可以參照其來源的 Kotlin 原始檔與行號：

    ![Chrome DevTools console](devtools-console.png){width="600"}

4. 點擊右側的檔案參照以跳轉到對應的程式碼行。
   或者，你也可以手動切換至 **Sources** 分頁並在檔案樹中尋找所需的檔案。跳轉至 Kotlin 檔案將向你顯示一般的 Kotlin 程式碼（而非最小化的 JavaScript）：

![Debugging in Chrome DevTools](devtools-sources.png){width="600"}

你現在可以開始對程式進行偵錯。點擊行號之一即可設定中斷點。
開發者工具甚至支援在陳述式內部設定中斷點。與一般 JavaScript 程式碼相同，任何設定的中斷點在頁面重新載入後仍會保留。這也使得偵錯在指令碼首次載入時執行的 Kotlin `main()` 方法成為可能。

## 在 IDE 中進行偵錯 {id="debug-in-the-ide"}

具有 Ultimate 訂閱的 [IntelliJ IDEA](https://www.jetbrains.com/idea/) 提供了一套強大的工具，用於在開發期間進行程式碼偵錯。

若要在 IntelliJ IDEA 中對 Kotlin/JS 進行偵錯，你需要一個 **JavaScript Debug** 配置。若要新增此類偵錯配置：

1. 前往 **Run | Edit Configurations**。
2. 點擊 **+** 並選取 **JavaScript Debug**。
3. 指定配置 **Name** 並提供專案執行的 **URL**（預設為 `http://localhost:8080`）。

    ![JavaScript debug configuration](debug-config.png){width=700}

4. 儲存配置。

進一步了解[設定 JavaScript 偵錯配置](https://www.jetbrains.com/help/idea/configuring-javascript-debugger.html)。

現在你已準備好對專案進行偵錯！

1. 透過呼叫可用的 _run_ Gradle 任務之一來執行專案，例如 `jsBrowserDevelopmentRun`。
   進一步了解[執行 Kotlin/JS](running-kotlin-js.md#run-the-browser-target)。
2. 透過執行先前建立的 JavaScript 偵錯配置來啟動偵錯工作階段：

    ![JavaScript debug configuration](debug-config-run.png){width=700}

3. 你可以在 IntelliJ IDEA 的 **Debug** 視窗中查看程式的主控台輸出。輸出項目會參照其來源的 Kotlin 原始檔與行號：

    ![JavaScript debug output in the IDE](ide-console-output.png){width=700}

4. 點擊右側的檔案參照以跳轉到對應的程式碼行。

你現在可以使用 IDE 提供的整套工具開始對程式進行偵錯：中斷點、單步執行、運算式求值等。進一步了解[在 IntelliJ IDEA 中進行偵錯](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html)。

> 由於目前 IntelliJ IDEA 中 JavaScript 偵錯工具的限制，你可能需要重新執行 JavaScript 偵錯才能使執行停在中斷點上。
>
{style="note"}

## 在 Node.js 中進行偵錯 {id="debug-in-node-js"}

如果你的專案目標是 Node.js，你可以在此執行環境中對其進行偵錯。

若要對以 Node.js 為目標的 Kotlin/JS 應用程式進行偵錯：

1. 透過執行 `build` Gradle 任務來組建專案。
2. 在專案目錄內的 `build/js/packages/your-module/kotlin/` 目錄中找到產生的 Node.js `.js` 檔案。
3. 按照 [Node.js 偵錯指南](https://nodejs.org/en/learn/getting-started/debugging/#jetbrains-webstorm-2017-1-and-other-jetbrains-ides)中所述，在 Node.js 中對其進行偵錯。

## 後續步驟 {id="what-s-next"}

現在你已經知道如何為 Kotlin/JS 專案啟動偵錯工作階段，請學習如何高效使用這些偵錯工具：

* 了解如何[在 Google Chrome 中偵錯 JavaScript](https://developer.chrome.com/docs/devtools/javascript/)
* 熟悉 [IntelliJ IDEA JavaScript 偵錯工具](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html)
* 了解如何[在 Node.js 中進行偵錯](https://nodejs.org/en/learn/getting-started/debugging/)。

## 如果遇到任何問題 {id="if-you-run-into-any-problems"}

如果你在偵錯 Kotlin/JS 時遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)