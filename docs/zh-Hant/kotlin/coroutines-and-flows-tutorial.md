<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 協同程式與 Flow – 教學)

<web-summary>透過循序漸進的教學課程，學習如何使用 Kotlin 協同程式與 flow。</web-summary>

透過在 IntelliJ IDEA 中完成這個實作教學，學習如何使用 Kotlin 協同程式與 flow。

> 不需要具備協同程式的先備知識，但你應該熟悉基本的 Kotlin 語法。
>
> 如果你是 Kotlin 新手，請先查看 [Kotlin 導覽](kotlin-tour-welcome.md)以掌握該語言的基礎知識。
>
{style="tip"}

在整個教學過程中，你將開發一個從本機伺服器載入文章及其留言的應用程式。
隨著進度的推進，你將實作不同的載入策略，並透過每種策略來探索 Kotlin 協同程式與 flow 的新面向。
到最後，該應用程式將能夠並行載入資料、回報進度、支援取消操作並處理失敗情況，同時保持 UI 回應性。

為了實作這些載入策略，你將循序漸進完成以下步驟：

<p>
   <img src="icon-1.svg" width="20" alt="First step"/> <a href="coroutines-tutorial-blocking-requests.md">使用 suspending 函式取代阻塞呼叫</a><br/>
   <img src="icon-2.svg" width="20" alt="Second step"/> <a href="coroutines-tutorial-concurrent-loading.md">並行載入文章</a><br/>
   <img src="icon-3.svg" width="20" alt="Third step"/> <a href="coroutines-tutorial-cancel-coroutines.md">透過結構化並行取消並行載入</a><br/>
   <img src="icon-4.svg" width="20" alt="Fourth step"/> <a href="coroutines-tutorial-loading-progress-with-flow.md">使用 flow 顯示載入進度</a><br/>
   <img src="icon-5.svg" width="20" alt="Fifth step"/> <a href="coroutines-tutorial-channelflow.md">使用 <code>channelFlow()</code> 並行發送值</a><br/>
   <img src="icon-6.svg" width="20" alt="Sixth step"/> <a href="coroutines-tutorial-exceptions.md">在載入文章時處理例外狀況</a><br/>
</p>

> 如果你正在尋找適合初學者的影片課程，請觀看 Sebastian Aigner 的 [Kotlin Coroutines: Full 4-Hour Course](https://www.youtube.com/watch?v=2kkvXR-J45E)。
> 它涵蓋了與本教學相同的許多主題，並使用相同的配套專案。
> 
{style="tip"}

## 開始之前 {id="before-you-start"}

在開始教學之前，請先完成以下事項：

1. 使用 [JetBrains Toolbox App](https://www.jetbrains.com/toolbox-app/) 安裝最新版本的 IntelliJ IDEA。或者，也可以下載[獨立安裝程式](https://www.jetbrains.com/idea/download/)。
2. 確保已安裝 [JDK 17 或更新版本](https://www.oracle.com/java/technologies/downloads/)並已[為 Gradle 進行配置](https://www.jetbrains.com/help/idea/gradle-jvm-selection.html)。
3. 在 IntelliJ IDEA 中，選取 **File | New | Get from Version Control**，透過以下 URL 複製[專案樣板](https://github.com/kotlin-hands-on/intro-coroutines-flows)：

   ```text
   https://github.com/kotlin-hands-on/intro-coroutines-flows
   ```
  
4. 簽出（Check out）包含未完成任務的 `main` 分支。

### 探索專案 {id="explore-the-project"}

`desktop-client/src/jvmMain/kotlin/org/example/articles/tasks` 目錄包含你在整個教學中要處理的任務檔案。
在這些檔案中，你將找到需要完成的 `TODO()` 占位符號。

![協同程式與 flow 教學專案結構](coroutines-tutorial-project-structure.png){width="700"}

如果你想練習撰寫 flow 測試，`desktop-client/src/jvmTest/kotlin/org/example/articles/exercises` 目錄包含可選的練習題。

你可以檢查以下目錄和模組，以了解任務如何與應用程式連接，稍後在教學中你還會修改其中的部分檔案：

`desktop-client` 模組包含：

* **Compose UI 與 ViewModel**：在 `src/jvmMain/kotlin/org/example/articles/ui` 中呼叫你的任務函式。
* **阻塞與 suspending 網路用戶端**：在 `src/jvmMain/kotlin/org/example/articles/network` 中用於載入文章和留言。
* **教學測試**：在 `src/jvmTest/kotlin/org/example/articles/tasks` 中，每個任務後都會被參照。
* **測試資料**：在 `src/jvmTest/kotlin/org/example/articles/data` 中，包含測試所使用的模擬服務和預期結果。

該專案還包括：

* **本機 Ktor 伺服器**：在 `server` 模組中模擬回應延遲和失敗的 HTTP 回應。
* **文章資料與本機伺服器配置**：在 `shared` 模組中由用戶端與伺服器共用。

你可以在[專案存儲庫](https://github.com/kotlin-hands-on/intro-coroutines-flows/tree/solutions)的 `solutions` 分支上找到所有任務的解答。

### 執行應用程式 {id="run-the-application"}

在執行應用程式之前，請確認連接埠 `9020` 可供本機伺服器使用。

1. 在 IntelliJ IDEA 中選取 **Articles** 运行配置，然後點擊 **Run** ![Run 圖示](run-icon.png){width=20}{type="joined"}：

   ![選取 articles 运行配置，然後點擊執行](run-articles-app.png){width="600"}

   或者，也可以透過命令列使用以下指令執行應用程式：

    ```bash
    ./gradlew :desktop-client:run
    ```

2. 等待本機伺服器啟動。準備就緒後，文章載入器應用程式會在另一個獨立視窗中啟動。

完成各項任務時，請從 **Loading Mode** 下拉式功能表中選取對應的選項，以查看你的實作表現如何：

![包含 Loading Mode 功能表的 Articles 應用程式](articles-app.png){width="700"}

在教學的第一部分中，你將了解阻塞式網路呼叫，以及如何使用 suspending 函式加以取代，以保持 UI 回應性。

## 下一步 {id="next-step"}

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="classic" icon="arrow-right" icon-position="right">開始</a>
  </li>
</list>