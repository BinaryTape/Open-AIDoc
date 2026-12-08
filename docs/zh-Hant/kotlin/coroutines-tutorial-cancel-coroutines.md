<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 透過結構化並行取消並行載入 – 教學)

<web-summary>Kotlin 協同程式與 flow 教學的第三部分，在此你將學習結構化並行如何讓協同程式具備可取消性。</web-summary>

並行載入會啟動多個子協同程式來請求留言。
當不再需要載入時，應用程式必須能夠將這些協同程式作為一個整體群組停止。
例如，使用者可能會關閉視窗、離開該畫面，或決定在長時間執行的載入操作完成之前將其取消。
在每種情況下，應用程式都可以停止剩餘的工作，而不是讓它繼續在背景執行。

在本教學的這個部分中，你將探索協同程式的取消行為。

## 取消協同程式 {id="cancel-coroutines"}

協同程式的 `Job` 控制代碼代表其生命週期和父子關係。
你可以使用它在協同程式完成之前請求停止該協同程式。

`.launch()` 協同程式建構器函式會回傳一個 `Job`。
`.async()` 協同程式建構器函式會回傳一個 `Deferred`，它實作了 `Job` 並支援相同的取消行為。

若要請求取消，請對協同程式的 `Job` 控制代碼呼叫 [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 函式。

在 Articles 應用程式中，`ArticlesViewModel.loadComments()` 函式將 `loadingScope.launch()` 回傳的 `Job` 儲存在 `loadingJob` 屬性中。
當你點擊 **Cancel** 時，`ArticlesViewModel.cancelLoading()` 函式會對此 `Job` 呼叫 `cancel()`。

## 取消傳播 {id="cancellation-propagation"}

在教學的前一部分中，`loadArticlesConcurrently()` 函式使用 `coroutineScope()` 將每個子協同程式連接到父載入協同程式。
結構化並行確保取消某個協同程式時，也會同時取消其所有子協同程式。
這種行為稱為_取消傳播 (cancellation propagation)_。

在 **CONCURRENT** 模式下，每個 `.async()` 呼叫都會啟動一個子協同程式，為 `ArticleInfo` 物件請求留言。
當應用程式取消父載入協同程式時，取消會傳播到這些子協同程式，並同樣停止它們的工作。

### 暫停點與取消 {id="suspension-points-and-cancellation"}

在 Kotlin 中，協同程式的取消是_協作式的 (cooperative)_。
協同程式會在暫停或明確檢查取消時對取消做出反應。

當協同程式被取消時，它會繼續執行，直到達到可能暫停的點，該點也稱為_暫停點 (suspension point)_。
如果協同程式在該處暫停，掛起函式會檢查它是否已被取消。
如果已被取消，協同程式將停止並拋出 `CancellationException`。

`loadArticlesConcurrently()` 中的每個子協同程式都會呼叫掛起函式 `getComments()`。
該函式在等待 HTTP 回應時可以暫停，從而為協同程式提供一個可以對取消做出反應的暫停點。

當協同程式在等待 HTTP 回應時被取消，Ktor 用戶端會取消該請求。
在此專案中，本機伺服器設定了 Ktor 的 [`HttpRequestLifecycle`](https://api.ktor.io/ktor-server-core/io.ktor.server.http/-http-request-lifecycle.html) 來取消處理該請求的協同程式。

### 在 `GlobalScope` 中啟動協同程式 {id="start-coroutines-in-globalscope"}

有時，你可能希望啟動一個在應用程式的整個生命週期中持續執行的協同程式，獨立於其他協同程式。
[`GlobalScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-global-scope/) 物件提供了一個未連接到父載入協同程式的範圍。

使用 `GlobalScope.async()` 啟動的協同程式並不是載入協同程式的子協同程式。
因此，取消載入協同程式不會自動取消它。

該協同程式仍然可以透過對其自身的 `Deferred` 控制代碼呼叫 `cancel()` 來取消。
然而，這不會透過取消傳播自動發生，因為在 `GlobalScope` 中啟動協同程式會破壞結構化並行。

> `GlobalScope` 是一個精細敏感的 API，因此請避免在生產環境的應用程式中使用它。
>
> 即使對於必須在應用程式整個生命週期中保持活動狀態的工作，綁定到應用程式生命週期的專用 `CoroutineScope` 也是更好的解決方案。
> 這可以透過結構化並行保持整個應用程式範圍內的協同程式彼此連結，並讓你能將它們作為一個群組來管理。
> 
> 此任務使用 `GlobalScope` 來示範執行未透過結構化並行連接的協同程式的風險。
>
{style="warning"}

### 任務 – 使用 `GlobalScope` 實作載入 {id="task-implement-loading-with-globalscope"}

開啟 `desktop-client/src/jvmMain/.../articles/tasks/Task3StructuredConcurrency.kt` 檔案。
它包含帶有 `TODO()` 占位符號的 `loadArticlesNonCancelable()` 函式：

```kotlin
// Run both versions and try to cancel
suspend fun loadArticlesNonCancelable(service: BlogService): List<Article> {
    TODO()
}
```

> 當你從 **Loading Mode** 功能表中選取 **NON_CANCELABLE** 時，應用程式會叫用此函式。
> 
{style="tip"}

透過修改上一任務中的 `loadArticlesConcurrently()` 函式來實作該函式。
在 `GlobalScope` 中啟動請求留言的協同程式，並在所有協同程式完成後傳回產生的 `Article` 物件。

#### 使用 `GlobalScope` 載入的解決方案 {initial-collapse-state="collapsed" collapsible="true" id="global-scope-loading-solution"}

1. 呼叫 `getArticleInfoList()` 函式並儲存傳回的清單。
2. 使用 `.map()` 擴充函式處理每個 `ArticleInfo` 物件。
3. 在 `.map()` 內呼叫 `GlobalScope.async()`：
    * 呼叫 `getComments()` 函式。
    * 根據文章資訊和留言建立 `Article` 物件。
4. 對產生的清單呼叫 `.awaitAll()` 擴充函式，並傳回已完成的 `Article` 物件。

```kotlin
suspend fun loadArticlesNonCancelable(
    service: BlogService
): List<Article> {
    val articleInfoList = service.getArticleInfoList()
    val deferreds = articleInfoList.map { article ->
        GlobalScope.async {
            Article(article, service.getComments(article))
        }
    }
    return deferreds.awaitAll()
}
```

### 比較取消行為 {id="compare-the-cancellation-behavior"}

首先，執行應用程式並從 **Loading Mode** 功能表中選取 **CONCURRENT**。
點擊 **Load comments**，然後在載入完成前點擊 **Cancel**。

當你點擊 **Cancel** 時，位於 `desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 檔案中的 `ArticlesViewModel.cancelLoading()` 函式會對 `loadingJob` 呼叫 `cancel()`。
此屬性儲存了在 `loadComments()` 中呼叫 `.launch()` 所傳回的 `Job`。

在 **CONCURRENT** 模式下，取消會透過協同程式階層傳播到在 `loadArticlesConcurrently()` 函式內部啟動的子協同程式。
Ktor 用戶端會取消其待處理的 HTTP 請求，並且伺服器會為每個請求記錄一條 `CANCELLED` 訊息：

![主控台輸出顯示在 CONCURRENT 模式下取消待處理留言請求的伺服器記錄](cancelable-scope.png){width="700"}

接下來，選取 **NON_CANCELABLE**，點擊 **Load comments**，然後再次點擊 **Cancel**。

應用程式仍然會取消父載入協同程式。
然而，使用 `GlobalScope.async()` 啟動的協同程式並不是其子協同程式，因此取消不會傳播給它們。
結果，在父載入協同程式被取消後，它們仍然繼續請求留言，在此過程中浪費了資源：

![主控台輸出顯示在 GlobalScope 中啟動的協同程式在取消後仍繼續傳送留言請求](globalscope-cancel.png){width="700"}

### 測試你的實作 {id="test-your-implementation"}

執行 `desktop-client/src/jvmTest/.../articles/tasks/Task3StructuredConcurrencyKtTest.kt` 檔案中的測試。

在 IntelliJ IDEA 中，你可以透過點擊測試類別宣告旁邊欄中的 **Run** 圖示來執行此操作。
如需更多資訊，請參閱[執行測試](https://www.jetbrains.com/help/idea/performing-tests.html)。

這些測試會驗證 `loadArticlesNonCancelable()` 函式在載入完成時是否傳回預期的 `Article` 物件。
它們還會驗證 `loadArticlesConcurrently()` 函式是否會對取消做出反應。
`test loadArticlesConcurrently Cancellation()` 函式在協同程式中啟動 `loadArticlesConcurrently()`，等待虛擬時間 1 秒，然後取消該協同程式的 `Job`。
接著，它會檢查該 `Job` 是否已被取消，以及取消是否在虛擬時間 2 秒過去之前完成。

這些測試不會檢查在父載入協同程式取消後，於 `GlobalScope` 中啟動的協同程式是否仍在繼續執行。

在教學的下一個部分中，你將使用 flow 在每篇文章可用時回報載入進度。

## 後續步驟 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>