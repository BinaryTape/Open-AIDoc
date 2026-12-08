[//]: # (title: 開始使用 Kotlin/Wasm 和 Compose Multiplatform)

<web-summary>在 IntelliJ IDEA 中使用 Kotlin/Wasm 和 Compose Multiplatform 建立並執行 Web 應用程式，然後將其組建並發佈為網站。</web-summary>

本教學示範如何在 IntelliJ IDEA 中使用 [](wasm-overview.md) 執行 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 應用程式，並產生可發佈為網站的產物。

## 建立專案 {id="create-a-project"}

1. [設定您的 Kotlin Multiplatform 開發環境](https://kotlinlang.org/docs/multiplatform/quickstart.html#set-up-the-environment)。
2. 在 IntelliJ IDEA 中，選取 **File | New | Project**。
3. 在專案樣板清單中，選取 **Kotlin Multiplatform**。

   > 如果您沒有使用 Kotlin Multiplatform IDE 外掛程式，可以使用 [KMP Web 精靈](https://kmp.jetbrains.com/?web=true&webui=compose&includeTests=true) 產生相同的專案。
   >
   {style="tip"}

4. 在 **New Project** 視窗中指定以下欄位：

   * **Name：** WasmDemo
   * **Project ID：** wasm.project.demo

   > 為了保持一致性，本教學使用 `wasm.project.demo` 作為專案 ID。
   > 不過，我們建議保留您常用的群組 ID，例如 `org.example`。
   > 您在此處輸入的任何內容都將作為未來專案的預設建議。
   >
   {style="note"}

5. 選取 **Web** 目標以及 **Share UI** 分頁。請確認未選取任何其他選項。
6. 點擊 **Create**。

   ![Kotlin Multiplatform 精靈](wasm-kmp-wizard.png){width=600}

## 執行應用程式 {id="run-the-application"}

1. 專案載入完成後，在執行配置清單中選取 **webApp [wasmJs]**，然後點擊 **Run**。

    ![在 Web 上執行 Compose Multiplatform 應用程式](compose-run-web-light.png){width=300}
    
    Web 應用程式將會自動在您的瀏覽器中開啟。
    或者，在組建完成後，您可以手動開啟以下 URL：
    
    ```shell
       http://localhost:8080/
    ```
    
    若連接埠 `8080` 已被佔用，連接埠號碼可能有所不同。
    您可以在 Gradle 組建的輸出中找到實際的連接埠號碼。

2. 點擊 **Click me!** 按鈕。這將會顯示 Compose Multiplatform 標誌：
    
    ![瀏覽器中的 Compose 應用程式](wasm-composeapp-browser.png){width=600}

## 產生產物 {id="generate-artifacts"}

產生專案的產物以發佈至網站：

1. 選取 **View** | **Tool Windows** | **Gradle** 開啟 **Gradle** 工具視窗。
2. 在 **WasmDemo** | **Tasks** | **kotlin browser** 中，選取並執行 **wasmJsBrowserDistribution** 任務。

   > Gradle JVM 至少需要 Java 17 才能成功載入這些任務。
   >
   {style="note"}

   ![執行 Gradle 任務](wasm-gradle-task-window-compose.png){width=400}

   或者，您也可以從 `WasmDemo` 根目錄在終端中執行以下指令：

    ```bash
    ./gradlew wasmJsBrowserDistribution
    ```

任務完成後，您可以在 `webApp/build/dist/wasmJs/productionExecutable` 目錄中找到產生的產物：

![產物目錄](wasm-composeapp-directory.png){width=400}

## 發佈應用程式 {id="publish-the-application"}

使用產生的產物來部署您的 Kotlin/Wasm 應用程式。
選取您偏好的發佈方式並依照指示操作：

* [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site#creating-your-site)
* [Cloudflare](https://developers.cloudflare.com/workers/)
* [Apache HTTP Server](https://httpd.apache.org/docs/2.4/getting-started.html)

建立網站後，開啟瀏覽器並前往該平台的頁面網域。例如 GitHub Pages：

   ![前往 GitHub Pages](wasm-composeapp-github-clickme.png){width=600}

   恭喜！您已成功發佈您的產物。

## 後續步驟？ {id="what-s-next"}

* [了解如何使用 Compose Multiplatform 在 iOS 與 Android 之間共享 UI](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
* 嘗試更多 Kotlin/Wasm 範例：

  * [KotlinConf 應用程式](https://github.com/JetBrains/kotlinconf-app)
  * [Compose 圖片檢視器](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
  * [Node.js 範例](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
  * [WASI 範例](https://github.com/Kotlin/kotlin-wasm-wasi-template)
  * [Compose 範例](https://github.com/Kotlin/kotlin-wasm-compose-template)

* 在 Kotlin Slack 中加入 Kotlin/Wasm 社群：

  <a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">加入 Kotlin/Wasm 社群</a>